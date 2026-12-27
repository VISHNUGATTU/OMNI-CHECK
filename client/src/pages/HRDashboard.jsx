import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import {
  API_BASE_URL,
  getHrCampaigns,
  parseCampaignExcel,
  dispatchHrCampaign,
  getCandidateInvites,
  resendCandidateInvite,
  revokeCandidateInvite,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ROLES_DATA } from '../data/rolesData';
import { MODE_THEMES, getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import TopicIcon from '../components/ui/TopicIcon';
import HRResultsPanel from '../components/hr/HRResultsPanel';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';
import {
  FiSliders,
  FiUsers,
  FiUpload,
  FiUserPlus,
  FiCheck,
  FiCheckCircle,
  FiLink,
  FiRefreshCw,
  FiDownload,
  FiRotateCcw,
  FiAlertCircle,
  FiSearch,
  FiArrowRight,
  FiArrowLeft,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiSend,
  FiMail,
  FiCopy,
  FiTrash2,
  FiPlus,
  FiAward,
  FiBriefcase,
  FiZap,
} from 'react-icons/fi';

const DRIVE_TITLE_SUGGESTIONS = {
  hiring: ['SDE-1 Dec 2026', 'Full Stack Campus Drive 2026', 'Data & AI Hiring Batch'],
  assessment: ['Q4 Engineering Skills Appraisal', 'Annual Tech Execution Review 2026'],
  retention: ['H2 Talent Retention & Well-being Check', 'Senior Staff Engagement Pulse'],
  layoff: ['Q4 Workforce Alignment & Impact Review', 'Org Restructuring Criticality Audit'],
};

const WIZARD_STEPS = [
  { id: 1, label: 'Mode & Title' },
  { id: 2, label: 'Roles & Instructions' },
  { id: 3, label: 'Questions (AI Flow)' },
  { id: 4, label: 'Excel & Send Links' },
];

function disperseTopicsClient(topicCounts) {
  const cleanCounts = {};
  for (const [key, val] of Object.entries(topicCounts || {})) {
    let count = 0;
    if (typeof val === 'number') {
      count = Math.max(0, parseInt(val, 10) || 0);
    } else if (val && typeof val === 'object' && val.enabled !== false) {
      count = Math.max(0, parseInt(val.count, 10) || 0);
    }
    if (count > 0) cleanCounts[key] = count;
  }

  const total = Object.values(cleanCounts).reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  const remaining = { ...cleanCounts };
  const initialTotal = { ...cleanCounts };
  const seenCount = {};
  const lastPlacedStep = {};
  const topicOrderIndex = {};

  Object.keys(remaining).forEach((k, idx) => {
    seenCount[k] = 0;
    lastPlacedStep[k] = -999;
    topicOrderIndex[k] = idx;
  });

  const totalMcqs = cleanCounts.coding_mcq || 0;
  const mcqTargetSteps = [];
  if (totalMcqs > 0) {
    for (let m = 1; m <= totalMcqs; m++) {
      const targetStep = Math.min(
        total - 1,
        Math.max(4 + (m - 1) * 3, Math.round(((total - 1) * (m + 0.45)) / (totalMcqs + 1)))
      );
      mcqTargetSteps.push(targetStep);
    }
  }

  const sequence = [];
  let mcqCounter = 1;

  for (let step = 0; step < total; step++) {
    const lastTopic = sequence.length > 0 ? sequence[sequence.length - 1].rawTopic : null;
    let candidates = Object.keys(remaining).filter((k) => remaining[k] > 0);

    if (candidates.length > 1 && lastTopic) {
      const nonRepeating = candidates.filter((k) => k !== lastTopic);
      if (nonRepeating.length > 0) candidates = nonRepeating;
    }

    if (step < 3) {
      const unstartedConv = candidates.filter((k) => k !== 'coding_mcq' && seenCount[k] === 0);
      if (unstartedConv.length > 0) {
        candidates = unstartedConv;
      } else if (candidates.some((k) => k !== 'coding_mcq')) {
        candidates = candidates.filter((k) => k !== 'coding_mcq');
      }
    }

    const strongBuffered = candidates.filter((k) => {
      if (k === 'coding_mcq') {
        if (step < 3) return false;
        return step - lastPlacedStep.coding_mcq >= 3;
      }
      if (seenCount[k] === 0) return true;
      return step - lastPlacedStep[k] >= 3;
    });

    const minBuffered = candidates.filter((k) => {
      if (k === 'coding_mcq') return step - lastPlacedStep.coding_mcq >= 2;
      if (seenCount[k] === 0) return true;
      return step - lastPlacedStep[k] >= 2;
    });

    const activeCandidates =
      strongBuffered.length > 0
        ? strongBuffered
        : minBuffered.length > 0
          ? minBuffered
          : candidates;

    activeCandidates.sort((a, b) => {
      if (step < 3) {
        const aUn = seenCount[a] === 0 && a !== 'coding_mcq' ? 1 : 0;
        const bUn = seenCount[b] === 0 && b !== 'coding_mcq' ? 1 : 0;
        if (bUn !== aUn) return bUn - aUn;
        const totalDiff = (initialTotal[b] || 0) - (initialTotal[a] || 0);
        if (totalDiff !== 0) return totalDiff;
        return (topicOrderIndex[a] || 0) - (topicOrderIndex[b] || 0);
      }

      const aMulti = seenCount[a] === 0 && a !== 'coding_mcq' && remaining[a] >= 2 ? 1 : 0;
      const bMulti = seenCount[b] === 0 && b !== 'coding_mcq' && remaining[b] >= 2 ? 1 : 0;
      if (bMulti !== aMulti) return bMulti - aMulti;

      const nextMcqTarget = mcqTargetSteps[seenCount.coding_mcq || 0] ?? 999;
      const aMcq = a === 'coding_mcq' && step >= nextMcqTarget ? 1 : 0;
      const bMcq = b === 'coding_mcq' && step >= nextMcqTarget ? 1 : 0;
      if (bMcq !== aMcq) return bMcq - aMcq;

      const aReadyFu = seenCount[a] > 0 && a !== 'coding_mcq' && step - lastPlacedStep[a] >= 3 ? 1 : 0;
      const bReadyFu = seenCount[b] > 0 && b !== 'coding_mcq' && step - lastPlacedStep[b] >= 3 ? 1 : 0;
      if (bReadyFu !== aReadyFu) return bReadyFu - aReadyFu;

      if (a === 'coding_mcq' || b === 'coding_mcq') {
        const urgentMcq = remaining.coding_mcq >= Math.ceil((total - step) / 2);
        if (!urgentMcq) {
          if (a === 'coding_mcq') return 1;
          if (b === 'coding_mcq') return -1;
        }
      }

      const aFirst = seenCount[a] === 0 && a !== 'coding_mcq' ? 1 : 0;
      const bFirst = seenCount[b] === 0 && b !== 'coding_mcq' ? 1 : 0;
      if (bFirst !== aFirst) return bFirst - aFirst;

      const remDiff = remaining[b] - remaining[a];
      if (remDiff !== 0) return remDiff;

      const distA = step - lastPlacedStep[a];
      const distB = step - lastPlacedStep[b];
      if (distB !== distA) return distB - distA;

      return (topicOrderIndex[a] || 0) - (topicOrderIndex[b] || 0);
    });

    const chosen = activeCandidates[0];
    remaining[chosen]--;
    seenCount[chosen]++;
    lastPlacedStep[chosen] = step;

    sequence.push({
      topic: chosen === 'coding_mcq' ? `coding_mcq_${mcqCounter++}` : chosen,
      rawTopic: chosen,
    });
  }

  return sequence.map((s) => s.topic);
}

export default function HRDashboard() {
  const { emailConfigured } = useAuth();
  const [activeTab, setActiveTab] = useState('builder'); // 'builder' | 'drives' | 'results'
  const [wizardStep, setWizardStep] = useState(1);
  const [toastMessage, setToastMessage] = useState('');

  // Server data
  const [allTopicDefinitions, setAllTopicDefinitions] = useState([]);
  const [modeTopicsData, setModeTopicsData] = useState({});
  const [campaigns, setCampaigns] = useState([]);
  const [invites, setInvites] = useState([]);
  const [reports, setReports] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Campaign Builder State
  const [selectedMode, setSelectedMode] = useState('hiring');
  const [driveTitle, setDriveTitle] = useState('');
  const [selectedRoles, setSelectedRoles] = useState(['Full Stack Developer', 'Data Analyst']);
  const [roleSearch, setRoleSearch] = useState('');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [instructions, setInstructions] = useState('');

  // Excel Roster & Bulk Dispatch State
  const excelInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rosterCandidates, setRosterCandidates] = useState([]);
  const [invalidExcelRows, setInvalidExcelRows] = useState([]);
  const [manualCandidate, setManualCandidate] = useState({
    candidateName: '',
    candidateEmail: '',
    phone: '',
    role: '',
    scheduledFor: '',
  });
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState(null);

  // Active Drives filter & clipboard state
  const [driveFilterId, setDriveFilterId] = useState('all');
  const [copiedKey, setCopiedKey] = useState('');
  const [resendingId, setResendingId] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const loadAllHrData = async () => {
    setIsLoadingData(true);
    try {
      const [modeRes, campRes, invRes, repRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/settings/mode-config`),
        getHrCampaigns(),
        getCandidateInvites(),
        axios.get(`${API_BASE_URL}/reports`),
      ]);

      if (modeRes.status === 'fulfilled' && modeRes.value.data) {
        const d = modeRes.value.data;
        if (Array.isArray(d.allTopicDefinitions)) setAllTopicDefinitions(d.allTopicDefinitions);
        if (d.modes) setModeTopicsData(d.modes);
      }
      if (campRes.status === 'fulfilled') {
        setCampaigns(campRes.value.data?.campaigns || []);
      }
      if (invRes.status === 'fulfilled') {
        setInvites(invRes.value.data?.invites || []);
      }
      if (repRes.status === 'fulfilled') {
        setReports(repRes.value.data?.reports || []);
      }
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    loadAllHrData();
  }, []);

  // Derived mode topics config & live AI-sequenced flow
  const currentTopicsConfig = useMemo(
    () => modeTopicsData[selectedMode]?.topicsConfig || {},
    [modeTopicsData, selectedMode]
  );
  const aiDispersedFlow = useMemo(
    () => disperseTopicsClient(currentTopicsConfig),
    [currentTopicsConfig]
  );
  const totalQCount = aiDispersedFlow.length;
  const mcqQCount = aiDispersedFlow.filter((t) => t.includes('coding_mcq')).length;
  const convQCount = totalQCount - mcqQCount;

  const selectedModeTheme = getClientModeTheme(selectedMode);

  // Filtered role catalog
  const filteredRoleGroups = useMemo(() => {
    const q = roleSearch.toLowerCase().trim();
    if (!q) return ROLES_DATA;
    return ROLES_DATA.map((group) => ({
      ...group,
      roles: group.roles.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          group.category.toLowerCase().includes(q) ||
          r.skills.some((s) => s.toLowerCase().includes(q))
      ),
    })).filter((g) => g.roles.length > 0);
  }, [roleSearch]);

  const toggleRole = (title) => {
    setSelectedRoles((prev) =>
      prev.includes(title) ? prev.filter((r) => r !== title) : [...prev, title]
    );
  };

  const toggleCategoryRoles = (group) => {
    const titles = group.roles.map((r) => r.title);
    const allSelected = titles.every((t) => selectedRoles.includes(t));
    setSelectedRoles((prev) => {
      if (allSelected) return prev.filter((r) => !titles.includes(r));
      return [...new Set([...prev, ...titles])];
    });
  };

  const handleAddCustomRole = () => {
    const clean = customRoleInput.trim();
    if (!clean) return;
    if (!selectedRoles.includes(clean)) {
      setSelectedRoles((prev) => [...prev, clean]);
    }
    setCustomRoleInput('');
  };

  // Topic customization for selected mode
  const handleToggleTopic = (topicId) => {
    setModeTopicsData((prev) => {
      const modeData = prev[selectedMode] || {};
      const nextConfig = { ...(modeData.topicsConfig || {}) };
      const curr = nextConfig[topicId] || { enabled: false, count: 1 };
      nextConfig[topicId] = {
        ...curr,
        enabled: !curr.enabled,
        count: curr.count > 0 ? curr.count : 1,
      };
      return {
        ...prev,
        [selectedMode]: { ...modeData, topicsConfig: nextConfig },
      };
    });
  };

  const handleChangeTopicCount = (topicId, newCount) => {
    const safeCount = Math.min(10, Math.max(1, parseInt(newCount, 10) || 1));
    setModeTopicsData((prev) => {
      const modeData = prev[selectedMode] || {};
      const nextConfig = { ...(modeData.topicsConfig || {}) };
      const curr = nextConfig[topicId] || { enabled: true, count: 1 };
      nextConfig[topicId] = { ...curr, enabled: true, count: safeCount };
      return {
        ...prev,
        [selectedMode]: { ...modeData, topicsConfig: nextConfig },
      };
    });
  };

  const handleResetModeTopics = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/settings/mode-config/reset`, {
        modeKey: selectedMode,
      });
      if (res.data?.topicsConfig) {
        setModeTopicsData((prev) => ({
          ...prev,
          [selectedMode]: {
            ...(prev[selectedMode] || {}),
            topicsConfig: res.data.topicsConfig,
          },
        }));
        showToast(`Reset ${selectedModeTheme.name} topics to recommended defaults.`);
      }
    } catch {
      showToast('Could not reset topic defaults.');
    }
  };

  // Download dynamic Excel template pre-filled with HR's Drive Title, Mode & Selected Roles
  const handleDownloadTemplate = async () => {
    try {
      const params = new URLSearchParams({
        title: driveTitle.trim() || `${selectedModeTheme.shortTitle} Drive 2026`,
        mode: selectedMode,
        roles: selectedRoles.join(','),
      });
      const res = await axios.get(`${API_BASE_URL}/hr/campaigns/template?${params.toString()}`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = blobUrl;
      const safeName = (driveTitle.trim() || 'OMNI_CHECK_Drive').replace(/[^a-zA-Z0-9_-]+/g, '_');
      a.download = `${safeName}_Candidate_Template.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert('Failed to download Excel template: ' + (err.message || 'Unknown error'));
    }
  };

  // Parse uploaded Excel file
  const processExcelFile = async (file) => {
    if (!file) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      alert('Please upload a valid Excel (.xlsx, .xls) or CSV file.');
      return;
    }
    setIsParsingExcel(true);
    setUploadedFileName(file.name);
    setInvalidExcelRows([]);

    const fd = new FormData();
    fd.append('file', file);
    fd.append('defaultTitle', driveTitle.trim() || `${selectedModeTheme.shortTitle} Drive`);
    fd.append('defaultMode', selectedMode);
    fd.append('defaultRole', selectedRoles[0] || 'Full Stack Developer');

    try {
      const res = await parseCampaignExcel(fd);
      const parsed = res.data?.candidates || [];
      setRosterCandidates((prev) => {
        const existingEmails = new Set(prev.map((c) => c.candidateEmail.toLowerCase()));
        const uniqueNew = parsed.filter((c) => !existingEmails.has(c.candidateEmail.toLowerCase()));
        return [...prev, ...uniqueNew];
      });
      setInvalidExcelRows(res.data?.invalidRows || []);
      showToast(`Parsed ${parsed.length} valid candidate(s) from ${file.name}.`);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not parse the uploaded Excel file.');
    } finally {
      setIsParsingExcel(false);
      if (excelInputRef.current) excelInputRef.current.value = '';
    }
  };

  const handleAddManualCandidate = (e) => {
    e.preventDefault();
    const cName = manualCandidate.candidateName.trim();
    const cEmail = manualCandidate.candidateEmail.trim().toLowerCase();
    if (!cName || !cEmail || !cEmail.includes('@')) return;

    setRosterCandidates((prev) => [
      ...prev,
      {
        candidateName: cName,
        candidateEmail: cEmail,
        phone: manualCandidate.phone.trim(),
        role: manualCandidate.role || selectedRoles[0] || 'Full Stack Developer',
        mode: selectedMode,
        campaignTitle: driveTitle.trim() || `${selectedModeTheme.shortTitle} Drive`,
        employeeId: `CAND-${Date.now().toString().slice(-4)}`,
        scheduledFor: manualCandidate.scheduledFor || '',
      },
    ]);
    setManualCandidate({
      candidateName: '',
      candidateEmail: '',
      phone: '',
      role: manualCandidate.role,
      scheduledFor: '',
    });
  };

  const handleRemoveRosterRow = (index) => {
    setRosterCandidates((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Generate Test Links + Passcodes + Bulk Email All Candidates
  const handleDispatchCampaign = async () => {
    if (!driveTitle.trim()) {
      alert('Please enter a Drive / Assessment Title in Step 1 (e.g. SDE-1 Dec 2026).');
      setWizardStep(1);
      return;
    }
    if (rosterCandidates.length === 0) {
      alert('Please upload a Candidate Excel file or add at least one candidate.');
      return;
    }

    setIsDispatching(true);
    try {
      // Also activate selected mode globally on server
      await axios.post(`${API_BASE_URL}/settings/mode`, { mode: selectedMode }).catch(() => {});

      const res = await dispatchHrCampaign({
        title: driveTitle.trim(),
        mode: selectedMode,
        roles: selectedRoles,
        instructions: instructions.trim(),
        topicsConfig: currentTopicsConfig,
        candidates: rosterCandidates,
      });

      setDispatchSuccess(res.data);
      setRosterCandidates([]);
      setUploadedFileName('');
      loadAllHrData();

      const summary = res.data?.summary || {};
      showToast(
        summary.emailsSent > 0
          ? `Launched "${driveTitle.trim()}" — generated ${summary.total} test links and emailed ${summary.emailsSent} candidate(s)!`
          : `Launched "${driveTitle.trim()}" — generated ${summary.total} test links & passcodes.`
      );
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to dispatch test links.');
    } finally {
      setIsDispatching(false);
    }
  };

  const handleCopyText = (text, keyLabel, toastText) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyLabel);
    showToast(toastText);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleResendInvite = async (inv) => {
    const id = inv._id || inv.id;
    setResendingId(id);
    try {
      const res = await resendCandidateInvite(id);
      loadAllHrData();
      showToast(
        res.data?.emailResult?.sent
          ? `Test link & passcode re-emailed to ${inv.candidateEmail}.`
          : res.data?.emailResult?.reason || 'Email provider not configured yet.'
      );
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to resend invite email.');
    } finally {
      setResendingId('');
    }
  };

  const handleRevokeInvite = async (inv) => {
    if (!window.confirm(`Revoke passcode ${inv.passcode} for ${inv.candidateName}?`)) return;
    try {
      await revokeCandidateInvite(inv._id || inv.id);
      loadAllHrData();
      showToast(`Passcode ${inv.passcode} revoked.`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to revoke invite.');
    }
  };

  const resetBuilderForNewDrive = () => {
    setDispatchSuccess(null);
    setDriveTitle('');
    setInstructions('');
    setRosterCandidates([]);
    setInvalidExcelRows([]);
    setUploadedFileName('');
    setWizardStep(1);
  };

  const getFlowChipTitle = (topicString) => {
    if (topicString.includes('coding_mcq')) {
      return `MCQ #${topicString.replace('coding_mcq_', '')}`;
    }
    const matched = allTopicDefinitions.find((d) => d.id === topicString);
    return matched ? matched.shortLabel : topicString.replace(/_/g, ' ');
  };

  const pendingHrDecisionsCount = invites.filter((i) => i.status === 'Completed').length;

  const filteredDriveInvites = useMemo(() => {
    if (driveFilterId === 'all') return invites;
    return invites.filter((i) => String(i.campaignId || '') === driveFilterId);
  }, [invites, driveFilterId]);

  if (isLoadingData && allTopicDefinitions.length === 0) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="LOADING HR COMMAND CONSOLE..."
        sublabel="Synchronizing assessment modes, role catalog, active drives, and candidate results."
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] text-stone-800 pb-16">
      {/* Floating Light Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white border border-emerald-300 text-[#141311] text-xs font-semibold shadow-lift max-w-md">
          <FiCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ========================================================= */}
        {/* COMPACT LUMINOUS HR HEADER BANNER                         */}
        {/* ========================================================= */}
        <div className="relative light-hero rounded-2xl border border-[#E7E4DC] p-6 overflow-hidden shadow-soft">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-45" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-800 font-bold">
                  HR GOVERNANCE &amp; DRIVE DISPATCH
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                    emailConfigured
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {emailConfigured ? 'AUTO-EMAIL LIVE' : 'SMTP SETUP PENDING'}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141311] tracking-tight mt-1">
                HR Assessment Command Console
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Configure mode &amp; drive title, choose roles &amp; topics, upload candidate Excel to email test links, then review AI scores and declare final HR decisions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetBuilderForNewDrive();
                  setActiveTab('builder');
                }}
                className="btn-primary-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                <FiPlus className="w-3.5 h-3.5" />
                <span>New Test Drive</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  loadAllHrData();
                  setActiveTab('results');
                }}
                className="btn-secondary px-4 py-2.5 text-xs"
              >
                <FiAward className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  Declare Results
                  {pendingHrDecisionsCount > 0 ? ` (${pendingHrDecisionsCount})` : ''}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3-PILLAR HR WORKSPACE TABS                                */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              id: 'builder',
              step: '01',
              label: 'Launch Test Drive',
              desc: 'Mode, title, roles, topics & Excel link dispatch',
              icon: FiSliders,
              badge: null,
            },
            {
              id: 'drives',
              step: '02',
              label: 'Active Drives & Test Links',
              desc: 'Track sent passcodes, links & live status',
              icon: FiLink,
              badge: invites.filter((i) => i.status !== 'Revoked').length,
            },
            {
              id: 'results',
              step: '03',
              label: 'Score Analysis & Declare Results',
              desc: 'Review AI verdicts & email HR final decisions',
              icon: FiAward,
              badge: pendingHrDecisionsCount > 0 ? pendingHrDecisionsCount : reports.length,
              highlightBadge: pendingHrDecisionsCount > 0,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  isActive
                    ? 'bg-emerald-50 border-emerald-500 text-[#141311] ring-2 ring-emerald-500/15 shadow-soft'
                    : 'bg-white border-[#E7E4DC] hover:border-emerald-300 shadow-card'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      isActive
                        ? 'bg-[#141311] border-[#141311] text-emerald-300'
                        : 'bg-[#FAF9F6] border-[#E7E4DC] text-emerald-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                        {tab.step}
                      </span>
                      <span className="font-display text-sm font-bold text-[#141311] truncate">
                        {tab.label}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5 truncate">{tab.desc}</p>
                  </div>
                </div>

                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      tab.highlightBadge
                        ? 'bg-amber-600 text-white'
                        : isActive
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#FAF9F6] text-emerald-800 border border-[#E7E4DC]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* TAB 1: GUIDED 4-STEP DRIVE BUILDER & EXCEL DISPATCH       */}
        {/* ========================================================= */}
        {activeTab === 'builder' && (
          <div className="space-y-5">
            {/* SUCCESS VIEW AFTER DISPATCHING LINKS & EMAILS */}
            {dispatchSuccess ? (
              <div className="card p-6 sm:p-8 space-y-6 border-emerald-300 shadow-lift">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E7E4DC]">
                  <div className="flex items-start gap-3.5">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <FiCheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800">
                        HR DISPATCH COMPLETE
                      </span>
                      <h2 className="font-display text-2xl font-extrabold text-[#141311]">
                        &ldquo;{dispatchSuccess.campaign?.title}&rdquo; Launched!
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                        Generated <strong>{dispatchSuccess.summary?.total || 0}</strong> unique test links &amp; passcodes •{' '}
                        <strong className="text-emerald-700">
                          {dispatchSuccess.summary?.emailsSent || 0} email(s) sent automatically
                        </strong>
                        {dispatchSuccess.summary?.emailsFailed > 0
                          ? ` • ${dispatchSuccess.summary.emailsFailed} pending manual share`
                          : ''}
                        . Once candidates submit, review AI scores and declare results in Tab 03.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('results')}
                      className="btn-primary px-4 py-2.5 text-xs cursor-pointer"
                    >
                      <FiAward className="w-3.5 h-3.5" />
                      <span>Go to Score Analysis</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetBuilderForNewDrive}
                      className="btn-secondary px-4 py-2.5 text-xs"
                    >
                      <FiPlus className="w-3.5 h-3.5" />
                      <span>Launch Another Drive</span>
                    </button>
                  </div>
                </div>

                {/* Dispatched Candidate Links & Passcodes Table */}
                <div className="border border-[#E7E4DC] rounded-xl overflow-hidden bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-stone-700">
                      <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10.5px] border-b border-[#E7E4DC]">
                        <tr>
                          <th className="px-4 py-3">Candidate</th>
                          <th className="px-4 py-3">Role &amp; Mode</th>
                          <th className="px-4 py-3">Passcode</th>
                          <th className="px-4 py-3">Email Status</th>
                          <th className="px-4 py-3 text-right">Copy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E4DC]">
                        {(dispatchSuccess.invites || []).map((inv) => {
                          const invId = inv._id || inv.id;
                          return (
                            <tr key={invId} className="hover:bg-[#FAF9F6]/70">
                              <td className="px-4 py-3">
                                <div className="font-bold text-[#141311]">{inv.candidateName}</div>
                                <div className="text-[11px] text-stone-500">
                                  {inv.candidateEmail}
                                  {inv.phone ? ` • ${inv.phone}` : ''}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-[#141311]">{inv.role}</div>
                                <div className="font-mono text-[10px] uppercase text-stone-500">
                                  {inv.mode}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-mono font-extrabold text-[#141311] px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] tracking-wider">
                                  {inv.passcode}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                {inv.emailSent ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">
                                    <FiCheck className="w-3 h-3" /> SENT
                                  </span>
                                ) : (
                                  <span
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono text-[10px] font-bold"
                                    title={inv.emailError || ''}
                                  >
                                    <FiAlertCircle className="w-3 h-3" /> MANUAL SHARE
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        inv.testLink || `${window.location.origin}/portal?code=${inv.passcode}`,
                                        `link_${invId}`,
                                        `Copied direct test link for ${inv.candidateName}.`
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] font-semibold text-stone-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedKey === `link_${invId}` ? (
                                      <FiCheck className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <FiLink className="w-3 h-3" />
                                    )}
                                    <span>Link</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        inv.passcode,
                                        `code_${invId}`,
                                        `Copied passcode ${inv.passcode}.`
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] font-semibold text-stone-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedKey === `code_${invId}` ? (
                                      <FiCheck className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <FiCopy className="w-3 h-3" />
                                    )}
                                    <span>Code</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* 4-STEP HORIZONTAL PROGRESS BAR */}
                <div className="card p-3 grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {WIZARD_STEPS.map((st) => {
                    const isCurrent = wizardStep === st.id;
                    const isDone = wizardStep > st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setWizardStep(st.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                          isCurrent
                            ? 'bg-[#141311] text-white border-[#141311] shadow-xs'
                            : isDone
                            ? 'bg-emerald-50/70 text-[#141311] border-emerald-200 hover:border-emerald-400'
                            : 'bg-[#FAF9F6] text-stone-500 border-[#E7E4DC] hover:text-[#141311]'
                        }`}
                      >
                        <span
                          className={`h-7 w-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? 'bg-emerald-500 text-white'
                              : isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-[#E7E4DC] text-stone-500'
                          }`}
                        >
                          {isDone ? <FiCheck className="w-3.5 h-3.5" /> : `0${st.id}`}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`font-mono text-[9.5px] uppercase tracking-wider font-bold ${
                              isCurrent ? 'text-emerald-300' : 'text-stone-400'
                            }`}
                          >
                            Step 0{st.id}
                          </div>
                          <div className="font-display text-xs sm:text-sm font-bold truncate">
                            {st.label}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* --------------------------------------------------------- */}
                {/* STEP 1: SELECT ASSESSMENT MODE (4 MODES) & DRIVE TITLE    */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 1 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="border-b border-[#E7E4DC] pb-4">
                      <span className="eyebrow text-emerald-700">Step 01 of 04</span>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                        Select Assessment Mode &amp; Name Your Drive
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 mt-1">
                        Choose one of the 4 HR operating modes and give this drive a clear title (e.g. SDE-1 Dec 2026).
                      </p>
                    </div>

                    {/* 4 Mode Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.values(MODE_THEMES).map((m) => {
                        const isSelected = selectedMode === m.id;
                        const mColors = m.colors || {};
                        const mData = modeTopicsData[m.id] || {};
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMode(m.id)}
                            className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                              isSelected
                                ? 'bg-emerald-50/40 border-emerald-600 ring-2 ring-emerald-500/15 shadow-soft'
                                : 'bg-white border-[#E7E4DC] hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`p-2.5 rounded-xl border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                                >
                                  <ModeIcon mode={m.id} className="w-5 h-5" />
                                </span>
                                <div>
                                  <div className="font-display text-base font-extrabold text-[#141311]">
                                    {m.name}
                                  </div>
                                  <div className={`text-xs font-semibold ${mColors.badgeText || 'text-emerald-800'}`}>
                                    {m.badge}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold">
                                  <FiCheck className="w-3 h-3" /> SELECTED
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-stone-600 leading-relaxed">{m.description}</p>

                            <div className="flex items-center gap-2 font-mono text-[10.5px] text-stone-500">
                              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311] font-bold">
                                {mData.totalQuestions || 8} Default Questions
                              </span>
                              <span>•</span>
                              <span>AI Zero-Latency Sequenced</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Drive Title Input */}
                    <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3">
                      <label htmlFor="drive-title" className="field-label text-[#141311]">
                        Assessment Drive / Mode Title *
                      </label>
                      <input
                        id="drive-title"
                        type="text"
                        value={driveTitle}
                        onChange={(e) => setDriveTitle(e.target.value)}
                        placeholder={`e.g. ${DRIVE_TITLE_SUGGESTIONS[selectedMode]?.[0] || 'SDE-1 Dec 2026'}`}
                        className="field bg-white text-sm font-semibold"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] uppercase text-stone-500">Quick Examples:</span>
                        {(DRIVE_TITLE_SUGGESTIONS[selectedMode] || []).map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setDriveTitle(ex)}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-[#E7E4DC] hover:border-emerald-300 text-xs font-medium text-stone-700 cursor-pointer"
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!driveTitle.trim()) {
                            setDriveTitle(
                              DRIVE_TITLE_SUGGESTIONS[selectedMode]?.[0] ||
                                `${selectedModeTheme.shortTitle} Drive 2026`
                            );
                          }
                          setWizardStep(2);
                        }}
                        className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer"
                      >
                        <span>Next: Select Roles &amp; Instructions</span>
                        <FiArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 2: MULTI-SELECT ROLES CATALOG + INSTRUCTIONS         */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 2 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4">
                      <div>
                        <span className="eyebrow text-emerald-700">
                          Step 02 of 04 • {driveTitle || selectedModeTheme.name}
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Select Open Roles &amp; Add Candidate Instructions
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Pick all roles candidates can apply/test for (Full Stack, Data Analyst, DevOps, etc.) and write instructions for the assessment.
                        </p>
                      </div>
                      <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-xs font-bold text-emerald-800 shrink-0 self-start">
                        {selectedRoles.length} Role{selectedRoles.length === 1 ? '' : 's'} Selected
                      </span>
                    </div>

                    {/* Role Search + Custom Role Adder */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-7 relative">
                        <FiSearch className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={roleSearch}
                          onChange={(e) => setRoleSearch(e.target.value)}
                          placeholder="Filter roles by title or skill (e.g. Full Stack, Data Analyst, Python, AWS)..."
                          className="field pl-10 text-xs"
                        />
                      </div>
                      <div className="md:col-span-5 flex gap-2">
                        <input
                          type="text"
                          value={customRoleInput}
                          onChange={(e) => setCustomRoleInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomRole();
                            }
                          }}
                          placeholder="Add custom role (e.g. SDE-1)"
                          className="field text-xs flex-1"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomRole}
                          className="btn-secondary px-3.5 py-2 text-xs shrink-0"
                        >
                          <FiPlus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    </div>

                    {/* Selected Roles Pill Bar */}
                    {selectedRoles.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-emerald-900 mr-1">
                          Active Roles:
                        </span>
                        {selectedRoles.map((r) => (
                          <span
                            key={r}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-[#141311]"
                          >
                            <FiBriefcase className="w-3 h-3 text-emerald-700" />
                            <span>{r}</span>
                            <button
                              type="button"
                              onClick={() => toggleRole(r)}
                              className="text-stone-400 hover:text-rose-600 cursor-pointer"
                              aria-label={`Remove ${r}`}
                            >
                              <FiX className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Categorized Multi-Select Role Catalog */}
                    <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                      {filteredRoleGroups.map((group) => {
                        const groupTitles = group.roles.map((r) => r.title);
                        const allInGroupSelected = groupTitles.every((t) => selectedRoles.includes(t));
                        return (
                          <div
                            key={group.category}
                            className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-600">
                                {group.category}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleCategoryRoles(group)}
                                className="text-[11px] font-semibold text-emerald-800 hover:text-[#141311] cursor-pointer"
                              >
                                {allInGroupSelected ? 'Unselect All' : 'Select All'}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {group.roles.map((r) => {
                                const checked = selectedRoles.includes(r.title);
                                return (
                                  <button
                                    key={r.title}
                                    type="button"
                                    onClick={() => toggleRole(r.title)}
                                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                                      checked
                                        ? 'bg-white border-emerald-500 ring-1 ring-emerald-500/20 shadow-2xs'
                                        : 'bg-white/70 border-[#E7E4DC] hover:border-emerald-300'
                                    }`}
                                  >
                                    <span
                                      className={`mt-0.5 h-4 w-4 rounded flex items-center justify-center border shrink-0 ${
                                        checked
                                          ? 'bg-emerald-600 border-emerald-600 text-white'
                                          : 'bg-[#FAF9F6] border-stone-300'
                                      }`}
                                    >
                                      {checked && <FiCheck className="w-3 h-3" />}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-[#141311] truncate">
                                        {r.title}
                                      </div>
                                      <div className="text-[10.5px] text-stone-500 truncate mt-0.5">
                                        {r.skills.slice(0, 3).join(' • ')}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Instructions Box */}
                    <div className="space-y-2">
                      <label htmlFor="drive-instructions" className="field-label">
                        Candidate Instructions (Sent in Invite Email &amp; Shown Before Test)
                      </label>
                      <textarea
                        id="drive-instructions"
                        rows={3}
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="e.g. Complete this assessment in one sitting within 48 hours. Ensure stable internet, upload your latest PDF resume, and answer technical questions with concrete project metrics."
                        className="field text-xs leading-relaxed"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E7E4DC]">
                      <button
                        type="button"
                        onClick={() => setWizardStep(1)}
                        className="btn-secondary px-4 py-2.5 text-xs"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        disabled={selectedRoles.length === 0}
                        onClick={() => setWizardStep(3)}
                        className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer disabled:opacity-40"
                      >
                        <span>Next: Select Mode Questions</span>
                        <FiArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 3: MODE QUESTIONS & COUNTS (AI 0-LATENCY AUTO FLOW)  */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 3 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4">
                      <div>
                        <span className="eyebrow text-emerald-700">
                          Step 03 of 04 • {selectedModeTheme.name} Questions
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Choose What to Ask &amp; Number of Questions
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Pick topics and counts for <strong>{selectedModeTheme.name}</strong>. The AI automatically sequences the turn flow for zero-latency (~38ms) delivery.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetModeTopics}
                        className="btn-secondary px-3.5 py-2 text-xs shrink-0 self-start"
                      >
                        <FiRotateCcw className="w-3.5 h-3.5" />
                        <span>Reset {selectedModeTheme.shortTitle} Defaults</span>
                      </button>
                    </div>

                    {/* AI Auto-Sequenced Zero-Latency Flow Preview */}
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
                            <FiZap className="w-3 h-3" /> AI AUTO-SEQUENCED • ZERO-WAIT FLOW
                          </span>
                          <span className="text-xs text-stone-500 hidden sm:inline">
                            First 2 topics pre-warm on resume upload; follow-ups &amp; MCQs buffer asynchronously.
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E7E4DC] text-[#141311]">
                            {totalQCount} Total
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                            {convQCount} Open
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                            {mcqQCount} MCQs
                          </span>
                        </div>
                      </div>

                      {aiDispersedFlow.length === 0 ? (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                          <FiAlertCircle className="w-4 h-4 shrink-0" />
                          <span>Enable at least one topic below to generate the AI question sequence.</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 overflow-x-auto py-1">
                          {aiDispersedFlow.map((topicItem, idx) => {
                            const isMcq = topicItem.includes('coding_mcq');
                            const prevSeen = aiDispersedFlow.slice(0, idx).filter((t) => t === topicItem).length;
                            const stage = isMcq
                              ? 'Skill MCQ'
                              : prevSeen === 0
                              ? idx < 2
                                ? 'Resume Prewarm'
                                : '1st Probe'
                              : 'Follow-Up';
                            return (
                              <React.Fragment key={idx}>
                                <div
                                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs whitespace-nowrap ${
                                    isMcq
                                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                                      : 'bg-white border-[#E7E4DC] text-[#141311]'
                                  }`}
                                >
                                  <span
                                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                      isMcq ? 'bg-amber-600 text-white' : 'bg-[#141311] text-white'
                                    }`}
                                  >
                                    Q{idx + 1}
                                  </span>
                                  <div className="leading-tight">
                                    <div className="font-bold text-[11px]">{getFlowChipTitle(topicItem)}</div>
                                    <div className="text-[9.5px] text-stone-500">{stage}</div>
                                  </div>
                                </div>
                                {idx < aiDispersedFlow.length - 1 && (
                                  <span className="text-stone-400 text-xs">→</span>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Topic Toggles & Counts Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {allTopicDefinitions.map((topicDef) => {
                        const cfg = currentTopicsConfig[topicDef.id] || { enabled: false, count: 1 };
                        const isEnabled = cfg.enabled !== false && cfg.count > 0;
                        const count = cfg.count || 1;
                        const isRecommendedForMode = (topicDef.defaultCounts?.[selectedMode] || 0) > 0;

                        return (
                          <div
                            key={topicDef.id}
                            className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                              isEnabled
                                ? 'bg-white border-emerald-300 shadow-2xs'
                                : 'bg-[#FAF9F6]/70 border-[#E7E4DC] opacity-75 hover:opacity-100'
                            }`}
                          >
                            <div
                              onClick={() => handleToggleTopic(topicDef.id)}
                              className="flex items-center gap-3 cursor-pointer select-none min-w-0 flex-1"
                            >
                              <button
                                type="button"
                                role="switch"
                                aria-checked={isEnabled}
                                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors ${
                                  isEnabled
                                    ? 'bg-emerald-600 border-emerald-600'
                                    : 'bg-stone-200 border-stone-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition mt-0.5 shadow-sm ${
                                    isEnabled ? 'translate-x-4' : 'translate-x-0.5'
                                  }`}
                                />
                              </button>

                              <TopicIcon
                                topicId={topicDef.id}
                                className={`w-4 h-4 shrink-0 ${
                                  isEnabled ? 'text-emerald-700' : 'text-stone-400'
                                }`}
                              />

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`text-xs font-bold truncate ${
                                      isEnabled ? 'text-[#141311]' : 'text-stone-500'
                                    }`}
                                  >
                                    {topicDef.label}
                                  </span>
                                  {isRecommendedForMode && (
                                    <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                      RECOMMENDED
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-stone-500 truncate mt-0.5">
                                  {topicDef.description}
                                </p>
                              </div>
                            </div>

                            {isEnabled ? (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  disabled={count <= 1}
                                  onClick={() => handleChangeTopicCount(topicDef.id, count - 1)}
                                  className="w-7 h-7 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                                >
                                  <FiChevronDown className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center font-mono text-xs font-bold text-[#141311]">
                                  {count}
                                </span>
                                <button
                                  type="button"
                                  disabled={count >= 10}
                                  onClick={() => handleChangeTopicCount(topicDef.id, count + 1)}
                                  className="w-7 h-7 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                                >
                                  <FiChevronUp className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="font-mono text-[10px] text-stone-400 font-bold shrink-0">
                                OFF
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E7E4DC]">
                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="btn-secondary px-4 py-2.5 text-xs"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        disabled={totalQCount === 0}
                        onClick={() => setWizardStep(4)}
                        className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer disabled:opacity-40"
                      >
                        <span>Next: Upload Candidate Excel &amp; Send Links</span>
                        <FiArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 4: UPLOAD EXCEL ROSTER & GENERATE / EMAIL TEST LINKS */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 4 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4">
                      <div>
                        <span className="eyebrow text-emerald-700">
                          Step 04 of 04 • Final HR Dispatch
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Upload Candidate Excel &amp; Generate Test Links
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Upload your candidate sheet (Title, Mode, Candidate Name, Email, Phone, Role) and let OMNI-CHECK email personalized test links &amp; passcodes to every candidate.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadTemplate}
                        className="btn-secondary px-4 py-2.5 text-xs shrink-0 self-start"
                      >
                        <FiDownload className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download Smart Excel Template</span>
                      </button>
                    </div>

                    {/* Active Drive Summary Pill Strip */}
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-bold text-[#141311]">
                        Drive: <span className="text-emerald-800">{driveTitle || 'Untitled Drive'}</span>
                      </span>
                      <span className="text-stone-300">|</span>
                      <span className="font-semibold text-stone-700">
                        Mode: <strong className="uppercase">{selectedModeTheme.shortTitle}</strong>
                      </span>
                      <span className="text-stone-300">|</span>
                      <span className="font-semibold text-stone-700">
                        Roles: <strong>{selectedRoles.length}</strong>
                      </span>
                      <span className="text-stone-300">|</span>
                      <span className="font-semibold text-stone-700">
                        AI Questions: <strong>{totalQCount}</strong> ({convQCount} Open + {mcqQCount} MCQs)
                      </span>
                    </div>

                    {/* Excel Dropzone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOver(false);
                        processExcelFile(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => excelInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                        isDragOver
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-emerald-300 hover:border-emerald-500 bg-[#FAF9F6]'
                      }`}
                    >
                      <input
                        ref={excelInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={(e) => processExcelFile(e.target.files?.[0])}
                        className="hidden"
                      />
                      {isParsingExcel ? (
                        <OmniCheckMiniLoader size={20} label="Parsing Candidate Excel Roster..." />
                      ) : (
                        <>
                          <div className="h-12 w-12 rounded-2xl bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                            <FiUpload className="w-5 h-5" />
                          </div>
                          <p className="font-display text-sm font-bold text-[#141311]">
                            {uploadedFileName
                              ? `Loaded: ${uploadedFileName} (click to upload another sheet)`
                              : 'Drag & Drop Candidate Excel (.xlsx, .xls, .csv) or Click to Browse'}
                          </p>
                          <p className="text-xs text-stone-500 mt-1">
                            Columns: Campaign Title, Mode, Candidate Name, Email, Phone, Role, Candidate ID, Scheduled Time
                          </p>
                        </>
                      )}
                    </div>

                    {invalidExcelRows.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <FiAlertCircle className="w-4 h-4 shrink-0" />
                          <span>Skipped {invalidExcelRows.length} incomplete row(s):</span>
                        </div>
                        {invalidExcelRows.slice(0, 4).map((r, i) => (
                          <div key={i} className="font-mono text-[11px]">
                            Row {r.rowNumber}: {r.reason}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Manual Candidate Add Inline */}
                    <form
                      onSubmit={handleAddManualCandidate}
                      className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3"
                    >
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                        Or Add Individual Candidate Inline
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                        <input
                          type="text"
                          required
                          value={manualCandidate.candidateName}
                          onChange={(e) =>
                            setManualCandidate({ ...manualCandidate, candidateName: e.target.value })
                          }
                          placeholder="Candidate Name *"
                          className="field bg-white py-2 text-xs"
                        />
                        <input
                          type="email"
                          required
                          value={manualCandidate.candidateEmail}
                          onChange={(e) =>
                            setManualCandidate({ ...manualCandidate, candidateEmail: e.target.value })
                          }
                          placeholder="Email *"
                          className="field bg-white py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={manualCandidate.phone}
                          onChange={(e) =>
                            setManualCandidate({ ...manualCandidate, phone: e.target.value })
                          }
                          placeholder="Phone No."
                          className="field bg-white py-2 text-xs"
                        />
                        <select
                          value={manualCandidate.role || selectedRoles[0] || ''}
                          onChange={(e) =>
                            setManualCandidate({ ...manualCandidate, role: e.target.value })
                          }
                          className="field bg-white py-2 text-xs"
                        >
                          {selectedRoles.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="btn-secondary py-2 text-xs font-bold justify-center"
                        >
                          <FiUserPlus className="w-3.5 h-3.5 text-emerald-700" /> Add Row
                        </button>
                      </div>
                    </form>

                    {/* Parsed Roster Preview Table */}
                    {rosterCandidates.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold text-[#141311]">
                            Ready to Schedule &amp; Email ({rosterCandidates.length} Candidate
                            {rosterCandidates.length === 1 ? '' : 's'})
                          </h3>
                          <button
                            type="button"
                            onClick={() => setRosterCandidates([])}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                          >
                            Clear List
                          </button>
                        </div>

                        <div className="border border-[#E7E4DC] rounded-xl overflow-hidden bg-white max-h-72 overflow-y-auto">
                          <table className="w-full text-left text-xs text-stone-700">
                            <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10px] border-b border-[#E7E4DC] sticky top-0">
                              <tr>
                                <th className="px-3.5 py-2.5">Name</th>
                                <th className="px-3.5 py-2.5">Email</th>
                                <th className="px-3.5 py-2.5">Phone</th>
                                <th className="px-3.5 py-2.5">Role</th>
                                <th className="px-3.5 py-2.5">Mode</th>
                                <th className="px-3.5 py-2.5 text-right">Remove</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7E4DC]">
                              {rosterCandidates.map((c, idx) => (
                                <tr key={`${c.candidateEmail}-${idx}`} className="hover:bg-[#FAF9F6]/60">
                                  <td className="px-3.5 py-2.5 font-semibold text-[#141311]">
                                    {c.candidateName}
                                  </td>
                                  <td className="px-3.5 py-2.5 font-mono text-[11px]">
                                    {c.candidateEmail}
                                  </td>
                                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-stone-500">
                                    {c.phone || '-'}
                                  </td>
                                  <td className="px-3.5 py-2.5">{c.role}</td>
                                  <td className="px-3.5 py-2.5 font-mono uppercase text-[10px] font-bold text-emerald-800">
                                    {c.mode}
                                  </td>
                                  <td className="px-3.5 py-2.5 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveRosterRow(idx)}
                                      className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                                    >
                                      <FiX className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Final Dispatch Footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
                      <button
                        type="button"
                        onClick={() => setWizardStep(3)}
                        className="btn-secondary px-4 py-2.5 text-xs self-start"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Questions</span>
                      </button>

                      <button
                        type="button"
                        disabled={isDispatching || rosterCandidates.length === 0}
                        onClick={handleDispatchCampaign}
                        className="btn-primary btn-primary-shimmer px-7 py-3.5 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-45"
                      >
                        {isDispatching ? (
                          <OmniCheckMiniLoader
                            size={16}
                            label={`Generating Links & Emailing ${rosterCandidates.length} Candidate(s)...`}
                          />
                        ) : (
                          <>
                            <FiSend className="w-4 h-4" />
                            <span>
                              Generate Test Links &amp; Email All Candidates ({rosterCandidates.length})
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: ACTIVE DRIVES & DISPATCHED TEST LINKS              */}
        {/* ========================================================= */}
        {activeTab === 'drives' && (
          <div className="space-y-5">
            {/* Campaign Filter Chips */}
            {campaigns.length > 0 && (
              <div className="card p-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDriveFilterId('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    driveFilterId === 'all'
                      ? 'bg-[#141311] text-white border-[#141311]'
                      : 'bg-[#FAF9F6] text-stone-700 border-[#E7E4DC]'
                  }`}
                >
                  All Drives ({invites.length})
                </button>
                {campaigns.map((c) => {
                  const cid = String(c._id || c.id);
                  const active = driveFilterId === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setDriveFilterId(cid)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-2 ${
                        active
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-500'
                          : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-emerald-300'
                      }`}
                    >
                      <span>{c.title}</span>
                      <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-[#FAF9F6] border border-[#E7E4DC]">
                        {c.mode} • {c.stats?.total || c.candidateCount || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#141311]">
                    Dispatched Candidate Test Links &amp; Passcodes ({filteredDriveInvites.length})
                  </h2>
                  <p className="text-xs text-stone-500">
                    Each link pre-fills the candidate&apos;s unique passcode and routes strictly into Candidate UI.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadAllHrData}
                  className="p-2.5 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 cursor-pointer"
                  title="Refresh"
                >
                  <FiRefreshCw className="w-4 h-4" />
                </button>
              </div>

              {filteredDriveInvites.length === 0 ? (
                <div className="py-12 text-center rounded-2xl border border-dashed border-[#D6D1C4] bg-[#FAF9F6] space-y-3">
                  <FiUsers className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="font-display text-sm font-bold text-[#141311]">No Dispatched Links Yet</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('builder')}
                    className="btn-primary text-xs px-4 py-2 cursor-pointer"
                  >
                    Launch Your First Test Drive
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDriveInvites.map((inv) => {
                    const invId = inv._id || inv.id;
                    const isRevoked = inv.status === 'Revoked';
                    const isDone = inv.status === 'Completed' || inv.status === 'Result Declared';
                    const testLink =
                      inv.testLink || `${window.location.origin}/portal?code=${encodeURIComponent(inv.passcode)}`;

                    return (
                      <div
                        key={invId}
                        className={`p-4 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                          isRevoked
                            ? 'bg-[#FAF9F6]/70 border-[#E7E4DC] opacity-60'
                            : 'bg-white border-[#E7E4DC] hover:border-emerald-300'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-bold text-[#141311]">
                              {inv.candidateName}
                            </span>
                            {inv.campaignTitle && (
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                                {inv.campaignTitle}
                              </span>
                            )}
                            <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-stone-600">
                              {inv.mode} • {inv.status}
                            </span>
                          </div>
                          <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>{inv.candidateEmail}</span>
                            {inv.phone && (
                              <>
                                <span>•</span>
                                <span className="font-mono">{inv.phone}</span>
                              </>
                            )}
                            <span>•</span>
                            <span className="font-medium text-stone-700">{inv.role}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311]">
                              {inv.passcode}
                            </span>
                            {inv.emailSent ? (
                              <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                                <FiCheck className="w-3 h-3" /> Invite Emailed
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-amber-700">
                                Share Link Manually
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                testLink,
                                `tlink_${invId}`,
                                `Copied direct test link for ${inv.candidateName}.`
                              )
                            }
                            className="px-2.5 py-2 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-xs font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === `tlink_${invId}` ? (
                              <FiCheck className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <FiLink className="w-3.5 h-3.5 text-emerald-700" />
                            )}
                            <span>Link</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                inv.passcode,
                                `tcode_${invId}`,
                                `Copied passcode ${inv.passcode}.`
                              )
                            }
                            className="p-2 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-700 cursor-pointer"
                            title="Copy Passcode"
                          >
                            {copiedKey === `tcode_${invId}` ? (
                              <FiCheck className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <FiCopy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {!isRevoked && !isDone && (
                            <>
                              <button
                                type="button"
                                disabled={resendingId === invId}
                                onClick={() => handleResendInvite(inv)}
                                className="px-2.5 py-2 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-xs font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <FiMail className="w-3.5 h-3.5" />
                                <span>{resendingId === invId ? 'Sending...' : 'Resend'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRevokeInvite(inv)}
                                className="p-2 rounded-lg bg-[#FAF9F6] hover:bg-rose-50 border border-[#E7E4DC] text-stone-500 hover:text-rose-700 cursor-pointer"
                                title="Revoke"
                              >
                                <FiTrash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {isDone && (
                            <button
                              type="button"
                              onClick={() => setActiveTab('results')}
                              className="px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-800 cursor-pointer"
                            >
                              View Score &amp; Declare →
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: SCORE ANALYSIS, AI VERDICT & HR RESULT DECLARATION */}
        {/* ========================================================= */}
        {activeTab === 'results' && (
          <HRResultsPanel
            invites={invites}
            campaigns={campaigns}
            reports={reports}
            isLoading={isLoadingData}
            onRefresh={loadAllHrData}
            onShowToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
