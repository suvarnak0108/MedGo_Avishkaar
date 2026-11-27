import type {
  Consultation,
  DoctorProfile,
  HealthcareFacility,
  Specialty,
  UserProfile
} from '@/types';

export const DEMO_SPECIALTIES: Specialty[] = [
  { id: 'spec-genmed', name: 'General Medicine', name_te: 'జనరల్ మెడిసిన్', name_hi: 'सामान्य चिकित्सा', description: 'Primary care, fevers, infections & acute health issues', icon: 'Stethoscope' },
  { id: 'spec-cardio', name: 'Cardiology', name_te: 'కార్డియాలజీ', name_hi: 'हृदय रोग', description: 'Heart, blood pressure, chest pain & cardiovascular conditions', icon: 'HeartPulse' },
  { id: 'spec-pulmo', name: 'Pulmonology', name_te: 'పల్మోనాలజీ', name_hi: 'श्वसन रोग', description: 'Lungs, asthma, chronic cough, COPD & respiratory diseases', icon: 'Wind' },
  { id: 'spec-derma', name: 'Dermatology', name_te: 'డెర్మటాలజీ', name_hi: 'त्वचा रोग', description: 'Skin rashes, allergies, infections & hair disorders', icon: 'Activity' },
  { id: 'spec-ortho', name: 'Orthopaedics', name_te: 'ఆర్థోపెడిక్స్', name_hi: 'हड्डी रोग', description: 'Bone fractures, joints, arthritis & spinal health', icon: 'Bone' },
  { id: 'spec-neuro', name: 'Neurology', name_te: 'న్యూరాలజీ', name_hi: 'न्यूरोलॉजी', description: 'Headaches, seizures, stroke assessment & nerves', icon: 'Brain' },
  { id: 'spec-paed', name: 'Paediatrics', name_te: 'పీడియాట్రిక్స్', name_hi: 'बाल रोग', description: 'Infant, child and adolescent health and immunization', icon: 'Baby' },
  { id: 'spec-gynae', name: 'Gynaecology', name_te: 'గైనకాలజీ', name_hi: 'स्त्री रोग', description: "Women's reproductive health, prenatal & maternal care", icon: 'UserCheck' },
  { id: 'spec-ent', name: 'ENT (Otolaryngology)', name_te: 'ఇఎన్‌టి', name_hi: 'ईएनटी', description: 'Ear discharge, throat pain, sinusitis & hearing loss', icon: 'Ear' },
  { id: 'spec-ophth', name: 'Ophthalmology', name_te: 'కంటి వైద్యం', name_hi: 'नेत्र रोग', description: 'Vision disturbances, eye infections, cataracts & glaucoma', icon: 'Eye' },
  { id: 'spec-endo', name: 'Endocrinology', name_te: 'ఎండోక్రినాలజీ', name_hi: 'एंडोक्रिनोलॉजी', description: 'Diabetes, thyroid imbalances & metabolic disorders', icon: 'Thermometer' },
  { id: 'spec-psych', name: 'Psychiatry', name_te: 'మానసిక వైద్యం', name_hi: 'मनोचिकित्सा', description: 'Stress, anxiety, depression & sleep disorders', icon: 'Smile' }
];

export const DEMO_USERS: Record<string, UserProfile> = {
  patient: {
    id: 'user-patient-001',
    email: 'patient@medgo.demo',
    full_name: 'Ramesh Naidu',
    phone: '+91 98480 12345',
    language_preference: 'en',
    role: 'patient',
    created_at: '2025-01-10T08:00:00Z',
    updated_at: '2025-01-10T08:00:00Z'
  },
  doctor: {
    id: 'user-doctor-001',
    email: 'doctor@medgo.demo',
    full_name: 'Dr. Ananya Varma, MD',
    phone: '+91 94401 54321',
    language_preference: 'en',
    role: 'doctor',
    created_at: '2024-11-01T09:00:00Z',
    updated_at: '2024-11-01T09:00:00Z'
  },
  admin: {
    id: 'user-admin-001',
    email: 'admin@medgo.demo',
    full_name: 'Srinivas Rao (Health Administrator)',
    phone: '+91 99890 11223',
    language_preference: 'en',
    role: 'admin',
    created_at: '2024-10-01T09:00:00Z',
    updated_at: '2024-10-01T09:00:00Z'
  }
};

export const DEMO_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-001',
    user_id: 'user-doctor-001',
    full_name: 'Dr. Ananya Varma, MD',
    medical_council_reg_number: 'APMC/2014/89201',
    qualifications: 'MBBS, MD (Internal Medicine)',
    experience_years: 11,
    primary_specialty_id: 'spec-genmed',
    specialty_name: 'General Medicine',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu', 'Hindi'],
    facility_affiliation: 'Vijayawada Community Health Centre',
    bio: 'Experienced general physician serving semi-urban and rural outreach clinics in Krishna and Guntur districts.',
    is_available: true
  },
  {
    id: 'doc-002',
    user_id: 'user-doc-002',
    full_name: 'Dr. K. Srinivas Reddy, DM',
    medical_council_reg_number: 'APMC/2010/54122',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    experience_years: 15,
    primary_specialty_id: 'spec-cardio',
    specialty_name: 'Cardiology',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu'],
    facility_affiliation: 'Government General Hospital, Guntur',
    bio: 'Interventional cardiologist providing rural tele-consultation and early ischemic heart disease screening.',
    is_available: true
  },
  {
    id: 'doc-003',
    user_id: 'user-doc-003',
    full_name: 'Dr. Priya Sharma, MD',
    medical_council_reg_number: 'MCI/2016/77812',
    qualifications: 'MBBS, MD (Pulmonology)',
    experience_years: 8,
    primary_specialty_id: 'spec-pulmo',
    specialty_name: 'Pulmonology',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Hindi'],
    facility_affiliation: 'District Hospital, Machilipatnam',
    bio: 'Dedicated pulmonologist specialized in asthma management, post-viral respiratory distress and rural biomass smoke exposure.',
    is_available: true
  },
  {
    id: 'doc-004',
    user_id: 'user-doc-004',
    full_name: 'Dr. B. Venkat Rao, MS',
    medical_council_reg_number: 'APMC/2008/33219',
    qualifications: 'MBBS, MS (Orthopaedics)',
    experience_years: 16,
    primary_specialty_id: 'spec-ortho',
    specialty_name: 'Orthopaedics',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu'],
    facility_affiliation: 'Area Hospital, Gudivada',
    bio: 'Orthopaedic surgeon consulting for rural farm injuries, osteoarthritis, and joint rehabilitation.',
    is_available: true
  },
  {
    id: 'doc-005',
    user_id: 'user-doc-005',
    full_name: 'Dr. Sneha Latha, MD',
    medical_council_reg_number: 'APMC/2018/66432',
    qualifications: 'MBBS, MD (Dermatology)',
    experience_years: 6,
    primary_specialty_id: 'spec-derma',
    specialty_name: 'Dermatology',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu', 'Hindi'],
    facility_affiliation: 'Nuzvid Civil Hospital',
    bio: 'Specialist in topical dermatoses, infectious skin ailments, and allergic contact dermatitis.',
    is_available: true
  },
  {
    id: 'doc-006',
    user_id: 'user-doc-006',
    full_name: 'Dr. M. Haritha, DNB',
    medical_council_reg_number: 'APMC/2015/44109',
    qualifications: 'MBBS, DNB (Paediatrics)',
    experience_years: 9,
    primary_specialty_id: 'spec-paed',
    specialty_name: 'Paediatrics',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu'],
    facility_affiliation: 'Maternity & Child Hospital, Mangalagiri',
    bio: 'Paediatrician passionate about infant growth monitoring, nutrition in rural children, and seasonal infections.',
    is_available: true
  },
  {
    id: 'doc-007',
    user_id: 'user-doc-007',
    full_name: 'Dr. P. Rajesh, DM',
    medical_council_reg_number: 'APMC/2012/12984',
    qualifications: 'MBBS, MD, DM (Neurology)',
    experience_years: 13,
    primary_specialty_id: 'spec-neuro',
    specialty_name: 'Neurology',
    verification_status: 'verified',
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu', 'Hindi'],
    facility_affiliation: 'AIIMS Mangalagiri Tele-clinic',
    bio: 'Neurologist with focus on stroke prevention, neuropathy, and chronic migraine management.',
    is_available: true
  },
  {
    id: 'doc-008',
    user_id: 'user-doc-008',
    full_name: 'Dr. Sunita Devi, MS',
    medical_council_reg_number: 'APMC/2019/99031',
    qualifications: 'MBBS, MS (Obstetrics & Gynaecology)',
    experience_years: 5,
    primary_specialty_id: 'spec-gynae',
    specialty_name: 'Gynaecology',
    verification_status: 'pending', // Unverified demo doctor to test admin approval!
    consultation_fee: 0,
    languages_spoken: ['English', 'Telugu', 'Hindi'],
    facility_affiliation: 'Ibrahimpatnam PHC',
    bio: 'New applicant for community tele-consultations.',
    is_available: false
  }
];

export const DEMO_FACILITIES: HealthcareFacility[] = [
  {
    id: 'fac-001',
    name: 'Government General Hospital (Old GGH)',
    category: 'hospital',
    address: 'Hanumanpet, Near Railway Station, Vijayawada',
    district: 'NTR District',
    state: 'Andhra Pradesh',
    pincode: '520003',
    phone: '0866-2578333',
    latitude: 16.5186,
    longitude: 80.6201,
    is_emergency_ready: true,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  },
  {
    id: 'fac-002',
    name: 'Community Health Centre (CHC) Ibrahimpatnam',
    category: 'chc',
    address: 'Ferry Road, Ibrahimpatnam',
    district: 'NTR District',
    state: 'Andhra Pradesh',
    pincode: '521456',
    phone: '0866-2882234',
    latitude: 16.5861,
    longitude: 80.5284,
    is_emergency_ready: true,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  },
  {
    id: 'fac-003',
    name: 'Primary Health Centre (PHC) Kankipadu',
    category: 'phc',
    address: 'Main Road, Kankipadu Village',
    district: 'Krishna District',
    state: 'Andhra Pradesh',
    pincode: '521151',
    phone: '0866-2822108',
    latitude: 16.4357,
    longitude: 80.7512,
    is_emergency_ready: false,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  },
  {
    id: 'fac-004',
    name: 'Sanjeevani Pradhan Mantri Jan Aushadhi Kendra (Pharmacy)',
    category: 'pharmacy',
    address: 'Beside Bus Complex, Governorpet, Vijayawada',
    district: 'NTR District',
    state: 'Andhra Pradesh',
    pincode: '520002',
    phone: '+91 94412 88776',
    latitude: 16.5112,
    longitude: 80.6289,
    is_emergency_ready: false,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  },
  {
    id: 'fac-005',
    name: 'Vijaya Diagnostic & Pathology Centre',
    category: 'diagnostic_lab',
    address: 'Eluru Road, Near Ramavarappadu Ring, Vijayawada',
    district: 'NTR District',
    state: 'Andhra Pradesh',
    pincode: '520008',
    phone: '0866-2431199',
    latitude: 16.5298,
    longitude: 80.6621,
    is_emergency_ready: false,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  },
  {
    id: 'fac-006',
    name: 'All India Institute of Medical Sciences (AIIMS) Mangalagiri',
    category: 'emergency',
    address: 'NH-16, Mangalagiri Rural',
    district: 'Guntur District',
    state: 'Andhra Pradesh',
    pincode: '522503',
    phone: '08645-280000',
    latitude: 16.4419,
    longitude: 80.5746,
    is_emergency_ready: true,
    is_verified: true,
    source: 'curated_demo',
    last_updated: '2025-01-15T00:00:00Z'
  }
];

export const INITIAL_CONSULTATIONS: Consultation[] = [
  {
    id: 'c-demo-001',
    idempotency_key: 'idemp-001',
    patient_id: 'user-patient-001',
    patient_name: 'Ramesh Naidu',
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Ananya Varma, MD',
    specialty_id: 'spec-genmed',
    specialty_name: 'General Medicine',
    status: 'completed',
    triage_priority: 'routine',
    is_emergency: false,
    chief_complaint: 'Seasonal fever with body aches for 3 days after harvesting work',
    symptoms: {
      primary_symptoms: ['Fever', 'Body ache', 'Mild dry cough'],
      duration: '3 days',
      severity: 'mild',
      associated_symptoms: ['Headache', 'Loss of appetite'],
      vitals: {
        temperature_f: 100.4,
        blood_pressure_systolic: 122,
        blood_pressure_diastolic: 78,
        heart_rate_bpm: 82,
        oxygen_saturation_percent: 98
      }
    },
    assessment: {
      id: 'assess-001',
      consultation_id: 'c-demo-001',
      doctor_id: 'doc-001',
      doctor_name: 'Dr. Ananya Varma, MD',
      presenting_complaint: '3-day low-grade viral febrile illness with myalgia',
      clinical_observations: 'Alert, well hydrated. SpO2 98% on room air. No chest signs or respiratory distress.',
      provisional_diagnosis: 'Acute Viral Syndrome (Post-Harvest Physical Exhaustion & Seasonal Viral)',
      treatment_instructions: 'Adequate hydration (2.5 - 3 liters daily with ORS/coconut water), rest for 48 hours.',
      follow_up_instructions: 'Seek urgent review if fever rises above 102°F or if any rash/breathing difficulty develops.',
      created_at: '2025-01-12T10:30:00Z',
      updated_at: '2025-01-12T10:30:00Z'
    },
    prescription: {
      id: 'rx-001',
      consultation_id: 'c-demo-001',
      doctor_id: 'doc-001',
      patient_id: 'user-patient-001',
      doctor_name: 'Dr. Ananya Varma, MD',
      patient_name: 'Ramesh Naidu',
      notes: 'DEMO — NOT VALID FOR CLINICAL USE. Take medicines strictly after meals.',
      items: [
        {
          medication_name: 'Paracetamol',
          strength: '650 mg',
          dosage: '1 tablet',
          frequency: 'Three times daily after food (SOS for fever)',
          duration: '3 days',
          instructions: 'Maintain at least 6 hours gap between doses'
        },
        {
          medication_name: 'Oral Rehydration Salts (ORS)',
          strength: 'Standard sachet',
          dosage: '1 packet in 1 liter clean drinking water',
          frequency: 'Sip throughout the day',
          duration: '3 days',
          instructions: 'Discard unused solution after 24 hours'
        }
      ],
      created_at: '2025-01-12T10:35:00Z'
    },
    created_at: '2025-01-12T09:15:00Z',
    updated_at: '2025-01-12T10:35:00Z',
    completed_at: '2025-01-12T10:35:00Z'
  },
  {
    id: 'c-demo-002',
    idempotency_key: 'idemp-002',
    patient_id: 'user-patient-001',
    patient_name: 'Ramesh Naidu',
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Ananya Varma, MD',
    specialty_id: 'spec-pulmo',
    specialty_name: 'Pulmonology',
    status: 'referred',
    triage_priority: 'priority',
    is_emergency: false,
    chief_complaint: 'Persistent dry cough and night wheezing for past 3 weeks',
    symptoms: {
      primary_symptoms: ['Persistent cough', 'Wheezing at night', 'Mild breathlessness on climbing stairs'],
      duration: '3 weeks',
      severity: 'moderate',
      associated_symptoms: ['Chest tightness in early mornings'],
      vitals: {
        temperature_f: 98.6,
        blood_pressure_systolic: 128,
        blood_pressure_diastolic: 82,
        heart_rate_bpm: 88,
        oxygen_saturation_percent: 95
      }
    },
    assessment: {
      id: 'assess-002',
      consultation_id: 'c-demo-002',
      doctor_id: 'doc-001',
      doctor_name: 'Dr. Ananya Varma, MD',
      presenting_complaint: 'Subacute nocturnal cough and expiratory wheeze with biomass fuel exposure history',
      clinical_observations: 'Expiratory wheezing on bilateral lower lung fields. SpO2 95%.',
      provisional_diagnosis: 'Adult-Onset Bronchial Asthma / Reactive Airway Disease',
      treatment_instructions: 'Avoid smoke exposure. Warm water intake. Referred to Pulmonologist for Spirometry.',
      recommended_investigations: 'Spirometry (PFT) and Chest X-Ray PA View at Area Hospital Gudivada',
      follow_up_instructions: 'Consult Dr. Priya Sharma (Pulmonologist) with spirometry report.',
      created_at: '2025-01-18T14:10:00Z',
      updated_at: '2025-01-18T14:10:00Z'
    },
    created_at: '2025-01-18T11:00:00Z',
    updated_at: '2025-01-18T14:10:00Z'
  },
  {
    id: 'c-demo-003',
    idempotency_key: 'idemp-003',
    patient_id: 'user-patient-002',
    patient_name: 'Lakshmi Devi',
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Ananya Varma, MD',
    specialty_id: 'spec-genmed',
    specialty_name: 'General Medicine',
    status: 'awaiting_doctor_review',
    triage_priority: 'priority',
    is_emergency: false,
    chief_complaint: 'Burning sensation in stomach, severe nausea, unable to eat since yesterday',
    symptoms: {
      primary_symptoms: ['Upper abdominal burning pain', 'Nausea', 'Vomiting after meals'],
      duration: '2 days',
      severity: 'moderate',
      associated_symptoms: ['Sour belching', 'Weakness'],
      vitals: {
        temperature_f: 99.1,
        blood_pressure_systolic: 110,
        blood_pressure_diastolic: 72,
        heart_rate_bpm: 90,
        oxygen_saturation_percent: 97
      }
    },
    created_at: '2025-01-20T07:45:00Z',
    updated_at: '2025-01-20T07:45:00Z'
  }
];
