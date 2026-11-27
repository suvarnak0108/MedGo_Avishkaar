# MedGo — Database Architecture & Schema Specification

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    profiles ||--o{ user_roles : "has"
    profiles ||--o| patient_profiles : "extends"
    profiles ||--o| doctor_profiles : "extends"
    doctor_profiles ||--o{ doctor_specialties : "categorized by"
    specialties ||--o{ doctor_specialties : "contains"
    doctor_profiles ||--o{ doctor_availability : "schedules"
    profiles ||--o{ consultations : "patient creates"
    doctor_profiles ||--o{ consultations : "doctor assigned"
    consultations ||--o| symptom_reports : "contains"
    consultations ||--o{ vital_signs : "records"
    consultations ||--o| clinical_assessments : "evaluated by"
    consultations ||--o| prescriptions : "orders"
    prescriptions ||--o{ prescription_items : "includes"
    consultations ||--o{ consultation_messages : "exchanges"
    consultations ||--o{ referrals : "refers to"
    profiles ||--o{ medication_reminders : "sets"
    profiles ||--o{ consent_records : "grants"
    profiles ||--o{ audit_logs : "triggers"
    profiles ||--o{ processed_operations : "idempotency keys"
```

## 2. Table Catalog

1. `profiles`: Canonical identity record linked to `auth.users(id)` with name, phone, language preference.
2. `user_roles`: Multi-role assignment (`patient`, `doctor`, `admin`) enforcing strict RBAC.
3. `patient_profiles`: Patient demographic attributes, known allergies, chronic illnesses, emergency contacts.
4. `doctor_profiles`: Medical council registration number (e.g. `APMC/2014/89201`), qualifications, verification status (`pending`, `verified`, `rejected`, `suspended`).
5. `specialties`: Curated medical disciplines with localized English, Telugu, and Hindi names.
6. `consultations`: Primary workflow entity tracking consultation lifecycle (`saved_offline`, `pending_sync`, `awaiting_doctor_review`, `under_review`, `referred`, `completed`).
7. `symptom_reports`: Structured patient complaints, duration, severity, and deterministic triage outputs.
8. `vital_signs`: Plausible numerical measurements (Temp °F, BP, Heart Rate, SpO2 %, Blood Sugar).
9. `clinical_assessments`: Doctor-entered clinical findings, provisional diagnosis, treatment instructions.
10. `prescriptions` & `prescription_items`: Electronic prescription items with dosage, frequency, and duration.
11. `healthcare_facilities`: Point-of-interest coordinates, OSM IDs, category (`hospital`, `phc`, `chc`, `pharmacy`, `diagnostic_lab`).
12. `processed_operations`: Unique `idempotency_key` index preventing duplicate offline synchronized records.
