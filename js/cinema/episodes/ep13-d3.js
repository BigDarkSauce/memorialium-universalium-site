/**
 * Episode 13, deep dive 3: "From serial number to G" (plan s4.dv24; chapter XIV, arithmoquining, G's uncle, the readings
 * of G, the table that maps the quined liar onto G). A printer's bench: a brass die carved with a=S0 has a serial plate
 * that is no label but the formula's own number in a three-digit code of ours; set as a numeral into the die's blank it
 * runs for hundreds of thousands of kilometres and prints a falsity (its negation prints a truth). Rows of formulas
 * against columns of numbers show arithmoquining as the diagonal of substitution. The uncle die, pressed with its own
 * serial u, prints G, whose number a counter finds to be the arithmoquinification of u. Three slates read G down to
 * "G is not a theorem", beside the tenth power of 2. Two cabinets pair the liar with G row by row; one rod glows.
 * Every number on screen is computed (js/core/geb/incompleteness-cinema.js), and the proofs below check it.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { godel } from '../../core/geb/index.js';
import {
  codeOf, group3, aqFormula, aqOfNumber, substitute, tokens, sameRuns, sayRuns, ownNumeralLength, UNCLE, UNCLE_HEAD,
  readings, tableOf, godelWorlds, liarWorlds,
} from '../../core/geb/incompleteness-cinema.js';
import { makeDive, P, every, at, fade, span, textWidth } from './ep13-kit.js';
import { iron, down, legs, phonedPlay } from './ep13-stand-g.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_BRANCH = 'branches grow in curves';

// ---- the numbers the film shows (computed) -------------------------------------------------------------------------
const AQ0 = aqFormula('a=S0'); const AQN = aqFormula('~a=S0');
const G0 = group3(String(AQ0.g));
const PRIME_CODE = godel.encode([...'a=S0'], godel.TNT_CODES);
/** At one millimetre an S, the numeral for a=S0's number, in kilometres, and against the Moon's mean distance (384 400 km). */
export const KM = AQ0.g / 1000000n; export const MOON = Number(KM) / 384400;
const U = BigInt(codeOf(UNCLE)); const U_DIGITS = String(U).length; const U_HEAD = group3(codeOf(UNCLE_HEAD));
const G_RUNS = substitute(tokens(UNCLE), U);

/** Formulas of one free variable (24): the film's rows and the serial proof's cases. */
export const FORMULAS = Object.freeze([0, 1, 2, 3].flatMap((k) => { const s = 'S'.repeat(k); return [`a=${s}0`, `~a=${s}0`, `Sa=${s}S0`, `∃a':a=${s}Sa'`, `<a=${s}0∨a=S${s}0>`, `~(a+${s}0)=0`]; }));
/** Shortened uncles (24): the abbreviations kept as words of different lengths. */
export const UNCLES = Object.freeze(['PROOF-PAIR', 'PAIR', 'TNT-PROOF-PAIR', 'P', 'PP', 'PROOFPAIR'].flatMap((pp) => ['AQ', 'ARITHMOQUINE', 'Q', 'SUBST'].map((aq) => `~∃a:∃a':<${pp}{a,a'}∧${aq}{a'',a'}>`)));
/** Relations "a proves the formula numbered b" on the model 0..1030 (24, deterministic) for the readings. */
const RELATIONS = Array.from({ length: 24 }, (_, s) => { const t = tableOf(1, 64, s + 3)[0]; const m = 7 + (s % 9); return (a, b) => (s % 4 === 0 && b === 1024 ? a === 5 * s : t[(a * 31 + b * 17) % 64] === 1 && (a + b) % m === 0); });

let AGREE = null;
/** Whether the three readings agree, relation by relation (computed once: a million pairs each). */
export const readingsAgree = () => (AGREE ??= RELATIONS.map((rel) => new Set(readings(rel, 2 ** 10, 1030)).size === 1));

const ROWS = Object.freeze([
  ['falsehood', 'no proof'], ['quotation', 'Gödel number'], ['a subject first', 'a term put in'], ['a quoted phrase first', 'a number put in'],
  ['quining', 'arithmoquining'], ['the liar\'s predicate', 'the uncle'], ['its quotation', 'u'], ['the quined sentence', 'G'],
]);

// ---- the sets ----------------------------------------------------------------------------------------------------
const BENCH = { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.15, -0.2], size: [9, 0.3, 2.6], n: 900, k: 0.5 };
const DIE = [-2.0, 0.35, 0];
const BENCH_TOP = -2.0;
const dieBody = (w, h, y) => ({ id: 'die', kind: 'slab', material: 'gold', pos: [DIE[0], DIE[1] + y, 0], size: [w, h, 0.5], n: 800 });
const die = (txt, plate, { w = 2.6, h = 1.0, y = 0 } = {}) => [
  dieBody(w, h, y),
  { id: 'dietext', kind: 'text', text: txt, pos: [DIE[0], DIE[1] + y, 0.4], height: 0.62, material: 'rust', channel: 3 },
  { id: 'handle', kind: 'bar', material: 'root', a: [DIE[0], DIE[1] + y + h / 2, 0], b: [DIE[0], DIE[1] + y + h / 2 + 1.1, 0], thick: 0.12 },
  { id: 'plate', kind: 'slab', material: 'stone', pos: [DIE[0], DIE[1] + y + h / 2 + 1.35, 0.05], size: [textWidth(plate, 0.28) + 0.6, 0.5, 0.1], n: 500, k: 0.5 },
  { id: 'platetext', kind: 'text', text: plate, pos: [DIE[0], DIE[1] + y + h / 2 + 1.35, 0.24], height: 0.28, material: 'gold', channel: 3 },
  ...legs('serial-die', dieBody(w, h, y), { back: true, floorY: BENCH_TOP }),
];
/** The numeral as a row of brass S, leaving the die's blank and winding off into the dark; it starts just past the die's right
 * face (DIE[0] + 1.5), so its first letters stand clear of the gold block instead of inside it. */
const chainAt = (k, count = 18) => { const u = k / (count - 1); const a = u * Math.PI * 4; return [DIE[0] + 1.5 + 4.8 * u + 0.5 * Math.sin(a) * u, DIE[1] - 0.2 + 1.6 * u * u + 0.35 * Math.cos(a) * u, -0.2 - 10 * u * u]; };
const chain = Array.from({ length: 18 }, (_, k) => ({ id: `S${k}`, kind: 'text', text: 'S', pos: chainAt(k), height: 0.5 * (1 - 0.6 * (k / 17)), material: 'brass', channel: 3, n: 50 }));
const SHEET = [2.3, 0.1, -0.2];
const sheet = (lines, { w = 4.2, h = 2.6, hgt = 0.36, pos = SHEET } = {}) => [
  { id: 'sheet', kind: 'slab', material: 'stone', channel: 1, pos, size: [w, h, 0.08], n: 700, k: 0.45 },
  ...lines.map((t, i) => ({ id: `line${i}`, kind: 'text', text: t, pos: [pos[0], pos[1] + ((lines.length - 1) / 2 - i) * hgt * 1.6, pos[2] + 0.16], height: hgt, material: 'gold', channel: 3, n: Math.min(900, t.length * 40) })),
  ...legs('serial-sheet', { channel: 1, pos, size: [w, h, 0.08] }, { floorY: BENCH_TOP }),
];

// the diagonal: rows of formulas, columns of their numbers; a cell is "row with column's numeral"; the diagonal is AQ
const DROWS = ['a=S0', '~a=S0', 'Sa=SS0', "∃a':a=Sa'", 'a=SS0'];
const CELL = [1.25, 0.62]; const GX = (c) => -0.9 + c * CELL[0]; const GY = (r) => 1.5 - r * CELL[1];
const gridSet = [
  { id: 'grid', kind: 'grid', material: 'brass', xs: Array.from({ length: 6 }, (_, c) => GX(c) - CELL[0] / 2), ys: Array.from({ length: 6 }, (_, r) => GY(r) + CELL[1] / 2), z: 0, thick: 0.025, n: 900 },
  ...DROWS.map((f, r) => ({ id: `rh${r}`, kind: 'text', text: f, pos: [GX(0) - 1.0, GY(r), 0.05], height: 0.3, align: 'right', material: 'chalk', channel: 3, n: 280 })),
  ...DROWS.map((f, c) => ({ id: `ch${c}`, kind: 'text', text: `n${c + 1}`, pos: [GX(c), GY(0) + 0.62, 0.05], height: 0.3, material: 'chalk', channel: 3, n: 100 })),
  { id: 'diag', kind: 'spheres', material: 'gold', points: DROWS.map((_, i) => [GX(i), GY(i), 0.12]), radius: 0.17, n: 400, channel: 1 },
  { id: 'dust', kind: 'grains', material: 'ash', n: 500, k: 0.18, pts: (j, g) => [GX(Math.floor(g(70) * 5)) + (g(71) - 0.5) * 1.1, GY(Math.floor(g(72) * 5)) + (g(73) - 0.5) * 0.5, 0.02] },
  ...[0, 5].map((c, k) => down(`diagonal-grid-post${k}`, [GX(c) - CELL[0] / 2, GY(5) + CELL[1] / 2, 0], {})),
  iron('diagonal-beads-wire', [GX(0), GY(0), 0.06], [GX(4), GY(4), 0.06], { channel: 1 }, { thick: 0.018 }),
];
const twinSet = [
  ...[['quotation', 'Gödel number'], ['preceding', 'substituting'], ['a copy', 'a number']].flatMap(([l, r], i) => [
    { id: `bl${i}`, kind: 'slab', material: 'stone', pos: [-2.2, 1.15 - i * 0.85, 0], size: [3.4, 0.66, 0.2], n: 300, k: 0.4 },
    { id: `br${i}`, kind: 'slab', material: 'stone', pos: [2.2, 1.15 - i * 0.85, 0], size: [3.4, 0.66, 0.2], n: 300, k: 0.4 },
    { id: `tl${i}`, kind: 'text', text: l, pos: [-2.2, 1.15 - i * 0.85, 0.26], height: 0.36, font: 'serif', material: 'chalk', channel: 3, n: 300 },
    { id: `tr${i}`, kind: 'text', text: r, pos: [2.2, 1.15 - i * 0.85, 0.26], height: 0.36, font: 'serif', material: 'gold', channel: 3, n: 300 },
    { id: `rod${i}`, kind: 'bar', material: 'brass', a: [-0.5, 1.15 - i * 0.85, 0.1], b: [0.5, 1.15 - i * 0.85, 0.1], thick: 0.04, n: 60 },
  ]),
  ...[-2.2, 2.2].flatMap((x, k) => legs(`diagonal-twins${k}`, { pos: [x, 1.15, 0], size: [3.4, 0.66, 0.2] }, { back: true })),
];

// the uncle die, its serial u, the press and the counter
const UNC_LINES = ["~∃a:∃a':<PROOF-PAIR{a,a'}", "∧AQ{a″,a'}>"];
const uncleDie = (pressed) => [
  { id: 'die', kind: 'slab', material: 'gold', pos: [-1.2, 1.25, 0], size: [textWidth(UNC_LINES[0], 0.4) + 0.5, 1.4, 0.45], n: 900, live: pressed ? (l) => ({ pos: [-1.2, 1.25 - 0.22 * pulse(l), 0] }) : undefined },
  ...UNC_LINES.map((t, i) => ({ id: `ut${i}`, kind: 'text', text: t, pos: [-1.2, 1.5 - i * 0.5, 0.36], height: 0.4, material: 'rust', channel: 3, n: 700, live: pressed ? (l) => ({ pos: [-1.2, 1.5 - i * 0.5 - 0.22 * pulse(l), 0.36] }) : undefined })),
  { id: 'plate', kind: 'slab', material: 'stone', pos: [-1.2, 2.55, 0.05], size: [textWidth(`u = ${U_HEAD} …`, 0.26) + 0.9, 0.48, 0.1], n: 500, k: 0.5, live: pressed ? (l) => ({ pos: [-1.2, 2.55 - 0.22 * pulse(l), 0.05] }) : undefined },
  { id: 'platetext', kind: 'text', text: `u = ${U_HEAD} …`, pos: [-1.2, 2.55, 0.24], height: 0.26, material: 'gold', channel: 3, n: 700, live: pressed ? (l) => ({ pos: [-1.2, 2.55 - 0.22 * pulse(l), 0.24] }) : undefined },
  ...uncleStand(pressed),
];
const pulse = (l) => Math.max(0, Math.sin(Math.PI * span(l, 3.0, 5.0)));
const UNC_W = textWidth(UNC_LINES[0], 0.4) + 0.5;
const uncleStand = (pressed) => {
  const ride = (a, b) => (pressed ? { live: (l) => ({ a: [a[0], a[1] - 0.22 * pulse(l), a[2]], ...(b ? { b: [b[0], b[1] - 0.22 * pulse(l), b[2]] } : {}) }) } : {});
  const ls = legs('uncle-die', { pos: [-1.2, 1.25, 0], size: [UNC_W, 1.4, 0.45] }, { back: true, floorY: BENCH_TOP });
  const stem = [[-1.2, 1.95, 0], [-1.2, 2.31, 0.05]];
  return [...ls.map((r) => ({ ...r, ...ride(r.a) })), iron('uncle-plate-stem', stem[0], stem[1], {}, { thick: 0.03, ...ride(stem[0], stem[1]) })];
};
const uncleSheet = [
  { id: 'sheet', kind: 'slab', material: 'stone', channel: 1, pos: [-1.2, -0.75, -0.1], size: [5.6, 1.6, 0.08], n: 700, k: 0.45 },
  { id: 'g', kind: 'text', text: 'G', pos: [-3.3, -0.75, 0.1], height: 1.0, font: 'serif', material: 'gold', channel: 3, n: 400 },
  { id: 'gl1', kind: 'text', text: "~∃a:∃a':<PROOF-PAIR{a,a'}", pos: [-0.6, -0.5, 0.1], height: 0.3, material: 'gold', channel: 3, n: 500 },
  { id: 'gl2', kind: 'text', text: "∧AQ{SSS…S0,a'}>", pos: [-0.6, -1.0, 0.1], height: 0.3, material: 'gold', channel: 3, n: 400 },
  { id: 'mirror', kind: 'slab', material: 'glass', pos: [-1.2, -0.75, -0.5], size: [6.4, 2.2, 0.06], n: 500, k: 0.25 },
  { id: 'gearA', kind: 'gear', material: 'brass', pos: [3.0, -0.5, 0], radius: 0.75, teeth: 14, thick: 0.25, n: 500, live: (l) => ({ angle: 0.9 * l }) },
  { id: 'gearB', kind: 'gear', material: 'brass', pos: [3.0 + 1.32, -0.5 + 0.55, 0], radius: 0.55, teeth: 10, thick: 0.25, n: 400, live: (l) => ({ angle: -0.9 * l * (14 / 10) + 0.3 }) },
  ...legs('uncle-sheet', { channel: 1, pos: [-1.2, -0.75, -0.1], size: [5.6, 1.6, 0.08] }, { floorY: BENCH_TOP }),
  down('uncle-gearA-post', [3.0, -0.5, -0.15], {}, { floorY: BENCH_TOP, thick: 0.03 }),
  down('uncle-gearB-post', [3.0 + 1.32, -0.5 + 0.55, -0.15], {}, { floorY: BENCH_TOP, thick: 0.03 }),
];

// the readings: three slates of G, three of the tenth-power example; the family: uncle, one step, G
const slate = (id, x, y, text, mat = 'stone') => [
  { id, kind: 'slab', material: mat, channel: 1, pos: [x, y, 0], size: [4.5, 0.82, 0.12], n: 450, k: 0.45 },
  { id: `${id}t`, kind: 'text', text, pos: [x, y, 0.2], height: 0.27, font: 'serif', material: 'gold', channel: 3, n: Math.min(700, text.length * 18) },
];
const readSet = [
  ...slate('s1', -2.4, 1.7, 'no a, a′: proof-pair(a, a′), a′ = AQ(u)'),
  ...slate('s2', -2.4, 0.45, 'no a: proof-pair(a, AQ(u))'),
  ...slate('s3', -2.4, -0.8, 'G is not a theorem of TNT'),
  ...slate('t1', 2.6, 1.7, 'no a, a′: T-pair(a, a′), a′ = 2¹⁰', 'chalk'),
  ...slate('t2', 2.6, 0.45, 'no a: T-pair(a, 1024)', 'chalk'),
  ...slate('t3', 2.6, -0.8, '1024 lacks the T property', 'chalk'),
  { id: 'arrows', kind: 'tubes', material: 'brass', paths: [[[-2.4, 1.25, 0.1], [-2.4, 0.9, 0.1]], [[-2.4, 0, 0.1], [-2.4, -0.35, 0.1]], [[2.6, 1.25, 0.1], [2.6, 0.9, 0.1]], [[2.6, 0, 0.1], [2.6, -0.35, 0.1]]], thick: 0.05, n: 300 },
  ...[-2.4, 2.6].flatMap((x, k) => legs(`reading-slates${k}`, { channel: 1, pos: [x, -0.8, 0], size: [4.5, 0.82, 0.12] })),
];
const familySet = [
  { id: 'tree', kind: 'tubes', smooth: SMOOTH_BRANCH, material: 'root', paths: [[[0, -2.0, 0], [0, -0.9, 0.1], [-1.6, 0.2, 0], [-2.4, 0.5, 0]], [[0, -0.9, 0.1], [1.6, 0.2, 0], [2.4, 0.5, 0]]], thick: 0.09, n: 900 },
  { id: 'nu', kind: 'disc', material: 'stone', pos: [-2.4, 1.35, 0], radius: 0.75, thick: 0.18, n: 500 },
  { id: 'nut', kind: 'text', text: 'uncle', pos: [-2.4, 1.35, 0.18], height: 0.34, font: 'serif', material: 'chalk', channel: 3, n: 300 },
  { id: 'ng', kind: 'disc', material: 'stone', pos: [2.4, 1.35, 0], radius: 0.75, thick: 0.18, n: 500 },
  { id: 'ngt', kind: 'text', text: 'G', pos: [2.4, 1.35, 0.18], height: 0.7, font: 'serif', material: 'gold', channel: 3, n: 250 },
  { id: 'step', kind: 'tubes', material: 'brass', paths: [[[-1.6, 1.55, 0.16], [0, 1.85, 0.16], [1.6, 1.55, 0.16]]], thick: 0.05, n: 300 },
];

// the cabinets: drawers of words on the left, of numbers on the right, joined by brass rods; the first rod glows
const RY = (i) => 2.35 - i * 0.66; const CX = 2.15; const DW = 2.9; const EDGE = [CX - DW / 2 - 0.1, CX + DW / 2 + 0.1];
const frame = (sgn) => { const [i0, o0] = EDGE.map((x) => sgn * x); return [[[i0, 2.75, -0.2], [i0, -2.6, -0.2]], [[o0, 2.75, -0.2], [o0, -2.6, -0.2]], [[i0, 2.75, -0.2], [o0, 2.75, -0.2]], [[i0, -2.6, -0.2], [o0, -2.6, -0.2]]]; };
const cabinetSet = [
  { id: 'frameL', kind: 'tubes', material: 'root', paths: frame(-1), thick: 0.08, n: 500 },
  { id: 'frameR', kind: 'tubes', material: 'root', paths: frame(1), thick: 0.08, n: 500 },
  ...ROWS.flatMap(([l, r], i) => [
    { id: `dl${i}`, kind: 'slab', material: 'stone', pos: [-CX, RY(i), 0], size: [DW, 0.56, 0.25], n: 220, k: 0.45 },
    { id: `dr${i}`, kind: 'slab', material: 'stone', pos: [CX, RY(i), 0], size: [DW, 0.56, 0.25], n: 220, k: 0.45 },
    { id: `wl${i}`, kind: 'text', text: l, pos: [-CX, RY(i), 0.28], height: 0.28, font: 'serif', material: 'chalk', channel: 3, n: 220 },
    { id: `wr${i}`, kind: 'text', text: r, pos: [CX, RY(i), 0.28], height: 0.28, font: 'serif', material: 'gold', channel: 3, n: 220 },
    { id: `rod${i}`, kind: 'bar', material: 'brass', a: [-(CX - DW / 2), RY(i), 0.05], b: [CX - DW / 2, RY(i), 0.05], thick: i === 0 ? 0.06 : 0.035, n: 60, ...(i === 0 ? { tint: '#ff7438' } : {}) },
  ]),
];

const SETS = {
  dust: [],
  'serial:die': [BENCH, ...die('a=S0', G0)],
  'serial:chain': [BENCH, ...die('a=S0', G0), ...chain],
  'serial:sheet': [BENCH, ...die('a=S0', G0), ...sheet(['SSS…S0=S0', `${G0} S's`])],
  'serial:neg': [BENCH, ...die('~a=S0', group3(String(AQN.g))), ...sheet(['~SSS…S0=S0', `${group3(String(AQN.g))} S's`])],
  'diag:grid': gridSet,
  'diag:twins': twinSet,
  'uncle:die': [BENCH, ...uncleDie(false)],
  'uncle:press': [BENCH, ...uncleDie(true), ...uncleSheet],
  'read:slates': readSet,
  'read:family': familySet,
  'cab:rows': cabinetSet,
};

// ---- the screenplay ------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  serial: [[0, [0.02, 1.61, 0.01], 8], [6.4, [-0.94, 0.07, 0.06], 6.42], [11.4, [1.49, 1.38, -2.03], 4.25], [20.8, [0.72, -0.03, -1.06], 9.25], [26.6, [0.58, 0.05, -0.23], 9.25]],
  diagonal: [[0, [0.44, 1.76, 0.01], 8.8], [6.4, [0.48, 0.24, 0.03], 8.8], [17.8, [-0.03, -0.23, 0], 8.5]],
  uncle: [[0, [-0.98, 2.44, -0.02], 8], [6.6, [-1.27, 0.58, -0.02], 8], [11.8, [-0.47, 0.25, 0.03], 9.25], [18.4, [0.6, 0.15, 0.03], 11.2]],
  reading: [[0, [0.1, 0.07, -0.4], 10.6], [16.6, [-0.11, 0.07, -0.02], 10], [23.2, [-0.09, 0.1, -0.01], 9.16], [26.4, [-0.03, 0.1, 0], 8.14]],
  cabinets: [[0, [0.02, 1.13, -0.07], 7.99], [6, [-0.08, 0.06, 0.04], 7.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d3',
  title: 'From serial number to G',
  scenes: [
    {
      id: 'serial', dur: 30, title: 'A die and its own serial',
      beats: [
        { at: 0.5, say: 'A brass die carved a=S0: the a is a blank, a free variable.' },
        { at: 5.6, say: 'Its serial is no label. It is the formula\'s own number.' },
        { at: 10.6, say: 'Set that number into the blank as a numeral: S after S.' },
        { at: 15.2, say: 'At a millimetre an S, that row runs 320 302 kilometres.' },
        { at: 19.8, say: 'The print claims 320 302 301 300 equals 1. False.', concept: 'arithmoquining' },
        { at: 25.0, say: 'Arithmoquine ~a=S0 instead, and the print is true.' },
      ],
      camera: [at(0, [0.5, 1.6, 12], [0.5, 0.4, 0], 8.8), at(9, [-0.6, 1.0, 8.6], [-1.0, 0.8, 0], 6.4), at(14, [0.6, 1.4, 9.6], [0.6, 0.3, -2], 9), at(30, [1.0, 0.6, 9.8], [0.6, 0.2, 0], 8.8)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'serial:die', dur: 4.0, lift: 1.0, stagger: 0.6 }, { at: 10.4, key: 'serial:chain', dur: 2.4, lift: 0.4, stagger: 0.3 }, { at: 18.4, key: 'serial:sheet', dur: 1.8, lift: 0.3, stagger: 0.3 }, { at: 24.4, key: 'serial:neg', dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'diagonal', dur: 28, title: 'One number in two roles',
      beats: [
        { at: 0.4, say: 'Arithmoquining is substitution, SUB(a″, a″, a′), with one number used twice.' },
        { at: 5.6, say: 'Once as the formula\'s number, once as the numeral put in.' },
        { at: 10.4, say: 'Rows of formulas, columns of numbers: it walks the diagonal, as Cantor did.' },
        { at: 15.6, say: 'Quotation becomes a number; putting a subject first becomes substitution.' },
        { at: 21.0, say: 'No formula holds its own numeral, so G must sneak up from behind.' },
      ],
      camera: [at(2.5, [0, 0.8, 11], [0.4, 0.6, 0], 8.8), at(13, [0.6, 0.6, 9.6], [0.4, 0.5, 0], 8.8), at(15, [0, 0.5, 10.4], [0, 0.4, 0], 8.5), at(28, [-0.4, 0.8, 10], [0, 0.4, 0], 8.5)],
      shots: [{ at: 0.3, key: 'diag:grid', dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 14.8, key: 'diag:twins', dur: 2.4, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'uncle', dur: 30, title: 'The uncle pressed with u',
      beats: [
        { at: 0.4, say: 'Quine a phrase about quining; so arithmoquine a formula about arithmoquining.' },
        { at: 5.8, say: 'The uncle: no a is a proof-pair with AQ of a″.' },
        { at: 11.0, say: 'Its number is u. Its first digits read straight off its symbols.' },
        { at: 16.2, say: 'Press the uncle with u\'s own numeral in place of a″: G.', concept: 'the Gödel sentence' },
        { at: 21.4, say: 'So G\'s number is, by that very step, the arithmoquinification of u.' },
        { at: 26.4, say: 'No free variable is left: G is a closed sentence.' },
      ],
      camera: [at(2.5, [0, 1.4, 12], [-0.9, 1.4, 0], 7.4), at(12, [-0.8, 1.8, 9], [-1.2, 1.8, 0], 7.4), at(16, [0.4, 0.8, 11.2], [0.3, 0.4, 0], 10), at(30, [0.8, 0.6, 10.8], [0.3, 0.2, 0], 10)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.3, key: 'uncle:die', dur: 4.0, lift: 1.0, stagger: 0.5 }, { at: 15.6, key: 'uncle:press', dur: 2.2, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'reading', dur: 30, title: 'Reading G in three steps',
      beats: [
        { at: 0.4, say: 'Literally: no a and a′ with a proof-pair, a′ being AQ(u).' },
        { at: 5.6, say: 'Such an a′ surely exists, so the doubt falls on a alone.' },
        { at: 10.6, say: 'No proof-pair ends in AQ(u): that formula is no theorem. It is G.' },
        { at: 15.8, say: 'The same device on the right: 1024 described as the tenth power of 2.' },
        { at: 21.0, say: 'G is made from its uncle by one step. Hence the name.' },
        { at: 25.6, say: 'And TNT "says uncle": it gives in, and cannot decide G.' },
      ],
      camera: [at(2.5, [-1.4, 0.8, 9.6], [-2.4, 0.5, 0], 5.6), at(14, [-1.0, 0.4, 10], [-2.4, 0.4, 0], 5.6), at(17, [0.4, 0.6, 11.4], [0.1, 0.4, 0], 10), at(20.4, [0.2, 0.6, 11], [0, 0.3, 0], 9.6), at(30, [0, 0.4, 10.2], [0, 0.2, 0], 8)],
      shots: [{ at: 0.3, key: 'read:slates', dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 20.6, key: 'read:family', dur: 2.0, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'cabinets', dur: 30, title: 'Two cabinets',
      beats: [
        { at: 0.4, say: 'Lay the quined liar beside G, drawer by drawer.' },
        { at: 5.2, say: 'Quotation pairs with Gödel number, quining with arithmoquining.' },
        { at: 10.2, say: 'The liar\'s predicate pairs with the uncle, its quotation with u.' },
        { at: 15.2, say: 'One rod is changed on purpose: falsehood becomes having no proof.' },
        { at: 20.6, say: 'So the liar fits no value, while G is true and unproved.' },
        { at: 25.6, say: 'Programs for formulas, running forever for no proof: Turing\'s version.' },
      ],
      camera: [at(2.5, [0, 1.0, 12.5], [0, 0.0, 0], 8), at(7, [0.2, 0.3, 10.4], [0, 0.0, 0], 7.8), at(12, [0.2, -0.4, 7.6], [0, -0.6, 0], 7.8), at(16, [0, 0.8, 10.4], [0, 0.2, 0], 7.8), at(22, [0, 1.0, 11.6], [0, 0.3, 0], 8), at(30, [0.6, 0.6, 12], [0, 0, 0], 8)],
      shots: [{ at: 0.3, key: 'cab:rows', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
  ],
}, PHONE));

// ---- labels: the computed numbers, pinned to their things ------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'serial') {
    L('code', 'our code: three digits a symbol\na 320 · = 302 · S 301 · 0 300', [DIE[0], DIE[1] - 1.25, 0.4], { tone: 'dim', size: 'sm', lang: 'zxx', alpha: fade(local, 6.0, 6.8, 10.2, 10.8) });
    L('prime', `the episode's prime-power code gives ${group3(String(PRIME_CODE))}: any fixed code works`, [0.9, 2.6, 0], { tone: 'dim', size: 'sm', alpha: fade(local, 7.0, 7.8, 10.2, 10.8) });
    L('free', 'no free variable, no blank to fill', [DIE[0], DIE[1] - 1.0, 0.4], { tone: 'dim', size: 'sm', alpha: fade(local, 1.6, 2.4, 5.2, 5.8) });
    L('km', `${group3(String(KM))} km at 1 mm an S\n${MOON.toFixed(2)} of the way to the Moon`, [1.6, 1.9, -1], { tone: 'light', alpha: fade(local, 15.6, 16.4, 18.2, 18.6) });
    L('num', `the print's number:\n${sayRuns(AQ0.runs).replace(' · ', ',\nthen ')}`, [SHEET[0], SHEET[1] - 1.75, 0], { tone: 'light', lang: 'zxx', alpha: fade(local, 20.4, 21.2, 24.2, 24.6) });
    L('says', `says ${AQ0.says}: ${AQ0.value ? 'true' : 'false'}`, [SHEET[0], SHEET[1] + 1.75, 0], { tone: AQ0.value ? 'gold' : 'ember', alpha: fade(local, 21.0, 21.8, 24.2, 24.6) });
    L('neg', `says ${AQN.says}: ${AQN.value ? 'true' : 'false'}`, [SHEET[0], SHEET[1] + 1.75, 0], { tone: AQN.value ? 'gold' : 'ember', alpha: end(26.0, 26.8) });
    L('brk', 'unlike a serial, this number is computed from the die\'s own symbols', [0, -2.85, 0.6], { tone: 'dim', size: 'sm', alpha: end(27.0, 27.8) });
  }
  if (scene.id === 'diagonal') {
    L('cell', 'cell: the row\'s formula with the column\'s numeral', [GX(2), GY(4) - 0.72, 0.2], { tone: 'dim', size: 'sm', alpha: fade(local, 6.0, 6.8, 14.0, 14.6) });
    L('diag', 'the diagonal: each formula with its own number', [GX(4) + 0.8, GY(4) - 0.3, 0.2], { tone: 'gold', alpha: fade(local, 10.8, 11.6, 14.0, 14.6) });
    L('nk', 'nk = the number of row k', [GX(2), GY(0) + 1.15, 0.2], { tone: 'dim', size: 'sm', alpha: fade(local, 4.0, 4.8, 14.0, 14.6) });
    L('pr', 'bounded loops compute it: primitive recursive, so TNT can say it', [0, -2.15, 0.2], { tone: 'dim', size: 'sm', alpha: fade(local, 12.4, 13.2, 14.0, 14.6) });
    L('ql', 'quining', [-2.2, 2.15, 0.2], { tone: 'light', alpha: end(16.0, 16.8) });
    L('qr', 'arithmoquining', [2.2, 2.15, 0.2], { tone: 'light', alpha: end(16.0, 16.8) });
    const f = FORMULAS[0];
    L('own', `a=S0 has 4 symbols; its own numeral would need ${group3(String(ownNumeralLength(f)))}`, [0, -1.75, 0.3], { tone: 'gold', alpha: end(21.6, 22.4) });
  }
  if (scene.id === 'uncle') {
    L('head', `head of u, read off "${UNCLE_HEAD}"`, [-1.2, 3.25, 0], { tone: 'dim', size: 'sm', alpha: fade(local, 11.4, 12.2, 15.4, 15.8) });
    L('digits', `shortened u: ${U_DIGITS} digits\nthe full u spells out PROOF-PAIR and AQ:\nfar longer, the same head`, [-1.2, -0.5, 0.4], { tone: 'light', alpha: fade(local, 12.4, 13.2, 15.4, 15.8) });
    L('atoms', `u S's: about 10^${U_DIGITS - 1} symbols;\nthe visible universe holds about 10^80 atoms`, [-1.2, -2.0, 0.3], { tone: 'dim', size: 'sm', alpha: fade(local, 18.0, 18.8, scene.dur - 0.8, scene.dur) });
    L('count', `counter: G's number = AQ(u) ${sameRuns(G_RUNS, aqOfNumber(U)) ? '✓' : '✗'}\n${sayRuns(G_RUNS).slice(0, 34)} …`, [3.4, 0.9, 0.3], { tone: 'gold', alpha: end(21.8, 22.6) });
    L('closed', 'free variables left: 0', [3.4, -1.45, 0.3], { tone: 'light', alpha: end(26.8, 27.6) });
    L('brk', 'a die touches its paper;\nG reaches itself only through what its numbers code', [-1.2, -2.0, 0.3], { tone: 'dim', size: 'sm', alpha: fade(local, 4.0, 4.8, 9.4, 10.0) });
  }
  if (scene.id === 'reading') {
    L('agree', `the three readings agree\non all ${RELATIONS.length} sample relations ${readingsAgree().every(Boolean) ? '✓' : '✗'}`, [-2.4, -1.75, 0.2], { tone: 'gold', alpha: fade(local, 12.0, 12.8, 20.0, 20.4) });
    L('pair', 'G', [-4.95, 0.45, 0.2], { tone: 'gold', size: 'lg', lang: undefined, alpha: fade(local, 3.0, 3.8, 20.0, 20.4) });
    L('pun', '"say uncle": give in', [0, -2.15, 0.2], { tone: 'ember', alpha: end(25.8, 26.6) });
    L('one', 'arithmoquining', [0, 2.3, 0.2], { tone: 'light', alpha: end(21.4, 22.2) });
    L('bc', 'the Tortoise\'s "uncle\'s birthday" in Birthday Cantatatata winks at it', [0, -2.7, 0.2], { tone: 'dim', size: 'sm', alpha: end(27.0, 27.8) });
  }
  if (scene.id === 'cabinets') {
    L('lw', 'the quined liar', [-CX, 3.15, 0], { tone: 'light', alpha: fade(local, 1.0, 1.8, 20.0, 20.6) });
    L('rg', 'G', [CX, 3.15, 0], { tone: 'light', alpha: fade(local, 1.0, 1.8, 20.0, 20.6) });
    L('liar', `liar: values that fit ${liarWorlds().length}`, [-CX, 3.15, 0.3], { tone: 'ember', alpha: end(21.0, 21.8) });
    const w = godelWorlds();
    L('g', `G: ${w.length} world, ${w[0].trueG ? 'true' : 'false'}, ${w[0].provG ? 'proved' : 'no proof'}`, [CX, 3.15, 0.3], { tone: 'gold', alpha: end(21.4, 22.2) });
    L('turing', 'next drawer (Chapter XIII): a program ⟷ a formula, runs forever ⟷ has no proof', [0, -3.0, 0.3], { tone: 'light', alpha: end(26.0, 26.8) });
    L('brk', 'the table orients; it does not generate the proof', [0, 3.6, 0.3], { tone: 'dim', size: 'sm', alpha: fade(local, 16.0, 16.8, 20.2, 20.8) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('arithmoquining', 'rubber stamp', 'gold', 'serial', 'a formula given its own number as the numeral in its free variable', 'a die pressed with its own serial in its blank', 'incompleteness.serial',
    'a serial is stamped on by hand; a Gödel number is computed from the formula\'s own symbols'),
  part('arithmoquining as a diagonal', 'cage', 'brass', 'diagonal', 'each formula paired with its own number, the diagonal of substitution', 'the cells along the diagonal of a brass lattice', 'incompleteness.ownnumeral',
    'a lattice is finite and drawn whole; the table of formulas and numbers never ends'),
  part('G, made from its uncle', 'mirror', 'glass', 'uncle', 'the number G is about is G\'s own number, the arithmoquinification of u', 'a glass that holds the very sheet before it', 'incompleteness.gnumber',
    'a mirror needs light from the sheet; G reaches itself only through what its numbers code'),
  part('reading G', 'compass', 'stone', 'reading', 'an extra quantified variable points at AQ(u) without writing its numeral', 'a needle points at north without travelling there', 'incompleteness.readings',
    'a compass points at a place; the description names one exact number'),
  part('the map from the liar to G', 'hall of mirrors', 'stone', 'cabinets', 'each row of the liar\'s construction answers a row of G\'s', 'two cabinets that face each other drawer by drawer', 'incompleteness.table',
    'a mirror copies every row; here one row is changed on purpose, falsehood to no proof'),
]);

export const PROOFS = Object.freeze({
  'incompleteness.serial': P('for 24 formulas of one free variable, arithmoquining computed from the number alone (codon by codon) equals putting the numeral of the formula\'s number into the formula; a=S0 comes out false and ~a=S0 true', () => {
    const r = every(FORMULAS, (f) => sameRuns(aqOfNumber(BigInt(codeOf(f))), substitute(tokens(f), BigInt(codeOf(f)))) || 'the two ways differ');
    return r.ok && AQ0.value === false && AQN.value === true ? r : { ...r, ok: false, fault: r.fault ?? 'the two prints' };
  }),
  'incompleteness.ownnumeral': P('for 24 formulas, the numeral of the formula\'s own number has more symbols than the formula, so no formula contains its own numeral', () => every(FORMULAS, (f) => ownNumeralLength(f) > BigInt(tokens(f).length) || 'it would fit')),
  'incompleteness.gnumber': P('for 24 shortened uncles, the number of the uncle pressed with its own number equals the arithmoquinification of that number, digit run for digit run, and no free variable is left', () => every(UNCLES, (x) => {
    const u = BigInt(codeOf(x)); const g = substitute(tokens(x), u);
    const open = g.some(([c], i) => c === 320 && g[i + 1]?.[0] === 321 && g[i + 1][1] === 2n);
    return (sameRuns(g, aqOfNumber(u)) && !open) || 'G\'s number is not AQ(u), or a″ is still free';
  })),
  'incompleteness.readings': P('for 24 relations on the numbers 0 to 1030, the literal reading, the middle reading and "is no theorem" agree, with the target described as the tenth power of 2', () => every(RELATIONS.map((_, i) => i), (i) => readingsAgree()[i] || 'the readings differ')),
  'incompleteness.table': P('the liar fits no truth value and G, under soundness, exactly one world (true, unproved), and the eight rows pair distinct terms', () => {
    const ok = liarWorlds().length === 0 && godelWorlds().length === 1 && new Set(ROWS.map((r) => r[1])).size === ROWS.length;
    return ok ? { ok: true, cases: 10 } : { ok: false, cases: 10, fault: 'the worlds' };
  }, { cases: 10, domain: 'the 2 values of the liar and the 8 assignments of G true?, G provable?, not-G provable?' }),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
  note: 'A deep dive of episode 13. Captions are original; the code table is our own, and every number, run of digits and verdict on screen is computed.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  serial: "our code table, not Gödel's",
  diagonal: "our code table, not Gödel's",
  uncle: "our code table, not Gödel's",
  reading: "our code table, not Gödel's",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
