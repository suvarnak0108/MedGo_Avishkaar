-- ==============================================================================
-- MEDGO HEALTHCARE PLATFORM - POSTGRESQL INITIAL SCHEMA
-- Compliant with PostgreSQL 15+, Supabase RLS, and strict healthcare isolation
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en', 'te', 'hi')),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. USER ROLES
CREATE TYPE user_role_type AS ENUM ('patient', 'doctor', 'admin');

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role user_role_type NOT NULL DEFAULT 'patient',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_user_role UNIQUE (user_id, role)
);

-- 3. PATIENT PROFILES
CREATE TABLE IF NOT EXISTS public.patient_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    blood_group TEXT,
    village_town TEXT,
    district TEXT,
    state TEXT DEFAULT 'Andhra Pradesh',
    pincode TEXT,
    emergency_contact_phone TEXT,
    known_allergies TEXT[] DEFAULT ARRAY[]::TEXT[],
    chronic_conditions TEXT[] DEFAULT ARRAY[]::TEXT[],
    current_medications TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. SPECIALTIES
CREATE TABLE IF NOT EXISTS public.specialties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    name_te TEXT,
    name_hi TEXT,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. DOCTOR PROFILES
CREATE TYPE doctor_verification_status AS ENUM ('pending', 'verified', 'rejected', 'suspended');

CREATE TABLE IF NOT EXISTS public.doctor_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    medical_council_reg_number TEXT NOT NULL,
    qualifications TEXT NOT NULL,
    experience_years INTEGER DEFAULT 0,
    primary_specialty_id UUID REFERENCES public.specialties(id),
    verification_status doctor_verification_status DEFAULT 'pending' NOT NULL,
    verification_notes TEXT,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES public.profiles(id),
    consultation_fee NUMERIC(10, 2) DEFAULT 0.00,
    languages_spoken TEXT[] DEFAULT ARRAY['en']::TEXT[],
    facility_affiliation TEXT,
    bio TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. DOCTOR SPECIALTIES (Many to Many)
CREATE TABLE IF NOT EXISTS public.doctor_specialties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    specialty_id UUID NOT NULL REFERENCES public.specialties(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_doctor_specialty UNIQUE (doctor_id, specialty_id)
);

-- 7. DOCTOR AVAILABILITY
CREATE TABLE IF NOT EXISTS public.doctor_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun, 6=Sat
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_duration_minutes INTEGER DEFAULT 20,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. CONSULTATIONS LIFECYCLE
CREATE TYPE consultation_status AS ENUM (
    'draft',
    'saved_offline',
    'pending_sync',
    'submitted',
    'awaiting_doctor_review',
    'under_review',
    'referred',
    'completed',
    'cancelled',
    'sync_failed'
);

CREATE TYPE triage_priority AS ENUM (
    'emergency',
    'priority',
    'routine',
    'insufficient_information'
);

CREATE TABLE IF NOT EXISTS public.consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    idempotency_key TEXT UNIQUE,
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES public.doctor_profiles(id) ON DELETE SET NULL,
    specialty_id UUID REFERENCES public.specialties(id) ON DELETE SET NULL,
    status consultation_status DEFAULT 'submitted' NOT NULL,
    triage_priority triage_priority DEFAULT 'routine' NOT NULL,
    is_emergency BOOLEAN DEFAULT FALSE,
    emergency_warning_notes TEXT,
    chief_complaint TEXT NOT NULL,
    consultation_notes TEXT,
    meeting_link TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    reviewed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- 9. SYMPTOM REPORTS
CREATE TABLE IF NOT EXISTS public.symptom_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID UNIQUE NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    primary_symptoms TEXT[] NOT NULL,
    duration TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
    associated_symptoms TEXT[] DEFAULT ARRAY[]::TEXT[],
    notes TEXT,
    body_location TEXT,
    ai_summary JSONB,
    offline_triage_result JSONB,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. VITAL SIGNS
CREATE TABLE IF NOT EXISTS public.vital_signs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    temperature_f NUMERIC(4, 1),
    blood_pressure_systolic INTEGER,
    blood_pressure_diastolic INTEGER,
    heart_rate_bpm INTEGER,
    oxygen_saturation_percent INTEGER,
    blood_glucose_mg_dl NUMERIC(5, 1),
    recorded_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 11. CLINICAL ASSESSMENTS
CREATE TABLE IF NOT EXISTS public.clinical_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID UNIQUE NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    presenting_complaint TEXT NOT NULL,
    clinical_observations TEXT NOT NULL,
    provisional_diagnosis TEXT NOT NULL,
    recommended_investigations TEXT,
    treatment_instructions TEXT NOT NULL,
    follow_up_instructions TEXT,
    follow_up_date DATE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 12. APPOINTMENTS
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'rescheduled');
CREATE TYPE appointment_mode AS ENUM ('in_person', 'video', 'chat');

CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    consultation_id UUID REFERENCES public.consultations(id) ON DELETE SET NULL,
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    mode appointment_mode DEFAULT 'chat' NOT NULL,
    status appointment_status DEFAULT 'confirmed' NOT NULL,
    reason TEXT NOT NULL,
    meeting_link TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT no_overlapping_appointments UNIQUE (doctor_id, appointment_date, start_time)
);

-- 13. CONSULTATION MESSAGES
CREATE TABLE IF NOT EXISTS public.consultation_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    attachment_url TEXT,
    attachment_name TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    client_message_id TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 14. MEDICAL REPORTS
CREATE TABLE IF NOT EXISTS public.medical_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    consultation_id UUID REFERENCES public.consultations(id) ON DELETE SET NULL,
    report_title TEXT NOT NULL,
    report_type TEXT DEFAULT 'lab_report',
    file_url TEXT NOT NULL,
    file_size_bytes INTEGER,
    mime_type TEXT,
    extracted_text TEXT,
    ai_summary TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 15. PRESCRIPTIONS
CREATE TABLE IF NOT EXISTS public.prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID UNIQUE NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 16. PRESCRIPTION ITEMS
CREATE TABLE IF NOT EXISTS public.prescription_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prescription_id UUID NOT NULL REFERENCES public.prescriptions(id) ON DELETE CASCADE,
    medication_name TEXT NOT NULL,
    strength TEXT NOT NULL, -- e.g., '500mg'
    dosage TEXT NOT NULL,   -- e.g., '1 tablet'
    frequency TEXT NOT NULL,-- e.g., 'Twice daily after meals'
    duration TEXT NOT NULL, -- e.g., '5 days'
    instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 17. REFERRALS
CREATE TABLE IF NOT EXISTS public.referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
    referring_doctor_id UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_specialty_id UUID NOT NULL REFERENCES public.specialties(id) ON DELETE CASCADE,
    referred_to_doctor_id UUID REFERENCES public.doctor_profiles(id),
    reason_for_referral TEXT NOT NULL,
    clinical_notes TEXT,
    urgency TEXT DEFAULT 'routine' CHECK (urgency IN ('routine', 'urgent', 'immediate')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed')),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 18. MEDICATION REMINDERS
CREATE TABLE IF NOT EXISTS public.medication_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    prescription_item_id UUID REFERENCES public.prescription_items(id) ON DELETE SET NULL,
    medication_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    scheduled_time TIME NOT NULL,
    frequency TEXT DEFAULT 'daily',
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 19. HEALTHCARE FACILITIES
CREATE TABLE IF NOT EXISTS public.healthcare_facilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    osm_id TEXT,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('hospital', 'clinic', 'pharmacy', 'phc', 'chc', 'diagnostic_lab', 'emergency')),
    address TEXT,
    district TEXT,
    state TEXT DEFAULT 'Andhra Pradesh',
    pincode TEXT,
    phone TEXT,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    is_emergency_ready BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT TRUE,
    source TEXT DEFAULT 'osm',
    last_updated TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 20. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    link TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 21. EMERGENCY CONTACTS
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    contact_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 22. CONSENT RECORDS
CREATE TABLE IF NOT EXISTS public.consent_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    consent_type TEXT NOT NULL, -- e.g. 'telemedicine_terms', 'ai_processing', 'offline_local_storage'
    is_granted BOOLEAN NOT NULL DEFAULT TRUE,
    ip_address TEXT,
    user_agent TEXT,
    granted_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 23. AUDIT LOGS (Operational, non-clinical data only)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 24. PROCESSED OPERATIONS (Sync Idempotency)
CREATE TABLE IF NOT EXISTS public.processed_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    idempotency_key TEXT UNIQUE NOT NULL,
    operation_type TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    response_payload JSONB,
    processed_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_consultations_patient ON public.consultations(patient_id);
CREATE INDEX IF NOT EXISTS idx_consultations_doctor ON public.consultations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON public.consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_triage ON public.consultations(triage_priority);
CREATE INDEX IF NOT EXISTS idx_consultation_messages ON public.consultation_messages(consultation_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON public.appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_facilities_coords ON public.healthcare_facilities(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_facilities_category ON public.healthcare_facilities(category);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vital_signs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processed_operations ENABLE ROW LEVEL SECURITY;

-- Helper function to check user role
CREATE OR REPLACE FUNCTION public.has_role(req_user_id UUID, req_role user_role_type)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = req_user_id AND role = req_role
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can view and edit their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Specialties: Publicly readable by all authenticated users
CREATE POLICY "Specialties readable by authenticated" ON public.specialties
    FOR SELECT TO authenticated USING (true);

-- Doctor Profiles: Publicly readable for verified doctors, own profile editable
CREATE POLICY "Read verified doctors" ON public.doctor_profiles
    FOR SELECT TO authenticated USING (verification_status = 'verified' OR user_id = auth.uid());

CREATE POLICY "Doctors can update own profile" ON public.doctor_profiles
    FOR UPDATE USING (user_id = auth.uid());

-- Consultations: Patient sees own; Doctor sees assigned or unassigned queue
CREATE POLICY "Patients can view own consultations" ON public.consultations
    FOR SELECT USING (auth.uid() = patient_id);

CREATE POLICY "Patients can create consultations" ON public.consultations
    FOR INSERT WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Doctors can view relevant consultations" ON public.consultations
    FOR SELECT USING (
        doctor_id IN (SELECT id FROM public.doctor_profiles WHERE user_id = auth.uid())
        OR (doctor_id IS NULL AND status IN ('submitted', 'awaiting_doctor_review'))
    );

CREATE POLICY "Doctors can update assigned consultations" ON public.consultations
    FOR UPDATE USING (
        doctor_id IN (SELECT id FROM public.doctor_profiles WHERE user_id = auth.uid())
        OR (doctor_id IS NULL AND status IN ('submitted', 'awaiting_doctor_review'))
    );

-- Clinical Assessments: Only doctors can insert/update, patient can read
CREATE POLICY "Patients read assessments for own consultation" ON public.clinical_assessments
    FOR SELECT USING (
        consultation_id IN (SELECT id FROM public.consultations WHERE patient_id = auth.uid())
    );

CREATE POLICY "Doctors manage assessments" ON public.clinical_assessments
    FOR ALL USING (
        doctor_id IN (SELECT id FROM public.doctor_profiles WHERE user_id = auth.uid())
    );

-- Facilities: Publicly readable
CREATE POLICY "Facilities readable by all" ON public.healthcare_facilities
    FOR SELECT USING (true);
