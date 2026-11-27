-- ==============================================================================
-- MEDGO SUPABASE PERMISSIONS & SEED DATA
-- ==============================================================================

-- 1. Grant table access to anon and authenticated roles
-- (PostgreSQL Row Level Security policies will continue to enforce role isolation)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated;

-- 2. Ensure public read access for facilities and specialties
CREATE POLICY "Public read specialties" ON public.specialties
    FOR SELECT USING (true);

CREATE POLICY "Public read facilities" ON public.healthcare_facilities
    FOR SELECT USING (true);

-- 3. Seed initial specialties
INSERT INTO public.specialties (id, name, name_te, name_hi, description, icon)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'General Medicine', 'జనరల్ మెడిసిన్', 'सामान्य चिकित्सा', 'Primary care, fevers, infections & acute health issues', 'Stethoscope'),
  ('a0000000-0000-0000-0000-000000000002', 'Cardiology', 'కార్డియాలజీ', 'हृदय रोग', 'Heart, blood pressure, chest pain & cardiovascular conditions', 'HeartPulse'),
  ('a0000000-0000-0000-0000-000000000003', 'Pulmonology', 'పల్మోనాలజీ', 'श्वसन रोग', 'Lungs, asthma, chronic cough, COPD & respiratory diseases', 'Wind'),
  ('a0000000-0000-0000-0000-000000000004', 'Dermatology', 'డెర్మటాలజీ', 'त्वचा रोग', 'Skin rashes, allergies, infections & hair disorders', 'Activity'),
  ('a0000000-0000-0000-0000-000000000005', 'Orthopaedics', 'ఆర్థోపెడిక్స్', 'हड्डी रोग', 'Bone fractures, joints, arthritis & spinal health', 'Bone'),
  ('a0000000-0000-0000-0000-000000000006', 'Neurology', 'న్యూరాలజీ', 'न्यूरोलॉजी', 'Headaches, seizures, stroke assessment & nerves', 'Brain'),
  ('a0000000-0000-0000-0000-000000000007', 'Paediatrics', 'పీడియాట్రిక్స్', 'बाल रोग', 'Infant, child and adolescent health and immunization', 'Baby'),
  ('a0000000-0000-0000-0000-000000000008', 'Gynaecology', 'గైనకాలజీ', 'स्त्री रोग', 'Womens reproductive health, prenatal & maternal care', 'UserCheck')
ON CONFLICT (name) DO NOTHING;
