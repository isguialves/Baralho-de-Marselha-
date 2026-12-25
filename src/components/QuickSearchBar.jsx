import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowUpRight, Layers, Search, Sparkles, X } from 'lucide-react';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function QuickSearchBar({
  cards = [],
  spreads = [],
  onSelectCard,
  onSelectSpread,
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const trimmed = query.trim();
  const normalized = useMemo(() => normalizeText(trimmed), [trimmed]);

  const matchingSpreads = useMemo(() => {
    if (!normalized) return [];
    return spreads
      .filter((sp) => {
        const hay = normalizeText(`${sp.pt} ${sp.name} ${sp.whenToUsePt} ${sp.descriptionPt}`);
        return hay.includes(normalized);
      })
      .slice(0, 3);
  }, [spreads, normalized]);

  const matchingCards = useMemo(() => {
    if (!normalized) return [];
    return cards
      .filter((c) => {
        const hay = normalizeText(
          `${c.pt} ${c.name} ${c.suitPt} ${c.element} ${c.numeral} ${(c.keywords || []).join(' ')}`
        );
        return hay.includes(normalized);
      })
      .slice(0, 6);
  }, [cards, normalized]);

  const hasQuery = trimmed.length > 0;
  const totalResults = matchingSpreads.length + matchingCards.length;

  const clearSearch = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div className={`home-search-wrap ${focused ? 'is-focused' : ''}`} role="search">
      <div className="home-search-input-box">
        <Search size={17} className="home-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="home-search-input"
          placeholder="Buscar lâmina ou tiragem (ex: O Sol, Copas, Cruz)..."
          aria-label="Buscar carta ou tiragem"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 160);
          }}
        />
        {hasQuery && (
          <button
            type="button"
            className="home-search-clear"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearSearch}
            aria-label="Limpar busca"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {hasQuery && (
          <m.div
            className="home-search-results"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            role="region"
            aria-label="Resultados da busca rápida"
          >
            {totalResults === 0 ? (
              <div className="home-search-empty">
                <p>Nenhuma carta ou tiragem encontrada para “{trimmed}”.</p>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={clearSearch}
                >
                  Limpar busca
                </button>
              </div>
            ) : (
              <>
                {matchingSpreads.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Sparkles size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      TIRAGENS ({matchingSpreads.length})
                    </span>
                    <div className="home-search-list">
                      {matchingSpreads.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          className="home-search-item"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setQuery('');
                            setFocused(false);
                            onSelectSpread?.(sp.id);
                          }}
                        >
                          <span
                            className="home-search-dot"
                            style={{ backgroundColor: sp.accentHex }}
                            aria-hidden="true"
                          />
                          <span className="home-search-item-text">
                            <strong>{sp.pt}</strong>
                            <span>
                              {sp.cardCount} {sp.cardCount === 1 ? 'carta' : 'cartas'} · {sp.whenToUsePt}
                            </span>
                          </span>
                          <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchingCards.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Layers size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      LÂMINAS ({matchingCards.length})
                    </span>
                    <div className="home-search-list">
                      {matchingCards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          className="home-search-item"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setQuery('');
                            setFocused(false);
                            onSelectCard?.(card);
                          }}
                        >
                          <img
                            src={card.image}
                            alt=""
                            className="home-search-card-thumb"
                            loading="lazy"
                          />
                          <span className="home-search-item-text">
                            <strong>
                              {card.arcana === 'major' ? `${card.numeral} · ` : ''}
                              {card.pt}
                            </strong>
                            <span>
                              {card.suitPt} · {card.element}
                            </span>
                          </span>
                          <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
