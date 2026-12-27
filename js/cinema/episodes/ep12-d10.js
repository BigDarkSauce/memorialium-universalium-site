/**
 * Episode 12, deep dive 10: "Reflections and the two gates" (plan s3.dv10; docs/rebuild/geb-study/phase3/ch09.md,
 * clusters E and F). The plan was made for a Zen station that has no episode; it is hosted here, branching from "The lock
 * of MU", because Mumon's barrier of MU and the MIU-system's MU meet there.
 *   birds  a field of forty tiles (our own, not a copy of any print) that rises into dark birds flying one way and light
 *          birds the other: each tile is figure or ground, never both, and the mirror maps one set onto the other; a
 *          brass pail whose bottom drops, and with the water the moon is gone.
 *   dew    a thread web hung with twelve glass drops: each drop holds (d - 1)^k images after k bounces, and a real network
 *          bottoms out; six beats heard as 3 + 3 and as 2 + 2 + 2; a six-state cycle of colours and creatures.
 *   gates  an open stone frame (Joshu's MU, unasking) beside a barred iron gate (the MIU question); an ember ball in the
 *          lintel; a single painted eye counts only the I: all 282 strings within six steps, none of them MU, none with
 *          a count of I divisible by three; the gate opens onto an empty court.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's piece helpers.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { birdTiles, mirrorOf, images, groupings, VERBUM, atnCalls, miuStrings, oneEye } from '../../core/geb/zen-cinema.js';
import { miu } from '../../core/geb/index.js';
import { at, lab, set, board, tiles, cloud, trail, win, every } from './ep01-parts.js';
import { drop as rodDown, legs, floated, phonedPlay } from './ep12-stand-e.js';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const ROWS = 5; const COLS = 8; const TILES = birdTiles(ROWS, COLS);
const DROPS = 12; const DEPTH = 3;
const SIX = groupings(6);
const STRINGS = miuStrings(6);

// ---- scene 1: birds and the pail ----------------------------------------------------------------------------------------
const TW = 0.62; const TH = 0.5;
const tileAt = ({ i, j }) => [-((COLS - 1) / 2) * TW + j * TW, -1.0 + i * TH, 0];
function bird(c, dir, flap) { // a chevron of two strokes, pointing the way it flies
  const w = 0.22; const h = 0.1 + 0.06 * flap;
  return [[c[0] - dir * w, c[1] + h, c[2]], [c[0] + dir * 0.06, c[1], c[2]], [c[0] - dir * w, c[1] - h * 0.3, c[2]]];
}
const PAIL = { kind: 'bowl', material: 'brass', channel: 1, pos: [-1.2, -0.6, 0], radius: 1.1, depth: 0.7, g: 200, from: 1 };
function birds(l) {
  const fly = Math.max(0, l - 6) * 0.12; const flap = Math.sin(l * 6);
  const pos = (t) => { const c = tileAt(t); if (t.i < 2) return c; const d = t.dark ? -1 : 1; return [c[0] + d * fly * (t.i - 1), c[1] + 0.15 * (t.i - 1), c[2]]; };
  const drop = Math.min(1, Math.max(0, (l - 19) / 1.5));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200, to: 1 },
    ...TILES.filter((t) => t.i < 2).map((t) => ({ kind: 'slab', material: t.dark ? 'iron' : 'chalk', channel: 1, pos: tileAt(t), size: [TW * 0.98, TH * 0.95, 0.08], g: 30, to: 1 })),
    floated({ id: 'dark', kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: TILES.filter((t) => t.i >= 2 && t.dark).map((t) => bird(pos(t), -1, flap)), thick: 0.035, g: 260, to: 1 }, 'birds rising out of the field, in flight'),
    floated({ id: 'light', kind: 'tubes', straight: true, material: 'chalk', channel: 2, paths: TILES.filter((t) => t.i >= 2 && !t.dark).map((t) => bird(pos(t), 1, -flap)), thick: 0.035, g: 260, to: 1 }, 'birds rising out of the field, in flight'),
    // the pail, its water and the moon in it; then the bottom falls out
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200, from: 1 },
    PAIL,
    { id: 'pailwater', kind: 'water', material: 'water', channel: 2, pos: [-1.2, -1.0 - 0.8 * drop, 0], radius: 0.95, alpha: 1 - drop, g: 200, from: 1 },
    floated({ id: 'moon', kind: 'disc', material: 'gold', channel: 3, pos: [-1.2, -0.97 - 1.2 * drop, 0], radius: 0.25, thick: 0.02, rot: [Math.PI / 2, 0, 0], alpha: 1 - drop, g: 60, from: 1 }, 'the moon reflected on the water'),
    floated({ kind: 'disc', material: 'gold', channel: 3, pos: [1.6, 1.5, -1.6], radius: 0.4, thick: 0.05, g: 80, from: 1 }, 'the moon in the night sky'),
    cloud('water', [-1.2, FLOOR + 0.05, 0.2], [1.6, 0.05, 1.0], { g: 200, from: 1 }),
    // what holds them: two thin rods under the field's lowest row, two thin legs under the pail
    ...[-1.55, 1.55].map((x, k) => rodDown(`birds-field-leg${k}`, [x, -1.0 - TH * 0.475 + 0.004, 0], { channel: 1, to: 1 })),
    ...legs('birds-pail', PAIL, { spread: 0.12 }),
  ];
}

// ---- scene 2: the web and its drops -------------------------------------------------------------------------------------------
const WEB_R = 1.9; const WC = [0, 0.3, 0];
const spoke = (k) => (k / DROPS) * Math.PI * 2;
const dropAt = (k) => [WC[0] + WEB_R * 0.72 * Math.cos(spoke(k)), WC[1] + WEB_R * 0.72 * Math.sin(spoke(k)), 0.05];
const RAIL = { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.6, 0.6], size: [3.8, 0.12, 0.5], g: 120, from: 1 };
function dew(l) {
  const beat = Math.floor((l - 14) / 0.5); const grouping = l < 20 ? 3 : 2;
  const beads = Array.from({ length: 6 }, (_, k) => [-1.4 + k * 0.5 + Math.floor(k / grouping) * 0.25, -1.45, 0.6]);
  return [
    { kind: 'tubes', material: 'thread', channel: 1, thick: 0.012, g: 600, paths: [
      ...Array.from({ length: DROPS }, (_, k) => [WC, [WC[0] + WEB_R * Math.cos(spoke(k)), WC[1] + WEB_R * Math.sin(spoke(k)), 0]]),
      Array.from({ length: 121 }, (_, q) => { const a = (q / 120) * Math.PI * 8; const r = 0.2 + (WEB_R - 0.3) * (q / 120); return [WC[0] + r * Math.cos(a), WC[1] + r * Math.sin(a), 0]; }),
    ] },
    { kind: 'spheres', material: 'glass', channel: 2, points: Array.from({ length: DROPS }, (_, k) => dropAt(k)), radius: 0.16, g: 240 },
    { kind: 'spheres', material: 'water', channel: 2, points: Array.from({ length: 24 }, (_, k) => { const a = spoke(k) + 0.13; const r = 0.6 + (k % 3) * 0.4; return [WC[0] + r * Math.cos(a), WC[1] + r * Math.sin(a), 0.03]; }), radius: 0.05, g: 120 },
    RAIL,
    { id: 'beats', kind: 'spheres', material: 'brass', channel: 2, points: beads, radius: 0.12, g: 80, from: 1 },
    { id: 'tap', kind: 'spheres', material: 'gold', channel: 3, points: [beads[((beat % 6) + 6) % 6].map((x, d) => (d === 1 ? x + 0.25 : x))], radius: 0.07, alpha: l > 14 ? 1 : 0, g: 30, from: 1 },
    // what holds them: two thin posts at the ends of the web's side threads, two thin legs under the stone rail
    ...[-WEB_R, WEB_R].map((x, k) => rodDown(`dew-web-post${k}`, [WC[0] + x, WC[1], 0], { channel: 1 })),
    ...legs('dew-rail', RAIL),
  ];
}

// ---- scene 3: the two gates ---------------------------------------------------------------------------------------------------
const STEP_S = 0.09;
function gates(l) {
  const open = Math.min(1, Math.max(0, (l - 25) / 3));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 3.0], g: 240 },
    // the open frame: two stone posts and a lintel, nothing between
    { kind: 'bar', material: 'stone', channel: 1, a: [-3.2, FLOOR, 0], b: [-3.2, 0.9, 0], thick: 0.2, g: 90 },
    { kind: 'bar', material: 'stone', channel: 1, a: [-1.4, FLOOR, 0], b: [-1.4, 0.9, 0], thick: 0.2, g: 90 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [-2.3, 1.1, 0], size: [2.3, 0.35, 0.4], g: 120 },
    cloud('ember', [-2.3, 1.55, 0], [0.4, 0.4, 0.4], { g: 400, k: 1.3 }),
    // the iron gate: posts, a lintel and bars that swing open
    { kind: 'bar', material: 'iron', channel: 1, a: [0.8, FLOOR, 0], b: [0.8, 0.9, 0], thick: 0.12, g: 60 },
    { kind: 'bar', material: 'iron', channel: 1, a: [3.4, FLOOR, 0], b: [3.4, 0.9, 0], thick: 0.12, g: 60 },
    { kind: 'slab', material: 'iron', channel: 1, pos: [2.1, 1.05, 0], size: [2.8, 0.3, 0.3], g: 100 },
    { id: 'bars', kind: 'grid', material: 'iron', channel: 2, xs: [0, 1, 2, 3, 4, 5, 6].map((k) => k * 0.383), ys: [-1.85, -0.5, 0.85], z: 0, pos: [0.95, 0, 0], rot: [0, -1.3 * open, 0], thick: 0.04, g: 200 },
    { id: 'eye', kind: 'disc', material: 'gold', channel: 3, pos: [2.1, 1.05, 0.2], radius: 0.13, thick: 0.03, g: 40 },
  ];
}
const shownString = (l) => STRINGS[Math.max(0, Math.min(STRINGS.length - 1, Math.floor((l - 12) / STEP_S)))];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  birds: [[0, [0, 0.2, 0], 6.0], [16.4, [-0.4, -0.3, 0], 5.0]],
  dew: [[0, [0, 0.3, 0], 4.6], [5.8, [1.35, 0.3, 0], 3.2], [10.8, [0, 0.1, 0], 4.6], [15.4, [0, -0.9, 0.4], 4.6]],
  gates: [[0, [0, -0.3, 0], 7.6]],
});

export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d10',
  title: 'Reflections and the two gates',
  scenes: [
    {
      id: 'birds', dur: 32, title: 'Figure, ground and the moon',
      beats: [
        { at: 0.5, say: 'A field of tiles, dark and light, like farmland seen from above.' },
        { at: 5.4, say: 'Rising, the tiles become birds: dark ones fly left, light ones right.' },
        { at: 10.4, say: 'Every tile is figure or ground, never both; the mirror swaps them.' },
        { at: 15.0, say: 'A nun carries a pail; the moon floats in its water.' },
        { at: 19.6, say: 'The hoop snaps, the bottom drops: no water, no moon.' },
        { at: 24.4, say: 'The copy lived only in its medium. So does a string\'s meaning.' },
        { at: 28.4, say: 'Figure: is it really birds? Ground: ask the tiles.' },
      ],
      camera: [at(1, [0, 0.4, 8.6], [0, 0.0, 0], 7.6), at(14, [0, 0.6, 8.6], [0, 0.2, 0], 7.8), at(32, [0, 0.3, 8.4], [-0.4, -0.4, 0], 7.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 14.6, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'dew', dur: 32, title: 'Indra\'s web',
      beats: [
        { at: 0.5, say: 'A web at dawn: each drop mirrors every other drop.' },
        { at: 5.0, say: `With ${DROPS} drops, one holds ${images(DROPS, 1)} images, then ${images(DROPS, 2)}, then ${images(DROPS, 3)}.` },
        { at: 10.0, say: `A real network bottoms out: calls of three, three deep, make ${atnCalls(3, 3)}.` },
        { at: 14.6, say: 'Six beats heard as two threes: hemiolia.' },
        { at: 19.6, say: 'Now the same six as three twos.' },
        { at: 24.2, say: 'Black and white birds, fish, frogs: six states, back to the start.' },
        { at: 28.6, say: 'In the allegory the reflections never stop.' },
      ],
      camera: [at(1, [0, 0.4, 7.8], [0, 0.2, 0], 6.8), at(8, [1.0, 0.5, 4.2], [1.35, 0.3, 0], 3.2), at(12, [0.4, 0.4, 6.8], [0, 0.0, 0], 6.4), at(32, [0, 0.0, 7.6], [0, -0.4, 0], 6.8)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 13.8, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'gates', dur: 32, title: 'Two gates',
      beats: [
        { at: 0.5, say: 'Mumon\'s barrier: carry the question MU through every bone, day and night.' },
        { at: 5.4, say: 'Like a red-hot iron ball, neither swallowed nor spat out.' },
        { at: 10.4, say: 'Is MU a theorem of MIU? Here the answer is a plain no.' },
        { at: 15.0, say: 'Look with one eye: count only the I, and ignore the rest.' },
        { at: 19.8, say: `All ${STRINGS.length} strings within six steps: none is MU, no count divisible by three.` },
        { at: 25.0, say: 'The iron gate opens onto an empty court: MU is not inside.' },
        { at: 29.2, say: 'The one-eye hint is play, not evidence.' },
      ],
      camera: [at(1, [-0.6, 0.6, 9.0], [-0.4, -0.2, 0], 8.2), at(16, [0.6, 0.5, 8.6], [0.8, -0.2, 0], 7.8), at(32, [1.2, 0.8, 7.6], [1.6, -0.6, -0.8], 7.2)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, FRAMES));

const SETS = {
  birds: set('birds', birds, (l, end) => [
    lab('part', `${TILES.filter((t) => t.dark).length} dark · ${TILES.filter((t) => !t.dark).length} light · ${TILES.length} tiles, none both`, [0, 1.9, 0], { tone: 'gold', size: 'sm', alpha: win(l, 10.6, 11.4, 13.8, 14.2) }),
    lab('brk', 'a reflection only shows; a koan asks you to drop the seer', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(24.6) }),
    lab('nb', 'our own tiling, not a copy of any print', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: win(l, 1.5, 2.3, 13.8, 14.2) }),
  ]),
  dew: set('dew', dew, (l, end) => {
    const v = VERBUM[Math.max(0, Math.floor((l - 24.2) / 0.8)) % 6];
    return [
      lab('img', `images after k bounces: ${[1, 2, 3].map((k) => images(DROPS, k)).join(' · ')} … stop at depth ${DEPTH}`, [0, 2.4, 0], { tone: 'gold', size: 'sm', alpha: win(l, 5.4, 6.2, 13.4, 13.8) }),
      lab('six', l < 19.6 ? `6 = ${SIX.find((g) => g.of === 3).groups} × 3` : `6 = ${SIX.find((g) => g.of === 2).groups} × 2`, [0, -1.05, 0.6], { tone: 'gold', alpha: win(l, 14.8, 15.6, 24.0, 24.4) }),
      lab('verbum', `${v[0]} ${v[1]}`, [0, -1.05, 0.6], { tone: v[0] === 'black' ? 'light' : 'gold', alpha: end(24.4) }),
      lab('brk', 'real and computed networks bottom out; Indra\'s Net does not', [0, -2.2, 1.0], { tone: 'dim', size: 'xs', alpha: end(28.8) }),
    ];
  }),
  gates: set('gates', gates, (l, end) => {
    const s = shownString(l);
    return [
      lab('j', 'Joshu: MU, the question unasked', [-2.3, -2.25, 0.6], { tone: 'light', size: 'sm', alpha: end(1.0) }),
      lab('m', 'MIU: is MU a theorem?', [2.1, -2.25, 0.6], { tone: 'light', size: 'sm', alpha: end(1.0) }),
      lab('s', `${s} · I-count ${miu.countI(s)} · mod 3 = ${oneEye(s)}`, [2.1, 1.7, 0.2], { tone: 'gold', size: 'sm', alpha: win(l, 15.4, 16.2) * end(0) }),
      lab('brk', 'the open frame understates Mumon\'s barrier; the eye is a playful hint', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: end(29.4) }),
    ];
  }),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The moonlit court', anchors: Object.freeze([
  Object.freeze({ noun: 'patchwork', shares: 'pieces that are field or bird depending on the eye' }),
  Object.freeze({ noun: 'puddle', shares: 'holds the moon only while it holds water' }),
  Object.freeze({ noun: 'spider web', shares: 'threads whose drops each mirror all the others' }),
  Object.freeze({ noun: 'pendulum', shares: 'one beat that can be counted in twos or threes' }),
  Object.freeze({ noun: 'doorway', shares: 'a stone frame one can walk through or around' }),
  Object.freeze({ noun: 'shackle', shares: 'iron bars that hold a question closed until it is opened' }),
]) });
export const CAST = Object.freeze([
  part('figure and ground', 'patchwork', 'iron', 'birds', 'each tile is figure or ground, and the mirror swaps them', 'dark and light tiles rising into birds that fly apart', 'zen.tiles',
    'a tiling only shows both readings; a koan asks the seer to drop the question'),
  part('a reflection', 'puddle', 'water', 'birds', 'a representation that exists only while its medium holds it', 'the moon in a pail of water, gone when the bottom drops', 'zen.tiles',
    'the moon is unharmed by losing its copy; a meaning lost with its string is lost'),
  part('Indra\'s Net', 'spider web', 'thread', 'dew', 'every bead reflects every other, and every reflection', 'a thread web hung with glass drops', 'zen.dew',
    'real reflections fade after a few bounces; the allegory\'s never do'),
  part('hemiolia', 'pendulum', 'brass', 'dew', 'six equal beats heard as two threes or three twos', 'six brass beads regrouped while a tap runs along them', 'zen.dew',
    'beads only regroup in space; hemiolia is heard, a regrouping in time'),
  part('Joshu\'s MU', 'doorway', 'stone', 'gates', 'unasking: a barrier that is no gate', 'an open stone frame with nothing between its posts', 'zen.gate',
    'an open frame looks easy; Mumon\'s barrier is like a red-hot iron ball'),
  part('the MIU question', 'shackle', 'iron', 'gates', 'a well-posed question with a definite answer, no', 'a barred iron gate that opens onto an empty court', 'zen.gate',
    'the gate opens only because the count of I was found; nothing in the bars says so'),
]);

export const PROOFS = Object.freeze({
  'zen.tiles': P('each of the 40 tiles is dark or light and not both, half of each, and shifting by one column round the field maps every dark tile onto a light one', () => every(TILES, (t) => {
    const m = mirrorOf(t, COLS); const twin = TILES.find((x) => x.i === m.i && x.j === m.j); return (twin && twin.dark !== t.dark) || 'mirror';
  }), { cases: 40, domain: 'the 40 tiles of the field' }),
  'zen.dew': P('for 2 to 12 drops and 1 to 4 bounces each image count is the last times one less than the drops; 6 groups only as 3 + 3 and 2 + 2 + 2; the six states alternate colour and change creature every two; calls bottom out', () => {
    let cases = 0;
    for (let d = 2; d <= 12; d += 1) for (let b = 2; b <= 4; b += 1) { cases += 1; if (images(d, b) !== images(d, b - 1) * (d - 1)) return fail(cases, `${d}/${b}`); }
    cases += 1; if (SIX.map((g) => `${g.groups}x${g.of}`).join() !== '3x2,2x3') return fail(cases, 'six');
    for (let k = 0; k < 6; k += 1) { cases += 1; const [c, a] = VERBUM[k]; if (c !== (k % 2 ? 'white' : 'black') || a !== ['birds', 'fish', 'frogs'][Math.floor(k / 2)]) return fail(cases, `state ${k}`); }
    for (let d = 1; d <= 6; d += 1) { cases += 1; if (atnCalls(3, d) !== atnCalls(3, d - 1) + 3 ** d) return fail(cases, `calls ${d}`); }
    return { ok: true, cases };
  }),
  'zen.gate': P('all 282 MIU strings within six steps of MI are not MU and have a count of I not divisible by three', () => every(STRINGS, (s) => (s !== 'MU' && oneEye(s) !== 0 && miu.countI(s) % 3 !== 0) || s), { cases: 282, domain: 'every string within six steps of MI' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Gateless Barrier; Mu (negative); Indra\'s net; Hemiola, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Mu_(negative)',
  note: 'A deep dive planned for a Zen station that has no episode, hosted on episode 12 and branching from "The lock of MU". The tiling, web and gates are our own pictures, not copies of any print; every tile, image count, grouping and string is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
