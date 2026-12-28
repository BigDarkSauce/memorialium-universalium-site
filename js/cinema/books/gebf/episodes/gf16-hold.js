/**
 * Film gf16's interactive hold, "Defeat the decider" (plan section 4, gf16 "Hold"): three dials each choose one of the twenty
 * rules of thumb of halting.DECIDERS to play the decider h. For each, the film builds D from it (halting.diagonalProgram) and
 * runs D on its own number (gf16-cinema.tryDecider): the board shows what the rule says about D and what D then does. Released
 * when three different rules have been tried, each refuted by its own D (computed, never assumed). Pure: pieces are functions
 * of (state, prev, mix).
 */
import { DECIDERS } from '../../../../core/gebf/halting.js';
import { tryDecider } from '../../../../core/gebf/gf16-cinema.js';
import { floor, txt, boardFrame, board, kerb, GROUND, range } from './gf16-kit.js';
import { saysText } from './gf16-values.js';

const KEYS = ['a', 'b', 'c'];
export const START = Object.freeze({ a: 0, b: 0, c: 0 });
export const DIALS = Object.freeze(KEYS.map((id, i) => Object.freeze({ id, label: `rule ${i + 1} for h (0 to ${DECIDERS.length - 1})`, min: 0, max: DECIDERS.length - 1, step: 1 })));
const pick = (s) => KEYS.map((k) => Math.max(0, Math.min(DECIDERS.length - 1, Math.round(s[k]))));
/** The three tries: rule, verdict about D, what D does on D, refuted. */
export const tries = (s) => pick(s).map((i) => tryDecider(DECIDERS[i]));
export const distinct = (s) => new Set(pick(s)).size;
export const won = (s) => distinct(s) === 3 && tries(s).every((t) => t.wrong);

export function judge(state) {
  const t = tries(state); const n = distinct(state); const wrong = t.filter((x) => x.wrong).length;
  if (won(state)) return { won: true, say: `Three different rules, and each is wrong about its own D: ${t.map((x) => `"${x.name}" ${x.says ? 'said halts, D loops' : 'said loops, D halts'}`).join('; ')}.` };
  return { won: false, say: `${n} different ${n === 1 ? 'rule' : 'rules'} so far, ${wrong} of 3 refuted by its own D. Choose three different rules.` };
}
export const readout = (state) => tries(state).map((x) => `${x.name}: ${x.says ? 'halts' : 'loops'} said, D ${x.does}`).join(' · ');

export const HB = boardFrame([-2.35, GROUND + 2.05, -0.4], 4.4, 2.75);
export function layout(state) {
  const t = tries(state); const lines = [];
  t.forEach((x, i) => {
    const y = HB.y + 1.0 - i * 0.85;
    lines.push(txt(`hob-n${i}`, x.name, [HB.x - 2.0, y, HB.z + 0.12], { h: 0.16, align: 'left', ink: 'gold' }));
    lines.push(txt(`hob-s${i}`, saysText(x.says), [HB.x - 1.8, y - 0.26, HB.z + 0.12], { h: 0.15, align: 'left', ink: 'chalk' }));
    lines.push(txt(`hob-d${i}`, `D on D: ${x.does}`, [HB.x - 1.8, y - 0.5, HB.z + 0.12], { h: 0.15, align: 'left', ink: x.wrong ? 'gold' : 'chalk' }));
  });
  const n = distinct(state); const wrong = t.filter((x) => x.wrong).length;
  return [
    floor('ho-floor'),
    ...board('hob', HB),
    ...lines,
    ...kerb('hok', -4.7, 0.0, 0.9, [[-3.6, `${n} different`, n === 3 ? 'gold' : 'chalk'], [-1.3, `refuted ${wrong} of 3`, wrong === 3 ? 'gold' : 'chalk']], { h: 0.15 }),
    ...range(0),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'decider', start: START, dials: DIALS, layout, judge, readout, title: 'Defeat the decider', grains: true,
  goal: 'Choose three different rules of thumb for h; the film builds D from each and runs it on its own number.',
  camera: Object.freeze({ pos: [-0.3, 1.0, 8.7], look: [-0.3, -0.45, 0], span: 10.4, phone: Object.freeze({ look: [-2.35, 0.15, 0], span: 5.0 }) }),
});
