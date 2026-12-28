/**
 * Station gf20's interactive hold, "Insert the print" (plan section 4, gf20 "Hold"): in our toy language (decimal numerals, so G is
 * printable) the viewer picks ψ from five formulas and the number to put into θ's slot from four: θ's own code m, m + 1, the code
 * of the next formula's θ, and 5. The slate shows θ with the print in its slot; a plaque compares diag of the number with the code
 * of the printed sentence. Released when they are equal (gf20-cinema.insert, computed, never assumed), which happens exactly when
 * the number is θ's own code: then the printed G says "the formula with code diag(m) is not provable" and that formula is G. Pure.
 */
import { insert, digits } from '../../../../core/gebf/gf20-cinema.js';
import { toyCode } from '../../../../core/gebf/diag.js';
import { set, lab, win, txt, plaque, GROUND, slotBoard, print, FB, FACE } from './gf20-kit.js';
import { room } from './gf20-sets.js';
import { HOLD_PSI } from './gf20-values.js';
import { close } from './gf18-play.js';

export const START = Object.freeze({ psi: 1, n: 2 });
const NUMS = Object.freeze(['its own code m', 'm + 1', 'the next θ\'s code', 'the number 5']);
export const DIALS = Object.freeze([
  Object.freeze({ id: 'psi', label: 'ψ(y): 1 to 5', min: 1, max: 5, step: 1 }),
  Object.freeze({ id: 'n', label: 'number in the slot: 1 to 4', min: 1, max: 4, step: 1 }),
]);
const pick = (v, hi) => Math.max(1, Math.min(hi, Math.round(v ?? 1)));
const thetaOf = (psi) => psi.split('y').join('diag(x)');
/** The formula, the number the dial puts in the slot, and the computed comparison. */
export function stateOf(s) {
  const i = pick(s.psi, 5) - 1; const j = pick(s.n, 4) - 1; const psi = HOLD_PSI[i]; const m = toyCode(thetaOf(psi));
  const n = [m, m + 1n, toyCode(thetaOf(HOLD_PSI[(i + 1) % 5])), 5n][j];
  return { psi, j, ...insert(psi, n) };
}
export const won = (s) => stateOf(s).check;
export function judge(s) {
  const r = stateOf(s);
  if (r.check) return { won: true, say: `The loop closes: diag(m) is the code of ${r.G.slice(0, 18)}…, so G speaks of itself.` };
  if (r.diagN === null) return { won: false, say: 'That number codes no formula, so diag of it is not the code of the print.' };
  const a = r.diagN.toString(); const b = r.codeG.toString(); let i = 0; while (i < a.length && a[i] === b[i]) i += 1;
  return { won: false, say: `diag of that number is not the code of the printed sentence: they part at digit ${i + 1}.` };
}
export const readout = (s) => { const r = stateOf(s); return `ψ = ${r.psi} · slot: ${NUMS[r.j]} · diag(n) = ⌜G⌝: ${r.check}`; };
/** The print's lines: the number in two halves (or whole when short). */
const halves = (n) => { const t = n.toString(); return t.length > 8 ? [t.slice(0, Math.ceil(t.length / 2)), t.slice(Math.ceil(t.length / 2))] : [t]; };

export function layout(s) {
  const r = stateOf(s); const [left, right] = r.theta.split('x');
  return [
    ...room('ho', 0, { light: false }),
    ...slotBoard('hob', left, right, { h: 0.17 }),
    ...print('hop', 1, halves(r.n), { h: 0.11 }),
    ...plaque('hoq', FB.x, [`diag(n) = ⌜G⌝: ${r.check}`], { z: -0.6, y: GROUND + 2.72, h: 0.15, inks: [r.check ? 'gold' : 'rust'], float: 'a plaque hung on the wall' }),
  ];
}
export const labels = (s) => [lab('psi', `θ(x) = ${stateOf(s).theta}`, [FB.x, FB.y - FB.h / 2 - 0.25, 0.2], { tone: 'gold', size: 'xs' })];

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'insert', start: START, dials: DIALS, layout, labels, judge, readout, title: 'Insert the print', grains: true,
  goal: 'Pick ψ and the number for the slot so that diag of that number is the code of the sentence printed.',
  camera: Object.freeze({ ...close([-0.2, -0.55, 0], 7.6), phone: Object.freeze({ look: [-0.9, -0.45, 0], span: 5.4 }) }),
});

/** The scene before the hold: the room, θ for ~Prov(y) and the slot still holding x. */
export const holdSet = set('hs', (l) => [
  ...room('hs', l),
  ...slotBoard('hsb', '~Prov(diag(', '))', { h: 0.17 }),
  txt('hsx', 'x', [FB.slot.x, FB.slot.y - 0.13, FACE + 0.08], { h: 0.26, ink: 'gold' }),
], (l) => [lab('q', 'which number goes in the slot?', [FB.x, FB.y + FB.h / 2 + 0.35, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4) })]);
