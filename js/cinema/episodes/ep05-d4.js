/**
 * Episode 5, deep dive 4: "Down the stairs" (plan s2.dv5; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It branches from the
 * scene "stack" and walks the Little Harmonic Labyrinth as a stack of stories: a stone well with a spiral stair, a lantern
 * lit at each landing as the two friends go down (a book, an Escher print, a record's groove), popped up by popcorn, out
 * sideways into another house (four levels down at the deepest, as the study counts them), while the top lantern, the kidnapper's frame, keeps burning; then the rules of the
 * pushing-potion and popping-tonic at a table of nested glass prints with a gold bead per level, and the Weasel who popped
 * with nothing pushed; then a desk where drawn creatures climb out of their page, and the counters of pushes and pops end
 * one apart. The plot is summarised in our words; depths and counters are computed (js/core/geb/recursion-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { phoned } from './ep05-play.js'; // a phone frame per caption on every camera key
import { makeForms, on, fade, cam, grain, indexOf, part, P, every, figure } from './ep05-kit.js';
import { LABYRINTH, replay, words } from '../../core/geb/recursion-cinema.js';

// ---- the well ---------------------------------------------------------------------------------------------------------
const R = 1.7; const LAND_Y = [2.6, 1.5, 0.4, -0.7, -1.8];
const front = (a, r = R) => [r * Math.cos(a), r * Math.sin(a)];
const STEPS = Object.freeze([0, 1, 2, 3].flatMap((i) => Array.from({ length: 11 }, (_, k) => {
  const a = Math.PI / 2 + (2 * Math.PI * (k + 1)) / 12; const [x, z] = front(a); const y = LAND_Y[i] - ((LAND_Y[i] - LAND_Y[i + 1]) * (k + 1)) / 12;
  return Object.freeze({ id: `st${i}-${k}`, kind: 'slab', material: 'stone', channel: 1, pos: [x, y, z - 0.6], size: [0.85, 0.09, 0.5], rot: [0, -a + Math.PI / 2, 0] });
})));
const LANDINGS = Object.freeze(LAND_Y.map((y, i) => Object.freeze({ id: `land${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [0, y, R - 0.6], size: [1.3, 0.12, 0.8] })));
const COLUMN = Object.freeze({ id: 'column', kind: 'bar', material: 'stone', channel: 1, a: [0, -2.2, -0.6], b: [0, 3.3, -0.6], thick: 0.22 });
const LAMPS = Object.freeze(LAND_Y.map((y, i) => Object.freeze({ id: `lamp${i}`, kind: 'spheres', material: 'glass', channel: 2, radius: 0.15, points: [[0.75, y + 0.55, R - 0.3]] })));
const DOOR = Object.freeze({ id: 'door', kind: 'slab', material: 'wax', channel: 2, pos: [-2.4, LAND_Y[1] + 0.45, 0.3], size: [0.55, 0.9, 0.08] });
// ---- what holds things up: thin iron rods and short legs ---------------------------------------------------------------
const IRON = { material: 'iron', tint: '#4a4440' };
const rod = (id, a, b, channel = 1, thick = 0.022) => ({ id, kind: 'bar', ...IRON, channel, a, b, thick });
/** Each lantern hangs from a crook: a post up from its landing and an arm out over the lamp. */
const LAMP_CROOKS = LAND_Y.flatMap((y, i) => [rod(`lamp${i}-post`, [0.58, y + 0.07, R - 0.3], [0.58, y + 0.76, R - 0.3], 2), rod(`lamp${i}-arm`, [0.58, y + 0.76, R - 0.3], [0.75, y + 0.72, R - 0.3], 2)]);
/** The door to the upper story stands in a frame of two thin posts down to the floor. */
const DOOR_POSTS = [-1, 1].map((k) => rod(`door-post${k < 0 ? 'L' : 'R'}`, [-2.4 + k * 0.3, LAND_Y[1] + 0.9, 0.3], [-2.4 + k * 0.3, -1.9, 0.3], 2));
/** Four short legs under a slab top, down to the floor. */
const legs = (id, top) => { const [x, y, z] = top.pos; const [w, h, d] = top.size; return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k], n) => rod(`${id}-leg${n}`, [x + i * (w / 2 - 0.2), y - h / 2, z + k * (d / 2 - 0.2)], [x + i * (w / 2 - 0.2), -1.9, z + k * (d / 2 - 0.2)], 1, 0.05)); };
const DOOR_LAMP = [-2.4, LAND_Y[1] + 1.1, 0.35];
/** Where the friends stand after each event of the dialogue (well:k), and which lanterns burn. */
const AT = { 0: [0, LAND_Y[0], R - 0.5], 1: [0, LAND_Y[1], R - 0.5], 2: [0, LAND_Y[2], R - 0.5], 3: [0, LAND_Y[3], R - 0.5], 4: [0, LAND_Y[4], R - 0.5], pop: [0, LAND_Y[3], R - 0.5], end: [0, LAND_Y[2], R - 0.5], out: [-2.4, LAND_Y[1], 0.5] };
const LIT = { 0: [0], 1: [0, 1], 2: [0, 1, 2], 3: [0, 1, 2, 3], 4: [0, 1, 2, 3, 4], pop: [0, 1, 2, 3], end: [0, 1, 2], out: [0] };
const TRACE = replay(LABYRINTH);
const ember = (c, count, salt) => Array.from({ length: count }, (_, j) => { const a = grain(j + salt, 91) * Math.PI * 2; const r = 0.1 * Math.cbrt(grain(j + salt, 92)); const z = grain(j + salt, 93) * 2 - 1; return [c[0] + r * Math.cos(a) * Math.sqrt(1 - z * z), c[1] + r * z, c[2] + r * Math.sin(a) * Math.sqrt(1 - z * z)]; });

// ---- the table of prints ----------------------------------------------------------------------------------------------
const TABLE = Object.freeze({ id: 'table', kind: 'slab', material: 'stone', channel: 1, tint: '#6b5d4d', pos: [0, -1.55, 0], size: [8.4, 0.22, 2.0] });
const PRINT_C = [-0.6, 0.9, -0.4];
const PRINTS = Object.freeze([0, 1, 2].map((k) => { const s = 0.62 ** k; return Object.freeze({ id: `print${k}`, kind: 'slab', material: 'glass', channel: 2, tint: ['#9db8c4', '#b8c9a4', '#c4a99d'][k], pos: [PRINT_C[0] + 0.35 * k, PRINT_C[1] - 0.2 * k, PRINT_C[2] + 0.05 * k], size: [3.4 * s, 2.5 * s, 0.05] }); }));
const PHIALS = Object.freeze([Object.freeze({ id: 'potion', kind: 'spheres', material: 'glass', channel: 2, tint: '#d0605a', radius: 0.22, points: [[2.7, -1.2, 0.4]] }), Object.freeze({ id: 'tonic', kind: 'spheres', material: 'glass', channel: 2, tint: '#5a7fd0', radius: 0.22, points: [[3.4, -1.2, 0.4]] })]);
const BEAD = (k) => [3.6, 0.3 + k * 0.36, 0];
const BEADS = Object.freeze({ id: 'beads', kind: 'spheres', material: 'gold', channel: 3, radius: 0.15 });
const PHASES = Object.freeze({ 0: [], 1: ['push'], 2: ['push', 'push'], pop: ['push', 'push', 'pop'], weasel: ['push', 'push', 'pop'] });
const standIn = (ops) => { const d = replay(ops).at(-1)?.depth ?? 0; const p = d ? PRINTS[d - 1] : null; return d ? { c: [p.pos[0] - 0.25 * p.size[0], p.pos[1] - 0.45 * p.size[1], p.pos[2] + 0.05], h: 0.9 * 0.62 ** (d - 1) } : { c: [1.6, -1.44, 0.4], h: 1.3 }; };
const TABLE_TOP = TABLE.pos[1] + TABLE.size[1] / 2;
/** The largest print leans on two easel legs down to the table; the smaller prints lie on it. The beads ride a spindle. */
const EASEL = (() => { const p = PRINTS[0]; const [x, y, z] = p.pos; const [w, h, d] = p.size; return [-1, 1].map((k) => rod(`print0-leg${k < 0 ? 'L' : 'R'}`, [x + k * w * 0.36, y - h / 2 + 0.3, z - d / 2 - 0.028], [x + k * w * 0.44, TABLE_TOP, z - 0.3], 2, 0.03)); })();
const SPINDLE = rod('beads-spindle', [BEAD(0)[0], TABLE_TOP + 0.02, BEAD(0)[2]], [BEAD(0)[0], BEAD(1)[1] + 0.22, BEAD(0)[2]], 3, 0.02);
const SPINDLE_FOOT = { id: 'beads-foot', kind: 'disc', ...IRON, channel: 3, pos: [BEAD(0)[0], TABLE_TOP + 0.012, BEAD(0)[2]], radius: 0.16, thick: 0.024, rot: [Math.PI / 2, 0, 0] };
const PHIAL_AT = [[2.7, -1.2, 0.4], [3.4, -1.2, 0.4]];

// ---- the desk with the drawing ------------------------------------------------------------------------------------------
const DESK = Object.freeze({ id: 'desk', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5448', pos: [0, -1.6, 0], size: [9.0, 0.24, 2.4] });
const PAPER = Object.freeze({ id: 'paper', kind: 'slab', material: 'chalk', channel: 2, pos: [-1.6, -1.46, 0.2], size: [3.4, 0.04, 1.8] });
const BOOKS = Object.freeze([0, 1, 2].map((k) => Object.freeze({ id: `book${k}`, kind: 'slab', material: 'stone', channel: 1, tint: ['#7a3b2e', '#2e4a7a', '#4a6b3a'][k], pos: [1.5, -1.3 + k * 0.3, -0.2], size: [1.5 - k * 0.12, 0.28, 1.0] })));
const CRYSTAL = Object.freeze({ id: 'crystal', kind: 'lens', material: 'ice', channel: 2, pos: [2.95, -0.95, 0.3], radius: 0.45, thick: 0.45 });
const DESK_TOP = DESK.pos[1] + DESK.size[1] / 2;
/** The pile of bowls stands in a rack of three thin rods touching their rims. */
const RACK = [0, 1, 2].map((k) => { const a = (k * 2 * Math.PI) / 3 + Math.PI / 2; const r = 0.445; return rod(`rack-rod${k}`, [4.15 + r * Math.cos(a), DESK_TOP, -0.5 + r * Math.sin(a)], [4.15 + r * Math.cos(a), -1.28 + 3 * 0.2 + 0.04, -0.5 + r * Math.sin(a)], 3, 0.018); });
const BOWLS = (n) => Array.from({ length: n }, (_, k) => Object.freeze({ id: `bowl${k}`, kind: 'bowl', material: 'brass', channel: 3, pos: [4.15, -1.28 + k * 0.2, -0.5], radius: 0.4, depth: 0.2 }));
/** An original little creature of the page: an oval body, a head, a tail and four legs, as polylines. */
const creature = (c, s, flip) => {
  const P2 = (x, y) => [c[0] + s * flip * x, c[1], c[2] + s * y];
  const body = Array.from({ length: 17 }, (_, i) => { const t = (i / 16) * Math.PI * 2; return P2(0.32 * Math.cos(t), 0.14 * Math.sin(t)); });
  const head = Array.from({ length: 11 }, (_, i) => { const t = (i / 10) * Math.PI * 2; return P2(0.42 + 0.09 * Math.cos(t), 0.07 * Math.sin(t)); });
  const tail = [P2(-0.32, 0), P2(-0.5, 0.08), P2(-0.62, -0.02)];
  const legs = [[-0.18, 1], [0.18, 1], [-0.18, -1], [0.18, -1]].map(([x, sd]) => [P2(x, 0.12 * sd), P2(x + 0.08, 0.26 * sd), P2(x + 0.16, 0.26 * sd)]);
  return [body, head, tail, ...legs];
};
const SPOTS = [[-2.75, -1.43, -0.35], [-1.6, -1.43, -0.35], [-0.45, -1.43, -0.35], [-2.75, -1.43, 0.65], [-1.6, -1.43, 0.65], [-0.45, -1.43, 0.65]];
const CLIMB = { 1: [1.5, -1.3 + 0.3 * 2 + 0.16, -0.2], 4: [2.95, -0.48, 0.3] };
const creaturesAt = (key) => SPOTS.flatMap((p, i) => creature(key === 'rep:climb' && CLIMB[i] ? CLIMB[i] : [p[0], p[1] + 0.03, p[2]], 1.35, i % 2 ? -1 : 1));
const FRIENDS = { 'rep:0': [[-3.6, -1.48, 0.8], [-3.1, -1.48, 0.8]], 'rep:climb': [[-3.6, -1.48, 0.8], [-3.1, -1.48, 0.8]], 'rep:pop': [[-3.6, -1.48, 0.8], [-3.1, -1.48, 0.8]], 'rep:up': [[1.4, -0.46, -0.2], [1.8, -0.46, -0.2]] };

// ---- forms ----------------------------------------------------------------------------------------------------------------
const friends = (b, cs, h, salt = 0) => { b.grains(figure(cs[0], h, 420, salt), 'salt', { k: 1.2 }); b.grains(figure(cs[1], h * 0.9, 420, salt + 7), 'sand', { k: 1.2 }); };
const SETS = {
  ...Object.fromEntries(Object.keys(AT).map((k) => [`well:${k}`, (b) => {
    b.prop(COLUMN, 300); for (const s of STEPS) b.prop(s, 70, { k: 0.6 }); for (const l of LANDINGS) b.prop(l, 120, { k: 0.6 });
    for (const l of LAMPS) b.prop(l, 70, { k: 0.4 }); b.prop(DOOR, 160);
    LIT[k].forEach((i) => b.grains(ember(LAMPS[i].points[0], 160, i * 31), 'ember', { k: 1.6 }));
    if (k === 'out') b.grains(ember(DOOR_LAMP, 160, 400), 'ember', { k: 1.6 });
    const p = AT[k]; friends(b, [[p[0] - 0.22, p[1] + 0.06, p[2]], [p[0] + 0.22, p[1] + 0.06, p[2]]], 0.55);
  }])),
  ...Object.fromEntries(Object.keys(PHASES).map((k) => [`ph:${k}`, (b) => {
    b.prop(TABLE, 1000, { k: 0.5 }); for (const p of PRINTS) b.prop(p, 500, { k: 0.4 }); for (const p of PHIALS) b.prop(p, 200, { k: 0.6 });
    b.prop({ ...BEADS, points: [0, 1, 2].map(BEAD) }, 240, { k: 0.8 });
    const s = standIn(PHASES[k]); b.grains(figure(s.c, s.h, 700), 'salt', { k: 1.2 });
    if (k === 'weasel') b.grains(Array.from({ length: 900 }, (_, j) => [-3.0 + (grain(j, 95) - 0.5) * 0.6, -1.4 + grain(j, 96) * 3.4, 0.4 + (grain(j, 97) - 0.5) * 0.4]), 'smoke', { k: 0.9 });
    else b.grains(figure([-3.0, -1.44, 0.4], 0.95, 600, 50), 'ash', { k: 1.0 });
  }])),
  ...Object.fromEntries(Object.keys(FRIENDS).map((k) => [k, (b) => {
    b.prop(DESK, 1000, { k: 0.5 }); b.prop(PAPER, 500, { k: 0.5 }); for (const bk of BOOKS) b.prop(bk, 260, { k: 0.6 }); b.prop(CRYSTAL, 300, { k: 0.6 });
    for (const bw of BOWLS(4)) b.prop(bw, 120, { k: 0.7 });
    b.along(creaturesAt(k), 3400, 'root', { k: 0.8, thick: 0.025 });
    friends(b, FRIENDS[k], 0.75);
    if (k === 'rep:pop') b.grains(Array.from({ length: 700 }, (_, j) => { const a = grain(j, 98) * Math.PI * 2; const r = 0.3 + 0.9 * grain(j, 99); return [-3.35 + r * Math.cos(a), -0.6 + r * Math.sin(a) * 0.8, 0.8]; }), 'ember', { k: 1.5 });
  }])),
};

// ---- the screenplay ---------------------------------------------------------------------------------------------------
const WELL = (y = 0.6, z = 10.6, x = 0.4) => cam(x, y + 0.6, z, 0, y, 7.6);
export const PLAY = Object.freeze(phoned({
  id: 'ep05d4',
  title: 'Down the stairs',
  scenes: [
    {
      id: 'well', dur: 32, title: 'The frame that never closes',
      beats: [
        { at: 0.4, say: 'At a fair, a hook from a helicopter carries both friends off.' },
        { at: 4.8, say: 'In the kidnapper\'s house they read a book about themselves: one down.' },
        { at: 9.2, say: 'In the book, a potion pushes them into an Escher print: two.', concept: 'push and pop' },
        { at: 13.6, say: 'In the print they read again: three. Its walkers shrink into a groove: four.' },
        { at: 18.6, say: 'Popcorn pops them to three; the reading ends, two; they climb out sideways.' },
        { at: 24.6, say: 'The helicopter\'s lantern still burns: that first push is never popped.' },
      ],
      camera: [{ at: 0, ...WELL(2.4, 9.8, 0.6) }, { at: 6, ...WELL(1.5) }, { at: 11, ...WELL(0.4) }, { at: 16, ...WELL(-1.0, 10.4) }, { at: 20, ...WELL(-0.4, 10.6) }, { at: 25, ...WELL(0.6, 11.2) }, { at: 32, ...WELL(1.4, 10.6, -0.2) }],
      phone: [[0, [-0.6, 0.6, 0], 5.8]],
      shots: [{ at: 0.4, key: 'well:0', dur: 3.0, stagger: 0.5, lift: 0.6, size: 5 }, { at: 5.0, key: 'well:1', dur: 2.4, stagger: 0.2 }, { at: 9.4, key: 'well:2', dur: 2.4, stagger: 0.2 }, { at: 13.8, key: 'well:3', dur: 1.8, stagger: 0.2 }, { at: 16.0, key: 'well:4', dur: 1.8, stagger: 0.2 }, { at: 18.8, key: 'well:pop', dur: 1.4, stagger: 0.2 }, { at: 20.6, key: 'well:end', dur: 1.4, stagger: 0.2 }, { at: 22.4, key: 'well:out', dur: 1.8, stagger: 0.2 }],
    },
    {
      id: 'phials', dur: 28, title: 'Potion and tonic',
      beats: [
        { at: 0.4, say: 'The rule: a sip of pushing-potion takes you into the picture you look at.' },
        { at: 5.2, say: 'Hold the popping-tonic in your right hand, and it goes in with you.' },
        { at: 9.6, say: 'Sip again inside: a picture in a picture, two levels down.' },
        { at: 13.8, say: 'One sip of tonic pops one level: two pushes, one pop, one down.' },
        { at: 18.4, say: 'A weasel once sipped tonic with nothing pushed. Where did he go?' },
        { at: 22.8, say: 'Popping an empty stack: the story will not say.', concept: 'stack' },
      ],
      camera: [{ at: 4, ...cam(0.2, 1.0, 10.6, 0.2, 0.2, 8.8) }, { at: 28, ...cam(0.6, 0.8, 10.0, 0.2, 0.2, 8.8) }],
      phone: [[0, [0.5, 0.3, 0], 8.8]],
      shots: [{ at: 0.4, key: 'ph:0', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 5.6, key: 'ph:1', dur: 2.4, stagger: 0.2 }, { at: 10.0, key: 'ph:2', dur: 2.4, stagger: 0.2 }, { at: 14.2, key: 'ph:pop', dur: 2.2, stagger: 0.2 }, { at: 18.8, key: 'ph:weasel', dur: 3.0, stagger: 0.3 }],
    },
    {
      id: 'reptiles', dur: 30, title: 'Out of the plane',
      beats: [
        { at: 0.4, say: 'A desk: a drawing of creatures that tile the page, books, a crystal.' },
        { at: 5.0, say: 'Two creatures peel off the paper and climb out of its plane.' },
        { at: 9.6, say: 'They walk on the books and the crystal, then drop back in.' },
        { at: 14.2, say: 'In the groove the friends eat popcorn, not pushcorn: POP, up one.', concept: 'bottoming out' },
        { at: 18.8, say: 'With no tonic, they climb out of the print as the creatures did.' },
        { at: 23.4, say: 'Four pushes, three pops: the kidnapper\'s frame stays open.' },
      ],
      camera: [{ at: 4, ...cam(0, 3.6, 8.6, 0.2, -1.0, 8.0) }, { at: 30, ...cam(0.4, 3.8, 8.2, 0.3, -1.0, 8.0) }],
      phone: [[0, [0, -0.6, 0], 9.4]],
      shots: [{ at: 0.4, key: 'rep:0', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 5.4, key: 'rep:climb', dur: 2.6, stagger: 0.2 }, { at: 10.0, key: 'rep:0', dur: 2.2, stagger: 0.2 }, { at: 14.4, key: 'rep:pop', dur: 1.2, stagger: 0.1 }, { at: 19.0, key: 'rep:up', dur: 2.8, stagger: 0.3 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Stack (abstract data type) and Recursion, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Stack_(abstract_data_type)',
  note: 'A deep dive of episode 5. The dialogue\'s plot is summarised in our own words; every depth and counter on screen is computed. The creatures are our own drawing, not Escher\'s.',
});

// ---- the cast and its proofs --------------------------------------------------------------------------------------------
const W5 = words(5); const W6 = words(6);
export const PROOFS = Object.freeze({
  'recursion.frames': P('in every push and pop word up to length 5 the depth is pushes minus pops at each step, and the dialogue\'s own log ends one level down', () => {
    const r = every(W5, (w) => replay(w).every((e) => e.empty || e.depth === e.pushes - e.pops) || 'depth out of step');
    return r.ok && TRACE.at(-1).depth === 1 ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'the dialogue ends at depth 0' };
  }, { cases: 62, domain: 'all 62 words of pushes and pops of length 1 to 5' }),
  'recursion.potion': P('of all words up to length 6, a pop finds nothing exactly when some prefix pops more than it pushed, and the figure is home exactly when pushes and pops balance', () => every(W6, (w) => {
    let d = 0; let under = false; for (const o of w) { d += o === 'push' ? 1 : -1; if (d < 0) under = true; }
    const r = replay(w).at(-1); return (r.empty === under && (!under ? (r.depth === 0) === (d === 0) : true)) || 'disagrees';
  }), { cases: 126, domain: 'all 126 words of pushes and pops of length 1 to 6' }),
});
export const CAST = Object.freeze([
  part('the levels of the story', 'staircase', 'stone', 'well', 'each story read or picture entered is one level further down', 'each turn of the stair is one landing further down',
    'recursion.frames', 'the landings look alike; the levels differ in kind: a page, a print, a groove'),
  part('the frame still open', 'echo', 'ember', 'well', 'the first push is never popped, so its tension stays', 'an echo still sounding after the voice has stopped',
    'recursion.frames', 'an echo dies away by itself; the open frame waits for ever'),
  part('pictures inside pictures', 'nesting dolls', 'glass', 'phials', 'each push enters a picture inside the last one', 'each doll sits inside the last',
    'recursion.potion', 'dolls cannot be opened from the inside; a reader can push from within a picture'),
  part('pushes still open', 'bowl', 'brass', 'reptiles', 'a bowl for each push not yet popped; popping takes the top one', 'bowls piled one on another, the last set the first lifted',
    'recursion.frames', 'climbing out of the plane is a move bowls cannot record: the pile only counts it'),
]);

// ---- labels and bodies -----------------------------------------------------------------------------------------------------
const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
const step = (scene, local) => Math.max(0, scene.shots.filter((s) => s.at <= local).length - 1);
const LEVEL_NAMES = ['0 · the fair and the kidnapper', '1 · a book about themselves', '2 · an Escher print', '3 · a story read in the print', '4 · a record\'s groove'];
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'well') {
    const k = step(scene, local); const key = current(scene, local)?.key.split(':')[1] ?? '0';
    LEVEL_NAMES.forEach((t, i) => L(`lv${i}`, t, [1.05, LAND_Y[i] + 0.3, R - 0.3], { tone: LIT[key]?.includes(i) ? 'gold' : 'dim', alpha: end(1.5 + i * 0.6, 2.3 + i * 0.6) }));
    const e = TRACE[Math.min(TRACE.length - 1, Math.max(0, k - 1))];
    L('count', k === 0 ? 'depth 0' : `depth ${e.depth} · pushes ${e.pushes} · pops ${e.pops}`, [-2.3, key === 'out' ? LAND_Y[1] + 2.0 : (AT[key]?.[1] ?? LAND_Y[0]) + 1.0, 0], { tone: 'gold', size: 'sm', alpha: end(1.0, 1.8) });
    L('door', 'up one story: the Tortoise\'s house', [-2.4, LAND_Y[1] + 1.45, 0.4], { tone: 'ember', alpha: end(23.0, 23.8) });
    L('open', 'left open on purpose, like music in a side key', [0, -2.4, 0.6], { tone: 'dim', alpha: end(26.0, 26.8) });
  }
  if (scene.id === 'phials') {
    const k = current(scene, local)?.key.split(':')[1] ?? '0'; const d = replay(PHASES[k]).at(-1)?.depth ?? 0;
    L('pot', 'pushing-potion', [PHIAL_AT[0][0] - 0.5, -0.8, 0.4], { alpha: end(1.0, 1.8) }); L('ton', 'popping-tonic', [PHIAL_AT[1][0] + 1.1, -0.95, 0.4], { alpha: end(1.0, 1.8) });
    L('lvl', `level ${d} · beads ${d}`, [BEAD(0)[0] + 0.9, 0.35, 0], { tone: 'gold', size: 'sm', alpha: end(1.6, 2.4) });
    L('cc', 'the first print: each half makes sense, the whole cannot exist', [PRINT_C[0], 2.45, 0], { tone: 'dim', alpha: fade(local, 6.0, 6.8, 13.0, 13.6) });
    L('pun', 'tonic: the drink that pops you home, and a piece\'s home key', [PRINT_C[0], 2.45, 0], { alpha: fade(local, 14.0, 14.8, 18.0, 18.6) });
    L('weasel', 'pop with nothing pushed: no level to return to', [-3.0, 2.45, 0.4], { tone: 'ember', alpha: end(19.6, 20.4) });
  }
  if (scene.id === 'reptiles') {
    const e = TRACE[local < 14.4 ? 3 : local < 19 ? 4 : 6];
    L('cnt', `pushes ${e.pushes} · pops ${e.pops} · still open ${e.depth}`, [0.6, 1.5, 0], { tone: 'gold', size: 'sm', alpha: end(1.0, 1.8) });
    L('plane', 'a way up that is not a pop', [1.6, 0.9, 0], { alpha: fade(local, 6.4, 7.2, 13.4, 14.0) });
    L('pop', 'POP', [-3.35, 0.6, 0.8], { tone: 'ember', size: 'md', alpha: fade(local, 14.6, 15.0, 18.0, 18.6), lang: 'zxx' });
    L('house', 'up one story: the Tortoise\'s house', [1.6, 0.4, -0.2], { tone: 'ember', alpha: end(21.4, 22.2) });
  }
  return out;
}
function bodiesAt(scene, local) {
  const key = current(scene, local)?.key;
  if (scene.id === 'well') {
    const s = solidity(local, 2.8, scene.dur + 0.05);
    return [on(COLUMN, s), ...STEPS.map((x) => on(x, s)), ...LANDINGS.map((x) => on(x, s)), ...LAMPS.map((x) => on(x, s)), ...LAMP_CROOKS.map((x) => on(x, s)), on(DOOR, s), ...DOOR_POSTS.map((x) => on(x, s))];
  }
  if (scene.id === 'phials') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const d = replay(PHASES[key?.split(':')[1] ?? '0']).at(-1)?.depth ?? 0;
    return [on(TABLE, s), ...legs('table', TABLE).map((x) => on(x, s)), ...EASEL.map((x) => on(x, s)), on(SPINDLE, s), on(SPINDLE_FOOT, s), ...PRINTS.map((p) => on(p, s)), ...PHIALS.map((p) => on(p, s)), on({ ...BEADS, points: Array.from({ length: Math.max(1, d) }, (_, k) => BEAD(k)) }, d ? s : 0)];
  }
  if (scene.id === 'reptiles') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const open = TRACE[local < 14.4 ? 3 : local < 19 ? 4 : 6].depth;
    return [on(DESK, s), ...legs('desk', DESK).map((x) => on(x, s)), ...RACK.map((x) => on(x, s)), on(PAPER, s), ...BOOKS.map((x) => on(x, s)), on(CRYSTAL, s), ...BOWLS(4).map((x, k) => on(x, k < open ? s : 0))];
  }
  return [];
}

const filmOf = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  reptiles: "our drawing of the creatures, not Escher's",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
