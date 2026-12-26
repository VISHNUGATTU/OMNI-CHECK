import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TiltSpotlightCard } from './MotionPrimitives';
import {
  FileSearch,
  Video,
  Terminal,
  SlidersHorizontal,
  ArrowRight,
  ArrowUpRight,
  Play,
  Pause,
  Activity,
} from 'lucide-react';

const TELEMETRY_SCENES = [
  {
    id: 'compliance',
    label: 'Compliance Audit',
    shortTag: '01 • KLEENE',
    icon: FileSearch,
    image: '/images/telemetry-compliance.png',
    alt: 'Visual diagram showing GDPR and SOC2 policy documents entering the OMNI-CHECK Kleene Logic Engine and producing W3C PROV-O verified proofs',
    caption: 'Policies compiled into provable W3C graphs.',
    liveSignal: 'GDPR §17 • TRUE • 14ms',
    route: '/compliance',
    cta: 'Open Compliance Kernel',
  },
  {
    id: 'interviews',
    label: 'Proctored Interview',
    shortTag: '02 • PROCTOR',
    icon: Video,
    image: '/images/telemetry-proctor.png',
    alt: 'Visual diagram showing live 30 FPS browser proctoring, Milestone 7 Honeypot anti-bluff trap, and 4-axis competency scorecard',
    caption: 'Live gaze tracking & Milestone 7 anti-bluff traps.',
    liveSignal: 'GAZE 99.4% • HONEYPOT M7 PASS',
    route: '/hr-suite',
    cta: 'Open Interview Suite',
  },
  {
    id: 'adaptive',
    label: '0.0s Adaptive Test',
    shortTag: '03 • 0ms QUEUE',
    icon: Terminal,
    image: '/images/telemetry-adaptive.png',
    alt: 'Visual diagram showing resume parsing into dual-track pre-warming and ReadyQueue delivering coding MCQs in 0.0 seconds',
    caption: 'Pre-warmed questions served in 0.0 seconds.',
    liveSignal: 'READYQUEUE 4/4 • 0.0ms WAIT',
    route: '/employee',
    cta: 'Launch Adaptive Test',
  },
  {
    id: 'hr',
    label: 'HR Strategy OS',
    shortTag: '04 • 4 MODES',
    icon: SlidersHorizontal,
    image: '/images/telemetry-hr.png',
    alt: 'Visual diagram showing bulk Excel roster sync across 4 global HR modes producing live analytics and executive PDF dossiers',
    caption: 'Four global HR modes synced in one click.',
    liveSignal: '4 MODES SYNCED • AUTO PDF',
    route: '/hr',
    cta: 'Open HR Console',
  },
];

export default function TelemetryVisualShowcase({
  clock,
  auditsCompleted,
  avgTurnLatencyMs,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TELEMETRY_SCENES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = TELEMETRY_SCENES[activeIdx] || TELEMETRY_SCENES[0];

  return (
    <div className="space-y-6">
      {/* Compact Single-Row Visual Switcher + Live Clock */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]"
          role="tablist"
          aria-label="Telemetry Modules"
        >
          {TELEMETRY_SCENES.map((scene, idx) => {
            const Icon = scene.icon;
            const active = idx === activeIdx;
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#141311] text-white shadow-xs'
                    : 'text-stone-600 hover:text-[#141311] hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{scene.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-800 font-bold">
            <span
              className={`h-2 w-2 rounded-full bg-emerald-500 ${paused ? '' : 'animate-pulse'}`}
            />
            {paused ? 'PAUSED' : 'LIVE'}
          </span>
          <span className="text-stone-300">|</span>
          <span className="text-stone-700 font-semibold">{current.liveSignal}</span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="ml-1 p-1 rounded-full bg-white border border-[#E7E4DC] text-stone-600 hover:text-[#141311] transition-colors cursor-pointer"
            aria-label={paused ? 'Resume auto-cycle' : 'Pause auto-cycle'}
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {/* Main High-Resolution Visual Explainer Frame */}
      <TiltSpotlightCard
        maxTilt={2.2}
        className="rounded-[28px] bg-white border border-[#E7E4DC] shadow-lift overflow-hidden"
      >
        <div className="relative aspect-[1400/780] w-full bg-[#FAF9F6] overflow-hidden">
          {TELEMETRY_SCENES.map((scene, idx) => (
            <img
              key={scene.id}
              src={scene.image}
              alt={scene.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                idx === activeIdx
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[1.015] pointer-events-none'
              }`}
            />
          ))}

          {/* Subtle Optical Telemetry Sweep Across Visual */}
          {!paused && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-14 animate-laserScan opacity-55"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.16) 100%)',
                borderBottom: '1.5px solid rgba(16,185,129,0.55)',
              }}
            />
          )}
        </div>

        {/* Minimal Single-Line Caption & Direct Action Footer */}
        <div className="px-5 sm:px-7 py-4 bg-white border-t border-[#E7E4DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Activity className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-display font-bold text-base sm:text-lg text-[#141311] truncate">
                {current.caption}
              </div>
              <div className="font-mono text-[10.5px] text-stone-500">
                {auditsCompleted.toLocaleString()} verified runs • {avgTurnLatencyMs}ms API • {clock}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link to={current.route} className="btn-primary text-xs px-4 py-2.5">
              <span>{current.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link to="/analytics" className="btn-secondary text-xs px-3.5 py-2.5">
              <span>Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </TiltSpotlightCard>

      {/* 4-Card Visual Preview Filmstrip (Click Any Visual to Inspect) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {TELEMETRY_SCENES.map((scene, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white ${
                active
                  ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-soft -translate-y-0.5'
                  : 'border-[#E7E4DC] hover:border-emerald-300 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="relative aspect-[1400/780] w-full overflow-hidden bg-[#FAF9F6] border-b border-[#E7E4DC]">
                <img
                  src={scene.image}
                  alt={scene.label}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="font-display font-bold text-xs text-[#141311] truncate">
                  {scene.label}
                </span>
                <span
                  className={`font-mono text-[9.5px] font-bold shrink-0 ${
                    active ? 'text-emerald-700' : 'text-stone-400'
                  }`}
                >
                  {scene.shortTag}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
