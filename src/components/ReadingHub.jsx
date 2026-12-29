import React, { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Hand,
  Layers,
  PinOff,
  RotateCw,
  Shuffle,
  Sparkles,
  Zap,
} from 'lucide-react';
import DailyCardWidget from './DailyCardWidget.jsx';
import LunarWidget from './LunarWidget.jsx';
import QuickSearchBar from './QuickSearchBar.jsx';
import LiveSpreadPreview from './LiveSpreadPreview.jsx';
import KineticButton from './KineticButton.jsx';
import HoloCard from './HoloCard.jsx';
import DeckPickerSheet from './DeckPickerSheet.jsx';
import { getDeckMeta } from '../data/decks/index.js';

const MONTH_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTH_SHORT = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
  'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];

const QUESTION_PRESETS = [
  { id: 'focus', label: 'Qual o foco de hoje?', value: 'Qual o melhor foco para o meu dia hoje?' },
  { id: 'decision', label: 'Ajudar numa decisão', value: 'O que preciso enxergar antes de tomar esta decisão?' },
  { id: 'work', label: 'Trabalho e projetos', value: 'Como conduzir meus projetos e trabalho nesta fase?' },
  { id: 'love', label: 'Vínculos e afetos', value: 'O que merece atenção nos meus vínculos agora?' },
  { id: 'open', label: 'Leitura aberta', value: '' },
];

const MANDALA_QUESTION_PRESETS = [
  {
    id: 'year-cycle',
    label: 'Energias do novo ano',
    value: 'Qual é o tom central e a jornada mês a mês do meu próximo ano?',
  },
  {
    id: 'year-growth',
    label: 'Foco e crescimento anual',
    value: 'Onde devo concentrar minha energia e atenção nos próximos 12 meses?',
  },
  {
    id: 'year-change',
    label: 'Viradas e oportunidades',
    value: 'Quais transformações e oportunidades mais importantes me aguardam neste ciclo de 12 meses?',
  },
  { id: 'open', label: 'Mandala aberta', value: '' },
];

const FUNNEL_QUESTION_PRESETS = [
  { id: 'job', label: 'Devo mudar de caminho?', value: 'Devo sair do meu momento atual e dar um novo passo?' },
  { id: 'clarity', label: 'O que não estou vendo?', value: 'O que preciso enxergar com mais clareza nesta situação?' },
  { id: 'relation', label: 'Dinâmica de um vínculo', value: 'Qual é a história real e o meu papel nesta relação agora?' },
  { id: 'open', label: 'Leitura aberta', value: '' },
];

const YES_NO_QUESTION_PRESETS = [
  { id: 'yn-offer', label: 'Aceitar esta proposta?', value: 'Devo aceitar esta proposta neste momento?' },
  { id: 'yn-move', label: 'Bom momento para mudar?', value: 'Este é um bom momento para dar esse novo passo?' },
  { id: 'yn-partner', label: 'Essa parceria tende a fluir?', value: 'Esta parceria tende a dar certo para mim?' },
  { id: 'yn-wait', label: 'Devo agir agora?', value: 'Devo agir agora em relação a esse assunto?' },
];

const ASTRO_MANDALA_QUESTION_PRESETS = [
  {
    id: 'astro-panorama',
    label: 'Panorama das 12 áreas',
    value: 'Como estão as energias das 12 áreas da minha vida neste novo ciclo?',
  },
  {
    id: 'astro-balance',
    label: 'Onde focar e equilibrar',
    value: 'Quais áreas da minha vida pedem mais atenção e equilíbrio agora?',
  },
  {
    id: 'astro-year',
    label: 'Mapa do novo ano',
    value: 'Qual é o retrato completo do meu próximo ano pelas 12 Casas Astrológicas?',
  },
  { id: 'open', label: 'Mandala aberta', value: '' },
];

export default function ReadingHub({
  cards,
  cardsById = {},
  activeDeckId = 'marselha',
  onChangeDeckId,
  spreads,
  spreadUsageCounts = {},
  selectedSpread,
  selectedSpreadId,
  onSelectSpread,
  setupStep = 'hub', // 'hub' | 'configure'
  onChangeSetupStep,
  question,
  onChangeQuestion,
  mode,
  onModeChange,
  reversalsEnabled,
  onToggleReversals,
  majorOnly = true,
  onToggleMajorOnly,
  yesNoCardCount = 1,
  onChangeYesNoCardCount,
  manualNote,
  onStartReading,
  dailyCard,
  dailyCardReversed,
  dailyDeckMode = 'tarot',
  onChangeDailyDeckMode,
  onDrawDaily,
  onInspectDaily,
  onShareDailyStory,
  pinnedMandala = null,
  onUnpinMandala,
  onInspectPinnedCard,
  onInspectCardFromSearch,
  onSelectSpreadFromSearch,
  onSelectAppShortcut,
  journalEntries = [],
  onOpenSpreadsGuide,
  onTapFeedback,
}) {
  const [showAllSpreads, setShowAllSpreads] = useState(false);
  const [deckPickerOpen, setDeckPickerOpen] = useState(false);
  const activeDeckMeta = getDeckMeta(activeDeckId);

  // Os 3 primeiros métodos já chegam ordenados por uso (mais usados primeiro)
  const featuredSpreads = spreads.slice(0, 3);

  const trimmedQ = (question || '').trim();
  const countLabel = (sp) =>
    sp.supportsYesNoCount
      ? '1 ou 3 cartas'
      : `${sp.cardCount} ${sp.cardCount === 1 ? 'carta' : 'cartas'}`;

  const handlePickSpread = (spreadId, { keepQuestion = false } = {}) => {
    onTapFeedback?.();
    if (!keepQuestion && spreadId !== selectedSpreadId) {
      onChangeQuestion?.('');
    }
    onSelectSpread?.(spreadId);
    onChangeSetupStep?.('configure');
  };

  // Mandala Ativa do Ano (Ritual do Dia 1º): resolve mês atual, vizinhos e Carta do Ano
  const activeMandalaView = (() => {
    if (!pinnedMandala || !Array.isArray(pinnedMandala.cards) || pinnedMandala.cards.length < 13) {
      return null;
    }
    const monthIdx = new Date().getMonth(); // 0..11
    const prevIdx = (monthIdx + 11) % 12;
    const nextIdx = (monthIdx + 1) % 12;
    const resolveSlot = (idx) => {
      const raw = pinnedMandala.cards[idx];
      const card = raw?.cardId ? cardsById[raw.cardId] : null;
      return card ? { card, reversed: Boolean(raw.reversed), idx } : null;
    };
    const current = resolveSlot(monthIdx);
    const yearCard = resolveSlot(12);
    if (!current || !yearCard) return null;
    return {
      monthIdx,
      monthName: MONTH_FULL[monthIdx],
      prev: resolveSlot(prevIdx),
      current,
      next: resolveSlot(nextIdx),
      yearCard,
    };
  })();

  return (
    <>
    <AnimatePresence mode="wait">
      {setupStep === 'hub' ? (
        <m.div
          key="reading-hub"
          className="reading-hub-stack"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* 1. Busca Rápida Global */}
          <QuickSearchBar
            activeDeckId={activeDeckId}
            journalEntries={journalEntries}
            onSelectCard={onInspectCardFromSearch}
            onSelectSpread={(spreadId, targetDeckId) => {
              if (onSelectSpreadFromSearch) {
                onSelectSpreadFromSearch(spreadId, targetDeckId);
              } else {
                handlePickSpread(spreadId);
              }
            }}
            onSelectDeck={onChangeDeckId}
            onSelectAppShortcut={onSelectAppShortcut}
          />

          {/* 2. Lâmina do Dia (Acima da dobra) */}
          <DailyCardWidget
            dailyCard={dailyCard}
            dailyCardReversed={dailyCardReversed}
            dailyDeckMode={dailyDeckMode}
            onChangeDailyDeckMode={onChangeDailyDeckMode}
            onDrawDaily={onDrawDaily}
            onInspectDaily={onInspectDaily}
            onShareDailyStory={onShareDailyStory}
          />

          {/* 2b. Mandala Ativa do Ano (Ritual do Dia 1º) */}
          {activeMandalaView && (
            <section className="pinned-mandala-card" aria-label="Mandala ativa do ano">
              <div className="pinned-mandala-head">
                <div>
                  <span className="mono-tag">
                    <Calendar size={11} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                    MANDALA ATIVA · {activeMandalaView.monthName.toUpperCase()}
                  </span>
                  <h3 className="pinned-mandala-title">
                    Carta de {activeMandalaView.monthName}: {activeMandalaView.current.card.pt}
                    {activeMandalaView.current.reversed ? ' (Inv.)' : ''}
                  </h3>
                </div>
                {onUnpinMandala && (
                  <button
                    type="button"
                    className="btn-ghost pinned-mandala-unpin"
                    onClick={() => {
                      onTapFeedback?.();
                      onUnpinMandala();
                    }}
                    aria-label="Desfixar Mandala da tela inicial"
                  >
                    <PinOff size={14} />
                    <span>Desfixar</span>
                  </button>
                )}
              </div>

              <div className="pinned-mandala-grid">
                {[
                  { label: `ANO · Centro`, item: activeMandalaView.yearCard, isYear: true },
                  { label: `${MONTH_SHORT[activeMandalaView.prev.idx]} · Anterior`, item: activeMandalaView.prev },
                  { label: `${MONTH_SHORT[activeMandalaView.monthIdx]} · Mês atual`, item: activeMandalaView.current, isCurrent: true },
                  { label: `${MONTH_SHORT[activeMandalaView.next.idx]} · Próximo`, item: activeMandalaView.next },
                ]
                  .filter((x) => x.item)
                  .map((entry) => (
                    <button
                      key={entry.label}
                      type="button"
                      className={`pinned-mandala-slot ${entry.isCurrent ? 'is-current' : ''} ${
                        entry.isYear ? 'is-year' : ''
                      }`}
                      onClick={() =>
                        onInspectPinnedCard?.(
                          entry.item.card,
                          entry.item.reversed,
                          `Mandala Ativa · ${entry.label}`
                        )
                      }
                    >
                      <div className="pinned-mandala-thumb">
                        <HoloCard
                          card={entry.item.card}
                          reversed={entry.item.reversed}
                          compact
                        />
                      </div>
                      <span className="pinned-mandala-slot-tag">{entry.label}</span>
                      <strong className="pinned-mandala-slot-name">
                        {entry.item.card.pt}
                        {entry.item.reversed ? ' ↓' : ''}
                      </strong>
                    </button>
                  ))}
              </div>
            </section>
          )}

          {/* 3. Tiragens Rápidas (Hub) */}
          <section className="hub-spreads-section" aria-label="Escolher tiragem">
            {onChangeDeckId && (
              <button
                type="button"
                className="hub-deck-bar deck-picker-trigger"
                onClick={() => {
                  onTapFeedback?.();
                  setDeckPickerOpen(true);
                }}
                aria-haspopup="dialog"
                aria-expanded={deckPickerOpen}
              >
                <div className="deck-picker-trigger-thumb" aria-hidden="true">
                  <img src={activeDeckMeta.backImage} alt="" />
                </div>
                <div className="hub-deck-bar-text" style={{ flex: 1, textAlign: 'left' }}>
                  <span className="mono-tag">BARALHO ATIVO</span>
                  <strong>
                    {activeDeckMeta.name} · {activeDeckMeta.cardCount} lâminas
                  </strong>
                </div>
                <span className="deck-picker-trigger-cta">
                  Trocar
                  <ChevronDown size={14} aria-hidden="true" />
                </span>
              </button>
            )}

            <div className="hub-section-head">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                  01 // NOVA TIRAGEM
                </span>
                <h2 className="section-heading">Escolha um método</h2>
              </div>

              <div className="ed-segmented hub-mode-switch" role="tablist" aria-label="Tipo de baralho">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'virtual'}
                  className={`ed-segmented-btn ${mode === 'virtual' ? 'active' : ''}`}
                  onClick={() => {
                    onTapFeedback?.();
                    onModeChange('virtual');
                  }}
                >
                  {mode === 'virtual' && (
                    <m.span
                      layoutId="hub-mode-pill"
                      className="ed-segmented-thumb"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Virtual</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'physical'}
                  className={`ed-segmented-btn ${mode === 'physical' ? 'active' : ''}`}
                  onClick={() => {
                    onTapFeedback?.();
                    onModeChange('physical');
                  }}
                >
                  {mode === 'physical' && (
                    <m.span
                      layoutId="hub-mode-pill"
                      className="ed-segmented-thumb"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Hand size={13} aria-hidden="true" />
                  <span>Físico</span>
                </button>
              </div>
            </div>

            {mode === 'physical' && (
              <div className="ritual-physical-banner" role="status" style={{ marginBottom: 12 }}>
                <div className="ritual-physical-banner-text">
                  <Hand size={15} aria-hidden="true" />
                  <span>
                    <strong>Modo Baralho Físico:</strong> escolha a tiragem abaixo para registrar as lâminas da sua mesa.
                  </span>
                </div>
              </div>
            )}

            <div className="hub-spread-grid">
              {featuredSpreads.map((sp) => {
                const isSelected = selectedSpreadId === sp.id;
                const exclusiveDeck =
                  sp.deckTag && sp.deckTag === activeDeckId ? getDeckMeta(sp.deckTag) : null;
                return (
                  <m.button
                    key={sp.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    className={`hub-spread-tile ${isSelected ? 'is-selected' : ''} ${
                      exclusiveDeck ? 'is-deck-exclusive' : ''
                    }`}
                    style={{ '--spread-accent': sp.accentHex }}
                    onClick={() => handlePickSpread(sp.id)}
                  >
                    <div className="hub-spread-tile-top">
                      <span className="hub-spread-count-pill">
                        <span
                          className="hub-spread-dot"
                          style={{ backgroundColor: sp.accentHex }}
                          aria-hidden="true"
                        />
                        {countLabel(sp)}
                        {(spreadUsageCounts[sp.id] || 0) > 0 && (
                          <span style={{ opacity: 0.72 }}>
                            · {spreadUsageCounts[sp.id]}×
                          </span>
                        )}
                      </span>
                      <ArrowUpRight size={16} className="hub-spread-arrow" aria-hidden="true" />
                    </div>
                    {exclusiveDeck && (
                      <span className="deck-exclusive-pill">
                        ✦ Exclusiva · {exclusiveDeck.name}
                      </span>
                    )}
                    <div className="hub-spread-title">{sp.pt}</div>
                    <div className="hub-spread-meta">{sp.whenToUsePt}</div>
                  </m.button>
                );
              })}

              <m.button
                type="button"
                whileTap={{ scale: 0.97 }}
                className={`hub-spread-tile hub-spread-tile-all ${showAllSpreads ? 'is-open' : ''}`}
                onClick={() => {
                  onTapFeedback?.();
                  setShowAllSpreads((prev) => !prev);
                }}
                aria-expanded={showAllSpreads}
              >
                <div className="hub-spread-tile-top">
                  <span className="hub-spread-count-pill">
                    <Layers size={13} aria-hidden="true" />
                    {spreads.length} métodos
                  </span>
                  {showAllSpreads ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
                <div className="hub-spread-title">
                  {showAllSpreads ? 'Ocultar lista' : 'Ver todas as tiragens'}
                </div>
                <div className="hub-spread-meta">
                  Conselho, Decisão A vs B, Cruz Simples, Celta...
                </div>
              </m.button>
            </div>

            <AnimatePresence initial={false}>
              {showAllSpreads && (
                <m.div
                  key="all-spreads-list"
                  className="hub-all-spreads-drawer"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="ed-spread-index" style={{ marginTop: 12 }}>
                    {spreads.map((sp, idx) => {
                      const isSelected = selectedSpreadId === sp.id;
                      const exclusiveDeck =
                        sp.deckTag && sp.deckTag === activeDeckId ? getDeckMeta(sp.deckTag) : null;
                      const toneClass =
                        sp.badgeTone === 'recommended'
                          ? 'is-recommended'
                          : sp.badgeTone === 'popular'
                          ? 'is-popular'
                          : '';
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          className={`ed-spread-row ${isSelected ? 'selected' : ''} ${
                            exclusiveDeck ? 'is-deck-exclusive' : ''
                          }`}
                          onClick={() => handlePickSpread(sp.id)}
                        >
                          <div className="ed-spread-num-col">
                            <span className="ed-spread-num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className="ed-spread-dot"
                              style={{ background: sp.accentHex }}
                              aria-hidden="true"
                            />
                          </div>
                          <div className="ed-spread-body">
                            <div className="ed-spread-title-line">
                              <span className="ed-spread-title">{sp.pt}</span>
                              <span className="ed-spread-count">{countLabel(sp)}</span>
                              {exclusiveDeck && (
                                <span className="deck-exclusive-pill is-inline">
                                  ✦ Exclusiva · {exclusiveDeck.name}
                                </span>
                              )}
                              {!exclusiveDeck && sp.badgePt && (
                                <span className={`ed-spread-badge ${toneClass}`}>
                                  {sp.badgePt}
                                </span>
                              )}
                            </div>
                            <p className="ed-spread-desc">{sp.idealForPt || sp.descriptionPt}</p>
                          </div>
                          <span className="ed-spread-action" aria-hidden="true">
                            {isSelected ? <Check size={15} /> : <ArrowUpRight size={15} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </section>

          {/* 4. Calendário Lunar Compacto */}
          <LunarWidget
            compactWhenInactive
            onSelectLunarSpread={(spreadId, lunar) => {
              const found = spreads.find((s) => s.id === spreadId);
              if (!trimmedQ && lunar?.namePt) {
                onChangeQuestion?.(
                  `Leitura da fase ${lunar.namePt}: ${lunar.guidancePt}`
                );
              }
              handlePickSpread(found ? found.id : 'cruz-simples', { keepQuestion: true });
            }}
          />
        </m.div>
      ) : (
        <m.section
          key="reading-configure"
          className="configure-flow-card"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Configurar intenção da tiragem"
        >
          <div className="configure-top-bar">
            <button
              type="button"
              className="btn-ghost configure-back-btn"
              onClick={() => {
                onTapFeedback?.();
                onChangeSetupStep?.('hub');
              }}
            >
              <ArrowLeft size={16} />
              <span>Trocar tiragem</span>
            </button>

            {onOpenSpreadsGuide && (
              <button
                type="button"
                className="btn-ghost configure-guide-btn"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenSpreadsGuide();
                }}
              >
                <BookOpen size={15} />
                <span>Guia</span>
              </button>
            )}
          </div>

          <div className="configure-spread-header">
            <div className="configure-spread-badges">
              <span
                className="stage-pill"
                style={{
                  background: selectedSpread.accentHex,
                  color: selectedSpread.accentHex === '#C99B3B' ? '#17120A' : '#FFFFFF',
                }}
              >
                {countLabel(selectedSpread)}
              </span>
              {selectedSpread.deckTag && selectedSpread.deckTag === activeDeckId && (
                <span className="deck-exclusive-pill is-header">
                  ✦ Exclusiva · {getDeckMeta(selectedSpread.deckTag).name}
                </span>
              )}
              <span className="stage-pill stage-pill-soft">
                {mode === 'physical' ? 'Baralho físico' : 'Baralho virtual'}
              </span>
            </div>
            <h2 className="screen-heading" style={{ marginTop: 10 }}>
              {selectedSpread.pt}
            </h2>
            <p className="screen-sub" style={{ marginTop: 6 }}>
              {selectedSpread.idealForPt || selectedSpread.descriptionPt}
            </p>
          </div>

          <div className="configure-grid">
            <div className="configure-form-col">
              <label className="section-eyebrow" htmlFor="reading-question">
                SUA PERGUNTA OU FOCO (OPCIONAL)
              </label>
              <textarea
                id="reading-question"
                className="field-textarea"
                rows={3}
                autoComplete="off"
                placeholder="Ex: O que preciso enxergar sobre este ciclo? (opcional)"
                value={question}
                maxLength={600}
                onChange={(e) => onChangeQuestion(e.target.value)}
              />

              <div className="question-preset-section">
                <span className="mono-tag mono-muted">IDEIAS RÁPIDAS (TOQUE PARA USAR)</span>
                <div className="question-preset-row">
                  {(selectedSpread.id === 'mandala-doze-meses'
                    ? MANDALA_QUESTION_PRESETS
                    : selectedSpread.id === 'mandala-astrologica'
                    ? ASTRO_MANDALA_QUESTION_PRESETS
                    : selectedSpread.id === 'leitura-em-funil'
                    ? FUNNEL_QUESTION_PRESETS
                    : selectedSpread.id === 'sim-ou-nao'
                    ? YES_NO_QUESTION_PRESETS
                    : QUESTION_PRESETS
                  ).map((preset) => {
                    const isActive = preset.value
                      ? trimmedQ === preset.value
                      : trimmedQ === '';
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`question-preset-chip ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          onTapFeedback?.();
                          onChangeQuestion(preset.value);
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedSpread.supportsYesNoCount && (
                <button
                  type="button"
                  className={`reversal-inline-row ${yesNoCardCount === 3 ? 'is-active' : ''}`}
                  onClick={() => {
                    onTapFeedback?.();
                    onChangeYesNoCardCount?.(yesNoCardCount === 1 ? 3 : 1);
                  }}
                  aria-pressed={yesNoCardCount === 3}
                >
                  <div className="reversal-inline-text">
                    <span className="reversal-inline-title">
                      <Layers size={14} />
                      Quantidade de cartas (Sim ou Não)
                    </span>
                    <span className="reversal-inline-sub">
                      {yesNoCardCount === 1
                        ? '1 carta — resposta rápida e direta (toque para 3 cartas por maioria)'
                        : '3 cartas — confirma a tendência por maioria quando há dúvida'}
                    </span>
                  </div>
                  <span className={`settings-toggle-pill ${yesNoCardCount === 3 ? 'is-on' : ''}`}>
                    {yesNoCardCount === 1 ? '1 Carta' : '3 Cartas'}
                  </span>
                </button>
              )}

              {selectedSpread.defaultDeckScope === 'major' && (
                <button
                  type="button"
                  className={`reversal-inline-row ${majorOnly ? 'is-active' : ''}`}
                  onClick={() => {
                    onTapFeedback?.();
                    onToggleMajorOnly?.();
                  }}
                  aria-pressed={majorOnly}
                >
                  <div className="reversal-inline-text">
                    <span className="reversal-inline-title">
                      <Sparkles size={14} />
                      {activeDeckId === 'lilifer'
                        ? 'Apenas os 24 Arcanos Maiores (+ Lilith & Lúcifer)'
                        : 'Apenas os 22 Arcanos Maiores'}
                    </span>
                    <span className="reversal-inline-sub">
                      {majorOnly
                        ? activeDeckId === 'lilifer'
                          ? 'Sorteia 13 dos 24 Arcanos Maiores e Princípios do Lilifer'
                          : 'Tradicional da Mandala: sorteia 13 dos 22 Arcanos Maiores'
                        : `Baralho completo: inclui Arcanos Maiores e Menores (${cards.length} cartas)`}
                    </span>
                  </div>
                  <span className={`settings-toggle-pill ${majorOnly ? 'is-on' : ''}`}>
                    {majorOnly
                      ? activeDeckId === 'lilifer'
                        ? '24 Maiores'
                        : '22 Maiores'
                      : `${cards.length} Cartas`}
                  </span>
                </button>
              )}

              {getDeckMeta(activeDeckId).supportsReversals !== false && (
              <button
                type="button"
                className={`reversal-inline-row ${reversalsEnabled ? 'is-active' : ''}`}
                onClick={onToggleReversals}
                aria-pressed={reversalsEnabled}
              >
                <div className="reversal-inline-text">
                  <span className="reversal-inline-title">
                    <RotateCw size={14} />
                    Cartas invertidas (opcional)
                  </span>
                  <span className="reversal-inline-sub">
                    {reversalsEnabled
                      ? 'Ativas: lâminas podem sair de ponta-cabeça (~30%)'
                      : 'Desativadas — todas saem na posição normal'}
                  </span>
                </div>
                <span className={`settings-toggle-pill ${reversalsEnabled ? 'is-on' : ''}`}>
                  {reversalsEnabled ? 'Ativo' : 'Desativado'}
                </span>
              </button>
              )}

              {manualNote && (
                <p className="configure-manual-note">{manualNote}</p>
              )}
            </div>

            <div className="configure-launch-col">
              <LiveSpreadPreview spread={selectedSpread} />

              <div className="intention-action-stack" style={{ marginTop: 14 }}>
                {mode === 'virtual' ? (
                  <>
                    <KineticButton
                      variant="primary"
                      size="lg"
                      fullWidth
                      icon={<Shuffle size={16} />}
                      trailingIcon={<ArrowUpRight size={16} />}
                      onClick={() => onStartReading(false)}
                    >
                      Embaralhar e cortar
                    </KineticButton>
                    <KineticButton
                      variant="secondary"
                      size="md"
                      fullWidth
                      icon={<Zap size={15} />}
                      onClick={() => onStartReading(true)}
                    >
                      Sortear direto (sem ritual)
                    </KineticButton>
                    <button
                      type="button"
                      className="ritual-mode-link"
                      onClick={() => {
                        onTapFeedback?.();
                        onModeChange('physical');
                      }}
                    >
                      <Hand size={14} aria-hidden="true" />
                      <span>Usar meu baralho físico</span>
                    </button>
                  </>
                ) : (
                  <>
                    <KineticButton
                      variant="primary"
                      size="lg"
                      fullWidth
                      icon={<Hand size={16} />}
                      trailingIcon={<ArrowUpRight size={16} />}
                      onClick={() => onStartReading(true)}
                    >
                      Registrar lâminas da mesa
                    </KineticButton>
                    <button
                      type="button"
                      className="ritual-mode-link"
                      onClick={() => {
                        onTapFeedback?.();
                        onModeChange('virtual');
                      }}
                    >
                      <Shuffle size={14} aria-hidden="true" />
                      <span>Voltar para baralho virtual</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </m.section>
      )}
    </AnimatePresence>
    <DeckPickerSheet
      open={deckPickerOpen}
      activeDeckId={activeDeckId}
      onSelectDeck={onChangeDeckId}
      onClose={() => setDeckPickerOpen(false)}
    />
    </>
  );
}
