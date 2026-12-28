/**
 * Film rf21 of the CMRB foundations (book cmrbf), "Learning rules and why they converge": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf21.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf21.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf21-sets.js and ./rf21-sets2.js; the
 * station's hold "Teach a prototype" is the scene `candle`, after the balance. No scene's subject is a physical structure the
 * owner has approved in 3D, so the film opens none.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf21-play.js';
import { SETS1 } from './rf21-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings, createHold } from './rf21-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf21-play.js';
export { PROOFS } from './rf21-rigor.js';
export { judge, readout, holdLayout, readings, createHold };

/** The hold "Teach a prototype": when tablet one's candle burns, and the learning rate. */
export const HOLD = Object.freeze({
  id: 'candle', start: START, dials: DIALS, title: 'Teach a prototype', createHold,
  goal: 'Bring tablet one within 0.05 of stamp one while tablet two moves less than 0.01.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time ?? 0),
  camera: Object.freeze({ pos: [-0.5, 1.6, 9.6], look: [-1.7, -0.6, 0], span: 7.8, phone: Object.freeze({ look: [-4.05, -0.75, 0.2], span: 3.6 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf21d1', title: 'Competition, normalisation and forgetting', scene: 'prototype', blurb: 'Magnets drawn across two heaps of iron filings: the nearer magnet slides toward each filing and ends at its heap\'s centre, (1.002, 0.098) and (0.102, 1.002), while one placed far away never moves; Hebb plus normalisation becomes Oja\'s rule, a compass needle that settles at unit length on the long axis, (0.7077, 0.7065), where plain Hebb grows to 12060.4; only the principal eigenvector is a stable rest; and a chalk board overwritten beside a cabinet of separate slates: our small network forgets task A, 100 to 2 percent, while a matching categoriser keeps both.', load: () => import('./rf21-d1.js') }),
  Object.freeze({ id: 'rf21d2', title: 'The biology of plasticity', scene: 'bowl', blurb: 'A box that opens only when two keys turn together: the NMDA receptor passes calcium only when transmitter is bound and the cell is depolarised; a large fast calcium rise strengthens the synapse, a modest prolonged one weakens it; spike order within some 20 ms picks the sign, which a rate rule cannot see; and which of the models\' claims these findings support and which stay hypotheses.', load: () => import('./rf21-d2.js') }),
]);
