import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { ConnectivityBanner } from '@/components/common/ConnectivityBanner';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { PatientDashboard } from '@/pages/patient/PatientDashboard';
import { SymptomIntakePage } from '@/pages/patient/SymptomIntakePage';
import { FacilityLocatorPage } from '@/pages/patient/FacilityLocatorPage';
import { ConsultationDetailPage } from '@/pages/patient/ConsultationDetailPage';
import { HealthRecordsPage } from '@/pages/patient/HealthRecordsPage';
import { DoctorDashboard } from '@/pages/doctor/DoctorDashboard';
import { DoctorConsultationWorkspace } from '@/pages/doctor/DoctorConsultationWorkspace';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';

import { useConnectivityStore } from '@/stores/connectivityStore';
import { useAuthStore } from '@/stores/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

export const App: React.FC = () => {
  const { updatePendingCount, checkConnectivity } = useConnectivityStore();
  const { isAuthenticated, role } = useAuthStore();

  useEffect(() => {
    updatePendingCount();
    checkConnectivity();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="flex flex-col min-h-screen">
          {/* Global Connectivity Banner */}
          <ConnectivityBanner />

          {/* Navigation Bar */}
          <Navbar />

          {/* Main Content Area */}
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/features" element={<LandingPage />} />
              <Route path="/how-it-works" element={<LandingPage />} />

              {/* Patient Routes */}
              <Route path="/patient/dashboard" element={<PatientDashboard />} />
              <Route path="/patient/symptoms" element={<SymptomIntakePage />} />
              <Route path="/patient/facilities" element={<FacilityLocatorPage />} />
              <Route path="/patient/health-records" element={<HealthRecordsPage />} />
              <Route path="/patient/consultations/:id" element={<ConsultationDetailPage />} />

              {/* Doctor Routes */}
              <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
              <Route path="/doctor/consultations" element={<DoctorDashboard />} />
              <Route path="/doctor/consultations/:id" element={<DoctorConsultationWorkspace />} />

              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Mobile Bottom Navigation */}
          <BottomNav />
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
