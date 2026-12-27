import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  API_BASE_URL,
  getHrCampaigns,
  updateCampaignStatus,
  parseCampaignExcel,
  dispatchHrCampaign,
  appendCandidatesToCampaign,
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
  FiLock,
  FiUnlock,
  FiArchive,
  FiFolder,
} from 'react-icons/fi';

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
  const [searchParams, setSearchParams] = useSearchParams();
  const rawView = searchParams.get('view') || 'launch';
  const activeView = rawView === 'drives' || rawView === 'results' ? rawView : 'launch';
  const urlDriveParam = searchParams.get('drive') || '';

  // Strict progressive wizard state: only steps <= wizardStep are shown
  const [wizardStep, setWizardStep] = useState(1);
  const [toastMessage, setToastMessage] = useState('');

  // Server data
  const [allTopicDefinitions, setAllTopicDefinitions] = useState([]);
  const [modeTopicsData, setModeTopicsData] = useState({});
  const [campaigns, setCampaigns] = useState([]);
  const [invites, setInvites] = useState([]);
  const [reports, setReports] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Step 1-4 Campaign Builder State (Starts empty so HR MUST select mode, enter title, roles, and mandatory instructions)
  const [selectedMode, setSelectedMode] = useState('');
  const [driveTitle, setDriveTitle] = useState('');
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [roleSearch, setRoleSearch] = useState('');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [instructions, setInstructions] = useState('');

  // Step 4 Excel Roster & Bulk Dispatch State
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

  // My Drives view + Active/Closed Status Filter + Append-Another-Excel modal state
  const [driveStatusFilter, setDriveStatusFilter] = useState('active'); // 'active' | 'closed' | 'all'
  const [updatingDriveId, setUpdatingDriveId] = useState('');
  const [driveFilterId, setDriveFilterId] = useState('all');
  const [copiedKey, setCopiedKey] = useState('');
  const [resendingId, setResendingId] = useState('');
  const [appendTargetDrive, setAppendTargetDrive] = useState(null);
  const appendExcelInputRef = useRef(null);
  const [appendDragOver, setAppendDragOver] = useState(false);
  const [appendParsing, setAppendParsing] = useState(false);
  const [appendFileName, setAppendFileName] = useState('');
  const [appendCandidates, setAppendCandidates] = useState([]);
  const [appendInvalidRows, setAppendInvalidRows] = useState([]);
  const [appendDispatching, setAppendDispatching] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const loadAllHrData = async () => {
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
    let active = true;
    (async () => {
      if (active) await loadAllHrData();
    })();
    return () => {
      active = false;
    };
  }, []);

  // Derived mode topics config & live AI-sequenced flow
  const activeModeKey = selectedMode || 'hiring';
  const currentTopicsConfig = useMemo(
    () => modeTopicsData[activeModeKey]?.topicsConfig || {},
    [modeTopicsData, activeModeKey]
  );
  const aiDispersedFlow = useMemo(
    () => disperseTopicsClient(currentTopicsConfig),
    [currentTopicsConfig]
  );
  const totalQCount = aiDispersedFlow.length;
  const mcqQCount = aiDispersedFlow.filter((t) => t.includes('coding_mcq')).length;
  const convQCount = totalQCount - mcqQCount;
  const selectedModeTheme = getClientModeTheme(activeModeKey);

  // Strict step completion gates
  const step1Valid = Boolean(selectedMode) && driveTitle.trim().length > 0;
  const step2Valid = step1Valid && selectedRoles.length > 0 && instructions.trim().length > 0;
  const step3Valid = step2Valid && totalQCount > 0;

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

  const handleToggleTopic = (topicId) => {
    if (!selectedMode) return;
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
    if (!selectedMode) return;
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
    if (!selectedMode) return;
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
        showToast(`Reset ${selectedModeTheme.name} topics to defaults.`);
      }
    } catch {
      showToast('Could not reset topic defaults.');
    }
  };

  // Download dynamic Excel template for either current wizard drive OR an existing Drive in My Drives
  const handleDownloadTemplate = async ({ title, mode, roles }) => {
    try {
      const params = new URLSearchParams({
        title: (title || 'Assessment_Drive').trim(),
        mode: mode || 'hiring',
        roles: (roles || []).join(','),
      });
      const res = await axios.get(`${API_BASE_URL}/hr/campaigns/template?${params.toString()}`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = blobUrl;
      const safeName = (title || 'OMNI_CHECK_Drive').replace(/[^a-zA-Z0-9_-]+/g, '_');
      a.download = `${safeName}_Candidate_Template.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert('Failed to download Excel template: ' + (err.message || 'Unknown error'));
    }
  };

  // Parse uploaded Excel for Step 4 new drive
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
    fd.append('defaultTitle', driveTitle.trim());
    fd.append('defaultMode', selectedMode || 'hiring');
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

  // Parse uploaded Excel for appending to an EXISTING Drive in My Drives
  const processAppendExcelFile = async (file, targetDrive) => {
    if (!file || !targetDrive) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      alert('Please upload a valid Excel (.xlsx, .xls) or CSV file.');
      return;
    }
    setAppendParsing(true);
    setAppendFileName(file.name);
    setAppendInvalidRows([]);

    const fd = new FormData();
    fd.append('file', file);
    fd.append('defaultTitle', targetDrive.title);
    fd.append('defaultMode', targetDrive.mode || 'hiring');
    fd.append('defaultRole', targetDrive.roles?.[0] || 'Full Stack Developer');

    try {
      const res = await parseCampaignExcel(fd);
      const parsed = (res.data?.candidates || []).map((c) => ({
        ...c,
        campaignTitle: targetDrive.title,
        mode: targetDrive.mode || c.mode,
      }));
      setAppendCandidates((prev) => {
        const existingEmails = new Set(prev.map((c) => c.candidateEmail.toLowerCase()));
        const uniqueNew = parsed.filter((c) => !existingEmails.has(c.candidateEmail.toLowerCase()));
        return [...prev, ...uniqueNew];
      });
      setAppendInvalidRows(res.data?.invalidRows || []);
      showToast(`Parsed ${parsed.length} candidate(s) for "${targetDrive.title}".`);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not parse the uploaded Excel file.');
    } finally {
      setAppendParsing(false);
      if (appendExcelInputRef.current) appendExcelInputRef.current.value = '';
    }
  };

  const handleDispatchAppendCandidates = async () => {
    if (!appendTargetDrive || appendCandidates.length === 0) return;
    const driveId = appendTargetDrive._id || appendTargetDrive.id;
    setAppendDispatching(true);
    try {
      const res = await appendCandidatesToCampaign(driveId, appendCandidates);
      const summary = res.data?.summary || {};
      showToast(
        summary.emailsSent > 0
          ? `Added ${summary.total} candidate(s) to "${appendTargetDrive.title}" — emailed ${summary.emailsSent} test link(s)!`
          : `Added ${summary.total} candidate(s) to "${appendTargetDrive.title}" and generated test links.`
      );
      setAppendTargetDrive(null);
      setAppendCandidates([]);
      setAppendFileName('');
      setAppendInvalidRows([]);
      setDriveFilterId(String(driveId));
      await loadAllHrData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to schedule additional candidates.');
    } finally {
      setAppendDispatching(false);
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
        mode: selectedMode || 'hiring',
        campaignTitle: driveTitle.trim(),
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

  const handleDispatchCampaign = async () => {
    if (!step1Valid || !step2Valid || !step3Valid) {
      alert('Please complete all required steps (Mode, Title, Roles, Instructions, Questions) first.');
      return;
    }
    if (rosterCandidates.length === 0) {
      alert('Please upload a Candidate Excel file or add at least one candidate.');
      return;
    }

    setIsDispatching(true);
    try {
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
      await loadAllHrData();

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
      await loadAllHrData();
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
      await loadAllHrData();
      showToast(`Passcode ${inv.passcode} revoked.`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to revoke invite.');
    }
  };

  const handleToggleDriveStatus = async (campaign, nextStatus) => {
    const cid = String(campaign._id || campaign.id);
    if (
      nextStatus === 'Closed' &&
      !window.confirm(
        `Close "${campaign.title}"? It will move out of Active Drives so you can focus on open tests (filter by Closed Drives anytime to inspect or reopen it).`
      )
    ) {
      return;
    }
    setUpdatingDriveId(cid);
    try {
      await updateCampaignStatus(cid, nextStatus);
      if (driveFilterId === cid && nextStatus === 'Closed' && driveStatusFilter === 'active') {
        setDriveFilterId('all');
      }
      await loadAllHrData();
      showToast(
        nextStatus === 'Closed'
          ? `Closed "${campaign.title}". Switch to Closed Drives anytime to view or reopen.`
          : `Reopened "${campaign.title}" — restored to Active Drives.`
      );
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update drive status.');
    } finally {
      setUpdatingDriveId('');
    }
  };

  const resetBuilderForNewDrive = () => {
    setDispatchSuccess(null);
    setSelectedMode('');
    setDriveTitle('');
    setSelectedRoles([]);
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

  const activeCampaignsCount = useMemo(
    () => campaigns.filter((c) => c.status !== 'Closed' && c.status !== 'Archived').length,
    [campaigns]
  );
  const closedCampaignsCount = useMemo(
    () => campaigns.filter((c) => c.status === 'Closed' || c.status === 'Archived').length,
    [campaigns]
  );

  const visibleCampaigns = useMemo(() => {
    if (driveStatusFilter === 'active') {
      return campaigns.filter((c) => c.status !== 'Closed' && c.status !== 'Archived');
    }
    if (driveStatusFilter === 'closed') {
      return campaigns.filter((c) => c.status === 'Closed' || c.status === 'Archived');
    }
    return campaigns;
  }, [campaigns, driveStatusFilter]);

  const closedCampaignIdSet = useMemo(
    () =>
      new Set(
        campaigns
          .filter((c) => c.status === 'Closed' || c.status === 'Archived')
          .map((c) => String(c._id || c.id))
      ),
    [campaigns]
  );

  const filteredDriveInvites = useMemo(() => {
    if (driveFilterId !== 'all') {
      return invites.filter((i) => String(i.campaignId || '') === driveFilterId);
    }
    if (driveStatusFilter === 'active') {
      return invites.filter((i) => !closedCampaignIdSet.has(String(i.campaignId || '')));
    }
    if (driveStatusFilter === 'closed') {
      return invites.filter((i) => closedCampaignIdSet.has(String(i.campaignId || '')));
    }
    return invites;
  }, [invites, driveFilterId, driveStatusFilter, closedCampaignIdSet]);

  if (isLoadingData && allTopicDefinitions.length === 0) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="LOADING HR COMMAND CENTRE..."
        sublabel="Synchronizing assessment modes, role catalog, active drives, and candidate results."
      />
    );
  }

  // Only show completed steps + current active step in the creation trail (NEVER reveal upcoming steps)
  const visibleSteps = WIZARD_STEPS.filter((st) => st.id <= wizardStep);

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
        {/* SLIM CONTEXTUAL VIEW HEADER (NO DUPLICATE MAIN TABS)      */}
        {/* ========================================================= */}
        <div className="relative light-hero rounded-2xl border border-[#E7E4DC] px-6 py-5 overflow-hidden shadow-soft">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-800 font-bold">
                  HR COMMAND CENTRE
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
              <h1 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight mt-1">
                {activeView === 'launch'
                  ? 'Launch New Assessment Drive'
                  : activeView === 'drives'
                  ? 'My Drives & Scheduled Candidates'
                  : 'Score Analysis & Result Declaration'}
              </h1>
            </div>

            {activeView === 'launch' && dispatchSuccess && (
              <button
                type="button"
                onClick={resetBuilderForNewDrive}
                className="btn-primary px-4 py-2 text-xs cursor-pointer self-start"
              >
                <FiPlus className="w-3.5 h-3.5" />
                <span>Start Another Drive</span>
              </button>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* VIEW 1: LAUNCH DRIVE (STRICT PROGRESSIVE STEPPER)         */}
        {/* ========================================================= */}
        {activeView === 'launch' && (
          <div className="space-y-5">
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
                        .
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ view: 'drives' })}
                      className="btn-secondary px-4 py-2.5 text-xs"
                    >
                      <FiFolder className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Open My Drives</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ view: 'results' })}
                      className="btn-primary px-4 py-2.5 text-xs cursor-pointer"
                    >
                      <FiAward className="w-3.5 h-3.5" />
                      <span>Score Analysis &amp; Results</span>
                    </button>
                  </div>
                </div>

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
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono text-[10px] font-bold">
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
                                        inv.testLink ||
                                          `${window.location.origin}/portal?code=${inv.passcode}`,
                                        `link_${invId}`,
                                        `Copied direct test link for ${inv.candidateName}.`
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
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
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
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
                {/* COMPLETED + CURRENT STEPS ONLY (Next unreached steps are strictly hidden) */}
                <div className="card p-3 flex flex-wrap items-center gap-2">
                  {visibleSteps.map((st, idx) => {
                    const isCurrent = wizardStep === st.id;
                    const isDone = st.id < wizardStep;
                    return (
                      <React.Fragment key={st.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (isDone) setWizardStep(st.id);
                          }}
                          className={`px-3.5 py-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                            isCurrent
                              ? 'bg-[#141311] text-white border-[#141311] shadow-xs cursor-default'
                              : 'bg-emerald-50/80 text-[#141311] border-emerald-200 hover:border-emerald-400 cursor-pointer'
                          }`}
                        >
                          <span
                            className={`h-6 w-6 rounded-lg font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                              isCurrent ? 'bg-emerald-500 text-white' : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {isDone ? <FiCheck className="w-3.5 h-3.5" /> : `0${st.id}`}
                          </span>
                          <div className="leading-tight">
                            <div
                              className={`font-mono text-[9px] uppercase tracking-wider font-bold ${
                                isCurrent ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              {isDone ? 'Completed' : `Active Step 0${st.id}`}
                            </div>
                            <div className="font-display text-xs font-bold">{st.label}</div>
                          </div>
                        </button>
                        {idx < visibleSteps.length - 1 && (
                          <span className="text-stone-300 text-xs select-none">→</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* --------------------------------------------------------- */}
                {/* STEP 1: SELECT MODE (4 MODES) & ENTER DRIVE TITLE         */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 1 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="border-b border-[#E7E4DC] pb-4">
                      <span className="eyebrow text-emerald-700">Step 01</span>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                        Select Assessment Mode &amp; Drive Title
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 mt-1">
                        Select one of the 4 HR operating modes and enter the title for this drive to unlock the next step.
                      </p>
                    </div>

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

                    {/* Clean Drive Title Input — NO Quick Examples */}
                    <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-2">
                      <label htmlFor="drive-title" className="field-label text-[#141311]">
                        Assessment Drive Title *
                      </label>
                      <input
                        id="drive-title"
                        type="text"
                        required
                        value={driveTitle}
                        onChange={(e) => setDriveTitle(e.target.value)}
                        placeholder="e.g. SDE-1 Dec 2026"
                        className="field bg-white text-sm font-semibold"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="text-xs text-stone-500 flex items-center gap-1.5">
                        {!step1Valid && (
                          <>
                            <FiLock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Select a mode and enter a drive title to continue.</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!step1Valid}
                        onClick={() => setWizardStep(2)}
                        className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <span>Continue</span>
                        <FiArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 2: SELECT OPEN ROLES & MANDATORY INSTRUCTIONS        */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 2 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4">
                      <div>
                        <span className="eyebrow text-emerald-700">
                          Step 02 • {driveTitle} ({selectedModeTheme.shortTitle})
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Select Open Roles &amp; Mandatory Instructions
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Select at least one role and write candidate instructions (mandatory) to proceed.
                        </p>
                      </div>
                      <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-xs font-bold text-emerald-800 shrink-0 self-start">
                        {selectedRoles.length} Role{selectedRoles.length === 1 ? '' : 's'} Selected
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-7 relative">
                        <FiSearch className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={roleSearch}
                          onChange={(e) => setRoleSearch(e.target.value)}
                          placeholder="Search roles or skills (Full Stack, Data Analyst, DevOps, Python...)"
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

                    {selectedRoles.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-emerald-900 mr-1">
                          Selected Roles:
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

                    <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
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

                    {/* Mandatory Instructions Box */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="drive-instructions" className="field-label mb-0 text-[#141311]">
                          Candidate Instructions * (Mandatory)
                        </label>
                        {!instructions.trim() && (
                          <span className="font-mono text-[10px] font-bold text-amber-700 uppercase">
                            Required
                          </span>
                        )}
                      </div>
                      <textarea
                        id="drive-instructions"
                        required
                        rows={3}
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Write mandatory exam guidelines, time limits, webcam/proctoring rules, and instructions sent to candidates..."
                        className={`field text-xs leading-relaxed ${
                          !instructions.trim() ? 'border-amber-300 focus:border-emerald-600' : ''
                        }`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E4DC]">
                      <button
                        type="button"
                        onClick={() => setWizardStep(1)}
                        className="btn-secondary px-4 py-2.5 text-xs"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <div className="flex items-center gap-3">
                        {!step2Valid && (
                          <span className="text-xs text-stone-500 hidden sm:inline-flex items-center gap-1.5">
                            <FiLock className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              {selectedRoles.length === 0
                                ? 'Select at least 1 role'
                                : 'Add candidate instructions'}
                            </span>
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={!step2Valid}
                          onClick={() => setWizardStep(3)}
                          className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <span>Continue</span>
                          <FiArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 3: MODE QUESTIONS & AI ZERO-LATENCY AUTO-FLOW        */}
                {/* --------------------------------------------------------- */}
                {wizardStep === 3 && (
                  <div className="card p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4">
                      <div>
                        <span className="eyebrow text-emerald-700">
                          Step 03 • {selectedModeTheme.name} Questions
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Select Questions &amp; Counts (AI Auto-Sequenced)
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Choose topics and counts for <strong>{selectedModeTheme.name}</strong>. The AI automatically sequences turns for zero-latency (~38ms) delivery.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetModeTopics}
                        className="btn-secondary px-3.5 py-2 text-xs shrink-0 self-start"
                      >
                        <FiRotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Defaults</span>
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
                          <FiZap className="w-3 h-3" /> AI AUTO-SEQUENCED • ZERO-WAIT FLOW
                        </span>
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
                          <span>Enable at least one topic below to proceed.</span>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {allTopicDefinitions.map((topicDef) => {
                        const cfg = currentTopicsConfig[topicDef.id] || { enabled: false, count: 1 };
                        const isEnabled = cfg.enabled !== false && cfg.count > 0;
                        const count = cfg.count || 1;
                        const isRecommended = (topicDef.defaultCounts?.[selectedMode] || 0) > 0;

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
                                  {isRecommended && (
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
                        disabled={!step3Valid}
                        onClick={() => setWizardStep(4)}
                        className="btn-primary px-6 py-3 text-xs sm:text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <span>Continue</span>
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
                        <span className="eyebrow text-emerald-700">Step 04 • Final Dispatch</span>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311] mt-0.5">
                          Upload Candidate Excel &amp; Generate Test Links
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-1">
                          Upload your candidate sheet and generate unique test links &amp; passcodes emailed directly to all candidates.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadTemplate({
                            title: driveTitle,
                            mode: selectedMode,
                            roles: selectedRoles,
                          })
                        }
                        className="btn-secondary px-4 py-2.5 text-xs shrink-0 self-start"
                      >
                        <FiDownload className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download Smart Excel Template</span>
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-bold text-[#141311]">
                        Drive: <span className="text-emerald-800">{driveTitle}</span>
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
                      onClick={() => {
                        if (!isParsingExcel) excelInputRef.current?.click();
                      }}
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

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
                      <button
                        type="button"
                        onClick={() => setWizardStep(3)}
                        className="btn-secondary px-4 py-2.5 text-xs self-start"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        disabled={isDispatching || rosterCandidates.length === 0}
                        onClick={handleDispatchCampaign}
                        className="btn-primary btn-primary-shimmer px-7 py-3.5 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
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
        {/* VIEW 2: MY DRIVES + CLOSE ROLE FILTER + APPEND EXCEL      */}
        {/* ========================================================= */}
        {activeView === 'drives' && (
          <div className="space-y-5">
            {/* Active / Closed / All Role Filter Bar */}
            <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  ROLE / DRIVE VISIBILITY FILTER
                </div>
                <p className="text-xs text-stone-600 mt-0.5">
                  Showing <strong>{driveStatusFilter === 'active' ? 'Active (Open)' : driveStatusFilter === 'closed' ? 'Closed' : 'All'}</strong> drives. Close completed roles to keep your workspace clutter-free.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] self-start sm:self-auto">
                {[
                  { id: 'active', label: `Active (${activeCampaignsCount})` },
                  { id: 'closed', label: `Closed (${closedCampaignsCount})` },
                  { id: 'all', label: `All (${campaigns.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDriveStatusFilter(tab.id);
                      setDriveFilterId('all');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      driveStatusFilter === tab.id
                        ? 'bg-[#141311] text-white shadow-2xs'
                        : 'text-stone-600 hover:text-[#141311]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drive Cards Grid */}
            {visibleCampaigns.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleCampaigns.map((c) => {
                  const cid = String(c._id || c.id);
                  const mTheme = getClientModeTheme(c.mode || 'hiring');
                  const mColors = mTheme.colors || {};
                  const isFiltered = driveFilterId === cid;
                  const isClosed = c.status === 'Closed' || c.status === 'Archived';
                  const isUpdatingThis = updatingDriveId === cid;

                  return (
                    <div
                      key={cid}
                      className={`card p-5 flex flex-col justify-between gap-4 transition-all ${
                        isFiltered ? 'border-emerald-500 ring-2 ring-emerald-500/15 shadow-soft' : ''
                      } ${isClosed ? 'bg-[#FAF9F6]/85 border-stone-300' : ''}`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-extrabold text-[#141311] leading-snug">
                            {c.title}
                          </h3>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isClosed && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200 border border-stone-300 font-mono text-[9.5px] font-bold text-stone-700 uppercase">
                                <FiArchive className="w-2.5 h-2.5" /> Closed
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                            >
                              <ModeIcon mode={c.mode || 'hiring'} className="w-3 h-3" />
                              <span>{mTheme.shortTitle}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-stone-600">
                          <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E7E4DC] font-bold text-[#141311]">
                            {c.stats?.total ?? c.candidateCount ?? 0} Candidates
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                            {c.stats?.completed ?? 0} Completed
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                            {c.stats?.declared ?? 0} Declared
                          </span>
                        </div>

                        {Array.isArray(c.roles) && c.roles.length > 0 && (
                          <div className="text-[11px] text-stone-500 truncate">
                            Roles: {c.roles.join(', ')}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#E7E4DC] space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {!isClosed ? (
                            <button
                              type="button"
                              onClick={() => {
                                setAppendTargetDrive(c);
                                setAppendCandidates([]);
                                setAppendFileName('');
                                setAppendInvalidRows([]);
                              }}
                              className="btn-primary flex-1 py-2 px-3 text-xs cursor-pointer"
                            >
                              <FiUpload className="w-3.5 h-3.5" />
                              <span>Add Excel Batch</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isUpdatingThis}
                              onClick={() => handleToggleDriveStatus(c, 'Active')}
                              className="btn-secondary flex-1 py-2 px-3 text-xs font-bold text-emerald-800 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                            >
                              <FiUnlock className="w-3.5 h-3.5" />
                              <span>{isUpdatingThis ? 'Reopening...' : 'Reopen Role'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDriveFilterId(isFiltered ? 'all' : cid)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                              isFiltered
                                ? 'bg-[#141311] text-white border-[#141311]'
                                : 'bg-[#FAF9F6] text-stone-700 hover:bg-emerald-50 border-[#E7E4DC]'
                            }`}
                          >
                            {isFiltered ? 'Showing' : 'Filter'}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setSearchParams({ view: 'results', drive: cid })}
                            className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                          >
                            Ranked Scores →
                          </button>
                          {!isClosed && (
                            <button
                              type="button"
                              disabled={isUpdatingThis}
                              onClick={() => handleToggleDriveStatus(c, 'Closed')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF9F6] hover:bg-stone-200/70 border border-[#E7E4DC] text-[11px] font-semibold text-stone-700 cursor-pointer disabled:opacity-50"
                            >
                              <FiArchive className="w-3 h-3" />
                              <span>{isUpdatingThis ? 'Closing...' : 'Close Role'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : campaigns.length > 0 ? (
              <div className="card p-8 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
                <FiArchive className="w-7 h-7 text-stone-400 mx-auto" />
                <p className="font-display text-sm font-bold text-[#141311]">
                  {driveStatusFilter === 'closed'
                    ? 'No Closed Roles Yet'
                    : 'All Roles Are Closed'}
                </p>
                <p className="text-xs text-stone-500">
                  Switch filter above to view {driveStatusFilter === 'closed' ? 'Active' : 'Closed'} roles.
                </p>
              </div>
            ) : null}

            {/* Dispatched Invites List */}
            <div className="card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#141311]">
                    Dispatched Test Links &amp; Passcodes ({filteredDriveInvites.length})
                  </h2>
                  <p className="text-xs text-stone-500">
                    {driveFilterId === 'all'
                      ? 'Showing candidates across all drives. Click "Add Excel Batch" on any drive above to schedule more candidates under the same title.'
                      : 'Filtered to selected drive.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {driveFilterId !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDriveFilterId('all')}
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      Show All Drives
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={loadAllHrData}
                    className="p-2.5 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 cursor-pointer"
                    title="Refresh"
                  >
                    <FiRefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {filteredDriveInvites.length === 0 ? (
                <div className="py-12 text-center rounded-2xl border border-dashed border-[#D6D1C4] bg-[#FAF9F6] space-y-3">
                  <FiUsers className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="font-display text-sm font-bold text-[#141311]">No Drives Launched Yet</p>
                  <button
                    type="button"
                    onClick={() => setSearchParams({ view: 'launch' })}
                    className="btn-primary text-xs px-4 py-2 cursor-pointer"
                  >
                    Launch Your First Drive
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDriveInvites.map((inv) => {
                    const invId = inv._id || inv.id;
                    const isRevoked = inv.status === 'Revoked';
                    const isDone = inv.status === 'Completed' || inv.status === 'Result Declared';
                    const testLink =
                      inv.testLink ||
                      `${window.location.origin}/portal?code=${encodeURIComponent(inv.passcode)}`;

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
                              onClick={() =>
                                setSearchParams(
                                  inv.campaignId
                                    ? { view: 'results', drive: String(inv.campaignId) }
                                    : { view: 'results' }
                                )
                              }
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
        {/* VIEW 3: SCORE ANALYSIS & RESULT DECLARATION               */}
        {/* ========================================================= */}
        {activeView === 'results' && (
          <HRResultsPanel
            key={urlDriveParam || 'results-default'}
            invites={invites}
            campaigns={campaigns}
            reports={reports}
            initialDriveKey={urlDriveParam}
            isLoading={isLoadingData}
            onRefresh={loadAllHrData}
            onShowToast={showToast}
          />
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL: UPLOAD ANOTHER EXCEL BATCH TO EXISTING DRIVE       */}
      {/* ========================================================= */}
      {appendTargetDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-white border border-[#E7E4DC] rounded-3xl shadow-lift overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />
            <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E7E4DC]">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    APPEND CANDIDATES TO EXISTING DRIVE
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#141311] mt-0.5">
                    {appendTargetDrive.title}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Mode: <strong className="uppercase">{appendTargetDrive.mode}</strong> • Inherits the exact same instructions, open roles, and AI question flow.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAppendTargetDrive(null)}
                  className="p-2 rounded-xl text-stone-400 hover:text-[#141311] hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-stone-600">
                  Upload a new Excel / CSV file to schedule additional candidates under this drive:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadTemplate({
                      title: appendTargetDrive.title,
                      mode: appendTargetDrive.mode,
                      roles: appendTargetDrive.roles,
                    })
                  }
                  className="btn-secondary px-3 py-1.5 text-xs shrink-0"
                >
                  <FiDownload className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Template</span>
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setAppendDragOver(true);
                }}
                onDragLeave={() => setAppendDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setAppendDragOver(false);
                  processAppendExcelFile(e.dataTransfer.files?.[0], appendTargetDrive);
                }}
                onClick={() => appendExcelInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  appendDragOver
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-emerald-300 hover:border-emerald-500 bg-[#FAF9F6]'
                }`}
              >
                <input
                  ref={appendExcelInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => processAppendExcelFile(e.target.files?.[0], appendTargetDrive)}
                  className="hidden"
                />
                {appendParsing ? (
                  <OmniCheckMiniLoader size={18} label="Parsing Candidate Excel..." />
                ) : (
                  <>
                    <FiUpload className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                    <p className="text-xs font-bold text-[#141311]">
                      {appendFileName
                        ? `Loaded: ${appendFileName} (click to add another file)`
                        : 'Click or drop .xlsx / .xls / .csv here'}
                    </p>
                  </>
                )}
              </div>

              {appendInvalidRows.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Skipped {appendInvalidRows.length} incomplete row(s) missing valid Name or Email.
                </div>
              )}

              {appendCandidates.length > 0 && (
                <div className="border border-[#E7E4DC] rounded-xl overflow-hidden max-h-52 overflow-y-auto">
                  <table className="w-full text-left text-xs text-stone-700">
                    <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10px] border-b border-[#E7E4DC] sticky top-0">
                      <tr>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Email</th>
                        <th className="px-3 py-2">Role</th>
                        <th className="px-3 py-2 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E4DC]">
                      {appendCandidates.map((c, idx) => (
                        <tr key={`${c.candidateEmail}-${idx}`}>
                          <td className="px-3 py-2 font-semibold text-[#141311]">{c.candidateName}</td>
                          <td className="px-3 py-2 font-mono text-[11px]">{c.candidateEmail}</td>
                          <td className="px-3 py-2">{c.role}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setAppendCandidates((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-stone-400 hover:text-rose-600 cursor-pointer"
                            >
                              <FiX className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E7E4DC]">
                <button
                  type="button"
                  onClick={() => setAppendTargetDrive(null)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={appendDispatching || appendCandidates.length === 0}
                  onClick={handleDispatchAppendCandidates}
                  className="btn-primary btn-primary-shimmer px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {appendDispatching ? (
                    <OmniCheckMiniLoader size={14} label="Sending Links & Emails..." />
                  ) : (
                    <>
                      <FiSend className="w-3.5 h-3.5" />
                      <span>
                        Generate Test Links &amp; Email ({appendCandidates.length})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
