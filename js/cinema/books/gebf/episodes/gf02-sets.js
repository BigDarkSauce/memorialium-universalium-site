/**
 * Film gf02 (book gebf): the first six scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the
 * kit derives the grains and the solid bodies). Stones move by the addition trace, the call tree is the naive recursion's own
 * tree, the dominoes fall as far as the computed chain, the pebbles are lit by primality: all from ./gf02-values.js.
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, strike, stone, stoneAt, STONE_R, FLOOR_Y, domino, restAngle, ease, dominoRow } from './gf02-kit.js';
import * as V from './gf02-values.js';

const pad = (lines) => { const w = Math.max(...lines.map((s) => s.length)); return lines.map((s) => s.padEnd(w)); };
const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);

// ================================================ numerals ===============================================================
const numerals = set('nu', (l) => [
  floor('nu-floor'),
  ...[0, 1, 2].map((i) => stone(`nu-s${i}`, stoneAt(-1.2, i), { alpha: win(l, 5.4 + i * 1.4, 6.0 + i * 1.4) })),
  ...wordSlate('nu-sl', [0, 1.6, -0.3], pad(['0       zero', 'S0      one', 'SS0     two', `${V.NUM3}    three`]).map((text, i) => ({ text, alpha: win(l, 1.6 + i * 1.8, 2.2 + i * 1.8) })), { lit: l > 9.4 ? 3 : -1, ink: 'chalk' }),
  { id: 'nu-ghost', kind: 'spheres', material: 'glass', channel: 2, points: [[1.0, FLOOR_Y - 0.02, 0.4]], radius: STONE_R, g: 80, from: 1 },
  { id: 'nu-minus', kind: 'text', text: '−1', pos: [1.0, FLOOR_Y + 0.75, 0.4], height: 0.42, material: 'chalk', channel: 3, from: 1 },
  strike('nu-x', [1.0, FLOOR_Y + 0.75, 0.4], '−1', 0.42, { from: 1, float: 'a strike through a numeral that does not exist' }),
], (l, end) => [
  lab('g0', 'bare ground: 0', [-1.2, FLOOR_Y - 0.35, 0.6], { tone: 'gold', size: 'sm', alpha: end(1.2) * win(l, 1.2, 1.8, 13.4, 13.8) }),
  ...[0, 1, 2].map((i) => lab(`gs${i}`, 'S', stoneAt(-0.6, i), { tone: 'gold', size: 'sm', alpha: end(6.0 + i * 1.4) })),
  lab('gn', 'no stone below the ground', [1.0, FLOOR_Y + 1.3, 0.4], { tone: 'ember', size: 'sm', alpha: end(14.4) }),
]);

// ================================================ cairns =================================================================
const A_X = -1.6; const B_X = 1.0; const M1 = 9.4; const M2 = 13.6; const MOVE = 1.6;
/** Stones of the two cairns at local l: left cairn a + moves done, right cairn b - moves done, one stone maybe in flight. */
function cairnStones(l) {
  const a = 2; const b = 2; const out = [];
  const u1 = ease((l - M1) / MOVE); const u2 = ease((l - M2) / MOVE);
  for (let i = 0; i < a; i += 1) out.push(stoneAt(A_X, i));
  const flight = (from, to, u) => [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + Math.sin(Math.PI * u) * 1.1, 0];
  out.push(flight(stoneAt(B_X, 1), stoneAt(A_X, 2), u1));
  out.push(flight(stoneAt(B_X, 0), stoneAt(A_X, 3), u2));
  return out;
}
/** How many stones stand on the left cairn after k uses of a + Sb = S(a + b) (the proof checks this equals the S's outside). */
export const leftAfter = (a, k) => a + k;
const ADD_TIMES = [8.9, M1 + MOVE, M2 + MOVE, 17.3];
const cairns = set('ca', (l) => {
  const lit = litAt(l, ADD_TIMES); const st = cairnStones(l);
  const ruleUsed = lit === 1 || lit === 2 ? 1 : lit === 3 ? 0 : -1;
  return [
    floor('ca-floor'),
    ...st.map((p, i) => ({ ...stone(`ca-s${i}`, p, { tint: i >= 2 ? '#a99a86' : undefined }), ...(i >= 2 && p[1] > stoneAt(A_X, i)[1] + 0.02 && Math.abs(p[0] - B_X) > 0.12 ? { float: 'a stone carried from the right cairn to the left' } : {}) })),
    ...wordSlate('ca-rules', [0, 2.6, -0.5], [{ text: 'a + 0  = a        (1)' }, { text: 'a + Sb = S(a + b)  (2)' }], { lit: ruleUsed, ink: 'chalk', w: 4.6 }),
    ...wordSlate('ca-tr', [0, 0.92, -0.5], pad([V.ADD22[0], `= ${V.ADD22[1]}`, `= ${V.ADD22[2]}`, `= ${V.ADD22[3]}`, `${V.MUL23[0]} → … → ${V.MUL23.at(-1)}`]).map((text, i) => ({ text, alpha: i < 4 ? (l >= ADD_TIMES[i] - 0.1 ? 1 : 0) : 1, ...(i === 4 ? { from: 2 } : {}) })), { lit: l >= 21.6 ? 4 : lit, ink: 'chalk', from: 1, w: 4.6, h: 0.22 }),
  ];
}, (l, end) => [
  lab('la', 'a = SS0', [A_X - 0.75, FLOOR_Y + 0.35, 0.4], { tone: 'light', size: 'sm', alpha: end(1.2) }),
  lab('lb', 'b = SS0', [B_X + 0.75, FLOOR_Y + 0.35, 0.4], { tone: 'light', size: 'sm', alpha: end(1.2) * win(l, 1.2, 1.8, 15.6, 16.2) }),
  lab('l0', 'b = 0: the base', [B_X + 0.9, FLOOR_Y + 0.35, 0.4], { tone: 'gold', size: 'sm', alpha: end(16.2) }),
  lab('lm', `2 × 3: ${V.MUL23.length - 1} rewrites, then ${V.MUL23_VALUE}`, [0, -2.3, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ================================================ fibonacci ==============================================================
const TX = 0; const TY = 0.5; const DX = 0.55; const DY = 0.58;
const nodePos = (nd) => [TX + (nd.x - (V.TREE5.leaves - 1) / 2) * DX, TY - nd.depth * DY, 0];
const FIB_LINE = `F: ${V.FIBS.join(' ')}`;
const fibonacci = set('fi', (l) => {
  const nodes = V.TREE5.nodes; const shown = (i) => win(l, 1.2 + i * 0.32, 1.6 + i * 0.32);
  const lit = litAt(l, [0, 9.1, 13.3, 21.1]);
  const fLine = `f(n) = f(n+1) + 1:  ${V.PINNED.at(-1)}`;
  return [
    floor('fi-floor'),
    { id: 'fi-edges', kind: 'tubes', material: 'root', channel: 2, paths: nodes.filter((nd) => nd.parent >= 0).map((nd) => [nodePos(nodes[nd.parent]), nodePos(nd)]), thick: 0.025, g: 200 },
    { id: 'fi-calls', kind: 'spheres', material: 'stone', channel: 2, points: nodes.filter((nd) => nd.n >= 2).map(nodePos), radius: 0.17, g: 120 },
    { id: 'fi-base', kind: 'spheres', material: 'gold', channel: 1, points: nodes.filter((nd) => nd.n < 2).map(nodePos), radius: 0.17, g: 120, alpha: shown(nodes.length) },
    ...wordSlate('fi-sl', [0, 2.05, -0.6], pad(['F(0) = 0     F(1) = 1', 'F(n) = F(n−1) + F(n−2)', FIB_LINE, `naive F(5): ${V.F5_CALLS} calls = 2F(6) − 1`, `two values kept: ${V.F5_ITER} steps`, fLine])
      .map((text, i) => ({ text, from: [0, 0, 1, 2, 2, 3][i], h: 0.2 })), { lit: [-1, 2, 3, 5][Math.max(0, lit)], ink: 'chalk', h: 0.2 }),
    strike('fi-x', [0, 2.05 - 2.5 * 0.2 * 1.55, -0.6 + 0.18 + 0.06], fLine, 0.2, { from: 3, float: 'a stroke struck through the last line of the slate' }),
  ];
}, (l, end) => [
  ...V.TREE5.nodes.map((nd, i) => lab(`n${i}`, `F${nd.n}`, nodePos(nd).map((v, d) => v + [0.26, 0.12, 0.2][d]), { tone: nd.n < 2 ? 'gold' : 'light', size: 'xs', alpha: end(1.4 + i * 0.32) * (i < 15 ? 1 : 0) })),
  lab('fb', 'gold: base cases, answered outright', [0.9, -2.25, 0.8], { tone: 'gold', size: 'xs', alpha: end(9.4) }),
  lab('fc', `${V.TREE5.nodes.length} calls in all`, [-1.7, 0.2, 0.3], { tone: 'light', size: 'sm', alpha: end(13.6) }),
]);

// ================================================ dominoes ===============================================================
const D0 = -5.0; const DSTEP = 0.62; const DN = 14; const FALL0 = 6.0; const PER = 0.36;
const horizon = (j) => [D0 + DN * DSTEP + 2.6 * (1 - 0.82 ** j), FLOOR_Y + 0.5 - 0.2 * (1 - 0.82 ** j), -0.3 * (1 - 0.82 ** j)];
const dominoes = set('do', (l) => {
  const rest = restAngle(DSTEP);
  const row = Array.from({ length: DN }, (_, k) => domino(`do-d${k}`, D0 + k * DSTEP, ease((l - (FALL0 + k * PER)) / 0.45) * (k === DN - 1 ? Math.min(rest, 1.42) : rest), null)).flat();
  const hand = D0 - 1.3 + 1.2 * ease((l - 5.2) / 0.8) - 1.0 * ease((l - 6.4) / 0.8);
  return [
    floor('do-floor'), ...row,
    // every domino numbered on the floor just in front of its foot (text bodies: a phone frames the group the caption follows)
    ...Array.from({ length: DN }, (_, k) => ({ id: `do-n${k}`, kind: 'text', text: String(k), pos: [D0 + k * DSTEP, FLOOR_Y + 0.15, 0.25 + 0.15], height: 0.2, font: 'mono', material: k === 0 ? 'gold' : 'chalk', channel: 3, g: 30 })),
    { id: 'do-push', float: 'the push that starts the row: a rod pressed against the first domino', kind: 'bar', material: 'brass', channel: 2, a: [hand - 0.8, FLOOR_Y + 0.85, 0], b: [hand, FLOOR_Y + 0.85, 0], thick: 0.04, g: 90, alpha: win(l, 4.6, 5.0, 7.2, 7.8) },
    { id: 'do-dots', float: 'dots running toward the horizon: a drawn limit', kind: 'spheres', material: 'glass', channel: 2, points: Array.from({ length: 18 }, (_, j) => horizon(j)), radius: 0.06, g: 120, from: 1 },
    ...wordSlate('do-sl', [0.4, 1.95, -0.6], pad(['base:  P(0)', 'step:  P(n) ⇒ P(n+1), for any n', 'so:    P(n) for every n']).map((text, i) => ({ text, alpha: win(l, 1.0 + i * 1.6, 1.6 + i * 1.6) })), { lit: l > 18.4 ? 2 : l > 5 ? 1 : 0, ink: 'chalk' }),
  ];
}, (l, end) => [
  lab('pu', 'the base: push domino 0', [D0, FLOOR_Y + 1.5, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 5.2, 5.8, 9.4, 9.8) }),
  lab('hz', 'and on past every row we could set up', [D0 + DN * DSTEP + 1.4, FLOOR_Y + 1.0, 0], { tone: 'light', size: 'xs', alpha: end(14.6) }),
]);

// ================================================ sum ====================================================================
const COL_X = (c) => -1.15 + (c - 1) * 0.46; const SR = 0.2;
const colStones = (c) => Array.from({ length: c }, (_, i) => [COL_X(c), FLOOR_Y + SR + i * SR * 1.75, 0]);
const SUM_TIMES = [0.4, 4.8, 8.8, 12.8, 16.8];
const SUM_LINES = pad(['base:   0 = 0·1/2', 'assume: 1+…+n = n(n+1)/2', '1+…+n+(n+1) = n(n+1)/2 + (n+1)', '            = n(n+1)/2 + 2(n+1)/2', '            = (n+1)(n+2)/2']);
const N4 = V.C.sumLines(3); const N5 = V.C.sumLines(4);
const sum = set('su', (l) => [
  floor('su-floor'),
  { id: 'su-old', kind: 'spheres', material: 'stone', channel: 2, points: [1, 2, 3, 4].flatMap(colStones), radius: SR, g: 200 },
  { id: 'su-new', kind: 'spheres', material: 'gold', channel: 1, points: colStones(5), radius: SR, g: 120, from: 2 },
  ...wordSlate('su-sl', [0, 1.75, -0.5], SUM_LINES.map((text, i) => ({ text, from: i })), { lit: litAt(l, SUM_TIMES), ink: 'chalk', h: 0.22 }),
], (l, end) => [
  lab('s4', `1 + 2 + 3 + 4 = ${N4[0]} = 4·5/2`, [-1.6, -0.45, 0.4], { tone: 'light', size: 'sm', alpha: end(1.6) }),
  lab('s5', `+ 5 = ${N5[0]} = 5·6/2`, [1.5, 0.15, 0.3], { tone: 'gold', size: 'sm', alpha: end(9.6) }),
  lab('ck', `checked n = 0..100: ${V.SUM_CHECK.checked} cases (an illustration)`, [0, -2.3, 0.8], { tone: 'dim', size: 'xs', alpha: end(21.4) }),
]);

// ================================================ warnings ===============================================================
const PEB = (n) => [-3.2 + n * 0.16, -1.05 + 0.25 * Math.sin((n / 40) * Math.PI), 0];
const POW_LINES = pad(['2^0 = 1 > 0', '2^(n+1) = 2^n + 2^n', '        > n + 2^n   (hypothesis)', '        ≥ n + 1     (2^n ≥ 1)']);
const value = (n) => n * n + n + 41;
const BEADS = 'a chart: one bead per n, gold where n² + n + 41 is prime';
const warnings = set('wa', (l) => {
  const ns = Array.from({ length: V.EULER_FAIL + 1 }, (_, n) => n);
  return [
    floor('wa-floor'),
    ...wordSlate('wa-pow', [0, 1.1, -0.3], POW_LINES.map((text) => ({ text })), { lit: litAt(l, [0.4, 4.6, 6.4, 8.2]), ink: 'chalk', to: 1 }),
    ...wordSlate('wa-eu', [0, 1.55, -0.3], pad(['n² + n + 41', `n = 0..${V.EULER_FAIL - 1}: prime, all ${V.EULER_FAIL}`, `n = ${V.EULER_FAIL}: ${V.EULER_VALUE} = ${V.EULER_ROOT} × ${V.EULER_ROOT}`]).map((text, i) => ({ text, alpha: win(l, 13.6 + i * 2.0, 14.2 + i * 2.0) })), { from: 1, lit: l > 17.4 ? 2 : -1, ink: 'chalk' }),
    { id: 'wa-prime', kind: 'spheres', material: 'gold', channel: 1, points: ns.filter((n) => V.I.isPrime(value(n))).map(PEB), radius: 0.07, g: 200, from: 1, float: BEADS },
    { id: 'wa-comp', kind: 'spheres', material: 'stone', channel: 2, tint: '#8a3a2a', points: ns.filter((n) => !V.I.isPrime(value(n))).map(PEB), radius: 0.1, g: 60, from: 1, float: BEADS },
  ];
}, (l, end) => [
  lab('p0', `0: ${value(0)}`, PEB(0).map((v, d) => v + [0, -0.4, 0.3][d]), { tone: 'gold', size: 'xs', alpha: end(14.0) }),
  lab('p39', `${V.EULER_FAIL - 1}: ${value(V.EULER_FAIL - 1)}`, PEB(V.EULER_FAIL - 1).map((v, d) => v + [-0.5, -0.4, 0.3][d]), { tone: 'gold', size: 'xs', alpha: end(15.0) }),
  lab('p40', `${V.EULER_FAIL}: ${V.EULER_VALUE}`, PEB(V.EULER_FAIL).map((v, d) => v + [0.2, 0.45, 0.3][d]), { tone: 'ember', size: 'sm', alpha: end(17.6) }),
  lab('pc', `checked n = 0..60: ${V.POW2N_CHECK.checked} cases`, [0, -0.2, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 12.8, 13.2) }),
]);

export const SETS1 = { numerals, cairns, fibonacci, dominoes, sum, warnings };
export { dominoRow };
