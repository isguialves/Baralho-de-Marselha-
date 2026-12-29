import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowUpRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Flame,
  History,
  Layers,
  Lock,
  LogIn,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { SUITS } from '../data/deckData.js';
import { DECK_BADGE_META, DECK_LIST, PRISM_COLORS } from '../data/decks/index.js';
import KineticButton from './KineticButton.jsx';
import StudyQuizSession from './StudyQuizSession.jsx';
import StudyFlashcards from './StudyFlashcards.jsx';
import {
  STUDY_LEVELS,
  STUDY_UNITS,
  generateDailySession,
  generateDeckBlockSession,
  generateFlashcardDeck,
  generateLevelSession,
  generateMistakesSession,
  getCompletedLevelIds,
  getDeckPracticeBlocks,
  getStudyDecksSummary,
  getUnlockedLevelIndex,
  normalizeStudyDeckIds,
} from '../utils/studyEngine.js';
import {
  computeEffectiveStreak,
  getDateKeyOffset,
  getLast7DaysStatus,
  getOverallMastery,
  isDailyDoneToday,
} from '../utils/studyProgress.js';
import { triggerImmersive } from '../utils/immersive.js';

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
const STUDY_DECKS_STORAGE_KEY = 'lamina_study_decks_v1';
const ALL_DECK_IDS = DECK_LIST.map((d) => d.id);

function readSavedStudyDecks() {
  try {
    const raw = window.localStorage.getItem(STUDY_DECKS_STORAGE_KEY);
    if (!raw) return ['marselha'];
    const parsed = JSON.parse(raw);
    return normalizeStudyDeckIds(parsed);
  } catch {
    return ['marselha'];
  }
}

function formatHistoryDate(isoStr, dateKey) {
  try {
    if (isoStr) {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
        .format(new Date(isoStr))
        .replace(/\./g, '');
    }
  } catch {
    // Fallback
  }
  return dateKey ? dateKey.split('-').reverse().join('/') : 'Hoje';
}

export default function StudyView({
  progress,
  onRecordSession,
  immersiveEnabled,
  user,
  cloudSynced,
  onSignIn,
  resetSignal = 0,
}) {
  const [selectedDeckIds, setSelectedDeckIds] = useState(readSavedStudyDecks);
  const [selectionMode, setSelectionMode] = useState(() => {
    const initial = readSavedStudyDecks();
    if (initial.length === ALL_DECK_IDS.length) return 'all';
    if (initial.length > 1) return 'merge';
    return 'single';
  });
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [activeFlashcards, setActiveFlashcards] = useState(null);
  const [flashFilter, setFlashFilter] = useState('all');

  useEffect(() => {
    try {
      window.localStorage.setItem(STUDY_DECKS_STORAGE_KEY, JSON.stringify(selectedDeckIds));
    } catch {
      // Ignore storage errors
    }
  }, [selectedDeckIds]);

  useEffect(() => {
    setFlashFilter('all');
  }, [selectedDeckIds]);

  useEffect(() => {
    if (!resetSignal) return;
    setActiveQuiz(null);
    setActiveFlashcards(null);
  }, [resetSignal]);

  useEffect(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch {
      window.scrollTo(0, 0);
    }
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [activeQuiz, activeFlashcards]);

  const deckSummary = useMemo(() => getStudyDecksSummary(selectedDeckIds), [selectedDeckIds]);
  const deckPracticeBlocks = useMemo(() => getDeckPracticeBlocks(selectedDeckIds), [selectedDeckIds]);

  const todayKey = useMemo(() => getDateKeyOffset(0), []);
  const streak = useMemo(() => computeEffectiveStreak(progress, todayKey), [progress, todayKey]);
  const dailyDone = useMemo(() => isDailyDoneToday(progress, todayKey), [progress, todayKey]);
  const last7Days = useMemo(() => getLast7DaysStatus(progress), [progress]);
  const overallMastery = useMemo(() => getOverallMastery(progress), [progress]);
  const weakCount = progress?.weakItems?.length || 0;
  const weakCardCount = useMemo(
    () => (progress?.weakItems || []).filter((k) => k.startsWith('card:')).length,
    [progress]
  );

  const completedLevelIds = useMemo(() => getCompletedLevelIds(progress), [progress]);
  const unlockedLevelIndex = useMemo(() => getUnlockedLevelIndex(progress), [progress]);
  const currentLevel = STUDY_LEVELS[unlockedLevelIndex] || STUDY_LEVELS[0];
  const completedCount = completedLevelIds.size;
  const totalLevels = STUDY_LEVELS.length;
  const pathPct = Math.round((completedCount / Math.max(1, totalLevels)) * 100);

  const handleChangeMode = (nextMode) => {
    triggerImmersive('tap', immersiveEnabled);
    setSelectionMode(nextMode);
    if (nextMode === 'all') {
      setSelectedDeckIds(ALL_DECK_IDS);
    } else if (nextMode === 'single') {
      setSelectedDeckIds((prev) => [prev[0] || 'marselha']);
    } else if (nextMode === 'merge') {
      setSelectedDeckIds((prev) => {
        if (prev.length >= 2 && prev.length < ALL_DECK_IDS.length) return prev;
        const first = prev[0] || 'marselha';
        const second = ALL_DECK_IDS.find((id) => id !== first) || 'lenormand';
        return [first, second];
      });
    }
  };

  const handleToggleDeck = (deckId) => {
    triggerImmersive('tap', immersiveEnabled);
    if (selectionMode === 'single') {
      setSelectedDeckIds([deckId]);
      return;
    }
    if (selectionMode === 'all') {
      // Clicking a single deck while in "all" switches cleanly to merge without that deck, or keeps it if only 1
      setSelectionMode('single');
      setSelectedDeckIds([deckId]);
      return;
    }
    // merge mode: toggle deck on/off (keep at least 1 selected)
    setSelectedDeckIds((prev) => {
      const exists = prev.includes(deckId);
      if (exists) {
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== deckId);
      }
      const next = [...prev, deckId];
      if (next.length === ALL_DECK_IDS.length) {
        setSelectionMode('all');
      }
      return next;
    });
  };

  const flashFilterOptions = useMemo(() => {
    if (!deckSummary.isSingle) {
      return deckSummary.ids.map((id) => {
        const badge = DECK_BADGE_META[id];
        return {
          kind: 'deck',
          id,
          label: badge?.shortName || id,
          hex: badge?.hex || '#C99B3B',
        };
      });
    }
    const onlyDeck = deckSummary.ids[0];
    if (onlyDeck === 'prism') {
      return PRISM_COLORS.map((c) => ({
        kind: 'suit',
        id: c.id,
        label: c.pt,
        hex: c.hex,
      }));
    }
    if (onlyDeck === 'lenormand') {
      return [];
    }
    return SUITS.map((s) => ({
      kind: 'suit',
      id: s.id,
      label: s.shortPt || s.pt,
      hex: s.hex,
    }));
  }, [deckSummary]);

  const startDaily = () => {
    triggerImmersive('tap', immersiveEnabled);
    setActiveQuiz(generateDailySession(todayKey, progress, selectedDeckIds));
  };

  const startLevel = (levelId) => {
    triggerImmersive('tap', immersiveEnabled);
    setActiveQuiz(generateLevelSession(levelId, progress));
  };

  const startDeckBlock = (blockId) => {
    triggerImmersive('tap', immersiveEnabled);
    setActiveQuiz(generateDeckBlockSession(blockId, selectedDeckIds, progress));
  };

  const startMistakes = () => {
    if (weakCount === 0) return;
    triggerImmersive('tap', immersiveEnabled);
    const session = generateMistakesSession(progress.weakItems);
    if (session.questions.length > 0) {
      setActiveQuiz(session);
    }
  };

  const startFlashcards = (onlyWeak = false) => {
    triggerImmersive('tap', immersiveEnabled);
    const activeOpt = flashFilterOptions.find((o) => o.id === flashFilter) || null;
    const cards = generateFlashcardDeck({
      selectedDeckIds,
      filterSuitId: activeOpt?.kind === 'suit' ? activeOpt.id : 'all',
      filterDeckId: activeOpt?.kind === 'deck' ? activeOpt.id : 'all',
      onlyWeak,
      weakItems: progress?.weakItems || [],
    });
    if (cards.length === 0) return;
    const scopeName = activeOpt ? activeOpt.label : deckSummary.label;
    setActiveFlashcards({
      cards,
      title: onlyWeak ? 'Flashcards · Meus Erros' : `Flashcards 3D · ${scopeName}`,
    });
  };

  return (
    <main className="ed-main study-main">
      <AnimatePresence mode="wait">
        {activeQuiz ? (
          <m.div
            key="study-quiz-player"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          >
            <StudyQuizSession
              session={activeQuiz}
              immersiveEnabled={immersiveEnabled}
              onComplete={onRecordSession}
              onExit={() => setActiveQuiz(null)}
            />
          </m.div>
        ) : activeFlashcards ? (
          <m.div
            key="study-flash-player"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          >
            <StudyFlashcards
              cards={activeFlashcards.cards}
              title={activeFlashcards.title}
              immersiveEnabled={immersiveEnabled}
              onComplete={onRecordSession}
              onExit={() => setActiveFlashcards(null)}
            />
          </m.div>
        ) : (
          <m.div
            key="study-dashboard"
            className="study-dashboard-stack"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          >
            <section className="ed-hero-block">
              <div className="ed-hero-meta-row">
                <span className="mono-tag">04 // ESCOLA LÂMINA · {deckSummary.label.toUpperCase()}</span>
                <span className="mono-tag mono-muted">
                  {overallMastery}% DOMÍNIO · {streak} {streak === 1 ? 'DIA' : 'DIAS'} DE OFENSIVA
                </span>
              </div>

              <h1 className="ed-hero-title">
                Estudos <span className="display-muted">&amp; Prática</span>
              </h1>

              <div className="ed-hero-sub-row">
                <p className="ed-hero-lead">
                  Estude cada baralho separadamente, mescle seus favoritos ou pratique todos juntos ({deckSummary.totalCards} cartas selecionadas) com lições curtas e flashcards 3D.
                </p>

                <div className="study-sync-wrap">
                  {user ? (
                    <span className="study-sync-badge is-cloud">
                      <Cloud size={14} />
                      <span>{cloudSynced ? 'Salvo na nuvem' : 'Sincronizando...'}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="study-sync-badge is-local"
                      onClick={() => {
                        triggerImmersive('tap', immersiveEnabled);
                        onSignIn();
                      }}
                    >
                      <CloudOff size={14} />
                      <span>Salvo só aqui · Entrar</span>
                      <LogIn size={13} />
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Seletor Multi-Baralho de Estudo */}
            <section className="study-deck-selector-card" aria-label="Escolher baralhos para estudar">
              <div className="study-deck-selector-head">
                <div>
                  <span className="mono-tag">BARALHOS NO ESTUDO</span>
                  <div className="study-deck-selector-summary">
                    {deckSummary.fullLabel} · <strong>{deckSummary.totalCards} cartas</strong>
                  </div>
                </div>

                <div className="study-deck-mode-tabs" role="tablist" aria-label="Modo de seleção de baralhos">
                  {[
                    { id: 'single', label: 'Individual' },
                    { id: 'merge', label: 'Mesclar' },
                    { id: 'all', label: 'Todos (4)' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selectionMode === tab.id}
                      className={`study-deck-mode-btn ${selectionMode === tab.id ? 'is-active' : ''}`}
                      onClick={() => handleChangeMode(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="study-deck-chip-grid" role="group" aria-label="Baralhos selecionados">
                {DECK_LIST.map((deck) => {
                  const badge = DECK_BADGE_META[deck.id];
                  const isSelected = selectedDeckIds.includes(deck.id);
                  return (
                    <button
                      key={deck.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`study-deck-chip ${isSelected ? 'is-selected' : ''}`}
                      style={{ '--study-deck-hex': badge?.hex || '#C99B3B' }}
                      onClick={() => handleToggleDeck(deck.id)}
                    >
                      <span className="study-deck-chip-dot" aria-hidden="true" />
                      <span className="study-deck-chip-copy">
                        <span className="study-deck-chip-name">{badge?.shortName || deck.shortName}</span>
                        <span className="study-deck-chip-count">{deck.cardCount} cartas</span>
                      </span>
                      {isSelected && (
                        <span className="study-deck-chip-check" aria-hidden="true">
                          <Check size={13} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectionMode === 'merge' && (
                <p className="study-deck-selector-hint">
                  Toque nos baralhos acima para ativar ou desativar quais entram no Desafio Diário, nos Flashcards 3D e nos blocos de prática.
                </p>
              )}
            </section>

            <section className="study-overview-grid" aria-label="Resumo de progresso">
              <m.div
                className="study-streak-card"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                <div className="study-streak-top">
                  <div className="study-streak-num-wrap">
                    <span className={`study-flame-icon ${streak > 0 ? 'is-lit' : ''}`}>
                      <Flame size={20} />
                    </span>
                    <div className="study-streak-copy">
                      <div className="study-streak-value">
                        {streak} {streak === 1 ? 'dia' : 'dias'}
                      </div>
                      <div className="study-streak-label">
                        OFENSIVA · RECORDE {progress?.bestStreak || 0}
                      </div>
                    </div>
                  </div>

                  <div className="study-overall-ring">
                    <span className="study-overall-pct">{overallMastery}%</span>
                    <span className="study-overall-lbl">DOMÍNIO</span>
                  </div>
                </div>

                <div className="study-week-strip" aria-label="Últimos 7 dias">
                  {last7Days.map((d, i) => (
                    <m.div
                      key={d.dateKey}
                      className={`study-day-pill ${d.active ? 'is-active' : ''} ${
                        d.isToday ? 'is-today' : ''
                      }`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.08 + i * 0.03, duration: 0.22 }}
                      title={d.dateKey}
                    >
                      <span className="study-day-dot">
                        {d.active ? <CheckCircle2 size={12} /> : null}
                      </span>
                      <span className="study-day-letter">{d.dayLetter}</span>
                    </m.div>
                  ))}
                </div>
              </m.div>

              <m.div
                className={`study-daily-card ${dailyDone ? 'is-done' : ''}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                <div className="study-daily-head">
                  <span className="mono-tag">
                    <CalendarCheck2 size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                    DESAFIO DIÁRIO · {deckSummary.label.toUpperCase()}
                  </span>
                  {dailyDone && (
                    <span className="study-done-chip">
                      <CheckCircle2 size={12} />
                      CONCLUÍDO HOJE
                    </span>
                  )}
                </div>

                <h2 className="study-daily-title">
                  {dailyDone ? 'Ofensiva de hoje garantida!' : 'Teste Rápido de Hoje'}
                </h2>
                <p className="study-daily-desc">
                  {deckSummary.isMarselhaOnly ? (
                    <>
                      Adaptado ao seu <strong>Nível {currentLevel.levelNumber}</strong> — começa leve com naipes e Arcanos iniciais e evolui conforme você avança.
                    </>
                  ) : (
                    <>
                      6 questões rápidas geradas com <strong>{deckSummary.fullLabel}</strong> ({deckSummary.totalCards} cartas) misturando 3D, significados, pares e tiragens.
                    </>
                  )}
                </p>

                <div className="study-daily-cta">
                  <KineticButton
                    variant={dailyDone ? 'secondary' : 'primary'}
                    icon={<Play size={15} />}
                    onClick={startDaily}
                  >
                    {dailyDone ? 'Refazer Desafio de Hoje' : 'Começar Desafio Diário'}
                  </KineticButton>
                </div>
              </m.div>
            </section>

            <section className="study-tools-grid">
              <m.div
                className="study-tool-card"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                <div className="study-tool-head">
                  <span className="study-tool-icon is-mistakes">
                    <Target size={18} />
                  </span>
                  <div className="study-tool-head-text">
                    <span className="mono-tag">REFORÇO INTELIGENTE</span>
                    <h3 className="study-tool-title">Treino dos Meus Erros</h3>
                  </div>
                </div>

                <p className="study-tool-desc">
                  {weakCount > 0
                    ? `Você tem ${weakCount} ${
                        weakCount === 1 ? 'item mapeado' : 'itens mapeados'
                      } para reforçar. Acerte para dominar e limpar da fila.`
                    : 'Nenhum erro pendente no momento! Conforme você pratica em qualquer baralho, suas dúvidas aparecem aqui.'}
                </p>

                <div className="study-tool-footer">
                  {weakCount > 0 ? (
                    <KineticButton
                      variant="secondary"
                      icon={<RotateCcw size={15} />}
                      onClick={startMistakes}
                    >
                      {`Treinar ${Math.min(6, weakCount)} ${weakCount === 1 ? 'Erro' : 'Erros'}`}
                    </KineticButton>
                  ) : (
                    <KineticButton
                      variant="ghost"
                      icon={<Play size={15} />}
                      onClick={startDaily}
                    >
                      Praticar no Desafio Diário
                    </KineticButton>
                  )}
                </div>
              </m.div>

              <m.div
                className="study-tool-card"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                <div className="study-tool-head">
                  <span className="study-tool-icon is-flash">
                    <Layers size={18} />
                  </span>
                  <div className="study-tool-head-text">
                    <span className="mono-tag">REVISÃO VISUAL 3D</span>
                    <h3 className="study-tool-title">Flashcards 3D</h3>
                  </div>
                </div>

                <p className="study-tool-desc">
                  Vire as cartas de <strong>{deckSummary.label}</strong> em 3D para revisar significados e marcar o que já dominou.
                </p>

                <div
                  className="study-flash-filter-row"
                  role="group"
                  aria-label="Filtrar flashcards"
                >
                  <button
                    type="button"
                    className={`study-color-pill ${flashFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => {
                      triggerImmersive('tap', immersiveEnabled);
                      setFlashFilter('all');
                    }}
                  >
                    Todas ({deckSummary.totalCards})
                  </button>
                  {flashFilterOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`study-color-pill ${flashFilter === opt.id ? 'is-active' : ''}`}
                      onClick={() => {
                        triggerImmersive('tap', immersiveEnabled);
                        setFlashFilter(opt.id);
                      }}
                      title={opt.label}
                    >
                      <span className="study-pill-dot" style={{ backgroundColor: opt.hex }} />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>

                <div className="study-tool-footer study-flash-btn-group">
                  <KineticButton
                    variant="secondary"
                    icon={<Sparkles size={15} />}
                    onClick={() => startFlashcards(false)}
                  >
                    Abrir Flashcards
                  </KineticButton>
                  {weakCardCount > 0 && (
                    <button
                      type="button"
                      className="study-ghost-link"
                      onClick={() => startFlashcards(true)}
                    >
                      Só meus erros ({weakCardCount})
                    </button>
                  )}
                </div>
              </m.div>
            </section>

            {/* Blocos de Prática para Lilifer, Baralho Cigano, Prism Oracle e Misto/Todos */}
            {deckPracticeBlocks.length > 0 && (
              <section className="study-section-block" aria-label="Blocos de prática dos baralhos selecionados">
                <div className="study-section-head">
                  <span className="mono-tag">PRÁTICA POR BARALHO · {deckSummary.label.toUpperCase()}</span>
                  <h2 className="study-section-title">
                    {deckSummary.isSingle
                      ? `Módulos de ${deckSummary.fullLabel}`
                      : `Prática Combinada (${deckSummary.ids.length} baralhos)`}
                  </h2>
                  <p className="study-trail-hint">
                    Escolha qualquer bloco abaixo para praticar mini-aulas, cartas em 3D, significados e tiragens específicas.
                  </p>
                </div>

                <div className="study-level-list">
                  {deckPracticeBlocks.map((block, bIdx) => (
                    <button
                      key={block.id}
                      type="button"
                      className="study-level-row is-current"
                      style={{ '--unit-accent': block.accentHex }}
                      onClick={() => startDeckBlock(block.id)}
                    >
                      <span
                        className="study-level-node"
                        style={{
                          background: block.accentHex,
                          color: '#FFFFFF',
                          borderColor: block.accentHex,
                        }}
                        aria-hidden="true"
                      >
                        <span>{bIdx + 1}</span>
                      </span>

                      <span className="study-level-body">
                        <span className="study-level-title-row">
                          <strong className="study-level-title">{block.title}</strong>
                        </span>
                        <span className="study-level-sub">
                          {block.subtitle} · {block.badge}
                        </span>
                      </span>

                      <span className="study-level-cta" aria-hidden="true">
                        <span>Praticar</span>
                        <ArrowUpRight size={14} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Trilha Progressiva do Tarot de Marselha (quando Marselha está selecionado) */}
            {selectedDeckIds.includes('marselha') && (
              <section className="study-section-block" aria-label="Trilha progressiva por níveis de Marselha">
                <div className="study-section-head">
                  <div className="study-path-head-row">
                    <div>
                      <span className="mono-tag">TRILHA PROGRESSIVA · TAROT DE MARSELHA</span>
                      <h2 className="study-section-title">
                        Nível {currentLevel.levelNumber} · {completedCount}/{totalLevels} concluídos
                      </h2>
                    </div>
                    <span className="study-path-pct-pill">{pathPct}%</span>
                  </div>
                  <p className="study-trail-hint">
                    Aprenda os 22 Arcanos Maiores, 56 Menores e tiragens clássicas em blocos curtos. Alcance 60% de acerto para desbloquear o próximo nível.
                  </p>
                  <div className="study-path-progress-track" aria-label={`Progresso da trilha ${pathPct}%`}>
                    <m.div
                      className="study-path-progress-fill"
                      initial={{ width: '0%' }}
                      animate={{ width: `${Math.max(pathPct, completedCount > 0 ? 4 : 0)}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                    />
                  </div>
                </div>

                <div className="study-path-units">
                  {STUDY_UNITS.map((unit, uIdx) => {
                    const unitDoneCount = unit.levels.filter((l) => completedLevelIds.has(l.id)).length;
                    return (
                      <m.div
                        key={unit.id}
                        className="study-unit-card"
                        style={{ '--unit-accent': unit.accentHex }}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 + uIdx * 0.04, duration: 0.26, ease: EASE_OUT_EXPO }}
                      >
                        <div className="study-unit-head">
                          <div className="study-unit-head-left">
                            <span className="study-unit-tag">UNIDADE {unit.number}</span>
                            <span className="study-unit-diff">{unit.difficultyLabel}</span>
                          </div>
                          <span className="study-unit-count">
                            {unitDoneCount}/{unit.levels.length}
                          </span>
                        </div>

                        <h3 className="study-unit-title">{unit.title}</h3>
                        <p className="study-unit-sub">{unit.subtitle}</p>

                        <div className="study-level-list">
                          {unit.levels.map((lvl) => {
                            const globalIdx = STUDY_LEVELS.findIndex((item) => item.id === lvl.id);
                            const isDone = completedLevelIds.has(lvl.id);
                            const isLocked = globalIdx > unlockedLevelIndex && !isDone;
                            const isCurrent = !isDone && globalIdx === unlockedLevelIndex;

                            return (
                              <button
                                key={lvl.id}
                                type="button"
                                disabled={isLocked}
                                className={`study-level-row ${isDone ? 'is-done' : ''} ${
                                  isCurrent ? 'is-current' : ''
                                } ${isLocked ? 'is-locked' : ''}`}
                                onClick={() => startLevel(lvl.id)}
                              >
                                <span className="study-level-node" aria-hidden="true">
                                  {isDone ? (
                                    <CheckCircle2 size={18} />
                                  ) : isLocked ? (
                                    <Lock size={15} />
                                  ) : (
                                    <span>{lvl.levelNumber}</span>
                                  )}
                                </span>

                                <span className="study-level-body">
                                  <span className="study-level-title-row">
                                    <strong className="study-level-title">{lvl.title}</strong>
                                    {isCurrent && (
                                      <span className="study-recommended-badge">Nível atual</span>
                                    )}
                                    {isDone && (
                                      <span className="study-level-done-badge">Concluído</span>
                                    )}
                                  </span>
                                  <span className="study-level-sub">
                                    {isLocked ? 'Conclua o nível anterior' : `${lvl.subtitle} · ${lvl.badge}`}
                                  </span>
                                </span>

                                <span className="study-level-cta" aria-hidden="true">
                                  {isLocked ? null : isDone ? (
                                    <RotateCcw size={14} />
                                  ) : (
                                    <>
                                      <span>Começar</span>
                                      <ArrowUpRight size={14} />
                                    </>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </m.div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="study-section-block">
              <div className="study-section-head">
                <span className="mono-tag">
                  <History size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                  HISTÓRICO DE ACERTOS
                </span>
                <h2 className="study-section-title">Sessões Recentes</h2>
              </div>

              {!progress?.history || progress.history.length === 0 ? (
                <div className="study-empty-history">
                  <p style={{ margin: '0 0 12px' }}>
                    Nenhuma sessão concluída ainda. Faça o <strong>Desafio Diário</strong> para iniciar sua ofensiva de estudos.
                  </p>
                  <KineticButton
                    variant="primary"
                    size="sm"
                    icon={<Play size={14} />}
                    onClick={startDaily}
                  >
                    Começar Desafio Diário
                  </KineticButton>
                </div>
              ) : (
                <div className="study-history-list">
                  {progress.history.slice(0, 12).map((item, i) => (
                    <m.div
                      key={item.id}
                      className="study-history-row"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.03, 0.24), duration: 0.22 }}
                    >
                      <div className="study-history-main">
                        <span className="study-history-title">{item.title}</span>
                        <span className="study-history-date">
                          {formatHistoryDate(item.completedAt, item.dateKey)}
                        </span>
                      </div>
                      <div className="study-history-score">
                        <span className="study-history-ratio">
                          {item.correct}/{item.total}
                        </span>
                        <span
                          className={`study-history-pct ${
                            item.accuracy >= 80
                              ? 'is-high'
                              : item.accuracy >= 55
                                ? 'is-mid'
                                : 'is-low'
                          }`}
                        >
                          {item.accuracy}%
                        </span>
                      </div>
                    </m.div>
                  ))}
                </div>
              )}
            </section>
          </m.div>
        )}
      </AnimatePresence>
    </main>
  );
}
