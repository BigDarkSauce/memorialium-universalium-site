/**
 * Film rf24 of the CMRB foundations (book cmrbf), "Two eyes: binocular geometry and disparity": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf24.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf24.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf24-sets.js and ./rf24-sets2.js. The
 * station's hold, "Put it on the horopter", is the scene `place`, as the plan places it. Eyes have physical structure, but no
 * approved three-dimensional probe of the eye or of cortex exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so
 * the film opens none: its lighthouses, garden and wall are analogies and diagrams drawn to scale, said so in its notes.
 */
import { makeDive } from '../../../dive-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf24-play.js';
import { SETS1, HOLD as H0 } from './rf24-sets.js';
import { SETS2 } from './rf24-sets2.js';
import * as V from './rf24-values.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf24-play.js';
export { PROOFS } from './rf24-rigor.js';

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const HOLD = Object.freeze({ ...H0, createHold: (host, opts) => createDialHold(host, { ...opts, hold: { ...opts.hold, judge: H0.judge, readout: H0.readout } }) });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf24d1', title: 'Which goes with which', scene: 'two', blurb: `Two rows of identical lanterns strung with every possible thread: n lanterns a row give n² threads and only n true, ${V.CAND[2].correct} of ${V.CAND[2].total} for four; a random-dot stereogram whose band no single image holds is found by matching first; uniqueness, continuity and ordering prune the threads, and a thin pole breaks ordering; the venetian blind keeps ${V.BLIND.kept} of ${V.BLIND.total} candidates; a network where agreeing threads help and rivals on one line of sight compete ends with the true matches at ${V.NET.right.join(', ')} and the false ones at ${V.NET.d1} and ${V.NET.d2}.`, load: () => import('./rf24-d1.js') }),
  Object.freeze({ id: 'rf24d2', title: 'Fusing, hiding and rivalling', scene: 'merge', blurb: `Two dunes of sand of width ${V.SIGMA} pushed apart stay one hill up to a separation of ${V.FUSE.limit} and split into two summits past it; measured fusion of blurred edges grows from ${V.PANUM.sharp[0]} to ${V.PANUM.sharp[1]} arcminutes for sharp ones as 2.4 times the blur plus 3, slower than our dunes predict; a fence before a wall leaves a strip of ${V.STRIP.cm} cm seen by one eye alone, on that eye's side, which the brain reads as depth; and two bells take turns as competition and fatigue trade dominance every ${V.RIVAL.mean} s in our toy, every few seconds in people.`, load: () => import('./rf24-d2.js') }),
]);
