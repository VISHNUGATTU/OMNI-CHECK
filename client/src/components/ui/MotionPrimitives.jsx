import React, { useEffect, useRef, useState } from 'react';

/**
 * RevealSection — Reliable scroll-reveal wrapper using IntersectionObserver
 * (equivalent to Framer Motion viewport={{ once: true, amount: "some" }}).
 * Always visible when prefers-reduced-motion is enabled and never stuck hidden.
 */
export function RevealSection({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
  id,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const node = ref.current;
    if (!node) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    // Safety fallback so content never remains invisible on short/scrolled viewports
    const fallback = setTimeout(() => setVisible(true), 1200);

    return () => {
      clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0px)' : 'translateY(14px)',
        transition: `opacity 520ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </Tag>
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
