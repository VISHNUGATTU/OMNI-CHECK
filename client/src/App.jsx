import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './services/api';
import Navbar from './components/layout/Navbar';
import IntroSplash from './components/brand/IntroSplash';
import MarketingLanding from './pages/MarketingLanding';
import HomePage from './pages/HomePage';
import ComplianceInvestigation from './pages/ComplianceInvestigation';
import HRSuite from './pages/HRSuite';
import LiveInterviewRoom from './pages/LiveInterviewRoom';
import CandidateReportView from './pages/CandidateReportView';
import EmployeePortal from './pages/EmployeePortal';
import HRDashboard from './pages/HRDashboard';

export default function App() {
  const location = useLocation();
  const isMarketingPage = location.pathname === '/';
  const [activeMode, setActiveMode] = useState('retention');

  // Fetch active mode periodically and on location change
  useEffect(() => {
    const fetchMode = () => {
      axios.get(`${API_BASE_URL}/settings/mode`)
        .then((res) => {
          if (res.data?.activeMode) {
            setActiveMode(res.data.activeMode);
          }
        })
        .catch(() => {});
    };
    fetchMode();
    const interval = setInterval(fetchMode, 5000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  return (
    <div
      className={`min-h-screen antialiased flex flex-col font-sans transition-colors duration-200 ${
        isMarketingPage
          ? 'bg-white text-slate-900'
          : 'bg-[#0a0a0a] text-slate-100'
      }`}
    >
      {/* Intro Splash Animation (shown when entering the core platform, skipped on SaaS marketing landing) */}
      {!isMarketingPage && <IntroSplash />}

      {/* Global Platform Header (hidden on SaaS marketing landing which renders its own header) */}
      {!isMarketingPage && <Navbar activeMode={activeMode} />}

      {/* Main Page Content */}
      <main className="flex-1">
        <Routes>
          {/* Business SaaS Marketing Website */}
          <Route path="/" element={<MarketingLanding />} />

          {/* Main Platform Hub (previous home page) */}
          <Route path="/platform" element={<HomePage activeMode={activeMode} />} />

          {/* Module 1: Document Compliance & Investigation */}
          <Route path="/compliance" element={<ComplianceInvestigation />} />

          {/* Module 2: HR Intelligence, Requisitions & Interviews */}
          <Route path="/hr-suite" element={<HRSuite />} />
          <Route path="/interview/:id" element={<LiveInterviewRoom />} />
          <Route path="/report/:id" element={<CandidateReportView />} />

          {/* Module 3: OMNI-CHECK Adaptive Assessment */}
          <Route path="/employee" element={<EmployeePortal />} />
          <Route path="/hr" element={<HRDashboard />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
