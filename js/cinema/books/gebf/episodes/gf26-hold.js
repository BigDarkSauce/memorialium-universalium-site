/**
 * Station gf26 (book gebf): the hold "The rack" (the generic dial panel). Three dials pick a jar by its letters (first, second and
 * third: 1 U, 2 C, 3 A, 4 G) and a fourth picks the position knocked (1, 2 or 3). The jar is ringed; its nine knocks are tinted
 * (green keeps the spice, amber changes it, red makes a stop) and the three at the chosen position are framed in brass; the plaque
 * over the rack reads the jar's tally and, over the whole table, how many of the 183 knocks at that position keep the spice. The film
 * goes on when the jar is a sense codon none of whose nine knocks makes a stop and the position is the one where most knocks keep the
 * spice (codon.substitutions and codon.byPosition; the goal is gf26-cinema.quietAndBest, tested over every one of the 192 states).
 */
import { floor, GROUND, rack, jars, jarRing, jarFrames, SPICE, dim, RACK_TOP, overRack, KIND_TINT, spiceOf } from './gf26-kit.js';
import { view } from './gf23-play.js';
import { UP } from './gf24-play.js';
import * as V from './gf26-values.js';

const { CODE } = V.G;
export const LETTERS = 'UCAG';
export const START = Object.freeze({ a: 3, b: 1, c: 4, p: 1 });
const base = (v) => LETTERS[Math.max(1, Math.min(4, Math.round(v ?? 1))) - 1];
export const codonOf = (s) => `${base(s.a)}${base(s.b)}${base(s.c)}`;
export const positionOf = (s) => Math.max(1, Math.min(3, Math.round(s.p ?? 1)));
const letterDial = (id, which) => Object.freeze({ id, label: `${which} letter: 1 U, 2 C, 3 A, 4 G`, min: 1, max: 4, step: 1 });
export const DIALS = Object.freeze([letterDial('a', 'first'), letterDial('b', 'second'), letterDial('c', 'third'), Object.freeze({ id: 'p', label: 'position knocked', min: 1, max: 3, step: 1 })]);

/** What the dials pick, computed: the codon, its amino acid, its nine knocks, and the whole table's count at the position. */
export function holdOf(s) {
  const codon = codonOf(s); const p = positionOf(s); const amino = CODE[codon]; const goal = V.K.quietAndBest(codon, p);
  const knock = amino === 'Stop' ? null : V.K.knock(codon);
  return { codon, p, amino, knock, goal, atP: V.POS[p - 1] };
}
export function judge(s) {
  const h = holdOf(s);
  if (!h.knock) return { won: false, say: `${h.codon} is a stop: no spice to keep. Pick a jar that holds one.` };
  if (h.goal.won) return { won: true, say: `${h.codon} (${h.amino}): no knock makes a stop, and at position 3 ${h.atP.synonymous} of ${h.atP.total} knocks keep the spice, more than at 1 or 2.` };
  if (!h.goal.quiet) return { won: false, say: `${h.codon} (${h.amino}): ${h.knock.nonsense} of its knocks make a stop. Try a jar none of whose knocks turns red.` };
  return { won: false, say: `${h.codon} has no red knock; at position ${h.p} only ${h.atP.synonymous} of ${h.atP.total} knocks keep the spice. Try another position.` };
}
export const readout = (s) => { const h = holdOf(s); return h.knock ? `${h.codon} (${h.amino}): ${h.knock.synonymous} keep, ${h.knock.missense} change, ${h.knock.nonsense} stop; position ${h.p}: ${h.atP.synonymous} of ${h.atP.total} keep, over the table` : `${h.codon}: a stop`; };
export function layout(s) {
  const h = holdOf(s); const by = new Map((h.knock?.subs ?? []).map((x) => [x.codon, KIND_TINT[x.kind]]));
  const tint = (c) => (c === h.codon ? spiceOf(c) : by.get(c) ?? dim(spiceOf(c), 0.3));
  const out = [floor('ho-floor'), ...rack('hor'), ...jars('hoj', tint), jarRing('hoc', h.codon)];
  if (h.knock) out.push(jarFrames('hof', h.knock.subs.filter((x) => x.position + 1 === h.p).map((x) => x.codon)));
  out.push(...overRack('hop', h.knock ? [`${h.codon} (${h.amino}): ${h.knock.synonymous} keep, ${h.knock.missense} change, ${h.knock.nonsense} stop`, `position ${h.p}: ${h.atP.synonymous} of ${h.atP.total} keep`] : [`${h.codon}: a stop`, 'no spice to keep'], ['gold', 'chalk']));
  return out;
}
export const HOLD = Object.freeze({
  id: 'rack', start: START, dials: DIALS, layout, judge, readout, title: 'The rack', grains: true,
  goal: 'Pick a jar none of whose nine knocks makes a stop, and the position where knocks keep the spice most often.',
  camera: Object.freeze({ ...view([-0.6, -0.45, -0.3], 10.4, UP), phone: Object.freeze({ look: [-2.45, -0.2, -0.3], span: 5.4 }) }),
});
export { GROUND, RACK_TOP };
