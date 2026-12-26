import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import EmployeeInput from './EmployeeInput';
import AdaptiveAssessment from './AdaptiveAssessment';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';
import { MODE_THEMES, DEFAULT_CLIENT_MODE } from '../data/modeThemes';

const MODE_ACCENT_MAP = {
  hiring: 'emerald',
  assessment: 'cobalt',
  retention: 'indigo',
  layoff: 'rose',
};

export default function EmployeePortal() {
  const [searchParams] = useSearchParams();
  const urlModeParam = searchParams.get('mode')?.toLowerCase();
  const validUrlMode = urlModeParam && MODE_THEMES[urlModeParam] ? urlModeParam : null;

  const [serverMode, setServerMode] = useState(DEFAULT_CLIENT_MODE);
  const [assessmentSession, setAssessmentSession] = useState(null);
  const [isLoadingMode, setIsLoadingMode] = useState(!validUrlMode);

  // Sync mode with server configuration when not overridden by URL param
  useEffect(() => {
    if (validUrlMode) return undefined;
    let mounted = true;
    axios
      .get(`${API_BASE_URL}/settings/mode`)
      .then((res) => {
        if (mounted && res.data.activeMode && MODE_THEMES[res.data.activeMode]) {
          setServerMode(res.data.activeMode);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch server active mode:', err.message);
      })
      .finally(() => {
        if (mounted) setIsLoadingMode(false);
      });
    return () => {
      mounted = false;
    };
  }, [validUrlMode]);

  const activeMode = validUrlMode || serverMode;
  const loaderAccent = MODE_ACCENT_MAP[activeMode] || 'cobalt';

  if (isLoadingMode) {
    return (
      <OmniCheckLoader
        fullScreen
        accent={loaderAccent}
        label="SYNCHRONIZING ASSESSMENT PORTAL..."
        sublabel="Loading active evaluation protocol, competency benchmarks, and adaptive session config."
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F7FC] text-slate-900">
      {!assessmentSession ? (
        <EmployeeInput
          activeMode={activeMode}
          onStartAssessment={setAssessmentSession}
        />
      ) : (
        <AdaptiveAssessment
          assessmentId={assessmentSession.assessmentId}
          employeeId={assessmentSession.employeeId}
          name={assessmentSession.name}
          role={assessmentSession.role}
          roleSkills={assessmentSession.skills}
          skillRatings={assessmentSession.skillRatings}
          initialQuestion={assessmentSession.firstQuestion}
          mode={assessmentSession.mode || activeMode}
          onReset={() => setAssessmentSession(null)}
        />
      )}
    </div>
  );
}
