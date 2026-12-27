/**
 * Film gf03 (book gebf): its first six scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the
 * kit derives the grains and the solid bodies). Formation lines, trees, brackets, lamps and counts all come from
 * ./gf03-values.js (js/core/gebf/normal.js, gf03-cinema.js, js/core/geb/logic.js).
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, afloat, TREE_WHY, backWall, strike, sorts, typeCase, treeParts, switchboard, lamp, glow, pad, litAt, ease, clamp01, lineY, FLOOR_Y } from './gf03-kit.js';
import { legs, plinth } from './gf04-kit.js';
import * as V from './gf03-values.js';

const RULE = { 1: 'rule 1: atom', 2: 'rule 2', 3: 'rule 3' };

// ================================================ formulas ===============================================================
const F_TIMES = [4.6, 6.8, 9.2, 13.8];
const F_LINES = pad(V.FORMATION.map((ln, i) => `${i + 1}  ${ln.text}`)).map((s, i) => `${s}   ${V.FORMATION[i].rule === 1 ? RULE[1] : `rule ${V.FORMATION[i].rule}: ${V.FORMATION[i].from.join(', ')}`}`);
const F_TREE = V.C.treeOf(V.FORM);
// node i of the tree appears with the formation line that sets its text
const nodeLine = F_TREE.nodes.map((nd) => V.FORMATION.findIndex((ln) => ln.text === V.FULL(nd.text)));
const STICK = ['p', 'p   q', V.FORMATION[2].text, V.FORMATION[3].text, `¬${V.FORMATION[3].text}`];
export const formulasStick = STICK;
const formulas = set('fo', (l) => {
  const line = litAt(l, F_TIMES);
  return [
    floor('fo-floor'),
    ...typeCase('fo-case', [-2.3, 0.15, -0.3], ['p', 'q', 'r', '¬', '∧', '∨', '→', '(', ')'], { cell: 0.5 }),
    ...legs('fo-cleg', [-2.3, 0.15, -0.38], 1.7, 1.7, { d: 0.1 }),
    plinth('fo-pl', 0, -1.4, { w: 1.6, d: 0.3, z: 0.2 }),
    ...wordSlate('fo-sl', [0, 2.2, -0.4], F_LINES.map((text, i) => ({ text, alpha: win(l, F_TIMES[i] - 0.1, F_TIMES[i] + 0.5) })), { lit: line, ink: 'chalk', h: 0.22 }),
    ...STICK.slice(1).flatMap((txt, k) => sorts(`fo-st${k}`, [0, -1.12, 0.2], txt, { size: 0.36, from: k + 1, to: k + 2 })),
    ...afloat(treeParts('fo-tr', F_TREE, [1.9, 0.75, -0.2], { dx: 0.6, dy: 0.55, from: 1, shown: (i) => (nodeLine[i] >= 0 ? win(l, F_TIMES[nodeLine[i]] - 0.1, F_TIMES[nodeLine[i]] + 0.5) : 0) }), TREE_WHY),
  ];
}, (l, end) => [
  lab('fc', 'atoms, connectives, brackets', [-2.3, -0.75, 0.4], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
  lab('fs', 'the composing stick', [0, -1.66, 0.6], { tone: 'dim', size: 'xs', alpha: end(5.4) * win(l, 5.4, 6.0, 17.6, 18.0) }),
  lab('f2', 'rule 2: ¬ before any formula', [0, -1.66, 0.6], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
  lab('ft', 'its parse tree', [1.9, -0.6, 0.4], { tone: 'dim', size: 'xs', alpha: end(10.0) }),
]);

// ================================================ brackets ===============================================================
const BR_LINES = pad([
  'claim:  #( = #) in every formula',
  'atom:   0 = 0',
  'rule 2: ¬A adds no bracket',
  'rule 3: (A ∘ B) adds one ( and one )',
  `${V.BAD_SHOWN}:    #( = ${V.BAD_COUNT.open}, #) = ${V.BAD_COUNT.close}: not a formula`,
]);
const BR_TIMES = [4.2, 5.6, 7.0, 8.2, 12.2];
const N_OPS = 3; const N_ATOMS = 2; // the language of this station: three binary connectives; the atoms p and q
export const ONE_CONN_ARITH = { binary: N_OPS * N_ATOMS * N_ATOMS, total: N_OPS * N_ATOMS * N_ATOMS + N_ATOMS, iff: (N_OPS + 1) * N_ATOMS * N_ATOMS + N_ATOMS };
const grid4 = (xs) => xs.map((s) => s.replace(/ /g, '').padEnd(6)).join('').trimEnd();
const ONE_LINES = pad([grid4(V.ONE_CONN_SHOWN.slice(0, 4)), grid4(V.ONE_CONN_SHOWN.slice(4, 8)), grid4(V.ONE_CONN_SHOWN.slice(8, 12)), grid4(V.ONE_CONN_SHOWN.slice(12)),
  `${N_OPS} × ${N_ATOMS * N_ATOMS} + ${N_ATOMS} = ${V.ONE_CONN.length}`, `with ↔: ${N_OPS + 1} × ${N_ATOMS * N_ATOMS} + ${N_ATOMS} = ${V.ONE_CONN_IFF.length}`]);
const brackets = set('br', (l) => [
  floor('br-floor'),
  ...sorts('br-st', [0, 2.45, 0.1], V.BAD_SHOWN, { size: 0.46, tints: ['#3a3f47', '#6b3a2a', '#3a3f47'], rail: false }),
  // the composing stick: a long brass rail on two wooden posts, clear of the slates below
  ...[{ a: [-2.75, 2.45 - 0.46 * 0.62, 0.1], b: [2.75, 2.45 - 0.46 * 0.62, 0.1] }, { a: [-2.7, FLOOR_Y, 0.1], b: [-2.7, 2.45 - 0.46 * 0.62 + 0.03, 0.1] }, { a: [2.7, FLOOR_Y, 0.1], b: [2.7, 2.45 - 0.46 * 0.62 + 0.03, 0.1] }]
    .map((e, k) => ({ id: `br-rack-${k}`, kind: 'bar', material: k ? 'wood' : 'brass', channel: 1, ...e, thick: k ? 0.06 : 0.05, g: 40 })),
  ...wordSlate('br-sl', [0, 0.45, -0.4], BR_LINES.map((text, i) => ({ text, alpha: win(l, BR_TIMES[i] - 0.1, BR_TIMES[i] + 0.5) })), { lit: litAt(l, BR_TIMES), ink: 'chalk', h: 0.2, from: 1, to: 2 }),
  ...wordSlate('br-one', [0, 0.35, -0.4], ONE_LINES.map((text, i) => ({ text, alpha: i < 5 ? 1 : win(l, 19.3, 19.9) })), { lit: l >= 19.4 ? 5 : 4, ink: 'chalk', h: 0.22, from: 2 }),
], (l, end) => [
  lab('b1', 'one ( and no )', [0, 1.85, 0.6], { tone: 'ember', size: 'xs', alpha: end(1.4) }),
  lab('b2', 'by structural induction (gf02)', [0, -0.85, 0.5], { tone: 'dim', size: 'xs', alpha: end(8.8) * win(l, 8.8, 9.4, 15.4, 15.8) }),
  lab('b3', 'our language: ¬, ∧, ∨, → over p, q', [0, -1.25, 0.5], { tone: 'dim', size: 'xs', alpha: end(16.6) }),
]);

// ================================================ precedence =============================================================
const [RA, RB] = V.RESTORE;
const PR_LINES = pad(['¬ binds tightest, then ∧, then ∨, then →', `${RA.shown}    means  ${RA.full}`, `${RB.shown}   means  ${RB.full}`]);
const precedence = set('pr', (l) => [
  floor('pr-floor'),
  ...wordSlate('pr-sl', [0, 2.2, -0.4], PR_LINES.map((text, i) => ({ text, alpha: win(l, [0.3, 8.5, 12.7][i], [0.9, 9.1, 13.3][i]) })), { lit: litAt(l, [0.4, 8.6, 12.8]), ink: 'chalk', h: 0.22 }),
  ...afloat(treeParts('pr-ta', RA.tree, [0, 1.05, -0.2], { dx: 0.7, dy: 0.6, from: 1, to: 2 }), TREE_WHY),
  ...afloat(treeParts('pr-tb', RB.tree, [0, 1.05, -0.2], { dx: 0.7, dy: 0.6, from: 2 }), TREE_WHY),
  ...wordSlate('pr-fn', [0, -1.45, -0.4], [{ text: 'one string in, one reading: a function' }], { from: 3, h: 0.2 }),
], (l, end) => [
  lab('pa', 'the last arrow is applied first: it is the root', [2.6, 1.05, 0.4], { tone: 'dim', size: 'xs', alpha: end(9.4) * win(l, 9.4, 10.0, 12.4, 12.8) }),
  lab('pb', '∨ is applied last: the root', [2.2, 1.05, 0.4], { tone: 'gold', size: 'xs', alpha: end(13.6) }),
]);

// ================================================ english ================================================================
const EN_TABLE = pad(['p q   p ∨ q   xor', ...V.ROWS2.map((e, i) => `${V.TF(e.p)} ${V.TF(e.q)}     ${V.TF(V.OR_COL[i])}       ${V.TF(V.XOR_COL[i])}`)]);
const english = set('en', (l) => [
  floor('en-floor'),
  ...wordSlate('en-say', [0, 2.3, -0.4], [{ text: '“she fell and broke her leg”' }, { text: '“she broke her leg and fell”' }], { ink: 'chalk', h: 0.22, serif: true }),
  { id: 'en-arrow', float: 'the arrow of time drawn under the two sentences', kind: 'bar', material: 'chalk', channel: 2, a: [-1.9, 1.3, 0.1], b: [1.9, 1.3, 0.1], thick: 0.035, g: 80 },
  { id: 'en-head', float: 'the arrow of time drawn under the two sentences', kind: 'bar', material: 'chalk', channel: 2, a: [1.9, 1.3, 0.1], b: [1.68, 1.45, 0.1], thick: 0.035, g: 30 },
  { id: 'en-time', kind: 'text', text: 'time', pos: [-1.4, 1.0, 0.2], height: 0.24, material: 'chalk', channel: 3, g: 40 },
  { id: 'en-x1', float: 'a cross over the order of events, part of the caption', kind: 'bar', material: 'rust', channel: 2, a: [-0.45, 1.7, 0.25], b: [0.45, 0.9, 0.25], thick: 0.05, g: 60, from: 1 },
  { id: 'en-x2', float: 'a cross over the order of events, part of the caption', kind: 'bar', material: 'rust', channel: 2, a: [-0.45, 0.9, 0.25], b: [0.45, 1.7, 0.25], thick: 0.05, g: 60, from: 1 },
  ...wordSlate('en-and', [0, 0.2, -0.4], [{ text: `p ∧ q, q ∧ p: ${V.AND_COMMUTES ? 'same on every row' : 'differ'}` }], { from: 1, to: 2, h: 0.2 }),
  ...wordSlate('en-or', [0, -0.55, -0.4], [...EN_TABLE, `xor = ${V.S(V.XOR)}`].map((text) => ({ text })), { from: 2, ink: 'chalk', lit: 0, h: 0.2 }),
], (l, end) => [
  lab('e1', 'an order and a cause: English says more', [0, 3.0, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.2) * win(l, 1.2, 1.8, 12.6, 13.0) }),
  lab('e2', 'truth-functional: only the parts\' values count', [0, 3.0, 0.6], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
]);

// ================================================ switchboard ============================================================
const SB_T0 = 13.6; const SB_ROW = 2.2;
const rowAt = (l) => (l < SB_T0 ? 0 : Math.min(3, Math.floor((l - SB_T0) / SB_ROW)));
const rowFrac = (l) => (l < SB_T0 ? 1 : l >= SB_T0 + 3 * SB_ROW ? 1 : ease(((l - SB_T0) % SB_ROW) / 0.5));
/** Lamp values on the board at local l (the row's lamps, eased from the previous row's): drawn from gf03-values SB_ROWS. */
export function boardAt(l) {
  const r = rowAt(l); const prev = V.SB_ROWS[Math.max(0, r - 1)]; const cur = V.SB_ROWS[r]; const u = r === 0 ? 1 : rowFrac(l);
  const mix = (a, b) => (a ? 1 : 0) + ((b ? 1 : 0) - (a ? 1 : 0)) * u;
  return { row: cur, atoms: ['p', 'q'].map((a) => ({ name: a, on: mix(prev.env[a], cur.env[a]) })), lamps: cur.lamps.map((lp, i) => ({ text: lp.text, on: mix(prev.lamps[i].value, lp.value) })) };
}
const CLAUSES = pad(['v(¬A)    = T  iff v(A) = F', 'v(A ∧ B) = T  iff both are T', 'v(A ∨ B) = T  iff one is T', 'v(A → B) = F  iff A T and B F']);
const LEDGER = pad(['p q   p → q   root', ...V.SB_ROWS.map((r) => `${r.name[0]} ${r.name[1]}     ${V.TF(r.lamps[0].value)}       ${V.TF(r.lamps[1].value)}`)]);
const switchboardScene = set('sb', (l) => {
  const b = boardAt(l);
  return [
    floor('sb-floor'),
    ...switchboard('sb-b', [0, 1.65, -0.3], b.atoms, b.lamps, { w: 4.4, h: 2.0 }),
    ...legs('sb-leg', [0, 1.65, -0.3], 4.4, 2.0, { d: 0.12, thick: 0.05 }),
    ...wordSlate('sb-cl', [-1.55, -0.85, 0.0], CLAUSES.map((text, i) => ({ text, alpha: win(l, [4.7, 5.7, 6.7, 9.1][i], [5.3, 6.3, 7.3, 9.7][i]) })), { lit: l >= 9.2 && l < 13.6 ? 3 : -1, ink: 'chalk', h: 0.2 }),
    ...wordSlate('sb-led', [2.05, -0.85, 0.0], LEDGER.map((text, i) => ({ text, alpha: i === 0 ? 1 : win(l, SB_T0 + (i - 1) * SB_ROW + 0.3, SB_T0 + (i - 1) * SB_ROW + 0.8) })), { lit: l >= SB_T0 ? 1 + rowAt(l) : 0, ink: 'chalk', h: 0.2, from: 1 }),
  ];
}, (l, end) => [
  lab('s1', 'switches: one valuation', [0, 3.0, 0.5], { tone: 'gold', size: 'xs', alpha: end(1.2) * win(l, 1.2, 1.8, 17.8, 18.4) }),
  lab('s2', 'no lamp waits for another: truth has no delay', [0, 3.0, 0.5], { tone: 'dim', size: 'xs', alpha: end(18.6) }),
  lab('s3', 'only the atoms that occur matter', [0, 0.38, 0.6], { tone: 'gold', size: 'xs', alpha: end(22.8) }),
]);

// ================================================ rows ===================================================================
const COUNTS = pad([
  `atoms n:     1   2   3   10`,
  `rows 2^n:    ${V.ROW_COUNTS.map((x) => String(x).padEnd(4)).join('')}`.trimEnd(),
  `functions:   ${V.FN_COUNTS.map((x) => String(x).padEnd(4)).join('')}`.trimEnd(),
  `n = 50:      ${V.ROWS50} rows`,
]);
const NAMED = new Set(['and ∧', 'or ∨', 'implies →', 'iff ↔', 'xor', 'nand ↑']);
const CELL = (k) => [-2.78 + (k % 4) * 1.85, 0.75 - Math.floor(k / 4) * 0.66, -0.2];
const rows = set('ro', (l) => {
  const hl = l >= 13.4;
  const on = []; const off = [];
  V.CONNS.forEach((c, k) => [...c.pattern].forEach((v, m) => (v === 'T' ? on : off).push([CELL(k)[0] - 0.7 + m * 0.17, CELL(k)[1], CELL(k)[2] + 0.12])));
  return [
    floor('ro-floor'),
    ...wordSlate('ro-sl', [0, 2.35, -0.4], COUNTS.map((text, i) => ({ text, alpha: win(l, [0.3, 0.3, 4.5, 17.5][i], [0.9, 0.9, 5.1, 18.1][i]) })), { lit: litAt(l, [0.4, 4.6, 99, 17.6]) === 0 ? 1 : litAt(l, [0.4, 4.6, 99, 17.6]) === 1 ? 2 : 3, ink: 'chalk', h: 0.2 }),
    ...backWall('ro-wall', V.CONNS.map((c, k) => ({ id: `ro-p${k}`, kind: 'slab', pos: CELL(k), size: [1.75, 0.54, 0.12] })), { isPanel: () => true, from: 1 }),
    ...V.CONNS.flatMap((c, k) => [
      { id: `ro-p${k}`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a30', pos: CELL(k), size: [1.75, 0.54, 0.12], g: 30, k: 0.4, from: 1 },
      { id: `ro-n${k}`, kind: 'text', text: c.name, pos: [CELL(k)[0] - 0.05, CELL(k)[1], CELL(k)[2] + 0.18], height: 0.18, material: hl && NAMED.has(c.name) ? 'gold' : 'chalk', channel: 3, align: 'left', g: 20, from: 1 },
    ]),
    { id: 'ro-on', kind: 'spheres', material: 'gold', channel: 2, points: on, radius: 0.06, g: 200, from: 1 },
    { id: 'ro-off', kind: 'spheres', material: 'glass', channel: 2, points: off, radius: 0.06, g: 200, from: 1 },
  ];
}, (l, end) => [
  lab('rh', 'lamps on rows TT, TF, FT, FF', [0, 1.3, 0.4], { tone: 'dim', size: 'xs', alpha: end(9.6) }),
  lab('rb', `a billion rows a second: about ${V.DAYS50} days`, [0, -1.7, 0.5], { tone: 'ember', size: 'xs', alpha: end(18.2) }),
]);

export const SETS1 = { formulas, brackets, precedence, english, switchboard: switchboardScene, rows };
export const _test = { F_LINES, BR_LINES, ONE_LINES, CLAUSES, LEDGER, COUNTS, nodeLine, rowAt };
export { clamp01, lineY, lamp, glow };
