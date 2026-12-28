import React from 'react';
import { m } from 'motion/react';
import { ArrowUpRight, Instagram, RotateCw, Sparkles } from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import KineticButton from './KineticButton.jsx';

export default function DailyCardWidget({
  dailyCard,
  dailyCardReversed = false,
  dailyDeckMode = 'tarot',
  onChangeDailyDeckMode,
  onDrawDaily,
  onInspectDaily,
  onShareDailyStory,
}) {
  const isLenormandMode = dailyDeckMode === 'lenormand';
  const hasAudio = dailyCard && dailyCard.deckId !== 'lenormand' && dailyCard.deckId !== 'lilifer';

  const modeSwitcher = onChangeDailyDeckMode ? (
    <div
      className="ed-segmented daily-mode-switcher"
      role="tablist"
      aria-label="Tipo de carta do dia"
      style={{ maxWidth: 260, marginBottom: 10 }}
    >
      <button
        type="button"
        role="tab"
        aria-selected={!isLenormandMode}
        className={`ed-segmented-btn ${!isLenormandMode ? 'active' : ''}`}
        onClick={() => onChangeDailyDeckMode('tarot')}
      >
        {!isLenormandMode && <span className="ed-segmented-thumb" />}
        Tarot
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={isLenormandMode}
        className={`ed-segmented-btn ${isLenormandMode ? 'active' : ''}`}
        onClick={() => onChangeDailyDeckMode('lenormand')}
      >
        {isLenormandMode && <span className="ed-segmented-thumb" />}
        Baralho Cigano
      </button>
    </div>
  ) : null;

  if (!dailyCard) {
    return (
      <div className="daily-card-box">
        <div className="daily-card-back-thumb" aria-hidden="true">
          <div
            className="prism-card-back"
            style={
              isLenormandMode
                ? {
                    backgroundColor: '#e8e6df',
                    backgroundImage: "url('/cards/lenormand/back.webp?v=len1')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          >
            <span className="prism-card-back-number" style={{ fontSize: '1.25rem' }}>
              ✦
            </span>
          </div>
        </div>

        <div className="daily-card-content">
          {modeSwitcher}
          <span className="section-eyebrow" style={{ marginBottom: 4 }}>
            {isLenormandMode ? '00 // ATALHO DO DIA · PETIT LENORMAND' : '00 // ATALHO DO DIA'}
          </span>
          <h2 className="daily-card-title">
            {isLenormandMode ? 'Carta Cigana do Dia' : 'Lâmina do Dia'}
          </h2>
          <p className="daily-card-desc">
            {isLenormandMode
              ? 'Puxe 1 das 36 cartas do Petit Lenormand para uma orientação prática e objetiva do seu dia.'
              : 'Puxe 1 carta do Tarot para inspirar o seu dia. Depois toque nela para girar em 3D e explorar o significado.'}
          </p>
          <div className="daily-card-actions">
            <KineticButton
              variant="primary"
              size="sm"
              icon={<Sparkles size={14} />}
              trailingIcon={<ArrowUpRight size={14} />}
              onClick={() => onDrawDaily?.(dailyDeckMode)}
            >
              {isLenormandMode ? 'Tirar Carta Cigana' : 'Tirar Lâmina do Dia'}
            </KineticButton>
          </div>
        </div>
      </div>
    );
  }

  const activeMeaning =
    dailyCardReversed && dailyCard.reversedMeaning
      ? dailyCard.reversedMeaning
      : dailyCard.meaning;

  return (
    <div className="daily-card-box is-revealed">
      <m.button
        type="button"
        whileTap={{ scale: 0.96 }}
        className="daily-card-holo-thumb"
        onClick={() => onInspectDaily(dailyCard, dailyCardReversed)}
        aria-label={`Ver ${dailyCard.pt} em 3D`}
      >
        <HoloCard card={dailyCard} reversed={dailyCardReversed} compact />
      </m.button>

      <div className="daily-card-content">
        {modeSwitcher}
        <div className="daily-card-eyebrow-row">
          <span className="section-eyebrow" style={{ marginBottom: 0 }}>
            {isLenormandMode ? '00 // CARTA CIGANA DO DIA' : '00 // LÂMINA DO DIA'}
          </span>
          <span className="color-chip" style={{ padding: '3px 9px 3px 7px', fontSize: '0.7rem' }}>
            <span className="color-dot" style={{ background: dailyCard.hex }} />
            {dailyCard.suitPt}
          </span>
          {dailyCardReversed && (
            <span className="reversed-pill">
              <RotateCw size={10} /> Invertida
            </span>
          )}
        </div>

        <h2 className="daily-card-title">{dailyCard.pt}</h2>
        <p className="daily-card-desc is-clamped">{activeMeaning}</p>

        <div className="daily-card-actions">
          <KineticButton
            variant="primary"
            size="sm"
            icon={<Instagram size={14} />}
            onClick={() => onShareDailyStory(dailyCard, dailyCardReversed)}
          >
            Postar Story
          </KineticButton>
          <KineticButton
            variant="secondary"
            size="sm"
            trailingIcon={<ArrowUpRight size={14} />}
            onClick={() => onInspectDaily(dailyCard, dailyCardReversed)}
          >
            {hasAudio ? 'Ver 3D e som' : 'Ver em 3D'}
          </KineticButton>
        </div>
      </div>
    </div>
  );
}
