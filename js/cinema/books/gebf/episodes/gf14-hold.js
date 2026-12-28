/**
 * Film gf14's interactive hold, "Outgrow the posts" (plan section 4, gf14 "Hold"): one dial picks a function from the shelf (x + y,
 * x · y, xʸ, n!), the other raises the flood level k. Eleven marker posts stand in the cistern, post n carrying the function's
 * largest value with every input at most n (gf14-cinema.posts); each post's lamp on the board lights gold when that value is
 * below A(k, n) (mu.ackLess, exact). Released when the level tops every post of every shelf function (mu.dominatingLevel on
 * inputs up to 10: x + y at 2, x · y at 3, xʸ and n! at 4). Pure: pieces are functions of (state, prev, mix).
 */
import { topped } from '../../../../core/gebf/gf14-cinema.js';
import { ackLess } from '../../../../core/gebf/mu.js';
import { floor, txt, boardFrame, board, GROUND, range, cistern, CIST, cistFloor, levelY } from './gf14-kit.js';
import { SHELF_KEYS, SHELF_NAMES, POSTS, LEVELS, HOLD_NEED, N_CHECK } from './gf14-values.js';

export const START = Object.freeze({ f: 0, k: 1 });
export const K_MAX = 5;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'f', label: 'the function: 0 x + y, 1 x · y, 2 xʸ, 3 n!', min: 0, max: SHELF_KEYS.length - 1, step: 1 }),
  Object.freeze({ id: 'k', label: 'the flood level k', min: 0, max: K_MAX, step: 1 }),
]);
const pick = (s) => [SHELF_KEYS[Math.round(s.f)], Math.round(s.k)];
/** The least level whose row tops post n (at most K_MAX + 1, drawn as the full post). */
export const needOf = (v, n) => { for (let k = 0; k <= K_MAX; k += 1) if (ackLess(v, k, n)) return k; return K_MAX + 1; };
export const verdict = (f, k) => { const t = topped(POSTS[f], k); return { lit: t.filter(Boolean).length, total: t.length, t }; };
export const wonAt = (k) => SHELF_KEYS.every((f) => verdict(f, k).lit === N_CHECK + 1);

export function judge(state) {
  const [f, k] = pick(state);
  if (wonAt(k)) return { won: true, say: `Level ${k} tops every post of all four functions: x + y needs ${LEVELS.add}, x · y ${LEVELS.mul}, xʸ ${LEVELS.exp}, n! ${LEVELS.fact}.` };
  const short = SHELF_KEYS.filter((g) => verdict(g, k).lit < N_CHECK + 1).map((g) => SHELF_NAMES[g]);
  const v = verdict(f, k);
  return { won: false, say: `${SHELF_NAMES[f]}: ${v.lit} of ${v.total} posts under water at k = ${k}. Still standing out: ${short.join(', ')}.` };
}
export const readout = (state) => { const [f, k] = pick(state); const v = verdict(f, k); return `${SHELF_NAMES[f]} · k = ${k} · ${v.lit} of ${v.total} topped`; };

const LB = boardFrame([0.35, -0.2, -0.4], 2.5, 2.2);
export const lampAt = (n) => LB.at(-0.95 + 0.19 * n, 0.25, 0.1);
export const postDx = (n) => -0.9 + 0.18 * n;
export function layout(state, prev = state, mix = 1) {
  const [f, k] = pick(state); const [, pk] = pick(prev); const kk = pk + (k - pk) * Math.min(1, Math.max(0, mix));
  const v = verdict(f, k); const vals = POSTS[f];
  const lit = []; const dark = [];
  range(N_CHECK + 1).forEach((n) => (v.t[n] ? lit : dark).push(lampAt(n)));
  return [
    floor('ho-floor'),
    ...cistern('hoc', kk),
    ...range(N_CHECK + 1).map((n) => { const need = needOf(vals[n], n); const top = levelY(need) - 0.08; return { id: `hop${n}-post`, kind: 'bar', material: 'gold', channel: 1, a: [CIST.x + postDx(n), cistFloor, CIST.z], b: [CIST.x + postDx(n), top, CIST.z], thick: 0.05, g: 16 }; }),
    ...board('hob', LB),
    lit.length ? { id: 'hob-gold', kind: 'spheres', material: 'gold', channel: 2, points: lit, radius: 0.075, g: Math.max(40, 8 * lit.length), float: 'lamps set in the board' } : null,
    dark.length ? { id: 'hob-dark', kind: 'spheres', material: 'glass', channel: 2, tint: '#3a3f46', points: dark, radius: 0.075, g: Math.max(40, 8 * dark.length), float: 'lamps set in the board' } : null,
    txt('hob-n', 'post n:', [LB.x - 0.75, LB.y + 0.62, LB.z + 0.12], { h: 0.15 }),
    ...[0, 5, 10].map((n) => txt(`hob-c${n}`, String(n), [lampAt(n)[0], LB.y + 0.02, LB.z + 0.12], { h: 0.15 })),
    txt('hob-f', `f = ${SHELF_NAMES[f]},  k = ${k}`, [LB.x, LB.y - 0.35, LB.z + 0.12], { h: 0.15, ink: 'gold' }),
    txt('hob-v', `${v.lit} of ${v.total} posts topped`, [LB.x, LB.y - 0.62, LB.z + 0.12], { h: 0.15, ink: v.lit === v.total ? 'gold' : 'chalk' }),
    txt('hob-w', wonAt(k) ? 'all four topped' : `all four need k = ${HOLD_NEED}`, [LB.x, LB.y - 0.89, LB.z + 0.12], { h: 0.15, ink: wonAt(k) ? 'gold' : 'chalk' }),
  ].filter(Boolean);
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'posts', start: START, dials: DIALS, layout, judge, readout, title: 'Outgrow the posts', grains: true,
  goal: 'Raise the flood level k until A(k, n) tops every post n ≤ 10 of every function on the shelf.',
  camera: Object.freeze({ pos: [-1.4, 0.6, 9.4], look: [-1.4, -0.6, 0], span: 9.4, phone: Object.freeze({ look: [-1.3, -0.55, 0], span: 6.0 }) }),
});
export { GROUND };
