import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import { Check, Loader2, LogIn, ShieldCheck, Sparkles, Volume2, X } from 'lucide-react';

export default function AiConsentModal({
  open = false,
  user = null,
  dailyLimit = 10,
  onAuthorize,
  onClose,
}) {
  const dragControls = useDragControls();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setErr('');
      return undefined;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  const handleConfirm = async () => {
    if (busy) return;
    setBusy(true);
    setErr('');
    try {
      const ok = await onAuthorize?.();
      if (!ok) {
        setBusy(false);
      }
    } catch (e) {
      setErr(e?.message || 'Não foi possível concluir a autorização agora.');
      setBusy(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => !busy && onClose?.()}
          role="dialog"
          aria-modal="true"
          aria-label="Autorizar recursos de IA"
        >
          <m.div
            className="modal-sheet"
            style={{ maxWidth: 460 }}
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_e, info) => {
              if (!busy && (info.offset.y > 110 || info.velocity.y > 500)) {
                onClose?.();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="sheet-grabber-zone"
              onPointerDown={(e) => dragControls.start(e)}
              aria-hidden="true"
            >
              <div className="sheet-grabber" />
            </div>

            <div className="modal-head">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                  IA INTEGRADA · SEM CHAVE DO AI STUDIO
                </span>
                <h2 className="modal-title">Ativar recursos de IA</h2>
              </div>
              <m.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="circle-btn circle-btn-cream"
                disabled={busy}
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={18} />
              </m.button>
            </div>

            <p className="breakdown-text" style={{ marginTop: 0, marginBottom: 14 }}>
              {user
                ? 'Autorize o uso da IA integrada do Lâmina para gerar interpretações das suas tiragens e ouvir as análises em voz alta — sem precisar criar chave no Google AI Studio.'
                : 'Entre com sua conta Google e autorize o uso da IA integrada do Lâmina para gerar interpretações e leitura em voz alta — sem precisar criar chave no Google AI Studio.'}
            </p>

            <div className="info-banner" style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={15} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Até {dailyLimit} usos gratuitos por dia</strong> (somando interpretações e leituras em voz alta).
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Volume2 size={15} style={{ flexShrink: 0 }} />
                <span>
                  O limite renova automaticamente todo dia à meia-noite (horário de Brasília).
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={15} style={{ flexShrink: 0 }} />
                <span>
                  Apenas o conteúdo da tiragem atual é enviado ao Gemini para gerar sua resposta.
                </span>
              </div>
            </div>

            {err && (
              <div className="alert-banner" role="alert" style={{ marginBottom: 12 }}>
                {err}
              </div>
            )}

            <div className="spread-detail-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={onClose}
              >
                Agora não
              </button>
              <m.button
                type="button"
                whileTap={{ scale: 0.97 }}
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={busy}
                onClick={handleConfirm}
              >
                {busy ? (
                  <>
                    <Loader2 size={15} className="spin" /> Conectando...
                  </>
                ) : user ? (
                  <>
                    <Check size={16} /> Autorizar IA ({dailyLimit}/dia)
                  </>
                ) : (
                  <>
                    <LogIn size={16} /> Entrar com Google e Autorizar
                  </>
                )}
              </m.button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
