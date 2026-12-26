import React, { useEffect, useRef } from 'react';

/**
 * KineticHeroCanvas — Lightweight 60fps Warm-Ivory Multi-Agent Provenance Mesh.
 * Draws gently drifting emerald & burnished-gold architectural nodes, subtle
 * provenance edges, live travelling verification pulses, and smooth cursor-reactive
 * parallax lighting — 100% pure light-editorial aesthetic (zero dark mode, zero blue).
 */
export default function KineticHeroCanvas({ className = '', density = 34 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = null;

    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 320);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = Math.min(48, Math.max(18, Math.round((width * height) / 28000) || density));
    const nodes = Array.from({ length: count }, (_, idx) => {
      const isGold = idx % 4 === 0;
      const isCarbon = idx % 7 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.36,
        radius: isGold ? 3.2 : isCarbon ? 2.4 : 2.8,
        color: isGold ? '#D97706' : isCarbon ? '#141311' : '#059669',
        halo: isGold
          ? 'rgba(217, 119, 6, 0.16)'
          : isCarbon
          ? 'rgba(20, 19, 17, 0.08)'
          : 'rgba(5, 150, 105, 0.16)',
        phase: Math.random() * Math.PI * 2,
      };
    });

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let startTs = performance.now();

    const draw = (now) => {
      const t = (now - startTs) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Soft cursor-following daylight emerald-gold bloom
      if (pointer.active) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          260
        );
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.11)');
        grad.addColorStop(0.55, 'rgba(245, 158, 11, 0.05)');
        grad.addColorStop(1, 'rgba(250, 249, 246, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Move nodes
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 1) {
              n.x -= (dx / dist) * 0.25;
              n.y -= (dy / dist) * 0.25;
            }
          }

          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw provenance links + animated packets
      const maxDist = Math.min(185, Math.max(125, width * 0.14));
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.26;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              (i + j) % 5 === 0
                ? `rgba(217, 119, 6, ${alpha.toFixed(3)})`
                : `rgba(5, 150, 105, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();

            // Periodic travelling verification pulse dot on select edges
            if (!reducedMotion && (i * 3 + j) % 11 === 0) {
              const prog = (t * 0.42 + (i + j) * 0.17) % 1;
              const px = a.x + dx * prog;
              const py = a.y + dy * prog;
              ctx.beginPath();
              ctx.arc(px, py, 2.2, 0, Math.PI * 2);
              ctx.fillStyle = (i + j) % 2 === 0 ? '#059669' : '#D97706';
              ctx.fill();
            }
          }
        }
      }

      // Draw nodes with breathing halos
      for (const n of nodes) {
        const pulse = reducedMotion ? 1 : 0.85 + 0.3 * Math.sin(t * 2.1 + n.phase);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius * 3.1 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = n.halo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(draw);
      }
    };

    animId = window.requestAnimationFrame(draw);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
