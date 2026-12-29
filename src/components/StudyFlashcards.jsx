import React, { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowLeft, Check, RotateCcw, Sparkles } from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import KineticButton from './KineticButton.jsx';
import { triggerImmersive } from '../utils/immersive.js';

export default function StudyFlashcards({
  cards,
  title = 'Flashcards 3D',
  immersiveEnabled,
  onComplete,
  onExit,
}) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState([]);
  const [done, setDone] = useState(false);

  const current = cards[idx] || null;

  const handleFlip = () => {
    setFlipped((f) => {
      const next = !f;
      triggerImmersive(next ? 'flip' : 'tap', immersiveEnabled);
      return next;
    });
  };

  const handleMark = (mastered) => {
    if (!current) return;
    const isLast = idx + 1 >= cards.length;
    if (!isLast) {
      triggerImmersive(mastered ? 'correct' : 'wrong', immersiveEnabled);
    }
    const nextResults = [
      ...results,
      {
        topicId: current.arcana === 'major' ? 'majors' : 'minors',
        itemKey: `card:${current._studyKey || current.id}`,
        correct: mastered,
      },
    ];
    setResults(nextResults);

    if (!isLast) {
      setFlipped(false);
      setIdx((i) => i + 1);
    } else {
      triggerImmersive('complete', immersiveEnabled);
      onComplete({
        mode: 'flashcards',
        title,
        results: nextResults,
      });
      setDone(true);
    }
  };

  if (done) {
    const masteredCount = results.filter((r) => r.correct).length;
    const pct = Math.round((masteredCount / Math.max(1, results.length)) * 100);
    return (
      <m.section
        className="study-summary-card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="study-summary-badge">
          <Sparkles size={14} />
          <span>REVISÃO CONCLUÍDA</span>
        </div>
        <h2 className="study-summary-title">{title}</h2>
        <p className="study-summary-sub">
          Você dominou {masteredCount} de {results.length} cartas ({pct}%). As marcadas para revisar
          foram adicionadas ao seu Treino de Erros.
        </p>
        <div className="study-summary-actions">
          <KineticButton
            variant="primary"
            onClick={() => {
              triggerImmersive('tap', immersiveEnabled);
              onExit();
            }}
          >
            <span>Voltar aos Estudos</span>
          </KineticButton>
        </div>
      </m.section>
    );
  }

  if (!current) return null;

  const pct = Math.round(((idx + 1) / Math.max(1, cards.length)) * 100);
  const backSubtitle = [current._deckShortName, current.suitPt, current.element]
    .filter(Boolean)
    .join(' · ')
    .toUpperCase();
  const backMeta = [
    current.name && current.name !== current.pt ? current.name : null,
    Array.isArray(current.keywords) && current.keywords.length > 0
      ? current.keywords.join(' · ')
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className="study-session-shell">
      <div className="study-session-top">
        <button
          type="button"
          className="study-exit-btn"
          onClick={() => {
            triggerImmersive('tap', immersiveEnabled);
            onExit();
          }}
        >
          <ArrowLeft size={16} />
          <span>Sair</span>
        </button>
        <div className="study-progress-track">
          <m.div
            className="study-progress-fill"
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          />
        </div>
        <span className="study-progress-count">
          {idx + 1}/{cards.length}
        </span>
      </div>

      <div className="study-flash-stage">
        <span className="mono-tag">FLASHCARD 3D // TOQUE NA CARTA PARA VIRAR</span>

        <AnimatePresence mode="wait">
          <m.div
            key={current._studyKey || current.id}
            className="study-flash-flip-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22 }}
          >
            <div
              className={`study-flash-card-3d ${flipped ? 'is-flipped' : ''}`}
              onClick={handleFlip}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleFlip();
                }
              }}
              aria-label={flipped ? 'Mostrar frente da carta' : 'Virar carta para ver significado'}
            >
              <div className="study-flash-face study-flash-front">
                <HoloCard card={current} interactive={!flipped} />
              </div>

              <div
                className="study-flash-face study-flash-back"
                style={{ '--flash-hex': current.hex || current._deckHex || '#C99B3B' }}
              >
                <div className="study-flash-back-head">
                  <span
                    className="study-option-swatch"
                    style={{ backgroundColor: current.hex || current._deckHex || '#C99B3B' }}
                  />
                  <span className="mono-tag">{backSubtitle}</span>
                </div>
                <h3 className="study-flash-back-title">{current.pt}</h3>
                {backMeta && <span className="study-flash-back-en">{backMeta}</span>}
                <p className="study-flash-back-meaning">{current.meaning}</p>
                {current.reversedMeaning && (
                  <p className="study-flash-back-color">
                    <strong>Invertida:</strong> {current.reversedMeaning}
                  </p>
                )}
              </div>
            </div>
          </m.div>
        </AnimatePresence>

        <div className="study-flash-actions">
          {!flipped ? (
            <KineticButton variant="secondary" onClick={handleFlip}>
              <RotateCcw size={15} />
              <span>Virar para conferir significado</span>
            </KineticButton>
          ) : (
            <div className="study-flash-grade-row">
              <button
                type="button"
                className="study-grade-btn is-review"
                onClick={() => handleMark(false)}
              >
                <RotateCcw size={16} />
                <span>Preciso revisar</span>
              </button>
              <button
                type="button"
                className="study-grade-btn is-mastered"
                onClick={() => handleMark(true)}
              >
                <Check size={16} />
                <span>Dominei</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
