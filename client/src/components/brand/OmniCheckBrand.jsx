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
  cobalt: null,
  indigo: null,
  cyan: null,
  violet: null,
};

function resolvePalette(accent) {
  return ACCENT_MAP[accent] || ACCENT_MAP.emerald;
}

/**
 * 1. OmniCheckLogo — Official OMNI-CHECK independent company brand mark:
 * Orchestrated Multi-agent Network ("C" control orbit + 2 input agent nodes)
 * feeding via W3C PROV-O provenance bridges into the central "O" Control Kernel,
 * emitting a verified Burnished Gold deterministic verdict through the open gate.
 *
 * When `animated` is true, live provenance energy pulses travel from both input
 * agent nodes into the central "O" kernel and fire out into the Gold verdict node.
 */
export function OmniCheckLogo({ className = 'h-9 w-9', size, animated = false }) {
  const uid = useId().replace(/:/g, '');
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      className={`select-none shrink-0 ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`oc-carbon-${uid}`} x1="84" y1="84" x2="392" y2="428" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#262421" />
          <stop offset="55%" stopColor="#141311" />
          <stop offset="100%" stopColor="#0B0B0A" />
        </linearGradient>
        <linearGradient id={`oc-forest-${uid}`} x1="170" y1="107" x2="256" y2="405" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#044434" />
        </linearGradient>
        <linearGradient id={`oc-emerald-${uid}`} x1="170" y1="340" x2="340" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="52%" stopColor="#059669" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id={`oc-gold-${uid}`} x1="256" y1="256" x2="460" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <mask id={`oc-ring-mask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="#FFFFFF" />
          <circle cx="170" cy="107" r="42" fill="#000000" />
          <circle cx="170" cy="405" r="42" fill="#000000" />
        </mask>
        <mask id={`oc-kernel-hollow-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="#FFFFFF" />
          <circle cx="256" cy="256" r="38" fill="#000000" />
        </mask>

        {animated && (
          <>
            <path id={`oc-flow-top-${uid}`} d="M 170 107 L 256 256" />
            <path id={`oc-flow-bot-${uid}`} d="M 170 405 L 256 256" />
            <path id={`oc-flow-out-${uid}`} d="M 256 256 L 428 256" />
          </>
        )}
      </defs>

      {/* Outer Carbon "C" Network Orbit */}
      <path
        d="M 391.5 361.9 A 172 172 0 1 1 391.5 150.1"
        stroke={`url(#oc-carbon-${uid})`}
        strokeWidth="38"
        strokeLinecap="butt"
        mask={`url(#oc-ring-mask-${uid})`}
      />

      {/* W3C PROV-O Provenance Bridges + Central "O" Control Kernel */}
      <g mask={`url(#oc-kernel-hollow-${uid})`}>
        <line x1="170" y1="107" x2="256" y2="256" stroke={`url(#oc-forest-${uid})`} strokeWidth="24" />
        <line x1="170" y1="405" x2="256" y2="256" stroke={`url(#oc-forest-${uid})`} strokeWidth="24" />
        <line x1="256" y1="256" x2="428" y2="256" stroke={`url(#oc-gold-${uid})`} strokeWidth="24" />
        <circle cx="256" cy="256" r="54" stroke={`url(#oc-emerald-${uid})`} strokeWidth="32" />

        {/* Live Animated Provenance Packets Flowing Through the Official Logo */}
        {animated && (
          <>
            <circle r="11" fill="#6EE7B7">
              <animateMotion dur="1.4s" repeatCount="indefinite">
                <mpath href={`#oc-flow-top-${uid}`} />
              </animateMotion>
            </circle>
            <circle r="11" fill="#6EE7B7">
              <animateMotion dur="1.4s" begin="0.2s" repeatCount="indefinite">
                <mpath href={`#oc-flow-bot-${uid}`} />
              </animateMotion>
            </circle>
            <circle r="12" fill="#FEF3C7">
              <animateMotion dur="1.4s" begin="0.7s" repeatCount="indefinite">
                <mpath href={`#oc-flow-out-${uid}`} />
              </animateMotion>
            </circle>
          </>
        )}
      </g>

      {/* Three Orchestrated Triad Nodes (120° Symmetry) */}
      <circle cx="170" cy="107" r="28" fill={`url(#oc-emerald-${uid})`}>
        {animated && (
          <animate attributeName="r" values="26;32;26" dur="1.4s" repeatCount="indefinite" />
        )}
      </circle>
      <circle cx="170" cy="405" r="28" fill={`url(#oc-emerald-${uid})`}>
        {animated && (
          <animate attributeName="r" values="26;32;26" dur="1.4s" begin="0.2s" repeatCount="indefinite" />
        )}
      </circle>
      <circle cx="428" cy="256" r="32" fill={`url(#oc-gold-${uid})`}>
        {animated && (
          <animate attributeName="r" values="30;37;30" dur="1.4s" begin="0.7s" repeatCount="indefinite" />
        )}
      </circle>

      {/* Expanding Kernel Pulse Ring During Active Loading */}
      {animated && (
        <circle cx="256" cy="256" r="54" stroke="#10B981" strokeWidth="8" fill="none" opacity="0">
          <animate attributeName="r" values="54;94" dur="1.4s" begin="0.45s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.75;0" dur="1.4s" begin="0.45s" repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  );
}

/**
 * 2. OmniCheckWordmark — Standalone company mark + crisp single-line Outfit wordmark.
 */
export function OmniCheckWordmark({
  to = null,
  badge = null,
  subtitle = null,
  size = 'md',
  className = '',
}) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[1.15rem]';

  const content = (
    <span className={`group inline-flex items-center gap-2.5 select-none whitespace-nowrap ${className}`}>
      <span className="inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.06] shrink-0">
        <OmniCheckLogo className={iconSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span className={`font-display font-extrabold tracking-tight ${titleSize}`}>
            <span className="text-[#141311]">OMNI</span>
            <span className="text-emerald-600">-</span>
            <span className="gradient-text">CHECK</span>
          </span>
          {badge && (
            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-800 border-emerald-200 whitespace-nowrap">
              {badge}
            </span>
          )}
        </span>
        {subtitle && (
          <span className="mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-stone-500 whitespace-nowrap">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label="OMNI-CHECK Home" className="focus-visible:outline-none inline-flex items-center">
        {content}
      </Link>
    );
  }
  return content;
}

/**
 * 3. KineticLogoCenterpiece — Frosted light crystal glass lens housing the live
 * animated OMNI-CHECK logo surrounded by counter-rotating emerald & gold orbital rings.
 */
export function KineticLogoCenterpiece({
  size = 'md',
  accent = 'emerald',
  animated = true,
  className = '',
}) {
  const palette = resolvePalette(accent);
  const dims =
    size === 'sm'
      ? { box: 108, lens: 64, logo: 44 }
      : size === 'lg'
      ? { box: 196, lens: 112, logo: 78 }
      : { box: 148, lens: 84, logo: 58 };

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
      <div className="absolute inset-4 rounded-full border border-emerald-500/25 omni-pulse-ring pointer-events-none" />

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
        <OmniCheckLogo size={dims.logo} animated={animated} />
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
      <KineticLogoCenterpiece size={size} accent={accent} animated />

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

/**
 * 5. OmniCheckMiniLoader — Compact animated logo indicator for inline buttons,
 * saving chips, caching badges, and live chat thinking indicators.
 */
export function OmniCheckMiniLoader({ size = 20, label = null, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
      <span
        className="relative inline-flex items-center justify-center rounded-full bg-white/95 border border-[#E7E4DC] p-0.5 shadow-2xs shrink-0"
        style={{ width: size + 6, height: size + 6 }}
      >
        <OmniCheckLogo size={size} animated />
      </span>
      {label && <span>{label}</span>}
    </span>
  );
}
