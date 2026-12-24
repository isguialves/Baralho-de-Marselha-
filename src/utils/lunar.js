// Astronomical lunar phase calculation (synodic cycle)
const SYNODIC_MONTH = 29.53058867;
// Known New Moon reference: January 6, 2000 18:14 UTC
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export function getLunarInfo(date = new Date()) {
  const diffDays = (date.getTime() - KNOWN_NEW_MOON_MS) / (1000 * 60 * 60 * 24);
  const ageDays = ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const fraction = ageDays / SYNODIC_MONTH; // 0 = New Moon, 0.5 = Full Moon
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);

  let phaseId = 'waxing-crescent';
  let namePt = 'Lua Crescente';
  let guidancePt = 'Momento propício para cultivar intenções e dar passos práticos com constância.';

  if (ageDays < 1.85 || ageDays >= SYNODIC_MONTH - 1.85) {
    phaseId = 'new-moon';
    namePt = 'Lua Nova';
    guidancePt = 'Janela fértil para iniciar um ciclo e consultar a Cruz Simples sobre novas metas.';
  } else if (ageDays < 5.54) {
    phaseId = 'waxing-crescent';
    namePt = 'Lua Crescente';
    guidancePt = 'A energia começa a ganhar forma — cultive seus planos com paciência.';
  } else if (ageDays < 9.23) {
    phaseId = 'first-quarter';
    namePt = 'Quarto Crescente';
    guidancePt = 'Hora de agir, fazer escolhas claras e superar as primeiras resistências.';
  } else if (ageDays < 12.92) {
    phaseId = 'waxing-gibbous';
    namePt = 'Gibosa Crescente';
    guidancePt = 'Refine detalhes e ajuste o rumo antes da culminação da Lua Cheia.';
  } else if (ageDays < 16.61) {
    phaseId = 'full-moon';
    namePt = 'Lua Cheia';
    guidancePt = 'Ápice de luz e clareza — ótimo momento para uma Cruz Celta ou reflexão de ciclo.';
  } else if (ageDays < 20.3) {
    phaseId = 'waning-gibbous';
    namePt = 'Gibosa Minguante';
    guidancePt = 'Compartilhe aprendizados, agradeça e integre o que foi revelado.';
  } else if (ageDays < 23.99) {
    phaseId = 'last-quarter';
    namePt = 'Quarto Minguante';
    guidancePt = 'Desapegue de excessos e abra espaço interno para o próximo ciclo.';
  } else {
    phaseId = 'waning-crescent';
    namePt = 'Lua Minguante';
    guidancePt = 'Recolhimento, descanso e escuta intuitiva antes da próxima Lua Nova.';
  }

  const fullMoonDay = SYNODIC_MONTH / 2;
  const distToNew = Math.min(ageDays, SYNODIC_MONTH - ageDays);
  const distToFull = Math.abs(ageDays - fullMoonDay);

  let recommendedSpreadId = null;
  let recommendedSpreadLabel = null;
  if (distToNew <= 1.85) {
    recommendedSpreadId = 'cruz-simples';
    recommendedSpreadLabel = 'Cruz Simples de Lua Nova';
  } else if (distToFull <= 1.85) {
    recommendedSpreadId = 'passado-presente-futuro';
    recommendedSpreadLabel = 'Leitura da Lua Cheia';
  }

  const daysToNextNew = Math.max(1, Math.round(SYNODIC_MONTH - ageDays));
  const daysToNextFull = Math.max(
    1,
    Math.round(ageDays < fullMoonDay ? fullMoonDay - ageDays : SYNODIC_MONTH - ageDays + fullMoonDay)
  );

  const nextEvent =
    daysToNextFull < daysToNextNew
      ? { type: 'full-moon', labelPt: 'Lua Cheia', daysUntil: daysToNextFull, spreadId: 'passado-presente-futuro' }
      : { type: 'new-moon', labelPt: 'Lua Nova', daysUntil: daysToNextNew, spreadId: 'cruz-simples' };

  return {
    phaseId,
    namePt,
    illumination,
    ageDays,
    fraction,
    guidancePt,
    recommendedSpreadId,
    recommendedSpreadLabel,
    nextEvent,
  };
}
