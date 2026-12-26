/**
 * Film c04 of Conscious Mind, Resonant Brain, "Feeling's first circuits: conditioning and the gated dipole": the module the
 * book loads (js/cinema/books/cmrb/reg/c04.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c04.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c04-sets.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c04-play.js';
import { SETS } from './c04-sets.js';
import { HOLD } from './c04-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c04-play.js';
export { PROOFS } from './c04-rigor.js';

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c04d1', title: 'Normalisation in learning: peak shift and partial reward', scene: 'relief', blurb: 'Sand scooped from a curved tray leans away from the punished colour, then a fixed measure refills it higher than ever; a wheel spun faster by rare rewards, and a shuttle box where relief is cancelled.', load: () => import('./c04d1.js') }),
]);
