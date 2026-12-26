/**
 * Film gf02's interactive hold, "Repair the row" (plan section 4, gf02 "Hold"): at the end of `horses` the learner picks the
 * claim (the horses, or 2^n > n^2) and the base. The row of dominoes n = 0..12 is drawn by gf02-kit.js dominoRow: a wide gap
 * after every n where the claim holds and the next fails, false claims tinted rust, and the row falls from the base as far as
 * js/core/gebf/gf02-cinema.js chain computes, again every CYCLE seconds. The goal is computed (judge): the horses cannot be
 * repaired (P(2) is false in a two-colour world, so no base from 2 holds and every base below 2 meets the gap); 2^n > n^2
 * is repaired by the base 5, where the row falls to the end and induction.stepHolds checks n = 5..50.
 * Pure: every piece is a function of (state, prev, mix, time).
 */
import { floor, slate, dominoRow, FLOOR_Y } from './gf02-kit.js';
import { CLAIMS, I, C } from './gf02-values.js';

export const CYCLE = 7;
export const LAST = 12;
const X0 = -4.6;
export const START = Object.freeze({ claim: 0, base: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'claim', label: 'claim: 0 horses, 1 is 2^n > n²', min: 0, max: 1, step: 1 }),
  Object.freeze({ id: 'base', label: 'base case n', min: 0, max: 8, step: 1 }),
]);
const claimOf = (s) => (s.claim ? CLAIMS.pow2sq : CLAIMS.horses);
const nameOf = (s) => (s.claim ? '2^n > n²' : 'n horses are one colour');

export function judge(s) {
  const claim = claimOf(s); const run = C.chain(claim, s.base, LAST);
  if (!run.baseHolds) return { won: false, say: `The base fails: P(${s.base}) is false for "${nameOf(s)}". The first domino cannot be pushed.` };
  if (!run.reaches) return { won: false, say: `The row stops after domino ${run.stop}: P(${run.stop}) holds but P(${run.stop + 1}) fails, so no step reaches it.` };
  const far = I.stepHolds(claim, s.base, 50);
  if (s.claim && far.holds) return { won: true, say: `Repaired: P(${s.base}) holds and every step from ${s.base} holds (checked to 50, ${far.checked} cases; the step is proved for all n ≥ 5).` };
  return { won: false, say: 'The row falls here, but the claim fails further on.' };
}

export const readout = (s) => {
  const claim = claimOf(s); const run = C.chain(claim, s.base, LAST);
  return `${nameOf(s)} · base ${s.base}: ${run.baseHolds ? 'holds' : 'false'} · falls to ${run.baseHolds ? run.stop : '—'}`;
};

export function layout(state, prev, mix, time) {
  const s = mix < 0.5 ? prev ?? state : state; const k = Math.floor(time / CYCLE); const l = time - k * CYCLE;
  const row = dominoRow('hd', { claim: claimOf(s), base: s.base, n0: 0, n1: LAST, x0: X0, start: 0.8, l, step: 0.62, gapW: 0.8 });
  const run = row.run;
  return [
    floor('hd-floor'), ...row.pieces,
    ...slate('hd-sl', [0.4, 1.7, -0.6], [
      { text: `claim: ${nameOf(s)}` },
      { text: `base n = ${s.base}: P(${s.base}) ${run.baseHolds ? 'holds' : 'is false'}` },
      { text: run.baseHolds ? `falls to domino ${run.stop}${run.reaches ? ': the end' : ''}` : 'nothing falls' },
    ], { ink: 'chalk', lit: run.reaches ? 2 : 1, w: 6.4 }),
  ];
}

export function labels(state) {
  const claim = claimOf(state); const row = dominoRow('hd', { claim, base: state.base, n0: 0, n1: LAST, x0: X0, start: 0, l: 0, step: 0.62, gapW: 0.8 });
  return row.xs.map((x, n) => ({ id: `hn${n}`, text: String(n), at: [x, FLOOR_Y - 0.3, 0.6], tone: n === state.base ? 'gold' : claim(n) ? 'dim' : 'ember', size: 'xs' }));
}

export const HOLD = Object.freeze({
  id: 'repair', start: START, dials: DIALS, title: 'Repair the row',
  goal: 'Choose a claim and its base case. Each domino whose claim is false is rust; a gap stands where a step fails. Make the row fall to the end.',
  judge, readout, layout, labels,
  camera: Object.freeze({ pos: [1.6, 1.4, 12.6], look: [1.2, 0.0, 0], span: 12.5 }),
});
