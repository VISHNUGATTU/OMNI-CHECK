import React from 'react';
import { Link } from 'react-router-dom';

/**
 * OMNI-CHECK Bespoke Brand Mark (Orbital Multi-Agent Ring + 3 Kernel Nodes + Verification Check).
 * Matches /public/favicon.svg for 100% consistent visual identity across tabs, headers, and splash.
 */
export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="omniMarkBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="omniMarkRing" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
        <linearGradient id="omniMarkCheck" x1="20" y1="34" x2="48" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cffafe" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#omniMarkBg)" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="url(#omniMarkRing)"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M47.8 26.2A16.8 16.8 0 1 1 38.4 16.4"
        stroke="url(#omniMarkRing)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="11.5" r="2.4" fill="#22d3ee" />
      <circle cx="51" cy="39.5" r="2.4" fill="#818cf8" />
      <circle cx="15" cy="43.5" r="2.4" fill="#a855f7" />
      <path
        d="M22.5 32.5L29.2 39.2L47.5 19.5"
        stroke="url(#omniMarkCheck)"
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * OMNI-CHECK Official Wordmark Logo.
 * variant: 'dark' (white wordmark for dark surfaces) | 'light' (dark wordmark for light surfaces)
 */
export default function Logo({ variant = 'dark', to = '/platform', className = '', subtitle }) {
  const titleColor = variant === 'dark' ? 'text-white' : 'text-slate-900';
  const subColor = variant === 'dark' ? 'text-slate-400 border-white/10' : 'text-slate-500 border-slate-200';

  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="OMNI-CHECK home"
    >
      <span className="inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <LogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
      </span>
      <span className={`font-display font-extrabold text-lg sm:text-xl tracking-tight select-none ${titleColor}`}>
        OMNI-CHECK
      </span>
      {subtitle && (
        <span
          className={`hidden xl:inline-block pl-3 border-l text-[10px] font-medium uppercase tracking-[0.18em] ${subColor}`}
        >
          {subtitle}
        </span>
      )}
    </Link>
  );
}
