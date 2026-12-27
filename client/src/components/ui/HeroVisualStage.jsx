import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TiltSpotlightCard } from './MotionPrimitives';
import { OmniCheckLogo } from '../brand/OmniCheckBrand';
import {
  ShieldCheck,
  ScanEye,
  Zap,
  CheckCircle2,
  GitBranch,
  ArrowUpRight,
  Radio,
  Code2,
} from 'lucide-react';

const HERO_SCENES = [
  {
    id: 'compliance',
    tab: 'Policy Audit',
    icon: ShieldCheck,
    image: '/images/module-compliance.jpg',
    imageAlt: 'Enterprise compliance specialist verifying formal policy contracts in a sunlit workspace',
    badge: '3-VALUED KLEENE ENGINE',
    verdictPill: 'KLEENE: TRUE • 98.4%',
    verdictTone: 'bg-emerald-600 text-white',
    floatingTopLabel: 'W3C PROV-O LINEAGE',
    floatingTopVal: '14 Spans Verified',
    floatingBottomLabel: 'RULE LATENCY',
    floatingBottomVal: '14ms • 0 Hallucinations',
    route: '/compliance',
    cta: 'Open Compliance Kernel',
    pins: [
      { top: '22%', left: '16%', label: 'GDPR §17 • PASS', tone: 'bg-emerald-600 text-white' },
      { top: '54%', left: '54%', label: 'SOC2 AES-256 • LINKED', tone: 'bg-white/95 text-[#141311] border border-emerald-300' },
      { top: '72%', left: '20%', label: 'ANNEX B • PROV-O NODE', tone: 'bg-amber-500 text-white' },
    ],
  },
  {
    id: 'proctor',
    tab: 'AI Proctoring',
    icon: ScanEye,
    image: '/images/module-proctor.jpg',
    imageAlt: 'Executive candidate completing a live AI-proctored video interview in a bright modern office',
    badge: '15-MILESTONE PROCTOR',
    verdictPill: 'INTEGRITY: 99.4%',
    verdictTone: 'bg-amber-600 text-white',
    floatingTopLabel: 'MILESTONE 7 HONEYPOT',
    floatingTopVal: 'Bluff Probe Passed',
    floatingBottomLabel: 'GAZE & AUDIO TELEMETRY',
    floatingBottomVal: '30 FPS • 0 Flags',
    route: '/hr-suite',
    cta: 'Launch Interview Suite',
  },
  {
    id: 'assessment',
    tab: 'Fast Coding',
    icon: Zap,
    image: '/images/module-assessment.jpg',
    imageAlt: 'Clean minimalist daylight software engineering desk running sub-50ms adaptive coding assessments',
    badge: 'DUAL-TRACK READYQUEUE',
    verdictPill: 'SERVE TIME: ~38ms',
    verdictTone: 'bg-[#141311] text-white',
    floatingTopLabel: 'PRE-WARMED SLOTS',
    floatingTopVal: '4 / 4 Cached Live',
    floatingBottomLabel: 'TOPIC ISOLATION',
    floatingBottomVal: '0% Context Bleed',
    route: '/employee',
    cta: 'Try Adaptive Assessment',
  },
];

const QUEUE_SLOTS = ['T1-RESUME', 'T2-ARCH', 'MCQ-ASYNC', 'T1-DEEP'];

export default function HeroVisualStage({ clock }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeQueueIdx, setActiveQueueIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const q = setInterval(() => {
      setActiveQueueIdx((prev) => (prev + 1) % QUEUE_SLOTS.length);
    }, 1500);
    return () => clearInterval(q);
  }, []);

  const scene = HERO_SCENES[activeIdx] || HERO_SCENES[0];

  return (
    <div className="relative">
      {/* Warm Daylight Halo Behind Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[40px] blur-3xl opacity-75"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, rgba(16, 185, 129, 0.24), transparent 56%), radial-gradient(circle at 80% 75%, rgba(245, 158, 11, 0.22), transparent 56%)',
        }}
      />

      {/* Main 3D Tilt Interactive Visual Product Viewport */}
      <TiltSpotlightCard
        maxTilt={4}
        className="relative z-10 rounded-[28px] bg-white border border-[#E7E4DC] shadow-lift p-2.5 sm:p-3"
      >
        {/* Top Window Chrome + Visual Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1.5 pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="ml-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500 hidden sm:inline">
              OMNI-CHECK LIVE STUDIO
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC]">
            {HERO_SCENES.map((s, idx) => {
              const Icon = s.icon;
              const selected = idx === activeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#141311] text-white shadow-xs'
                      : 'text-stone-600 hover:text-[#141311]'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{s.tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Photographic Interactive Visual Stage */}
        <div className="relative aspect-[16/11] w-full rounded-[20px] overflow-hidden bg-[#F4F1EA] border border-[#E7E4DC]">
          {/* Cross-fading High-Res Curated Enterprise Photographs with Cinema Ken Burns Motion */}
          {HERO_SCENES.map((item, idx) => (
            <img
              key={item.id}
              src={item.image}
              alt={item.imageAlt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                idx === activeIdx
                  ? 'opacity-100 scale-100 animate-kenBurns'
                  : 'opacity-0 scale-105 pointer-events-none'
              }`}
            />
          ))}

          {/* Soft Warm Daylight Editorial Vignette so HUD Overlays Pop Cleanly */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-[#141311]/12 to-white/15 pointer-events-none"
          />

          {/* Continuous Live Emerald Optical Laser Scanner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-16 animate-laserScan z-10"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.28) 55%, rgba(245,158,11,0.12) 100%)',
              borderBottom: '2px solid rgba(16,185,129,0.85)',
            }}
          />

          {/* Top-Left Live Kernel Status Pill */}
          <div className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E4DC] shadow-sm">
            <OmniCheckLogo size={18} animated />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#141311]">
              {scene.badge}
            </span>
          </div>

          {/* Top-Right Verdict Pill */}
          <div
            className={`absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider shadow-md ${scene.verdictTone}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{scene.verdictPill}</span>
          </div>

          {/* SCENE-SPECIFIC LIVE ANIMATED VISUAL OVERLAYS */}
          {scene.id === 'compliance' && (
            <div className="absolute inset-0 z-20 pointer-events-none">
              {scene.pins.map((pin, i) => (
                <div
                  key={pin.label}
                  style={{ top: pin.top, left: pin.left, animationDelay: `${i * 0.8}s` }}
                  className={`absolute inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-bold shadow-lg backdrop-blur-md animate-floatPill ${pin.tone}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  <span>{pin.label}</span>
                </div>
              ))}
            </div>
          )}

          {scene.id === 'proctor' && (
            <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
              {/* Biometric Tracking Corner Reticle */}
              <div className="relative w-44 h-36 sm:w-52 sm:h-40">
                <span className="absolute top-0 left-0 w-5 h-5 border-t-[2.5px] border-l-[2.5px] border-emerald-400 rounded-tl-md" />
                <span className="absolute top-0 right-0 w-5 h-5 border-t-[2.5px] border-r-[2.5px] border-emerald-400 rounded-tr-md" />
                <span className="absolute bottom-0 left-0 w-5 h-5 border-b-[2.5px] border-l-[2.5px] border-amber-400 rounded-bl-md" />
                <span className="absolute bottom-0 right-0 w-5 h-5 border-b-[2.5px] border-r-[2.5px] border-amber-400 rounded-br-md" />
                <div className="absolute -bottom-7 inset-x-0 flex justify-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-emerald-200 shadow-md">
                    <Radio className="h-3 w-3 text-emerald-600 animate-pulse" />
                    <span className="font-mono text-[9.5px] font-bold text-[#141311]">
                      GAZE NOMINAL • 1 FACE
                    </span>
                    <span className="flex items-end gap-0.5 h-3">
                      {[0, 1, 2, 3, 4].map((b) => (
                        <span
                          key={b}
                          style={{ animationDelay: `${b * 140}ms` }}
                          className="w-0.5 h-full bg-emerald-600 rounded-full animate-equalizer"
                        />
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {scene.id === 'assessment' && (
            <div className="absolute inset-x-4 top-16 z-20 pointer-events-none flex flex-col gap-2.5">
              {/* Floating Light Glass Coding MCQ Card */}
              <div className="max-w-[270px] rounded-2xl bg-white/95 backdrop-blur-md border border-[#E7E4DC] p-3 shadow-lg animate-floatPill">
                <div className="flex items-center justify-between mb-1.5 font-mono text-[9.5px]">
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <Code2 className="h-3 w-3" /> ASYNC MCQ • PRE-WARMED
                  </span>
                  <span className="text-amber-700 font-bold">~38ms</span>
                </div>
                <div className="rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] px-2.5 py-1.5 font-mono text-[10px] text-[#141311] leading-relaxed">
                  <div><span className="text-emerald-700">await</span> Promise.allSettled(jobs);</div>
                  <div className="text-stone-500">{'// ReadyQueue Turn #4 served'}</div>
                </div>
              </div>

              {/* Animated Dual-Track Queue Strip */}
              <div className="inline-flex items-center gap-1.5 self-start bg-white/95 backdrop-blur-md border border-[#E7E4DC] rounded-full px-2.5 py-1.5 shadow-md">
                {QUEUE_SLOTS.map((slot, i) => (
                  <span
                    key={slot}
                    className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold transition-all duration-300 ${
                      i === activeQueueIdx
                        ? 'bg-emerald-600 text-white scale-105'
                        : 'bg-[#F4F1EA] text-stone-600'
                    }`}
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Frosted Bar Inside Viewport */}
          <div className="absolute bottom-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-white/80 px-4 py-2.5 shadow-lift">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <GitBranch className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-stone-500">
                  {scene.floatingTopLabel} • {clock}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#141311] truncate">
                  {scene.floatingTopVal} — <span className="text-emerald-700">{scene.floatingBottomVal}</span>
                </div>
              </div>
            </div>
            <Link
              to={scene.route}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#141311] hover:bg-emerald-800 text-white text-[11px] font-semibold transition-colors shrink-0"
            >
              <span className="hidden sm:inline">Try Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </TiltSpotlightCard>

      {/* Orbiting Floating Glassmorphic KPI Pill #1 (Top-Right Outside Frame) */}
      <div className="hidden xl:flex items-center gap-2.5 absolute -top-5 -right-5 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E7E4DC] px-4 py-2.5 shadow-lift animate-floatPill">
        <span className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-mono text-xs font-extrabold">
          0%
        </span>
        <div>
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-stone-500">
            Hallucination Rate
          </div>
          <div className="text-xs font-bold text-[#141311]">Kleene Symbolic Proof</div>
        </div>
      </div>

      {/* Orbiting Floating Glassmorphic KPI Pill #2 (Bottom-Left Outside Frame) */}
      <div className="hidden xl:flex items-center gap-2.5 absolute -bottom-5 -left-5 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E7E4DC] px-4 py-2.5 shadow-lift animate-floatPillAlt">
        <span className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-mono text-[11px] font-extrabold">
          38ms
        </span>
        <div>
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-stone-500">
            Cache Turn Latency
          </div>
          <div className="text-xs font-bold text-[#141311]">Dual-Track ReadyQueue</div>
        </div>
      </div>
    </div>
  );
}
