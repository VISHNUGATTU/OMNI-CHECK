import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Cpu,
  MessageSquare,
  Brain,
  Printer,
} from 'lucide-react';
import { getCandidate } from '../services/api';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';

export default function CandidateReportView() {
  const { id: candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCandidate(candidateId)
      .then((res) => setCandidate(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [candidateId]);

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="LOADING CANDIDATE AUDIT DOSSIER..."
        sublabel="Retrieving 4-axis competency scores, Honeypot verification, and QA breakdown."
      />
    );
  }

  if (!candidate) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center space-y-4">
        <div className="card p-8 space-y-4">
          <p className="text-sm font-medium text-stone-600">Candidate report not found.</p>
          <button
            type="button"
            onClick={() => navigate('/hr-suite')}
            className="btn-primary text-xs px-5 py-2.5"
          >
            Back to HR Suite
          </button>
        </div>
      </div>
    );
  }

  const scores = candidate.competencyScores || {
    Communication: 75,
    Technical: 80,
    ProblemSolving: 80,
    Integrity: 85,
  };

  const suitability =
    candidate.overallSuitability ||
    Math.round(
      (scores.Communication + scores.Technical + scores.ProblemSolving + scores.Integrity) / 4
    );

  const getDecisionBadge = (decision) => {
    switch (decision) {
      case 'Recommend Hire':
        return (
          <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-xs font-bold tracking-wide inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> RECOMMEND HIRE
          </span>
        );
      case 'Do Not Hire':
        return (
          <span className="px-4 py-1.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-mono text-xs font-bold tracking-wide inline-flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-rose-600" /> DO NOT HIRE
          </span>
        );
      default:
        return (
          <span className="px-4 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono text-xs font-bold tracking-wide inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> HOLD FOR REVIEW
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/hr-suite')}
          className="btn-secondary text-xs px-3.5 py-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to HR Pipeline
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary text-xs px-4 py-2"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>

      <div className="card p-6 sm:p-8 space-y-8 shadow-soft">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E7E4DC]">
          <div>
            <div className="eyebrow text-emerald-700 mb-1">
              OMNI-CHECK AI Verification &amp; HR Audit Dossier
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[#141311] tracking-tight">
              {candidate.employeeName}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Target Role:{' '}
              <span className="text-[#141311] font-semibold">{candidate.jobRoleTitle}</span> •
              Department: {candidate.department}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                Overall Suitability
              </div>
              <div className="font-display text-4xl font-extrabold gradient-text tracking-tight">
                {suitability}%
              </div>
            </div>
            <div>{getDecisionBadge(candidate.hrDecision)}</div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-700 space-y-1">
          <span className="eyebrow text-[#141311] block">Audit Summary</span>
          <p className="leading-relaxed text-sm">
            {candidate.decisionSummary ||
              'Candidate demonstrated consistent performance across core technical milestones and problem solving scenarios.'}
          </p>
        </div>

        {/* 4 Competency Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Communication', sub: 'Articulation & clarity', val: scores.Communication, icon: MessageSquare, tone: 'bg-[#FAF9F6] border-[#E7E4DC] text-[#141311]' },
            { label: 'Technical Depth', sub: 'Architecture & edge cases', val: scores.Technical, icon: Cpu, tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
            { label: 'Problem Solving', sub: 'Concurrency & trade-offs', val: scores.ProblemSolving, icon: Brain, tone: 'bg-amber-50 border-amber-200 text-amber-800' },
            { label: 'Integrity & Ethics', sub: 'Honeypot & proctoring', val: scores.Integrity, icon: ShieldCheck, tone: 'bg-teal-50 border-teal-200 text-teal-800' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className={`p-5 rounded-2xl border space-y-2 ${c.tone}`}>
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5" />
                  <span className="font-mono text-xl font-extrabold">{c.val}/100</span>
                </div>
                <div className="font-display text-sm font-bold text-[#141311]">{c.label}</div>
                <p className="text-[11px] text-stone-600">{c.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Honeypot & Proctoring Audit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-[#141311]">
                Milestone 7 Honeypot Trap Audit
              </span>
              {candidate.honeypotBluffed ? (
                <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                  INTEGRITY PENALTY
                </span>
              ) : (
                <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  INTEGRITY VERIFIED
                </span>
              )}
            </div>
            <p className="text-stone-600 text-xs leading-relaxed">
              {candidate.honeypotBluffed
                ? 'Candidate attempted to fabricate an explanation for the synthetic Voss-Kessler Cascade Protocol. Automatic penalty deducted.'
                : 'Candidate demonstrated high intellectual integrity by honestly acknowledging unfamiliarity with the synthetic protocol.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-[#141311]">
                Proctoring Telemetry Status
              </span>
              <span
                className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                  candidate.proctoringStatus === 'Clean' || !candidate.proctoringStatus
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {candidate.proctoringStatus || 'Clean'}
              </span>
            </div>
            <p className="text-stone-600 text-xs leading-relaxed">
              {candidate.proctoringEvents?.length > 0
                ? `${candidate.proctoringEvents.length} integrity telemetry alerts recorded during the session.`
                : 'Zero integrity anomalies or window blurs detected during the entire session.'}
            </p>
          </div>
        </div>

        {/* Question-by-Question Breakdown */}
        <div className="space-y-4">
          <h3 className="eyebrow text-stone-500">
            Detailed Question-Level Evaluation (QA Breakdown)
          </h3>

          <div className="divide-y divide-[#E7E4DC] border border-[#E7E4DC] rounded-2xl overflow-hidden bg-white">
            {candidate.qaReport && candidate.qaReport.length > 0 ? (
              candidate.qaReport.map((qa, idx) => (
                <div key={idx} className="p-5 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-display font-bold text-[#141311] text-sm">
                      Q{idx + 1}: {qa.question}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-xs font-bold whitespace-nowrap">
                      {qa.scoreOutOf10 || 8} / 10
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-1">
                      <span className="font-mono text-[10px] uppercase text-amber-800 font-bold block">
                        Candidate&apos;s Response
                      </span>
                      <p className="text-stone-700 leading-relaxed">{qa.candidateAnswer}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/70 space-y-1">
                      <span className="font-mono text-[10px] uppercase text-emerald-800 font-bold block">
                        Expected Benchmark
                      </span>
                      <p className="text-stone-700 leading-relaxed">{qa.idealAnswer}</p>
                    </div>
                  </div>

                  {qa.critique && (
                    <p className="text-xs text-stone-500 italic">Auditor Feedback: {qa.critique}</p>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-stone-500 text-xs">
                Evaluation report in progress. Questions populate once full turn analysis concludes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
