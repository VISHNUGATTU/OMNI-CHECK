import React from 'react';
import { Link } from 'react-router-dom';

/**
 * OMNI-CHECK geometric vector emblem mark (shield + verification pulse).
 */
export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="omniLogoGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L34 8.75V19.25C34 27.6 28.05 34.45 20 36.5C11.95 34.45 6 27.6 6 19.25V8.75L20 3.5Z"
        stroke="url(#omniLogoGrad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        fill="url(#omniLogoGrad)"
        fillOpacity="0.14"
      />
      <path
        d="M14 20.5L18.2 24.7L26.5 15.8"
        stroke="currentColor"
        strokeWidth="2.8"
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
  const markColor = variant === 'dark' ? 'text-white' : 'text-indigo-600';
  const subColor = variant === 'dark' ? 'text-slate-400 border-white/10' : 'text-slate-500 border-slate-200';

  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="OMNI-CHECK home"
    >
      <span className={`inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${markColor}`}>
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
