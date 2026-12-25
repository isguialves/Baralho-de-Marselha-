// Lâmina — Tarot de Marselha Study Engine
// Generates Duolingo-style exercises from the 78 Tarot de Marselha (CBD / Conver 1760) cards, 5 families & 6 classical spreads.

import { CARDS, SUITS } from '../data/deckData.js';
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

function buildSuitQuestion(suit, rng, idxSeed) {
  const trait = SUIT_TRAITS[suit.id];
  const distractors = pickMany(SUITS, 3, rng, new Set([suit.id]));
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

function buildBlindCardQuestion(card, pool, topicId, rng, idxSeed) {
  const distractors = pickMany(pool, 3, rng, new Set([card.id]));
  return {
    id: `q-blind-${card.id}-${idxSeed}`,
    type: 'blind-3d',
    topicId,
    itemKey: `card:${card.id}`,
    badge: topicId === 'majors' ? 'XILOGRAVURA 3D · ARCANO MAIOR' : 'XILOGRAVURA 3D · ARCANO MENOR',
    prompt: 'Observe a lâmina clássica de Marselha em 3D. Qual carta é esta?',
    card,
    options: shuffleWith([card, ...distractors], rng).map((c) => ({
      id: c.id,
      label: c.arcana === 'major' ? `${c.numeral} · ${c.pt}` : c.pt,
      sublabel: c.name,
      hex: c.hex,
    })),
    correctId: card.id,
    explanation: `${card.pt} (${card.name}): ${firstSentence(card.meaning)}`,
  };
}

function buildCardMeaningQuestion(card, pool, topicId, rng, idxSeed) {
  const distractors = pickMany(pool, 3, rng, new Set([card.id]));
  const askKeywords = rng() < 0.45;

  if (askKeywords) {
    return {
      id: `q-card-kw-${card.id}-${idxSeed}`,
      type: 'multiple-choice',
      topicId,
      itemKey: `card:${card.id}`,
      badge: topicId === 'majors' ? 'ARCANOS MAIORES · PALAVRAS-CHAVE' : 'ARCANOS MENORES · PALAVRAS-CHAVE',
      prompt: `Quais palavras-chave melhor resumem "${card.pt}" (${card.suitPt})?`,
      options: shuffleWith([card, ...distractors], rng).map((c) => ({
        id: c.id,
        label: (c.keywords || []).join(' · '),
      })),
      correctId: card.id,
      explanation: `${card.pt}: ${firstSentence(card.meaning)}`,
    };
  }

  return {
    id: `q-card-meaning-${card.id}-${idxSeed}`,
    type: 'multiple-choice',
    topicId,
    itemKey: `card:${card.id}`,
    badge: topicId === 'majors' ? 'ARCANOS MAIORES · SIGNIFICADO' : 'ARCANOS MENORES · SIGNIFICADO',
    quote: firstSentence(card.meaning, 175),
    prompt: 'A qual lâmina pertence este significado?',
    options: shuffleWith([card, ...distractors], rng).map((c) => ({
      id: c.id,
      label: c.pt,
      sublabel: `${c.suitPt} · ${c.name}`,
      hex: c.hex,
    })),
    correctId: card.id,
    explanation: `${card.pt} (${card.suitPt}) — ${(card.keywords || []).join(', ')}.`,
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

export function generateDailySession(todayKey) {
  const rng = makeSeededRng(`lamina-daily-${todayKey}`);
  const suits = shuffleWith(SUITS, rng);
  const majors = shuffleWith(MAJOR_CARDS, rng);
  const minors = shuffleWith(MINOR_CARDS, rng);
  const spreads = shuffleWith(SPREADS, rng);
  const scenarios = shuffleWith(PRACTICE_SCENARIOS, rng);

  return {
    mode: 'daily',
    title: 'Desafio Diário · Marselha',
    questions: [
      buildBlindCardQuestion(majors[0], MAJOR_CARDS, 'majors', rng, 1),
      buildSuitQuestion(suits[0], rng, 2),
      buildCardMeaningQuestion(minors[0], MINOR_CARDS, 'minors', rng, 3),
      buildSuitPairsQuestion(rng, 4),
      buildSpreadQuestion(spreads[0], rng, 5),
      buildScenarioQuestion(scenarios[0], rng, 6),
    ],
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

  // spreads & practice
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
  const questions = [];
  let i = 0;

  for (const key of shuffleWith(weakItems, rng).slice(0, 6)) {
    i += 1;
    if (key.startsWith('suit:')) {
      const s = SUITS.find((x) => x.id === key.slice(5));
      if (s) questions.push(buildSuitQuestion(s, rng, i));
    } else if (key.startsWith('card:')) {
      const c = CARDS.find((x) => x.id === key.slice(5));
      if (c) {
        const pool = c.arcana === 'major' ? MAJOR_CARDS : MINOR_CARDS;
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
  filterSuitId = 'all',
  onlyWeak = false,
  weakItems = [],
} = {}) {
  const rng = () => cryptoRandomFloat();
  let pool = CARDS;
  if (onlyWeak) {
    const weakCardIds = new Set(
      weakItems.filter((k) => k.startsWith('card:')).map((k) => k.slice(5))
    );
    pool = CARDS.filter((c) => weakCardIds.has(c.id));
  } else if (filterSuitId && filterSuitId !== 'all') {
    pool = CARDS.filter((c) => c.suitId === filterSuitId);
  }
  return shuffleWith(pool, rng).slice(0, 14);
}
