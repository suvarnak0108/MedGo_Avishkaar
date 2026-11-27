import Dexie, { type Table } from 'dexie';
import type {
  Consultation,
  ConsultationMessage,
  HealthcareFacility,
  MedicationReminder,
  OfflineOutboxItem,
  SymptomReport
} from '@/types';

export interface DraftSymptomReport {
  id: string;
  userId: string;
  step: number;
  report: Partial<SymptomReport>;
  updatedAt: string;
}

export class MedGoDatabase extends Dexie {
  outbox!: Table<OfflineOutboxItem, string>;
  consultations!: Table<Consultation, string>;
  messages!: Table<ConsultationMessage, string>;
  facilities!: Table<HealthcareFacility, string>;
  reminders!: Table<MedicationReminder, string>;
  drafts!: Table<DraftSymptomReport, string>;

  constructor() {
    super('MedGoOfflineDB');
    this.version(1).stores({
      outbox: 'id, idempotency_key, user_id, status, operation_type, created_at',
      consultations: 'id, patient_id, doctor_id, status, triage_priority, created_at',
      messages: 'id, consultation_id, sender_id, status, created_at',
      facilities: 'id, category, district, is_emergency_ready',
      reminders: 'id, patient_id, scheduled_time, is_active',
      drafts: 'id, userId, updatedAt'
    });
  }
}

export const offlineDb = new MedGoDatabase();
