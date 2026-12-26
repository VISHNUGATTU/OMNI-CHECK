import React, { useEffect, useState } from 'react';
import { KineticLogoCenterpiece, OmniCheckWordmark } from './OmniCheckBrand';

/**
 * Full-screen Luminous Ivory opening kernel splash using the frosted-crystal KineticLogoCenterpiece.
 * Click anywhere to skip immediately; respects prefers-reduced-motion.
 */
export default function IntroSplash({ onComplete }) {
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, prefersReducedMotion ? 220 : 1250);

    return () => clearTimeout(fadeTimer);
  }, []);

  useEffect(() => {
    if (!fading) return undefined;
    const removeTimer = setTimeout(() => {
      setDone(true);
      if (onComplete) onComplete();
    }, 420);
    return () => clearTimeout(removeTimer);
  }, [fading, onComplete]);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] light-hero flex flex-col items-center justify-center transition-opacity duration-500 ease-out select-none cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={() => setFading(true)}
      aria-hidden="true"
    >
      <div className="absolute inset-0 dot-grid-light opacity-50 pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 animate-fadeUp">
        <KineticLogoCenterpiece size="lg" accent="emerald" />
        <OmniCheckWordmark
          size="lg"
          badge="OS v2.0"
          subtitle="Deterministic Compliance & Autonomous HR Kernel"
        />
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
          <span>INITIALIZING MULTI-AGENT KERNEL...</span>
        </div>
      </div>
    </div>
  );
}
