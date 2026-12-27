/**
 * Film gf10's interactive hold, "Satisfy any handful" (plan section 4, gf10 "Hold"): three dials. The first sets how many
 * signs c > n the handful holds (1 to 8), the second its largest n (up to 999; the signs are spread evenly below it,
 * gf10-cinema.handful), the third where the gold bead sits on the rule (0 to 1000). The film resumes once the handful has
 * three or more signs and the bead clears every one (gf10-cinema.holdWon through henkin.satisfiesFinite). Pure: pieces are
 * functions of (state, prev, mix).
 */
import { handful, holdWon, HOLD_MIN_SIGNS } from '../../../../core/gebf/gf10-cinema.js';
import { compactWitness } from '../../../../core/gebf/henkin.js';
import { floor, txt, GROUND, rulerFrame, ruler, bead, sign } from './gf10-kit.js';
import { HOLD_START } from './gf10-values.js';

export const START = HOLD_START;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'k', label: 'how many signs in the handful', min: 1, max: 8, step: 1 }),
  Object.freeze({ id: 'top', label: 'the largest n among the signs c > n', min: 0, max: 999, step: 1 }),
  Object.freeze({ id: 'bead', label: 'where the gold bead sits, c', min: 0, max: 1000, step: 1 }),
]);
export const R = rulerFrame(-4.4, 5.0, 1000, { step: 50, every: 2, far: 0.6 });
const LABELS = [0, 200, 400, 600, 800, 1000];
const whole = (s) => ({ k: Math.round(s.k), top: Math.round(s.top), bead: Math.round(s.bead) });

export function judge(state) {
  const s = whole(state); const signs = handful(s.k, s.top); const need = compactWitness(signs);
  if (holdWon(s)) return { won: true, say: `The bead at ${s.bead} clears all ${signs.length} signs (the least that works is ${need}). Any handful can be met this way, and that is all compactness asks.` };
  const todo = [];
  if (s.k < HOLD_MIN_SIGNS) todo.push(`choose ${HOLD_MIN_SIGNS} signs or more`);
  if (s.bead < need) todo.push(`slide the bead past ${need - 1} (it is at ${s.bead})`);
  return { won: false, say: `Still to do: ${todo.join('; ')}.` };
}
export const readout = (state) => { const s = whole(state); const signs = handful(s.k, s.top); return `signs: ${signs.map((n) => `c > ${n}`).join(', ')} · bead c = ${s.bead} · least bead that works: ${compactWitness(signs)}`; };

export function layout(state, prev = state, mix = 1) {
  const m = Math.min(1, Math.max(0, mix)); const a = whole(prev); const b = whole(state);
  const s = whole({ k: b.k, top: b.top, bead: a.bead + (b.bead - a.bead) * m });
  const signs = handful(s.k, s.top); const won = holdWon(s);
  return [
    floor('ho-floor'),
    ...ruler('hor', R, LABELS, { h: 0.16 }),
    ...signs.flatMap((n, k) => sign(`hos${k}`, R, n, k, { h: 0.15, rows: 4, rise: 0.27, ink: s.bead > n ? 'gold' : 'chalk' })),
    bead('hob', R, s.bead),
    txt('ho-sum', `bead c = ${s.bead}; least that works: ${compactWitness(signs)}`, [R.x0 + R.len / 2, GROUND + 2.55, 0], { h: 0.17, ink: won ? 'gold' : 'chalk' }),
    txt('ho-goal', `goal: ${HOLD_MIN_SIGNS} or more signs, bead past all`, [R.x0 + R.len / 2, GROUND + 2.95, 0], { h: 0.15, ink: won ? 'gold' : 'chalk' }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'handful', start: START, dials: DIALS, layout, judge, readout, title: 'Satisfy any handful',
  goal: `Choose a handful of ${HOLD_MIN_SIGNS} or more signs c > n, then slide the bead past every one.`,
  camera: Object.freeze({ pos: [-1.9, 0.6, 8.8], look: [-1.9, -0.5, 0], span: 7.6, phone: Object.freeze({ look: [-1.9, -0.5, 0], span: 5.9 }) }),
});
