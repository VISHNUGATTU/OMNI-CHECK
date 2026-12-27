import React, { useEffect, useState } from 'react';
import { ShieldCheck, Radar, Zap, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

const KLEENE_MODES = {
  TRUE: {
    id: 'TRUE',
    label: 'TRUE (Verified)',
    color: '#059669',
    softBg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    pill: 'bg-emerald-600 text-white',
    verdictText: 'PROV-O PROOF LOCKED',
    ruleNote: 'All preconditions satisfied across DPA & SOC2 spans (100% deterministic).',
    targetY: 56,
  },
  INDETERMINATE: {
    id: 'INDETERMINATE',
    label: 'INDETERMINATE',
    color: '#D97706',
    softBg: 'bg-amber-50 border-amber-200 text-amber-800',
    pill: 'bg-amber-600 text-white',
    verdictText: 'MISSING CLAUSE FLAGGED',
    ruleNote: 'Annex B sub-processor list absent — refuses to guess or hallucinate.',
    targetY: 118,
  },
  FALSE: {
    id: 'FALSE',
    label: 'FALSE (Violation)',
    color: '#E11D48',
    softBg: 'bg-rose-50 border-rose-200 text-rose-800',
    pill: 'bg-rose-600 text-white',
    verdictText: 'CONTRADICTION PROVED',
    ruleNote: 'Retention clause states 365d, violating Policy <= 90d requirement.',
    targetY: 180,
  },
};

const QUEUE_SLOTS = [
  { code: 'T1-Q1', title: 'Distributed Cache Architecture', kind: 'RESUME PROBE', status: 'SERVING ~38ms' },
  { code: 'T2-Q1', title: 'Database Sharding Strategy', kind: 'RESUME PROBE', status: 'PRE-WARMED' },
  { code: 'MCQ-1', title: 'Async Event-Loop Race Bug', kind: 'CODE ARCHETYPE', status: 'CACHED' },
  { code: 'T1-FU', title: 'Deep-Dive Cache Eviction', kind: 'DUAL-TRACK FU', status: 'SYNTHESIZING' },
  { code: 'MCQ-2', title: 'SQL Index Cardinality Fix', kind: 'CODE ARCHETYPE', status: 'QUEUED' },
];

/**
 * OmniCheckLiveCircuit — Bespoke light-mode interactive kinetic showcase
 * featuring:
 *  1) Live animated Kleene 3-Valued Policy-to-Proof SVG Circuit
 *  2) Rotating Emerald Honeypot Integrity Radar
 *  3) Dual-Track 0.0ms readyQueue Conveyor
 */
export default function OmniCheckLiveCircuit() {
  const [kleeneState, setKleeneState] = useState('TRUE');
  const [queueShift, setQueueShift] = useState(0);
  const [radarPulse, setRadarPulse] = useState(0);

  useEffect(() => {
    const qTimer = setInterval(() => {
      setQueueShift((prev) => (prev + 1) % QUEUE_SLOTS.length);
    }, 2600);
    const rTimer = setInterval(() => {
      setRadarPulse((prev) => (prev + 1) % 3);
    }, 2200);
    return () => {
      clearInterval(qTimer);
      clearInterval(rTimer);
    };
  }, []);

  const activeKleene = KLEENE_MODES[kleeneState];
  const rotatedQueue = [0, 1, 2, 3].map(
    (offset) => QUEUE_SLOTS[(queueShift + offset) % QUEUE_SLOTS.length]
  );

  const radarChecks = [
    { label: 'Gaze & Single-Face Lock', value: '99.4%', active: radarPulse === 0 },
    { label: 'Milestone 7 Honeypot Bluff', value: 'HONEST', active: radarPulse === 1 },
    { label: 'Clipboard & Focus Guard', value: '0 FLAGS', active: radarPulse === 2 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* =================================================================== */}
      {/* 1. LIVE INTERACTIVE KLEENE 3-VALUED POLICY CIRCUIT (7 COLS)         */}
      {/* =================================================================== */}
      <div className="lg:col-span-7 card p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full blur-3xl opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(245, 158, 11, 0.14) 60%, transparent 80%)',
          }}
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Interactive Symbolic Logic Circuit</span>
            </div>
            <h3 className="font-display font-bold text-xl text-[#141311] mt-1">
              3-Valued Kleene Proof Engine
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F4F1EA] border border-[#E7E4DC]">
            {Object.values(KLEENE_MODES).map((mode) => {
              const selected = mode.id === kleeneState;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setKleeneState(mode.id)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold transition-all cursor-pointer ${
                    selected
                      ? mode.pill
                      : 'text-stone-600 hover:text-[#141311] hover:bg-white/80'
                  }`}
                >
                  {mode.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Light Paper SVG Circuit Canvas */}
        <div className="relative z-10 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] dot-grid-light p-3 sm:p-4 overflow-x-auto">
          <svg
            viewBox="0 0 640 236"
            className="w-full h-auto min-w-[500px] select-none block"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Interactive Kleene 3-Valued Proof Circuit"
          >
            <defs>
              <path id="oc-in-policy" d="M 156 70 C 204 70, 210 118, 256 118" />
              <path id="oc-in-doc" d="M 156 168 C 204 168, 210 118, 256 118" />
              <path id="oc-out-true" d="M 384 118 C 430 118, 434 56, 476 56" />
              <path id="oc-out-indet" d="M 384 118 L 476 118" />
              <path id="oc-out-false" d="M 384 118 C 430 118, 434 180, 476 180" />
            </defs>

            {/* Input Conduits (Always Alive) */}
            <use href="#oc-in-policy" stroke="#D6D1C4" strokeWidth="2.2" fill="none" />
            <use href="#oc-in-doc" stroke="#D6D1C4" strokeWidth="2.2" fill="none" />
            <use
              href="#oc-in-policy"
              stroke="#059669"
              strokeWidth="2.5"
              fill="none"
              className="omni-beam-flow"
            />
            <use
              href="#oc-in-doc"
              stroke="#D97706"
              strokeWidth="2.5"
              fill="none"
              className="omni-beam-flow"
            />

            {/* Travelling Input Orbs */}
            <circle r="4.5" fill="#059669">
              <animateMotion dur="1.8s" repeatCount="indefinite">
                <mpath href="#oc-in-policy" />
              </animateMotion>
            </circle>
            <circle r="4.5" fill="#D97706">
              <animateMotion dur="1.8s" begin="0.9s" repeatCount="indefinite">
                <mpath href="#oc-in-doc" />
              </animateMotion>
            </circle>

            {/* Output Conduits (Highlight Active Kleene State) */}
            {[
              { id: 'TRUE', href: '#oc-out-true', color: '#059669' },
              { id: 'INDETERMINATE', href: '#oc-out-indet', color: '#D97706' },
              { id: 'FALSE', href: '#oc-out-false', color: '#E11D48' },
            ].map((branch) => {
              const active = branch.id === kleeneState;
              return (
                <g key={branch.id}>
                  <use
                    href={branch.href}
                    stroke={active ? branch.color : '#E7E4DC'}
                    strokeWidth={active ? '3.2' : '2'}
                    fill="none"
                    className={active ? 'omni-beam-flow-fast' : undefined}
                  />
                  {active && (
                    <>
                      <circle r="5" fill={branch.color}>
                        <animateMotion dur="1.15s" repeatCount="indefinite">
                          <mpath href={branch.href} />
                        </animateMotion>
                      </circle>
                      <circle r="3.5" fill="#141311">
                        <animateMotion dur="1.15s" begin="0.58s" repeatCount="indefinite">
                          <mpath href={branch.href} />
                        </animateMotion>
                      </circle>
                    </>
                  )}
                </g>
              );
            })}

            {/* Input Node 1: Policy Rulebook */}
            <g>
              <rect x="14" y="38" width="142" height="64" rx="14" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.5" />
              <circle cx="30" cy="57" r="4" fill="#059669" />
              <text x="41" y="61" fill="#065F46" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                POLICY RULE
              </text>
              <text x="26" y="80" fill="#141311" fontSize="12" fontWeight="bold">
                GDPR.Art17
              </text>
              <text x="26" y="94" fill="#78716C" fontSize="9.5" fontFamily="monospace">
                retention &lt;= 90d
              </text>
            </g>

            {/* Input Node 2: Enterprise Evidence */}
            <g>
              <rect x="14" y="136" width="142" height="64" rx="14" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.5" />
              <circle cx="30" cy="155" r="4" fill="#D97706" />
              <text x="41" y="159" fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                CLAIM SPAN
              </text>
              <text x="26" y="178" fill="#141311" fontSize="12" fontWeight="bold">
                Vendor_DPA.pdf
              </text>
              <text x="26" y="192" fill="#78716C" fontSize="9.5" fontFamily="monospace">
                p.14 • Clause 4.2
              </text>
            </g>

            {/* Center Node: Symbolic Kleene Kernel */}
            <g>
              <rect
                x="256"
                y="72"
                width="128"
                height="92"
                rx="18"
                fill="#FFFFFF"
                stroke={activeKleene.color}
                strokeWidth="2.2"
              />
              <text x="320" y="98" textAnchor="middle" fill={activeKleene.color} fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                KLEENE GATE
              </text>
              <text x="320" y="119" textAnchor="middle" fill="#141311" fontSize="13.5" fontWeight="bold">
                Symbolic Kernel
              </text>
              <rect x="274" y="131" width="92" height="20" rx="10" fill="#F4F1EA" stroke="#E7E4DC" />
              <text x="320" y="144" textAnchor="middle" fill="#141311" fontSize="9" fontFamily="monospace" fontWeight="bold">
                0% HALLUCINATION
              </text>
            </g>

            {/* Output Nodes: TRUE / INDETERMINATE / FALSE */}
            {[
              { id: 'TRUE', y: 32, title: 'TRUE', sub: 'W3C PROV-O Lock', color: '#059669' },
              { id: 'INDETERMINATE', y: 94, title: 'INDETERMINATE', sub: 'Missing Evidence', color: '#D97706' },
              { id: 'FALSE', y: 156, title: 'FALSE', sub: 'Violation Proved', color: '#E11D48' },
            ].map((out) => {
              const active = out.id === kleeneState;
              return (
                <g
                  key={out.id}
                  onClick={() => setKleeneState(out.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x="476"
                    y={out.y}
                    width="150"
                    height="48"
                    rx="12"
                    fill={active ? '#FFFFFF' : '#F4F1EA'}
                    stroke={active ? out.color : '#E7E4DC'}
                    strokeWidth={active ? '2' : '1.2'}
                  />
                  <circle cx="493" cy={out.y + 24} r="5" fill={active ? out.color : '#A8A29E'} />
                  <text
                    x="505"
                    y={out.y + 21}
                    fill={active ? '#141311' : '#57534E'}
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {out.title}
                  </text>
                  <text x="505" y={out.y + 36} fill="#78716C" fontSize="9.5">
                    {out.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Verdict Readout */}
        <div
          className={`relative z-10 p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${activeKleene.softBg}`}
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            {kleeneState === 'TRUE' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            {kleeneState === 'INDETERMINATE' && <AlertTriangle className="h-4 w-4 shrink-0" />}
            {kleeneState === 'FALSE' && <XCircle className="h-4 w-4 shrink-0" />}
            <span>{activeKleene.ruleNote}</span>
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
            {activeKleene.verdictText}
          </span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. RIGHT COLUMN: HONEYPOT RADAR + 0.0ms CONVEYOR (5 COLS)           */}
      {/* =================================================================== */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {/* Widget A: Rotating Emerald Integrity Radar */}
        <div className="card p-6 relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                <Radar className="h-3.5 w-3.5" />
                <span>Live Proctoring Telemetry</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#141311] mt-0.5">
                Honeypot Integrity Radar
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10.5px] font-bold text-emerald-800">
              98.6% TRUST
            </span>
          </div>

          <div className="flex items-center gap-5">
            {/* Animated Conic Emerald Radar Dish */}
            <div className="relative h-28 w-28 shrink-0 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-center overflow-hidden shadow-inner">
              <div className="absolute inset-2.5 rounded-full border border-dashed border-stone-300" />
              <div className="absolute inset-7 rounded-full border border-stone-200" />
              {/* Rotating Radar Sweep Wedge */}
              <div
                className="absolute inset-0 rounded-full animate-radarSweep"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(5, 150, 105, 0.34) 0deg, rgba(16, 185, 129, 0.08) 55deg, transparent 85deg, transparent 360deg)',
                }}
              />
              {/* Pulsing Detection Blips */}
              <span className="absolute top-6 right-7 h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
              <span className="absolute top-6 right-7 h-2 w-2 rounded-full bg-emerald-600" />
              <span className="absolute bottom-7 left-7 h-2 w-2 rounded-full bg-amber-500" />
              <div className="relative z-10 h-3 w-3 rounded-full bg-[#141311] ring-4 ring-emerald-500/20" />
            </div>

            {/* Synchronized Signal Readouts */}
            <div className="flex-1 space-y-2 min-w-0">
              {radarChecks.map((chk) => (
                <div
                  key={chk.label}
                  className={`px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 text-xs ${
                    chk.active
                      ? 'bg-emerald-50/80 border-emerald-300 text-[#141311] shadow-2xs'
                      : 'bg-[#FAF9F6] border-[#E7E4DC] text-stone-600'
                  }`}
                >
                  <span className="truncate font-medium">{chk.label}</span>
                  <span
                    className={`font-mono text-[10px] font-bold shrink-0 ${
                      chk.active ? 'text-emerald-700' : 'text-stone-500'
                    }`}
                  >
                    {chk.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Widget B: Live Dual-Track Sub-50ms Queue Conveyor */}
        <div className="card p-6 flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                <Zap className="h-3.5 w-3.5" />
                <span>Dual-Track readyQueue</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#141311] mt-0.5">
                Pre-Warmed Question Conveyor
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F4F1EA] border border-[#E7E4DC] font-mono text-[10px] font-bold text-[#141311]">
              ~38ms POP
            </span>
          </div>

          <div className="space-y-2">
            {rotatedQueue.map((slot, idx) => (
              <div
                key={`${slot.code}-${queueShift}`}
                className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all animate-fadeIn ${
                  idx === 0
                    ? 'bg-emerald-50 border-emerald-300 shadow-2xs'
                    : 'bg-[#FAF9F6] border-[#E7E4DC]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold shrink-0 ${
                      idx === 0
                        ? 'bg-[#141311] text-white'
                        : 'bg-white text-stone-700 border border-[#E7E4DC]'
                    }`}
                  >
                    {slot.code}
                  </span>
                  <span className="text-xs font-semibold text-[#141311] truncate">
                    {slot.title}
                  </span>
                </div>
                <span
                  className={`font-mono text-[9.5px] font-bold shrink-0 ${
                    idx === 0 ? 'text-emerald-700' : 'text-stone-500'
                  }`}
                >
                  {idx === 0 ? 'SERVING ~38ms' : slot.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
