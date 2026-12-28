import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import {
  Eye,
  EyeOff,
  Layers,
  Plus,
  RefreshCw,
  RotateCw,
  Scale,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import { getCardGaze } from '../utils/marselhaMeta.js';

const FUNNEL_LAYERS = [
  {
    id: 1,
    short: 'Clima',
    question: 'Pesa ou clareia?',
    subtitle: 'Olhe as 3 cartas de uma vez, sem ler texto. A energia abre para a luz ou pede recolhimento?',
    icon: Eye,
  },
  {
    id: 2,
    short: 'História',
    question: 'O que acontece?',
    subtitle: 'Una as cenas da esquerda para a direita como uma narrativa contínua.',
    icon: Sparkles,
  },
  {
    id: 3,
    short: 'Papéis',
    question: 'Quem age, quem fica?',
    subtitle: 'Observe quem parece parado ou preso e quem já está em movimento. Qual deles é você agora?',
    icon: Users,
  },
  {
    id: 4,
    short: 'Peso',
    question: 'Maiores ou naipes?',
    subtitle: 'A proporção entre Arcanos Maiores e Naipes mostra se o tema é pontual ou uma fase inteira da vida.',
    icon: Scale,
  },
  {
    id: 5,
    short: 'Detalhe',
    question: 'O que você quase não viu?',
    subtitle: 'No fundo do funil, repare no símbolo discreto da gravura de Marselha que vira a chave da leitura.',
    icon: Search,
  },
];

const SUIT_LABELS = {
  major: 'Arcanos Maiores',
  wands: 'Paus (Fogo · Ação)',
  cups: 'Copas (Água · Afeto)',
  swords: 'Espadas (Ar · Mente)',
  coins: 'Ouros (Terra · Matéria)',
};

export default function FunnelSpreadBoard({
  slots = [],
  mode = 'virtual',
  allReady = false,
  showGazeMode = false,
  onRevealCard,
  onOpenPicker,
  onInspectSlot,
  onTapFeedback,
}) {
  const [activeLayer, setActiveLayer] = useState(1);
  const [blurClimateMode, setBlurClimateMode] = useState(false);

  const revealedSlots = useMemo(
    () => slots.filter((s) => s?.revealed && s?.card),
    [slots]
  );

  // Camada 4: contagem de Arcanos Maiores vs Naipes
  const weightSummary = useMemo(() => {
    const counts = { major: 0, wands: 0, cups: 0, swords: 0, coins: 0 };
    revealedSlots.forEach((s) => {
      const sid = s.card.suitId;
      if (sid in counts) counts[sid] += 1;
    });
    const total = revealedSlots.length;
    const majorCount = counts.major;
    let verdict = '';
    if (total === 0) {
      verdict = 'Vire as 3 lâminas para medir o peso simbólico do conjunto.';
    } else if (majorCount === total) {
      verdict =
        'Todas são Arcanos Maiores (nenhum naipe menor): o assunto não é apenas um detalhe passageiro — é uma fase inteira da sua vida.';
    } else if (majorCount >= 2) {
      verdict =
        'Forte presença de Arcanos Maiores: há uma virada estrutural ou aprendizado de ciclo por trás da pergunta.';
    } else if (majorCount === 1) {
      verdict =
        'Equilíbrio entre 1 Arcano Maior e Naipes Menores: uma questão cotidiana tocada por um ponto importante de consciência.';
    } else {
      verdict =
        'Apenas Arcanos Menores: situação muito ligada às escolhas práticas, rotina e atitudes imediatas sob seu controle.';
    }
    return { counts, majorCount, minorCount: total - majorCount, verdict };
  }, [revealedSlots]);

  const currentLayerMeta = FUNNEL_LAYERS.find((l) => l.id === activeLayer) || FUNNEL_LAYERS[0];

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

  return (
    <div className="funnel-board-wrap">
      {/* Topo do Funil: 3 Cartas em Linha */}
      <div className="funnel-cards-row">
        {slots.map((slot, idx) => (
          <m.div
            key={idx}
            className="funnel-slot-col"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06, duration: 0.28 }}
          >
            <div className="slot-meta">
              <div className="slot-index">0{idx + 1}</div>
              <div className="slot-pos-title">{slot.positionTitle}</div>
            </div>

            {mode === 'physical' && !slot.card ? (
              <m.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="physical-slot-empty funnel-physical-slot"
                onClick={() => handleCardPress(idx)}
              >
                <Plus size={20} />
                <span>Lâmina {idx + 1}</span>
              </m.button>
            ) : (
              <div
                className={`flip-scene funnel-flip-scene ${
                  blurClimateMode && activeLayer === 1 && slot.revealed ? 'is-climate-blur' : ''
                }`}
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
                  slot.revealed && slot.card
                    ? `Abrir ${slot.card.pt} em 3D`
                    : `Revelar lâmina ${idx + 1}`
                }
              >
                <div className={`flip-card ${slot.revealed && slot.card ? 'is-flipped' : ''}`}>
                  <div className="flip-face flip-face-back">
                    <div className="prism-card-back">
                      <span className="prism-card-back-number">{idx + 1}</span>
                    </div>
                  </div>
                  <div className="flip-face flip-face-front">
                    {slot.card && (
                      <HoloCard
                        card={slot.card}
                        reversed={Boolean(slot.reversed)}
                        interactive
                        hideLabel={blurClimateMode && activeLayer === 1}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}

            {slot.revealed && slot.card && (
              <div className="funnel-card-foot">
                <span className="color-chip">
                  <span className="color-dot" style={{ background: slot.card.hex }} />
                  {slot.card.pt}
                </span>
                {slot.reversed && (
                  <span className="reversed-pill">
                    <RotateCw size={10} /> Inv.
                  </span>
                )}
                {showGazeMode && (() => {
                  const gaze = getCardGaze(slot.card, Boolean(slot.reversed));
                  return (
                    <span className={`gaze-pill is-${gaze.dir}`} title={gaze.label}>
                      {gaze.arrow} {gaze.dir === 'left' ? 'Passado' : gaze.dir === 'right' ? 'Futuro' : gaze.dir === 'front' ? 'Frente' : 'Símbolo'}
                    </span>
                  );
                })()}
                {mode === 'physical' && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: '4px 9px', minHeight: 34, fontSize: '0.74rem' }}
                    onClick={() => onOpenPicker?.(idx)}
                  >
                    <RefreshCw size={11} /> Trocar
                  </button>
                )}
              </div>
            )}
          </m.div>
        ))}
      </div>

      {/* Funil Invertido Interativo de 5 Camadas */}
      <section className="funnel-diagram-card" aria-label="Funil de 5 camadas">
        <div className="funnel-diagram-head">
          <div>
            <span className="mono-tag">MÉTODO EM 5 CAMADAS</span>
            <h3 className="funnel-diagram-title">Desça pelo funil para ler o conjunto</h3>
          </div>
          {allReady && activeLayer === 1 && (
            <button
              type="button"
              className={`btn-ghost funnel-blur-toggle ${blurClimateMode ? 'is-on' : ''}`}
              onClick={() => {
                onTapFeedback?.();
                setBlurClimateMode((v) => !v);
              }}
              aria-pressed={blurClimateMode}
            >
              {blurClimateMode ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{blurClimateMode ? 'Mostrar nítido' : 'Modo Só Clima'}</span>
            </button>
          )}
        </div>

        {/* Pirâmide Invertida Clicável */}
        <div className="funnel-pyramid" role="tablist" aria-label="Camadas da Leitura em Funil">
          {FUNNEL_LAYERS.map((layer) => {
            const isActive = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`funnel-band funnel-band-${layer.id} ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  onTapFeedback?.();
                  setActiveLayer(layer.id);
                  if (layer.id !== 1) setBlurClimateMode(false);
                }}
              >
                <span className="funnel-band-num">{layer.id}</span>
                <span className="funnel-band-label">{layer.short}</span>
                <span className="funnel-band-q">{layer.question}</span>
              </button>
            );
          })}
        </div>

        {/* Painel Guiado da Camada Ativa */}
        <div className="funnel-layer-panel" role="tabpanel">
          <div className="funnel-layer-panel-head">
            <span className="mono-tag">
              CAMADA 0{currentLayerMeta.id} · {currentLayerMeta.short.toUpperCase()}
            </span>
            <span className="funnel-layer-q-badge">{currentLayerMeta.question}</span>
          </div>
          <p className="funnel-layer-sub">{currentLayerMeta.subtitle}</p>

          {!allReady ? (
            <div className="funnel-pending-note">
              <Layers size={15} aria-hidden="true" />
              <span>
                Vire todas as 3 lâminas acima para desbloquear automaticamente o guia completo de cada camada.
              </span>
            </div>
          ) : (
            <div className="funnel-layer-body">
              {activeLayer === 1 && (
                <div className="funnel-climate-strip">
                  {revealedSlots.map((slot, idx) => (
                    <React.Fragment key={idx}>
                      <div className="funnel-climate-node">
                        <span
                          className="funnel-climate-swatch"
                          style={{ background: slot.card.hex }}
                          aria-hidden="true"
                        />
                        <strong>{slot.card.pt}</strong>
                        <span>{slot.card.element || slot.card.suitPt}</span>
                      </div>
                      {idx < revealedSlots.length - 1 && (
                        <span className="funnel-arrow" aria-hidden="true">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {activeLayer === 2 && (
                <div className="funnel-story-flow">
                  {revealedSlots.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="funnel-story-step"
                      onClick={() => onInspectSlot?.(idx)}
                    >
                      <span className="mono-tag">CENA 0{idx + 1}</span>
                      <strong>
                        {slot.card.keywords?.[0] || slot.card.pt}
                      </strong>
                      <span className="funnel-story-card">{slot.card.pt}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeLayer === 3 && (
                <div className="funnel-roles-list">
                  {revealedSlots.map((slot, idx) => (
                    <div key={idx} className="funnel-role-item">
                      <span className="mono-tag">0{idx + 1} · {slot.card.pt}</span>
                      <p>
                        {slot.reversed && slot.card.reversedMeaning
                          ? slot.card.reversedMeaning
                          : slot.card.advice || slot.card.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeLayer === 4 && (
                <div className="funnel-weight-box">
                  <div className="funnel-weight-pills">
                    {Object.entries(weightSummary.counts)
                      .filter(([, count]) => count > 0)
                      .map(([suitId, count]) => (
                        <span key={suitId} className={`funnel-weight-pill ${suitId === 'major' ? 'is-major' : ''}`}>
                          <strong>{count}×</strong> {SUIT_LABELS[suitId]}
                        </span>
                      ))}
                  </div>
                  <p className="funnel-weight-verdict">{weightSummary.verdict}</p>
                </div>
              )}

              {activeLayer === 5 && (
                <div className="funnel-detail-list">
                  {revealedSlots.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="funnel-detail-item"
                      onClick={() => onInspectSlot?.(idx)}
                    >
                      <div className="funnel-detail-head">
                        <strong>0{idx + 1} · {slot.card.pt}</strong>
                        <span className="mono-tag">Ver em 3D →</span>
                      </div>
                      <p>
                        {slot.card.symbolism ||
                          'Observe os gestos, olhares e objetos na xilogravura clássica de Conver 1760.'}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Navegação rápida entre camadas */}
          <div className="funnel-layer-nav">
            <button
              type="button"
              className="btn-ghost"
              disabled={activeLayer <= 1}
              onClick={() => {
                onTapFeedback?.();
                setActiveLayer((l) => Math.max(1, l - 1));
              }}
            >
              ← Camada anterior
            </button>
            <button
              type="button"
              className="btn-ghost"
              disabled={activeLayer >= 5}
              onClick={() => {
                onTapFeedback?.();
                setActiveLayer((l) => Math.min(5, l + 1));
                setBlurClimateMode(false);
              }}
            >
              Próxima camada →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
