// Re-export de compatibilidade — o registro oficial agora vive em src/data/decks/
export {
  DECK_LIST,
  DECK_CATALOG,
  getDeckMeta,
  deckHasCardAudio,
  buildDeckCards,
  ALL_CARDS_BY_ID,
  resolveCardForDeck,
  LILIFER_META_BY_ID,
  LILIFER_EXTRA_CARDS,
} from './decks/index.js';
