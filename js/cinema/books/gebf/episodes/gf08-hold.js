/**
 * Film gf08's interactive hold, "Draw a relation" (plan section 4, gf08 "Hold"): three stone houses, nine possible arrows
 * (x → y, a house may point at itself), 512 relations. The learner toggles arrows one at a time (ep06-hold.js holdPanel).
 * Two plates show the verdicts of ∀x ∃y R(x, y) and ∃y ∀x R(x, y), each computed by fol.evaluate on the drawn relation
 * (gf08-cinema.lampsOf). The film resumes once the first is true and the second false: 174 of the 512 relations qualify
 * (343 make the first true, 169 the second; gf08-cinema.goalCount through fol.countModels). Pure: pieces are functions of
 * (state, prev, mix); the state is the relation's nine bits (bit x·3 + y for x → y).
 */
import { holdPanel } from '../../../episodes/ep06-hold.js';
import { lampsOf, goalOf, arrowsOf } from '../../../../core/gebf/gf08-cinema.js';
import { floor, txt, house, housePlate, relationArrows, GROUND } from './gf08-kit.js';
import { GOAL, HOLD_START } from './gf08-values.js';

export const START = HOLD_START;
export const HX = Object.freeze([-2.2, -0.6, 1.0]);
const TF = (b) => (b ? 'true' : 'false');
const PAIRS = Object.freeze([0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => [x, y])));
const has = (s, x, y) => ((s >> (x * 3 + y)) & 1) === 1;
export const toggle = (s, x, y) => s ^ (1 << (x * 3 + y));

export function judge(s) {
  const l = lampsOf(s);
  if (l.some && !l.master) return { won: true, say: `Every house points somewhere, and no house is pointed at by all three: one of the ${GOAL.goal} relations of ${GOAL.total} that do this.` };
  if (!l.some) return { won: false, say: 'Some house points nowhere, so ∀x ∃y R(x, y) is false. Give it an arrow.' };
  return { won: false, say: 'One house is pointed at by all three (itself included): a master key, so ∃y ∀x R(x, y) is true. Take one of its arrows away.' };
}
export const readout = (s) => { const l = lampsOf(s); return `∀x ∃y R: ${TF(l.some)} · ∃y ∀x R: ${TF(l.master)} · ${GOAL.forall}, ${GOAL.exists} and ${GOAL.goal} of ${GOAL.total} relations`; };
export const moves = (s) => PAIRS.map(([x, y]) => ({ rule: has(s, x, y) ? 'remove' : 'draw', label: `${x} → ${y}`, to: toggle(s, x, y), ok: true }));
export function status(s) {
  const j = judge(s);
  return { text: j.won ? j.say : `${j.say}  (${readout(s)})`, done: j.won };
}

export function layout(state, prev = state, mix = 1) {
  const show = Math.min(1, Math.max(0, mix)) < 0.5 ? prev : state; const l = lampsOf(show);
  const H = HX.map((x, k) => house(`hoh${k}`, x, 0, 1.05, false));
  return [
    floor('ho-floor'),
    ...H.flatMap((h) => h.pieces),
    ...HX.flatMap((x, k) => housePlate(`hop${k}`, x, 0.6, String(k))),
    ...relationArrows('hoa', arrowsOf(show), H.map((h) => h.peak)),
    txt('ho-v1', `∀x ∃y R: ${TF(l.some)}`, [HX[1], GROUND + 2.2, 0], { h: 0.2, ink: l.some ? 'gold' : 'rust' }),
    txt('ho-v2', `∃y ∀x R: ${TF(l.master)}`, [HX[1], GROUND + 1.85, 0], { h: 0.2, ink: l.master ? 'rust' : 'gold' }),
    txt('ho-goal', 'goal: first true, second false', [HX[1], GROUND + 2.6, 0], { h: 0.18, ink: goalOf(show) ? 'gold' : 'chalk' }),
  ];
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  return holdPanel(host, {
    hold, title: 'Draw a relation',
    goal: 'Draw or remove arrows between the three houses until every house points somewhere (∀x ∃y R true) and no house is pointed at by all three (∃y ∀x R false).',
    moves, show: (s) => arrowsOf(s).map(([x, y]) => `${x}→${y}`).join(' ') || 'no arrows', status, showTrail: false, onMove, onContinue,
  });
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`). */
export const HOLD = Object.freeze({
  id: 'relation', start: START, layout, createHold, title: 'Draw a relation',
  camera: Object.freeze({ pos: [-0.6, 0.9, 9.0], look: [-0.6, -0.4, 0], span: 7.6, phone: Object.freeze({ look: [-0.6, -0.2, 0], span: 5.2 }) }),
});
