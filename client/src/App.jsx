import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PortalShell from './components/layout/PortalShell';
import CandidateShell from './components/layout/CandidateShell';
import IntroSplash from './components/brand/IntroSplash';
import { OmniCheckLoader } from './components/brand/OmniCheckBrand';

const MarketingLanding = lazy(() => import('./pages/MarketingLanding'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HRPortalAccess = lazy(() => import('./pages/HRPortalAccess'));
const CandidatePortal = lazy(() => import('./pages/CandidatePortal'));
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
  const { loading, hrAuthenticated, candidateAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="amber"
        label="CHECKING WORKSPACE ACCESS..."
      />
    );
  }

  // Strictly block candidates from ever entering HR management URLs
  if (!hrAuthenticated) {
    if (candidateAuthenticated) {
      return <Navigate to="/candidate?tab=upcoming" replace />;
    }
    return <Navigate to="/portal" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function RequireCandidateSession({ children }) {
  const { loading, canAccessCandidatePortal } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="PREPARING CANDIDATE PORTAL..."
      />
    );
  }

  if (!canAccessCandidatePortal) {
    return <Navigate to="/portal" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function RequireLiveTestPasscode({ children }) {
  const { loading, hrAuthenticated, candidateAuthenticated, candidateUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="VERIFYING LIVE TEST SESSION..."
      />
    );
  }

  if (hrAuthenticated) return children;
  if (!candidateAuthenticated) {
    return <Navigate to="/portal" state={{ from: location.pathname }} replace />;
  }
  // Google OAuth signed-in candidate MUST verify the live test's passcode from Candidate Portal first!
  if (!candidateUser?.inviteId || candidateUser?.passcodeVerified === false) {
    return <Navigate to="/candidate?tab=upcoming" replace />;
  }
  return children;
}

function AppRoutes() {
  const location = useLocation();
  const { hrAuthenticated, candidateAuthenticated } = useAuth();
  const isStandalonePage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/portal' ||
    location.pathname === '/hr-access';
  const isCandidateRoute =
    location.pathname === '/candidate' ||
    location.pathname === '/employee' ||
    location.pathname.startsWith('/interview');
  const isCandidateOnlyView =
    candidateAuthenticated && !hrAuthenticated && isCandidateRoute;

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
          <Route path="/portal" element={<HRPortalAccess />} />
          <Route path="/hr-access" element={<HRPortalAccess />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    );
  }

  const workspaceRoutes = (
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
        {/* Open-Source Compliance: Requires Google Sign-In or HR Admin */}
        <Route
          path="/compliance"
          element={
            <RequireComplianceAuth>
              <ComplianceInvestigation />
            </RequireComplianceAuth>
          }
        />

        {/* Overview Hub removed — redirect cleanly to HR Command Centre */}
        <Route path="/platform" element={<Navigate to="/hr?view=launch" replace />} />

        {/* Protected HR-ONLY Workflows */}
        <Route
          path="/hr"
          element={
            <RequireHrPasscode>
              <HRDashboard />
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
          path="/analytics"
          element={
            <RequireHrPasscode>
              <AnalyticsDashboard />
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

        {/* Isolated Candidate Portal & Proctored Assessment Routes */}
        <Route
          path="/candidate"
          element={
            <RequireCandidateSession>
              <CandidatePortal />
            </RequireCandidateSession>
          }
        />
        <Route
          path="/employee"
          element={
            <RequireLiveTestPasscode>
              <EmployeePortal />
            </RequireLiveTestPasscode>
          }
        />
        <Route
          path="/interview/:id"
          element={
            <RequireLiveTestPasscode>
              <LiveInterviewRoom />
            </RequireLiveTestPasscode>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );

  if (isCandidateOnlyView) {
    return <CandidateShell>{workspaceRoutes}</CandidateShell>;
  }

  return (
    <>
      <IntroSplash />
      <PortalShell>{workspaceRoutes}</PortalShell>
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
