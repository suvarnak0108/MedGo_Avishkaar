import { describe, it, expect } from 'vitest';
import { evaluateWarningSigns } from '@/lib/triage/engine';

describe('Deterministic Rule-Based Clinical Triage Engine', () => {
  it('detects Acute Coronary Syndrome (ACS) red flags with severe chest pain and radiation', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: ['Chest pain', 'Left arm pain'],
      severity: 'severe'
    });

    expect(result.isEmergency).toBe(true);
    expect(result.priority).toBe('emergency');
    expect(result.suggestedSpecialty).toBe('Cardiology');
    expect(result.warningSigns.some((w) => w.includes('Acute Coronary Syndrome'))).toBe(true);
    expect(result.recommendedAction).toContain('Call emergency 112');
  });

  it('detects FAST stroke criteria (sudden slurred speech and facial droop)', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: ['Slurred speech', 'Facial droop'],
      severity: 'severe'
    });

    expect(result.isEmergency).toBe(true);
    expect(result.priority).toBe('emergency');
    expect(result.suggestedSpecialty).toBe('Neurology');
    expect(result.warningSigns.some((w) => w.includes('FAST Stroke Protocol'))).toBe(true);
  });

  it('detects critically low oxygen saturation (<90%) as respiratory failure', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: ['Cough'],
      vitals: { oxygen_saturation_percent: 86 }
    });

    expect(result.isEmergency).toBe(true);
    expect(result.priority).toBe('emergency');
    expect(result.suggestedSpecialty).toBe('Pulmonology');
    expect(result.warningSigns.some((w) => w.includes('86% < 90% SpO2'))).toBe(true);
  });

  it('classifies high-grade fever (103.5°F) as Priority clinician review within 2-4 hours', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: ['Fever', 'Shivering'],
      vitals: { temperature_f: 103.5 }
    });

    expect(result.isEmergency).toBe(false);
    expect(result.priority).toBe('priority');
    expect(result.recommendedAction).toContain('2 to 4 hours');
  });

  it('classifies mild common cold / seasonal fever as Routine review within 12-24 hours', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: ['Mild fever', 'Body ache', 'Fatigue'],
      duration: '2 days',
      severity: 'mild',
      vitals: { temperature_f: 99.1, oxygen_saturation_percent: 98 }
    });

    expect(result.isEmergency).toBe(false);
    expect(result.priority).toBe('routine');
    expect(result.suggestedSpecialty).toBe('General Medicine');
  });

  it('flags missing symptoms as Insufficient Information', () => {
    const result = evaluateWarningSigns({
      primarySymptoms: [],
      freeTextNotes: ''
    });

    expect(result.priority).toBe('insufficient_information');
    expect(result.recommendedAction).toContain('provide more details');
  });
});
