import React, { useEffect, useState } from 'react';
import { LogoMark } from './Logo';

const LETTERS = ['O', 'M', 'N', 'I', '-', 'C', 'H', 'E', 'C', 'K'];

/**
 * Full-screen pitch-black (#000000) opening logo-formation animation for OMNI-CHECK.
 * Pure CSS + React kinetic reveal (zero external video dependency) that smoothly
 * fades out into the application once the OMNI-CHECK emblem and wordmark form.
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
    }, prefersReducedMotion ? 300 : 2350);

    return () => clearTimeout(fadeTimer);
  }, []);

  useEffect(() => {
    if (!fading) return undefined;
    const removeTimer = setTimeout(() => {
      setDone(true);
      if (onComplete) onComplete();
    }, 650);
    return () => clearTimeout(removeTimer);
  }, [fading, onComplete]);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center transition-opacity duration-700 ease-out select-none cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={() => setFading(true)}
      aria-hidden="true"
    >
      <style>{`
        @keyframes omniSplashEmblem {
          0% { opacity: 0; transform: scale(0.72); filter: blur(10px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes omniSplashLetter {
          0% { opacity: 0; transform: translateY(16px); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes omniSplashLine {
          0% { transform: scaleX(0); opacity: 0; }
          40% { opacity: 1; }
          100% { transform: scaleX(1); opacity: 0.85; }
        }
        @keyframes omniSplashSub {
          0% { opacity: 0; letter-spacing: 0.42em; }
          100% { opacity: 0.7; letter-spacing: 0.28em; }
        }
      `}</style>

      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute w-[420px] h-[220px] rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-purple-500/20 blur-[90px]" />

      {/* Emblem + Wordmark Reveal */}
      <div className="relative z-10 flex flex-col items-center px-6">
        <div
          className="mb-5 text-white drop-shadow-[0_0_28px_rgba(34,211,238,0.45)]"
          style={{ animation: 'omniSplashEmblem 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
        >
          <LogoMark className="h-16 w-16 sm:h-20 sm:w-20" />
        </div>

        <div className="flex items-center justify-center font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-[0.14em] text-white">
          {LETTERS.map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              className={ch === '-' ? 'text-cyan-400 mx-0.5' : 'text-white'}
              style={{
                opacity: 0,
                animation: `omniSplashLetter 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${0.22 + idx * 0.055}s forwards`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div
          className="mt-4 h-[2px] w-48 sm:w-64 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
          style={{
            transformOrigin: 'center',
            opacity: 0,
            animation: 'omniSplashLine 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.75s forwards',
          }}
        />

        <p
          className="mt-4 text-[10px] sm:text-xs font-mono uppercase text-slate-300 text-center"
          style={{
            opacity: 0,
            animation: 'omniSplashSub 0.8s ease-out 0.95s forwards',
          }}
        >
          Universal AI &amp; Compliance Kernel
        </p>
      </div>
    </div>
  );
}
