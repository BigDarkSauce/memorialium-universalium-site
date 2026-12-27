/**
 * Film rf07 (book cmrbf): its first seven scenes as sets for the shared dive kit (frame, columns, rows, shapes, twoframes,
 * order, gold). Every thread of every sheet is the image of a straight thread under the map the scene names, the red arrow
 * ends where matVec puts it, the gold leaf is the unit square carried by the map, and the balance carries as many unit
 * squares of leaf as the computed |det|. The slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, TOP, run, go, board, boardTop, BZ, P, sheet, at, arrowOn, leaf, balance } from './rf07-kit.js';
import { FL } from './rf07-kit.js';
import { struck } from './rf02-kit.js';
import { slate as slateRows } from './rf02-sets.js';
import * as V from './rf07-values.js';

/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait about 2.2 s for the shot to settle). */
export const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.9 } : p));
export const T4 = [0.4, 4.4, 8.4, 12.6]; export const T5 = [...T4, 16.8];
const { L, R } = V; const I = V.I2;
const TY = boardTop() + 0.17; // the first row of words above a board
/** A row of words above the board, starting at x. */
export const above = (id, s, x, row = 0, o = {}) => txt(id, s, [x, TY + 0.44 - 0.22 * row, BZ + 0.15], { h: o.h ?? 0.15, ink: o.ink ?? 'gold', align: 'left' });
const turn = (u) => R.rot((Math.PI / 2) * u);

// ================================================ frame: a woven sheet on a brass frame =======================================
const PF = { ox: -3.6, oy: -1.55, u: 0.45 };
const frameSet = set('fr', (l) => {
  const slide = l >= 8.4 && l < 12.6 ? go(l, 8.7) : 0;
  const M = l >= 4.4 && l < 8.4 ? R.lerpM(I, V.SHEAR, go(l, 4.7)) : I;
  const pl = { ...PF, ox: PF.ox + PF.u * slide };
  const say = l < 4.4 ? 'the sheet at rest: the identity' : l < 8.4 ? 'shear S = [[1, 1], [0, 1]]' : l < 12.6 ? 'slide T: the nail leaves its place' : 'a pinch: one thread bent';
  return [
    floor('fr-floor'), ...board('fr-bd', -2.7, 5.6),
    ...sheet('fr-sh', pl, M),
    above('fr-say', say, -5.4),
    ...(l >= 8.4 && l < 12.6 && slide > 0.3 ? struck('fr-x', P(PF, [0, 0], 0.04), 0.07) : []),
    ...(l >= 12.6 ? [{ id: 'fr-pinch', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#c8423a', straight: true, paths: [[[0, 2], [1.5, 2], [2, 2.7], [2.5, 2], [4, 2]].map((p) => P(PF, p, 0.02))], thick: 0.012, g: 60 }, ...struck('fr-px', P(PF, [3.1, 3.2], 0.04), 0.07)] : []),
    ...slate('fr-pf', l, T4, [[0, 'L(u + v) = L(u) + L(v)'], [0, 'L(k u) = k L(u)'], [1, 'straight threads, 0 ↦ 0'], [2, 'T(p) = p + (1, 0)'], [2, `T(2, 0) = ${V.TRANS.t2}`], [2, `T(1, 0) + T(1, 0) = ${V.TRANS.tt}`], [3, 'a bent thread: not linear']], { h: 0.16 }),
  ];
}, (l) => [
  lab('nail', 'the nail: the origin', [PF.ox, -1.78, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.0, 4.4) }),
]);

// ================================================ columns: two pins fix the whole sheet =========================================
const PC = { ox: -3.6, oy: -1.55, u: 0.45 };
const colM = (l) => (l < 12.6 ? I : l < 16.8 ? turn(go(l, 12.9)) : R.lerpM(V.ROT, V.SHEAR, go(l, 17.1)));
const columnsSet = set('co', (l) => {
  const M = colM(l); const tip = L.matVec(M, V.V34); const c1 = L.matVec(M, [1, 0]); const c2 = L.matVec(M, [0, 1]);
  const walk = l >= 18.6;
  const say2 = l < 8.4 ? '' : l < 12.6 ? 'two pins: M e₁ and M e₂' : l < 16.8 ? `M e₁ = ${V.COLS_S.r1}, M e₂ = ${V.COLS_S.r2}` : `M e₁ = ${V.COLS_S.s1}, M e₂ = ${V.COLS_S.s2}`;
  return [
    floor('co-floor'), ...board('co-bd', -2.7, 5.6),
    ...sheet('co-sh', PC, M),
    arrowOn('co-ar', PC, [0, 0], tip),
    above('co-v', l < 16.8 ? 'the arrow (3, 4)' : `(3, 4) → ${V.COLS_S.sh34}`, -5.4),
    ...(say2 ? [above('co-p', say2, -5.4, 1, { ink: 'chalk' })] : []),
    ...(walk ? [{ id: 'co-walk', float: FL, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[P(PC, [0, 0], 0.03), P(PC, L.scale(3, c1), 0.03), P(PC, L.add(L.scale(3, c1), L.scale(4, c2)), 0.03)]], thick: 0.008, g: 50 }] : []),
    ...slate('co-pf', l, T5, [[0, '(x, y) = x e₁ + y e₂'], [1, 'L(x e₁ + y e₂)'], [1, ' = L(x e₁) + L(y e₂)   sums'], [2, ' = x L(e₁) + y L(e₂)   multiples'], [2, 'columns: L(e₁) and L(e₂)'], [3, 'R = [[0, −1], [1, 0]]'], [4, 'S(3, 4) = 3(1, 0) + 4(1, 1)'], [4, `        = ${V.COLS_S.sh34}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('walk', '3 along one pin, 4 along the other', [-2.7, -1.78, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 18.8, 19.4) }),
]);

// ================================================ rows: dot products and a layer of cells =========================================
const PR = { ox: -4.2, oy: -1.3, u: 0.42 };
const rowsSet = set('rw', (l) => {
  const tip = V.SH34;
  return [
    floor('rw-floor'), ...board('rw-bd', -2.7, 5.6),
    ...sheet('rw-sh', PR, V.SHEAR),
    arrowOn('rw-ar', PR, [0, 0], tip),
    ...(l >= 4.4 ? [{ id: 'rw-drop', float: FL, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[P(PR, tip, 0.03), P(PR, [tip[0], 0], 0.03)], [P(PR, tip, 0.03), P(PR, [0, tip[1]], 0.03)]], thick: 0.007, g: 50 },
      txt('rw-7', V.ROWS.r1, [PR.ox + PR.u * tip[0] - 0.05, PR.oy - 0.25, BZ + 0.15], { h: 0.15, ink: 'gold', align: 'left' }),
      txt('rw-4', V.ROWS.r2, [PR.ox - 0.22, PR.oy + PR.u * tip[1] - 0.07, BZ + 0.15], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    above('rw-s', 'S = [[1, 1], [0, 1]], v = (3, 4)', -5.4),
    above('rw-r', `S v = ${V.COLS_S.sh34}`, -5.4, 1, { ink: 'chalk' }),
    ...slate('rw-pf', l, T4, [[0, 'M v = v₁ c₁ + v₂ c₂'], [0, '(M v)ᵢ = row i · v'], [1, `(1, 1)·(3, 4) = ${V.ROWS.r1}`], [1, `(0, 1)·(3, 4) = ${V.ROWS.r2}`], [2, 'W = [[1, 0.5, 0],'], [2, '     [0.5, 1, 0.5], [0, 0.5, 1]]'], [2, `W (1, 2, 1) = ${V.LAYER_OUT}`], [3, `[x − 1]⁺: 0.8 → ${V.THR.a}, 1.6 → ${V.THR.b}`]], { h: 0.15 }),
  ];
});

// ================================================ shapes: stretch, shear and turn ==================================================
const PS = { ox: -3.3, oy: -1.0, u: 0.62 };
const shapeM = (l) => (l < 4.4 ? R.lerpM(I, V.SCALE, go(l, 0.9)) : l < 8.4 ? R.lerpM(V.SCALE, V.SHEAR, go(l, 4.7)) : l < 16.8 ? R.lerpM(V.SHEAR, V.ROT, go(l, 8.7)) : R.lerpM(V.ROT, V.SHEAR, go(l, 17.0)));
const shapesSet = set('sp', (l) => {
  const M = shapeM(l); const sq = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map((p) => P(PS, L.matVec(M, p), 0.022));
  const circle = l >= 16.8 ? [{ id: 'sp-ring', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [Array.from({ length: 49 }, (_, k) => P(PS, L.matVec(M, [Math.cos((k / 48) * 2 * Math.PI), Math.sin((k / 48) * 2 * Math.PI)]), 0.024))], thick: 0.01, g: 70 }] : [];
  const say = l < 4.4 ? `scale: area ${V.SHAPES.scaleArea}` : l < 8.4 ? `shear: area ${V.SHAPES.shearArea}, corner ${V.SHAPES.shearAngle}°` : l < 12.6 ? 'turn: every length kept' : l < 16.8 ? `turn: |c₁| = |c₂| = 1, c₁·c₂ = ${V.SHAPES.rotDot}` : 'the circle becomes an ellipse';
  return [
    floor('sp-floor'), ...board('sp-bd', -3.0, 4.8),
    ...sheet('sp-sh', PS, M, [-1, -1], [2, 2]),
    { id: 'sp-sq', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#c8423a', straight: true, paths: [sq], thick: 0.013, g: 60 },
    ...circle,
    above('sp-say', say, -5.3),
    ...slate('sp-pf', l, T5, [[0, '[[2, 0], [0, 0.5]]: 2 × 0.5 = 1'], [1, `[[1, 1], [0, 1]]: area 1, ${V.SHAPES.shearAngle}°`], [2, '[[0, −1], [1, 0]]: a turn'], [3, '|Mv|² = v₁²|c₁|² + 2v₁v₂ c₁·c₂'], [3, '        + v₂²|c₂|²'], [3, 'kept ⇔ |c₁| = |c₂| = 1, c₁·c₂ = 0'], [3, `shear: |c₂| = ${V.SHAPES.shearLen}`], [4, 'M = U Σ Vᵀ   (external fact)']], { h: 0.15 }),
  ];
});

// ================================================ twoframes: two frames in sequence =================================================
const PL = { ox: -4.4, oy: -1.5, u: 0.4 }; const PRT = { ox: -1.5, oy: -1.5, u: 0.4 };
const OL = { ox: -4.75, oy: -1.45, u: 0.3 }; const ORT = { ox: -2.1, oy: -1.45, u: 0.3 };
const leftRS = (l) => (l < 8.4 ? I : L.matMul(turn(go(l, 10.4)), R.lerpM(I, V.SHEAR, go(l, 8.6))));
const rightSR = (l) => (l < 12.6 ? I : L.matMul(R.lerpM(I, V.SHEAR, go(l, 14.4)), turn(go(l, 12.8))));
const twoSheets = (id, l, ML, MR, pa = PL, pb = PRT) => [
  floor(`${id}-floor`), ...board(`${id}-bd`, -3.0, 5.2),
  ...sheet(`${id}-a`, pa, ML, [0, 0], [2, 2]), ...sheet(`${id}-b`, pb, MR, [0, 0], [2, 2]),
  arrowOn(`${id}-ea`, pa, [0, 0], L.matVec(ML, [0, 1])), arrowOn(`${id}-eb`, pb, [0, 0], L.matVec(MR, [0, 1])),
];
const twoSet = set('tf', (l) => [
  ...twoSheets('tf', l, leftRS(l), rightSR(l)),
  above('tf-la', 'shear, then turn', -5.4), above('tf-lb', 'turn, then shear', -2.5),
  ...(l >= 11.6 ? [above('tf-ra', `R S = ${V.COMP.rs}`, -5.4, 1, { ink: 'chalk', h: 0.13 })] : []),
  ...(l >= 15.6 ? [above('tf-rb', `S R = ${V.COMP.sr}`, -2.5, 1, { ink: 'chalk', h: 0.13 })] : []),
  ...slate('tf-pf', l, T4, [[0, 'first B, then A:  v ↦ A(B v)'], [1, '(A B) eⱼ = A (B eⱼ)'], [1, 'entry ij = row i · column j'], [2, `S e₂ = ${V.COMP.se2}, R → ${V.COMP.rse2}`], [2, `R S = ${V.COMP.rs}`], [3, `R e₂ = ${V.COMP.re2}, S keeps it`], [3, `S R = ${V.COMP.sr}`]], { h: 0.15 }),
], (l) => [
  lab('e2', 'red thread: where e₂ goes', [-3.0, -1.78, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ order: when order matters =====================================================
const orderL = (l) => (l < 4.4 ? I : l < 8.4 ? L.matMul(R.rot(V.BETA * go(l, 6.2)), R.rot(V.ALPHA * go(l, 4.7))) : L.matMul(R.lerpM(I, V.SA, go(l, 10.0)), R.lerpM(I, V.SB, go(l, 8.7))));
const orderR = (l) => (l < 4.4 ? I : l < 8.4 ? L.matMul(R.rot(V.ALPHA * go(l, 6.2)), R.rot(V.BETA * go(l, 4.7))) : L.matMul(R.lerpM(I, V.SB, go(l, 10.0)), R.lerpM(I, V.SA, go(l, 8.7))));
const orderSet = set('od', (l) => {
  const turns = l >= 4.4 && l < 8.4;
  return [
    ...twoSheets('od', l, orderL(l), orderR(l), OL, ORT),
    above('od-la', turns ? '0.3 then 1.1 rad' : l < 4.4 ? 'sheet one' : 'B, then A', -5.4), above('od-lb', turns ? '1.1 then 0.3 rad' : l < 4.4 ? 'sheet two' : 'A, then B', -2.5),
    ...(turns && l >= 6.8 ? [above('od-same', `the same: cos 1.4 = ${V.TURNS.c14}`, -5.4, 1, { ink: 'chalk', h: 0.13 })] : []),
    ...(l >= 12.6 ? [above('od-ab', `A B = ${V.ORDER.ab}`, -5.4, 1, { ink: 'chalk', h: 0.13 }), above('od-ba', `B A = ${V.ORDER.ba}`, -2.5, 1, { ink: 'chalk', h: 0.13 })] : []),
    ...slate('od-pf', l, T5, [[0, '(A B) C = A (B C)'], [0, 'both: C, then B, then A'], [1, `turns: gap ${V.TURNS.gap}`], [2, 'A = [[1, 1], [0, 1]]'], [2, 'B = [[1, 0], [1, 1]]'], [3, `A B − B A = ${V.ORDER.diff}`], [4, `(1, 2, 1): ${V.PIPE.na}`], [4, `   or ${V.PIPE.an}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('turns', 'turns only: a special pair', [-3.0, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 7.0, 7.6, 8.2, 8.4) }),
]);

// ================================================ gold: gold leaf carried by the map =================================================
const PG = { ox: -4.75, oy: -1.05, u: 0.38 };
const goldM = (l) => (l < 4.4 ? I : l < 12.6 ? R.lerpM(I, V.Q, go(l, 4.7)) : l < 14.7 ? R.lerpM(V.Q, V.SHEAR, go(l, 12.9)) : l < 16.8 ? R.lerpM(V.SHEAR, V.SWAP, go(l, 14.9)) : R.lerpM(V.SWAP, V.FLAT, go(l, 17.0)));
const PIV = [-1.55, -0.45, 0.1];
/** The balance with the leaf (folded) in the left pan and as many unit squares of leaf as |det| in the right. */
function weigh(id, units, l) {
  const b = balance(`${id}-bal`, { pivot: PIV, arm: 0.7, floorY: TOP });
  const slabs = (p, n, k) => Array.from({ length: n }, (_, i) => ({ id: `${id}-${k}${i}`, kind: 'slab', material: 'gold', channel: 2, pos: [p[0], p[1] + 0.034 + 0.024 * i, p[2]], size: [0.16, 0.022, 0.16], g: 20 }));
  if (l < 8.4) return [];
  return [...b.pieces, ...(units > 0 ? [...slabs(b.at.left, 1, 'leaf'), ...slabs(b.at.right, units, 'unit')] : []),
    ...(units === null ? [] : [txt(`${id}-t`, units > 0 ? `leaf = ${units} unit square${units > 1 ? 's' : ''}` : 'leaf weighs nothing', [PIV[0] - 0.92, PIV[1] + 0.6, 0.35], { h: 0.13, ink: 'gold', align: 'left' })])];
}
const goldSet = set('gd', (l) => {
  const M = goldM(l); const d = L.det2(M); const units = Math.round(Math.abs(d)); const settled = Math.abs(d - Math.round(d)) < 1e-6;
  const say = l < 4.4 ? 'the leaf: the unit square' : l < 8.4 ? `box ${V.BOX.rect} − ${V.BOX.ac} − ${V.BOX.bd} − ${V.BOX.bc2} = ${V.BOX.left}` : l < 12.6 ? `det Q = ${V.DET.q}` : l < 14.7 ? `shear: det ${V.DET.s}` : l < 16.8 ? `swap: det ${V.DET.swap}, the back shows` : `flat: det ${V.DET.flat}, a thread`;
  return [
    floor('gd-floor'), ...board('gd-bd', -4.05, 2.9),
    ...sheet('gd-sh', PG, M, [-0.5, -0.5], [1.5, 1.5]),
    leaf('gd', PG, M),
    ...(l >= 4.4 && l < 8.4 ? [{ id: 'gd-box', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[0, 0], [3, 0], [3, 3], [0, 3], [0, 0]].map((p) => P(PG, p, 0.03))], thick: 0.01, g: 50 }] : []),
    above('gd-say', say, -5.45),
    ...weigh('gd', settled ? units : null, l),
    ...slate('gd-pf', l, T5, [[0, 'det [[a, b], [c, d]] = ad − bc'], [1, '(a + b)(c + d) − ac − bd − 2bc'], [1, '  = ad − bc'], [1, `Q: ${V.BOX.rect} − ${V.BOX.ac} − ${V.BOX.bd} − ${V.BOX.bc2} = ${V.BOX.left}`], [2, 'every region: area × |det|'], [3, `det S = ${V.DET.s},  det swap = ${V.DET.swap}`], [4, `det [[1, 2], [2, 4]] = ${V.DET.flat}`], [4, `det(Q S) = ${V.DET.qs} = ${V.DET.q} × ${V.DET.s}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('tear', 'real leaf would tear; the area factor is exact', [-3.15, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.2, 12.6) }),
]);
void run; void at;

export const SETS1 = { frame: frameSet, columns: columnsSet, rows: rowsSet, shapes: shapesSet, twoframes: twoSet, order: orderSet, gold: goldSet };
