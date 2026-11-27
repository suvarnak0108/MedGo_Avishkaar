import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Building2,
  Activity,
  FileText
} from 'lucide-react';
import { DEMO_DOCTORS, DEMO_SPECIALTIES, DEMO_FACILITIES, INITIAL_CONSULTATIONS } from '@/lib/demoData';
import type { DoctorProfile } from '@/types';

export const AdminDashboard: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorProfile[]>(DEMO_DOCTORS);
  const [specialties] = useState(DEMO_SPECIALTIES);
  const [activeTab, setActiveTab] = useState<'doctors' | 'specialties' | 'facilities' | 'audit'>('doctors');

  // Approve Doctor Registration
  const handleApproveDoctor = (docId: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, verification_status: 'verified', is_available: true } : d))
    );
  };

  // Reject / Suspend Doctor
  const handleRejectDoctor = (docId: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, verification_status: 'rejected', is_available: false } : d))
    );
  };

  const pendingDoctors = doctors.filter((d) => d.verification_status === 'pending');
  const verifiedDoctors = doctors.filter((d) => d.verification_status === 'verified');

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Health Administration Portal
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Doctor Credential Verification, Specialty Governance & Telehealth Metrics • Andhra Pradesh
            </p>
          </div>

          <div className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-medgo-teal" />
            <span>Operational Auditor Role</span>
          </div>
        </div>

        {/* Real Dynamic Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Registered Doctors</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{doctors.length}</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">{verifiedDoctors.length} Verified Active</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Approvals</span>
            <p className="text-2xl font-black text-amber-600 mt-1">{pendingDoctors.length}</p>
            <p className="text-[11px] text-amber-700 font-semibold mt-0.5">Medical Council Verification</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specialties Supported</span>
            <p className="text-2xl font-black text-medgo-teal mt-1">{specialties.length}</p>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Multilingual Catalogs</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Consultations</span>
            <p className="text-2xl font-black text-blue-600 mt-1">{INITIAL_CONSULTATIONS.length}</p>
            <p className="text-[11px] text-blue-700 font-semibold mt-0.5">Triage Priority Queued</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 space-x-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('doctors')}
            className={`pb-3 transition border-b-2 ${
              activeTab === 'doctors'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Doctor Verifications ({pendingDoctors.length} Pending)
          </button>
          <button
            onClick={() => setActiveTab('specialties')}
            className={`pb-3 transition border-b-2 ${
              activeTab === 'specialties'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Medical Specialties ({specialties.length})
          </button>
          <button
            onClick={() => setActiveTab('facilities')}
            className={`pb-3 transition border-b-2 ${
              activeTab === 'facilities'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Registered Facilities ({DEMO_FACILITIES.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-3 transition border-b-2 ${
              activeTab === 'audit'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Operational Audit Log
          </button>
        </div>

        {/* TAB 1: DOCTOR VERIFICATIONS */}
        {activeTab === 'doctors' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Clinician Credentials & Approvals</h2>
              <p className="text-xs text-slate-500">
                Review Medical Council Registration Numbers prior to granting telemedicine prescribing access.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <div key={doc.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{doc.full_name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          doc.verification_status === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : doc.verification_status === 'pending'
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {doc.verification_status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span>Qualifications: <strong className="text-slate-700">{doc.qualifications}</strong></span>
                      <span>Council Reg: <strong className="text-slate-700">{doc.medical_council_reg_number}</strong></span>
                      <span>Specialty: <strong className="text-slate-700">{doc.specialty_name}</strong></span>
                      <span>Affiliation: {doc.facility_affiliation}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {doc.verification_status === 'pending' ? (
                      <>
                        <button
                          onClick={() => handleApproveDoctor(doc.id)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Doctor
                        </button>
                        <button
                          onClick={() => handleRejectDoctor(doc.id)}
                          className="px-3.5 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold transition flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    ) : doc.verification_status === 'verified' ? (
                      <button
                        onClick={() => handleRejectDoctor(doc.id)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApproveDoctor(doc.id)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold"
                      >
                        Re-instate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SPECIALTIES */}
        {activeTab === 'specialties' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {specialties.map((spec) => (
              <div key={spec.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">{spec.name}</h3>
                  <span className="text-xs font-medium text-medgo-teal">{spec.name_te}</span>
                </div>
                <p className="text-xs text-slate-500">{spec.description}</p>
                <div className="text-[10px] text-slate-400 font-mono">ID: {spec.id}</div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: FACILITIES */}
        {activeTab === 'facilities' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Curated Facilities & OpenStreetMap Cache</h2>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {DEMO_FACILITIES.map((f) => (
                <div key={f.id} className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{f.name}</span>
                    <p className="text-slate-500 mt-0.5">{f.address} • {f.district}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-semibold uppercase text-[10px]">
                    {f.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OPERATIONAL AUDIT */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Operational Audit Logs (Non-Clinical)</h2>
            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                [2025-01-20 09:15 UTC] EVENT: USER_LOGIN | User: patient@medgo.demo | Role: patient | IP: 192.168.1.1
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                [2025-01-20 09:20 UTC] EVENT: CONSULTATION_CREATED | ID: c-demo-003 | Priority: priority | RedFlags: None
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                [2025-01-20 09:25 UTC] EVENT: OFFLINE_SYNC_COMMITTED | Items: 1 | ClientUUID: idemp-003
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
