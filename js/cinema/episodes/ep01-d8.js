/**
 * Episode 1, deep dive 8: "The race that never starts" (plan s1.dv8; docs/rebuild/geb-study/phase3/
 * dl-three-part-invention.md, sections 3 and 4). The plan was made for a Zeno station that has no episode; it is hosted
 * here, branching from "Endless", because Zeno's endless steps are the first endless process of the book.
 *   test     a stone runway: the slow runner starts ten rods ahead, the fast one runs ten times as fast; chalk notches mark
 *            each leg (10, 11, 11.1, 11.11 ...) crowding toward the flag at 100/9 rods, where the runners in fact meet;
 *            the proof says never, the footprints say passed; the faulty premise lit. The initials joke: MIII to MU is a
 *            legal step, but MIII is no theorem.
 *   notches  A to B with Elea at the midpoint: halfway notches for thirty halvings, the distance left 1/2^n and never 0;
 *            the notches merge into a band thinner than a grain; the start horn holds; three prints wait.
 *   puppets  a lit cloth screen with a warrior and a tortoise in shadow, threads rising to a hand; their inventor walks round
 *            into the lamp and a third shadow joins them: of every edge of who invented whom, only this one stays in one
 *            level. Dated cards: Zeno, Carroll, the book, this course.
 *   voices   three threads of speech laid like a piano roll; a brass slider shifts one over another and the turns that
 *            imitate light up (our own dialogue of 24 turns, every offset scored).
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { catchPoint, legs, runners, halfway, left, FIGURES, EDGES, sameLevel, levelOf, TURNS, line, imitation, bestOffset } from '../../core/geb/zeno-cinema.js';
import { miu } from '../../core/geb/index.js';
import { at, lab, board, tiles, cloud, trail, flame, win, every } from './ep01-parts.js';
import { up, ledge, standSet as set } from './ep01-stand.js';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const R = 10; const H = 10; const MEET = catchPoint(R, H);
const LEGS = [1, 2, 3, 4, 5].map((n) => legs(R, H, n));
const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
const fr = ([a, b]) => (b === 1n ? String(a) : `${a}/${b}`);
const PAIRS = Array.from({ length: 20 }, (_, k) => [2 + (k % 5) * 2, 4 + Math.floor(k / 5) * 3]); // speed ratios 2..10, head starts 4..13
const BEST = bestOffset(2, 3);

// ---- scene 1: the runway ---------------------------------------------------------------------------------------------------
const RX = (rod) => -3.6 + rod * 0.6;
const TOP = -1.49; // the runway's face; it is built up from the floor
const RUNWAY = (x, w) => ({ kind: 'slab', material: 'stone', channel: 1, pos: [x, (TOP + FLOOR) / 2, 0], size: [w, TOP - FLOOR, 1.2], g: 300 });
const tAt = (l) => Math.max(0, (l - 3) * 0.12); // race time in units: the slow runner's rods
function runway(l) {
  const t = Math.min(tAt(l), 1.6); const p = runners(R, H, t);
  return [
    RUNWAY(0.3, 8.4),
    ...LEGS.map(([a, b], i) => ({ kind: 'bar', material: 'chalk', channel: 2, a: [RX(Number(a) / Number(b)), -1.47, -0.5], b: [RX(Number(a) / Number(b)), -1.47, 0.5], thick: 0.025 * (1 - i * 0.15), g: 30 })),
    { kind: 'bar', material: 'iron', channel: 2, a: [RX(MEET), -1.5, -0.55], b: [RX(MEET), -0.3, -0.55], thick: 0.03, g: 30 },
    { kind: 'slab', material: 'wax', tint: '#b23a2a', channel: 2, pos: [RX(MEET) + 0.285, -0.5, -0.55], size: [0.5, 0.32, 0.03], g: 30 },
    cloud('sand', [0.3, -1.47, 0.2], [8.0, 0.02, 0.15], { g: 500, k: 0.6 }),
    { id: 'fast', kind: 'spheres', material: 'gold', channel: 2, points: [[RX(Math.min(p.fast, 12.5)), TOP + 0.13, 0.2]], radius: 0.15, g: 40 },
    { id: 'slow', kind: 'disc', material: 'stone', channel: 2, pos: [RX(Math.min(p.slow, 12.5)), -1.38, -0.2], radius: 0.16, thick: 0.1, rot: [Math.PI / 2, 0, 0], g: 40 },
    ...up(board([0, 1.35, 0], ['the proof: never'], { h: 0.22, mat: 'stone', ink: 'chalk', pad: 0.4, g: 140, from: 1 }), { floorY: TOP }),
    ...up(board([0, 0.7, 0], ['the prints: passed at 100/9'], { h: 0.22, mat: 'iron', ink: 'gold', pad: 0.4, g: 140, from: 1 }), { floorY: TOP }),
    ...ledge(tiles([-0.9, -0.2, 0.3], 'MIII', { size: 0.36, mat: 'stone', ink: 'chalk', from: 1, alpha: win(l, 26, 27) }), { floorY: TOP }),
    ...ledge(tiles([1.0, -0.2, 0.3], 'MU', { size: 0.36, mat: 'stone', ink: 'gold', from: 1, alpha: win(l, 26.6, 27.6) }), { floorY: TOP }),
  ];
}

// ---- scene 2: halving to the flag ------------------------------------------------------------------------------------------
const HX = (u) => -3.3 + u * 6.6;
function notches(l) {
  const drawn = Array.from({ length: 12 }, (_, i) => i + 1);
  return [
    RUNWAY(0, 7.6),
    ...drawn.map((n) => { const [a, b] = halfway(n); const u = Number(a) / Number(b); const th = Math.max(0.008, 0.05 * 0.8 ** n); return { kind: 'bar', material: 'chalk', channel: 2, a: [HX(u), TOP + th, -0.5], b: [HX(u), TOP + th, 0.5], thick: th, g: n < 7 ? 24 : 8 }; }),
    { kind: 'text', text: 'Elea', pos: [HX(0.5), -1.2, 0.62], height: 0.3, font: 'serif', material: 'chalk', channel: 3, rot: [-0.6, 0, 0] },
    { kind: 'text', text: 'A', pos: [HX(0), -1.2, 0.62], height: 0.3, material: 'gold', channel: 3, rot: [-0.6, 0, 0] },
    { kind: 'text', text: 'B', pos: [HX(1), -1.2, 0.62], height: 0.3, material: 'gold', channel: 3, rot: [-0.6, 0, 0] },
    { kind: 'bar', material: 'brass', channel: 2, a: [HX(0) - 0.3, -1.4, -0.4], b: [HX(0) - 0.6, -0.9, -0.4], thick: 0.06, g: 30 },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [HX(0) - 0.547, -0.775, -0.4], radius: 0.18, depth: 0.12, rot: [0, 0, -0.6], g: 30 }, // the bell's foot on the tube's end
    { kind: 'spheres', material: 'gold', channel: 2, points: [[HX(0), -1.36, 0.0]], radius: 0.1, g: 20, from: 1 },
    { kind: 'spheres', material: 'stone', channel: 2, points: [[HX(0), -1.36, 0.3]], radius: 0.1, g: 20, from: 1 },
    { kind: 'spheres', material: 'brass', channel: 2, points: [[HX(0), -1.36, -0.3]], radius: 0.1, g: 20, from: 1 },
  ];
}

// ---- scene 3: the shadow screen ------------------------------------------------------------------------------------------------
const SCREEN_Z = 0; const LAMPP = [0, 0.2, -2.6];
const walkIn = (l) => Math.min(1, Math.max(0, (l - 11) / 5));
const shadowOf = (cx, cy, kind) => (j, n) => {
  const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1;
  if (kind === 'warrior') { const part = j % 3; if (part === 0) return [cx + (u - 0.5) * 0.3, cy + v * 0.9, SCREEN_Z + 0.06]; if (part === 1) return [cx + 0.1 + u * 0.5, cy + 0.6 + (v - 0.5) * 0.05, SCREEN_Z + 0.06]; const a = u * Math.PI * 2; return [cx + 0.14 * Math.cos(a), cy + 1.05 + 0.14 * Math.sin(a), SCREEN_Z + 0.06]; }
  if (kind === 'tortoise') { const a = u * Math.PI; return [cx + 0.55 * Math.cos(a) * Math.sqrt(v), cy + 0.38 * Math.sin(a) * Math.sqrt(v), SCREEN_Z + 0.06]; }
  return [cx + (u - 0.5) * 0.35, cy + v * 1.2, SCREEN_Z + 0.06];
};
function puppets(l) {
  const w = walkIn(l); const ang = -Math.PI / 2 + w * Math.PI; const fig = [2.6 * Math.cos(ang) * (1 - w) + 0.9 * w, FLOOR + 0.45, -1.3 + 1.3 * Math.sin(ang) * (1 - w) - 1.0 * w];
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, -0.8], size: [8.4, 0.3, 4.0], g: 200 },
    { kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.2, SCREEN_Z], size: [4.6, 2.6, 0.04], g: 300 },
    { kind: 'bar', material: 'wood', channel: 1, a: [-2.35, FLOOR, SCREEN_Z], b: [-2.35, 1.6, SCREEN_Z], thick: 0.06, g: 40 },
    { kind: 'bar', material: 'wood', channel: 1, a: [2.35, FLOOR, SCREEN_Z], b: [2.35, 1.6, SCREEN_Z], thick: 0.06, g: 40 },
    flame(LAMPP, { g: 220, h: 0.4, w: 0.15 }),
    { kind: 'cloud', material: 'shadow', body: false, g: 700, k: 1.4, points: shadowOf(-1.2, -0.7, 'warrior') },
    { kind: 'cloud', material: 'shadow', body: false, g: 600, k: 1.4, points: shadowOf(0.6, -0.8, 'tortoise') },
    { kind: 'cloud', material: 'shadow', body: false, g: 500, k: 1.4, from: 1, points: shadowOf(1.6, -0.9, 'zeno') },
    // the shadows as dark shapes on the cloth
    { id: 'puppets-warrior-body', kind: 'bar', material: 'wax', tint: '#17110c', channel: 2, a: [-1.2, -0.7, SCREEN_Z + 0.145], b: [-1.2, 0.2, SCREEN_Z + 0.145], thick: 0.12, g: 30 },
    { id: 'puppets-warrior-spear', kind: 'bar', material: 'wax', tint: '#17110c', channel: 2, a: [-1.15, -0.1, SCREEN_Z + 0.065], b: [-0.6, 0.0, SCREEN_Z + 0.065], thick: 0.04, g: 20 },
    { id: 'puppets-warrior-head', kind: 'disc', material: 'wax', tint: '#17110c', channel: 2, pos: [-1.2, 0.38, SCREEN_Z + 0.05], radius: 0.15, thick: 0.02, g: 20 },
    { id: 'puppets-tortoise-shade', kind: 'disc', material: 'wax', tint: '#17110c', channel: 2, pos: [0.6, -0.8, SCREEN_Z + 0.05], radius: 0.5, thick: 0.02, g: 30 },
    { id: 'zshade', kind: 'bar', material: 'wax', tint: '#17110c', channel: 3, a: [1.6, -0.9, SCREEN_Z + 0.225], b: [1.6, 0.3, SCREEN_Z + 0.225], thick: 0.2, alpha: walkIn(l) > 0.9 ? 1 : 0, grains: false },
    // the puppets behind the screen, the threads to the hand, and the puppeteer's bridge the hand rests on
    { id: 'puppets-bridge-rail', kind: 'bar', material: 'wood', channel: 1, a: [-2.35, 2.0, -1.05], b: [2.35, 2.0, -1.05], thick: 0.05, g: 40 },
    { id: 'puppets-bridge-postL', kind: 'bar', material: 'wood', channel: 1, a: [-2.4, FLOOR, -1.05], b: [-2.4, 2.05, -1.05], thick: 0.05, g: 40 },
    { id: 'puppets-bridge-postR', kind: 'bar', material: 'wood', channel: 1, a: [2.4, FLOOR, -1.05], b: [2.4, 2.05, -1.05], thick: 0.05, g: 40 },
    { kind: 'slab', material: 'wax', tint: '#6b4a2c', channel: 2, pos: [-1.0, -0.6, -0.9], size: [0.2, 0.7, 0.05], g: 30 },
    { kind: 'disc', material: 'wax', tint: '#6b4a2c', channel: 2, pos: [0.5, -0.7, -0.9], radius: 0.25, thick: 0.05, g: 30 },
    // each puppet also stands on its own stick, as shadow puppets are held from below
    { id: 'puppets-warrior-stick', kind: 'bar', material: 'wood', channel: 1, a: [-1.0, -0.95, -0.9], b: [-1.0, FLOOR, -0.9], thick: 0.02, g: 20 },
    { id: 'puppets-tortoise-stick', kind: 'bar', material: 'wood', channel: 1, a: [0.5, -0.95, -0.9], b: [0.5, FLOOR, -0.9], thick: 0.02, g: 20 },
    { kind: 'tubes', material: 'thread', channel: 2, paths: [[[-1.0, -0.25, -0.9], [-0.3, 2.0, -0.9]], [[0.5, -0.45, -0.9], [-0.1, 2.0, -0.9]]], thick: 0.01, g: 160, to: 1 },
    { kind: 'slab', material: 'wax', tint: '#d9b48a', channel: 2, pos: [-0.2, 2.125, -0.9], size: [0.6, 0.15, 0.3], g: 30, to: 1 },
    { id: 'inventor', kind: 'slab', material: 'wax', tint: '#d9b48a', channel: 3, pos: fig, size: [0.3, 0.9, 0.3], grains: false },
    // dated cards stacked on the screen's top edge; while the camera walks behind the screen (it crosses the cards' plane at
    // about 14.1 s and 20.0 s) each card's date is read from its back face, so the words always face the viewer
    ...[[2.63, 'Zeno, c. 450 BC'], [2.18, 'Carroll, 1895'], [1.73, 'this course, 2026']].flatMap(([y, t]) => board([0, y, 0], [t], { h: 0.18, mat: 'stone', ink: 'gold', pad: 0.25, g: 60, from: 1 })
      .map((b) => (b.kind === 'text' && l > 14.1 && l < 20.0 ? { ...b, pos: [b.pos[0], b.pos[1], -b.pos[2]], rot: [0, Math.PI, 0] } : b))),
  ];
}

// ---- scene 4: three voices ---------------------------------------------------------------------------------------------------
const TX = (k) => -3.3 + k * 0.29; const VY = { 1: 0.9, 2: 0.0, 3: -0.9 };
const MOTIF_MAT = { flag: 'gold', wind: 'brass', mind: 'stone', race: 'iron', name: 'chalk' };
const offsetAt = (l) => Math.max(0, Math.min(BEST.offset, Math.floor((l - 6) / 1.2)));
function voices(l) {
  const o = offsetAt(l); const B = line(3); const A = line(2);
  const hits = A.map((m, k) => (m && B[k + o] === m ? k : -1)).filter((k) => k >= 0);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.7, 0], size: [7.8, 0.2, 3.4], g: 240 },
    // the roll's frame: two uprights behind the ends of the fixed first and third voices
    ...[-1, 1].map((k) => ({ id: `voices-frame-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [k < 0 ? TX(-0.5) : TX(23.5), -1.6, -0.06], b: [k < 0 ? TX(-0.5) : TX(23.5), 1.15, -0.06], thick: 0.04, g: 30 })),
    { id: 'voices-lines', kind: 'tubes', material: 'thread', channel: 1, paths: [1, 3].map((v) => [[TX(-0.5), VY[v], 0], [TX(23.5), VY[v], 0]]), thick: 0.012, g: 140 },
    // the second voice's line slides with the slider that holds its end
    { id: 'voices-line2', kind: 'tubes', material: 'thread', channel: 1, paths: [[[TX(0) - 0.4 - o * 0.29, VY[2], 0], [TX(23.5) - 0.1 - o * 0.29, VY[2], 0]]], thick: 0.012, g: 70 },
    ...TURNS.map((t, k) => ({ id: `turn${k}`, kind: 'slab', material: MOTIF_MAT[t.motif], channel: 2, pos: [TX(k) - (t.voice === 2 ? o * 0.29 : 0), VY[t.voice], 0.05], size: [0.24, 0.2, 0.1], g: 14 })),
    { id: 'slider', kind: 'slab', material: 'brass', channel: 3, pos: [TX(0) - 0.4 - o * 0.29, (VY[2] + 0.25 - 1.6) / 2, 0.075], size: [0.12, VY[2] + 0.25 + 1.6, 0.12], grains: false }, // a brass post sliding on the table
    { id: 'hits', kind: 'spheres', material: 'gold', channel: 3, points: hits.length ? hits.map((k) => [TX(k) - o * 0.29, (VY[2] + VY[3]) / 2, 0.2]) : [[0, 0, 0]], alpha: hits.length && o === BEST.offset ? 1 : 0, radius: 0.08, grains: false, float: 'gold marks between two voices: where a motif returns' },
  ];
}

export const PLAY = Object.freeze({
  id: 'ep01d8',
  title: 'The race that never starts',
  scenes: [
    {
      id: 'test', dur: 30, title: 'A proof meets a race',
      beats: [
        { at: 0.5, say: 'Zeno proposes a race: ten rods\' start for the slow one.' },
        { at: 4.6, say: 'Ten rods, then one, then a tenth: each leg reaches where the other was.' },
        { at: 9.6, say: '10+1+0.1+… sums to 100/9 rods: there the runners meet.' },
        { at: 14.6, say: 'A sound proof needs no test; a test that refutes it, refutes a premise.' },
        { at: 19.4, say: 'The false one: endlessly many steps need endless time.' },
        { at: 24.2, say: 'Motion Is Inherently Impossible: MIII. One step gives MU; MIII is no theorem.' },
      ],
      camera: phonedAt([at(1, [0.4, 2.6, 6.4], [0.3, -1.4, 0], 7.6), at(12, [2.8, -0.9, 2.4], [-1.0, -1.4, 0], 4.6), at(16, [0.4, 1.0, 8.0], [0.2, -0.2, 0], 8.0), at(30, [0.4, 1.0, 8.2], [0.2, -0.2, 0], 8.0)], [[0,[0.3,-1.4,0],8.6],[5.6,[1.2,-1.35,0],6.0],[10.6,[2.0,-1.35,0],4.4],[15.6,[0,-0.1,0.1],5.6]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 14.2, dur: 1.6, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'notches', dur: 26, title: 'Halfway, and halfway again',
      beats: [
        { at: 0.5, say: 'Elea lies halfway between A and B. Zeno walked there this afternoon.' },
        { at: 5.0, say: 'By his argument he could not: first half the half, and so on.' },
        { at: 10.0, say: 'After thirty halvings, a billionth of the road is still left. Never zero.' },
        { at: 15.0, say: 'The notches merge into a band thinner than a grain; the drawing stops.' },
        { at: 20.0, say: 'The start horn holds; the dialogue ends at the signal.' },
      ],
      camera: phonedAt([at(1, [0, 1.6, 6.6], [0, -1.3, 0], 7.6), at(12, [2.6, -1.0, 2.2], [3.3, -1.4, 0], 2.6), at(16, [2.0, -0.8, 3.4], [2.6, -1.4, 0], 3.6), at(26, [0, 1.4, 6.8], [-0.6, -1.2, 0], 7.6)], [[0,[0,-1.35,0],7.8],[6,[1.6,-1.45,0],4.4],[11,[3.0,-1.45,0],2.6],[16,[2.6,-1.4,0],3.6],[21,[-0.3,-1.3,0],7.8]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 19.6, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'puppets', dur: 30, title: 'The inventor walks in',
      beats: [
        { at: 0.5, say: 'Figure: whose shadows are these? Ground: a warrior and a tortoise, on a screen.' },
        { at: 5.6, say: 'Invented by Zeno, borrowed by Carroll, then by the book, then by us.' },
        { at: 10.8, say: 'Then their inventor steps round the screen, into the lamp.' },
        { at: 15.6, say: 'A third shadow joins them and names them before any introduction.' },
        { at: 20.6, say: 'Of every link of who made whom, only this crossing stays in one level.' },
        { at: 25.6, say: 'A level-crossing, the raw stuff of strange loops; not yet a loop.' },
      ],
      camera: phonedAt([at(1, [0, 0.2, 6.8], [0, -0.1, 0], 6.4), at(10, [0.2, 0.3, 6.4], [0, -0.1, -0.4], 6.4), at(17, [-4.6, 0.8, -4.2], [0, -0.3, -0.8], 6.8), at(24, [-1.6, 1.0, 6.4], [0, 0.2, 0], 6.8), at(30, [0, 0.8, 7.0], [0, 0.4, 0], 6.8)], [[0,[0.1,0.01,-0.19],6.4],[11.8,[0.04,-0.37,-0.77],6.73],[16.6,[-0.05,-0.12,-0.8],5.85],[21.6,[-0.16,0.26,0.06],5.85]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 15.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'voices', dur: 28, title: 'Three voices',
      beats: [
        { at: 0.5, say: 'Three voices laid like a piano roll: who speaks which motif, when.' },
        { at: 5.0, say: 'Slide the second voice along the third, one turn at a time.' },
        { at: 10.2, say: `Shifted ${BEST.offset} turns, ${BEST.score} of its motifs return in the third voice.` },
        { at: 15.6, say: 'Imitation passed between voices is what makes an invention.' },
        { at: 20.6, say: 'But a score cannot say whether the musical label is structure or decoration.' },
      ],
      camera: phonedAt([at(1, [0, 4.2, 3.6], [0, -0.4, 0], 7.8), at(14, [0.2, 4.4, 3.4], [0, -0.4, 0], 7.8), at(28, [0, 4.6, 3.8], [0, -0.4, 0], 8.0)], [[0,[-0.6,-0.6,0.3],8.4]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
  ],
});

const SETS = {
  test: set('test', runway, (l, end) => {
    const p = runners(R, H, Math.min(tAt(l), 1.6));
    return [
      lab('pos', `fast ${f2(p.fast)} · slow ${f2(p.slow)} rods`, [0.3, -0.6, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 3, 3.8, 13.6, 14.0) }),
      lab('legs', `legs: ${LEGS.map(fr).join(', ')} … → 100/9 ≈ ${f2(MEET)}`, [0.3, -0.2, 0.6], { tone: 'light', size: 'sm', alpha: win(l, 5, 5.8, 13.6, 14.0) }),
      lab('prem', 'faulty premise: infinitely many steps take infinite time', [0, 0.25, 0.4], { tone: 'ember', size: 'sm', alpha: win(l, 19.6, 20.4) * end(0) }),
      lab('brk', 'the sum is finite, the drawing of every notch is not; arithmetic alone does not settle Zeno\'s claim', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 21, 21.8, 23.8, 24.2) }),
      lab('miu', `MIII → MU by rule III; I-count of MIII is ${miu.countI('MIII')}, divisible by 3`, [0, -2.3, 1.0], { tone: 'light', size: 'xs', alpha: end(26.4) }),
    ];
  }),
  notches: set('notches', notches, (l, end) => {
    const n = Math.max(1, Math.min(30, Math.floor((l - 5) / 0.3)));
    return [
      lab('n', `after ${n} halvings: ${fr(halfway(n))} covered, ${fr(left(n))} left`, [2.6, -0.5, 0.5], { tone: 'gold', size: 'sm', alpha: win(l, 5.2, 6.0, 19.0, 19.4) }),
      lab('brk', 'a caption, not a drawing: the sum is finite, the drawing of every notch is not', [2.2, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(15.2) }),
    ];
  }),
  puppets: set('puppets', puppets, (l, end) => [
    lab('lv', `edges of who made whom: ${EDGES.length} · within one level: ${sameLevel().map((e) => e.how).join(', ')}`, [0, -2.25, 1.0], { tone: 'gold', size: 'sm', alpha: win(l, 20.8, 21.6) * end(0) }),
    lab('brk', 'Zeno pulls no strings in the dialogue; the threads overstate control', [0, 1.55, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 6, 6.8, 10.4, 10.8) }),
  ]),
  voices: set('voices', voices, (l, end) => [
    ...[1, 2, 3].map((v) => lab(`v${v}`, ['first voice', 'second voice', 'third voice'][v - 1], [TX(-0.5) - 0.6, VY[v], 0.3], { tone: 'light', size: 'sm', alpha: end(1) })),
    lab('o', `offset ${offsetAt(l)}: ${imitation(2, 3, offsetAt(l))} motifs answered`, [0, 1.6, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 5.4, 6.2) * end(0) }),
    lab('brk', 'a musical label on a dialogue is a reading; the score cannot settle it', [0, -1.45, 1.4], { tone: 'dim', size: 'xs', alpha: end(20.8) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The runway and the screen', anchors: Object.freeze([
  Object.freeze({ noun: 'chalk', shares: 'marks drawn at each halving, thinner and thinner' }),
  Object.freeze({ noun: 'shadow puppet', shares: 'figures on a screen moved from another level' }),
  Object.freeze({ noun: 'thread', shares: 'runs from the figure up to the hand that moves it' }),
  Object.freeze({ noun: 'piano roll', shares: 'voices laid out in time, one row each' }),
  Object.freeze({ noun: 'slide rule', shares: 'one scale slid along another to find a match' }),
]) });
export const CAST = Object.freeze([
  part('the race', 'granite', 'stone', 'test', 'legs of a pursuit that sum to a finite distance', 'a stone runway the runners cross', 'zeno.catch',
    'a runway is walked once; the sum is an infinite series with a limit'),
  part('halving', 'chalk', 'chalk', 'notches', 'distances 1/2, 3/4, 7/8 … covered, 1/2^n left', 'chalk notches at every halving', 'zeno.halves',
    'the notches merge below a grain and the drawing stops; Zeno\'s claim is about all of them'),
  part('characters and their inventor', 'shadow puppet', 'shadow', 'puppets', 'a warrior and a tortoise made by Zeno, met by Zeno', 'shadows on a cloth screen joined by their maker\'s', 'zeno.lineage',
    'the screen keeps levels apart more neatly than the dialogue does'),
  part('control from above', 'thread', 'thread', 'puppets', 'an author above the figures of a story', 'threads from the puppets to a hand', 'zeno.lineage',
    'Zeno does not pull these strings in the dialogue; the threads overstate control'),
  part('imitation between voices', 'slide rule', 'brass', 'voices', 'a motif of one voice answered by another some turns later', 'a brass slider shifting one row over another', 'zeno.voices',
    'a match score is a reading; it cannot settle whether the form is structural'),
]);

export const PROOFS = Object.freeze({
  'zeno.catch': P('for 20 speed ratios and head starts, the exact legs approach h·r/(r − 1) from below, never reach it, and the runners\' positions meet exactly there; for 10 to 1 and ten rods that is 100/9', () => every(PAIRS, ([r, h]) => {
    const m = catchPoint(r, h); const t = h / (r - 1); const p = runners(r, h, t);
    for (let n = 1; n <= 12; n += 1) { const [a, b] = legs(r, h, n); if (!(a * BigInt(r - 1) < BigInt(h * r) * b)) return `leg ${n}`; }
    return (Math.abs(p.fast - m) < 1e-9 && Math.abs(p.slow - m) < 1e-9 && Math.abs(catchPoint(10, 10) * 9 - 100) < 1e-9) || 'meet';
  })),
  'zeno.halves': P('for 1 to 30 halvings the covered part is (2^n − 1)/2^n, the left part 1/2^n, they sum to the whole, and the left part is never zero', () => every(Array.from({ length: 30 }, (_, k) => k + 1), (n) => {
    const [a, b] = halfway(n); const [c, d] = left(n); return (b === d && a + c === b && c > 0n) || 'sum';
  }), { cases: 30, domain: '1 to 30 halvings' }),
  'zeno.lineage': P('every edge of who invented, borrowed or portrayed whom runs from level 0 down to level 1, except one: the inventor in the dialogue walking in and naming a figure of his own level', () => {
    const r = every(EDGES, (e) => (e.how === 'walks in and names' ? levelOf(e.from) === levelOf(e.to) : levelOf(e.from) === 0 && levelOf(e.to) === 1) || e.how);
    const figs = every(FIGURES, (f) => [0, 1].includes(f.level) || f.id);
    return r.ok && figs.ok && sameLevel().length === 1 ? { ok: true, cases: r.cases + figs.cases + 1 } : fail(r.cases, 'levels');
  }, { cases: 20, domain: 'the 10 edges, the 9 figures and the count of same-level edges' }),
  'zeno.voices': P('for every ordered pair of the three voices and every offset from −23 to 23, the imitation score counts exactly the turns whose motif recurs in the other voice that many turns later, and the best offset is found', () => {
    let cases = 0;
    for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) {
      if (a === b) continue; const A = line(a); const B = line(b);
      for (let o = -23; o <= 23; o += 1) { cases += 1; let n = 0; A.forEach((m, k) => { if (m && B[k + o] === m) n += 1; }); if (n !== imitation(a, b, o)) return fail(cases, `${a}${b}${o}`); }
      cases += 1; const best = bestOffset(a, b); for (let o = -23; o <= 23; o += 1) if (imitation(a, b, o) > best.score) return fail(cases, 'best');
    }
    return TURNS.length === 24 ? { ok: true, cases } : fail(cases, 'turns');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Zeno\'s paradoxes; What the Tortoise Said to Achilles; Shadow play; Invention (musical composition), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Zeno%27s_paradoxes',
  note: 'A deep dive planned for a Zeno station that has no episode, hosted on episode 1 and branching from "Endless". The dialogue is retold, never quoted; the 24-turn dialogue scored here is our own; every leg, halving, edge and score is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
