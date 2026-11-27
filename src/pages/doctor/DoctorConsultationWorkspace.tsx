import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  AlertTriangle,
  FileText,
  Pill,
  Send,
  Video,
  ArrowLeft,
  CheckCircle2,
  Share2,
  Calendar,
  ShieldAlert,
  User,
  Activity,
  Plus,
  Trash2
} from 'lucide-react';
import { ConsultationService } from '@/services/consultationService';
import { DEMO_SPECIALTIES } from '@/lib/demoData';
import type { Consultation, ConsultationMessage, PrescriptionItem } from '@/types';
import { useAuthStore } from '@/stores/authStore';

export const DoctorConsultationWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  // Clinical Assessment State
  const [presentingComplaint, setPresentingComplaint] = useState('');
  const [clinicalObservations, setClinicalObservations] = useState('');
  const [provisionalDiagnosis, setProvisionalDiagnosis] = useState('');
  const [treatmentInstructions, setTreatmentInstructions] = useState('');
  const [recommendedInvestigations, setRecommendedInvestigations] = useState('');
  const [followUpInstructions, setFollowUpInstructions] = useState('');

  // Prescription Items
  const [rxItems, setRxItems] = useState<PrescriptionItem[]>([
    {
      medication_name: 'Paracetamol',
      strength: '650 mg',
      dosage: '1 tablet',
      frequency: 'TDS (Three times daily after food)',
      duration: '3 days',
      instructions: 'Take with warm water'
    }
  ]);

  // Referral
  const [isReferralActive, setIsReferralActive] = useState(false);
  const [targetSpecialtyId, setTargetSpecialtyId] = useState('spec-cardio');
  const [referralReason, setReferralReason] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      loadData(id);
      const unsubscribe = ConsultationService.subscribeToConsultation(
        id,
        (incomingMsg) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === incomingMsg.id)) return prev;
            return [...prev, incomingMsg];
          });
        }
      );
      return () => unsubscribe();
    }
  }, [id]);

  const loadData = async (consultId: string) => {
    try {
      setLoading(true);
      const data = await ConsultationService.getConsultationById(consultId);
      if (data) {
        setConsultation(data);
        setPresentingComplaint(data.chief_complaint);
        if (data.assessment) {
          setClinicalObservations(data.assessment.clinical_observations);
          setProvisionalDiagnosis(data.assessment.provisional_diagnosis);
          setTreatmentInstructions(data.assessment.treatment_instructions);
          setRecommendedInvestigations(data.assessment.recommended_investigations || '');
          setFollowUpInstructions(data.assessment.follow_up_instructions || '');
        }
        if (data.prescription?.items) {
          setRxItems(data.prescription.items);
        }
      }
      const msgs = await ConsultationService.getMessages(consultId);
      setMessages(msgs);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !id) return;

    const msg = await ConsultationService.sendMessage({
      consultationId: id,
      senderId: user?.id || 'doc-001',
      senderName: user?.full_name || 'Dr. Ananya Varma, MD',
      senderRole: 'doctor',
      content: newMessage.trim()
    });

    setMessages((prev) => [...prev, msg]);
    setNewMessage('');
  };

  const addRxItem = () => {
    setRxItems((prev) => [
      ...prev,
      {
        medication_name: '',
        strength: '',
        dosage: '1 tablet',
        frequency: 'BD (Twice daily)',
        duration: '5 days',
        instructions: 'After meals'
      }
    ]);
  };

  const removeRxItem = (index: number) => {
    setRxItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateRxItem = (index: number, field: keyof PrescriptionItem, val: string) => {
    setRxItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleSubmitAssessment = async () => {
    if (!id || !provisionalDiagnosis.trim() || !treatmentInstructions.trim()) {
      alert('Please fill in both the provisional diagnosis and treatment instructions.');
      return;
    }

    try {
      setIsSubmitting(true);
      await ConsultationService.submitDoctorAssessment({
        consultationId: id,
        doctorId: user?.id || 'doc-001',
        doctorName: user?.full_name || 'Dr. Ananya Varma, MD',
        assessment: {
          presenting_complaint: presentingComplaint || consultation?.chief_complaint || 'Complaint',
          clinical_observations: clinicalObservations || 'Clinically stable on tele-examination',
          provisional_diagnosis: provisionalDiagnosis,
          treatment_instructions: treatmentInstructions,
          recommended_investigations: recommendedInvestigations,
          follow_up_instructions: followUpInstructions
        },
        prescription: {
          patient_id: consultation?.patient_id || '',
          notes: 'DEMO — NOT VALID FOR CLINICAL USE.',
          items: rxItems.filter((i) => i.medication_name.trim().length > 0)
        },
        referral: isReferralActive
          ? {
              patient_id: consultation?.patient_id || '',
              target_specialty_id: targetSpecialtyId,
              reason_for_referral: referralReason || 'Specialist evaluation recommended',
              urgency: 'routine',
              status: 'pending'
            }
          : undefined
      });

      alert('Clinical assessment and simulated prescription recorded successfully.');
      navigate('/doctor/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !consultation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-xs text-slate-500">
        Loading consultation case...
      </div>
    );
  }

  const meetingUrl = `https://meet.jit.si/medgo-consult-${consultation.id.slice(0, 8)}`;

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-16 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/doctor/dashboard')}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                Case #{consultation.id.slice(0, 8)}: {consultation.patient_name || 'Ramesh Naidu'}
              </h1>
              {consultation.is_emergency && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-600 text-white animate-pulse">
                  EMERGENCY
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{consultation.chief_complaint}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            <Video className="w-4 h-4" />
            <span className="hidden sm:inline">Launch Video Meeting</span>
            <span className="sm:hidden">Video</span>
          </a>
        </div>
      </div>

      {/* Split-Screen Workspace (Desktop 2-Col, Mobile Stacked) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Patient Intake, Vitals, Triage Red Flags & Chat */}
        <div className="lg:col-span-5 space-y-5">
          {/* Triage Warning Card */}
          {consultation.symptoms?.offline_triage_result && (
            <div
              className={`p-4 rounded-2xl border ${
                consultation.is_emergency
                  ? 'bg-red-50 border-red-300 text-red-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" />
                <span>Deterministic Screening Output</span>
              </div>
              <ul className="text-xs space-y-1 mt-2 pl-4 list-disc font-medium">
                {consultation.symptoms.offline_triage_result.warningSigns.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Structured Symptoms & Vitals Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient Symptoms</h3>
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-slate-500">Chief Complaints: </span>
                <span className="text-slate-900 font-bold">
                  {consultation.symptoms?.primary_symptoms.join(', ') || consultation.chief_complaint}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Duration: </span>
                <span className="text-slate-800">{consultation.symptoms?.duration}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Reported Severity: </span>
                <span className="text-slate-800 uppercase font-semibold">{consultation.symptoms?.severity}</span>
              </div>
              {consultation.symptoms?.notes && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="font-semibold text-slate-500">Patient Notes: </span>
                  <p className="text-slate-800 italic mt-0.5">"{consultation.symptoms.notes}"</p>
                </div>
              )}
            </div>

            {consultation.symptoms?.vitals && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient Vitals</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 text-[10px]">Temperature</span>
                    <p className="font-bold text-slate-800">
                      {consultation.symptoms.vitals.temperature_f ? `${consultation.symptoms.vitals.temperature_f}°F` : 'Not recorded'}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 text-[10px]">Blood Pressure</span>
                    <p className="font-bold text-slate-800">
                      {consultation.symptoms.vitals.blood_pressure_systolic
                        ? `${consultation.symptoms.vitals.blood_pressure_systolic}/${consultation.symptoms.vitals.blood_pressure_diastolic} mmHg`
                        : 'Not recorded'}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 text-[10px]">SpO2 Saturation</span>
                    <p className="font-bold text-slate-800">
                      {consultation.symptoms.vitals.oxygen_saturation_percent
                        ? `${consultation.symptoms.vitals.oxygen_saturation_percent}%`
                        : 'Not recorded'}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 text-[10px]">Heart Rate</span>
                    <p className="font-bold text-slate-800">
                      {consultation.symptoms.vitals.heart_rate_bpm
                        ? `${consultation.symptoms.vitals.heart_rate_bpm} BPM`
                        : 'Not recorded'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Secure Messaging Thread */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Consultation Chat</h3>
            <div className="h-48 overflow-y-auto space-y-2 p-2 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-center">
                  No messages yet. Send instructions or clarifications to the patient.
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-xl max-w-[85%] ${
                      m.sender_role === 'doctor'
                        ? 'ml-auto bg-medgo-teal text-white'
                        : 'mr-auto bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    <p>{m.content}</p>
                    <span className="text-[9px] opacity-70 block mt-1 text-right">
                      {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="Type a clinical note to patient..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-medgo-teal"
              />
              <button
                type="submit"
                className="p-2 bg-medgo-teal text-white rounded-xl hover:bg-medgo-teal-dark transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Clinical Assessment, Prescription & Referral Form */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Clinical Assessment</h2>
                <p className="text-xs text-slate-500">Record diagnosis, clinical observations, and management plan</p>
              </div>
              <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold">
                DEMO — SIMULATED ASSESSMENT
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Clinical Observations</label>
                <textarea
                  rows={2}
                  value={clinicalObservations}
                  onChange={(e) => setClinicalObservations(e.target.value)}
                  placeholder="Patient conscious, oriented. Hydration status normal. No signs of acute cyanosis..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Provisional Diagnosis *</label>
                <input
                  type="text"
                  value={provisionalDiagnosis}
                  onChange={(e) => setProvisionalDiagnosis(e.target.value)}
                  placeholder="e.g. Acute Viral Bronchitis / Reactive Airway Disease"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Treatment Instructions *</label>
                <textarea
                  rows={2}
                  value={treatmentInstructions}
                  onChange={(e) => setTreatmentInstructions(e.target.value)}
                  placeholder="Warm water hydration, rest for 48 hours, steam inhalation twice daily..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Recommended Investigations (Optional)</label>
                <input
                  type="text"
                  value={recommendedInvestigations}
                  onChange={(e) => setRecommendedInvestigations(e.target.value)}
                  placeholder="e.g. Complete Blood Picture (CBC), Chest X-Ray PA View at Area Hospital"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-medgo-teal"
                />
              </div>
            </div>

            {/* Prescription Builder */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-medgo-teal" /> Prescription (Electronic Rx)
                  </h3>
                  <p className="text-[10px] text-slate-400">Add medications with explicit dosage and administration frequency</p>
                </div>
                <button
                  type="button"
                  onClick={addRxItem}
                  className="px-2.5 py-1 bg-medgo-teal-50 text-medgo-teal rounded-lg font-bold text-xs hover:bg-medgo-teal-100 transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Drug
                </button>
              </div>

              <div className="space-y-2.5">
                {rxItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-12 gap-2 text-xs items-center">
                    <div className="col-span-12 sm:col-span-4">
                      <input
                        type="text"
                        placeholder="Medicine name (e.g. Paracetamol)"
                        value={item.medication_name}
                        onChange={(e) => updateRxItem(idx, 'medication_name', e.target.value)}
                        className="w-full p-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="text"
                        placeholder="Strength (650mg)"
                        value={item.strength}
                        onChange={(e) => updateRxItem(idx, 'strength', e.target.value)}
                        className="w-full p-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-3">
                      <input
                        type="text"
                        placeholder="Frequency (TDS / BD)"
                        value={item.frequency}
                        onChange={(e) => updateRxItem(idx, 'frequency', e.target.value)}
                        className="w-full p-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <input
                        type="text"
                        placeholder="Duration (3d)"
                        value={item.duration}
                        onChange={(e) => updateRxItem(idx, 'duration', e.target.value)}
                        className="w-full p-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeRxItem(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Specialist Referral Toggle */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isReferralActive}
                  onChange={(e) => setIsReferralActive(e.target.checked)}
                  className="w-4 h-4 text-medgo-teal rounded"
                />
                <span className="text-xs font-bold text-slate-800">
                  Refer Patient to a Medical Specialist
                </span>
              </label>

              {isReferralActive && (
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Target Specialty</label>
                    <select
                      value={targetSpecialtyId}
                      onChange={(e) => setTargetSpecialtyId(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    >
                      {DEMO_SPECIALTIES.map((spec) => (
                        <option key={spec.id} value={spec.id}>
                          {spec.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Clinical Reason for Referral</label>
                    <input
                      type="text"
                      value={referralReason}
                      onChange={(e) => setReferralReason(e.target.value)}
                      placeholder="e.g. Requires spirometry and specialist pulmonary evaluation"
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit Clinical Assessment */}
            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSubmitAssessment}
                disabled={isSubmitting}
                className="px-6 py-3 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2 active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Recording...' : 'Submit Assessment & Issue Prescription'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
