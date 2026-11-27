import { offlineDb } from '@/lib/offline/db';
import { INITIAL_CONSULTATIONS } from '@/lib/demoData';
import { supabase, isLiveSupabaseConfigured } from '@/lib/supabase/client';
import type {
  ClinicalAssessment,
  Consultation,
  ConsultationMessage,
  Prescription,
  Referral,
  SymptomReport
} from '@/types';
import { useConnectivityStore } from '@/stores/connectivityStore';

export class ConsultationService {
  private static async ensureInitialized() {
    const count = await offlineDb.consultations.count();
    if (count === 0) {
      // Seed Dexie with demo consultations for instant offline access!
      for (const c of INITIAL_CONSULTATIONS) {
        await offlineDb.consultations.put(c);
      }
    }
  }

  /**
   * Realtime subscription for live patient-doctor chat & consultation status updates
   */
  static subscribeToConsultation(
    consultationId: string,
    onMessage: (msg: ConsultationMessage) => void,
    onStatusChange?: (status: Consultation['status']) => void
  ) {
    if (!isLiveSupabaseConfigured) {
      // Polling fallback for local mode
      const interval = setInterval(async () => {
        const msgs = await this.getMessages(consultationId);
        if (msgs.length > 0) {
          onMessage(msgs[msgs.length - 1]);
        }
      }, 3000);
      return () => clearInterval(interval);
    }

    const channel = supabase
      .channel(`consultation-${consultationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'consultation_messages',
          filter: `consultation_id=eq.${consultationId}`
        },
        (payload: any) => {
          onMessage(payload.new as ConsultationMessage);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'consultations',
          filter: `id=eq.${consultationId}`
        },
        (payload: any) => {
          if (onStatusChange && payload.new?.status) {
            onStatusChange(payload.new.status);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  static async getConsultations(role: string, userId: string, isDemoMode: boolean = false): Promise<Consultation[]> {
    await this.ensureInitialized();
    const all = await offlineDb.consultations.toArray();

    if (role === 'doctor') {
      if (isDemoMode) {
        // In demo reviewer mode, show all sample cases
        return all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      // For real registered doctor: show open cases awaiting doctor + cases assigned to this doctor
      // Exclude sample completed demo cases of Ramesh Naidu
      return all
        .filter(
          (c) =>
            c.doctor_id === userId ||
            (c.patient_id !== 'user-patient-001' &&
              (c.status === 'awaiting_doctor_review' || c.status === 'under_review' || c.status === 'submitted'))
        )
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else {
      // Patient sees their own consultations
      if (isDemoMode) {
        return all
          .filter((c) => c.patient_id === userId || c.patient_id === 'user-patient-001')
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      // Real registered patient: ONLY show consultations matching their own registered userId
      return all
        .filter((c) => c.patient_id === userId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  }

  static async getConsultationById(id: string): Promise<Consultation | null> {
    await this.ensureInitialized();
    const consultation = await offlineDb.consultations.get(id);
    return consultation || null;
  }

  static async createConsultation(params: {
    patientId: string;
    patientName: string;
    symptoms: SymptomReport;
    doctorId?: string;
    doctorName?: string;
    specialtyId?: string;
    specialtyName?: string;
  }): Promise<Consultation> {
    const isOnline = useConnectivityStore.getState().isOnline;
    const id = 'c-' + crypto.randomUUID();
    const idempotencyKey = 'idemp-' + crypto.randomUUID();
    const now = new Date().toISOString();

    const triage = params.symptoms.offline_triage_result;
    const isEmergency = triage?.isEmergency || false;
    const triagePriority = triage?.priority || 'routine';

    const consultation: Consultation = {
      id,
      idempotency_key: idempotencyKey,
      patient_id: params.patientId,
      patient_name: params.patientName,
      doctor_id: params.doctorId,
      doctor_name: params.doctorName,
      specialty_id: params.specialtyId,
      specialty_name: params.specialtyName || triage?.suggestedSpecialty,
      status: isOnline ? 'awaiting_doctor_review' : 'saved_offline',
      triage_priority: triagePriority,
      is_emergency: isEmergency,
      emergency_warning_notes: triage?.warningSigns.join('; '),
      chief_complaint: params.symptoms.primary_symptoms.join(', ') + ` (${params.symptoms.duration})`,
      symptoms: params.symptoms,
      created_at: now,
      updated_at: now
    };

    // 1. Always save in local Dexie database for instant offline resilience
    await offlineDb.consultations.put(consultation);

    // 2. Queue into Dexie persistent outbox if offline or for sync tracking
    if (!isOnline) {
      await offlineDb.outbox.put({
        id: crypto.randomUUID(),
        idempotency_key: idempotencyKey,
        user_id: params.patientId,
        operation_type: 'create_consultation',
        payload: consultation,
        status: 'pending',
        retry_count: 0,
        created_at: now,
        updated_at: now
      });
      await useConnectivityStore.getState().updatePendingCount();
    }

    return consultation;
  }

  static async submitDoctorAssessment(params: {
    consultationId: string;
    doctorId: string;
    doctorName: string;
    assessment: Omit<ClinicalAssessment, 'id' | 'consultation_id' | 'doctor_id' | 'created_at' | 'updated_at'>;
    prescription?: Omit<Prescription, 'id' | 'consultation_id' | 'doctor_id' | 'created_at'>;
    referral?: Omit<Referral, 'id' | 'consultation_id' | 'referring_doctor_id' | 'created_at'>;
  }): Promise<Consultation> {
    const consultation = await offlineDb.consultations.get(params.consultationId);
    if (!consultation) throw new Error('Consultation not found');

    const now = new Date().toISOString();

    const fullAssessment: ClinicalAssessment = {
      id: 'assess-' + crypto.randomUUID(),
      consultation_id: params.consultationId,
      doctor_id: params.doctorId,
      doctor_name: params.doctorName,
      presenting_complaint: params.assessment.presenting_complaint,
      clinical_observations: params.assessment.clinical_observations,
      provisional_diagnosis: params.assessment.provisional_diagnosis,
      recommended_investigations: params.assessment.recommended_investigations,
      treatment_instructions: params.assessment.treatment_instructions,
      follow_up_instructions: params.assessment.follow_up_instructions,
      follow_up_date: params.assessment.follow_up_date,
      created_at: now,
      updated_at: now
    };

    let fullPrescription: Prescription | undefined = undefined;
    if (params.prescription && params.prescription.items.length > 0) {
      fullPrescription = {
        id: 'rx-' + crypto.randomUUID(),
        consultation_id: params.consultationId,
        doctor_id: params.doctorId,
        patient_id: consultation.patient_id,
        doctor_name: params.doctorName,
        patient_name: consultation.patient_name,
        notes: 'DEMO — NOT VALID FOR CLINICAL USE. Generated by MedGo Clinical Decision Support System.',
        items: params.prescription.items,
        created_at: now
      };
    }

    const nextStatus = params.referral ? 'referred' : 'completed';

    const updatedConsultation: Consultation = {
      ...consultation,
      doctor_id: params.doctorId,
      doctor_name: params.doctorName,
      status: nextStatus,
      assessment: fullAssessment,
      prescription: fullPrescription,
      updated_at: now,
      completed_at: now
    };

    await offlineDb.consultations.put(updatedConsultation);
    return updatedConsultation;
  }

  static async getMessages(consultationId: string): Promise<ConsultationMessage[]> {
    const messages = await offlineDb.messages.where('consultation_id').equals(consultationId).toArray();
    return messages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  static async sendMessage(params: {
    consultationId: string;
    senderId: string;
    senderName: string;
    senderRole: 'patient' | 'doctor';
    content: string;
  }): Promise<ConsultationMessage> {
    const isOnline = useConnectivityStore.getState().isOnline;
    const msg: ConsultationMessage = {
      id: 'msg-' + crypto.randomUUID(),
      consultation_id: params.consultationId,
      sender_id: params.senderId,
      sender_name: params.senderName,
      sender_role: params.senderRole,
      content: params.content,
      is_read: false,
      status: isOnline ? 'delivered' : 'saved_locally',
      created_at: new Date().toISOString()
    };

    await offlineDb.messages.put(msg);

    if (!isOnline) {
      await offlineDb.outbox.put({
        id: crypto.randomUUID(),
        idempotency_key: 'msg-idemp-' + crypto.randomUUID(),
        user_id: params.senderId,
        operation_type: 'send_message',
        payload: msg,
        status: 'pending',
        retry_count: 0,
        created_at: msg.created_at,
        updated_at: msg.created_at
      });
      await useConnectivityStore.getState().updatePendingCount();
    }

    return msg;
  }
}
