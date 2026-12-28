/** Film w05 (book gw): the scenes on the field of snow, `slope` to `crowds` and `measure`, drawn with ./w05-kit.js. */
import { set, ease, lerp, clamp01, txt, TOP, field, ticks, walker, crowd, walkerAt, meanPlace, plank, pane, meanPrints, slopeSoFar, fog, track, FIELD, xOf, yOf, PANE } from './w05-kit.js';
import { T5, T6 } from './w05-play.js';
import * as V from './w05-values.js';

export const knows = (id, o = {}) => txt(`${id}-knows`, 'knows it', [-2.42, FIELD.top + 0.17, -1.66], { h: 0.25, ink: 'gold', ...o });
export const trials = (id, text = 'trials', o = {}) => txt(`${id}-trials`, text, [0, TOP + 0.13, FIELD.edge + 0.86], { h: 0.22, ...o });
/** Trial time: from trial a at time s to trial b at time e, evenly. */
const run = (l, s, e, a, b) => lerp(a, b, clamp01((l - s) / (e - s)));

// ================================================ slope: the glass alone ================================================================
export const readBy = (l) => run(l, T5[1] + 0.2, T5[2] - 0.4, 0, 10);
const slopeSet = set('sl', (l) => [
  ...field('sl'), ...ticks('sl'), trials('sl'), ...pane('sl'), ...meanPrints('sl', slopeSoFar(l < T5[1] ? 0 : readBy(l))),
  fog('sl-fog', { to: 4 }), ...crowd('sl', V.JUMPS, 0, { from: 4 }), knows('sl', { from: 4 }),
]);

// ================================================ five: the tracks ======================================================================
/** Trial time in scene five: one trial while one walker is followed, red's leap, then the rest. */
export const tauFive = (l) => (l < T6[2] ? run(l, T6[1] + 0.2, T6[2] - 0.1, 0, 1.3) : l < T6[3] ? run(l, T6[2] + 0.1, T6[2] + 1.6, 1.3, 2.3) : run(l, T6[3], T6[4] - 0.1, 2.3, 10));
const fiveSet = set('fi', (l) => {
  const tau = tauFive(l);
  return [...field('fi'), ...ticks('fi'), trials('fi'), knows('fi'), ...crowd('fi', V.JUMPS, tau), ...pane('fi'), ...meanPrints('fi', slopeSoFar(tau))];
});

// ================================================ fifth: the mean on the field ==========================================================
export const tauFifth = (l) => run(l, T5[3] + 0.1, T5[4] - 0.3, 2, 8);
/** The place of the mean at trial time tau: the mean of the five places. */
export const meanAtTau = (tau) => meanPlace(V.JUMPS.map((j, i) => walkerAt(i, j, tau)));
const HANGS = 'a mean stands where nobody can stand: over the ditch';
const fifthSet = set('ff', (l) => {
  const tau = tauFifth(l); const done = [2, 4, 6, 8].filter((t) => t <= tau + 1e-9).map(meanAtTau);
  return [
    ...field('ff'), ...ticks('ff'), trials('ff'), knows('ff'), ...crowd('ff', V.JUMPS, tau), ...pane('ff'), ...meanPrints('ff', slopeSoFar(tau)),
    walker('ff-mean', meanAtTau(tau), '#9fd8f0', { material: 'glass', float: HANGS }),
    txt('ff-fifth', 'one fifth', [meanAtTau(2)[0] + 0.22, FIELD.top + 0.2, meanAtTau(2)[2]], { h: 0.25, ink: 'gold', align: 'left', from: 1, to: 3 }),
    ...track('ff-hanging', 2, done, { material: 'brass', tint: '#f0c050', float: HANGS }),
  ];
});

// ================================================ crowds: how many ======================================================================
const CLIMB = Object.freeze(['climb', 'climb', 'climb', 'climb', 'climb']);
export const NUMBER = Object.freeze([[`${V.COUNT_TEXT.even} crowds`, 1, 2], [`${V.COUNT_TEXT.any} crowds`, 2, 3], [`${V.COUNT_TEXT.climb} crowds`, 3, 5]]);
const crowdsSet = set('cr', () => [
  ...field('cr'), ...ticks('cr'), trials('cr'), ...pane('cr', { words: ['one and the same slope', ''] }), ...meanPrints('cr', slopeSoFar(10)),
  ...[1, 2, 3].flatMap((c) => crowd(`cr${c}`, V.CROWDS[c], 10, { landed: true, from: c - 1, to: c })),
  plank('cr-plank', { from: 3 }), ...crowd('cr4', CLIMB, 10, { landed: true, from: 3 }),
  ...NUMBER.map(([text, from, to], k) => txt(`cr-count${k}`, text, [-2.8, yOf(1) + 0.18, PANE.front + 0.05], { h: 0.25, ink: 'gold', align: 'left', from, to })),
]);

// ================================================ measure: tracks set by their own jump ==================================================
export const slid = (l) => ease((l - T6[1] - 0.5) / 1.7);
/** How far each track is moved so that its leap lands at the middle of the field. */
export const SHIFT = Object.freeze(V.JUMPS.map((j, i) => xOf(5) - xOf(j) - (2 - i) * FIELD.slant));
const CLIFF_AT = V.OFFSETS.map((d, k) => [d * FIELD.step, V.CLIFF[k]]);
const SINCE = Object.freeze(['-4', '-2', 'jump', '+2', '+4']);
const measureSet = set('me', (l) => {
  const u = slid(l);
  return [
    ...field('me'), ...ticks('me', undefined, { to: 1 }), trials('me', 'trials', { to: 1 }),
    ...SINCE.map((n, k) => txt(`me-since${k}`, n, [(k - 2) * 2 * FIELD.step, TOP + 0.13, FIELD.edge + 0.5], { h: 0.25, ink: n === 'jump' ? 'gold' : 'chalk', from: 1 })), trials('me2', 'trials from the jump', { from: 1 }),
    ...crowd('me', V.JUMPS, 10, { landed: true, shift: SHIFT.map((s) => s * u) }),
    ...pane('me'), ...meanPrints('me', slopeSoFar(10), { to: 2 }), ...meanPrints('me-cliff', CLIFF_AT, { from: 2 }),
  ];
});

export const SETS1 = Object.freeze({ slope: slopeSet, five: fiveSet, fifth: fifthSet, crowds: crowdsSet, measure: measureSet });
