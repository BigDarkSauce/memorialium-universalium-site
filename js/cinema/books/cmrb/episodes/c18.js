/**
 * Film c18 of Conscious Mind, Resonant Brain, "From knowing to feeling": the module the book loads
 * (js/cinema/books/cmrb/reg/c18.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c18.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c18-sets.js and
 * ./c18-sets2.js; the hold (pair, sate, shock, flood in the hearth house) is ./c18-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c18-play.js';
import { SETS1 } from './c18-sets.js';
import { SETS2 } from './c18-sets2.js';
import { HOLD } from './c18-hold.js';

export { PLAY, INDEX, CREDIT, CAST, ANCHORS } from './c18-play.js';
export { PROOFS } from './c18-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c18d1', title: 'The thought experiment: outstars, drives and avalanches', scene: 'village-bell', blurb: 'A camera whose shutter is a sampling signal; a herald\'s bell rung just before the actors; one bell heard by every camera; five doors for the circuits of Figure 13.18; and a fuse burning along stamp presses that arousal starts, speeds and stops.', load: () => import('./c18-d1.js') }),
  Object.freeze({ id: 'c18d2', title: 'Deriving the transmitter and the gated dipole', scene: 'fear-relief', blurb: 'A cistern refilled by a spring and drained through a sluice: the transmitter law in three steps, its equilibrium line by line, its overshoot and undershoot; twin cisterns derive ON, OFF and their ratio; a flood in the shared inflow tips the seesaw, and Figure 13.33\'s slip is struck beside the truth.', load: () => import('./c18-d2.js') }),
  Object.freeze({ id: 'c18d3', title: 'Conditioning data: timing, blocking, minimal prediction and Aplysia', scene: 'lantern-back', blurb: 'A spark that must fall just before the powder; messengers at a city gate, trusted, ignored or overshadowed; two saplings sharing one pot under a lamp; and a lock that opens only with an object key and an incentive key.', load: () => import('./c18-d3.js') }),
  Object.freeze({ id: 'c18d4', title: 'Synchronisation, READ and lifelong learning', scene: 'village-bell', blurb: 'Ropes from a face and a turkey to two bells, tangled until a loop holds one; a mill whose water returns upstream, stored against small gusts and flipped by a flood; and two clay tablets that keep only the difference of their tallies.', load: () => import('./c18-d4.js') }),
  Object.freeze({ id: 'c18d5', title: 'Reconsolidation, trauma and why inhibitors do not extinguish', scene: 'tonic-dial', blurb: 'A wax seal softened when the letter is opened and resealable only for a few hours; a hearth whose fire shades every other lamp until its traces are extinguished; and two bells with forecast cards, storm and calm, of which only the storm is unlearned.', load: () => import('./c18-d5.js') }),
]);
