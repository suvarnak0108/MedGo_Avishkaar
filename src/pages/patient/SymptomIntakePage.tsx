import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Mic,
  MicOff,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Heart,
  Thermometer,
  Activity,
  PhoneCall,
  WifiOff,
  Save,
  ShieldAlert
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useConnectivityStore } from '@/stores/connectivityStore';
import { evaluateWarningSigns } from '@/lib/triage/engine';
import { ConsultationService } from '@/services/consultationService';
import type { OfflineTriageResult, SymptomReport, VitalSigns } from '@/types';
import { EmergencyModal } from '@/components/common/EmergencyModal';

const COMMON_SYMPTOMS = [
  'Fever & Chills',
  'Severe Chest Pain',
  'Shortness of Breath',
  'Slurred Speech / Face Weakness',
  'Persistent Cough',
  'Severe Abdominal Pain',
  'Skin Rash / Itching',
  'Joint Pain / Swelling',
  'Vomiting / Loose Stools',
  'Headache & Dizziness',
  'Extreme Fatigue'
];

export const SymptomIntakePage: React.FC = () => {
  const { user, language } = useAuthStore();
  const { isOnline } = useConnectivityStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [freeText, setFreeText] = useState('');
  const [duration, setDuration] = useState('2 days');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');
  const [isRecording, setIsRecording] = useState(false);

  // Vitals
  const [temperature, setTemperature] = useState<string>('');
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [heartRate, setHeartRate] = useState<string>('');
  const [spo2, setSpo2] = useState<string>('');
  const [glucose, setGlucose] = useState<string>('');

  const [triageResult, setTriageResult] = useState<OfflineTriageResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  // Toggle symptom pill
  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  // Web Speech API Voice Input
  const toggleVoiceRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported on this browser. Please type symptoms manually.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setFreeText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  // Run Triage Calculation before review step
  const handleProceedToReview = () => {
    const vitalsObj: VitalSigns = {
      temperature_f: temperature ? parseFloat(temperature) : undefined,
      blood_pressure_systolic: systolic ? parseInt(systolic) : undefined,
      blood_pressure_diastolic: diastolic ? parseInt(diastolic) : undefined,
      heart_rate_bpm: heartRate ? parseInt(heartRate) : undefined,
      oxygen_saturation_percent: spo2 ? parseInt(spo2) : undefined,
      blood_glucose_mg_dl: glucose ? parseFloat(glucose) : undefined
    };

    const result = evaluateWarningSigns({
      primarySymptoms: selectedSymptoms,
      freeTextNotes: freeText,
      duration,
      severity,
      vitals: vitalsObj
    });

    setTriageResult(result);
    setStep(4);

    if (result.isEmergency) {
      setIsEmergencyModalOpen(true);
    }
  };

  // Submit Consultation
  const handleSubmitConsultation = async () => {
    try {
      setIsSubmitting(true);

      const vitalsObj: VitalSigns = {
        temperature_f: temperature ? parseFloat(temperature) : undefined,
        blood_pressure_systolic: systolic ? parseInt(systolic) : undefined,
        blood_pressure_diastolic: diastolic ? parseInt(diastolic) : undefined,
        heart_rate_bpm: heartRate ? parseInt(heartRate) : undefined,
        oxygen_saturation_percent: spo2 ? parseInt(spo2) : undefined,
        blood_glucose_mg_dl: glucose ? parseFloat(glucose) : undefined
      };

      const symptomsPayload: SymptomReport = {
        primary_symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : ['Unspecified symptom'],
        duration,
        severity,
        associated_symptoms: [],
        notes: freeText,
        vitals: vitalsObj,
        offline_triage_result: triageResult || undefined
      };

      const consultation = await ConsultationService.createConsultation({
        patientId: user?.id || 'user-patient-001',
        patientName: user?.full_name || 'Ramesh Naidu',
        symptoms: symptomsPayload,
        specialtyName: triageResult?.suggestedSpecialty || 'General Medicine'
      });

      navigate(`/patient/consultations/${consultation.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-medgo-bg py-8 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-medgo-navy tracking-tight">Smart Symptom Intake</h1>
            <p className="text-xs text-slate-500 mt-0.5">Step {step} of 4 • Offline-Enabled Decision Support</p>
          </div>
          <button
            onClick={() => setIsEmergencyModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-800 rounded-xl text-xs font-bold"
          >
            <PhoneCall className="w-3.5 h-3.5" /> Emergency Help
          </button>
        </div>

        {/* Progress Bar */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all ${
                i <= step ? 'bg-medgo-teal' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: PRIMARY SYMPTOMS & VOICE INPUT */}
        {step === 1 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">What are you feeling today?</h2>
              <p className="text-xs text-slate-500">Tap common symptoms or describe in your words.</p>
            </div>

            {/* Quick Symptom Pills */}
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? 'bg-medgo-teal text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>

            {/* Free Text & Voice Recognition */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Detailed Description</label>
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition ${
                    isRecording
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-medgo-teal-50 text-medgo-teal hover:bg-medgo-teal-100'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Listening...' : 'Voice Input (Telugu / Hindi / Eng)'}</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder="Explain how you feel, where the discomfort is located, and any specific triggers..."
                className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={selectedSymptoms.length === 0 && !freeText.trim()}
                className="px-6 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2 disabled:opacity-50"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: DURATION & SEVERITY */}
        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">Duration and Severity</h2>
              <p className="text-xs text-slate-500">How long has this lasted and how much does it hinder you?</p>
            </div>

            {/* Duration selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">How long have you had these symptoms?</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Few hours', '1-2 days', '3-7 days', 'More than a week'].map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDuration(dur)}
                    className={`p-3 rounded-xl border text-xs font-bold transition ${
                      duration === dur
                        ? 'border-medgo-teal bg-medgo-teal-50 text-medgo-teal-dark'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {dur}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Severity Level</label>
              <div className="space-y-2">
                {[
                  { id: 'mild', label: 'Mild', desc: 'Can carry out normal daily duties and farming/work.' },
                  { id: 'moderate', label: 'Moderate', desc: 'Noticeably limits activities; need rest.' },
                  { id: 'severe', label: 'Severe', desc: 'Unable to perform daily tasks, acute discomfort.' }
                ].map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSeverity(s.id as any)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                      severity === s.id
                        ? 'border-medgo-teal bg-medgo-teal-50/60 text-slate-900 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center ${
                        severity === s.id ? 'border-medgo-teal bg-medgo-teal' : 'border-slate-300'
                      }`}
                    >
                      {severity === s.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <span className="font-bold text-xs">{s.label}</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: OPTIONAL VITALS */}
        {step === 3 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">Vital Signs (Optional)</h2>
              <p className="text-xs text-slate-500">
                If you have a thermometer, BP monitor, or pulse oximeter, enter readings below. You may skip unknown values.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-amber-500" /> Temperature (°F)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  placeholder="e.g. 98.6"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-blue-500" /> SpO2 Oxygen Saturation (%)
                </label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  placeholder="e.g. 98"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-red-500" /> Blood Pressure (Systolic)
                </label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  placeholder="e.g. 120 mmHg"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-red-500" /> Blood Pressure (Diastolic)
                </label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  placeholder="e.g. 80 mmHg"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pulse / Heart Rate (BPM)</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  placeholder="e.g. 72"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Blood Sugar / Glucose (mg/dL)</label>
                <input
                  type="number"
                  value={glucose}
                  onChange={(e) => setGlucose(e.target.value)}
                  placeholder="e.g. 110"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={handleProceedToReview}
                className="px-6 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <span>Review & Evaluate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW & TRIAGE SCREENING RESULT */}
        {step === 4 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
            {/* Triage Banner */}
            {triageResult?.isEmergency ? (
              <div className="p-4 bg-red-600 text-white rounded-2xl shadow-lg space-y-3">
                <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider">
                  <ShieldAlert className="w-6 h-6 animate-pulse" />
                  <span>EMERGENCY WARNING SIGNS DETECTED</span>
                </div>
                <p className="text-xs text-red-100 font-medium">{triageResult.recommendedAction}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="tel:112"
                    className="px-4 py-2 bg-white text-red-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call 112
                  </a>
                  <a
                    href="tel:108"
                    className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call 108 Ambulance
                  </a>
                </div>
              </div>
            ) : triageResult?.priority === 'priority' ? (
              <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-amber-800">
                  <AlertTriangle className="w-4 h-4" /> Priority Clinician Review Advised
                </span>
                <p className="text-xs text-amber-700">{triageResult.recommendedAction}</p>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4" /> Routine Telemedicine Consultation
                </span>
                <p className="text-xs text-emerald-700">Suitable for standard clinical assessment.</p>
              </div>
            )}

            {/* Summary Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <h3 className="font-bold text-slate-800 text-sm">Case Summary for Clinician</h3>
              <div>
                <span className="font-semibold text-slate-500">Reported Symptoms: </span>
                <span className="text-slate-800 font-medium">
                  {selectedSymptoms.join(', ') || 'None selected'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Duration & Severity: </span>
                <span className="text-slate-800 font-medium">{duration} ({severity})</span>
              </div>
              {freeText && (
                <div>
                  <span className="font-semibold text-slate-500">Patient Notes: </span>
                  <span className="text-slate-800 italic">"{freeText}"</span>
                </div>
              )}
              <div>
                <span className="font-semibold text-slate-500">Suggested Referral Pathway: </span>
                <span className="text-medgo-teal-dark font-bold">
                  {triageResult?.suggestedSpecialty || 'General Medicine'}
                </span>
              </div>
            </div>

            {/* Offline vs Online Indicator on Submit */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>

              <button
                type="button"
                onClick={handleSubmitConsultation}
                disabled={isSubmitting}
                className="px-6 py-3 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2 active:scale-95"
              >
                {isOnline ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit for Doctor Review</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Offline & Queue for Sync</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <EmergencyModal isOpen={isEmergencyModalOpen} onClose={() => setIsEmergencyModalOpen(false)} />
    </div>
  );
};
