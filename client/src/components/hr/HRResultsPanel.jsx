import React, { useMemo, useState } from 'react';
import api, { declareCandidateResult } from '../../services/api';
import { getClientModeTheme } from '../../data/modeThemes';
import ModeIcon from '../ui/ModeIcon';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../brand/OmniCheckBrand';
import {
  FiCheckCircle,
  FiFileText,
  FiEye,
  FiDownload,
  FiSearch,
  FiRefreshCw,
  FiSend,
  FiAlertCircle,
  FiAward,
  FiUserCheck,
  FiClock,
  FiEdit3,
  FiArrowLeft,
  FiArrowRight,
  FiFolder,
  FiTrendingUp,
  FiBriefcase,
} from 'react-icons/fi';

// Mode-Accurate Full-Cycle HR Decision Options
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
  if (rank === 1) return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-xs';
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
  // Retention mode
  if (/do not retain|flag for review|cannot continue|exit|separation/i.test(ai) || (score !== null && score < 45)) {
    return 'Cannot Continue Working — Separation Initiated';
  }
  if (/intervention|hold|flight risk/i.test(ai) || (score !== null && score < 65)) {
    return 'Can Continue Working — Growth & Support Plan';
  }
  return options[0].value;
}

function getRemarksPlaceholder(mode, selectedDecision) {
  const dec = String(selectedDecision || '').toLowerCase();
  if (mode === 'assessment') {
    if (dec.startsWith('fail')) {
      return 'e.g. Thank you for participating. Focus on core backend problem solving and apply again in future drives.';
    }
    return 'e.g. Congratulations on passing! Please complete the scheduled Hiring Assessment within 48 hours.';
  }
  if (mode === 'hiring') {
    if (dec.includes('fail')) {
      return 'e.g. Thank you for interviewing with us. We encourage you to re-apply for upcoming roles.';
    }
    return 'e.g. Congratulations! HR will share your offer details and onboarding timeline shortly.';
  }
  if (mode === 'layoff') {
    if (dec.includes('cannot continue') || dec.includes('laid off')) {
      return 'e.g. People Operations will schedule a 1-on-1 call today to walk through severance and transition support.';
    }
    if (dec.includes('reassigned')) {
      return 'e.g. You will transition to the Platform Reliability team starting next Monday — manager intro scheduled.';
    }
    return 'e.g. Your current position is confirmed retained. Thank you for your critical ownership and contributions.';
  }
  if (dec.includes('cannot continue') || dec.includes('separation')) {
    return 'e.g. HR will reach out today regarding formal separation steps, notice period, and exit handover.';
  }
  return 'e.g. Confirmed continuing in your role — scheduling a growth, workload balance, and career check-in next week.';
}

export default function HRResultsPanel({
  invites = [],
  campaigns = [],
  isLoading = false,
  onRefresh,
  onShowToast,
}) {
  // HR MUST pick a scheduled Drive Title first — never dump all drives mixed together by default
  const [selectedDriveKey, setSelectedDriveKey] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending_hr');
  const [searchQuery, setSearchQuery] = useState('');

  // Per-invite HR decision, promotion target (for Assessment Pass -> Existing Hiring Drive), & remarks
  const [draftDecisions, setDraftDecisions] = useState({});
  const [draftPromoteCampaign, setDraftPromoteCampaign] = useState({});
  const [draftPromoteRole, setDraftPromoteRole] = useState({});
  const [draftRemarks, setDraftRemarks] = useState({});
  const [editingDeclared, setEditingDeclared] = useState({});
  const [submittingId, setSubmittingId] = useState('');
  const [pdfActionId, setPdfActionId] = useState('');

  const activeInvites = useMemo(
    () => (invites || []).filter((inv) => inv.status !== 'Revoked'),
    [invites]
  );

  // Existing scheduled Hiring Mode drives available for full-cycle Assessment Pass -> Hiring promotion
  const hiringCampaigns = useMemo(
    () =>
      (campaigns || [])
        .filter((c) => String(c.mode || '').toLowerCase() === 'hiring' && c.status !== 'Archived')
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [campaigns]
  );

  // Build unified list of Drives with per-drive counts & top score
  const driveEntries = useMemo(() => {
    const map = new Map();

    (campaigns || []).forEach((c) => {
      const id = String(c._id || c.id);
      map.set(id, {
        key: id,
        title: c.title || 'Untitled Drive',
        mode: c.mode || 'hiring',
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
            title: inv.campaignTitle || 'Direct Scheduled Tests',
            mode: inv.mode || 'hiring',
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

  const rankByInviteId = useMemo(() => {
    const m = new Map();
    rankedSubmitted.forEach((inv) => {
      m.set(String(inv._id || inv.id), inv._rank);
    });
    return m;
  }, [rankedSubmitted]);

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

  const filteredInvites = useMemo(() => {
    let base;
    if (statusFilter === 'pending_hr') {
      base = rankedSubmitted.filter((i) => i.status !== 'Result Declared');
    } else if (statusFilter === 'declared') {
      base = rankedSubmitted.filter((i) => i.status === 'Result Declared');
    } else if (statusFilter === 'all_invites') {
      const unsubmitted = driveInvites.filter((inv) => !rankByInviteId.has(String(inv._id || inv.id)));
      base = [...rankedSubmitted, ...unsubmitted];
    } else {
      base = rankedSubmitted;
    }

    const q = searchQuery.toLowerCase().trim();
    if (!q) return base;

    return base.filter((inv) => {
      return (
        (inv.candidateName || '').toLowerCase().includes(q) ||
        (inv.candidateEmail || '').toLowerCase().includes(q) ||
        (inv.role || '').toLowerCase().includes(q) ||
        (inv.aiDecision || '').toLowerCase().includes(q) ||
        (inv.hrDecision || '').toLowerCase().includes(q)
      );
    });
  }, [driveInvites, rankedSubmitted, rankByInviteId, statusFilter, searchQuery]);

  const handleSelectDrive = (drive) => {
    setSelectedDriveKey(drive.key);
    setSearchQuery('');
    if (drive.awaitingHrCount > 0) {
      setStatusFilter('pending_hr');
    } else if (drive.submittedCount > 0) {
      setStatusFilter('reviewable');
    } else {
      setStatusFilter('all_invites');
    }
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

  const handleDeclareResult = async (invite) => {
    const invId = invite._id || invite.id;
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

    // For Assessment Mode + Pass: include selected existing Hiring Drive for automatic full-cycle scheduling
    const defaultHiringId =
      invite.promotedToCampaignId ||
      (hiringCampaigns[0] ? String(hiringCampaigns[0]._id || hiringCampaigns[0].id) : '');
    const selectedHiringId =
      mode === 'assessment' && chosenDecision === 'Pass'
        ? draftPromoteCampaign[invId] !== undefined
          ? draftPromoteCampaign[invId]
          : defaultHiringId
        : '';

    const targetHiringCampaign = hiringCampaigns.find(
      (c) => String(c._id || c.id) === selectedHiringId
    );
    const promoteRole =
      selectedHiringId && targetHiringCampaign
        ? draftPromoteRole[invId] ||
          (Array.isArray(targetHiringCampaign.roles) &&
          targetHiringCampaign.roles.includes(invite.role)
            ? invite.role
            : targetHiringCampaign.roles?.[0] || invite.role)
        : '';

    setSubmittingId(invId);
    try {
      const res = await declareCandidateResult(invId, {
        hrDecision: chosenDecision,
        workStatusDecision,
        hrRemarks: remarks,
        promoteToCampaignId: selectedHiringId,
        promoteRole,
      });
      const emailResult = res.data?.emailResult;
      const promotedInvite = res.data?.promotedInvite;
      setEditingDeclared((prev) => ({ ...prev, [invId]: false }));
      if (onRefresh) onRefresh();
      if (onShowToast) {
        if (promotedInvite) {
          onShowToast(
            emailResult?.sent
              ? `Passed ${invite.candidateName} & scheduled into "${promotedInvite.campaignTitle}" (Passcode ${promotedInvite.passcode}) — email sent!`
              : `Passed ${invite.candidateName} & scheduled into "${promotedInvite.campaignTitle}" (Passcode ${promotedInvite.passcode}).`
          );
        } else {
          onShowToast(
            emailResult?.sent
              ? `Declared "${chosenDecision}" for ${invite.candidateName} — email sent to ${invite.candidateEmail}.`
              : `Declared "${chosenDecision}" for ${invite.candidateName} (${emailResult?.reason || 'configure SMTP to auto-email'}).`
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
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="eyebrow block mb-1">Step 01 • Select Test Drive Title</span>
            <h3 className="font-display text-xl font-extrabold text-[#141311]">
              Choose a Drive / Test Title to Review Ranked Scores
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Select a scheduled drive below to view candidates ranked from highest AI score to lowest, inspect PDFs, advance Assessment passers into Hiring drives, or declare final employee status.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="btn-secondary px-3.5 py-2 text-xs self-start sm:self-center cursor-pointer"
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Drives</span>
          </button>
        </div>

        {driveEntries.length === 0 ? (
          <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
            <FiFolder className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="font-display text-sm font-bold text-[#141311]">
              No Scheduled Drives Found Yet
            </p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Launch a drive from <strong>Launch Drive</strong> first. Once candidates submit tests, select the drive title here to review ranked scores and declare results.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {driveEntries.map((drive) => {
              const mTheme = getClientModeTheme(drive.mode);
              const mColors = mTheme.colors || {};
              return (
                <button
                  key={drive.key}
                  type="button"
                  onClick={() => handleSelectDrive(drive)}
                  className="card p-5 text-left hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group space-y-4"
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
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: SELECTED DRIVE RANKED SCOREBOARD & FULL-CYCLE HR WORKFLOW
  // =========================================================================
  const driveTheme = getClientModeTheme(selectedDrive.mode);
  const driveColors = driveTheme.colors || {};

  return (
    <div className="space-y-6">
      {/* Selected Drive Header & Drive Switcher (NO Mode Filter — mode is fixed by the Drive) */}
      <div className="card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedDriveKey('')}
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
              Candidates ranked automatically from <strong>#1 Top Scorer to Bottom</strong> by AI Overall Score (0–100).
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
                {d.title} ({d.awaitingHrCount} awaiting)
              </option>
            ))}
          </select>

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

      {/* Drive-Scoped KPI & Leaderboard Summary Strip */}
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

      {/* Status Filter Tabs & Candidate Search (NO Mode filter!) */}
      <div className="card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'pending_hr', label: `Awaiting HR Review (${pendingReviewCount})` },
            { id: 'reviewable', label: `Ranked Leaderboard (${rankedSubmitted.length})` },
            { id: 'declared', label: `Declared (${declaredCount})` },
            { id: 'all_invites', label: `All Scheduled (${driveInvites.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#141311] text-white border-[#141311]'
                  : 'bg-[#FAF9F6] text-stone-600 hover:text-[#141311] border-[#E7E4DC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <FiSearch className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate, role, verdict..."
            className="field pl-8 py-2 text-xs"
          />
        </div>
      </div>

      {/* Ranked Candidate Cards & Full-Cycle Workflow Controls */}
      {filteredInvites.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
          <FiAward className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="font-display text-sm font-bold text-[#141311]">
            {statusFilter === 'pending_hr'
              ? `No Candidates Awaiting HR Review in "${selectedDrive.title}"`
              : `No Matching Candidates in "${selectedDrive.title}"`}
          </p>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {statusFilter === 'pending_hr' && driveInvites.length > 0
              ? 'Switch to "Ranked Leaderboard", "Declared", or "All Scheduled" above to view all candidates.'
              : 'Once candidates submit this drive, they appear here ranked from highest AI score to lowest.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInvites.map((inv) => {
            const invId = String(inv._id || inv.id);
            const rank = rankByInviteId.get(invId) || null;
            const overallScore = resolveNumericScore(inv);
            const aiPassFail =
              inv.aiPassFail || (overallScore !== null ? (overallScore >= 60 ? 'Pass' : 'Fail') : '');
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
            const hasSubmitted =
              inv.status === 'Completed' || inv.status === 'Result Declared' || Boolean(inv.aiDecision);
            const aiText = inv.aiDecision || 'Awaiting Submission';
            const isAiNegative =
              /do not|separation|pip|redundant|flag for review|not selected|not qualified|high attrition|\bfail\b/i.test(
                aiText
              ) || aiPassFail === 'Fail';
            const isAiPositive = !isAiNegative && hasSubmitted;
            const hasPdf = Boolean(inv.downloadUrl || inv.reportFile);
            const isViewingPdf = pdfActionId === `${invId}:view`;
            const isDownloadingPdf = pdfActionId === `${invId}:download`;

            // Assessment Pass -> Existing Hiring Drive selector values
            const defaultHiringId =
              inv.promotedToCampaignId ||
              (hiringCampaigns[0] ? String(hiringCampaigns[0]._id || hiringCampaigns[0].id) : '');
            const chosenHiringId =
              draftPromoteCampaign[invId] !== undefined
                ? draftPromoteCampaign[invId]
                : defaultHiringId;
            const chosenHiringCampaign = hiringCampaigns.find(
              (c) => String(c._id || c.id) === chosenHiringId
            );
            const chosenHiringRoles = Array.isArray(chosenHiringCampaign?.roles)
              ? chosenHiringCampaign.roles
              : [];
            const chosenHiringRole =
              draftPromoteRole[invId] ||
              (chosenHiringRoles.includes(inv.role) ? inv.role : chosenHiringRoles[0] || inv.role);

            const isAssessmentPass = mode === 'assessment' && selectedDecision === 'Pass';

            return (
              <div key={invId} className="card p-5 sm:p-6 space-y-5 shadow-soft">
                {/* Card Header with Rank Badge & Overall Score Pill */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-[#E7E4DC]">
                  <div className="flex items-start gap-3 min-w-0">
                    {rank !== null && (
                      <div
                        className={`h-11 w-11 rounded-2xl border flex flex-col items-center justify-center shrink-0 font-mono ${getRankBadgeStyle(
                          rank
                        )}`}
                        title={`Rank #${rank} in ${selectedDrive.title}`}
                      >
                        <span className="text-[9px] uppercase leading-none opacity-80">Rank</span>
                        <span className="text-sm font-extrabold leading-tight">#{rank}</span>
                      </div>
                    )}

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-extrabold text-[#141311]">
                          {inv.candidateName}
                        </h3>
                        {overallScore !== null && (
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${getScoreBadgeStyle(
                              overallScore
                            )}`}
                          >
                            <span>Score: {overallScore}/100</span>
                            {aiPassFail && (
                              <span className="text-[10px] uppercase opacity-80">
                                • AI {aiPassFail}
                              </span>
                            )}
                          </span>
                        )}
                        <span
                          className={`font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                            inv.status === 'Result Declared'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : inv.status === 'Completed'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-[#FAF9F6] text-stone-500 border-[#E7E4DC]'
                          }`}
                        >
                          {inv.status}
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
                        <span className="font-semibold text-[#141311]">{inv.role}</span>
                        {inv.employeeId && (
                          <>
                            <span>•</span>
                            <span className="font-mono">{inv.employeeId}</span>
                          </>
                        )}
                      </div>

                      {inv.profileDetails &&
                        typeof inv.profileDetails === 'object' &&
                        Object.keys(inv.profileDetails).filter(
                          (k) => !['mode', 'submittedAt'].includes(k) && inv.profileDetails[k]
                        ).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {Object.entries(inv.profileDetails)
                              .filter(
                                ([k, v]) =>
                                  !['mode', 'submittedAt'].includes(k) && String(v || '').trim()
                              )
                              .slice(0, 6)
                              .map(([k, v]) => (
                                <span
                                  key={k}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] text-[10.5px] text-stone-600"
                                >
                                  <span className="font-mono font-semibold text-stone-500">
                                    {k}:
                                  </span>
                                  <span className="font-semibold text-[#141311] max-w-[200px] truncate">
                                    {String(v)}
                                  </span>
                                </span>
                              ))}
                          </div>
                        )}
                    </div>
                  </div>

                  {hasPdf && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isViewingPdf || isDownloadingPdf}
                        onClick={() => handlePdfAction(inv, 'view')}
                        className="btn-secondary px-3 py-2 text-xs cursor-pointer disabled:opacity-50"
                      >
                        {isViewingPdf ? (
                          <OmniCheckMiniLoader size={13} label="Opening PDF..." />
                        ) : (
                          <>
                            <FiEye className="w-3.5 h-3.5 text-emerald-700" />
                            <span>View PDF Report</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isViewingPdf || isDownloadingPdf}
                        onClick={() => handlePdfAction(inv, 'download')}
                        className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-700 cursor-pointer disabled:opacity-50"
                        title="Download PDF Report"
                      >
                        <FiDownload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Body: Left = AI Score Analysis | Right = Full-Cycle HR Action & Email Workflow */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* AI Score Analysis */}
                  <div className="lg:col-span-6 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                        AI SCORE ANALYSIS &amp; VERDICT
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          !hasSubmitted
                            ? 'bg-white text-stone-500 border-[#E7E4DC]'
                            : isAiNegative
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : isAiPositive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        AI Verdict: {aiText}
                      </span>
                    </div>

                    {hasSubmitted ? (
                      <>
                        {overallScore !== null && (
                          <div className="p-3 rounded-xl bg-white border border-[#E7E4DC] space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className="text-stone-500 uppercase font-bold text-[10px]">
                                Overall AI Performance Score
                              </span>
                              <span className="font-extrabold text-[#141311]">
                                {overallScore} / 100
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-[#E7E4DC] overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  overallScore >= 75
                                    ? 'bg-emerald-600'
                                    : overallScore >= 60
                                    ? 'bg-teal-600'
                                    : overallScore >= 45
                                    ? 'bg-amber-500'
                                    : 'bg-rose-600'
                                }`}
                                style={{ width: `${Math.max(4, overallScore)}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {inv.scoreSummary && (
                          <p className="text-xs text-stone-700 leading-relaxed bg-white p-3 rounded-xl border border-[#E7E4DC]">
                            {inv.scoreSummary}
                          </p>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {typeof inv.integrityScore === 'number' && (
                            <div className="p-2.5 rounded-xl bg-white border border-[#E7E4DC]">
                              <div className="font-mono text-[9.5px] uppercase text-stone-500">
                                Proctoring Integrity
                              </div>
                              <div
                                className={`font-mono text-xs font-extrabold mt-0.5 ${
                                  inv.integrityScore >= 85
                                    ? 'text-emerald-700'
                                    : inv.integrityScore >= 60
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                                }`}
                              >
                                {inv.integrityScore}% ({inv.proctoringStatus || 'Clean'})
                              </div>
                            </div>
                          )}
                          {inv.codingMcqScore && (
                            <div className="p-2.5 rounded-xl bg-white border border-[#E7E4DC]">
                              <div className="font-mono text-[9.5px] uppercase text-stone-500">
                                Coding MCQs
                              </div>
                              <div className="font-mono text-xs font-extrabold text-[#141311] mt-0.5">
                                {inv.codingMcqScore}
                              </div>
                            </div>
                          )}
                          {inv.scoreBreakdown &&
                            Object.entries(inv.scoreBreakdown).map(([k, v]) => (
                              <div key={k} className="p-2.5 rounded-xl bg-white border border-[#E7E4DC]">
                                <div className="font-mono text-[9.5px] uppercase text-stone-500 truncate">
                                  {k}
                                </div>
                                <div className="font-mono text-xs font-extrabold text-[#141311] mt-0.5">
                                  {String(v)}
                                </div>
                              </div>
                            ))}
                        </div>
                      </>
                    ) : (
                      <div className="p-4 rounded-xl bg-white border border-[#E7E4DC] text-xs text-stone-500">
                        Candidate has not submitted this drive yet (Passcode:{' '}
                        <span className="font-mono font-bold text-[#141311]">{inv.passcode}</span>).
                        You can still declare a manual HR result on the right if needed.
                      </div>
                    )}
                  </div>

                  {/* HR Full-Cycle Action & Result Email Panel */}
                  <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E7E4DC] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        {mode === 'assessment'
                          ? 'HR PASS / FAIL & HIRING ADVANCEMENT'
                          : mode === 'retention' || mode === 'layoff'
                          ? 'EMPLOYMENT CONTINUATION DECISION'
                          : 'HR HIRING DECISION & EMAIL'}
                      </span>
                      {isDeclared && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingDeclared((prev) => ({ ...prev, [invId]: true }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-[#141311] cursor-pointer"
                        >
                          <FiEdit3 className="w-3 h-3" /> Update / Resend
                        </button>
                      )}
                    </div>

                    {isDeclared ? (
                      <div className="space-y-3">
                        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                              DECLARED RESULT
                            </div>
                            <div className="font-display text-base font-extrabold text-[#141311] mt-0.5">
                              {inv.hrDecision}
                            </div>
                            {inv.workStatusDecision && (
                              <div className="font-mono text-[11px] font-bold text-stone-700 mt-0.5">
                                Status: {inv.workStatusDecision}
                              </div>
                            )}
                          </div>
                          {inv.resultEmailSent ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800 shrink-0">
                              <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              EMAILED
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 font-mono text-[10px] font-bold text-amber-800 shrink-0">
                              <FiAlertCircle className="w-3.5 h-3.5" />
                              {inv.resultEmailError || 'Email not sent'}
                            </span>
                          )}
                        </div>

                        {inv.promotedToCampaignTitle && (
                          <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 text-teal-950 font-semibold">
                              <FiBriefcase className="w-4 h-4 text-teal-700 shrink-0" />
                              <span>
                                Advanced to Hiring Drive:{' '}
                                <strong>{inv.promotedToCampaignTitle}</strong>
                              </span>
                            </div>
                            {inv.promotedPasscode && (
                              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-white border border-teal-200 text-teal-900">
                                Passcode: {inv.promotedPasscode}
                              </span>
                            )}
                          </div>
                        )}

                        {inv.hrRemarks && (
                          <p className="text-xs text-stone-600 bg-[#FAF9F6] p-3 rounded-xl border border-[#E7E4DC]">
                            <strong className="text-[#141311]">HR Message:</strong> {inv.hrRemarks}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {/* Decision Buttons */}
                        <div
                          className={`grid grid-cols-1 ${
                            decisionOptions.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                          } gap-2`}
                        >
                          {decisionOptions.map((opt) => {
                            const active = selectedDecision === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setDraftDecisions((prev) => ({ ...prev, [invId]: opt.value }))
                                }
                                className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  active ? opt.tone : opt.idle
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* FULL-CYCLE: Assessment PASS -> Select Existing Scheduled Hiring Mode Drive */}
                        {isAssessmentPass && (
                          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                                <FiBriefcase className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Advance Passed Candidate to Existing Hiring Drive</span>
                              </span>
                            </div>

                            {hiringCampaigns.length > 0 ? (
                              <div className="space-y-2.5">
                                <select
                                  value={chosenHiringId}
                                  onChange={(e) => {
                                    const nextId = e.target.value;
                                    setDraftPromoteCampaign((prev) => ({ ...prev, [invId]: nextId }));
                                  }}
                                  className="field py-2 text-xs bg-white font-semibold cursor-pointer"
                                >
                                  {hiringCampaigns.map((hc) => {
                                    const hcId = String(hc._id || hc.id);
                                    return (
                                      <option key={hcId} value={hcId}>
                                        {hc.title} ({(hc.roles || []).slice(0, 2).join(', ') || 'Hiring Mode'})
                                      </option>
                                    );
                                  })}
                                  <option value="">
                                    Pass Only — Do not schedule Hiring Drive yet
                                  </option>
                                </select>

                                {chosenHiringId && chosenHiringRoles.length > 1 && (
                                  <div>
                                    <label className="block font-mono text-[10px] font-semibold uppercase text-emerald-900 mb-1">
                                      Target Role in &ldquo;{chosenHiringCampaign?.title}&rdquo;
                                    </label>
                                    <select
                                      value={chosenHiringRole}
                                      onChange={(e) =>
                                        setDraftPromoteRole((prev) => ({
                                          ...prev,
                                          [invId]: e.target.value,
                                        }))
                                      }
                                      className="field py-2 text-xs bg-white cursor-pointer"
                                    >
                                      {chosenHiringRoles.map((r) => (
                                        <option key={r} value={r}>
                                          {r}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {chosenHiringId && (
                                  <p className="text-[11px] text-emerald-900/90 leading-relaxed">
                                    Auto-generates a fresh Hiring passcode &amp; launch link and emails it directly to{' '}
                                    <strong className="font-mono">{inv.candidateEmail}</strong>.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                                No Hiring Mode drive is scheduled yet. You can still declare <strong>Pass</strong> now, or create a Hiring Mode drive under <strong>Launch Drive</strong> first to auto-promote this candidate.
                              </p>
                            )}
                          </div>
                        )}

                        <div>
                          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                            {mode === 'retention' || mode === 'layoff'
                              ? 'HR Message & Action Details (Sent Directly in Employee Email)'
                              : 'HR Message / Next Steps (Included in Candidate Email)'}
                          </label>
                          <textarea
                            rows={2}
                            value={currentRemarks}
                            onChange={(e) =>
                              setDraftRemarks((prev) => ({ ...prev, [invId]: e.target.value }))
                            }
                            placeholder={getRemarksPlaceholder(mode, selectedDecision)}
                            className="field py-2 text-xs"
                          />
                        </div>

                        <button
                          type="button"
                          disabled={submittingId === invId}
                          onClick={() => handleDeclareResult(inv)}
                          className="btn-primary btn-primary-shimmer w-full py-2.5 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          {submittingId === invId ? (
                            <OmniCheckMiniLoader size={14} label="Processing & Sending Email..." />
                          ) : (
                            <>
                              <FiSend className="w-3.5 h-3.5" />
                              <span>
                                {isAssessmentPass && chosenHiringCampaign
                                  ? `Pass, Schedule "${chosenHiringCampaign.title}" & Email`
                                  : `Declare "${selectedDecision}" & Email ${inv.candidateEmail}`}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
