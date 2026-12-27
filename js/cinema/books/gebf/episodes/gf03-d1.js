/**
 * Film gf03, deep dive 1: "One gate builds them all, two gates cannot" (plan: coverage/s1.json gf03d1, cluster ch03.D). It
 * branches from the scene "wall". The plan's one scene `gates` is split into four film scenes, one proof at a time:
 *   dnf      a wall lit for odd parity of p, q, r written as a DNF (one term per lit row) and a CNF (one clause per dark row)
 *   parity   a term that omits an atom lights a wrong board: parity needs all 2^(n-1) terms
 *   nand     a timber crate of brass NAND gates wired into ¬ and ∧: functional completeness, step by step
 *   valves   one-way valves in brass pipes: ∧ and ∨ only ever let more water through, so they cannot say ¬
 * Every number is computed (js/core/gebf/normal.js, gf03-cinema.js, ./gf03-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, at as cam } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, afloat, backWall, miniBoard, boardLampAt, glow, lamp, pad, litAt, ease, FLOOR_Y } from './gf03-kit.js';
import { plinth, post } from './gf04-kit.js';
import * as V from './gf03-values.js';
import { PROOFS } from './gf03-rigor.js';

export { PROOFS };
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const BX = (i) => -3.08 + i * 0.88; const BY = 1.25; const BS = 0.8;
const parityBoards = (id, lit, o = {}) => V.ROWS3.flatMap((e, i) => miniBoard(`${id}${i}`, [BX(i), BY, -0.2], [e.p, e.q, e.r], [lit ? (lit[i] ? 1 : 0) : 0], { s: BS, ...o }));
const PAR = V.XOR3_ROWS.map((r) => r.on);
/** A scene whose boards hang on one stone wall standing behind them. */
const PANEL = (p) => p.kind === 'slab' && /-p\d*$/.test(p.id);
const walled = (name, layout, labels) => set(name, (l) => { const ps = layout(l).filter(Boolean); return [...ps, ...backWall(`${name}-wall`, ps, { isPanel: PANEL })]; }, labels);

// ================================================ dnf ====================================================================
const DNF_LINES = pad(['literal: an atom p or its negation ¬p', 'row term: ∧ of literals true there only', 'DNF: ∨ of lit rows\' terms (none: p ∧ ¬p)']);
const FORM_LINES = pad(['DNF: ∨ of            CNF: ∧ of', ...V.DNF_TERMS.map((t, i) => `${t.padEnd(14)}     ${V.CNF_TERMS[i]}`)]);
const DNF_T = [0.4, 8.0, 12.4, 16.6, 20.8];
const dnf = walled('dn', (l) => [
  floor('dn-floor'),
  ...parityBoards('dn-b', null, { to: 1 }),
  ...parityBoards('dn-p', PAR, { from: 1 }),
  ...V.XOR3_ROWS.map((r, i) => (r.on ? glow(`dn-g${i}`, boardLampAt([BX(i), BY, -0.2], 0, 1, BS), 0.3, { from: 1 }) : null)),
  ...wordSlate('dn-sl', [0, -0.6, 0.0], DNF_LINES.map((text, i) => ({ text, alpha: win(l, DNF_T[i] - 0.1, DNF_T[i] + 0.5) })), { lit: litAt(l, DNF_T), ink: 'chalk', h: 0.19, to: 2 }),
  ...wordSlate('dn-fm', [0, -0.75, 0.0], FORM_LINES.map((text, i) => ({ text, alpha: i === 0 ? 1 : win(l, 16.5 + i * 0.6, 17.1 + i * 0.6) })), { lit: 0, ink: 'chalk', h: 0.19, from: 2 }),
], (l, end) => [
  ...V.ROWS3.map((e, i) => lab(`dr${i}`, `${V.TF(e.p)}${V.TF(e.q)}${V.TF(e.r)}`, [BX(i), BY + 0.85, 0.3], { tone: PAR[i] ? 'gold' : 'dim', size: 'xs', alpha: end(1.4) })),
  lab('dc', `odd parity of p, q, r: ${V.DNF_COUNT} lit rows, ${V.CNF_COUNT} dark`, [0, 0.35, 0.5], { tone: 'gold', size: 'xs', alpha: end(16.8) }),
]);

// ================================================ parity =================================================================
const OMIT = 'p & q';
const omitOn = V.ROWS3.map((e) => V.logic.evaluate(OMIT, e));
const omitRows = V.ROWS3.filter((e, i) => omitOn[i]).map((e, k) => ({ name: `${V.TF(e.p)}${V.TF(e.q)}${V.TF(e.r)}`, odd: V.XOR3_ROWS[V.ROWS3.indexOf(e)].on }));
export const PARITY_OMIT = omitRows;
const PAR_LINES = pad([`${V.S(OMIT)} omits r: lights ${omitRows.map((r) => r.name).join(', ')}`, `${omitRows.map((r) => `${r.name} ${r.odd ? 'odd' : 'even'}`).join(', ')}: a wrong board`, 'so each term names every atom',
  `terms, n = 1..5:  ${V.PARITY_TERMS.join(' ')}`]);
const PAR_T = [0.4, 4.6, 8.8, 13.0];
const parity = walled('pa', (l) => {
  const wrong = V.ROWS3.findIndex((e, i) => omitOn[i] && !PAR[i]);
  return [
    floor('pa-floor'),
    ...parityBoards('pa-b', omitOn, { to: 2 }),
    ...V.ROWS3.map((e, i) => (omitOn[i] && PAR[i] ? glow(`pa-g${i}`, boardLampAt([BX(i), BY, -0.2], 0, 1, BS), 0.32, { g: 160, to: 2 }) : null)),
    { id: 'pa-x', float: 'a strike under the wrong board, part of the caption', kind: 'bar', material: 'rust', channel: 2, a: [BX(wrong) - 0.45, BY - 0.75, 0.1], b: [BX(wrong) + 0.45, BY - 0.75, 0.1], thick: 0.04, g: 60, from: 1, to: 2 },
    ...parityBoards('pa-c', PAR, { from: 2 }),
    ...V.ROWS3.map((e, i) => (PAR[i] ? glow(`pa-h${i}`, boardLampAt([BX(i), BY, -0.2], 0, 1, BS), 0.32, { g: 160, from: 2 }) : null)),
    ...wordSlate('pa-sl', [0, -0.7, 0.0], PAR_LINES.map((text, i) => ({ text, alpha: win(l, PAR_T[i] - 0.1, PAR_T[i] + 0.5) })), { lit: litAt(l, PAR_T), ink: 'chalk', h: 0.2 }),
  ];
}, (l, end) => [
  ...V.ROWS3.map((e, i) => lab(`pr${i}`, `${V.TF(e.p)}${V.TF(e.q)}${V.TF(e.r)}`, [BX(i), BY + 0.85, 0.3], { tone: PAR[i] ? 'gold' : 'dim', size: 'xs', alpha: end(1.4) })),
  lab('pc', 'a chain of xors is short; its normal form is not', [0, -1.75, 0.6], { tone: 'ember', size: 'xs', alpha: end(17.6) }),
]);

// ================================================ nand ===================================================================
/** A NAND gate: a brass block with a stone plate and a gold ↑, input stubs at left, output stub at right. */
function gate(id, c, o = {}) {
  const s = o.s ?? 1;
  return [
    { id: `${id}-b`, kind: 'slab', material: 'brass', channel: 1, pos: c, size: [0.8 * s, 0.62 * s, 0.26 * s], g: 40, k: 0.6, ...o },
    { id: `${id}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a2e', pos: [c[0], c[1], c[2] + 0.15 * s], size: [0.42 * s, 0.4 * s, 0.05], g: 12, ...o },
    { id: `${id}-t`, kind: 'text', text: '↑', pos: [c[0], c[1], c[2] + 0.15 * s + 0.025 + 0.12], height: 0.32 * s, material: 'gold', channel: 3, g: 14, ...o },
  ];
}
const pins = (c, s = 1) => ({ in1: [c[0] - 0.4 * s, c[1] + 0.15 * s, c[2]], in2: [c[0] - 0.4 * s, c[1] - 0.15 * s, c[2]], out: [c[0] + 0.4 * s, c[1], c[2]] });
const NOTG = [-1.0, 0.15, 0]; const A1 = [-0.9, -1.05, 0]; const A2 = [0.7, -1.05, 0]; const MIDX = (A1[0] + A2[0]) / 2;
const NAND_LINES = pad(['1 {¬, ∧, ∨} builds all      (DNF)', '2 A ∨ B ≡ ¬(¬A ∧ ¬B) (De Morgan)', '3 ¬A ≡ A ↑ A', '4 A ∧ B ≡ (A ↑ B) ↑ (A ↑ B)', '5 so ↑ builds ¬, ∧: every table', `  ${V.NAND_SAMPLE_OK} of ${V.NAND_SAMPLE.length} formulas match in NAND`]);
const NAND_T = [4.4, 8.6, 12.8, 17.0, 20.0, 23.0];
const crateGates = [[1.8, -0.15], [2.35, -0.15], [2.9, -0.15]];
const CIRCUIT = 'a circuit drawn on the page: gates and the wires between them';
const nand = set('na', (l) => {
  const pn = pins(NOTG); const p1 = pins(A1); const p2 = pins(A2);
  return [
    floor('na-floor'),
    { id: 'na-crate', kind: 'slab', material: 'wood', channel: 1, pos: [2.35, -0.15, -0.3], size: [1.9, 0.75, 0.8], g: 120, k: 0.5 },
    plinth('na-pl', 2.35, -0.525, { w: 1.7, d: 0.7, z: -0.3 }),
    ...crateGates.flatMap(([x, y], k) => gate(`na-c${k}`, [x, y + 0.546, -0.1], { s: 0.55 })),
    ...afloat(gate('na-n', NOTG, { from: 1 }), CIRCUIT),
    { id: 'na-nw', float: CIRCUIT, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[NOTG[0] - 1.1, NOTG[1], 0], [NOTG[0] - 0.6, NOTG[1], 0], [NOTG[0] - 0.6, pn.in1[1], 0], [pn.in1[0], pn.in1[1], 0]], [[NOTG[0] - 0.6, NOTG[1], 0], [NOTG[0] - 0.6, pn.in2[1], 0], [pn.in2[0], pn.in2[1], 0]], [pn.out, [NOTG[0] + 0.9, NOTG[1], 0]]], thick: 0.025, g: 80, from: 1 },
    { id: 'na-np', kind: 'text', text: 'p', pos: [NOTG[0] - 1.3, NOTG[1], 0.15], height: 0.3, material: 'gold', channel: 3, g: 20, from: 1 },
    { id: 'na-no', kind: 'text', text: '¬p', pos: [NOTG[0] + 1.22, NOTG[1], 0.15], height: 0.3, material: 'gold', channel: 3, g: 30, from: 1 },
    ...afloat([...gate('na-a1', A1, { from: 2 }), ...gate('na-a2', A2, { from: 2 })], CIRCUIT),
    { id: 'na-aw', float: CIRCUIT, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[A1[0] - 0.7, p1.in1[1], 0], p1.in1], [[A1[0] - 0.7, p1.in2[1], 0], p1.in2], [p1.out, [MIDX, A1[1], 0], [MIDX, p2.in1[1], 0], p2.in1], [[MIDX, A1[1], 0], [MIDX, p2.in2[1], 0], p2.in2], [p2.out, [A2[0] + 0.7, A2[1], 0]]], thick: 0.025, g: 100, from: 2 },
    { id: 'na-ap', kind: 'text', text: 'p', pos: [A1[0] - 0.9, p1.in1[1] + 0.12, 0.15], height: 0.24, material: 'gold', channel: 3, g: 20, from: 2 },
    { id: 'na-aq', kind: 'text', text: 'q', pos: [A1[0] - 0.9, p1.in2[1] - 0.12, 0.15], height: 0.24, material: 'gold', channel: 3, g: 20, from: 2 },
    { id: 'na-ao', kind: 'text', text: 'p ∧ q', pos: [A2[0] + 1.25, A2[1], 0.15], height: 0.24, material: 'gold', channel: 3, g: 40, from: 2 },
    ...wordSlate('na-sl', [0.3, 2.05, -0.4], NAND_LINES.map((text, i) => ({ text, alpha: win(l, NAND_T[i] - 0.1, NAND_T[i] + 0.5) })), { lit: litAt(l, NAND_T), ink: 'chalk', h: 0.18 }),
  ];
}, (l, end) => [
  lab('nc', 'a crate of identical gates', [2.35, 0.65, 0.6], { tone: 'dim', size: 'xs', alpha: end(13.2) }),
  lab('nb', 'NAND: dark only when both inputs are lit', [2.35, 0.65, 0.6], { tone: 'gold', size: 'xs', alpha: end(0.8) * win(l, 0.8, 1.4, 12.4, 12.8) }),
  lab('nd', 'real gates have delay and voltage; logic ignores both', [0, -1.75, 0.6], { tone: 'ember', size: 'xs', alpha: end(21.0) }),
]);

// ================================================ valves =================================================================
const V_T0 = 4.6; const V_ROW = 2.4;
const vRow = (l) => (l < V_T0 ? 0 : Math.floor((l - V_T0) / V_ROW) % 4);
/** Valve wheel at c: brass disc, its handle along the pipe (open) or across it (shut). */
function valve(id, c, open) {
  const a = (1 - open) * Math.PI / 2;
  return [
    { id: `${id}w`, kind: 'disc', material: 'brass', channel: 1, pos: [c[0], c[1], c[2] + 0.06], radius: 0.2, thick: 0.08, g: 30 },
    { id: `${id}h`, kind: 'bar', material: 'iron', channel: 1, a: [c[0] - 0.24 * Math.sin(a), c[1] - 0.24 * Math.cos(a), c[2] + 0.14], b: [c[0] + 0.24 * Math.sin(a), c[1] + 0.24 * Math.cos(a), c[2] + 0.14], thick: 0.035, g: 20 },
  ];
}
function basin(id, c, full) {
  return [
    { id: `${id}-bw`, kind: 'bowl', material: 'brass', channel: 1, pos: [c[0], c[1], c[2]], radius: 0.55, depth: 0.32, g: 60 },
    { id: `${id}-wa`, kind: 'water', material: 'water', channel: 2, pos: [c[0], c[1] - 0.08, c[2]], radius: 0.46, ripples: 2, g: 80, alpha: 0.15 + 0.85 * full },
  ];
}
const AND_X = -3.1; const OR_X = -1.1; const TOP = 1.25; const BOT = -0.95;
const MONO_LINES = pad([`monotone: ${V.MONO.map((m) => `${m.mono}/${m.all}`).join(' ')}`, `∧, ∨ build ${V.ANDOR.join(', ')}: all but 2 constants`]);
const PROOF_LINES = pad(['atom: copies its input: monotone', 'A, B monotone ⇒ A ∧ B, A ∨ B too', 'every ∧, ∨ formula: monotone', '¬p: raising p drops it: not monotone']);
const PR_T = [4.6, 6.8, 9.0, 13.4];
const valves = set('va', (l) => {
  const e = V.ROWS2[vRow(l)]; const u = l < V_T0 ? 0 : ease(((l - V_T0) % V_ROW) / 0.5);
  const prevE = V.ROWS2[(vRow(l) + 3) % 4]; const mix = (a, b) => (l < V_T0 ? (b ? 1 : 0) : (a ? 1 : 0) + ((b ? 1 : 0) - (a ? 1 : 0)) * u);
  const pv = mix(prevE.p, e.p); const qv = mix(prevE.q, e.q);
  const andF = mix(prevE.p && prevE.q, e.p && e.q); const orF = mix(prevE.p || prevE.q, e.p || e.q);
  return [
    floor('va-floor'),
    { id: 'va-pipes', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [
      [[AND_X, TOP, 0], [AND_X, BOT + 0.3, 0]],
      [[OR_X - 0.4, TOP, 0], [OR_X - 0.4, BOT + 0.6, 0], [OR_X, BOT + 0.6, 0], [OR_X, BOT + 0.3, 0]], [[OR_X + 0.4, TOP, 0], [OR_X + 0.4, BOT + 0.6, 0], [OR_X, BOT + 0.6, 0]],
    ], thick: 0.07, g: 160 },
    { id: 'va-tanks', kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a3a', pos: [(AND_X + OR_X) / 2, TOP + 0.2, -0.1], size: [3.8, 0.2, 0.4], g: 80 },
    ...[AND_X - 0.75, OR_X + 0.75].map((x, k) => post(`va-tankpost${k}`, [x, TOP + 0.1, -0.1], { over: 0 })),
    ...[AND_X, OR_X].map((x, k) => plinth(`va-bpl${k}`, x, BOT - 0.33, { w: 0.6, d: 0.6 })),
    ...valve('va-ap', [AND_X, 0.65, 0], pv), ...valve('va-aq', [AND_X, -0.05, 0], qv),
    ...valve('va-op', [OR_X - 0.4, 0.3, 0], pv), ...valve('va-oq', [OR_X + 0.4, 0.3, 0], qv),
    ...basin('va-ab', [AND_X, BOT, 0], andF), ...basin('va-ob', [OR_X, BOT, 0], orF),
    { id: 'va-at', kind: 'text', text: 'p ∧ q', pos: [AND_X, BOT - 0.6, 0.3], height: 0.26, material: 'gold', channel: 3, g: 30 },
    { id: 'va-ot', kind: 'text', text: 'p ∨ q', pos: [OR_X, BOT - 0.6, 0.3], height: 0.26, material: 'gold', channel: 3, g: 30 },
    ...[[AND_X, 0.65, 'p'], [AND_X, -0.05, 'q'], [OR_X - 0.4, 0.3, 'p'], [OR_X + 0.4, 0.3, 'q']].map(([x, y, t], k) => ({ id: `va-vl${k}`, kind: 'text', text: t, pos: [x - 0.42, y, 0.2], height: 0.22, material: 'chalk', channel: 3, g: 14 })),
    { id: 'va-row', kind: 'text', text: `p = ${V.TF(e.p)}, q = ${V.TF(e.q)}`, pos: [(AND_X + OR_X) / 2, TOP + 0.7, 0.2], height: 0.24, material: 'chalk', channel: 3, g: 40 },
    ...wordSlate('va-pr', [1.85, 0.95, -0.4], PROOF_LINES.map((text, i) => ({ text, alpha: win(l, PR_T[i] - 0.1, PR_T[i] + 0.5) })), { lit: litAt(l, PR_T), ink: 'chalk', h: 0.15, from: 1 }),
    ...wordSlate('va-mo', [1.85, -0.95, -0.4], MONO_LINES.map((text, i) => ({ text, alpha: win(l, [17.7, 22.3][i], [18.3, 22.9][i]) })), { lit: litAt(l, [17.8, 22.4]), ink: 'chalk', h: 0.15, from: 2 }),
  ];
}, (l, end) => [
  lab('vs', 'a valve lets water through or holds it back', [-0.6, 2.6, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
  lab('vn', 'no valve flows because p is shut', [1.85, 0.05, 0.6], { tone: 'ember', size: 'xs', alpha: end(13.6) }),
]);

export const PLAY = Object.freeze({
  id: 'gf03d1',
  title: 'One gate builds them all, two gates cannot',
  scenes: [
    {
      id: 'dnf', dur: 26, title: 'A wall written as a formula',
      beats: [
        { at: 0.4, say: 'A literal is an atom or its negation.' },
        { at: 4.0, say: 'DNF: an ∨ of ∧s of literals. CNF: an ∧ of ∨s.', concept: 'normal form' },
        { at: 8.0, say: 'For each lit row, the ∧ of literals true on that row only.' },
        { at: 12.4, say: 'Join them by ∨: true exactly on the lit rows.' },
        { at: 16.6, say: `Odd parity of p, q, r: ${V.DNF_COUNT} lit rows, ${V.DNF_COUNT} terms.` },
        { at: 20.8, say: 'Dually, CNF: one ∨ per dark row, false on that row only.' },
      ],
      camera: [cam(0, [0.0, 0.9, 10.2], [0.0, 0.4, 0], 8.2), cam(24.4, [0.2, 0.9, 9.9], [0.1, 0.4, 0], 8.2)],
      shots: [{ at: 0.4, ...first }, step(8.0), step(16.6)],
    },
    {
      id: 'parity', dur: 22, title: 'A term that skips an atom',
      beats: [
        { at: 0.4, say: 'Can parity’s DNF be shorter? Suppose a term omits an atom.' },
        { at: 4.6, say: 'Flip that atom: the term stays true, but the parity changes.' },
        { at: 8.8, say: 'So every term names all n atoms, and lights exactly one row.' },
        { at: 13.0, say: `Half of the 2^n rows are lit: ${V.PARITY_TERMS.join(', ')} terms.` },
        { at: 17.4, say: 'Chained exclusive ors stay short; the normal form explodes.' },
      ],
      camera: [cam(0, [0.0, 0.9, 10.2], [0.0, 0.4, 0], 8.2), cam(20.4, [0.2, 0.9, 9.9], [0.1, 0.4, 0], 8.2)],
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8)],
    },
    {
      id: 'nand', dur: 26, title: 'A crate of NAND gates',
      beats: [
        { at: 0.4, say: 'One gate, NAND: dark only when both inputs are lit.', concept: 'functional completeness' },
        { at: 4.4, say: '¬, ∧ and ∨ build every table: normal forms use only these.' },
        { at: 8.6, say: 'De Morgan removes ∨: A ∨ B is ¬(¬A ∧ ¬B).' },
        { at: 12.8, say: 'Join a gate’s two inputs: p ↑ p is ¬p.' },
        { at: 17.0, say: 'Two gates: (p ↑ q) ↑ (p ↑ q) is p ∧ q.' },
        { at: 20.0, say: 'So NAND builds ¬ and ∧, hence every table.' },
        { at: 23.0, say: `${V.NAND_SAMPLE_OK} formulas rewritten in NAND match on every row.` },
      ],
      camera: [cam(0, [0.0, 0.9, 10.2], [0.0, 0.5, 0], 8.0), cam(24.4, [0.2, 0.9, 9.9], [0.1, 0.5, 0], 8.0)],
      shots: [{ at: 0.4, ...first }, step(12.8), step(17.0)],
    },
    {
      id: 'valves', dur: 27, title: 'One-way valves',
      beats: [
        { at: 0.4, say: 'Monotone: raising an input from F to T never lowers the output.', concept: 'monotone function' },
        { at: 4.6, say: 'An atom is monotone; ∧ and ∨ of monotone parts stay monotone.' },
        { at: 9.0, say: 'So every ∧, ∨ formula is monotone, by structural induction.' },
        { at: 13.4, say: '¬p is not: raising p lowers it. Water never flows backwards.' },
        { at: 17.8, say: `Monotone: ${V.MONO.map((m) => `${m.mono} of ${m.all.toLocaleString('en-US')}`).join(', ')}.` },
        { at: 22.4, say: '∧ and ∨ build all of these except the two constants.' },
      ],
      camera: [cam(0, [-0.3, 0.9, 10.4], [-0.3, 0.4, 0], 8.4), cam(25.4, [-0.1, 0.9, 10.1], [-0.2, 0.4, 0], 8.4)],
      shots: [{ at: 0.4, ...first }, step(4.6), step(17.8)],
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard logic in our own words: normal forms, functional completeness and monotone functions; on Wikipedia, Functional completeness and NAND logic (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Functional_completeness',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every value is computed by js/core/gebf/normal.js and gf03-cinema.js; the crate, gates and valves are our pictures.',
});

export const ANCHORS = Object.freeze({ domain: 'Workshop floor', anchors: Object.freeze([
  Object.freeze({ noun: 'gate', shares: 'one fixed rule turning two inputs into one output' }),
  Object.freeze({ noun: 'cistern', shares: 'a store of water that only flows downhill' }),
]) });

export const CAST = Object.freeze([
  part('a normal form', 'lamp', 'glass', 'dnf',
    'one ∧ of literals per lit row, joined by ∨; one ∨ per dark row, joined by ∧', 'a wall of boards, each lit lamp one term of the formula',
    'gf03d1.dnf', 'Lamps sit side by side, but a DNF may need exponentially many: the wall grows faster than any formula worth writing.'),
  part('why parity needs every term', 'glow', 'light', 'parity',
    'a term that omits an atom is true on two rows of opposite parity', 'light only round the boards odd parity lights; a rust bar under the wrong one',
    'gf03d1.parity', 'Light spreads to its neighbours, while a term lights its rows exactly and nothing between them.'),
  part('functional completeness', 'gate', 'brass', 'nand',
    'p ↑ p is ¬p, and (p ↑ q) ↑ (p ↑ q) is p ∧ q', 'identical brass gates lifted from a crate and wired together',
    'gf03d1.gates', 'Real gates have delay, voltage and a limited fan-out; a NAND formula has none of them.'),
  part('monotone functions', 'valve', 'brass', 'valves',
    'raising an input never lowers the value of an ∧, ∨ formula', 'valves in series for ∧, in parallel for ∨: opening one never stops the water',
    'gf03d1.valves', 'Water also has pressure and leaks, and real valves can be half open; truth values have only two settings.'),
  part('the output of a monotone circuit', 'cistern', 'water', 'valves',
    'the value of the formula on the row the valves are set to', 'water standing in the basin under the pipes',
    'gf03d1.valves', 'Water takes time to drain away when a valve shuts, but the value changes at once.'),
]);

export const SETS = Object.freeze({ dnf, parity, nand, valves });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { FLOOR_Y, lamp };
