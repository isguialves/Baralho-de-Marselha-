import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { Check, Layers, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { DECK_LIST } from '../data/decks/index.js';

export default function DeckPickerSheet({
  open,
  activeDeckId = 'marselha',
  onSelectDeck,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          className="modal-backdrop"
          style={{ zIndex: 140 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Escolher baralho"
        >
          <m.div
            className="modal-sheet deck-picker-sheet"
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-grabber-zone" aria-hidden="true">
              <div className="sheet-grabber" />
            </div>

            <div className="deck-picker-head">
              <div>
                <span className="mono-tag">BIBLIOTECA DE BARALHOS</span>
                <h2 className="modal-title" style={{ marginTop: 2 }}>
                  Escolher baralho
                </h2>
              </div>
              <button
                type="button"
                className="btn-ghost icon-close-btn"
                onClick={onClose}
                aria-label="Fechar seletor de baralhos"
              >
                <X size={18} />
              </button>
            </div>

            <div className="deck-picker-list" role="listbox" aria-label="Baralhos disponíveis">
              {DECK_LIST.map((deck) => {
                const isActive = deck.id === activeDeckId;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`deck-picker-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectDeck?.(deck.id);
                      onClose?.();
                    }}
                  >
                    <div className="deck-picker-thumb" aria-hidden="true">
                      <img src={deck.backImage} alt="" loading="lazy" />
                    </div>

                    <div className="deck-picker-body">
                      <div className="deck-picker-title-row">
                        <strong>{deck.name}</strong>
                        <span className="deck-picker-count">{deck.cardCount}</span>
                      </div>
                      <span className="deck-picker-tradition">{deck.tradition}</span>
                      <div className="deck-picker-badges">
                        <span className="deck-picker-badge">
                          {deck.hasCardAudio ? <Volume2 size={11} /> : <VolumeX size={11} />}
                          {deck.hasCardAudio ? 'Com áudio 8D' : 'Silencioso'}
                        </span>
                        {deck.hasExclusiveSpreads && (
                          <span className="deck-picker-badge is-gold">
                            <Sparkles size={11} />
                            Tiragens exclusivas
                          </span>
                        )}
                        {deck.hasExtraCards && (
                          <span className="deck-picker-badge">
                            <Layers size={11} />
                            +{deck.cardCount - 78} extras
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="deck-picker-check" aria-hidden="true">
                      {isActive ? <Check size={16} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
