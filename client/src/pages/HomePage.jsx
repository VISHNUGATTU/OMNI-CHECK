import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KineticLogoCenterpiece } from '../components/brand/OmniCheckBrand';
import { MODE_THEMES, getClientModeTheme } from '../data/modeThemes';
import { ROLES_DATA } from '../data/rolesData';
import ModeIcon from '../components/ui/ModeIcon';
import ZeroLatencyFlowAnimation from '../components/ui/ZeroLatencyFlowAnimation';
import { AnimatedPanel } from '../components/ui/MotionPrimitives';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Users,
  Terminal,
  SlidersHorizontal,
  CheckCircle2,
  Zap,
  Cpu,
  BarChart3,
  Briefcase,
  Code2,
} from 'lucide-react';

export default function HomePage({ activeMode = 'retention' }) {
  const currentTheme = getClientModeTheme(activeMode);
  const [selectedDemoMode, setSelectedDemoMode] = useState(activeMode || 'retention');
  const demoTheme = getClientModeTheme(selectedDemoMode);

  const uniqueFeatures = [
    {
      tag: '01 / PRE-WARM CACHE',
      title: 'Instant Resume & Competency Pre-Caching',
      description:
        'Uploading a resume immediately pre-generates opening questions for the first two topics, while selecting competencies pre-caches role-calibrated Coding MCQs.',
      metric: '4 Questions Cached Pre-Turn 1',
    },
    {
      tag: '02 / DUAL-TRACK PIPELINE',
      title: 'Zero-Wait Ready-Cache Queue (readyQueue)',
      description:
        'OMNI-CHECK runs parallel workers: generating the next unseen topic while synthesizing the previous answer into a deep follow-up. Any cached item serves in 0ms.',
      metric: '0.0s Perceived Turn Latency',
    },
    {
      tag: '03 / CONTEXT ISOLATION',
      title: 'Strict Per-Topic Context Isolation',
      description:
        'Opening questions receive zero prior conversation context; follow-ups receive strictly same-topic history and never bleed across coding MCQ snippets.',
      metric: '100% Isolated Topic Threads',
    },
    {
      tag: '04 / ANTI-DUPLICATION',
      title: 'Distinct-Archetype Coding Output MCQs',
      description:
        'Every coding MCQ locks to a distinct archetype (Async/Event Loop, Functional Pipelines, Closures, Set/Map) with Jaccard similarity verification.',
      metric: 'Zero Overlapping MCQs',
    },
    {
      tag: '05 / KLEENE DETERMINISM',
      title: '3-Valued Symbolic Policy Verification',
      description:
        'Missing facts or ambiguous units evaluate strictly to INDETERMINATE rather than hallucinated passes, backed by W3C PROV-O evidence graphs.',
      metric: '0% Hallucinated Verdicts',
    },
    {
      tag: '06 / MULTI-MODE OS',
      title: '4-Mode Dynamic Re-Architecture & PDF Scorecards',
      description:
        'Switching between Hiring, Assessment, Retention, and Layoff modes dynamically adapts rubrics, topic dispersion, guardrails, and executive PDF reports.',
      metric: '4 Unified Enterprise Modes',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* ========================================================= */}
      {/* COMMAND OVERVIEW BANNER (MIDNIGHT SAPPHIRE HERO CARD)     */}
      {/* ========================================================= */}
      <section className="rounded-3xl dark-hero text-white p-7 sm:p-10 shadow-lift relative overflow-hidden border border-slate-800">
        <div className="absolute inset-0 coord-grid opacity-45 pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-cyan-400/25 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>OMNI-CHECK OS • ACTIVE MODE: {(currentTheme.shortTitle || activeMode).toUpperCase()}</span>
            </div>

            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-[1.08] tracking-tight">
              Unified Compliance &amp;{' '}
              <span className="gradient-text-dark">Autonomous Talent Kernel.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Launch deterministic 3-valued Kleene document audits, conduct proctored 15-milestone AI interviews with honeypot traps, or run 0.0s-latency adaptive assessments from one command workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/compliance" className="btn-primary px-5 py-2.5 text-xs sm:text-sm">
                <ShieldCheck className="h-4 w-4" />
                <span>Compliance Kernel</span>
              </Link>
              <Link to="/hr-suite" className="btn-outline-dark px-5 py-2.5 text-xs sm:text-sm">
                <Users className="h-4 w-4 text-cyan-300" />
                <span>HR Interviews</span>
              </Link>
              <Link to="/employee" className="btn-outline-dark px-5 py-2.5 text-xs sm:text-sm">
                <Terminal className="h-4 w-4 text-emerald-300" />
                <span>Adaptive Test</span>
              </Link>
              <Link to="/analytics" className="btn-outline-dark px-5 py-2.5 text-xs sm:text-sm">
                <BarChart3 className="h-4 w-4 text-blue-300" />
                <span>Analytics Hub</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center">
            <KineticLogoCenterpiece size="lg" accent="cobalt" />
            <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300/85">
              KERNEL v2.0 • 0.0ms READYQUEUE
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FOUR INTEGRATED ENTERPRISE GATEWAY CARDS                  */}
      {/* ========================================================= */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-blue-600">Select Operational Module</span>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#060C1D] mt-1">
              Integrated Enterprise Gateways
            </h3>
          </div>
          <Link to="/analytics" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
            <span>Inspect Cross-Module Analytics</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Module 1 */}
          <div className="card card-hover p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" /> Module 01: Compliance
                </span>
                <span className="font-mono text-xs text-cyan-700 font-semibold">3-Valued Kleene</span>
              </div>
              <h4 className="font-display text-2xl font-bold text-[#060C1D] mb-2">
                Document Compliance &amp; Audit
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                Compiles natural-language regulatory policies into structured rules r = (t, e, c, τ, q, x, a, γ, s) and validates claims with W3C PROV-O evidence graphs.
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                  <span>Deterministic 3-valued logic (True, False, Indeterminate)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                  <span>W3C PROV-O provenance graph (Document, Policy, Entity, Claim)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                  <span>Cross-document contradiction detection</span>
                </li>
              </ul>
            </div>
            <Link to="/compliance" className="btn-primary w-full py-3">
              <span>Launch Compliance Kernel</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Module 2 */}
          <div className="card card-hover p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200">
                  <Users className="w-3.5 h-3.5 text-indigo-600" /> Module 02: HR Interviews
                </span>
                <span className="font-mono text-xs text-indigo-700 font-semibold">15 Milestones</span>
              </div>
              <h4 className="font-display text-2xl font-bold text-[#060C1D] mb-2">
                AI Interviews &amp; Surveillance
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                Conducts live browser interviews with proctoring telemetry, audio transcript processing, Milestone 7 Honeypot Traps, and 4-competency hiring dossiers.
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Live webcam stream &amp; browser integrity surveillance</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Honeypot Trap evaluating technical honesty vs. bluffs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Question-by-question audit &amp; hire recommendations</span>
                </li>
              </ul>
            </div>
            <Link to="/hr-suite" className="btn-primary w-full py-3">
              <span>Open HR Interview Suite</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Module 3 */}
          <div className="card card-hover p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                  <Terminal className="w-3.5 h-3.5 text-blue-600" /> Module 03: Adaptive Test
                </span>
                <span className="font-mono text-xs text-blue-700 font-semibold">0.0s readyQueue</span>
              </div>
              <h4 className="font-display text-2xl font-bold text-[#060C1D] mb-2">
                Candidate &amp; Employee Assessment
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                Extracts verified project experience from resume PDFs and runs 8 adaptive conversational turns interleaved with hands-on code output MCQs.
              </p>
              <div className="p-3 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4] text-xs flex items-center justify-between mb-4">
                <span className="flex items-center gap-2 text-slate-700">
                  <ModeIcon mode={activeMode} className="w-3.5 h-3.5 text-blue-600" />
                  <span>Active: <strong className="text-[#060C1D]">{currentTheme.name}</strong></span>
                </span>
                <span className="font-mono text-[10px] text-slate-500">HR SYNCED</span>
              </div>
            </div>
            <Link to="/employee" className="btn-primary w-full py-3">
              <span>Launch Assessment Session</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Command Center: HR Console */}
          <div className="card card-hover p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" /> Enterprise HR Console
                </span>
                <span className="font-mono text-xs text-emerald-700 font-semibold">Admin Control</span>
              </div>
              <h4 className="font-display text-2xl font-bold text-[#060C1D] mb-2">
                HR Management &amp; Strategy
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                Switch global evaluation modes, customize topic dispersion sequences, bulk-import employee rosters via Excel, and download PDF scorecards.
              </p>
              <div className="p-3 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4] text-xs flex items-center justify-between mb-4">
                <span className="text-slate-700">Topic Pacing: <strong className="text-[#060C1D]">Dual-Track Queue</strong></span>
                <span className="font-mono text-[10px] font-bold text-emerald-700">SYNC ACTIVE</span>
              </div>
            </div>
            <Link to="/hr" className="btn-secondary w-full py-3 font-bold">
              <span>Open HR Command Console</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* ZERO-LATENCY ENGINE ARCHITECTURE ANIMATION                */}
      {/* ========================================================= */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-blue-700 eyebrow mb-2">
              <Zap className="h-3.5 w-3.5" />
              <span>Zero-Latency Engine Architecture</span>
            </div>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#060C1D]">
              How OMNI-CHECK Eliminates Candidate Wait Times
            </h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Combines resume &amp; skill pre-warming, a central <code className="font-mono text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">readyQueue</code>, and dual-track background generation to deliver every turn in 0.0s.
            </p>
          </div>
        </div>

        <ZeroLatencyFlowAnimation />
      </section>

      {/* ========================================================= */}
      {/* 4 STRATEGIC ENTERPRISE ASSESSMENT MODES                   */}
      {/* ========================================================= */}
      <section className="card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="eyebrow text-blue-600">Unified Mode Orchestration</span>
            <h3 className="font-display font-extrabold text-2xl text-[#060C1D] mt-1">
              One Engine. Four Strategic HR Modes.
            </h3>
          </div>
          <Link to="/hr" className="btn-secondary text-xs self-start">
            <span>Configure Global Mode</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.keys(MODE_THEMES).map((key) => {
            const m = MODE_THEMES[key];
            const isSelected = selectedDemoMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDemoMode(key)}
                className={`p-4 rounded-2xl text-left border transition-all ${
                  isSelected
                    ? 'bg-[#060C1D] border-[#060C1D] text-white shadow-soft'
                    : 'bg-[#F4F7FC] border-[#E2EAF4] hover:border-blue-300 text-slate-700'
                }`}
              >
                <div
                  className={`p-2 rounded-xl w-fit mb-2.5 ${
                    isSelected ? 'bg-white/10 text-cyan-300' : 'bg-white text-blue-600 border border-[#E2EAF4]'
                  }`}
                >
                  <ModeIcon mode={key} className="w-4 h-4" />
                </div>
                <div className={`font-display font-bold text-sm ${isSelected ? 'text-white' : 'text-[#060C1D]'}`}>
                  {m.name}
                </div>
                <div className={`text-xs mt-0.5 truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {m.shortTitle} Evaluation
                </div>
              </button>
            );
          })}
        </div>

        <AnimatedPanel
          panelKey={demoTheme.id}
          className="rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-white border border-[#E2EAF4] text-blue-600">
                <ModeIcon mode={demoTheme.id} className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-display font-bold text-xl text-[#060C1D]">{demoTheme.name}</h4>
                <p className="font-mono text-[11px] text-slate-500">{demoTheme.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{demoTheme.description}</p>
            <div className="pt-1 flex flex-wrap gap-2.5">
              <Link to={`/employee?mode=${demoTheme.id}`} className="btn-primary text-xs px-4 py-2.5">
                <span>Test {demoTheme.shortTitle} Portal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/hr" className="btn-secondary text-xs px-4 py-2.5">
                <span>Adjust Topics in HR</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#060C1D] text-white space-y-3">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-cyan-300 font-bold">SAMPLE ADAPTIVE PROBE</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">GROUNDED</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {demoTheme.id === 'hiring' &&
                '"In your resume, you spearheaded the migration to Kubernetes. Walk me through how you designed resource limits and handled noisy-neighbor contention without degrading p99 latency?"'}
              {demoTheme.id === 'assessment' &&
                '"Looking at your past sprint deliverables, what architectural refactors did you propose to prevent technical debt from slowing your release cadence?"'}
              {demoTheme.id === 'retention' &&
                '"How would you assess your current project velocity versus cognitive fatigue over the last quarter? What tooling or autonomy would reinvigorate execution?"'}
              {demoTheme.id === 'layoff' &&
                '"Which core production services would experience immediate operational failure if your role were decommissioned, and how easily could peers assume on-call maintenance?"'}
            </p>
            <div className="pt-2 border-t border-white/10 font-mono text-[10px] text-slate-400">
              Deliverable: {demoTheme.completedDestination}
            </div>
          </div>
        </AnimatedPanel>
      </section>

      {/* ========================================================= */}
      {/* SIX ARCHITECTURAL INNOVATIONS & ROLE BENCHMARKS           */}
      {/* ========================================================= */}
      <section className="space-y-5">
        <div>
          <span className="eyebrow text-blue-600 inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5" /> Engineering Differentiators
          </span>
          <h3 className="font-display font-extrabold text-2xl text-[#060C1D] mt-1">
            Six Innovations Built Into OMNI-CHECK
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {uniqueFeatures.map((feat) => (
            <div key={feat.tag} className="card p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {feat.tag}
                </span>
                <h4 className="font-display font-bold text-base text-[#060C1D] mt-1.5 mb-2">
                  {feat.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
              </div>
              <div className="pt-3 border-t border-[#E2EAF4] flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold px-2.5 py-1 rounded-md bg-[#F4F7FC] text-[#060C1D] border border-[#E2EAF4]">
                  {feat.metric}
                </span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="eyebrow text-blue-600 inline-flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5" /> Calibrated Competency Matrix
            </span>
            <h3 className="font-display font-extrabold text-2xl text-[#060C1D] mt-1">
              Pre-Built Role Benchmarks
            </h3>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs text-slate-500">
            <Code2 className="h-4 w-4 text-blue-600" /> Includes Interactive Coding MCQs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLES_DATA.slice(0, 6).map((cat) => {
            const primaryRole = cat.roles[0];
            return (
              <div key={cat.category} className="card p-5 space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-blue-600 font-bold">
                  {cat.category}
                </div>
                <div className="font-display text-base font-bold text-[#060C1D]">
                  {primaryRole.title}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {primaryRole.skills.slice(0, 5).map((s, i) => (
                    <span
                      key={i}
                      className="text-[11px] bg-[#F4F7FC] text-slate-700 px-2.5 py-0.5 rounded-md border border-[#E2EAF4]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  +{cat.roles.length - 1} specialized roles mapped
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
