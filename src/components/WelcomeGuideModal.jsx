import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkles, Volume2, X, Zap } from 'lucide-react';

const MARSELHA_DOTS = [
  { id: 'major', hex: '#C99B3B', label: 'Arcanos Maiores' },
  { id: 'wands', hex: '#B8332A', label: 'Paus · Fogo' },
  { id: 'cups', hex: '#22577A', label: 'Copas · Água' },
  { id: 'swords', hex: '#4A6278', label: 'Espadas · Ar' },
  { id: 'coins', hex: '#2B6E4F', label: 'Ouros · Terra' },
];

const SLIDES = [
  {
    id: 'deck',
    title: 'O Tarot de Marselha histórico em suas mãos',
    body: 'O Lâmina reúne as 78 lâminas restauradas do CBD Tarot de Marseille (Dr. Yoav Ben-Dov, baseado em Nicolas Conver 1760 · CC BY 3.0): 22 Arcanos Maiores e 56 Arcanos Menores (Paus, Copas, Espadas e Ouros) com guias claros para iniciantes.',
  },
  {
    id: 'steps',
    title: 'Uma leitura clara em 3 passos',
    body: 'Escolha uma tiragem clássica (de 1 carta rápida até a Cruz Celta), sorteie de forma virtual ou registre seu baralho físico. Cartas invertidas vêm desativadas por padrão — ative quando quiser.',
  },
  {
    id: 'sensory',
    title: 'Toque nas lâminas para 3D, história e som',
    body: 'Sempre que uma carta aparecer revelada, toque nela para inclinar em 3D holográfico, ler os significados (direito e invertido), conhecer a simbologia de Marselha e ouvir sua paisagem sonora 8D.',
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

  return (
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
                <span className="mono-tag">BEM-VINDO AO LÂMINA</span>
                <span className="mono-tag mono-muted">
                  0{slideIdx + 1} / 0{SLIDES.length}
                </span>
              </div>
              <button
                type="button"
                className="welcome-skip-btn"
                onClick={onClose}
                aria-label="Pular apresentação"
              >
                <span>Pular</span>
                <X size={14} />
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
                  <div className="welcome-visual" aria-hidden="true">
                    {slide.id === 'deck' && (
                      <div className="welcome-orbs-arc" style={{ gap: 14 }}>
                        {MARSELHA_DOTS.map((dot, idx) => (
                          <span
                            key={dot.id}
                            className="welcome-orb-dot"
                            title={dot.label}
                            style={{
                              backgroundColor: dot.hex,
                              width: idx === 0 ? 22 : 17,
                              height: idx === 0 ? 22 : 17,
                              transform: `translateY(${Math.abs(idx - 2) * 4}px)`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {slide.id === 'steps' && (
                      <div className="welcome-steps-mini">
                        <div className="welcome-step-pill">
                          <span className="mono-tag">01</span>
                          <span>Escolha a tiragem</span>
                        </div>
                        <div className="welcome-step-pill">
                          <span className="mono-tag">02</span>
                          <span>Corte o baralho</span>
                        </div>
                        <div className="welcome-step-pill">
                          <span className="mono-tag">03</span>
                          <span>Leia as lâminas</span>
                        </div>
                      </div>
                    )}

                    {slide.id === 'sensory' && (
                      <div className="welcome-sensory-emblem">
                        <div className="welcome-card-mock">
                          <Sparkles size={20} />
                        </div>
                        <div className="welcome-card-badge">
                          <Volume2 size={14} />
                          <span>3D · SOM 8D</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <h2 className="welcome-title">{slide.title}</h2>
                  <p className="welcome-body">{slide.body}</p>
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
                        <ArrowLeft size={15} />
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
                      <ArrowRight size={15} />
                    </button>
                  </>
                ) : (
                  <div className="welcome-final-actions">
                    <button
                      type="button"
                      className="btn-primary welcome-final-primary"
                      onClick={onClose}
                    >
                      <span>Começar minha leitura</span>
                      <ArrowRight size={16} />
                    </button>
                    {onStartQuickReading && (
                      <button
                        type="button"
                        className="btn-ghost welcome-final-secondary"
                        onClick={() => {
                          onClose?.();
                          onStartQuickReading();
                        }}
                      >
                        <Zap size={14} />
                        <span>Explorar 1 carta rápida</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
