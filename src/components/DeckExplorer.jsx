import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Search,
  Shield,
  Sparkles,
  Volume2,
} from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import CardInspectModal from './CardInspectModal.jsx';
import SpreadsGuideModal from './SpreadsGuideModal.jsx';
import { EmptyStateCard } from './SystemFeedback.jsx';
import { useGyro } from '../context/GyroContext.jsx';
import {
  preloadCardAmbient,
  startCardAmbient,
  stopCardAmbient,
  triggerImmersive,
} from '../utils/immersive.js';
import { DECK_LIST, PRISM_COLORS, getDeckMeta } from '../data/decks/index.js';

const LENORMAND_FILTER_GROUPS = [
  {
    id: 'positiva',
    pt: 'Positivas',
    shortPt: 'Positivas',
    element: 'Abertura · Fluidez',
    hex: '#2B6E4F',
    shortArchetype: 'Cartas favoráveis e expansivas',
    meaning:
      'Cartas de energia aberta, benéfica ou solucionadora no Petit Lenormand. Costumam suavizar cartas difíceis próximas e acelerar resultados favoráveis.',
    inReading: 'Quando predominam, apontam caminhos livres, apoio e boa fluidez prática.',
  },
  {
    id: 'neutra',
    pt: 'Neutras',
    shortPt: 'Neutras',
    element: 'Contexto · Tema',
    hex: '#22577A',
    shortArchetype: 'Assunto e contexto da leitura',
    meaning:
      'Cartas descritivas que indicam pessoas, áreas da vida ou fatos que assumem o tom das cartas vizinhas.',
    inReading: 'Servem como âncoras: leia sempre em par com a carta ao lado para ver o direcionamento.',
  },
  {
    id: 'desafio',
    pt: 'Desafios',
    shortPt: 'Desafios',
    element: 'Alerta · Corte',
    hex: '#B8332A',
    shortArchetype: 'Obstáculos, cautela e encerramentos',
    meaning:
      'Cartas de alerta, desgaste, corte ou atraso. No Baralho Cigano não são sentenças — mostram exatamente onde agir com prudência.',
    inReading: 'Observe se há cartas positivas logo depois indicando superação rápida.',
  },
];

function Deck3DCard({ card, suspendGyro }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="deck-tile-card-slot">
      <HoloCard card={card} interactive={inView} suspendGyro={suspendGyro} />
    </div>
  );
}

export default function DeckExplorer({
  cards,
  suits,
  spreads = [],
  activeDeckId = 'marselha',
  onChangeDeckId,
  immersiveEnabled = true,
  onToggleImmersive,
  onSelectSpread,
  resetSignal = 0,
}) {
  const [selectedSuit, setSelectedSuit] = useState('all');
  const [search, setSearch] = useState('');
  const [activeCard, setActiveCard] = useState(null);
  const [spreadsGuideOpen, setSpreadsGuideOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(true);

  useEffect(() => {
    if (!resetSignal) return;
    setSelectedSuit('all');
    setSearch('');
    setActiveCard(null);
    setSpreadsGuideOpen(false);
    stopCardAmbient({ fadeMs: 200 });
  }, [resetSignal]);

  const {
    supported: gyroSupported,
    needsPermission: gyroNeedsPermission,
    active: gyroActive,
    requestGyro,
    disableGyro,
  } = useGyro();

  const isLenormand = activeDeckId === 'lenormand';
  const isPrism = activeDeckId === 'prism';
  const activeDeckMeta = useMemo(() => getDeckMeta(activeDeckId), [activeDeckId]);
  const effectiveSuits = useMemo(
    () => (isPrism ? PRISM_COLORS : isLenormand ? LENORMAND_FILTER_GROUPS : suits),
    [isPrism, isLenormand, suits]
  );

  useEffect(() => {
    setSelectedSuit('all');
  }, [activeDeckId]);

  const activeSuitObj = useMemo(
    () => effectiveSuits.find((s) => s.id === selectedSuit) || null,
    [effectiveSuits, selectedSuit]
  );

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((card) => {
      if (selectedSuit !== 'all' && card.suitId !== selectedSuit) return false;
      if (!q) return true;
      return (
        card.pt.toLowerCase().includes(q) ||
        card.name.toLowerCase().includes(q) ||
        card.suitPt.toLowerCase().includes(q) ||
        card.element.toLowerCase().includes(q) ||
        (card.numeral || '').toLowerCase().includes(q) ||
        (card.keywords || []).some((k) => k.toLowerCase().includes(q)) ||
        card.meaning.toLowerCase().includes(q)
      );
    });
  }, [cards, selectedSuit, search]);

  const activeCardSuit = activeCard
    ? effectiveSuits.find((s) => s.id === activeCard.suitId)
    : null;

  return (
    <main className="ed-main">
      <section aria-label="Galeria do Baralho">
        <div className="ed-hero-block">
          <div className="ed-hero-meta-row">
            <span className="mono-tag">
              {isPrism
                ? '02 // PRISM ORACLE · 9 FAMÍLIAS DE CORES (45 CARTAS)'
                : isLenormand
                ? '02 // PETIT LENORMAND · BARALHO CIGANO (BnF · 36 CARTAS)'
                : activeDeckId === 'lilifer'
                ? '02 // THE LILIFER TAROT · MARION COSTENTIN (80 LÂMINAS)'
                : '02 // CBD TAROT · NICOLAS CONVER 1760 (YOAV BEN-DOV)'}
            </span>
            <span className="mono-tag mono-muted">
              {String(filteredCards.length).padStart(2, '0')} / {String(cards.length).padStart(2, '0')} EXIBIDAS
            </span>
          </div>

          {onChangeDeckId && (
            <div className="hub-deck-bar" style={{ marginTop: 10 }}>
              <div
                className="ed-segmented"
                style={{ maxWidth: '100%', width: 'fit-content', overflowX: 'auto' }}
                role="tablist"
                aria-label="Escolher baralho"
              >
                {DECK_LIST.map((deck) => (
                  <button
                    key={deck.id}
                    type="button"
                    role="tab"
                    aria-selected={activeDeckId === deck.id}
                    className={`ed-segmented-btn ${activeDeckId === deck.id ? 'active' : ''}`}
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => onChangeDeckId(deck.id)}
                  >
                    {activeDeckId === deck.id && <span className="ed-segmented-thumb" />}
                    {deck.shortName} ({deck.cardCount})
                  </button>
                ))}
              </div>
            </div>
          )}
          <h1 className="ed-hero-title">
            {isPrism ? (
              <>
                Prism <span className="display-muted">Oracle</span>
              </>
            ) : isLenormand ? (
              <>
                Baralho <span className="display-muted">Cigano · Lenormand</span>
              </>
            ) : activeDeckId === 'lilifer' ? (
              <>
                The Lilifer <span className="display-muted">Tarot</span>
              </>
            ) : (
              <>
                Baralho <span className="display-muted">de Marselha</span>
              </>
            )}
          </h1>
          <div className="ed-hero-sub-row">
            <p className="ed-hero-lead">
              {isPrism
                ? 'Explore as 45 cartas cromáticas do Prism Oracle divididas em 9 famílias de cores. Toque em qualquer carta para girar em 3D holográfico, ler a energia da cor e ouvir o som 8D.'
                : isLenormand
                ? 'Explore as 36 cartas restauradas do Petit Lenormand (domínio público · BnF). Toque em qualquer carta para girar em 3D e estudar palavras-chave, polaridades e correspondências.'
                : activeDeckId === 'lilifer'
                ? 'Explore as 80 lâminas em aquarela do The Lilifer Tarot (24 Maiores com Lilith e Lúcifer + 56 Menores). Toque em qualquer lâmina para girar em 3D e consultar o manual completo.'
                : 'Explore as 78 xilogravuras em domínio público (22 Arcanos Maiores e 56 Menores). Toque em qualquer lâmina para girar em 3D, estudar seus significados e ouvir o som 8D.'}
            </p>
            {gyroSupported && (gyroNeedsPermission || gyroActive) && (
              <button
                type="button"
                className={`gyro-pill-btn ${gyroActive ? 'is-active' : ''}`}
                onClick={gyroActive ? disableGyro : requestGyro}
              >
                <Compass size={15} />
                {gyroActive ? '3D Giroscópio ativo' : 'Ativar 3D na galeria'}
              </button>
            )}
          </div>
        </div>

        <div className="deck-summary-grid">
          <div className="deck-summary-card">
            <span className="deck-summary-icon">
              <Layers size={18} />
            </span>
            <div className="deck-summary-text">
              <div className="deck-summary-top">
                <span className="deck-summary-num">{cards.length}</span>
                <span className="deck-summary-title">Lâminas 3D</span>
              </div>
              <div className="deck-summary-desc">{activeDeckMeta.subtitle}</div>
            </div>
          </div>

          <div className="deck-summary-card">
            <span className="deck-summary-icon">
              <Shield size={18} />
            </span>
            <div className="deck-summary-text">
              <div className="deck-summary-top">
                <span className="deck-summary-num">0{effectiveSuits.length}</span>
                <span className="deck-summary-title">
                  {isPrism ? 'Famílias de Cores' : isLenormand ? 'Polaridades' : 'Arcanos & Naipes'}
                </span>
              </div>
              <div className="deck-summary-desc">
                {isPrism
                  ? '9 espectros cromáticos + som 8D'
                  : isLenormand
                  ? 'Positivas, Neutras e Desafios'
                  : 'Maiores, Paus, Copas, Espadas, Ouros'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="deck-summary-card deck-summary-card-interactive"
            onClick={() => {
              triggerImmersive('modal', immersiveEnabled);
              setSpreadsGuideOpen(true);
            }}
            aria-label="Abrir guia completo das tiragens clássicas"
          >
            <span className="deck-summary-icon">
              <Sparkles size={18} />
            </span>
            <div className="deck-summary-text">
              <div className="deck-summary-top">
                <span className="deck-summary-num">0{spreads.length}</span>
                <span className="deck-summary-title">Tiragens</span>
              </div>
              <div className="deck-summary-desc">Ver guia clássico + diagramas</div>
            </div>
            <ArrowUpRight size={18} className="deck-summary-action-hint" aria-hidden="true" />
          </button>
        </div>

        <div style={{ position: 'relative', maxWidth: 460, marginBottom: 14 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 15,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--ink-muted)',
            }}
          />
          <input
            type="text"
            className="field-input"
            style={{ paddingLeft: 42 }}
            placeholder="Buscar lâmina, naipe, elemento ou palavra-chave..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="color-filter-row" role="tablist" aria-label="Filtrar por Arcano ou Naipe">
          <button
            type="button"
            className={`filter-pill ${selectedSuit === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSuit('all')}
          >
            {selectedSuit === 'all' && (
              <m.span
                layoutId="deck-suit-pill"
                className="filter-pill-bg"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            Todas ({cards.length})
          </button>
          {effectiveSuits.map((suit) => (
            <button
              key={suit.id}
              type="button"
              className={`filter-pill ${selectedSuit === suit.id ? 'active' : ''}`}
              onClick={() => setSelectedSuit(suit.id)}
            >
              {selectedSuit === suit.id && (
                <m.span
                  layoutId="deck-suit-pill"
                  className="filter-pill-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="color-dot" style={{ background: suit.hex }} />
              {suit.pt}
            </button>
          ))}
        </div>

        {selectedSuit === 'all' && (
          <div
            className="deck-color-legend"
            aria-label={
              isPrism
                ? 'Guia rápido das 9 famílias de cores do Prism Oracle'
                : isLenormand
                ? 'Guia rápido das polaridades do Baralho Cigano'
                : 'Guia rápido dos Arcanos e 4 Naipes'
            }
          >
            <button
              type="button"
              className="deck-color-legend-head"
              onClick={() => {
                triggerImmersive('tap', immersiveEnabled);
                setLegendOpen((prev) => !prev);
              }}
              aria-expanded={legendOpen}
            >
              <span className="mono-tag">
                {isPrism
                  ? 'GUIA RÁPIDO · AS 9 FAMÍLIAS DE CORES'
                  : isLenormand
                  ? 'GUIA RÁPIDO · POLARIDADES DO BARALHO CIGANO'
                  : 'GUIA RÁPIDO · ARCANOS E 4 NAIPES'}
              </span>
              <span className="deck-color-legend-toggle">
                <span>{legendOpen ? 'Ocultar' : 'Mostrar'}</span>
                {legendOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </span>
            </button>

            {legendOpen && (
              <div className="deck-color-legend-grid">
                {effectiveSuits.map((suit) => (
                  <button
                    key={suit.id}
                    type="button"
                    className="deck-legend-chip"
                    onClick={() => {
                      triggerImmersive('tap', immersiveEnabled);
                      setSelectedSuit(suit.id);
                    }}
                  >
                    <span className="color-dot" style={{ background: suit.hex }} />
                    <span className="deck-legend-chip-text">
                      <strong>{suit.pt}</strong>
                      <span>{suit.shortArchetype}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeSuitObj && (
            <m.div
              key={activeSuitObj.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              style={{
                background: activeSuitObj.bgDeep,
                color: '#F4EFE4',
                border: `1px solid ${activeSuitObj.hex}66`,
                borderRadius: 'var(--radius-md)',
                padding: 20,
                marginBottom: 20,
              }}
            >
              <span
                className="stage-pill"
                style={{
                  background: activeSuitObj.hex,
                  color: activeSuitObj.id === 'major' ? '#17120A' : '#FFFFFF',
                }}
              >
                {activeSuitObj.element} · {activeSuitObj.name}
              </span>
              <h2 className="section-heading" style={{ margin: '10px 0 12px', color: 'inherit' }}>
                {activeSuitObj.pt}
              </h2>
              <div className="detail-white-card">
                <p className="breakdown-text">{activeSuitObj.meaning}</p>
                <p className="breakdown-color-note">
                  <strong>Quando aparece mais vezes na tiragem:</strong> {activeSuitObj.inReading}
                </p>
              </div>
            </m.div>
          )}
        </AnimatePresence>

        <div className="deck-grid-hint" role="note">
          <Volume2 size={14} aria-hidden="true" />
          <span>Toque em qualquer lâmina para ver em 3D, testar posição invertida e ouvir a música renascentista</span>
        </div>

        <div className="cards-grid">
          {filteredCards.map((card, i) => (
            <m.button
              key={card.id}
              type="button"
              className="deck-tile"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                startCardAmbient(card.id, immersiveEnabled);
                triggerImmersive('modal', immersiveEnabled);
                if (filteredCards.length > 1) {
                  preloadCardAmbient(filteredCards[(i + 1) % filteredCards.length].id);
                  preloadCardAmbient(
                    filteredCards[(i - 1 + filteredCards.length) % filteredCards.length].id
                  );
                }
                setActiveCard(card);
              }}
            >
              <Deck3DCard card={card} suspendGyro={Boolean(activeCard)} />
              <div className="deck-tile-foot">
                <div className="deck-tile-meta">
                  <div className="deck-tile-name">{card.pt}</div>
                  <div className="deck-tile-sub">{card.suitPt}</div>
                </div>
                <span className="deck-tile-idx">{card.numeral}</span>
              </div>
            </m.button>
          ))}
        </div>

        {filteredCards.length === 0 && (
          <EmptyStateCard
            icon={<Search size={22} />}
            eyebrow="BUSCA SEM RESULTADOS"
            title="Nenhuma lâmina encontrada"
            description={
              search.trim()
                ? `Não encontramos cartas para “${search.trim()}” neste filtro. Tente outro termo ou limpe a busca.`
                : 'Nenhuma lâmina corresponde ao filtro selecionado.'
            }
            actionLabel="Limpar busca e filtros"
            onAction={() => {
              setSearch('');
              setSelectedSuit('all');
            }}
          />
        )}
      </section>

      {(() => {
        const activeIdx = activeCard
          ? filteredCards.findIndex((c) => c.id === activeCard.id)
          : -1;
        const canStep = activeIdx >= 0 && filteredCards.length > 1;
        const stepCard = (delta) => {
          if (!canStep) return;
          const nextIdx = (activeIdx + delta + filteredCards.length) % filteredCards.length;
          const nextCard = filteredCards[nextIdx];
          startCardAmbient(nextCard.id, immersiveEnabled);
          triggerImmersive('tap', immersiveEnabled);
          setActiveCard(nextCard);
          const aheadIdx = (nextIdx + delta + filteredCards.length) % filteredCards.length;
          preloadCardAmbient(filteredCards[aheadIdx].id);
        };
        return (
          <CardInspectModal
            card={activeCard}
            suit={activeCardSuit}
            allowFlipPreview
            immersiveEnabled={immersiveEnabled}
            onToggleImmersive={onToggleImmersive}
            onPrev={canStep ? () => stepCard(-1) : undefined}
            onNext={canStep ? () => stepCard(1) : undefined}
            navLabel={
              canStep
                ? `${String(activeIdx + 1).padStart(2, '0')} / ${String(filteredCards.length).padStart(2, '0')}`
                : ''
            }
            onClose={() => {
              stopCardAmbient({ fadeMs: 650, onlyIfCardId: activeCard?.id });
              setActiveCard(null);
            }}
          />
        );
      })()}

      <SpreadsGuideModal
        open={spreadsGuideOpen}
        spreads={spreads}
        onClose={() => setSpreadsGuideOpen(false)}
        onStartSpread={onSelectSpread}
      />
    </main>
  );
}
