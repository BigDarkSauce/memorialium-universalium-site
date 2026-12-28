/**
 * Episode 15, deep dive 9: "The imitation game" (plan s6.dv1; docs/rebuild/geb-study/coverage/s6.json). It branches from
 * the tape scene, where Turing's machine is introduced, and turns to his 1950 test: three rooms joined by speaking tubes
 * that carry only strings, a judge's tally over many games (scripted, not an experiment), Turing's thread through the book,
 * the sum in his sample interrogation with its dropped carry (all sixteen ways of dropping carries tried), the card-guessing
 * figures of the ninth objection, and two keyword-and-template talkers stamping at each other. Every number is computed in
 * js/core/geb/imitation-cinema.js. Built with ep15-kit.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { GAMES, tally, addWithDrops, whichDrops, binomialTail, zScore, respond, converse } from '../../core/geb/imitation-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { rod, strut, stood, floated, phoned } from './ep15-stand-l.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'bent tubes curve round';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';

export const ANCHORS = Object.freeze({
  domain: 'Counting and sealing',
  anchors: Object.freeze([
    Object.freeze({ noun: 'odometer', shares: 'wheels that carry one into the next' }),
    Object.freeze({ noun: 'wax seal', shares: 'presses the same shape onto whatever is under it' }),
    Object.freeze({ noun: 'salt', shares: 'grains heaped and measured by the handful' }),
  ]),
});

// ---- computed -------------------------------------------------------------------------------------------------------------
const TALLY = tally(GAMES);
const A = 34957; const B = 70764; const SHOWN = 105621; const TRUE_SUM = addWithDrops(A, B).sum; const DROPS = whichDrops(A, B, SHOWN);
const N = 400; const PSUIT = 0.25; const Z_T = zScore(130, N, PSUIT); const Z_M = zScore(104, N, PSUIT);
const SD = Math.sqrt(N * PSUIT * (1 - PSUIT));
const TALK = converse('I am afraid people think my mother is watching me.', 20);
const NEW_WORDS = TALK.tags.flat().filter((t) => t === 'new').length; const ALL_WORDS = TALK.tags.flat().length;
const PERSON = 'I feel nobody listens to me';

// ---- scene 1: three rooms ---------------------------------------------------------------------------------------------------
const ROOM = { A: [-3.0, -1.2, -1.2], B: [-3.0, -1.2, 1.6], C: [2.2, -1.2, 0.2] };
const tube = (from) => [X(ROOM[from], 0.9, 0.4, 0), X(vlerp(ROOM[from], ROOM.C, 0.5), 0, 1.2, 0), X(ROOM.C, -0.9, 0.4, 0)];
const along = (path, u) => { const k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))); const f = u * (path.length - 1) - k; return vlerp(path[k], path[k + 1], f); };
const gameAt = (local) => Math.max(0, Math.min(40, Math.floor((local - 4.0) * 1.7)));
const BOARD = [2.2, 1.6, -0.6];
const rooms = {
  id: 'rooms', dur: 28, title: 'Three rooms, one channel',
  beats: [
    { at: 0.4, say: 'Turing\'s game: a judge, by typed notes alone, tells two hidden players apart.' },
    { at: 5.8, say: 'Only strings pass the tubes: no voice, no face, no handwriting.' },
    { at: 11.2, say: 'Midway, a machine takes A\'s place. Does the judge err as often?' },
    { at: 16.6, say: 'A frequency over many games answers it, not one verdict.' },
    { at: 21.4, say: 'No beauty contests for machines: only what typing shows is judged.' },
  ],
  camera: [{ at: 3, pos: [0, 7.4, 7.6], look: [0, -1.0, 0], span: 10.4 }, { at: 16, pos: [4.8, 2.2, 7.4], look: [1.2, -0.4, 0], span: 9.6 }, { at: 28, ...FRONT(10.2, 1.2, 0.6, 10.4, [0.4, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const g = gameAt(local); const machineIn = g > 20;
    const wall = (r, id) => [
      { id: `${id}w0`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(ROOM[r], 0, 0, -0.85), size: [1.8, 0.6, 0.12], grains: 80 },
      { id: `${id}w1`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(ROOM[r], 0, 0, 0.85), size: [1.8, 0.6, 0.12], grains: 80 },
      { id: `${id}w2`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(ROOM[r], -0.9, 0, 0), size: [0.12, 0.6, 1.58], grains: 80 },
    ];
    const capsule = (from, phase) => { const u = ((local * 0.6 + phase) % 1); return along(tube(from), from === 'A' ? u : 1 - u); };
    const strokes = (col, n) => Array.from({ length: n }, (_, i) => ({ id: `t${col}${i}`, kind: 'bar', material: 'chalk', channel: 3, solid: s, a: X(BOARD, (col ? 0.4 : -1.4) + (i % 5) * 0.16 + Math.floor(i / 5) * 0.95 * 0, 0.45 - Math.floor(i / 5) * 0.5, 0.1), b: X(BOARD, (col ? 0.4 : -1.4) + (i % 5) * 0.16 + (i % 5 === 4 ? -0.64 : 0), (i % 5 === 4 ? 0.62 : 0.85) - Math.floor(i / 5) * 0.5, 0.1), thick: 0.02, grains: 0 }));
    const wrongSoFar = (who) => GAMES.slice(0, g).filter((x) => x.a === who && x.wrong).length;
    return [
      { id: 'floor', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [-0.4, -1.55, 0.2], size: [7.4, 0.1, 4.2], grains: 600 },
      ...wall('A', 'a'), ...wall('B', 'b'), ...wall('C', 'c').map((w) => ({ ...w, pos: X(w.pos, 0, 0, 0) })),
      { id: 'tubes', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 2, solid: s, paths: [tube('A'), tube('B')], thick: 0.07, grains: 400 },
      { id: 'capsules', kind: 'spheres', material: 'brass', channel: 2, solid: s * fade(local, 4.0, 4.6), radius: 0.12, points: [capsule('A', 0), capsule('B', 0.5)], tint: '#f0deb5', grains: 0 },
      { id: 'man', kind: 'spheres', material: 'stone', channel: 2, solid: s * (machineIn ? 1 - ease((local - 15.8) / 0.8) : 1), radius: 0.25, points: [X(ROOM.A, 0, 0.1, 0)], tint: '#d8b48c', grains: 60 },
      { id: 'mech', kind: 'gear', material: 'brass', channel: 2, solid: s * (machineIn ? ease((local - 15.8) / 0.8) : 0), pos: X(ROOM.A, 0, 0.3, 0), radius: 0.4, teeth: 10, angle: local * 1.5, thick: 0.14, grains: 0 },
      { id: 'other', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.25, points: [X(ROOM.B, 0, 0.1, 0)], tint: '#c9a27a', grains: 60 },
      { id: 'judge', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.25, points: [X(ROOM.C, 0, 0.1, 0)], grains: 60 },
      { id: 'board', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: BOARD, size: [3.6, 2.0, 0.1], tint: DARK, grains: 300 },
      ...strokes(0, wrongSoFar('man')), ...strokes(1, wrongSoFar('machine')),
    ];
  },
  labels(local) {
    const g = gameAt(local); const a = fade(local, 4.4, 5.0, this.dur - 0.8, this.dur);
    const w = (who) => GAMES.slice(0, g).filter((x) => x.a === who && x.wrong).length;
    return [
      L('h0', `with the man: wrong ${w('man')} of ${Math.min(g, 20)}`, X(BOARD, -0.9, 1.3, 0.1), { tone: 'sand', size: 'xs', alpha: a }),
      L('h1', `with the machine: wrong ${w('machine')} of ${Math.max(0, g - 20)}`, X(BOARD, 0.9, 1.3, 0.1), { tone: 'gold', size: 'xs', alpha: a }),
      L('scr', `scripted data, not an experiment: ${TALLY.man} against ${TALLY.machine}`, X(BOARD, 0, -1.4, 0.1), { tone: 'dim', size: 'xs', alpha: fade(local, 17.0, 17.6, this.dur - 0.8, this.dur) }),
      ...['A', 'B', 'C'].map((r) => L(`r${r}`, r === 'C' ? 'C, the judge' : r, X(ROOM[r], 0, -0.6, 0.9), { tone: 'light', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) })),
    ];
  },
};

// ---- scene 2: a thread through the book --------------------------------------------------------------------------------------
const STOPS = [['1936', 'computable numbers, halting'], ['1948', 'Turochamp, a chess program'], ['1950', 'the imitation game'], ['1952', 'patterns from local rules']];
const stopAt = (i) => [-3.3 + i * 2.2, 0.2 + 0.5 * Math.sin(i * 1.3), 0];
const thread = {
  id: 'thread', dur: 20, title: 'Turing\'s thread',
  beats: [
    { at: 0.4, say: 'Turing\'s 1936 paper gave us his machines and the unsolvable halting problem.' },
    { at: 5.8, say: 'He wrote a chess program, Turochamp, and studied patterns grown by local rules.' },
    { at: 11.0, say: 'By 2000, he predicted, judges would be right at most 70% in five minutes.' },
    { at: 16.0, say: 'And talk of machines thinking would pass without contradiction.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 9.8, [0, 0.3, 0]) }, { at: 20, ...FRONT(9.8, 1.1, 0.6, 9.8, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    const path = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [-4.4 + 8.8 * u, 0.2 + 0.5 * Math.sin(u * 4 * 1.3 * 0.86) - 0.55, -0.2]; });
    return [
      { id: 'ribbon', kind: 'band', material: 'gold', channel: 1, solid: s, path, width: 0.22, twist: 0, closed: false, grains: 400 },
      ...STOPS.map(([y], i) => ({ id: `plate${i}`, kind: 'slab', material: 'iron', channel: 2, solid: s * fade(local, 2.6 + i * 0.6, 3.2 + i * 0.6), pos: X(stopAt(i), 0, 0.55, 0), size: [1.9, 1.2, 0.1], grains: 150 })),
      ...STOPS.map(([y, t], i) => textProp(`y${i}`, y, X(stopAt(i), 0, 0.82, 0.12), { height: 0.36, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 2.8 + i * 0.6, 3.4 + i * 0.6) })),
      textProp('pred', 'about 2000: a judge right at most 70% after five minutes', [0, 2.4, 0], { height: 0.24, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 11.0, 11.8) }),
    ];
  },
  labels(local) {
    return STOPS.map(([, t], i) => L(`s${i}`, t, X(stopAt(i), 0, 0.3 - [0, 0.3, 0.3, 0.2][i], 0.3), { fixed: i === 1, tone: 'light', size: 'xs', alpha: fade(local, 3.4 + i * 0.6, 4.0 + i * 0.6, this.dur - 0.8, this.dur) }));
  },
};

// ---- scene 3: the odometer ----------------------------------------------------------------------------------------------------
const WHEEL = (c) => [1.6 - c * 0.95, -0.4, 0.2]; // c = 0 is the units wheel, on the right
const SUM_DIG = String(SHOWN).split('').reverse().map(Number); const TRUE_DIG = String(TRUE_SUM).split('').reverse().map(Number);
const colAt = (local) => Math.max(-1, Math.min(5, Math.floor((local - 3.8) / 1.3)));
const SLIDES = ['hardware', 'program', 'programmer', 'symbol', 'self'];
const odometer = {
  id: 'odometer', dur: 26, title: 'A dropped carry',
  beats: [
    { at: 0.4, say: 'Turing\'s sample: 34957 plus 70764, after thirty seconds, gives 105621.' },
    { at: 5.8, say: 'The true sum is 105721. One carry, into the hundreds, was dropped.' },
    { at: 11.2, say: 'Of all sixteen ways to drop carries, only that one gives 105621.' },
    { at: 16.4, say: 'A fluke, a flaw, a planted ploy, an honest slip, or a joke?' },
    { at: 21.4, say: 'The wheels show where the error is, not which of these made it.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 9.6, [0, 0.4, 0]) }, { at: 26, ...FRONT(9.8, 1.4, -0.6, 9.6, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const c = colAt(local);
    const wheels = Array.from({ length: 6 }, (_, k) => ({ id: `wheel${k}`, kind: 'disc', material: 'brass', channel: 2, solid: s, pos: WHEEL(k), radius: 0.55, thick: 0.7, rot: [0, Math.PI / 2, (k <= c ? SUM_DIG[k] ?? 0 : 0) * 0.628 + local * 0.02], grains: 140 }));
    const digits = Array.from({ length: 6 }, (_, k) => textProp(`d${k}`, String(SUM_DIG[k] ?? 0), X(WHEEL(k), 0, 0.15, 0.62), { height: 0.5, material: k === 2 ? 'rust' : 'gold', channel: 3, solid: s * (k <= c ? fade(local, 3.8 + k * 1.3 + 0.4, 3.8 + k * 1.3 + 0.9) : 0) }));
    // the carry pin: hops to the next wheel after each column that carries; out of the tens it falls and rolls away
    const hop = Math.max(0, Math.min(5, (local - 3.8) / 1.3)); const k = Math.floor(hop); const u = hop - k;
    const lost = k >= 2 && local < 22;
    const pin = lost ? [lerp(WHEEL(2)[0], WHEEL(2)[0] + 2.4, ease((local - (3.8 + 2 * 1.3)) / 2.2)), WHEEL(2)[1] + 0.7 - 1.75 * ease((local - (3.8 + 2 * 1.3)) / 0.9), 0.9] : vlerp(X(WHEEL(k), 0, 0.75, 0.5), X(WHEEL(Math.min(5, k + 1)), 0, 0.75, 0.5), ease(u));
    return [
      { id: 'table', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [-0.8, -1.25, 0.2], size: [7.2, 0.25, 2.2], grains: 500 },
      { id: 'axle', kind: 'bar', material: 'iron', channel: 1, solid: s, a: X(WHEEL(5), -0.6, 0, 0), b: X(WHEEL(0), 0.6, 0, 0), thick: 0.05, grains: 80 },
      ...wheels, ...digits,
      { id: 'pin', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 3.8, 4.2), radius: 0.09, points: [pin], grains: 0 },
      textProp('add1', '  34957', [-0.8, 2.6, 0], { height: 0.42, material: 'chalk', channel: 3, solid: s }),
      textProp('add2', '+ 70764', [-0.8, 2.05, 0], { height: 0.42, material: 'chalk', channel: 3, solid: s }),
      ...SLIDES.map((t, i) => ({ id: `slide${i}`, kind: 'slab', material: 'glass', channel: 1, solid: s * fade(local, 16.4 + i * 0.8, 17.0 + i * 0.8), pos: [3.6, -0.6 + i * 0.6, -0.4 - i * 0.05], size: [1.9, 0.5, 0.04], tint: ['#9fc4ff', '#9fe6c0', '#ffd88a', '#f0a8c8', '#e8e8f0'][i], grains: 60 })),
    ];
  },
  labels(local) {
    return [
      L('true', `true sum: ${TRUE_SUM} · shown: ${SHOWN}`, [-0.8, 1.45, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 6.0, 6.6, this.dur - 0.8, this.dur) }),
      L('ways', `dropped carries tried: ${DROPS.tried}; giving ${SHOWN}: ${DROPS.giving.length} (the tens into the hundreds)`, [-0.8, 1.05, 0.6], { tone: 'light', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      ...SLIDES.map((t, i) => L(`sl${i}`, t, [3.6, -0.6 + i * 0.6, 0.0], { tone: i === 4 ? 'ember' : 'sand', size: 'xs', alpha: fade(local, 17.0 + i * 0.8, 17.6 + i * 0.8, this.dur - 0.8, this.dur) })),
      L('self', 'a joke: no wheel can show an intention', [3.2, 2.9, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 21.6, 22.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: cards and salt --------------------------------------------------------------------------------------------------
const HEAPS = [['chance', 100], ['telepath', 130], ['machine', 104]];
const heapX = (i) => -2.6 + i * 2.6; const hY = (k) => -1.6 + (k / 140) * 3.6;
const cards = {
  id: 'cards', dur: 22, title: 'Nine objections, and the ninth',
  beats: [
    { at: 0.4, say: 'Turing answered nine objections; the book takes most up in later chapters.' },
    { at: 5.6, say: 'The ninth, extra-sensory perception: with four suits, chance is 100 hits in 400.' },
    { at: 11.0, say: 'A telepath\'s 130 lies 3.46 deviations above chance; the machine\'s 104, 0.46.' },
    { at: 16.2, say: 'Real telepathy would spoil the test\'s design, not show machines cannot think.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 9.6, [0, 0.2, 0]) }, { at: 22, ...FRONT(9.8, 1.2, 0.6, 9.6, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    return [
      ...HEAPS.map(([, k], i) => ({ id: `heap${i}`, kind: 'cloud', material: 'salt', grains: 700, glow: 1.0, at: (j, g) => { const y = -1.6 + (hY(k) + 1.6) * g(1); return [heapX(i) + (g(2) - 0.5) * 0.9, y, (g(3) - 0.5) * 0.6]; } })),
      { id: 'chance', kind: 'tubes', material: 'thread', channel: 1, solid: s, straight: true, paths: [[[-3.8, hY(100), 0.4], [3.8, hY(100), 0.4]]], thick: 0.025, grains: 150 },
      { id: 'sd', kind: 'tubes', material: 'thread', channel: 1, solid: s * 0.6 * fade(local, 11.0, 11.8), straight: true, paths: [1, 2, 3].map((m) => [[-3.8, hY(100 + m * SD), 0.4], [3.8, hY(100 + m * SD), 0.4]]), thick: 0.01, grains: 120 },
      { id: 'jars', kind: 'bar', material: 'glass', channel: 2, solid: s * 0.6, a: [-3.8, -1.62, 0.5], b: [3.8, -1.62, 0.5], thick: 0.05, grains: 100 },
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      ...HEAPS.map(([n, k], i) => L(`h${i}`, `${n}: ${k}`, [heapX(i), hY(k) + 0.35, 0.5], { tone: i === 1 ? 'ember' : 'light', size: 'xs', alpha: a })),
      L('sd', `one deviation: ${SD.toFixed(2)} hits · z: ${Z_T.toFixed(2)} and ${Z_M.toFixed(2)} · chance of 130 or more: ${binomialTail(N, PSUIT, 130).toExponential(1)}`, [0, 2.6, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 5: seals that stamp each other ------------------------------------------------------------------------------------
const RACK = (side) => [side * 3.0, 0.3, 0];
const lineNow = (local) => Math.max(0, Math.min(TALK.lines.length - 2, Math.floor((local - 11.4) / 1.1)));
const seals = {
  id: 'seals', dur: 30, title: 'Templates facing templates',
  beats: [
    { at: 0.4, say: 'Spot a keyword, pick a stored template, fill its blank with the partner\'s words.' },
    { at: 6.0, say: 'Facing a person it can seem warm: the person supplies the meaning.' },
    { at: 11.4, say: 'Facing another template machine, the echoes turn empty and ungrammatical.' },
    { at: 16.8, say: 'Every word out was stored or copied: in twenty turns, not one new.' },
    { at: 22.0, say: 'The ELIZA effect: we explain a program by the one model we know.' },
    { at: 26.6, say: 'Keep the test as it is; just judge with all your wits.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.9, 0, 10.4, [0, 0.3, 0]) }, { at: 30, ...FRONT(10.0, 1.3, 0.6, 10.4, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const press = (side) => 0.25 * Math.max(0, Math.sin(local * 2.2 + (side > 0 ? Math.PI : 0)));
    const out = [
      ...[-1, 1].flatMap((side) => [
        { id: `wall${side}`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(RACK(side), side * 0.6, 0, -0.4), size: [0.3, 3.2, 1.4], grains: 300 },
        ...[0, 1, 2].map((q) => ({ id: `seal${side}${q}`, kind: 'disc', material: 'wax', channel: 2, solid: s, pos: X(RACK(side), -side * press(side) * (q === 1 ? 1 : 0.3), 0.9 - q * 0.9, 0), radius: 0.32, thick: 0.25, rot: [0, Math.PI / 2, 0], tint: side < 0 ? '#b8452e' : '#2e5fb8', grains: 80 })),
      ]),
      { id: 'strip', kind: 'band', material: 'chalk', channel: 1, solid: s, path: [[-2.6, -1.55, 0.3], [0, -1.6, 0.4], [2.6, -1.55, 0.3]], width: 0.5, twist: 0, closed: false, grains: 300 },
      { id: 'lever', kind: 'bar', material: 'iron', channel: 1, solid: s * 0.5, a: X(RACK(-1), -0.4, -1.5, 0.3), b: X(RACK(-1), -0.4, 1.5, 0.3), thick: 0.02, grains: 40 },
    ];
    if (local < 11.2) {
      out.push({ id: 'person', kind: 'cloud', material: 'sand', grains: 500, at: (j, g) => { const h = g(1); const r = (h > 0.75 ? 0.25 : 0.38 * (1 - h * 0.6)) * Math.sqrt(g(2)); const a = g(3) * 6.283; return [3.0 + r * Math.cos(a), -1.2 + h * 2.4, r * Math.sin(a)]; } });
    }
    return out;
  },
  labels(local) {
    const k = lineNow(local); const a = fade(local, 11.6, 12.0, this.dur - 0.8, this.dur);
    return [
      L('p', `person: "${PERSON}"`, [0, 2.45, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 6.2, 6.6, 11.0, 11.4) }),
      L('r', `template: "${respond(PERSON)}"`, [0, 2.05, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 7.4, 7.8, 11.0, 11.4) }),
      L('l1', `${k % 2 ? 'B' : 'A'}: "${TALK.lines[k + 1]}"`, [0, 2.45, 0], { tone: k % 2 ? 'thread' : 'ember', size: 'xs', alpha: a }),
      L('n', `words out: ${ALL_WORDS}, stored or copied; new: ${NEW_WORDS}`, [0, 1.95, 0.4], { tone: 'light', size: 'xs', alpha: fade(local, 17.0, 17.6, this.dur - 0.8, this.dur) }),
      L('dash', 'the keyword lever: the part a seal cannot show', X(RACK(-1), -0.4, 1.9, 0.3), { tone: 'dim', size: 'xs', alpha: fade(local, 3.0, 3.6, 10.8, 11.4) }),
    ];
  },
};

// ---- what holds the sets up (ep15-stand-l.js): thin rods on the channel and solidity of what they hold -------------------------
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const FLOOR_TOP = -1.5; // the rooms' floor slab
const ROOMS = stood(rooms, (ps) => {
  const b = byId(ps); const fl = b.get('floor'); const out = [...ps];
  for (const x of [-3.9, 3.1]) for (const z of [-1.7, 2.1]) out.push(rod(`floor-leg${x < 0 ? 'L' : 'R'}${z < 0 ? 'B' : 'F'}`, [x, -1.6, z], fl));
  [['A', -0.5], ['B', 0.9]].forEach(([r, z]) => out.push(rod(`tubes-post${r}`, [-0.4, -0.06, z], b.get('tubes'), { floorY: FLOOR_TOP })));
  [['man', 'A', -1.3], ['other', 'B', -1.3], ['judge', 'C', -1.3]].forEach(([id, r, y]) => out.push(rod(`${id}-stem`, [ROOM[r][0], y, ROOM[r][2]], b.get(id), { floorY: FLOOR_TOP })));
  out.push(rod('mech-post', [ROOM.A[0], -0.9, ROOM.A[2]], b.get('mech'), { floorY: FLOOR_TOP }));
  for (const dx of [-1.0, 1.0]) out.push(rod(`board-leg${dx < 0 ? 'L' : 'R'}`, [BOARD[0] + dx, 0.9, BOARD[2] - 0.05 - 0.026], b.get('board'), { floorY: FLOOR_TOP }));
  return out;
});
const THREAD = stood(thread, (ps) => {
  const b = byId(ps); const rib = b.get('ribbon'); const out = [...ps];
  [1, 14, 28].forEach((k, i) => out.push(rod(`ribbon-post${i}`, rib.path[k], rib)));
  STOPS.forEach((_, i) => { const pl = b.get(`plate${i}`); out.push(rod(`plate${i}-post`, [pl.pos[0], pl.pos[1], pl.pos[2] - 0.05 - 0.026], pl)); });
  return out;
});
const ODOMETER = stood(odometer, (ps) => {
  const b = byId(ps); const tb = b.get('table'); const out = ps.map((p) => (p.id === 'pin' ? floated(p, 'the carry pin in flight: it hops from wheel to wheel and falls away') : p));
  for (const x of [-4.2, 2.6]) for (const z of [-0.7, 1.1]) out.push(rod(`table-leg${x < 0 ? 'L' : 'R'}${z < 0 ? 'B' : 'F'}`, [x, -1.375, z], tb));
  const tableTop = -1.125;
  [WHEEL(5)[0] - 0.5, WHEEL(0)[0] + 0.5].forEach((x, i) => out.push(rod(`axle-post${i}`, [x, WHEEL(0)[1] - 0.05, WHEEL(0)[2]], b.get('axle'), { floorY: tableTop })));
  // the slides lean back one behind another: a slanted rail behind them, one length per slide, the lowest down to the floor
  const zAt = (y) => -0.455 - (y + 0.6) / 12; const yOf = (i) => -0.6 + i * 0.6;
  SLIDES.forEach((_, i) => { const sl = b.get(`slide${i}`); for (const x of [2.9, 4.3]) {
    const side = x < 3.6 ? 'L' : 'R'; const top = yOf(i) + 0.2; const bottom = i ? yOf(i - 1) + 0.26 : null;
    out.push(i ? strut(`slide${i}-rail${side}`, [x, top, zAt(top)], [x, bottom, zAt(bottom)], sl) : rod(`slide${i}-rail${side}`, [x, top, zAt(top)], sl)); } });
  return out;
});
const CARDS = stood(cards, (ps) => {
  const b = byId(ps); const ch = b.get('chance'); const out = ps.map((p) => (p.id === 'sd' ? floated(p, 'deviation marks drawn across the heaps: a diagram of the spread, not a thing') : p));
  for (const x of [-3.8, 3.8]) out.push(rod(`chance-post${x < 0 ? 'L' : 'R'}`, [x, hY(100) + 0.02, 0.4], ch));
  return out;
});
const SEALS = stood(seals, (ps) => {
  const b = byId(ps); const out = [...ps];
  for (const side of [-1, 1]) {
    const w = b.get(`wall${side}`); for (const z of [-0.9, 0.1]) out.push(rod(`wall${side < 0 ? 'L' : 'R'}-leg${z < 0 ? 'B' : 'F'}`, [w.pos[0], -1.3, z], w));
    for (const q of [0, 1, 2]) { const sl = b.get(`seal${side}${q}`); const face = sl.pos[0] + side * 0.125;
      out.push(strut(`seals-arm-${side < 0 ? 'L' : 'R'}${q}`, [side * 3.45, sl.pos[1], 0], [face + side * 0.01, sl.pos[1], 0], sl, { thick: 0.06 })); }
  }
  const st = b.get('strip'); [-2.4, 0, 2.4].forEach((x, i) => out.push(rod(`strip-leg${i}`, [x, x ? -1.59 : -1.62, 0.35 + (x ? 0 : 0.05)], st)));
  return out;
});

// ---- rigor ---------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d9.tally': P('over the forty scripted games the tally on the board is the count of the judge\'s wrong calls, column by column, game by game', () => {
    let cases = 0;
    for (let g = 0; g <= 40; g += 1) { cases += 1; const part2 = tally(GAMES.slice(0, g)); if (part2.man + part2.machine !== GAMES.slice(0, g).filter((x) => x.wrong).length) return { ok: false, cases, fault: `game ${g}` }; }
    return { ok: true, cases };
  }),
  'halting.d9.carry': P('34957 + 70764 = 105721; of the sixteen ways to drop the carries out of the four columns that carry, exactly one gives 105621: the carry out of the tens', () => {
    const one = DROPS.giving.length === 1 && DROPS.giving[0].drops.join() === '1';
    return TRUE_SUM === 105721 && DROPS.tried === 16 && one ? { ok: true, cases: 16 } : { ok: false, cases: 16, fault: JSON.stringify(DROPS.giving) };
  }, { cases: 16, domain: 'every set of dropped carries' }),
  'halting.d9.cards': P('400 guesses at four suits: mean 100, deviation 8.66; 130 is 3.46 deviations up and 104 only 0.46, and the exact chance of 130 or more is under one in a thousand', () => {
    const ok = Math.abs(SD - 8.66) < 0.01 && Math.abs(Z_T - 3.46) < 0.01 && Math.abs(Z_M - 0.46) < 0.01 && binomialTail(N, PSUIT, 130) < 1e-3 && Math.abs(binomialTail(N, PSUIT, 0) - 1) < 1e-9;
    return ok ? { ok: true, cases: N + 1 } : { ok: false, cases: N + 1, fault: 'the figures' };
  }),
  'halting.d9.eliza': P('two template talkers facing each other for twenty turns: every word each says is in its stock or was said before; not one is new', () => (NEW_WORDS === 0 && TALK.lines.length === 21 ? { ok: true, cases: ALL_WORDS } : { ok: false, cases: ALL_WORDS, fault: `${NEW_WORDS} new` })),
};

const CAST = [
  part('the machine in room A', 'clockwork', 'brass', 'rooms', 'a mechanism takes a player\'s place, and only typed strings reach the judge', 'brass clockwork wheeled into a room, speaking only through tubes', 'halting.d9.tally',
    'the two columns can match while the rooms hold different things: exactly what the test leaves untested'),
  part('a sum with a dropped carry', 'odometer', 'brass', 'odometer', 'column addition with one carry lost gives 105621', 'wheels that turn column by column, the carry pin dropping at the hundreds', 'halting.d9.carry',
    'no picture of wheelwork can depict an intention: it localises the error but cannot explain it'),
  part('guesses heaped', 'salt', 'salt', 'cards', 'hits out of 400 guesses, measured against chance', 'heaps of salt against a thread at 100', 'halting.d9.cards',
    'a heap is a quantity; the test of telepathy is a probability, which no heap shows'),
  part('a template', 'wax seal', 'wax', 'seals', 'a stored shape pressed onto whatever words are put under it', 'a seal stamping the same shape on any wax', 'halting.d9.eliza',
    'the keyword lever behind each seal is the part a seal picture cannot show, and the warmth comes from the person'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  rooms: [[0,[0.03,-0.81,-0.2],10.4], [6.6,[0.53,-0.63,-0.15],10.05], [14.1,[1.07,-0.09,-0.17],9.64], [24.6,[0.62,0.27,-0.01],10.28]],
  thread: [[0,[0,-0.18,0.05],9.8], [11.8,[0.01,0.2,0.02],9.08]],
  odometer: [[0,[-0.8,0.9,0],7.4], [17,[0.2,0.9,0],8.6]],
  cards: [[0,[-0.05,-0.22,0.05],9.6]],
  seals: [[0,[0.03,-0.05,-0.01],10.4], [6.8,[0,0.4,0],7.8], [12.2,[0.03,-0.05,-0.01],9.6]],
});

const DIVE = makeDive({
  id: 'ep15d9', title: 'The imitation game',
  scenes: phoned([ROOMS, THREAD, ODOMETER, CARDS, SEALS], FRAMES),
  credit: { text: 'Turing test; Computing Machinery and Intelligence; ELIZA, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Turing_test', note: 'A deep dive of episode 15. Captions are original; the forty games are a script, labelled so; every sum, figure and reply is computed (js/core/geb/imitation-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
export const { PLAY, INDEX, CREDIT, makeEpisode } = DIVE;
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
