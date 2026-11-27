# MedGo — Demonstration Guide & Evaluation Scenarios

Follow these scenarios during a 5-minute hackathon evaluation:

### Scenario A — Routine Consultation
1. Log in as **Patient** via 1-click button.
2. Click **Describe Symptoms**. Select **Fever & Chills**, duration **2 days**, severity **Mild**.
3. Skip vitals or enter `99.5°F`.
4. Proceed to Review: the engine suggests **Routine Consultation** with **General Medicine**.
5. Click **Submit for Doctor Review**. Case appears in patient dashboard.

### Scenario B — Offline-First Resilience
1. Open Chrome DevTools > Network tab > Choose **Offline**.
2. Notice the top banner changes to `Offline Mode Active`.
3. Submit a new symptom complaint (e.g. "Mild joint ache after walking").
4. Click **Save Offline & Queue for Sync**. The case is stored in local IndexedDB. Notice the pending count badge increments to `1`.
5. Restore connectivity (choose **Online** in DevTools).
6. Click **Sync Now**. The case synchronizes and updates to `Awaiting Review`.

### Scenario C — Emergency Warning Signs
1. Click **Describe Symptoms**. Select **Severe Chest Pain** and type *"crushing chest pain radiating to left arm"*.
2. Proceed to Review: The deterministic engine immediately flags an **EMERGENCY WARNING SIGN** (Potential Acute Coronary Syndrome).
3. The prominent red emergency banner displays with one-touch calling for **112** and **108 Ambulance**, and suggests the nearest emergency trauma facility.

### Scenario D — Doctor Workspace & Assessment
1. Switch to **Doctor** via 1-click demo login.
2. View the **Triage Queue** with Emergency, Priority, and Routine tags.
3. Open a case: view symptoms, vitals, and conversation history on the left.
4. On the right, record **Clinical Observations**, **Provisional Diagnosis**, **Treatment Instructions**, and medications via the prescription builder.
5. Click **Submit Assessment & Issue Prescription**.

### Scenario E — PDF Prescription & Care Plan Export
1. Return to **Patient Dashboard** and open the completed case.
2. Review the doctor's diagnosis and prescribed medications.
3. Click **Download PDF Summary**. An official MedGo PDF care plan is downloaded containing the clinician details, prescription items, and the watermark `DEMO — NOT VALID FOR CLINICAL USE`.

### Scenario F — Multilingual Language Switching
1. In the top navigation bar, switch the language dropdown from **English** to **తెలుగు (Telugu)** or **हिन्दी (Hindi)**.
2. The navigation, symptom form labels, triage notices, and emergency banners instantly render in the regional language using local offline dictionaries.

### Scenario G — Healthcare Facility Locator
1. Click **Nearby Facilities**.
2. Filter by **Hospitals**, **PHCs**, **CHCs**, or **Pharmacies**.
3. View the distance in kilometers from Vijayawada / Krishna district, direct phone call link, and OpenStreetMap view.
