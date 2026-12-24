import React from 'react';
import { m } from 'motion/react';
import { ArrowUpRight, Instagram, RotateCw, Sparkles } from 'lucide-react';
import HoloCard from './HoloCard.jsx';
import KineticButton from './KineticButton.jsx';

export default function DailyCardWidget({
  dailyCard,
  dailyCardReversed = false,
  onDrawDaily,
  onInspectDaily,
  onShareDailyStory,
}) {
  if (!dailyCard) {
    return (
      <div className="daily-card-box">
        <div className="daily-card-back-thumb" aria-hidden="true">
          <div className="prism-card-back">
            <span className="prism-card-back-number" style={{ fontSize: '1.25rem' }}>
              ✦
            </span>
          </div>
        </div>

        <div className="daily-card-content">
          <span className="section-eyebrow" style={{ marginBottom: 4 }}>
            00 // ATALHO DO DIA
          </span>
          <h2 className="daily-card-title">Lâmina do Dia</h2>
          <p className="daily-card-desc">
            Puxe 1 carta das 78 xilogravuras de Marselha para inspirar o seu dia. Depois toque nela para girar em 3D e ouvir o som.
          </p>
          <div className="daily-card-actions">
            <KineticButton
              variant="primary"
              size="sm"
              icon={<Sparkles size={14} />}
              trailingIcon={<ArrowUpRight size={14} />}
              onClick={onDrawDaily}
            >
              Tirar Lâmina do Dia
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
        aria-label={`Ver ${dailyCard.pt} em 3D e ouvir o som`}
      >
        <HoloCard card={dailyCard} reversed={dailyCardReversed} compact />
      </m.button>

      <div className="daily-card-content">
        <div className="daily-card-eyebrow-row">
          <span className="section-eyebrow" style={{ marginBottom: 0 }}>
            00 // LÂMINA DO DIA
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
            Ver 3D e som
          </KineticButton>
        </div>
      </div>
    </div>
  );
}
