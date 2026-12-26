import React, { useEffect } from 'react';
import { AnimatePresence, m } from 'motion/react';

export default function SplashScreen({ open, reducedMotion = false, onFinish }) {
  useEffect(() => {
    if (!open) return undefined;
    const durationMs = reducedMotion ? 1000 : 5000;
    const timer = window.setTimeout(() => {
      onFinish?.();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [open, reducedMotion, onFinish]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="app-splash-screen"
          role="presentation"
          aria-label="Abertura do Lâmina — Tarot de Marselha"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => onFinish?.()}
        >
          <div className="app-splash-bg" aria-hidden="true" />
          <div className="app-splash-vignette" aria-hidden="true" />
          <div className="app-splash-frame" aria-hidden="true" />

          <m.div
            className="app-splash-center"
            initial={reducedMotion ? { opacity: 0.9 } : { opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="app-splash-emblem-wrap">
              <div className="app-splash-glow" aria-hidden="true" />
              <img src="/icon.svg" alt="" className="app-splash-icon" />
            </div>

            <div className="app-splash-eyebrow">TAROT DE MARSELHA · 1760</div>
            <h1 className="app-splash-title">Lâmina</h1>
            <div className="app-splash-rule" aria-hidden="true" />
            <p className="app-splash-sub">78 xilogravuras históricas em suas mãos</p>
          </m.div>

          <span className="app-splash-skip-hint">Toque para continuar</span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
