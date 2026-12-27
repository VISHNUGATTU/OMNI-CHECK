import axios from 'axios';

const PRODUCTION_API_ORIGIN = 'https://omnicheck-server.vercel.app';
const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isRetiredRenderUrl = /^https?:\/\/omnicheck-server\.onrender\.com(?:\/api)?$/i.test(rawEnvUrl);
const isProductionHost =
  typeof window !== 'undefined' &&
  !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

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
export const CANDIDATE_TOKEN_KEY = 'omnicheck_candidate_token';

export function getStoredTokens() {
  if (typeof window === 'undefined') {
    return { complianceToken: null, hrToken: null, candidateToken: null };
  }
  return {
    complianceToken: localStorage.getItem(COMPLIANCE_TOKEN_KEY),
    hrToken: localStorage.getItem(HR_TOKEN_KEY),
    candidateToken: localStorage.getItem(CANDIDATE_TOKEN_KEY),
  };
}

function attachAuthHeaders(config) {
  const { complianceToken, hrToken, candidateToken } = getStoredTokens();
  config.headers = config.headers || {};

  if (hrToken) {
    config.headers['X-HR-Token'] = hrToken;
  }
  if (candidateToken) {
    config.headers['X-Candidate-Token'] = candidateToken;
  }

  if (complianceToken) {
    config.headers.Authorization = `Bearer ${complianceToken}`;
  } else if (hrToken) {
    config.headers.Authorization = `Bearer ${hrToken}`;
  } else if (candidateToken) {
    config.headers.Authorization = `Bearer ${candidateToken}`;
  }
  return config;
}

axios.interceptors.request.use(attachAuthHeaders);

const api = axios.create({
  baseURL: API_BASE_URL,
});
api.interceptors.request.use(attachAuthHeaders);

// --- Auth & Portal Access APIs ---
export const loginWithGoogle = (payload) => api.post('/auth/google', payload);
export const loginCandidateWithGoogle = (payload) =>
  api.post('/auth/candidate-google', payload);
export const unlockPortal = (payload) =>
  api.post(
    '/auth/portal-unlock',
    typeof payload === 'string' ? { passcode: payload } : payload
  );
export const unlockHrPortal = (passcode) =>
  api.post('/auth/hr-unlock', {
    passcode: typeof passcode === 'string' ? passcode : passcode?.passcode || '',
    portalMode: 'hr',
  });
export const getAuthSession = () => api.get('/auth/session');

// --- Isolated Candidate Portal APIs ---
export const getCandidateMyTests = () => api.get('/candidate/my-tests');
export const launchCandidateTest = (inviteId, passcode) =>
  api.post(`/candidate/tests/${inviteId}/launch`, { passcode });
export const logCandidateProctorEvent = (inviteId, payload) =>
  api.post(`/candidate/tests/${inviteId}/proctor-event`, payload);

// Health check
export const checkHealth = () => axios.get(`${API_ORIGIN}/health`);

// --- Document Compliance & Audit APIs ---
export const getComplianceQuota = () => api.get('/compliance/quota');

export const startInvestigation = (formData) =>
  api.post('/compliance/investigate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getInvestigations = () => api.get('/compliance/investigations');
export const getInvestigation = (id) => api.get(`/compliance/investigations/${id}`);
export const compilePolicy = (policyText) => api.post('/compliance/compile-policy', { policyText });
export const evaluateRules = (payload) => api.post('/compliance/evaluate-rules', payload);

// --- Protected HR Campaign, Scheduling, Invites & Result Declaration APIs ---
export const getHrCampaigns = () => api.get('/hr/campaigns');
export const updateCampaignStatus = (campaignId, status) =>
  api.patch(`/hr/campaigns/${encodeURIComponent(campaignId)}/status`, { status });
export const parseCampaignExcel = (formData) =>
  api.post('/hr/campaigns/parse-excel', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const dispatchHrCampaign = (payload) =>
  api.post('/hr/campaigns/dispatch', payload, { timeout: 180000 });
export const appendCandidatesToCampaign = (campaignId, candidates) =>
  api.post(`/hr/campaigns/${encodeURIComponent(campaignId)}/add-candidates`, { candidates }, { timeout: 180000 });
export const declareCandidateResult = (inviteId, payload) =>
  api.post(`/hr/invites/${inviteId}/declare-result`, payload);
export const bulkDeclareCampaignResults = (campaignId, payload) =>
  api.post(`/hr/campaigns/${encodeURIComponent(campaignId)}/bulk-declare`, payload, {
    timeout: 180000,
  });

export const scheduleCandidateInvite = (payload) => api.post('/hr/schedule-invite', payload);
export const getCandidateInvites = () => api.get('/hr/invites');
export const resendCandidateInvite = (inviteId) => api.post(`/hr/invites/${inviteId}/resend`);
export const revokeCandidateInvite = (inviteId) => api.delete(`/hr/invites/${inviteId}`);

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

// --- Adaptive Assessment & HR Governance APIs ---
export const getActiveMode = () => api.get('/settings/mode');
export const setActiveMode = (mode) => api.post('/settings/mode', { mode });
export const getRoles = () => api.get('/roles');
export const startAssessment = (payload) => api.post('/employee/start', payload);
export const getNextQuestion = (payload) => api.post('/assessment/next-question', payload);
export const evaluateAssessment = (payload) => api.post('/assessment/evaluate', payload);
export const getReports = () => api.get('/reports');

export default api;
