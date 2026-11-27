# MedGo — Offline-First Design & Synchronization Specification

## 1. Why Offline-First?

In semi-urban and rural regions, network dropouts are not rare edge cases; they are the daily normal. MedGo treats offline operation as a first-class execution mode rather than an error condition.

## 2. Dexie.js (IndexedDB) Schema

```typescript
export class MedGoDatabase extends Dexie {
  outbox!: Table<OfflineOutboxItem, string>;
  consultations!: Table<Consultation, string>;
  messages!: Table<ConsultationMessage, string>;
  facilities!: Table<HealthcareFacility, string>;
  reminders!: Table<MedicationReminder, string>;
  drafts!: Table<DraftSymptomReport, string>;
}
```

## 3. Outbox Pattern & Idempotency

1. When a patient submits a consultation while disconnected:
   - Status is set to `'saved_offline'`.
   - A unique client UUID and idempotency key (`idemp-<uuid>`) are stamped on the payload.
   - The consultation is inserted into Dexie's `consultations` table so the patient immediately sees it in their dashboard.
   - An entry is inserted into the `outbox` table with `status: 'pending'` and `retry_count: 0`.
   - The top banner displays the pending count and an offline indicator.
2. When connectivity is restored:
   - Window `'online'` event triggers `syncOutbox()`.
   - Real reachability is verified via a lightweight probe.
   - All pending outbox items are transmitted to the server.
   - Server checks `processed_operations(idempotency_key)` to guarantee exactly-once processing.
   - Once confirmed, local status transitions to `'awaiting_doctor_review'`, and outbox status transitions to `'synced'`.
