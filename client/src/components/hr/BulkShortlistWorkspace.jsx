import React, { useMemo, useState } from 'react';
import { bulkDeclareCampaignResults } from '../../services/api';
import { OmniCheckMiniLoader } from '../brand/OmniCheckBrand';
import {
  FiLock,
  FiUnlock,
  FiSearch,
  FiPlus,
  FiTrash2,
  FiSend,
  FiBriefcase,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

const MODE_BULK_PRESETS = {
  assessment: {
    selectedListTitle: 'Next Phase / Passed Shortlist',
    excludedListTitle: 'Below Cutoff / Not Shortlisted',
    selectedOptions: [{ value: 'Pass', label: 'Pass (Advance to Next Phase)', workStatus: '' }],
    rejectedOption: { value: 'Fail', label: 'Fail (Not Qualified)', workStatus: '' },
    defaultSelectedMsg:
      'Congratulations on clearing the technical assessment! Use the Hiring Drive link and personal passcode below to begin your interview round.',
    defaultRejectedMsg:
      'Thank you for participating in the assessment. Unfortunately you did not meet the cutoff for this round — we encourage you to apply again in upcoming drives.',
  },
  hiring: {
    selectedListTitle: 'Selected / Hired Shortlist',
    excludedListTitle: 'Below Cutoff / Not Selected',
    selectedOptions: [{ value: 'Pass — Selected', label: 'Pass — Selected', workStatus: '' }],
    rejectedOption: { value: 'Fail — Not Selected', label: 'Fail — Not Selected', workStatus: '' },
    defaultSelectedMsg:
      'Congratulations! You have been selected to move forward. Our HR team will reach out shortly with your offer and onboarding details.',
    defaultRejectedMsg:
      'Thank you for interviewing with us. We will not be moving forward at this stage and wish you the best ahead.',
  },
  retention: {
    selectedListTitle: 'Continuing Employees (Retained)',
    excludedListTitle: 'Below Cutoff / Separation or Action Pool',
    selectedOptions: [
      {
        value: 'Can Continue Working — Retained',
        label: 'Can Continue Working — Retained',
        workStatus: 'Can Continue Working',
      },
      {
        value: 'Can Continue Working — Growth & Support Plan',
        label: 'Can Continue Working — Growth & Support Plan',
        workStatus: 'Can Continue Working',
      },
    ],
    rejectedOption: {
      value: 'Cannot Continue Working — Separation Initiated',
      label: 'Cannot Continue Working — Separation Initiated',
      workStatus: 'Cannot Continue Working',
    },
    defaultSelectedMsg:
      'HR has confirmed that you will continue working in your role. Thank you for your continued impact — we will follow up with career growth and support next steps.',
    defaultRejectedMsg:
      'Following your retention evaluation review, HR will reach out directly today to discuss formal separation steps and transition timelines.',
  },
  layoff: {
    selectedListTitle: 'Employees Continuing (Retained / Reassigned)',
    excludedListTitle: 'Below Cutoff / Role Impacted (Laid Off)',
    selectedOptions: [
      {
        value: 'Can Still Work — Position Retained',
        label: 'Can Still Work — Position Retained',
        workStatus: 'Can Continue Working',
      },
      {
        value: 'Can Still Work — Reassigned to Another Team',
        label: 'Can Still Work — Reassigned to Another Team',
        workStatus: 'Can Continue Working',
      },
    ],
    rejectedOption: {
      value: 'Cannot Continue Working — Role Laid Off',
      label: 'Cannot Continue Working — Role Laid Off',
      workStatus: 'Cannot Continue Working',
    },
    defaultSelectedMsg:
      'HR and leadership have confirmed that you will continue working with the organization. Thank you for your critical ownership and contributions.',
    defaultRejectedMsg:
      'Following the objective workforce restructuring review, your current role has been impacted for separation. HR will contact you directly with transition support and severance details.',
  },
};

const PAGE_SIZE = 25;

export default function BulkShortlistWorkspace({
  selectedDrive,
  rankedSubmitted = [],
  thresholdScore,
  selectedIdSet,
  onAddCandidate,
  onRemoveCandidate,
  onUnlock,
  hiringCampaigns = [],
  resolveNumericScore,
  getScoreBadgeStyle,
  onViewPdf,
  onDispatchComplete,
  onShowToast,
  onToggleDriveStatus,
  isUpdatingDriveStatus = false,
}) {
  const driveMode = String(selectedDrive?.mode || 'hiring').toLowerCase();
  const preset = MODE_BULK_PRESETS[driveMode] || MODE_BULK_PRESETS.hiring;
  const isDriveClosed = selectedDrive?.status === 'Closed' || selectedDrive?.status === 'Archived';

  const [selectedSearch, setSelectedSearch] = useState('');
  const [excludedSearch, setExcludedSearch] = useState('');
  const [selectedPage, setSelectedPage] = useState(1);
  const [excludedPage, setExcludedPage] = useState(1);

  const [selectedDecision, setSelectedDecision] = useState(preset.selectedOptions[0].value);
  const [promoteCampaignId, setPromoteCampaignId] = useState(() =>
    driveMode === 'assessment' && hiringCampaigns[0]
      ? String(hiringCampaigns[0]._id || hiringCampaigns[0].id)
      : ''
  );
  const [promoteRole, setPromoteRole] = useState('');
  const [selectedRemarks, setSelectedRemarks] = useState(preset.defaultSelectedMsg);
  const [sendRejectedEmails, setSendRejectedEmails] = useState(true);
  const [rejectedRemarks, setRejectedRemarks] = useState(preset.defaultRejectedMsg);

  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchProgress, setDispatchProgress] = useState(null);
  const [dispatchReceipt, setDispatchReceipt] = useState(null);

  const selectedCandidates = useMemo(
    () => rankedSubmitted.filter((inv) => selectedIdSet.has(String(inv._id || inv.id))),
    [rankedSubmitted, selectedIdSet]
  );

  const excludedCandidates = useMemo(
    () => rankedSubmitted.filter((inv) => !selectedIdSet.has(String(inv._id || inv.id))),
    [rankedSubmitted, selectedIdSet]
  );

  const filteredSelected = useMemo(() => {
    const q = selectedSearch.toLowerCase().trim();
    if (!q) return selectedCandidates;
    return selectedCandidates.filter(
      (c) =>
        (c.candidateName || '').toLowerCase().includes(q) ||
        (c.candidateEmail || '').toLowerCase().includes(q) ||
        (c.role || '').toLowerCase().includes(q)
    );
  }, [selectedCandidates, selectedSearch]);

  const filteredExcluded = useMemo(() => {
    const q = excludedSearch.toLowerCase().trim();
    if (!q) return excludedCandidates;
    return excludedCandidates.filter(
      (c) =>
        (c.candidateName || '').toLowerCase().includes(q) ||
        (c.candidateEmail || '').toLowerCase().includes(q) ||
        (c.role || '').toLowerCase().includes(q)
    );
  }, [excludedCandidates, excludedSearch]);

  const selectedTotalPages = Math.max(1, Math.ceil(filteredSelected.length / PAGE_SIZE));
  const safeSelectedPage = Math.min(selectedPage, selectedTotalPages);
  const visibleSelected = filteredSelected.slice(
    (safeSelectedPage - 1) * PAGE_SIZE,
    safeSelectedPage * PAGE_SIZE
  );

  const excludedTotalPages = Math.max(1, Math.ceil(filteredExcluded.length / PAGE_SIZE));
  const safeExcludedPage = Math.min(excludedPage, excludedTotalPages);
  const visibleExcluded = filteredExcluded.slice(
    (safeExcludedPage - 1) * PAGE_SIZE,
    safeExcludedPage * PAGE_SIZE
  );

  const chosenHiringCampaign = useMemo(
    () => hiringCampaigns.find((c) => String(c._id || c.id) === promoteCampaignId) || null,
    [hiringCampaigns, promoteCampaignId]
  );
  const chosenHiringRoles = Array.isArray(chosenHiringCampaign?.roles)
    ? chosenHiringCampaign.roles
    : [];

  const manualAddsCount = useMemo(
    () =>
      selectedCandidates.filter((c) => {
        const s = resolveNumericScore(c);
        return s === null || s < thresholdScore;
      }).length,
    [selectedCandidates, resolveNumericScore, thresholdScore]
  );

  const manualRemovalsCount = useMemo(
    () =>
      excludedCandidates.filter((c) => {
        const s = resolveNumericScore(c);
        return s !== null && s >= thresholdScore;
      }).length,
    [excludedCandidates, resolveNumericScore, thresholdScore]
  );

  // Chunked mass dispatch (40 candidates per HTTP request -> scales cleanly to 1,000-10,000 candidates)
  // ALWAYS declares BOTH shortlisted AND rejected/below-cutoff candidates so 0 candidates ever stay stuck in "Not Declared"!
  const handleBulkSendEmails = async () => {
    const selectedIds = selectedCandidates.map((c) => String(c._id || c.id));
    const rejectedIds = excludedCandidates.map((c) => String(c._id || c.id));

    if (selectedIds.length === 0 && rejectedIds.length === 0) {
      alert('No submitted candidates available to declare results.');
      return;
    }

    const totalWork = selectedIds.length + rejectedIds.length;
    const CHUNK_SIZE = 40;
    const selectedOpt =
      preset.selectedOptions.find((o) => o.value === selectedDecision) || preset.selectedOptions[0];

    setIsDispatching(true);
    setDispatchReceipt(null);
    setDispatchProgress({ done: 0, total: totalWork, emailsSent: 0, emailsFailed: 0, promoted: 0 });

    let accSelected = 0;
    let accRejected = 0;
    let accPromoted = 0;
    let accSent = 0;
    let accFailed = 0;
    const accFailureSamples = [];

    try {
      // Phase 1: Dispatch all Selected / Next-Phase candidates in chunks of 40
      for (let i = 0; i < selectedIds.length; i += CHUNK_SIZE) {
        const chunk = selectedIds.slice(i, i + CHUNK_SIZE);
        const res = await bulkDeclareCampaignResults(selectedDrive.key, {
          mode: driveMode,
          thresholdScore,
          selectedInviteIds: chunk,
          rejectedInviteIds: [],
          selectedDecision: selectedOpt.value,
          selectedWorkStatus: selectedOpt.workStatus || '',
          selectedRemarks,
          promoteToCampaignId: driveMode === 'assessment' ? promoteCampaignId : '',
          promoteRole: driveMode === 'assessment' ? promoteRole : '',
          sendRejectedEmails: false,
        });
        const s = res.data?.summary || {};
        accSelected += s.processedSelected || 0;
        accPromoted += s.newlyPromotedCount || 0;
        accSent += s.emailsSent || 0;
        accFailed += s.emailsFailed || 0;
        if (Array.isArray(s.failureSamples)) accFailureSamples.push(...s.failureSamples);
        setDispatchProgress({
          done: accSelected + accRejected,
          total: totalWork,
          emailsSent: accSent,
          emailsFailed: accFailed,
          promoted: accPromoted,
        });
      }

      // Phase 2: ALWAYS declare ALL Rejected / Below-Cutoff candidates in chunks of 40
      // (sendRejectedEmails controls whether notification emails are sent, while status ALWAYS becomes Result Declared!)
      if (rejectedIds.length > 0) {
        for (let i = 0; i < rejectedIds.length; i += CHUNK_SIZE) {
          const chunk = rejectedIds.slice(i, i + CHUNK_SIZE);
          const res = await bulkDeclareCampaignResults(selectedDrive.key, {
            mode: driveMode,
            thresholdScore,
            selectedInviteIds: [],
            rejectedInviteIds: chunk,
            rejectedDecision: preset.rejectedOption.value,
            rejectedWorkStatus: preset.rejectedOption.workStatus || '',
            rejectedRemarks,
            sendRejectedEmails,
          });
          const s = res.data?.summary || {};
          accRejected += s.processedRejected || 0;
          accSent += s.emailsSent || 0;
          accFailed += s.emailsFailed || 0;
          if (Array.isArray(s.failureSamples)) accFailureSamples.push(...s.failureSamples);
          setDispatchProgress({
            done: accSelected + accRejected,
            total: totalWork,
            emailsSent: accSent,
            emailsFailed: accFailed,
            promoted: accPromoted,
          });
        }
      }

      const finalSummary = {
        processedSelected: accSelected,
        processedRejected: accRejected,
        newlyPromotedCount: accPromoted,
        promotedCampaignTitle: chosenHiringCampaign?.title || '',
        emailsSent: accSent,
        emailsFailed: accFailed,
        failureSamples: accFailureSamples.slice(0, 5),
      };
      setDispatchReceipt(finalSummary);
      if (onDispatchComplete) await onDispatchComplete();
      if (onShowToast) {
        onShowToast(
          `Results declared: ${accSelected} shortlisted${
            accPromoted > 0 ? ` (${accPromoted} scheduled into "${chosenHiringCampaign?.title}")` : ''
          }${accRejected > 0 ? `, ${accRejected} marked ${preset.rejectedOption.value}` : ''} — ${accSent} email(s) sent!`
        );
      }
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Bulk dispatch encountered an error.');
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Locked Banner */}
      <div className="card p-5 border-2 border-emerald-300 bg-emerald-50/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
              <FiLock className="w-3 h-3" /> RESULTS LOCKED
            </span>
            <span className="font-mono text-xs font-extrabold text-[#141311] bg-white px-2.5 py-0.5 rounded-full border border-emerald-200">
              Threshold Cutoff: ≥ {thresholdScore} / 100
            </span>
            {manualAddsCount > 0 && (
              <span className="font-mono text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900">
                +{manualAddsCount} Manual Override(s) Added
              </span>
            )}
            {manualRemovalsCount > 0 && (
              <span className="font-mono text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800">
                -{manualRemovalsCount} Removed from Cutoff
              </span>
            )}
          </div>
          <h4 className="font-display text-lg font-extrabold text-[#141311]">
            Finalize Shortlist ({selectedCandidates.length} Selected • {excludedCandidates.length} Below Cutoff)
          </h4>
          <p className="text-xs text-stone-600">
            Add any candidate below the threshold or remove anyone from the shortlist below, then click <strong>Send Emails</strong> to dispatch all results &amp; next-phase links in one click.
          </p>
        </div>

        <button
          type="button"
          disabled={isDispatching}
          onClick={onUnlock}
          className="btn-secondary px-4 py-2.5 text-xs shrink-0 self-start lg:self-center cursor-pointer disabled:opacity-50"
        >
          <FiUnlock className="w-3.5 h-3.5 text-amber-700" />
          <span>Unlock &amp; Change Threshold</span>
        </button>
      </div>

      {/* Dual Interactive Add / Delete Shortlist Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* LEFT PANEL: FINAL NEXT-PHASE / PASSING / CONTINUING LIST */}
        <div className="card overflow-hidden border-emerald-200">
          <div className="p-4 bg-emerald-50/70 border-b border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                FINAL SHORTLIST ({selectedCandidates.length})
              </div>
              <h5 className="font-display text-base font-extrabold text-[#141311]">
                {preset.selectedListTitle}
              </h5>
            </div>
            <div className="relative w-full sm:w-52">
              <FiSearch className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={selectedSearch}
                onChange={(e) => {
                  setSelectedSearch(e.target.value);
                  setSelectedPage(1);
                }}
                placeholder="Filter shortlist by name..."
                className="field pl-8 py-1.5 text-xs bg-white"
              />
            </div>
          </div>

          {visibleSelected.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              No candidates currently in the shortlist. Add candidates from the right panel or lower the threshold.
            </div>
          ) : (
            <div className="divide-y divide-[#E7E4DC] max-h-[420px] overflow-y-auto">
              {visibleSelected.map((inv) => {
                const invId = String(inv._id || inv.id);
                const score = resolveNumericScore(inv);
                const isManualOverride = score === null || score < thresholdScore;
                return (
                  <div
                    key={invId}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF9F6]/80"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="font-mono text-[11px] font-extrabold text-stone-500 w-7 shrink-0">
                        #{inv._rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#141311] truncate">
                            {inv.candidateName}
                          </span>
                          <span
                            className={`font-mono text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border ${getScoreBadgeStyle(
                              score
                            )}`}
                          >
                            {score !== null ? `${score}/100` : 'N/A'}
                          </span>
                          {isManualOverride && (
                            <span className="font-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900">
                              Manual Add
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500 truncate">
                          {inv.candidateEmail} • {inv.role}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(inv.downloadUrl || inv.reportFile) && (
                        <button
                          type="button"
                          onClick={() => onViewPdf(inv, 'view')}
                          className="p-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 cursor-pointer"
                          title="View PDF Scorecard"
                        >
                          <FiEye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isDispatching}
                        onClick={() => onRemoveCandidate(invId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                        title="Remove from Next Phase List"
                      >
                        <FiTrash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedTotalPages > 1 && (
            <div className="px-4 py-2.5 bg-[#FAF9F6] border-t border-[#E7E4DC] flex items-center justify-between text-xs text-stone-600">
              <span className="font-mono text-[11px]">
                Page {safeSelectedPage} / {selectedTotalPages} ({filteredSelected.length} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeSelectedPage <= 1}
                  onClick={() => setSelectedPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg bg-white border border-[#E7E4DC] disabled:opacity-40 cursor-pointer"
                >
                  <FiChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safeSelectedPage >= selectedTotalPages}
                  onClick={() => setSelectedPage((p) => Math.min(selectedTotalPages, p + 1))}
                  className="p-1.5 rounded-lg bg-white border border-[#E7E4DC] disabled:opacity-40 cursor-pointer"
                >
                  <FiChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL: BELOW THRESHOLD / EXCLUDED POOL (ALLOWS ADDING < THRESHOLD CANDIDATES!) */}
        <div className="card overflow-hidden border-[#E7E4DC]">
          <div className="p-4 bg-[#FAF9F6] border-b border-[#E7E4DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                REMAINING POOL ({excludedCandidates.length})
              </div>
              <h5 className="font-display text-base font-extrabold text-[#141311]">
                {preset.excludedListTitle}
              </h5>
            </div>
            <div className="relative w-full sm:w-52">
              <FiSearch className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={excludedSearch}
                onChange={(e) => {
                  setExcludedSearch(e.target.value);
                  setExcludedPage(1);
                }}
                placeholder="Search below cutoff by name..."
                className="field pl-8 py-1.5 text-xs bg-white"
              />
            </div>
          </div>

          {visibleExcluded.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              All submitted candidates in this drive are currently in the shortlist.
            </div>
          ) : (
            <div className="divide-y divide-[#E7E4DC] max-h-[420px] overflow-y-auto">
              {visibleExcluded.map((inv) => {
                const invId = String(inv._id || inv.id);
                const score = resolveNumericScore(inv);
                const wasAboveCutoff = score !== null && score >= thresholdScore;
                return (
                  <div
                    key={invId}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF9F6]/80"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="font-mono text-[11px] font-extrabold text-stone-400 w-7 shrink-0">
                        #{inv._rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#141311] truncate">
                            {inv.candidateName}
                          </span>
                          <span
                            className={`font-mono text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border ${getScoreBadgeStyle(
                              score
                            )}`}
                          >
                            {score !== null ? `${score}/100` : 'N/A'}
                          </span>
                          {wasAboveCutoff && (
                            <span className="font-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700">
                              Removed
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500 truncate">
                          {inv.candidateEmail} • {inv.role}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(inv.downloadUrl || inv.reportFile) && (
                        <button
                          type="button"
                          onClick={() => onViewPdf(inv, 'view')}
                          className="p-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 cursor-pointer"
                          title="View PDF Scorecard"
                        >
                          <FiEye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isDispatching}
                        onClick={() => onAddCandidate(invId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                        title="Add to Next Phase List"
                      >
                        <FiPlus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {excludedTotalPages > 1 && (
            <div className="px-4 py-2.5 bg-[#FAF9F6] border-t border-[#E7E4DC] flex items-center justify-between text-xs text-stone-600">
              <span className="font-mono text-[11px]">
                Page {safeExcludedPage} / {excludedTotalPages} ({filteredExcluded.length} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeExcludedPage <= 1}
                  onClick={() => setExcludedPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg bg-white border border-[#E7E4DC] disabled:opacity-40 cursor-pointer"
                >
                  <FiChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safeExcludedPage >= excludedTotalPages}
                  onClick={() => setExcludedPage((p) => Math.min(excludedTotalPages, p + 1))}
                  className="p-1.5 rounded-lg bg-white border border-[#E7E4DC] disabled:opacity-40 cursor-pointer"
                >
                  <FiChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FINAL BULK EMAIL & NEXT-PHASE HIRING DISPATCH CONSOLE */}
      <div className="card p-5 sm:p-6 space-y-5 border-2 border-[#141311]/15">
        <div className="border-b border-[#E7E4DC] pb-4">
          <span className="eyebrow block mb-1">Final Step • Bulk Email &amp; Workflow Dispatch</span>
          <h4 className="font-display text-lg font-extrabold text-[#141311]">
            {driveMode === 'assessment'
              ? 'Assign Next-Phase Hiring Drive & Send Bulk Emails'
              : driveMode === 'retention' || driveMode === 'layoff'
              ? 'Confirm Employee Continuation Status & Send Bulk Emails'
              : 'Finalize Selected Candidates & Send Bulk Decision Emails'}
          </h4>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Selected Group Config */}
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3.5">
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-900">
              FOR ALL {selectedCandidates.length} SHORTLISTED CANDIDATE(S)
            </div>

            {preset.selectedOptions.length > 1 && (
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase text-stone-600 mb-1">
                  Official Decision Status
                </label>
                <select
                  value={selectedDecision}
                  onChange={(e) => setSelectedDecision(e.target.value)}
                  className="field py-2 text-xs bg-white font-semibold cursor-pointer"
                >
                  {preset.selectedOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {driveMode === 'assessment' && (
              <div className="space-y-2.5">
                <label className="block font-mono text-[10px] font-bold uppercase text-emerald-900 flex items-center gap-1.5">
                  <FiBriefcase className="w-3.5 h-3.5" />
                  <span>Target Existing Hiring Mode Drive (Auto-Send Hiring Link &amp; Passcode)</span>
                </label>
                {hiringCampaigns.length > 0 ? (
                  <>
                    <select
                      value={promoteCampaignId}
                      onChange={(e) => {
                        setPromoteCampaignId(e.target.value);
                        setPromoteRole('');
                      }}
                      className="field py-2 text-xs bg-white font-semibold cursor-pointer"
                    >
                      {hiringCampaigns.map((hc) => {
                        const id = String(hc._id || hc.id);
                        return (
                          <option key={id} value={id}>
                            {hc.title} ({(hc.roles || []).slice(0, 2).join(', ') || 'Hiring Mode'})
                          </option>
                        );
                      })}
                      <option value="">Pass Only — Do not attach Hiring Drive yet</option>
                    </select>

                    {promoteCampaignId && chosenHiringRoles.length > 1 && (
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase text-emerald-900 mb-1">
                          Role Override in &ldquo;{chosenHiringCampaign?.title}&rdquo; (Optional)
                        </label>
                        <select
                          value={promoteRole}
                          onChange={(e) => setPromoteRole(e.target.value)}
                          className="field py-2 text-xs bg-white cursor-pointer"
                        >
                          <option value="">Keep each candidate&apos;s own role (Recommended)</option>
                          {chosenHiringRoles.map((r) => (
                            <option key={r} value={r}>
                              Assign all to: {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    No Hiring Mode drive scheduled yet — create one under <strong>Launch Drive</strong> to auto-attach Hiring links, or proceed with Pass-only emails now.
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase text-stone-600 mb-1">
                HR Message Included in Shortlisted Emails
              </label>
              <textarea
                rows={3}
                value={selectedRemarks}
                onChange={(e) => setSelectedRemarks(e.target.value)}
                className="field py-2 text-xs bg-white"
              />
            </div>
          </div>

          {/* Excluded / Below Cutoff Group Config */}
          <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3.5">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sendRejectedEmails}
                onChange={(e) => setSendRejectedEmails(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#141311] cursor-pointer"
              />
              <div>
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-rose-800">
                  ALSO EMAIL ALL {excludedCandidates.length} UNSELECTED / REJECTED CANDIDATE(S)
                </div>
                <div className="text-xs text-stone-600 mt-0.5">
                  All {excludedCandidates.length} unselected candidate(s) will be officially declared <strong>{preset.rejectedOption.label}</strong>. Keep checked to also send official notification emails.
                </div>
              </div>
            </label>

            {sendRejectedEmails && (
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase text-stone-600 mb-1">
                  HR Message Included in Unselected / Below-Cutoff Emails
                </label>
                <textarea
                  rows={4}
                  value={rejectedRemarks}
                  onChange={(e) => setRejectedRemarks(e.target.value)}
                  className="field py-2 text-xs bg-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Live Progress Bar for Large Batches */}
        {isDispatching && dispatchProgress && (
          <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#141311]">
              <OmniCheckMiniLoader
                size={14}
                label={`Dispatching ${dispatchProgress.done} / ${dispatchProgress.total} candidates...`}
              />
              <span className="text-emerald-800">
                {dispatchProgress.emailsSent} sent
                {dispatchProgress.promoted > 0 ? ` • ${dispatchProgress.promoted} scheduled` : ''}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E7E4DC] overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((dispatchProgress.done / Math.max(1, dispatchProgress.total)) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Final Dispatch Receipt */}
        {dispatchReceipt && !isDispatching && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Bulk Dispatch Completed!</span>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-800">
                {dispatchReceipt.emailsSent} Email(s) Sent
                {dispatchReceipt.emailsFailed > 0 ? ` • ${dispatchReceipt.emailsFailed} Failed` : ''}
              </span>
            </div>
            <p className="text-xs text-emerald-900">
              Finalized <strong>{dispatchReceipt.processedSelected}</strong> shortlisted candidate(s)
              {dispatchReceipt.newlyPromotedCount > 0 && (
                <>
                  {' '}and scheduled <strong>{dispatchReceipt.newlyPromotedCount}</strong> new Hiring invite(s) into{' '}
                  <strong>&ldquo;{dispatchReceipt.promotedCampaignTitle}&rdquo;</strong>
                </>
              )}
              {dispatchReceipt.processedRejected > 0 && (
                <>
                  {' '}+ notified <strong>{dispatchReceipt.processedRejected}</strong> unselected candidate(s)
                </>
              )}
              .
            </p>
            {dispatchReceipt.failureSamples?.length > 0 && (
              <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-start gap-2">
                <FiAlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>Sample email errors: {dispatchReceipt.failureSamples.join(' | ')}</span>
              </div>
            )}
            {onToggleDriveStatus && !isDriveClosed && !selectedDrive?.key?.startsWith('title::') && (
              <div className="pt-2 border-t border-emerald-200/80 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-emerald-900">
                  All results declared — want to close this role so it stays out of your active drives?
                </span>
                <button
                  type="button"
                  disabled={isUpdatingDriveStatus}
                  onClick={() => onToggleDriveStatus(selectedDrive, 'Closed')}
                  className="btn-secondary px-3.5 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <FiLock className="w-3.5 h-3.5 text-stone-700" />
                  <span>{isUpdatingDriveStatus ? 'Closing...' : 'Close This Role'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* One-Click Mass Send & Declare CTA (Works even when ALL candidates are rejected!) */}
        <button
          type="button"
          disabled={
            isDispatching ||
            (selectedCandidates.length === 0 && excludedCandidates.length === 0)
          }
          onClick={handleBulkSendEmails}
          className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isDispatching ? (
            <OmniCheckMiniLoader size={15} label="Declaring Results & Dispatching Emails..." />
          ) : (
            <>
              <FiSend className="w-4 h-4" />
              <span>
                {selectedCandidates.length === 0
                  ? sendRejectedEmails
                    ? `Declare All ${excludedCandidates.length} Candidate(s) Rejected & Send Emails`
                    : `Declare All ${excludedCandidates.length} Candidate(s) Rejected (Without Emailing)`
                  : driveMode === 'assessment' && chosenHiringCampaign
                  ? `Send Hiring Links (${chosenHiringCampaign.title}) to ${selectedCandidates.length} Candidate(s)${
                      excludedCandidates.length > 0
                        ? sendRejectedEmails
                          ? ` + Declare & Email ${excludedCandidates.length} Fail`
                          : ` + Declare ${excludedCandidates.length} Fail`
                        : ''
                    }`
                  : `Declare & Email ${selectedCandidates.length} Shortlisted${
                      excludedCandidates.length > 0
                        ? sendRejectedEmails
                          ? ` + ${excludedCandidates.length} Rejected`
                          : ` + Declare ${excludedCandidates.length} Rejected`
                        : ''
                    } Candidate(s)`}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
