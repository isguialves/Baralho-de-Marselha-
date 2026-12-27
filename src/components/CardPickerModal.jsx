import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import { RotateCw, Search, X } from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import { EmptyStateCard } from './SystemFeedback.jsx';

export default function CardPickerModal({
  isOpen,
  onClose,
  onSelect,
  cards,
  suits,
  usedSlotMap,
  currentSlotIndex,
  slotLabel,
  reversalsEnabled = false,
}) {
  const [query, setQuery] = useState('');
  const [suitFilter, setSuitFilter] = useState('all');
  const [pickReversed, setPickReversed] = useState(false);
  const dragControls = useDragControls();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSuitFilter('all');
      setPickReversed(false);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((c) => {
      if (suitFilter !== 'all' && c.suitId !== suitFilter) return false;
      if (!q) return true;
      return (
        c.pt.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.suitPt.toLowerCase().includes(q) ||
        c.numeral.toLowerCase().includes(q) ||
        (c.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [cards, suitFilter, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Escolher lâmina do baralho físico"
        >
          <m.div
            className="modal-sheet"
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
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
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                  Baralho Físico · {cards.length === 22 ? '22 Arcanos Maiores' : `${cards.length} Lâminas`}
                </span>
                <h2 className="modal-title">{slotLabel || 'Escolher lâmina'}</h2>
              </div>
              <m.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="circle-btn circle-btn-cream"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={18} />
              </m.button>
            </div>

            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                type="text"
                className="field-input"
                style={{ paddingLeft: 42 }}
                placeholder="Buscar carta (ex: Sol, Copas, Paus)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {reversalsEnabled && (
              <button
                type="button"
                className={`reversal-inline-row ${pickReversed ? 'is-active' : ''}`}
                style={{ marginTop: 0, marginBottom: 12 }}
                onClick={() => setPickReversed((v) => !v)}
                aria-pressed={pickReversed}
              >
                <div className="reversal-inline-text">
                  <span className="reversal-inline-title">
                    <RotateCw size={14} />
                    Registrar esta carta como invertida
                  </span>
                  <span className="reversal-inline-sub">
                    Ative antes de tocar na lâmina caso ela tenha saído de ponta-cabeça na sua mesa
                  </span>
                </div>
                <span className={`settings-toggle-pill ${pickReversed ? 'is-on' : ''}`}>
                  {pickReversed ? 'Invertida' : 'Normal'}
                </span>
              </button>
            )}

            <div className="color-filter-row">
              <button
                type="button"
                className={`filter-pill ${suitFilter === 'all' ? 'active' : ''}`}
                onClick={() => setSuitFilter('all')}
              >
                {suitFilter === 'all' && (
                  <m.span
                    layoutId="picker-suit-pill"
                    className="filter-pill-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                Todas ({cards.length})
              </button>
              {suits.map((suit) => (
                <button
                  key={suit.id}
                  type="button"
                  className={`filter-pill ${suitFilter === suit.id ? 'active' : ''}`}
                  onClick={() => setSuitFilter(suit.id)}
                >
                  {suitFilter === suit.id && (
                    <m.span
                      layoutId="picker-suit-pill"
                      className="filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="color-dot" style={{ background: suit.hex }} />
                  {suit.shortPt || suit.pt}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyStateCard
                icon={<Search size={20} />}
                title="Nenhuma lâmina encontrada"
                description={`Nenhuma carta corresponde a “${query.trim() || 'este filtro'}”.`}
                actionLabel="Limpar busca"
                onAction={() => {
                  setQuery('');
                  setSuitFilter('all');
                }}
              />
            ) : (
              <div
                className="cards-grid"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))' }}
              >
                {filtered.map((card) => {
                  const existingPos = usedSlotMap?.[card.id];
                  const usedInOtherSlot =
                    typeof existingPos === 'number' && existingPos !== currentSlotIndex;
                  return (
                    <m.button
                      key={card.id}
                      type="button"
                      className="deck-tile"
                      whileTap={usedInOtherSlot ? undefined : { scale: 0.95 }}
                      disabled={usedInOtherSlot}
                      style={{
                        opacity: usedInOtherSlot ? 0.45 : 1,
                        cursor: usedInOtherSlot ? 'not-allowed' : 'pointer',
                      }}
                      onClick={() => {
                        onSelect(card, Boolean(reversalsEnabled && pickReversed));
                        onClose();
                      }}
                    >
                      {usedInOtherSlot && (
                        <span
                          className="stage-pill stage-pill-dark"
                          style={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            zIndex: 4,
                            fontSize: '0.68rem',
                            padding: '3px 8px',
                          }}
                        >
                          Pos. {existingPos + 1}
                        </span>
                      )}
                      <HoloCard card={card} reversed={Boolean(reversalsEnabled && pickReversed)} compact />
                      <div className="deck-tile-meta" style={{ width: '100%' }}>
                        <div className="deck-tile-name">{card.pt}</div>
                        <div className="deck-tile-sub">{card.suitPt}</div>
                      </div>
                    </m.button>
                  );
                })}
              </div>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
