import React from 'react';
import { m } from 'motion/react';

export default function LiveSpreadPreview({ spread }) {
  if (!spread || !spread.diagram) return null;
  const { cards = [], aspectHeight = 180, isCircular = false } = spread.diagram;
  const compactHeight = isCircular
    ? Math.max(210, Math.round(aspectHeight * 0.86))
    : Math.max(122, Math.round(aspectHeight * 0.68));

  return (
    <div className="live-spread-preview">
      <div className="live-spread-preview-head">
        <span className="mono-tag">{isCircular ? 'LAYOUT EM RELÓGIO' : 'LAYOUT NA MESA'}</span>
        <span className="mono-tag mono-muted">
          {String(spread.cardCount).padStart(2, '0')}
          {spread.allowExtraOptions ? '+' : ''} {spread.cardCount === 1 ? 'CARTA' : 'CARTAS'}
        </span>
      </div>
      <div
        className={`live-spread-preview-stage ${isCircular ? 'is-circular' : ''}`}
        style={{ height: compactHeight }}
      >
        {isCircular && <div className="live-spread-clock-ring" aria-hidden="true" />}
        {cards.map((card, i) => (
          <m.div
            key={`${spread.id}-${card.index}`}
            className={`live-spread-mini-card ${card.dashed ? 'is-dashed' : ''} ${
              card.isCenter ? 'is-center' : ''
            } ${isCircular ? 'is-circular-mini' : ''}`}
            style={{ left: `${card.x}%`, top: `${card.y}%` }}
            initial={{ opacity: 0, scale: 0.65, x: '-50%', y: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            transition={{ delay: i * 0.03, type: 'spring', stiffness: 420, damping: 28 }}
          >
            <span>{card.label || card.index}</span>
          </m.div>
        ))}
      </div>
    </div>
  );
}
