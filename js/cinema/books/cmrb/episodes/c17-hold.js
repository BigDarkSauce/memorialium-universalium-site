/**
 * Film c17 (book cmrb): the station's hold (plan section 4, c17 "Hold"): the cake re-sliced as each guest arrives. The learner
 * sets the shunt w and the number of guests n; the honey-glazed cake is cut into the stored gradient x₁ = w^(n−1),
 * x_i = w^(n−i)(1 − w) (js/core/cmrb/wm.js algebraic), each slice carries its value and its place in the recall order
 * (largest first, c17-wm.js recallOrder). Won by a computed path: a bow (two or more guests in primacy for the first pair and
 * the smallest share at the second guest, which needs w > 1/2 and n ≥ 3).
 * Pure: every piece is a function of the state.
 */
import { algebraic, primacyPair, minimumAt } from '../../../../core/cmrb/wm.js';
import { recallOrder } from '../../../../core/cmrb/c17-wm.js';
import { cakeOn as cake, boardUp as board, txt, floor } from './c17-kit.js';
import { f2, f3, list } from './c17-values.js';

export const START = Object.freeze({ w: 0.4, n: 2 });
export const CC = Object.freeze([-2.6, -0.9, 0]);
const nOf = (s) => Math.max(1, Math.round(s.n));
export const sharesOf = (s) => (nOf(s) === 1 ? [1] : algebraic(nOf(s), s.w));
export const verdict = (s) => {
  const n = nOf(s); const x = sharesOf(s);
  if (n === 1) return 'one guest: the whole cake';
  if (n === 2) return primacyPair(s.w) ? 'primacy: the first guest keeps more' : s.w === 0.5 ? 'a tie' : 'recency: the newcomer gets more';
  return primacyPair(s.w) && minimumAt(x) === 2 ? 'a bow: lowest at the second guest' : 'recency from the second guest on';
};

/** The cake for state s (prev blended into s by mix for the shares while their number stays the same). */
export function cakeFor(prefix, s, { prev = s, mix = 1 } = {}) {
  const x = sharesOf(s); const px = sharesOf(prev);
  const shares = px.length === x.length ? x.map((v, i) => px[i] + (v - px[i]) * Math.min(1, Math.max(0, mix))) : x;
  const order = recallOrder(x);
  const { pieces, mids } = cake(`${prefix}-c`, CC, shares, { R: 1.7 });
  const out = [floor(`${prefix}-floor`), ...pieces];
  mids.forEach((m, i) => out.push({ id: `${prefix}-v${i}`, ...txt(f3(x[i]), [m[0], m[1] + 0.06, m[2] + 0.1], { h: x.length > 5 ? 0.16 : 0.2, ink: 'chalk' }) }));
  out.push(...board(`${prefix}-sl`, [-1.2, 1.15, -3.1], [
    `w = ${f2(s.w)},  n = ${nOf(s)}`,
    `shares: ${list(x)}`,
    `recall, largest first: ${order.join(', ')}`,
    verdict(s),
  ], { h: 0.17, inks: ['gold', 'gold', 'gold', primacyPair(s.w) && nOf(s) >= 3 && minimumAt(x) === 2 ? 'gold' : 'chalk'] }));
  return out;
}

export function judge(s) {
  const n = nOf(s); const x = sharesOf(s);
  if (n < 3 && !primacyPair(s.w)) return { won: false, say: `w = ${f2(s.w)} gives the newcomer more than the first guest keeps (1 − w > w). Raise w above 1/2.` };
  if (n < 3) return { won: false, say: `Primacy for two (w = ${f2(s.w)} > ${f2(1 - s.w)}). Now seat a third guest.` };
  if (!(primacyPair(s.w) && minimumAt(x) === 2)) return { won: false, say: `Recency from the second guest on (${list(x)}). The first pair needs w > 1/2.` };
  return { won: true, say: `A bow: ${list(x)}, lowest at the second guest; recall runs ${recallOrder(x).join(', ')}. Ratios kept, total one, and the bow is forced.` };
}
export const readout = (s) => `shares ${list(sharesOf(s))} · recall ${recallOrder(sharesOf(s)).join(', ')}`;

export const HOLD = Object.freeze({
  id: 'cake', start: START, title: 'Slice the cake',
  goal: 'Set the shunt w and the number of guests n until the stored gradient bows: the first guest keeps more than the second, and every later guest has more than the second.',
  dials: Object.freeze([
    Object.freeze({ id: 'w', label: 'shunt w (share each seated guest keeps)', min: 0.2, max: 0.9, step: 0.05 }),
    Object.freeze({ id: 'n', label: 'guests n', min: 1, max: 7, step: 1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix) => cakeFor('hd', s, { prev, mix }),
  labels: (s) => [
    { id: 'hd-a', text: verdict(s), at: [CC[0] + 2.6, -1.4, 0.6], tone: 'gold', size: 'xs' },
    { id: 'hd-b', text: 'each arrival: seated shares × w, newcomer 1 − w', at: [CC[0], 2.75, 0.2], tone: 'light', size: 'xs' },
  ],
  camera: Object.freeze({ pos: [0.0, 3.4, 8.8], look: [0, -0.3, 0], span: 10, phone: Object.freeze({ look: [-2.6, -0.2, -0.8], span: 6.6 }) }),
});
