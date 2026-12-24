import React, { useEffect, useRef, useState } from 'react';

function hexToRgb(hex) {
  const clean = (hex || '#E9A224').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 233, g: 162, b: 36 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/**
 * Silky 60fps reactive prismatic refraction light field (Canvas 2D GPU-composited).
 * Shifts color smoothly to follow the active card, spread, or dominant aura,
 * responding gently to pointer movement without hurting mobile battery.
 * Respects both OS prefers-reduced-motion and the in-app reducedMotion toggle.
 */
export default function PrismLightCanvas({
  accentHex = '#C99B3B',
  secondaryHex = '#22577A',
  theme = 'dark',
  reducedMotion = false,
}) {
  const canvasRef = useRef(null);
  const drawStaticRef = useRef(null);
  const targetColorsRef = useRef({
    c1: hexToRgb(accentHex),
    c2: hexToRgb(secondaryHex),
  });
  const themeRef = useRef(theme);
  const [systemReduced, setSystemReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const effectiveReduced = reducedMotion || systemReduced;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setSystemReduced(Boolean(e.matches));
    setSystemReduced(Boolean(mq.matches));
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    targetColorsRef.current = {
      c1: hexToRgb(accentHex),
      c2: hexToRgb(secondaryHex),
    };
    if (effectiveReduced && drawStaticRef.current) {
      drawStaticRef.current();
    }
  }, [accentHex, secondaryHex, effectiveReduced]);

  useEffect(() => {
    themeRef.current = theme;
    if (effectiveReduced && drawStaticRef.current) {
      drawStaticRef.current();
    }
  }, [theme, effectiveReduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const pointer = { x: 0.5, y: 0.28, tx: 0.5, ty: 0.28 };
    const cur1 = { ...targetColorsRef.current.c1 };
    const cur2 = { ...targetColorsRef.current.c2 };
    let t = 0;

    const paint = (c1, c2, px, py, timeVal) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const alpha1 = isDark ? 0.24 : 0.16;
      const alpha2 = isDark ? 0.17 : 0.12;
      const alpha3 = isDark ? 0.1 : 0.08;

      // Orb 1: Primary chromatic refraction (top-right / pointer-reactive)
      const x1 = width * (0.28 + px * 0.44 + Math.sin(timeVal) * 0.08);
      const y1 = height * (0.14 + py * 0.22 + Math.cos(timeVal * 0.8) * 0.06);
      const r1 = Math.max(width, height) * 0.62;
      const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, r1);
      g1.addColorStop(0, `rgba(${Math.round(c1.r)}, ${Math.round(c1.g)}, ${Math.round(c1.b)}, ${alpha1})`);
      g1.addColorStop(0.55, `rgba(${Math.round(c1.r)}, ${Math.round(c1.g)}, ${Math.round(c1.b)}, ${alpha1 * 0.3})`);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      // Orb 2: Counter-balanced chromatic refraction (lower-left)
      const x2 = width * (0.76 - px * 0.26 + Math.cos(timeVal * 0.7) * 0.09);
      const y2 = height * (0.78 + Math.sin(timeVal * 0.6) * 0.08);
      const r2 = Math.max(width, height) * 0.56;
      const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, r2);
      g2.addColorStop(0, `rgba(${Math.round(c2.r)}, ${Math.round(c2.g)}, ${Math.round(c2.b)}, ${alpha2})`);
      g2.addColorStop(0.55, `rgba(${Math.round(c2.r)}, ${Math.round(c2.g)}, ${Math.round(c2.b)}, ${alpha2 * 0.25})`);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Orb 3: Warm champagne prism edge caustic
      const x3 = width * (0.5 + Math.sin(timeVal * 0.45) * 0.22);
      const y3 = height * (0.42 + Math.cos(timeVal * 0.5) * 0.14);
      const r3 = Math.max(width, height) * 0.42;
      const g3 = ctx.createRadialGradient(x3, y3, 0, x3, y3, r3);
      g3.addColorStop(0, `rgba(244, 214, 152, ${alpha3})`);
      g3.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g3;
      ctx.fillRect(0, 0, width, height);
    };

    const drawStatic = () => {
      const dst = targetColorsRef.current;
      paint(dst.c1, dst.c2, 0.5, 0.28, 0);
    };
    drawStaticRef.current = drawStatic;

    // Low-res internal buffer scaled cleanly by CSS for buttery 60fps on iPhone
    const resize = () => {
      width = Math.max(240, Math.floor(window.innerWidth * 0.35));
      height = Math.max(320, Math.floor(window.innerHeight * 0.35));
      canvas.width = width;
      canvas.height = height;
      if (effectiveReduced) drawStatic();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (effectiveReduced) {
      drawStatic();
      return () => {
        drawStaticRef.current = null;
        window.removeEventListener('resize', resize);
      };
    }

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      pointer.tx = e.clientX / Math.max(1, window.innerWidth);
      pointer.ty = e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const renderFrame = () => {
      t += 0.0065;

      const dst = targetColorsRef.current;
      cur1.r += (dst.c1.r - cur1.r) * 0.035;
      cur1.g += (dst.c1.g - cur1.g) * 0.035;
      cur1.b += (dst.c1.b - cur1.b) * 0.035;

      cur2.r += (dst.c2.r - cur2.r) * 0.035;
      cur2.g += (dst.c2.g - cur2.g) * 0.035;
      cur2.b += (dst.c2.b - cur2.b) * 0.035;

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      paint(cur1, cur2, pointer.x, pointer.y, t);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => {
      drawStaticRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [effectiveReduced]);

  return (
    <div className="prism-ambient-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="prism-light-canvas" />
      <div className="prism-film-grain" />
    </div>
  );
}
