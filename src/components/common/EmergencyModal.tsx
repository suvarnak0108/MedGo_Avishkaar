import React from 'react';
import { PhoneCall, AlertTriangle, X, ShieldAlert, Heart, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose, reason }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border-4 border-red-600 animate-scale-up">
        {/* Urgent Header */}
        <div className="bg-red-600 text-white p-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
              <ShieldAlert className="w-8 h-8 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">EMERGENCY MEDICAL ASSISTANCE</h2>
              <p className="text-red-100 text-xs font-medium mt-0.5">National Response & First Responders (India)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {reason && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Detected Warning Sign: </span>
                {reason}
              </div>
            </div>
          )}

          <p className="text-sm text-slate-700 font-medium">
            If you or someone near you is experiencing severe chest pain, sudden slurred speech, acute breathlessness, or heavy bleeding, call immediately:
          </p>

          {/* Big Action Call Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <a
              href="tel:112"
              className="flex items-center justify-center gap-3 py-4 px-5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition text-base active:scale-95"
            >
              <PhoneCall className="w-6 h-6 animate-bounce" />
              <span>Call 112 (National)</span>
            </a>

            <a
              href="tel:108"
              className="flex items-center justify-center gap-3 py-4 px-5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition text-base active:scale-95"
            >
              <PhoneCall className="w-6 h-6" />
              <span>Call 108 (Ambulance)</span>
            </a>
          </div>

          {/* Quick Route to Nearest Emergency Hospital */}
          <button
            onClick={() => {
              onClose();
              navigate('/patient/facilities?filter=emergency');
            }}
            className="w-full py-3 px-4 border-2 border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl font-semibold text-slate-800 text-sm flex items-center justify-center gap-2 transition"
          >
            <Navigation className="w-4 h-4 text-medgo-teal" />
            <span>Find Nearest Emergency Facility (Offline Cached)</span>
          </button>

          {/* Essential First-Aid Action Cards */}
          <div className="pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-red-500" />
              Authoritative Life-Support Measures
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 pl-4 list-disc">
              <li>Keep patient in a seated or comfortable resting position; loosen tight clothing.</li>
              <li>Do NOT give solids or liquids if the person is drowsy or choking.</li>
              <li>In suspected stroke (FAST signs), note the exact time symptoms started.</li>
            </ul>
          </div>

          <div className="text-[11px] text-slate-400 text-center italic">
            MedGo is a digital assistance prototype. Emergency call links require an active cellular connection on your device.
          </div>
        </div>
      </div>
    </div>
  );
};
