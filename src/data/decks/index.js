// Registro central de baralhos do Lâmina — para adicionar um novo baralho,
// basta criar um arquivo em src/data/decks/<id>.js e incluí-lo em DECK_LIST.
import { CARDS } from '../deckData.js';
import { MARSELHA_DECK } from './marselha.js';
import { LILIFER_DECK, LILIFER_EXTRA_CARDS, LILIFER_META_BY_ID, LILIFER_IMAGE_VERSION } from './lilifer.js';
import { LENORMAND_DECK, LENORMAND_CARDS } from './lenormand.js';
import {
  PRISM_DECK,
  PRISM_CARDS,
  PRISM_COLORS,
  PRISM_COLORS_BY_ID,
  PRISM_CARD_IDS,
  PRISM_AUDIO_VERSION,
} from './prism.js';

export const DECK_LIST = [MARSELHA_DECK, LILIFER_DECK, LENORMAND_DECK, PRISM_DECK];

export const DECK_CATALOG = Object.fromEntries(DECK_LIST.map((deck) => [deck.id, deck]));

export function getDeckMeta(deckId) {
  return DECK_CATALOG[deckId] || MARSELHA_DECK;
}

export function deckHasCardAudio(deckId) {
  return Boolean(getDeckMeta(deckId).hasCardAudio);
}

export function buildDeckCards(deckId = 'marselha') {
  const deck = getDeckMeta(deckId);
  return typeof deck.buildCards === 'function' ? deck.buildCards() : CARDS;
}

export const ALL_CARDS_BY_ID = Object.fromEntries([
  ...CARDS.map((c) => [c.id, c]),
  ...LILIFER_EXTRA_CARDS.map((c) => [c.id, c]),
  ...LENORMAND_CARDS.map((c) => [c.id, c]),
  ...PRISM_CARDS.map((c) => [c.id, c]),
]);

export function resolveCardForDeck(cardId, deckId = 'marselha') {
  const base = ALL_CARDS_BY_ID[cardId];
  if (!base) return null;
  if (deckId === 'prism' || base.deckId === 'prism') {
    return base;
  }
  if (deckId === 'lenormand' || base.deckId === 'lenormand') {
    return base;
  }
  if (deckId === 'lilifer' || base.isLiliferExclusive) {
    const meta = LILIFER_META_BY_ID[cardId] || {};
    const imgVer = base.arcana === 'major' ? LILIFER_IMAGE_VERSION : 'lil1';
    return {
      ...base,
      ...meta,
      image: `/cards/lilifer/${cardId}.webp?v=${imgVer}`,
      deckId: 'lilifer',
    };
  }
  return base;
}

export const DECK_BADGE_META = {
  marselha: { id: 'marselha', shortName: 'Marselha', name: 'Tarot de Marselha', hex: '#C99B3B' },
  lilifer: { id: 'lilifer', shortName: 'Lilifer', name: 'The Lilifer Tarot', hex: '#9B4D6A' },
  lenormand: { id: 'lenormand', shortName: 'Cigano', name: 'Baralho Cigano', hex: '#2B6E4F' },
  prism: { id: 'prism', shortName: 'Prism', name: 'Prism Oracle', hex: '#6842F4' },
};

export function getCompatibleDeckIdsForSpread(spread) {
  if (!spread) return ['marselha'];
  if (spread.deckTag && DECK_CATALOG[spread.deckTag]) {
    return [spread.deckTag];
  }
  return DECK_LIST.filter((d) => !d.exclusiveSpreadsOnly).map((d) => d.id);
}

export function getDefaultDeckIdForSpread(spread) {
  const compatible = getCompatibleDeckIdsForSpread(spread);
  return compatible[0] || 'marselha';
}

let cachedAllDecksCards = null;

export function getAllDecksCards() {
  if (cachedAllDecksCards) return cachedAllDecksCards;
  cachedAllDecksCards = DECK_LIST.flatMap((deck) => {
    const cards = buildDeckCards(deck.id);
    const badge = DECK_BADGE_META[deck.id] || {
      id: deck.id,
      shortName: deck.shortName || deck.name,
      name: deck.name,
      hex: '#C99B3B',
    };
    return cards.map((card) => ({
      ...card,
      deckId: deck.id,
      _searchKey: `${deck.id}:${card.id}`,
      _deckShortName: badge.shortName,
      _deckName: badge.name,
      _deckHex: badge.hex,
    }));
  });
  return cachedAllDecksCards;
}

export {
  LILIFER_META_BY_ID,
  LILIFER_EXTRA_CARDS,
  LENORMAND_CARDS,
  PRISM_CARDS,
  PRISM_COLORS,
  PRISM_COLORS_BY_ID,
  PRISM_CARD_IDS,
  PRISM_AUDIO_VERSION,
};
