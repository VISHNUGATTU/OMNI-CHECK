import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './services/api';
import { AuthProvider, useAuth } from './context/AuthContext';
import PortalShell from './components/layout/PortalShell';
import IntroSplash from './components/brand/IntroSplash';
import { OmniCheckLoader } from './components/brand/OmniCheckBrand';

const MarketingLanding = lazy(() => import('./pages/MarketingLanding'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HRPortalAccess = lazy(() => import('./pages/HRPortalAccess'));
const HomePage = lazy(() => import('./pages/HomePage'));
const AnalyticsDashboard = lazy(() => import('./pages/AnalyticsDashboard'));
const ComplianceInvestigation = lazy(() => import('./pages/ComplianceInvestigation'));
const HRSuite = lazy(() => import('./pages/HRSuite'));
const LiveInterviewRoom = lazy(() => import('./pages/LiveInterviewRoom'));
const CandidateReportView = lazy(() => import('./pages/CandidateReportView'));
const EmployeePortal = lazy(() => import('./pages/EmployeePortal'));
const HRDashboard = lazy(() => import('./pages/HRDashboard'));

function RequireComplianceAuth({ children }) {
  const { loading, canAccessCompliance } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="VERIFYING GOOGLE SESSION..."
      />
    );
  }

  if (!canAccessCompliance) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function RequireHrPasscode({ children }) {
  const { loading, hrAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="amber"
        label="CHECKING HR PORTAL ACCESS..."
      />
    );
  }

  if (!hrAuthenticated) {
    return <Navigate to="/hr-access" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function AppRoutes() {
  const location = useLocation();
  const { hrAuthenticated } = useAuth();
  const isStandalonePage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/hr-access';
  const [activeMode, setActiveMode] = useState('retention');

  // Sync active mode periodically when HR Portal is unlocked
  useEffect(() => {
    if (!hrAuthenticated) return undefined;
    const fetchMode = () => {
      axios
        .get(`${API_BASE_URL}/settings/mode`)
        .then((res) => {
          if (res.data?.activeMode) {
            setActiveMode(res.data.activeMode);
          }
        })
        .catch(() => {});
    };
    fetchMode();
    const interval = setInterval(fetchMode, 12000);
    return () => clearInterval(interval);
  }, [location.pathname, hrAuthenticated]);

  if (isStandalonePage) {
    return (
      <Suspense
        fallback={
          <OmniCheckLoader
            fullScreen
            accent="emerald"
            label="LOADING OMNI-CHECK..."
          />
        }
      >
        <Routes>
          <Route path="/" element={<MarketingLanding />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/hr-access" element={<HRPortalAccess />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <IntroSplash />
      <PortalShell activeMode={activeMode}>
        <Suspense
          fallback={
            <OmniCheckLoader
              fullScreen
              accent="emerald"
              label="LOADING WORKSPACE..."
            />
          }
        >
          <Routes>
            {/* Open-Source Compliance: Requires Google Sign-In (1 Free Audit) or HR Passcode */}
            <Route
              path="/compliance"
              element={
                <RequireComplianceAuth>
                  <ComplianceInvestigation />
                </RequireComplianceAuth>
              }
            />

            {/* Protected HR Platform: All URLs strictly locked behind HR_PORTAL_PASSCODE */}
            <Route
              path="/platform"
              element={
                <RequireHrPasscode>
                  <HomePage activeMode={activeMode} />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/analytics"
              element={
                <RequireHrPasscode>
                  <AnalyticsDashboard />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/hr-suite"
              element={
                <RequireHrPasscode>
                  <HRSuite />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/interview/:id"
              element={
                <RequireHrPasscode>
                  <LiveInterviewRoom />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/report/:id"
              element={
                <RequireHrPasscode>
                  <CandidateReportView />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/employee"
              element={
                <RequireHrPasscode>
                  <EmployeePortal />
                </RequireHrPasscode>
              }
            />
            <Route
              path="/hr"
              element={
                <RequireHrPasscode>
                  <HRDashboard />
                </RequireHrPasscode>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </PortalShell>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
