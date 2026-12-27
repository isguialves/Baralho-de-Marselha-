import React, { useEffect, useState } from 'react';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import { ArrowLeft, ArrowUpRight, BookOpen, Sparkles, X } from 'lucide-react';
import { MANUAL_NOTES } from '../data/spreads.js';

const LIGHT_ACCENT_HEXES = new Set(['#C99B3B', '#E6C26B']);

function SpreadDiagram({ spread, highlightedIndex, onSelectIndex }) {
  const { aspectHeight = 180, cards = [], isCircular = false } = spread.diagram || {};

  return (
    <div className="spread-diagram-box">
      <div className="spread-diagram-header">
        <span className="section-eyebrow" style={{ marginBottom: 0 }}>
          {isCircular ? 'Disposição em relógio (12 meses + centro)' : 'Disposição clássica na mesa'}
        </span>
        <span className="spread-diagram-hint">Toque em uma posição</span>
      </div>
      <div
        className={`spread-diagram-stage ${isCircular ? 'is-circular' : ''}`}
        style={{ height: isCircular ? Math.max(264, aspectHeight) : aspectHeight }}
        role="group"
        aria-label={`Diagrama da tiragem ${spread.pt}`}
      >
        {isCircular && <div className="live-spread-clock-ring" aria-hidden="true" />}
        {cards.map((card, i) => {
          const isNumeric = typeof card.index === 'number';
          const isHighlighted = isNumeric && highlightedIndex === card.index;
          return (
            <m.button
              key={`${spread.id}-${card.index}`}
              type="button"
              className={`spread-diagram-card ${card.dashed ? 'is-dashed' : ''} ${
                card.isCenter ? 'is-center' : ''
              } ${isCircular ? 'is-circular-card' : ''} ${
                isHighlighted ? 'is-highlighted' : ''
              }`}
              style={{
                left: `${card.x}%`,
                top: `${card.y}%`,
              }}
              initial={{ opacity: 0, scale: 0.72, x: '-50%', y: '-50%' }}
              animate={{
                opacity: 1,
                scale: isHighlighted ? 1.12 : 1,
                x: '-50%',
                y: '-50%',
              }}
              transition={{
                delay: i * 0.03,
                type: 'spring',
                stiffness: 380,
                damping: 26,
              }}
              onClick={() => {
                if (isNumeric) {
                  onSelectIndex(isHighlighted ? null : card.index);
                }
              }}
              onMouseEnter={() => {
                if (isNumeric) onSelectIndex(card.index);
              }}
              onMouseLeave={() => {
                if (isNumeric) onSelectIndex(null);
              }}
              aria-label={`Posição ${card.index}${card.label ? ` (${card.label})` : ''}`}
            >
              <span className="spread-diagram-num">{card.label || card.index}</span>
            </m.button>
          );
        })}
      </div>
    </div>
  );
}

export default function SpreadsGuideModal({ open, spreads, onClose, onStartSpread }) {
  const dragControls = useDragControls();
  const [selectedSpreadId, setSelectedSpreadId] = useState(null);
  const [highlightedPos, setHighlightedPos] = useState(null);

  const activeSpread = spreads.find((s) => s.id === selectedSpreadId) || null;

  useEffect(() => {
    if (!open) {
      setSelectedSpreadId(null);
      setHighlightedPos(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedSpreadId) {
          setSelectedSpreadId(null);
          setHighlightedPos(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedSpreadId, onClose]);

  const handleSelectSpread = (id) => {
    setSelectedSpreadId(id);
    setHighlightedPos(null);
  };

  const handleBackToList = () => {
    setSelectedSpreadId(null);
    setHighlightedPos(null);
  };

  const handleStart = (spreadId) => {
    onClose();
    if (onStartSpread) {
      onStartSpread(spreadId);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Guia das Tiragens Clássicas de Marselha"
        >
          <m.div
            className="modal-sheet spread-guide-sheet"
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_e, info) => {
              if (info.offset.y > 110 || info.velocity.y > 500) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="sheet-grabber-zone"
              onPointerDown={(e) => dragControls.start(e)}
              aria-hidden="true"
            >
              <div className="sheet-grabber" />
            </div>

            <div className="modal-head">
              {activeSpread ? (
                <m.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  className="btn-ghost"
                  style={{ padding: '0 12px 0 8px' }}
                  onClick={handleBackToList}
                >
                  <ArrowLeft size={16} /> Todas as tiragens
                </m.button>
              ) : (
                <span className="stage-pill stage-pill-dark">
                  <BookOpen size={13} /> Guia de Marselha
                </span>
              )}

              <m.button
                type="button"
                className="circle-btn-white"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Fechar guia de tiragens"
              >
                <X size={18} />
              </m.button>
            </div>

            <AnimatePresence mode="wait">
              {!activeSpread ? (
                <m.div
                  key="spreads-menu"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.18 }}
                >
                  <div style={{ marginBottom: 16 }}>
                    <h2 className="modal-title">As {spreads.length} Tiragens Clássicas</h2>
                    <p className="spread-guide-lead">
                      Escolha um método abaixo para ver a disposição das lâminas na mesa e o papel de cada posição.
                    </p>
                  </div>

                  <div className="spread-guide-list">
                    {spreads.map((spread) => {
                      const badgeInk = LIGHT_ACCENT_HEXES.has(spread.accentHex)
                        ? '#17130B'
                        : '#FFFFFF';
                      return (
                        <m.button
                          key={spread.id}
                          type="button"
                          className="spread-guide-item"
                          whileTap={{ scale: 0.985 }}
                          onClick={() => handleSelectSpread(spread.id)}
                        >
                          <span
                            className="spread-guide-badge"
                            style={{ background: spread.accentHex, color: badgeInk }}
                          >
                            {spread.cardCount}
                          </span>
                          <div className="spread-guide-item-body">
                            <div className="spread-guide-item-title">{spread.pt}</div>
                            <div className="spread-guide-item-meta">
                              {spread.name} · {spread.whenToUsePt}
                            </div>
                            <p className="spread-guide-item-desc">{spread.descriptionPt}</p>
                          </div>
                          <span className="spread-guide-item-arrow" aria-hidden="true">
                            <ArrowUpRight size={16} />
                          </span>
                        </m.button>
                      );
                    })}
                  </div>

                  <div className="spread-guide-notes">
                    <span className="section-eyebrow">Notas do Tarot de Marselha</span>
                    <p>{MANUAL_NOTES.reversals}</p>
                    <p style={{ marginTop: 6 }}>{MANUAL_NOTES.dominantSuit}</p>
                  </div>
                </m.div>
              ) : (
                <m.div
                  key={`spread-detail-${activeSpread.id}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="spread-detail-header">
                    <div className="spread-detail-pills">
                      <span
                        className="stage-pill"
                        style={{
                          background: activeSpread.accentHex,
                          color: LIGHT_ACCENT_HEXES.has(activeSpread.accentHex)
                            ? '#17130B'
                            : '#FFFFFF',
                        }}
                      >
                        {activeSpread.cardCount}{' '}
                        {activeSpread.cardCount === 1 ? 'carta' : 'cartas'}
                      </span>
                      <span className="stage-pill stage-pill-soft">
                        {activeSpread.whenToUsePt}
                      </span>
                    </div>
                    <h2 className="modal-title" style={{ marginTop: 10 }}>
                      {activeSpread.pt}
                    </h2>
                    <div className="spread-detail-subtitle">
                      {activeSpread.name} · Tradição de Marselha
                    </div>
                  </div>

                  <SpreadDiagram
                    spread={activeSpread}
                    highlightedIndex={highlightedPos}
                    onSelectIndex={setHighlightedPos}
                  />

                  <div className="detail-white-card" style={{ marginTop: 14 }}>
                    <span className="section-eyebrow">Sobre esta tiragem</span>
                    <p className="breakdown-text" style={{ marginBottom: 12 }}>
                      {activeSpread.fullGuidePt}
                    </p>
                    {activeSpread.ritualTipPt && (
                      <p className="breakdown-color-note">
                        <strong>Dica de leitura:</strong> {activeSpread.ritualTipPt}
                      </p>
                    )}
                  </div>

                  <div className="detail-white-card" style={{ marginTop: 14 }}>
                    <span className="section-eyebrow">Posições das lâminas</span>
                    <ol className="spread-positions-list">
                      {activeSpread.positions.map((pos) => {
                        const isHighlighted = highlightedPos === pos.index;
                        return (
                          <li
                            key={pos.index}
                            className={`spread-position-row ${isHighlighted ? 'is-highlighted' : ''}`}
                            onMouseEnter={() => setHighlightedPos(pos.index)}
                            onMouseLeave={() => setHighlightedPos(null)}
                            onClick={() =>
                              setHighlightedPos(isHighlighted ? null : pos.index)
                            }
                          >
                            <span className="spread-position-num">{pos.index}</span>
                            <div className="spread-position-text">
                              <div className="spread-position-pt">{pos.title}</div>
                              <div className="spread-position-en">{pos.en}</div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  <div className="spread-detail-actions">
                    <m.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      className="btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => handleStart(activeSpread.id)}
                    >
                      <Sparkles size={16} /> Fazer esta tiragem
                    </m.button>
                    <m.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      className="btn-secondary"
                      onClick={handleBackToList}
                    >
                      <ArrowLeft size={16} /> Outras tiragens
                    </m.button>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
