/**
 * Episode 15, deep dive 8: "No key, no mirror: Church and Tarski" (plan s5.dv19; docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the church scene and works the two proofs of Chapter XVII through: the AI version against the AI
 * Thesis; Church's proof that theoremhood cannot be decided (a lock whose key, G, jams it both ways, and the assumptions
 * cracking back one by one to the mind); the parallel with a halting tester; Tarski's uncle arithmoquined in a toy coding
 * so that T's own number is the arithmoquine of the uncle's; and the mirror that cannot settle, so that truth is not even
 * expressible. Every check is computed in js/core/geb/church-cinema.js. Built with ep15-kit.js.
 */
import { solidity, settle } from '../../core/cinema/bodies.js';
import { machine } from '../../core/geb/index.js';
import { tableOf } from '../../core/geb/incompleteness-cinema.js';
import { churchWorlds, gWithoutRepresentation, rootSearch, tcode, arithmoquine, AQ, UNCLE, tarskiWorlds, fragment, isTrue } from '../../core/geb/church-cinema.js';
import { PIECES, truthOf } from '../../core/geb/crab-cinema.js';
import { makeDive, FRONT, fade, ease, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { rod, strut, stood, floated, phoned } from './ep15-stand-l.js';
import { SCENES as MORE, MODELS, PROOFS as MORE_PROOFS, INDEPENDENT } from './ep15-d8-more.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_SHACKLE = 'a padlock shackle is a rounded hoop';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';

/** This dive's own anchors (allowed beyond the station's palette): each a concrete thing that shares the idea's behaviour. */
export const ANCHORS = Object.freeze({
  domain: 'Locks, mirrors and ladders',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lock', shares: 'a key that turns it either way jams it' }),
    Object.freeze({ noun: 'mirror', shares: 'shows a thing its own image' }),
    Object.freeze({ noun: 'ladder', shares: 'rungs that go down a level at a time' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------------
const ROOTS = Array.from({ length: 20 }, (_, i) => ({ n: i + 1, ...rootSearch(i + 1, 400) }));
const HALTS = ROOTS.filter((r) => r.halts).length;
const T_NUM = tcode(UNCLE); const T_FORM = arithmoquine(UNCLE); const SAME = tcode(T_FORM) === AQ(T_NUM);
const short = (n) => { const s = String(n); return `${s.slice(0, 6)}…${s.slice(-6)} (${s.length} digits)`; };
const TABLE = tableOf(20, 20, 7); const CONTRARY = machine.contrary(TABLE);

// ---- scene 1: two plates -------------------------------------------------------------------------------------------------
const PLATE = (i) => [-2.2 + i * 4.2, 1.35, 0];
const versions = {
  id: 'versions', dur: 22, title: 'The AI version, the AI Thesis',
  beats: [
    { at: 0.4, say: 'AI version: any mental process can be simulated by a FlooP-power program.' },
    { at: 5.6, say: 'FlooP, not BlooP: partial functions, programs that may never halt, are allowed.' },
    { at: 11.0, say: 'A search for a whole square root halts on four of twenty inputs.' },
    { at: 16.4, say: 'The AI Thesis is another claim: machine minds will converge on ours.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.2, [0, 0.3, 0]) }, { at: 22, ...FRONT(10.0, 1.1, 0.6, 10.2, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const shown = Math.max(0, Math.min(20, Math.floor((local - 11.0) * 3)));
    const pt = (i) => [-4.0 + i * 0.42, -1.45, 0.4];
    return [
      ...[0, 1].map((i) => ({ id: `plate${i}`, kind: 'slab', material: 'iron', channel: 1, solid: s * (i ? fade(local, 16.2, 17.0) : 1), pos: PLATE(i), size: [3.8, 1.1, 0.14], grains: 400 })),
      textProp('p0', 'AI version: any mind, by FlooP', X(PLATE(0), 0, 0, 0.16), { height: 0.28, font: 'serif', material: 'gold', channel: 3, solid: s }),
      textProp('p1', 'AI Thesis: machines converge on us', X(PLATE(1), 0, 0, 0.16), { height: 0.26, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 16.4, 17.2) }),
      ...[-1, 1].map((d) => ({ id: `rail${d}`, kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 16.2, 17.0), a: [2.0 + d * 0.45, 0.6, -0.2], b: [2.0 + d * 0.45, -1.9, -0.2], thick: 0.04, grains: 80 })),
      ...[0, 1, 2, 3].map((r) => ({ id: `rung${r}`, kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 16.4 + r * 0.3, 17.0 + r * 0.3), a: [1.55, 0.3 - r * 0.6, -0.2], b: [2.45, 0.3 - r * 0.6, -0.2], thick: 0.03, grains: 30 })),
      { id: 'halted', kind: 'spheres', material: 'glass', channel: 2, solid: s * (shown ? 1 : 0), radius: 0.13, points: ROOTS.slice(0, Math.max(1, shown)).filter((r) => r.halts).map((r) => pt(r.n - 1)).concat(shown ? [] : [[0, -9, 0]]), grains: 0 },
      { id: 'running', kind: 'spheres', material: 'gold', channel: 2, solid: s * (shown ? 1 : 0), radius: 0.1, points: ROOTS.slice(0, Math.max(1, shown)).filter((r) => !r.halts).map((r) => X(pt(r.n - 1), 0, 0.12 * Math.sin(local * 6 + r.n), 0)).concat([[0, -9, 0]]), tint: '#ff9a4a', grains: 120 },
    ];
  },
  labels(local) {
    return [
      L('rs', `n = 1 to 20: halts on ${HALTS} (1, 4, 9, 16); still searching on ${20 - HALTS}`, [-0.0, -2.05, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('ind', INDEPENDENT, [0, 2.6, 0], { tone: 'light', size: 'xs', alpha: fade(local, 17.6, 18.2, this.dur - 0.8, this.dur) }),
      L('down', 'down towards neurons', [3.4, 0.0, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 17.0, 17.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: the lock and the key ---------------------------------------------------------------------------------------
const LOCK = [-2.4, 0.3, 0];
const PANES = ['the Crab\'s gift', 'a sure human method', 'a terminating program', 'theoremhood represented'];
const PANE = (i) => [1.1 + i * 0.95, 0.4, -0.3 - i * 0.35];
const crackAt = (i) => 30.8 + (3 - i) * 0.9;
// The book runs the two cases on Gödel's own G, built from TNT-PROOF-PAIR; strictly the sentence must be built anew from the
// formula that represents theoremhood (phase3/ch17.md, K.2): the caveat beat at 16.0 and its label say so.
const lock = {
  id: 'lock', dur: 35, title: 'Church\'s proof',
  beats: [
    { at: 0.4, say: 'Church\'s proof. Suppose someone could reliably tell theorems from nontheorems.' },
    { at: 5.6, say: 'Standard version: then a terminating FlooP program could, on Gödel numbers.' },
    { at: 11.0, say: 'What a terminating program tests is represented in TNT. So theoremhood would be.' },
    { at: 16.0, say: 'Strictly, G must be built anew from that representing formula, not proof-pairs.' },
    { at: 21.6, say: 'If G is a theorem, ~G is one too: TNT is inconsistent.' },
    { at: 26.2, say: 'If G is not, then G is a theorem after all. Contradiction either way.' },
    { at: 30.8, say: 'Undo the assumption: no program, and by the AI version no mind, decides it.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.0, 0, 10.2, [0, 0.3, 0]) }, { at: 35, ...FRONT(10.0, 1.4, 0.8, 10.2, [0.3, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    // the key turns one way (case 1), jams; turns the other way (case 2), jams again
    const turn = local < 21.6 ? 0 : local < 26.2 ? settle(0, 0.9, local - 21.8, 3) + 0.05 * Math.sin(local * 30) * fade(local, 23.2, 23.6, 25.2, 25.8) : settle(0.9, -0.9, local - 26.4, 3) + 0.05 * Math.sin(local * 30) * fade(local, 28.2, 28.6, 30.2, 30.8);
    const kp = X(LOCK, 0, -0.1, 0.45);
    const bit = [kp[0] + 0.55 * Math.cos(turn), kp[1] + 0.55 * Math.sin(turn), kp[2] + 0.1];
    return [
      { id: 'body', kind: 'slab', material: 'iron', channel: 1, solid: s, pos: LOCK, size: [2.0, 2.4, 0.6], grains: 700 },
      { id: 'shackle', kind: 'tubes', smooth: SMOOTH_SHACKLE, material: 'iron', channel: 1, solid: s, paths: [[X(LOCK, -0.65, 1.15, 0), X(LOCK, -0.65, 2.0, 0), X(LOCK, 0, 2.45, 0), X(LOCK, 0.65, 2.0, 0), X(LOCK, 0.65, 1.15, 0)]], thick: 0.11, grains: 300 },
      { id: 'keyhole', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: X(LOCK, 0, -0.1, 0.38), radius: 0.3, thick: 0.04, grains: 120 },
      { id: 'key', kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 15.8, 16.6), a: kp, b: bit, thick: 0.06, grains: 80 },
      textProp('g', 'G', X(LOCK, 0, -0.85, 0.5), { height: 0.5, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 15.8, 16.6) }),
      textProp('gthm', 'from THM', X(LOCK, 0, -1.25, 0.5), { height: 0.2, font: 'mono', material: 'chalk', channel: 3, solid: s * fade(local, 16.4, 17.2) }),
      { id: 'knot', kind: 'tubes', material: 'thread', channel: 2, solid: s * fade(local, 11.0, 12.0), paths: [Array.from({ length: 61 }, (_, i) => { const u = (i / 60) * Math.PI * 2; const k = 0.22; return X(LOCK, k * (Math.sin(u) + 2 * Math.sin(2 * u)), 1.95 + k * (Math.cos(u) - 2 * Math.cos(2 * u)), 0.45 - k * Math.sin(3 * u)); })], thick: 0.035, grains: 200 },
      ...PANES.map((t, i) => ({ id: `pane${i}`, kind: 'slab', material: 'glass', channel: 1, solid: s * (1 - 0.85 * ease((local - crackAt(i)) / 0.7)), pos: PANE(i), size: [0.9, 2.2, 0.05], tint: local > crackAt(i) ? '#ff8a5a' : undefined, grains: 160, behindGlass: 'each claim is read through its own clear glass pane' })).map((p) => (p.tint ? p : (({ tint, ...r }) => r)(p))),
      ...PANES.map((t, i) => textProp(`pt${i}`, t, X(PANE(i), 0, 0, 0.08), { height: 0.17, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 2.6 + i * 2.2, 3.2 + i * 2.2) * (1 - ease((local - crackAt(i)) / 0.7)), rot: [0, 0, Math.PI / 2] })),
    ];
  },
  labels(local) {
    const w = churchWorlds();
    return [
      L('rep', 'this G is built from THM{a},\nthe formula that represents theoremhood,\nnot from TNT-PROOF-PAIR: the book takes a shortcut', [0, 2.95, 0], { tone: 'ember', size: 'sm', alpha: fade(local, 16.2, 16.8, 21.0, 21.6) }),
      L('c1', 'G a theorem ⟹ ~G a theorem ⟹ inconsistent (so the theorem assumes TNT consistent)', X(LOCK, 0, -1.7, 0.4), { tone: 'ember', size: 'xs', alpha: fade(local, 22.4, 23.0, 25.8, 26.2) }),
      L('c2', 'G not a theorem ⟹ G a theorem: impossible', X(LOCK, 0, -1.7, 0.4), { tone: 'ember', size: 'xs', alpha: fade(local, 27.0, 27.6, 30.6, 31.0) }),
      L('w', `worlds that survive: ${w.length} of 4 · without the assumption, G simply undecidable: ${gWithoutRepresentation() ? 'yes' : 'no'}`, [0, 2.95, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 31.0, 31.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: list, and the parallel with halting ------------------------------------------------------------------------
const G0 = [0.4, 2.5, 0]; const CELL = 0.2;
const at = (i, j) => [G0[0] + (j - 9.5) * CELL, G0[1] - i * CELL, 0];
const listed = fragment(4).flat();
const lister = {
  id: 'lister', dur: 22, title: 'Yes in time, no never',
  beats: [
    { at: 0.4, say: 'It forbids only infallible methods: always ending, always the same answer.' },
    { at: 5.6, say: 'Theorems can still be listed: a yes always comes in time; a no never.' },
    { at: 11.0, say: 'The same self-reference sinks any halting tester: each table misses its contrary.' },
    { at: 16.4, say: 'The chapter draws this parallel without naming the halting problem; we name it.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, 10.2, [0, 0.4, 0]) }, { at: 22, ...FRONT(10.0, 0.9, -0.5, 10.2, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const flip = local > 11.4;
    const pts = (v) => TABLE.flatMap((row, i) => row.flatMap((d, j) => (d === v ? [at(i, j)] : [])));
    return [
      { id: 'frame', kind: 'slab', material: 'iron', channel: 1, solid: s, pos: X(G0, 0, -1.9, -0.15), size: [4.4, 4.4, 0.1], grains: 500 },
      { id: 'halts', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.075, points: pts(1), grains: 500 },
      { id: 'runs', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.065, points: pts(0), grains: 300 },
      { id: 'diag', kind: 'spheres', material: 'gold', channel: 3, solid: s * fade(local, 11.0, 11.8), radius: 0.095, points: TABLE.map((_, i) => X(at(i, i), 0, 0, 0.05)), tint: '#ff9a4a', grains: 0 },
      { id: 'contrary', kind: 'spheres', material: 'gold', channel: 3, solid: s * (flip ? fade(local, 12.4, 13.2) : 0), radius: 0.085, points: CONTRARY.flatMap((v, j) => (v ? [[G0[0] + (j - 9.5) * CELL, G0[1] - 20.6 * CELL, 0.1]] : [])), grains: 120 },
    ];
  },
  labels(local) {
    const n = Math.max(1, Math.min(listed.length, Math.floor((local - 5.6) * 4)));
    return [
      L('list', `listed so far: ${n} theorems; the last: ${listed[n - 1]}`, [0, -2.55, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 5.8, 6.2, 10.6, 11.0) }),
      L('row', 'C, the flipped diagonal: unlike all 20 rows', [G0[0] + 3.6, G0[1] - 20.6 * CELL, 0.3], { tone: 'ember', size: 'xs', alpha: fade(local, 13.2, 13.8, this.dur - 0.8, this.dur) }),
      L('t', '20 programs × 20 inputs: halts (glass) or runs on (stone)', [G0[0], G0[1] + 0.45, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: the mirror ---------------------------------------------------------------------------------------------------
const MIR = [0.8, 0.5, -0.4];
const tarski = {
  id: 'tarski', dur: 27, title: 'Tarski\'s mirror',
  beats: [
    { at: 0.4, say: 'Tarski asked: can TNT express "the formula with this number is true"?' },
    { at: 5.6, say: 'Theoremhood is expressible, though not representable. Suppose truth were: TRUE{a}.' },
    { at: 11.0, say: 'The uncle says: the arithmoquine of a is the number of no truth.' },
    { at: 16.4, say: 'Arithmoquine the uncle, putting its own number t for a: that is T.' },
    { at: 21.4, say: 'T\'s own number is that arithmoquine. So T says of itself: I am false.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.2, [0.2, 0.4, 0]) }, { at: 27, ...FRONT(10.0, 1.1, -0.6, 10.2, [0.2, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const fill = ease((local - 16.6) / 2.0);
    const corners = [[-1.9, -2.0], [1.9, -2.0], [1.9, 2.0], [-1.9, 2.0]].map(([x, y]) => X(MIR, x, y, 0.1));
    return [
      { id: 'glass', kind: 'slab', material: 'glass', channel: 1, solid: s, pos: MIR, size: [3.6, 3.8, 0.08], tint: '#b9c8d4', grains: 600 },
      ...corners.map((a, i) => ({ id: `frame${i}`, kind: 'bar', material: 'stone', channel: 1, solid: s, a, b: corners[(i + 1) % 4], thick: 0.14, grains: 120 })),
      { id: 'base', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(MIR, 0, -2.25, 0), size: [4.2, 0.35, 0.6], grains: 200 },
      textProp('uncle', UNCLE, X(MIR, 0, -2.25, 0.34), { height: 0.24, material: 'gold', channel: 3, solid: s * fade(local, 10.8, 11.6) }),
      textProp('refl', `~∃b:<T{b}∧Q{${fill > 0.5 ? 't' : 'a'},b}>`, X(MIR, 0, 0.6, 0.12), { height: 0.3, material: 'chalk', channel: 3, solid: s * fade(local, 11.4, 12.2) }),
      { id: 'tbead', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 16.4, 17.0), radius: 0.14, points: [vlerp(X(MIR, -0.9, -2.25, 0.5), X(MIR, 0.35, 0.6, 0.3), fill)], grains: 40 },
    ];
  },
  labels(local) {
    return [
      L('key', 'T: true of · Q: arithmoquine of (our shorthand)', [MIR[0], MIR[1] + 2.45, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('t', `t, the uncle's number: ${short(T_NUM)}`, [MIR[0], MIR[1] - 1.1, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 16.6, 17.2, this.dur - 0.8, this.dur) }),
      L('same', `T's number = the arithmoquine of t: ${SAME ? 'equal, digit for digit' : 'they differ'}`, [MIR[0], MIR[1] - 1.5, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 21.6, 22.2, this.dur - 0.8, this.dur) }),
      L('yr', 'published 1933; the chapter says the ideas came earlier', [-3.0, 2.4, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 1.0, 1.6, 5.2, 5.8) }),
    ];
  },
};

// ---- scene 5: the silver melts ---------------------------------------------------------------------------------------------
const POOL = [0.6, -1.7, 0.2];
const BOUNDED = PIECES.filter((p) => ['closed', 'bounded'].includes(p.kind));
const melt = {
  id: 'melt', dur: 24, title: 'The silver melts',
  beats: [
    { at: 0.4, say: 'Two levels: a sentence about itself, and a statement about whole numbers.' },
    { at: 5.6, say: 'A claim about numbers cannot be both true and false. So TRUE{a} cannot exist.' },
    { at: 11.0, say: 'Truth is not even expressible in TNT: more elusive than theoremhood.' },
    { at: 16.4, say: 'A truth sensor breaks Tarski; a theorem sensor breaks Church. The Crab, both.' },
    { at: 21.0, say: 'Neither forbids a guesser right on every piece it plays, silent on some.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.2, 0, 10.2, [0.2, 0.2, 0]) }, { at: 24, ...FRONT(10.0, 1.8, 0.6, 10.2, [0.2, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const melted = ease((local - 11.2) / 4.0);
    const flicker = local < 11.2 ? (Math.sin(local * 9) > 0 ? '#e8eef4' : '#2a2f36') : '#7d8a96';
    const split = ease((local - 16.6) / 1.6);
    return [
      { id: 'glass', kind: 'slab', material: 'glass', channel: 1, solid: s * (1 - melted), pos: X(MIR, -0.2, -melted * 1.6, 0), size: [3.6, 3.8 * (1 - 0.8 * melted), 0.08], tint: flicker, grains: 600 },
      { id: 'pool', kind: 'water', material: 'water', channel: 1, solid: s, pos: POOL, radius: 2.4, ripple: [0, 0.2, (local % 1.2), 1], ...(melted > 0.3 ? { tint: '#cbd5de' } : {}), grains: 300 },
      { id: 'fluteA', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 16.2, 16.8), a: [-4.2, 2.1 + 0.4 * split, 0.4], b: [-1.4, 2.1 + 0.4 * split, 0.4], thick: 0.07, grains: 90 },
      { id: 'fluteB', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 16.2, 16.8), a: [-4.2, 2.1 - 0.4 * split, 0.4], b: [-1.4, 2.1 - 0.4 * split, 0.4], thick: 0.07, grains: 90 },
    ];
  },
  labels(local) {
    const split = local > 17.4;
    const right = BOUNDED.filter((p) => truthOf(p).value !== null).length;
    return [
      L('vals', `T true ⟹ T false; T false ⟹ T true: ${tarskiWorlds().length} of 2 values fit`, [0.6, 2.75, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 5.8, 6.4, 16.0, 16.4) }),
      L('a', 'truth: Tarski', [-2.8, 2.95, 0.4], { tone: 'gold', size: 'xs', alpha: split ? fade(local, 17.4, 18.0, this.dur - 0.8, this.dur) : 0 }),
      L('b', 'theoremhood: Church', [-2.8, 1.25, 0.4], { tone: 'gold', size: 'xs', alpha: split ? fade(local, 17.4, 18.0, this.dur - 0.8, this.dur) : 0 }),
      L('g', `a guesser that checks bounded pieces: right on all ${right} it plays, silent on G and the napkin`, [0.6, -2.35, 0.4], { tone: 'light', size: 'xs', alpha: fade(local, 21.2, 21.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- what holds the sets up (ep15-stand-l.js): thin rods on the channel and solidity of what they hold -------------------------
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const behind = (p, gap = 0.026) => p.pos[2] - p.size[2] / 2 - gap;
const VERSIONS = stood(versions, (ps) => {
  const b = byId(ps); const out = ps.map((p) => {
    if (/^rung\d$/.test(p.id)) return { ...p, a: [1.59, p.a[1], p.a[2]], b: [2.41, p.b[1], p.b[2]] }; // the rungs meet the rails, not run into them
    if (p.id === 'running') return floated(p, 'still searching: the beads that have not halted keep hopping');
    return p; });
  [0, 1].forEach((i) => { const pl = b.get(`plate${i}`); for (const dx of [-1.5, 1.5]) out.push(rod(`plate${i}-leg${dx < 0 ? 'L' : 'R'}`, [pl.pos[0] + dx, pl.pos[1], behind(pl)], pl)); });
  const h = b.get('halted'); const y = -1.45 - 0.13 - 0.022;
  out.push(strut('roots-rail', [-4.15, y, 0.4], [4.15, y, 0.4], h));
  for (const x of [-4.0, 4.0]) out.push(rod(`roots-rail-leg${x < 0 ? 'L' : 'R'}`, [x, y - 0.022, 0.4], h));
  return out;
});
const LOCK_STOOD = stood(lock, (ps) => {
  const b = byId(ps); const body = b.get('body'); const out = ps.map((p) => (p.id === 'shackle'
    ? { ...p, paths: [p.paths[0].map((q, i) => (i === 0 || i === 4 ? [q[0], LOCK[1] + 1.2 + 0.11, q[2]] : q))] } // its feet on the lock's top, not sunk in it
    : p));
  for (const dx of [-0.7, 0.7]) out.push(rod(`body-leg${dx < 0 ? 'L' : 'R'}`, [LOCK[0] + dx, LOCK[1] - 1.2 + 0.004, LOCK[2]], body));
  const knot = b.get('knot'); const top = knot.paths[0].reduce((m, q) => (q[1] > m[1] ? q : m));
  out.push(strut('knot-hanger', top, [LOCK[0], LOCK[1] + 2.45, 0.05], knot));
  PANES.forEach((_, i) => { const pn = b.get(`pane${i}`); for (const dx of [-0.3, 0.3]) out.push(rod(`pane${i}-leg${dx < 0 ? 'L' : 'R'}`, [pn.pos[0] + dx, pn.pos[1] - 0.8, behind(pn)], pn)); });
  return out;
});
const LISTER = stood(lister, (ps) => {
  const fr = byId(ps).get('frame'); const out = [...ps];
  for (const dx of [-1.8, 1.8]) out.push(rod(`frame-leg${dx < 0 ? 'L' : 'R'}`, [fr.pos[0] + dx, fr.pos[1] - 2.2 + 0.004, fr.pos[2]], fr));
  return out;
});
// The mirror's frame stands a little in front of the glass and rests on the base: the long bars run to the corners, the short ones meet them.
const TARSKI = stood(tarski, (ps) => {
  const C = [[-1.9, -1.935], [1.9, -1.935], [1.9, 2.0], [-1.9, 2.0]].map(([x, y]) => X(MIR, x, y, 0.2)); const T = 0.14;
  return ps.map((p) => {
    const m = /^frame(\d)$/.exec(p.id); if (m) { const i = Number(m[1]); const [a, c] = [C[i], C[(i + 1) % 4]];
      return i % 2 === 0 ? { ...p, a: X(a, i ? T : -T), b: X(c, i ? -T : T) } : { ...p, a: X(a, 0, i === 1 ? T : -T), b: X(c, 0, i === 1 ? -T : T) }; }
    if (p.id === 'tbead') return floated(p, 'the uncle\'s number t, carried up into the blank of the reflection: a marker of the substitution');
    return p; });
});
const MELT = stood(melt, (ps) => {
  const b = byId(ps); const g = b.get('glass'); const out = [...ps]; const bottom = g.pos[1] - g.size[1] / 2;
  for (const dx of [-1.4, 1.4]) out.push(rod(`glass-leg${dx < 0 ? 'L' : 'R'}`, [g.pos[0] + dx, bottom + 0.3, behind(g)], g));
  out.push(rod('fluteA-post', [-4.24, b.get('fluteA').a[1], 0.4], b.get('fluteA')));
  out.push(rod('fluteB-post', [-1.36, b.get('fluteB').b[1], 0.4], b.get('fluteB')));
  return out;
});

// ---- rigor ------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d8.partial': P('the square-root search halts on exactly the squares among 1 to 20 and is still running on the rest, however long it is let run', () => {
    let cases = 0;
    for (const r of ROOTS) { cases += 1; const sq = Number.isInteger(Math.sqrt(r.n)); if (r.halts !== sq || (!sq && rootSearch(r.n, 5000).halts)) return { ok: false, cases, fault: `n=${r.n}` }; }
    return HALTS === 4 ? { ok: true, cases } : { ok: false, cases, fault: String(HALTS) };
  }),
  'halting.d8.church': P('with theoremhood represented, no assignment of "G a theorem?" and "~G a theorem?" survives consistency; without that assumption, G undecidable survives', () => {
    const ok = churchWorlds().length === 0 && gWithoutRepresentation();
    return ok ? { ok: true, cases: 4 } : { ok: false, cases: 4, fault: 'a world survives' };
  }, { cases: 4, domain: 'both answers for G and for ~G' }),
  'halting.d8.diagonal': P('for twenty tables of twenty programs on twenty inputs, the flipped diagonal differs from every row: no table holds its own contrary', () => {
    let cases = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const t = tableOf(20, 20, seed); const c = machine.contrary(t);
      for (let i = 0; i < 20; i += 1) { cases += 1; if (c[i] === t[i][i]) return { ok: false, cases, fault: `seed ${seed} row ${i}` }; }
    }
    return { ok: true, cases };
  }),
  'halting.d8.quine': P('for twenty formulas with a free a, the number of the arithmoquine equals the arithmoquine done on the number alone; so T\'s number is the arithmoquine of t', () => {
    const forms = ['a=a', 'Sa=0', '~a=S0', '(a+a)=S0', '<a=0∧~a=S0>', '~∃b:<T{b}∧Q{a,b}>', '∃b:Q{a,b}', 'T{a}', '~T{a}', 'Q{a,a}', '(a·a)=a', 'SSa=S0', '<T{a}∧T{a}>', '~~a=0', '(S0+a)=SS0', '∃b:b=a', 'Q{S0,a}', '<a=a∧a=a>', 'T{Sa}', '~∃b:Q{a,b}'];
    let cases = 0;
    for (const f of forms) { cases += 1; if (tcode(arithmoquine(f)) !== AQ(tcode(f))) return { ok: false, cases, fault: f }; }
    return SAME ? { ok: true, cases } : { ok: false, cases, fault: 'T' };
  }),
  'halting.d8.tarski': P('T, read at the top level, says it is false: neither truth value agrees with what it says', () => (tarskiWorlds().length === 0 ? { ok: true, cases: 2 } : { ok: false, cases: 2, fault: 'a value fits' }), { cases: 2, domain: 'both truth values of T' }),
  'halting.d8.lister': P('the lister\'s theorems of the toy arithmetic to depth 4 are all true', () => {
    let cases = 0; for (const t of listed) { cases += 1; if (!isTrue(t)) return { ok: false, cases, fault: t }; }
    return { ok: true, cases };
  }),
};

const CAST = [
  part('the two claims', 'ladder', 'brass', 'versions', 'the AI Thesis says the work must go down towards the brain\'s own levels', 'a ladder going down, rung by rung', 'halting.d8.partial',
    'a ladder\'s rungs are all alike; the levels of a brain are not, and the thesis may be false'),
  part('Church\'s proof', 'lock', 'iron', 'lock', 'G fed to a represented theoremhood gives a contradiction whichever way it goes', 'a key that jams the lock turned either way', 'halting.d8.church',
    'a lock either opens or not; the jam stands for a contradiction, not a broken mechanism'),
  part('a decider\'s table and its contrary', 'abacus', 'glass', 'lister', 'every table of answers misses the program built from its flipped diagonal', 'beads in rows, and one row that differs from each', 'halting.d8.diagonal',
    'an abacus row can be set to anything; a decider\'s rows are fixed by the decider'),
  part('Tarski\'s self-image', 'mirror', 'glass', 'tarski', 'the uncle, arithmoquined, has its own number in the blank and speaks of itself', 'a mirror whose reflection carries its own frame\'s inscription', 'halting.d8.quine',
    'TRUE{a} is only supposed; the mirror is a picture of a supposition'),
  part('the pool the silver melts into', 'whirlpool', 'water', 'melt', 'the supposition of a truth predicate dissolves into contradiction', 'silvering that cannot settle melts into a swirling pool', 'halting.d8.tarski',
    'silver never contradicts itself; the result does not forbid a good fallible guesser, human or machine'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  versions: [[0,[-0.45,0.16,-0.01],9.24], [11.8,[-0.25,-1.29,0.1],9.1]],
  grid: [[0,[-0.03,1.25,-0.08],9.83], [4.6,[0,0.14,0.01],7.8]],
  lock: [[0,[1.55,0.3,-0.01],5.5], [11.8,[-2.1,0.9,0],4.6], [31.6,[-0.71,0.17,0.07],6.25]],
  lister: [[0,[-0.05,0.59,0.02],10.2]],
  truthq: [[0,[-0.3,0.1,0],6.4]],
  tarski: [[0,[0.22,0.51,0.01],10.2], [11.8,[0.78,0.31,0.06],8.29]],
  melt: [[0,[0.17,-0.54,0.05],10.2], [6.4,[0.27,-0.83,0.1],10.2], [11.8,[0.26,-1.67,0.26],10.2], [17.2,[0.25,-0.79,0.14],10.2]],
  crabmind: [[0,[0.15,1.0,0],7.6], [11.1,[-0.01,-1.5,0.13],10], [14.4,[0.02,-1.1,0.12],10], [21,[0.04,-0.15,0.03],10]],
});

const DIVE = makeDive({
  id: 'ep15d8', title: 'No key, no mirror: Church and Tarski',
  scenes: phoned([VERSIONS, MORE[0], LOCK_STOOD, LISTER, MORE[1], TARSKI, MELT, MORE[2]], FRAMES),
  credit: { text: 'Church\'s theorem; Tarski\'s undefinability theorem; Halting problem, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Tarski%27s_undefinability_theorem', note: 'A deep dive of episode 15. Captions are original; the toy Gödel coding and every check are computed (js/core/geb/church-cinema.js).' },
  cast: CAST, proofs: { ...PROOFS, ...MORE_PROOFS },
});
export const { PLAY, INDEX, CREDIT } = DIVE;
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS, MODELS };
