import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './services/api';
import PortalShell from './components/layout/PortalShell';
import IntroSplash from './components/brand/IntroSplash';
import { OmniCheckLoader } from './components/brand/OmniCheckBrand';

const MarketingLanding = lazy(() => import('./pages/MarketingLanding'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const AnalyticsDashboard = lazy(() => import('./pages/AnalyticsDashboard'));
const ComplianceInvestigation = lazy(() => import('./pages/ComplianceInvestigation'));
const HRSuite = lazy(() => import('./pages/HRSuite'));
const LiveInterviewRoom = lazy(() => import('./pages/LiveInterviewRoom'));
const CandidateReportView = lazy(() => import('./pages/CandidateReportView'));
const EmployeePortal = lazy(() => import('./pages/EmployeePortal'));
const HRDashboard = lazy(() => import('./pages/HRDashboard'));

export default function App() {
  const location = useLocation();
  const isStandalonePage = location.pathname === '/' || location.pathname === '/login';
  const [activeMode, setActiveMode] = useState('retention');

  // Sync active mode periodically and on route change
  useEffect(() => {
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
    const interval = setInterval(fetchMode, 8000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  if (isStandalonePage) {
    return (
      <Suspense
        fallback={
          <OmniCheckLoader
            fullScreen
            dark
            accent="cobalt"
            label="LOADING OMNI-CHECK..."
          />
        }
      >
        <Routes>
          <Route path="/" element={<MarketingLanding />} />
          <Route path="/login" element={<LoginPage />} />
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
              accent="cobalt"
              label="LOADING WORKSPACE..."
            />
          }
        >
          <Routes>
            <Route path="/platform" element={<HomePage activeMode={activeMode} />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />

            {/* Module 1: Document Compliance & Investigation */}
            <Route path="/compliance" element={<ComplianceInvestigation />} />

            {/* Module 2: HR Intelligence, Requisitions & Interviews */}
            <Route path="/hr-suite" element={<HRSuite />} />
            <Route path="/interview/:id" element={<LiveInterviewRoom />} />
            <Route path="/report/:id" element={<CandidateReportView />} />

            {/* Module 3: OMNI-CHECK Adaptive Assessment */}
            <Route path="/employee" element={<EmployeePortal />} />
            <Route path="/hr" element={<HRDashboard />} />

            <Route path="*" element={<Navigate to="/platform" replace />} />
          </Routes>
        </Suspense>
      </PortalShell>
    </>
  );
}
