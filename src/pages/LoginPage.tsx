import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Stethoscope,
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { supabase, isLiveSupabaseConfigured } from '@/lib/supabase/client';
import type { UserRole } from '@/types';
import { useTranslation } from 'react-i18next';

export const LoginPage: React.FC = () => {
  const { loginDemoUser, registerCustomUser, loginWithCredentials } = useAuthStore();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('patient');
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleDemoLogin = (r: UserRole) => {
    loginDemoUser(r);
    if (r === 'doctor') navigate('/doctor/dashboard');
    else if (r === 'admin') navigate('/admin/dashboard');
    else navigate('/patient/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    if (activeTab === 'login') {
      if (!email || !password) {
        setError('Please enter both email and password.');
        return;
      }
      if (email === 'doctor@medgo.demo') {
        loginDemoUser('doctor');
        navigate('/doctor/dashboard');
      } else if (email === 'admin@medgo.demo') {
        loginDemoUser('admin');
        navigate('/admin/dashboard');
      } else if (email === 'patient@medgo.demo') {
        loginDemoUser('patient');
        navigate('/patient/dashboard');
      } else {
        const loggedUser = loginWithCredentials(email);
        if (loggedUser.role === 'doctor') navigate('/doctor/dashboard');
        else if (loggedUser.role === 'admin') navigate('/admin/dashboard');
        else navigate('/patient/dashboard');
      }
    } else {
      if (!email || !fullName) {
        setError('Please complete all required fields.');
        return;
      }

      // Store actual registered user credentials
      registerCustomUser(fullName, email, selectedRole);

      // Attempt live Supabase registration if connected
      if (isLiveSupabaseConfigured) {
        try {
          await supabase.auth.signUp({
            email,
            password: password || 'MedGoUser123!',
            options: {
              data: {
                full_name: fullName,
                role: selectedRole
              }
            }
          });
        } catch {
          // Gracefully continue in offline/fallback mode
        }
      }

      if (selectedRole === 'doctor') {
        setSuccessNotice(t('auth.doctorPendingNotice'));
      } else if (selectedRole === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* MedGo Logo & Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white shadow-md p-2 border border-slate-200">
            <img src="/logo.svg" alt="MedGo" className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-medgo-navy tracking-tight">{t('auth.portalTitle')}</h1>
          <p className="text-xs text-slate-500 font-medium">{t('auth.portalSub')}</p>
        </div>

        {/* 1-CLICK DEMO REVIEWER ACCOUNTS */}
        <div className="bg-gradient-to-br from-medgo-teal-50 to-blue-50/50 rounded-2xl p-5 border border-medgo-teal-100 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-medgo-teal-dark uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-medgo-teal" />
            <span>{t('auth.demoHeader')}</span>
          </div>
          <p className="text-xs text-slate-600">
            {t('auth.demoDesc')}
          </p>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              onClick={() => handleDemoLogin('patient')}
              className="flex flex-col items-center justify-center p-3 bg-white hover:bg-medgo-teal hover:text-white text-slate-700 rounded-xl border border-slate-200 shadow-sm hover:shadow transition group text-center active:scale-95"
            >
              <User className="w-5 h-5 text-medgo-teal group-hover:text-white mb-1" />
              <span className="text-xs font-bold">{t('auth.patientRole')}</span>
              <span className="text-[10px] opacity-70">Ramesh N.</span>
            </button>

            <button
              onClick={() => handleDemoLogin('doctor')}
              className="flex flex-col items-center justify-center p-3 bg-white hover:bg-medgo-blue hover:text-white text-slate-700 rounded-xl border border-slate-200 shadow-sm hover:shadow transition group text-center active:scale-95"
            >
              <Stethoscope className="w-5 h-5 text-medgo-blue group-hover:text-white mb-1" />
              <span className="text-xs font-bold">{t('auth.doctorRole')}</span>
              <span className="text-[10px] opacity-70">Dr. Ananya</span>
            </button>

            <button
              onClick={() => handleDemoLogin('admin')}
              className="flex flex-col items-center justify-center p-3 bg-white hover:bg-slate-900 hover:text-white text-slate-700 rounded-xl border border-slate-200 shadow-sm hover:shadow transition group text-center active:scale-95"
            >
              <ShieldCheck className="w-5 h-5 text-slate-700 group-hover:text-white mb-1" />
              <span className="text-xs font-bold">{t('auth.adminRole')}</span>
              <span className="text-[10px] opacity-70">Approvals</span>
            </button>
          </div>
        </div>

        {/* Traditional Credentials Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
          {/* Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => {
                setActiveTab('login');
                setError(null);
                setSuccessNotice(null);
              }}
              className={`flex-1 pb-3 text-xs font-bold transition border-b-2 ${
                activeTab === 'login'
                  ? 'border-medgo-teal text-medgo-teal'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {t('auth.logInTab')}
            </button>
            <button
              onClick={() => {
                setActiveTab('register');
                setError(null);
                setSuccessNotice(null);
              }}
              className={`flex-1 pb-3 text-xs font-bold transition border-b-2 ${
                activeTab === 'register'
                  ? 'border-medgo-teal text-medgo-teal'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {t('auth.registerTab')}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{successNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('auth.fullNameLabel')}</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Naidu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('auth.registerAsLabel')}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRole('patient')}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        selectedRole === 'patient'
                          ? 'border-medgo-teal bg-medgo-teal-50 text-medgo-teal-dark'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>{t('auth.patientBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('doctor')}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        selectedRole === 'doctor'
                          ? 'border-medgo-teal bg-medgo-teal-50 text-medgo-teal-dark'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>{t('auth.doctorBtn')}</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('auth.emailLabel')}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient@medgo.demo"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('auth.passwordLabel')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-medgo-teal"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 active:scale-95"
            >
              <span>{activeTab === 'login' ? t('auth.signInBtn') : t('auth.submitRegBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-[11px] text-slate-500 text-center leading-relaxed">
            {t('auth.authDisclaimer')}
          </div>
        </div>
      </div>
    </div>
  );
};
