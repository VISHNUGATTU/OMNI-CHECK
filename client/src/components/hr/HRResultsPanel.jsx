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
} from 'react-icons/fi';

// Mode-Accurate Official HR Decision Options (zero cross-mode terminology leakage)
const MODE_DECISION_OPTIONS = {
  hiring: [
    {
      value: 'Selected',
      label: 'Selected',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Shortlisted for Next Round',
      label: 'Shortlisted (Next Round)',
      tone: 'bg-teal-700 text-white border-teal-700',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'Keep on Hold',
      label: 'Keep on Hold',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'Not Selected',
      label: 'Not Selected',
      tone: 'bg-rose-600 text-white border-rose-600',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  assessment: [
    {
      value: 'Qualified / Passed',
      label: 'Qualified / Passed',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Shortlisted for Interview',
      label: 'Shortlisted for Interview',
      tone: 'bg-teal-700 text-white border-teal-700',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'Waitlisted / Under Review',
      label: 'Waitlisted / Review',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'Not Qualified',
      label: 'Not Qualified',
      tone: 'bg-rose-600 text-white border-rose-600',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  retention: [
    {
      value: 'Retain & Fast-Track',
      label: 'Retain & Fast-Track',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Retain with Growth Plan',
      label: 'Retain + Growth Plan',
      tone: 'bg-teal-700 text-white border-teal-700',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'Schedule HR Intervention',
      label: 'Schedule HR Intervention',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'High Attrition Risk — Action Needed',
      label: 'High Attrition Risk',
      tone: 'bg-rose-600 text-white border-rose-600',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
  layoff: [
    {
      value: 'Retained (Core Essential)',
      label: 'Retained',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Reassigned / Redeployed',
      label: 'Reassigned / Redeployed',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
    {
      value: 'Laid Off (Role Separated)',
      label: 'Laid Off',
      tone: 'bg-rose-600 text-white border-rose-600',
      idle: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    },
  ],
};

function suggestDecisionFromAi(mode, aiDecision) {
  const ai = String(aiDecision || '').toLowerCase();
  const options = MODE_DECISION_OPTIONS[mode] || MODE_DECISION_OPTIONS.hiring;
  if (!ai) return options[0].value;

  if (mode === 'hiring') {
    if (/do not|reject|no hire|not selected/i.test(ai)) return 'Not Selected';
    if (/hold|conditional/i.test(ai)) return 'Keep on Hold';
    if (/shortlist/i.test(ai)) return 'Shortlisted for Next Round';
    return 'Selected';
  }
  if (mode === 'assessment') {
    if (/not qualified|do not|pip|fail|reject/i.test(ai)) return 'Not Qualified';
    if (/waitlist|hold|coaching|review/i.test(ai)) return 'Waitlisted / Under Review';
    if (/shortlist/i.test(ai)) return 'Shortlisted for Interview';
    return 'Qualified / Passed';
  }
  if (mode === 'layoff') {
    if (/do not retain|separation|redundant|lay/i.test(ai)) return 'Laid Off (Role Separated)';
    if (/reassign|redeploy|hold/i.test(ai)) return 'Reassigned / Redeployed';
    return 'Retained (Core Essential)';
  }
  // Retention mode
  if (/do not retain|flag for review|high risk/i.test(ai)) return 'High Attrition Risk — Action Needed';
  if (/intervention|hold|flight risk/i.test(ai)) return 'Schedule HR Intervention';
  if (/priority|fast-track/i.test(ai)) return 'Retain & Fast-Track';
  return 'Retain with Growth Plan';
}

function getRemarksPlaceholder(mode) {
  if (mode === 'hiring') {
    return 'e.g. Offer details and onboarding call invite will follow within 48 hours.';
  }
  if (mode === 'assessment') {
    return 'e.g. Congratulations on qualifying! Technical interview slot details will be shared shortly.';
  }
  if (mode === 'layoff') {
    return 'e.g. Please connect with People Operations regarding transition support and next steps.';
  }
  return 'e.g. Scheduling a 1-on-1 career growth and workload alignment check-in next week.';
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

  // Per-invite draft decision & remarks state
  const [draftDecisions, setDraftDecisions] = useState({});
  const [draftRemarks, setDraftRemarks] = useState({});
  const [editingDeclared, setEditingDeclared] = useState({});
  const [submittingId, setSubmittingId] = useState('');
  const [pdfActionId, setPdfActionId] = useState('');

  const activeInvites = useMemo(
    () => (invites || []).filter((inv) => inv.status !== 'Revoked'),
    [invites]
  );

  // Build unified list of Drives (campaigns + any standalone/legacy title groups) with per-drive counts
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
        return {
          ...entry,
          totalCount: entry.invites.length,
          submittedCount: submitted.length,
          awaitingHrCount: awaitingHr.length,
          declaredCount: declared.length,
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

  const driveSubmitted = useMemo(
    () =>
      driveInvites.filter(
        (inv) =>
          inv.status === 'Completed' ||
          inv.status === 'Result Declared' ||
          Boolean(inv.aiDecision)
      ),
    [driveInvites]
  );

  const pendingReviewCount = driveSubmitted.filter((i) => i.status !== 'Result Declared').length;
  const declaredCount = driveSubmitted.filter((i) => i.status === 'Result Declared').length;

  const filteredInvites = useMemo(() => {
    const base =
      statusFilter === 'all_invites'
        ? driveInvites
        : statusFilter === 'pending_hr'
        ? driveSubmitted.filter((i) => i.status !== 'Result Declared')
        : statusFilter === 'declared'
        ? driveSubmitted.filter((i) => i.status === 'Result Declared')
        : driveSubmitted;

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
  }, [driveInvites, driveSubmitted, statusFilter, searchQuery]);

  const handleSelectDrive = (drive) => {
    setSelectedDriveKey(drive.key);
    setSearchQuery('');
    // Default to Awaiting HR Review if any are pending; otherwise show Submitted or All Scheduled
    if (drive.awaitingHrCount > 0) {
      setStatusFilter('pending_hr');
    } else if (drive.submittedCount > 0) {
      setStatusFilter('reviewable');
    } else {
      setStatusFilter('all_invites');
    }
  };

  // Authenticated PDF View & Download (sends X-HR-Token header via api client — never 401 HR_PASSCODE_REQUIRED!)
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

      // Normalize path relative to API_BASE_URL (/api)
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
          // Popup blocked fallback -> trigger download instead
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
    const chosenDecision =
      draftDecisions[invId] ||
      invite.hrDecision ||
      suggestDecisionFromAi(mode, invite.aiDecision);
    const remarks =
      draftRemarks[invId] !== undefined ? draftRemarks[invId] : invite.hrRemarks || '';

    setSubmittingId(invId);
    try {
      const res = await declareCandidateResult(invId, {
        hrDecision: chosenDecision,
        hrRemarks: remarks,
      });
      const emailResult = res.data?.emailResult;
      setEditingDeclared((prev) => ({ ...prev, [invId]: false }));
      if (onRefresh) onRefresh();
      if (onShowToast) {
        onShowToast(
          emailResult?.sent
            ? `Declared "${chosenDecision}" for ${invite.candidateName} — decision email sent to ${invite.candidateEmail}.`
            : `Declared "${chosenDecision}" for ${invite.candidateName} (${emailResult?.reason || 'configure SMTP to auto-email'}).`
        );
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
        label="LOADING SCHEDULED DRIVES & RESULTS..."
        sublabel="Synchronizing drive titles, AI score analysis, and candidate submissions."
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
              Choose a Drive / Test Title to Review Results
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Select a specific scheduled drive below to review its awaiting candidates, AI verdicts, PDF scorecards, and declare results.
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
              Launch a drive from <strong>Launch Drive</strong> first. Once candidates are scheduled and submit tests, select the drive title here to review results.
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
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                      >
                        <ModeIcon mode={drive.mode} className="w-3 h-3" />
                        <span>{mTheme.name}</span>
                      </span>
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
  // VIEW B: SELECTED DRIVE SCORE ANALYSIS & RESULTS (LOCKED TO DRIVE'S MODE)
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
              Showing candidates &amp; {driveTheme.shortTitle.toLowerCase()} decisions strictly for this drive.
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

      {/* Drive-Scoped KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              Results Declared &amp; Emailed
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
              Submitted / Scheduled
            </div>
            <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
              {driveSubmitted.length}{' '}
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
            { id: 'reviewable', label: `All Submitted (${driveSubmitted.length})` },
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

      {/* Candidate Score Analysis & HR Declaration Cards */}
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
              ? 'Switch to "Declared" or "All Scheduled" above to view declared outcomes or pending invitees.'
              : 'Once candidates submit this drive, their AI score analysis, PDF scorecard, and mode-accurate HR decision buttons appear right here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInvites.map((inv) => {
            const invId = inv._id || inv.id;
            const mode = inv.mode || selectedDrive.mode || 'hiring';
            const modeTheme = getClientModeTheme(mode);
            const decisionOptions = MODE_DECISION_OPTIONS[mode] || MODE_DECISION_OPTIONS.hiring;
            const selectedDecision =
              draftDecisions[invId] ||
              inv.hrDecision ||
              suggestDecisionFromAi(mode, inv.aiDecision);
            const currentRemarks =
              draftRemarks[invId] !== undefined ? draftRemarks[invId] : inv.hrRemarks || '';
            const isDeclared = inv.status === 'Result Declared' && !editingDeclared[invId];
            const hasSubmitted =
              inv.status === 'Completed' || inv.status === 'Result Declared' || Boolean(inv.aiDecision);
            const aiText = inv.aiDecision || 'Awaiting Submission';
            const isAiNegative =
              /do not|separation|pip|redundant|flag for review|not selected|not qualified|high attrition/i.test(
                aiText
              );
            const isAiPositive =
              /strong|hire|qualified|passed|shortlist|fast-track|must retain|priority retain|exceed|meets|selected|essential/i.test(
                aiText
              ) && !isAiNegative;
            const hasPdf = Boolean(inv.downloadUrl || inv.reportFile);
            const isViewingPdf = pdfActionId === `${invId}:view`;
            const isDownloadingPdf = pdfActionId === `${invId}:download`;

            return (
              <div key={invId} className="card p-5 sm:p-6 space-y-5 shadow-soft">
                {/* Card Header */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-[#E7E4DC]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-extrabold text-[#141311]">
                        {inv.candidateName}
                      </h3>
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

                {/* Body: Left = AI Score Analysis | Right = HR Final Result Declaration */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* AI Score Analysis */}
                  <div className="lg:col-span-6 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                        AI SCORE ANALYSIS &amp; RECOMMENDATION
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

                  {/* HR Result Declaration & Candidate Email Dispatch */}
                  <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E7E4DC] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        HR FINAL RESULT DECLARATION ({modeTheme.shortTitle.toUpperCase()})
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
                          </div>
                          {inv.resultEmailSent ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
                              <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              EMAILED TO CANDIDATE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 font-mono text-[10px] font-bold text-amber-800">
                              <FiAlertCircle className="w-3.5 h-3.5" />
                              {inv.resultEmailError || 'Email not sent'}
                            </span>
                          )}
                        </div>
                        {inv.hrRemarks && (
                          <p className="text-xs text-stone-600 bg-[#FAF9F6] p-3 rounded-xl border border-[#E7E4DC]">
                            <strong className="text-[#141311]">HR Remarks:</strong> {inv.hrRemarks}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        <div
                          className={`grid grid-cols-1 ${
                            decisionOptions.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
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

                        <div>
                          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                            HR Remarks / Next Steps (Included in Candidate Email)
                          </label>
                          <textarea
                            rows={2}
                            value={currentRemarks}
                            onChange={(e) =>
                              setDraftRemarks((prev) => ({ ...prev, [invId]: e.target.value }))
                            }
                            placeholder={getRemarksPlaceholder(mode)}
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
                            <OmniCheckMiniLoader size={14} label="Declaring & Emailing Result..." />
                          ) : (
                            <>
                              <FiSend className="w-3.5 h-3.5" />
                              <span>
                                Declare &ldquo;{selectedDecision}&rdquo; &amp; Email {inv.candidateEmail}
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
