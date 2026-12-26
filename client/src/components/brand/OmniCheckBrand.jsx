import React, { useId } from 'react';
import { Link } from 'react-router-dom';

const ACCENT_MAP = {
  cobalt: {
    auraFrom: 'rgba(37, 99, 235, 0.36)',
    auraTo: 'rgba(6, 182, 212, 0.28)',
    ringOuter: '#38BDF8',
    ringInner: '#6366F1',
    dot: '#22D3EE',
    text: 'text-blue-600',
    textDark: 'text-cyan-300',
    bar: 'from-indigo-700 via-blue-600 to-cyan-500',
  },
  indigo: {
    auraFrom: 'rgba(79, 70, 229, 0.38)',
    auraTo: 'rgba(37, 99, 235, 0.25)',
    ringOuter: '#818CF8',
    ringInner: '#22D3EE',
    dot: '#818CF8',
    text: 'text-indigo-700',
    textDark: 'text-indigo-300',
    bar: 'from-indigo-800 via-indigo-500 to-blue-500',
  },
  cyan: {
    auraFrom: 'rgba(6, 182, 212, 0.36)',
    auraTo: 'rgba(37, 99, 235, 0.24)',
    ringOuter: '#22D3EE',
    ringInner: '#3B82F6',
    dot: '#06B6D4',
    text: 'text-cyan-700',
    textDark: 'text-cyan-300',
    bar: 'from-blue-600 via-cyan-500 to-teal-400',
  },
  emerald: {
    auraFrom: 'rgba(16, 185, 129, 0.34)',
    auraTo: 'rgba(6, 182, 212, 0.24)',
    ringOuter: '#34D399',
    ringInner: '#06B6D4',
    dot: '#10B981',
    text: 'text-emerald-700',
    textDark: 'text-emerald-300',
    bar: 'from-emerald-600 via-teal-500 to-cyan-500',
  },
  violet: {
    auraFrom: 'rgba(124, 58, 237, 0.35)',
    auraTo: 'rgba(37, 99, 235, 0.25)',
    ringOuter: '#A78BFA',
    ringInner: '#38BDF8',
    dot: '#8B5CF6',
    text: 'text-violet-700',
    textDark: 'text-violet-300',
    bar: 'from-indigo-800 via-violet-600 to-blue-500',
  },
  rose: {
    auraFrom: 'rgba(244, 63, 94, 0.32)',
    auraTo: 'rgba(99, 102, 241, 0.22)',
    ringOuter: '#FB7185',
    ringInner: '#6366F1',
    dot: '#F43F5E',
    text: 'text-rose-700',
    textDark: 'text-rose-300',
    bar: 'from-rose-600 via-indigo-600 to-blue-500',
  },
};

/**
 * 1. OmniCheckLogo — Canonical layered multi-ring vector SVG emblem.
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
        <linearGradient id={`oc-bg-${uid}`} x1="8" y1="6" x2="120" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#060C1D" />
          <stop offset="52%" stopColor="#0F1D3D" />
          <stop offset="100%" stopColor="#060C1D" />
        </linearGradient>
        <radialGradient id={`oc-aura-${uid}`} cx="64" cy="56" r="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#06B6D4" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#060C1D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`oc-outer-${uid}`} x1="16" y1="16" x2="112" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="48%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={`oc-hex-${uid}`} x1="32" y1="24" x2="96" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#312E81" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`oc-hexfill-${uid}`} x1="34" y1="28" x2="94" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`oc-check-${uid}`} x1="42" y1="74" x2="94" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#67E8F9" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#oc-bg-${uid})`} />
      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#oc-aura-${uid})`} />
      <rect
        x="5.5"
        y="5.5"
        width="117"
        height="117"
        rx="28.5"
        stroke={`url(#oc-outer-${uid})`}
        strokeOpacity="0.48"
        strokeWidth="2.2"
      />
      <path
        d="M 64 16 A 48 48 0 0 1 110.2 50.8"
        stroke="#22D3EE"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />
      <path
        d="M 111.2 72.8 A 48 48 0 1 1 52.4 17.4"
        stroke={`url(#oc-outer-${uid})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <circle
        cx="64"
        cy="64"
        r="38"
        stroke="#93C5FD"
        strokeOpacity="0.25"
        strokeWidth="1.6"
        strokeDasharray="5 7"
      />
      <line x1="64" y1="11" x2="64" y2="17.5" stroke="#67E8F9" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="64" y1="110.5" x2="64" y2="117" stroke="#6366F1" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="11" y1="64" x2="17.5" y2="64" stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="110.5" y1="64" x2="117" y2="64" stroke="#22D3EE" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M64 29L94.3 46.5V81.5L64 99L33.7 81.5V46.5L64 29Z"
        fill={`url(#oc-hexfill-${uid})`}
        stroke={`url(#oc-hex-${uid})`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="64" cy="29" r="3.6" fill="#06B6D4" />
      <circle cx="94.3" cy="81.5" r="3.6" fill="#10B981" />
      <circle cx="33.7" cy="81.5" r="3.6" fill="#6366F1" />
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
 * 2. OmniCheckWordmark — Icon container + bold two-tone Outfit wordmark + optional badge + uppercase subtitle.
 */
export function OmniCheckWordmark({
  variant = 'light',
  to = null,
  badge = null,
  subtitle = null,
  size = 'md',
  className = '',
}) {
  const isDark = variant === 'dark';
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const content = (
    <span className={`group inline-flex items-center gap-3 select-none ${className}`}>
      <span className="inline-flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-[1.04] shadow-sm">
        <OmniCheckLogo className={iconSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="inline-flex items-center gap-2">
          <span className={`font-display font-extrabold tracking-tight ${titleSize}`}>
            <span className={isDark ? 'text-white' : 'text-[#060C1D]'}>OMNI</span>
            <span className={isDark ? 'text-cyan-400' : 'text-blue-600'}>-</span>
            <span className={isDark ? 'gradient-text-dark' : 'gradient-text'}>CHECK</span>
          </span>
          {badge && (
            <span
              className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border ${
                isDark
                  ? 'bg-cyan-400/[0.12] text-cyan-300 border-cyan-400/25'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {badge}
            </span>
          )}
        </span>
        {subtitle && (
          <span
            className={`mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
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
 * 3. KineticLogoCenterpiece — Dark glass circular lens with counter-rotating dashed orbital
 * telemetry rings and a soft pulsing chromatic aura.
 */
export function KineticLogoCenterpiece({
  size = 'md',
  accent = 'cobalt',
  className = '',
}) {
  const palette = ACCENT_MAP[accent] || ACCENT_MAP.cobalt;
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
      {/* Pulsing Chromatic Aura */}
      <div
        className="absolute inset-2 rounded-full blur-2xl animate-auraPulse pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${palette.auraFrom} 0%, ${palette.auraTo} 55%, transparent 75%)`,
        }}
      />

      {/* Outer Counter-Clockwise Dashed Telemetry Ring */}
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
          strokeOpacity="0.38"
          strokeWidth="1.25"
          strokeDasharray="6 8"
        />
        <circle cx="80" cy="6" r="3" fill={palette.dot} />
        <circle cx="154" cy="80" r="2.2" fill={palette.ringInner} fillOpacity="0.85" />
      </svg>

      {/* Inner Clockwise Precision Dashed Ring */}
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
          strokeOpacity="0.45"
          strokeWidth="1.4"
          strokeDasharray="12 6 3 6"
        />
        <circle cx="21" cy="80" r="2.6" fill={palette.ringOuter} />
      </svg>

      {/* Dark Glass Circular Lens Housing */}
      <div
        className="relative z-10 rounded-full flex items-center justify-center border border-white/15 bg-[#060C1D]/90 backdrop-blur-xl shadow-[0_14px_40px_rgba(6,12,29,0.75)]"
        style={{ width: dims.lens, height: dims.lens }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
        <OmniCheckLogo size={dims.logo} />
      </div>
    </div>
  );
}

/**
 * 4. OmniCheckLoader — Unified OS loading screen across all views, modals, and async states.
 */
export function OmniCheckLoader({
  label = 'SYNCING WORKSPACE...',
  sublabel = null,
  accent = 'cobalt',
  size = 'md',
  dark = false,
  fullScreen = false,
  className = '',
}) {
  const palette = ACCENT_MAP[accent] || ACCENT_MAP.cobalt;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center text-center ${
        fullScreen
          ? dark
            ? 'min-h-screen w-full dark-hero px-6 py-16'
            : 'min-h-[calc(100vh-4.5rem)] w-full bg-[#F4F7FC] px-6 py-16'
          : 'w-full py-12 px-6'
      } ${className}`}
    >
      <KineticLogoCenterpiece size={size} accent={accent} />

      <div className="mt-5 flex flex-col items-center gap-2">
        <div
          className={`inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] ${
            dark ? palette.textDark : palette.text
          }`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: palette.dot }}
          />
          <span>{label}</span>
        </div>

        {sublabel && (
          <p className={`text-xs max-w-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {sublabel}
          </p>
        )}

        {/* Crisp Monospace Telemetry Sweep Bar */}
        <div
          className={`mt-1.5 h-1 w-40 rounded-full overflow-hidden ${
            dark ? 'bg-white/10' : 'bg-slate-200'
          }`}
        >
          <div
            className={`h-full w-1/3 rounded-full bg-gradient-to-r ${palette.bar} omni-progress-bar`}
          />
        </div>
      </div>
    </div>
  );
}
