import React, { useEffect } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Info,
  Trash2,
  X,
} from 'lucide-react';
import KineticButton from './KineticButton.jsx';

export function ToastNotice({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast?.id) return undefined;
    const timer = window.setTimeout(() => {
      onDismiss?.();
    }, toast.durationMs || 3200);
    return () => window.clearTimeout(timer);
  }, [toast?.id, toast?.durationMs, onDismiss]);

  return (
    <AnimatePresence>
      {toast && (
        <m.div
          key={toast.id}
          className={`app-toast is-${toast.tone || 'success'}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="app-toast-icon" aria-hidden="true">
            {toast.tone === 'error' ? (
              <AlertCircle size={17} />
            ) : toast.tone === 'info' ? (
              <Info size={17} />
            ) : (
              <CheckCircle2 size={17} />
            )}
          </span>
          <span className="app-toast-message">{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="app-toast-action"
              onClick={() => {
                toast.onAction();
                onDismiss?.();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            className="app-toast-close"
            onClick={onDismiss}
            aria-label="Fechar aviso"
          >
            <X size={16} />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function TabSkeleton({ label = 'Carregando tela...' }) {
  return (
    <main className="ed-main" role="status" aria-live="polite" aria-label={label}>
      <div className="sk-stack">
        <div className="sk-row-meta">
          <div className="sk-box sk-pill" />
          <div className="sk-box sk-pill sk-w-sm" />
        </div>
        <div className="sk-box sk-title" />
        <div className="sk-box sk-line sk-w-lg" />
        <div className="sk-grid-2">
          <div className="sk-card">
            <div className="sk-box sk-line sk-w-sm" />
            <div className="sk-box sk-line sk-w-lg" />
            <div className="sk-box sk-line sk-w-md" />
          </div>
          <div className="sk-card">
            <div className="sk-box sk-line sk-w-sm" />
            <div className="sk-box sk-line sk-w-lg" />
            <div className="sk-box sk-line sk-w-md" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function JournalSkeleton() {
  return (
    <div className="sk-stack" role="status" aria-live="polite" aria-label="Carregando tiragens">
      {[0, 1, 2].map((i) => (
        <div key={i} className="sk-card sk-journal-card">
          <div className="sk-row-meta">
            <div className="sk-box sk-pill" />
            <div className="sk-box sk-pill sk-w-sm" />
          </div>
          <div className="sk-box sk-heading" />
          <div className="sk-thumbs-row">
            <div className="sk-box sk-thumb" />
            <div className="sk-box sk-thumb" />
            <div className="sk-box sk-thumb" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyStateCard({
  icon,
  eyebrow,
  title,
  description,
  actionLabel,
  actionIcon,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  return (
    <div className="empty-state-card" role="status">
      {icon && (
        <span className="empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {eyebrow && <span className="mono-tag mono-muted">{eyebrow}</span>}
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {(actionLabel || secondaryActionLabel) && (
        <div className="empty-state-actions">
          {actionLabel && onAction && (
            <KineticButton
              variant="primary"
              size="md"
              icon={actionIcon}
              onClick={onAction}
            >
              {actionLabel}
            </KineticButton>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <KineticButton
              variant="secondary"
              size="md"
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </KineticButton>
          )}
        </div>
      )}
    </div>
  );
}

export function ConfirmDialogSheet({
  isOpen,
  title,
  description,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, busy, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="modal-backdrop"
          style={{ zIndex: 94 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            if (!busy) onCancel?.();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <m.div
            className="modal-sheet confirm-sheet"
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', damping: 30, stiffness: 330 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-grabber-zone" aria-hidden="true">
              <div className="sheet-grabber" />
            </div>

            <div className="confirm-sheet-body">
              <span className={`confirm-sheet-icon ${danger ? 'is-danger' : ''}`} aria-hidden="true">
                <Trash2 size={20} />
              </span>
              <h2 className="modal-title" style={{ marginTop: 12 }}>
                {title}
              </h2>
              {description && (
                <p className="screen-sub" style={{ marginTop: 8 }}>
                  {description}
                </p>
              )}
              {children && <div className="confirm-sheet-details">{children}</div>}
              <div className="confirm-sheet-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={busy}
                  onClick={onCancel}
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  className={danger ? 'btn-danger' : 'btn-primary'}
                  disabled={busy}
                  onClick={onConfirm}
                >
                  {busy ? 'Resetando...' : confirmLabel}
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function GyroPermissionSheet({ isOpen, onConfirm, onCancel }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="modal-backdrop"
          style={{ zIndex: 92 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onCancel}
          role="dialog"
          aria-modal="true"
          aria-label="Ativar efeito 3D por movimento"
        >
          <m.div
            className="modal-sheet confirm-sheet"
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', damping: 30, stiffness: 330 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-grabber-zone" aria-hidden="true">
              <div className="sheet-grabber" />
            </div>

            <div className="confirm-sheet-body">
              <span className="confirm-sheet-icon" aria-hidden="true">
                <Compass size={22} />
              </span>
              <span className="mono-tag mono-muted" style={{ marginTop: 10 }}>
                PERMISSÃO OPCIONAL · SENSOR 3D
              </span>
              <h2 className="modal-title" style={{ marginTop: 6 }}>
                Inclinar as cartas em 3D?
              </h2>
              <p className="screen-sub" style={{ marginTop: 8 }}>
                Ao permitir o sensor de movimento do seu aparelho, o relevo dourado das lâminas acompanha a inclinação da sua mão. Nenhum dado do sensor é gravado ou enviado.
              </p>
              <div className="confirm-sheet-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={onCancel}
                >
                  Agora não
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onConfirm}
                >
                  <Compass size={16} />
                  Permitir 3D
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
