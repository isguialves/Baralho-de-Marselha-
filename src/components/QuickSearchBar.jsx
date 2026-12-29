import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Compass,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  DECK_BADGE_META,
  DECK_LIST,
  getAllDecksCards,
  getCompatibleDeckIdsForSpread,
} from '../data/decks/index.js';
import { SPREADS } from '../data/spreads.js';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const APP_SHORTCUTS = [
  {
    id: 'spreads-guide',
    title: 'Guia de Tiragens',
    subtitle: 'Diagramas, posições na mesa e baralhos compatíveis',
    keywords: 'guia tiragens metodos diagramas posicoes manual regras',
    icon: BookOpen,
  },
  {
    id: 'deck-explorer',
    title: 'Explorar Baralho',
    subtitle: 'Ver todas as cartas, filtros por naipe/cor e inspeção 3D',
    keywords: 'baralho galeria cartas arcanos naipes cores 3d explorar',
    icon: Layers,
  },
  {
    id: 'study',
    title: 'Estudos & Flashcards',
    subtitle: 'Pratique significados e memorização de arcanos',
    keywords: 'estudos estudar flashcards treino quiz aprender memorizar',
    icon: GraduationCap,
  },
  {
    id: 'journal',
    title: 'Diário de Leituras',
    subtitle: 'Histórico salvo na nuvem, notas e análises de IA',
    keywords: 'diario historico salvas leituras anotacoes nuvem',
    icon: BookMarked,
  },
  {
    id: 'tutorial',
    title: 'Como funciona o Lâmina',
    subtitle: 'Tutorial rápido para iniciantes e primeira tiragem',
    keywords: 'tutorial ajuda como funciona inicio iniciante boas vindas',
    icon: Compass,
  },
  {
    id: 'account',
    title: 'Conta & Configurações',
    subtitle: 'Login Google, tema claro/escuro, som 8D, voz IA e modo offline',
    keywords: 'conta configuracoes login google tema escuro claro offline som audio voz ia tts creditos',
    icon: User,
  },
];

export default function QuickSearchBar({
  activeDeckId = 'marselha',
  journalEntries = [],
  onSelectCard,
  onSelectSpread,
  onSelectDeck,
  onSelectAppShortcut,
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const allCards = useMemo(() => getAllDecksCards(), []);
  const trimmed = query.trim();
  const normalized = useMemo(() => normalizeText(trimmed), [trimmed]);

  const matchingDecks = useMemo(() => {
    if (!normalized) return [];
    return DECK_LIST.filter((deck) => {
      const badge = DECK_BADGE_META[deck.id];
      const hay = normalizeText(
        `${deck.name} ${deck.shortName || ''} ${badge?.shortName || ''} ${deck.subtitle || ''} ${deck.author || ''} ${deck.cardCount} cartas`
      );
      return hay.includes(normalized);
    });
  }, [normalized]);

  const matchingSpreads = useMemo(() => {
    if (!normalized) return [];
    return SPREADS.filter((sp) => {
      const deckNames = getCompatibleDeckIdsForSpread(sp)
        .map((id) => {
          const b = DECK_BADGE_META[id];
          return b ? `${b.shortName} ${b.name}` : id;
        })
        .join(' ');
      const hay = normalizeText(
        `${sp.pt} ${sp.name} ${sp.whenToUsePt} ${sp.descriptionPt} ${deckNames} ${sp.cardCount} cartas`
      );
      return hay.includes(normalized);
    }).slice(0, 6);
  }, [normalized]);

  const matchingCards = useMemo(() => {
    if (!normalized) return [];
    const scored = [];
    for (const c of allCards) {
      const titleNorm = normalizeText(`${c.pt} ${c.name} ${c.numeral || ''}`);
      const extraMeta = [
        c.suitPt,
        c.element,
        c._deckShortName,
        c._deckName,
        c.sign,
        c.planet,
        c.herbs,
        c.crystals,
        c.symbols,
        ...(c.keywords || []),
      ]
        .filter(Boolean)
        .join(' ');
      const metaNorm = normalizeText(extraMeta);
      const meaningNorm = normalizeText(c.meaning || '');

      let score = 0;
      if (titleNorm.includes(normalized)) score = 3;
      else if (metaNorm.includes(normalized)) score = 2;
      else if (normalized.length >= 3 && meaningNorm.includes(normalized)) score = 1;

      if (score > 0) {
        const deckBonus = c.deckId === activeDeckId ? 0.25 : 0;
        scored.push({ card: c, score: score + deckBonus });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 10).map((item) => item.card);
  }, [allCards, normalized, activeDeckId]);

  const matchingJournal = useMemo(() => {
    if (!normalized || !Array.isArray(journalEntries) || journalEntries.length === 0) return [];
    return journalEntries
      .filter((entry) => {
        const cardsText = (entry.cards || []).map((c) => c.pt || c.name || '').join(' ');
        const hay = normalizeText(
          `${entry.question || ''} ${entry.spreadPt || ''} ${entry.notes || ''} ${entry.deckId || ''} ${cardsText}`
        );
        return hay.includes(normalized);
      })
      .slice(0, 3);
  }, [journalEntries, normalized]);

  const matchingShortcuts = useMemo(() => {
    if (!normalized) return [];
    return APP_SHORTCUTS.filter((item) => {
      const hay = normalizeText(`${item.title} ${item.subtitle} ${item.keywords}`);
      return hay.includes(normalized);
    }).slice(0, 3);
  }, [normalized]);

  const hasQuery = trimmed.length > 0;
  const totalResults =
    matchingDecks.length +
    matchingSpreads.length +
    matchingCards.length +
    matchingJournal.length +
    matchingShortcuts.length;

  const clearSearch = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const closeSearch = () => {
    setQuery('');
    setFocused(false);
  };

  return (
    <div className={`home-search-wrap ${focused ? 'is-focused' : ''}`} role="search">
      <div className="home-search-input-box">
        <Search size={17} className="home-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="home-search-input"
          placeholder="Buscar em todo o app: cartas, tiragens, baralhos..."
          aria-label="Buscar cartas de todos os baralhos, tiragens, diário e seções do app"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 180);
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
            aria-label="Resultados da busca global"
          >
            {totalResults === 0 ? (
              <div className="home-search-empty">
                <p>Nenhum resultado encontrado em todo o app para “{trimmed}”.</p>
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
                {matchingDecks.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Layers size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      BARALHOS ({matchingDecks.length})
                    </span>
                    <div className="home-search-list">
                      {matchingDecks.map((deck) => {
                        const badge = DECK_BADGE_META[deck.id];
                        return (
                          <button
                            key={deck.id}
                            type="button"
                            className="home-search-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              closeSearch();
                              onSelectDeck?.(deck.id);
                            }}
                          >
                            <span
                              className="home-search-dot"
                              style={{ backgroundColor: badge?.hex || '#C99B3B' }}
                              aria-hidden="true"
                            />
                            <span className="home-search-item-text">
                              <strong>
                                {deck.name}
                                {deck.id === activeDeckId && (
                                  <span className="home-search-deck-pill">Ativo</span>
                                )}
                              </strong>
                              <span>
                                {deck.cardCount} cartas · {deck.subtitle}
                              </span>
                            </span>
                            <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {matchingSpreads.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Sparkles size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      TIRAGENS ({matchingSpreads.length})
                    </span>
                    <div className="home-search-list">
                      {matchingSpreads.map((sp) => {
                        const compatibleIds = getCompatibleDeckIdsForSpread(sp);
                        const preferredDeckId = compatibleIds.includes(activeDeckId)
                          ? activeDeckId
                          : compatibleIds[0];
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            className="home-search-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              closeSearch();
                              onSelectSpread?.(sp.id, preferredDeckId);
                            }}
                          >
                            <span
                              className="home-search-dot"
                              style={{ backgroundColor: sp.accentHex }}
                              aria-hidden="true"
                            />
                            <span className="home-search-item-text">
                              <strong className="home-search-title-row">
                                <span>{sp.pt}</span>
                                <span className="home-search-deck-pills">
                                  {compatibleIds.map((dId) => {
                                    const badge = DECK_BADGE_META[dId];
                                    return (
                                      <span
                                        key={dId}
                                        className="home-search-deck-pill"
                                        style={{ '--pill-dot': badge?.hex || '#C99B3B' }}
                                      >
                                        {badge?.shortName || dId}
                                      </span>
                                    );
                                  })}
                                </span>
                              </strong>
                              <span>
                                {sp.cardCount} {sp.cardCount === 1 ? 'carta' : 'cartas'} · {sp.whenToUsePt}
                              </span>
                            </span>
                            <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {matchingCards.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Layers size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      CARTAS DE TODOS OS BARALHOS ({matchingCards.length})
                    </span>
                    <div className="home-search-list">
                      {matchingCards.map((card) => (
                        <button
                          key={card._searchKey}
                          type="button"
                          className="home-search-item"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            closeSearch();
                            onSelectCard?.(card);
                          }}
                        >
                          {card.image ? (
                            <img
                              src={card.image}
                              alt=""
                              className="home-search-card-thumb"
                              loading="lazy"
                            />
                          ) : (
                            <span
                              className="home-search-card-swatch"
                              style={{ backgroundColor: card.hex || card._deckHex || '#6842F4' }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="home-search-item-text">
                            <strong className="home-search-title-row">
                              <span>
                                {card.arcana === 'major' && card.numeral
                                  ? `${card.numeral} · `
                                  : card.deckId === 'lenormand' && card.numeral
                                  ? `${card.numeral} · `
                                  : ''}
                                {card.pt}
                              </span>
                              <span
                                className="home-search-deck-pill"
                                style={{ '--pill-dot': card._deckHex || '#C99B3B' }}
                              >
                                {card._deckShortName}
                              </span>
                            </strong>
                            <span>
                              {card.suitPt}
                              {card.element ? ` · ${card.element}` : ''}
                            </span>
                          </span>
                          <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchingJournal.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <BookMarked size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      DIÁRIO ({matchingJournal.length})
                    </span>
                    <div className="home-search-list">
                      {matchingJournal.map((entry) => {
                        const badge = DECK_BADGE_META[entry.deckId || 'marselha'];
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            className="home-search-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              closeSearch();
                              onSelectAppShortcut?.('journal');
                            }}
                          >
                            <span
                              className="home-search-dot"
                              style={{ backgroundColor: badge?.hex || '#C99B3B' }}
                              aria-hidden="true"
                            />
                            <span className="home-search-item-text">
                              <strong className="home-search-title-row">
                                <span>{entry.question || entry.spreadPt || 'Leitura salva'}</span>
                                {badge && (
                                  <span
                                    className="home-search-deck-pill"
                                    style={{ '--pill-dot': badge.hex }}
                                  >
                                    {badge.shortName}
                                  </span>
                                )}
                              </strong>
                              <span>
                                {entry.spreadPt || 'Tiragem'} ·{' '}
                                {entry.createdAt
                                  ? new Date(entry.createdAt).toLocaleDateString('pt-BR')
                                  : 'Diário'}
                              </span>
                            </span>
                            <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {matchingShortcuts.length > 0 && (
                  <div className="home-search-group">
                    <span className="mono-tag mono-muted">
                      <Compass size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      SEÇÕES DO APP ({matchingShortcuts.length})
                    </span>
                    <div className="home-search-list">
                      {matchingShortcuts.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className="home-search-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              closeSearch();
                              onSelectAppShortcut?.(item.id);
                            }}
                          >
                            <span className="home-search-shortcut-icon" aria-hidden="true">
                              <Icon size={15} />
                            </span>
                            <span className="home-search-item-text">
                              <strong>{item.title}</strong>
                              <span>{item.subtitle}</span>
                            </span>
                            <ArrowUpRight size={15} className="home-search-arrow" aria-hidden="true" />
                          </button>
                        );
                      })}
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
