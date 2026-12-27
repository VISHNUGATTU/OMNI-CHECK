import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealSection, TiltSpotlightCard } from './MotionPrimitives';
import {
  ShieldCheck,
  ScanEye,
  Zap,
  BarChart3,
  ArrowUpRight,
  Radio,
  CheckCircle2,
} from 'lucide-react';

const CURVE_FRAMES = [
  {
    line: 'M 0 108 C 52 98, 76 74, 128 80 C 180 86, 208 42, 268 48 C 328 54, 356 28, 418 34 C 472 40, 506 18, 560 22',
    tipY: 22,
    truePct: 86,
    unkPct: 10,
    errPct: 4,
  },
  {
    line: 'M 0 112 C 48 92, 82 62, 134 68 C 186 74, 218 48, 274 38 C 330 28, 368 44, 424 30 C 478 16, 512 28, 560 18',
    tipY: 18,
    truePct: 88,
    unkPct: 9,
    errPct: 3,
  },
  {
    line: 'M 0 104 C 56 88, 84 82, 138 64 C 192 46, 224 56, 282 44 C 340 32, 372 22, 428 36 C 482 48, 514 24, 560 26',
    tipY: 26,
    truePct: 85,
    unkPct: 11,
    errPct: 4,
  },
];

const QUEUE_SLOTS = ['T1-Q1', 'T2-Q1', 'MCQ-1', 'NEXT'];

const MODE_BAR_FRAMES = [
  [
    { label: 'HIRING', val: 94, tone: 'from-[#065F46] to-[#10B981]' },
    { label: 'APPRAISAL', val: 86, tone: 'from-[#0F766E] to-[#14B8A6]' },
    { label: 'RETENTION', val: 78, tone: 'from-[#B45309] to-[#F59E0B]' },
    { label: 'IMPACT', val: 82, tone: 'from-[#141311] to-[#44403C]' },
  ],
  [
    { label: 'HIRING', val: 91, tone: 'from-[#065F46] to-[#10B981]' },
    { label: 'APPRAISAL', val: 92, tone: 'from-[#0F766E] to-[#14B8A6]' },
    { label: 'RETENTION', val: 84, tone: 'from-[#B45309] to-[#F59E0B]' },
    { label: 'IMPACT', val: 79, tone: 'from-[#141311] to-[#44403C]' },
  ],
  [
    { label: 'HIRING', val: 96, tone: 'from-[#065F46] to-[#10B981]' },
    { label: 'APPRAISAL', val: 88, tone: 'from-[#0F766E] to-[#14B8A6]' },
    { label: 'RETENTION', val: 81, tone: 'from-[#B45309] to-[#F59E0B]' },
    { label: 'IMPACT', val: 87, tone: 'from-[#141311] to-[#44403C]' },
  ],
];

export default function TelemetryVisualShowcase({
  clock,
  auditsCompleted,
  avgTurnLatencyMs,
}) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [queueIdx, setQueueIdx] = useState(0);

  useEffect(() => {
    const f = setInterval(() => setFrameIdx((i) => (i + 1) % CURVE_FRAMES.length), 2400);
    const q = setInterval(() => setQueueIdx((i) => (i + 1) % QUEUE_SLOTS.length), 1300);
    return () => {
      clearInterval(f);
      clearInterval(q);
    };
  }, []);

  const curve = CURVE_FRAMES[frameIdx] || CURVE_FRAMES[0];
  const modeBars = MODE_BAR_FRAMES[frameIdx] || MODE_BAR_FRAMES[0];
  const areaPath = `${curve.line} L 560 150 L 0 150 Z`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* ========================================================= */}
      {/* BENTO TILE 1 (7 COLS): LIVE COMPLIANCE PROOF TELEMETRY    */}
      {/* ========================================================= */}
      <RevealSection delay={0} className="lg:col-span-7 flex">
        <TiltSpotlightCard
          maxTilt={2.2}
          className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft hover:border-emerald-300 p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  KLEENE 3-VALUED ENGINE
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#141311]">
                  Live Compliance Proof Stream
                </h3>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px] font-bold text-[#141311]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{avgTurnLatencyMs}ms</span>
              <span className="text-stone-300">•</span>
              <span className="text-emerald-700">{auditsCompleted.toLocaleString()}</span>
            </div>
          </div>

          {/* Live Animated SVG Throughput Waveform */}
          <div className="relative rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] p-4 overflow-hidden">
            <svg
              viewBox="0 0 560 150"
              className="w-full h-36 sm:h-40 block overflow-visible"
              aria-label="Live compliance verification throughput chart"
            >
              <defs>
                <linearGradient id="telAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="telLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#065F46" />
                  <stop offset="60%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>

              {/* Subtle Horizontal Reference Lines */}
              {[30, 70, 110].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="560"
                  y2={y}
                  stroke="#E7E4DC"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />
              ))}

              {/* Smoothly Morphing Area + Stroke */}
              <path
                d={areaPath}
                fill="url(#telAreaGrad)"
                style={{ transition: 'd 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <path
                d={curve.line}
                fill="none"
                stroke="url(#telLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ transition: 'd 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />

              {/* Live Glowing Pulse Tip */}
              <circle cx="556" cy={curve.tipY} r="11" fill="#D97706" fillOpacity="0.2" className="animate-pulse" />
              <circle cx="556" cy={curve.tipY} r="4.5" fill="#D97706" />
            </svg>

            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-stone-400">
              <span>W3C PROV-O VERIFICATION RATE</span>
              <span className="text-emerald-700 font-bold">0% HALLUCINATIONS • {clock}</span>
            </div>
          </div>

          {/* Live 3-Valued Kleene Verdict Ratio Strip */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-[#F4F1EA] overflow-hidden flex gap-0.5 p-0.5 border border-[#E7E4DC]">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-700"
                style={{ width: `${curve.truePct}%` }}
              />
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-700"
                style={{ width: `${curve.unkPct}%` }}
              />
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-700"
                style={{ width: `${curve.errPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  TRUE {curve.truePct}%
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-800">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  UNKNOWN {curve.unkPct}%
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-rose-700">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  BLOCKED {curve.errPct}%
                </span>
              </div>

              <Link
                to="/compliance"
                className="inline-flex items-center gap-1 font-sans text-xs font-bold text-[#141311] hover:text-emerald-700 transition-colors"
              >
                <span>Open Kernel</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ========================================================= */}
      {/* BENTO TILE 2 (5 COLS): LIVE PROCTORING VIEWFINDER + GAUGE */}
      {/* ========================================================= */}
      <RevealSection delay={80} className="lg:col-span-5 flex">
        <TiltSpotlightCard
          maxTilt={2.2}
          spotlightColor="rgba(217, 119, 6, 0.11)"
          className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft hover:border-amber-300 p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <ScanEye className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  30 FPS BIOMETRIC CV
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#141311]">
                  Proctor &amp; Honeypot
                </h3>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
              <Radio className="h-3 w-3 animate-pulse" />
              LIVE
            </span>
          </div>

          {/* Sunlit Live Interview Viewfinder with Animated Tracking Frame & Voice Bars */}
          <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-[#F4F1EA] border border-[#E7E4DC]">
            <img
              src="/images/module-proctor.jpg"
              alt="Live proctored AI interview telemetry feed"
              loading="lazy"
              className="w-full h-full object-cover animate-kenBurns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-transparent to-transparent" />

            {/* Scanning Laser */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-10 animate-laserScan"
              style={{
                background: 'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.28) 100%)',
                borderBottom: '1.5px solid rgba(16,185,129,0.9)',
              }}
            />

            {/* Bottom Live Audio Equalizer + Gaze Lock */}
            <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E4DC]">
              <div className="flex items-center gap-2">
                <span className="flex items-end gap-0.5 h-3.5">
                  {[0, 1, 2, 3, 4, 5].map((b) => (
                    <span
                      key={b}
                      style={{ animationDelay: `${b * 120}ms` }}
                      className="w-0.5 h-full rounded-full bg-emerald-600 animate-equalizer"
                    />
                  ))}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#141311]">
                  GAZE LOCKED • 1 FACE
                </span>
              </div>
              <span className="font-mono text-[10px] font-extrabold text-emerald-700">99.4%</span>
            </div>
          </div>

          {/* Integrity & Milestone 7 Footer */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 font-mono text-[10.5px] font-bold text-amber-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" />
              MILESTONE 7 HONEYPOT PASS
            </span>
            <Link
              to="/hr-suite"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#141311] hover:text-amber-700 transition-colors"
            >
              <span>Suite</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ========================================================= */}
      {/* BENTO TILE 3 (5 COLS): 0.0s READYQUEUE SPEED VISUAL       */}
      {/* ========================================================= */}
      <RevealSection delay={140} className="lg:col-span-5 flex">
        <TiltSpotlightCard
          maxTilt={2.2}
          className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft hover:border-emerald-300 p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#F4F1EA] border border-[#E7E4DC] text-emerald-700 flex items-center justify-center shrink-0">
                <Zap className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  DUAL-TRACK PRE-WARMING
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#141311]">
                  Sub-50ms ReadyQueue Speed
                </h3>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-[#141311] text-white font-mono text-[10px] font-bold">
              ~38ms SERVE
            </span>
          </div>

          {/* Visual Speed Comparison Bars */}
          <div className="space-y-3.5 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#141311]">OMNI-CHECK ReadyQueue</span>
                <span className="font-mono text-emerald-700">~38 ms</span>
              </div>
              <div className="h-3 w-full rounded-full bg-emerald-100 overflow-hidden relative">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-[#065F46] via-[#059669] to-[#10B981]" />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent omni-progress-bar"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-stone-500 mb-1.5">
                <span>Standard LLM Generation</span>
                <span className="font-mono">9.4 sec</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E7E4DC] overflow-hidden">
                <div className="h-full w-[26%] rounded-full bg-stone-400" />
              </div>
            </div>
          </div>

          {/* Animated Live Stepping Buffer Slots */}
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-4 gap-1.5 flex-1 font-mono text-[10px] font-bold text-center">
              {QUEUE_SLOTS.map((slot, idx) => (
                <span
                  key={slot}
                  className={`py-2 rounded-xl border transition-all duration-300 ${
                    idx === queueIdx
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs scale-[1.03]'
                      : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC]'
                  }`}
                >
                  {slot}
                </span>
              ))}
            </div>
            <Link
              to="/employee"
              className="p-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-emerald-400 text-[#141311] transition-colors shrink-0"
              aria-label="Try adaptive test"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>

      {/* ========================================================= */}
      {/* BENTO TILE 4 (7 COLS): LIVE 4-MODE WORKFORCE ANALYTICS    */}
      {/* ========================================================= */}
      <RevealSection delay={200} className="lg:col-span-7 flex">
        <TiltSpotlightCard
          maxTilt={2.2}
          className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft hover:border-emerald-300 p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  REAL-TIME ORG PULSE
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#141311]">
                  4-Mode Global Workforce Telemetry
                </h3>
              </div>
            </div>

            <Link
              to="/analytics"
              className="btn-primary text-xs px-4 py-2 rounded-xl"
            >
              <span>Live Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Animated Multi-Column Telemetry Chart */}
          <div className="grid grid-cols-4 gap-3 sm:gap-4 items-end h-44 p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
            {modeBars.map((bar) => (
              <div key={bar.label} className="flex flex-col items-center justify-end h-full gap-2">
                <span className="font-mono text-xs font-extrabold text-[#141311]">
                  {bar.val}%
                </span>
                <div className="w-full flex-1 bg-[#EFECE4] rounded-xl flex items-end overflow-hidden p-1">
                  <div
                    className={`w-full rounded-lg bg-gradient-to-t ${bar.tone} transition-all duration-700`}
                    style={{ height: `${bar.val}%` }}
                  />
                </div>
                <span className="font-mono text-[9.5px] font-bold tracking-wider text-stone-600">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-stone-500">
            <span>XLSX ROSTER SYNC • AUTO EXECUTIVE PDF SCORECARDS</span>
            <Link
              to="/hr"
              className="inline-flex items-center gap-1 font-sans text-xs font-bold text-emerald-800 hover:text-[#141311] transition-colors"
            >
              <span>HR Command Console</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </TiltSpotlightCard>
      </RevealSection>
    </div>
  );
}
