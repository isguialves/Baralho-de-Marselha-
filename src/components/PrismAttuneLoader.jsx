import React, { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight } from 'lucide-react';

// The 5 Marseille Tarot families orbiting the engraved antique-gold star
const MARSELHA_ORBS = [
  { id: 'major', hex: '#D6AE52', angle: 0 },
  { id: 'wands', hex: '#B8332A', angle: 72 },
  { id: 'cups', hex: '#22577A', angle: 144 },
  { id: 'swords', hex: '#64829E', angle: 216 },
  { id: 'coins', hex: '#2B6E4F', angle: 288 },
];

const RITUAL_CUES = [
  'Respire fundo e concentre sua intenção na pergunta...',
  'Deixe os Arcanos e os quatro elementos alinharem a mesa...',
  'As lâminas de Marselha estão prontas para se revelar.',
];

const AI_CUES = [
  'Observando Arcanos Maiores, naipes e posições na mesa...',
  'Cruzando a simbologia histórica de Marselha com sua pergunta...',
  'Tecendo a interpretação personalizada da sua tiragem...',
];

const RING_RADIUS = 74;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function PrismAttuneLoader({
  mode = 'ritual',
  durationMs = 10000,
  question = '',
  spreadName = '',
  onComplete,
  onSkip,
}) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [cueIndex, setCueIndex] = useState(0);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  const isRitual = mode === 'ritual';
  const cues = isRitual ? RITUAL_CUES : AI_CUES;

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;
    let completed = false;

    const tick = (now) => {
      const diff = now - start;
      setElapsedMs(diff);

      if (isRitual) {
        if (diff < durationMs * 0.36) setCueIndex(0);
        else if (diff < durationMs * 0.74) setCueIndex(1);
        else setCueIndex(2);

        if (diff >= durationMs) {
          if (!completed) {
            completed = true;
            onCompleteRef.current?.();
          }
          return;
        }
      } else {
        setCueIndex(Math.floor(diff / 3400) % AI_CUES.length);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isRitual, durationMs]);

  const progress = isRitual ? Math.min(1, elapsedMs / durationMs) : 0;
  const secondsLeft = isRitual ? Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000)) : null;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div
      className={`prism-attune-shell ${isRitual ? 'is-ritual' : 'is-ai'}`}
      role="status"
      aria-live="polite"
    >
      <span className="stage-pill stage-pill-dark">
        {isRitual ? 'PASSO 03 DE 03 // MOMENTO DE FOCO' : 'INTERPRETANDO AS LÂMINAS COM IA'}
      </span>

      <div className="prism-attune-stage" aria-hidden="true">
        <div className="prism-attune-aura" />

        <svg viewBox="0 0 180 180" className="prism-attune-ring-svg">
          <defs>
            <linearGradient id="laminaAttuneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6C26B" />
              <stop offset="40%" stopColor="#B8332A" />
              <stop offset="72%" stopColor="#2B6E4F" />
              <stop offset="100%" stopColor="#22577A" />
            </linearGradient>
          </defs>
          <circle
            cx="90"
            cy="90"
            r={RING_RADIUS}
            fill="none"
            className="prism-attune-track"
            strokeWidth="1.5"
          />
          <circle
            cx="90"
            cy="90"
            r={RING_RADIUS - 14}
            fill="none"
            className="prism-attune-dash-ring"
            strokeWidth="1"
            strokeDasharray="3 7"
          />
          {isRitual ? (
            <circle
              cx="90"
              cy="90"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#laminaAttuneGrad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 90 90)"
            />
          ) : (
            <circle
              cx="90"
              cy="90"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#laminaAttuneGrad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={`${RING_CIRCUMFERENCE * 0.34} ${RING_CIRCUMFERENCE * 0.66}`}
              className="prism-attune-indeterminate"
            />
          )}
        </svg>

        <div className="prism-attune-orbit">
          {MARSELHA_ORBS.map((orb, i) => (
            <span
              key={orb.id}
              className="prism-attune-orb"
              style={{
                '--orb-angle': `${orb.angle}deg`,
                '--orb-hex': orb.hex,
                '--orb-delay': `${(i * 0.4).toFixed(2)}s`,
              }}
            />
          ))}
        </div>

        {/* Central Engraved Marseille 8-Pointed Star Emblem */}
        <div className="prism-attune-core">
          <svg viewBox="0 0 80 80" className="prism-attune-crystal">
            <defs>
              <linearGradient id="starGoldA" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F2D488" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C99B3B" stopOpacity="0.75" />
              </linearGradient>
            </defs>
            <polygon
              points="40,6 47,33 74,40 47,47 40,74 33,47 6,40 33,33"
              fill="url(#starGoldA)"
              fillOpacity="0.34"
              stroke="#D6AE52"
              strokeWidth="1.4"
            />
            <polygon
              points="40,16 45,35 64,40 45,45 40,64 35,45 16,40 35,35"
              transform="rotate(45 40 40)"
              fill="#D6AE52"
              fillOpacity="0.24"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <circle cx="40" cy="40" r="9" fill="#090D16" stroke="#D6AE52" strokeWidth="1.5" />
            <circle cx="40" cy="40" r="4.5" fill="#B8332A" />
          </svg>
        </div>
      </div>

      <div className="prism-attune-copy">
        <h2 className="prism-attune-title">Mentalize a sua questão</h2>

        {question && question.trim() && (
          <p className="prism-attune-question">“{question.trim()}”</p>
        )}

        <div className="prism-attune-cue-wrap">
          <AnimatePresence mode="wait">
            <m.p
              key={`${mode}-${cueIndex}`}
              className="prism-attune-cue"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.35 }}
            >
              {cues[cueIndex]}
            </m.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="prism-attune-foot">
        {isRitual ? (
          <>
            <span className="mono-tag mono-muted">
              {spreadName ? `${spreadName.toUpperCase()} · ` : ''}
              {String(secondsLeft).padStart(2, '0')}S
            </span>
            {onSkip && (
              <button type="button" className="prism-attune-skip" onClick={onSkip}>
                <span>Revelar agora</span>
                <ArrowRight size={13} />
              </button>
            )}
          </>
        ) : (
          <span className="mono-tag mono-muted">LENDO AS LÂMINAS DE MARSELHA...</span>
        )}
      </div>
    </div>
  );
}
