/**
 * Episode 9, deep dive 7: "Reading a program, reading a brain" (plan s4.dv12; chapter XII, sections H and I,
 * docs/rebuild/geb-study/phase3/ch12.md). It branches from the chunks scene:
 *   clocks       two programs for one function, one for a stack machine and one for a register machine, agree on 100
 *                inputs though no line matches; a memory dump of the register program is read upward, by symbolic
 *                execution, into the sentence it was compiled from (the "etherware").
 *   neuroneater  a ten-symbol net of fifty units: a readout that only says which symbols are active predicts the next
 *                active set exactly, in every one of the 1,024 states, with no unit-level information at all.
 *   delta        a brain state as a delta of stated resistances: over 200 sampled circumstances the flow takes every
 *                channel, two opposite routes among them; the state forbids no route, only resists it.
 *   open-sea     the catalogue grows as symbols merge (pairs for 2 to 30 symbols), and a sampled estimate never certifies
 *                that a dream is impossible: zero hits in any number of trials still allows it.
 * The machines, the net and the delta are our own models, computed.
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { phonedPlay, stood, holdUp, under, rod, bounds } from './ep09-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Clocks and waters',
  anchors: Object.freeze([
    Object.freeze({ noun: 'pendulum', shares: 'keeps time with gears and a swinging weight' }),
    Object.freeze({ noun: 'water clock', shares: 'keeps the same time with vessels and drops' }),
    Object.freeze({ noun: 'magnifying glass', shares: 'shows groups where the eye saw specks' }),
    Object.freeze({ noun: 'delta', shares: 'channels the next flood may or may not take' }),
    Object.freeze({ noun: 'ocean', shares: 'where the channels end, open and unmapped' }),
  ]),
});

// ---- clocks: two machines, one function ----------------------------------------------------------------------------------
export const SENTENCE = 'x² + 3x + 1';
export const STACK = Object.freeze(['PUSH x', 'DUP', 'MUL', 'PUSH x', 'PUSH 3', 'MUL', 'ADD', 'PUSH 1', 'ADD']);
export const REGS = Object.freeze(['MOV r1 x', 'MUL r2 r1 r1', 'MULI r3 r1 3', 'ADD r2 r2 r3', 'ADDI r2 r2 1', 'OUT r2']);
export function runStack(x) {
  const s = [];
  for (const l of STACK) { const [op, a] = l.split(' '); if (op === 'PUSH') s.push(a === 'x' ? x : Number(a)); else if (op === 'DUP') s.push(s.at(-1)); else { const b = s.pop(); const c = s.pop(); s.push(op === 'ADD' ? c + b : c * b); } }
  return s.pop();
}
export function runRegs(x, prog = REGS) {
  const r = {}; let out = null;
  for (const l of prog) {
    const [op, d, a, b] = l.split(' ');
    if (op === 'MOV') r[d] = a === 'x' ? x : Number(a); if (op === 'MUL') r[d] = r[a] * r[b]; if (op === 'ADD') r[d] = r[a] + r[b];
    if (op === 'MULI') r[d] = r[a] * Number(b); if (op === 'ADDI') r[d] = r[a] + Number(b); if (op === 'OUT') out = r[d];
  }
  return out;
}
const ROPS = ['MOV', 'MUL', 'MULI', 'ADD', 'ADDI', 'OUT'];
const fieldOf = (s) => (s === undefined ? 0 : s === 'x' ? 9 : s.startsWith('r') ? Number(s.slice(1)) : Number(s));
/** The dump: each register instruction as one number, op * 1000 + d * 100 + a * 10 + b (x is field 9). */
export const DUMP = Object.freeze(REGS.map((l) => { const [op, d, a, b] = l.split(' '); return ROPS.indexOf(op) * 1000 + fieldOf(d) * 100 + fieldOf(a) * 10 + fieldOf(b); }));
export function disassemble(dump = DUMP) {
  return dump.map((w) => {
    const op = ROPS[Math.floor(w / 1000)]; const d = `r${Math.floor(w / 100) % 10}`; const a = Math.floor(w / 10) % 10; const b = w % 10; const reg = (k) => (k === 9 ? 'x' : `r${k}`);
    if (op === 'MOV') return `MOV ${d} ${reg(a)}`; if (op === 'OUT') return `OUT ${d}`;
    if (op === 'MULI' || op === 'ADDI') return `${op} ${d} ${reg(a)} ${b}`; return `${op} ${d} ${reg(a)} ${reg(b)}`;
  });
}
/** Reading upward: run the disassembled code on polynomials in x; the coefficients are the sentence. */
export function readUp(lines = disassemble()) {
  const r = {}; let out = null; const mul = (p, q) => { const o = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { o[i + j] += a * b; })); return o; };
  const add = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + (q[i] ?? 0));
  for (const l of lines) {
    const [op, d, a, b] = l.split(' ');
    if (op === 'MOV') r[d] = a === 'x' ? [0, 1] : [Number(a)]; if (op === 'MUL') r[d] = mul(r[a], r[b]); if (op === 'ADD') r[d] = add(r[a], r[b]);
    if (op === 'MULI') r[d] = r[a].map((c) => c * Number(b)); if (op === 'ADDI') r[d] = add(r[a], [Number(b)]); if (op === 'OUT') out = r[d];
  }
  return out;
}
const poly = (c) => c.map((k, i) => [k, i]).reverse().filter(([k]) => k).map(([k, i]) => (i === 0 ? `${k}` : `${k === 1 ? '' : k}x${i === 2 ? '²' : i > 2 ? `^${i}` : ''}`)).join(' + ');

// ---- the neuroneater: ten symbols of five units each ------------------------------------------------------------------------
export const NSYM = 10; const UNITS = 5;
/** The symbol-level law: symbol i wakes next if exactly one of symbols i-1 and i+3 is awake now. */
export const nextChunk = (s) => s.map((_, i) => s[(i + NSYM - 1) % NSYM] !== s[(i + 3) % NSYM]);
/** A unit-level state consistent with a chunk: an awake symbol has 3 to 5 of its units firing, a sleeping one 0 to 2. */
export function realize(s, seed) { const r = seeded(seed); return s.flatMap((on) => { const k = on ? 3 + Math.floor(r() * 3) : Math.floor(r() * 3); const u = [1, 1, 1, 1, 1].map((_, j) => (j < k ? 1 : 0)); for (let j = 4; j > 0; j -= 1) { const q = Math.floor(r() * (j + 1)); [u[j], u[q]] = [u[q], u[j]]; } return u; }); }
/** The units' own law: unit j of symbol i fires next iff exactly one of symbols i-1 and i+3 has three or more units firing, with a little seeded scatter in how many. */
export function unitStep(units, seed) {
  const awake = (i) => units.slice(i * UNITS, i * UNITS + UNITS).reduce((a, b) => a + b, 0) >= 3;
  const s = Array.from({ length: NSYM }, (_, i) => awake((i + NSYM - 1) % NSYM) !== awake((i + 3) % NSYM));
  return realize(s, seed);
}
export const readout = (units) => Array.from({ length: NSYM }, (_, i) => units.slice(i * UNITS, i * UNITS + UNITS).reduce((a, b) => a + b, 0) >= 3);
const STATE = Object.freeze([true, false, false, true, false, true, false, false, false, false]);

// ---- the delta: four routes, stated resistances, 200 circumstances ------------------------------------------------------------
export const ROUTES = Object.freeze([
  Object.freeze({ name: 'north', via: ['S', 'A', 'C'], cost: 2.5 }), Object.freeze({ name: 'middle-north', via: ['S', 'A', 'D'], cost: 1.9 }),
  Object.freeze({ name: 'middle-south', via: ['S', 'B', 'D'], cost: 2.2 }), Object.freeze({ name: 'south', via: ['S', 'B', 'E'], cost: 1.8 }),
]);
/** One circumstance (seeded rain and tide): rain lowers the northern channels, tide raises the southern; the flood takes the cheapest. */
export function flood(seed) {
  const r = seeded(seed); const rain = r(); const tide = r();
  const costs = ROUTES.map((rt, k) => rt.cost - (k < 2 ? 0.7 * rain : 0) + (k >= 2 ? 0.5 * tide : 0) + (r() - 0.5) * 1.4);
  return costs.indexOf(Math.min(...costs));
}
export const FLOODS = Object.freeze(Array.from({ length: 200 }, (_, k) => flood(k + 1)));
export const SHARE = Object.freeze(ROUTES.map((_, k) => FLOODS.filter((f) => f === k).length / FLOODS.length));
const pc = (x) => `${Math.round(100 * x)}%`;

// ---- the open sea: the catalogue grows; zero hits certify nothing ---------------------------------------------------------------
export const pairs = (n) => (n * (n - 1)) / 2;
/** The chance of seeing no case in K trials of an event of probability p: never zero while p > 0. */
export const noHit = (p, K) => (1 - p) ** K;
export const TRIALS = Object.freeze(Array.from({ length: 20 }, (_, k) => 10 ** (1 + (k * 5) / 19)));

// ---- the pieces ----------------------------------------------------------------------------------------------------------------
const FACE = (x) => [x, 1.3, 0.2];
const HAND = 0.9 * Math.PI; // both dials show the same hour (the function's value, as an angle)
const handTip = (x) => [FACE(x)[0] + 0.62 * Math.sin(HAND), FACE(x)[1] + 0.62 * Math.cos(HAND), 0.34];
const clocksSet = {
  layout: (local) => {
    const swing = 0.35 * Math.sin(local * 2.6);
    return [
      ...tag([
        { id: 'face1', kind: 'disc', material: 'brass', channel: 2, pos: FACE(-2.6), radius: 0.85, thick: 0.08, g: 200 },
        { id: 'face2', kind: 'disc', material: 'iron', channel: 2, pos: FACE(2.6), radius: 0.85, thick: 0.08, g: 200 },
        { id: 'hand1', kind: 'bar', material: 'gold', channel: 3, a: [FACE(-2.6)[0], FACE(-2.6)[1], 0.3], b: handTip(-2.6), thick: 0.04, g: 60 },
        { id: 'hand2', kind: 'bar', material: 'gold', channel: 3, a: [FACE(2.6)[0], FACE(2.6)[1], 0.3], b: handTip(2.6), thick: 0.04, g: 60 },
        { id: 'gear', kind: 'gear', material: 'brass', channel: 1, pos: [-2.6, -0.4, 0], radius: 0.5, teeth: 12, angle: local * 0.8, thick: 0.12, g: 200 },
        { id: 'rod', kind: 'bar', material: 'brass', channel: 1, a: [-2.6, 0.2, 0.15], b: [-2.6 + 1.4 * Math.sin(swing), 0.2 - 1.4 * Math.cos(swing), 0.15], thick: 0.025, g: 80 },
        { id: 'bob', kind: 'spheres', material: 'brass', channel: 1, points: [[-2.6 + 1.4 * Math.sin(swing), 0.2 - 1.4 * Math.cos(swing), 0.15]], radius: 0.16, g: 60 },
        { id: 'vesselA', kind: 'slab', material: 'glass', channel: 1, pos: [2.6, -0.1, 0], size: [0.9, 0.7, 0.7], g: 160 },
        { id: 'vesselB', kind: 'slab', material: 'glass', channel: 1, pos: [2.6, -1.45, 0], size: [1.1, 0.7, 0.8], g: 160 },
        { id: 'drop', kind: 'spheres', material: 'water', channel: 3, points: [[2.6, -0.55 - 0.3 * ((local * 1.7) % 1), 0]], radius: 0.06, g: 30 },
        ...plate('s', `stack: ${STACK.length} steps`, [-2.6, 2.7, 0], { height: 0.24, w: 3.2 }),
        ...plate('r', `registers: ${REGS.length} steps`, [2.6, 2.7, 0], { height: 0.24, w: 3.2 }),
      ], 0),
      ...tag([
        { id: 'slab', kind: 'slab', material: 'stone', channel: 2, pos: [-2.4, 0.2, -0.1], size: [3.6, 3.6, 0.15], g: 400 },
        ...DUMP.map((w, k) => words(`dump${k}`, String(w).padStart(4, '0'), [-2.4, 1.45 - k * 0.5, 0.1], 0.32, 'chalk', { g: 140 })),
        ...disassemble().map((l, k) => words(`dis${k}`, l, [1.6, 1.45 - k * 0.5, 0.1], 0.26, 'gold', { g: 130, alpha: fadeIn(local, 15.4 + k * 0.4, 16.0 + k * 0.4) })),
        ...plate('up', `read upward: ${poly(readUp())}`, [0.4, -2.0, 0.1], { height: 0.32, alpha: fadeIn(local, 19.6, 20.4) }),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'agree', text: `100 inputs: both give ${SENTENCE} (at 7: ${runStack(7)} and ${runRegs(7)})`, at: [0, 0.45, 0.6], tone: 'gold', size: 'md', alpha: window(local, 6.0, 6.8, 12.4, 13.0) },
    { id: 'ether', text: 'no line matches; the skeleton does', at: [0, -2.4, 0.4], tone: 'light', alpha: window(local, 8.6, 9.4, 12.4, 13.0) },
    { id: 'dump', text: 'a memory dump', at: [-2.4, 2.35, 0.3], tone: 'light', alpha: window(local, 14.4, 15.2, 25.0, 25.6) },
  ],
};

const SYM = (i) => { const a = (i / NSYM) * Math.PI * 2 + Math.PI / 2; return [2.1 * Math.cos(a) - 1.4, 0.2 + 2.1 * Math.sin(a), 0]; };
const unitPts = (units, on) => units.flatMap((u, j) => { if (Boolean(u) !== on) return []; const i = Math.floor(j / UNITS); const k = j % UNITS; const c = SYM(i); const a = (k / UNITS) * Math.PI * 2; return [[c[0] + 0.24 * Math.cos(a), c[1] + 0.24 * Math.sin(a), 0]]; });
const U0 = realize(STATE, 3); const U1 = unitStep(U0, 4);
const names = (s) => s.map((on, i) => (on ? String.fromCharCode(65 + i) : null)).filter(Boolean).join(' ');
const eaterSet = {
  layout: (local) => {
    const u = local < 14 ? U0 : U1;
    return [
      ...tag([
        { id: 'lit', kind: 'spheres', material: 'glass', channel: 1, tint: '#ffd36b', points: unitPts(u, true), radius: 0.09, g: 260 },
        { id: 'dark', kind: 'spheres', material: 'glass', channel: 1, tint: '#36506a', points: unitPts(u, false), radius: 0.07, g: 260 },
        { id: 'lens', kind: 'lens', material: 'glass', channel: 2, pos: [-1.4 + 2.1 * Math.cos(local * 0.5), 0.2 + 2.1 * Math.sin(local * 0.5), 0.8], radius: 0.6, thick: 0.12, g: 160, behindGlass: 'a magnifying lens passes over the letters, which read through it' },
        ...Array.from({ length: NSYM }, (_, i) => words(`sym${i}`, String.fromCharCode(65 + i), [SYM(i)[0] * 1.28 + 0.38, (SYM(i)[1] - 0.2) * 1.28 + 0.2, 0.1], 0.28, 'brass')),
        ...plate('now', `awake: ${names(readout(U0))}`, [3.0, 1.2, 0], { height: 0.28, w: 3.4 }),
        ...plate('next', `next: ${names(nextChunk(readout(U0)))}`, [3.0, 0.2, 0], { height: 0.28, w: 3.4, alpha: fadeIn(local, 8.0, 8.8) }),
      ], 0, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'all', text: `all ${2 ** NSYM} states checked: chunks predict chunks`, at: [3.0, -0.8, 0.4], tone: 'gold', alpha: window(local, 14.6, 15.4, 22.6, 23.2) },
    { id: 'big', text: 'a brain\'s catalogue: astronomically larger', at: [3.0, -0.8, 0.4], tone: 'ember', alpha: end(23.6) },
  ],
};

// the delta on the floor (x, z), seen from above
const FY = -1.2;
const NODE = Object.freeze({ S: [-4.2, 0], A: [-1.6, -1.05], B: [-1.6, 1.05], C: [1.4, -1.7], D: [1.4, 0], E: [1.4, 1.7] });
const MOUTH = (n) => [4.2, NODE[n][1] * 1.1];
const at3 = ([x, z], y = FY + 0.03) => [x, y, z];
const routePath = (rt) => [...rt.via.map((n) => at3(NODE[n])), at3(MOUTH(rt.via.at(-1)))];
const bed = (j) => { const r = seeded(j + 91); const x = -4.6 + r() * 9.2; const z = (r() - 0.5) * 6.4 * (0.35 + 0.65 * (x + 4.6) / 9.2); return [x, FY, z]; };
const SPLITS = (() => { const out = []; for (const n of ['C', 'D', 'E']) { const [x0, z0] = MOUTH(n); const walk = (x, z, w, d) => { if (d === 4) return; for (const s of [-1, 1]) { const nx = x + 0.55; const nz = z + s * w; out.push([at3([x, z]), at3([nx, nz])]); walk(nx, nz, w * 0.55, d + 1); } }; walk(x0, z0, 0.42, 0); } return out; })();
const deltaOf = (sea) => (local) => [
    ...tag([
      { id: 'bed', kind: 'cloud', material: 'sand', body: false, g: 2200, points: bed },
      ...ROUTES.map((rt, k) => ({ id: `ch${k}`, kind: 'band', material: 'glass', channel: 1, tint: '#6fb4e8', path: routePath(rt), width: 0.12 + 0.7 * SHARE[k], twist: 0, g: 200 })),
      ...ROUTES.map((rt, k) => plate(`p${k}`, pc(SHARE[k]), [MOUTH(rt.via.at(-1))[0] - 1.0 - (k === 2 ? 1.5 : 0), FY + 0.42, MOUTH(rt.via.at(-1))[1] - 0.45], { height: 0.3, w: 1.3 })).flat(),
      { id: 'sea', kind: 'water', material: 'water', channel: 2, pos: [7.4, FY - 0.02, 0], radius: 3.2, g: 300 },
    ], 0, Infinity),
    ...tag(sea ? [
      { id: 'fan', kind: 'tubes', material: 'chalk', channel: 3, straight: true, paths: SPLITS, thick: 0.02, g: 400 },
      ...plate('q', '?', [7.0, FY + 0.7, 0], { height: 0.7, slab: 'stone' }),
    ] : [], 0, Infinity),
  ];
const deltaSet = {
  layout: deltaOf(false),
  labels: (local, end) => [
    { id: 'n200', text: '200 circumstances of rain and tide', at: [-1.6, FY + 1.6, -3.6], tone: 'light', alpha: window(local, 5.0, 5.8, 13.6, 14.2) },
    { id: 'both', text: `north and south both taken: ${pc(SHARE[0] + SHARE[1])} and ${pc(SHARE[2] + SHARE[3])}`, at: [0.6, FY + 1.6, -2.6], tone: 'gold', size: 'md', alpha: window(local, 10.0, 10.8, 26.4, 27.0) },
  ],
};
const seaLabels = (local, end) => [
  { id: 'rows', text: `pairs of symbols: ${pairs(2)} at 2, ${pairs(10)} at 10, ${pairs(30)} at 30, and pairs of pairs beyond`, at: [2.6, FY + 2.2, -2.6], tone: 'light', alpha: window(local, 4.0, 4.8, 12.4, 13.0) },
  { id: 'zero', text: `p = 10⁻⁶, a million trials: still ${pc(noHit(1e-6, 1e6))} chance of seeing none`, at: [2.6, FY + 2.2, -2.6], tone: 'ember', size: 'md', alpha: window(local, 13.6, 14.4, 25.0, 25.6) },
];

// ---- screenplay ------------------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
const ABOVE = (at, h = 8.0, x = 0.6, z = 5.4, sp = 12.4) => VIEW(at, [x, h, z], [x + 0.6, FY, 0], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  clocks: [[0, [0.1, 0.5, 0], 8.8], [16.8, [-0.6, 0, 0], 8.0]],
  neuroneater: [[0, [0.1, 0.2, 0], 9.3]],
  delta: [[0, [0.2, -1.1, -0.3], 7.9]],
  'open-sea': [[0, [0.2, -1.1, -0.3], 7.5], [26.2, [6.0, -1.1, -0.3], 4.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d7',
  title: 'Reading a program, reading a brain',
  scenes: [
    {
      id: 'clocks', dur: 30, title: 'Etherware',
      beats: [
        { at: 0.4, say: 'Do two programs on different machines do the same task?' },
        { at: 5.6, say: 'A stack program and a register program: no line in common.' },
        { at: 10.0, say: 'Step back: their conceptual skeleton is the same. Etherware.' },
        { at: 14.6, say: 'A memory dump is read upward, the reverse of compiling.' },
        { at: 19.8, say: 'The numbers yield their sentence: x squared plus 3x plus 1.' },
        { at: 25.0, say: 'The reading needs a reader who already has the concepts.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.6), V(14, 10.4, 0.6, 0, 0.4), V(30, 10.6, 0.5, 0, 0.3)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 14.2, dur: 2.6, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'neuroneater', dur: 28, title: 'The Neuroneater',
      beats: [
        { at: 0.4, say: 'Could a Neuroneater read our neurons as the Anteater reads ants?' },
        { at: 5.4, say: 'We do it ourselves: we report our thoughts in chunks.' },
        { at: 10.0, say: 'Our report says nothing about neurons, not even where they are.' },
        { at: 14.6, say: 'Here the chunks alone foretell the next chunks, every time.' },
        { at: 19.4, say: 'So a chunked description of a brain exists, in principle.' },
        { at: 23.8, say: 'In practice it would be astronomically large.' },
      ],
      camera: [VIEW(0, [0.4, 0.5, 10.4], [0.4, 0.3, 0], 10.0), VIEW(14, [0.6, 0.5, 10.2], [0.4, 0.3, 0], 10.0), VIEW(28, [0.4, 0.5, 10.4], [0.4, 0.3, 0], 10.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'delta', dur: 30, title: 'Routes, not destinations',
      beats: [
        { at: 0.4, say: 'A brain state is like a delta mapped before the flood.' },
        { at: 5.2, say: 'It forbids no channel; it says how hard each one resists.' },
        { at: 10.2, say: 'Rain and tide decide; opposite routes are both taken.' },
        { at: 15.4, say: 'We are bundles of contradictions, one side shown at a time.' },
        { at: 20.4, say: 'The Crab: thrilled by a piece, or numb, depending on the listener.' },
        { at: 25.6, say: 'A reading of a brain is conditional: if this, then that.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.2), ABOVE(4.0), ABOVE(30, 8.2, 0.8, 5.6)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'open-sea', dur: 30, title: 'The open sea',
      beats: [
        { at: 0.4, say: 'The catalogue can only be of likely beliefs, under likely circumstances.' },
        { at: 5.6, say: 'Symbols merge into new symbols without end.' },
        { at: 10.6, say: 'Are all our possible dreams lying dormant, waiting?' },
        { at: 15.4, say: 'Never seeing a dream in trials does not prove it impossible.' },
        { at: 20.4, say: 'Is there a procedure to tell dreamable from undreamable?' },
        { at: 25.4, say: 'None is known; the next chapters find questions with none at all.' },
      ],
      camera: [ABOVE(0, 8.2, 0.8, 5.6), ABOVE(6, 11.0, 2.6, 6.0, 12.4), ABOVE(30, 11.4, 3.0, 5.8, 12.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }],
    },
  ],
}, PHONE));

const seaSet = { layout: deltaOf(true), labels: seaLabels };

// ---- cast and proofs ---------------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('two programs, one task', 'pendulum', 'brass', 'clocks', 'a stack program and a register program agree on every input though no line matches', 'gears and a swinging weight keep the same hour as a water clock',
    'levels.etherware', 'a clock has one obvious function; programs and brains have many'),
  part('the other program', 'water clock', 'glass', 'clocks', 'the same function built from different parts', 'vessels and drops keep the same hour as gears',
    'levels.etherware', 'water clocks drift; the two programs agree exactly'),
  part('reading a brain in chunks', 'magnifying glass', 'glass', 'neuroneater', 'a readout of which symbols are awake, with no unit detail, predicts the next readout', 'a lens that shows groups where the eye saw specks',
    'levels.readout', 'a lens shows what is there; a full catalogue of a brain is astronomically large'),
  part('a brain state as resistances', 'delta', 'sand', 'delta', 'the state forbids no route; circumstances choose among them', 'the next flood takes channels the map shows but cannot choose',
    'levels.routes', 'a delta grows no new channels from its floods; brains do'),
  part('the open catalogue', 'ocean', 'water', 'open-sea', 'symbols without end, and zero observed cases certify nothing', 'channels splitting toward an open sea',
    'levels.catalogue', 'improbable is not impossible, and no known procedure tells them apart'),
]);

export const PROOFS = Object.freeze({
  'levels.etherware': P('for x = 0..99 the stack program and the register program both give x² + 3x + 1; the dump disassembles to the register program line for line, and read upward by symbolic execution it yields the coefficients 1, 3, 1', () => {
    let cases = 0;
    for (let x = 0; x < 100; x += 1) { cases += 1; const want = x * x + 3 * x + 1; if (runStack(x) !== want || runRegs(x) !== want) return fail(cases, `x = ${x}`); }
    if (disassemble().join('|') !== REGS.join('|')) return fail(cases, disassemble().join('|'));
    if (readUp().join() !== '1,3,1') return fail(cases, readUp().join());
    return { ok: true, cases };
  }),
  'levels.readout': P('in every one of the 1,024 states of the ten symbols, a unit-level state realizing it, stepped by the units\' own law, reads out as exactly the next chunk the symbol-level law predicts', () => {
    let cases = 0;
    for (let m = 0; m < 2 ** NSYM; m += 1) {
      cases += 1; const s = Array.from({ length: NSYM }, (_, i) => Boolean(m & (1 << i))); const u = realize(s, m + 7);
      if (readout(u).join() !== s.join() || readout(unitStep(u, m + 11)).join() !== nextChunk(s).join()) return fail(cases, `state ${m}`);
    }
    return { ok: true, cases };
  }, { cases: 1024, domain: 'every on/off state of the ten symbols' }),
  'levels.routes': P('over 200 seeded circumstances every one of the four routes is taken at least once, so both the northern and the southern routes have nonzero share, and the shares add to one', () => {
    let cases = 0;
    for (const f of FLOODS) { cases += 1; if (!(f >= 0 && f < ROUTES.length)) return fail(cases, 'route'); }
    if (SHARE.some((s) => s === 0)) return fail(cases, SHARE.join());
    return Math.abs(SHARE.reduce((a, b) => a + b, 0) - 1) < 1e-12 ? { ok: true, cases } : fail(cases, 'shares');
  }),
  'levels.catalogue': P('the pairs of n symbols grow as n(n-1)/2 for n = 2..30, counted by enumeration; and for an event of probability 10⁻⁶, the chance of no case in 10 to 10⁶ trials is always above zero', () => {
    let cases = 0;
    for (let n = 2; n <= 30; n += 1) { cases += 1; let c = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) c += 1; if (c !== pairs(n)) return fail(cases, `n = ${n}`); }
    for (const K of TRIALS) { cases += 1; if (!(noHit(1e-6, K) > 0)) return fail(cases, `K = ${K}`); }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Core dump; Decompiler, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Decompiler',
  note: 'A deep dive of episode 9. Captions are original; the two machines, the dump and its upward reading, the ten-symbol net and the delta of resistances are our own models, computed.',
});

// What holds it all up (ep09-stand-e.js): a thin post behind the pendulum clock with an arbor to its face and its pendulum, short
// legs from the water clock's face and upper vessel to what is below, rods behind the plates, on the channel of what they hold.
const bar = (id, a, b, p, thick = 0.022) => ({ id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel, grains: false, a, b, thick, ...(p.from !== undefined ? { from: p.from, to: p.to } : {}) });
const POST_Z = -0.09;
const clocksStood = stood(clocksSet, (ps) => holdUp(ps, {
  face1: (p) => [bar('clocks-left-arbor', [-2.6, 1.3, 0.16], [-2.6, 1.3, POST_Z], p), rod('clocks-left-post', [-2.6, 1.3, POST_Z], p)],
  rod: (p) => [bar('clocks-left-pivot', [-2.6, 0.2, 0.14], [-2.6, 0.2, POST_Z], p)],
  face2: (p) => [-1, 1].map((s) => rod(`clocks-right-leg${s < 0 ? 'L' : 'R'}`, [2.6 + s * 0.2, 0.46, 0.2], p, { floorY: -0.1 + 0.35 + 0.004 })),
  drop: () => 'a drop of water falling from the upper vessel to the lower',
  vesselA: (p) => under('clocks-vessel', p, { spread: 0.34, floorY: -1.45 + 0.35 + 0.004 }),
  's-plate': (p) => under('clocks-s', p, { back: true }),
  'r-plate': (p) => under('clocks-r', p, { back: true }),
  slab: (p) => under('clocks-dump', p, { back: true }),
}));
const eaterStood = stood(eaterSet, (ps) => holdUp(ps, {
  lens: () => 'the reader\'s magnifying glass sweeping over the net of symbols',
  'now-plate': (p) => under('eater-now', p, { back: true, spread: 0.4 }),
  'next-plate': (p) => under('eater-next', p, { back: true, spread: 0.3 }),
}));
const ON_SAND = 'cut into the sand bed of the delta, and the sand is grains';
const deltaFix = (ps) => holdUp(ps, {
  ...Object.fromEntries(ROUTES.flatMap((_, k) => [[`ch${k}`, () => ON_SAND], [`p${k}-plate`, (p) => under(`delta-tag${k}`, p, { back: true, spread: 0.3 })]])),
  fan: () => ON_SAND,
  'q-plate': (p) => under('sea-ask', p, { back: true, spread: 0.3 }),
});
const deltaStood = stood(deltaSet, deltaFix);
const seaStood = stood(seaSet, deltaFix);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { clocks: clocksStood, neuroneater: eaterStood, delta: deltaStood, 'open-sea': seaStood }, credit: CREDIT, index: INDEX, glyph, n });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  clocks: "our two toy machines and their dump",
  neuroneater: "our toy net of ten symbols",
  delta: "our toy delta of resistances",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
