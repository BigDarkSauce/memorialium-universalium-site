/**
 * Station gf19's interactive hold, "Stamp the tablets" (plan section 4, gf19 "Hold"): one dial picks a candidate formula for
 * "x is even" from five (represent.js EVEN_CANDIDATES: two Δ0 and right, one Δ0 and wrong at 0, one with an unbounded ∃ under ¬,
 * one Σ1 that only stamps the members). The ring stamps the twenty tablets 0..19 as Q would: for a Δ0 formula a red seal where
 * the formula is true and a blue one where it is false (Δ0-completeness); for a Σ1 formula a red seal on each member and nothing
 * on the others (no refutation is given); for the formula with an unbounded ∀ inside, nothing. Released when the formula is Δ0
 * and every tablet is right (represent.js represents over 0..19, gf19-cinema.tablets), computed, never assumed. Pure.
 */
import { tablets } from '../../../../core/gebf/gf19-cinema.js';
import { EVEN_CANDIDATES } from '../../../../core/gebf/represent.js';
import { set, floor, kerb, bench, signet, tabletX, BENCH, range, lab, win } from './gf19-kit.js';
import { close } from './gf18-play.js';

export const HB = Object.freeze({ ...BENCH, x0: -4.9, dx: 0.34, n: 20 });
export const START = Object.freeze({ k: 3 });
export const DIALS = Object.freeze([Object.freeze({ id: 'k', label: 'formula for "x is even": 1 to 5', min: 1, max: 5, step: 1 })]);
const pick = (s) => Math.max(1, Math.min(5, Math.round(s.k ?? 1)));
/** The candidate the dial picks and what Q stamps on each tablet with it. */
export const stampsOf = (s) => tablets(EVEN_CANDIDATES[pick(s) - 1], HB.n);
export const won = (s) => { const t = stampsOf(s); return t.delta0 && t.represents; };
const KIND = { delta0: 'bounded', sigma1: 'one unbounded ∃', unbounded: 'unbounded inside ¬' };

export function judge(state) {
  const t = stampsOf(state);
  if (won(state)) return { won: true, say: `Represented: Q stamps all ${HB.n} tablets right with ${t.text}.` };
  if (t.kind === 'delta0') return { won: false, say: `Bounded, but wrong at ${t.wrong.join(', ')}: Q proves the wrong seal there.` };
  if (t.kind === 'sigma1') return { won: false, say: 'Q proves the even tablets in, but never refutes an odd one.' };
  return { won: false, say: 'An unbounded quantifier inside ¬: Q is given no seal at all.' };
}
export const readout = (state) => { const t = stampsOf(state); return `${t.text} · ${KIND[t.kind]} · right: ${t.marks.filter((m) => m.right).length} of ${HB.n}`; };

/** The bench with the candidate's seals, the ring at rest over the last tablet, and the numbers on the kerb (wrong ones in rust). */
export function layout(state) {
  const t = stampsOf(state);
  return [
    floor('ho-floor'),
    ...bench('hob', t.marks.map((m) => m.mark), { B: HB }),
    ...signet('hos', HB.n - 1, 0, { B: HB }),
    ...kerb('hok', HB.x0 - 0.25, tabletX(HB.n - 1, HB) + 0.25, HB.z + 0.7, t.marks.map((m) => [tabletX(m.n, HB), String(m.n), m.right ? 'chalk' : 'rust']), { h: 0.18 }),
  ];
}
export const labels = (state) => [lab('cand', `formula ${pick(state)}: ${stampsOf(state).text}`, [tabletX(6, HB), HB.rail + 0.35, 0.3], { tone: 'gold', size: 'xs' })];

/** The scene before the hold: the bench of twenty blank tablets. */
export const holdSet = set('hs', () => [
  floor('hs-floor'),
  ...bench('hsb', range(HB.n).map(() => 'blank'), { B: HB }),
  ...signet('hss', HB.n - 1, 0, { B: HB }),
  ...kerb('hsk', HB.x0 - 0.25, tabletX(HB.n - 1, HB) + 0.25, HB.z + 0.7, range(HB.n).map((n) => [tabletX(n, HB), String(n)]), { h: 0.18 }),
], (l) => [lab('q', 'x is even?', [tabletX(6, HB), HB.rail + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 3.8, 4.4) })]);

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'stamp', start: START, dials: DIALS, layout, labels, judge, readout, title: 'Stamp the tablets', grains: true,
  goal: 'Choose the formula that makes Q stamp every tablet 0 to 19 right: red for even, blue for odd.',
  camera: Object.freeze({ ...close([-1.7, -0.8, 0], 9.0), phone: Object.freeze({ look: [-1.7, -0.75, 0], span: 7.2 }) }),
});
