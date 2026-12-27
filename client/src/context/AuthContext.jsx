import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  COMPLIANCE_TOKEN_KEY,
  HR_TOKEN_KEY,
  CANDIDATE_TOKEN_KEY,
  getAuthSession,
  getStoredTokens,
  loginWithGoogle,
  loginCandidateWithGoogle,
  unlockPortal,
  unlockHrPortal,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [complianceUser, setComplianceUser] = useState(null);
  const [complianceQuota, setComplianceQuota] = useState(null);
  const [hrAuthenticated, setHrAuthenticated] = useState(false);
  const [hrUser, setHrUser] = useState(null);
  const [candidateAuthenticated, setCandidateAuthenticated] = useState(false);
  const [candidateUser, setCandidateUser] = useState(null);
  const [serverGoogleClientId, setServerGoogleClientId] = useState(null);
  const [hrPasscodeConfigured, setHrPasscodeConfigured] = useState(true);
  const [emailConfigured, setEmailConfigured] = useState(false);

  const applySessionPayload = useCallback((data = {}) => {
    setComplianceUser(data.complianceAuthenticated ? data.complianceUser : null);
    setComplianceQuota(data.complianceQuota || null);
    setHrAuthenticated(Boolean(data.hrAuthenticated));
    setHrUser(data.hrAuthenticated ? data.hrUser : null);
    setCandidateAuthenticated(Boolean(data.candidateAuthenticated));
    setCandidateUser(data.candidateAuthenticated ? data.candidateUser : null);
    setServerGoogleClientId(data.config?.googleClientId || null);
    setHrPasscodeConfigured(data.config?.hrPasscodeConfigured !== false);
    setEmailConfigured(Boolean(data.config?.emailConfigured));

    // Clear any expired/invalid local tokens cleanly
    const { complianceToken, hrToken, candidateToken } = getStoredTokens();
    if (complianceToken && !data.complianceAuthenticated) {
      localStorage.removeItem(COMPLIANCE_TOKEN_KEY);
    }
    if (hrToken && !data.hrAuthenticated) {
      localStorage.removeItem(HR_TOKEN_KEY);
    }
    if (candidateToken && !data.candidateAuthenticated) {
      localStorage.removeItem(CANDIDATE_TOKEN_KEY);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await getAuthSession();
      applySessionPayload(res.data || {});
    } catch {
      // Preserve offline gracefully without crashing the UI
    } finally {
      setLoading(false);
    }
  }, [applySessionPayload]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAuthSession();
        if (active) {
          applySessionPayload(res.data || {});
        }
      } catch {
        // Preserve offline gracefully without crashing the UI
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [applySessionPayload]);

  const signInGoogle = useCallback(async ({ credential, accessToken }) => {
    const res = await loginWithGoogle({ credential, accessToken });
    const { token, user, quota } = res.data;
    localStorage.setItem(COMPLIANCE_TOKEN_KEY, token);
    setComplianceUser(user);
    setComplianceQuota(quota);
    return res.data;
  }, []);

  // Candidate / User Portal Sign-In via Google OAuth (shows all scheduled, upcoming & past tests for this email)
  const signInCandidateGoogle = useCallback(async ({ credential, accessToken }) => {
    const res = await loginCandidateWithGoogle({ credential, accessToken });
    const { token, user } = res.data || {};
    if (token) {
      localStorage.setItem(CANDIDATE_TOKEN_KEY, token);
      localStorage.removeItem(HR_TOKEN_KEY);
      setCandidateAuthenticated(true);
      setCandidateUser(user);
      setHrAuthenticated(false);
      setHrUser(null);
    }
    return res.data;
  }, []);

  // HR Portal Sign-In via HR Password / Passcode only
  const unlockHrWithPassword = useCallback(async (passcode) => {
    const res = await unlockHrPortal(passcode);
    const { portal, token, user } = res.data || {};
    if (portal === 'hr' && token) {
      localStorage.setItem(HR_TOKEN_KEY, token);
      localStorage.removeItem(CANDIDATE_TOKEN_KEY);
      setHrAuthenticated(true);
      setHrUser(user);
      setCandidateAuthenticated(false);
      setCandidateUser(null);
      setComplianceQuota({
        used: 0,
        limit: null,
        remaining: null,
        canRun: true,
        unlimited: true,
        isPaid: true,
      });
    }
    return res.data;
  }, []);

  // Strict 2-step unlock:
  // - Step 1 with HR passcode -> immediately unlocks HR
  // - Step 1 with Candidate passcode -> returns { step: 'require_email' } without issuing token yet
  // - Step 2 with Candidate passcode + registered email -> unlocks Candidate Portal
  const unlockWithPasscode = useCallback(async (passcode, email = '') => {
    const res = await unlockPortal({ passcode, email });
    const { step, portal, token, user } = res.data || {};

    if (step === 'require_email' || !token) {
      return res.data;
    }

    if (portal === 'hr') {
      localStorage.setItem(HR_TOKEN_KEY, token);
      localStorage.removeItem(CANDIDATE_TOKEN_KEY);
      setHrAuthenticated(true);
      setHrUser(user);
      setCandidateAuthenticated(false);
      setCandidateUser(null);
      setComplianceQuota({
        used: 0,
        limit: null,
        remaining: null,
        canRun: true,
        unlimited: true,
        isPaid: true,
      });
    } else if (portal === 'candidate') {
      localStorage.setItem(CANDIDATE_TOKEN_KEY, token);
      localStorage.removeItem(HR_TOKEN_KEY);
      setCandidateAuthenticated(true);
      setCandidateUser(user);
      setHrAuthenticated(false);
      setHrUser(null);
    }

    return res.data;
  }, []);

  const activateCandidateSession = useCallback((token, user) => {
    if (token) localStorage.setItem(CANDIDATE_TOKEN_KEY, token);
    localStorage.removeItem(HR_TOKEN_KEY);
    setCandidateAuthenticated(true);
    if (user) setCandidateUser(user);
    setHrAuthenticated(false);
    setHrUser(null);
  }, []);

  const signOutCompliance = useCallback(() => {
    localStorage.removeItem(COMPLIANCE_TOKEN_KEY);
    setComplianceUser(null);
    if (!hrAuthenticated) {
      setComplianceQuota(null);
    }
  }, [hrAuthenticated]);

  const lockHrPortal = useCallback(() => {
    localStorage.removeItem(HR_TOKEN_KEY);
    setHrAuthenticated(false);
    setHrUser(null);
    refreshSession();
  }, [refreshSession]);

  const exitCandidateSession = useCallback(() => {
    localStorage.removeItem(CANDIDATE_TOKEN_KEY);
    setCandidateAuthenticated(false);
    setCandidateUser(null);
  }, []);

  const signOutAll = useCallback(() => {
    localStorage.removeItem(COMPLIANCE_TOKEN_KEY);
    localStorage.removeItem(HR_TOKEN_KEY);
    localStorage.removeItem(CANDIDATE_TOKEN_KEY);
    localStorage.removeItem('omnicheck_session');
    sessionStorage.removeItem('omnicheck_session');
    setComplianceUser(null);
    setComplianceQuota(null);
    setHrAuthenticated(false);
    setHrUser(null);
    setCandidateAuthenticated(false);
    setCandidateUser(null);
  }, []);

  const updateQuota = useCallback((nextQuota) => {
    if (nextQuota) setComplianceQuota(nextQuota);
  }, []);

  const activeUser = hrAuthenticated
    ? hrUser || { name: 'HR Admin', email: 'hr-admin@omnicheck.ai', roleLabel: 'HR Admin' }
    : candidateAuthenticated
    ? candidateUser || { name: 'Candidate', email: '', roleLabel: 'Candidate' }
    : complianceUser;

  const googleClientId =
    (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim() || serverGoogleClientId || '';

  return (
    <AuthContext.Provider
      value={{
        loading,
        complianceAuthenticated: Boolean(complianceUser),
        complianceUser,
        complianceQuota,
        hrAuthenticated,
        hrUser,
        candidateAuthenticated,
        candidateUser,
        activeUser,
        canAccessCompliance: Boolean(complianceUser || hrAuthenticated),
        canAccessCandidatePortal: Boolean(candidateAuthenticated || hrAuthenticated),
        googleClientId,
        hrPasscodeConfigured,
        emailConfigured,
        signInGoogle,
        signInCandidateGoogle,
        unlockHrWithPassword,
        unlockWithPasscode,
        unlockHr: unlockHrWithPassword,
        activateCandidateSession,
        signOutCompliance,
        lockHrPortal,
        exitCandidateSession,
        signOutAll,
        refreshSession,
        updateQuota,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react-refresh/only-export-components, react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
