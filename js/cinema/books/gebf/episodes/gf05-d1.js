/**
 * Film gf05, deep dive 1: "Threads between pegs: relations, equivalences and orders" (plan: coverage/s2.json gf05d1, cluster
 * ch05.B). It branches from the scene "funnels" (a function is a relation with one thread per bead) and returns there.
 *   pegs      ordered pairs (Kuratowski, proved line by line), products, 512 relations, 64, 64, 171      (ch05.B.1)
 *   bundles   equivalences are partitions, proved line by line; 5 and 15; within a mile; mod 3         (ch05.B.2)
 *   orders    partial and total orders, 19 and 6, five shapes, 219 and 24, the cube of jars, well-orders (ch05.B.3)
 * Every count is computed (js/core/gebf/sets.js, gf05-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { at as cam } from '../../../episodes/ep01-parts.js';
import { set, lab, win, txt, words, floor, tag, peg, threads, threadPath, knot, rack, smallJar, litAt, legs, AMBER } from './gf05-kit.js';
import * as V from './gf05-values.js';
import { PROOFS } from './gf05-rigor.js';

export { PROOFS };
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const S = (id, pos, lines, o) => tag(words(pos, lines, o), id);
/** A wooden pegboard (pos, size [w, h], depth 0.14) on its two legs. */
const pegboard = (id, pos, size, o = {}) => [{ id, kind: 'slab', material: 'wood', channel: 1, pos, size: [size[0], size[1], 0.14], g: Math.round(40 + 15 * size[0] * size[1]), k: 0.4, tint: '#4a3524', ...o }, ...legs(`${id}leg`, pos, size[0], size[1], { d: 0.14, ...o })];
const R3 = V.R3; const R4 = V.R4;

export const PLAY = Object.freeze({
  id: 'gf05d1',
  title: 'Threads between pegs: relations, equivalences and orders',
  scenes: [
    {
      id: 'pegs', dur: 30, title: 'Threads strung between brass pegs',
      beats: [
        { at: 0.4, say: `A set forgets order: {1, 2} = {2, 1}. Pairs need more.` },
        { at: 4.6, say: 'Kuratowski: (a, b) = {{a}, {a, b}}. Equal pairs have equal parts.' },
        { at: 8.8, say: 'Proof: the one-element member gives a = c; then b = d.' },
        { at: 13.0, say: 'A relation is any set of pairs. Three pegs allow 9 threads.' },
        { at: 17.0, say: `So 2⁹ = ${R3.all} relations. Reflexive: 6 threads free, ${R3.reflexive}.` },
        { at: 21.2, say: `Symmetric: 3 loops and 3 mirror couples, 2⁶ = ${R3.symmetric}.` },
        { at: 25.2, say: `Transitive: ${R3.transitive}, not a power of two. The choices interlock.` },
      ],
      camera: [cam(0, [0.0, 1.2, 11.4], [0.0, 0.4, 0], 11), cam(28.4, [0.3, 1.2, 11.0], [0.1, 0.4, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(13.0), step(25.2)],
    },
    {
      id: 'bundles', dur: 34, title: 'Threads knotted into bundles',
      beats: [
        { at: 0.4, say: 'An equivalence is reflexive, symmetric and transitive.' },
        { at: 4.4, say: 'Theorem: its classes partition the pegs. They cover, never overlap.' },
        { at: 8.4, say: 'Each x lies in its own class, by reflexivity.' },
        { at: 12.4, say: 'Classes sharing z: symmetry and transitivity make them equal.' },
        { at: 16.4, say: 'Conversely, "same bundle" is an equivalence; the two maps undo each other.' },
        { at: 20.6, say: `Three pegs: exactly ${R3.equivalence} equivalences. Four: ${R4.equivalence}. Bell numbers.` },
        { at: 24.8, say: 'Drop transitivity: within a mile, classes overlap without being equal.' },
        { at: 29.0, say: 'Same remainder mod 3: three classes, the MIU invariant of gf01.' },
      ],
      camera: [cam(0, [0.0, 1.2, 11.4], [0.0, 0.3, 0], 11), cam(32.4, [0.3, 1.2, 11.0], [0.1, 0.3, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(20.6), step(24.8), step(29.0)],
      model: 'our model: three houses a mile apart',
    },
    {
      id: 'orders', dur: 30, title: 'Threads made one-way and stacked by height',
      beats: [
        { at: 0.4, say: 'A partial order: reflexive, antisymmetric, transitive. Threads point one way.' },
        { at: 4.6, say: `Three labelled points: ${R3.partialOrder} partial orders, ${R3.totalOrder} of them total.` },
        { at: 8.8, say: `Forget the labels: ${V.SHAPES3.length} shapes remain, counted ${V.SHAPES3.join(', ')}.` },
        { at: 13.0, say: `Four points: ${R4.partialOrder} partial orders, ${R4.totalOrder} total.` },
        { at: 17.2, say: '⊆ on the jars is the cube; {a} and {b} are incomparable.' },
        { at: 21.4, say: 'A well-order: every non-empty subset has a least element. ℕ is one.' },
        { at: 25.6, say: 'The integers are total, but not well-ordered: no least integer.' },
      ],
      camera: [cam(0, [0.0, 1.3, 11.6], [0.0, 0.4, 0], 11.2), cam(28.4, [0.3, 1.3, 11.2], [0.1, 0.4, 0], 11.2)],
      shots: [{ at: 0.4, ...first }, step(8.8), step(17.2)],
    },
    {
      id: 'coda', dur: 10, title: 'Back to the funnels',
      beats: [
        { at: 0.4, say: 'A function is a relation with exactly one thread per bead.' },
        { at: 5.0, say: 'Back to the funnels; next station, gf06.' },
      ],
      camera: [cam(0, [0.0, 1.0, 10.4], [0.0, 0.3, 0], 9.5), cam(9, [0.2, 1.2, 10.8], [0.0, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
});

export const INDEX = indexOf(PLAY);

// ================================================ pegs ===================================================================
const LX = -3.4; const RXP = -0.4; const PY = [1.1, 0.1, -0.9]; const PZ = 0.0;
const L = (i) => [LX, PY[i], PZ]; const R = (j) => [RXP, PY[j], PZ];
const relPaths = (rel) => V.C.pairsOf(rel, 3).map(([a, b]) => threadPath(L(a), R(b), 0.12));
const bit = (a, b) => 2 ** (a * 3 + b);
const FULL = 511;
const REFL = bit(0, 0) + bit(1, 1) + bit(2, 2) + bit(0, 2) + bit(1, 0);
const SYMM = bit(0, 1) + bit(1, 0) + bit(2, 2) + bit(1, 2) + bit(2, 1);
const CHAIN = bit(0, 1) + bit(1, 2);
const KUR = ['(a, b) = {{a}, {a, b}}', `(1, 2) = ${V.KPAIR.ab}`, `(2, 1) = ${V.KPAIR.ba}`, `{1, 2} ${V.KPAIR.plain12 === V.KPAIR.plain21 ? '=' : '≠'} {2, 1}: order lost`, 'if (a, b) = (c, d):', '1  a = b: one member, c = d = a', '2  a ≠ b: {a} = {c}, so a = c', '3  {a, b} = {c, d}: b = d   ∎'];
const CNT = ['|A × B| = |A| · |B| = 3 · 3 = 9', `relations:   2⁹ = ${R3.all}`, `reflexive:   2⁶ = ${R3.reflexive}`, `symmetric:   2³ · 2³ = ${R3.symmetric}`, `transitive:  ${R3.transitive}, no power of 2`];
const pegsScene = set('pg', (l) => [
  floor('pg-floor'),
  ...pegboard('pg-board', [-1.9, 0.1, -0.12], [4.2, 3.0]),
  ...[0, 1, 2].flatMap((i) => [...peg(`pg-l${i}`, L(i), 'abc'[i]), ...peg(`pg-r${i}`, R(i), 'abc'[i], { dx: 0.3 })]),
  threads('pg-full', relPaths(FULL), { from: 1, alpha: win(l, 13.4, 14.0, 16.6, 17.0) }),
  threads('pg-refl', relPaths(REFL), { from: 1, tint: '#f2d27a', alpha: win(l, 17.2, 17.8, 20.8, 21.2) }),
  threads('pg-symm', relPaths(SYMM), { from: 1, tint: '#bfe3ff', alpha: win(l, 21.4, 22.0, 24.8, 25.2) }),
  threads('pg-chain', [threadPath(L(0), R(1), 0.12), threadPath(L(1), R(2), 0.12)], { from: 2, tint: AMBER }),
  ...S('pg-k', [3.0, 0.9, -0.4], KUR, { h: 0.15, ink: 'chalk', align: 'left', to: 1, inks: KUR.map((_, i) => (i === 0 || (i >= 5 && l > 8.8) ? 'gold' : 'chalk')), alphas: KUR.map((_, i) => (i < 4 ? 1 : win(l, 8.8, 9.4))) }),
  ...S('pg-c', [3.0, 0.9, -0.4], CNT, { h: 0.16, ink: 'chalk', align: 'left', from: 1, inks: CNT.map((_, i) => (i === litAt(l, [13.0, 17.0, 17.0, 21.2, 25.2]) ? 'gold' : 'chalk')), alphas: [1, win(l, 17.0, 17.6), win(l, 17.0, 17.6), win(l, 21.2, 21.8), win(l, 25.2, 25.8)] }),
], (l, end) => [
  lab('lr', 'x  →  y  means x R y', [-1.9, 1.85, 0.5], { tone: 'light', size: 'xs', alpha: end(13.2) }),
  lab('brk', 'a → b → c without a → c: transitivity is a rule about chains; the board does not enforce it', [-1.9, -1.7, 0.5], { tone: 'ember', size: 'xs', alpha: end(25.6) }),
]);

// ================================================ bundles ================================================================
const TRI = [[-3.6, 1.55, 0], [-4.4, 0.45, 0], [-2.8, 0.45, 0]];
const MAIN = [[0, 1], [2]];
const equivPaths = (part, pts, bow = 0.18) => part.flatMap((b) => b.flatMap((x) => b.map((y) => threadPath(pts[x], pts[y], x < y ? bow : -bow))));
const small = (k) => [-4.7 + k * 1.45, -1.15, 0];
const smallPts = (k) => { const c = small(k); return [[c[0], c[1] + 0.25, 0.1], [c[0] - 0.35, c[1] - 0.2, 0.1], [c[0] + 0.35, c[1] - 0.2, 0.1]]; };
const MILE_PTS = [[2.2, -1.2, 0], [3.2, -1.2, 0], [4.2, -1.2, 0]];
const EQ = ['classes of ~ partition A', '1  x ∈ [x]                reflexive', '2  the classes cover A    by 1', '3  z ∈ [x], [y]: x ~ y     sym, trans', '4  then [x] = [y]         trans, ext', '5  same block is an ~, and back'];
const EQ_T = [0.4, 8.4, 8.4, 12.4, 12.4, 16.4];
const bundles = set('bu', (l) => [
  floor('bu-floor'),
  ...pegboard('bu-board', [-3.6, 0.95, -0.12], [2.6, 1.9]),
  ...TRI.flatMap((p, i) => peg(`bu-p${i}`, p, 'abc'[i], { dy: 0.45, dx: 0 })),
  threads('bu-th', equivPaths(MAIN, TRI)),
  ...MAIN.map((b, k) => knot(`bu-k${k}`, b.map((x) => TRI[x]), { alpha: win(l, 4.6, 5.4), z: 0.02 })),
  ...S('bu-sl', [2.85, 1.15, -0.4], EQ, { h: 0.15, ink: 'chalk', align: 'left', inks: EQ.map((_, i) => (i === litAt(l, EQ_T) || (i === 0) ? 'gold' : 'chalk')), alphas: EQ.map((_, i) => win(l, EQ_T[i], EQ_T[i] + 0.6)) }),
  ...V.PARTS3.flatMap((p, k) => [
    { id: `bu-s${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [small(k)[0], small(k)[1], -0.15], size: [1.25, 1.0, 0.1], g: 60, tint: '#4a3524', from: 1, to: 3 },
    ...legs(`bu-s${k}leg`, [small(k)[0], small(k)[1], -0.15], 1.25, 1.0, { from: 1, to: 3 }),
    { id: `bu-sp${k}`, kind: 'spheres', material: 'brass', channel: 2, points: smallPts(k).map(([x, y]) => [x, y, -0.05]), radius: 0.06, g: 12, from: 1, to: 3 },
    ...p.map((b, j) => knot(`bu-sk${k}-${j}`, b.map((x) => smallPts(k)[x]), { from: 1, to: 3, z: -0.03 })),
  ]),
  { ...txt(`Bell: ${V.BELL.join(', ')}`, [-1.8, -1.85, 0.3], { h: 0.16, ink: 'gold', from: 1, to: 3 }), id: 'bu-bell' },
  ...pegboard('bu-mb', [3.2, -1.2, -0.08], [2.7, 0.9], { from: 2, to: 3 }),
  ...MILE_PTS.flatMap((p, i) => peg(`bu-m${i}`, p, ['Ann', 'Bo', 'Cy'][i], { from: 2, to: 3, dy: 0.32, dx: 0, h: 0.16 })),
  threads('bu-mt', [threadPath(MILE_PTS[0], MILE_PTS[1], 0.15), threadPath(MILE_PTS[1], MILE_PTS[2], 0.15)], { from: 2, to: 3 }),
  threads('bu-mx', [threadPath(MILE_PTS[0], MILE_PTS[2], 0.45)], { from: 2, to: 3, tint: AMBER }),
  ...V.MILE_INFO.classes.map((c, x) => ({ ...txt(`[${['Ann', 'Bo', 'Cy'][x]}] = {${c.map((y) => ['A', 'B', 'C'][y]).join(', ')}}`, [3.2, -0.15 - 0.3 * x, 0.3], { h: 0.14, ink: 'chalk', from: 2, to: 3 }), id: `bu-mc${x}` })),
  ...V.MOD3.map((row, r) => ({ ...txt(`class ${r}:  ${row.join(' ')} …`, [2.85, -0.75 - r * 0.38, 0.3], { h: 0.17, ink: r ? 'gold' : 'chalk', from: 3 }), id: `bu-3${r}` })),
], (l, end) => [
  lab('k', 'knots: the classes {a, b} and {c}', [-3.6, -0.4, 0.5], { tone: 'gold', size: 'xs', alpha: end(5.4) * (1 - win(l, 20.2, 20.6)) }),
  lab('five', 'all five partitions of three pegs', [-1.8, -0.35, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 21.0, 21.6, 24.4, 24.8) }),
  lab('mile', `within a mile: reflexive ${V.MILE_INFO.refl ? 'yes' : 'no'}, symmetric ${V.MILE_INFO.sym ? 'yes' : 'no'}, transitive ${V.MILE_INFO.trans ? 'yes' : 'no'}`, [3.2, 0.3, 0.5], { tone: 'ember', size: 'xs', alpha: win(l, 25.2, 25.8, 28.6, 29.0) }),
  lab('miu', 'MIU: the I count is never in class 0 (gf01)', [2.85, -1.95, 0.5], { tone: 'light', size: 'xs', alpha: end(29.6) }),
]);

// ================================================ orders =================================================================
const SHELF_Y = [-1.45, -0.45, 0.55, 1.55];
const BY_LEVEL = [[''], ['a', 'b', 'c'], ['ab', 'ac', 'bc'], ['abc']];
const jarX = (lv, i) => -2.6 + (i - (BY_LEVEL[lv].length - 1) / 2) * 1.15;
const JPOS = Object.fromEntries(BY_LEVEL.flatMap((row, lv) => row.map((s, i) => [s, [jarX(lv, i), SHELF_Y[lv], 0]])));
const COVERS = Object.keys(JPOS).flatMap((s) => Object.keys(JPOS).filter((t) => t.length === s.length + 1 && [...s].every((c) => t.includes(c))).map((t) => [s, t]));
const shapeAt = (k) => [0.55 + k * 1.0, -1.05, 0.2];
const ORD = ['partial: reflexive, antisymmetric,', '         transitive', `3 points: ${R3.partialOrder} partial, ${R3.totalOrder} total`, `shapes: ${V.SHAPES3.join(' + ')} = ${R3.partialOrder}`, `4 points: ${R4.partialOrder} partial, ${R4.totalOrder} total`, `⊆ on jars: ${V.CUBE.covers} edges, not total`, 'well-order: each subset has a least', 'ℕ yes;  ℤ has no least element'];
const ORD_T = [0.4, 0.4, 4.6, 8.8, 13.0, 17.2, 21.4, 25.6];
const orders = set('or', (l) => [
  floor('or-floor'),
  ...SHELF_Y.flatMap((y, lv) => rack(`or-s${lv}`, -2.6, y, lv === 1 || lv === 2 ? 3.6 : 1.4, { z: -0.3 })),
  ...Object.entries(JPOS).flatMap(([s, p]) => smallJar(`or-j${s || 'e'}`, p, s, { r: 0.2, H: 0.5, label: V.show(s), lh: 0.15, lx: 0.2 + 0.1 * Math.max(1, s.length), ly: 0.25 })),
  threads('or-up', COVERS.map(([s, t]) => [[JPOS[s][0], JPOS[s][1] + 0.55, 0.25], [JPOS[t][0], JPOS[t][1] - 0.05, 0.25]]), { from: 2, tint: '#e8d9b0', thick: 0.018 }),
  ...V.C.orderShapeClasses(3).flatMap((sh, k) => {
    const c = shapeAt(k); const pts = [0, 1, 2].map((x) => { const same = [0, 1, 2].filter((y) => sh.level[y] === sh.level[x]); return [c[0] + (same.indexOf(x) - (same.length - 1) / 2) * 0.32, c[1] - 0.25 + sh.level[x] * 0.42, c[2]]; });
    return [
      ...(k === 0 ? pegboard('or-qb', [2.55, -0.88, 0.12], [5.0, 1.0], { from: 1 }) : []),
      ...pts.flatMap((p, i) => peg(`or-q${k}${i}`, p, null, { from: 1 })),
      threads(`or-qt${k}`, sh.covers.map(([a, b]) => [[pts[a][0], pts[a][1], pts[a][2] + 0.2], [pts[b][0], pts[b][1], pts[b][2] + 0.2]]), { from: 1, thick: 0.016 }) ?? { id: `or-qt${k}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[pts[0], pts[0]]], thick: 0.001, g: 1, alpha: 0, from: 1 },
      { ...txt(`× ${sh.size}`, [c[0], c[1] - 0.55, c[2] + 0.1], { h: 0.14, ink: 'gold', from: 1 }), id: `or-qn${k}` },
    ];
  }),
  ...S('or-sl', [2.85, 1.3, -0.4], ORD, { h: 0.15, ink: 'chalk', align: 'left', inks: ORD.map((_, i) => (ORD_T[i] === ORD_T[litAt(l, ORD_T)] ? 'gold' : 'chalk')), alphas: ORD.map((_, i) => win(l, ORD_T[i], ORD_T[i] + 0.6)) }),
], (l, end) => [
  lab('inc', '{a} and {b}: neither inside the other', [-2.6, 2.35, 0.5], { tone: 'ember', size: 'xs', alpha: end(17.8) }),
  lab('sh', 'the five shapes, labels forgotten', [2.55, -0.2, 0.5], { tone: 'light', size: 'xs', alpha: end(9.2) }),
  lab('wo', 'ℕ: every non-empty set has a least member (gf02)', [-2.6, 2.4, 0.5], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...pegboard('cd-board', [-2.0, 0.1, -0.12], [3.0, 2.2]),
  ...[0, 1, 2].flatMap((i) => [...peg(`cd-l${i}`, [-3.0, 0.8 - i * 0.7, 0], null), ...peg(`cd-r${i}`, [-1.0, 0.8 - i * 0.7, 0], null)]),
  threads('cd-t', [[0, 1], [1, 0], [2, 1]].map(([a, b]) => threadPath([-3.0, 0.8 - a * 0.7, 0], [-1.0, 0.8 - b * 0.7, 0], 0.1))),
  ...S('cd-sl', [2.4, 0.2, -0.3], ['one thread per bead', 'is a function', 'next: gf06'], { h: 0.22, ink: 'chalk', inks: ['gold', 'gold', 'chalk'] }),
]);

const SETS = { pegs: pegsScene, bundles, orders, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: ordered pairs, relations, equivalence relations, partitions and partial orders; on Wikipedia, Ordered pair, Equivalence relation and Partially ordered set (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Equivalence_relation',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is computed by js/core/gebf/sets.js and gf05-cinema.js over all relations on three points; the three houses a mile apart are our model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('a relation', 'thread', 'thread', 'pegs',
    'a thread from peg x to peg y is the pair (x, y); a relation is any set of threads, 512 on three pegs', 'threads strung between two columns of brass pegs on a wooden board',
    'gf05d1.pegs', 'A chain x → y → z can sit there without its shortcut thread: transitivity is a rule about chains, and the board does not enforce it.'),
  part('an equivalence class', 'knot', 'thread', 'bundles',
    'threads knotted into bundles: the classes cover the pegs and never overlap, and every partition comes back', 'thread knots tied round the pegs of each class',
    'gf05d1.bundles', 'A knot tightens around pegs that touch; an equivalence class may hold elements no thread could ever reach, like all numbers 3 apart.'),
  part('a partial order', 'peg', 'brass', 'orders',
    'pegs drawn at heights with one-way threads: reflexive, antisymmetric, transitive; 19 on three points in 5 shapes', 'brass pegs stacked at heights with threads running only upward',
    'gf05d1.orders', 'Height on a board is total, every peg above or below another, while a partial order leaves pairs side by side, incomparable.'),
  part('⊆ on the power set', 'rack', 'wood', 'orders',
    'the jars of {a, b, c} on four shelves, threads up by one pebble: the cube, a partial order that is not total', 'wooden shelves of jars, one shelf per number of pebbles',
    'gf05d1.cube', 'Jars on one shelf look side by side in a row, yet {a} and {b} are not ordered at all: the row\'s left and right mean nothing.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
