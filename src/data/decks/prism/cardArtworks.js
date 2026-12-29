import { WARM_ARTWORKS } from './artworksWarm.jsx';
import { COOL_ARTWORKS } from './artworksCool.jsx';
import { NEUTRAL_ARTWORKS } from './artworksNeutral.jsx';

export const CARD_ARTWORKS = {
  ...WARM_ARTWORKS,
  ...COOL_ARTWORKS,
  ...NEUTRAL_ARTWORKS,
};
