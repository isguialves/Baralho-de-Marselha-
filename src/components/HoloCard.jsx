import React, { useEffect, useRef, useState } from 'react';
import { useGyro } from '../context/GyroContext.jsx';
import PrismHoloCard from './PrismHoloCard.jsx';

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

const SUIT_FRAME_BG = {
  major: { bg: '#1D1810', bgDeep: '#100D08', accent: '#D6AE52' },
  wands: { bg: '#261210', bgDeep: '#150908', accent: '#D86355' },
  cups: { bg: '#10202D', bgDeep: '#09131B', accent: '#5CA4D0' },
  swords: { bg: '#161F29', bgDeep: '#0C1219', accent: '#8AA4BC' },
  coins: { bg: '#102219', bgDeep: '#08140E', accent: '#5AB085' },
};

export default function HoloCard(props) {
  if (props?.card?.deckId === 'prism' || props?.card?.renderMode === 'prism-svg') {
    return <PrismHoloCard {...props} />;
  }
  return <TarotHoloCard {...props} />;
}

function TarotHoloCard({
  card,
  reversed = false,
  interactive = false,
  drag3d = false,
  compact = false,
  suspendGyro = false,
  hideLabel = false,
  className = '',
  style,
}) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const pointerActiveRef = useRef(false);
  const rectRef = useRef(null);
  const rafRef = useRef(0);
  const pendingRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const { active: gyroActive, subscribe } = useGyro();

  useEffect(() => {
    const node = imgRef.current;
    setImgLoaded(Boolean(node && node.complete && node.naturalWidth > 0));
  }, [card?.image]);

  const suitTheme = SUIT_FRAME_BG[card?.suitId] || SUIT_FRAME_BG.major;

  const commitTilt = (nx, ny, intensity = 1) => {
    const el = cardRef.current;
    if (!el) return;
    const reduced = isReducedMotionActive();
    const maxAngle = drag3d ? 22 : 16;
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

  const handlePointerDown = (e) => {
    if (!interactive || !drag3d) return;
    if (e.button !== undefined && e.button !== 0) return;
    pointerActiveRef.current = true;
    cacheRect();
    const el = cardRef.current;
    if (el) {
      el.classList.add('is-tilting');
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    }
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!interactive) return;
    if (drag3d) {
      if (e.pointerType === 'mouse' || pointerActiveRef.current) {
        const el = cardRef.current;
        if (el && !el.classList.contains('is-tilting')) {
          el.classList.add('is-tilting');
          cacheRect();
        }
        updateFromClientPoint(e.clientX, e.clientY);
      }
      return;
    }
    if (e.pointerType === 'mouse') {
      const el = cardRef.current;
      if (el && !el.classList.contains('is-tilting')) {
        el.classList.add('is-tilting');
        cacheRect();
      }
      updateFromClientPoint(e.clientX, e.clientY);
    }
  };

  const handlePointerUp = (e) => {
    if (!interactive) return;
    if (drag3d) {
      try {
        cardRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    resetTilt();
  };

  const handlePointerLeave = () => {
    if (!interactive || pointerActiveRef.current) return;
    resetTilt();
  };

  const handlePointerCancel = () => {
    if (!interactive) return;
    resetTilt();
  };

  const cardBgStyle = {
    background: `linear-gradient(160deg, ${suitTheme.bg} 0%, ${suitTheme.bgDeep} 100%)`,
    '--card-accent': suitTheme.accent,
  };

  const ariaTitle = hideLabel
    ? 'Carta oculta do Tarot de Marselha'
    : `${card.pt} (${card.name})${reversed ? ' — Invertida' : ''}`;

  const renderArtMedia = (extraClass = '') => (
    <div
      className={`holo-tarot-art-wrap ${reversed ? 'is-reversed' : ''} ${
        imgLoaded ? 'is-loaded' : 'is-loading'
      } ${extraClass}`}
    >
      {!imgLoaded && <div className="holo-img-shimmer" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={card.image}
        alt={hideLabel ? 'Lâmina oculta do Tarot de Marselha' : `${card.pt} — CBD Tarot de Marseille`}
        className={`holo-tarot-img ${imgLoaded ? 'is-loaded' : ''}`}
        loading={interactive && drag3d ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgLoaded(true)}
      />
      {hideLabel && (
        <>
          <div className="holo-blind-mask holo-blind-mask-top" aria-hidden="true" />
          <div className="holo-blind-mask holo-blind-mask-bottom" aria-hidden="true" />
        </>
      )}
    </div>
  );

  // Lightweight mode for compact thumbnails & grids
  if (!interactive) {
    return (
      <div
        className={`holo-card holo-card-static holo-tarot ${compact ? 'is-compact' : ''} ${
          reversed ? 'is-reversed-card' : ''
        } ${className}`}
        style={{ ...cardBgStyle, ...style }}
        aria-label={ariaTitle}
      >
        <div className="holo-tarot-inner-frame">
          {renderArtMedia()}
          {!compact && (
            <div className="holo-tarot-plaque">
              <span className="holo-label-pt">{hideLabel ? '? ? ?' : card.pt}</span>
              <span className="holo-label-en">
                {hideLabel ? 'IDENTIFIQUE A LÂMINA' : reversed ? `${card.name} · INV.` : card.name}
              </span>
            </div>
          )}
        </div>
        <div className="holo-static-sheen" aria-hidden="true" />
      </div>
    );
  }

  // Interactive 3D Shadowbox + Pure GPU Gilded Holographic Foil Card
  return (
    <div
      ref={cardRef}
      className={`holo-card holo-card-3d holo-tarot ${drag3d ? 'holo-drag-3d' : ''} ${
        compact ? 'is-compact' : ''
      } ${reversed ? 'is-reversed-card' : ''} ${className}`}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
      aria-label={ariaTitle}
    >
      <div className="holo-card-rotator" style={cardBgStyle}>
        <div className="holo-tarot-inner-frame holo-tarot-3d-frame">
          <div className="holo-tarot-window">
            {renderArtMedia('holo-win-layer holo-tarot-parallax')}
          </div>

          {!compact && (
            <div className="holo-tarot-plaque holo-label-3d">
              {hideLabel ? (
                <>
                  <span className="holo-label-pt" style={{ letterSpacing: '0.24em' }}>
                    ? ? ?
                  </span>
                  <span className="holo-label-en">IDENTIFIQUE A LÂMINA</span>
                </>
              ) : (
                <>
                  <span className="holo-label-pt">{card.pt}</span>
                  <span className="holo-label-en">
                    {reversed ? `${card.name} · INVERTIDA` : card.name}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Pure GPU Translated Gilded Holographic Foil & Specular Glare */}
        <div className="holo-layer holo-fx-clip" aria-hidden="true">
          <div className="holo-foil-mover" />
          <div className="holo-glare-mover" />
        </div>
      </div>
    </div>
  );
}
