/**
 * Film rf13 of the CMRB foundations (book cmrbf), "Competition: shunting, normalisation and winner-take-all": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf13.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf13.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf13-sets.js and ./rf13-sets2.js; the
 * station's hold "Tune the choice" is the scene `choose`, after the tie.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels, W5, W6 } from './rf13-play.js';
import { T5 } from './rf07-sets.js';
import { T6 } from './rf12-sets.js';
import { SETS1 } from './rf13-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold, advance } from './rf13-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf13-play.js';
export { PROOFS } from './rf13-rigor.js';
export { judge, readout, holdLayout, createHold, advance };

/** The hold "Tune the choice": one dial for the sigmoid's K on the five-cell start; the columns, drain lines and board answer. */
export const HOLD = Object.freeze({
  id: 'choose', start: START, dials: DIALS, title: 'Tune the choice', createHold,
  goal: 'Store exactly three populations (each at the same level), then exactly one: the dial is the sigmoid\'s K.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time),
  camera: Object.freeze({ pos: [-1.2, 0.9, 9.4], look: [-1.9, -0.6, 0], span: 7.8, phone: Object.freeze({ look: [-3.65, -0.2, 0.15], span: 3.7 }) }),
});

/**
 * The sets are written on the 4.2 s caption grid of the earlier films (beats at 0.4, 4.4, 8.4, 12.6, 16.8, 20.8 in scenes of 21
 * or 25 s); the screenplay holds its captions 3.4 s apart. warp maps a moment of the screenplay to the same moment of the grid,
 * piecewise linearly between caption starts, so every set, label and slate keeps its timing relative to its caption.
 */
export function warp(scene) {
  const n = scene.beats.length; if (!(scene.dur === 17.6 || scene.dur === 21) || (n !== 5 && n !== 6)) return (l) => l;
  const from = [0, ...(n === 5 ? W5 : W6), scene.dur]; const to = [0, ...(n === 5 ? T5 : T6), n === 5 ? 21 : 25];
  return (l) => { let k = 0; while (k < from.length - 2 && l > from[k + 1]) k += 1; const u = (l - from[k]) / (from[k + 1] - from[k]); return to[k] + (to[k + 1] - to[k]) * u; };
}
const warped = (sets) => Object.fromEntries(Object.entries(sets).map(([id, st]) => {
  const sc = PLAY.scenes.find((x) => x.id === id); if (!sc) return [id, st]; const w = warp(sc);
  return [id, { ...st, layout: (l) => st.layout(w(l)), ...(st.labels ? { labels: (l, end) => st.labels(w(l), end) } : {}) }];
}));
export const SETS = Object.freeze(gateLabels(warped({ ...SETS1, ...SETS2 }), PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf13d1', title: 'Markets and the limits of convergence', scene: 'threshold', blurb: 'Three market stalls under one chalk price board: our toy market settles at (1.6, 0.6, 0) with price 1.8, the costliest stall quenched at a margin of −1.2; the Cohen-Grossberg conditions it meets; three bonfires that compete asymmetrically and never settle; and how many items a competition keeps, from one to five.', load: () => import('./rf13-d1.js') }),
]);
