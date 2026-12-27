/**
 * Film gf11's interactive hold, "Choose the induction" (plan section 4, gf11 "Hold"): three dials. The first chooses the letter
 * to induct on in a + b = b + a (a or b), the second the lemma the base calls, the third the lemma the step calls (none,
 * 0 + a = a, or Sa + b = S(a + b)). The derivation for the choice is built and checked line by line by geb/tnt-derive through
 * gf11-cinema.holdVerdict; the film resumes when base and step both close (no fault). A wrong lemma names the line where the
 * step cannot join. Pure: pieces are functions of (state, prev, mix).
 */
import { holdVerdict, LEMMAS } from '../../../../core/gebf/gf11-cinema.js';
import { checkDerivation, COMMUTE } from '../../../../core/geb/tnt-derive.js';
import { floor, lamp, tablet, GROUND } from './gf11-kit.js';
import { millPieces } from './gf11-sets.js';
import { HOLD_START } from './gf11-values.js';

export const START = HOLD_START;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'v', label: 'the letter to induct on (0: a, 1: b)', min: 0, max: 1, step: 1 }),
  Object.freeze({ id: 'base', label: 'the base calls (0: none, 1: 0 + a = a, 2: Sa + b = S(a + b))', min: 0, max: 2, step: 1 }),
  Object.freeze({ id: 'step', label: 'the step calls (0: none, 1: 0 + a = a, 2: Sa + b = S(a + b))', min: 0, max: 2, step: 1 }),
]);
const whole = (s) => ({ v: Math.round(s.v), base: Math.round(s.base), step: Math.round(s.step) });
const letter = (s) => (s.v ? 'b' : 'a');
const goals = (s) => (s.v ? { base: '(a+0)=(0+a)', step: '(a+Sb)=(Sb+a)' } : { base: '(0+b)=(b+0)', step: '(Sa+b)=(b+Sa)' });
/** Each part judged with the other part's lemma right, so a viewer sees which choice fails and where. */
export function parts(state) {
  const s = whole(state);
  const all = holdVerdict(s); const base = holdVerdict({ ...s, step: 2 }); const step = holdVerdict({ ...s, base: 1 });
  return { s, all, base, step };
}
export const COMMUTE_FAULTS = checkDerivation(COMMUTE).length;

export function judge(state) {
  const { s, all, base, step } = parts(state);
  if (all.closes) return { won: true, say: `Both close: ∀${letter(s)}:(a+b)=(b+a) in ${all.lines.length} checked lines. The other letter closes too, with the same two lemmas; the film's ${COMMUTE.length}-line derivation checks with ${COMMUTE_FAULTS} faults.` };
  const todo = [];
  if (!base.closes) todo.push(`the base cannot join at line ${base.first} (it calls ${LEMMAS[s.base].label})`);
  if (!step.closes) todo.push(`the step cannot join at line ${step.first} (it calls ${LEMMAS[s.step].label})`);
  return { won: false, say: `Still to do: ${todo.join('; ')}.` };
}
export const readout = (state) => { const { s, all, base, step } = parts(state); return `induct on ${letter(s)} · base ${base.closes ? 'closes' : `fails at line ${base.first}`} · step ${step.closes ? 'closes' : `fails at line ${step.first}`} · ${all.lines.length} lines`; };

export function layout(state, prev = state, mix = 1) {
  const { s, all, base, step } = parts(state); const g = goals(s); const won = all.closes;
  const lines = [
    `induct on ${letter(s)}`,
    `base: ${g.base}`, `  calls ${LEMMAS[s.base].label}`, `  ${base.closes ? 'closes' : `line ${base.first}: cannot join`}`,
    `step: ${g.step}`, `  calls ${LEMMAS[s.step].label}`, `  ${step.closes ? 'closes' : `line ${step.first}: cannot join`}`,
    won ? `all ${all.lines.length} lines check` : 'the mill waits',
  ];
  const inks = ['chalk', 'chalk', 'chalk', base.closes ? 'gold' : 'rust', 'chalk', 'chalk', step.closes ? 'gold' : 'rust', won ? 'gold' : 'chalk'];
  return [
    floor('ho-floor'),
    ...millPieces('ho', 0, [], won ? 0 : 0.8),
    ...lamp('hol', [-0.9, 0, 0.75], won, { height: 0.6, fire: 160 }).pieces,
    ...tablet('hot', [-2.4, GROUND + 1.35 + (lines.length * 0.15 * 1.5 + 0.34) / 2, -1.1], lines, { h: 0.15, inks, w: 3.7 }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'commute', start: START, dials: DIALS, layout, judge, readout, title: 'Choose the induction',
  goal: 'Choose the letter and the lemmas so that both the base and the step of a + b = b + a close.',
  camera: Object.freeze({ pos: [-1.6, 0.6, 9.6], look: [-1.6, -0.3, 0], span: 9.6, phone: Object.freeze({ look: [-2.4, -0.2, 0], span: 4.6 }) }),
});
export { GROUND };
