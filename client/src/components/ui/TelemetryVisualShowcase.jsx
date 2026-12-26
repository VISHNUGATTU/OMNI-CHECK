import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealSection, TiltSpotlightCard } from './MotionPrimitives';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ScanEye,
  Zap,
  SlidersHorizontal,
  Maximize2,
  X,
} from 'lucide-react';

const STORYBOARD_STEPS = [
  {
    step: '01',
    tag: 'COMPLIANCE TELEMETRY',
    title: 'Policies to Provable Graphs.',
    image: '/images/telemetry-compliance.png',
    alt: 'Compliance telemetry flow: GDPR and SOC2 policy documents entering the Kleene Logic Engine and producing W3C PROV-O proofs',
    icon: ShieldCheck,
    accentPill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    highlights: [
      { value: '100%', label: 'Deterministic' },
      { value: '14ms', label: 'Rule Proof' },
    ],
    route: '/compliance',
    cta: 'Open Compliance Kernel',
  },
  {
    step: '02',
    tag: 'PROCTOR TELEMETRY',
    title: 'Live Gaze & Anti-Bluff Traps.',
    image: '/images/telemetry-proctor.png',
    alt: 'Proctored interview telemetry: 30 FPS browser surveillance, Milestone 7 Honeypot test, and 4-axis competency scorecard',
    icon: ScanEye,
    accentPill: 'bg-amber-50 text-amber-800 border-amber-200',
    highlights: [
      { value: '99.4%', label: 'Gaze Lock' },
      { value: 'M7', label: 'Honeypot Trap' },
    ],
    route: '/hr-suite',
    cta: 'Open Interview Suite',
  },
  {
    step: '03',
    tag: 'READYQUEUE TELEMETRY',
    title: 'Zero-Wait Coding Delivery.',
    image: '/images/telemetry-adaptive.png',
    alt: 'Zero-latency assessment telemetry: resume parsing into dual-track ReadyQueue serving coding MCQs in 0.0 seconds',
    icon: Zap,
    accentPill: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    highlights: [
      { value: '0.0s', label: 'Turn Wait' },
      { value: '0%', label: 'Context Bleed' },
    ],
    route: '/employee',
    cta: 'Launch Adaptive Test',
  },
  {
    step: '04',
    tag: 'HR STRATEGY TELEMETRY',
    title: 'Four Modes. One Click.',
    image: '/images/telemetry-hr.png',
    alt: 'HR Strategy telemetry: bulk Excel roster synced across 4 global evaluation modes with live analytics and PDF scorecards',
    icon: SlidersHorizontal,
    accentPill: 'bg-stone-100 text-stone-800 border-stone-300',
    highlights: [
      { value: '4 Modes', label: 'Global Sync' },
      { value: 'Auto PDF', label: 'Executive Report' },
    ],
    route: '/hr',
    cta: 'Open HR Console',
  },
];

export default function TelemetryVisualShowcase({ auditsCompleted, avgTurnLatencyMs }) {
  const lightboxRef = useRef(null);
  const [zoomedItem, setZoomedItem] = useState(null);

  const openLightbox = (item) => {
    setZoomedItem(item);
    const dlg = lightboxRef.current;
    if (dlg && !dlg.open) dlg.showModal();
  };

  const closeLightbox = () => {
    const dlg = lightboxRef.current;
    if (dlg && dlg.open) dlg.close();
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Live Kernel Pulse Summary Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px] font-semibold text-[#141311]">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{auditsCompleted.toLocaleString()} VERIFIED RUNS</span>
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px] font-semibold text-emerald-800">
          <span>{avgTurnLatencyMs}ms API • 0.0ms UI WAIT</span>
        </span>
      </div>

      {/* Open Alternating Visual Storyboard (All 4 Visuals Visible, Zero Forced Selection) */}
      <div className="space-y-10 sm:space-y-14">
        {STORYBOARD_STEPS.map((item, idx) => {
          const Icon = item.icon;
          const imageOnRight = idx % 2 === 1;

          return (
            <div
              key={item.step}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center"
            >
              {/* Large High-Resolution Visual Diagram */}
              <RevealSection
                direction={imageOnRight ? 'right' : 'left'}
                className={`lg:col-span-8 ${imageOnRight ? 'lg:order-2' : 'lg:order-1'}`}
              >
                <TiltSpotlightCard
                  maxTilt={2.2}
                  className="group rounded-[26px] bg-white border border-[#E7E4DC] shadow-soft hover:shadow-lift hover:border-emerald-300 transition-all overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(item)}
                    className="relative block w-full aspect-[1400/780] overflow-hidden bg-[#FAF9F6] cursor-zoom-in text-left"
                    aria-label={`Expand ${item.title} visual`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    {/* Subtle Hover Expand Pill */}
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141311]/90 text-white font-mono text-[10px] font-bold shadow-md">
                      <Maximize2 className="h-3 w-3" />
                      <span>EXPAND VIEW</span>
                    </span>
                  </button>
                </TiltSpotlightCard>
              </RevealSection>

              {/* Minimal Companion Callout (Zero Paragraphs) */}
              <RevealSection
                direction={imageOnRight ? 'left' : 'right'}
                delay={80}
                className={`lg:col-span-4 space-y-5 ${imageOnRight ? 'lg:order-1' : 'lg:order-2'}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-xl bg-[#141311] text-white font-mono text-xs font-bold flex items-center justify-center shadow-xs">
                    {item.step}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border ${item.accentPill}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.tag}</span>
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141311] tracking-tight leading-tight">
                  {item.title}
                </h3>

                {/* 2 Crisp Numeric Highlight Tiles */}
                <div className="grid grid-cols-2 gap-3">
                  {item.highlights.map((h) => (
                    <div
                      key={h.label}
                      className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]"
                    >
                      <div className="font-display text-xl sm:text-2xl font-extrabold text-[#141311]">
                        {h.value}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 mt-0.5">
                        {h.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link to={item.route} className="btn-primary text-xs px-5 py-2.5">
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/analytics"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-stone-600 hover:text-emerald-800 transition-colors"
                  >
                    <span>Analytics</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </RevealSection>
            </div>
          );
        })}
      </div>

      {/* Native Full-Screen Lightbox Dialog */}
      <dialog
        ref={lightboxRef}
        onClick={(e) => {
          if (e.target === lightboxRef.current) closeLightbox();
        }}
        className="w-[94vw] max-w-6xl rounded-3xl border border-[#E7E4DC] bg-white p-0 shadow-lift backdrop:bg-stone-900/60 backdrop:backdrop-blur-sm overflow-hidden"
      >
        {zoomedItem && (
          <div>
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E7E4DC] bg-[#FAF9F6]">
              <span className="font-display font-bold text-sm text-[#141311]">
                {zoomedItem.step} — {zoomedItem.title}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                className="p-1.5 rounded-xl bg-white border border-[#E7E4DC] text-stone-600 hover:text-[#141311]"
                aria-label="Close expanded view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={zoomedItem.image}
              alt={zoomedItem.alt}
              className="w-full h-auto block"
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
