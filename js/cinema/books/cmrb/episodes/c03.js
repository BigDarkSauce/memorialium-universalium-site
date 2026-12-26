// Station c03 of Conscious Mind, Resonant Brain, "Cooperation and competition: the shunting network": the module the book
// loads (js/cinema/books/cmrb/reg/c03.js); the contract is tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md).
export { makeEpisode } from './c03-film.js';
export { PLAY, INDEX, CREDIT, CAST, ANCHORS } from './c03-play.js';
export { PROOFS } from './c03-rigor.js';

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c03d1', title: 'Below rest: the adaptation level and noise suppression', scene: 'window', blurb: 'Inhibition that can push a cell below rest: the Weber factor, the adaptation level C/(B + C), why excitation must win, uniform patterns silenced, matched patterns amplified, and the contour-detecting stamp.', load: () => import('./c03-d1.js') }),
  Object.freeze({ id: 'c03d2', title: 'Stable markets: the ABC theorem and Smale\'s warning', scene: 'gardens', blurb: 'Firms that watch one price and grow only at a profit settle to balanced books; a pendulum of many starts; and three pools that compete in a circle and never rest.', load: () => import('./c03-d2.js') }),
]);
