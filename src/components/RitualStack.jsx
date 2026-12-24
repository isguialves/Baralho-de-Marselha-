import React from 'react';
import { m } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Hand,
  RotateCw,
  Shuffle,
  Zap,
} from 'lucide-react';
import LiveSpreadPreview from './LiveSpreadPreview.jsx';
import KineticButton from './KineticButton.jsx';

const QUESTION_PRESETS = [
  { id: 'focus', label: 'Qual o melhor foco para hoje?', value: 'Qual o melhor foco para o meu dia hoje?' },
  { id: 'decision', label: 'Ajudar em uma decisão', value: 'O que preciso enxergar antes de tomar esta decisão?' },
  { id: 'work', label: 'Trabalho e projetos', value: 'Como conduzir meus projetos e trabalho nesta fase?' },
  { id: 'love', label: 'Vínculos e relacionamentos', value: 'O que merece atenção nos meus vínculos agora?' },
  { id: 'open', label: 'Leitura aberta (sem pergunta)', value: '' },
];

export default function RitualStack({
  activeCard,
  onSwapCard,
  spreads,
  themes,
  selectedSpread,
  selectedSpreadId,
  onSelectSpread,
  question,
  onChangeQuestion,
  mode,
  onModeChange,
  reversalsEnabled = false,
  onToggleReversals,
  manualNote,
  onStartReading,
  onTapFeedback,
}) {
  const isMethodFront = activeCard === 'method';
  const trimmedQ = (question || '').trim();
  const questionPreview = trimmedQ
    ? trimmedQ.length > 36
      ? `“${trimmedQ.slice(0, 36)}…”`
      : `“${trimmedQ}”`
    : 'Pergunta opcional';

  const spreadIndex = Math.max(
    0,
    spreads.findIndex((s) => s.id === selectedSpreadId)
  );

  const springCfg = {
    type: 'spring',
    stiffness: 300,
    damping: 29,
    mass: 0.9,
  };

  const countLabel = (sp) =>
    `${sp.cardCount} ${sp.cardCount === 1 ? 'carta' : 'cartas'}`;

  return (
    <section
      id="spread-methods-section"
      className="ritual-stack-section"
      aria-label="Escolha a tiragem clássica e sua pergunta"
    >
      <div className="ritual-stepper" role="tablist" aria-label="Etapas para começar a leitura">
        <button
          type="button"
          role="tab"
          aria-selected={isMethodFront}
          className={`ritual-stepper-btn ${isMethodFront ? 'is-active' : 'is-done'}`}
          onClick={() => {
            if (!isMethodFront) {
              onTapFeedback?.();
              onSwapCard('method');
            }
          }}
        >
          <span className="ritual-stepper-dot">
            {!isMethodFront ? <Check size={12} /> : '1'}
          </span>
          <span>1. Tiragem clássica</span>
        </button>

        <span className="ritual-stepper-line" aria-hidden="true" />

        <button
          type="button"
          role="tab"
          aria-selected={!isMethodFront}
          className={`ritual-stepper-btn ${!isMethodFront ? 'is-active' : ''}`}
          onClick={() => {
            if (isMethodFront) {
              onTapFeedback?.();
              onSwapCard('intention');
            }
          }}
        >
          <span className="ritual-stepper-dot">2</span>
          <span>2. Pergunta e sortear</span>
        </button>
      </div>

      {mode === 'physical' && (
        <div className="ritual-physical-banner" role="status">
          <div className="ritual-physical-banner-text">
            <Hand size={15} aria-hidden="true" />
            <span>
              <strong>Modo Baralho Físico ativo</strong> — você vai registrar as lâminas que tirou na sua mesa.
            </span>
          </div>
          {onModeChange && (
            <button
              type="button"
              className="ritual-physical-switch-btn"
              onClick={() => {
                onTapFeedback?.();
                onModeChange('virtual');
              }}
            >
              Voltar para baralho virtual
            </button>
          )}
        </div>
      )}

      <div className="ritual-stack-deck">
        {/* CARD 01: Escolha a tiragem */}
        <m.article
          className={`ritual-stack-card ${isMethodFront ? 'is-front' : 'is-back'}`}
          initial={false}
          animate={{
            y: isMethodFront ? 0 : -58,
            scale: isMethodFront ? 1 : 0.96,
            opacity: isMethodFront ? 1 : 0.92,
          }}
          transition={springCfg}
          style={{
            zIndex: isMethodFront ? 2 : 1,
            transformOrigin: 'top center',
          }}
          aria-label="Passo 1: Escolha a tiragem clássica"
        >
          <button
            type="button"
            className="ritual-stack-card-head"
            onClick={() => {
              if (!isMethodFront) {
                onTapFeedback?.();
                onSwapCard('method');
              }
            }}
            tabIndex={isMethodFront ? -1 : 0}
            aria-expanded={isMethodFront}
            aria-label={
              isMethodFront
                ? 'Passo 1 em destaque: Escolha a tiragem'
                : 'Toque para abrir Passo 1 (Tiragem clássica)'
            }
          >
            <div className="ritual-stack-head-left">
              <span className="ritual-stack-badge">01</span>
              <div className="ritual-stack-head-text">
                <span className="ritual-stack-eyebrow">Escolha a tiragem</span>
                <span className="ritual-stack-summary">
                  {selectedSpread.pt} · {countLabel(selectedSpread)}
                </span>
              </div>
            </div>

            <span className="ritual-stack-head-hint" aria-hidden="true">
              {isMethodFront ? (
                <span className="mono-tag mono-muted">
                  0{spreadIndex + 1} / 0{spreads.length}
                </span>
              ) : (
                <span className="ritual-stack-bring-pill">
                  Toque para abrir <ArrowUpRight size={13} />
                </span>
              )}
            </span>
          </button>

          <div
            className="ritual-stack-card-body"
            aria-hidden={!isMethodFront}
            style={{ pointerEvents: isMethodFront ? 'auto' : 'none' }}
          >
            <div className="ed-spread-index ritual-stack-inner-index">
              {spreads.map((sp, idx) => {
                const accent = sp.accentHex || themes[idx % themes.length].bg;
                const isSelected = selectedSpreadId === sp.id;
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
                    tabIndex={isMethodFront ? 0 : -1}
                    className={`ed-spread-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      onTapFeedback?.();
                      onSelectSpread(sp.id);
                    }}
                  >
                    <div className="ed-spread-num-col">
                      <span className="ed-spread-num">0{idx + 1}</span>
                      <span
                        className="ed-spread-dot"
                        style={{ background: accent }}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="ed-spread-body">
                      <div className="ed-spread-title-line">
                        <span className="ed-spread-title">{sp.pt}</span>
                        <span className="ed-spread-count">{countLabel(sp)}</span>
                        {sp.badgePt && (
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

            <div className="ritual-stack-footer-cta">
              <KineticButton
                variant="primary"
                size="md"
                fullWidth
                trailingIcon={<ArrowRight size={16} />}
                onClick={() => {
                  onTapFeedback?.();
                  onSwapCard('intention');
                }}
              >
                Continuar com {selectedSpread.pt}
              </KineticButton>

              {mode === 'virtual' && onModeChange && (
                <button
                  type="button"
                  className="ritual-mode-link"
                  tabIndex={isMethodFront ? 0 : -1}
                  onClick={() => {
                    onTapFeedback?.();
                    onModeChange('physical');
                  }}
                >
                  <Hand size={14} aria-hidden="true" />
                  <span>Já tenho um Tarot de Marselha físico</span>
                </button>
              )}
            </div>
          </div>
        </m.article>

        {/* CARD 02: Pergunta, opção de invertidas & Sortear */}
        <m.article
          className={`ritual-stack-card ${!isMethodFront ? 'is-front' : 'is-back'}`}
          initial={false}
          animate={{
            y: !isMethodFront ? 0 : -58,
            scale: !isMethodFront ? 1 : 0.96,
            opacity: !isMethodFront ? 1 : 0.92,
          }}
          transition={springCfg}
          style={{
            zIndex: !isMethodFront ? 2 : 1,
            transformOrigin: 'top center',
          }}
          aria-label="Passo 2: Sua pergunta e início da tiragem"
        >
          <button
            type="button"
            className="ritual-stack-card-head"
            onClick={() => {
              if (isMethodFront) {
                onTapFeedback?.();
                onSwapCard('intention');
              }
            }}
            tabIndex={!isMethodFront ? -1 : 0}
            aria-expanded={!isMethodFront}
            aria-label={
              !isMethodFront
                ? 'Passo 2 em destaque: Sua pergunta ou foco'
                : 'Toque para abrir Passo 2 (Pergunta e sortear)'
            }
          >
            <div className="ritual-stack-head-left">
              <span className="ritual-stack-badge">02</span>
              <div className="ritual-stack-head-text">
                <span className="ritual-stack-eyebrow">Sua pergunta ou foco (opcional)</span>
                <span className="ritual-stack-summary">{questionPreview}</span>
              </div>
            </div>

            <span className="ritual-stack-head-hint" aria-hidden="true">
              {!isMethodFront ? (
                <span className="stage-pill stage-pill-dark">
                  {countLabel(selectedSpread)}
                </span>
              ) : (
                <span className="ritual-stack-bring-pill is-nudge">
                  Toque para abrir <ArrowUpRight size={13} />
                </span>
              )}
            </span>
          </button>

          <div
            className="ritual-stack-card-body"
            aria-hidden={isMethodFront}
            style={{ pointerEvents: !isMethodFront ? 'auto' : 'none' }}
          >
            <div className="ritual-stack-intention-grid">
              <div>
                <label className="section-eyebrow" htmlFor="reading-question">
                  Sobre o que você quer refletir? (opcional)
                </label>
                <textarea
                  id="reading-question"
                  className="field-textarea"
                  tabIndex={!isMethodFront ? 0 : -1}
                  placeholder="Ex: O que preciso enxergar sobre este ciclo? Ou deixe em branco para leitura aberta..."
                  value={question}
                  maxLength={600}
                  onChange={(e) => onChangeQuestion(e.target.value)}
                />

                <div className="question-preset-section">
                  <span className="mono-tag mono-muted">IDEIAS RÁPIDAS (TOQUE PARA USAR)</span>
                  <div className="question-preset-row">
                    {QUESTION_PRESETS.map((preset) => {
                      const isActive = preset.value
                        ? trimmedQ === preset.value
                        : trimmedQ === '';
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          tabIndex={!isMethodFront ? 0 : -1}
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

                {onToggleReversals && (
                  <button
                    type="button"
                    tabIndex={!isMethodFront ? 0 : -1}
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
                          : 'Desativadas por padrão — todas saem na posição normal'}
                      </span>
                    </div>
                    <span className={`settings-toggle-pill ${reversalsEnabled ? 'is-on' : ''}`}>
                      {reversalsEnabled ? 'Ativo' : 'Desativado'}
                    </span>
                  </button>
                )}

                <p
                  style={{
                    fontSize: 'var(--text-micro)',
                    color: 'var(--ink-muted)',
                    margin: '10px 0 0',
                    lineHeight: 1.5,
                  }}
                >
                  {manualNote}
                </p>

                <div className="ritual-stack-method-chip-row">
                  <span className="mono-tag mono-muted">TIRAGEM:</span>
                  <button
                    type="button"
                    tabIndex={!isMethodFront ? 0 : -1}
                    className="ritual-stack-inline-switch"
                    onClick={() => {
                      onTapFeedback?.();
                      onSwapCard('method');
                    }}
                  >
                    <strong>{selectedSpread.pt}</strong>
                    <span>Trocar</span>
                  </button>
                </div>
              </div>

              <div className="ritual-stack-launch-col">
                <LiveSpreadPreview spread={selectedSpread} />

                <div className="intention-action-stack" style={{ marginTop: 12 }}>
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
                        Embaralhar e cortar o baralho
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
                      {onModeChange && (
                        <button
                          type="button"
                          className="ritual-mode-link"
                          tabIndex={!isMethodFront ? 0 : -1}
                          onClick={() => {
                            onTapFeedback?.();
                            onModeChange('physical');
                          }}
                        >
                          <Hand size={13} aria-hidden="true" />
                          <span>Usar meu baralho físico</span>
                        </button>
                      )}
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
                        Registrar as lâminas da minha mesa
                      </KineticButton>
                      {onModeChange && (
                        <button
                          type="button"
                          className="ritual-mode-link"
                          tabIndex={!isMethodFront ? 0 : -1}
                          onClick={() => {
                            onTapFeedback?.();
                            onModeChange('virtual');
                          }}
                        >
                          <Shuffle size={13} aria-hidden="true" />
                          <span>Voltar para baralho virtual</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </m.article>
      </div>
    </section>
  );
}
