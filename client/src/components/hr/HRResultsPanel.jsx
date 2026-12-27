import React, { useMemo, useState } from 'react';
import api, { declareCandidateResult, updateCampaignStatus } from '../../services/api';
import { getClientModeTheme } from '../../data/modeThemes';
import ModeIcon from '../ui/ModeIcon';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../brand/OmniCheckBrand';
import BulkShortlistWorkspace from './BulkShortlistWorkspace';
import {
  FiCheckCircle,
  FiFileText,
  FiEye,
  FiDownload,
  FiSearch,
  FiRefreshCw,
  FiSend,
  FiAward,
  FiUserCheck,
  FiClock,
  FiEdit3,
  FiArrowLeft,
  FiArrowRight,
  FiFolder,
  FiTrendingUp,
  FiBriefcase,
  FiLock,
  FiUnlock,
  FiArchive,
  FiChevronDown,
  FiChevronUp,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

// Mode-Accurate Full-Cycle HR Decision Options (used in single-candidate expanded override)
const MODE_DECISION_OPTIONS = {
  assessment: [
    {
      value: 'Pass',
      label: 'Pass',
      workStatus: '',
      tone: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Fail',
      label: 'Fail',
      workStatus: '',
      tone: 'bg-rose-600 text-white border-rose-600 shadow-xs',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  hiring: [
    {
      value: 'Pass — Selected',
      label: 'Pass (Selected)',
      workStatus: '',
      tone: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Hold — Further Review',
      label: 'Keep on Hold',
      workStatus: '',
      tone: 'bg-amber-600 text-white border-amber-600 shadow-xs',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'Fail — Not Selected',
      label: 'Fail (Not Selected)',
      workStatus: '',
      tone: 'bg-rose-600 text-white border-rose-600 shadow-xs',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  retention: [
    {
      value: 'Can Continue Working — Retained',
      label: 'Can Continue — Retained',
      workStatus: 'Can Continue Working',
      tone: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Can Continue Working — Growth & Support Plan',
      label: 'Can Continue — Support Plan',
      workStatus: 'Can Continue Working',
      tone: 'bg-teal-700 text-white border-teal-700 shadow-xs',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'Cannot Continue Working — Separation Initiated',
      label: 'Cannot Continue — Exit',
      workStatus: 'Cannot Continue Working',
      tone: 'bg-rose-600 text-white border-rose-600 shadow-xs',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  layoff: [
    {
      value: 'Can Still Work — Position Retained',
      label: 'Can Still Work (Retained)',
      workStatus: 'Can Continue Working',
      tone: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Can Still Work — Reassigned to Another Team',
      label: 'Can Still Work (Reassigned)',
      workStatus: 'Can Continue Working',
      tone: 'bg-amber-600 text-white border-amber-600 shadow-xs',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'Cannot Continue Working — Role Laid Off',
      label: 'Cannot Continue (Laid Off)',
      workStatus: 'Cannot Continue Working',
      tone: 'bg-rose-600 text-white border-rose-600 shadow-xs',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
};

function resolveNumericScore(inv) {
  if (typeof inv?.overallScore === 'number' && !Number.isNaN(inv.overallScore)) {
    return inv.overallScore;
  }
  if (typeof inv?.metrics?.overallScore === 'number' && !Number.isNaN(inv.metrics.overallScore)) {
    return inv.metrics.overallScore;
  }
  return null;
}

function getScoreBadgeStyle(score) {
  if (score === null || score === undefined) {
    return 'bg-[#FAF9F6] text-stone-500 border-[#E7E4DC]';
  }
  if (score >= 75) return 'bg-emerald-50 text-emerald-900 border-emerald-300';
  if (score >= 60) return 'bg-teal-50 text-teal-900 border-teal-300';
  if (score >= 45) return 'bg-amber-50 text-amber-900 border-amber-300';
  return 'bg-rose-50 text-rose-800 border-rose-300';
}

function getRankBadgeStyle(rank) {
  if (rank === 1) return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600';
  if (rank === 2) return 'bg-gradient-to-r from-[#141311] to-emerald-700 text-white border-emerald-700';
  if (rank === 3) return 'bg-teal-700 text-white border-teal-700';
  return 'bg-[#FAF9F6] text-[#141311] border-[#D6D1C4]';
}

function suggestDecisionFromAi(mode, invite) {
  const score = resolveNumericScore(invite);
  const ai = String(invite?.aiDecision || '').toLowerCase();
  const aiPassFail = String(invite?.aiPassFail || '').toLowerCase();
  const options = MODE_DECISION_OPTIONS[mode] || MODE_DECISION_OPTIONS.hiring;

  if (mode === 'assessment') {
    if (aiPassFail === 'fail' || /not qualified|do not|pip|fail|reject/i.test(ai)) return 'Fail';
    if (score !== null && score < 60) return 'Fail';
    return 'Pass';
  }
  if (mode === 'hiring') {
    if (/do not|reject|no hire|not selected/i.test(ai) || (score !== null && score < 45)) {
      return 'Fail — Not Selected';
    }
    if (/hold|conditional/i.test(ai) || (score !== null && score < 60)) {
      return 'Hold — Further Review';
    }
    return 'Pass — Selected';
  }
  if (mode === 'layoff') {
    if (/do not retain|separation|redundant|lay|laid off/i.test(ai) || (score !== null && score < 45)) {
      return 'Cannot Continue Working — Role Laid Off';
    }
    if (/reassign|redeploy|hold/i.test(ai) || (score !== null && score < 60)) {
      return 'Can Still Work — Reassigned to Another Team';
    }
    return 'Can Still Work — Position Retained';
  }
  if (/do not retain|flag for review|cannot continue|exit|separation/i.test(ai) || (score !== null && score < 45)) {
    return 'Cannot Continue Working — Separation Initiated';
  }
  if (/intervention|hold|flight risk/i.test(ai) || (score !== null && score < 65)) {
    return 'Can Continue Working — Growth & Support Plan';
  }
  return options[0].value;
}

export default function HRResultsPanel({
  invites = [],
  campaigns = [],
  initialDriveKey = '',
  isLoading = false,
  onRefresh,
  onShowToast,
}) {
  // HR MUST pick a scheduled Drive Title first — never mix drives together by default
  const [selectedDriveKey, setSelectedDriveKey] = useState(initialDriveKey || '');
  // Active vs Closed drive status filter (defaults to Active so closed roles never clutter HR!)
  const [driveStatusFilter, setDriveStatusFilter] = useState('active'); // 'active' | 'closed' | 'all'
  const [updatingDriveStatusId, setUpdatingDriveStatusId] = useState('');

  // Main Scoreboard filters: ONLY Name & Score Range (+ Threshold Cutoff)
  const [nameQuery, setNameQuery] = useState('');
  const [minScoreFilter, setMinScoreFilter] = useState('');
  const [maxScoreFilter, setMaxScoreFilter] = useState('');
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedInviteId, setExpandedInviteId] = useState('');

  // Threshold Score & Lock State (unlocks Dual Add/Delete Shortlist & 1-Click Mass Email Dispatch)
  const [thresholdScore, setThresholdScore] = useState(60);
  const [resultsLocked, setResultsLocked] = useState(false);
  const [lockedSelectedIds, setLockedSelectedIds] = useState(() => new Set());

  // Per-invite single-row override states (inside expanded row details)
  const [draftDecisions, setDraftDecisions] = useState({});
  const [draftPromoteCampaign, setDraftPromoteCampaign] = useState({});
  const [draftRemarks, setDraftRemarks] = useState({});
  const [editingDeclared, setEditingDeclared] = useState({});
  const [submittingId, setSubmittingId] = useState('');
  const [pdfActionId, setPdfActionId] = useState('');

  const activeInvites = useMemo(
    () => (invites || []).filter((inv) => inv.status !== 'Revoked'),
    [invites]
  );

  // Existing ACTIVE scheduled Hiring Mode drives available for Assessment Pass -> Hiring promotion
  const hiringCampaigns = useMemo(
    () =>
      (campaigns || [])
        .filter(
          (c) =>
            String(c.mode || '').toLowerCase() === 'hiring' &&
            c.status !== 'Closed' &&
            c.status !== 'Archived'
        )
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [campaigns]
  );

  // Build unified list of Drives with per-drive counts, top score & Open/Closed status
  const driveEntries = useMemo(() => {
    const map = new Map();

    (campaigns || []).forEach((c) => {
      const id = String(c._id || c.id);
      map.set(id, {
        key: id,
        isCampaign: true,
        title: c.title || 'Untitled Drive',
        mode: c.mode || 'hiring',
        status: c.status === 'Closed' || c.status === 'Archived' ? 'Closed' : 'Active',
        closedAt: c.closedAt || null,
        cutoffScore: typeof c.cutoffScore === 'number' ? c.cutoffScore : 60,
        createdAt: c.createdAt || null,
        invites: [],
      });
    });

    activeInvites.forEach((inv) => {
      const cid = inv.campaignId ? String(inv.campaignId) : '';
      if (cid && map.has(cid)) {
        map.get(cid).invites.push(inv);
      } else {
        const fallbackKey = cid || `title::${(inv.campaignTitle || 'Direct Scheduled Tests').trim()}`;
        if (!map.has(fallbackKey)) {
          map.set(fallbackKey, {
            key: fallbackKey,
            isCampaign: false,
            title: inv.campaignTitle || 'Direct Scheduled Tests',
            mode: inv.mode || 'hiring',
            status: 'Active',
            closedAt: null,
            cutoffScore: 60,
            createdAt: inv.createdAt || null,
            invites: [],
          });
        }
        map.get(fallbackKey).invites.push(inv);
      }
    });

    return Array.from(map.values())
      .map((entry) => {
        const submitted = entry.invites.filter(
          (i) => i.status === 'Completed' || i.status === 'Result Declared' || Boolean(i.aiDecision)
        );
        const awaitingHr = submitted.filter((i) => i.status !== 'Result Declared');
        const declared = submitted.filter((i) => i.status === 'Result Declared');
        const scores = submitted
          .map(resolveNumericScore)
          .filter((s) => typeof s === 'number');
        const topScore = scores.length > 0 ? Math.max(...scores) : null;
        return {
          ...entry,
          totalCount: entry.invites.length,
          submittedCount: submitted.length,
          awaitingHrCount: awaitingHr.length,
          declaredCount: declared.length,
          topScore,
        };
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [campaigns, activeInvites]);

  const selectedDrive = useMemo(
    () => driveEntries.find((d) => d.key === selectedDriveKey) || null,
    [driveEntries, selectedDriveKey]
  );

  const activeDriveCount = useMemo(
    () => driveEntries.filter((d) => d.status !== 'Closed').length,
    [driveEntries]
  );
  const closedDriveCount = useMemo(
    () => driveEntries.filter((d) => d.status === 'Closed').length,
    [driveEntries]
  );

  const visibleDriveEntries = useMemo(() => {
    if (driveStatusFilter === 'active') {
      return driveEntries.filter((d) => d.status !== 'Closed');
    }
    if (driveStatusFilter === 'closed') {
      return driveEntries.filter((d) => d.status === 'Closed');
    }
    return driveEntries;
  }, [driveEntries, driveStatusFilter]);

  const handleToggleDriveStatus = async (drive, nextStatus) => {
    if (!drive || !drive.isCampaign) return;
    if (
      nextStatus === 'Closed' &&
      !window.confirm(
        `Close "${drive.title}"? It will be hidden from Active drives to keep your workspace clean (you can view or reopen it anytime via the Closed Drives filter).`
      )
    ) {
      return;
    }
    setUpdatingDriveStatusId(drive.key);
    try {
      await updateCampaignStatus(drive.key, nextStatus);
      if (onRefresh) await onRefresh();
      if (nextStatus === 'Closed' && selectedDriveKey === drive.key) {
        setSelectedDriveKey('');
        setResultsLocked(false);
      }
      if (onShowToast) {
        onShowToast(
          nextStatus === 'Closed'
            ? `Closed "${drive.title}". Use the Closed Drives filter anytime to view or reopen it.`
            : `Reopened "${drive.title}" — now back in Active Drives.`
        );
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update role/drive status.');
    } finally {
      setUpdatingDriveStatusId('');
    }
  };

  const driveInvites = useMemo(
    () => (selectedDrive ? selectedDrive.invites : []),
    [selectedDrive]
  );

  // Rank EVERY submitted candidate in this drive from Top Scorer (#1) to Bottom
  const rankedSubmitted = useMemo(() => {
    const submitted = driveInvites.filter(
      (inv) =>
        inv.status === 'Completed' ||
        inv.status === 'Result Declared' ||
        Boolean(inv.aiDecision)
    );
    const sorted = [...submitted].sort((a, b) => {
      const scoreA = resolveNumericScore(a) ?? -1;
      const scoreB = resolveNumericScore(b) ?? -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const intA = typeof a.integrityScore === 'number' ? a.integrityScore : 0;
      const intB = typeof b.integrityScore === 'number' ? b.integrityScore : 0;
      if (intB !== intA) return intB - intA;
      return new Date(a.completedAt || 0) - new Date(b.completedAt || 0);
    });
    return sorted.map((inv, idx) => ({ ...inv, _rank: idx + 1 }));
  }, [driveInvites]);

  const pendingReviewCount = rankedSubmitted.filter((i) => i.status !== 'Result Declared').length;
  const declaredCount = rankedSubmitted.filter((i) => i.status === 'Result Declared').length;

  const driveScoreStats = useMemo(() => {
    const scores = rankedSubmitted
      .map(resolveNumericScore)
      .filter((s) => typeof s === 'number');
    if (scores.length === 0) return { top: null, avg: null };
    const top = Math.max(...scores);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    return { top, avg };
  }, [rankedSubmitted]);

  // Live threshold preview counts on ranked scoreboard
  const thresholdPreview = useMemo(() => {
    let above = 0;
    let below = 0;
    rankedSubmitted.forEach((inv) => {
      const s = resolveNumericScore(inv);
      if (s !== null && s >= thresholdScore) above += 1;
      else below += 1;
    });
    return { above, below };
  }, [rankedSubmitted, thresholdScore]);

  // Main Scoreboard filtered strictly by Name & Score Range (fast even at 10,000 candidates!)
  const filteredLeaderboard = useMemo(() => {
    const q = nameQuery.toLowerCase().trim();
    const minVal = minScoreFilter !== '' ? Number(minScoreFilter) : null;
    const maxVal = maxScoreFilter !== '' ? Number(maxScoreFilter) : null;

    return rankedSubmitted.filter((inv) => {
      if (q) {
        const matchesName =
          (inv.candidateName || '').toLowerCase().includes(q) ||
          (inv.candidateEmail || '').toLowerCase().includes(q) ||
          (inv.employeeId || '').toLowerCase().includes(q);
        if (!matchesName) return false;
      }
      const s = resolveNumericScore(inv);
      if (minVal !== null && !Number.isNaN(minVal) && (s === null || s < minVal)) {
        return false;
      }
      if (maxVal !== null && !Number.isNaN(maxVal) && (s === null || s > maxVal)) {
        return false;
      }
      return true;
    });
  }, [rankedSubmitted, nameQuery, minScoreFilter, maxScoreFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLeaderboard.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredLeaderboard.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSelectDrive = (drive) => {
    setSelectedDriveKey(drive.key);
    setNameQuery('');
    setMinScoreFilter('');
    setMaxScoreFilter('');
    setCurrentPage(1);
    setExpandedInviteId('');
    setThresholdScore(typeof drive.cutoffScore === 'number' ? drive.cutoffScore : 60);
    setResultsLocked(false);
    setLockedSelectedIds(new Set());
  };

  // Lock Results at Current Threshold -> pre-populate Next Phase shortlist with everyone >= threshold
  const handleLockResults = () => {
    const initialSet = new Set();
    rankedSubmitted.forEach((inv) => {
      const s = resolveNumericScore(inv);
      if (s !== null && s >= thresholdScore) {
        initialSet.add(String(inv._id || inv.id));
      }
    });
    setLockedSelectedIds(initialSet);
    setResultsLocked(true);
  };

  const handleAddToShortlist = (invId) => {
    setLockedSelectedIds((prev) => {
      const next = new Set(prev);
      next.add(String(invId));
      return next;
    });
  };

  const handleRemoveFromShortlist = (invId) => {
    setLockedSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(String(invId));
      return next;
    });
  };

  // Authenticated PDF View & Download (sends X-HR-Token header via api client)
  const handlePdfAction = async (inv, action = 'view') => {
    const invId = inv._id || inv.id;
    const actionKey = `${invId}:${action}`;
    setPdfActionId(actionKey);
    try {
      const rawUrl = inv.downloadUrl || (inv.reportFile ? `/api/reports/${encodeURIComponent(inv.reportFile)}` : '');
      if (!rawUrl) {
        alert('PDF scorecard is not available yet for this candidate.');
        return;
      }

      const apiPath = rawUrl.replace(/^\/api(?=\/)/i, '');
      const requestUrl = action === 'download' ? `${apiPath}?download=1` : apiPath;

      const res = await api.get(requestUrl, {
        responseType: 'blob',
      });

      const pdfBlob = new Blob([res.data], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(pdfBlob);

      if (action === 'download') {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = inv.reportFile || `${inv.candidateName || 'Candidate'}_Scorecard.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
      } else {
        const tab = window.open(blobUrl, '_blank', 'noopener,noreferrer');
        if (!tab) {
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = inv.reportFile || `${inv.candidateName || 'Candidate'}_Scorecard.pdf`;
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
        setTimeout(() => window.URL.revokeObjectURL(blobUrl), 120000);
      }
    } catch (err) {
      console.error('PDF report fetch failed:', err);
      let msg = 'Could not load PDF report.';
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text);
          msg = parsed.message || parsed.error || msg;
        } catch {
          // Ignore non-JSON error body
        }
      } else if (err.response?.data?.message || err.response?.data?.error) {
        msg = err.response.data.message || err.response.data.error;
      }
      alert(msg);
    } finally {
      setPdfActionId('');
    }
  };

  // Single-candidate override inside expanded drawer
  const handleDeclareSingleResult = async (invite) => {
    const invId = String(invite._id || invite.id);
    const mode = invite.mode || selectedDrive?.mode || 'hiring';
    const decisionOptions = MODE_DECISION_OPTIONS[mode] || MODE_DECISION_OPTIONS.hiring;
    const chosenDecision =
      draftDecisions[invId] ||
      (mode === 'assessment' && invite.hrDecision?.toLowerCase().startsWith('pass')
        ? 'Pass'
        : invite.hrDecision) ||
      suggestDecisionFromAi(mode, invite);

    const matchedOpt = decisionOptions.find((o) => o.value === chosenDecision);
    const workStatusDecision = matchedOpt?.workStatus || '';
    const remarks =
      draftRemarks[invId] !== undefined ? draftRemarks[invId] : invite.hrRemarks || '';

    const defaultHiringId =
      invite.promotedToCampaignId ||
      (hiringCampaigns[0] ? String(hiringCampaigns[0]._id || hiringCampaigns[0].id) : '');
    const selectedHiringId =
      mode === 'assessment' && chosenDecision === 'Pass'
        ? draftPromoteCampaign[invId] !== undefined
          ? draftPromoteCampaign[invId]
          : defaultHiringId
        : '';

    setSubmittingId(invId);
    try {
      const res = await declareCandidateResult(invId, {
        hrDecision: chosenDecision,
        workStatusDecision,
        hrRemarks: remarks,
        promoteToCampaignId: selectedHiringId,
      });
      const emailResult = res.data?.emailResult;
      const promotedInvite = res.data?.promotedInvite;
      setEditingDeclared((prev) => ({ ...prev, [invId]: false }));
      if (onRefresh) onRefresh();
      if (onShowToast) {
        if (promotedInvite) {
          onShowToast(
            `Passed ${invite.candidateName} & scheduled into "${promotedInvite.campaignTitle}" (Passcode ${promotedInvite.passcode}).`
          );
        } else {
          onShowToast(
            emailResult?.sent
              ? `Declared "${chosenDecision}" for ${invite.candidateName} — email sent.`
              : `Declared "${chosenDecision}" for ${invite.candidateName}.`
          );
        }
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to declare candidate result.');
    } finally {
      setSubmittingId('');
    }
  };

  if (isLoading) {
    return (
      <OmniCheckLoader
        size="sm"
        accent="emerald"
        label="LOADING SCHEDULED DRIVES & RANKINGS..."
        sublabel="Synchronizing drive titles, AI overall scores, and candidate submissions."
      />
    );
  }

  // =========================================================================
  // VIEW A: DRIVE / TEST TITLE PICKER (HR MUST SELECT A DRIVE TITLE FIRST)
  // =========================================================================
  if (!selectedDrive) {
    return (
      <div className="space-y-5">
        <div className="card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="eyebrow block mb-1">Step 01 • Select Test Drive Title</span>
            <h3 className="font-display text-xl font-extrabold text-[#141311]">
              Choose a Drive / Test Title to Review Ranked Scores
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Active roles are shown by default so you never get confused. Switch to <strong>Closed</strong> anytime to review or reopen completed roles.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
              {[
                { id: 'active', label: `Active (${activeDriveCount})` },
                { id: 'closed', label: `Closed (${closedDriveCount})` },
                { id: 'all', label: `All (${driveEntries.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDriveStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    driveStatusFilter === tab.id
                      ? 'bg-[#141311] text-white shadow-2xs'
                      : 'text-stone-600 hover:text-[#141311]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="btn-secondary px-3.5 py-2 text-xs cursor-pointer"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {visibleDriveEntries.length === 0 ? (
          <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2.5">
            <FiFolder className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="font-display text-sm font-bold text-[#141311]">
              {driveStatusFilter === 'closed'
                ? 'No Closed Roles / Drives Yet'
                : driveStatusFilter === 'active' && closedDriveCount > 0
                ? 'All Roles Are Currently Closed'
                : 'No Scheduled Drives Found Yet'}
            </p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              {driveStatusFilter === 'active' && closedDriveCount > 0
                ? `You have ${closedDriveCount} closed drive(s). Switch to the Closed filter above to review or reopen them.`
                : 'Launch a drive from Launch Drive first. Once candidates submit tests, select the drive title here.'}
            </p>
            {driveStatusFilter === 'active' && closedDriveCount > 0 && (
              <button
                type="button"
                onClick={() => setDriveStatusFilter('closed')}
                className="btn-secondary px-4 py-2 text-xs mx-auto cursor-pointer"
              >
                <FiArchive className="w-3.5 h-3.5" />
                <span>View Closed Drives ({closedDriveCount})</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleDriveEntries.map((drive) => {
              const mTheme = getClientModeTheme(drive.mode);
              const mColors = mTheme.colors || {};
              const isClosed = drive.status === 'Closed';
              const isUpdatingThis = updatingDriveStatusId === drive.key;
              return (
                <div
                  key={drive.key}
                  onClick={() => handleSelectDrive(drive)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectDrive(drive);
                    }
                  }}
                  className={`card p-5 text-left hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group space-y-4 ${
                    isClosed ? 'bg-[#FAF9F6]/85 border-stone-300' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                        >
                          <ModeIcon mode={drive.mode} className="w-3 h-3" />
                          <span>{mTheme.name}</span>
                        </span>
                        {isClosed && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200 border border-stone-300 font-mono text-[10px] font-bold text-stone-700 uppercase">
                            <FiArchive className="w-3 h-3" /> Closed
                          </span>
                        )}
                        {drive.topScore !== null && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
                            <FiTrendingUp className="w-3 h-3" /> Top: {drive.topScore}/100
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-lg font-extrabold text-[#141311] truncate group-hover:text-emerald-800 transition-colors">
                        {drive.title}
                      </h4>
                    </div>
                    <span className="h-9 w-9 rounded-xl bg-[#FAF9F6] group-hover:bg-emerald-50 border border-[#E7E4DC] group-hover:border-emerald-200 flex items-center justify-center text-stone-500 group-hover:text-emerald-700 shrink-0 transition-all">
                      <FiArrowRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E7E4DC]">
                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                      <div className="font-mono text-[9.5px] uppercase font-bold text-amber-900">
                        Awaiting HR
                      </div>
                      <div className="font-display text-lg font-extrabold text-amber-800">
                        {drive.awaitingHrCount}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                      <div className="font-mono text-[9.5px] uppercase font-bold text-emerald-900">
                        Declared
                      </div>
                      <div className="font-display text-lg font-extrabold text-emerald-800">
                        {drive.declaredCount}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                      <div className="font-mono text-[9.5px] uppercase font-bold text-stone-500">
                        Scheduled
                      </div>
                      <div className="font-display text-lg font-extrabold text-[#141311]">
                        {drive.totalCount}
                      </div>
                    </div>
                  </div>

                  {drive.isCampaign && (
                    <div className="pt-2 border-t border-[#E7E4DC] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-800 group-hover:underline">
                        Open Ranked Scoreboard →
                      </span>
                      <button
                        type="button"
                        disabled={isUpdatingThis}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleDriveStatus(drive, isClosed ? 'Active' : 'Closed');
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                          isClosed
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                            : 'bg-[#FAF9F6] hover:bg-stone-200/70 border-[#E7E4DC] text-stone-700'
                        }`}
                      >
                        {isClosed ? <FiUnlock className="w-3 h-3" /> : <FiArchive className="w-3 h-3" />}
                        <span>
                          {isUpdatingThis ? 'Saving...' : isClosed ? 'Reopen Role' : 'Close Role'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: SELECTED DRIVE — RANKED SCOREBOARD -> LOCKED SHORTLIST -> BULK SEND
  // =========================================================================
  const driveTheme = getClientModeTheme(selectedDrive.mode);
  const driveColors = driveTheme.colors || {};

  return (
    <div className="space-y-6">
      {/* Selected Drive Header & Switcher (Mode fixed by Drive — ZERO Mode Filter!) */}
      <div className="card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              setSelectedDriveKey('');
              setResultsLocked(false);
            }}
            className="btn-secondary px-3 py-2 text-xs shrink-0 cursor-pointer"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
            <span>All Drives</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-extrabold text-[#141311] truncate">
                {selectedDrive.title}
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${driveColors.badgeBg} ${driveColors.badgeText} ${driveColors.badgeBorder}`}
              >
                <ModeIcon mode={selectedDrive.mode} className="w-3 h-3" />
                <span>{driveTheme.name}</span>
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Ranked top scorer to bottom • Set a threshold cutoff, lock results, add/remove candidates, and send bulk emails.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedDrive.key}
            onChange={(e) => {
              const target = driveEntries.find((d) => d.key === e.target.value);
              if (target) handleSelectDrive(target);
            }}
            className="field py-2 text-xs w-auto min-w-[200px] bg-white font-semibold cursor-pointer"
          >
            {driveEntries.map((d) => (
              <option key={d.key} value={d.key}>
                {d.title} ({d.submittedCount} submitted){d.status === 'Closed' ? ' [Closed]' : ''}
              </option>
            ))}
          </select>

          {selectedDrive.isCampaign && (
            <button
              type="button"
              disabled={updatingDriveStatusId === selectedDrive.key}
              onClick={() =>
                handleToggleDriveStatus(
                  selectedDrive,
                  selectedDrive.status === 'Closed' ? 'Active' : 'Closed'
                )
              }
              className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                selectedDrive.status === 'Closed'
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-[#FAF9F6] hover:bg-stone-200/70 text-stone-700 border-[#E7E4DC]'
              }`}
              title={
                selectedDrive.status === 'Closed'
                  ? 'Reopen this role/drive'
                  : 'Close this role so it stays hidden from Active drives'
              }
            >
              {selectedDrive.status === 'Closed' ? (
                <FiUnlock className="w-3.5 h-3.5" />
              ) : (
                <FiArchive className="w-3.5 h-3.5" />
              )}
              <span>
                {updatingDriveStatusId === selectedDrive.key
                  ? 'Updating...'
                  : selectedDrive.status === 'Closed'
                  ? 'Reopen Role'
                  : 'Close Role'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 text-stone-600 border border-[#E7E4DC] cursor-pointer"
            title="Refresh Drive Results"
          >
            <FiRefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Drive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-bold">
              Awaiting HR Review
            </div>
            <div className="font-display text-2xl font-extrabold text-amber-700 mt-0.5">
              {pendingReviewCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
            <FiClock className="w-5 h-5" />
          </div>
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-bold">
              Declared &amp; Emailed
            </div>
            <div className="font-display text-2xl font-extrabold text-emerald-700 mt-0.5">
              {declaredCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <FiUserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-bold">
              Top / Avg AI Score
            </div>
            <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
              {driveScoreStats.top !== null ? `${driveScoreStats.top}` : '—'}
              <span className="text-xs font-mono font-semibold text-stone-400">
                {driveScoreStats.avg !== null ? ` / avg ${driveScoreStats.avg}` : ' / 100'}
              </span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <FiTrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-bold">
              Submitted / Scheduled
            </div>
            <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
              {rankedSubmitted.length}{' '}
              <span className="text-sm font-mono font-semibold text-stone-400">
                / {driveInvites.length}
              </span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311] flex items-center justify-center">
            <FiFileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* LOCKED WORKSPACE vs MAIN RANKED SCOREBOARD WITH THRESHOLD CUTOFF      */}
      {/* ===================================================================== */}
      {resultsLocked ? (
        <BulkShortlistWorkspace
          key={selectedDrive.key}
          selectedDrive={selectedDrive}
          rankedSubmitted={rankedSubmitted}
          thresholdScore={thresholdScore}
          selectedIdSet={lockedSelectedIds}
          onAddCandidate={handleAddToShortlist}
          onRemoveCandidate={handleRemoveFromShortlist}
          onUnlock={() => setResultsLocked(false)}
          hiringCampaigns={hiringCampaigns}
          resolveNumericScore={resolveNumericScore}
          getScoreBadgeStyle={getScoreBadgeStyle}
          onViewPdf={handlePdfAction}
          onDispatchComplete={onRefresh}
          onShowToast={onShowToast}
          onToggleDriveStatus={handleToggleDriveStatus}
          isUpdatingDriveStatus={updatingDriveStatusId === selectedDrive.key}
        />
      ) : (
        <>
          {/* THRESHOLD SCORE CUTOFF & LOCK RESULTS BAR */}
          <div className="card p-5 border-2 border-emerald-200 bg-gradient-to-r from-white via-[#FAF9F6] to-emerald-50/40 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  BULK SHORTLIST CUTOFF • SCALES TO 10,000+ CANDIDATES
                </span>
                <h4 className="font-display text-base sm:text-lg font-extrabold text-[#141311]">
                  Set Threshold Score &amp; Lock Results for Next Phase
                </h4>
                <p className="text-xs text-stone-600">
                  Choose a minimum score cutoff, lock the results, manually add/delete anyone (even below threshold), and send all emails in one click.
                </p>
              </div>

              <button
                type="button"
                disabled={rankedSubmitted.length === 0}
                onClick={handleLockResults}
                className="btn-primary btn-primary-shimmer px-6 py-3 text-xs font-bold shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FiLock className="w-4 h-4" />
                <span>Lock Results at ≥ {thresholdScore} / 100 →</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-3 border-t border-[#E7E4DC]">
              <div className="md:col-span-6 flex items-center gap-3">
                <label className="font-mono text-[11px] font-bold uppercase text-stone-600 shrink-0">
                  Threshold:
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={thresholdScore}
                  onChange={(e) => setThresholdScore(Number(e.target.value))}
                  className="flex-1 accent-emerald-700 cursor-pointer"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={thresholdScore}
                  onChange={(e) => {
                    const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                    setThresholdScore(val);
                  }}
                  className="field py-1.5 px-2.5 w-20 text-center font-mono text-sm font-extrabold bg-white"
                />
              </div>

              <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 font-mono text-xs font-extrabold text-emerald-900">
                  <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{thresholdPreview.above} Qualified (≥ {thresholdScore})</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 font-mono text-xs font-bold text-rose-800">
                  <span>{thresholdPreview.below} Below Cutoff (&lt; {thresholdScore})</span>
                </span>
              </div>
            </div>
          </div>

          {/* CLEAN MAIN SCORE FILTER BAR: STRICTLY NAME & SCORE ONLY */}
          <div className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <FiSearch className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => {
                  setNameQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter by candidate name..."
                className="field pl-8 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#FAF9F6] border border-[#E7E4DC] rounded-xl px-2.5 py-1.5">
                <span className="font-mono text-[10px] font-bold uppercase text-stone-500">
                  Score:
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={minScoreFilter}
                  onChange={(e) => {
                    setMinScoreFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Min"
                  className="w-14 bg-white border border-[#E7E4DC] rounded-lg px-2 py-1 text-xs font-mono text-center"
                />
                <span className="text-stone-400 text-xs">–</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={maxScoreFilter}
                  onChange={(e) => {
                    setMaxScoreFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Max"
                  className="w-14 bg-white border border-[#E7E4DC] rounded-lg px-2 py-1 text-xs font-mono text-center"
                />
              </div>

              {(nameQuery || minScoreFilter !== '' || maxScoreFilter !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setNameQuery('');
                    setMinScoreFilter('');
                    setMaxScoreFilter('');
                    setCurrentPage(1);
                  }}
                  className="btn-secondary px-3 py-2 text-xs cursor-pointer"
                >
                  Clear
                </button>
              )}

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="field py-2 text-xs w-auto bg-white font-mono cursor-pointer"
                title="Rows per page"
              >
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </select>
            </div>
          </div>

          {/* HIGH-DENSITY PAGINATED RANKED LEADERBOARD TABLE */}
          {rankedSubmitted.length === 0 ? (
            <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
              <FiAward className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="font-display text-sm font-bold text-[#141311]">
                No Completed Submissions Yet in &ldquo;{selectedDrive.title}&rdquo;
              </p>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                As candidates submit their assessment ({driveInvites.length} scheduled), they will rank automatically here from #1 top scorer to bottom.
              </p>
            </div>
          ) : filteredLeaderboard.length === 0 ? (
            <div className="card p-10 text-center border-dashed border-2 border-[#D6D1C4] text-xs text-stone-500">
              No candidates match that name/score filter.
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-stone-700">
                  <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10.5px] border-b border-[#E7E4DC]">
                    <tr>
                      <th className="px-4 py-3 w-16">Rank</th>
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Overall Score</th>
                      <th className="px-4 py-3">Cutoff (≥ {thresholdScore})</th>
                      <th className="px-4 py-3">HR Status</th>
                      <th className="px-4 py-3 text-right">PDF &amp; Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E4DC]">
                    {visibleRows.map((inv) => {
                      const invId = String(inv._id || inv.id);
                      const score = resolveNumericScore(inv);
                      const meetsCutoff = score !== null && score >= thresholdScore;
                      const isExpanded = expandedInviteId === invId;
                      const mode = inv.mode || selectedDrive.mode || 'hiring';
                      const decisionOptions = MODE_DECISION_OPTIONS[mode] || MODE_DECISION_OPTIONS.hiring;
                      const normalizedExistingDecision =
                        mode === 'assessment' && inv.hrDecision?.toLowerCase().startsWith('pass')
                          ? 'Pass'
                          : inv.hrDecision;
                      const selectedDecision =
                        draftDecisions[invId] ||
                        normalizedExistingDecision ||
                        suggestDecisionFromAi(mode, inv);
                      const currentRemarks =
                        draftRemarks[invId] !== undefined ? draftRemarks[invId] : inv.hrRemarks || '';
                      const isDeclared = inv.status === 'Result Declared' && !editingDeclared[invId];
                      const hasPdf = Boolean(inv.downloadUrl || inv.reportFile);
                      const isViewingPdf = pdfActionId === `${invId}:view`;
                      const isDownloadingPdf = pdfActionId === `${invId}:download`;

                      const defaultHiringId =
                        inv.promotedToCampaignId ||
                        (hiringCampaigns[0]
                          ? String(hiringCampaigns[0]._id || hiringCampaigns[0].id)
                          : '');
                      const chosenHiringId =
                        draftPromoteCampaign[invId] !== undefined
                          ? draftPromoteCampaign[invId]
                          : defaultHiringId;

                      return (
                        <React.Fragment key={invId}>
                          <tr className="hover:bg-[#FAF9F6]/70 transition-colors">
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg border font-mono text-xs font-extrabold ${getRankBadgeStyle(
                                  inv._rank
                                )}`}
                              >
                                #{inv._rank}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-[#141311]">{inv.candidateName}</div>
                              <div className="text-[11px] text-stone-500 font-mono">
                                {inv.candidateEmail}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#141311]">{inv.role}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${getScoreBadgeStyle(
                                    score
                                  )}`}
                                >
                                  {score !== null ? `${score}/100` : 'N/A'}
                                </span>
                                {inv.codingMcqScore && (
                                  <span className="font-mono text-[10px] text-stone-500 hidden xl:inline">
                                    MCQ: {inv.codingMcqScore}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 font-mono text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                                  meetsCutoff
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {meetsCutoff ? 'Qualifies' : 'Below Cutoff'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {inv.status === 'Result Declared' ? (
                                <div className="space-y-0.5">
                                  <span
                                    className={`inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                      /\bfail\b|not selected|not qualified|cannot continue|laid off|separat|do not/i.test(
                                        inv.hrDecision || ''
                                      )
                                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                                        : /hold|waitlist|redeploy|reassign|coaching|pip|review/i.test(
                                            inv.hrDecision || ''
                                          )
                                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    }`}
                                  >
                                    {inv.hrDecision}
                                  </span>
                                  {inv.promotedToCampaignTitle && (
                                    <div className="text-[10px] text-teal-800 font-semibold">
                                      → {inv.promotedToCampaignTitle}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                  Awaiting HR
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                {hasPdf && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isViewingPdf || isDownloadingPdf}
                                      onClick={() => handlePdfAction(inv, 'view')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-emerald-800 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                                      title="View PDF Report"
                                    >
                                      <FiEye className="w-3.5 h-3.5" />
                                      <span className="hidden sm:inline">PDF</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isViewingPdf || isDownloadingPdf}
                                      onClick={() => handlePdfAction(inv, 'download')}
                                      className="p-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-700 cursor-pointer disabled:opacity-50"
                                      title="Download PDF"
                                    >
                                      <FiDownload className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setExpandedInviteId(isExpanded ? '' : invId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311] text-[11px] font-bold cursor-pointer"
                                >
                                  <span>Details</span>
                                  {isExpanded ? (
                                    <FiChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <FiChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Expandable Detailed AI Breakdown + Single-Candidate Override Drawer */}
                          {isExpanded && (
                            <tr className="bg-[#FAF9F6]/90">
                              <td colSpan={7} className="p-4 sm:p-5">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                                  {/* Left: AI Summary, Metrics & Profile Details */}
                                  <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E7E4DC] space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-mono text-[10px] font-bold uppercase text-stone-500">
                                        AI VERDICT &amp; BREAKDOWN
                                      </span>
                                      <span className="text-xs font-bold text-[#141311]">
                                        {inv.aiDecision || 'Evaluated'}
                                      </span>
                                    </div>
                                    {inv.scoreSummary && (
                                      <p className="text-xs text-stone-700 leading-relaxed">
                                        {inv.scoreSummary}
                                      </p>
                                    )}
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                      {typeof inv.integrityScore === 'number' && (
                                        <div className="p-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                                          <div className="font-mono text-[9.5px] uppercase text-stone-500">
                                            Integrity
                                          </div>
                                          <div className="font-mono text-xs font-extrabold text-[#141311]">
                                            {inv.integrityScore}% ({inv.proctoringStatus || 'Clean'})
                                          </div>
                                        </div>
                                      )}
                                      {inv.codingMcqScore && (
                                        <div className="p-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                                          <div className="font-mono text-[9.5px] uppercase text-stone-500">
                                            Coding MCQs
                                          </div>
                                          <div className="font-mono text-xs font-extrabold text-[#141311]">
                                            {inv.codingMcqScore}
                                          </div>
                                        </div>
                                      )}
                                      {inv.scoreBreakdown &&
                                        Object.entries(inv.scoreBreakdown).map(([k, v]) => (
                                          <div
                                            key={k}
                                            className="p-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]"
                                          >
                                            <div className="font-mono text-[9.5px] uppercase text-stone-500 truncate">
                                              {k}
                                            </div>
                                            <div className="font-mono text-xs font-extrabold text-[#141311]">
                                              {String(v)}
                                            </div>
                                          </div>
                                        ))}
                                    </div>
                                    {inv.profileDetails &&
                                      typeof inv.profileDetails === 'object' &&
                                      Object.keys(inv.profileDetails).filter(
                                        (k) => !['mode', 'submittedAt'].includes(k) && inv.profileDetails[k]
                                      ).length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E7E4DC]">
                                          {Object.entries(inv.profileDetails)
                                            .filter(
                                              ([k, v]) =>
                                                !['mode', 'submittedAt'].includes(k) &&
                                                String(v || '').trim()
                                            )
                                            .map(([k, v]) => (
                                              <span
                                                key={k}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] text-[10.5px]"
                                              >
                                                <span className="font-mono text-stone-500">{k}:</span>
                                                <strong className="text-[#141311]">{String(v)}</strong>
                                              </span>
                                            ))}
                                        </div>
                                      )}
                                  </div>

                                  {/* Right: Single-Candidate Individual Declaration */}
                                  <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E7E4DC] space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                                        INDIVIDUAL DECISION OVERRIDE
                                      </span>
                                      {isDeclared && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setEditingDeclared((prev) => ({ ...prev, [invId]: true }))
                                          }
                                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-[#141311] cursor-pointer"
                                        >
                                          <FiEdit3 className="w-3 h-3" /> Edit / Resend
                                        </button>
                                      )}
                                    </div>

                                    {isDeclared ? (
                                      <div className="space-y-2">
                                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                                          <div>
                                            <div className="font-bold text-[#141311] text-sm">
                                              {inv.hrDecision}
                                            </div>
                                            {inv.promotedToCampaignTitle && (
                                              <div className="text-[11px] text-teal-900 font-semibold mt-0.5">
                                                Hiring Drive: {inv.promotedToCampaignTitle}{' '}
                                                {inv.promotedPasscode ? `(${inv.promotedPasscode})` : ''}
                                              </div>
                                            )}
                                          </div>
                                          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-800">
                                            {inv.resultEmailSent ? 'EMAILED' : 'SAVED'}
                                          </span>
                                        </div>
                                        {inv.hrRemarks && (
                                          <p className="text-xs text-stone-600">
                                            <strong>Remarks:</strong> {inv.hrRemarks}
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="space-y-3">
                                        <div
                                          className={`grid grid-cols-1 ${
                                            decisionOptions.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                                          } gap-2`}
                                        >
                                          {decisionOptions.map((opt) => (
                                            <button
                                              key={opt.value}
                                              type="button"
                                              onClick={() =>
                                                setDraftDecisions((prev) => ({
                                                  ...prev,
                                                  [invId]: opt.value,
                                                }))
                                              }
                                              className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                                selectedDecision === opt.value ? opt.tone : opt.idle
                                              }`}
                                            >
                                              {opt.label}
                                            </button>
                                          ))}
                                        </div>

                                        {mode === 'assessment' &&
                                          selectedDecision === 'Pass' &&
                                          hiringCampaigns.length > 0 && (
                                            <div className="flex items-center gap-2">
                                              <FiBriefcase className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                              <select
                                                value={chosenHiringId}
                                                onChange={(e) =>
                                                  setDraftPromoteCampaign((prev) => ({
                                                    ...prev,
                                                    [invId]: e.target.value,
                                                  }))
                                                }
                                                className="field py-1.5 text-xs bg-[#FAF9F6] font-semibold cursor-pointer"
                                              >
                                                {hiringCampaigns.map((hc) => (
                                                  <option
                                                    key={String(hc._id || hc.id)}
                                                    value={String(hc._id || hc.id)}
                                                  >
                                                    Advance to: {hc.title}
                                                  </option>
                                                ))}
                                                <option value="">Pass Only</option>
                                              </select>
                                            </div>
                                          )}

                                        <textarea
                                          rows={2}
                                          value={currentRemarks}
                                          onChange={(e) =>
                                            setDraftRemarks((prev) => ({
                                              ...prev,
                                              [invId]: e.target.value,
                                            }))
                                          }
                                          placeholder="Optional HR remarks included in candidate email..."
                                          className="field py-1.5 text-xs"
                                        />

                                        <button
                                          type="button"
                                          disabled={submittingId === invId}
                                          onClick={() => handleDeclareSingleResult(inv)}
                                          className="btn-primary w-full py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
                                        >
                                          {submittingId === invId ? (
                                            <OmniCheckMiniLoader size={13} label="Sending..." />
                                          ) : (
                                            <>
                                              <FiSend className="w-3.5 h-3.5" />
                                              <span>Declare &amp; Email {inv.candidateName}</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer (Built for 10,000 Candidates) */}
              {totalPages > 1 && (
                <div className="px-4 py-3 bg-[#FAF9F6] border-t border-[#E7E4DC] flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
                  <span className="font-mono text-[11px]">
                    Showing {(safePage - 1) * pageSize + 1}–
                    {Math.min(safePage * pageSize, filteredLeaderboard.length)} of{' '}
                    <strong>{filteredLeaderboard.length}</strong> ranked candidates
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40 cursor-pointer"
                    >
                      <FiChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <span className="font-mono text-xs font-bold px-2">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40 cursor-pointer"
                    >
                      Next <FiChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
