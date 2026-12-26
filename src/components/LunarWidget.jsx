import React, { useMemo } from 'react';
import { m } from 'motion/react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { getLunarInfo } from '../utils/lunar.js';

function MoonPhaseGlyph({ phaseId, size = 32 }) {
  // Clean geometric moon phase SVG
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
      <defs>
        <radialGradient id="moon-glow" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF8DC" />
          <stop offset="100%" stopColor="#E6C36B" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="14" fill="rgba(255, 255, 255, 0.08)" stroke="rgba(255,248,220,0.45)" strokeWidth="1.5" />
      {phaseId === 'full-moon' && <circle cx="18" cy="18" r="13.2" fill="url(#moon-glow)" />}
      {phaseId === 'new-moon' && (
        <circle cx="18" cy="18" r="13.2" fill="#181822" stroke="rgba(255,248,220,0.65)" strokeWidth="1.5" />
      )}
      {phaseId === 'first-quarter' && (
        <path d="M18 4.8 A13.2 13.2 0 0 1 18 31.2 Z" fill="url(#moon-glow)" />
      )}
      {phaseId === 'last-quarter' && (
        <path d="M18 4.8 A13.2 13.2 0 0 0 18 31.2 Z" fill="url(#moon-glow)" />
      )}
      {phaseId === 'waxing-crescent' && (
        <path d="M18 4.8 A13.2 13.2 0 0 1 18 31.2 A8 13.2 0 0 0 18 4.8 Z" fill="url(#moon-glow)" />
      )}
      {phaseId === 'waning-crescent' && (
        <path d="M18 4.8 A13.2 13.2 0 0 0 18 31.2 A8 13.2 0 0 1 18 4.8 Z" fill="url(#moon-glow)" />
      )}
      {phaseId === 'waxing-gibbous' && (
        <path d="M18 4.8 A13.2 13.2 0 0 1 18 31.2 A6.5 13.2 0 0 1 18 4.8 Z" fill="url(#moon-glow)" />
      )}
      {phaseId === 'waning-gibbous' && (
        <path d="M18 4.8 A13.2 13.2 0 0 0 18 31.2 A6.5 13.2 0 0 0 18 4.8 Z" fill="url(#moon-glow)" />
      )}
    </svg>
  );
}

export default function LunarWidget({ onSelectLunarSpread, compactWhenInactive = true }) {
  const lunar = useMemo(() => getLunarInfo(new Date()), []);
  const targetSpreadId = lunar.recommendedSpreadId || lunar.nextEvent.spreadId;
  const isLunarWindow = Boolean(lunar.recommendedSpreadId);

  if (!isLunarWindow && compactWhenInactive) {
    return (
      <div className="lunar-compact-bar" aria-label="Calendário lunar">
        <div className="lunar-compact-left">
          <span className="lunar-compact-glyph" aria-hidden="true">
            <MoonPhaseGlyph phaseId={lunar.phaseId} size={24} />
          </span>
          <div className="lunar-compact-text">
            <span className="lunar-compact-phase">{lunar.namePt}</span>
            <span className="lunar-compact-next">
              Próxima {lunar.nextEvent.labelPt} em <strong>{lunar.nextEvent.daysUntil}</strong>{' '}
              {lunar.nextEvent.daysUntil === 1 ? 'dia' : 'dias'}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="lunar-compact-btn"
          onClick={() => onSelectLunarSpread(targetSpreadId, lunar)}
        >
          <span>Ver leitura lunar</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    );
  }

  return (
    <div className={`lunar-card ${isLunarWindow ? 'is-lunar-window' : ''}`}>
      <div className="lunar-card-top">
        <div className="lunar-glyph-wrap">
          <MoonPhaseGlyph phaseId={lunar.phaseId} />
        </div>
        <div className="lunar-card-meta">
          <div className="lunar-card-title-row">
            <span className="lunar-phase-name">{lunar.namePt}</span>
            <span className="lunar-illum-pill">{lunar.illumination}% iluminada</span>
          </div>
          <p className="lunar-guidance">{lunar.guidancePt}</p>
        </div>
      </div>

      <div className="lunar-card-footer">
        <span className="lunar-countdown">
          {isLunarWindow ? (
            <>
              <Sparkles size={13} /> Janela lunar ativa · ideal para hoje
            </>
          ) : (
            <>
              {lunar.nextEvent.labelPt} em <strong>{lunar.nextEvent.daysUntil}</strong>{' '}
              {lunar.nextEvent.daysUntil === 1 ? 'dia' : 'dias'}
            </>
          )}
        </span>

        <m.button
          type="button"
          whileTap={{ scale: 0.96 }}
          className="lunar-cta-btn"
          onClick={() => onSelectLunarSpread(targetSpreadId)}
        >
          {isLunarWindow
            ? `Fazer ${lunar.recommendedSpreadLabel}`
            : targetSpreadId === 'full-moon'
            ? 'Leitura da Lua Cheia'
            : 'Leitura da Lua Nova'}
          <ArrowUpRight size={14} />
        </m.button>
      </div>
    </div>
  );
}
