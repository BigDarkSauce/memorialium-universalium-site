/**
 * Episode 7, deep dive 10: "What the Tortoise said" (plan s1.dv13; the dialogue Two-Part Invention, Lewis Carroll's
 * "What the Tortoise Said to Achilles", retold in our words). It branches from the coda. Stepping stones across a river at
 * noon: a row whose gaps halve and a row whose gaps double, and a chalk triangle for A, B and Z; two readers who refuse
 * different things. A helmet with a notebook, things not yet invented as hollow outlines, and the closing puns. Papers
 * slipped beside a lock pile up while a hand, and a brass machine, simply turn the key. A straight stone stair rising into
 * smoke beside the brass screw of the rising canon. A water wheel that obeys the stream beside a notebook that describes it.
 * Every number is computed (js/core/geb/propcalc-cinema.js, ep07-rigor.js) and checked below. Built with the shared kit.
 */
import { seriesSum, regressLengths, readerActs, referenceGraph, hasCycle, wheelAngle, fittedRule } from '../../core/geb/propcalc-cinema.js';
import { makeDive, P, every, at, part, indexOf, board, set, cloud } from './ep07-kit.js';
import { stood, under, rod, pin, floated , phonedPlay } from './ep07-stand.js';
import { checkGEB, detachOf } from './ep07-rigor.js';
import { logic } from '../../core/geb/index.js';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });

// ---- the numbers ------------------------------------------------------------------------------------------------------------
const SHRINK30 = seriesSum('shrink', 30); const GROW30 = seriesSum('grow', 30);
const ROWS_ABZ = logic.assignments(['A', 'B', 'Z']);
const BREAKS = ROWS_ABZ.filter((e) => !logic.evaluate('(A∧B)→Z', e));
const LENS = regressLengths(5);
const WHEEL_AT = 41;

// ---- scene 1: stones across the river ---------------------------------------------------------------------------------------
const shrinkStones = Array.from({ length: 9 }, (_, k) => [-4.4 + 4.0 * (1 - 0.5 ** k), -1.78, 1.0]);
const growStones = Array.from({ length: 6 }, (_, k) => [-4.4 + 0.3 * (2 ** k - 1), -1.78, -0.6]);
function stones() {
  return [
    { kind: 'water', material: 'water', channel: 2, pos: [0, -1.9, 0], radius: 5.2, g: 500 },
    { kind: 'spheres', material: 'stone', channel: 1, points: shrinkStones, radius: 0.24, g: 360 },
    { kind: 'spheres', material: 'stone', channel: 1, points: growStones, radius: 0.24, g: 260 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [5.6, -1.75, -0.6], size: [1.2, 0.4, 3], g: 160 },
    ...board([5.6, -0.9, -0.6], ['Z'], { h: 0.4, ink: 'gold', pad: 0.4, g: 80 }),
    ...board([-2.0, 1.6, 0], [`halving: 30 steps sum to ${SHRINK30.toFixed(6)}`, `doubling: 30 steps sum to ${GROW30.toLocaleString('en-US')}`], { h: 0.27, font: 'serif', ink: 'gold', pad: 0.6, g: 300, to: 1 }),
    // the chalk triangle with A, B, Z, and the two readers in wax
    { kind: 'tubes', straight: true, material: 'chalk', channel: 2, paths: [[[1.4, -0.2, 0], [3.4, -0.2, 0], [2.4, 1.5, 0], [1.4, -0.2, 0]]], thick: 0.03, g: 160, from: 1 },
    ...board([-2.4, 1.3, 0], ['A: things equal to one thing', 'are equal to each other', 'B: two sides equal one thing', 'Z: those two sides are equal'], { h: 0.25, font: 'serif', ink: 'chalk', pad: 0.6, g: 360, from: 1 }),
    ...board([-2.4, -0.4, 0.4], ['reader 1: grants if A and B then Z; doubts A, B'], { h: 0.22, font: 'serif', ink: 'chalk', pad: 0.4, g: 200, from: 1 }),
    ...board([-2.4, -1.05, 0.4], ['reader 2: grants A and B; refuses the if-then'], { h: 0.22, font: 'serif', ink: 'chalk', pad: 0.4, g: 200, from: 1 }),
  ];
}

// ---- scene 2: helmet, notebook, puns ---------------------------------------------------------------------------------------------
const rect = (x, y, w, h) => [[x - w / 2, y - h / 2, 0.3], [x + w / 2, y - h / 2, 0.3], [x + w / 2, y + h / 2, 0.3], [x - w / 2, y + h / 2, 0.3], [x - w / 2, y - h / 2, 0.3]];
function jokes(l) {
  const split = Math.max(0, Math.min(1, (l - 17) / 1.5));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.0, 0], size: [8, 0.4, 3], g: 300 },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [-1.4, -1.1, 0.4], radius: 0.8, depth: 0.7, g: 260 }, // the helmet on the floor
    { kind: 'slab', material: 'wax', channel: 2, pos: [-1.4, -1.6, 0.4], size: [1.0, 0.12, 0.7], g: 120 },
    { kind: 'tubes', straight: true, material: 'chalk', channel: 2, paths: [rect(1.4, -0.9, 1.0, 1.2), rect(3.1, -0.9, 1.3, 1.0)], thick: 0.02, g: 200, to: 1 },
    ...board([2.2, 0.6, 0], ['pocket   ·   textbook'], { h: 0.24, font: 'serif', ink: 'chalk', pad: 0.4, g: 160, to: 1 }),
    ...board([0, 1.6, 0], ['A ,  B   ⟶   Z'], { h: 0.4, ink: 'gold', pad: 0.6, g: 200, to: 1 }),
    { kind: 'text', text: 'Taught-Us', pos: [-2.0, 1.4 + 0.5 * split, 0.2], height: 0.42, font: 'serif', material: 'gold', channel: 3, from: 1 },
    { kind: 'text', text: 'A Kill-Ease', pos: [2.0, 1.4 + 0.5 * split, 0.2], height: 0.42, font: 'serif', material: 'gold', channel: 3, from: 1 },
    { kind: 'text', text: 'Tortoise · taught us', pos: [-2.0, 0.5, 0.2], height: 0.26, font: 'serif', material: 'chalk', channel: 3, from: 1, alpha: split },
    { kind: 'text', text: 'Achilles · kills ease', pos: [2.0, 0.5, 0.2], height: 0.26, font: 'serif', material: 'chalk', channel: 3, from: 1, alpha: split },
  ];
}

// ---- scene 3: the lock and the papers -------------------------------------------------------------------------------------------
const paper = (k) => [-1.0 + ((k * 0.618) % 1) * 2.2, -1.86 + 0.03 * k, 1.0 + ((k * 0.7548) % 1) * 0.9];
function door(l) {
  const turn = Math.max(0, Math.min(1, (l - 12) / 1.5)); const swing = Math.max(0, Math.min(1, (l - 17) / 2)) * 1.2;
  const heap = Math.max(1, Math.min(18, Math.floor(2 + l * 1.4)));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0.5], size: [9, 0.3, 3], g: 300 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [-2.6, 0.2, -0.6], size: [1.4, 4.2, 0.5], g: 220 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [2.6, 0.2, -0.6], size: [1.4, 4.2, 0.5], g: 220 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [-1.9 + 1.9 * Math.cos(swing) + 0.15 * Math.sin(swing), 0.2, -0.75 - 1.9 * Math.sin(swing) + 0.15 * Math.cos(swing)], size: [3.8, 4.2, 0.3], rot: [0, swing, 0], g: 400 },
    { kind: 'slab', material: 'iron', channel: 2, pos: [1.2, 0.0, -0.3], size: [0.6, 0.8, 0.2], g: 120, to: 1 },
    { kind: 'bar', material: 'iron', channel: 2, a: [1.2, 0.0, -0.2], b: [1.2 + 0.6 * Math.cos(turn * 1.57), 0.6 * Math.sin(turn * 1.57), 0.1], thick: 0.06, g: 60, to: 1 },
    ...Array.from({ length: 18 }, (_, k) => ({ kind: 'slab', material: 'wax', channel: 2, pos: paper(k), size: [0.6, 0.02, 0.8], rot: [0, k * 0.7, 0], g: 20, alpha: k < heap ? 1 : 0 })),
    ...board([-0.6, 2.7, 0.2], [`C, D, E …: ${LENS.join(', ')} symbols`], { h: 0.24, ink: 'chalk', pad: 0.4, g: 200, to: 1 }),
    { kind: 'gear', material: 'brass', channel: 2, pos: [3.6, 0.2, 0.4], radius: 0.6, teeth: 10, thick: 0.2, angle: l * 0.9, g: 220, from: 1 },
    { kind: 'bar', material: 'brass', channel: 2, a: [3.6, 0.2, 0.5], b: [1.4, 0.0, 0.3], thick: 0.05, g: 60, from: 1 },
    ...board([-1.2, 2.6, 0], ['rule as premise: 40 levels, no Z', 'detachment built in: 20 of 20, one step each'], { h: 0.26, font: 'serif', ink: 'gold', pad: 0.5, g: 300, from: 1 }),
  ];
}

// ---- scene 4: the stair and the screw ---------------------------------------------------------------------------------------------
const helix = Array.from({ length: 121 }, (_, k) => { const u = k / 120; const a = u * Math.PI * 6; return [-3.0 + 0.8 * Math.cos(a), -1.8 + 3.6 * u, 0.8 * Math.sin(a)]; });
const STEPS = 8; const LETTERS = 'ABCDEFGH';
function stair() {
  return [
    { kind: 'band', material: 'brass', channel: 2, path: helix, width: 0.2, g: 400 },
    { kind: 'spheres', material: 'gold', channel: 2, points: [helix[90]], radius: 0.14, g: 40 },
    ...Array.from({ length: STEPS }, (_, k) => [
      { kind: 'slab', material: 'stone', channel: 1, pos: [0.4 + k * 0.62, -1.7 + k * 0.55, -k * 0.35], size: [0.6, 0.3, 1.2], g: 90 },
      { kind: 'text', text: k === 0 ? 'A B Z' : LETTERS[k + 1] ?? '…', pos: [0.4 + k * 0.62, -1.7 + k * 0.55, -k * 0.35 + 0.72], height: 0.24, material: 'chalk', channel: 3 },
    ]).flat(),
    cloud('smoke', [4.6, 2.6, -2.8], [2.4, 1.6, 1.6], { g: 500 }),
    { kind: 'band', material: 'brass', channel: 2, path: [[0.4 + (STEPS - 1) * 0.62, -1.7 + (STEPS - 1) * 0.55 + 0.3, -(STEPS - 1) * 0.35], [2.6, 3.2, -1.0], [0.0, 1.0, 0.6], [0.4, -1.4, 0.2]], width: 0.12, g: 200, from: 1 },
    ...board([-0.8, 2.6, 0], ['premise n mentions 1 … n−1: no loop', 'one premise mentioning itself: a loop'], { h: 0.26, font: 'serif', ink: 'gold', pad: 0.5, g: 300, from: 1 }),
  ];
}

// ---- scene 5: the wheel and the notebook ----------------------------------------------------------------------------------------
function wheel(l) {
  return [
    { kind: 'water', material: 'water', channel: 2, pos: [0, -1.95, 0.6], radius: 4.2, g: 400 },
    { kind: 'cloud', material: 'water', body: false, g: 300, k: 1.0, points: (j, n) => { const u = j / n; return [-3.5 + 5 * u, -1.82 + 0.05 * Math.sin(u * 30), 0.6 + (((j * 0.618) % 1) - 0.5) * 0.6]; } },
    { kind: 'gear', material: 'iron', channel: 2, pos: [-1.2, -0.6, 0.6], radius: 1.3, teeth: 12, thick: 0.4, angle: -0.5 * l, g: 400 },
    { kind: 'bar', material: 'iron', channel: 2, a: [-1.2, -0.6, 0.2], b: [-1.2, -0.6, 1.0], thick: 0.08, g: 40 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [2.6, -1.6, 0.6], size: [2.4, 0.8, 1.6], g: 200 },
    { kind: 'slab', material: 'wax', channel: 2, pos: [2.6, -1.15, 0.6], size: [1.2, 0.06, 0.8], rot: [0, 0, 0.05 * Math.sin(l * 2)], g: 100 },
    { kind: 'spheres', material: 'stone', channel: 1, points: [[3.6, -0.88, 0.4]], radius: 0.32, g: 80 },
    ...board([2.4, 1.4, 0], [`ticks 0–40: wheel = rule (${fittedRule(40)}°)`, `altered, tick ${WHEEL_AT}: wheel ${wheelAngle(WHEEL_AT, true)}°, rule ${fittedRule(WHEEL_AT)}°`], { h: 0.26, ink: 'gold', pad: 0.5, g: 300, from: 1 }),
  ];
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({stones: [[0,[-0.95,0.96,-0.3],10.41], [6.4,[0.54,-1.84,0.29],11.5], [11.8,[-0.44,-1.85,0.27],9.5]],jokes: [[0,[0.48,0.81,-0.1],9.58], [6.4,[0.01,-0.11,0],8.36], [18.3,[0,-0.05,0],9.01]],door: [[0,[0.05,1.44,-0.07],10], [8.6,[0,0.36,-0.02],7.8], [18.5,[-0.29,0.43,0.02],8.45]],stair: [[0,[0.01,1.77,-0.1],9.5], [6.4,[1.29,0.16,-0.46],7.8], [11.8,[1.29,0.15,-0.94],7.8], [23.7,[0.79,0.59,-0.2],8.72]],wheel: [[0,[0.42,1.06,-0.12],10], [6.4,[0.44,-1.85,0.16],10], [13.2,[1.67,-1.53,0.16],8.45]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d10',
  title: 'What the Tortoise said',
  scenes: [
    {
      id: 'stones', dur: 31, title: 'Steps that shrink, steps that grow',
      beats: [
        { at: 0.5, say: 'Achilles has caught the Tortoise: shrinking steps add up to a finite run.' },
        { at: 5.6, say: 'Steps that kept growing would never end. The Tortoise offers such a course.' },
        { at: 11.0, say: 'A: things equal to one thing are equal. B: two sides equal one thing.' },
        { at: 16.4, say: 'Z: so those two sides are equal to each other.' },
        { at: 21.0, say: 'One reader doubts A and B; another grants them, yet refuses the if-then.' },
        { at: 26.0, say: 'Only one of eight rows breaks the if-then: A, B true, Z false.' },
      ],
      camera: [at(2, [-1.2, 1.6, 9.8], [-1.0, -0.4, 0], 10.4), at(31, [0, 1.2, 10], [0, 0, 0], 10.6)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 10.6, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'jokes', dur: 24, title: 'A helmet and two puns',
      beats: [
        { at: 0.5, say: 'Carroll fills the scene with things not yet invented: pockets, shorthand, schoolbooks.' },
        { at: 5.6, say: 'The notebook lives in a helmet, soon filled with the Tortoise\'s premises.' },
        { at: 11.0, say: 'Dates never touch the logic: A and B, therefore Z, in any century.' },
        { at: 16.0, say: 'At the end each takes a pun on the other\'s name.' },
        { at: 20.6, say: 'The puns add colour: remove them and every truth row stays.' },
      ],
      camera: [at(2, [0, 0.6, 9.4], [0.4, -0.4, 0], 9.6), at(24, [0, 0.8, 9.4], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.5 }, { at: 15.6, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'door', dur: 30, title: 'Papers beside the lock',
      beats: [
        { at: 0.5, say: 'Each premise Achilles writes is one more paper slipped beside the lock.' },
        { at: 5.6, say: 'The heap grows: C, D, E, each longer. The door stays shut.' },
        { at: 11.0, say: 'Accepting a rule is doing, not saying: a hand turns the key.' },
        { at: 16.4, say: 'A brass machine turns it too, built so, persuaded by nothing.' },
        { at: 21.6, say: 'The regress halts where mechanism takes over: hardware, or neurons.' },
        { at: 26.0, say: 'Even if each paper cost one click, none would turn the key.' },
      ],
      camera: [at(2, [0, 0.6, 9.8], [0, 0.2, 0], 10), at(16, [0.6, 0.6, 9.6], [0.6, 0.2, 0], 10), at(30, [0.4, 0.8, 9.8], [0, 0.4, 0], 10)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 16.0, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'stair', dur: 28, title: 'A stair beside the screw',
      beats: [
        { at: 0.5, say: 'The author calls the dialogue an analogue of the endlessly rising canon.' },
        { at: 5.6, say: 'The canon climbs and comes home; the Tortoise\'s stair never does.' },
        { at: 11.0, say: 'Each premise speaks of all before it: triangles, then inferences, then those.' },
        { at: 16.4, say: 'Grant every level, as types would: the climb still never ends.' },
        { at: 21.6, say: 'To close the stair into a loop, a premise would have to mention itself.' },
      ],
      camera: [at(2, [0, 0.55, 10.2], [0, 0.15, 0], 10.4), at(16, [0.8, 1.0, 9.6], [0.8, 0.2, -1], 10), at(28, [0, 0.75, 10.2], [0, 0.35, 0], 10.4)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 21.2, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'wheel', dur: 32, title: 'A wheel and a notebook',
      beats: [
        { at: 0.5, say: 'Do words and thoughts follow formal rules? The author calls it the book\'s problem.' },
        { at: 5.6, say: 'A wheel obeys the stream; a rule written beside it merely describes it.' },
        { at: 11.0, say: 'Alter the wheel, and wheel and rule part ways: describing is not following.' },
        { at: 16.4, say: 'A machine applying detachment needs no premise telling it to.' },
        { at: 21.6, say: 'The Tortoise\'s trick: make a system hold a statement of its own working.' },
        { at: 26.8, say: 'Like the record that breaks its player, and Gödel\'s sentence, still to come.' },
      ],
      camera: [at(2, [0, 0.6, 9.8], [0.4, -0.2, 0], 10), at(32, [0.6, 1.0, 9.8], [0.6, 0.2, 0], 10)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 10.6, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
  ],
}, PHONE));

// What holds the dive up (ep07-stand.js): boards on thin rods behind them, the Z sign on a short pin on its bank, each step of
// the stair on a thin post, the machine's gear on an axle post; the chalk triangle and outlines are drawings; the lock and
// its key are one object, as are the helmet and its notebook, and the gear and its arm.
const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026;
const at2 = (ps, name, i) => ps.find((p) => p.id === `${name}${i}`);
const legsAt = (id, b, xs, floorY = -1.9) => (b ? xs.map((x, j) => rod(`${id}-leg${'LR'[j]}`, [x, b.pos[1], zb(b)], b, { floorY })) : []);
const DRAWN = (what) => `a drawing in chalk: ${what}`;
function fixStones(ps) {
  const out = ps.map((p) => (p.id === 'stones9' ? floated(p, DRAWN('the triangle of A, B and Z')) : p));
  const z = at2(ps, 'stones', 4); const opt = (i, f) => (at2(ps, 'stones', i) ? f(at2(ps, 'stones', i)) : []);
  return [...out, ...under('stones-z', z, { floorY: -1.55, spread: 0.2 }), ...opt(6, (b) => under('stones-sums', b, { back: true })),
    ...opt(10, (b) => under('stones-premises', b, { back: true })), ...opt(17, (b) => under('stones-readers', b, { back: true }))];
}
function fixJokes(ps) {
  const out = ps.map((p) => (p.id === 'jokes1' ? { ...p, id: 'jokes-helmet-bowl' } : p.id === 'jokes2' ? { ...p, id: 'jokes-helmet-notebook' }
    : p.id === 'jokes3' ? floated(p, DRAWN('outlines of things not yet invented')) : p));
  return [...out, ...(at2(ps, 'jokes', 4) ? under('jokes-puns', at2(ps, 'jokes', 4), { back: true, floorY: -1.8 }) : []), ...legsAt('jokes-rule', at2(ps, 'jokes', 6), [-0.4, 1.26], -1.8)];
}
function fixDoor(ps) {
  const out = ps.map((p) => (p.id === 'door4' ? { ...p, id: 'door-lock-case' } : p.id === 'door5' ? { ...p, id: 'door-lock-key' }
    : p.id === 'door26' ? { ...p, id: 'door-machine-gear' } : p.id === 'door27' ? { ...p, id: 'door-machine-arm' } : p));
  const g = at2(ps, 'door', 26);
  return [...out, ...legsAt('door-lengths', at2(ps, 'door', 24), [-2.4, 2.0]), ...legsAt('door-counts', at2(ps, 'door', 28), [-3.3, 0.9]),
    ...(g ? [rod('door-machine-axle', [g.pos[0], g.pos[1], g.pos[2] - g.thick / 2 - 0.026], g, { thick: 0.03 })] : [])];
}
const fixStair = (ps) => [...ps, ...ps.filter((p) => p.kind === 'slab').map((p, k) => pin(`stair-step${k}`, p, { thick: 0.03 })).slice(1)];
const fixWheel = (ps) => [...ps, ...legsAt('wheel-ticks', at2(ps, 'wheel', 7), [1.6, 3.6], -1.2)];

const SETS = {
  stones: stood('stones', () => stones(), (l, end) => [
    lab('row', `the if-then fails in ${BREAKS.length} of ${ROWS_ABZ.length} rows`, [1.6, 2.4, 0], { tone: 'gold', alpha: end(26.4) }),
    lab('brk', 'the gaps stand for growing premises; each new one asks for the same step again', [0, 3.0, 0], { tone: 'dim', alpha: fade2(l, 6.0, 10.4) }),
  ], fixStones),
  jokes: stood('jokes', (l) => jokes(l), (l, end) => [
    lab('brk', 'a pun carries colour, not argument: the rows of A, B, Z are unchanged', [0, 2.6, 0], { tone: 'dim', alpha: end(21.0) }),
  ], fixJokes),
  door: stood('door', (l) => door(l), (l, end) => [
    lab('brk', 'a key turns on a lock; nothing can turn a mind that will not walk through', [0, -2.75, 0.8], { tone: 'dim', alpha: end(22.0) }),
  ], fixDoor),
  stair: stood('stair', () => stair(), (l, end) => [
    lab('brk', 'the stair is the author\'s picture; logicians dispute whether each premise is a higher level', [0, -2.6, 0.6], { tone: 'dim', alpha: end(16.8) }),
  ], fixStair),
  wheel: stood('wheel', (l) => wheel(l), (l, end) => [
    lab('brk', 'a wheel neither accepts nor refuses; whether a mind is like it, the book goes on to ask', [0, 2.9, 0], { tone: 'dim', alpha: end(22.0) }),
  ], fixWheel),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The Tortoise\'s course', anchors: Object.freeze([
  Object.freeze({ noun: 'pebble', shares: 'stepping stones whose gaps can shrink or grow' }),
  Object.freeze({ noun: 'lock', shares: 'stays shut however many papers describe the key' }),
  Object.freeze({ noun: 'staircase', shares: 'each step stands on all the steps below it' }),
  Object.freeze({ noun: 'screw', shares: 'turns round and comes back above where it began' }),
  Object.freeze({ noun: 'water wheel', shares: 'turned by the stream, it follows no written rule' }),
]) });
export const CAST = Object.freeze([
  part('a course of growing steps', 'pebble', 'stone', 'stones', 'premises that each need one more, never reaching Z', 'stepping stones whose gaps double', 'propcalc.sums',
    'the gaps are not effort: every premise asks for the very same step'),
  part('acting on a rule', 'lock', 'iron', 'door', 'accepting a rule is applying it, which no premise does', 'a key turned by a hand or a machine while papers pile up', 'propcalc.lockreg',
    'a key can be turned on any lock; a mind can refuse to move'),
  part('an endless clean climb', 'staircase', 'stone', 'stair', 'each premise speaks of all the ones before, never of itself', 'a straight stair rising into smoke', 'propcalc.stair',
    'whether each premise is really a higher level is disputed'),
  part('the rising canon', 'screw', 'brass', 'stair', 'a climb that comes home, unlike the regress', 'a screw whose thread returns above its start', 'propcalc.stair',
    'a screw ends; the canon only seems to rise forever'),
  part('following against describing', 'water wheel', 'iron', 'wheel', 'a rule that describes behaviour does not make anything follow it', 'a wheel driven by the stream beside a notebook of its turns', 'propcalc.wheel',
    'a wheel neither accepts nor refuses; whether a mind is like it is the open question'),
]);
const PAIRS20 = ['P', 'Q', 'R', '~P', '<P∧Q>'].flatMap((x) => ['Q', 'R', '~Q', '<P∨R>'].map((y) => [x, y]));
export const PROOFS = Object.freeze({
  'propcalc.sums': P('for 1 to 30 steps, halving steps sum below 1 and doubling steps sum to 2^n − 1, beyond any bound; the if-then from A and B to Z fails in exactly one of its 8 rows', () => {
    let cases = 0;
    for (let n = 1; n <= 30; n += 1) { cases += 1; if (!(seriesSum('shrink', n) < 1) || seriesSum('grow', n) !== 2 ** n - 1) return { ok: false, cases, fault: `n = ${n}` }; }
    cases += ROWS_ABZ.length;
    return BREAKS.length === 1 && BREAKS[0].A && BREAKS[0].B && !BREAKS[0].Z ? { ok: true, cases } : { ok: false, cases, fault: 'the rows' };
  }),
  'propcalc.lockreg': P('a reader who needs each rule as one more premise draws no conclusion at any of 40 levels; with detachment built in, each of 20 inferences passes the rules in one step', () => {
    for (let d = 1; d <= 40; d += 1) if (readerActs(d)) return { ok: false, cases: d, fault: 'the regress acted' };
    const r = every(PAIRS20, ([x, y]) => (!checkGEB(detachOf(x, y)).length && detachOf(x, y).filter((l) => l.by === 'detachment').length === 1) || 'more than one step');
    return r.ok ? { ok: true, cases: 40 + r.cases } : r;
  }),
  'propcalc.stair': P('for 1 to 40 premises, each mentioning all before it, the references never loop; adding one back reference (from 2 premises on) makes a loop', () => every(Array.from({ length: 40 }, (_, k) => k + 1), (n) => (!hasCycle(referenceGraph(n)) && (n < 2 || hasCycle(referenceGraph(n, true)))) || `n = ${n}`), { cases: 40, domain: 'stairs of 1 to 40 premises' }),
  'propcalc.wheel': P('for ticks 0 to 40 the wheel and the rule fitted to it agree; altered at tick 40, they differ at every later tick tried (41 to 50)', () => {
    let cases = 0;
    for (let k = 0; k <= 40; k += 1) { cases += 1; if (wheelAngle(k, true) !== fittedRule(k)) return { ok: false, cases, fault: `tick ${k}` }; }
    for (let k = 41; k <= 50; k += 1) { cases += 1; if (wheelAngle(k, true) === fittedRule(k)) return { ok: false, cases, fault: `tick ${k}` }; }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'What the Tortoise Said to Achilles, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/What_the_Tortoise_Said_to_Achilles',
  note: 'A deep dive of episode 7 (the Two-Part Invention, Carroll\'s 1895 dialogue, retold in our words). The wheel and its rule are our own model; every number on screen is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
