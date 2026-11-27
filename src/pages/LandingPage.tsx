import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  WifiOff,
  Stethoscope,
  MapPin,
  Languages,
  CheckCircle,
  ArrowRight,
  PhoneCall,
  Clock,
  Sparkles,
  HelpCircle,
  FileCheck2,
  Share2,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmergencyModal } from '@/components/common/EmergencyModal';

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-medgo-bg text-medgo-text-primary">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-white via-medgo-teal-50/30 to-medgo-bg border-b border-medgo-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-medgo-teal-50 border border-medgo-teal-100 text-medgo-teal-dark text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-medgo-teal animate-pulse"></span>
                <span>Bridging Urban-Rural Healthcare Gaps in India</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-medgo-navy tracking-tight leading-[1.15]">
                Quality Healthcare, <br />
                <span className="text-medgo-teal">Wherever You Are.</span>
              </h1>

              <p className="text-base sm:text-lg text-medgo-text-secondary max-w-2xl font-normal leading-relaxed">
                Access doctors, specialists and essential healthcare services through an accessible, offline-first digital healthcare platform designed for every community.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-7 py-3.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl font-bold shadow-lg shadow-medgo-teal/20 transition flex items-center justify-center gap-2 text-base active:scale-95"
                >
                  <span>{t('hero.ctaPrimary')}</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  to="/patient/facilities"
                  className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 hover:border-slate-300 rounded-xl font-bold transition flex items-center justify-center gap-2 text-base shadow-sm"
                >
                  <MapPin className="w-5 h-5 text-medgo-teal" />
                  <span>{t('hero.ctaSecondary')}</span>
                </Link>
              </div>

              {/* Emergency Quick Badge */}
              <div className="pt-2">
                <button
                  onClick={() => setIsEmergencyOpen(true)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-red-600 hover:text-red-700 transition underline underline-offset-4"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Need Immediate Emergency Assistance? Dial 112 / 108</span>
                </button>
              </div>
            </div>

            {/* Right Healthcare Visual Representation */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/80 p-5 sm:p-6 overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-medgo-teal/10 flex items-center justify-center">
                      <Stethoscope className="w-5 h-5 text-medgo-teal" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">MedGo Clinical Screening</h4>
                      <p className="text-[11px] text-slate-500">Offline-Ready Decision Support</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Offline Active
                  </span>
                </div>

                <div className="py-4 space-y-3">
                  <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                    <span className="font-semibold text-slate-700">1. Symptom Entry:</span>
                    <p className="text-slate-600">Structured multi-step form with regional language voice input.</p>
                  </div>
                  <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-xs space-y-1">
                    <span className="font-semibold text-amber-800">2. Deterministic Warning Signs:</span>
                    <p className="text-amber-700">Immediate rule-based checks for cardiac, stroke & respiratory distress.</p>
                  </div>
                  <div className="p-3 bg-medgo-blue-50/60 rounded-xl text-xs space-y-1">
                    <span className="font-semibold text-medgo-blue-dark">3. Doctor-Led Assessment:</span>
                    <p className="text-slate-600">Registered clinicians review structured cases and provide simulated care plans.</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-medgo-teal" /> English • తెలుగు • हिन्दी
                  </span>
                  <span>100% Free Tier</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE RURAL HEALTHCARE CHALLENGE */}
      <section className="py-16 bg-white border-b border-medgo-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-medgo-navy">
              Challenges in Rural & Semi-Urban Healthcare
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Millions in rural India face systemic obstacles in securing timely medical assessment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Long-Distance Travel</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Patients often travel 30 to 100+ km to reach district hospitals for basic evaluations, incurring high travel costs and lost daily wages.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold">
                <WifiOff className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Unreliable Connectivity</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Conventional telemedicine platforms fail when cell towers or broadband networks drop. MedGo works fully offline with persistent local queuing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-medgo-teal-100 flex items-center justify-center text-medgo-teal-dark font-bold">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Specialist Scarcity</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Primary health centres often lack cardiologists, pulmonologists, and neurologists. MedGo facilitates structured digital specialist referrals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE PILLARS OF MEDGO */}
      <section className="py-16 bg-medgo-bg border-b border-medgo-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-medgo-navy">
              How MedGo Empowers Underserved Communities
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Engineered with an offline-first architecture, multilingual access, and human-in-the-loop clinical safety.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-medgo-teal/10 flex items-center justify-center text-medgo-teal">
                <WifiOff className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">Offline-First Engine</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dexie.js IndexedDB outbox stores drafts, symptoms, and facilities. Automatically synchronizes once your connection is restored.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">Rule-Based Red Flags</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deterministic clinical rules screen for chest pain, stroke (FAST criteria), severe bleeding, and critical vitals without requiring cloud AI.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <MapPin className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">Nearby Care Discovery</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                OpenStreetMap & Overpass API facility discovery maps hospitals, PHCs, CHCs, and pharmacies with offline cached lists.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Languages className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">Trilingual Access</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete UI translations bundled locally in English, Telugu (తెలుగు), and Hindi (हिन्दी) with voice input support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS (STEP-BY-STEP) */}
      <section className="py-16 bg-white border-b border-medgo-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold text-medgo-teal uppercase tracking-wider">Simple 4-Step Process</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-medgo-navy mt-1">
              How Consultation Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="relative p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-3xl font-black text-medgo-teal/20">01</span>
              <h4 className="text-base font-bold text-slate-800 mt-2">Enter Symptoms</h4>
              <p className="text-xs text-slate-600 mt-1">
                Describe chief complaints in English, Telugu, or Hindi, or speak via Web Speech.
              </p>
            </div>

            <div className="relative p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-3xl font-black text-medgo-teal/20">02</span>
              <h4 className="text-base font-bold text-slate-800 mt-2">Screen Warning Signs</h4>
              <p className="text-xs text-slate-600 mt-1">
                Deterministic engine immediately checks for emergencies and priority indicators.
              </p>
            </div>

            <div className="relative p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-3xl font-black text-medgo-teal/20">03</span>
              <h4 className="text-base font-bold text-slate-800 mt-2">Doctor Review</h4>
              <p className="text-xs text-slate-600 mt-1">
                Assigned clinician reviews patient case, vitals, and medical history.
              </p>
            </div>

            <div className="relative p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-3xl font-black text-medgo-teal/20">04</span>
              <h4 className="text-base font-bold text-slate-800 mt-2">Care Plan & Rx</h4>
              <p className="text-xs text-slate-600 mt-1">
                Receive provisional diagnosis, medication advice, or specialist referral.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ETHICS, SAFETY & DISCLAIMER */}
      <section className="py-14 bg-amber-50/50 border-b border-amber-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex p-3 bg-amber-100 rounded-full text-amber-800 mb-1">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Medical Safety & Prototype Disclaimer</h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            MedGo is an assistive clinical decision-support and telemedicine prototype developed for a 24-hour hackathon. MedGo does NOT autonomously prescribe medications, make definitive medical diagnoses, or replace licensed doctors. In acute medical crises, always call national emergency services (112 / 108) or report to the nearest hospital casualty department.
          </p>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="py-16 bg-white border-b border-medgo-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-medgo-navy">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">Does MedGo work without internet connection?</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Yes. Symptom intake, preliminary warning-sign screening, previously saved health records, and cached nearby healthcare facilities function fully offline using IndexedDB and Workbox service worker caching. Once internet connectivity is restored, consultation requests automatically synchronize with doctors.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">Does AI make medical decisions or issue prescriptions?</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                No. Artificial intelligence is solely used for unstructured text summarization and organization. Prescriptions and diagnoses are strictly created by registered human physicians.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">What languages are supported?</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                English, Telugu (తెలుగు), and Hindi (हिन्दी) are supported natively with complete offline interface translation catalogs and regional speech recognition where browser APIs permit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <img src="/logo.svg" alt="MedGo" className="w-7 h-7" />
                <span className="text-lg font-bold text-white">MedGo</span>
              </div>
              <p className="text-xs leading-relaxed">
                Healthcare Solutions on the Go. An offline-first telemedicine and clinical decision support system for India.
              </p>
            </div>

            <div>
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Roles</h5>
              <ul className="text-xs space-y-2">
                <li><Link to="/login" className="hover:text-white transition">Patient Portal</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Doctor Portal</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Administrator Portal</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Emergency Response</h5>
              <ul className="text-xs space-y-2">
                <li><a href="tel:112" className="text-red-400 hover:text-red-300 font-semibold">National Emergency: 112</a></li>
                <li><a href="tel:108" className="text-amber-400 hover:text-amber-300 font-semibold">Ambulance: 108</a></li>
                <li><Link to="/patient/facilities" className="hover:text-white transition">Nearby Emergency Facilities</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Technology</h5>
              <p className="text-xs leading-relaxed">
                Built with React, Vite, TypeScript, Tailwind CSS, Supabase, Dexie.js, OpenStreetMap, and Leaflet.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-[11px] text-slate-500">
            &copy; {new Date().getFullYear()} MedGo — Hackathon Demonstration Prototype. Simulated data only.
          </div>
        </div>
      </footer>

      {/* Emergency Modal */}
      <EmergencyModal isOpen={isEmergencyOpen} onClose={() => setIsEmergencyOpen(false)} />
    </div>
  );
};
