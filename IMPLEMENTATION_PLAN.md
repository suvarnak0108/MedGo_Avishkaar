# MedGo — Comprehensive Implementation Plan
**Tagline:** Healthcare Solutions on the Go  
**Target Region:** India (Rural and Semi-Urban Communities)  
**Hackathon Target Duration:** 24 Hours  
**Team Allocation:** 2 Developer Persona (Frontend/UX & Backend/Clinical Workflows)  

---

## 1. Executive Summary & Problem Space

Rural and semi-urban communities across India face severe bottlenecks in healthcare:
- **Scarcity of Specialists:** Travel distances to district headquarters or tertiary hospitals range from 30km to 150km.
- **Unreliable Connectivity:** 2G/3G connectivity or intermittent power means standard cloud-only telemedicine apps fail.
- **Language Barriers:** Medical interfaces are predominantly in English; rural patients require Telugu, Hindi, or conversational voice/simplified interfaces.
- **Delayed Warning Sign Detection:** Lack of triage leads either to ignored critical emergencies (acute coronary syndrome, stroke, severe respiratory distress) or overwhelming of tertiary centres with routine complaints.

**MedGo's Solution:**  
An offline-first, multilingual Progressive Web Application (PWA) with deterministic rule-based clinical emergency screening, intelligent asynchronous doctor review, specialist referrals, OpenStreetMap/Overpass facility locator, offline Dexie.js persistent outbox, and optional Gemini-assisted case summarization with clinical fallback.

---

## 2. Architecture & Tech Stack

```
+-----------------------------------------------------------------------------------+
|                                  USER CLIENT                                      |
|  React 18/19 + Vite + TypeScript + Tailwind CSS + Lucide Icons + PWA (Workbox)    |
|                                                                                   |
|  [Presentation Layer]                                                             |
|  - Patient Portal (Symptom Intake, History, Prescriptions, Facilities, Emergency) |
|  - Doctor Portal (Triage Queue, Clinical Assessment, Prescriptions, Referrals)     |
|  - Admin Portal (Doctor Approvals, Specialties, Facility Ops, System Audit)       |
|  - Multilingual Engine (i18next: English, Telugu - తెలుగు, Hindi - हिन्दी)         |
|  - Accessibility Layer (High Contrast, Large Touch Targets, Speech Synthesis)    |
|                                                                                   |
|  [State & Data Layer]                                                             |
|  - Zustand (Session, UI State, Connectivity State)                                |
|  - TanStack Query (Server State, Background Refresh)                              |
|  - Offline-First Engine (Dexie.js IndexedDB: Outbox, Cache, Records, Facilities)  |
|  - Sync Engine (Auto-reconnect, exponential backoff, UUID idempotency)            |
|  - Rule-Based Triage Engine (Deterministic offline red-flag classifier)           |
+-----------------------------------------------------------------------------------+
                                   |          ^
         (Offline IndexedDB)       |          |  (Online HTTPS / WSS)
                                   v          |
+-----------------------------------------------------------------------------------+
|                             SUPABASE BACKEND                                      |
|  - PostgreSQL 15+ (Relational schema, UTC, Constraints, Indexes)                  |
|  - Row Level Security (RLS) ensuring strict cross-tenant & role isolation         |
|  - Supabase Auth (Email/Password, Seeded Demo Accounts, Role RBAC)                |
|  - Supabase Realtime (Consultation Messaging, Status Updates)                     |
|  - Supabase Storage (Encrypted / Signed URL Medical Document Uploads)             |
|  - Supabase Edge Functions (Gemini 1.5 Flash Case Summarization & Redaction)      |
+-----------------------------------------------------------------------------------+
                                   |
         (External Integrations with Fallback)
         - OpenStreetMap & Overpass API (Facility Discovery with cached fallback)
         - Jitsi Meet API (Video Consultation with messaging fallback)
         - Google Gemini 1.5 API (Optional AI summarization with deterministic mode)
```

---

## 3. Core Modules & Specifications

### 3.1 Offline-First Outbox Pattern
- **Dexie.js Tables:**
  - `consultation_outbox`: `{ id, idempotency_key, payload, status: 'pending'|'synced'|'failed', retries, createdAt }`
  - `message_outbox`: `{ id, consultation_id, text, attachments, status, createdAt }`
  - `cached_facilities`: `{ id, name, category, lat, lon, distance, phone, cachedAt }`
  - `cached_records`: `{ id, patient_id, type, data, cachedAt }`
  - `medication_reminders`: `{ id, medicine_name, dosage, time, frequency, active }`
- **Sync Protocol:**
  1. On connectivity event or app mount, verify actual reachability via health check.
  2. Read all `'pending'` and `'failed'` records ordered by timestamp.
  3. Dispatch to Supabase with idempotency keys.
  4. Server enforces deduplication via unique index on `processed_operations(idempotency_key)`.
  5. Mark record as synced; keep local copy for offline browsing.

### 3.2 Deterministic Clinical Rule-Based Triage (Offline)
- Immediate Emergency Detection without waiting for AI or doctor:
  - Severe chest pain / pressure radiating to arm or jaw (Potential ACS)
  - Sudden onset slurred speech, facial droop, unilateral limb weakness (FAST stroke criteria)
  - Severe dyspnea / stridor / oxygen saturation < 90% (Respiratory failure)
  - Active uncontrolled hemorrhaging
  - Altered mental status / syncope / sudden unconsciousness
  - Anaphylaxis signs (swelling of lips/tongue + breathlessness)
- Classification Levels:
  1. **EMERGENCY (Red):** Immediate advice to dial 112/108, nearest emergency facility pinned, siren alert banner, no questionnaire blockage.
  2. **PRIORITY (Amber):** Clinician review required within 2-4 hours.
  3. **ROUTINE (Green):** Standard review within 12-24 hours.
  4. **INSUFFICIENT (Gray):** Prompts for more detail.

### 3.3 Role-Based Access Control (RBAC) & 3 Personas
- **Patient:**
  - Submit symptoms (online or offline)
  - Discover doctors & specialists
  - Access digital health records & download PDF prescriptions
  - Discover nearby facilities on OSM map with offline caching
  - Emergency 112 / 108 direct one-touch assist
- **Doctor:**
  - Must be administrator-approved (unverified status on registration)
  - Triage queue sorted by clinical severity (Emergency/Priority/Routine)
  - Split-pane consultation workspace: symptoms + reports + clinical assessment + prescription builder + referral
  - Real-time consultation chat with patient
- **Administrator:**
  - Approve/reject doctor registrations & verify medical council registration numbers
  - Manage medical specialties & facility seed data
  - Audit logs & operational system metrics (anonymized, non-clinical)

### 3.4 Multilingual Support
- Built-in complete i18n offline translation catalogs:
  - English (`en`)
  - Telugu (`te` - తెలుగు)
  - Hindi (`hi` - हिन्दी)
- Covers navigation, form labels, common symptoms, emergency instructions, triage notices, and prescription terminology.

---

## 4. Work Allocation & Phased Delivery

| Phase | Duration | Scope | Deliverables |
|---|---|---|---|
| **Phase 0** | Hr 0-2 | Setup, Architecture, Schema, Project Skeleton | Plan, Tasks, DB Migrations, Types, Vite+Tailwind setup |
| **Phase 1** | Hr 2-8 | Essential Healthcare Workflow | Landing Page, Auth (3 Roles + Demo Accounts), Symptom Intake, Offline Triage, Doctor Queue & Assessment |
| **Phase 2** | Hr 8-13 | Offline-First & Facility Discovery | PWA Manifest, Service Worker, Dexie.js Outbox, Sync Manager, OSM/Overpass Facility Locator + Offline Cache |
| **Phase 3** | Hr 13-18 | Localization & Advanced Consultations | English/Telugu/Hindi i18n, Doctor Directory, Specialist Referrals, Realtime Messaging, PDF Prescriptions |
| **Phase 4** | Hr 18-21 | Polish, Reminders & Resilience | Medication Reminders, Jitsi Video Consultation Link, Speech-to-Text, Gemini Edge Function with deterministic fallback |
| **Phase 5** | Hr 21-24 | Automated Testing & Deployment | Vitest Unit Tests, E2E tests, Production Build, Vercel & Supabase Config, Verification & Docs |

---

## 5. Security, Ethics & Privacy
- **Strict Clinical Disclaimers:** Visible watermark: "PROTOTYPE FOR DEMONSTRATION — NOT A SUBSTITUTE FOR IN-PERSON EMERGENCY CARE".
- **AI Safety:** AI never prescribes or diagnoses independently. Deterministic red flags always supersede AI advice.
- **Row Level Security:** Patients cannot access other patients' records; Doctors only access assigned or consented consultations.
- **Data Minimization:** No storage of non-essential PII. Offline IndexedDB cleanable with single click.
