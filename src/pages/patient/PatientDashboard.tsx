import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  FileText,
  Clock,
  Pill,
  ChevronRight,
  PlusCircle,
  WifiOff,
  CheckCircle2,
  PhoneCall,
  ArrowUpRight
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useConnectivityStore } from '@/stores/connectivityStore';
import { ConsultationService } from '@/services/consultationService';
import type { Consultation } from '@/types';
import { useTranslation } from 'react-i18next';
import { EmergencyModal } from '@/components/common/EmergencyModal';

export const PatientDashboard: React.FC = () => {
  const { user, isDemoMode } = useAuthStore();
  const { isOnline, pendingCount } = useConnectivityStore();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [user, isDemoMode]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await ConsultationService.getConsultations('patient', user?.id || 'user-patient-001', isDemoMode);
      setConsultations(data);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Consultation['status']) => {
    switch (status) {
      case 'saved_offline':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <WifiOff className="w-3 h-3" /> {t('offline.offlineMode')}
          </span>
        );
      case 'pending_sync':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 animate-pulse">
            <Clock className="w-3 h-3" /> {t('offline.pendingSyncCount', { count: 1 })}
          </span>
        );
      case 'awaiting_doctor_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
            <Clock className="w-3 h-3" /> {t('doctor.triageQueue')}
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
            <Stethoscope className="w-3 h-3" /> {t('doctor.workspace')}
          </span>
        );
      case 'referred':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
            <ArrowUpRight className="w-3 h-3" /> {t('doctor.referral')}
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> {t('doctor.assessment')}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-medgo-bg pb-24 md:pb-12">
      {/* Top Welcome Header */}
      <div className="bg-white border-b border-medgo-border py-6 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-medgo-navy tracking-tight">
                {t('dashboard.greeting')}, {user?.full_name || 'Patient'}
              </h1>
              {!isOnline && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> {t('dashboard.offlineMode')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {t('dashboard.location')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsEmergencyOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95 animate-pulse"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t('dashboard.emergencyHelp')}</span>
            </button>

            <Link
              to="/patient/symptoms"
              className="flex items-center gap-2 px-4 py-2.5 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold shadow-md shadow-medgo-teal/20 transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('dashboard.describeSymptoms')}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Offline & Outbox Notice Banner */}
        {pendingCount > 0 && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-800">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">
                  {t('dashboard.localSavedTitle', { count: pendingCount })}
                </h4>
                <p className="text-xs text-amber-700">
                  {t('dashboard.localSavedDesc')}
                </p>
              </div>
            </div>
            <Link
              to="/patient/health-records"
              className="text-xs font-bold text-amber-900 underline underline-offset-2"
            >
              {t('dashboard.viewLocalQueue')}
            </Link>
          </div>
        )}

        {/* PRIMARY ACTION CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/patient/symptoms"
            className="p-5 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl shadow-sm hover:shadow transition flex flex-col justify-between group active:scale-98"
          >
            <div className="w-10 h-10 rounded-xl bg-medgo-teal-50 text-medgo-teal flex items-center justify-center group-hover:scale-105 transition">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-bold text-sm text-slate-800">{t('dashboard.actionSymptoms')}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{t('dashboard.actionSymptomsDesc')}</p>
            </div>
          </Link>

          <Link
            to="/patient/facilities?filter=hospital"
            className="p-5 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl shadow-sm hover:shadow transition flex flex-col justify-between group active:scale-98"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-bold text-sm text-slate-800">{t('dashboard.actionHospitals')}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{t('dashboard.actionHospitalsDesc')}</p>
            </div>
          </Link>

          <Link
            to="/patient/facilities?filter=pharmacy"
            className="p-5 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl shadow-sm hover:shadow transition flex flex-col justify-between group active:scale-98"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition">
              <Pill className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-bold text-sm text-slate-800">{t('dashboard.actionPharmacies')}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{t('dashboard.actionPharmaciesDesc')}</p>
            </div>
          </Link>

          <Link
            to="/patient/health-records"
            className="p-5 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl shadow-sm hover:shadow transition flex flex-col justify-between group active:scale-98"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition">
              <FileText className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-bold text-sm text-slate-800">{t('dashboard.actionRecords')}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{t('dashboard.actionRecordsDesc')}</p>
            </div>
          </Link>
        </div>

        {/* ACTIVE CONSULTATIONS LIST */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">{t('dashboard.yourConsultations')}</h3>
              <p className="text-xs text-slate-500">{t('dashboard.yourConsultationsDesc')}</p>
            </div>
            <Link
              to="/patient/symptoms"
              className="text-xs font-bold text-medgo-teal hover:underline flex items-center gap-1"
            >
              <span>{t('dashboard.newCase')}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">{t('dashboard.loading')}</div>
            ) : consultations.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <Stethoscope className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm text-slate-600 font-medium">{t('dashboard.noConsultations')}</p>
                <Link
                  to="/patient/symptoms"
                  className="inline-flex px-4 py-2 bg-medgo-teal text-white rounded-xl text-xs font-bold"
                >
                  {t('dashboard.startFirstScreening')}
                </Link>
              </div>
            ) : (
              consultations.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/patient/consultations/${item.id}`)}
                  className="p-4 sm:p-5 hover:bg-slate-50/80 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{item.chief_complaint}</span>
                      {getStatusBadge(item.status)}
                      {item.is_emergency && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-200 uppercase">
                          {t('dashboard.emergencyFlag')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>{t('dashboard.doctorLabel')} {item.doctor_name || 'Pending assignment'}</span>
                      <span>{t('dashboard.specialtyLabel')} {item.specialty_name || 'General Medicine'}</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span className="text-xs font-bold text-medgo-teal">{t('dashboard.viewDetails')}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <EmergencyModal isOpen={isEmergencyOpen} onClose={() => setIsEmergencyOpen(false)} />
    </div>
  );
};
