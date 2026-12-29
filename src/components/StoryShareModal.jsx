import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import { Check, Download, Instagram, Loader2, Share2, X } from 'lucide-react';

export default function StoryShareModal({ open, title, generating, imageResult, error, onClose }) {
  const dragControls = useDragControls();
  const [sharedNotice, setSharedNotice] = useState('');
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    if (!imageResult?.blob || typeof navigator === 'undefined' || !navigator.share) {
      setCanNativeShare(false);
      return;
    }
    try {
      const file = new File([imageResult.blob], imageResult.filename, { type: 'image/png' });
      const supported =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;
      setCanNativeShare(supported);
    } catch {
      setCanNativeShare(false);
    }
  }, [imageResult]);

  useEffect(() => {
    if (!open) {
      setSharedNotice('');
      return undefined;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDownload = () => {
    if (!imageResult?.url) return;
    const link = document.createElement('a');
    link.href = imageResult.url;
    link.download = imageResult.filename || 'lamina-tarot-story.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSharedNotice('Imagem salva! Agora é só postar nos Stories.');
    setTimeout(() => setSharedNotice(''), 3000);
  };

  const handleNativeShare = async () => {
    if (!imageResult?.blob) return;
    try {
      const file = new File([imageResult.blob], imageResult.filename, { type: 'image/png' });
      await navigator.share({
        files: [file],
        title: title || 'Lâmina — Tarot de Marselha',
        text: 'Minha leitura no Lâmina — Tarot de Marselha',
      });
      setSharedNotice('Compartilhado!');
      setTimeout(() => setSharedNotice(''), 2500);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        handleDownload();
      }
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
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Exportar imagem para Instagram Stories"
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
              if (info.offset.y > 110 || info.velocity.y > 500) {
                onClose();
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
                  <Instagram size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  Formato 9:16 · Stories (1080×1920)
                </span>
                <h2 className="modal-title">{title || 'Compartilhar Story'}</h2>
              </div>
              <m.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="circle-btn circle-btn-cream"
                onClick={onClose}
                aria-label="Fechar prévia do Story"
              >
                <X size={18} />
              </m.button>
            </div>

            {error && <div className="alert-banner">{error}</div>}

            <div className="story-preview-frame">
              {generating ? (
                <div className="story-preview-loading">
                  <Loader2 size={28} className="spin" />
                  <span>Gerando arte em alta resolução...</span>
                </div>
              ) : imageResult?.url ? (
                <img
                  src={imageResult.url}
                  alt="Prévia do Story do Instagram"
                  className="story-preview-img"
                />
              ) : null}
            </div>

            {sharedNotice && (
              <div className="info-banner" style={{ textAlign: 'center', fontWeight: 600 }}>
                <Check size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                {sharedNotice}
              </div>
            )}

            <div className="spread-detail-actions">
              {canNativeShare && (
                <m.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={generating || !imageResult}
                  onClick={handleNativeShare}
                >
                  <Share2 size={16} /> Compartilhar no Story
                </m.button>
              )}
              <m.button
                type="button"
                whileTap={{ scale: 0.97 }}
                className={canNativeShare ? 'btn-secondary' : 'btn-primary'}
                style={canNativeShare ? undefined : { flex: 1 }}
                disabled={generating || !imageResult}
                onClick={handleDownload}
              >
                <Download size={16} /> Baixar PNG
              </m.button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
