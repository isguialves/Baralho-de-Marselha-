import React, { useEffect } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Calendar, Compass, Sparkles, X } from 'lucide-react';

export default function NewYearMandalaModal({
  open = false,
  year = new Date().getFullYear(),
  onChooseSpread,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="newyear-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="newyear-modal-title"
            className="newyear-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="newyear-modal-close"
              onClick={onClose}
              aria-label="Fechar aviso de Ano Novo"
            >
              <X size={18} />
            </button>

            <span className="mono-tag newyear-modal-eyebrow">
              <Sparkles size={12} aria-hidden="true" />
              1º DE JANEIRO · RITUAL DE ANO NOVO
            </span>

            <h2 id="newyear-modal-title" className="newyear-modal-title">
              Feliz {year}! Abra o mapa do seu novo ciclo
            </h2>

            <p className="newyear-modal-desc">
              Comece o ano com uma leitura panorâmica de 13 lâminas do Tarot de Marselha. Escolha qual mandala combina mais com o seu momento:
            </p>

            <div className="newyear-modal-choices">
              <button
                type="button"
                className="newyear-choice-btn is-months"
                onClick={() => onChooseSpread?.('mandala-doze-meses')}
              >
                <span className="newyear-choice-icon" aria-hidden="true">
                  <Calendar size={20} />
                </span>
                <span className="newyear-choice-text">
                  <strong>Mandala dos Doze Meses</strong>
                  <span>12 meses em relógio + Carta do Ano no centro</span>
                </span>
              </button>

              <button
                type="button"
                className="newyear-choice-btn is-astro"
                onClick={() => onChooseSpread?.('mandala-astrologica')}
              >
                <span className="newyear-choice-icon" aria-hidden="true">
                  <Compass size={20} />
                </span>
                <span className="newyear-choice-text">
                  <strong>Mandala Astrológica</strong>
                  <span>12 Casas da vida em círculo + Síntese central</span>
                </span>
              </button>
            </div>

            <button
              type="button"
              className="btn-ghost newyear-modal-skip"
              onClick={onClose}
            >
              Agora não
            </button>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
