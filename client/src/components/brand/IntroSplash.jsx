import React, { useEffect, useState } from 'react';
import { KineticLogoCenterpiece, OmniCheckWordmark } from './OmniCheckBrand';

/**
 * Full-screen Midnight Sapphire opening kernel splash using KineticLogoCenterpiece.
 * Runs cleanly on platform entry with zero video dependencies and click-to-skip.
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
    }, prefersReducedMotion ? 250 : 1450);

    return () => clearTimeout(fadeTimer);
  }, []);

  useEffect(() => {
    if (!fading) return undefined;
    const removeTimer = setTimeout(() => {
      setDone(true);
      if (onComplete) onComplete();
    }, 480);
    return () => clearTimeout(removeTimer);
  }, [fading, onComplete]);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] dark-hero flex flex-col items-center justify-center transition-opacity duration-500 ease-out select-none cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={() => setFading(true)}
      aria-hidden="true"
    >
      <div className="absolute inset-0 coord-grid opacity-45 pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 animate-fadeUp">
        <KineticLogoCenterpiece size="lg" accent="cobalt" />
        <OmniCheckWordmark
          variant="dark"
          size="lg"
          badge="OS v2.0"
          subtitle="Deterministic Compliance & Autonomous HR Kernel"
        />
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300/80">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>INITIALIZING MULTI-AGENT KERNEL...</span>
        </div>
      </div>
    </div>
  );
}
