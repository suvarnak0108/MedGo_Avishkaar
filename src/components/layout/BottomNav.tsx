import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Stethoscope, MapPin, FileText, BellRing } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from 'react-i18next';

export const BottomNav: React.FC = () => {
  const { role, isAuthenticated } = useAuthStore();
  const { t } = useTranslation();

  if (!isAuthenticated || role !== 'patient') return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-medgo-border px-2 py-1 shadow-lg">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <NavLink
          to="/patient/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition ${
              isActive ? 'text-medgo-teal font-bold' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>{t('nav.dashboard')}</span>
        </NavLink>

        <NavLink
          to="/patient/symptoms"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition ${
              isActive ? 'text-medgo-teal font-bold' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <Stethoscope className="w-5 h-5 mb-0.5" />
          <span>{t('nav.symptoms')}</span>
        </NavLink>

        <NavLink
          to="/patient/facilities"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition ${
              isActive ? 'text-medgo-teal font-bold' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span>{t('nav.facilities')}</span>
        </NavLink>

        <NavLink
          to="/patient/health-records"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition ${
              isActive ? 'text-medgo-teal font-bold' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <FileText className="w-5 h-5 mb-0.5" />
          <span>{t('nav.healthRecords')}</span>
        </NavLink>
      </div>
    </nav>
  );
};
