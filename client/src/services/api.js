import axios from 'axios';

const PRODUCTION_API_ORIGIN = 'https://omnicheck-server.vercel.app';
const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isRetiredRenderUrl = /^https?:\/\/omnicheck-server\.onrender\.com(?:\/api)?$/i.test(rawEnvUrl);
const isProductionHost =
  typeof window !== 'undefined' &&
  !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

// Normalize so VITE_API_URL works whether passed as "https://api.example.com" or "https://api.example.com/api"
// Automatically falls back to the live Vercel backend if a retired Render URL or missing prod env is detected
export const API_ORIGIN =
  rawEnvUrl && !isRetiredRenderUrl
    ? rawEnvUrl.replace(/\/api$/i, '')
    : isProductionHost
    ? PRODUCTION_API_ORIGIN
    : 'http://localhost:5000';

export const API_BASE_URL = `${API_ORIGIN}/api`;

export const WS_BASE_URL = `${API_ORIGIN.replace(/^http/i, (m) =>
  m.toLowerCase() === 'https' ? 'wss' : 'ws'
)}/ws`;

export const COMPLIANCE_TOKEN_KEY = 'omnicheck_compliance_token';
export const HR_TOKEN_KEY = 'omnicheck_hr_token';

export function getStoredTokens() {
  if (typeof window === 'undefined') return { complianceToken: null, hrToken: null };
  return {
    complianceToken: localStorage.getItem(COMPLIANCE_TOKEN_KEY),
    hrToken: localStorage.getItem(HR_TOKEN_KEY),
  };
}

function attachAuthHeaders(config) {
  const { complianceToken, hrToken } = getStoredTokens();
  config.headers = config.headers || {};
  if (hrToken) {
    config.headers['X-HR-Token'] = hrToken;
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${hrToken}`;
    }
  }
  if (complianceToken) {
    config.headers.Authorization = `Bearer ${complianceToken}`;
  }
  return config;
}

// Attach tokens to both our scoped API client AND default axios used by HR/Assessment pages
axios.interceptors.request.use(attachAuthHeaders);

const api = axios.create({
  baseURL: API_BASE_URL,
});
api.interceptors.request.use(attachAuthHeaders);

// --- Auth & Access Control APIs ---
export const loginWithGoogle = (payload) => api.post('/auth/google', payload);
export const unlockHrPortal = (passcode) => api.post('/auth/hr-unlock', { passcode });
export const getAuthSession = () => api.get('/auth/session');

// Health check
export const checkHealth = () => axios.get(`${API_ORIGIN}/health`);

// --- Module 1: Open-Source Compliance & Investigation APIs ---
export const getComplianceQuota = () => api.get('/compliance/quota');

export const startInvestigation = (formData) =>
  api.post('/compliance/investigate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getInvestigations = () => api.get('/compliance/investigations');
export const getInvestigation = (id) => api.get(`/compliance/investigations/${id}`);
export const compilePolicy = (policyText) => api.post('/compliance/compile-policy', { policyText });
export const evaluateRules = (payload) => api.post('/compliance/evaluate-rules', payload);

// --- Module 2: Protected HR Intelligence & Interview APIs ---
export const getJobs = () => api.get('/hr/jobs');
export const createJob = (formData) =>
  api.post('/hr/jobs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const enrollCandidate = (data) => api.post('/hr/enroll', data);
export const uploadResume = (candidateId, formData) =>
  api.post(`/hr/candidates/${candidateId}/resume`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getCandidates = () => api.get('/hr/candidates');
export const getCandidate = (id) => api.get(`/hr/candidates/${id}`);
export const sendInterviewMessage = (candidateId, userMessage) =>
  api.post(`/hr/candidates/${candidateId}/message`, { userMessage });

export const sendProctorAlert = (candidateId, alertData) =>
  api.post(`/hr/candidates/${candidateId}/proctor-alert`, alertData);

export const evaluateInterview = (candidateId) =>
  api.post(`/hr/candidates/${candidateId}/evaluate`);

export const getMilestones = () => api.get('/hr/milestones');

// --- Module 3: Protected OMNI-CHECK Adaptive Assessment APIs ---
export const getActiveMode = () => api.get('/settings/mode');
export const setActiveMode = (activeMode) => api.post('/settings/mode', { activeMode });
export const getRoles = () => api.get('/roles');
export const startAssessment = (payload) => api.post('/employee/start', payload);
export const getNextQuestion = (payload) => api.post('/assessment/next-question', payload);
export const evaluateAssessment = (payload) => api.post('/assessment/evaluate', payload);
export const getReports = () => api.get('/reports');

export default api;
