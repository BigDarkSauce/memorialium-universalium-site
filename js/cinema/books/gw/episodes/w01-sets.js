/** Film w01 (book gw): the scenes `bridge` to `family` and the coda, drawn with ./w01-kit.js from the values of ./w01-values.js. */
import * as L from '../../../../core/gw/laws.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { set, lab, win, clamp01, floor, txt, range, TOP, proof, bridge, pails, pailAt, rain, shower, terrace, placeOf } from './w01-kit.js';
import { T4, T5, T6, SLATE_X } from './w01-play.js';
import * as V from './w01-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
/** Eased 0 to 1 and back inside [a, b]: a hand's pull. */
export const pull = (l, a, b, r = 0.35) => win(l, a, a + r, b - r, b);
/** A value that moves in steps of a quarter second, so what is written and what is drawn change together. */
export const tick = (l) => Math.floor(l * 4) / 4;
export const MAIN = Object.freeze({ at: [-1.6, TOP, 0], k: 1 });
export const river = (id, o = MAIN, r = 1.45) => ({ id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [o.at[0], o.at[1] + 0.075, o.at[2]], radius: r * (o.k ?? 1), g: 90, k: 0.6 });

// ================================================ bridge: eight lessons ================================================================
const law = L.lawById('68plain'); const O = L.BASE;
/** The trace after n lessons, as a share of what eight leave. */
export const LAID = Object.freeze(range(L.LESSONS + 1).map((n) => {
  if (!n) return L.REST; const on = (t, a) => (t >= a && t < a + O.len ? O.J : 0);
  return L.run(law, O, [L.REST, L.REST], n * O.gap, (t) => { const c = t % O.gap; return [on(c, 0), on(c, O.tau)]; }).z[0];
}).map((z, _, a) => z / a.at(-1)));
const LS = Object.freeze({ from: T6[2] + 0.4, each: 0.72 });
/** How many lessons are over at local time l, with the part of the running one. */
export const lessonAt = (l) => Math.min(L.LESSONS, Math.max(0, (l - LS.from) / LS.each));
export const laidAt = (l) => { const n = lessonAt(l); const i = Math.min(L.LESSONS - 1, Math.floor(n)); return LAID[i] + (LAID[i + 1] - LAID[i]) * clamp01((n - i) * 1.4); };
const fallAt = (l) => clamp01((l - T6[5] - 0.6) / 2.4);
const bridgeSet = set('br', (l) => {
  const n = lessonAt(l); const live = n > 0 && n < L.LESSONS; const p = live ? Math.sin(Math.PI * (n % 1)) ** 0.5 : 0; const kept = laidAt(l) * (1 - 0.85 * fallAt(l)); const b = beatOf(l, T6);
  return [
    floor('br-floor'), river('br'), ...bridge('br', { ...MAIN, kept, s: p, x: p, t: l }), ...shower('brw', MAIN, l, win(l, T6[5], T6[5] + 0.5)),
    txt('br-say', b === 4 ? 'rewoven every June' : b === 5 ? 'no care, no floor' : n <= 0 ? 'one link' : `lesson ${Math.min(L.LESSONS, Math.floor(n) + 1)}`, [-1.6, -0.02, 0], { h: 0.24, ink: 'gold' }),
  ];
}, (l) => [
  lab('left', 'sender', [-4.0, -0.18, 0.4], { tone: 'light', size: 'sm', alpha: win(l, T6[1], T6[1] + 0.5, T6[4], T6[4] + 0.4), fixed: true }),
  lab('right', 'receiver', [0.8, -0.18, 0.4], { tone: 'light', size: 'sm', alpha: win(l, T6[1], T6[1] + 0.5, T6[4], T6[4] + 0.4), fixed: true }),
]);

// ================================================ moments ==============================================================================
/** The pulls (sender, receiver) of the four moments, by beat. */
export const PULLS = Object.freeze([[0, 0], [1, 1], [1, 0], [0, 1], [0, 0], [0, 0]]);
export const NAMES = Object.freeze(['', 'both', 'left alone', 'right alone', 'nobody', '']);
const pullsAt = (l) => [0, 1].map((e) => Math.max(...range(5).map((b) => (PULLS[b][e] ? pull(l, T6[b] + 0.1, T6[b + 1], 0.4) : 0))));
export const SUM_LINES = Object.freeze(['s x           both', '+ s(1−x)      left alone', '+ (1−s)x      right alone', '+ (1−s)(1−x)  nobody', '= 1']);
const momentsSet = set('mo', (l) => {
  const b = beatOf(l, T6); const [s, x] = pullsAt(l);
  return [
    floor('mo-floor'), river('mo'), ...bridge('mo', { ...MAIN, s, x, t: l }),
    ...(b >= 1 && b <= 4 ? [txt('mo-say', b === 1 ? 'both: writes' : `${NAMES[b]}: may erase`, [-1.6, -0.02, 0], { h: 0.24, ink: 'gold' })] : []),
    ...proof('mo-slate', [SLATE_X, -0.75, -0.35], SUM_LINES, { h: 0.18, froms: [5, 5, 5, 5, 5], from: 5, inks: ['gold', 'chalk', 'chalk', 'chalk', 'gold'], w: 3.15 }),
  ];
}, (l) => [
  lab('s', 'sender s', [-4.0, -0.18, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 0.8, 1.3, 20, 20.6), fixed: true }),
  lab('x', 'receiver x', [0.8, -0.18, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 0.8, 1.3, 20, 20.6), fixed: true }),
]);

// ================================================ pails ================================================================================
const WET = Object.freeze([null, 0, 1, 2]); // the pail that rains in beats 1 to 3
/** The floor while the three pails rain in turn, each for the units its beat lasts (6 units a second). */
const RATE = 6;
export const pailTime = (l) => range(3).reduce((s, i) => s + Math.min(2.6, Math.max(0, l - T6[i + 1] - 0.6)), 0);
export const pailKept = (l) => Math.exp(-V.U * RATE * pailTime(tick(l)));
export const LOSS_LINES = Object.freeze(['loss of z, 1964:', 'α₁(1−s)x      right alone', '+ α₂ s(1−x)   left alone', '+ α₃(1−s)(1−x) nobody']);
const pailsSet = set('pa', (l) => {
  const b = beatOf(l, T6); const o = { ...MAIN, tall: true }; const s = pull(l, T6[1] + 0.1, T6[2], 0.4); const x = pull(l, T6[2] + 0.1, T6[3], 0.4);
  const wet = b >= 1 && b <= 3 ? WET[b] : null; const w = b >= 4 ? [0, 1, 0] : [1, 1, 1];
  return [
    floor('pa-floor'), river('pa'), ...bridge('pa', { ...o, kept: pailKept(l), s, x, t: l }), ...pails('pa', w, o),
    ...(wet === null ? [] : rain('pa-rain', o, pailAt(o, wet), l, win(l, T6[b] + 0.4, T6[b] + 0.9, T6[b + 1] - 0.2, T6[b + 1]))),
    ...['left', 'right', 'nobody'].map((n, i) => { const p = pailAt(o, i); return txt(`pa-name${i}`, n, [p[0], p[1] - 0.16, 0.3], { h: 0.2, ink: wet === i ? 'gold' : 'chalk' }); }),
    ...proof('pa-slate', [SLATE_X, -0.75, -0.35], LOSS_LINES, { h: 0.18, froms: [5, 5, 5, 5], from: 5, inks: ['gold'], w: 3.15 }),
  ];
}, (l) => [lab('brk', 'rain takes equal amounts; the law, equal shares', [-1.6, -1.72, 0.5], { tone: 'note', size: 'xs', alpha: win(l, 4.4, 5.0, 16.6, 17.2) })]);

// ================================================ the four bridges ======================================================================
export const NAME4 = Object.freeze(['1964', 'free', 'gated', 'never']);
/** Where the words of small bridge i stand: on the terrace's face under a rear one, on the floor before a front one. */
export const wordsAt = (i) => { const p = placeOf(i).at; return i < 2 ? [p[0], p[1] - 0.2, p[2] + 0.56] : [p[0], TOP + 0.17, p[2] + 0.62]; };
export const small = (id, i, o) => bridge(`${id}${i}`, { ...placeOf(i), ...o });
export const word = (id, i, text, lit) => txt(`${id}-word${i}`, text, wordsAt(i), { h: 0.23, ink: lit ? 'gold' : 'chalk' });

const TURN = 1.2;
/** Which erasing moment runs at local time l (0 left alone, 1 right alone, 2 nobody), and how long each has run. */
export const turnAt = (l) => Math.floor((l % (3 * TURN)) / TURN);
export const ranFor = (l, k) => Math.floor(l / (3 * TURN)) * TURN + Math.min(TURN, Math.max(0, (l % (3 * TURN)) - k * TURN));
const UNITS = 40 / 21;
export const familyKept = (w, l) => Math.exp(-V.U * UNITS * (w[1] * ranFor(l, 0) + w[0] * ranFor(l, 1) + w[2] * ranFor(l, 2)));
const familySet = set('fa', (l) => {
  const b = beatOf(l, T6); const m = turnAt(l); const q = (l % TURN) / TURN; const p = clamp01(Math.min(q, 1 - q) * 6); const s = m === 0 ? p : 0; const x = m === 1 ? p : 0;
  return [
    floor('fa-floor'), terrace('fa'),
    ...V.FOUR.flatMap((f, i) => { const wet = f.weights[[1, 0, 2][m]]; return [...small('fa', i, { kept: familyKept(f.weights, tick(l)), s, x, t: l }), ...shower(`faw${i}`, placeOf(i), l, wet)]; }),
    ...V.FOUR.map((f, i) => word('fa', i, `${NAME4[i]} ${fmt(familyKept(f.weights, tick(l)), 2)}`, b === i)),
  ];
}, (l) => [lab('brk', 'our reading, not the page\'s', [-1.6, TOP + 1.12, -0.7], { tone: 'note', size: 'xs', keep: true, alpha: win(l, T6[4], T6[4] + 0.5, 20, 20.6) })]);

// ================================================ coda =================================================================================
const codaSet = set('cd', (l) => {
  const p = pull(l, 4.2, 7.0) + pull(l, 11.0, 13.6);
  return [floor('cd-floor'), river('cd'), ...bridge('cd', { ...MAIN, s: p, x: p, t: l }), txt('cd-say', 'one writes, three may erase', [-1.6, -0.02, 0], { h: 0.24, ink: 'gold' })];
});

export const SETS1 = { bridge: bridgeSet, moments: momentsSet, pails: pailsSet, family: familySet, coda: codaSet };
void T4; void T5;
