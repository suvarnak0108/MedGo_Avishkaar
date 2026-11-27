// ==============================================================================
// MEDGO TYPES DEFINITION
// ==============================================================================

export type UserRole = 'patient' | 'doctor' | 'admin';

export type LanguageCode = 'en' | 'te' | 'hi';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  language_preference: LanguageCode;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  blood_group?: string;
  village_town?: string;
  district?: string;
  state?: string;
  pincode?: string;
  emergency_contact_phone?: string;
  known_allergies: string[];
  chronic_conditions: string[];
  current_medications: string[];
}

export type DoctorVerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export interface Specialty {
  id: string;
  name: string;
  name_te?: string;
  name_hi?: string;
  description: string;
  icon?: string;
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  full_name?: string;
  medical_council_reg_number: string;
  qualifications: string;
  experience_years: number;
  primary_specialty_id: string;
  specialty_name?: string;
  verification_status: DoctorVerificationStatus;
  verification_notes?: string;
  consultation_fee: number;
  languages_spoken: string[];
  facility_affiliation?: string;
  bio?: string;
  is_available: boolean;
  avatar_url?: string;
}

export type TriagePriority = 'emergency' | 'priority' | 'routine' | 'insufficient_information';

export type ConsultationStatus =
  | 'draft'
  | 'saved_offline'
  | 'pending_sync'
  | 'submitted'
  | 'awaiting_doctor_review'
  | 'under_review'
  | 'referred'
  | 'completed'
  | 'cancelled'
  | 'sync_failed';

export interface VitalSigns {
  temperature_f?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  heart_rate_bpm?: number;
  oxygen_saturation_percent?: number;
  blood_glucose_mg_dl?: number;
  recorded_at?: string;
}

export interface OfflineTriageResult {
  priority: TriagePriority;
  isEmergency: boolean;
  warningSigns: string[];
  recommendedAction: string;
  suggestedSpecialty: string;
  citations: string[];
}

export interface SymptomReport {
  id?: string;
  consultation_id?: string;
  primary_symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe';
  associated_symptoms: string[];
  notes?: string;
  body_location?: string;
  vitals?: VitalSigns;
  offline_triage_result?: OfflineTriageResult;
  ai_summary?: AISummaryResponse;
}

export interface AISummaryResponse {
  summary: string;
  reportedSymptoms: string[];
  symptomDuration: string;
  relevantHistory: string[];
  missingInformation: string[];
  warningSigns: string[];
  suggestedSpecialty: string;
  uncertaintyNotes: string;
  requiresClinicianReview: boolean;
}

export interface Consultation {
  id: string;
  idempotency_key?: string;
  patient_id: string;
  patient_name?: string;
  doctor_id?: string;
  doctor_name?: string;
  specialty_id?: string;
  specialty_name?: string;
  status: ConsultationStatus;
  triage_priority: TriagePriority;
  is_emergency: boolean;
  emergency_warning_notes?: string;
  chief_complaint: string;
  consultation_notes?: string;
  meeting_link?: string;
  symptoms?: SymptomReport;
  assessment?: ClinicalAssessment;
  prescription?: Prescription;
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  completed_at?: string;
}

export interface ClinicalAssessment {
  id: string;
  consultation_id: string;
  doctor_id: string;
  doctor_name?: string;
  presenting_complaint: string;
  clinical_observations: string;
  provisional_diagnosis: string;
  recommended_investigations?: string;
  treatment_instructions: string;
  follow_up_instructions?: string;
  follow_up_date?: string;
  created_at: string;
  updated_at: string;
}

export interface PrescriptionItem {
  id?: string;
  medication_name: string;
  strength: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Prescription {
  id: string;
  consultation_id: string;
  doctor_id: string;
  patient_id: string;
  doctor_name?: string;
  patient_name?: string;
  notes?: string;
  items: PrescriptionItem[];
  created_at: string;
}

export interface Referral {
  id: string;
  consultation_id: string;
  referring_doctor_id: string;
  referring_doctor_name?: string;
  patient_id: string;
  target_specialty_id: string;
  target_specialty_name?: string;
  reason_for_referral: string;
  clinical_notes?: string;
  urgency: 'routine' | 'urgent' | 'immediate';
  status: 'pending' | 'accepted' | 'completed';
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  patient_name?: string;
  doctor_name?: string;
  specialty_name?: string;
  consultation_id?: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  mode: 'in_person' | 'video' | 'chat';
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  reason: string;
  meeting_link?: string;
  created_at: string;
}

export interface ConsultationMessage {
  id: string;
  consultation_id: string;
  sender_id: string;
  sender_name?: string;
  sender_role?: UserRole;
  content: string;
  attachment_url?: string;
  attachment_name?: string;
  is_read: boolean;
  client_message_id?: string;
  status?: 'saved_locally' | 'pending' | 'delivered' | 'failed';
  created_at: string;
}

export interface HealthcareFacility {
  id: string;
  osm_id?: string;
  name: string;
  category: 'hospital' | 'clinic' | 'pharmacy' | 'phc' | 'chc' | 'diagnostic_lab' | 'emergency';
  address?: string;
  district?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  latitude: number;
  longitude: number;
  distance_km?: number;
  is_emergency_ready?: boolean;
  is_verified?: boolean;
  source?: 'osm' | 'curated_demo';
  last_updated?: string;
}

export interface MedicationReminder {
  id: string;
  patient_id: string;
  medication_name: string;
  dosage: string;
  scheduled_time: string;
  frequency: string;
  start_date: string;
  end_date?: string;
  is_active: boolean;
  taken_today?: boolean;
  created_at: string;
}

export interface OfflineOutboxItem {
  id: string;
  idempotency_key: string;
  user_id: string;
  operation_type: 'create_consultation' | 'send_message' | 'create_appointment' | 'save_report';
  payload: any;
  status: 'pending' | 'synced' | 'failed';
  retry_count: number;
  last_error?: string;
  created_at: string;
  updated_at: string;
}
