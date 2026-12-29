import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Headphones,
  Layers,
  Share2,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';

const DECK_HIGHLIGHTS = [
  { id: 'marselha', name: 'Marselha', count: '78 cartas', hex: '#C99B3B' },
  { id: 'lilifer', name: 'Lilifer Tarot', count: '80 cartas', hex: '#9B4D6A' },
  { id: 'lenormand', name: 'Baralho Cigano', count: '36 cartas', hex: '#2B6E4F' },
  { id: 'prism', name: 'Prism Oracle', count: '45 cores', hex: '#6842F4' },
];

const FIRST_READING_STEPS = [
  {
    num: '01',
    title: 'Escolha o baralho',
    desc: 'Toque no seletor no topo ou puxe a Carta do Dia.',
  },
  {
    num: '02',
    title: 'Defina a tiragem',
    desc: 'Use o baralho Virtual ou registre cartas do seu baralho Físico.',
  },
  {
    num: '03',
    title: 'Embaralhe e vire',
    desc: 'Toque em cada carta na mesa para ver o significado completo.',
  },
];

const DEEP_FEATURES = [
  {
    id: 'ai',
    icon: Sparkles,
    title: 'Análise com IA e síntese',
    desc: 'Receba uma leitura integrada da tiragem com a conclusão em destaque.',
  },
  {
    id: 'tts',
    icon: Volume2,
    title: 'Leitura em voz alta',
    desc: 'Ouça a interpretação narrada escolhendo voz feminina ou masculina.',
  },
  {
    id: '3d',
    icon: Headphones,
    title: 'Cartas em 3D e áudio 8D',
    desc: 'Incline cada carta em 3D e ouça trilhas imersivas (Marselha e Prism).',
  },
];

const AFTER_READING_FEATURES = [
  {
    id: 'journal',
    icon: BookOpen,
    title: 'Diário na nuvem',
    desc: 'Entre com o Google só quando quiser salvar seu histórico.',
  },
  {
    id: 'stories',
    icon: Share2,
    title: 'Compartilhe nos Stories',
    desc: 'Exporte a tiragem pronta em imagem vertical com a síntese.',
  },
  {
    id: 'study',
    icon: Layers,
    title: 'Baralho e Estudos',
    desc: 'Consulte todas as cartas e pratique com flashcards quando quiser.',
  },
];

const SLIDES = [
  {
    id: 'purpose',
    eyebrow: 'PARA QUE SERVE',
    title: 'Seu espaço para tirar cartas e refletir',
    body: 'O Lâmina reúne 4 baralhos completos em um só lugar para consultas rápidas, autoconhecimento e estudo — gratuito para começar, sem precisar criar conta.',
    tip: null,
  },
  {
    id: 'first-reading',
    eyebrow: 'PRIMEIRA TIRAGEM',
    title: 'Como fazer sua 1ª tiragem em 3 passos',
    body: 'Você não precisa decorar significados: o app guia cada etapa da mesa e adapta as tiragens ao baralho escolhido.',
    tip: 'Dica: cartas invertidas vêm desativadas por padrão para facilitar o início.',
  },
  {
    id: 'interpret',
    eyebrow: 'LEITURA COMPLETA',
    title: 'Aprofunde com 3D, IA e voz',
    body: 'Depois de virar as cartas, explore cada lâmina em detalhes ou deixe a IA conectar toda a tiragem para você.',
    tip: null,
  },
  {
    id: 'tabs',
    eyebrow: 'TUDO EM UM LUGAR',
    title: 'Salve, compartilhe e estude no seu ritmo',
    body: 'Use a barra inferior para alternar entre Leitura, Baralho, Estudos, Diário e Conta sempre que quiser.',
    tip: null,
  },
];

export default function WelcomeGuideModal({ isOpen, onClose, onStartQuickReading }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSlideIdx(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      } else if (e.key === 'ArrowRight') {
        setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const isFirst = slideIdx === 0;
  const isLast = slideIdx === SLIDES.length - 1;
  const slide = SLIDES[slideIdx];

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (deltaX < -48) {
      setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1));
    } else if (deltaX > 48) {
      setSlideIdx((i) => Math.max(0, i - 1));
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="modal-backdrop welcome-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Como funciona o Lâmina"
        >
          <m.div
            className="modal-sheet welcome-sheet"
            initial={{ y: 36, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="welcome-head">
              <div className="welcome-head-left">
                <span className="mono-tag">{slide.eyebrow}</span>
                <span className="mono-tag mono-muted">
                  0{slideIdx + 1} / 0{SLIDES.length}
                </span>
              </div>
              <button
                type="button"
                className="welcome-skip-btn"
                onClick={onClose}
                aria-label="Fechar guia"
              >
                <span>Pular</span>
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="welcome-body-wrap">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={slide.id}
                  className="welcome-slide"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="welcome-visual">
                    {slide.id === 'purpose' && (
                      <div className="welcome-decks-grid" aria-label="4 baralhos disponíveis">
                        {DECK_HIGHLIGHTS.map((deck) => (
                          <div key={deck.id} className="welcome-deck-chip">
                            <span
                              className="welcome-deck-dot"
                              style={{ backgroundColor: deck.hex }}
                              aria-hidden="true"
                            />
                            <div className="welcome-deck-info">
                              <span className="welcome-deck-name">{deck.name}</span>
                              <span className="welcome-deck-count">{deck.count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {slide.id === 'first-reading' && (
                      <ol className="welcome-steps-list">
                        {FIRST_READING_STEPS.map((step) => (
                          <li key={step.num} className="welcome-step-row">
                            <span className="welcome-step-num" aria-hidden="true">
                              {step.num}
                            </span>
                            <div className="welcome-step-copy">
                              <span className="welcome-step-title">{step.title}</span>
                              <span className="welcome-step-desc">{step.desc}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}

                    {slide.id === 'interpret' && (
                      <ul className="welcome-feature-list">
                        {DEEP_FEATURES.map((feat) => {
                          const Icon = feat.icon;
                          return (
                            <li key={feat.id} className="welcome-feature-row">
                              <span className="welcome-feature-icon" aria-hidden="true">
                                <Icon size={16} />
                              </span>
                              <div className="welcome-step-copy">
                                <span className="welcome-step-title">{feat.title}</span>
                                <span className="welcome-step-desc">{feat.desc}</span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {slide.id === 'tabs' && (
                      <ul className="welcome-feature-list">
                        {AFTER_READING_FEATURES.map((feat) => {
                          const Icon = feat.icon;
                          return (
                            <li key={feat.id} className="welcome-feature-row">
                              <span className="welcome-feature-icon" aria-hidden="true">
                                <Icon size={16} />
                              </span>
                              <div className="welcome-step-copy">
                                <span className="welcome-step-title">{feat.title}</span>
                                <span className="welcome-step-desc">{feat.desc}</span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <h2 className="welcome-title">{slide.title}</h2>
                  <p className="welcome-body">{slide.body}</p>
                  {slide.tip && <p className="welcome-tip">{slide.tip}</p>}
                </m.div>
              </AnimatePresence>
            </div>

            <div className="welcome-footer">
              <div className="welcome-dots" role="tablist" aria-label="Etapas do guia">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Ir para etapa ${idx + 1} de ${SLIDES.length}`}
                    className={`welcome-dot ${idx === slideIdx ? 'is-active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                  />
                ))}
              </div>

              <div className="welcome-actions">
                {!isLast ? (
                  <>
                    {!isFirst ? (
                      <button
                        type="button"
                        className="btn-secondary welcome-nav-btn"
                        onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                      >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>Voltar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-ghost welcome-nav-btn"
                        onClick={onClose}
                      >
                        Agora não
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-primary welcome-nav-btn"
                      onClick={() => setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
                    >
                      <span>Próximo</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <div className="welcome-final-actions">
                    {onStartQuickReading ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary welcome-final-primary"
                          onClick={() => {
                            onClose?.();
                            onStartQuickReading();
                          }}
                        >
                          <Zap size={15} aria-hidden="true" />
                          <span>Fazer minha 1ª tiragem (1 carta)</span>
                        </button>
                        <button
                          type="button"
                          className="btn-ghost welcome-final-secondary"
                          onClick={onClose}
                        >
                          <span>Ir para a tela inicial</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary welcome-final-primary"
                        onClick={onClose}
                      >
                        <span>Começar a usar o Lâmina</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
