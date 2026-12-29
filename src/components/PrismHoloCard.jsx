import React, { useEffect, useId, useRef } from 'react';
import { CARD_ARTWORKS } from '../data/decks/prism/cardArtworks.js';
import { useGyro } from '../context/GyroContext.jsx';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function isReducedMotionActive() {
  if (typeof window === 'undefined') return false;
  return (
    document.documentElement?.dataset?.reducedMotion === 'true' ||
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

export default function PrismHoloCard({
  card,
  interactive = false,
  drag3d = false,
  compact = false,
  suspendGyro = false,
  hideLabel = false,
  className = '',
  style,
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const cardRef = useRef(null);
  const pointerActiveRef = useRef(false);
  const rectRef = useRef(null);
  const rafRef = useRef(0);
  const pendingRef = useRef(null);
  const { active: gyroActive, subscribe } = useGyro();

  const art = CARD_ARTWORKS[card.id] || {
    bg: card.hex || '#18181B',
    bgDeep: '#09090B',
    accent: '#FFFFFF',
    darkText: false,
    backLayer: () => null,
    midLayer: () => null,
    heroLayer: () => null,
  };

  const commitTilt = (nx, ny, intensity = 1) => {
    const el = cardRef.current;
    if (!el) return;
    const reduced = isReducedMotionActive();
    const maxAngle = drag3d ? 24 : 18;
    const rx = reduced ? '0.00' : (-ny * maxAngle).toFixed(2);
    const ry = reduced ? '0.00' : (nx * maxAngle).toFixed(2);
    const hyp = clamp(Math.hypot(nx, ny), 0, 1).toFixed(3);

    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
    el.style.setProperty('--tx', nx.toFixed(3));
    el.style.setProperty('--ty', ny.toFixed(3));
    el.style.setProperty('--hyp', reduced ? (Number(hyp) * 0.45).toFixed(3) : hyp);
    el.style.setProperty('--holo-o', String(reduced ? Math.min(intensity, 0.5) : intensity));
  };

  const scheduleTilt = (nx, ny, intensity = 1) => {
    pendingRef.current = { nx, ny, intensity };
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const p = pendingRef.current;
      if (p) commitTilt(p.nx, p.ny, p.intensity);
    });
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const resetTilt = () => {
    pointerActiveRef.current = false;
    rectRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove('is-tilting');
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    commitTilt(0, 0, 0.25);
  };

  useEffect(() => {
    if (!interactive || !gyroActive || suspendGyro || isReducedMotionActive()) return undefined;
    const el = cardRef.current;
    if (el) el.classList.add('is-tilting');
    const unsub = subscribe((gx, gy) => {
      if (pointerActiveRef.current) return;
      const node = cardRef.current;
      if (node && !node.classList.contains('is-tilting')) {
        node.classList.add('is-tilting');
      }
      commitTilt(gx, gy, 1);
    });
    return () => {
      unsub();
      if (el && !pointerActiveRef.current) {
        el.classList.remove('is-tilting');
      }
    };
  }, [interactive, gyroActive, suspendGyro, subscribe, drag3d]);

  const cacheRect = () => {
    const el = cardRef.current;
    if (el) rectRef.current = el.getBoundingClientRect();
  };

  const updateFromClientPoint = (clientX, clientY) => {
    let rect = rectRef.current;
    if (!rect || !rect.width || !rect.height) {
      cacheRect();
      rect = rectRef.current;
    }
    if (!rect || !rect.width || !rect.height) return;
    const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    scheduleTilt(nx, ny, 1);
  };

  useEffect(() => {
    if (!interactive || !drag3d) return undefined;
    const el = cardRef.current;
    if (!el) return undefined;

    const onTouchStart = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      pointerActiveRef.current = true;
      cacheRect();
      el.classList.add('is-tilting');
      const t = e.touches[0];
      updateFromClientPoint(t.clientX, t.clientY);
    };

    const onTouchMove = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (!pointerActiveRef.current) {
        pointerActiveRef.current = true;
        cacheRect();
        el.classList.add('is-tilting');
      }
      const t = e.touches[0];
      updateFromClientPoint(t.clientX, t.clientY);
    };

    const onTouchEnd = () => {
      resetTilt();
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive, drag3d]);

  const handlePointerDown = (e) => {
    if (!interactive || !drag3d || e.pointerType === 'touch') return;
    pointerActiveRef.current = true;
    cacheRect();
    const el = cardRef.current;
    if (el) {
      el.classList.add('is-tilting');
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors
      }
    }
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!interactive || e.pointerType === 'touch') return;
    if (!pointerActiveRef.current) {
      pointerActiveRef.current = true;
      cacheRect();
      const el = cardRef.current;
      if (el) el.classList.add('is-tilting');
    }
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (!interactive || !drag3d || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (el) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    resetTilt();
  };

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'touch') return;
    if (drag3d && pointerActiveRef.current) return;
    resetTilt();
  };

  const handlePointerCancel = (e) => {
    if (drag3d && e.pointerType === 'touch') return;
    resetTilt();
  };

  const isLightCard = Boolean(art.darkText);
  const isDarkCard = card.colorId === 'black';
  const frameStroke = '#FFFFFF';
  const labelPrimaryColor = isLightCard ? '#1A1A1C' : '#FFFFFF';
  const labelSecondaryColor = isLightCard ? 'rgba(26, 26, 28, 0.72)' : 'rgba(255, 255, 255, 0.76)';

  const cardBgStyle = {
    background: `radial-gradient(circle at 30% 18%, ${art.accent}55 0%, ${art.bg} 48%, ${art.bgDeep} 100%)`,
  };

  if (!interactive) {
    return (
      <div
        className={`holo-card holo-card-static holo-prism ${isLightCard ? 'holo-light' : ''} ${className}`}
        style={{ ...cardBgStyle, ...style }}
        aria-label={`${card.pt} (${card.name})`}
      >
        <svg viewBox="0 0 200 330" className="holo-svg" role="img" aria-hidden="true">
          <defs>
            <pattern id={`dots-${uid}`} width="4.6" height="4.6" patternUnits="userSpaceOnUse">
              <circle cx="2.3" cy="2.3" r="0.92" fill="#FFFFFF" fillOpacity="0.62" />
            </pattern>
            <clipPath id={`artclip-${uid}`}>
              <rect x="14" y="14" width="172" height="252" />
            </clipPath>
          </defs>

          <g clipPath={`url(#artclip-${uid})`}>
            {art.backLayer && art.backLayer(uid)}
            {art.midLayer && art.midLayer(uid)}
            {art.heroLayer && art.heroLayer(uid)}
          </g>

          <rect
            x="14"
            y="14"
            width="172"
            height="302"
            fill="none"
            stroke={frameStroke}
            strokeWidth="1.9"
          />
          <line x1="14" y1="266" x2="186" y2="266" stroke={frameStroke} strokeWidth="1.7" />
        </svg>

        {!compact && (
          <div className="holo-label-plaque" style={{ color: labelPrimaryColor }}>
            <span className="holo-label-pt">{card.pt}</span>
            <span className="holo-label-en" style={{ color: labelSecondaryColor }}>
              {card.name}
            </span>
          </div>
        )}
        <div className="holo-static-sheen" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className={`holo-card holo-card-3d holo-prism ${drag3d ? 'holo-drag-3d' : ''} ${
        isLightCard ? 'holo-light' : ''
      } ${isDarkCard ? 'holo-dark' : ''} ${className}`}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
      aria-label={hideLabel ? 'Carta oculta do Prism Oracle' : `${card.pt} (${card.name})`}
    >
      <div className="holo-card-rotator" style={cardBgStyle}>
        <div className="holo-window" aria-hidden="true">
          <svg viewBox="14 14 172 252" className="holo-win-layer holo-win-back">
            <defs>
              <pattern id={`dots-b-${uid}`} width="4.6" height="4.6" patternUnits="userSpaceOnUse">
                <circle cx="2.3" cy="2.3" r="0.92" fill="#FFFFFF" fillOpacity="0.62" />
              </pattern>
            </defs>
            {art.backLayer && art.backLayer(`b-${uid}`)}
          </svg>

          {art.midLayer && (
            <svg viewBox="14 14 172 252" className="holo-win-layer holo-win-mid">
              <defs>
                <pattern id={`dots-m-${uid}`} width="4.6" height="4.6" patternUnits="userSpaceOnUse">
                  <circle cx="2.3" cy="2.3" r="0.92" fill="#FFFFFF" fillOpacity="0.62" />
                </pattern>
              </defs>
              {art.midLayer(`m-${uid}`)}
            </svg>
          )}

          <svg viewBox="14 14 172 252" className="holo-win-layer holo-win-hero">
            <defs>
              <pattern id={`dots-h-${uid}`} width="4.6" height="4.6" patternUnits="userSpaceOnUse">
                <circle cx="2.3" cy="2.3" r="0.92" fill="#FFFFFF" fillOpacity="0.65" />
              </pattern>
            </defs>
            {art.heroLayer && art.heroLayer(`h-${uid}`)}
          </svg>
        </div>

        <svg viewBox="0 0 200 330" className="holo-layer holo-frame-layer" aria-hidden="true">
          <rect
            x="14"
            y="14"
            width="172"
            height="302"
            fill="none"
            stroke={frameStroke}
            strokeWidth="2"
          />
          <line x1="14" y1="266" x2="186" y2="266" stroke={frameStroke} strokeWidth="1.8" />
        </svg>

        <div
          className="holo-label-plaque holo-label-3d"
          style={{ color: labelPrimaryColor }}
        >
          {hideLabel ? (
            <>
              <span className="holo-label-pt" style={{ letterSpacing: '0.26em' }}>
                ? ? ?
              </span>
              <span className="holo-label-en" style={{ color: labelSecondaryColor }}>
                IDENTIFIQUE A CARTA
              </span>
            </>
          ) : (
            <>
              <span className="holo-label-pt">{card.pt}</span>
              <span className="holo-label-en" style={{ color: labelSecondaryColor }}>
                {card.name}
              </span>
            </>
          )}
        </div>

        <div className="holo-layer holo-fx-clip" aria-hidden="true">
          <div className="holo-foil-mover" />
          <div className="holo-glare-mover" />
        </div>
      </div>
    </div>
  );
}
