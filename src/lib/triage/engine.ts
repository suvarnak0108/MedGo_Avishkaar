import type { OfflineTriageResult, TriagePriority, VitalSigns } from '@/types';

/**
 * CLINICAL REFERENCES & GUIDELINE FOUNDATIONS:
 * 1. World Health Organization (WHO) Integrated Management of Adolescent and Adult Illness (IMAI)
 * 2. American Heart Association (AHA) Acute Coronary Syndrome (ACS) & FAST Stroke Guidelines
 * 3. National Institute for Health and Care Excellence (NICE) Sepsis & Head Injury Red Flags
 * 4. Ministry of Health and Family Welfare (MoHFW) India - Telemedicine Practice Guidelines
 *
 * NOTE & LIMITATION:
 * This is a deterministic rule-based screening tool for preliminary triage prioritization.
 * It is NOT a validated diagnostic medical device. Absence of red flags does NOT imply absence of illness.
 */

export interface SymptomEvaluationInput {
  primarySymptoms: string[];
  associatedSymptoms?: string[];
  duration?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  vitals?: VitalSigns;
  ageYears?: number;
  freeTextNotes?: string;
}

export function evaluateWarningSigns(input: SymptomEvaluationInput): OfflineTriageResult {
  const allSymptoms = [
    ...(input.primarySymptoms || []),
    ...(input.associatedSymptoms || []),
    input.freeTextNotes || ''
  ].map((s) => s.toLowerCase());

  const symptomsText = allSymptoms.join(' ');
  const warningSigns: string[] = [];
  const citations: string[] = [];
  let priority: TriagePriority = 'routine';
  let isEmergency = false;
  let recommendedAction = 'Schedule routine clinician consultation.';
  let suggestedSpecialty = 'General Medicine';

  // 1. CARDIAC EMERGENCY (AHA ACS Red Flags)
  const hasChestPain = /chest pain|crushing chest|angina|left arm pain|jaw pain/i.test(symptomsText);
  const hasRadiation = /radiation to arm|radiation to jaw|cold sweat|diaphoresis/i.test(symptomsText);
  if (hasChestPain && (hasRadiation || input.severity === 'severe')) {
    isEmergency = true;
    warningSigns.push('Severe acute chest pain with radiation or severe distress (Potential Acute Coronary Syndrome)');
    citations.push('AHA Acute Coronary Syndrome Assessment Guidelines');
    suggestedSpecialty = 'Cardiology';
  }

  // 2. STROKE / NEUROLOGICAL EMERGENCY (FAST Criteria)
  const hasFaceDroop = /facial droop|face numb|crooked smile/i.test(symptomsText);
  const hasArmWeakness = /arm weakness|leg weakness|one side weak|hemiparesis|numbness on one side/i.test(symptomsText);
  const hasSlurredSpeech = /slurred speech|cannot speak|difficulty speaking|aphasia/i.test(symptomsText);
  const hasSuddenConfusion = /sudden confusion|loss of consciousness|passed out|fainted|blackout/i.test(symptomsText);

  if (hasFaceDroop || hasArmWeakness || hasSlurredSpeech || hasSuddenConfusion) {
    isEmergency = true;
    warningSigns.push('Acute focal neurological deficit or altered consciousness (FAST Stroke Protocol)');
    citations.push('American Stroke Association (ASA) FAST Protocol');
    suggestedSpecialty = 'Neurology';
  }

  // 3. RESPIRATORY COMPROMISE (WHO IMAI Criteria)
  const hasSevereDyspnea = /severe breathlessness|cannot breathe|gasping|gasp for air|suffocating|stridor/i.test(symptomsText);
  const lowSpO2 = input.vitals?.oxygen_saturation_percent && input.vitals.oxygen_saturation_percent < 90;
  if (hasSevereDyspnea || lowSpO2) {
    isEmergency = true;
    warningSigns.push(
      lowSpO2
        ? `Critically low oxygen saturation (${input.vitals?.oxygen_saturation_percent}% < 90% SpO2)`
        : 'Severe acute respiratory distress or stridor'
    );
    citations.push('WHO IMAI Guidelines for Acute Respiratory Failure');
    suggestedSpecialty = 'Pulmonology';
  }

  // 4. UNCONTROLLED HEMORRHAGE OR SEVERE TRAUMA
  const hasSevereBleeding = /coughing blood|vomiting blood|severe bleeding|heavy blood|black tarry stool/i.test(symptomsText);
  if (hasSevereBleeding) {
    isEmergency = true;
    warningSigns.push('Active heavy hemorrhage or gastrointestinal bleeding');
    citations.push('NICE Major Trauma & Sepsis Identification');
    suggestedSpecialty = 'General Surgery';
  }

  // 5. ANAPHYLAXIS
  const hasAnaphylaxis = (/swelling of lips|tongue swelling|throat tightness/i.test(symptomsText) &&
    /difficulty breathing|rash|itching/i.test(symptomsText));
  if (hasAnaphylaxis) {
    isEmergency = true;
    warningSigns.push('Severe acute allergic reaction with airway involvement (Anaphylaxis)');
    citations.push('World Allergy Organization Anaphylaxis Guidelines');
    suggestedSpecialty = 'Emergency Medicine';
  }

  // 6. HIGH-RISK VITALS RED FLAGS
  if (input.vitals) {
    if (input.vitals.blood_pressure_systolic && input.vitals.blood_pressure_systolic > 180) {
      isEmergency = true;
      warningSigns.push(`Hypertensive crisis: Systolic BP ${input.vitals.blood_pressure_systolic} mmHg (>180 mmHg)`);
      citations.push('AHA 2020 Hypertension Guidelines');
    }
    if (input.vitals.blood_pressure_diastolic && input.vitals.blood_pressure_diastolic > 120) {
      isEmergency = true;
      warningSigns.push(`Hypertensive crisis: Diastolic BP ${input.vitals.blood_pressure_diastolic} mmHg (>120 mmHg)`);
      citations.push('AHA 2020 Hypertension Guidelines');
    }
    if (input.vitals.heart_rate_bpm && (input.vitals.heart_rate_bpm > 140 || input.vitals.heart_rate_bpm < 40)) {
      isEmergency = true;
      warningSigns.push(`Extreme tachycardia/bradycardia: Heart rate ${input.vitals.heart_rate_bpm} BPM`);
      citations.push('AHA Adult Resuscitation Vitals');
    }
  }

  // IF EMERGENCY:
  if (isEmergency) {
    return {
      priority: 'emergency',
      isEmergency: true,
      warningSigns,
      recommendedAction:
        'IMMEDIATE LOCAL MEDICAL ATTENTION REQUIRED. Call emergency 112 or ambulance 108 immediately. Proceed to the nearest hospital emergency department without waiting for telemedicine response.',
      suggestedSpecialty,
      citations
    };
  }

  // 7. PRIORITY CLINICIAN REVIEW (Within 2-4 Hours)
  const isHighFever = input.vitals?.temperature_f && input.vitals.temperature_f >= 103;
  const isModerateBreathing = /breathlessness|wheezing|asthma attack|shortness of breath/i.test(symptomsText);
  const isModeratePain = input.severity === 'severe' || /severe abdominal pain|unbearable pain|rigid abdomen/i.test(symptomsText);
  const isDehydration = /cannot retain fluids|sunken eyes|extreme thirst|anuria|no urine/i.test(symptomsText);

  if (isHighFever || isModerateBreathing || isModeratePain || isDehydration) {
    priority = 'priority';
    if (isHighFever) warningSigns.push(`High grade fever: ${input.vitals?.temperature_f}°F`);
    if (isModerateBreathing) warningSigns.push('Acute breathlessness requiring urgent evaluation');
    if (isModeratePain) warningSigns.push('Severe acute pain requiring prompt clinician assessment');
    if (isDehydration) warningSigns.push('Clinical indicators of moderate-to-severe dehydration');

    citations.push('National Health Mission (NHM) Clinical Triage Protocols');

    // Specialty matching
    if (/abdominal|belly|stomach/i.test(symptomsText)) suggestedSpecialty = 'Gastroenterology';
    else if (/breath|cough|wheez/i.test(symptomsText)) suggestedSpecialty = 'Pulmonology';
    else if (/ear|throat|tonsil/i.test(symptomsText)) suggestedSpecialty = 'ENT';
    else if (/skin|rash|itch|lesion/i.test(symptomsText)) suggestedSpecialty = 'Dermatology';
    else if (/joint|knee|bone|fracture/i.test(symptomsText)) suggestedSpecialty = 'Orthopaedics';
    else if (/sugar|diabetes|glucose/i.test(symptomsText)) suggestedSpecialty = 'Endocrinology';
    else if (/eye|vision|blur/i.test(symptomsText)) suggestedSpecialty = 'Ophthalmology';
    else if (input.ageYears && input.ageYears < 12) suggestedSpecialty = 'Paediatrics';

    return {
      priority: 'priority',
      isEmergency: false,
      warningSigns,
      recommendedAction: 'Urgent clinician review recommended within 2 to 4 hours.',
      suggestedSpecialty,
      citations
    };
  }

  // 8. INSUFFICIENT INFORMATION CHECK
  if ((!input.primarySymptoms || input.primarySymptoms.length === 0) && (!input.freeTextNotes || input.freeTextNotes.trim().length < 5)) {
    return {
      priority: 'insufficient_information',
      isEmergency: false,
      warningSigns: ['Insufficient clinical details provided'],
      recommendedAction: 'Please provide more details regarding symptoms, duration, and body location for assessment.',
      suggestedSpecialty: 'General Medicine',
      citations: ['Telemedicine Practice Guidelines India (2020)']
    };
  }

  // 9. ROUTINE CLINICIAN REVIEW
  if (/skin|rash|itch|acne|fungal/i.test(symptomsText)) suggestedSpecialty = 'Dermatology';
  else if (/ear|throat|nose|sinus/i.test(symptomsText)) suggestedSpecialty = 'ENT';
  else if (/joint|back pain|neck pain|muscle/i.test(symptomsText)) suggestedSpecialty = 'Orthopaedics';
  else if (/eye|irritation|dry eye/i.test(symptomsText)) suggestedSpecialty = 'Ophthalmology';
  else if (/pregnancy|menstrual|period|cramp/i.test(symptomsText)) suggestedSpecialty = 'Gynaecology';
  else if (/anxiety|stress|depress|sleep/i.test(symptomsText)) suggestedSpecialty = 'Psychiatry';
  else if (input.ageYears && input.ageYears < 12) suggestedSpecialty = 'Paediatrics';

  return {
    priority: 'routine',
    isEmergency: false,
    warningSigns: [],
    recommendedAction: 'Routine telemedicine consultation suitable within 12 to 24 hours.',
    suggestedSpecialty,
    citations: ['Telemedicine Practice Guidelines India (2020)']
  };
}
