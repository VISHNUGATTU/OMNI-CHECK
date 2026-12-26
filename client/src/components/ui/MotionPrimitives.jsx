import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

/**
 * SmoothScrollEngine — Headless component enabling butter-smooth luxury inertia scroll
 * across the landing page while respecting prefers-reduced-motion.
 */
export function SmoothScrollEngine() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    let rafId = null;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}

/**
 * ScrollProgressBar — Crisp 2.5px Emerald-to-Gold viewport progress indicator.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-[70] h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706] transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/**
 * RevealSection — Dramatic, unmistakable scroll choreography wrapper
 * supporting directional slides & scale entrance, never stuck hidden.
 */
export function RevealSection({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  as: Tag = 'div',
  id,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    const fallback = setTimeout(() => setVisible(true), 1200);

    return () => {
      clearTimeout(fallback);
      observer.disconnect();
    };
  }, [visible]);

  const hiddenTransform =
    direction === 'left'
      ? 'translate3d(-28px, 0, 0)'
      : direction === 'right'
      ? 'translate3d(28px, 0, 0)'
      : direction === 'scale'
      ? 'translate3d(0, 18px, 0) scale(0.96)'
      : 'translate3d(0, 28px, 0)';

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transition: `opacity 680ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 720ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: visible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </Tag>
  );
}

/**
 * TiltSpotlightCard — Interactive 3D perspective tilt + live cursor-tracking
 * emerald/gold light spotlight for tactile enterprise SaaS cards.
 */
export function TiltSpotlightCard({
  children,
  className = '',
  maxTilt = 5,
  spotlightColor = 'rgba(5, 150, 105, 0.11)',
}) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`,
    });
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
    });
    setSpot((s) => ({ ...s, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-20"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, ${spotlightColor}, transparent 72%)`,
        }}
      />
      {children}
    </div>
  );
}

/**
 * CountUpMetric — Rolls up numeric KPI values smoothly when scrolled into view.
 */
export function CountUpMetric({
  end,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1400,
  className = '',
}) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return undefined;

    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setVal(end);
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setVal(end * eased);
        if (p < 1) window.requestAnimationFrame(tick);
        else setVal(end);
      };
      window.requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString();

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * KineticWordCycler — Animated rotating display phrase inside the hero headline.
 */
export function KineticWordCycler({ words, intervalMs = 2800, className = '' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % words.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [words.length, intervalMs]);

  return (
    <span className={`inline-block align-bottom ${className}`}>
      <span
        key={words[index]}
        className="inline-block animate-kineticWord gradient-text"
      >
        {words[index]}
      </span>
    </span>
  );
}

/**
 * AnimatedPanel — Smooth mount transition when switching scenario tabs or roles.
 */
export function AnimatedPanel({ children, panelKey, className = '' }) {
  return (
    <div key={panelKey} className={`animate-fadeUp ${className}`}>
      {children}
    </div>
  );
}
