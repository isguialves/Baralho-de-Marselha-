import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import { useGyro } from '../context/GyroContext.jsx';
import { startCardAmbient, stopCardAmbient } from '../utils/immersive.js';
import { deckHasCardAudio, PRISM_COLORS_BY_ID } from '../data/decks/index.js';

const SUIT_MODAL_BG = {
  major: '#221B0F',
  wands: '#2C1412',
  cups: '#122636',
  swords: '#1A2430',
  coins: '#12281E',
  positiva: '#12281E',
  neutra: '#122636',
  desafio: '#2C1412',
  red: '#42100E',
  orange: '#401D0A',
  yellow: '#3A2B05',
  green: '#0B2F18',
  blue: '#0E2942',
  purple: '#26143E',
  pink: '#42112B',
  white: '#2A2C34',
  black: '#0D0E12',
};

export default function CardInspectModal({
  card,
  suit,
  reversed = false,
  allowFlipPreview = false,
  positionTitle,
  onClose,
  immersiveEnabled = true,
  onToggleImmersive,
  onPrev,
  onNext,
  navLabel = '',
}) {
  const {
    supported,
    needsPermission,
    active: gyroActive,
    denied,
    requestGyro,
    disableGyro,
  } = useGyro();
  const dragControls = useDragControls();
  const prevCardIdRef = useRef(null);
  const [previewReversed, setPreviewReversed] = useState(Boolean(reversed));

  useEffect(() => {
    setPreviewReversed(Boolean(reversed));
  }, [card?.id, reversed]);

  const isLenormandCard = Boolean(card && card.deckId === 'lenormand');
  const isPrismCard = Boolean(card && card.deckId === 'prism');
  const cardHasAudio = Boolean(card) && deckHasCardAudio(card.deckId || (card.isLiliferExclusive ? 'lilifer' : 'marselha'));
  const effectiveReversed = isLenormandCard || isPrismCard ? false : allowFlipPreview ? previewReversed : Boolean(reversed);
  const modalBg = card ? SUIT_MODAL_BG[card.suitId] || '#141B2D' : '#141B2D';
  const hasNav = Boolean(onPrev || onNext);

  useEffect(() => {
    const nextCardId = card?.id || null;
    if (!nextCardId || !cardHasAudio) {
      if (prevCardIdRef.current) {
        stopCardAmbient({ fadeMs: 280, onlyIfCardId: prevCardIdRef.current });
        prevCardIdRef.current = null;
      } else if (nextCardId && !cardHasAudio) {
        stopCardAmbient({ fadeMs: 180 });
      }
      return;
    }
    prevCardIdRef.current = nextCardId;
    if (!immersiveEnabled) {
      stopCardAmbient({ fadeMs: 180, onlyIfCardId: nextCardId });
    } else {
      startCardAmbient(nextCardId, true);
    }
  }, [card?.id, cardHasAudio, immersiveEnabled]);

  useEffect(
    () => () => {
      if (prevCardIdRef.current) {
        stopCardAmbient({ fadeMs: 220, onlyIfCardId: prevCardIdRef.current });
        prevCardIdRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (!card) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      } else if (e.key === 'ArrowLeft' && onPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, onClose, onPrev, onNext]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {card && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${card.pt} (${card.name})`}
        >
          <m.div
            className="modal-sheet"
            style={{
              background: modalBg,
              color: '#F4EFE4',
              border: '1px solid rgba(214, 174, 82, 0.28)',
              transition: 'background-color 0.35s ease',
            }}
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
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
              <div
                className="sheet-grabber"
                style={{ background: 'rgba(244, 239, 228, 0.36)' }}
              />
            </div>

            <div className="modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span
                  className="stage-pill"
                  style={{
                    background: card.hex,
                    color:
                      card.suitId === 'major' || card.suitId === 'white' || card.suitId === 'yellow'
                        ? '#17120A'
                        : '#FFFFFF',
                  }}
                >
                  {card.suitPt} · {card.element}
                </span>
                {effectiveReversed && (
                  <span className="reversed-pill">
                    <RotateCw size={10} /> Invertida
                  </span>
                )}
                {navLabel && (
                  <span className="stage-pill stage-pill-light">{navLabel}</span>
                )}
                {positionTitle && (
                  <span className="stage-pill stage-pill-dark">{positionTitle}</span>
                )}
              </div>
              <m.button
                type="button"
                className="circle-btn-white"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={18} />
              </m.button>
            </div>

            <div className="inspect-3d-stage">
              <div className={`inspect-card-nav-row ${hasNav ? 'has-arrows' : ''}`}>
                {hasNav && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    className="inspect-nav-arrow-btn"
                    onClick={onPrev}
                    disabled={!onPrev}
                    aria-label="Carta anterior"
                  >
                    <ChevronLeft size={20} />
                  </m.button>
                )}

                <div className="inspect-3d-card-wrap">
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={card.id}
                      initial={{ opacity: 0.35, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.25, scale: 0.94 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <HoloCard
                        card={card}
                        reversed={effectiveReversed}
                        interactive
                        drag3d
                      />
                    </m.div>
                  </AnimatePresence>
                </div>

                {hasNav && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    className="inspect-nav-arrow-btn"
                    onClick={onNext}
                    disabled={!onNext}
                    aria-label="Próxima carta"
                  >
                    <ChevronRight size={20} />
                  </m.button>
                )}
              </div>

              <p className="inspect-3d-hint">
                Arraste sobre a xilogravura ou incline o celular para o relevo dourado 3D
              </p>

              <div className="inspect-controls-row">
                {allowFlipPreview && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className={`gyro-pill-btn ${effectiveReversed ? 'is-active' : ''}`}
                    onClick={() => setPreviewReversed((v) => !v)}
                  >
                    <RotateCw size={15} />
                    <span>{effectiveReversed ? 'Ver posição normal' : 'Ver invertida'}</span>
                  </m.button>
                )}

                {supported && (needsPermission || gyroActive) && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className={`gyro-pill-btn ${gyroActive ? 'is-active' : ''}`}
                    onClick={gyroActive ? disableGyro : requestGyro}
                  >
                    <Compass size={15} />
                    <span>{gyroActive ? '3D Giroscópio ativo' : 'Ativar 3D'}</span>
                  </m.button>
                )}

                {onToggleImmersive && cardHasAudio && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className={`gyro-pill-btn inspect-mute-btn ${
                      immersiveEnabled ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      if (!immersiveEnabled && card?.id) {
                        startCardAmbient(card.id, true);
                      } else if (immersiveEnabled && card?.id) {
                        stopCardAmbient({ fadeMs: 180, onlyIfCardId: card.id });
                      }
                      onToggleImmersive();
                    }}
                    aria-pressed={!immersiveEnabled}
                    aria-label={immersiveEnabled ? 'Silenciar som da carta' : 'Ativar som da carta'}
                  >
                    {immersiveEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                    <span>{immersiveEnabled ? 'Som ativo' : 'Mudo'}</span>
                  </m.button>
                )}
              </div>

              {denied && (
                <p className="inspect-3d-hint" style={{ marginTop: 2 }}>
                  Permissão do sensor negada no Safari — você ainda pode girar a carta arrastando o dedo.
                </p>
              )}
            </div>

            <div className="detail-white-card" style={{ marginTop: 14 }}>
              <div style={{ marginBottom: 8 }}>
                <h2 className="modal-title">
                  {card.arcana === 'major' ? `${card.numeral} · ` : ''}
                  {card.pt}
                </h2>
                <div
                  style={{
                    color: 'var(--ink-muted)',
                    fontWeight: 600,
                    fontSize: 'var(--text-caption)',
                  }}
                >
                  {card.deckId === 'prism'
                    ? `${card.name} · Prism Oracle (Nicole Pivirotto)`
                    : card.deckId === 'lenormand'
                    ? `${card.name} · Baralho Cigano · Petit Lenormand (BnF · Domínio Público)`
                    : card.deckId === 'lilifer' || card.isLiliferExclusive
                    ? `${card.name} · The Lilifer Tarot (Marion Costentin)`
                    : `${card.name} · CBD Tarot (Yoav Ben-Dov · Conver 1760 · CC BY 3.0)`}
                </div>
              </div>

              {Array.isArray(card.keywords) && card.keywords.length > 0 && (
                <div className="tarot-keywords-row">
                  {card.keywords.map((kw) => (
                    <span key={kw} className="tarot-keyword-chip">
                      {kw}
                    </span>
                  ))}
                </div>
              )}

              {card.deckId === 'prism' && (() => {
                const colorObj = PRISM_COLORS_BY_ID[card.colorId] || suit;
                if (!colorObj?.meaning) return null;
                return (
                  <div className="lilifer-meta-box">
                    <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                      ENERGIA DA COR · {String(colorObj.pt || card.colorPt || '').toUpperCase()}
                    </span>
                    <p className="breakdown-color-note" style={{ margin: '0 0 8px' }}>
                      {colorObj.meaning}
                    </p>
                    {colorObj.inReading && (
                      <p className="breakdown-color-note" style={{ margin: 0, opacity: 0.92 }}>
                        <strong>Na leitura:</strong> {colorObj.inReading}
                      </p>
                    )}
                  </div>
                );
              })()}

              {card.deckId === 'lenormand' && (
                <div className="lilifer-meta-box">
                  <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                    PETIT LENORMAND · CORRESPONDÊNCIA &amp; POLARIDADE
                  </span>
                  <div className="lilifer-corresp-grid">
                    <span><strong>Carta:</strong> Nº {String(card.number).padStart(2, '0')} de 36</span>
                    {card.playingCard && (
                      <span><strong>Baralho comum:</strong> {card.playingCardShort} · {card.playingCard}</span>
                    )}
                    {card.polarityLabel && (
                      <span><strong>Polaridade:</strong> {card.polarityLabel}</span>
                    )}
                    {card.element && (
                      <span><strong>Naipe:</strong> {card.element}</span>
                    )}
                  </div>
                </div>
              )}

              {(card.affirmation ||
                card.planet ||
                card.stones ||
                card.herbs ||
                card.liliferAspect ||
                (card.deckId === 'lilifer' && card.liliferElement)) && (
                <div className="lilifer-meta-box">
                  <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                    {card.affirmation
                      ? 'MANUAL LILIFER · AFIRMAÇÃO & CORRESPONDÊNCIAS'
                      : 'MANUAL LILIFER · ELEMENTO & PRINCÍPIO'}
                  </span>
                  {card.affirmation && (
                    <p className="lilifer-affirmation">“{card.affirmation}”</p>
                  )}
                  <div className="lilifer-corresp-grid">
                    {card.liliferElement && (
                      <span><strong>Elemento:</strong> {card.liliferElement}</span>
                    )}
                    {card.liliferAspect && (
                      <span><strong>Aspecto:</strong> {card.liliferAspect}</span>
                    )}
                    {card.planet && (
                      <span><strong>Planeta:</strong> {card.planet}</span>
                    )}
                    {card.zodiac && (
                      <span><strong>Signo:</strong> {card.zodiac}</span>
                    )}
                    {card.stones && (
                      <span><strong>Pedras:</strong> {card.stones}</span>
                    )}
                    {card.herbs && (
                      <span><strong>Ervas:</strong> {card.herbs}</span>
                    )}
                  </div>
                </div>
              )}

              {(() => {
                const uprightBlock = (
                  <div
                    key="meaning-upright"
                    className={`tarot-meaning-block ${
                      !effectiveReversed ? 'is-highlighted' : ''
                    }`}
                  >
                    <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                      Significado (Posição Normal)
                    </span>
                    <p className="breakdown-text" style={{ margin: 0 }}>
                      {card.meaning}
                    </p>
                  </div>
                );
                const reversedBlock = card.reversedMeaning ? (
                  <div
                    key="meaning-reversed"
                    className={`tarot-meaning-block ${
                      effectiveReversed ? 'is-reversed-active' : ''
                    }`}
                  >
                    <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                      {card.noReversalEnergy
                        ? 'Energia Inalterada (Direita ou Invertida)'
                        : 'Leitura Invertida (Opcional)'}
                    </span>
                    <p className="breakdown-text" style={{ margin: 0 }}>
                      {card.reversedMeaning}
                    </p>
                  </div>
                ) : null;
                return effectiveReversed && reversedBlock
                  ? [reversedBlock, uprightBlock]
                  : [uprightBlock, reversedBlock];
              })()}

              {card.advice && (
                <div className="tarot-advice-box">
                  <strong>Pergunta reflexiva:</strong> {card.advice}
                </div>
              )}

              {card.symbolism && (
                <p className="tarot-symbolism-note">
                  <strong>
                    {card.deckId === 'prism'
                      ? 'Simbolismo da cor:'
                      : card.deckId === 'lenormand'
                      ? 'Simbolismo Lenormand:'
                      : card.deckId === 'lilifer' || card.isLiliferExclusive
                      ? 'Simbolismo do manual Lilifer:'
                      : 'Xilogravura de Marselha:'}
                  </strong>{' '}
                  {card.symbolism}
                </p>
              )}

              {suit && (
                <>
                  <span className="section-eyebrow" style={{ marginTop: 14 }}>
                    Família: {suit.pt} ({suit.element})
                  </span>
                  <p className="breakdown-color-note">{suit.meaning}</p>
                </>
              )}

              {hasNav ? (
                <div className="inspect-footer-nav">
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className="btn-secondary inspect-footer-step"
                    onClick={onPrev}
                    disabled={!onPrev}
                    aria-label="Ir para carta anterior"
                  >
                    <ChevronLeft size={16} />
                    <span>Anterior</span>
                  </m.button>
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className="btn-primary inspect-footer-close"
                    onClick={onClose}
                  >
                    Fechar
                  </m.button>
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className="btn-secondary inspect-footer-step"
                    onClick={onNext}
                    disabled={!onNext}
                    aria-label="Ir para próxima carta"
                  >
                    <span>Próxima</span>
                    <ChevronRight size={16} />
                  </m.button>
                </div>
              ) : (
                <m.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary"
                  style={{ width: '100%', marginTop: 18 }}
                  onClick={onClose}
                >
                  Fechar lâmina
                </m.button>
              )}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
