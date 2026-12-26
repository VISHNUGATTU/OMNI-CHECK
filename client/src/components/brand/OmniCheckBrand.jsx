import React, { useId } from 'react';
import { Link } from 'react-router-dom';

const ACCENT_MAP = {
  emerald: {
    auraFrom: 'rgba(16, 185, 129, 0.24)',
    auraTo: 'rgba(245, 158, 11, 0.14)',
    ringOuter: '#059669',
    ringInner: '#D97706',
    dot: '#059669',
    text: 'text-emerald-800',
    bar: 'from-stone-900 via-emerald-600 to-amber-500',
  },
  amber: {
    auraFrom: 'rgba(245, 158, 11, 0.24)',
    auraTo: 'rgba(16, 185, 129, 0.14)',
    ringOuter: '#D97706',
    ringInner: '#059669',
    dot: '#D97706',
    text: 'text-amber-800',
    bar: 'from-amber-600 via-emerald-600 to-stone-900',
  },
  forest: {
    auraFrom: 'rgba(6, 95, 70, 0.22)',
    auraTo: 'rgba(16, 185, 129, 0.14)',
    ringOuter: '#065F46',
    ringInner: '#10B981',
    dot: '#065F46',
    text: 'text-emerald-900',
    bar: 'from-emerald-900 via-emerald-600 to-teal-500',
  },
  rose: {
    auraFrom: 'rgba(225, 29, 72, 0.18)',
    auraTo: 'rgba(245, 158, 11, 0.12)',
    ringOuter: '#E11D48',
    ringInner: '#D97706',
    dot: '#E11D48',
    text: 'text-rose-800',
    bar: 'from-rose-600 via-amber-500 to-stone-800',
  },
  // Graceful aliases for any legacy prop values so zero blue ever appears
  cobalt: null,
  indigo: null,
  cyan: null,
  violet: null,
};

function resolvePalette(accent) {
  return ACCENT_MAP[accent] || ACCENT_MAP.emerald;
}

/**
 * 1. OmniCheckLogo — Bespoke light architectural multi-ring vector SVG emblem.
 * Sharp at 24px favicon size and 160px hero centerpiece size.
 */
export function OmniCheckLogo({ className = 'h-9 w-9', size }) {
  const uid = useId().replace(/:/g, '');
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      className={`select-none shrink-0 ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`oc-paper-${uid}`} x1="6" y1="6" x2="122" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F4F1EA" />
        </linearGradient>
        <radialGradient id={`oc-aura-${uid}`} cx="64" cy="54" r="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`oc-outer-${uid}`} x1="16" y1="16" x2="112" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="52%" stopColor="#059669" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`oc-hex-${uid}`} x1="32" y1="24" x2="96" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id={`oc-hexfill-${uid}`} x1="34" y1="28" x2="94" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`oc-check-${uid}`} x1="42" y1="74" x2="94" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141311" />
          <stop offset="55%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#oc-paper-${uid})`} />
      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#oc-aura-${uid})`} />
      <rect x="5.5" y="5.5" width="117" height="117" rx="28.5" stroke="#DDD8CC" strokeWidth="2.4" />
      <path d="M 64 16 A 48 48 0 0 1 110.2 50.8" stroke="#D97706" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M 111.2 72.8 A 48 48 0 1 1 52.4 17.4" stroke={`url(#oc-outer-${uid})`} strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="64" cy="64" r="38" stroke="#141311" strokeOpacity="0.14" strokeWidth="1.6" strokeDasharray="5 7" />
      <line x1="64" y1="11" x2="64" y2="17.5" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="64" y1="110.5" x2="64" y2="117" stroke="#065F46" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="11" y1="64" x2="17.5" y2="64" stroke="#141311" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="110.5" y1="64" x2="117" y2="64" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M64 29L94.3 46.5V81.5L64 99L33.7 81.5V46.5L64 29Z"
        fill={`url(#oc-hexfill-${uid})`}
        stroke={`url(#oc-hex-${uid})`}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="64" cy="29" r="3.6" fill="#059669" />
      <circle cx="94.3" cy="81.5" r="3.6" fill="#D97706" />
      <circle cx="33.7" cy="81.5" r="3.6" fill="#141311" />
      <path
        d="M46 65.5L58.5 78L88 45.5"
        stroke={`url(#oc-check-${uid})`}
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 2. OmniCheckWordmark — Architectural emblem + bold two-tone Outfit wordmark + badge + subtitle.
 */
export function OmniCheckWordmark({
  to = null,
  badge = null,
  subtitle = null,
  size = 'md',
  className = '',
}) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const content = (
    <span className={`group inline-flex items-center gap-3 select-none ${className}`}>
      <span className="inline-flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-[1.05] shadow-xs">
        <OmniCheckLogo className={iconSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="inline-flex items-center gap-2">
          <span className={`font-display font-extrabold tracking-tight ${titleSize}`}>
            <span className="text-[#141311]">OMNI</span>
            <span className="text-emerald-600">-</span>
            <span className="gradient-text">CHECK</span>
          </span>
          {badge && (
            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-800 border-emerald-200">
              {badge}
            </span>
          )}
        </span>
        {subtitle && (
          <span className="mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-stone-500">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label="OMNI-CHECK Home" className="focus-visible:outline-none">
        {content}
      </Link>
    );
  }
  return content;
}

/**
 * 3. KineticLogoCenterpiece — Frosted light crystal glass lens with counter-rotating
 * dashed orbital rings (emerald & burnished gold) and soft luminous aura.
 */
export function KineticLogoCenterpiece({
  size = 'md',
  accent = 'emerald',
  className = '',
}) {
  const palette = resolvePalette(accent);
  const dims =
    size === 'sm'
      ? { box: 108, lens: 62, logo: 44 }
      : size === 'lg'
      ? { box: 196, lens: 108, logo: 76 }
      : { box: 148, lens: 82, logo: 58 };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: dims.box, height: dims.box }}
      aria-hidden="true"
    >
      {/* Luminous Soft Emerald & Champagne Aura */}
      <div
        className="absolute inset-2 rounded-full blur-2xl animate-auraPulse pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${palette.auraFrom} 0%, ${palette.auraTo} 58%, transparent 78%)`,
        }}
      />

      {/* Expanding Precision Sonar Ring */}
      <div
        className="absolute inset-4 rounded-full border border-emerald-500/25 omni-pulse-ring pointer-events-none"
      />

      {/* Outer Clockwise Dashed Telemetry Ring */}
      <svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full omni-orbit-cw pointer-events-none"
        fill="none"
      >
        <circle
          cx="80"
          cy="80"
          r="74"
          stroke={palette.ringOuter}
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeDasharray="6 8"
        />
        <circle cx="80" cy="6" r="3.4" fill={palette.dot} />
        <circle cx="154" cy="80" r="2.6" fill={palette.ringInner} />
      </svg>

      {/* Inner Counter-Clockwise Precision Dashed Ring */}
      <svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full omni-orbit-ccw pointer-events-none"
        fill="none"
      >
        <circle
          cx="80"
          cy="80"
          r="59"
          stroke={palette.ringInner}
          strokeOpacity="0.42"
          strokeWidth="1.4"
          strokeDasharray="12 6 3 6"
        />
        <circle cx="21" cy="80" r="2.8" fill={palette.ringOuter} />
      </svg>

      {/* Frosted Crystal White Circular Lens Housing */}
      <div
        className="relative z-10 rounded-full flex items-center justify-center border border-[#E7E4DC] bg-white/[0.96] backdrop-blur-xl shadow-lift"
        style={{ width: dims.lens, height: dims.lens }}
      >
        <OmniCheckLogo size={dims.logo} />
      </div>
    </div>
  );
}

/**
 * 4. OmniCheckLoader — Unified luminous light loading screen across all views and transitions.
 */
export function OmniCheckLoader({
  label = 'SYNCING WORKSPACE...',
  sublabel = null,
  accent = 'emerald',
  size = 'md',
  fullScreen = false,
  className = '',
}) {
  const palette = resolvePalette(accent);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center text-center ${
        fullScreen
          ? 'min-h-[calc(100vh-4rem)] w-full bg-[#FAF9F6] px-6 py-16'
          : 'w-full py-12 px-6'
      } ${className}`}
    >
      <KineticLogoCenterpiece size={size} accent={accent} />

      <div className="mt-5 flex flex-col items-center gap-2">
        <div
          className={`inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] ${palette.text}`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: palette.dot }}
          />
          <span>{label}</span>
        </div>

        {sublabel && (
          <p className="text-xs max-w-sm text-stone-500">
            {sublabel}
          </p>
        )}

        {/* Crisp Emerald-Gold Telemetry Sweep Bar */}
        <div className="mt-1.5 h-1 w-40 rounded-full overflow-hidden bg-[#E7E4DC]">
          <div
            className={`h-full w-1/3 rounded-full bg-gradient-to-r ${palette.bar} omni-progress-bar`}
          />
        </div>
      </div>
    </div>
  );
}
