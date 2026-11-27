# MedGo — Healthcare Solutions on the Go
> **Faster Diagnostics and Specialist Access in Rural and Semi-Urban India**  
> *An offline-first, multilingual, human-in-the-loop telemedicine & clinical decision support Progressive Web Application (PWA).*

---

```
                       ___  ___          _ _____       
                       |  \/  |         | |  __ \      
                       | .  . | ___   __| | |  \/ ___  
                       | |\/| |/ _ \ / _` | | __ / _ \ 
                       | |  | |  __/| (_| | |_\ \ (_) |
                       \_|  |_/\___| \__,_|\____/\___/ 
                                                       
                +-----------------------------------------------+
                |     H E A L T H C A R E   O N   T H E   G O   |
                +-----------------------------------------------+
```

---

## 1. Executive Summary & Problem Space

Over 65% of India's population resides in semi-urban and rural regions, where healthcare delivery suffers from three critical bottlenecks:
1. **Specialist Deficit:** Specialist-to-patient ratios are up to 10× lower than in Tier-1 metropolitan centres. Patients must travel 30km to 150km to district hospitals for basic evaluations.
2. **Connectivity Fragility:** Intermittent 2G/3G networks, cell tower brownouts, and power cuts render standard cloud-dependent telemedicine platforms unusable.
3. **Delayed Warning Sign Recognition:** Life-threatening emergencies (Acute Coronary Syndromes, strokes, respiratory failure, uncontrolled hemorrhages) often go unrecognized until critical hours have elapsed.

**MedGo directly solves these challenges** by pairing an **offline-first persistent IndexedDB outbox architecture** with a **deterministic clinical rule-based triage engine**, **multilingual interface (English, Telugu - తెలుగు, Hindi - हिन्दी)**, **doctor-led consultation workspace**, **electronic prescriptions**, and an **OpenStreetMap facility discovery locator with offline caching**.

---

## 2. System Architecture

```mermaid
flowchart TD
    subgraph Client["MedGo Progressive Web Application (PWA)"]
        UI["Presentation Layer\n(React 18 + Tailwind CSS + Lucide)"]
        I18N["Multilingual Engine\n(English / Telugu / Hindi)"]
        Speech["Web Speech Recognition & Synthesis"]
        TriageEngine["Offline Rule-Based Triage Engine\n(AHA ACS / FAST Stroke / WHO IMAI)"]
        SyncManager["Sync & Connectivity Manager\n(Auto-retry, UUID Idempotency)"]
        DexieDB[("Dexie.js IndexedDB\nOutbox | Cache | Records | Facilities")]
    end

    subgraph Backend["Cloud Infrastructure & APIs"]
        SupaAuth["Supabase Authentication & RBAC"]
        SupaDB[("PostgreSQL 15 Database\n24 Tables + Row Level Security")]
        SupaRealtime["Supabase Realtime Messaging"]
        OSM["OpenStreetMap & Overpass API"]
        Jitsi["Jitsi Meet Tele-Consultation"]
        Gemini["Google Gemini 1.5 Flash (Edge Function)"]
    end

    UI --> TriageEngine
    UI --> I18N
    UI --> Speech
    UI <--> DexieDB
    SyncManager <--> DexieDB
    SyncManager ===|Online HTTPS / WSS Sync| SupaDB
    UI -.->|Overpass API / Tile Caching| OSM
    UI -.->|Video Call Link| Jitsi
    SupaDB -.->|Case Summarization| Gemini
```

---

## 3. End-to-End Consultation Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient (Rural / Semi-Urban)
    participant PWA as MedGo Client (Offline-Ready)
    participant Engine as Deterministic Triage Engine
    participant Outbox as Dexie.js Outbox (Local IndexedDB)
    participant Server as Supabase Cloud Backend
    actor Doctor as Attending Doctor (Clinical Workspace)

    Patient->>PWA: Enters Symptoms (Voice / Telugu / Hindi / English)
    PWA->>Engine: Evaluates Symptoms & Vital Signs
    alt Emergency Red Flag Detected
        Engine-->>PWA: EMERGENCY ALERT (ACS / Stroke / Shock)
        PWA-->>Patient: Displays 112 / 108 Emergency Banner & Nearest Hospital
    else Non-Emergency Case
        Engine-->>PWA: Priority / Routine Recommendation
    end
    Patient->>PWA: Confirms & Submits Consultation Case
    alt Offline Mode (No Internet)
        PWA->>Outbox: Stores Consultation (status: saved_offline)
        Note over PWA,Outbox: Case securely persisted in browser storage
        Patient->>PWA: Later: Internet Connectivity Restored
        PWA->>Server: Sync Engine flushes outbox with Idempotency Key
    else Online Mode
        PWA->>Server: Directly posts case to server queue
    end
    Server->>Doctor: Case appears in Doctor Triage Queue
    Doctor->>Server: Reviews structured symptoms, vitals & history
    Doctor->>Server: Records Clinical Assessment, Issues Rx, Refers to Specialist
    Server-->>Patient: Patient receives Doctor Assessment & Care Plan
    Patient->>PWA: Downloads PDF Consultation Summary (jsPDF)
```

---

## 4. Key Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 18, Vite 5, TypeScript 5 | Ultra-fast build, typed clinical schemas, sub-second HMR |
| **Styling & Design System** | Tailwind CSS 3 | Professional healthcare teal/blue design tokens, high contrast AA |
| **Offline Database** | Dexie.js (IndexedDB) | Persistent client outbox, cached records, drafts, facilities |
| **Service Worker & PWA** | `vite-plugin-pwa`, Workbox | Offline application shell precaching, standalone install |
| **Backend & Database** | PostgreSQL, Supabase | 24 tables, Row Level Security (RLS), UTC timestamps |
| **Maps & Discovery** | Leaflet, OpenStreetMap, Overpass API | Healthcare facility discovery with Haversine distance & offline cache |
| **Localization** | `i18next`, `react-i18next` | Offline bundled catalogs for English, Telugu (తెలుగు), Hindi (हिन्दी) |
| **Clinical Triage** | TypeScript Rule-Based Engine | AHA ACS, FAST Stroke, WHO IMAI emergency red flag checks |
| **PDF Generation** | jsPDF | Downloadable electronic care plan with demo clinical watermark |
| **Automated Testing** | Vitest, React Testing Library | Unit tests for triage rules, Haversine distances, offline sync |

---

## 5. User Roles & Demonstration Accounts

The application provides three pre-configured accounts with **1-click quick login buttons** on the `/login` portal:

| Role | Demo Credentials | Capabilities |
|---|---|---|
| **Patient** | `patient@medgo.demo` | Describe symptoms, voice input, 112/108 emergency assist, discover facilities, download PDF prescription, access offline records |
| **Doctor** | `doctor@medgo.demo` | Triage queue sorted by clinical severity (Emergency / Priority / Routine), clinical assessment form, electronic prescription builder, specialist referrals, real-time consultation messaging |
| **Administrator** | `admin@medgo.demo` | Clinician credential verification (approve/reject doctor registration requests), medical council registration checks, specialty management, operational audit logs |

---

## 6. Offline-First Architecture & Testing Scenarios

MedGo enforces a strict **offline-first outbox pattern**:
- **Offline Operations:** All consultation submissions, drafts, and messages create client-side UUIDs and idempotency keys.
- **Resilience Verification:**
  1. Open Chrome DevTools > Network tab > Select **Offline**.
  2. Navigate to **Describe Symptoms**, input complaints, and click **Save Offline & Queue for Sync**.
  3. The consultation is saved locally to IndexedDB with a status of `saved_offline`.
  4. The top banner shows `Offline Mode Active • 1 requests queued for sync`.
  5. Restore connectivity (select **Online** in DevTools).
  6. Click **Sync Now** or let auto-reconnect trigger; the request synchronizes with the doctor queue without duplicate entries.

---

## 7. Local Installation & Development

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Setup Instructions
```bash
# 1. Clone repository
git clone https://github.com/medgo-health/medgo.git
cd medgo

# 2. Install dependencies
npm install

# 3. Environment configuration
cp .env.example .env

# 4. Run automated unit tests
npm run test

# 5. Type-check TypeScript codebase
npm run typecheck

# 6. Launch local development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 8. Automated Quality & Test Verification

MedGo includes automated unit tests covering the core deterministic triage engine and Haversine distance calculation:

```bash
npm run test
```

Test Results Summary:
- `src/tests/triage.test.ts`:
  - ✓ Detects Acute Coronary Syndrome (ACS) red flags with severe chest pain & radiation (Emergency)
  - ✓ Detects FAST stroke criteria with facial droop & slurred speech (Emergency)
  - ✓ Detects critically low SpO2 (<90%) as respiratory compromise (Emergency)
  - ✓ Classifies high fever (103.5°F) as Priority clinician review within 2-4 hours
  - ✓ Classifies mild seasonal complaints as Routine review within 12-24 hours
  - ✓ Flags missing symptoms as Insufficient Information
- `src/tests/haversine.test.ts`:
  - ✓ Calculates 0 km for identical coordinates
  - ✓ Verifies straight-line proximity between Vijayawada and Mangalagiri (~10-12 km)

---

## 9. Medical Safety & Clinical Disclaimer

> **IMPORTANT CLINICAL NOTICE:**  
> MedGo is an assistive clinical decision-support and telemedicine prototype designed for educational, demonstration, and hackathon evaluation purposes. MedGo does **NOT** autonomously make definitive medical diagnoses, dispense pharmaceuticals, or replace in-person consultation with a registered medical practitioner. In the event of a medical emergency, individuals must immediately dial national emergency response lines (**112** or **108** in India) or report to the casualty department of the nearest hospital. All simulated prescriptions bear a prominent watermark: `DEMO — NOT VALID FOR CLINICAL USE`.
