/**
 * Film gf07 (book gebf): the first seven scenes as sets for the shared dive kit (loom, proof, functions, fails, jars,
 * separation, levels). Every colour woven is a computed table entry, every new thread diagonal-pattern.diagonalEscape's row,
 * every slip a row of the membership table, every level paradox-cinema.levelsOf.
 */
import { set, lab, win, ease, clamp01, floor, strike, proof, inksFor, txt, plate, litAt, GROUND, loomFrame, loom, weft, shuttle, shuttleAt, ringMark, tint3, tintN, jarShelf, slip, shelf } from './gf07-kit.js';
import { jar as jarProp } from '../../../../core/cinema/props.js';
import * as V from './gf07-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const cellsOf = (rows) => rows.flatMap((r, i) => r.map((v, j) => [i, j, v]));
/** Row labels to the left of the loom and column numbers above it. */
function loomWords(id, F, names, o = {}) {
  const left = F.x - F.w / 2 - 0.45;
  return [
    ...names.map((s, r) => txt(`${id}-r${r}`, s, [left - (o.dx ?? 0), F.cellAt(r, 0)[1], F.z + 0.1], { h: 0.17, ink: r === F.n ? (o.newInk ?? 'gold') : 'chalk', ...(r === F.n && o.newFrom !== undefined ? { from: o.newFrom } : {}) })),
    ...range(F.m).map((j) => txt(`${id}-c${j}`, String(j), [F.cellAt(0, j)[0], F.top + 0.22, F.z + 0.1], { h: 0.16, ink: 'chalk' })),
  ];
}
/** The new thread: cells woven so far (column j once the shuttle has reached it). */
const newCells = (F, row, reached) => row.map((v, j) => [F.n, j, v]).filter(([, j]) => j <= reached);
const ROWNAMES = (n) => [...range(n).map((r) => `row ${r}`), 'new'];

// ================================================ loom ===================================================================
const LF = loomFrame(-2.2, 4, 4);
const SCHEME = ['table   T(i, j), i and j in I', 'diagonal   n ↦ T(n, n)', 'flip   t(y) ≠ y for every y', 'new   d(j) = t(T(j, j))'];
const loomSet = set('lm', (l) => {
  const u = (l - 15.9) / 3.0; const s = shuttleAt(LF, 4, u); const weaving = l >= 15.8;
  return [
    floor('lm-floor'),
    ...loom('lmf', LF),
    ...weft('lmw', LF, cellsOf(V.COLOUR_ROWS), tint3),
    ...weft('lmd', LF, range(4).map((i) => [i, i, V.COLOUR_ROWS[i][i]]), tint3, { thick: 0.1, from: 1 }),
    ...(weaving ? weft('lmn', LF, newCells(LF, V.COLOUR.row, u < 0 ? -1 : s.reached), tint3, { from: 2 }) : []),
    weaving ? shuttle('lms', s.pos, { from: 2 }) : null,
    ...loomWords('lmt', LF, ROWNAMES(4), { newFrom: 2 }),
    ...proof('lm-pf', [3.25, -0.3, -0.2], SCHEME, { h: 0.16, froms: [0, 0, 1, 2], inks: inksFor(l, [4.4, 8.2, 12.0, 15.8], [0, 1, 2, 3]) }),
  ];
}, (l, end) => [
  lab('diag', 'thick weft: crossing n of row n', [LF.x + LF.w / 2 + 1.25, LF.cellAt(0, 3)[1] + 0.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 15.4, 15.8) }),
  lab('miss', 'the new thread differs from each row on the diagonal', [LF.x, LF.bottom - 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(19.8) }),
]);

// ================================================ proof ==================================================================
const PROOF = ['Theorem: d is no row of T', '1  suppose d = row i', '2  column i: d(i) = T(i, i)', '3  but d(i) = t(T(i, i))', '4  t fixes T(i, i): ✗   ∎'];
const proofSet = set('pr', (l) => [
  floor('pr-floor'),
  ...loom('prf', LF),
  ...weft('prw', LF, [...cellsOf(V.COLOUR_ROWS), ...V.COLOUR.row.map((v, j) => [4, j, v])], tint3),
  ...weft('prd', LF, range(4).map((i) => [i, i, V.COLOUR_ROWS[i][i]]), tint3, { thick: 0.1 }),
  ...loomWords('prt', LF, ROWNAMES(4)),
  ...proof('pr-pf', [3.25, -0.3, -0.2], PROOF, { h: 0.17, froms: [0, 0, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [1, 2, 3, 4]).map((k, i) => (i === 0 ? 'gold' : k)) }),
], (l, end) => [
  lab('ii', 'step 2 feeds row i its own index', [LF.x, LF.bottom - 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ functions ==============================================================
const FF = loomFrame(-3.4, 4, 4);
const pad3 = (v) => V.showV(v).padStart(3);
const cellText = (r, j) => (r === j ? `[${V.FN_TABLE[r][j]}]`.padStart(4) : ` ${pad3(V.FN_TABLE[r][j])}`);
const FTAB = [
  '       0   1   2   3',
  ...range(4).map((r) => `${V.FN_NAMES[r].padEnd(6)}${range(4).map((j) => cellText(r, j)).join('')}`),
  `f     ${V.FN.row.map((v) => ` ${pad3(v)}`).join('')}`,
  'f(n) = gₙ(n) + 1',
];
const PART = ['FlooP: ⊥ = never halts', `g₀  ${V.PARTIAL[0].map(V.showV).join('  ')}`, `g₁  ${V.PARTIAL[1].map(V.showV).join('  ')}`, `f   ${V.PART.row.map(V.showV).join('  ')}  = g₀`];
const functions = set('fn', (l) => {
  const u = (l - 8.7) / 3.0; const s = shuttleAt(FF, 4, u); const weaving = l >= 8.6;
  return [
    floor('fn-floor'),
    ...loom('fnf', FF),
    ...weft('fnw', FF, cellsOf(V.FN_TABLE), tintN),
    ...weft('fnd', FF, range(4).map((i) => [i, i, V.FN_TABLE[i][i]]), tintN, { thick: 0.1, from: 1 }),
    ...(weaving ? weft('fnn', FF, newCells(FF, V.FN.row, u < 0 ? -1 : s.reached), tintN, { from: 2 }) : []),
    weaving ? shuttle('fns', s.pos, { from: 2 }) : null,
    ...loomWords('fnt', FF, [...V.FN_NAMES, 'f'], { newFrom: 2 }),
    ...proof('fn-pf', [0.7, -0.35, -0.2], FTAB, { h: 0.16, froms: [0, 0, 0, 0, 0, 2, 2], inks: FTAB.map((_, i) => (i >= 5 && l >= 8.6 ? 'gold' : i >= 1 && i <= 4 && l >= 4.4 && l < 8.6 ? 'gold' : 'chalk')) }),
    ...plate('fn-pp', 4.1, PART, { z: 0.6, h: 0.14, from: 3, inks: ['chalk', 'chalk', 'chalk', 'gold'] }),
  ];
}, (l, end) => [
  lab('col', 'one colour per number', [FF.x, FF.top + 0.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.0, 8.4) }),
  lab('bloop', 'computable, total, on no BlooP list', [0.7, 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.6, 17.0) }),
]);

// ================================================ fails ==================================================================
const TF = loomFrame(-4.3, 5, 3, { cell: 0.42 });
const GF = loomFrame(-0.9, 4, 4);
const FAILS = ['5 rows, 3 columns:', `  new ${V.TALL_ESC.row.join('')} = row ${V.TALL_ESC.equals}`, 'decimals of rationals:', '  the new number is irrational', 'grey ↦ grey: a fixed point', `  new thread = row ${V.GREY_MATCH}`];
const fails = set('fa', (l) => {
  const u = (l - 12.9) / 2.6; const s = shuttleAt(GF, 4, u); const weaving = l >= 12.8;
  return [
    floor('fa-floor'),
    ...loom('faf', TF),
    ...weft('faw', TF, [...cellsOf(V.TALL), ...V.TALL_ESC.row.map((v, j) => [5, j, v])], tint3),
    ...loomWords('fat', TF, [...ROWNAMES(5).slice(0, 5), `= ${V.TALL_ESC.equals}`], { newInk: 'rust', dx: -0.02 }),
    ...loom('fag', GF),
    ...weft('fgw', GF, cellsOf(V.GREY_ROWS), tint3, { from: 2 }),
    ...(weaving ? weft('fgn', GF, newCells(GF, V.GREY.row, u < 0 ? -1 : s.reached), tint3, { from: 3 }) : []),
    weaving ? shuttle('fgs', s.pos, { from: 3 }) : null,
    ...loomWords('fgt', GF, ROWNAMES(4), { newFrom: 3, newInk: 'rust' }),
    l >= 14.8 ? ringMark('fgr', GF.cellAt(0, 0), { from: 3 }) : null,
    ...proof('fa-pf', [3.75, -0.3, -0.2], FAILS, { h: 0.16, froms: [0, 0, 1, 1, 2, 3], inks: inksFor(l, [0.4, 4.6, 8.8, 12.8], [0, 0, 1, 1, 2, 3]).map((k, i) => (i === 5 && l >= 12.8 ? 'rust' : k)) }),
  ];
}, (l, end) => [
  lab('grey', 'a flip with a fixed point: the argument fails', [GF.x, GF.top + 0.6, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
  lab('tall', 'too few columns', [TF.x, TF.top + 0.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
]);

// ================================================ jars ===================================================================
const SHELF_Y = GROUND + 1.0; const JX = [-4.6, -3.35, -2.1]; const RX = -0.7;
const slips = (id, l, o = {}) => range(3).flatMap((i) => slip(`${id}${i}`, JX[i], SHELF_Y, 0.34, `${'abc'[i]}: ${V.showSlips(V.HOLDS[i])}`, { h: 0.15, dy: -0.2, ...o }));
/** Lettered stone tokens inside each jar: jar i holds a token for every jar j it holds (the relation taught). */
const tokens = (id, holds = V.HOLDS) => holds.flatMap((row, i) => {
  const js = row.map((v, j) => (v ? j : -1)).filter((j) => j >= 0); if (!js.length) return [];
  const pts = js.map((j, k) => [JX[i] + (k - (js.length - 1) / 2) * 0.2, SHELF_Y + 0.13, 0.0]);
  return [
    { id: `${id}${i}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#e2d8c4', points: pts, radius: 0.09, g: 14 * pts.length },
    ...js.map((j, k) => txt(`${id}${i}l${k}`, 'abc'[j], [pts[k][0], pts[k][1] + 0.01, 0.15], { h: 0.13, ink: 'gold' })),
  ];
});
const jarNames = (id) => range(3).map((i) => txt(`${id}${i}`, 'abc'[i], [JX[i], SHELF_Y + 0.98, 0], { h: 0.22, ink: 'gold' }));
const memb = (b) => (b ? 1 : 0);
const TBL = ['holds   a b c', ...range(3).map((i) => `${'abc'[i]}       ${V.HOLDS[i].map(memb).join(' ')}`), `R       ${V.R_ROW.map(memb).join(' ')}`, "R differs from every row"];
const TALLY = [`1 jar:  ${V.TABLES_BY_SIZE[0]} tables`, `2 jars: ${V.TABLES_BY_SIZE[1]}`, `3 jars: ${V.TABLES_BY_SIZE[2]}`, `jars that are R: ${V.RUSSELL.fits}`];
const rJar = (id, x, o = {}) => [
  { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (GROUND + SHELF_Y) / 2, 0], size: [0.8, SHELF_Y - GROUND, 0.6], g: 40, ...(o.from !== undefined ? { from: o.from } : {}) },
  ...jarProp(`${id}j`, { foot: [x, SHELF_Y, 0], height: 0.8, radius: 0.28, level: 0, ...(o.from !== undefined ? { from: o.from } : {}) }).pieces.map((p) => ({ ...p, id: `${id}-${p.id.split('-').pop()}` })),
];
const jars = set('ja', (l) => [
  floor('ja-floor'),
  ...jarShelf('jash', JX, SHELF_Y).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the pebbles\' letters read through the clear jar' } : p)),
  ...slips('jas', l),
  ...tokens('jak'),
  ...jarNames('jan'),
  ...rJar('jar', RX),
  txt('ja-rn', 'R', [RX, SHELF_Y + 1.08, 0], { h: 0.24, ink: 'gold' }),
  ...slip('jars', RX, SHELF_Y, 0.34, `R: ${V.showSlips(V.R_ROW)}`, { h: 0.15, dy: -0.2, ink: l >= 8.6 ? 'gold' : 'chalk', from: 1 }),
  ...proof('ja-pf', [1.7, -0.3, -0.2], TBL, { h: 0.16, froms: [0, 0, 0, 0, 1, 1], inks: TBL.map((_, i) => (i === 4 && l >= 8.6 ? 'gold' : 'chalk')) }),
  ...plate('ja-tl', 4.4, TALLY, { z: 0.6, h: 0.14, from: 2, inks: ['chalk', 'chalk', 'chalk', 'gold'] }),
], (l, end) => [
  lab('both', 'R ∈ R ⟺ R ∉ R', [RX, SHELF_Y + 1.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.6) }),
  lab('cant', 'the flipped diagonal of membership', [1.7, 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ separation =============================================================
const SEP = ['Rₐ = {x ∈ A : x ∉ x}', 'suppose Rₐ ∈ A:', '  Rₐ ∈ Rₐ ⟹ Rₐ ∉ Rₐ  ✗', '  Rₐ ∉ Rₐ ⟹ Rₐ ∈ Rₐ  ✗', 'so Rₐ ∉ A', 'no set V of all sets'];
const AXIOMS = ['pairing   union', 'power set   infinity', 'replacement'];
const separation = set('se', (l) => {
  const out = ease((l - 9.0) / 1.6) * 0.9;
  return [
    floor('se-floor'),
    ...jarShelf('sesh', JX, SHELF_Y).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the pebbles\' letters read through the clear jar' } : p)),
    ...jarNames('sen'),
    ...tokens('sek'),
    txt('se-A', 'shelf A', [JX[0] - 0.75, SHELF_Y - 0.35, 0.4], { h: 0.18, ink: 'chalk' }),
    ...rJar('ser', RX + out * 0.35),
    txt('se-rn', 'Rₐ', [RX + out * 0.35, SHELF_Y + 1.08, 0], { h: 0.22, ink: 'gold' }),
    ...proof('se-pf', [2.2, -0.3, -0.2], SEP, { h: 0.16, froms: [1, 2, 2, 2, 2, 3], inks: inksFor(l, [4.4, 8.4, 12.4], [0, 1, 1, 1, 1, 2]).map((k, i) => (i === 4 && l >= 8.4 ? 'gold' : k)) }),
    ...plate('se-ax', 4.65, AXIOMS, { z: 0.7, h: 0.13, from: 3 }),
  ];
}, (l, end) => [
  lab('cut', 'a subset cut from a given shelf', [JX[1], SHELF_Y + 1.8, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.0, 8.4) }),
  lab('out', 'Rₐ stands off the shelf A', [RX + 0.35, GROUND + 0.4, 0.6], { tone: 'gold', size: 'xs', alpha: end(10.6) }),
]);

// ================================================ levels =================================================================
const LV = [GROUND + 0.45, GROUND + 1.15, GROUND + 1.85]; const RACK_X = -3.4;
const LVB = ['a holds b holds c', `levels: ${V.CHAIN_LEVELS.join(', ')}`, 'x ∈ x: no level', '"five words": no level', `yet ${V.FIVE.words} words: true`];
const levels = set('lv', (l) => {
  const refused = l >= 12.8;
  return [
    floor('lv-floor'),
    ...LV.flatMap((y, k) => shelf(`lvs${k}`, RACK_X - 0.9, RACK_X + 0.9, y, { z: 0, d: 0.55 }).map((p, q) => ({ ...p, id: `lvrack-${k}${q}`, ...(q > 0 ? { a: [p.a[0], GROUND, p.a[2]], b: [p.b[0], LV[2] + 0.5, p.b[2]] } : {}) }))),
    ...['c', 'b', 'a'].flatMap((n, k) => jarProp(`lvj${k}`, { foot: [RACK_X, LV[k], 0], height: 0.5, radius: 0.2, level: 0 }).pieces.map((p) => ({ ...p, id: `lvjar${k}-${p.id.split('-').pop()}` }))),
    ...['c', 'b', 'a'].map((n, k) => txt(`lv-n${k}`, n, [RACK_X - 0.45, LV[k] + 0.22, 0.25], { h: 0.2, ink: 'gold' })),
    ...LV.map((y, k) => txt(`lv-l${k}`, `level ${k}`, [RACK_X + 1.45, y + 0.22, 0.2], { h: 0.15, ink: 'chalk' })),
    ...jarProp('lvfive', { foot: [-0.4, GROUND, 0.1], height: 0.6, radius: 0.22, level: 0, from: 1 }).pieces.map((p) => ({ ...p, id: `lvfive-${p.id.split('-').pop()}` })),
    ...slip('lvfs', -0.4, GROUND + 0.02, 0.45, 'this sentence has five words', { h: 0.13, from: 1, ink: l >= 17.0 ? 'gold' : 'chalk' }),
    refused ? strike('lvx', [-0.4, GROUND + 0.17, 0.62], 'this sentence has five words', 0.13, { from: 2, alpha: 1 - win(l, 17.0, 17.8) }) : null,
    ...proof('lv-pf', [3.4, -0.3, -0.2], LVB, { h: 0.16, froms: [0, 0, 1, 2, 2], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0], [1, 2, 3, 4]).map((k, i) => (i === 0 && l >= 4.4 && l < 8.6 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('down', 'each jar holds only what lies below', [RACK_X, LV[2] + 0.9, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.4, 12.8) }),
  lab('cost', 'levels forbid harmless self-reference too', [0.7, GROUND + 1.0, 0.6], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

export const SETS1 = { loom: loomSet, proof: proofSet, functions, fails, jars, separation, levels };
export { LF, clamp01 };
