import React, { useMemo, useState } from 'react';
import { API_ORIGIN, declareCandidateResult } from '../../services/api';
import { MODE_THEMES, getClientModeTheme } from '../../data/modeThemes';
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
} from 'react-icons/fi';

const MODE_DECISION_OPTIONS = {
  hiring: [
    {
      value: 'Selected',
      label: 'Selected',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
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
      value: 'Promoted / Fast-Track',
      label: 'Promoted / Fast-Track',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Meets Expectations (Retained)',
      label: 'Retained (Meets Expectations)',
      tone: 'bg-teal-700 text-white border-teal-700',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'Coaching Plan / PIP',
      label: 'Coaching Plan / PIP',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    },
  ],
  retention: [
    {
      value: 'Priority Retained',
      label: 'Priority Retained',
      tone: 'bg-emerald-600 text-white border-emerald-600',
      idle: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
    },
    {
      value: 'Retained with Growth Plan',
      label: 'Retained + Growth Plan',
      tone: 'bg-teal-700 text-white border-teal-700',
      idle: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
    },
    {
      value: 'HR Follow-up Scheduled',
      label: 'HR Follow-up / Intervention',
      tone: 'bg-amber-600 text-white border-amber-600',
      idle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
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
    if (/do not|reject|no hire/i.test(ai)) return 'Not Selected';
    if (/hold|conditional/i.test(ai)) return 'Keep on Hold';
    return 'Selected';
  }
  if (mode === 'layoff') {
    if (/do not retain|separation|redundant|lay/i.test(ai)) return 'Laid Off (Role Separated)';
    if (/reassign|redeploy|hold/i.test(ai)) return 'Reassigned / Redeployed';
    return 'Retained (Core Essential)';
  }
  if (mode === 'assessment') {
    if (/pip|coaching|hold|do not retain/i.test(ai)) return 'Coaching Plan / PIP';
    if (/promote|fast-track|exceed/i.test(ai)) return 'Promoted / Fast-Track';
    return 'Meets Expectations (Retained)';
  }
  if (/intervention|flag|do not/i.test(ai)) return 'HR Follow-up Scheduled';
  if (/priority|fast-track/i.test(ai)) return 'Priority Retained';
  return 'Retained with Growth Plan';
}

export default function HRResultsPanel({
  invites = [],
  campaigns = [],
  reports = [],
  isLoading = false,
  onRefresh,
  onShowToast,
}) {
  const [selectedCampaignId, setSelectedCampaignId] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('reviewable');
  const [searchQuery, setSearchQuery] = useState('');

  // Per-invite draft decision & remarks state
  const [draftDecisions, setDraftDecisions] = useState({});
  const [draftRemarks, setDraftRemarks] = useState({});
  const [editingDeclared, setEditingDeclared] = useState({});
  const [submittingId, setSubmittingId] = useState('');

  const submittedInvites = useMemo(
    () =>
      (invites || []).filter(
        (inv) =>
          inv.status === 'Completed' ||
          inv.status === 'Result Declared' ||
          Boolean(inv.aiDecision)
      ),
    [invites]
  );

  const filteredInvites = useMemo(() => {
    const base =
      statusFilter === 'all_invites'
        ? (invites || []).filter((i) => i.status !== 'Revoked')
        : statusFilter === 'pending_hr'
        ? submittedInvites.filter((i) => i.status !== 'Result Declared')
        : statusFilter === 'declared'
        ? submittedInvites.filter((i) => i.status === 'Result Declared')
        : submittedInvites;

    const q = searchQuery.toLowerCase().trim();
    return base.filter((inv) => {
      if (selectedCampaignId !== 'all' && String(inv.campaignId || '') !== selectedCampaignId) {
        return false;
      }
      if (modeFilter !== 'all' && (inv.mode || 'hiring') !== modeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (inv.candidateName || '').toLowerCase().includes(q) ||
        (inv.candidateEmail || '').toLowerCase().includes(q) ||
        (inv.role || '').toLowerCase().includes(q) ||
        (inv.campaignTitle || '').toLowerCase().includes(q) ||
        (inv.aiDecision || '').toLowerCase().includes(q) ||
        (inv.hrDecision || '').toLowerCase().includes(q)
      );
    });
  }, [invites, submittedInvites, statusFilter, selectedCampaignId, modeFilter, searchQuery]);

  const pendingReviewCount = submittedInvites.filter((i) => i.status !== 'Result Declared').length;
  const declaredCount = submittedInvites.filter((i) => i.status === 'Result Declared').length;

  const handleDeclareResult = async (invite) => {
    const invId = invite._id || invite.id;
    const mode = invite.mode || 'hiring';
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

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-bold">
              Awaiting HR Decision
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
              Generated PDF Scorecards
            </div>
            <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
              {reports.length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311] flex items-center justify-center">
            <FiFileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'reviewable', label: `Submitted (${submittedInvites.length})` },
            { id: 'pending_hr', label: `Needs HR Decision (${pendingReviewCount})` },
            { id: 'declared', label: `Declared (${declaredCount})` },
            { id: 'all_invites', label: 'All Scheduled' },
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

        <div className="flex flex-wrap items-center gap-2">
          {campaigns.length > 0 && (
            <select
              value={selectedCampaignId}
              onChange={(e) => setSelectedCampaignId(e.target.value)}
              className="field py-2 text-xs w-auto min-w-[165px]"
            >
              <option value="all">All Test Drives</option>
              {campaigns.map((c) => (
                <option key={c._id || c.id} value={String(c._id || c.id)}>
                  {c.title}
                </option>
              ))}
            </select>
          )}

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="field py-2 text-xs w-auto"
          >
            <option value="all">All Modes</option>
            {Object.values(MODE_THEMES).map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortTitle}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-56">
            <FiSearch className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate or verdict..."
              className="field pl-8 py-2 text-xs"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 text-stone-600 border border-[#E7E4DC] cursor-pointer"
            title="Refresh Score Analysis"
          >
            <FiRefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Candidate Score Analysis & HR Declaration Cards */}
      {isLoading ? (
        <OmniCheckLoader
          size="sm"
          accent="emerald"
          label="LOADING SCORE ANALYSIS & AI VERDICTS..."
          sublabel="Synchronizing completed candidate submissions and executive PDF scorecards."
        />
      ) : filteredInvites.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
          <FiAward className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="font-display text-sm font-bold text-[#141311]">
            No Completed Assessments Ready for Review Yet
          </p>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            As soon as candidates submit their scheduled tests, their complete AI score analysis, Coding MCQ accuracy, PDF scorecard, and HR result declaration controls appear right here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInvites.map((inv) => {
            const invId = inv._id || inv.id;
            const mode = inv.mode || 'hiring';
            const modeTheme = getClientModeTheme(mode);
            const mColors = modeTheme.colors || {};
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
            const isAiNegative = /do not|separation|pip|redundant|flag for review|not selected/i.test(aiText);
            const isAiPositive =
              /strong|hire|promote|fast-track|must retain|priority retain|exceed|meets|selected|essential/i.test(
                aiText
              ) && !isAiNegative;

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
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                      >
                        <ModeIcon mode={mode} className="w-3 h-3" />
                        <span>{modeTheme.shortTitle}</span>
                      </span>
                      {inv.campaignTitle && (
                        <span className="font-mono text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-stone-700">
                          {inv.campaignTitle}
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

                  {inv.downloadUrl && (
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`${API_ORIGIN}${inv.downloadUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <FiEye className="w-3.5 h-3.5 text-emerald-700" />
                        <span>View PDF Report</span>
                      </a>
                      <a
                        href={`${API_ORIGIN}${inv.downloadUrl}`}
                        download={inv.reportFile || 'Assessment_Report.pdf'}
                        className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-700"
                        title="Download PDF"
                      >
                        <FiDownload className="w-3.5 h-3.5" />
                      </a>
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
                        Candidate has not submitted the test yet (Passcode:{' '}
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
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                            placeholder={
                              mode === 'hiring'
                                ? 'e.g. Offer letter and onboarding call details will follow within 48 hours.'
                                : mode === 'layoff'
                                ? 'e.g. Please connect with People Operations regarding next steps and transition package.'
                                : 'e.g. Great work on system reliability — follow-up review scheduled next Monday.'
                            }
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

      {/* Full PDF Reports Archive Table (preserves direct access to all generated PDFs) */}
      {reports.length > 0 && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#141311]">
                Generated PDF Evaluation Archive ({reports.length})
              </h3>
              <p className="text-xs text-stone-500">
                Direct download access to every generated executive assessment scorecard PDF.
              </p>
            </div>
          </div>

          <div className="border border-[#E7E4DC] rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10.5px] border-b border-[#E7E4DC]">
                  <tr>
                    <th className="px-4 py-2.5">Candidate</th>
                    <th className="px-4 py-2.5">Mode</th>
                    <th className="px-4 py-2.5">AI Verdict</th>
                    <th className="px-4 py-2.5">Generated</th>
                    <th className="px-4 py-2.5 text-right">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DC]">
                  {reports.slice(0, 20).map((rep) => {
                    const repTheme = getClientModeTheme(rep.mode);
                    const repColors = repTheme.colors || {};
                    return (
                      <tr key={rep.filename} className="hover:bg-[#FAF9F6]/70">
                        <td className="px-4 py-2.5 font-semibold text-[#141311]">
                          {rep.name}{' '}
                          <span className="font-mono text-[10px] text-stone-400">
                            ({rep.employeeId})
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${repColors.badgeBg} ${repColors.badgeText} ${repColors.badgeBorder}`}
                          >
                            {repTheme.shortTitle}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-[#141311]">
                          {rep.decision || 'Evaluated'}
                        </td>
                        <td className="px-4 py-2.5 text-stone-500">{rep.createdAtFormatted}</td>
                        <td className="px-4 py-2.5 text-right">
                          <a
                            href={`${API_ORIGIN}${rep.downloadUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold"
                          >
                            <FiEye className="w-3 h-3" /> View
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
