import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  PhoneCall,
  User,
  LogOut,
  Sparkles,
  ShieldAlert,
  Contrast,
  Menu,
  X
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from 'react-i18next';
import { EmergencyModal } from '@/components/common/EmergencyModal';
import type { LanguageCode } from '@/types';

export const Navbar: React.FC = () => {
  const { user, role, isAuthenticated, language, setLanguage, toggleHighContrast, logout } = useAuthStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as LanguageCode);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-medgo-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center p-1 bg-medgo-teal-50 group-hover:bg-medgo-teal-100 transition shadow-inner">
              <img src="/logo.svg" alt="MedGo" className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-medgo-navy">Med<span className="text-medgo-teal">Go</span></span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-medgo-teal-50 text-medgo-teal-dark border border-medgo-teal-100">
                  India
                </span>
              </div>
              <p className="text-[10px] text-medgo-text-secondary hidden sm:block font-medium">{t('tagline')}</p>
            </div>
          </Link>

          {/* Center Navigation Links (Public / Patient / Doctor / Admin) */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-700">
            {isAuthenticated ? (
              <>
                {role === 'patient' && (
                  <>
                    <Link to="/patient/dashboard" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('nav.dashboard')}
                    </Link>
                    <Link to="/patient/symptoms" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('nav.symptoms')}
                    </Link>
                    <Link to="/patient/facilities" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('nav.facilities')}
                    </Link>
                    <Link to="/patient/health-records" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('nav.healthRecords')}
                    </Link>
                  </>
                )}
                {role === 'doctor' && (
                  <>
                    <Link to="/doctor/dashboard" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('doctor.workspace')}
                    </Link>
                    <Link to="/doctor/consultations" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                      {t('doctor.triageQueue')}
                    </Link>
                  </>
                )}
                {role === 'admin' && (
                  <Link to="/admin/dashboard" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                    {t('nav.admin')}
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/features" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                  {t('nav.features')}
                </Link>
                <Link to="/how-it-works" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                  {t('nav.howItWorks')}
                </Link>
                <Link to="/patient/facilities" className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-medgo-teal transition">
                  {t('nav.findCare')}
                </Link>
              </>
            )}
          </nav>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global 112 / 108 Emergency Trigger */}
            <button
              onClick={() => setIsEmergencyOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm transition active:scale-95 animate-pulse leading-none"
              aria-label="Emergency 112 / 108"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">112 / 108</span>
              <span className="sm:hidden">112</span>
            </button>

            {/* High Contrast Mode Toggle for Accessibility */}
            <button
              onClick={toggleHighContrast}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition"
              title="High Contrast Accessibility"
              aria-label="High contrast"
            >
              <Contrast className="w-4 h-4" />
            </button>

            {/* Language Selector (EN, TE, HI) */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={language}
                onChange={handleLanguageChange}
                className="bg-transparent text-slate-700 font-semibold focus:outline-none cursor-pointer text-xs"
                aria-label="Select language"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            {/* User Session or Login Button */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-semibold text-slate-800 leading-tight">{user?.full_name}</span>
                  <span className="text-[10px] uppercase font-bold text-medgo-teal tracking-wider">{role}</span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-slate-100 transition"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-medgo-navy rounded-xl hover:bg-slate-100 transition leading-none"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-medgo-teal hover:bg-medgo-teal-dark rounded-xl shadow-sm hover:shadow transition leading-none active:scale-95"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 md:hidden text-slate-600 hover:text-slate-900"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            {isAuthenticated && role === 'patient' && (
              <>
                <Link
                  to="/patient/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('nav.dashboard')}
                </Link>
                <Link
                  to="/patient/symptoms"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('nav.symptoms')}
                </Link>
                <Link
                  to="/patient/facilities"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('nav.facilities')}
                </Link>
                <Link
                  to="/patient/health-records"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('nav.healthRecords')}
                </Link>
              </>
            )}
            {isAuthenticated && role === 'doctor' && (
              <>
                <Link
                  to="/doctor/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('doctor.workspace')}
                </Link>
                <Link
                  to="/doctor/consultations"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
                >
                  {t('doctor.triageQueue')}
                </Link>
              </>
            )}
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-medgo-teal hover:bg-medgo-teal-50"
            >
              {t('nav.switchDemoRole')}
            </Link>
          </div>
        )}
      </header>

      {/* Global Emergency Modal */}
      <EmergencyModal isOpen={isEmergencyOpen} onClose={() => setIsEmergencyOpen(false)} />
    </>
  );
};
