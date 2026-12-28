import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import {
  AlertTriangle,
  Compass,
  Eye,
  Plus,
  RefreshCw,
  RotateCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import HoloCard from './HoloCard.jsx';

const MONTH_SHORT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
];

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

const ASTRO_HOUSES_SHORT = [
  'C1', 'C2', 'C3', 'C4', 'C5', 'C6',
  'C7', 'C8', 'C9', 'C10', 'C11', 'C12',
];

const ASTRO_HOUSES_FULL = [
  'Casa 1 · Identidade',
  'Casa 2 · Finanças & Valores',
  'Casa 3 · Comunicação & Mente',
  'Casa 4 · Lar & Raízes',
  'Casa 5 · Amor & Criação',
  'Casa 6 · Rotina, Trabalho & Saúde',
  'Casa 7 · Parcerias & Relações',
  'Casa 8 · Transformação & Profundidade',
  'Casa 9 · Expansão & Sabedoria',
  'Casa 10 · Carreira & Vocação',
  'Casa 11 · Amigos & Futuro',
  'Casa 12 · Inconsciente & Espiritualidade',
];

const ASTRO_HOUSES_THEME = [
  'Personalidade e vitalidade',
  'Recursos e prioridades',
  'Ideias, estudos e diálogo',
  'Base emocional e família',
  'Prazer, romances e criação',
  'Hábitos, ofício e saúde',
  'Vínculos e parcerias',
  'Desapego e regeneração',
  'Propósitos e sabedoria',
  'Realizações e vocação',
  'Comunidade e projetos',
  'Intuição e fechamentos',
];

// Arquétipos de luz/clareza e de ruptura/virada destacados na leitura da Mandala
const LIGHT_CARD_IDS = new Set(['m09', 'm17', 'm18', 'm19']);
const TURNING_CARD_IDS = new Set(['m12', 'm13', 'm15', 'm16', 'm20']);

function getClockCoords(idx, radiusPct = 41.5, variant = 'months') {
  // months: sentido horário (1h = JAN -60 deg, 3h = MAR 0 deg, 6h = JUN 90 deg, 12h = DEZ -90 deg)
  // astro: sentido anti-horário a partir das 9h (C1 = 180 deg, C4 = 90 deg, C7 = 0 deg, C10 = -90 deg)
  const angleDeg = variant === 'astro' ? 180 - idx * 30 : (idx + 1) * 30 - 90;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: 50 + radiusPct * Math.cos(rad),
    y: 50 + radiusPct * Math.sin(rad),
    angleDeg,
  };
}

export default function MandalaClockBoard({
  slots = [],
  mode = 'virtual',
  variant = 'months', // 'months' | 'astro'
  allReady = false,
  onRevealCard,
  onOpenPicker,
  onInspectSlot,
  onTapFeedback,
}) {
  const isAstro = variant === 'astro';
  const shortLabels = isAstro ? ASTRO_HOUSES_SHORT : MONTH_SHORT;
  const fullLabels = isAstro ? ASTRO_HOUSES_FULL : MONTH_FULL;
  const centerTag = isAstro ? 'SÍNTESE' : 'ANO';
  const centerFullName = isAstro ? 'Síntese da Mandala (Centro)' : 'Carta do Ano (Centro)';

  // null = nenhum item filtrado | 'center' = Carta central | 0..11 = mês/casa focado
  const [focusTarget, setFocusTarget] = useState(null);

  const monthSlots = slots.slice(0, 12);
  const centerSlot = slots[12] || null;
  const centerRevealed = Boolean(centerSlot?.revealed && centerSlot?.card);

  const triadIndices = useMemo(() => {
    if (isAstro || typeof focusTarget !== 'number') return null;
    const prev = (focusTarget + 11) % 12;
    const next = (focusTarget + 1) % 12;
    return { prev, current: focusTarget, next };
  }, [isAstro, focusTarget]);

  const axisIndices = useMemo(() => {
    if (!isAstro || typeof focusTarget !== 'number') return null;
    return { current: focusTarget, opposite: (focusTarget + 6) % 12 };
  }, [isAstro, focusTarget]);

  const highlightedSet = useMemo(() => {
    if (focusTarget === 'center') return new Set([12]);
    if (axisIndices) {
      return new Set([axisIndices.current, axisIndices.opposite, 12]);
    }
    if (triadIndices) {
      return new Set([triadIndices.prev, triadIndices.current, triadIndices.next, 12]);
    }
    return null;
  }, [focusTarget, axisIndices, triadIndices]);

  // Padrões automáticos (passos 2 e 3 do método: cartas de luz e posições de atenção/ruptura)
  const radarPatterns = useMemo(() => {
    if (!allReady || monthSlots.length < 12) return null;
    const lightMonths = [];
    const turningMonths = [];
    monthSlots.forEach((slot, idx) => {
      if (!slot?.card) return;
      if (LIGHT_CARD_IDS.has(slot.card.id)) {
        lightMonths.push({ idx, short: shortLabels[idx], full: fullLabels[idx], card: slot.card });
      }
      if (TURNING_CARD_IDS.has(slot.card.id)) {
        turningMonths.push({ idx, short: shortLabels[idx], full: fullLabels[idx], card: slot.card });
      }
    });
    return { lightMonths, turningMonths };
  }, [allReady, monthSlots, shortLabels, fullLabels]);

  const handleCardPress = (idx) => {
    const slot = slots[idx];
    if (!slot) return;
    if (mode === 'physical' && !slot.card) {
      onOpenPicker?.(idx);
      return;
    }
    if (!slot.revealed) {
      onRevealCard?.(idx);
      return;
    }
    if (slot.card) {
      onInspectSlot?.(idx);
    }
  };

  const renderSlotCard = (slot, idx, isCenter = false) => {
    const shortLabel = isCenter ? centerTag : shortLabels[idx] || `${idx + 1}`;
    const isDimmed = highlightedSet && !highlightedSet.has(idx);
    const isTriadCurrent = typeof focusTarget === 'number' && focusTarget === idx;
    const isTriadNeighbor =
      (triadIndices && (triadIndices.prev === idx || triadIndices.next === idx)) ||
      (axisIndices && axisIndices.opposite === idx);
    const shouldPulseCenter = isCenter && mode === 'virtual' && !slot?.revealed;

    return (
      <div
        className={`mandala-slot-inner ${isCenter ? 'is-center' : ''} ${
          isDimmed ? 'is-dimmed' : ''
        } ${isTriadCurrent ? 'is-triad-main' : ''} ${
          isTriadNeighbor ? 'is-triad-neighbor' : ''
        } ${shouldPulseCenter ? 'is-center-pulse' : ''}`}
      >
        {mode === 'physical' && !slot?.card ? (
          <m.button
            type="button"
            whileTap={{ scale: 0.94 }}
            className={`mandala-physical-slot ${isCenter ? 'is-center' : ''}`}
            onClick={() => handleCardPress(idx)}
            aria-label={`Registrar carta de ${isCenter ? centerFullName : fullLabels[idx]}`}
          >
            <Plus size={isCenter ? 22 : 14} />
            <span>{isCenter ? (isAstro ? 'Síntese' : 'Carta do Ano') : shortLabel}</span>
          </m.button>
        ) : (
          <div
            className={`mandala-flip-scene ${isCenter ? 'is-center' : ''}`}
            onClick={() => handleCardPress(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardPress(idx);
              }
            }}
            aria-label={
              slot?.revealed && slot?.card
                ? `${isCenter ? centerFullName : fullLabels[idx]}: ${slot.card.pt}${
                    slot.reversed ? ' (Invertida)' : ''
                  }. Toque para abrir em 3D`
                : `Revelar ${isCenter ? centerFullName : fullLabels[idx]}`
            }
          >
            <div className={`flip-card ${slot?.revealed && slot?.card ? 'is-flipped' : ''}`}>
              <div className="flip-face flip-face-back">
                <div className="prism-card-back mandala-card-back">
                  <span className="mandala-back-tag">{isCenter ? 'XIII' : shortLabel}</span>
                </div>
              </div>
              <div className="flip-face flip-face-front">
                {slot?.card && (
                  <HoloCard
                    card={slot.card}
                    reversed={Boolean(slot.reversed)}
                    interactive={isCenter}
                    compact
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Precompute solar clock rays for the decorative SVG
  const sunRays = useMemo(() => {
    const rays = [];
    for (let i = 0; i < 24; i += 1) {
      const a = (i * 15 * Math.PI) / 180;
      const inner = 22;
      const outer = i % 2 === 0 ? 30.5 : 26.5;
      rays.push({
        x1: 50 + inner * Math.cos(a),
        y1: 50 + inner * Math.sin(a),
        x2: 50 + outer * Math.cos(a),
        y2: 50 + outer * Math.sin(a),
        major: i % 2 === 0,
      });
    }
    return rays;
  }, []);

  return (
    <div className="mandala-board-wrap">
      {/* Dica do 1º passo do método (ler o centro antes de começar o círculo) */}
      {!centerRevealed && mode === 'virtual' && (
        <div className="mandala-step-callout" role="status">
          <Sparkles size={14} aria-hidden="true" />
          <span>
            {isAstro ? (
              <>
                <strong>Comece pelo centro:</strong> revele primeiro a{' '}
                <strong>13ª carta (Síntese)</strong> e percorra as 12 Casas Astrológicas no sentido anti-horário a partir da Casa 1.
              </>
            ) : (
              <>
                <strong>Não comece por Janeiro:</strong> toque primeiro na{' '}
                <strong>13ª carta no centro</strong> — ela dá o tom de todos os 12 meses em volta.
              </>
            )}
          </span>
        </div>
      )}

      {/* Relógio Circular (12 meses ou 12 casas em volta + 13ª carta central) */}
      <div
        className="mandala-clock-stage"
        role="region"
        aria-label={
          isAstro
            ? 'Mandala Astrológica com 12 Casas em formato circular'
            : 'Mandala dos Doze Meses em formato de relógio'
        }
      >
        <svg
          className="mandala-clock-svg"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          {/* Anel orbital externo conectando os 12 meses */}
          <circle
            cx="50"
            cy="50"
            r="41.5"
            fill="none"
            stroke="var(--mandala-ring-stroke)"
            strokeWidth="0.35"
            strokeDasharray="1.2 1.2"
          />
          {/* Halo solar central */}
          <circle
            cx="50"
            cy="50"
            r="22"
            fill="none"
            stroke="var(--mandala-gold-stroke)"
            strokeWidth="0.35"
          />
          <circle
            cx="50"
            cy="50"
            r="20.2"
            fill="none"
            stroke="var(--mandala-ring-stroke)"
            strokeWidth="0.22"
          />
          {sunRays.map((r, i) => (
            <line
              key={i}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke={r.major ? 'var(--mandala-gold-stroke)' : 'var(--mandala-ring-stroke)'}
              strokeWidth={r.major ? '0.36' : '0.22'}
              strokeLinecap="round"
            />
          ))}
          {/* Destaque de conexão da tríade de cartas vizinhas ou eixo oposto (Astro) */}
          {triadIndices && (() => {
            const p1 = getClockCoords(triadIndices.prev, 41.5, variant);
            const p2 = getClockCoords(triadIndices.current, 41.5, variant);
            const p3 = getClockCoords(triadIndices.next, 41.5, variant);
            return (
              <g>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="var(--accent-gold, #E2BD6A)"
                  strokeWidth="0.65"
                  strokeOpacity="0.85"
                />
                <line
                  x1={p2.x}
                  y1={p2.y}
                  x2={p3.x}
                  y2={p3.y}
                  stroke="var(--accent-gold, #E2BD6A)"
                  strokeWidth="0.65"
                  strokeOpacity="0.85"
                />
                <line
                  x1="50"
                  y1="50"
                  x2={p2.x}
                  y2={p2.y}
                  stroke="var(--accent-gold, #E2BD6A)"
                  strokeWidth="0.4"
                  strokeDasharray="1.1 1.1"
                  strokeOpacity="0.65"
                />
              </g>
            );
          })()}
          {axisIndices && (() => {
            const p1 = getClockCoords(axisIndices.current, 41.5, variant);
            const p2 = getClockCoords(axisIndices.opposite, 41.5, variant);
            return (
              <g>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="var(--accent-gold, #E2BD6A)"
                  strokeWidth="0.7"
                  strokeDasharray="1.6 1.2"
                  strokeOpacity="0.9"
                />
              </g>
            );
          })()}
        </svg>

        {/* 12 Cartas em círculo */}
        {monthSlots.map((slot, idx) => {
          const { x, y } = getClockCoords(idx, 41.5, variant);
          return (
            <m.div
              key={`mandala-month-${idx}`}
              className="mandala-clock-node"
              style={{ left: `${x}%`, top: `${y}%` }}
              initial={{ opacity: 0, scale: 0.72, x: '-50%', y: '-50%' }}
              animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
              transition={{ delay: idx * 0.03, duration: 0.28 }}
            >
              {renderSlotCard(slot, idx, false)}
            </m.div>
          );
        })}

        {/* 13ª Carta Central */}
        {centerSlot && (
          <m.div
            key="mandala-center"
            className="mandala-clock-node is-center-node"
            style={{ left: '50%', top: '50%' }}
            initial={{ opacity: 0, scale: 0.82, x: '-50%', y: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            transition={{ delay: 0.25, duration: 0.34 }}
          >
            {renderSlotCard(centerSlot, 12, true)}
          </m.div>
        )}

        {/* Camada superior de rótulos (sempre acima de todas as cartas) */}
        <div className="mandala-labels-overlay" aria-hidden="true">
          {monthSlots.map((slot, idx) => {
            const { x, y } = getClockCoords(idx, 41.5, variant);
            const isDimmed = highlightedSet && !highlightedSet.has(idx);
            const isTriadCurrent = typeof focusTarget === 'number' && focusTarget === idx;
            return (
              <span
                key={`mandala-pill-${idx}`}
                className={`mandala-month-pill mandala-pill-float ${
                  isTriadCurrent ? 'is-active' : ''
                } ${isDimmed ? 'is-dimmed' : ''}`}
                style={{ left: `${x}%`, top: `calc(${y}% + 10.6%)` }}
              >
                {shortLabels[idx]}
                {slot?.revealed && slot?.reversed ? ' ↓' : ''}
              </span>
            );
          })}
          {centerSlot && (
            <span
              className="mandala-month-pill is-center mandala-pill-float"
              style={{ left: '50%', top: 'calc(50% + 20.6%)' }}
            >
              {centerRevealed && centerSlot?.card
                ? `${centerTag} · ${centerSlot.card.pt}`
                : isAstro
                ? '1º · SÍNTESE'
                : '1º · ANO'}
              {centerRevealed && centerSlot?.reversed ? ' ↓' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Explorador Interativo (Tríades ou Eixos Opostos) */}
      <div className="mandala-triad-explorer">
        <div className="mandala-triad-head">
          <div>
            <span className="mono-tag">
              {isAstro
                ? 'EXPLORAR EM EIXOS OPOSTOS (12 CASAS)'
                : 'EXPLORAR EM TRÍADES (CARTAS VIZINHAS)'}
            </span>
            <p className="mandala-triad-sub">
              {isAstro
                ? 'Toque em uma Casa para destacá-la na mandala junto à sua Casa oposta no eixo (ex.: Casa 1 ↔ Casa 7).'
                : 'Toque em um mês para destacá-lo no relógio junto ao mês anterior e ao próximo.'}
            </p>
          </div>
          {focusTarget !== null && (
            <button
              type="button"
              className="btn-ghost mandala-clear-focus"
              onClick={() => {
                onTapFeedback?.();
                setFocusTarget(null);
              }}
            >
              Ver todos
            </button>
          )}
        </div>

        <div className="mandala-month-chips" role="tablist" aria-label="Destacar posição na Mandala">
          <button
            type="button"
            role="tab"
            aria-selected={focusTarget === 'center'}
            className={`mandala-chip is-year ${focusTarget === 'center' ? 'is-active' : ''}`}
            onClick={() => {
              onTapFeedback?.();
              setFocusTarget((prev) => (prev === 'center' ? null : 'center'));
            }}
          >
            ✦ {centerTag}
          </button>
          {shortLabels.map((label, idx) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={focusTarget === idx}
              className={`mandala-chip ${focusTarget === idx ? 'is-active' : ''} ${
                (triadIndices && (triadIndices.prev === idx || triadIndices.next === idx)) ||
                (axisIndices && axisIndices.opposite === idx)
                  ? 'is-neighbor'
                  : ''
              }`}
              onClick={() => {
                onTapFeedback?.();
                setFocusTarget((prev) => (prev === idx ? null : idx));
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Cartão-resumo da Carta Central quando focada */}
        {focusTarget === 'center' && centerSlot && (
          <div className="mandala-focus-card is-year">
            <div className="mandala-focus-card-top">
              <span className="mono-tag">13ª CARTA · CENTRO DA MANDALA</span>
              {centerSlot.revealed && centerSlot.card ? (
                <button
                  type="button"
                  className="btn-ghost mandala-focus-open-btn"
                  onClick={() => onInspectSlot?.(12)}
                >
                  <Eye size={13} /> Abrir em 3D
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-ghost mandala-focus-open-btn"
                  onClick={() => handleCardPress(12)}
                >
                  {mode === 'physical' ? 'Escolher carta' : 'Revelar agora'}
                </button>
              )}
            </div>
            {centerSlot.revealed && centerSlot.card ? (
              <>
                <h4 className="mandala-focus-title">
                  {centerSlot.card.pt}
                  {centerSlot.reversed ? ' · Invertida' : ''}
                </h4>
                <p className="mandala-focus-desc">
                  {centerSlot.reversed && centerSlot.card.reversedMeaning
                    ? centerSlot.card.reversedMeaning
                    : centerSlot.card.meaning}
                </p>
              </>
            ) : (
              <p className="mandala-focus-desc">
                {isAstro
                  ? 'Vire a carta central primeiro: ela sintetiza e conecta todas as 12 Casas Astrológicas.'
                  : 'Vire a carta central primeiro: ela dá o tom e atravessa todos os 12 meses do seu ano.'}
              </p>
            )}
          </div>
        )}

        {/* Eixo Oposto (Mandala Astrológica): Casa focada ↔ Casa oposta */}
        {axisIndices && (
          <div className="mandala-triad-grid mandala-axis-grid">
            {[
              { role: `Eixo · ${shortLabels[axisIndices.current]} ↔ ${shortLabels[axisIndices.opposite]}`, idx: axisIndices.current, isMain: true },
              { role: 'Casa oposta', idx: axisIndices.opposite, isMain: false },
            ].map((item) => {
              const slot = slots[item.idx];
              const isRevealed = Boolean(slot?.revealed && slot?.card);
              return (
                <button
                  key={`${item.role}-${item.idx}`}
                  type="button"
                  className={`mandala-triad-tile ${item.isMain ? 'is-main' : ''}`}
                  onClick={() => handleCardPress(item.idx)}
                >
                  <span className="mandala-triad-role">
                    {fullLabels[item.idx]}
                  </span>
                  <strong className="mandala-triad-name">
                    {isRevealed
                      ? slot.card.pt
                      : mode === 'physical'
                      ? 'Escolher lâmina'
                      : 'Toque para virar'}
                  </strong>
                  <span className="mandala-triad-hint">
                    {isRevealed
                      ? slot.reversed
                        ? '↓ Invertida'
                        : `${ASTRO_HOUSES_THEME[item.idx]}`
                      : ASTRO_HOUSES_THEME[item.idx]}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Tríade: Mês Anterior → Mês Focado → Próximo Mês */}
        {triadIndices && (
          <div className="mandala-triad-grid">
            {[
              { role: 'Prepara', idx: triadIndices.prev, isMain: false },
              { role: 'Mês em foco', idx: triadIndices.current, isMain: true },
              { role: 'Desdobra', idx: triadIndices.next, isMain: false },
            ].map((item) => {
              const slot = slots[item.idx];
              const isRevealed = Boolean(slot?.revealed && slot?.card);
              return (
                <button
                  key={`${item.role}-${item.idx}`}
                  type="button"
                  className={`mandala-triad-tile ${item.isMain ? 'is-main' : ''}`}
                  onClick={() => handleCardPress(item.idx)}
                >
                  <span className="mandala-triad-role">
                    {MONTH_SHORT[item.idx]} · {item.role}
                  </span>
                  <strong className="mandala-triad-name">
                    {isRevealed
                      ? slot.card.pt
                      : mode === 'physical'
                      ? 'Escolher lâmina'
                      : 'Toque para virar'}
                  </strong>
                  {isRevealed && (
                    <span className="mandala-triad-hint">
                      {slot.reversed ? (
                        <>
                          <RotateCw size={10} /> Invertida
                        </>
                      ) : (
                        slot.card.keywords?.slice(0, 2).join(' · ') || slot.card.suitPt
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Modo Baralho Físico: atalho rápido para trocar qualquer carta já escolhida */}
        {mode === 'physical' && focusTarget !== null && (() => {
          const idx = focusTarget === 'center' ? 12 : focusTarget;
          const slot = slots[idx];
          if (!slot?.card) return null;
          return (
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ minHeight: 38, fontSize: '0.78rem' }}
                onClick={() => onOpenPicker?.(idx)}
              >
                <RefreshCw size={12} /> Trocar carta de{' '}
                {idx === 12 ? (isAstro ? 'Síntese' : 'Carta do Ano') : fullLabels[idx]}
              </button>
            </div>
          );
        })()}
      </div>

      {/* Radar da Mandala (Padrões que se repetem + posições de atenção/virada) */}
      {allReady && radarPatterns && (
        <div className="mandala-radar-grid" aria-label="Padrões da Mandala">
          <div className="mandala-radar-card">
            <div className="mandala-radar-head">
              <Sun size={15} aria-hidden="true" />
              <span>Arcanos de Luz &amp; Clareza</span>
            </div>
            {radarPatterns.lightMonths.length > 0 ? (
              <div className="mandala-radar-pills">
                {radarPatterns.lightMonths.map((item) => (
                  <button
                    key={item.idx}
                    type="button"
                    className="mandala-radar-pill is-light"
                    onClick={() => {
                      onTapFeedback?.();
                      setFocusTarget(item.idx);
                    }}
                  >
                    <strong>{item.short}</strong> · {item.card.pt}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mandala-radar-empty">
                Sem repetição direta de luz (Eremita, Estrela, Lua, Sol) — observe os elementos e a carta central.
              </p>
            )}
          </div>

          <div className="mandala-radar-card">
            <div className="mandala-radar-head">
              <AlertTriangle size={15} aria-hidden="true" />
              <span>{isAstro ? 'Casas de Atenção & Virada' : 'Meses de Atenção & Virada'}</span>
            </div>
            {radarPatterns.turningMonths.length > 0 ? (
              <div className="mandala-radar-pills">
                {radarPatterns.turningMonths.map((item) => (
                  <button
                    key={item.idx}
                    type="button"
                    className="mandala-radar-pill is-turning"
                    onClick={() => {
                      onTapFeedback?.();
                      setFocusTarget(item.idx);
                    }}
                  >
                    <strong>{item.short}</strong> · {item.card.pt}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mandala-radar-empty">
                Fluxo mais contínuo: nenhum arcano clássico de ruptura (Pendurado, Morte, Diabo, Torre, Julgamento) nas 12 posições.
              </p>
            )}
          </div>

          {centerSlot?.card && (
            <div className="mandala-radar-card is-full">
              <div className="mandala-radar-head">
                <Compass size={15} aria-hidden="true" />
                <span>{isAstro ? 'Dica das Casas Angulares' : 'Dica do Dia 1º'}</span>
              </div>
              <p className="mandala-radar-empty">
                {isAstro ? (
                  <>
                    Observe primeiro os 4 pilares do mapa — <strong>Casa 1 (Identidade)</strong>, <strong>Casa 4 (Lar)</strong>, <strong>Casa 7 (Relações)</strong> e <strong>Casa 10 (Carreira)</strong> — em diálogo com a Síntese{' '}
                    <strong>{centerSlot.card.pt}</strong>.
                  </>
                ) : (
                  <>
                    Salve esta Mandala no Diário: no dia 1º de cada mês, volte à lâmina correspondente e releia junto às cartas vizinhas sob o tom de{' '}
                    <strong>{centerSlot.card.pt}</strong>.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
