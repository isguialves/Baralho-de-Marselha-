// Lâmina — Tarot de Marselha Study Engine
// Generates Duolingo-style exercises from the 78 Tarot de Marselha (CBD / Conver 1760) cards, 5 families & 6 classical spreads.

import { CARDS, SUITS } from '../data/deckData.js';
import {
  DECK_BADGE_META,
  DECK_CATALOG,
  DECK_LIST,
  PRISM_COLORS,
  buildDeckCards,
  getCompatibleDeckIdsForSpread,
} from '../data/decks/index.js';
import { SPREADS } from '../data/spreads.js';
import { cryptoRandomFloat } from './cryptoRandom.js';

export const STUDY_MODULES = [
  {
    id: 'suits',
    index: '01',
    stepHint: 'Passo 1',
    title: 'Arcanos & 4 Naipes',
    subtitle: 'Elementos, arquétipos e o papel dos Maiores, Paus, Copas, Espadas e Ouros',
    accentHex: '#C99B3B',
  },
  {
    id: 'majors',
    index: '02',
    stepHint: 'Passo 2',
    title: '22 Arcanos Maiores',
    subtitle: 'Reconheça as xilogravuras históricas em 3D, números e grandes lições',
    accentHex: '#B8332A',
  },
  {
    id: 'minors',
    index: '03',
    stepHint: 'Passo 3',
    title: '56 Arcanos Menores',
    subtitle: 'Domine a jornada do Ás ao 10 e as 4 figuras da Corte em cada naipe',
    accentHex: '#22577A',
  },
  {
    id: 'spreads',
    index: '04',
    stepHint: 'Passo 4',
    title: 'Tiragens & Prática',
    subtitle: 'Quando usar cada tiragem clássica e como ler situações reais e invertidas',
    accentHex: '#2B6E4F',
  },
];

const MAJOR_CARDS = CARDS.filter((c) => c.arcana === 'major');
const MINOR_CARDS = CARDS.filter((c) => c.arcana === 'minor');

const SUIT_TRAITS = {
  major: {
    elementLabel: 'Éter · Arquétipos universais',
    domain: 'Grandes etapas de vida, viradas estruturais e aprendizados profundos',
    dominant: 'Sinaliza decisões e ciclos estruturais que vão além de detalhes passageiros',
    shortArchetype: 'Grandes ciclos · Arquétipos',
  },
  wands: {
    elementLabel: 'Fogo · Vontade e criação',
    domain: 'Projetos, iniciativa, trabalho criativo, paixão e coragem de agir',
    dominant: 'Indica energia aquecida e impulso criativo pedindo foco para não se esgotar',
    shortArchetype: 'Fogo · Ação e vontade',
  },
  cups: {
    elementLabel: 'Água · Afeto e intuição',
    domain: 'Emoções, relacionamentos, empatia, sonhos e receptividade',
    dominant: 'Coloca o coração e os vínculos no centro da resposta, pedindo escuta emocional',
    shortArchetype: 'Água · Emoções e vínculos',
  },
  swords: {
    elementLabel: 'Ar · Mente e discernimento',
    domain: 'Pensamento, verdade, comunicação, escolhas lúcidas e limites',
    dominant: 'Sinaliza análise, conversas decisivas e corte de ilusões ou excesso mental',
    shortArchetype: 'Ar · Clareza e limites',
  },
  coins: {
    elementLabel: 'Terra · Matéria e realização',
    domain: 'Finanças, corpo, saúde, ofício, rotina e resultados concretos',
    dominant: 'Pede passos práticos, constância e cuidado paciente com recursos materiais',
    shortArchetype: 'Terra · Raiz e matéria',
  },
};

const PRACTICE_SCENARIOS = [
  {
    id: 'practice:sc-ppf',
    prompt: 'Você quer entender de onde veio uma situação, o que está vivo agora e qual é a tendência natural se nada mudar.',
    question: 'Qual tiragem clássica é a mais indicada?',
    correctSpreadId: 'passado-presente-futuro',
    explanation: 'Passado, Presente & Futuro (3 cartas em linha) mostra exatamente a linha do tempo em movimento.',
  },
  {
    id: 'practice:sc-decision',
    prompt: 'Você recebeu duas propostas diferentes e quer comparar o processo e a tendência de cada opção antes de decidir.',
    question: 'Qual tiragem foi estruturada para comparar dois caminhos?',
    correctSpreadId: 'decisao-a-b',
    explanation: 'Decisão A vs B (5 cartas) coloca a essência da escolha no topo e compara processo e tendência de cada lado.',
  },
  {
    id: 'practice:sc-croix',
    prompt: 'Você quer usar o método assinatura da escola francesa de Marselha: prós, contras, conselho, desfecho e síntese central.',
    question: 'Qual tiragem corresponde a esse desenho?',
    correctSpreadId: 'cruz-simples',
    explanation: 'A Cruz Simples (Tirage en Croix, 5 cartas) é a tiragem mais emblemática da tradição de Marselha.',
  },
  {
    id: 'practice:sc-celta',
    prompt: 'Você está atravessando uma grande mudança de ciclo de vida e quer mapear passado, inconsciente, entorno, receios e desfecho.',
    question: 'Qual tiragem oferece esse panorama completo?',
    correctSpreadId: 'cruz-celta',
    explanation: 'A Cruz Celta (10 cartas) combina a cruz interna do presente com a coluna de postura, ambiente e desfecho.',
  },
  {
    id: 'practice:sc-conselho',
    prompt: 'Um projeto travou e você precisa identificar rapidamente o obstáculo real e a atitude mais produtiva agora.',
    question: 'Qual tiragem direta de 3 cartas resolve isso?',
    correctSpreadId: 'conselho-rapido',
    explanation: 'Conselho Rápido separa a situação, o obstáculo e a atitude concreta para destravar o momento.',
  },
  {
    id: 'practice:sc-daily',
    prompt: 'Você está começando hoje no Tarot de Marselha e quer uma prática simples de 1 minuto pela manhã.',
    question: 'Qual tiragem é a porta de entrada ideal?',
    correctSpreadId: 'carta-do-dia',
    explanation: 'A Carta do Dia (1 lâmina) permite criar intimidade com os símbolos de Marselha sem pressa.',
  },
  {
    id: 'practice:sc-order',
    prompt: 'Na ordem tradicional do Tarot de Marselha (como no baralho de Nicolas Conver 1760), quais são os números da Justiça e da Força?',
    question: 'Escolha a numeração fiel à tradição de Marselha:',
    customOptions: [
      { id: 'marselha', label: 'VIII A Justiça e XI A Força', sublabel: 'Ordem histórica francesa' },
      { id: 'inverted', label: 'XI A Justiça e VIII A Força', sublabel: 'Ordem moderna inglesa' },
      { id: 'both10', label: 'VII A Justiça e XII A Força', sublabel: 'Incorreto' },
      { id: 'none', label: 'Nenhuma delas tem número', sublabel: 'Apenas O Louco não tem número' },
    ],
    correctId: 'marselha',
    explanation: 'No Tarot de Marselha clássico, o Arcano VIII é A Justiça e o Arcano XI é A Força.',
  },
  {
    id: 'practice:sc-reversed',
    prompt: 'Você ativou a opção de cartas invertidas e O Sol apareceu de ponta-cabeça na sua mesa.',
    question: 'Qual é a forma mais equilibrada de ler uma lâmina invertida?',
    customOptions: [
      { id: 'constructive', label: 'Energia encoberta, em ajuste ou internalizada (nunca "azar")', sublabel: 'Leitura reflexiva' },
      { id: 'doom', label: 'Sinal garantido de fracasso definitivo', sublabel: 'Fatalismo' },
      { id: 'ignore', label: 'Anula completamente todas as outras cartas', sublabel: 'Incorreto' },
      { id: 'redraw', label: 'O baralho errou e precisa reiniciar o app', sublabel: 'Incorreto' },
    ],
    correctId: 'constructive',
    explanation: 'Cartas invertidas apontam bloqueios, atrasos, excessos ou luz ainda encoberta — nunca uma sentença de azar.',
  },
  {
    id: 'practice:sc-mandala',
    prompt: 'Na virada do ano, você quer mapear a energia de cada um dos 12 meses em relógio com uma 13ª carta central dando o tom do ano inteiro.',
    question: 'Qual tiragem corresponde a esse método circular?',
    correctSpreadId: 'mandala-doze-meses',
    explanation: 'A Mandala dos Doze Meses dispõe JAN à 1h até DEZ às 12h, com a 13ª lâmina no centro como Carta do Ano.',
  },
  {
    id: 'practice:sc-funil',
    prompt: 'Você tirou 3 cartas e quer ler o conjunto sem decorar definições soltas, passando por Clima, História, Papéis, Peso e Detalhe.',
    question: 'Qual método estruturado em 5 camadas é o mais indicado?',
    correctSpreadId: 'leitura-em-funil',
    explanation: 'A Leitura em Funil guia o olhar do clima geral até o símbolo decisivo da gravura de Marselha.',
  },
];

function makeSeededRng(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickMany(list, count, rng, excludeIds = new Set()) {
  const pool = list.filter((x) => !excludeIds.has(x.id));
  return shuffleWith(pool, rng).slice(0, count);
}

function firstSentence(text, maxLen = 150) {
  if (!text) return '';
  const match = text.match(/^.+?[.!?](?:\s|$)/);
  const s = match ? match[0].trim() : text.trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1).trim()}…`;
}

function buildSuitQuestion(suit, rng, idxSeed, optionCount = 4) {
  const trait = SUIT_TRAITS[suit.id];
  const distractors = pickMany(SUITS, Math.max(1, optionCount - 1), rng, new Set([suit.id]));
  const variant = Math.floor(rng() * 3);

  if (variant === 0) {
    return {
      id: `q-suit-el-${suit.id}-${idxSeed}`,
      type: 'multiple-choice',
      topicId: 'suits',
      itemKey: `suit:${suit.id}`,
      badge: 'ARCANOS & NAIPES · ELEMENTO',
      prompt: `Qual família do Tarot de Marselha corresponde a: "${trait.elementLabel}"?`,
      options: shuffleWith([suit, ...distractors], rng).map((s) => ({
        id: s.id,
        label: s.pt,
        sublabel: s.name,
        hex: s.hex,
      })),
      correctId: suit.id,
      explanation: `${suit.pt} (${suit.name}) liga-se a ${trait.elementLabel}: ${trait.domain}.`,
    };
  }

  if (variant === 1) {
    return {
      id: `q-suit-dom-${suit.id}-${idxSeed}`,
      type: 'multiple-choice',
      topicId: 'suits',
      itemKey: `suit:${suit.id}`,
      badge: 'ARCANOS & NAIPES · PREDOMINÂNCIA',
      prompt: `Quando "${suit.pt}" aparece em maioria numa tiragem, qual é o recado central?`,
      options: shuffleWith([suit, ...distractors], rng).map((s) => ({
        id: s.id,
        label: SUIT_TRAITS[s.id].dominant,
      })),
      correctId: suit.id,
      explanation: suit.inReading,
    };
  }

  return {
    id: `q-suit-theme-${suit.id}-${idxSeed}`,
    type: 'multiple-choice',
    topicId: 'suits',
    itemKey: `suit:${suit.id}`,
    badge: 'ARCANOS & NAIPES · TEMA',
    prompt: `Qual naipe ou família rege principalmente: "${trait.domain}"?`,
    options: shuffleWith([suit, ...distractors], rng).map((s) => ({
      id: s.id,
      label: s.pt,
      sublabel: s.element,
      hex: s.hex,
    })),
    correctId: suit.id,
    explanation: `${suit.pt} (${suit.element}): ${firstSentence(suit.meaning)}`,
  };
}

function buildSuitPairsQuestion(rng, idxSeed) {
  const chosen = pickMany(SUITS, 4, rng);
  return {
    id: `q-suit-pairs-${idxSeed}`,
    type: 'match-pairs',
    topicId: 'suits',
    badge: 'CONECTE OS PARES · 4 NAIPES',
    prompt: 'Conecte cada família do Tarot de Marselha ao seu elemento e arquétipo:',
    pairs: chosen.map((s) => ({
      pairId: s.id,
      itemKey: `suit:${s.id}`,
      leftLabel: s.pt,
      leftHex: s.hex,
      rightLabel: SUIT_TRAITS[s.id].shortArchetype,
    })),
    explanation: 'Dominar os 4 elementos + Arcanos Maiores permite ler qualquer combinação da mesa.',
  };
}

function getCardStudyKey(card) {
  if (!card) return '';
  if (card._studyKey) return card._studyKey;
  return card.deckId && card.deckId !== 'marselha' ? `${card.deckId}:${card.id}` : card.id;
}

function getCardDeckBadgeLabel(card) {
  const deckId = card?.deckId || 'marselha';
  return (DECK_BADGE_META[deckId]?.shortName || 'Marselha').toUpperCase();
}

function getCardDisplayTitle(card) {
  if (!card) return '';
  if ((card.arcana === 'major' || card.deckId === 'lenormand') && card.numeral) {
    return `${card.numeral} · ${card.pt}`;
  }
  return card.pt;
}

function buildTeachCard(card, badge, idxSeed, topicId) {
  const deckLabel = getCardDeckBadgeLabel(card);
  return {
    id: `teach-${getCardStudyKey(card)}-${idxSeed}`,
    type: 'teach',
    topicId: topicId || (card.arcana === 'major' ? 'majors' : 'minors'),
    badge:
      badge ||
      `${deckLabel} · ${
        card.arcana === 'major'
          ? 'ARCANO MAIOR'
          : (card.suitPt || 'NOVA CARTA').toUpperCase()
      }`,
    card,
    prompt: getCardDisplayTitle(card),
    summary: firstSentence(card.meaning, 175),
    tip: card.advice
      ? firstSentence(card.advice, 120)
      : card.herbs
      ? `Correspondências: ${[card.sign, card.planet, card.herbs].filter(Boolean).join(' · ')}`
      : '',
  };
}

function pickSameDeckDistractors(card, pool, count, rng) {
  const cardKey = getCardStudyKey(card);
  const sameDeck = pool.filter(
    (c) => (c.deckId || 'marselha') === (card.deckId || 'marselha') && getCardStudyKey(c) !== cardKey
  );
  const primary = shuffleWith(sameDeck, rng).slice(0, count);
  if (primary.length >= count) return primary;
  const used = new Set([cardKey, ...primary.map(getCardStudyKey)]);
  const fallback = shuffleWith(
    pool.filter((c) => !used.has(getCardStudyKey(c))),
    rng
  ).slice(0, count - primary.length);
  return [...primary, ...fallback];
}

function buildBlindCardQuestion(card, pool, topicId, rng, idxSeed, optionCount = 4) {
  const studyKey = getCardStudyKey(card);
  const deckLabel = getCardDeckBadgeLabel(card);
  const distractors = pickSameDeckDistractors(card, pool, Math.max(1, optionCount - 1), rng);
  const deckPromptName = DECK_BADGE_META[card.deckId || 'marselha']?.name || 'Tarot de Marselha';
  return {
    id: `q-blind-${studyKey}-${idxSeed}`,
    type: 'blind-3d',
    topicId,
    itemKey: `card:${studyKey}`,
    badge: `${deckLabel} · CARTA 3D`,
    prompt: `Observe esta carta de ${deckPromptName} em 3D. Qual carta é esta?`,
    card,
    options: shuffleWith([card, ...distractors], rng).map((c) => ({
      id: getCardStudyKey(c),
      label: getCardDisplayTitle(c),
      sublabel: c.name && c.name !== c.pt ? c.name : c.suitPt || '',
      hex: c.hex,
    })),
    correctId: studyKey,
    explanation: `${card.pt}${card.name && card.name !== card.pt ? ` (${card.name})` : ''}: ${firstSentence(card.meaning)}`,
  };
}

function buildCardMeaningQuestion(card, pool, topicId, rng, idxSeed, optionCount = 4) {
  const studyKey = getCardStudyKey(card);
  const deckLabel = getCardDeckBadgeLabel(card);
  const distractors = pickSameDeckDistractors(card, pool, Math.max(1, optionCount - 1), rng);
  const hasKeywords = Array.isArray(card.keywords) && card.keywords.length > 0;
  const allHaveKeywords =
    hasKeywords && distractors.every((d) => Array.isArray(d.keywords) && d.keywords.length > 0);

  // Prism Oracle: can ask Color Family question
  if (card.deckId === 'prism' && rng() < 0.38) {
    const colorObj = PRISM_COLORS.find((c) => c.id === card.suitId);
    if (colorObj) {
      const otherColors = pickMany(PRISM_COLORS, Math.max(1, optionCount - 1), rng, new Set([colorObj.id]));
      return {
        id: `q-prism-color-${studyKey}-${idxSeed}`,
        type: 'multiple-choice',
        topicId: 'suits',
        itemKey: `card:${studyKey}`,
        badge: 'PRISM ORACLE · FAMÍLIA DE COR',
        prompt: `A qual família de cor pertence a carta "${card.pt}" (${card.name})?`,
        options: shuffleWith([colorObj, ...otherColors], rng).map((c) => ({
          id: c.id,
          label: c.pt,
          sublabel: c.name,
          hex: c.hex,
        })),
        correctId: colorObj.id,
        explanation: `${card.pt} pertence à família ${colorObj.pt}: ${firstSentence(card.meaning)}`,
      };
    }
  }

  if (allHaveKeywords && rng() < 0.45) {
    return {
      id: `q-card-kw-${studyKey}-${idxSeed}`,
      type: 'multiple-choice',
      topicId,
      itemKey: `card:${studyKey}`,
      badge: `${deckLabel} · PALAVRAS-CHAVE`,
      prompt: `Quais palavras-chave melhor resumem "${card.pt}" (${card.suitPt || deckLabel})?`,
      options: shuffleWith([card, ...distractors], rng).map((c) => ({
        id: getCardStudyKey(c),
        label: (c.keywords || []).join(' · '),
      })),
      correctId: studyKey,
      explanation: `${card.pt}: ${firstSentence(card.meaning)}`,
    };
  }

  return {
    id: `q-card-meaning-${studyKey}-${idxSeed}`,
    type: 'multiple-choice',
    topicId,
    itemKey: `card:${studyKey}`,
    badge: `${deckLabel} · SIGNIFICADO`,
    quote: firstSentence(card.meaning, 175),
    prompt: `A qual carta (${DECK_BADGE_META[card.deckId || 'marselha']?.shortName || 'Marselha'}) pertence este significado?`,
    options: shuffleWith([card, ...distractors], rng).map((c) => ({
      id: getCardStudyKey(c),
      label: getCardDisplayTitle(c),
      sublabel: `${c.suitPt || ''}${c.name && c.name !== c.pt ? ` · ${c.name}` : ''}`.replace(/^ · /, ''),
      hex: c.hex,
    })),
    correctId: studyKey,
    explanation: `${card.pt}${card.suitPt ? ` (${card.suitPt})` : ''}${
      hasKeywords ? ` — ${card.keywords.join(', ')}.` : `: ${firstSentence(card.meaning)}`
    }`,
  };
}

function buildCardsPairsQuestion(pool, topicId, badge, prompt, rng, idxSeed) {
  const usable = pool.filter((c) => (Array.isArray(c.keywords) && c.keywords.length > 0) || c.meaning);
  const chosen = shuffleWith(usable, rng).slice(0, 4);
  return {
    id: `q-cards-pairs-${idxSeed}`,
    type: 'match-pairs',
    topicId: topicId || 'majors',
    badge: badge || 'CONECTE OS PARES · CARTAS',
    prompt: prompt || 'Associe cada carta ao seu significado principal:',
    pairs: chosen.map((c) => {
      const sk = getCardStudyKey(c);
      const right =
        Array.isArray(c.keywords) && c.keywords.length > 0
          ? c.keywords.slice(0, 2).join(' · ')
          : c.suitPt || firstSentence(c.meaning, 42);
      return {
        pairId: sk,
        itemKey: `card:${sk}`,
        leftLabel: getCardDisplayTitle(c),
        leftHex: c.hex || DECK_BADGE_META[c.deckId || 'marselha']?.hex || '#C99B3B',
        rightLabel: right,
      };
    }),
    explanation: 'Associar nomes, símbolos e temas acelera a leitura intuitiva na mesa.',
  };
}

function buildMajorPairsQuestion(rng, idxSeed) {
  const chosen = pickMany(MAJOR_CARDS, 4, rng);
  return {
    id: `q-major-pairs-${idxSeed}`,
    type: 'match-pairs',
    topicId: 'majors',
    badge: 'CONECTE OS PARES · ARCANOS MAIORES',
    prompt: 'Associe cada Arcano Maior às suas palavras-chave:',
    pairs: chosen.map((c) => ({
      pairId: c.id,
      itemKey: `card:${c.id}`,
      leftLabel: `${c.numeral} · ${c.pt}`,
      leftHex: c.hex,
      rightLabel: (c.keywords || []).slice(0, 2).join(' · '),
    })),
    explanation: 'Os 22 Arcanos Maiores formam o vocabulário central de toda leitura de Marselha.',
  };
}

function buildSpreadQuestion(spread, rng, idxSeed) {
  const distractors = pickMany(SPREADS, 3, rng, new Set([spread.id]));
  const askPositions = rng() < 0.45 && spread.positions.length >= 3;

  if (askPositions) {
    const pos = spread.positions[Math.floor(rng() * spread.positions.length)];
    return {
      id: `q-spread-pos-${spread.id}-${idxSeed}`,
      type: 'multiple-choice',
      topicId: 'spreads',
      itemKey: `spread:${spread.id}`,
      badge: 'TIRAGENS CLÁSSICAS · POSIÇÕES',
      prompt: `Na tiragem "${spread.pt}" (${spread.cardCount} cartas), o que representa a Posição ${pos.index}?`,
      options: shuffleWith(
        [
          { id: 'ok', label: pos.title, sublabel: pos.en },
          ...pickMany(
            SPREADS.flatMap((s) =>
              s.positions
                .filter((p) => p.title !== pos.title)
                .map((p) => ({ id: `${s.id}-${p.index}`, label: p.title, sublabel: p.en }))
            ),
            3,
            rng
          ),
        ],
        rng
      ),
      correctId: 'ok',
      explanation: `Em ${spread.pt}, a posição ${pos.index} lê: "${pos.title}" (${pos.en}).`,
    };
  }

  return {
    id: `q-spread-use-${spread.id}-${idxSeed}`,
    type: 'multiple-choice',
    topicId: 'spreads',
    itemKey: `spread:${spread.id}`,
    badge: 'TIRAGENS CLÁSSICAS · MÉTODO',
    prompt: `Qual tiragem clássica de Marselha usa ${spread.cardCount} ${
      spread.cardCount === 1 ? 'carta' : 'cartas'
    } e é indicada para: "${spread.whenToUsePt}"?`,
    options: shuffleWith([spread, ...distractors], rng).map((s) => ({
      id: s.id,
      label: s.pt,
      sublabel: `${s.cardCount} ${s.cardCount === 1 ? 'carta' : 'cartas'} · ${s.name}`,
      hex: s.accentHex,
    })),
    correctId: spread.id,
    explanation: `${spread.pt} (${spread.name}): ${spread.descriptionPt}`,
  };
}

function buildScenarioQuestion(scenario, rng, idxSeed) {
  if (scenario.customOptions) {
    return {
      id: `q-scen-${scenario.id}-${idxSeed}`,
      type: 'scenario',
      topicId: 'spreads',
      itemKey: scenario.id,
      badge: 'LEITURA PRÁTICA · MARSELHA',
      scenarioContext: scenario.prompt,
      prompt: scenario.question,
      options: shuffleWith(scenario.customOptions, rng),
      correctId: scenario.correctId,
      explanation: scenario.explanation,
    };
  }

  const target = SPREADS.find((s) => s.id === scenario.correctSpreadId) || SPREADS[0];
  const distractors = pickMany(SPREADS, 3, rng, new Set([target.id]));
  return {
    id: `q-scen-${scenario.id}-${idxSeed}`,
    type: 'scenario',
    topicId: 'spreads',
    itemKey: scenario.id,
    badge: 'LEITURA PRÁTICA · CENÁRIO',
    scenarioContext: scenario.prompt,
    prompt: scenario.question,
    options: shuffleWith([target, ...distractors], rng).map((s) => ({
      id: s.id,
      label: s.pt,
      sublabel: `${s.cardCount} ${s.cardCount === 1 ? 'carta' : 'cartas'}`,
      hex: s.accentHex,
    })),
    correctId: target.id,
    explanation: scenario.explanation,
  };
}

function prioritizeItems(items, prefix, progress, rng) {
  const weakSet = new Set(progress?.weakItems || []);
  const masteredSet = new Set(progress?.masteredItems || []);
  const weak = [];
  const fresh = [];
  const mastered = [];
  for (const item of items) {
    const k = `${prefix}${item.id}`;
    if (weakSet.has(k)) weak.push(item);
    else if (!masteredSet.has(k)) fresh.push(item);
    else mastered.push(item);
  }
  return [...shuffleWith(weak, rng), ...shuffleWith(fresh, rng), ...shuffleWith(mastered, rng)];
}

function getMajorRange(minNum, maxNum) {
  return MAJOR_CARDS.filter((c) => c.number >= minNum && c.number <= maxNum);
}

function getMinorSlice(suitIds, minNum, maxNum) {
  const allowed = new Set(Array.isArray(suitIds) ? suitIds : [suitIds]);
  return MINOR_CARDS.filter(
    (c) => allowed.has(c.suitId) && c.number >= minNum && c.number <= maxNum
  );
}

export const STUDY_UNITS = [
  {
    id: 'unit-1',
    number: 1,
    title: 'Fundamentos',
    subtitle: 'Os 4 elementos, naipes e os primeiros 8 Arcanos Maiores com mini-aulas guiadas.',
    difficultyLabel: 'Fácil',
    accentHex: '#C99B3B',
    levels: [
      {
        id: 'u1-1',
        levelNumber: 1,
        title: 'Os 4 Elementos & Naipes',
        subtitle: 'Fogo, Água, Ar, Terra e os Arcanos Maiores',
        topicId: 'suits',
        difficulty: 'easy',
        optionCount: 3,
        kind: 'suits-intro',
        badge: '4 questões · 3 opções',
      },
      {
        id: 'u1-2',
        levelNumber: 2,
        title: 'Início da Jornada (0 a III)',
        subtitle: 'O Louco, O Mago, A Sacerdotisa e A Imperatriz',
        topicId: 'majors',
        difficulty: 'easy',
        optionCount: 3,
        teachCount: 2,
        kind: 'cards-batch',
        range: [0, 3],
        badge: '2 mini-aulas + 4 questões',
      },
      {
        id: 'u1-3',
        levelNumber: 3,
        title: 'Estrutura & Escolha (IIII a VII)',
        subtitle: 'O Imperador, O Papa, O Enamorado e O Carro',
        topicId: 'majors',
        difficulty: 'easy',
        optionCount: 3,
        teachCount: 2,
        kind: 'cards-batch',
        range: [4, 7],
        badge: '2 mini-aulas + 4 questões',
      },
    ],
  },
  {
    id: 'unit-2',
    number: 2,
    title: 'Coração dos Arcanos Maiores',
    subtitle: 'Da Justiça ao Mundo, fechando os 22 grandes arquétipos com revisão mista.',
    difficultyLabel: 'Fácil → Médio',
    accentHex: '#B8332A',
    levels: [
      {
        id: 'u2-1',
        levelNumber: 4,
        title: 'Justiça, Tempo & Força (VIII a XI)',
        subtitle: 'A Justiça, O Eremita, A Roda da Fortuna e A Força',
        topicId: 'majors',
        difficulty: 'easy',
        optionCount: 3,
        teachCount: 2,
        kind: 'cards-batch',
        range: [8, 11],
        badge: '2 mini-aulas + 4 questões',
      },
      {
        id: 'u2-2',
        levelNumber: 5,
        title: 'Transformação Profunda (XII a XV)',
        subtitle: 'O Enforcado, A Morte, A Temperança e O Diabo',
        topicId: 'majors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'cards-batch',
        range: [12, 15],
        badge: '2 mini-aulas + 5 questões',
      },
      {
        id: 'u2-3',
        levelNumber: 6,
        title: 'Da Torre ao Mundo (XVI a XXI)',
        subtitle: 'A Casa de Deus, A Estrela, A Lua, O Sol, O Julgamento e O Mundo',
        topicId: 'majors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'cards-batch',
        range: [16, 21],
        badge: '2 mini-aulas + 5 questões',
      },
      {
        id: 'u2-4',
        levelNumber: 7,
        title: 'Prova dos 22 Maiores',
        subtitle: 'Xilogravura 3D às cegas, significados e pares',
        topicId: 'majors',
        difficulty: 'medium',
        optionCount: 4,
        kind: 'majors-exam',
        badge: '6 questões · revisão',
      },
    ],
  },
  {
    id: 'unit-3',
    number: 3,
    title: 'Os 4 Naipes: Ás ao 5',
    subtitle: 'Aprenda os primeiros números de cada naipe em blocos curtos por elemento.',
    difficultyLabel: 'Médio',
    accentHex: '#22577A',
    levels: [
      {
        id: 'u3-1',
        levelNumber: 8,
        title: 'Paus: Fogo e Impulso (Ás–5)',
        subtitle: 'Iniciativa, energia criativa e primeiros projetos',
        topicId: 'minors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'minors-batch',
        suitIds: ['wands'],
        range: [1, 5],
        badge: '2 mini-aulas + 5 questões',
      },
      {
        id: 'u3-2',
        levelNumber: 9,
        title: 'Copas: Água e Afeto (Ás–5)',
        subtitle: 'Emoções, encontros, reciprocidade e escuta',
        topicId: 'minors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'minors-batch',
        suitIds: ['cups'],
        range: [1, 5],
        badge: '2 mini-aulas + 5 questões',
      },
      {
        id: 'u3-3',
        levelNumber: 10,
        title: 'Espadas: Ar e Mente (Ás–5)',
        subtitle: 'Clareza mental, cortes, limites e comunicação',
        topicId: 'minors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'minors-batch',
        suitIds: ['swords'],
        range: [1, 5],
        badge: '2 mini-aulas + 5 questões',
      },
      {
        id: 'u3-4',
        levelNumber: 11,
        title: 'Ouros: Terra e Matéria (Ás–5)',
        subtitle: 'Recursos, rotina, trabalho prático e estabilidade',
        topicId: 'minors',
        difficulty: 'medium',
        optionCount: 4,
        teachCount: 2,
        kind: 'minors-batch',
        suitIds: ['coins'],
        range: [1, 5],
        badge: '2 mini-aulas + 5 questões',
      },
    ],
  },
  {
    id: 'unit-4',
    number: 4,
    title: 'Maturidade & Corte',
    subtitle: 'Os números 6 a 10 e as figuras reais da Corte de Marselha.',
    difficultyLabel: 'Médio → Difícil',
    accentHex: '#7B4FA3',
    levels: [
      {
        id: 'u4-1',
        levelNumber: 12,
        title: 'Números 6 a 10 (Paus & Copas)',
        subtitle: 'Consolidação criativa e maturidade emocional',
        topicId: 'minors',
        difficulty: 'medium',
        optionCount: 4,
        kind: 'minors-batch',
        suitIds: ['wands', 'cups'],
        range: [6, 10],
        badge: '6 questões · intermediário',
      },
      {
        id: 'u4-2',
        levelNumber: 13,
        title: 'Números 6 a 10 (Espadas & Ouros)',
        subtitle: 'Discernimento avançado e colheita material',
        topicId: 'minors',
        difficulty: 'hard',
        optionCount: 4,
        kind: 'minors-batch',
        suitIds: ['swords', 'coins'],
        range: [6, 10],
        badge: '6 questões · avançado',
      },
      {
        id: 'u4-3',
        levelNumber: 14,
        title: 'A Corte de Marselha',
        subtitle: 'Valete, Cavaleiro, Rainha e Rei dos 4 naipes',
        topicId: 'minors',
        difficulty: 'hard',
        optionCount: 4,
        kind: 'minors-batch',
        suitIds: ['wands', 'cups', 'swords', 'coins'],
        range: [11, 14],
        badge: '6 questões · corte',
      },
    ],
  },
  {
    id: 'unit-5',
    number: 5,
    title: 'Mestre de Marselha',
    subtitle: 'Domínio das tiragens clássicas, Mandala, Funil e revisão das 78 lâminas.',
    difficultyLabel: 'Difícil',
    accentHex: '#2B6E4F',
    levels: [
      {
        id: 'u5-1',
        levelNumber: 15,
        title: 'Tiragens Clássicas & Prática',
        subtitle: 'Quando usar cada tiragem, Mandala, Funil e invertidas',
        topicId: 'spreads',
        difficulty: 'hard',
        optionCount: 4,
        kind: 'spreads-practice',
        badge: '6 questões · cenários',
      },
      {
        id: 'u5-2',
        levelNumber: 16,
        title: 'Desafio Mestre (78 Lâminas)',
        subtitle: 'Exame completo misturando 3D às cegas, pares e prática',
        topicId: 'majors',
        difficulty: 'hard',
        optionCount: 4,
        kind: 'master-exam',
        badge: '6 questões · desafio final',
      },
    ],
  },
];

export const STUDY_LEVELS = STUDY_UNITS.flatMap((unit) =>
  unit.levels.map((lvl) => ({ ...lvl, unitId: unit.id, unitNumber: unit.number, accentHex: unit.accentHex }))
);

export function getCompletedLevelIds(progress) {
  const mastered = Array.isArray(progress?.masteredItems) ? progress.masteredItems : [];
  return new Set(
    mastered
      .filter((item) => typeof item === 'string' && item.startsWith('level:'))
      .map((item) => item.slice(6))
  );
}

export function getUnlockedLevelIndex(progress) {
  const completed = getCompletedLevelIds(progress);
  for (let i = 0; i < STUDY_LEVELS.length; i++) {
    if (!completed.has(STUDY_LEVELS[i].id)) {
      return i;
    }
  }
  return STUDY_LEVELS.length - 1;
}

export function generateLevelSession(levelId, progress) {
  const lvl = STUDY_LEVELS.find((item) => item.id === levelId) || STUDY_LEVELS[0];
  const rng = () => cryptoRandomFloat();
  const optCount = lvl.optionCount || 4;
  const questions = [];

  if (lvl.kind === 'suits-intro') {
    const ordered = prioritizeItems(SUITS, 'suit:', progress, rng);
    questions.push(
      buildSuitQuestion(ordered[0], rng, 1, optCount),
      buildSuitQuestion(ordered[1], rng, 2, optCount),
      buildSuitPairsQuestion(rng, 3),
      buildSuitQuestion(ordered[2], rng, 4, optCount)
    );
  } else if (lvl.kind === 'cards-batch') {
    const slice = getMajorRange(lvl.range[0], lvl.range[1]);
    const ordered = prioritizeItems(slice, 'card:', progress, rng);
    const teachCards = ordered.slice(0, lvl.teachCount || 2);
    teachCards.forEach((card, i) => {
      questions.push(buildTeachCard(card, `NOVA LÂMINA · ${card.numeral}`, `t${i + 1}`, 'majors'));
    });

    const scoredCount = lvl.difficulty === 'easy' ? 4 : 5;
    for (let i = 0; i < scoredCount; i++) {
      const card = ordered[i % ordered.length];
      questions.push(
        i % 2 === 0
          ? buildBlindCardQuestion(card, slice, 'majors', rng, i + 1, optCount)
          : buildCardMeaningQuestion(card, slice, 'majors', rng, i + 1, optCount)
      );
    }
  } else if (lvl.kind === 'majors-exam') {
    const ordered = prioritizeItems(MAJOR_CARDS, 'card:', progress, rng);
    questions.push(
      buildBlindCardQuestion(ordered[0], MAJOR_CARDS, 'majors', rng, 1, 4),
      buildCardMeaningQuestion(ordered[1], MAJOR_CARDS, 'majors', rng, 2, 4),
      buildMajorPairsQuestion(rng, 3),
      buildBlindCardQuestion(ordered[2], MAJOR_CARDS, 'majors', rng, 4, 4),
      buildCardMeaningQuestion(ordered[3], MAJOR_CARDS, 'majors', rng, 5, 4),
      buildBlindCardQuestion(ordered[4], MAJOR_CARDS, 'majors', rng, 6, 4)
    );
  } else if (lvl.kind === 'minors-batch') {
    const slice = getMinorSlice(lvl.suitIds, lvl.range[0], lvl.range[1]);
    const ordered = prioritizeItems(slice, 'card:', progress, rng);
    if (lvl.teachCount) {
      ordered.slice(0, lvl.teachCount).forEach((card, i) => {
        questions.push(buildTeachCard(card, `NOVA LÂMINA · ${card.suitPt.toUpperCase()}`, `t${i + 1}`, 'minors'));
      });
      for (let i = 0; i < 5; i++) {
        const card = ordered[i % ordered.length];
        questions.push(
          i % 2 === 0
            ? buildBlindCardQuestion(card, slice, 'minors', rng, i + 1, optCount)
            : buildCardMeaningQuestion(card, slice, 'minors', rng, i + 1, optCount)
        );
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const card = ordered[i % ordered.length];
        questions.push(
          i % 2 === 0
            ? buildCardMeaningQuestion(card, slice, 'minors', rng, i + 1, optCount)
            : buildBlindCardQuestion(card, slice, 'minors', rng, i + 1, optCount)
        );
      }
    }
  } else if (lvl.kind === 'spreads-practice') {
    const orderedSpreads = prioritizeItems(SPREADS, 'spread:', progress, rng);
    const scenarios = shuffleWith(PRACTICE_SCENARIOS, rng);
    questions.push(
      buildSpreadQuestion(orderedSpreads[0], rng, 1),
      buildScenarioQuestion(scenarios[0], rng, 2),
      buildSpreadQuestion(orderedSpreads[1], rng, 3),
      buildScenarioQuestion(scenarios[1], rng, 4),
      buildScenarioQuestion(scenarios[2], rng, 5),
      buildSpreadQuestion(orderedSpreads[2], rng, 6)
    );
  } else {
    // master-exam
    const majors = prioritizeItems(MAJOR_CARDS, 'card:', progress, rng);
    const minors = prioritizeItems(MINOR_CARDS, 'card:', progress, rng);
    const scenarios = shuffleWith(PRACTICE_SCENARIOS, rng);
    const spreads = shuffleWith(SPREADS, rng);
    questions.push(
      buildBlindCardQuestion(majors[0], MAJOR_CARDS, 'majors', rng, 1, 4),
      buildCardMeaningQuestion(minors[0], MINOR_CARDS, 'minors', rng, 2, 4),
      buildMajorPairsQuestion(rng, 3),
      buildBlindCardQuestion(minors[1], MINOR_CARDS, 'minors', rng, 4, 4),
      buildSpreadQuestion(spreads[0], rng, 5),
      buildScenarioQuestion(scenarios[0], rng, 6)
    );
  }

  return {
    mode: 'level',
    levelId: lvl.id,
    levelNumber: lvl.levelNumber,
    topicId: lvl.topicId,
    passThreshold: 60,
    title: `Nível ${lvl.levelNumber} · ${lvl.title}`,
    questions,
  };
}

export function normalizeStudyDeckIds(deckIds) {
  const valid = (Array.isArray(deckIds) ? deckIds : ['marselha']).filter((id) => DECK_CATALOG[id]);
  const deduped = [...new Set(valid)];
  return deduped.length > 0 ? deduped : ['marselha'];
}

export function getStudyCardPool(selectedDeckIds = ['marselha']) {
  const ids = normalizeStudyDeckIds(selectedDeckIds);
  return ids.flatMap((deckId) => {
    const badge = DECK_BADGE_META[deckId] || DECK_BADGE_META.marselha;
    return buildDeckCards(deckId).map((card) => ({
      ...card,
      deckId,
      _studyKey: deckId === 'marselha' ? card.id : `${deckId}:${card.id}`,
      _deckShortName: badge.shortName,
      _deckName: badge.name,
      _deckHex: badge.hex,
    }));
  });
}

export function getStudySpreadsPool(selectedDeckIds = ['marselha']) {
  const ids = normalizeStudyDeckIds(selectedDeckIds);
  const idSet = new Set(ids);
  return SPREADS.filter((sp) =>
    getCompatibleDeckIdsForSpread(sp).some((dId) => idSet.has(dId))
  );
}

export function getStudyDecksSummary(selectedDeckIds = ['marselha']) {
  const ids = normalizeStudyDeckIds(selectedDeckIds);
  const allIds = DECK_LIST.map((d) => d.id);
  const isAll = ids.length === allIds.length;
  const isMarselhaOnly = ids.length === 1 && ids[0] === 'marselha';
  const isSingle = ids.length === 1;
  const totalCards = ids.reduce((sum, id) => sum + (DECK_CATALOG[id]?.cardCount || 0), 0);
  const label = isAll
    ? 'Todos os 4 baralhos'
    : ids.map((id) => DECK_BADGE_META[id]?.shortName || id).join(' + ');
  const fullLabel = isAll
    ? 'Todos os 4 baralhos'
    : isSingle
    ? DECK_CATALOG[ids[0]]?.name || label
    : ids.map((id) => DECK_BADGE_META[id]?.shortName || id).join(' · ');
  return { ids, isAll, isMarselhaOnly, isSingle, totalCards, label, fullLabel };
}

export function getDeckPracticeBlocks(selectedDeckIds = ['marselha']) {
  const { ids, isAll, isSingle, label } = getStudyDecksSummary(selectedDeckIds);
  const blocks = [];

  if (!isSingle) {
    blocks.push({
      id: 'multi-mixed-3d',
      deckId: 'multi',
      title: isAll ? 'Reconhecimento 3D · Todos os Baralhos' : `Reconhecimento 3D · ${label}`,
      subtitle: 'Identifique cartas em 3D, significados e pares misturando os baralhos selecionados',
      badge: '6 questões · misto',
      accentHex: '#C99B3B',
    });
    blocks.push({
      id: 'multi-spreads',
      deckId: 'multi',
      title: isAll ? 'Tiragens de Todos os Baralhos' : `Tiragens · ${label}`,
      subtitle: 'Quando usar cada método e o papel das posições nos baralhos escolhidos',
      badge: '6 questões · tiragens',
      accentHex: '#2B6E4F',
    });
  }

  if (ids.includes('lilifer')) {
    blocks.push(
      {
        id: 'lilifer-majors',
        deckId: 'lilifer',
        title: 'Lilifer · 24 Arcanos Maiores (incl. Lilith & Lúcifer)',
        subtitle: 'Mini-aulas + cartas em 3D, arquétipos e sombras luminosas',
        badge: '2 mini-aulas + 5 questões',
        accentHex: '#9B4D6A',
      },
      {
        id: 'lilifer-minors',
        deckId: 'lilifer',
        title: 'Lilifer · 56 Arcanos Menores',
        subtitle: 'Paus, Copas, Espadas e Ouros com simbolismo e correspondências',
        badge: '6 questões · menores',
        accentHex: '#7B3E57',
      },
      {
        id: 'lilifer-spreads',
        deckId: 'lilifer',
        title: 'Lilifer · Tiragens Exclusivas',
        subtitle: 'Bruxa Interior, Luz dos Ancestrais, Guardiões, Fim de Ciclo e mais',
        badge: '5 questões · tiragens',
        accentHex: '#B85D7A',
      }
    );
  }

  if (ids.includes('lenormand')) {
    blocks.push(
      {
        id: 'lenormand-1-18',
        deckId: 'lenormand',
        title: 'Baralho Cigano · Cartas 1 a 18',
        subtitle: 'Do Cavaleiro ao Cão: símbolos cotidianos e combinações diretas',
        badge: '2 mini-aulas + 5 questões',
        accentHex: '#2B6E4F',
      },
      {
        id: 'lenormand-19-36',
        deckId: 'lenormand',
        title: 'Baralho Cigano · Cartas 19 a 36',
        subtitle: 'Da Torre à Cruz: decisões, destino, trabalho e afetos',
        badge: '2 mini-aulas + 5 questões',
        accentHex: '#1F563D',
      },
      {
        id: 'lenormand-spreads',
        deckId: 'lenormand',
        title: 'Baralho Cigano · Tiragens & Revisão 36 Cartas',
        subtitle: 'Par Cigano, Linhas de 3 e 5, Cruz Cigana e Bloco de 9',
        badge: '6 questões · revisão',
        accentHex: '#3B8A65',
      }
    );
  }

  if (ids.includes('prism')) {
    blocks.push(
      {
        id: 'prism-warm',
        deckId: 'prism',
        title: 'Prism Oracle · Cores Quentes',
        subtitle: 'Vermelho, Laranja e Amarelo: impulso, coragem, energia e alegria',
        badge: '2 mini-aulas + 5 questões',
        accentHex: '#E86A33',
      },
      {
        id: 'prism-cool',
        deckId: 'prism',
        title: 'Prism Oracle · Cores Frias',
        subtitle: 'Verde, Azul, Roxo e Rosa: cura, calma, intuição e afeto',
        badge: '2 mini-aulas + 5 questões',
        accentHex: '#6842F4',
      },
      {
        id: 'prism-neutral-spreads',
        deckId: 'prism',
        title: 'Prism Oracle · Neutras & 7 Tiragens Oficiais',
        subtitle: 'Branco, Preto, Leitura da Aura, Lua Nova, Lua Cheia e Escolhas',
        badge: '6 questões · revisão',
        accentHex: '#4A5568',
      }
    );
  }

  if (ids.includes('marselha') && !isSingle) {
    blocks.push({
      id: 'marselha-review',
      deckId: 'marselha',
      title: 'Tarot de Marselha · Revisão Rápida (78 Lâminas)',
      subtitle: 'Maiores, Menores, 4 Naipes e tiragens clássicas',
      badge: '6 questões · revisão',
      accentHex: '#C99B3B',
    });
  }

  return blocks;
}

export function generateDeckBlockSession(blockId, selectedDeckIds = ['marselha'], progress = null) {
  const rng = () => cryptoRandomFloat();
  const pool = getStudyCardPool(selectedDeckIds);
  const spreadsPool = getStudySpreadsPool(selectedDeckIds);
  const summary = getStudyDecksSummary(selectedDeckIds);

  const buildMixedCardQuestions = (cardsSlice, title, { teachCount = 0, count = 6, topicId = 'majors' } = {}) => {
    const ordered = prioritizeItems(cardsSlice, 'card:', progress, rng);
    const questions = [];
    if (teachCount > 0) {
      ordered.slice(0, teachCount).forEach((card, idx) => {
        questions.push(buildTeachCard(card, null, `t${idx + 1}`, topicId));
      });
    }
    for (let i = 0; i < count; i++) {
      const card = ordered[i % ordered.length];
      if (!card) break;
      if (i === 2 && ordered.length >= 4) {
        questions.push(
          buildCardsPairsQuestion(
            ordered,
            topicId,
            `${getCardDeckBadgeLabel(card)} · CONECTE OS PARES`,
            'Associe cada carta ao seu tema principal:',
            rng,
            i + 1
          )
        );
      } else if (i % 2 === 0) {
        questions.push(buildBlindCardQuestion(card, cardsSlice, topicId, rng, i + 1, 4));
      } else {
        questions.push(buildCardMeaningQuestion(card, cardsSlice, topicId, rng, i + 1, 4));
      }
    }
    return { mode: `block-${blockId}`, title, questions };
  };

  if (blockId === 'multi-mixed-3d') {
    return buildMixedCardQuestions(pool, `Prática Mista · ${summary.label}`, { count: 6 });
  }

  if (blockId === 'multi-spreads') {
    const orderedSpreads = shuffleWith(spreadsPool, rng);
    const questions = orderedSpreads.slice(0, 6).map((sp, i) => buildSpreadQuestion(sp, rng, i + 1));
    return { mode: 'block-multi-spreads', title: `Tiragens · ${summary.label}`, questions };
  }

  if (blockId === 'lilifer-majors') {
    const slice = getStudyCardPool(['lilifer']).filter((c) => c.arcana === 'major');
    return buildMixedCardQuestions(slice, 'Lilifer · 24 Arcanos Maiores', { teachCount: 2, count: 5, topicId: 'majors' });
  }

  if (blockId === 'lilifer-minors') {
    const slice = getStudyCardPool(['lilifer']).filter((c) => c.arcana !== 'major');
    return buildMixedCardQuestions(slice, 'Lilifer · 56 Arcanos Menores', { count: 6, topicId: 'minors' });
  }

  if (blockId === 'lilifer-spreads') {
    const lilSpreads = SPREADS.filter((s) => s.deckTag === 'lilifer');
    const questions = shuffleWith(lilSpreads, rng)
      .slice(0, 5)
      .map((sp, i) => buildSpreadQuestion(sp, rng, i + 1));
    return { mode: 'block-lilifer-spreads', title: 'Lilifer · Tiragens Exclusivas', questions };
  }

  if (blockId === 'lenormand-1-18') {
    const slice = getStudyCardPool(['lenormand']).filter((c) => (c.number || 0) <= 18);
    return buildMixedCardQuestions(slice, 'Baralho Cigano · Cartas 1 a 18', { teachCount: 2, count: 5, topicId: 'majors' });
  }

  if (blockId === 'lenormand-19-36') {
    const slice = getStudyCardPool(['lenormand']).filter((c) => (c.number || 0) >= 19);
    return buildMixedCardQuestions(slice, 'Baralho Cigano · Cartas 19 a 36', { teachCount: 2, count: 5, topicId: 'majors' });
  }

  if (blockId === 'lenormand-spreads') {
    const lenCards = getStudyCardPool(['lenormand']);
    const lenSpreads = SPREADS.filter((s) => s.deckTag === 'lenormand');
    const pickedCards = shuffleWith(lenCards, rng);
    const pickedSpreads = shuffleWith(lenSpreads, rng);
    return {
      mode: 'block-lenormand-spreads',
      title: 'Baralho Cigano · Tiragens & Revisão',
      questions: [
        buildBlindCardQuestion(pickedCards[0], lenCards, 'majors', rng, 1, 4),
        buildSpreadQuestion(pickedSpreads[0], rng, 2),
        buildCardMeaningQuestion(pickedCards[1], lenCards, 'majors', rng, 3, 4),
        buildSpreadQuestion(pickedSpreads[1], rng, 4),
        buildCardsPairsQuestion(lenCards, 'majors', 'CIGANO · CONECTE OS PARES', 'Associe cada carta cigana às suas palavras-chave:', rng, 5),
        buildSpreadQuestion(pickedSpreads[2], rng, 6),
      ],
    };
  }

  if (blockId === 'prism-warm') {
    const slice = getStudyCardPool(['prism']).filter((c) => ['red', 'orange', 'yellow'].includes(c.suitId));
    return buildMixedCardQuestions(slice, 'Prism Oracle · Cores Quentes', { teachCount: 2, count: 5, topicId: 'majors' });
  }

  if (blockId === 'prism-cool') {
    const slice = getStudyCardPool(['prism']).filter((c) => ['green', 'blue', 'purple', 'pink'].includes(c.suitId));
    return buildMixedCardQuestions(slice, 'Prism Oracle · Cores Frias', { teachCount: 2, count: 5, topicId: 'majors' });
  }

  if (blockId === 'prism-neutral-spreads') {
    const prismAll = getStudyCardPool(['prism']);
    const neutral = prismAll.filter((c) => ['white', 'black'].includes(c.suitId));
    const prismSpreads = SPREADS.filter((s) => s.deckTag === 'prism');
    const pickedNeutral = shuffleWith(neutral, rng);
    const pickedSpreads = shuffleWith(prismSpreads, rng);
    return {
      mode: 'block-prism-neutral-spreads',
      title: 'Prism Oracle · Neutras & Tiragens',
      questions: [
        buildBlindCardQuestion(pickedNeutral[0], prismAll, 'majors', rng, 1, 4),
        buildSpreadQuestion(pickedSpreads[0], rng, 2),
        buildCardMeaningQuestion(pickedNeutral[1], prismAll, 'majors', rng, 3, 4),
        buildSpreadQuestion(pickedSpreads[1], rng, 4),
        buildBlindCardQuestion(pickedNeutral[2] || prismAll[0], prismAll, 'majors', rng, 5, 4),
        buildSpreadQuestion(pickedSpreads[2], rng, 6),
      ],
    };
  }

  // Fallback / marselha-review
  const marsPool = getStudyCardPool(['marselha']);
  return buildMixedCardQuestions(marsPool, 'Tarot de Marselha · Revisão Rápida', { count: 6 });
}

export function generateDailySession(todayKey, progress = null, selectedDeckIds = ['marselha']) {
  const summary = getStudyDecksSummary(selectedDeckIds);

  // Classic Marselha progressive daily session when only Marselha is selected
  if (summary.isMarselhaOnly) {
    const unlockedIdx = progress ? getUnlockedLevelIndex(progress) : 0;
    const rng = makeSeededRng(`lamina-daily-${todayKey}-u${unlockedIdx <= 2 ? 1 : unlockedIdx <= 6 ? 2 : 3}`);
    const suits = shuffleWith(SUITS, rng);

    if (unlockedIdx <= 2) {
      const earlyMajors = getMajorRange(0, 7);
      const pickedMajors = shuffleWith(earlyMajors, rng);
      return {
        mode: 'daily',
        title: 'Desafio Diário · Iniciante',
        questions: [
          buildSuitQuestion(suits[0], rng, 1, 3),
          buildBlindCardQuestion(pickedMajors[0], earlyMajors, 'majors', rng, 2, 3),
          buildSuitPairsQuestion(rng, 3),
          buildCardMeaningQuestion(pickedMajors[1], earlyMajors, 'majors', rng, 4, 3),
          buildSuitQuestion(suits[1], rng, 5, 3),
        ],
      };
    }

    if (unlockedIdx <= 6) {
      const pickedMajors = shuffleWith(MAJOR_CARDS, rng);
      return {
        mode: 'daily',
        title: 'Desafio Diário · Arcanos Maiores',
        questions: [
          buildBlindCardQuestion(pickedMajors[0], MAJOR_CARDS, 'majors', rng, 1, 3),
          buildSuitQuestion(suits[0], rng, 2, 4),
          buildCardMeaningQuestion(pickedMajors[1], MAJOR_CARDS, 'majors', rng, 3, 4),
          buildMajorPairsQuestion(rng, 4),
          buildBlindCardQuestion(pickedMajors[2], MAJOR_CARDS, 'majors', rng, 5, 4),
        ],
      };
    }

    const majors = shuffleWith(MAJOR_CARDS, rng);
    const minors = shuffleWith(MINOR_CARDS, rng);
    const spreads = shuffleWith(SPREADS.filter((s) => !s.deckTag), rng);
    const scenarios = shuffleWith(PRACTICE_SCENARIOS, rng);

    return {
      mode: 'daily',
      title: 'Desafio Diário · Marselha',
      questions: [
        buildBlindCardQuestion(majors[0], MAJOR_CARDS, 'majors', rng, 1, 4),
        buildSuitQuestion(suits[0], rng, 2, 4),
        buildCardMeaningQuestion(minors[0], MINOR_CARDS, 'minors', rng, 3, 4),
        buildSuitPairsQuestion(rng, 4),
        buildSpreadQuestion(spreads[0], rng, 5),
        buildScenarioQuestion(scenarios[0], rng, 6),
      ],
    };
  }

  // Multi-deck or non-Marselha daily session
  const seedKey = `lamina-daily-${todayKey}-${summary.ids.slice().sort().join(',')}`;
  const rng = makeSeededRng(seedKey);
  const pool = shuffleWith(getStudyCardPool(summary.ids), rng);
  const spreads = shuffleWith(getStudySpreadsPool(summary.ids), rng);

  const questions = [
    buildBlindCardQuestion(pool[0], pool, 'majors', rng, 1, 4),
    buildCardMeaningQuestion(pool[1], pool, 'majors', rng, 2, 4),
    buildCardsPairsQuestion(
      pool,
      'majors',
      `CONECTE OS PARES · ${summary.label.toUpperCase()}`,
      'Associe cada carta ao seu significado:',
      rng,
      3
    ),
    buildBlindCardQuestion(pool[2], pool, 'minors', rng, 4, 4),
    buildCardMeaningQuestion(pool[3], pool, 'minors', rng, 5, 4),
  ];

  if (spreads[0]) {
    questions.push(buildSpreadQuestion(spreads[0], rng, 6));
  }

  return {
    mode: 'daily',
    title: `Desafio Diário · ${summary.label}`,
    questions,
  };
}

export function generateModuleSession(moduleId, progress) {
  const rng = () => cryptoRandomFloat();

  if (moduleId === 'suits') {
    const ordered = prioritizeItems(SUITS, 'suit:', progress, rng);
    return {
      mode: 'module-suits',
      title: 'Arcanos & 4 Naipes',
      questions: [
        buildSuitQuestion(ordered[0], rng, 1),
        buildSuitQuestion(ordered[1], rng, 2),
        buildSuitPairsQuestion(rng, 3),
        buildSuitQuestion(ordered[2], rng, 4),
        buildSuitQuestion(ordered[3], rng, 5),
      ],
    };
  }

  if (moduleId === 'majors') {
    const ordered = prioritizeItems(MAJOR_CARDS, 'card:', progress, rng);
    return {
      mode: 'module-majors',
      title: '22 Arcanos Maiores',
      questions: [
        buildBlindCardQuestion(ordered[0], MAJOR_CARDS, 'majors', rng, 1),
        buildCardMeaningQuestion(ordered[1], MAJOR_CARDS, 'majors', rng, 2),
        buildBlindCardQuestion(ordered[2], MAJOR_CARDS, 'majors', rng, 3),
        buildMajorPairsQuestion(rng, 4),
        buildCardMeaningQuestion(ordered[3], MAJOR_CARDS, 'majors', rng, 5),
        buildBlindCardQuestion(ordered[4], MAJOR_CARDS, 'majors', rng, 6),
      ],
    };
  }

  if (moduleId === 'minors') {
    const ordered = prioritizeItems(MINOR_CARDS, 'card:', progress, rng);
    return {
      mode: 'module-minors',
      title: '56 Arcanos Menores',
      questions: [
        buildCardMeaningQuestion(ordered[0], MINOR_CARDS, 'minors', rng, 1),
        buildBlindCardQuestion(ordered[1], MINOR_CARDS, 'minors', rng, 2),
        buildCardMeaningQuestion(ordered[2], MINOR_CARDS, 'minors', rng, 3),
        buildCardMeaningQuestion(ordered[3], MINOR_CARDS, 'minors', rng, 4),
        buildBlindCardQuestion(ordered[4], MINOR_CARDS, 'minors', rng, 5),
        buildCardMeaningQuestion(ordered[5], MINOR_CARDS, 'minors', rng, 6),
      ],
    };
  }

  const orderedSpreads = prioritizeItems(SPREADS, 'spread:', progress, rng);
  const scenarios = shuffleWith(PRACTICE_SCENARIOS, rng);
  return {
    mode: 'module-spreads',
    title: 'Tiragens & Prática',
    questions: [
      buildSpreadQuestion(orderedSpreads[0], rng, 1),
      buildScenarioQuestion(scenarios[0], rng, 2),
      buildSpreadQuestion(orderedSpreads[1], rng, 3),
      buildScenarioQuestion(scenarios[1], rng, 4),
      buildScenarioQuestion(scenarios[2], rng, 5),
      buildSpreadQuestion(orderedSpreads[2], rng, 6),
    ],
  };
}

export function generateMistakesSession(weakItems = []) {
  const rng = () => cryptoRandomFloat();
  const allPool = getStudyCardPool(DECK_LIST.map((d) => d.id));
  const byStudyKey = new Map(allPool.map((c) => [c._studyKey, c]));
  const questions = [];
  let i = 0;

  for (const key of shuffleWith(weakItems, rng).slice(0, 6)) {
    i += 1;
    if (key.startsWith('suit:')) {
      const s = SUITS.find((x) => x.id === key.slice(5));
      if (s) questions.push(buildSuitQuestion(s, rng, i));
    } else if (key.startsWith('card:')) {
      const studyKey = key.slice(5);
      const c = byStudyKey.get(studyKey) || CARDS.find((x) => x.id === studyKey);
      if (c) {
        const sameDeckPool = allPool.filter((x) => (x.deckId || 'marselha') === (c.deckId || 'marselha'));
        const pool = sameDeckPool.length >= 4 ? sameDeckPool : allPool;
        const tid = c.arcana === 'major' ? 'majors' : 'minors';
        questions.push(
          i % 2 === 0
            ? buildBlindCardQuestion(c, pool, tid, rng, i)
            : buildCardMeaningQuestion(c, pool, tid, rng, i)
        );
      }
    } else if (key.startsWith('spread:')) {
      const sp = SPREADS.find((x) => x.id === key.slice(7));
      if (sp) questions.push(buildSpreadQuestion(sp, rng, i));
    } else if (key.startsWith('practice:')) {
      const sc = PRACTICE_SCENARIOS.find((x) => x.id === key);
      if (sc) questions.push(buildScenarioQuestion(sc, rng, i));
    }
  }

  return {
    mode: 'mistakes',
    title: 'Treino dos Meus Erros',
    questions,
  };
}

export function generateFlashcardDeck({
  selectedDeckIds = ['marselha'],
  filterSuitId = 'all',
  filterDeckId = 'all',
  onlyWeak = false,
  weakItems = [],
} = {}) {
  const rng = () => cryptoRandomFloat();
  let pool = getStudyCardPool(selectedDeckIds);
  if (onlyWeak) {
    const weakCardKeys = new Set(
      weakItems.filter((k) => k.startsWith('card:')).map((k) => k.slice(5))
    );
    pool = pool.filter((c) => weakCardKeys.has(c._studyKey) || weakCardKeys.has(c.id));
  } else {
    if (filterDeckId && filterDeckId !== 'all') {
      pool = pool.filter((c) => c.deckId === filterDeckId);
    }
    if (filterSuitId && filterSuitId !== 'all') {
      pool = pool.filter((c) => c.suitId === filterSuitId);
    }
  }
  return shuffleWith(pool, rng).slice(0, 14);
}
