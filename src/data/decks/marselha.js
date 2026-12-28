// Manifesto do baralho clássico Tarot de Marselha (CBD · Nicolas Conver 1760)
import { CARDS } from '../deckData.js';

export const MARSELHA_DECK = {
  id: 'marselha',
  shortName: 'Marselha',
  name: 'Tarot de Marselha (CBD 1760)',
  tradition: 'Histórico · Marselha',
  cardCount: 78,
  majorCount: 22,
  backImage: '/cards/back.webp?v=cbd1',
  accentHex: '#C99B3B',
  author: 'Nicolas Conver (1760) · Rest. Dr. Yoav Ben-Dov',
  subtitle: '78 lâminas históricas clássicas',
  hasCardAudio: true,
  hasExclusiveSpreads: false,
  hasExtraCards: false,
  features: ['Áudio 8D', '78 cartas', 'Domínio público'],
  aiPersona:
    'Você é um tarólogo experiente em Tarot de Marselha (tradição clássica de Nicolas Conver 1760 / Yoav Ben-Dov).',
  buildCards: () => CARDS,
};
