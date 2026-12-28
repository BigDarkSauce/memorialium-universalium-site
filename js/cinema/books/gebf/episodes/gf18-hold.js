/**
 * Station gf18's interactive hold, "Store a sequence in three wheels" (plan section 4, gf18 "Hold"), played in dive gf18d1: two
 * dials set d (the wheels get 1 + d, 1 + 2d, 1 + 3d teeth) and c (the clicks the drive shaft turns). Each wheel shows the
 * remainder of c by its teeth, β(c, d, i) (arith.beta). Released when every wheel reads its target 2, 0, 3 and the tooth counts
 * are pairwise coprime (arith.coprime), computed, never assumed: the smallest answer is d = 2, c = 80; the textbook d = 3! = 6,
 * c = 611 is accepted too. Pure: pieces are functions of the state.
 */
import { beta, coprime } from '../../../../core/gebf/arith.js';
import { floor, kerb, gears } from './gf18-kit.js';
import { close } from './gf18-play.js';

export const TARGET = Object.freeze([2, 0, 3]);
export const START = Object.freeze({ d: 1, c: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'd', label: 'd: the wheels get 1 + d, 1 + 2d, 1 + 3d teeth', min: 1, max: 8, step: 1 }),
  Object.freeze({ id: 'c', label: 'c: clicks of the drive shaft', min: 0, max: 700, step: 1 }),
]);
export const HXS = Object.freeze([-4.3, -2.5, -0.5]);
const pick = (s, k, lo, hi) => Math.max(lo, Math.min(hi, Math.round(s[k] ?? lo)));
/** The wheels the dials give, what each reads, and whether the list is stored. */
export function wheelsOf(s) {
  const d = pick(s, 'd', 1, 8); const c = pick(s, 'c', 0, 700);
  const moduli = TARGET.map((_, i) => 1 + (i + 1) * d);
  const reads = TARGET.map((_, i) => beta(c, d, i));
  const right = reads.map((r, i) => r === TARGET[i]);
  const co = coprime(moduli);
  return { d, c, moduli, reads, right, coprime: co, stored: co && right.every(Boolean) };
}
export const won = (s) => wheelsOf(s).stored;

export function judge(state) {
  const w = wheelsOf(state);
  if (w.stored) return { won: true, say: `Stored: wheels of ${w.moduli.join(', ')} teeth read 2, 0, 3 after ${w.c} clicks.` };
  if (!w.coprime) return { won: false, say: `Teeth ${w.moduli.join(', ')} share a factor: some lists cannot be stored. Change d.` };
  return { won: false, say: `The wheels read ${w.reads.join(', ')}; the target is 2, 0, 3. Turn c.` };
}
export const readout = (state) => { const w = wheelsOf(state); return `teeth ${w.moduli.join(', ')} · coprime: ${w.coprime ? 'yes' : 'no'} · reads ${w.reads.join(', ')}`; };

export function layout(state) {
  const w = wheelsOf(state);
  return [
    floor('ho-floor'),
    ...gears('hog', w.moduli, HXS, w.c),
    ...kerb('hok', -5.0, 0.4, 0.55, w.moduli.map((m, i) => [HXS[i], `${w.c} mod ${m} = ${w.reads[i]}`, w.right[i] ? 'gold' : 'rust']), { h: 0.165 }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'wheels', start: START, dials: DIALS, layout, judge, readout, title: 'Store a sequence in three wheels', grains: true,
  goal: 'Choose d and c so that the three wheels read 2, 0, 3 with tooth counts that share no factor.',
  camera: Object.freeze({ ...close([-1.5, -0.8, 0], 8.0), phone: Object.freeze({ look: [-2.3, -0.1, 0], span: 5.8 }) }),
});
