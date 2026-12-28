/**
 * Film gf18 (book gebf): the first six scenes as sets for the shared dive kit (quipu, decode, unique, nest, mill, mp). Every
 * code, count and verdict is computed (./gf18-values.js): codes and decoding by arith.code/exponents/decode, the division
 * steps by gf18-cinema.factorSteps, the gap by gf18-cinema.rawExponents, the tests by arith.isTermCode/isFormulaCode and
 * gf18-cinema.isVariableCode, modus ponens by arith.mpHolds.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, textBoard, inkLines, quipu, cordFrame, pendant, pendX, QP, typeCase, stamps, MILL, SHAFT_Y, wheel, race, seal, cross, clamp01 } from './gf18-kit.js';
import * as V from './gf18-values.js';
import { T6 } from './gf18-play.js';

export const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
export const slate = (id, lines, l, froms, lights, n = 6) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });
const sym = (s) => [...s];

/** The kerb under a cord: at each pendant, its prime and the symbol (or the exponent) it carries. */
export const cordKerb = (id, items, o = {}) => kerb(id, QP.x0 - 0.5, pendX(Math.max(4, items.length - 1)) + 0.5, 0.55, items.map((t, i) => [pendX(i), t, o.inks?.[i]]), { h: 0.15 });

// ================================================ quipu ================================================================
export const TABLE_SYMS = Object.freeze(['0', 'S', '=', '+', '·', '(', ')', 'a']);
export const TABLE_LINES = Object.freeze([
  TABLE_SYMS.slice(0, 4).map((s) => `${s}→${V.CODES[s]}`).join('  '),
  TABLE_SYMS.slice(4).map((s) => `${s}→${V.CODES[s]}`).join('  '),
  `′→${V.CODES["'"]}  ~→${V.CODES['~']}  ⊃→${V.CODES['⊃']}`,
]);
export const CASE_X = 0.9;
/** The type case and its board: the code table. */
export function codeTable(id, o = {}) {
  const tb = textBoard(`${id}b`, CASE_X, GROUND + 2.35, -0.3, TABLE_LINES, { h: 0.17, ...o });
  return [...typeCase(`${id}c`, CASE_X, TABLE_SYMS.length, o), ...tb.pieces, ...TABLE_LINES.map((t, r) => txt(`${id}b-l${r}`, t, tb.at(r), { h: 0.17, align: 'left', ink: 'chalk', ...o }))];
}
/** What the cord carries at each caption of quipu: 0=0 for the first three, S0=S0 after. */
export const QUIPU_STR = Object.freeze([V.S1, V.S1, V.S1, V.S2, V.S2]);
const quipuSet = set('qu', (l) => {
  const k = shotAt(l); const s = QUIPU_STR[k]; const ex = s === V.S1 ? V.E1 : V.E2;
  return [
    floor('qu-floor'),
    ...quipu('quc', ex, { from: k >= 3 ? 3 : 0 }),
    ...codeTable('qut', { from: 1, to: 2 }),
    ...cordKerb('quk', sym(s).map((c, i) => `${V.PR[i]}: ${c}`)),
    ...plaque('qup', -1.0, [k >= 3 ? `= ${V.C2}` : k >= 2 ? `= ${V.C1}` : s], { z: 0.95, y: GROUND + 1.1, h: 0.17, ink: k >= 2 ? 'gold' : 'chalk', float: 'a plaque on its stand' }),
  ];
}, (l) => [
  lab('knots', 'knots: the symbol\'s code', [-2.4, QP.top - QP.len + 0.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 16.6, 17.2) }),
]);

// ================================================ decode ===============================================================
/** Knots left on each pendant after the first j division steps of 808500. */
export const knotsAfter = (j) => V.E2.map((e, i) => e - V.STEPS2.slice(0, j).filter((st) => st.p === V.PR[i]).length);
/** Division steps done at local time l: one every 0.38 s during the first caption after the opening. */
export const stepsAt = (l) => Math.max(0, Math.min(V.STEPS2.length, Math.floor((l - 4.6) / 0.38) + 1));
const decode = set('de', (l) => {
  const k = shotAt(l); const gap = k === 2;
  const j = k === 1 ? stepsAt(l) : k === 0 ? 0 : V.STEPS2.length;
  const left = gap ? null : k >= 1 ? knotsAfter(j) : V.E2;
  const now = j ? V.STEPS2[j - 1].after : V.C2;
  return [
    floor('de-floor'),
    ...(gap
      ? quipu('dec', V.GAP_EX)
      : [...cordFrame('dec', V.E2.length), ...V.E2.flatMap((e, i) => pendant(`decp${i}`, i, k >= 3 ? e : left[i], { tag: true }))]),
    ...cordKerb('dek', gap ? V.GAP_EX.map((e, i) => `${V.PR[i]}: ${e}`) : V.E2.map((e, i) => `${V.PR[i]}: ${k === 1 ? left[i] : e}`), { inks: gap ? V.GAP_EX.map((e) => (e ? 'chalk' : 'rust')) : [] }),
    ...plaque('dep', 0.35, [gap ? `${V.GAP} = 2·5` : k === 1 ? `${now}` : k === 4 ? `${V.ROUND.ok} of ${V.ROUND.strings}` : `${V.C2}`, gap ? 'codes nothing' : k >= 2 ? `= ${V.BACK2}` : 'divide by 2'], { z: 0.3, y: GROUND + 1.6, h: 0.17, inks: [gap ? 'rust' : 'gold', gap ? 'rust' : 'chalk'], float: 'a plaque on its stand' }),
  ];
}, (l) => [
  lab('brk', 'no string has a gap: red codes nothing', [-1.85, QP.top + 0.35, -0.2], { tone: 'ember', size: 'xs', alpha: win(l, 8.9, 9.5, 12.0, 12.4) }),
]);

// ================================================ unique ===============================================================
const UQL = ['n prime, or n = a·b, a, b < n', '  each factors: so n does', `Bézout: ${V.BEZ[0]} = ${V.BEZ[1]}·12 − 35`, 'Euclid: p | ab, p ∤ a ⇒', '  1 = up + va ⇒ p | b', 'p₁ = some qⱼ: cancel, repeat ∎'];
const unique = set('un', (l) => {
  const k = shotAt(l);
  return [
    floor('un-floor'),
    ...quipu('unc', V.E2),
    ...cordKerb('unk', V.E2.map((e, i) => `${V.PR[i]}: ${e}`)),
    ...(k === 5
      ? plaque('unp', -0.2, [`${V.UNIQ.unique} of ${V.UNIQ.numbers}: one way`, '6 = 2·3', '  = (1+√−5)(1−√−5)'], { z: 0.3, y: GROUND + 1.7, h: 0.16, inks: ['gold', 'rust', 'rust'], float: 'a plaque on its stand' })
      : plaque('unp', -0.2, [`${V.C2} =`, V.powers(V.E2)], { z: 0.3, y: GROUND + 1.7, h: 0.17, inks: ['chalk', 'gold'], float: 'a plaque on its stand' })),
    ...slate('un', UQL, l, [1, 1, 2, 3, 3, 4], [1, 1, 2, 3, 3, 4]),
  ];
}, (l) => [
  lab('brk', 'in a + b√−5 one number has two readings', [-1.9, GROUND + 2.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ nest =================================================================
const NEST_Q = Object.freeze({ ...QP, x0: -3.6, dx: 1.6 });
const nest = set('ne', (l) => {
  const k = shotAt(l);
  return [
    floor('ne-floor'),
    ...cordFrame('nec', 2, { Q: NEST_Q }),
    ...[0, 1].flatMap((i) => pendant(`nep${i}`, i, 0, { Q: NEST_Q, tag: true, from: i })),
    ...plaque('net0', pendX(0, NEST_Q), ['0=0', `${V.C1}`], { z: -0.2 + 0.25, y: NEST_Q.top - NEST_Q.len + 0.2, h: 0.17, inks: ['chalk', 'gold'], float: 'a tag hung on the pendant' }),
    ...plaque('net1', pendX(1, NEST_Q), ['S0=S0', `${V.C2}`], { z: -0.2 + 0.25, y: NEST_Q.top - NEST_Q.len + 0.2, h: 0.17, inks: ['chalk', 'gold'], from: 1, float: 'a tag hung on the pendant' }),
    ...kerb('nek', -4.6, 0.9, 0.55, [[-2.8, k >= 1 ? 'proof: 2²⁷⁰·3⁸⁰⁸⁵⁰⁰' : 'one pendant per line'], [-0.4, k >= 2 ? `${V.grouped(V.PROOF_DIGITS)} digits` : '', 'gold']].filter(([, t]) => t), { h: 0.16 }),
    ...(k >= 3 ? plaque('nej', 0.2, [`0= → ${V.CAT.x}`, `S0 → ${V.CAT.y}`, `0=S0 → ${V.CAT.xy}`], { z: 0.3, y: GROUND + 1.75, h: 0.16, inks: ['chalk', 'chalk', 'gold'], float: 'a plaque on its stand' }) : []),
  ];
});

// ================================================ mill =================================================================
export const TESTS = Object.freeze(['variable?', 'term?', 'formula?']);
export const M = (s) => V.MILL.find((m) => m.s === s);
const yes = (b) => (b ? 'yes' : 'no');
/** The results board at each caption: lines and their inks. */
export const MILL_BOARD = Object.freeze([
  [['codes roll in', 'chalk']],
  [['variable?', 'chalk'], [`a: ${yes(M('a').variable)}  a′: ${yes(M("a'").variable)}`, 'gold'], [`S0: ${yes(M('S0').variable)}`, 'rust']],
  [['term?', 'chalk'], [`S0: ${yes(M('S0').term)}`, 'gold'], [`a: ${yes(M('a').term)}`, 'gold']],
  [['term?', 'chalk'], [`S0: ${yes(M('S0').term)}`, 'gold'], [`S=: ${yes(M('S=').term)}`, 'rust']],
  [['formula?', 'chalk'], [`(0=0⊃S0=S0): ${yes(M('(0=0⊃S0=S0)').formula)}`, 'gold'], [`0=0=: ${yes(M('0=0=').formula)}`, 'rust']],
  [['the answers stand', 'chalk'], ['the wheel stopped', 'rust']],
]);
export const BOARD_X = 0.75;
/** The wheel turns until the last caption of mill, then stands still while the answers stay. */
export const millAngle = (l) => -0.9 * Math.min(l, T6[5]);
/** Stamp i is lifted by its cam: a lift every turn of the shaft, the stamp of the caption's test lifted highest. */
export const millLift = (l, i, active) => (l >= T6[5] ? 0.6 * (i === 1) : clamp01(Math.sin(-millAngle(l) * 2 + i * 2.1)) * (active ? 1 : 0.4));
const ACTIVE = [-1, 0, 1, 1, 2, -1];
export function millPieces(id, l, lines) {
  const k = shotAt(l); const tb = textBoard(`${id}r`, BOARD_X, GROUND + 2.2, -0.3, lines.map(([t]) => t), { h: 0.16, rows: 3, w: 2.2 });
  return [
    ...wheel(`${id}w`, MILL.wx, MILL.z, MILL.r, millAngle(l), { troughX: MILL.wx, troughW: 1.9 }),
    race(`${id}-race`, MILL.wx, MILL.z, MILL.r, l >= T6[5] ? T6[5] : l),
    ...stamps(`${id}s`, MILL.xs.map((_, i) => millLift(l, i, ACTIVE[k] === i))),
    ...tb.pieces,
    ...lines.map(([t, ink], r) => txt(`${id}r-l${r}`, t, tb.at(r), { h: 0.16, align: 'left', ink })),
  ];
}
const mill = set('mi', (l) => {
  const k = shotAt(l);
  return [
    floor('mi-floor'),
    ...millPieces('mim', l, MILL_BOARD[k]),
    ...kerb('mik', -4.9, -0.6, 0.75, MILL.xs.map((x, i) => [x, TESTS[i], ACTIVE[k] === i ? 'gold' : 'chalk']), { h: 0.15 }),
  ];
}, (l) => [
  lab('brk', 'a test is fixed, not a process in time', [-0.7, SHAFT_Y + 1.75, -0.4], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ mp ===================================================================
export const MP_BOARD = Object.freeze([
  [['MP(x, y, z):', 'chalk'], ['y = ⌜(⌝⁀x⁀⌜⊃⌝⁀z⁀⌜)⌝', 'gold'], ['x, z < y: bounded', 'chalk']],
  [['x = 0=0', 'chalk'], ['z = S0=S0', 'chalk']],
  [[`y: ${V.Y_DIGITS} digits`, 'chalk'], [`holds: ${yes(V.MP_OK)}`, 'gold']],
  [['z = S0=0', 'rust'], [`holds: ${yes(V.MP_BAD)}`, 'rust']],
]);
const mp = set('mp', (l) => {
  const k = shotAt(l);
  return [
    floor('mp-floor'),
    ...millPieces('mpm', l, MP_BOARD[k]),
    ...kerb('mpk', -4.9, -0.6, 0.75, [[MILL.xs[0] - 0.25, `x: ${V.C1}`], [MILL.xs[1], `y: ${V.Y_DIGITS} digits`, 'gold'], [MILL.xs[2] + 0.4, k === 3 ? 'z: S0=0' : `z: ${V.C2}`, k === 3 ? 'rust' : 'chalk']], { h: 0.15 }),
  ];
});

export const SETS1 = { quipu: quipuSet, decode, unique, nest, mill, mp };
