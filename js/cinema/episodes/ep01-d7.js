/**
 * Episode 1, deep dive 7: "Searching for a proof, and changing the space" (plan s6.dv3; docs/rebuild/geb-study/phase3/
 * ch18.md, sections on theorem proving, the dog and the fence, and AI applied to mathematics). It branches from the endless
 * field of MIU theorems.
 *   spike    wax tablets pushed onto an iron spike: a goal split into halves, never bottoming out, while the halves laid
 *            end to end measure the road exactly (1 − 1/2^n for n = 1 to 24); backward chaining answers yes or unknown.
 *   yard     a dog, a fence, a gate fifty feet away: straight distance 10 feet, path distance 100.5; contours of sand
 *            re-form around the gate; both distances computed at 24 positions of the walk.
 *   islands  stone islands joined by bridges (close by derivation), glass towers lit together (close by analogy), a brass
 *            marble rolling toward simpler forms, salt facets growing from a seed up to a chalk boundary; Goldbach checked
 *            for every even number 4 to 200.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { miu } from '../../core/geb/index.js';
import { halves, backchain, YARD, pathDistance, straightDistance, walkPositions, primes, goldbach } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, board, cloud, trail, win, every } from './ep01-parts.js';
import { up, standSet as set } from './ep01-stand.js';

/** A wax tablet pierced at its middle, lying flat: the spike runs through its hole. */
const HOLE = Array.from({ length: 12 }, (_, k) => [0.07 * Math.cos((-k / 12) * Math.PI * 2), 0.07 * Math.sin((-k / 12) * Math.PI * 2)]);
const tablet = (pos, t, o) => ({ kind: 'extrude', material: 'wax', channel: 2, pos, rot: [Math.PI / 2, 0, 0], outline: [[-0.75, -0.45], [0.75, -0.45], [0.75, 0.45], [-0.75, 0.45]], holes: [HOLE], depth: t, bevel: Math.min(0.01, t * 0.2), g: 50, ...o });

// ---- the numbers ------------------------------------------------------------------------------------------------------
const SYSTEMS = ['TNT', 'Peano arithmetic', 'Principia Mathematica', 'the pq-system', 'the MIU-system', 'ZF set theory', 'Robinson arithmetic', 'the propositional calculus', 'Presburger arithmetic', 'chess'];
const FACTS = Object.freeze(['all formal arithmetics are incomplete', 'TNT is a formal arithmetic', 'Peano arithmetic is a formal arithmetic', 'Robinson arithmetic is a formal arithmetic']);
const RULES = Object.freeze(SYSTEMS.map((x) => Object.freeze({ if: [`${x} is a formal arithmetic`, 'all formal arithmetics are incomplete'], then: `${x} is incomplete` })));
const GOALS = SYSTEMS.flatMap((x) => [`${x} is incomplete`, `${x} is a formal arithmetic`]);
const WALK = walkPositions(24);
const PATH0 = pathDistance(YARD.dog); const STRAIGHT0 = straightDistance(YARD.dog);
const EVENS = Array.from({ length: 99 }, (_, k) => 4 + 2 * k);
const PAIRS = Object.freeze([['MI', 'MUIIU'], ['MI', 'MIU'], ['MI', 'MUI'], ['MII', 'MIIII'], ['MI', 'MIUIU'], ['MII', 'MIIU'], ['MIIII', 'MUI'], ['MIIII', 'MIU'], ['MI', 'MIIUIIU'], ['MIU', 'MIUIU'],
  ['MII', 'MUI'], ['MI', 'MIIIIU'], ['MIIII', 'MIIIIIIII'], ['MI', 'MUIU'], ['MII', 'MUIU'], ['MI', 'MIUU'], ['MIIII', 'MIUU'], ['MI', 'MUUII'], ['MII', 'MUIIU'], ['MI', 'MIIII']]);
const DIST = PAIRS.map(([a, b]) => miu.search(a, b, { maxLength: 16 }).length - 1);
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

// ---- scene 1: the spike and the road ----------------------------------------------------------------------------------------
const SPIKE_X = -1.7; const ROAD = [0.1, 3.1];
function spike(l) {
  const k = l < 12.6 ? 1 : 7; // tablets on the spike: the goal, then halves of halves
  const tabs = Array.from({ length: k }, (_, i) => { const t = 0.22 * 0.62 ** i; return { t, y: -1.85 + Array.from({ length: i }, (_, j) => 0.22 * 0.62 ** j + 0.02).reduce((a, b) => a + b, 0) + t / 2 }; });
  const L = ROAD[1] - ROAD[0]; const walker = l < 12.6 ? ROAD[0] : ROAD[0] + L * Math.min(1, (l - 13) / 8);
  const segs = Array.from({ length: 8 }, (_, i) => { const a = ROAD[0] + L * (1 - 0.5 ** i); const b = ROAD[0] + L * (1 - 0.5 ** (i + 1)); return { a, b, i }; });
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7, 0.3, 2.6], g: 220 },
    { kind: 'bar', material: 'iron', channel: 2, a: [SPIKE_X, -1.9, 0], b: [SPIKE_X, 1.2, 0], thick: 0.05, g: 60, to: 2 },
    ...tabs.map(({ t, y }) => tablet([SPIKE_X, y, 0], t, { to: 2 })),
    cloud('sand', [(ROAD[0] + ROAD[1]) / 2, -1.85, 0.7], [L + 0.4, 0.05, 0.4], { g: 400, to: 2 }),
    { kind: 'text', text: 'A', pos: [ROAD[0], -1.4, 0.7], height: 0.32, material: 'stone', channel: 3, to: 2 },
    { kind: 'text', text: 'B', pos: [ROAD[1], -1.4, 0.7], height: 0.32, material: 'stone', channel: 3, to: 2 },
    ...segs.map(({ a, b, i }) => ({ kind: 'bar', material: i % 2 ? 'gold' : 'brass', channel: 2, a: [a + 0.01, -1.86, 0.7], b: [b - 0.01, -1.86, 0.7], thick: 0.04, g: 30, from: 1, to: 2 })),
    { kind: 'spheres', material: 'stone', channel: 1, points: [[walker, -1.7, 0.95]], radius: 0.14, g: 40, to: 2 },
    // the query: a goal, its subgoal, a fact
    ...up(board([0, 1.5, 0], ['goal: is Principia incomplete?'], { h: 0.24, mat: 'stone', ink: 'gold', pad: 0.4, g: 120, from: 2 })),
    ...up(board([0, 0.35, 0], ['subgoal: is it a formal arithmetic?'], { h: 0.24, mat: 'stone', ink: 'gold', pad: 0.4, g: 120, from: 2 })),
    ...up(board([0, -0.85, 0], ['fact: all formal arithmetics', 'are incomplete'], { h: 0.24, mat: 'iron', ink: 'gold', pad: 0.4, g: 140, from: 2 })),
    { kind: 'text', text: 'unknown', pos: [0, -1.65, 0.4], height: 0.36, font: 'serif', material: 'chalk', channel: 3, from: 2, alpha: win(l, 31, 31.8) },
  ];
}

// ---- scene 2: the yard ------------------------------------------------------------------------------------------------------
const S = 0.05; const OX = -1.25;
const toW = ([x, y], h = -1.85) => [OX + x * S, h, -y * S];
const contourPoints = (metric, levels, seed) => (j, n) => {
  // rejection sampling with a bounded loop: a point of the yard close to one of the contour levels
  for (let t = 0; t < 60; t += 1) {
    const u = (((j * 61 + t) * 0.618034 + seed) % 1); const v = (((j * 61 + t) * 0.7548777 + seed * 0.3) % 1);
    const p = [-30 + u * 105, -45 + v * 90]; const d = metric(p);
    if (levels.some((c) => Math.abs(d - c) < 0.9)) return toW(p, -1.84);
  }
  return toW([-30, -45], -1.84);
};
const straightLevels = [10, 20, 30, 40, 50, 60]; const pathLevels = [10, 25, 40, 55, 70, 85, 100, 115];
function yard(l) {
  const k = Math.max(0, Math.min(WALK.length - 1, Math.floor((l - 14) / 0.8)));
  const dog = l < 6 ? YARD.dog : l < 14 ? [0, -5 + 4.2 * Math.min(1, (l - 6) / 1.5)] : WALK[k];
  return [
    cloud('sand', [OX + 1.1, -1.9, 0], [6.2, 0.04, 4.6], { g: 600, k: 0.5 }),
    { kind: 'tubes', material: 'iron', channel: 2, paths: [[toW([-30, 0], -1.65), toW([49, 0], -1.65)], [toW([51, 0], -1.65), toW([75, 0], -1.65)]], thick: 0.025, g: 160 },
    { kind: 'tubes', material: 'iron', channel: 2, paths: Array.from({ length: 11 }, (_, i) => { const x = -30 + i * 10.5; return x > 48 && x < 52 ? [toW([x + 3, 0], -1.9), toW([x + 3, 0], -1.55)] : [toW([x, 0], -1.9), toW([x, 0], -1.55)]; }), thick: 0.03, g: 80 },
    { kind: 'bar', material: 'chalk', channel: 2, a: toW([-1.6, 5], -1.8), b: toW([1.6, 5], -1.8), thick: 0.07, g: 50 },
    { kind: 'spheres', material: 'stone', channel: 1, points: [toW(dog, -1.75)], radius: 0.09, g: 40 },
    { kind: 'cloud', material: 'sand', body: false, g: 900, k: 1.1, points: contourPoints(straightDistance, straightLevels, 0.11), to: 1 },
    { kind: 'cloud', material: 'sand', body: false, g: 1100, k: 1.1, points: contourPoints(pathDistance, pathLevels, 0.37), from: 1 },
    { kind: 'bar', material: 'brass', channel: 2, a: [OX + 3.3, -1.9, -1.4], b: [OX + 3.3, -1.0, -1.4], thick: 0.05, g: 40 },
    { kind: 'disc', material: 'brass', channel: 2, pos: [OX + 3.3, -0.9, -1.4], radius: 0.22, thick: 0.08, rot: [-Math.PI / 2.4, 0, 0], g: 60 },
  ];
}

// ---- scene 3: the islands ---------------------------------------------------------------------------------------------------
const ISL = { a: [-2.0, -0.6], b: [-1.0, -0.9], c: [2.1, -1.4], d: [2.4, 0.8], slope: [0.2, 0.6], salt: [-1.6, 1.2] };
const flat = [Math.PI / 2, 0, 0];
const isl = (key, r = 0.5, extra = {}) => ({ kind: 'disc', material: 'stone', channel: 1, pos: [ISL[key][0], -1.85, ISL[key][1]], radius: r, thick: 0.2, rot: flat, g: 90, ...extra });
function islands(l) {
  const roll = Math.min(1, Math.max(0, (l - 13) / 3));
  const crystal = Math.min(1, Math.max(0, (l - 18) / 4));
  return [
    { kind: 'water', material: 'water', channel: 2, pos: [0, -1.95, 0], radius: 4.6, g: 400 },
    isl('a', 0.55), isl('b', 0.5),
    { kind: 'bar', material: 'stone', channel: 1, a: [ISL.a[0] + 0.4, -1.72, ISL.a[1]], b: [ISL.b[0] - 0.35, -1.72, ISL.b[1]], thick: 0.06, g: 40 },
    isl('c', 0.55), isl('d', 0.55),
    { kind: 'slab', material: 'glass', channel: 2, pos: [ISL.c[0], -1.15, ISL.c[1]], size: [0.25, 1.2, 0.25], g: 60 },
    { kind: 'slab', material: 'glass', channel: 2, pos: [ISL.d[0], -1.15, ISL.d[1]], size: [0.25, 1.2, 0.25], g: 60 },
    trail('light', [[ISL.c[0], -0.55, ISL.c[1]], [(ISL.c[0] + ISL.d[0]) / 2 + 0.3, 0.0, (ISL.c[1] + ISL.d[1]) / 2], [ISL.d[0], -0.55, ISL.d[1]]], { g: 200, from: 1 }),
    // the slope of simpler forms and its marble
    { kind: 'slab', material: 'stone', channel: 1, pos: [ISL.slope[0], -1.55, ISL.slope[1]], size: [1.8, 0.12, 0.9], rot: [0, 0, -0.32], g: 120 },
    { kind: 'spheres', material: 'brass', channel: 2, points: [[ISL.slope[0] - 0.75 + 1.45 * roll, -1.2 - 0.47 * roll, ISL.slope[1]]], radius: 0.13, g: 40, from: 1 },
    // the salt seed, its facets, the chalk boundary drawn by another hand
    isl('salt', 0.6),
    { kind: 'cloud', material: 'salt', body: false, g: 500, k: 1.0, from: 2, points: (j, n) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const r = 0.12 + 0.36 * crystal * Math.sqrt(u); const a = v * Math.PI * 2; const q = Math.round(a / (Math.PI / 3)) * (Math.PI / 3); return [ISL.salt[0] + r * Math.cos(q + (a - q) * 0.4), -1.7 + 0.1 * ((j * 0.5698) % 1), ISL.salt[1] + r * Math.sin(q + (a - q) * 0.4)]; } },
    { kind: 'tubes', material: 'chalk', channel: 2, paths: [Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [ISL.salt[0] + 0.55 * Math.cos(a), -1.72, ISL.salt[1] + 0.55 * Math.sin(a)]; })], thick: 0.015, g: 60, from: 2 },
    cloud('smoke', [0.6, -1.3, -2.6], [3.6, 0.6, 1.0], { g: 300, k: 0.5 }),
    ...up(board([0, -0.6, -2.6], [`even 4 to 200: ${EVENS.length} of ${EVENS.length}`, 'are sums of two primes'], { h: 0.26, ink: 'gold', pad: 0.4, g: 200, from: 2 })),
  ];
}

export const PLAY = Object.freeze({
  id: 'ep01d7',
  title: 'Searching for a proof, and changing the space',
  scenes: [
    {
      id: 'spike', dur: 36, title: 'Goals on a spike',
      beats: [
        { at: 0.5, say: 'A theorem prover hunts a derivation, as one hunts MU in MIU.' },
        { at: 4.8, say: 'It needs a sense of direction: which step leads toward the target.' },
        { at: 9.4, say: 'A perfect guide would decide theoremhood, which Church\'s theorem forbids.' },
        { at: 13.8, say: 'Problem reduction: split the goal, push the halves onto a stack.' },
        { at: 18.4, say: 'To reach B, first reach halfway; for that, a quarter; and on.' },
        { at: 22.8, say: 'The stack never empties, yet the walker arrives: halves sum to the road.' },
        { at: 27.4, say: 'Backward chaining: Principia is incomplete if it is a formal arithmetic.' },
        { at: 31.6, say: 'Without that fact, the honest answer is unknown, never no.' },
      ],
      camera: phonedAt([at(1, [0.4, 0.3, 8.4], [0.4, -0.6, 0], 6.8), at(20, [0.8, 0.2, 8.0], [0.8, -0.8, 0.3], 6.6), at(36, [0, 0.4, 8.6], [0, 0.0, 0], 6.6)], [[0,[0.47,-0.58,0],6.78],[10.4,[0.75,-0.57,0.17],6.66],[23.8,[0.48,-1.51,0.25],6.6],[28.4,[0.25,-0.23,0.14],6.6]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.4, stagger: 0.3 }, { at: 12.6, dur: 1.6, lift: 0.4 }, { at: 26.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'yard', dur: 36, title: 'The dog, the fence and the gate',
      beats: [
        { at: 0.5, say: 'A bone lands over a wire fence. A gate stands fifty feet away.' },
        { at: 5.0, say: 'One dog runs straight at the bone, stops at the wire, and barks.' },
        { at: 9.6, say: 'Its subgoal, get through the fence, is a toughie.' },
        { at: 13.6, say: 'Another dog reduces differently: reach the gate, go through, run back.' },
        { at: 18.2, say: `By the path it is ${f1(PATH0)} feet, and every step brings it closer.` },
        { at: 23.0, say: `By the crow it was ${f1(STRAIGHT0)} feet, and the first steps lead away.` },
        { at: 27.6, say: 'Choosing a representation is choosing what counts as closer.' },
        { at: 32.0, say: 'The MU puzzle has no yard: its new space was the count of I.' },
      ],
      camera: phonedAt([at(1, [0.2, 5.6, 3.6], [0.2, -1.9, -0.1], 5.6), at(18, [0.4, 5.4, 3.8], [0.3, -1.9, 0], 5.8), at(36, [0.2, 5.8, 3.4], [0.2, -1.9, -0.1], 5.8)], [[0,[0.26,-1.83,-0.81],5.62],[14.6,[0.23,-1.53,-0.77],5.8]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.4, stagger: 0.4 }, { at: 13.2, dur: 2.4, lift: 0.4, stagger: 0.5 }],
    },
    {
      id: 'islands', dur: 36, title: 'Islands of ideas',
      beats: [
        { at: 0.5, say: 'Mathematicians sense a metric between ideas: some near, some far.' },
        { at: 4.8, say: 'Near by derivation: one result follows quickly from the other.' },
        { at: 9.0, say: 'Near by analogy: the same shape, far apart on the map.' },
        { at: 13.2, say: 'MACSYMA rolls expressions downhill toward simpler forms: a built-in gradient.' },
        { at: 17.8, say: 'Lenat\'s program, from sets, reinvented counting, primes, and Goldbach\'s conjecture.' },
        { at: 22.4, say: 'Every even number from 4 to 200 is a sum of two primes.' },
        { at: 27.0, say: 'Then it ran out of steam: it could not revise what interested it.' },
        { at: 31.6, say: 'That needs rules that change rules, a level harder.' },
      ],
      camera: phonedAt([at(1, [0, 4.4, 5.6], [0, -1.6, -0.2], 6.4), at(18, [-0.4, 4.0, 5.4], [-0.4, -1.5, 0.2], 6.2), at(36, [0.2, 4.6, 5.8], [0, -1.4, -0.4], 6.6)], [[0,[-0.15,-1.79,0.16],6.38],[10,[-0.39,-1.63,0.31],6.25],[28,[-0.05,-1.85,0.09],6.53]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.4, stagger: 0.4 }, { at: 8.6, dur: 1.4, lift: 0.3 }, { at: 17.4, dur: 1.8, lift: 0.4 }],
    },
  ],
});

const SETS = {
  spike: set('spike', spike, (l, end) => [
    lab('goal', 'goal: reach B', [SPIKE_X, -1.2, 0.6], { tone: 'gold', alpha: win(l, 2.6, 3.4, 12.2, 12.6) }),
    lab('sub', 'after n splits: 2ⁿ subgoals, none small enough', [SPIKE_X, 0.5, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 14.4, 15.2, 26.2, 26.6) }),
    lab('sum', 'halves laid end to end: 1 − 1/2ⁿ of the road, for n up to 24', [1.6, -0.9, 0.7], { tone: 'gold', size: 'sm', alpha: win(l, 19, 19.8, 26.2, 26.6) }),
    lab('brk', 'the plan never empties though the motion is complete: Zeno\'s point', [0, 2.3, 0], { tone: 'dim', alpha: win(l, 23.2, 24.0, 26.2, 26.6) }),
  ]),
  yard: set('yard', yard, (l, end) => {
    const k = Math.max(0, Math.min(WALK.length - 1, Math.floor((l - 14) / 0.8)));
    const p = l < 14 ? YARD.dog : WALK[k];
    return [
      lab('gate', 'gate', [OX + 50 * S, -1.6, 0.25], { tone: 'light', size: 'sm', alpha: end(1.0) }),
      lab('bone', 'bone', [OX, -1.7, -0.45], { tone: 'light', size: 'sm', alpha: end(1.0) }),
      lab('ctr', `straight ${f1(straightDistance(p))} ft · path ${f1(pathDistance(p))} ft`, [OX + 3.3, -0.5, -1.4], { tone: 'gold', alpha: end(14.4) }),
      lab('brk', 'a new representation can be a new space, not new contours in the old yard', [OX + 1.2, -1.85, 1.9], { tone: 'dim', alpha: end(32.4) }),
    ];
  }),
  islands: set('islands', islands, (l, end) => [
    lab('a', 'infinitely many primes', [ISL.a[0], -1.45, ISL.a[1] - 0.55], { tone: 'light', size: 'sm', alpha: end(5.0) }),
    lab('b', 'primes past any bound', [ISL.b[0] + 0.3, -1.45, ISL.b[1] + 0.6], { tone: 'light', size: 'sm', alpha: end(5.4) }),
    lab('c', 'log a + log b', [ISL.c[0], -0.3, ISL.c[1]], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    lab('d', 'a × b', [ISL.d[0], -0.3, ISL.d[1]], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    lab('miu', `MI to MUIIU: ${DIST[0]} steps by derivation`, [-1.5, -1.3, 1.2], { tone: 'light', size: 'sm', alpha: win(l, 5.6, 6.4, 8.6, 9.0) }),
    lab('brk', 'fog: links not yet found · the chalk edge is Lenat\'s, not the crystal\'s', [0, -1.4, 1.9], { tone: 'dim', alpha: end(27.4) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The yard and the sea', anchors: Object.freeze([
  Object.freeze({ noun: 'nail', shares: 'an iron spike that holds a pile of notes in order' }),
  Object.freeze({ noun: 'wax', shares: 'tablets that take a note and stack on a spike' }),
  Object.freeze({ noun: 'fence', shares: 'a barrier with one gap that changes every route' }),
  Object.freeze({ noun: 'bone', shares: 'the goal in plain sight beyond the wire' }),
  Object.freeze({ noun: 'bridge', shares: 'joins two islands so one can walk between them' }),
  Object.freeze({ noun: 'marble', shares: 'rolls downhill toward the lowest place it can find' }),
]) });
export const CAST = Object.freeze([
  part('a goal stack', 'nail', 'iron', 'spike', 'goals pushed and popped in order', 'an iron spike holding tablets', 'ai.halves',
    'popping is discrete; the walker\'s halves form a continuous convergent series'),
  part('subgoals', 'wax', 'wax', 'spike', 'each goal split into smaller ones', 'wax tablets thinning by halves', 'ai.halves',
    'real tablets cannot thin forever; the split of a continuous goal can'),
  part('a problem space', 'fence', 'iron', 'yard', 'what counts as progress toward a goal', 'a wire fence with one gate', 'ai.yard',
    'the yard is redrawn in the same space; a new representation may be a new space altogether'),
  part('the goal', 'bone', 'chalk', 'yard', 'the target state, near by one metric and far by another', 'a bone ten feet away beyond the wire', 'ai.yard',
    'a dog sees its bone; a mathematician often cannot see the target at all'),
  part('closeness by derivation', 'bridge', 'stone', 'islands', 'results that follow quickly from each other', 'stone bridges between islands', 'ai.islands',
    'a map looks fixed and complete; mathematics keeps adding islands and finding bridges later'),
  part('a gradient of simplicity', 'marble', 'brass', 'islands', 'transformations judged by whether they simplify', 'a marble rolling down a slope', 'ai.islands',
    'a marble always finds the valley; simplification can stall in a local hollow'),
  part('concepts grown by rule', 'salt', 'salt', 'islands', 'new concepts from old by rules of interest', 'salt facets growing from a seed', 'ai.goldbach',
    'the boundary of the crystal was drawn by its maker\'s rules, not by the crystal'),
]);
export const PROOFS = Object.freeze({
  'ai.halves': P('for n = 1 to 24, n halvings leave 2^n subgoals and the halves sum exactly to 1 − 1/2^n of the road; backward chaining on 20 goals answers yes exactly when the goal follows from the facts, and otherwise unknown, never no', () => {
    let cases = 0;
    for (let n = 1; n <= 24; n += 1) { cases += 1; const [a, d] = halves(n); if (d - a !== 1n || d !== 2n ** BigInt(n)) return fail(cases, `n = ${n}`); }
    const shown = new Set(FACTS); let grew = true; while (grew) { grew = false; for (const r of RULES) if (!shown.has(r.then) && r.if.every((g) => shown.has(g))) { shown.add(r.then); grew = true; } }
    const r = every(GOALS, (g) => { const a = backchain(g, FACTS, RULES); return ((a === 'yes') === shown.has(g) && (a === 'yes' || a === 'unknown')) || a; });
    return r.ok ? { ok: true, cases: cases + r.cases } : r;
  }),
  'ai.yard': P('at 24 positions of the walk through the gate the path distance never rises (from 100.5 feet to 0) while the straight distance first rises from 10 feet; the dog starts 10 feet from the bone in a straight line', () => {
    let cases = 0; let rose = false;
    for (let k = 1; k < WALK.length; k += 1) { cases += 1; if (pathDistance(WALK[k]) > pathDistance(WALK[k - 1]) + 1e-9) return fail(cases, `step ${k}`); if (straightDistance(WALK[k]) > straightDistance(WALK[k - 1])) rose = true; }
    return rose && Math.abs(STRAIGHT0 - 10) < 1e-9 && Math.abs(PATH0 - 100.5) < 0.01 && pathDistance(WALK.at(-1)) < 1e-9 ? { ok: true, cases: cases + 1 } : fail(cases, 'endpoints');
  }),
  'ai.islands': P('20 pairs of MIU theorems: a breadth-first search finds each derivation distance (MI to MUIIU in 5), and every found chain is a sequence of rule moves', () => every(PAIRS.map((p, i) => [...p, DIST[i]]), ([a, b, d]) => {
    const p = miu.search(a, b, { maxLength: 16 }); return (p && p.length - 1 === d && p.every((x, i) => i === 0 || miu.successors(p[i - 1]).some((m) => m.result === x))) || 'chain';
  })),
  'ai.goldbach': P('every even number from 4 to 200 is a sum of two primes (all 99 checked by a sieve)', () => every(EVENS, (n) => { const g = goldbach(n); const ps = new Set(primes(n)); return (g && g[0] + g[1] === n && ps.has(g[0]) && ps.has(g[1])) || 'no pair'; }),
  { cases: 99, domain: 'every even number from 4 to 200' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Automated Mathematician; Goldbach\'s conjecture, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Automated_Mathematician',
  note: 'A deep dive of episode 1 (from Chapter XVIII). Captions are original; the spike, yard and islands are our own pictures; the fact base is our own toy; every sum, distance and prime pair is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
