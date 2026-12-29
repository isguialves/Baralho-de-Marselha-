import React, { useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import KineticButton from './KineticButton.jsx';
import { triggerImmersive } from '../utils/immersive.js';
import { cryptoShuffle } from '../utils/cryptoRandom.js';

function shuffleArray(list) {
  return cryptoShuffle(list);
}

export default function StudyQuizSession({
  session,
  immersiveEnabled,
  onComplete,
  onExit,
}) {
  // Queue of questions; wrong answers get appended once at the end for Duolingo-style reinforcement
  const [queue, setQueue] = useState(() =>
    session.questions.map((q) => ({ ...q, isRetry: false }))
  );
  const [idx, setIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Match-pairs sub-state
  const [pickedLeft, setPickedLeft] = useState(null);
  const [pickedRight, setPickedRight] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(null);
  const [pairMistakes, setPairMistakes] = useState(0);

  // Results recorded only on the FIRST pass of each question (so accuracy is honest)
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);

  const current = queue[idx] || null;
  const totalInQueue = queue.length;
  const progressPct = Math.round(((idx + (checked ? 1 : 0)) / Math.max(1, totalInQueue)) * 100);

  const shuffledRightPairs = useMemo(() => {
    if (!current || current.type !== 'match-pairs') return [];
    return shuffleArray(current.pairs);
  }, [current]);

  const resetQuestionUi = () => {
    setSelectedId(null);
    setChecked(false);
    setIsCorrect(false);
    setPickedLeft(null);
    setPickedRight(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
    setPairMistakes(0);
  };

  const handleSelectOption = (optId) => {
    if (checked) return;
    triggerImmersive('tap', immersiveEnabled);
    setSelectedId(optId);
  };

  const handleConfirmChoice = () => {
    if (!current || checked || !selectedId) return;
    const ok = selectedId === current.correctId;
    setChecked(true);
    setIsCorrect(ok);
    triggerImmersive(ok ? 'correct' : 'wrong', immersiveEnabled);

    if (!current.isRetry) {
      setResults((prev) => [
        ...prev,
        {
          topicId: current.topicId,
          itemKey: current.itemKey,
          correct: ok,
        },
      ]);
      if (!ok) {
        // Re-queue at end for reinforcement without deducting lives
        setQueue((prev) => [
          ...prev,
          { ...current, id: `${current.id}-retry`, isRetry: true },
        ]);
      }
    }
  };

  const evaluatePair = (leftId, rightId) => {
    if (!current || current.type !== 'match-pairs') return;
    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setPickedLeft(null);
      setPickedRight(null);
      triggerImmersive('correct', immersiveEnabled);

      if (nextMatched.length === current.pairs.length) {
        const perfect = pairMistakes === 0;
        setChecked(true);
        setIsCorrect(true);
        if (!current.isRetry) {
          setResults((prev) => [
            ...prev,
            ...current.pairs.map((p) => ({
              topicId: current.topicId,
              itemKey: p.itemKey,
              correct: perfect,
            })),
          ]);
        }
      }
    } else {
      setPairMistakes((mCount) => mCount + 1);
      setWrongPairFlash({ leftId, rightId });
      triggerImmersive('wrong', immersiveEnabled);
      window.setTimeout(() => {
        setWrongPairFlash(null);
        setPickedLeft(null);
        setPickedRight(null);
      }, 480);
    }
  };

  const handleTapLeft = (pairId) => {
    if (checked || matchedIds.includes(pairId)) return;
    setPickedLeft(pairId);
    if (pickedRight) evaluatePair(pairId, pickedRight);
    else triggerImmersive('tap', immersiveEnabled);
  };

  const handleTapRight = (pairId) => {
    if (checked || matchedIds.includes(pairId)) return;
    setPickedRight(pairId);
    if (pickedLeft) evaluatePair(pickedLeft, pairId);
    else triggerImmersive('tap', immersiveEnabled);
  };

  const handleNext = () => {
    if (idx + 1 < queue.length) {
      triggerImmersive('tap', immersiveEnabled);
      setIdx((i) => i + 1);
      resetQuestionUi();
      return;
    }

    // Session finished
    triggerImmersive('complete', immersiveEnabled);
    const total = Math.max(1, results.length);
    const correct = results.filter((r) => r.correct).length;
    const accuracy = Math.round((correct / total) * 100);
    const passThreshold = session.passThreshold || 60;
    const isLevelSession = Boolean(session.levelId);
    const passedLevel = isLevelSession && accuracy >= passThreshold;
    const finalResults = passedLevel
      ? [
          ...results,
          {
            topicId: session.topicId || 'spreads',
            itemKey: `level:${session.levelId}`,
            correct: true,
          },
        ]
      : results;
    const updated = onComplete({
      mode: session.mode,
      title: session.title,
      results: finalResults,
    });
    setSummary({
      correct,
      total,
      accuracy,
      streak: updated?.streak || 1,
      retriedCount: queue.filter((q) => q.isRetry).length,
      isLevelSession,
      passedLevel,
      passThreshold,
    });
  };

  if (summary) {
    return (
      <m.section
        className="study-summary-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
      >
        <div className="study-summary-badge">
          <Sparkles size={14} />
          <span>{summary.isLevelSession && summary.passedLevel ? 'NÍVEL CONCLUÍDO' : 'SESSÃO CONCLUÍDA'}</span>
        </div>

        <h2 className="study-summary-title">{session.title}</h2>
        <p className="study-summary-sub">
          {summary.accuracy >= 85
            ? 'Excelente domínio das cartas e significados!'
            : summary.accuracy >= 60
              ? 'Bom avanço! Os pontos mais difíceis já foram salvos para revisão.'
              : 'Cada erro mapeia o que revisar. Volte no treino de erros para fixar.'}
        </p>

        {summary.isLevelSession && (
          <div className={`study-summary-note ${summary.passedLevel ? 'is-level-pass' : 'is-level-retry'}`}>
            {summary.passedLevel ? <CheckCircle2 size={15} /> : <RotateCcw size={15} />}
            <span>
              {summary.passedLevel
                ? 'Nível concluído — próximo nível desbloqueado!'
                : `Alcance ${summary.passThreshold}% para desbloquear o próximo nível.`}
            </span>
          </div>
        )}

        <div className="study-summary-metrics">
          <div className="study-metric-box">
            <span className="study-metric-val">{summary.accuracy}%</span>
            <span className="study-metric-lbl">PRECISÃO</span>
          </div>
          <div className="study-metric-box">
            <span className="study-metric-val">
              {summary.correct}/{summary.total}
            </span>
            <span className="study-metric-lbl">ACERTOS</span>
          </div>
          <div className="study-metric-box is-streak">
            <span className="study-metric-val">
              <Flame size={18} />
              {summary.streak}
            </span>
            <span className="study-metric-lbl">OFENSIVA</span>
          </div>
        </div>

        {summary.retriedCount > 0 && (
          <div className="study-summary-note">
            <RotateCcw size={14} />
            <span>
              {summary.retriedCount}{' '}
              {summary.retriedCount === 1
                ? 'questão reforçada no final da lição'
                : 'questões reforçadas no final da lição'}
            </span>
          </div>
        )}

        <div className="study-summary-actions">
          <KineticButton
            variant="primary"
            onClick={() => {
              triggerImmersive('tap', immersiveEnabled);
              onExit();
            }}
          >
            <span>Voltar aos Estudos</span>
            <ArrowRight size={16} />
          </KineticButton>
        </div>
      </m.section>
    );
  }

  if (!current) return null;

  return (
    <section className="study-session-shell">
      {/* Top Progress Bar */}
      <div className="study-session-top">
        <button
          type="button"
          className="study-exit-btn"
          onClick={() => {
            triggerImmersive('tap', immersiveEnabled);
            onExit();
          }}
          aria-label="Sair da lição"
        >
          <ArrowLeft size={16} />
          <span>Sair</span>
        </button>

        <div className="study-progress-track" aria-label={`Progresso ${progressPct}%`}>
          <m.div
            className="study-progress-fill"
            initial={false}
            animate={{ width: `${Math.max(6, progressPct)}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          />
        </div>

        <span className="study-progress-count">
          {idx + 1}/{totalInQueue}
        </span>
      </div>

      {/* Question Body */}
      <AnimatePresence mode="wait">
        <m.div
          key={current.id}
          className="study-question-card"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.22 }}
        >
          <div className="study-q-meta-row">
            <span className="mono-tag">{current.badge}</span>
            {current.isRetry && (
              <span className="study-retry-pill">
                <RotateCcw size={11} />
                REFORÇO
              </span>
            )}
          </div>

          {current.scenarioContext && (
            <div className="study-scenario-box">
              <p>{current.scenarioContext}</p>
              {current.previewCards && current.previewCards.length > 0 && (
                <div className="study-scenario-chips">
                  {current.previewCards.map((c) => (
                    <span
                      key={c.id}
                      className="study-color-chip"
                      style={{ '--chip-hex': c.hex }}
                    >
                      <span className="study-color-dot" />
                      {c.pt}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {current.quote && (
            <blockquote className="study-quote-box">“{current.quote}”</blockquote>
          )}

          <h3 className="study-q-prompt">{current.prompt}</h3>

          {/* Mini-Lesson Teach Card (Learn Before Practicing) */}
          {current.type === 'teach' && current.card && (
            <div className="study-teach-card">
              <div className="study-teach-card-wrap">
                <HoloCard card={current.card} interactive drag3d />
              </div>
              <div className="study-teach-body">
                <span className="study-teach-eyebrow">APRENDA ANTES DE PRATICAR</span>
                <div className="study-teach-keywords">
                  {(current.card.keywords || []).map((kw) => (
                    <span key={kw} className="study-teach-kw-pill">
                      {kw}
                    </span>
                  ))}
                </div>
                <p className="study-teach-summary">{current.summary}</p>
                {current.tip && (
                  <p className="study-teach-tip">
                    <strong>Dica:</strong> {current.tip}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Blind 3D Card Showcase */}
          {current.type === 'blind-3d' && current.card && (
            <div className="study-blind3d-stage">
              <div className="study-blind3d-card-wrap">
                <HoloCard
                  card={current.card}
                  interactive
                  drag3d
                  hideLabel={!checked}
                />
              </div>
              <span className="study-blind3d-hint">
                {checked
                  ? `${current.card.pt} · ${current.card.suitPt}`
                  : 'Arraste ou incline para observar a xilogravura em 3D'}
              </span>
            </div>
          )}

          {/* Multiple Choice / Blind-3D / Scenario Options */}
          {current.type !== 'match-pairs' && current.type !== 'teach' && (
            <div className="study-options-grid">
              {current.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const isRightOption = checked && opt.id === current.correctId;
                const isWrongSelected = checked && isSelected && opt.id !== current.correctId;
                return (
                  <m.button
                    key={opt.id}
                    type="button"
                    disabled={checked}
                    whileTap={checked ? undefined : { scale: 0.985 }}
                    animate={isWrongSelected ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
                    transition={{ duration: 0.28 }}
                    className={`study-option-btn ${isSelected ? 'is-selected' : ''} ${
                      isRightOption ? 'is-correct' : ''
                    } ${isWrongSelected ? 'is-wrong' : ''}`}
                    onClick={() => handleSelectOption(opt.id)}
                  >
                    <span className="study-option-main">
                      {opt.hex && (
                        <span
                          className="study-option-swatch"
                          style={{ backgroundColor: opt.hex }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="study-option-text">
                        <strong>{opt.label}</strong>
                        {opt.sublabel && <small>{opt.sublabel}</small>}
                      </span>
                    </span>
                    {isRightOption && <CheckCircle2 size={18} className="study-opt-icon" />}
                    {isWrongSelected && <XCircle size={18} className="study-opt-icon" />}
                  </m.button>
                );
              })}
            </div>
          )}

          {/* Match Pairs Exercise */}
          {current.type === 'match-pairs' && (
            <div className="study-pairs-grid">
              <div className="study-pairs-col">
                {current.pairs.map((p) => {
                  const matched = matchedIds.includes(p.pairId);
                  const active = pickedLeft === p.pairId;
                  const wrong = wrongPairFlash?.leftId === p.pairId;
                  return (
                    <m.button
                      key={`l-${p.pairId}`}
                      type="button"
                      disabled={matched}
                      whileTap={matched ? undefined : { scale: 0.97 }}
                      animate={wrong ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
                      transition={{ duration: 0.26 }}
                      className={`study-pair-tile ${active ? 'is-picked' : ''} ${
                        matched ? 'is-matched' : ''
                      } ${wrong ? 'is-wrong' : ''}`}
                      onClick={() => handleTapLeft(p.pairId)}
                    >
                      {p.leftHex && (
                        <span
                          className="study-option-swatch"
                          style={{ backgroundColor: p.leftHex }}
                        />
                      )}
                      <span className="study-pair-label">{p.leftLabel}</span>
                      {matched && <Check size={14} className="study-opt-icon" />}
                    </m.button>
                  );
                })}
              </div>

              <div className="study-pairs-col">
                {shuffledRightPairs.map((p) => {
                  const matched = matchedIds.includes(p.pairId);
                  const active = pickedRight === p.pairId;
                  const wrong = wrongPairFlash?.rightId === p.pairId;
                  return (
                    <m.button
                      key={`r-${p.pairId}`}
                      type="button"
                      disabled={matched}
                      whileTap={matched ? undefined : { scale: 0.97 }}
                      animate={wrong ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
                      transition={{ duration: 0.26 }}
                      className={`study-pair-tile ${active ? 'is-picked' : ''} ${
                        matched ? 'is-matched' : ''
                      } ${wrong ? 'is-wrong' : ''}`}
                      onClick={() => handleTapRight(p.pairId)}
                    >
                      {p.rightHex && (
                        <span
                          className="study-option-swatch"
                          style={{ backgroundColor: p.rightHex }}
                        />
                      )}
                      <span className="study-pair-label">{p.rightLabel}</span>
                      {matched && <Check size={14} className="study-opt-icon" />}
                    </m.button>
                  );
                })}
              </div>
            </div>
          )}
        </m.div>
      </AnimatePresence>

      {/* Feedback Banner & Action Footer */}
      <div className={`study-footer-bar ${checked ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`}>
        {checked && (
          <div className="study-feedback-copy">
            <div className="study-feedback-title">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={17} />
                  <span>Correto!</span>
                </>
              ) : (
                <>
                  <X size={17} />
                  <span>Quase lá — volta no fim da lição para reforçar</span>
                </>
              )}
            </div>
            <p className="study-feedback-expl">{current.explanation}</p>
          </div>
        )}

        <div className="study-footer-cta">
          {current.type === 'teach' ? (
            <KineticButton variant="primary" onClick={handleNext}>
              <span>Entendi, continuar</span>
              <ArrowRight size={16} />
            </KineticButton>
          ) : !checked ? (
            current.type !== 'match-pairs' ? (
              <KineticButton
                variant="primary"
                disabled={!selectedId}
                onClick={handleConfirmChoice}
              >
                <span>Verificar</span>
                <Check size={16} />
              </KineticButton>
            ) : (
              <span className="study-pairs-status">
                {matchedIds.length}/{current.pairs.length} pares conectados
              </span>
            )
          ) : (
            <KineticButton variant="primary" onClick={handleNext}>
              <span>{idx + 1 < queue.length ? 'Continuar' : 'Ver Resultado'}</span>
              <ArrowRight size={16} />
            </KineticButton>
          )}
        </div>
      </div>
    </section>
  );
}
