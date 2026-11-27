import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Filter,
  User,
  Activity,
  ShieldAlert,
  Search,
  ChevronRight
} from 'lucide-react';
import { ConsultationService } from '@/services/consultationService';
import type { Consultation } from '@/types';
import { useAuthStore } from '@/stores/authStore';

export const DoctorDashboard: React.FC = () => {
  const { user, isDemoMode } = useAuthStore();
  const navigate = useNavigate();

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [filter, setFilter] = useState<'all' | 'emergency' | 'priority' | 'routine' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQueue();
  }, [user, isDemoMode]);

  const loadQueue = async () => {
    try {
      setLoading(true);
      const data = await ConsultationService.getConsultations('doctor', user?.id || 'user-doctor-001', isDemoMode);
      setConsultations(data);
    } finally {
      setLoading(false);
    }
  };

  const filtered = consultations.filter((c) => {
    const matchesFilter =
      filter === 'all'
        ? true
        : filter === 'completed'
        ? c.status === 'completed'
        : c.triage_priority === filter;

    const matchesSearch =
      c.chief_complaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.patient_name || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const emergencyCount = consultations.filter((c) => c.is_emergency || c.triage_priority === 'emergency').length;
  const pendingCount = consultations.filter((c) => c.status !== 'completed' && c.status !== 'cancelled').length;
  const completedCount = consultations.filter((c) => c.status === 'completed').length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Doctor Header */}
      <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {user?.full_name || 'Dr. Ananya Varma, MD'}
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              General Medicine & Rural Outreach • Andhra Pradesh Medical Council Reg: APMC/2014/89201
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Verified Clinician Profile</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Emergency Red Flags</span>
              <p className="text-2xl font-black text-red-600 mt-1">{emergencyCount}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Pending Cases</span>
              <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Completed Consultations</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">{completedCount}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Triage Queue Table / Cards */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Filters & Search */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {(['all', 'emergency', 'priority', 'routine', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                    filter === tab
                      ? 'bg-medgo-teal text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search patient or symptom..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-medgo-teal"
              />
            </div>
          </div>

          {/* Queue List */}
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading triage queue...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No cases match the selected filter.</div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/doctor/consultations/${item.id}`)}
                  className="p-4 sm:p-5 hover:bg-slate-50/80 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{item.patient_name || 'Patient'}</span>

                      {/* Triage Priority Badge */}
                      {item.is_emergency || item.triage_priority === 'emergency' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white animate-pulse">
                          EMERGENCY
                        </span>
                      ) : item.triage_priority === 'priority' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          PRIORITY
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          ROUTINE
                        </span>
                      )}

                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-500 font-medium">
                        {item.specialty_name || 'General Medicine'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 font-semibold">{item.chief_complaint}</p>

                    {item.symptoms?.vitals && (
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                        {item.symptoms.vitals.temperature_f && (
                          <span>Temp: {item.symptoms.vitals.temperature_f}°F</span>
                        )}
                        {item.symptoms.vitals.oxygen_saturation_percent && (
                          <span>SpO2: {item.symptoms.vitals.oxygen_saturation_percent}%</span>
                        )}
                        {item.symptoms.vitals.blood_pressure_systolic && (
                          <span>
                            BP: {item.symptoms.vitals.blood_pressure_systolic}/
                            {item.symptoms.vitals.blood_pressure_diastolic}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button className="px-3.5 py-1.5 bg-medgo-teal text-white rounded-xl text-xs font-bold shadow-sm hover:bg-medgo-teal-dark transition flex items-center gap-1">
                      <span>Open Workspace</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
