/**
 * Film rf25 of the CMRB foundations (book cmrbf), "Sound, the cochlea and pitch": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf25.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf25.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf25-sets.js and ./rf25-sets2.js. The
 * station's hold, "Hear what is not there", is the scene `hear`, after the comb, as the plan places it. The ear has physical
 * structure, but no approved three-dimensional probe of the cochlea exists (js/core/reason/structure.js lists rubisco, rh and
 * kcsa), so the film opens none: its flume, ladder, shells, harp, ratchet and bells are analogies and diagrams, said so in its notes.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './rf25-play.js';
import { SETS1 } from './rf25-sets.js';
import { SETS2, HOLD } from './rf25-sets2.js';
import * as V from './rf25-values.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf25-play.js';
export { PROOFS } from './rf25-rigor.js';
export { HOLD };

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf25d1', title: 'Where the sound is', scene: 'space', blurb: `A rope bridge carries two pulses from its banks, the left one first when the sound is on the left; the lantern where they meet burns, the fifth of seven for a lead of 0.2 ms (a path 0.2 m longer is ${V.ITD.path} ms); a stone head carries Woodworth's derivation, r(θ + sin θ)/c, ${V.ITD.w30} ms at 30° and ${V.ITD.w90} ms at 90° for high tones, ${V.ITD.low90} ms at 90° for low ones; phase stops telling time above ${V.ITD.lim} Hz, and level takes over; barn owls have the bridge's maps, mammals' are disputed.`, load: () => import('./rf25-d1.js') }),
  Object.freeze({ id: 'rf25d2', title: 'Two tunes at once', scene: 'comb', blurb: `Two combs under one set of bells claim the tones of two voices, ${V.STREAMS.p1} Hz taking 200, 400, 600, 800 and ${V.STREAMS.p2} Hz the rest, each tone once; a gallop of A and B splits into two streams when B moves from ${V.ABA.B[0]} to ${V.ABA.B[1]} Hz; and a vowel keeps its formants while its harmonics move, log₂(F2/F1) ${V.FORM.rHod} for hod and ${V.FORM.rHeed} for heed at any scale.`, load: () => import('./rf25-d2.js') }),
]);
