import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TiltSpotlightCard, RevealSection } from './MotionPrimitives';
import {
  ShieldCheck,
  ScanEye,
  Zap,
  Cpu,
  ArrowRight,
  GitBranch,
  Radio,
  CheckCircle2,
  Code2,
} from 'lucide-react';

const HR_MODES = [
  { id: 'HIRING', tone: 'bg-emerald-600 text-white border-emerald-600', bars: [62, 78, 91, 96] },
  { id: 'APPRAISAL', tone: 'bg-teal-700 text-white border-teal-700', bars: [74, 82, 88, 92] },
  { id: 'RETENTION', tone: 'bg-amber-600 text-white border-amber-600', bars: [58, 70, 84, 90] },
  { id: 'IMPACT', tone: 'bg-rose-600 text-white border-rose-600', bars: [68, 75, 81, 87] },
];

export default function VisualModuleShowcase({ activeServerMode }) {
  const [selectedHrIdx, setSelectedHrIdx] = useState(0);
  const [queuePulse, setQueuePulse] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setQueuePulse((p) => (p + 1) % 4), 1400);
    return () => clearInterval(id);
  }, []);

  const hrMode = HR_MODES[selectedHrIdx] || HR_MODES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
      {/* ======================================================= */}
      {/* MODULE 01 — DETERMINISTIC COMPLIANCE KERNEL             */}
      {/* ======================================================= */}
      <RevealSection delay={0}>
        <TiltSpotlightCard
          maxTilt={3.5}
          className="group card h-full flex flex-col justify-between overflow-hidden shadow-soft hover:border-emerald-400/70"
        >
          {/* Visual Art Frame */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F1EA] border-b border-[#E7E4DC]">
            <img
              src="/images/module-compliance.jpg"
              alt="Legal and regulatory policy contracts undergoing automated compliance audit"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-[#141311]/10 to-transparent" />

            {/* Continuous Laser Audit Scan */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-12 animate-laserScan"
              style={{
                background: 'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.28) 100%)',
                borderBottom: '2px solid rgba(16,185,129,0.9)',
              }}
            />

            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E4DC] font-mono text-[10px] font-bold text-emerald-800 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>MODULE 01 • COMPLIANCE</span>
            </div>

            <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold shadow-md">
              <CheckCircle2 className="h-3 w-3" />
              <span>KLEENE: TRUE</span>
            </div>

            {/* Live PROV-O Node Strip Overlaid on Photo */}
            <div className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E4DC] p-2.5 shadow-md">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#141311]">
                  <GitBranch className="h-3.5 w-3.5 text-emerald-700" />
                  <span>DOC_DPA</span>
                  <span className="text-emerald-600">→</span>
                  <span className="text-amber-700">RULE_402</span>
                  <span className="text-emerald-600">→</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">PROVEN</span>
                </span>
                <span className="text-stone-500 hidden sm:inline">W3C PROV-O</span>
              </div>
            </div>
          </div>

          {/* Crisp Executive Copy + CTA */}
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1">
            <div>
              <h3 className="text-2xl font-bold font-display text-[#141311] mb-2">
                Deterministic Document Compliance Kernel
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Compiles natural-language policies into formal symbolic rules and proves every clause with W3C PROV-O evidence lineage—zero hallucinated approvals.
              </p>
            </div>
            <Link
              to="/compliance"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-[#141311] transition-colors"
            >
              <span>Launch Compliance Kernel</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ======================================================= */}
      {/* MODULE 02 — PROCTORED AI INTERVIEWS & HONEYPOT          */}
      {/* ======================================================= */}
      <RevealSection delay={100}>
        <TiltSpotlightCard
          maxTilt={3.5}
          spotlightColor="rgba(217, 119, 6, 0.11)"
          className="group card h-full flex flex-col justify-between overflow-hidden shadow-soft hover:border-amber-400/70"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F1EA] border-b border-[#E7E4DC]">
            <img
              src="/images/module-proctor.jpg"
              alt="Executive participating in a proctored AI video interview in a sunlit studio"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/72 via-[#141311]/12 to-transparent" />

            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E4DC] font-mono text-[10px] font-bold text-amber-800 shadow-sm">
              <ScanEye className="h-3.5 w-3.5" />
              <span>MODULE 02 • PROCTORING</span>
            </div>

            <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800 shadow-sm">
              <Radio className="h-3 w-3 text-emerald-600 animate-pulse" />
              <span>LIVE • 99.4%</span>
            </div>

            {/* Biometric Voice & Honeypot Bar */}
            <div className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E4DC] px-3 py-2.5 shadow-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex items-end gap-0.5 h-4">
                  {[0, 1, 2, 3, 4, 5].map((b) => (
                    <span
                      key={b}
                      style={{ animationDelay: `${b * 120}ms` }}
                      className="w-1 h-full rounded-full bg-emerald-600 animate-equalizer"
                    />
                  ))}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#141311]">
                  15 MILESTONES • 4-AXIS RUBRIC
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 font-mono text-[9.5px] font-bold shrink-0">
                HONEYPOT M7
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1">
            <div>
              <h3 className="text-2xl font-bold font-display text-[#141311] mb-2">
                Live AI Interviews &amp; Honeypot Surveillance
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Structured voice/video interviews with real-time browser gaze proctoring, Milestone 7 anti-bluff Honeypot Traps, and automated hiring dossiers.
              </p>
            </div>
            <Link
              to="/hr-suite"
              className="inline-flex items-center gap-2 text-sm font-bold text-amber-800 hover:text-[#141311] transition-colors"
            >
              <span>Open HR Interview Suite</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ======================================================= */}
      {/* MODULE 03 — ZERO-LATENCY ADAPTIVE ASSESSMENTS           */}
      {/* ======================================================= */}
      <RevealSection delay={160}>
        <TiltSpotlightCard
          maxTilt={3.5}
          className="group card h-full flex flex-col justify-between overflow-hidden shadow-soft hover:border-emerald-400/70"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F1EA] border-b border-[#E7E4DC]">
            <img
              src="/images/module-assessment.jpg"
              alt="Minimalist bright developer workstation displaying live coding challenges"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/72 via-[#141311]/12 to-transparent" />

            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E4DC] font-mono text-[10px] font-bold text-[#141311] shadow-sm">
              <Zap className="h-3.5 w-3.5 text-emerald-700" />
              <span>MODULE 03 • &lt;45ms QUEUE</span>
            </div>

            <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#141311] text-white font-mono text-[10px] font-bold shadow-md">
              <Code2 className="h-3 w-3 text-emerald-400" />
              <span>~38ms SERVE</span>
            </div>

            {/* Animated ReadyQueue Conveyer Overlay */}
            <div className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E4DC] p-2.5 shadow-md">
              <div className="grid grid-cols-4 gap-1.5 font-mono text-[9.5px] font-bold text-center">
                {['T1-Q1', 'T2-Q1', 'MCQ-1', 'T1-FU'].map((slot, idx) => (
                  <div
                    key={slot}
                    className={`py-1.5 rounded-lg border transition-all duration-300 ${
                      idx === queuePulse
                        ? 'bg-emerald-600 text-white border-emerald-600 scale-[1.03]'
                        : 'bg-[#FAF9F6] text-stone-700 border-[#E7E4DC]'
                    }`}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1">
            <div>
              <h3 className="text-2xl font-bold font-display text-[#141311] mb-2">
                Sub-50ms Adaptive Assessments
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Dual-track pre-warming prepares resume-grounded follow-ups and distinct-archetype coding MCQs ahead of time so each turn serves in ~38ms.
              </p>
            </div>
            <Link
              to="/employee"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#141311] hover:text-emerald-700 transition-colors"
            >
              <span>Start Adaptive Assessment</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ======================================================= */}
      {/* MODULE 04 — ENTERPRISE HR STRATEGY CONSOLE              */}
      {/* ======================================================= */}
      <RevealSection delay={220}>
        <TiltSpotlightCard
          maxTilt={3.5}
          spotlightColor="rgba(5, 150, 105, 0.12)"
          className="group card h-full flex flex-col justify-between overflow-hidden shadow-soft hover:border-emerald-400/70"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F1EA] border-b border-[#E7E4DC]">
            <img
              src="/images/module-hr.jpg"
              alt="Enterprise leadership and HR strategy team collaborating in a bright sunlit office"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-[#141311]/12 to-transparent" />

            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E4DC] font-mono text-[10px] font-bold text-emerald-800 shadow-sm">
              <Cpu className="h-3.5 w-3.5" />
              <span>COMMAND OS • {activeServerMode?.toUpperCase() || '4 MODES'}</span>
            </div>

            {/* Interactive Clickable 4-Mode Bar Chart HUD */}
            <div className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E4DC] p-2.5 shadow-md space-y-2">
              <div className="flex items-end gap-1.5 h-8 px-1">
                {hrMode.bars.map((h, i) => (
                  <div key={i} className="flex-1 bg-[#F4F1EA] rounded-t-md h-full flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-[#065F46] via-[#059669] to-[#D97706] transition-all duration-500"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1 font-mono text-[9px] font-bold">
                {HR_MODES.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedHrIdx(idx)}
                    className={`py-1 rounded-md border transition-all cursor-pointer ${
                      idx === selectedHrIdx
                        ? m.tone
                        : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC] hover:text-[#141311]'
                    }`}
                  >
                    {m.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1">
            <div>
              <h3 className="text-2xl font-bold font-display text-[#141311] mb-2">
                Enterprise HR Console &amp; Analytics OS
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Click any mode above to preview live rubric recalibration—switch globally between Hiring, Appraisal, Retention, and Restructuring with PDF scorecards.
              </p>
            </div>
            <Link
              to="/hr"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-[#141311] transition-colors"
            >
              <span>Open HR Command Console</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>
    </div>
  );
}
