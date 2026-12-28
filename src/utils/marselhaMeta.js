// Metadados tradicionais do Tarot de Marselha (CBD / Nicolas Conver 1760):
// 1. Direção dos olhares (Escola de Marselha: Esquerda = passado, Frente = presente, Direita = futuro)
// 2. Tendência Sim / Talvez / Não por significado + atalho por naipe/energia

export const CARD_GAZE_MAP = {
  // 22 Arcanos Maiores (CBD Tarot de Marseille · Nicolas Conver 1760)
  m00: 'right', // O Louco caminha e olha para a direita
  m01: 'left',  // O Mago olha para a esquerda
  m02: 'left',  // A Papisa olha para a esquerda
  m03: 'left',  // A Imperatriz olha para a esquerda
  m04: 'left',  // O Imperador olha para a esquerda (perfil)
  m05: 'right', // O Papa olha para a direita
  m06: 'front', // O Enamorado no centro entre dois olhares
  m07: 'left',  // O Carro (condutor olha sutilmente à esquerda)
  m08: 'front', // A Justiça olha de frente
  m09: 'left',  // O Eremita olha para a esquerda (lanterna)
  m10: 'front', // A Roda da Fortuna (eixo central)
  m11: 'left',  // A Força olha para a esquerda
  m12: 'front', // O Pendurado olha de frente
  m13: 'right', // Arcano XIII (A Morte) avança e olha para a direita
  m14: 'left',  // A Temperança olha para a esquerda
  m15: 'front', // O Diabo olha de frente
  m16: 'front', // A Casa de Deus (queda vertical)
  m17: 'left',  // A Estrela olha para a esquerda
  m18: 'front', // A Lua (eixo simétrico)
  m19: 'front', // O Sol olha de frente
  m20: 'front', // O Julgamento (anjo frontal)
  m21: 'left',  // O Mundo olha para a esquerda

  // 16 Cartas da Corte (CBD Conver 1760)
  b11: 'left', b12: 'right', b13: 'right', b14: 'left',
  c11: 'left', c12: 'right', c13: 'left',  c14: 'left',
  e11: 'right', e12: 'right', e13: 'left', e14: 'front',
  d11: 'left', d12: 'left',  d13: 'left',  d14: 'left',
};

export function getCardGaze(card, reversed = false) {
  if (!card) return { dir: 'none', arrow: '·', label: 'Sem olhar' };
  const raw = CARD_GAZE_MAP[card.id] || 'none';
  if (raw === 'none') {
    return { dir: 'none', arrow: '◇', label: 'Simbólica (sem figura)' };
  }
  let dir = raw;
  if (reversed) {
    if (raw === 'left') dir = 'right';
    else if (raw === 'right') dir = 'left';
  }
  if (dir === 'left') {
    return { dir: 'left', arrow: '←', label: 'Olha à esquerda (passado)' };
  }
  if (dir === 'right') {
    return { dir: 'right', arrow: '→', label: 'Olha à direita (futuro)' };
  }
  return { dir: 'front', arrow: '●', label: 'Olha de frente (presente)' };
}

export function analyzeGazeDialogue(slots = []) {
  const valid = slots
    .map((s, idx) => ({ ...s, idx, gaze: getCardGaze(s?.card, Boolean(s?.reversed)) }))
    .filter((s) => s.card);

  const pairs = [];
  for (let i = 0; i < valid.length - 1; i += 1) {
    const a = valid[i];
    const b = valid[i + 1];
    const da = a.gaze.dir;
    const db = b.gaze.dir;

    if (da === 'right' && db === 'left') {
      pairs.push({
        type: 'encounter',
        title: `${a.card.pt} → ← ${b.card.pt}`,
        text: 'Olhares se encontram diretamente: forte diálogo, acordo ou confronto decisivo entre essas duas posições.',
      });
    } else if (da === 'left' && db === 'right') {
      pairs.push({
        type: 'apart',
        title: `${a.card.pt} ← → ${b.card.pt}`,
        text: 'De costas uma para a outra: indica afastamento, divergência ou mudança de foco entre as duas fases.',
      });
    } else if (da === 'right' && db === 'right') {
      pairs.push({
        type: 'flow-forward',
        title: `${a.card.pt} → → ${b.card.pt}`,
        text: 'Ambas olham adiante: fluxo contínuo em direção ao futuro e abertura para o próximo passo.',
      });
    } else if (da === 'left' && db === 'left') {
      pairs.push({
        type: 'flow-back',
        title: `${a.card.pt} ← ← ${b.card.pt}`,
        text: 'Ambas olham para trás: convite para revisar raízes, aprendizados ou pendências recentes antes de avançar.',
      });
    } else if (da === 'front' || db === 'front') {
      const frontCard = da === 'front' ? a : b;
      pairs.push({
        type: 'present',
        title: `${frontCard.card.pt} ● (olhar frontal)`,
        text: 'Encara você diretamente: pede presença imediata, responsabilidade e decisão consciente agora.',
      });
    }
  }

  return pairs;
}

// Tendência base por significado (não é tabela rígida; usada como ponto de partida reflexivo)
const MAJOR_YES_NO = {
  m00: 'maybe', // O Louco — abertura livre, depende do salto
  m01: 'yes',   // O Mago — iniciativa, recursos prontos
  m02: 'maybe', // A Papisa — aguardar, observar em silêncio
  m03: 'yes',   // A Imperatriz — fertilidade, criação
  m04: 'yes',   // O Imperador — estrutura, firmeza
  m05: 'maybe', // O Papa — conselho, tradição, ponderar
  m06: 'maybe', // O Enamorado — escolha em aberto
  m07: 'yes',   // O Carro — avanço e conquista
  m08: 'maybe', // A Justiça — equilíbrio, depende dos fatos
  m09: 'maybe', // O Eremita — pausa, prudência, tempo
  m10: 'yes',   // A Roda da Fortuna — movimento favorável de ciclo
  m11: 'yes',   // A Força — domínio e coragem
  m12: 'no',    // O Pendurado — bloqueio ou espera forçada
  m13: 'no',    // A Morte — encerramento / ruptura necessária
  m14: 'maybe', // A Temperança — ajuste gradual, sem pressa
  m15: 'no',    // O Diabo — apego, risco de ilusão ou vínculo pesado
  m16: 'no',    // A Casa de Deus — ruptura súbita / alerta
  m17: 'yes',   // A Estrela — esperança, fluxo e clareza
  m18: 'no',    // A Lua — névoa, dúvida ou informações ocultas
  m19: 'yes',   // O Sol — sim radiante, clareza e alegria
  m20: 'yes',   // O Julgamento — chamado claro e renovação
  m21: 'yes',   // O Mundo — realização e fechamento pleno
};

export const SUIT_YES_NO_SHORTCUT = {
  cups: {
    verdict: 'yes',
    label: 'Sim fluido (Copas · Água)',
    detail: 'Atalho por naipe: Copas favorece receptividade, acordo e fluxo emocional.',
  },
  coins: {
    verdict: 'yes',
    label: 'Sim com esforço (Ouros · Terra)',
    detail: 'Atalho por naipe: Ouros tende a sim, mas exige constância e passos concretos.',
  },
  wands: {
    verdict: 'maybe',
    label: 'Talvez — depende de ação (Paus · Fogo)',
    detail: 'Atalho por naipe: Paus aponta potencial vivo que só se confirma com iniciativa.',
  },
  swords: {
    verdict: 'no',
    label: 'Não ou resistência (Espadas · Ar)',
    detail: 'Atalho por naipe: Espadas sinaliza corte, atrito mental ou necessidade de rever o plano.',
  },
  major: {
    verdict: 'maybe',
    label: 'Fatores maiores em jogo (Arcanos Maiores)',
    detail: 'Atalho por naipe: Arcanos Maiores indicam forças de ciclo que vão além do controle imediato.',
  },
};

function getCardMeaningTendency(card, reversed = false) {
  if (!card) return 'maybe';
  let base = 'maybe';

  if (card.arcana === 'major') {
    base = MAJOR_YES_NO[card.id] || 'maybe';
  } else {
    const n = Number(card.number) || 0;
    if (card.suitId === 'swords') {
      base = n === 1 || n === 6 ? 'maybe' : 'no';
    } else if (card.suitId === 'cups') {
      base = n === 5 || n === 8 ? 'no' : n === 4 || n === 7 ? 'maybe' : 'yes';
    } else if (card.suitId === 'coins') {
      base = n === 5 ? 'no' : n === 2 || n === 4 || n === 7 ? 'maybe' : 'yes';
    } else if (card.suitId === 'wands') {
      base = n === 5 || n === 9 || n === 10 ? 'no' : n === 2 || n === 7 ? 'maybe' : 'yes';
    }
  }

  if (reversed) {
    if (base === 'yes') return 'maybe';
    if (base === 'maybe') return 'no';
  }
  return base;
}

export function evaluateYesNoReading(slots = []) {
  const valid = slots.filter((s) => s && s.card);
  if (valid.length === 0) return null;

  const perCard = valid.map((slot) => {
    const meaningVerdict = getCardMeaningTendency(slot.card, Boolean(slot.reversed));
    const suitShortcut = SUIT_YES_NO_SHORTCUT[slot.card.suitId] || SUIT_YES_NO_SHORTCUT.major;
    return {
      card: slot.card,
      reversed: Boolean(slot.reversed),
      meaningVerdict,
      suitShortcut,
    };
  });

  const counts = { yes: 0, maybe: 0, no: 0 };
  perCard.forEach((item) => {
    counts[item.meaningVerdict] += 1;
  });

  let finalVerdict = 'maybe';
  if (counts.yes > counts.no && counts.yes >= counts.maybe) {
    finalVerdict = 'yes';
  } else if (counts.no > counts.yes && counts.no >= counts.maybe) {
    finalVerdict = 'no';
  } else if (counts.yes === counts.no) {
    finalVerdict = 'maybe';
  }

  const labelMap = {
    yes: {
      title: 'Tendência: SIM',
      tone: 'yes',
      summary:
        valid.length === 1
          ? 'A lâmina aponta abertura, movimento ou condições favoráveis para a sua pergunta.'
          : `Maioria favorável (${counts.yes} Sim · ${counts.maybe} Talvez · ${counts.no} Não): o cenário tende a abrir caminho.`,
    },
    maybe: {
      title: 'Tendência: TALVEZ / DEPENDE',
      tone: 'maybe',
      summary:
        valid.length === 1
          ? 'A lâmina pede pausa, mais informações ou um ajuste antes de uma resposta definitiva.'
          : `Cenário dividido ou em maturação (${counts.yes} Sim · ${counts.maybe} Talvez · ${counts.no} Não): observe o contexto antes de decidir.`,
    },
    no: {
      title: 'Tendência: NÃO',
      tone: 'no',
      summary:
        valid.length === 1
          ? 'A lâmina sinaliza bloqueio, alerta ou momento pouco favorável — vale reconsiderar.'
          : `Maioria de cautela ou bloqueio (${counts.yes} Sim · ${counts.maybe} Talvez · ${counts.no} Não): o momento pede freio ou mudança de rota.`,
    },
  };

  return {
    verdict: finalVerdict,
    ...labelMap[finalVerdict],
    counts,
    perCard,
  };
}
