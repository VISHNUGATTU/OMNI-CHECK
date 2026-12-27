import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  COMPLIANCE_TOKEN_KEY,
  HR_TOKEN_KEY,
  getAuthSession,
  getStoredTokens,
  loginWithGoogle,
  unlockHrPortal,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [complianceUser, setComplianceUser] = useState(null);
  const [complianceQuota, setComplianceQuota] = useState(null);
  const [hrAuthenticated, setHrAuthenticated] = useState(false);
  const [hrUser, setHrUser] = useState(null);
  const [serverGoogleClientId, setServerGoogleClientId] = useState(null);
  const [hrPasscodeConfigured, setHrPasscodeConfigured] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await getAuthSession();
      const data = res.data || {};
      setComplianceUser(data.complianceAuthenticated ? data.complianceUser : null);
      setComplianceQuota(data.complianceQuota || null);
      setHrAuthenticated(Boolean(data.hrAuthenticated));
      setHrUser(data.hrAuthenticated ? data.hrUser : null);
      setServerGoogleClientId(data.config?.googleClientId || null);
      setHrPasscodeConfigured(data.config?.hrPasscodeConfigured !== false);

      // Clear any expired/invalid local tokens cleanly
      const { complianceToken, hrToken } = getStoredTokens();
      if (complianceToken && !data.complianceAuthenticated) {
        localStorage.removeItem(COMPLIANCE_TOKEN_KEY);
      }
      if (hrToken && !data.hrAuthenticated) {
        localStorage.removeItem(HR_TOKEN_KEY);
      }
    } catch {
      // Preserve offline gracefully without crashing the UI
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const signInGoogle = useCallback(async ({ credential, accessToken }) => {
    const res = await loginWithGoogle({ credential, accessToken });
    const { token, user, quota } = res.data;
    localStorage.setItem(COMPLIANCE_TOKEN_KEY, token);
    setComplianceUser(user);
    setComplianceQuota(quota);
    return res.data;
  }, []);

  const unlockHr = useCallback(async (passcode) => {
    const res = await unlockHrPortal(passcode);
    const { token, user } = res.data;
    localStorage.setItem(HR_TOKEN_KEY, token);
    setHrAuthenticated(true);
    setHrUser(user);
    setComplianceQuota({
      used: 0,
      limit: null,
      remaining: null,
      canRun: true,
      unlimited: true,
      isPaid: true,
    });
    return res.data;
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

  const signOutAll = useCallback(() => {
    localStorage.removeItem(COMPLIANCE_TOKEN_KEY);
    localStorage.removeItem(HR_TOKEN_KEY);
    localStorage.removeItem('omnicheck_session');
    sessionStorage.removeItem('omnicheck_session');
    setComplianceUser(null);
    setComplianceQuota(null);
    setHrAuthenticated(false);
    setHrUser(null);
  }, []);

  const updateQuota = useCallback((nextQuota) => {
    if (nextQuota) setComplianceQuota(nextQuota);
  }, []);

  const activeUser = hrAuthenticated
    ? hrUser || { name: 'HR Portal Admin', email: 'hr-admin@omnicheck.ai', roleLabel: 'HR Portal Admin' }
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
        activeUser,
        canAccessCompliance: Boolean(complianceUser || hrAuthenticated),
        googleClientId,
        hrPasscodeConfigured,
        signInGoogle,
        unlockHr,
        signOutCompliance,
        lockHrPortal,
        signOutAll,
        refreshSession,
        updateQuota,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
