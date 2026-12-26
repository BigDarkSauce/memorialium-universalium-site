/**
 * Film c20 of Conscious Mind, Resonant Brain, "Adaptively timed learning": the module the book loads
 * (js/cinema/books/cmrb/reg/c20.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c20.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c20-sets.js and
 * ./c20-sets2.js; the hold (water wheels timed by the learner) is ./c20-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT } from './c20-play.js';
import { SETS1 } from './c20-sets.js';
import { SETS2 } from './c20-sets2.js';
import { HOLD } from './c20-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c20-play.js';
export { PROOFS } from './c20-rigor.js';

/** This film's own anchors (concrete nouns, checked by js/core/cinema/metaphor.js with the station palette). */
export const ANCHORS = G('Pond and bridge', A('ripple', 'rings of stones of every size crossing one float'), A('rope', 'held taut across the gap in a footbridge'), A('dam', 'a stone wall holding back a reservoir'), A('metronome', 'a brass beat that releases the bowstring'));

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c20d1', title: 'The spectral timing derivation, step by step', scene: 'graded-hourglasses', blurb: 'Channels fill toward one level at their own speeds, pour over lips onto wheels through leaking buckets, and gold showered at the reward collects in the pans of the wheels turning then.', load: () => import('./c20-d1.js') }),
  Object.freeze({ id: 'c20d2', title: 'Consciousness, consolidation and BDNF', scene: 'graded-hourglasses', blurb: 'A sundial beside a measuring chain; a scaffold that must stay until the mortar sets; and a bellows whose own hot air makes its next puff stronger.', load: () => import('./c20-d2.js') }),
  Object.freeze({ id: 'c20d3', title: 'Dopamine, calcium spectra and basal ganglia gating', scene: 'sluice-blocks', blurb: 'A canal whose weir learns to open as the boat arrives; a fuse of popping clusters; and a sluice over a tipping bucket that repeats while it is held open.', load: () => import('./c20-d3.js') }),
  Object.freeze({ id: 'c20d4', title: 'Autism, the circadian pacemaker and imitation', scene: 'sluice-blocks', blurb: 'A mill whose sluices are set wrong and keep each other wrong; a tide that never stops turning a walled-in wheel; and a mirror flash that teaches where to look.', load: () => import('./c20-d4.js') }),
]);
