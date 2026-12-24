import React from 'react';
import { m } from 'motion/react';

export default function LiveSpreadPreview({ spread }) {
  if (!spread || !spread.diagram) return null;
  const { cards = [], aspectHeight = 180 } = spread.diagram;
  const compactHeight = Math.max(122, Math.round(aspectHeight * 0.68));

  return (
    <div className="live-spread-preview">
      <div className="live-spread-preview-head">
        <span className="mono-tag">LAYOUT NA MESA</span>
        <span className="mono-tag mono-muted">
          {String(spread.cardCount).padStart(2, '0')}
          {spread.allowExtraOptions ? '+' : ''} {spread.cardCount === 1 ? 'CARTA' : 'CARTAS'}
        </span>
      </div>
      <div className="live-spread-preview-stage" style={{ height: compactHeight }}>
        {cards.map((card, i) => (
          <m.div
            key={`${spread.id}-${card.index}`}
            className={`live-spread-mini-card ${card.dashed ? 'is-dashed' : ''}`}
            style={{ left: `${card.x}%`, top: `${card.y}%` }}
            initial={{ opacity: 0, scale: 0.65, x: '-50%', y: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            transition={{ delay: i * 0.035, type: 'spring', stiffness: 420, damping: 28 }}
          >
            <span>{card.index}</span>
          </m.div>
        ))}
      </div>
    </div>
  );
}
