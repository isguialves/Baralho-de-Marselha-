import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import { ArrowLeft, ArrowUpRight, BookOpen, Layers, Sparkles, X } from 'lucide-react';
import { MANUAL_NOTES } from '../data/spreads.js';
import {
  DECK_BADGE_META,
  DECK_CATALOG,
  DECK_LIST,
  getCompatibleDeckIdsForSpread,
} from '../data/decks/index.js';

const LIGHT_ACCENT_HEXES = new Set(['#C99B3B', '#E6C26B']);

function SpreadDeckTags({ deckIds }) {
  return (
    <span className="spread-deck-tags" aria-label="Baralhos compatíveis">
      {deckIds.map((deckId) => {
        const badge = DECK_BADGE_META[deckId];
        return (
          <span
            key={deckId}
            className="spread-deck-tag"
            style={{ '--deck-dot': badge?.hex || '#C99B3B' }}
          >
            <span className="spread-deck-tag-dot" aria-hidden="true" />
            {badge?.shortName || deckId}
          </span>
        );
      })}
    </span>
  );
}

function SpreadDiagram({ spread, highlightedIndex, onSelectIndex }) {
  const { aspectHeight = 180, cards = [], isCircular = false } = spread.diagram || {};

  return (
    <div className="spread-diagram-box">
      <div className="spread-diagram-header">
        <span className="section-eyebrow" style={{ marginBottom: 0 }}>
          {isCircular ? 'Disposição em relógio (12 meses + centro)' : 'Disposição na mesa'}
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

export default function SpreadsGuideModal({ open, spreads = [], onClose, onStartSpread }) {
  const dragControls = useDragControls();
  const [selectedSpreadId, setSelectedSpreadId] = useState(null);
  const [highlightedPos, setHighlightedPos] = useState(null);
  const [deckFilter, setDeckFilter] = useState('all');
  const [pendingDeckChoice, setPendingDeckChoice] = useState(null);

  const activeSpread = spreads.find((s) => s.id === selectedSpreadId) || null;

  const filteredSpreads = useMemo(() => {
    if (deckFilter === 'all') return spreads;
    return spreads.filter((sp) => getCompatibleDeckIdsForSpread(sp).includes(deckFilter));
  }, [spreads, deckFilter]);

  useEffect(() => {
    if (!open) {
      setSelectedSpreadId(null);
      setHighlightedPos(null);
      setDeckFilter('all');
      setPendingDeckChoice(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (pendingDeckChoice) {
          setPendingDeckChoice(null);
        } else if (selectedSpreadId) {
          setSelectedSpreadId(null);
          setHighlightedPos(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedSpreadId, pendingDeckChoice, onClose]);

  const handleSelectSpread = (id) => {
    setSelectedSpreadId(id);
    setHighlightedPos(null);
    setPendingDeckChoice(null);
  };

  const handleBackToList = () => {
    setSelectedSpreadId(null);
    setHighlightedPos(null);
    setPendingDeckChoice(null);
  };

  const launchSpreadWithDeck = (spreadId, deckId) => {
    setPendingDeckChoice(null);
    onClose();
    if (onStartSpread) {
      onStartSpread(spreadId, deckId);
    }
  };

  const handleStart = (spread) => {
    if (!spread) return;
    const compatibleDeckIds = getCompatibleDeckIdsForSpread(spread);
    if (compatibleDeckIds.length > 1) {
      setPendingDeckChoice({ spread, deckIds: compatibleDeckIds });
      return;
    }
    launchSpreadWithDeck(spread.id, compatibleDeckIds[0] || 'marselha');
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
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
          aria-label="Guia das Tiragens"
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
                  <BookOpen size={13} /> Guia de Tiragens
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
                  <div style={{ marginBottom: 14 }}>
                    <h2 className="modal-title">Todas as {spreads.length} Tiragens</h2>
                    <p className="spread-guide-lead">
                      Veja em qual baralho cada método pode ser usado, a disposição das cartas na mesa e o papel de cada posição.
                    </p>
                  </div>

                  <div className="spread-guide-filter-row" role="tablist" aria-label="Filtrar tiragens por baralho">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={deckFilter === 'all'}
                      className={`spread-guide-filter-chip ${deckFilter === 'all' ? 'is-active' : ''}`}
                      onClick={() => setDeckFilter('all')}
                    >
                      Todos ({spreads.length})
                    </button>
                    {DECK_LIST.map((deck) => {
                      const badge = DECK_BADGE_META[deck.id];
                      const count = spreads.filter((sp) =>
                        getCompatibleDeckIdsForSpread(sp).includes(deck.id)
                      ).length;
                      return (
                        <button
                          key={deck.id}
                          type="button"
                          role="tab"
                          aria-selected={deckFilter === deck.id}
                          className={`spread-guide-filter-chip ${deckFilter === deck.id ? 'is-active' : ''}`}
                          onClick={() => setDeckFilter(deck.id)}
                        >
                          <span
                            className="spread-deck-tag-dot"
                            style={{ backgroundColor: badge?.hex || '#C99B3B' }}
                            aria-hidden="true"
                          />
                          {badge?.shortName || deck.shortName} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="spread-guide-list">
                    {filteredSpreads.map((spread) => {
                      const badgeInk = LIGHT_ACCENT_HEXES.has(spread.accentHex)
                        ? '#17130B'
                        : '#FFFFFF';
                      const compatibleDeckIds = getCompatibleDeckIdsForSpread(spread);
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
                            <div className="spread-guide-item-title-row">
                              <span className="spread-guide-item-title">{spread.pt}</span>
                              <SpreadDeckTags deckIds={compatibleDeckIds} />
                            </div>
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
                    <span className="section-eyebrow">Notas de Leitura</span>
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
                  {(() => {
                    const compatibleDeckIds = getCompatibleDeckIdsForSpread(activeSpread);
                    const compatibleDeckNames = compatibleDeckIds
                      .map((id) => DECK_CATALOG[id]?.name || DECK_BADGE_META[id]?.name || id)
                      .join(' ou ');
                    return (
                      <>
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
                          <div className="spread-detail-title-row">
                            <h2 className="modal-title" style={{ marginTop: 10 }}>
                              {activeSpread.pt}
                            </h2>
                            <SpreadDeckTags deckIds={compatibleDeckIds} />
                          </div>
                          <div className="spread-detail-subtitle">
                            {activeSpread.name} · Compatível com {compatibleDeckNames}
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
                            onClick={() => handleStart(activeSpread)}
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
                      </>
                    );
                  })()}
                </m.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {pendingDeckChoice && (
                <m.div
                  className="spread-deck-popup-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setPendingDeckChoice(null)}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Escolha o baralho para esta tiragem"
                >
                  <m.div
                    className="spread-deck-popup-card"
                    initial={{ scale: 0.94, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.94, opacity: 0, y: 12 }}
                    transition={{ type: 'spring', damping: 28, stiffness: 360 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="spread-deck-popup-head">
                      <span className="mono-tag">
                        <Layers size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                        ESCOLHA O BARALHO
                      </span>
                      <button
                        type="button"
                        className="circle-btn-white"
                        style={{ width: 34, height: 34 }}
                        onClick={() => setPendingDeckChoice(null)}
                        aria-label="Cancelar escolha de baralho"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <h3 className="spread-deck-popup-title">
                      Qual baralho deseja usar em “{pendingDeckChoice.spread.pt}”?
                    </h3>
                    <p className="spread-deck-popup-sub">
                      Esta tiragem funciona com mais de um baralho. Escolha com qual deseja iniciar:
                    </p>
                    <div className="spread-deck-popup-options">
                      {pendingDeckChoice.deckIds.map((deckId, idx) => {
                        const deckMeta = DECK_CATALOG[deckId];
                        const badge = DECK_BADGE_META[deckId];
                        return (
                          <button
                            key={deckId}
                            type="button"
                            className="spread-deck-popup-option"
                            onClick={() =>
                              launchSpreadWithDeck(pendingDeckChoice.spread.id, deckId)
                            }
                          >
                            <span
                              className="spread-deck-popup-dot"
                              style={{ backgroundColor: badge?.hex || '#C99B3B' }}
                              aria-hidden="true"
                            />
                            <span className="spread-deck-popup-option-text">
                              <strong>
                                {deckMeta?.name || badge?.name || deckId}
                                {idx === 0 && (
                                  <span className="spread-deck-default-pill">Padrão</span>
                                )}
                              </strong>
                              <span>
                                {deckMeta?.cardCount || 78} cartas · {deckMeta?.subtitle || ''}
                              </span>
                            </span>
                            <ArrowUpRight size={16} aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </m.div>
                </m.div>
              )}
            </AnimatePresence>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
