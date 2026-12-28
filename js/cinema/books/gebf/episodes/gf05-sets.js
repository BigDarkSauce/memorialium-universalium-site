/**
 * Film gf05 (book gebf): the first eight scenes as sets for the shared dive kit (jars, rack, gray, russell, funnels, count,
 * pigeonhole, endless). Every jar holds the subset sets.js lists, every chute leads to the cup the map computes, every lamp
 * is a computed verdict (./gf05-values.js).
 */
import { set, lab, win, ease, txt, words, afloat, shelf, floor, strike, FLOOR_Y, tag, pebble, rack, smallJar, jar, funnel, chute, cup, beads, beadAt, board, litAt, lerp, legs, WORDS, GOLD, GREEN, RED, DARK } from './gf05-kit.js';
import * as V from './gf05-values.js';

const S = (id, pos, lines, o) => tag(words(pos, lines, o), id);
/** The table a row of cups stands on: its top is where a cup's foot is (rim at CUP_Y, a cup 0.85 r deep). */
const TABLE = (id, x0, x1, rimY, r = 0.24, o = {}) => shelf(id, x0, x1, rimY - r * 0.85, { d: 0.8, z: 0.1, ...o });
/** Two stone legs under a stone table top (pos, size): it stands. */
const tableLegs = (id, pos, size, o = {}) => [-1, 1].map((k, i) => ({ id: `${id}${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [pos[0] + k * (size[0] / 2 - 0.3), (pos[1] - size[1] / 2 + FLOOR_Y) / 2, pos[2]], size: [0.22, pos[1] - size[1] / 2 - FLOOR_Y, size[2] * 0.7], g: 40, ...o }));
const clampI = (v, a, b) => Math.max(a, Math.min(b, v));

// ================================================ jars ===================================================================
const JAR_LINES = ['x ∈ A:  x is a member of A', 'A = B  iff  same members', `{${V.SET_DEMO.list}} = {${V.SET_DEMO.set}}`, 'a ≠ {a}', '∅ ≠ {∅}'];
const shake = (l) => (l > 8.6 && l < 12.4 ? Math.sin((l - 8.6) * 9) * Math.sin(Math.PI * (l - 8.6) / 3.8) : 0);
const jars = set('ja', (l) => {
  const s = shake(l); const jx = -0.9 + 0.08 * s;
  const inA = [jx - 0.14 + 0.1 * Math.sin(l * 3 * Math.abs(s)), -1.04, 0.05]; const inB = [jx + 0.14 - 0.1 * Math.sin(l * 3 * Math.abs(s)), -1.0 + 0.04 * s, -0.05];
  return [
    floor('ja-floor'),
    { id: 'ja-table', kind: 'slab', material: 'stone', channel: 1, pos: [-2.6, -1.3, 0], size: [5.0, 0.16, 1.3], g: 160, k: 0.4, tint: '#5c5650' },
    ...tableLegs('ja-tleg', [-2.6, -1.3, 0], [5.0, 0.16, 1.3]),
    { id: 'ja-table2', kind: 'slab', material: 'stone', channel: 1, pos: [2.2, -1.3, 0], size: [4.0, 0.16, 1.3], g: 130, k: 0.4, tint: '#5c5650', from: 2 },
    ...tableLegs('ja-tleg2', [2.2, -1.3, 0], [4.0, 0.16, 1.3], { from: 2 }),
    ...pebble('ja-a', [-4.4, -1.0, 0.2], 'a'), ...pebble('ja-b', [-3.8, -1.0, 0.2], 'b'), ...pebble('ja-c', [-3.2, -1.0, 0.2], 'c'),
    ...jar('ja-j1', [jx, -1.2, 0], 0.42, 1.0),
    { id: 'ja-in', kind: 'spheres', material: 'stone', channel: 2, points: [inA, inB], radius: 0.13, g: 40, tint: '#d8d2c6' },
    { ...txt('{a, b}', [-0.9, -1.62, 0.6], { h: 0.18, ink: 'chalk' }), id: 'ja-j1l' },
    ...smallJar('ja-j2', [0.7, -1.2, 0], 'a', { r: 0.3, H: 0.7, label: '{a}', ly: -0.42, from: 2 }), // labels below the table top, as {a, b} is
    ...pebble('ja-a2', [1.45, -1.0, 0.2], 'a', { from: 2 }),
    ...smallJar('ja-j3', [2.5, -1.2, 0], '', { r: 0.3, H: 0.7, label: '∅', ly: -0.42, from: 3 }),
    ...smallJar('ja-j4', [3.6, -1.2, 0], '', { r: 0.36, H: 0.8, label: '{∅}', ly: -0.42, from: 3 }),
    ...jar('ja-j4in', [3.6, -1.08, 0], 0.15, 0.3, { from: 3 }),
    ...S('ja-sl', [2.3, 1.45, -0.4], JAR_LINES, { h: 0.2, ink: 'chalk', froms: [0, 0, 1, 2, 3], inks: JAR_LINES.map((_, i) => (litAt(l, [0.4, 4.4, 8.6, 12.8, 16.8]) === i ? 'gold' : 'chalk')) }),
  ];
}, (l, end) => [
  lab('sh', 'shaken: the same members, the same set', [-0.9, 0.2, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('pb', 'a pebble', [1.45, -0.55, 0.5], { tone: 'dim', size: 'xs', alpha: end(13.2) }),
  lab('cp', 'a copy of a in each jar: one element, many subsets', [-0.1, 0.25, 0.5], { tone: 'ember', size: 'xs', alpha: end(14.0) * (1 - win(l, 16.6, 17.0)) }),
  lab('em', 'no members  vs  one member: the empty jar', [3.05, 0.0, 0.5], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
]);

// ================================================ rack ===================================================================
const RX = (i) => -4.75 + i * 0.68;
const PROOF = ['Theorem  |P(A)| = 2ⁿ  when |A| = n', '1  n = 0:  only ∅,  2⁰ = 1', '2  add a new pebble d to n pebbles', '3  each subset: without d, or with d', '4  without: 2ⁿ   with: 2ⁿ   no overlap', '5  2ⁿ + 2ⁿ = 2ⁿ⁺¹   ∎'];
const SIZE_LINES = [`n   ${V.SIZES.map((_, n) => String(n).padStart(3)).join('')}`, `2ⁿ  ${V.SIZES.map((s) => String(s).padStart(3)).join('')}`];
const rackScene = set('ra', (l) => {
  const dIn = ease((l - 13.4) / 2.2); const dPos = [lerp(1.4, 0.9, dIn), lerp(-1.65, -1.65, dIn), 0.3];
  return [
    floor('ra-floor'),
    ...rack('ra-r1', -2.37, 0.3, 5.7),
    ...V.GRAY3.flatMap((s, i) => smallJar(`ra-u${i}`, [RX(i), 0.3, 0], s, { label: V.show(s) })),
    { id: 'ra-lamp0', kind: 'spheres', material: 'glass', channel: 2, points: [[RX(0) + 0.34, 0.38, 0.0]], radius: 0.08, g: 8, tint: GOLD, alpha: win(l, 8.8, 9.6, 12.6, 13.0) },
    ...pebble('ra-d', dPos, 'd', { from: 3, tint: '#e6c9a0' }),
    ...rack('ra-r2', -2.37, -0.9, 5.7, { from: 5 }),
    ...V.GRAY3.flatMap((s, i) => smallJar(`ra-w${i}`, [RX(i), -0.9, 0], `${s}d`, { label: `${s}d`, from: 5, tint: '#e6c9a0' })),
    ...S('ra-pr', [3.25, 0.95, -0.4], PROOF, { h: 0.16, ink: 'chalk', align: 'left', froms: [1, 2, 3, 3, 4, 5], inks: PROOF.map((_, i) => ([1, 2, 3, 3, 4, 5][i] === litAt(l, [0.4, 4.6, 8.8, 13.0, 17.2, 21.4]) ? 'gold' : 'chalk')) }),
    ...S('ra-sz', [3.25, -1.05, -0.4], SIZE_LINES, { h: 0.17, ink: 'gold', from: 5, alphas: [win(l, 25.4, 26.2), win(l, 25.4, 26.2)] }),
  ];
}, (l, end) => [
  lab('pa', `one element a, in ${V.HOLD_A} jars at once`, [RX(1.5), 1.35, 0.5], { tone: 'ember', size: 'xs', alpha: end(5.0) * (1 - win(l, 12.8, 13.2)) }),
  lab('z', 'n = 0: the empty jar alone', [RX(0) + 0.5, 1.35, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('wo', `without d: ${V.SPLIT3.without}`, [RX(7) + 0.55, 0.75, 0.5], { tone: 'light', size: 'xs', alpha: end(17.4), align: 'left' }),
  lab('wi', `with d: ${V.SPLIT3.with}`, [RX(7) + 0.55, -0.45, 0.5], { tone: 'light', size: 'xs', alpha: end(21.6), align: 'left' }),
  lab('ct', `${V.SPLIT3.base} → ${V.SPLIT3.total} jars`, [RX(3.5), -1.75, 0.5], { tone: 'gold', size: 'sm', alpha: end(21.8) }),
]);

// ================================================ gray ===================================================================
const grayAt = (l) => clampI(Math.floor((l - 1.0) / 1.4), 0, 7);
const GX = (i) => -3.85 + i * 1.1;
const gray = set('gr', (l) => {
  const c = grayAt(l); const bits = V.GRAY_BITS[c];
  return [
    floor('gr-floor'),
    ...rack('gr-r', 0, 0.75, 9.2),
    ...V.GRAY3.flatMap((s, i) => smallJar(`gr-j${i}`, [GX(i), 0.75, 0], s, { label: `${V.show(s)}  ${V.GRAY_BITS[i]}`, lh: 0.14 })),
    { id: 'gr-lamp', kind: 'spheres', material: 'glass', channel: 2, points: [[GX(c) + 0.42, 0.85, 0.0]], radius: 0.1, g: 10, tint: GOLD },
    ...tag(board('gr-b', [-0.9, -1.05, 0.2], [['c', bits[0] === '1'], ['b', bits[1] === '1'], ['a', bits[2] === '1']], true, { w: 2.4, H: 1.05 }), 'gr-b'),
    ...legs('gr-bleg', [-0.9, -1.05, 0.2], 2.4, 1.05),
    { ...txt(bits, [1.5, -1.05, 0.3], { h: 0.42, ink: 'gold' }), id: 'gr-bits' },
    { ...txt(`= ${V.show(V.GRAY3[c])}`, [2.95, -1.05, 0.3], { h: 0.3, ink: 'chalk' }), id: 'gr-set' },
  ];
}, (l, end) => [
  lab('one', 'one switch flips per step', [-0.9, -0.25, 0.5], { tone: 'gold', size: 'xs', alpha: end(8.8) }),
  lab('cube', 'eight corners of a cube, walked along its edges', [0, 2.0, 0.4], { tone: 'dim', size: 'xs', alpha: end(9.6) }),
  lab('inf', 'endless pebbles: endless strings (gf06)', [2.6, -1.65, 0.5], { tone: 'light', size: 'xs', alpha: end(12.8) }),
]);

// ================================================ russell ================================================================
const RU = ['R = {x : x ∉ x}', 'R ∈ R  ⟹  R ∉ R', 'R ∉ R  ⟹  R ∈ R', 'repair:  {x ∈ A : P(x)}'];
const russell = set('ru', (l) => {
  const wob = l > 4.6 && l < 8.8 ? 0.12 * Math.sin((l - 4.6) * 11) : 0;
  return [
    floor('ru-floor'),
    { id: 'ru-table', kind: 'slab', material: 'stone', channel: 1, pos: [-2.4, -1.35, 0], size: [4.6, 0.14, 1.2], g: 140, k: 0.4, tint: '#5c5650' },
    ...tableLegs('ru-tleg', [-2.4, -1.35, 0], [4.6, 0.14, 1.2]),
    ...smallJar('ru-j0', [-4.0, -1.28, 0], 'ab', { r: 0.28, H: 0.6 }), ...smallJar('ru-j1', [-3.1, -1.28, 0], 'c', { r: 0.28, H: 0.6 }),
    ...smallJar('ru-j2', [-2.2, -1.28, 0], '', { r: 0.28, H: 0.6 }), ...smallJar('ru-j3', [-1.3, -1.28, 0], 'abc', { r: 0.28, H: 0.6 }),
    ...jar('ru-R', [2.4 + wob, -1.9, 0], 0.55, 1.3),
    { ...txt('R', [2.4 + wob, -1.2, 0.75], { h: 0.36, ink: 'rust' }), id: 'ru-Rl' },
    { id: 'ru-tag', kind: 'slab', material: 'stone', channel: 1, pos: [3.75, -0.2, 0.1], size: [1.75, 0.5, 0.08], g: 40, tint: '#3a3734', from: 2, float: WORDS },
    { ...txt('→ episode 7', [3.75, -0.2, 0.26], { h: 0.2, ink: 'rust', from: 2 }), id: 'ru-tagt' },
    ...S('ru-sl', [-2.3, 1.3, -0.4], RU, { h: 0.22, ink: 'chalk', froms: [0, 1, 1, 2], inks: ['gold', 'chalk', 'chalk', 'gold'] }),
  ];
}, (l, end) => [
  lab('all', 'the jar of all jars that do not hold themselves', [2.4, 0.15, 0.5], { tone: 'ember', size: 'xs', alpha: end(1.4) }),
  lab('sep', 'separation: every set needs a source', [-2.3, -0.2, 0.5], { tone: 'light', size: 'xs', alpha: end(9.4) }),
]);

// ================================================ funnels ================================================================
const RIG_X = [-4.1, -1.75, 0.6];
const TOP = 1.75; const MOUTH = 1.4; const NECK = 0.8; const CUP_Y = -0.75;
const srcX = (cx, m, i) => cx + (i - (m - 1) / 2) * 0.55;
const cupX = (cx, n, j) => cx + (j - (n - 1) / 2) * 0.62;
// a chute runs down into its cup and rests on the cup's floor, so funnel and chute stand before any bead has landed
/** One rig: beads over funnels, chutes to their cups; bead i falls over [t0 + 0.7 i, t0 + 0.7 i + 1.8]. */
function rig(id, cx, f, n, l, t0, o = {}) {
  const m = f.length; const us = f.map((_, i) => (l - t0 - 0.7 * i) / 1.8);
  const landed = C_counts(f.filter((_, i) => us[i] >= 1), n);
  return [
    ...f.flatMap((y, i) => funnel(`${id}f${i}`, [srcX(cx, m, i), MOUTH, 0], 0.2, { depth: MOUTH - NECK, ...o })),
    ...f.map((y, i) => chute(`${id}c${i}`, [srcX(cx, m, i), NECK, 0], [cupX(cx, n, y), CUP_Y - 0.09, 0], o)),
    ...Array.from({ length: n }, (_, j) => cup(`${id}u${j}`, [cupX(cx, n, j), CUP_Y, 0], landed[j], o)).flat(),
    beads(`${id}b`, f.map((y, i) => beadAt([srcX(cx, m, i), TOP, 0], [srcX(cx, m, i), NECK, 0], [cupX(cx, n, y), CUP_Y, 0], us[i])), o),
  ];
}
const C_counts = (f, n) => { const c = new Array(n).fill(0); f.forEach((y) => { c[y] += 1; }); return c; };
const INV = ['f has an inverse  ⟺  f is bijective', '⟸  g(b) = the one a with f(a) = b', '⟹  f(a) = f(a′):  a = g(f(a)) = a′', '⟹  every b = f(g(b)):  onto'];
const funnels = set('fu', (l) => [
  floor('fu-floor'),
  ...TABLE('fu-tab', -5.3, 1.75, CUP_Y),
  ...V.RIGS.flatMap((r, k) => rig(`fu-r${k}`, RIG_X[k], r.f, r.n, l, 0.8 + 1.4 * k)),
  ...V.RIGS.map((r, k) => ({ ...txt(r.name, [RIG_X[k], -1.4, 0.3], { h: 0.17, ink: k === 2 ? 'gold' : 'chalk', alpha: win(l, k === 2 ? 8.8 : 4.6, (k === 2 ? 8.8 : 4.6) + 0.6) }), id: `fu-n${k}` })),
  ...S('fu-inv', [3.75, 0.95, -0.4], INV, { h: 0.15, ink: 'chalk', align: 'left', from: 1, inks: ['gold', 'chalk', 'chalk', 'chalk'], alphas: [1, 1, win(l, 17.2, 17.8), win(l, 17.2, 17.8)] }),
  { ...txt('f: {0} → {0, 1},  g: {0, 1} → {0}', [3.75, -0.7, 0.2], { h: 0.15, ink: 'chalk', from: 2 }), id: 'fu-c1' },
  { ...txt(`g∘f ${V.COMPOSE.gfInj ? 'injective' : 'not injective'},  g ${V.COMPOSE.gInj ? 'injective' : 'not injective'}`, [3.75, -1.1, 0.2], { h: 0.15, ink: 'gold', from: 2 }), id: 'fu-c2' },
], (l, end) => [
  lab('i', 'no cup gets two', [RIG_X[0], -1.75, 0.5], { fixed: true, tone: 'light', size: 'xs', alpha: end(5.0) }),
  lab('s', 'no cup empty', [RIG_X[1], -1.75, 0.5], { tone: 'light', size: 'xs', alpha: end(5.4) }),
  lab('b', 'only this one runs backwards', [RIG_X[2], 2.2, 0.5], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('cnt', `of ${V.INV3.maps} maps 3 → 3, ${V.INV3.inv} have inverses: the ${V.INV3.bij} bijections`, [3.75, 2.15, 0.4], { tone: 'gold', size: 'xs', alpha: end(18.0) }),
]);

// ================================================ count ==================================================================
const k32 = (l) => clampI(Math.floor((l - 1.0) / 0.95), 0, 7);
const k24 = (l) => clampI(Math.floor((l - 13.6) / 0.3), 0, 15);
const F24 = V.S.allFunctions(2, 4);
const lampRow = (id, x0, y, flags, shown, o = {}) => {
  const on = []; const off = []; flags.forEach((f, i) => { if (i < shown) (f ? on : off).push([x0 + i * 0.26, y, 0.2]); });
  return [
    { id: `${id}on`, kind: 'spheres', material: 'glass', channel: 2, points: on.length ? on : [[x0, y, 0.2]], radius: 0.08, g: 30, tint: GOLD, alpha: on.length ? 1 : 0, ...o },
    { id: `${id}off`, kind: 'spheres', material: 'glass', channel: 2, points: off.length ? off : [[x0, y, 0.2]], radius: 0.08, g: 30, tint: DARK, alpha: off.length ? 1 : 0, ...o },
  ];
};
function settled(id, cx, f, n, o = {}) {
  const m = f.length; const counts = C_counts(f, n); const fill = new Array(n).fill(0);
  const pts = f.map((y) => { const k = fill[y]; fill[y] += 1; return [cupX(cx, n, y) + (k - (counts[y] - 1) / 2) * 0.16, CUP_Y + 0.1, 0]; });
  return [
    ...f.flatMap((y, i) => funnel(`${id}f${i}`, [srcX(cx, m, i), MOUTH, 0], 0.2, { depth: MOUTH - NECK, ...o })),
    ...f.map((y, i) => chute(`${id}c${i}`, [srcX(cx, m, i), NECK, 0], [cupX(cx, n, y), CUP_Y - 0.09, 0], o)),
    ...Array.from({ length: n }, (_, j) => cup(`${id}u${j}`, [cupX(cx, n, j), CUP_Y, 0], counts[j], o)).flat(),
    beads(`${id}b`, pts, o),
  ];
}
const CO = ['m beads, n cups:  nᵐ functions', 'injective:  n(n−1)…(n−m+1)', `3 → 2:  ${V.COUNT.f32} functions,  ${V.COUNT.s32} onto`, `2 → 4:  ${V.COUNT.f24},  ${V.COUNT.i24} one-to-one`, `3 → 3:  ${V.COUNT.f33},  ${V.COUNT.i33} injective = ${V.COUNT.s33} onto`];
const COUNTER = 'a counter: one lamp for each function tried so far, a tally rather than furniture';
const count = set('co', (l) => {
  const a = k32(l); const b = k24(l); const fa = V.F32[a]; const fb = F24[b];
  return [
    floor('co-floor'),
    ...TABLE('co-tab', -4.9, 1.25, CUP_Y),
    ...settled('co-a', -3.6, fa, 2),
    ...afloat(lampRow('co-la', -4.5, -1.45, V.F32_ONTO, a + 1), COUNTER),
    { ...txt(`${a + 1} of ${V.COUNT.f32}: ${V.F32_ONTO[a] ? 'onto' : 'a cup empty'}`, [-3.6, -1.75, 0.3], { h: 0.15, ink: V.F32_ONTO[a] ? 'gold' : 'chalk' }), id: 'co-ta' },
    ...settled('co-b', -0.3, fb, 4, { from: 1 }),
    ...afloat(lampRow('co-lb', -2.25, -1.45, F24.map((f) => V.S.isInjective(f)), b + 1, { from: 1 }), COUNTER),
    { ...txt(`${b + 1} of ${V.COUNT.f24}: ${V.S.isInjective(fb) ? 'one-to-one' : 'a cup gets two'}`, [-0.3, -1.75, 0.3], { h: 0.15, ink: V.S.isInjective(fb) ? 'gold' : 'chalk', from: 1 }), id: 'co-tb' },
    ...S('co-sl', [3.45, 0.85, -0.4], CO, { h: 0.16, ink: 'chalk', align: 'left', alphas: [1, 1, win(l, 4.6, 5.2), win(l, 13.0, 13.6), win(l, 17.2, 17.8)], inks: CO.map((_, i) => (i === litAt(l, [0.4, 0.4, 4.6, 13.0, 17.2]) ? 'gold' : 'chalk')) }),
  ];
}, (l, end) => [
  lab('k', `constant settings: ${V.COUNT.const32}`, [-3.6, 2.15, 0.5], { tone: 'ember', size: 'xs', alpha: end(9.2) }),
  lab('h', `${V.COUNT.f44} settings of four beads; ${V.COUNT.b44} seat one bead per cup`, [3.45, -1.0, 0.5], { tone: 'gold', size: 'xs', alpha: end(21.6) }),
]);

// ================================================ pigeonhole =============================================================
const P4 = (j) => -4.4 + j * 0.62;
const PIG = ['pigeonhole:  m > n  ⟹  no injection', '1  injections:  n(n−1)…(n−m+1)', '2  m > n:  the factor n − n = 0 appears', '3  so there are none   ∎'];
const C12 = (j) => 0.35 + j * 0.4;
const SQ = [3.3, 1.25, 0]; const SQS = 1.7;
const sqPt = (p) => [SQ[0] - SQS / 2 + p[0] * SQS, SQ[1] - SQS / 2 + p[1] * SQS, 0.15];
const pigeon = set('pi', (l) => {
  const u = (l - 1.2) / 1.6;
  const fifth = u < 1 ? [P4(0) + 0.6 * (1 - ease(u)), lerp(1.2, -0.65, ease(u)), 0.1] : [P4(0) + 0.08, -0.62, 0.1];
  const extra = (l - 13.4) / 1.4;
  const pair = V.FIVE_PAIR;
  return [
    floor('pi-floor'),
    ...TABLE('pi-tab', -4.8, -2.15, -0.75),
    ...TABLE('pi-tab2', 0.05, 4.85, -1.3, 0.17, { from: 2 }),
    ...[0, 1, 2, 3].flatMap((j) => cup(`pi-c${j}`, [P4(j), -0.75, 0], j === 0 && u >= 1 ? 2 : 1)),
    beads('pi-b4', [0, 1, 2, 3].map((j) => [P4(j) - (j === 0 && u >= 1 ? 0.08 : 0), -0.65, 0])),
    beads('pi-b5', [fifth], { tint: '#ffb27a' }),
    ...S('pi-sl', [-2.55, 1.35, -0.4], PIG, { h: 0.16, ink: 'chalk', align: 'left', froms: [0, 1, 1, 1], inks: ['gold', 'chalk', 'chalk', 'chalk'], alphas: [win(l, 4.4, 5.0), 1, 1, 1] }),
    ...Array.from({ length: 12 }, (_, j) => cup(`pi-m${j}`, [C12(j), -1.3, 0], j === 5 && extra >= 1 ? 2 : 1, { from: 2, r: 0.17 })).flat(),
    beads('pi-m', Array.from({ length: 12 }, (_, j) => [C12(j) - (j === 5 && extra >= 1 ? 0.06 : 0), -1.22, 0]), { from: 2, r: 0.07 }),
    beads('pi-mx', [extra < 1 ? [C12(5) + 0.06, lerp(0.2, -1.22, ease(extra)), 0] : [C12(5) + 0.06, -1.22, 0]], { from: 2, r: 0.07, tint: '#ffb27a' }),
    { ...txt(`13 → 12:  ${V.I1312} injections`, [2.55, -1.75, 0.3], { h: 0.15, ink: 'gold', from: 2 }), id: 'pi-t12' },
    ...afloat([
      { id: 'pi-sq', kind: 'slab', material: 'stone', channel: 1, pos: SQ, size: [SQS, SQS, 0.06], g: 90, tint: '#5c5650', from: 3 },
      { id: 'pi-cut', kind: 'tubes', material: 'chalk', channel: 2, paths: [[[SQ[0], SQ[1] - SQS / 2, 0.06], [SQ[0], SQ[1] + SQS / 2, 0.06]], [[SQ[0] - SQS / 2, SQ[1], 0.06], [SQ[0] + SQS / 2, SQ[1], 0.06]]], thick: 0.012, g: 40, straight: true, from: 3 },
      beads('pi-p5', V.FIVE.map(sqPt), { from: 3, r: 0.07, tint: '#cfe6ff' }),
      { id: 'pi-pr', kind: 'bar', material: 'gold', channel: 2, a: sqPt(V.FIVE[pair.i]), b: sqPt(V.FIVE[pair.j]), thick: 0.02, g: 12, from: 3, alpha: win(l, 19.4, 20.0) },
    ], 'a diagram: the unit square cut in four, with its five points'),
    { ...txt(`${V.fmt(pair.d, 4)} ≤ ${V.TIGHT_SHOWN}`, [SQ[0], SQ[1] + SQS / 2 + 0.3, 0.2], { h: 0.16, ink: 'gold', from: 3 }), id: 'pi-tq' },
  ];
}, (l, end) => [
  lab('f', 'the fifth bead', [P4(0) + 0.6, 1.5, 0.5], { tone: 'ember', size: 'xs', alpha: win(l, 0.8, 1.2, 4.0, 4.4) }),
  lab('m', 'two of 13 people share a birth month', [2.55, -0.55, 0.5], { tone: 'light', size: 'xs', alpha: end(13.6) }),
  lab('q', 'four quarters, five points: two share a quarter', [SQ[0], SQ[1] - SQS / 2 - 0.2, 0.5], { tone: 'light', size: 'xs', alpha: end(18.0) }),
  lab('t', 'a quarter\'s diagonal is √2/2', [SQ[0] - SQS / 2 - 1.2, SQ[1] + 0.3, 0.5], { tone: 'dim', size: 'xs', alpha: end(20.4) }),
]);

// ================================================ endless ================================================================
const EX = (k) => -4.8 + k * 0.62;
const fadeAt = (x) => 1 - win(x, 6.5, 9.5);
const endless = set('en', (l) => [
  floor('en-floor', { size: [24, 0.06, 4], pos: [3, FLOOR_Y, 0] }),
  ...TABLE('en-tab', EX(0) - 0.35, EX(21) + 0.35, -1.0, 0.2),
  ...Array.from({ length: 22 }, (_, k) => cup(`en-c${k}`, [EX(k), -1.0, 0], k % 2 === 0 && k / 2 < 11 && l > 1.6 + 0.4 * (k / 2) + 1.4 ? 1 : 0, { r: 0.2, alpha: fadeAt(EX(k)) })).flat(),
  ...Array.from({ length: 22 }, (_, k) => ({ ...txt(String(k), [EX(k), -1.5, 0.3], { h: 0.15, ink: k % 2 ? 'chalk' : 'gold', alpha: fadeAt(EX(k)) }), id: `en-n${k}` })),
  beads('en-b', Array.from({ length: 11 }, (_, n) => beadAt([EX(n) * 0.5 + EX(0) * 0.5 + n * 0.0, 1.4, 0], [EX(n) * 0.5 + EX(0) * 0.5, 0.9, 0], [EX(2 * n), -1.0, 0], (l - 1.6 - 0.4 * n) / 1.4))),
  { id: 'en-ch', kind: 'tubes', material: 'brass', channel: 2, paths: Array.from({ length: 11 }, (_, n) => [[EX(n) * 0.5 + EX(0) * 0.5, 0.9, -0.05], [EX(2 * n), -0.75, -0.05]]), thick: 0.012, g: 120, straight: true },
  ...Array.from({ length: 11 }, (_, n) => ({ ...txt(String(n), [EX(n) * 0.5 + EX(0) * 0.5, 1.75, 0.2], { h: 0.15, ink: 'chalk' }), id: `en-s${n}` })),
], (l, end) => [
  lab('brk', 'with infinitely many cups, pigeonhole fails', [EX(8), 2.2, 0.5], { tone: 'ember', size: 'sm', alpha: end(8.6) }),
  lab('odd', 'odd cups: empty', [EX(9), -1.95, 0.5], { tone: 'light', size: 'xs', alpha: end(4.8) }),
  lab('map', 'n ↦ 2n', [EX(1), 2.8, 0.5], { tone: 'gold', size: 'sm', alpha: end(0.8) }),
]);

export const SETS1 = { jars, rack: rackScene, gray, russell, funnels, count, pigeonhole: pigeon, endless };
