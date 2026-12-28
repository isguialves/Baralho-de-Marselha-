// Catálogo multi-baralho + dados completos em pt-BR do The Lilifer Tarot (Marion Costentin)
import { CARDS } from './deckData.js';

export const DECK_CATALOG = {
  marselha: {
    id: 'marselha',
    shortName: 'Marselha',
    name: 'Tarot de Marselha (CBD 1760)',
    cardCount: 78,
    backImage: '/cards/back.webp?v=cbd1',
    author: 'Nicolas Conver (1760) · Rest. Dr. Yoav Ben-Dov',
    subtitle: '78 lâminas históricas clássicas',
    hasCardAudio: true,
  },
  lilifer: {
    id: 'lilifer',
    shortName: 'Lilifer',
    name: 'The Lilifer Tarot',
    cardCount: 80,
    backImage: '/cards/lilifer/back.webp?v=lil1',
    author: 'Marion Costentin / Little Darkness (2023)',
    subtitle: '80 lâminas autorais em aquarela (+ Lilith & Lúcifer)',
    hasCardAudio: false,
  },
};

export function getDeckMeta(deckId) {
  return DECK_CATALOG[deckId] || DECK_CATALOG.marselha;
}

// Correspondências e afirmações do manual do The Lilifer Tarot traduzidas/adaptadas para pt-BR
export const LILIFER_META_BY_ID = {
  m00: {
    liliferElement: 'Ar',
    planet: 'Urano',
    stones: 'Ágata, aventurina, turmalina',
    herbs: 'Cedro, gerânio, hortelã-pimenta',
    affirmation: 'A cada dia recebo novas escolhas.',
  },
  m01: {
    liliferElement: 'Ar',
    planet: 'Mercúrio',
    stones: 'Citrino, olho-de-tigre, opala de fogo',
    herbs: 'Alecrim, baunilha, manjerona',
    affirmation: 'Sou um com as forças que me criaram.',
  },
  m02: {
    liliferElement: 'Água',
    planet: 'Lua',
    stones: 'Pedra-da-lua, pérola, labradorita',
    herbs: 'Acácia, sândalo, almíscar, amêndoa',
    affirmation: 'Entrego-me ao saber sagrado que habita em mim.',
  },
  m03: {
    liliferElement: 'Terra',
    planet: 'Vênus',
    stones: 'Peridoto, esmeralda, quartzo rosa',
    herbs: 'Rosa, milho, morango, trevo',
    affirmation: 'Eu dou e recebo em perfeita confiança e harmonia.',
  },
  m04: {
    liliferElement: 'Fogo',
    planet: 'Marte',
    zodiac: 'Áries',
    stones: 'Safira, rubi',
    herbs: 'Mogno, carvalho, louro, gengibre',
    affirmation: 'Sou a mente soberana e a mão firme.',
  },
  m05: {
    liliferElement: 'Terra',
    planet: 'Vênus',
    zodiac: 'Touro',
    stones: 'Diamante, topázio, lápis-lazúli',
    herbs: 'Maçã, lavanda, sálvia',
    affirmation: 'Honro tanto o aprendiz quanto o mestre dentro de mim.',
  },
  m06: {
    liliferElement: 'Ar',
    planet: 'Mercúrio',
    zodiac: 'Gêmeos',
    stones: 'Ágata, crisocola',
    herbs: 'Rosa, alho, ginseng, orquídea',
    affirmation: 'Sou senhor da minha mente e escolho em harmonia com minha verdade.',
  },
  m07: {
    liliferElement: 'Água',
    planet: 'Lua',
    zodiac: 'Câncer',
    stones: 'Âmbar, pirita, calcedônia',
    herbs: 'Íris, erva-de-são-joão, oliveira',
    affirmation: 'Conquisto com amor e coração confiante.',
  },
  m08: {
    liliferElement: 'Terra',
    planet: 'Vênus',
    zodiac: 'Libra',
    stones: 'Cornalina, olho-de-gato, esmeralda',
    herbs: 'Violeta, babosa, alho, madressilva',
    affirmation: 'Sou justo com os outros e justo comigo mesmo.',
  },
  m09: {
    liliferElement: 'Terra',
    planet: 'Terra',
    zodiac: 'Virgem',
    stones: 'Quartzo fumê, peridoto',
    herbs: 'Sálvia, camomila, angélica',
    affirmation: 'Coragem é caminhar em direção ao desconhecido.',
  },
  m10: {
    liliferElement: 'Fogo',
    planet: 'Júpiter',
    stones: 'Opala, aventurina, ametista',
    herbs: 'Margarida, trevo, jasmim, álamo',
    affirmation: 'Confio no fluxo da vida para me levar aonde preciso estar.',
  },
  m11: {
    liliferElement: 'Fogo',
    planet: 'Sol',
    zodiac: 'Leão',
    stones: 'Olho-de-gato, crisólita, jaspe',
    herbs: 'Girassol, cacau, tomilho, pimenta caiena',
    affirmation: 'A verdadeira força mora na bondade do meu coração.',
  },
  m12: {
    liliferElement: 'Água',
    planet: 'Netuno',
    stones: 'Cianita, lápis-lazúli, água-marinha',
    herbs: 'Uva, hera, lótus, algas',
    affirmation: 'Acolho novas perspectivas com a mente aberta.',
  },
  m13: {
    liliferElement: 'Água',
    planet: 'Plutão, Marte',
    zodiac: 'Escorpião',
    stones: 'Lágrima-de-apache, obsidiana, pedra-sanguínea',
    herbs: 'Amora, cacto, choupo',
    affirmation: 'Despeço-me do que não me cabe mais e solto sem medo de me perder.',
  },
  m14: {
    liliferElement: 'Fogo',
    planet: 'Júpiter',
    zodiac: 'Sagitário',
    stones: 'Quartzo arco-íris, ametista, kunzita',
    herbs: 'Valeriana, dente-de-leão, equinácea',
    affirmation: 'Restauro a harmonia na minha mente e no meu corpo.',
  },
  m15: {
    liliferElement: 'Terra',
    planet: 'Saturno',
    zodiac: 'Capricórnio',
    stones: 'Ônix negro, azeviche, hematita',
    herbs: 'Artemísia, cravo, alecrim, figo',
    affirmation: 'Liberto-me das ilusões e limites criados por um ego medroso.',
  },
  m16: {
    liliferElement: 'Fogo',
    planet: 'Marte',
    stones: 'Rubi, magnetita, granada',
    herbs: 'Urze, mil-folhas, tabaco',
    affirmation: 'Acolho as revelações e dou boas-vindas a um novo paradigma.',
  },
  m17: {
    liliferElement: 'Água',
    planet: 'Urano',
    zodiac: 'Aquário',
    stones: 'Turquesa, quartzo transparente',
    herbs: 'Jasmim, campânula, escutelária',
    affirmation: 'A esperança é o caminho para a realização dos meus sonhos.',
  },
  m18: {
    liliferElement: 'Água',
    planet: 'Netuno, Júpiter',
    zodiac: 'Peixes',
    stones: 'Pedra-da-lua, selenita, pérola',
    herbs: 'Sândalo, urtiga, eucalipto',
    affirmation: 'Reconheço meus medos e tenho coragem de encarar a escuridão.',
  },
  m19: {
    liliferElement: 'Fogo',
    planet: 'Sol',
    stones: 'Pedra-do-sol, âmbar, olho-de-tigre',
    herbs: 'Girassol, camomila, calêndula, angélica',
    affirmation: 'A alegria transborda quando sigo meu coração e falo minha verdade.',
  },
  m20: {
    liliferElement: 'Fogo',
    planet: 'Plutão',
    stones: 'Hematita, malaquita, opala de fogo',
    herbs: 'Violeta, papoula, calêndula',
    affirmation: 'Sou grato pelo caminho percorrido e pelas lições aprendidas.',
  },
  m21: {
    liliferElement: 'Terra',
    planet: 'Saturno',
    stones: 'Lápis-lazúli, ônix',
    herbs: 'Rosa, louro, hera',
    affirmation: 'Eu volto para casa em mim mesmo.',
  },
};

// As 2 cartas exclusivas do The Lilifer Tarot (mantêm a mesma energia direita ou invertida)
export const LILIFER_EXTRA_CARDS = [
  {
    id: 'm22',
    number: 22,
    roman: '✦',
    numeral: '✦',
    arcana: 'major',
    suitId: 'major',
    suitPt: 'Arcanos Maiores',
    element: 'Princípio Feminino',
    hex: '#C99B3B',
    name: 'Lilith',
    pt: 'Lilith',
    image: '/cards/lilifer/m22.webp?v=lil1',
    keywords: ['Independência', 'Paixão', 'Amor-próprio', 'Coragem'],
    meaning:
      'Lilith pertence ao Princípio Feminino e traz os dons da paixão, independência, amor-próprio e bravura. Aliada do fogo interior, ensina que toda transformação verdadeira pede entrega e coragem. Convida você a se libertar das expectativas alheias e dançar no ritmo do próprio tambor.',
    reversedMeaning:
      'No The Lilifer Tarot, Lilith mantém exatamente a mesma energia tanto na posição normal quanto invertida: um chamado inspirador à autonomia, coragem e fidelidade à sua própria voz.',
    advice:
      'Onde você tem se moldado demais para caber nas expectativas dos outros? Resgate hoje sua autonomia com firmeza e paixão.',
    symbolism:
      'No traço em aquarela do Lilifer Tarot, Lilith abraça um lobo sob o glifo da Lua Negra, estrelas e uma serpente flamejante — união entre instinto selvagem, soberania e proteção interior.',
    affirmation: 'Eu honro minha autonomia, meu fogo interior e sigo o ritmo da minha própria verdade.',
    liliferElement: 'Fogo · Princípio Feminino',
    planet: 'Lua Negra (Lilith)',
    noReversalEnergy: true,
    isLiliferExclusive: true,
  },
  {
    id: 'm23',
    number: 23,
    roman: '✦',
    numeral: '✦',
    arcana: 'major',
    suitId: 'major',
    suitPt: 'Arcanos Maiores',
    element: 'Princípio Masculino',
    hex: '#C99B3B',
    name: 'Lucifer',
    pt: 'Lúcifer',
    image: '/cards/lilifer/m23.webp?v=lil1',
    keywords: ['Vitalidade', 'Desejo', 'Autorrealização', 'Ação'],
    meaning:
      'Lúcifer pertence ao Princípio Masculino (o Portador da Luz) e traz os dons do desejo, vitalidade, autorrealização e orgulho saudável. Ensina que buscar realizar os próprios desejos não é egoísmo e que julgar os outros desperdiça energia vital. Convida você a se afirmar e agir na direção dos seus objetivos.',
    reversedMeaning:
      'No The Lilifer Tarot, Lúcifer mantém exatamente a mesma energia tanto na posição normal quanto invertida: uma influência empoderadora para afirmar seu valor e agir com clareza rumo às suas metas.',
    advice:
      'Assuma sem culpa o que você realmente deseja construir agora e dê um passo concreto na direção das suas metas.',
    symbolism:
      'Na aquarela do Lilifer Tarot, a figura dourada alada carrega a estrela luminosa acima da cabeça cercada por serpente, flechas e chamas — símbolo de clareza mental, impulso criativo e protagonismo.',
    affirmation: 'Eu afirmo meu valor sem culpa e ajo com clareza em direção aos meus objetivos.',
    liliferElement: 'Luz · Princípio Masculino',
    planet: 'Estrela da Manhã (Vênus)',
    noReversalEnergy: true,
    isLiliferExclusive: true,
  },
];

export function buildDeckCards(deckId = 'marselha') {
  if (deckId !== 'lilifer') {
    return CARDS;
  }
  const mapped = CARDS.map((card) => {
    const meta = LILIFER_META_BY_ID[card.id] || {};
    return {
      ...card,
      ...meta,
      image: `/cards/lilifer/${card.id}.webp?v=lil1`,
      deckId: 'lilifer',
    };
  });
  // Inserir Lilith (m22) e Lúcifer (m23) logo após O Mundo (m21)
  const worldIdx = mapped.findIndex((c) => c.id === 'm21');
  if (worldIdx >= 0) {
    mapped.splice(
      worldIdx + 1,
      0,
      ...LILIFER_EXTRA_CARDS.map((c) => ({ ...c, deckId: 'lilifer' }))
    );
  } else {
    mapped.push(...LILIFER_EXTRA_CARDS.map((c) => ({ ...c, deckId: 'lilifer' })));
  }
  return mapped;
}

export const ALL_CARDS_BY_ID = Object.fromEntries([
  ...CARDS.map((c) => [c.id, c]),
  ...LILIFER_EXTRA_CARDS.map((c) => [c.id, c]),
]);

export function resolveCardForDeck(cardId, deckId = 'marselha') {
  const base = ALL_CARDS_BY_ID[cardId];
  if (!base) return null;
  if (deckId === 'lilifer' || base.isLiliferExclusive) {
    const meta = LILIFER_META_BY_ID[cardId] || {};
    return {
      ...base,
      ...meta,
      image: `/cards/lilifer/${cardId}.webp?v=lil1`,
      deckId: 'lilifer',
    };
  }
  return base;
}
