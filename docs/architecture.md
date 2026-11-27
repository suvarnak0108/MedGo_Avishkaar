# MedGo — Architecture Documentation

## 1. System Overview

MedGo is an offline-first Progressive Web Application designed to deliver rapid preliminary triage screening, doctor-led clinical consultation, specialist referrals, and nearby healthcare facility discovery to underserved rural and semi-urban communities in India.

## 2. High-Level Architecture

The platform is partitioned into three key architectural layers:

```
+------------------------------------------------------------------------+
|                      PRESENTATION LAYER (SPA/PWA)                     |
|  - React 18, Vite 5, Tailwind CSS, Lucide Icons, Date-fns, JsPDF       |
|  - i18next Offline Catalogs (English, Telugu, Hindi)                   |
|  - Web Speech API (Speech-to-Text & Text-to-Speech)                    |
|  - Responsive Mobile-First Bottom Navigation & Desktop Layout          |
+------------------------------------------------------------------------+
                                    |
+------------------------------------------------------------------------+
|                     STATE & OFFLINE RESILIENCE LAYER                   |
|  - Zustand Stores (AuthStore, ConnectivityStore)                       |
|  - TanStack Query (Background refresh, Cache invalidation)             |
|  - Dexie.js (IndexedDB storage for Outbox, Consultations, Facilities)  |
|  - Sync Manager with exponential backoff & client-side UUID idempotency|
|  - Deterministic Rule-Based Triage Screening Engine                    |
+------------------------------------------------------------------------+
                                    |  (HTTPS / WSS)
+------------------------------------------------------------------------+
|                     BACKEND SERVICES & INTEGRATIONS                   |
|  - PostgreSQL 15 Database (24 version-controlled relational tables)    |
|  - Supabase Auth & Role-Based Access Control (Patient, Doctor, Admin)  |
|  - PostgreSQL Row Level Security (RLS)                                 |
|  - OpenStreetMap & Overpass API for Healthcare Facility Discovery     |
|  - Jitsi Meet for Tele-Consultation Video Workflow                     |
|  - Optional Google Gemini 1.5 Flash Case Summarization                 |
+------------------------------------------------------------------------+
```

## 3. Core Design Principles

1. **Deterministic Red Flags Over AI:** Clinical emergency red flags (cardiac arrest signs, stroke FAST criteria, critical hypoxemia, massive hemorrhages) are evaluated by a zero-latency, offline TypeScript rule engine based on authoritative guidelines (WHO IMAI, AHA ACS, ASA FAST). AI cannot override or downgrade deterministic emergency warnings.
2. **Offline Outbox Pattern:** Every critical mutation (creating a consultation case, drafting a message, saving a draft) generates a client-side UUID and idempotency key, immediately persists in IndexedDB, and queues in the outbox.
3. **Graceful Degradation:** When internet connectivity drops, or external APIs (Overpass, Gemini, Jitsi) are unreachable, the application falls back seamlessly to local IndexedDB caches and synthetic datasets.
