/**
 * Station gf25 (book gebf): the hold "The chute" (the generic dial panel). Five dials give the five weights (probabilities 0.4, 0.2,
 * 0.2, 0.1, 0.1) a code length each, 1 to 6 bits. If Kraft's sum of 2^(−ℓ) is at most 1, the chute is built for those lengths (the
 * greedy code of the converse) and sand runs into every cup; otherwise there is no prefix code and no sand runs. The gauge shows the
 * average length above the entropy's floor. The film goes on when the average is the least any length list reaches (2.2, found by
 * exhaustive search over every list of lengths 1 to 6).
 */
import { floor, GROUND, lab, tapestry, chute, cups, sandStreams, cupWords, write, nodeAt, stepFor, gauge, mark, CUP_H, onBoard } from './gf25-kit.js';
import { view } from './gf23-play.js';
import { UP } from './gf24-play.js';
import * as V from './gf25-values.js';

export const START = Object.freeze({ a: 3, b: 3, c: 3, d: 3, e: 3 });
const KEYS = ['a', 'b', 'c', 'd', 'e'];
export const DIALS = Object.freeze(KEYS.map((k, i) => Object.freeze({ id: k, label: `length of ${V.NAMES[i]} (probability ${V.P[i]})`, min: 1, max: V.MAXLEN, step: 1, unit: 'bits' })));
const len = (v) => Math.max(1, Math.min(V.MAXLEN, Math.round(v ?? 1)));
export const lengthsOf = (s) => KEYS.map((k) => len(s[k]));
/** What the lengths make, computed: Kraft's sum, the code (null when the sum exceeds 1), the average. */
export function holdOf(s) {
  const L = lengthsOf(s); const sum = V.I.kraft(L); const words = V.I.codeFromLengths(L); const avg = V.I.average(V.P, L);
  return { L, sum, words, avg, best: Math.abs(avg - V.OPT.best) < 1e-9 && sum <= 1 + 1e-12 };
}
export function judge(s) {
  const h = holdOf(s);
  if (!h.words) return { won: false, say: `Kraft's sum is ${V.fmt(h.sum, 4)}, more than 1: no prefix code has these lengths, so no sand runs.` };
  if (h.best) return { won: true, say: `Average ${V.fmt(h.avg, 1)} bits, the least any lengths reach; the entropy ${V.HS} stays below it.` };
  return { won: false, say: `A prefix code, average ${V.fmt(h.avg, 1)} bits: shorter words for the heavier weights can lower it to ${V.BEST}.` };
}
export const readout = (s) => { const h = holdOf(s); return `lengths ${h.L.join(', ')}: Σ 2^(−ℓ) = ${V.fmt(h.sum, 4)}${h.words ? `, average ${V.fmt(h.avg, 1)} bits` : ': no prefix code'}; floor H = ${V.HS}`; };
export function layout(s) {
  const h = holdOf(s); const out = [floor('ho-floor'), ...tapestry('hot'), ...gauge('hog'), ...mark('hoh', V.H, `H = ${V.HS}`, { ledge: true, dy: -0.17 })];
  out.push(write('hok', `Σ = ${V.fmt(h.sum, 4)}`, -1.35, 0.95, { h: 0.19, ink: h.words ? 'gold' : 'rust' }));
  if (!h.words) return [...out, write('hon', 'more than 1: no prefix code', 0, 0.0, { h: 0.22, ink: 'rust' })];
  const dy = stepFor(Math.max(3, ...h.L));
  out.push(...chute('hoc', h.words, { dy }), ...cups('hou', h.words, 1, { dy }), ...sandStreams('hos', h.words, { dy, g: 600 }), ...mark('hoa', h.avg, `L = ${V.fmt(h.avg, 1)}`, { dy: 0.05 }));
  h.words.forEach((w, i) => { if (w.length <= 4) { const n = nodeAt(w, dy); out.push(write(`hol${i}`, V.NAMES[i], n.u, n.v - 0.04 - CUP_H - 0.32, { h: 0.17, ink: 'gold' })); } });
  return out;
}
export const labels = (s) => { const h = holdOf(s); return h.words ? [lab('hw', 'heavier weights should get shorter words', onBoard(0, -1.0), { tone: 'light', size: 'xs' })] : []; };
export const HOLD = Object.freeze({
  id: 'chute', start: START, dials: DIALS, layout, labels, judge, readout, title: 'The chute', grains: true,
  goal: `Give the five weights code lengths so that sand runs (Kraft's sum at most 1) and the average is as low as any lengths allow.`,
  camera: Object.freeze({ ...view([-0.15, -0.3, -0.4], 12.2, UP), phone: Object.freeze({ look: [-2.55, -0.2, -0.3], span: 4.9 }) }),
});
export { GROUND, cupWords };
