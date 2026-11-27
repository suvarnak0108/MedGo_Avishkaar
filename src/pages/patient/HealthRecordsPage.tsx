import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Pill,
  Clock,
  CheckCircle2,
  Trash2,
  Download,
  Calendar,
  Stethoscope,
  ChevronRight,
  ShieldCheck,
  WifiOff
} from 'lucide-react';
import { ConsultationService } from '@/services/consultationService';
import { offlineDb } from '@/lib/offline/db';
import type { Consultation, OfflineOutboxItem } from '@/types';
import { useAuthStore } from '@/stores/authStore';
import { useConnectivityStore } from '@/stores/connectivityStore';

export const HealthRecordsPage: React.FC = () => {
  const { user, isDemoMode } = useAuthStore();
  const { isOnline, updatePendingCount } = useConnectivityStore();

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [outboxItems, setOutboxItems] = useState<OfflineOutboxItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, [user, isDemoMode]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await ConsultationService.getConsultations('patient', user?.id || 'user-patient-001', isDemoMode);
      setConsultations(data);

      const pending = await offlineDb.outbox.toArray();
      setOutboxItems(pending);
    } finally {
      setLoading(false);
    }
  };

  const handleClearLocalCache = async () => {
    if (confirm('Clear local offline cached records on this device? This will not delete server-confirmed records.')) {
      await offlineDb.drafts.clear();
      await offlineDb.outbox.clear();
      await updatePendingCount();
      await loadRecords();
      alert('Local offline cache cleared.');
    }
  };

  return (
    <div className="min-h-screen bg-medgo-bg py-6 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-medgo-navy tracking-tight">Digital Health Records</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Patient controlled personal health timeline • Offline encrypted storage on device
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearLocalCache}
              className="px-3.5 py-1.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Cache</span>
            </button>
          </div>
        </div>

        {/* Offline Outbox Queue (if any) */}
        {outboxItems.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-800" />
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Offline Outbox ({outboxItems.length} items queued)
              </h3>
            </div>
            <div className="space-y-2">
              {outboxItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-white/80 rounded-xl border border-amber-200/60 text-xs flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-slate-800">
                      Operation: {item.operation_type.replace('_', ' ')}
                    </span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Idempotency Key: {item.idempotency_key} • Status: {item.status}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">
                    {item.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chronological Consultation Records */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Consultation History & Care Plans</h2>
            <p className="text-xs text-slate-500">All assessments, referrals, and prescriptions</p>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading records...</div>
            ) : consultations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No medical records saved yet.</div>
            ) : (
              consultations.map((item) => (
                <Link
                  key={item.id}
                  to={`/patient/consultations/${item.id}`}
                  className="p-4 sm:p-5 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 block"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{item.chief_complaint}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Doctor: {item.doctor_name || 'Pending'}</span>
                      <span>Specialty: {item.specialty_name || 'General Medicine'}</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>

                    {item.assessment && (
                      <p className="text-xs text-emerald-700 font-semibold mt-1">
                        Diagnosis: {item.assessment.provisional_diagnosis}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-medgo-teal">
                    <span>View Record</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Privacy Note */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-medgo-teal flex-shrink-0 mt-0.5" />
          <p>
            Your health records are stored locally in your browser's IndexedDB for offline access. When online, only authorized consulting clinicians can view your cases.
          </p>
        </div>
      </div>
    </div>
  );
};
