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
  Save,
  ShieldAlert
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useConnectivityStore } from '@/stores/connectivityStore';
import { evaluateWarningSigns } from '@/lib/triage/engine';
import { ConsultationService } from '@/services/consultationService';
import { COMMON_SYMPTOMS_DATA } from '@/lib/i18n';
import type { OfflineTriageResult, SymptomReport, VitalSigns } from '@/types';
import { EmergencyModal } from '@/components/common/EmergencyModal';
import { useTranslation } from 'react-i18next';

export const SymptomIntakePage: React.FC = () => {
  const { user, language } = useAuthStore();
  const { isOnline } = useConnectivityStore();
  const { t } = useTranslation();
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
  const toggleSymptom = (symName: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symName) ? prev.filter((s) => s !== symName) : [...prev, symName]
    );
  };

  // Web Speech API Voice Input
  const toggleVoiceRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert(t('symptomForm.voiceNotSupported'));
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

  const getSymptomLabel = (item: (typeof COMMON_SYMPTOMS_DATA)[0]) => {
    if (language === 'te') return item.te;
    if (language === 'hi') return item.hi;
    return item.en;
  };

  return (
    <div className="min-h-screen bg-medgo-bg py-8 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-medgo-navy tracking-tight">{t('symptomForm.title')}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{t('symptomForm.stepCount', { current: step, total: 4 })}</p>
          </div>
          <button
            onClick={() => setIsEmergencyModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-800 rounded-xl text-xs font-bold"
          >
            <PhoneCall className="w-3.5 h-3.5" /> {t('symptomForm.emergencyHelp')}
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
              <h2 className="text-base font-bold text-slate-900">{t('symptomForm.whatFeeling')}</h2>
              <p className="text-xs text-slate-500">{t('symptomForm.whatFeelingSub')}</p>
            </div>

            {/* Quick Symptom Pills translated to active language */}
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS_DATA.map((item) => {
                const label = getSymptomLabel(item);
                const isSelected = selectedSymptoms.includes(label) || selectedSymptoms.includes(item.en);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSymptom(label)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? 'bg-medgo-teal text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Free Text & Voice Recognition */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">{t('symptomForm.detailedDesc')}</label>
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
                  <span>{isRecording ? t('symptomForm.voiceListening') : t('symptomForm.voiceInputBtn')}</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder={t('symptomForm.placeholder')}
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
                <span>{t('symptomForm.continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: DURATION & SEVERITY */}
        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">{t('symptomForm.durationSeverityTitle')}</h2>
              <p className="text-xs text-slate-500">{t('symptomForm.durationSeveritySub')}</p>
            </div>

            {/* Duration selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">{t('symptomForm.howLongLabel')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'Few hours', label: t('symptomForm.durationFewHours') },
                  { id: '1-2 days', label: t('symptomForm.duration12Days') },
                  { id: '3-7 days', label: t('symptomForm.duration37Days') },
                  { id: 'More than a week', label: t('symptomForm.durationMoreWeek') }
                ].map((dur) => (
                  <button
                    key={dur.id}
                    type="button"
                    onClick={() => setDuration(dur.label)}
                    className={`p-3 rounded-xl border text-xs font-bold transition ${
                      duration === dur.label || duration === dur.id
                        ? 'border-medgo-teal bg-medgo-teal-50 text-medgo-teal-dark'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">{t('symptomForm.severityLabel')}</label>
              <div className="space-y-2">
                {[
                  { id: 'mild', label: t('symptomForm.severityMild'), desc: t('symptomForm.severityMildDesc') },
                  { id: 'moderate', label: t('symptomForm.severityModerate'), desc: t('symptomForm.severityModDesc') },
                  { id: 'severe', label: t('symptomForm.severitySevere'), desc: t('symptomForm.severitySevDesc') }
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
                <ArrowLeft className="w-4 h-4" /> {t('symptomForm.backBtn')}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <span>{t('symptomForm.continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: OPTIONAL VITALS */}
        {step === 3 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">{t('symptomForm.vitalsTitle')}</h2>
              <p className="text-xs text-slate-500">
                {t('symptomForm.vitalsSub')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-amber-500" /> {t('symptomForm.tempLabel')}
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
                  <Activity className="w-3.5 h-3.5 text-blue-500" /> {t('symptomForm.spo2Label')}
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
                  <Heart className="w-3.5 h-3.5 text-red-500" /> {t('symptomForm.bpSystolicLabel')}
                </label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  placeholder="e.g. 120"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-red-500" /> {t('symptomForm.bpDiastolicLabel')}
                </label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  placeholder="e.g. 80"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('symptomForm.heartRateLabel')}</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  placeholder="e.g. 72"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('symptomForm.glucoseLabel')}</label>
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
                <ArrowLeft className="w-4 h-4" /> {t('symptomForm.backBtn')}
              </button>
              <button
                type="button"
                onClick={handleProceedToReview}
                className="px-6 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <span>{t('symptomForm.reviewBtn')}</span>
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
                  <span>{t('triage.emergencyDetected')}</span>
                </div>
                <p className="text-xs text-red-100 font-medium">{t('triage.emergencySub')}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="tel:112"
                    className="px-4 py-2 bg-white text-red-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> {t('symptomForm.call112')}
                  </a>
                  <a
                    href="tel:108"
                    className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> {t('symptomForm.call108')}
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4" /> {t('doctor.routineTag')}
                </span>
                <p className="text-xs text-emerald-700">{triageResult?.recommendedAction}</p>
              </div>
            )}

            {/* Summary Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <h3 className="font-bold text-slate-800 text-sm">{t('symptomForm.summaryTitle')}</h3>
              <div>
                <span className="font-semibold text-slate-500">{t('symptomForm.reportedSymptoms')} </span>
                <span className="text-slate-800 font-medium">
                  {selectedSymptoms.join(', ') || 'None selected'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">{t('symptomForm.durationSeverity')} </span>
                <span className="text-slate-800 font-medium">{duration} ({severity})</span>
              </div>
              {freeText && (
                <div>
                  <span className="font-semibold text-slate-500">{t('symptomForm.patientNotes')} </span>
                  <span className="text-slate-800 italic">"{freeText}"</span>
                </div>
              )}
              <div>
                <span className="font-semibold text-slate-500">{t('symptomForm.suggestedReferral')} </span>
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
                <ArrowLeft className="w-4 h-4" /> {t('symptomForm.backBtn')}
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
                    <span>{t('symptomForm.submitOnline')}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{t('symptomForm.submitOffline')}</span>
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
