import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './services/api';
import { AuthProvider, useAuth } from './context/AuthContext';
import PortalShell from './components/layout/PortalShell';
import IntroSplash from './components/brand/IntroSplash';
import { OmniCheckLoader, OmniCheckWordmark } from './components/brand/OmniCheckBrand';
import { LogOut, ShieldCheck } from 'lucide-react';

const MarketingLanding = lazy(() => import('./pages/MarketingLanding'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HRPortalAccess = lazy(() => import('./pages/HRPortalAccess'));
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
  const { loading, hrAuthenticated, candidateAuthenticated, candidateUser } = useAuth();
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
      const candHome =
        candidateUser?.portalType === 'interview' && candidateUser?.candidateId
          ? `/interview/${candidateUser.candidateId}`
          : '/employee';
      return <Navigate to={candHome} replace />;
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
        label="PREPARING CANDIDATE SESSION..."
      />
    );
  }

  if (!canAccessCandidatePortal) {
    return <Navigate to="/portal" state={{ from: location.pathname }} replace />;
  }

  return children;
}

// Distraction-free Candidate-only top bar: ZERO HR sidebar, ZERO HR navigation, ZERO clashes
function CandidateShell({ children }) {
  const { candidateUser, exitCandidateSession } = useAuth();
  const navigate = useNavigate();

  const handleExit = () => {
    exitCandidateSession();
    navigate('/portal', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xl border-b border-[#E7E4DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <OmniCheckWordmark size="sm" to={null} />
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 whitespace-nowrap">
            <ShieldCheck className="h-3 w-3 shrink-0" />
            <span>Candidate Session</span>
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {candidateUser?.name && (
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-xs font-bold text-[#141311] truncate max-w-[180px]">
                {candidateUser.name}
              </span>
              {candidateUser.targetRole && (
                <span className="font-mono text-[10px] text-stone-500 truncate max-w-[180px]">
                  {candidateUser.targetRole}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleExit}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-full bg-[#FAF9F6] hover:bg-rose-50 border border-[#E7E4DC] hover:border-rose-200 text-xs font-semibold text-stone-700 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span>Exit Session</span>
          </button>
        </div>
      </header>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const { hrAuthenticated, candidateAuthenticated } = useAuth();
  const isStandalonePage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/portal' ||
    location.pathname === '/hr-access';
  const isCandidateOnlyView =
    candidateAuthenticated &&
    !hrAuthenticated &&
    (location.pathname === '/employee' || location.pathname.startsWith('/interview'));

  const [activeMode, setActiveMode] = useState('retention');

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

        {/* Overview Hub removed — redirect cleanly to HR Command Console */}
        <Route path="/platform" element={<Navigate to="/hr" replace />} />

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

        {/* Isolated Candidate UI Routes (Accessible via Candidate Passcode) */}
        <Route
          path="/employee"
          element={
            <RequireCandidateSession>
              <EmployeePortal />
            </RequireCandidateSession>
          }
        />
        <Route
          path="/interview/:id"
          element={
            <RequireCandidateSession>
              <LiveInterviewRoom />
            </RequireCandidateSession>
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
      <PortalShell activeMode={activeMode}>{workspaceRoutes}</PortalShell>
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
