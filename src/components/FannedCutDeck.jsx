import React, { useState } from 'react';
import { m } from 'motion/react';

const FAN_CARDS = [
  { id: 0, pile: 0, angle: -24, y: 26, x: -108 },
  { id: 1, pile: 0, angle: -18, y: 15, x: -81 },
  { id: 2, pile: 0, angle: -12, y: 7,  x: -54 },
  { id: 3, pile: 1, angle: -6,  y: 2,  x: -27 },
  { id: 4, pile: 1, angle: 0,   y: 0,  x: 0 },
  { id: 5, pile: 1, angle: 6,   y: 2,  x: 27 },
  { id: 6, pile: 2, angle: 12,  y: 7,  x: 54 },
  { id: 7, pile: 2, angle: 18,  y: 15, x: 81 },
  { id: 8, pile: 2, angle: 24,  y: 26, x: 108 },
];

const PILE_LABELS = ['CORTE ESQUERDO · 01', 'CORTE CENTRAL · 02', 'CORTE DIREITO · 03'];

export default function FannedCutDeck({ onCutPile }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 440
  );
  const activePile = hoveredId !== null ? FAN_CARDS[hoveredId].pile : null;

  React.useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 440);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const spreadFactor = isCompact ? 0.68 : 1;

  return (
    <div className="fanned-cut-wrap">
      <div className="fanned-arc-stage" role="group" aria-label="Leque de cartas para corte intuitivo">
        {FAN_CARDS.map((item, idx) => {
          const isHovered = hoveredId === item.id;
          const isSamePile = activePile !== null && item.pile === activePile;
          const scaledX = Math.round(item.x * spreadFactor);
          const scaledAngle = Math.round(item.angle * (isCompact ? 0.8 : 1));
          return (
            <m.button
              key={item.id}
              type="button"
              className={`fanned-card-item ${isHovered ? 'is-focused' : ''} ${isSamePile ? 'is-pile-lit' : ''}`}
              initial={{ opacity: 0, y: 40, rotate: 0, x: 0 }}
              animate={{
                opacity: 1,
                x: scaledX,
                y: isHovered ? item.y - 26 : isSamePile ? item.y - 10 : item.y,
                rotate: scaledAngle,
                scale: isHovered ? 1.08 : 1,
              }}
              transition={{
                delay: idx * 0.025,
                type: 'spring',
                stiffness: 340,
                damping: 26,
              }}
              style={{ zIndex: isHovered ? 20 : idx + 1 }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => onCutPile(item.pile)}
              aria-label={`Cortar no ${PILE_LABELS[item.pile]}`}
            >
              <div className="prism-card-back">
                <span className="prism-card-back-number" style={{ fontSize: '1.15rem' }}>
                  {item.pile + 1}
                </span>
              </div>
            </m.button>
          );
        })}
      </div>

      <p className="fanned-cut-hint">Toque no leque ou escolha um monte abaixo</p>

      <div className="fanned-pile-bar">
        {[0, 1, 2].map((pileIdx) => (
          <button
            key={pileIdx}
            type="button"
            className={`fanned-pile-chip ${activePile === pileIdx ? 'is-active' : ''}`}
            onMouseEnter={() => setHoveredId(pileIdx * 3 + 1)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => onCutPile(pileIdx)}
          >
            <span className="mono-tag">0{pileIdx + 1}</span>
            <span>Monte {pileIdx + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
