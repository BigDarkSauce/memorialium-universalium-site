// Episode 1, "The MIU game": the module the registry loads (js/cinema/episodes/index.js). The contract of an episode module
// (tests/cinema-episodes.test.mjs): makeEpisode, PLAY, INDEX, CREDIT, CAST (the cast it shows, with rigor), PROOFS.
import { PALETTES } from '../palettes.js';
import { PROOFS as ALL } from '../rigor.js';

export { makeEpisode } from './ep01-miu.js';
export { createHold } from './ep01-hold.js';
export { PLAY, INDEX, CREDIT } from './ep01-play.js';
export const CAST = PALETTES.miu.cast;
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => id.startsWith('miu.'))));

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep01d1', title: 'The count decides', scene: 'shadow', blurb: 'The converse: every string the count allows is a theorem, so counting decides the MIU game.', load: () => import('./ep01-d1.js') }),
]);
