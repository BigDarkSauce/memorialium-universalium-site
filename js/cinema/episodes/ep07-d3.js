/**
 * Episode 7, deep dive 3: "Who decides what a message means?" (plan s2.dv16; Chapter VI: the jukebox theory and why it
 * fails, Earth chauvinism, the two plaques, BACH and CAGE, DNA in space). It branches from the coda, where the regress of
 * rules was named, and follows that regress into messages: a row of stone tablets, each saying how to read the one before,
 * against a brass wind-up toy that simply walks; jukeboxes on four worlds that play one song for A-5; spring and beam
 * balances on Earth and Mars, and a meteorite through a record; a plaque of two pebbles against nine rows, the tenth row and
 * the Lucas numbers; BACH and CAGE; DNA as a molecule against DNA as letters. Every number is computed
 * (js/core/geb/propcalc-cinema.js) and checked by the proofs below. Built with the shared kit (js/cinema/dive-kit.js).
 */
import {
  regressLengths, readerActs, TOY, toyStep, BODIES, springReading, beamLevel, RULES, fitCount, extend, FIB9, LUCAS,
} from '../../core/geb/propcalc-cinema.js';
import { makeDive, P, every, at, part, indexOf, board, balance, cloud, set } from './ep07-kit.js';
import { stood, under, floated , phonedPlay } from './ep07-stand.js';

// ---- the numbers the film shows -------------------------------------------------------------------------------------
const EARTH = BODIES.find((b) => b.name === 'Earth'); const MARS = BODIES.find((b) => b.name === 'Mars');
const N = (x) => x.toFixed(2);
const TENTH = extend({ p: 1, q: 1, r: 0 }, 1, 1, 10)[9];
const FIT2 = fitCount(FIB9.slice(0, 2)); const FIT3 = fitCount(FIB9.slice(0, 3)); const FIT9 = fitCount(FIB9);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---- scene 1: tablets, the toy, the jukeboxes -------------------------------------------------------------------------
const TAB = (k) => [-4.2 + k * 1.55, 0.2 + k * 0.28, -k * 2.1];
const TAB_TXT = ['the message', 'how to read it', 'how to read that', 'and how to read that', 'and so on', '…', '…'];
const tablets = TAB_TXT.flatMap((t, k) => [
  { kind: 'slab', material: 'stone', channel: 1, pos: TAB(k), size: [2.6, 1.5, 0.22], k: 0.5, from: 0, to: 1 },
  { kind: 'text', text: t, pos: add(TAB(k), [0, 0.54, 0.16]), height: 0.27, font: 'serif', material: 'gold', channel: 3, from: 0, to: 1 },
]);
const toyX = (l) => -3.0 + 0.4 * Math.min(9, Math.max(0, l - 13));
function toy(l) {
  const x = toyX(l); const s = (k) => 0.24 * Math.sin(l * 6 + k * Math.PI);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0.4, -2.05, 1.2], size: [8.5, 0.3, 2.6], from: 1, to: 2 },
    { kind: 'slab', material: 'brass', channel: 2, pos: [x, -1.0 + 0.04 * Math.abs(Math.sin(l * 6)), 1.6], size: [1.0, 0.72, 0.62], from: 1, to: 2 },
    { kind: 'gear', material: 'brass', channel: 2, pos: [x - 0.62, -0.95, 1.6], radius: 0.3, teeth: 6, thick: 0.08, rot: [0, Math.PI / 2, 0], angle: -2.2 * l, from: 1, to: 2 },
    ...[0, 1].map((k) => ({ kind: 'bar', material: 'iron', channel: 2, a: [x + (k ? 0.25 : -0.25), -1.35, 1.6], b: [x + (k ? 0.25 : -0.25) + s(k), -1.88, 1.6], thick: 0.06, from: 1, to: 2 })),
  ];
}
const WORLDS = [-4.6, -1.55, 1.55, 4.6];
const juke = [
  { kind: 'spheres', material: 'stone', channel: 1, points: WORLDS.map((x) => [x, -1.7, 0]), radius: 1.0, g: 900, from: 2 },
  ...WORLDS.flatMap((x) => [
    { kind: 'slab', material: 'brass', channel: 2, pos: [x, 0.0, 0.2], size: [0.95, 1.25, 0.5], from: 2 },
    { kind: 'lens', material: 'glass', channel: 2, pos: [x, 0.22, 0.47], radius: 0.28, thick: 0.08, from: 2 },
    { kind: 'text', text: 'A-5', pos: [x, -0.3, 0.5], height: 0.26, material: 'chalk', channel: 3, from: 2 },
  ]),
];

// ---- scene 2: balances on two worlds, the meteorite -----------------------------------------------------------------
const SPRING = (g) => 0.45 + 0.11 * g; // drawn stretch for one kilogram: longer where the pull is stronger
const helix = (x, top, len, turns = 9) => Array.from({ length: turns * 10 + 1 }, (_, k) => { const u = k / (turns * 10); const a = u * turns * Math.PI * 2; return [x + 0.14 * Math.cos(a), top - u * len, 0.14 * Math.sin(a)]; });
function station(x, g, world) {
  const top = 1.5; const len = SPRING(g); const sx = x - 1.25;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [x, -2.1, 0], size: [4.4, 0.4, 1.8] },
    { kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: [[[sx - 0.6, -1.9, 0], [sx - 0.6, top + 0.25, 0], [sx, top + 0.25, 0], [sx, top, 0]]], thick: 0.05 },
    { kind: 'tubes', material: 'brass', channel: 2, paths: [helix(sx, top, len)], thick: 0.025, g: 260 },
    { kind: 'spheres', material: 'stone', channel: 1, points: [[sx, top - len - 0.3, 0]], radius: 0.3, g: 120 },
    ...board([sx, -1.2, 0.4], [`${N(springReading(1, g))} N`], { h: 0.26, mat: 'iron', ink: 'chalk', pad: 0.4, g: 120 }),
    ...balance([x + 0.95, 0.15, 0], 0, { arm: 0.95, pr: 0.36, drop: 0.7, post: 2.05 }),
    { kind: 'spheres', material: 'stone', channel: 1, points: [[x, -0.45, 0]], radius: 0.2, g: 80 },
    { kind: 'spheres', material: 'brass', channel: 2, points: [[x + 1.9, -0.45, 0]], radius: 0.2, g: 80 },
    ...board([x, 2.55, 0], [world], { h: 0.34, font: 'serif', ink: 'gold', pad: 0.5, g: 160 }),
  ];
}
const METEOR = { from: [-1.5, 4.8, -3], to: [3.3, -1.75, 0.3] };
const meteor = [
  { kind: 'disc', material: 'gold', channel: 2, pos: [3.3, -1.86, 0.62], radius: 0.6, thick: 0.05, rot: [-Math.PI / 2, 0, 0], from: 1 },
  { kind: 'cloud', material: 'ember', body: false, g: 700, k: 1.3, from: 1, points: (j, n) => { const u = j / n; const w = (((j * 0.618034) % 1) - 0.5) * 0.14 * (1 - u); return [0, 1, 2].map((d) => METEOR.from[d] + (METEOR.to[d] - METEOR.from[d]) * u + w); } },
  { kind: 'spheres', material: 'stone', channel: 1, points: [[3.55, -2.7, 0.55]], radius: 0.16, g: 80, from: 1 },
  cloud('ash', [3.3, -2.3, 0.45], [0.8, 0.6, 0.6], { g: 200, from: 1 }),
];

// ---- scene 3: two pebbles, nine rows --------------------------------------------------------------------------------
const S = 0.1; const ROWY = (r) => 1.75 - r * 0.42;
const rowPts = (count, y, x0 = 1.4) => Array.from({ length: count }, (_, i) => [x0 + (i - (count - 1) / 2) * S, y, 0.16]);
const plaqueA = (to) => [
  { kind: 'slab', material: 'stone', channel: 1, pos: [-3.6, 0.3, 0], size: [1.5, 2.3, 0.22], to },
  { kind: 'spheres', material: 'gold', channel: 2, points: [[-3.6, 0.65, 0.16], [-3.6, -0.05, 0.16]], radius: 0.11, g: 100, to },
];
const plaqueB = (rows, from, to) => [
  { kind: 'slab', material: 'stone', channel: 1, pos: [1.4, 1.75 - (rows - 1) * 0.21, 0], size: [6.2, rows * 0.42 + 0.5, 0.22], from, to },
  { kind: 'spheres', material: 'gold', channel: 2, points: extend({ p: 1, q: 1, r: 0 }, 1, 1, rows).flatMap((c, r) => rowPts(c, ROWY(r))), radius: 0.042, g: 1600, from, to },
];
const plaques = [
  ...plaqueA(2), ...plaqueB(9, 0, 1), ...plaqueB(10, 1),
  ...board([-3.6, -2.2, 0.1], ['21+34', `=${TENTH}`], { h: 0.3, ink: 'chalk', pad: 0.4, g: 160, from: 1, to: 2 }),
  ...board([1.4, -3.15, 0], [LUCAS.join('  ')], { h: 0.36, ink: 'chalk', pad: 0.7, g: 300, from: 2 }),
  ...board([-3.6, -3.15, 0], ['(1, 3)'], { h: 0.36, ink: 'gold', pad: 0.5, g: 160, from: 2 }),
];

// ---- scene 4: BACH, CAGE, DNA ---------------------------------------------------------------------------------------
const lattice = (cx, cy) => Array.from({ length: 24 }, (_, k) => { const i = k % 6; const j = Math.floor(k / 6); return [cx - 1.25 + i * 0.5 + (j % 2) * 0.25, cy + 0.55 - j * 0.38, 0.16]; });
const hash = (k) => { const x = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const scatter = (cx, cy) => Array.from({ length: 24 }, (_, k) => [cx + (hash(k) - 0.5) * 3.0, cy + (hash(k + 50) - 0.5) * 1.5, 0.16]);
const plaque = (x, title, lines, pts) => [
  { kind: 'slab', material: 'stone', channel: 1, pos: [x, 0, 0], size: [3.9, 4.6, 0.22], to: 1 },
  { kind: 'text', text: title, pos: [x, 1.65, 0.16], height: 0.62, font: 'serif', material: 'gold', channel: 3, to: 1 },
  ...lines.map((t, i) => ({ kind: 'text', text: t, pos: [x, 0.95 - i * 0.34, 0.16], height: 0.2, font: 'serif', material: 'chalk', channel: 3, to: 1 })),
  { kind: 'spheres', material: 'gold', channel: 2, points: pts, radius: 0.07, g: 400, to: 1 },
];
const strand = (ph) => Array.from({ length: 81 }, (_, k) => { const u = k / 80; const a = u * Math.PI * 7 + ph; return [-4.2 + u * 8.4, 1.55 + 0.5 * Math.cos(a), 0.5 * Math.sin(a)]; });
const cage = [
  ...plaque(-2.3, 'BACH', ['a Beautiful Aperiodic', 'Crystal of Harmony'], lattice(-2.3, -1.0)),
  ...plaque(2.3, 'CAGE', ['a Composition of Aleatorically', 'Generated Elements'], scatter(2.3, -1.0)),
  { kind: 'tubes', material: 'thread', channel: 2, paths: [strand(0), strand(Math.PI)], thick: 0.06, g: 900, from: 1 },
  { kind: 'tubes', material: 'leaf', channel: 2, paths: Array.from({ length: 16 }, (_, k) => { const u = (k + 0.5) / 16; const a = u * Math.PI * 7; return [[-4.2 + u * 8.4, 1.55 + 0.5 * Math.cos(a), 0.5 * Math.sin(a)], [-4.2 + u * 8.4, 1.55 - 0.5 * Math.cos(a), -0.5 * Math.sin(a)]]; }), thick: 0.025, g: 400, from: 1 },
  ...board([0, -1.15, 0], ['A C G T T G A C C A T G', 'G T A C A A C G T T A G'], { h: 0.34, ink: 'chalk', k: 0.3, pad: 0.8, g: 360, from: 1 }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({walker: [[0,[-2.39,1.79,-2.95],8.32], [6.4,[0.12,0.37,-5.98],9.38], [14,[0.13,-1.38,1.88],9], [17.4,[0.35,-1.47,1.29],9], [22.4,[0,0.23,-0.14],10.83], [27.4,[-0.01,-0.99,0.03],10.49]],balances: [[0,[-0.28,1.68,-0.03],11.61], [5.6,[-0.59,0.32,-0.29],11.25], [16,[-0.33,0.32,-0.04],10.75], [29.4,[-0.33,0.04,-0.43],10.75]],plaques: [[0,[-1.03,1.61,0.01],9.51], [6,[0.49,0.05,0.02],9.11], [12.4,[0.17,-0.31,0.02],9.35], [22.5,[-0.1,-0.76,0.01],10]],cage: [[0,[0.04,1.4,-0.05],9.6], [6,[0.02,0,-0.03],8.5], [18.3,[-0.05,0.09,0.01],10]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d3',
  title: 'Who decides what a message means?',
  scenes: [
    {
      id: 'walker', dur: 32, title: 'Tablets, a toy and a jukebox',
      beats: [
        { at: 0.5, say: 'To read a message, you need a message on how to read it.' },
        { at: 5.6, say: 'And another for that one: the tablets never end, and nobody reads.', concept: 'regress of rules' },
        { at: 11.4, say: 'A wind-up toy walks without reading anything: its table is built in.' },
        { at: 16.6, say: 'Brains are physical too. They run without being told how to run.' },
        { at: 21.6, say: 'Any baby learns any language: our inner decoders are much alike.' },
        { at: 26.6, say: 'If A-5 played one song on every jukebox, A-5 would mean it.' },
      ],
      camera: [at(0, [-3.6, 1.4, 7.4], [-3.4, 0.4, -1], 7.6), at(9.5, [0.6, 2.4, 6.2], [0.2, 1.0, -6], 9.4), at(11.4, [0.2, 0.4, 9.6], [0.0, -1.0, 1], 9), at(20.6, [0.6, 0.2, 9.4], [0.4, -1.1, 1], 9), at(22.2, [0, 0.6, 11.8], [0, -0.6, 0], 11), at(32, [0.4, 0.8, 11.6], [0, -0.5, 0], 11)],
      shots: [{ at: 0.3, dur: 4.0, lift: 0.9, stagger: 0.6 }, { at: 11.0, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 21.4, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'balances', dur: 33, title: 'Weight, mass and the meteorite',
      beats: [
        { at: 0.5, say: 'Weight once seemed to belong to the stone itself.' },
        { at: 4.8, say: `One kilogram: the spring reads ${N(springReading(1, EARTH.g))} newtons on Earth, ${N(springReading(1, MARS.g))} on Mars.` },
        { at: 10.2, say: 'The beam balance stays level on both: the mass has not changed.' },
        { at: 15.2, say: 'Mass is called intrinsic because it is the same on every world.' },
        { at: 19.6, say: 'Calling only Earth\'s pull weight would be Earth chauvinism.' },
        { at: 23.8, say: 'A meteorite punches through the Bach record: stupid, or a mind we miss?' },
        { at: 28.6, say: 'We call minds intelligent when they take our meaning: a circle.' },
      ],
      camera: [at(2, [0, 0.6, 11.6], [0, 0.1, 0], 12.4), at(9, [-1.4, 0.4, 8.6], [-2.6, 0.3, 0], 6.4), at(11, [1.4, 0.4, 8.6], [2.6, 0.3, 0], 6.4), at(19, [0, 0.8, 11.6], [0, 0.2, 0], 12.4), at(23.4, [0.8, 1.2, 11.8], [1.0, 0.6, 0], 12), at(33, [1.2, 0.6, 9.4], [2.4, -1.0, 0], 8)],
      shots: [{ at: 0.3, dur: 3.8, lift: 0.8, stagger: 0.5 }, { at: 23.4, dur: 1.4, lift: 0.2, stagger: 0.2 }],
    },
    {
      id: 'plaques', dur: 31, title: 'Two pebbles, nine rows',
      beats: [
        { at: 0.5, say: 'Two pebbles on an indestructible plaque: plainly made, saying nothing.' },
        { at: 5.2, say: 'Nine rows: 1, 1, 2, 3, 5, 8, 13, 21, 34.' },
        { at: 10.0, say: `Each row is the sum of the two above, so the finder adds ${TENTH}.` },
        { at: 15.0, say: `Of our ${RULES.length} candidate rules, ${FIT2} fit two rows; ${FIT9} fits nine.` },
        { at: 20.2, say: 'Now a short start works again: 1, 3 gives the Lucas numbers.' },
        { at: 25.2, say: 'A long message carries its own rule; a short one only triggers one.' },
      ],
      camera: [at(2, [-1.4, 0.4, 9.6], [-1.0, 0.3, 0], 9.6), at(9.6, [0.6, 0.0, 9.0], [0.8, -0.1, 0], 9), at(18, [0.0, -0.6, 10.4], [0, -0.8, 0], 10), at(31, [0.2, -0.8, 10.6], [0, -0.9, 0], 10)],
      shots: [{ at: 0.3, dur: 3.8, lift: 0.8, stagger: 0.5 }, { at: 9.8, dur: 1.6, lift: 0.2, stagger: 0.2 }, { at: 19.8, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'cage', dur: 31, title: 'BACH, CAGE and DNA',
      beats: [
        { at: 0.5, say: 'BACH and CAGE: the author\'s acronyms for two kinds of message.' },
        { at: 5.2, say: 'Bach\'s pattern carries much of its own context; Cage leans on Western history.' },
        { at: 10.6, say: 'Still, Bach presumes human limits on melody, harmony and rhythm.' },
        { at: 15.8, say: 'DNA sent as a molecule might let finders rebuild the chemistry it needs.' },
        { at: 21.0, say: 'Sent as letters, its outer message is lost: the plaque stays dark.' },
        { at: 26.0, say: 'The author notes this question also sits inside the abortion debate.' },
      ],
      camera: [at(2, [0, 0.4, 10.8], [0, 0.1, 0], 9.6), at(14.8, [0.4, 0.2, 10.4], [0, 0.2, 0], 9.6), at(16.4, [0, 0.8, 10.8], [0, 0.4, 0], 10), at(31, [0.6, 1.0, 10.4], [0, 0.3, 0], 10)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 15.4, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// ---- the sets: pieces and labels ------------------------------------------------------------------------------------
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
const num = (p, name) => Number(p.id.slice(name.length));
// Each tablet stands on two thin rods behind it; a jukebox's glass is set in its case (one object).
function fixWalker(ps) {
  const out = ps.map((p) => { const i = num(p, 'walker'); const j = [20, 23, 26, 29].indexOf(i); const g = [21, 24, 27, 30].indexOf(i);
    return j >= 0 ? { ...p, id: `walker-juke${j}-case` } : g >= 0 ? { ...p, id: `walker-juke${g}-glass` } : p; });
  return [...out, ...ps.filter((p) => p.kind === 'slab' && num(p, 'walker') <= 12).flatMap((p) => under(`walker-tab${num(p, 'walker') / 2}`, p, { back: true }))];
}
// Each balance is one object (post, beam, cords, pans); its foot is set into the bench, so it is named as part of the bench.
// The reading plate stands on two short rods; the world's name board on two rods behind it, clear of the beam.
const BAL = ['post', 'foot', 'beam', 'cords', 'panL', 'panR'];
function fixBalances(ps) {
  const out = ps.map((p) => { const i = num(p, 'balances'); const s = i >= 16 ? 1 : 0; const k = i - 16 * s - 6;
    if (i < 32 && k >= 0 && k < 6) return { ...p, id: k === 1 ? `balances-bench${s}-foot` : `balances-bal${s}-${BAL[k]}` };
    if (i === 16 * s) return { ...p, id: `balances-bench${s}-top` };
    return p; });
  const at = (i) => ps.find((p) => p.id === `balances${i}`);
  return [...out, ...[0, 1].flatMap((s) => [...under(`balances-plate${s}`, at(16 * s + 4)), ...under(`balances-sign${s}`, at(16 * s + 14), { back: true, spread: 0.34 })])];
}
const fixPlaques = (ps) => [...ps, ...under('plaques-pebbles', ps.find((p) => p.id === 'plaques0'), { back: true })];
const DNA = 'a model of the molecule: DNA\'s double helix drawn large in the air';
const fixCage = (ps) => ps.map((p) => (['cage10', 'cage11'].includes(p.id) ? floated(p, DNA) : p));
const SETS = {
  walker: stood('walker', (l) => [...tablets, ...toy(l), ...juke],
    (l, end) => [
      lab('len', `written out in full: ${regressLengths(5).join(', ')} … symbols`, [-1.6, 2.6, -3], { tone: 'dim', lang: 'zxx', alpha: fade2(l, 6.4, 10.4) }),
      lab('built', 'its table: every leg phase, wound or not, has its next move', [0, 0.4, 1.6], { alpha: fade2(l, 13.6, 20.6) }),
      lab('song', 'the same song on every world', [0, 1.35, 0], { tone: 'gold', size: 'md', alpha: end(27.2) }),
      lab('brk', 'assumed: the decoders are natural and alike. Chauvinism? Next.', [0, -3.05, 0], { tone: 'dim', alpha: end(28.6) }),
    ], fixWalker),
  balances: stood('balances', () => [...station(-2.7, EARTH.g, 'Earth'), ...station(2.7, MARS.g, 'Mars'), ...meteor],
    (l, end) => [
      lab('lvl', 'level: 1 kg against 1 kg', [0, 1.35, 0], { tone: 'gold', alpha: fade2(l, 10.6, 22.6) }),
      lab('wm', `${BODIES.length} worlds: the spring changes, the beam stays level`, [0, 3.35, 0], { alpha: fade2(l, 15.6, 22.6) }),
      lab('hole', 'a hole where a decoder should be', [3.3, -0.6, 0.6], { tone: 'ember', alpha: end(25.4) }),
      lab('brk', 'for meaning there is no beam balance yet: no independent test of intelligence', [0, 3.2, 0], { tone: 'dim', alpha: end(29.0) }),
    ], fixBalances),
  plaques: stood('plaques', () => plaques,
    (l, end) => [
      lab('geno', 'genotype (1, 1)', [-3.6, 1.85, 0.2], { alpha: fade2(l, 2.0, 19.4) }),
      lab('pheno', 'phenotype: the rows', [1.4, 2.4, 0.2], { alpha: fade2(l, 6.0, 19.4) }),
      lab('fit', `rules that fit: 2 rows ${FIT2} · 3 rows ${FIT3} · 9 rows ${FIT9}`, [1.4, -2.75, 0.3], { tone: 'gold', alpha: fade2(l, 15.4, 19.4) }),
      lab('brk', 'the finder must count and add as we do', [0.8, 2.35, 0.2], { tone: 'dim', alpha: end(25.8) }),
    ], fixPlaques),
  cage: stood('cage', () => cage,
    (l, end) => [
      lab('ctx', 'a pattern a mind can find · a revolt that needs its history', [0, 2.75, 0.3], { alpha: fade2(l, 5.6, 14.6) }),
      lab('mol', 'as a molecule: a frame a chemist could study', [0, 2.65, 0.3], { alpha: fade2(l, 16.4, 20.4) }),
      lab('brk', 'as letters: no decoder for them travels with them', [0, 0.1, 0.3], { tone: 'ember', alpha: end(21.6) }),
      lab('neutral', 'the author raises the question without taking a side', [0, 2.75, 0.3], { tone: 'dim', alpha: end(26.6) }),
    ], fixCage),
};
function fade2(l, a, c) { return Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5)); }

// ---- cast and proofs ------------------------------------------------------------------------------------------------
/** Anchors of this dive's own pictures (concrete nouns of js/core/cinema/lexicon.js). */
export const ANCHORS = Object.freeze({ domain: 'Messages and machines', anchors: Object.freeze([
  Object.freeze({ noun: 'slate', shares: 'a tablet that can carry instructions for reading another tablet' }),
  Object.freeze({ noun: 'clockwork', shares: 'a wound mechanism runs by how it is built, reading nothing' }),
  Object.freeze({ noun: 'pebble', shares: 'counted pebbles in rows show a rule without words' }),
  Object.freeze({ noun: 'gramophone', shares: 'one press of a button plays the same song wherever it stands' }),
]) });
export const CAST = Object.freeze([
  part('the regress of messages', 'slate', 'stone', 'walker', 'every message needs a message on how to read it', 'a row of tablets, each telling how to read the one before', 'propcalc.msgregress',
    'tablets could at least be carved; this regress has no first reader to carve for'),
  part('a decoder built in', 'clockwork', 'brass', 'walker', 'a physical system acts on its inputs without instructions about acting', 'a wound toy whose spring and gears give its next step in every state', 'propcalc.toy',
    'the toy only walks; a brain learns, and its decoding snowballs from what it has decoded'),
  part('intrinsic as invariant', 'balance', 'brass', 'balances', 'meaning would be intrinsic if every intelligence read it alike', 'mass reads the same on a beam balance on every world', 'propcalc.weigh',
    'a beam balance exists for mass; for meaning we have no instrument and no definition yet'),
  part('a long genotype', 'pebble', 'gold', 'plaques', 'a long message carries the rule needed to read it', 'nine counted rows leave one rule that fits', 'propcalc.plaque',
    'any finite list fits endless rules; the finder must prefer the simplest, as we do'),
]);
export const PROOFS = Object.freeze({
  'propcalc.msgregress': P('for every depth of manuals from 1 to 24, a reader who needs a manual for each manual never acts, and a reader with decoding built in acts at once', () => every(Array.from({ length: 24 }, (_, d) => d + 1), (d) => (!readerActs(d) && readerActs(d, true)) || 'the regress acted')),
  'propcalc.toy': P('the toy\'s table gives exactly one next leg phase for every phase, wound or unwound, and a wound toy keeps walking until its spring is spent', () => {
    let cases = 0;
    for (let ph = 0; ph < TOY.phases; ph += 1) for (const wound of [true, false]) {
      cases += 1; const nx = TOY.table(ph, wound);
      if (!(Number.isInteger(nx) && nx >= 0 && nx < TOY.phases) || (wound ? nx === ph : nx !== ph)) return { ok: false, cases, fault: `${ph} ${wound}` };
    }
    let s = { phase: 0, spring: 6 }; for (let k = 0; k < 6; k += 1) s = toyStep(s);
    return s.spring === 0 && s.phase === 6 % 4 ? { ok: true, cases } : { ok: false, cases, fault: 'the walk' };
  }, { cases: 8, domain: 'the 4 leg phases, each wound or unwound' }),
  'propcalc.weigh': P('one kilogram on 24 worlds: the spring reads m times g, differing from Earth\'s wherever g differs, while the beam balance against one kilogram rests level on every world', () => every(BODIES, (b) => (beamLevel(1, 1, b.g) && !beamLevel(1, 1.1, b.g) && (springReading(1, b.g) === springReading(1, EARTH.g)) === (b.g === EARTH.g)) || 'the balances')),
  'propcalc.plaque': P('of the 27 candidate rules a(n) = p·a(n−1) + q·a(n−2) + r, every one fits the first two rows, and exactly one (Fibonacci) fits all nine; it gives 55 next, and 1, 3 gives the Lucas numbers', () => {
    const r = every(RULES, (rule) => (fitCount([1, 1]) === RULES.length && extend(rule, 1, 1, 9).every((x, i) => x === FIB9[i]) === (rule.p === 1 && rule.q === 1 && rule.r === 0)) || 'a rule fits wrongly');
    return r.ok && FIT9 === 1 && TENTH === 55 && LUCAS.join() === '1,3,4,7,11,18,29,47' ? r : { ...r, ok: false, fault: r.fault ?? 'the counts' };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Surface gravity, Fibonacci number, Lucas number and Voyager Golden Record, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Surface_gravity',
  note: 'A deep dive of episode 7 (Chapter VI). Captions are original; the gravities are rounded open data, the rule count is over our own list of 27 candidate rules, and every number on screen is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
