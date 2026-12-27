import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EmployeeInput from './EmployeeInput';
import AdaptiveAssessment from './AdaptiveAssessment';
import ProctoringMonitorBar from '../components/candidate/ProctoringMonitorBar';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';
import { MODE_THEMES, DEFAULT_CLIENT_MODE } from '../data/modeThemes';

const MODE_ACCENT_MAP = {
  hiring: 'emerald',
  assessment: 'forest',
  retention: 'amber',
  layoff: 'rose',
};

export default function EmployeePortal() {
  const [searchParams] = useSearchParams();
  const { candidateUser, hrAuthenticated } = useAuth();
  const urlModeParam = searchParams.get('mode')?.toLowerCase();
  const inviteModeParam = candidateUser?.mode?.toLowerCase();
  const validExplicitMode =
    (urlModeParam && MODE_THEMES[urlModeParam] ? urlModeParam : null) ||
    (inviteModeParam && MODE_THEMES[inviteModeParam] ? inviteModeParam : null);

  const [serverMode, setServerMode] = useState(DEFAULT_CLIENT_MODE);
  const [assessmentSession, setAssessmentSession] = useState(null);
  const [isLoadingMode, setIsLoadingMode] = useState(!validExplicitMode);

  useEffect(() => {
    if (validExplicitMode) return undefined;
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
  }, [validExplicitMode]);

  const activeMode = validExplicitMode || serverMode;
  const loaderAccent = MODE_ACCENT_MAP[activeMode] || 'emerald';
  const showProctorBar = !hrAuthenticated && Boolean(assessmentSession);

  if (isLoadingMode) {
    return (
      <OmniCheckLoader
        fullScreen
        accent={loaderAccent}
        label="SYNCHRONIZING PROCTORED ASSESSMENT..."
        sublabel="Loading active evaluation protocol, competency benchmarks, and adaptive session config."
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] text-stone-800">
      {showProctorBar && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <ProctoringMonitorBar
            inviteId={candidateUser?.inviteId || ''}
            active={showProctorBar}
          />
        </div>
      )}

      {!assessmentSession ? (
        <EmployeeInput
          key={`${activeMode}_${candidateUser?.inviteId || 'open'}`}
          activeMode={activeMode}
          initialCandidate={candidateUser}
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
