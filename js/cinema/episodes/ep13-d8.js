/**
 * Episode 13, deep dive 8: "The story and the theorem" (plan s1.dv24; the dialogue Contracrostipunctus as a paraphrase
 * of Gödel's construction, told in our words). A row of story things on a table before a candle: a phonograph, a
 * record, a groove, a blueprint, shards and a purse; each casts a shadow (computed as a projection from the flame) that
 * is labelled with its part of the theorem; the shards' and the purse's shadows stay blurred, for they have no
 * counterpart. The order of the quantifiers is computed on a table of systems and strings. Four threads knot round a
 * phonograph and three glass panes slide in: the events, the mapping, the dialogue doing what it tells. Last, two
 * parlours on either side of a pane: a gift, a playing, a shattering on each side, with roles shifted; the events of the
 * two halves are aligned by computation; on the last note the light goes out.
 */
import { build } from '../../core/cinema/timeline.js';
import { tableOf } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, P, every, at, fade, span } from './ep13-kit.js';
import { rod, rods, floated, phonedPlay } from './ep13-stand-h.js';

// ---- computed --------------------------------------------------------------------------------------------------
/** reach[i][j]: system i derives string j. Our table: every system misses its own string i (the diagonal), the rest is mixed. */
export const REACH = Object.freeze(tableOf(20, 20, 7).map((row, i) => Object.freeze(row.map((b, j) => (i === j ? 0 : (b || (j + i) % 3 === 0 ? 1 : 0))))));
export const missedBy = (i) => REACH[i].map((b, j) => (b ? -1 : j)).filter((j) => j >= 0);
export const reachedBy = (j) => REACH.map((r, i) => (r[j] ? i : -1)).filter((i) => i >= 0);

/** The two halves as events, in our words. align(a, b) -> { inOrder, shifted, unmatched, pairs } by longest common subsequence. */
export const RECORD_HALF = Object.freeze(['a claim of perfection', 'a gift', 'a playing', 'a shattering', 'a coincidence', 'a new model']);
export const GOBLET_HALF = Object.freeze(['a gift', 'an enthusiast', 'a coincidence', 'a playing', 'a shattering', 'silence']);
export function align(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); let pairs = 0;
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) { L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); pairs += 1; }
  const inOrder = L[0][0]; const common = a.filter((x) => b.includes(x)).length;
  return { inOrder, shifted: common - inOrder, unmatched: a.length + b.length - 2 * common, pairs };
}
/** Who gives to whom, and whose thing breaks, in each half. */
export const ROLES = Object.freeze([{ half: 'record', giver: 'Tortoise', receiver: 'Crab', broken: 'Crab' }, { half: 'goblet', giver: 'Achilles', receiver: 'Tortoise', broken: 'Tortoise' }]);

/** Story things and their counterparts, our reading: exact, loose, or absent (twenty). */
export const MAP = Object.freeze([
  ['a phonograph', 'a formal system', 'exact'], ['a record', 'a string', 'exact'], ['playing a record', 'deriving a string', 'exact'], ['a Perfect phonograph', 'a complete system', 'exact'],
  ['the blueprint', 'the system\'s description', 'exact'], ['grooves read as sounds', 'Gödel numbering', 'loose'], ['the record made from the blueprint', 'the Gödel sentence', 'exact'],
  ['each new model', 'each strengthened system', 'exact'], ['its own new record', 'its own new G', 'exact'], ['low fidelity', 'too weak to express arithmetic', 'loose'],
  ['the shattering', 'incompleteness', 'loose'], ['Record Player Omega', 'a system that rebuilds itself', 'loose'], ['the coincidence', 'the construction is deliberate', 'loose'],
  ['the salesman\'s promise', 'none', 'absent'], ['double money back', 'none', 'absent'], ['the shards', 'none', 'absent'], ['malice', 'none', 'absent'],
  ['the goblet', 'a second system', 'loose'], ['B-A-C-H hidden in the fugue', 'a structure hidden in the dialogue', 'loose'], ['the silence at the end', 'none', 'absent'],
]);

// ---- sets --------------------------------------------------------------------------------------------------------
const FLAME = [-0.4, -0.3, 2.4]; const WALL = -2.6;
const project = (p) => { const t = (WALL - FLAME[2]) / (p[2] - FLAME[2]); return [FLAME[0] + (p[0] - FLAME[0]) * t, FLAME[1] + (p[1] - FLAME[1]) * t, WALL]; };
/** Story things on the table: each a body, and the points whose shadows it casts. */
const THINGS = [
  { id: 'phono', x: -3.2, label: 'a formal system', sharp: true },
  { id: 'record', x: -1.9, label: 'a string', sharp: true },
  { id: 'arm', x: -0.7, label: 'deriving', sharp: true },
  { id: 'print', x: 0.6, label: 'the code', sharp: true },
  { id: 'shards', x: 1.8, label: 'no counterpart', sharp: false },
  { id: 'purse', x: 3.0, label: 'no counterpart', sharp: false },
];
const TY = -1.3; const TZ = 0.4;
const thingProps = [
  { id: 'phono', kind: 'disc', material: 'brass', pos: [-3.2, TY + 0.35, TZ], radius: 0.45, thick: 0.4, n: 260 },
  { id: 'record', kind: 'disc', material: 'iron', pos: [-1.9, TY + 0.4, TZ], radius: 0.5, thick: 0.05, n: 240 },
  { id: 'arm', kind: 'bar', material: 'brass', a: [-1.0, TY, TZ], b: [-0.4, TY + 0.9, TZ], thick: 0.05, n: 120 },
  { id: 'print', kind: 'slab', material: 'chalk', pos: [0.6, TY + 0.45, TZ], size: [0.8, 0.9, 0.05], n: 200 },
  { id: 'shards', kind: 'spheres', material: 'glass', channel: 3, points: [[1.6, TY + 0.1, TZ], [1.85, TY + 0.15, TZ + 0.1], [2.0, TY + 0.08, TZ - 0.1]], radius: 0.1, n: 90 },
  { id: 'purse', kind: 'slab', material: 'wax', pos: [3.0, TY + 0.3, TZ], size: [0.6, 0.55, 0.3], n: 160 },
];
/** Shadow grains: each thing's silhouette projected from the flame onto the wall (blurred where the analogy fails). */
const shadowOf = (p, sharp) => (j, g) => {
  const box = p.kind === 'bar' ? [p.a[0] + (p.b[0] - p.a[0]) * g(70), p.a[1] + (p.b[1] - p.a[1]) * g(70), TZ] : p.kind === 'spheres' ? [p.points[j % 3][0] + (g(70) - 0.5) * 0.2, p.points[j % 3][1] + (g(71) - 0.5) * 0.2, TZ]
    : p.kind === 'disc' ? [p.pos[0] + p.radius * Math.sqrt(g(70)) * Math.cos(g(71) * 6.28), p.pos[1] + (p.kind === 'disc' && p.thick > 0.1 ? (g(72) - 0.5) * p.thick : p.radius * Math.sqrt(g(70)) * Math.sin(g(71) * 6.28)), TZ]
      : [p.pos[0] + (g(70) - 0.5) * p.size[0], p.pos[1] + (g(71) - 0.5) * p.size[1], TZ];
  const s = project(box); const blur = sharp ? 0.02 : 0.35;
  return [s[0] + (g(73) - 0.5) * blur, s[1] + (g(74) - 0.5) * blur, s[2] + 0.05];
};
/** Is a point of the wall in a thing's shadow? Trace it back to the table's plane and test the thing's outline (soft edge where blurred). */
const outline = (p) => (p.kind === 'bar' ? [Math.min(p.a[0], p.b[0]) - 0.06, Math.min(p.a[1], p.b[1]), Math.max(p.a[0], p.b[0]) + 0.06, Math.max(p.a[1], p.b[1])]
  : p.kind === 'spheres' ? [p.points[0][0] - 0.12, p.points[0][1] - 0.12, p.points[2][0] + 0.12, p.points[1][1] + 0.12]
    : p.kind === 'disc' ? [p.pos[0] - p.radius, p.pos[1] - (p.thick > 0.1 ? p.thick / 2 : p.radius), p.pos[0] + p.radius, p.pos[1] + (p.thick > 0.1 ? p.thick / 2 : p.radius)]
      : [p.pos[0] - p.size[0] / 2, p.pos[1] - p.size[1] / 2, p.pos[0] + p.size[0] / 2, p.pos[1] + p.size[1] / 2]);
function inShadow(w, r) {
  const t = (TZ - FLAME[2]) / (w[2] - FLAME[2]); const q = [FLAME[0] + (w[0] - FLAME[0]) * t, FLAME[1] + (w[1] - FLAME[1]) * t];
  return thingProps.some((p, i) => { const [x0, y0, x1, y1] = outline(p); const soft = THINGS[i].sharp ? 0 : 0.18 * (r - 0.5) * 2; return q[0] > x0 - soft && q[0] < x1 + soft && q[1] > y0 - soft && q[1] < y1 + soft; });
}
const shadowSet = [
  { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, TY - 0.2, TZ], size: [8.4, 0.2, 1.6], n: 600, k: 0.45 },
  { id: 'lit', kind: 'grains', material: 'light', n: 2600, k: 0.5, pts: (j, g) => { for (let k = 0; k < 8; k += 1) { const p = [(g(60 + k) - 0.5) * 11, -1.2 + g(70 + k) * 5.2, WALL]; if (!inShadow(p, g(80 + k))) return p; } return [0, -6, WALL - 3]; } },
  { id: 'shadows-candle-wax', kind: 'bar', material: 'wax', a: [FLAME[0], TY - 0.1, FLAME[2]], b: [FLAME[0], FLAME[1] - 0.15, FLAME[2]], thick: 0.12, n: 160 },
  ...rods('shadows-table-leg', [[-4.0, -1.596, -0.25], [4.0, -1.596, -0.25], [-4.0, -1.596, 1.05], [4.0, -1.596, 1.05]], { channel: 1 }),
  rod('shadows-candle-stick', [FLAME[0], TY + 0.05, FLAME[2]], {}, { thick: 0.036 }), // a pricket: the spike runs up into the wax
  { id: 'flame', kind: 'grains', material: 'fire', n: 300, k: 1.4, pts: (j, g) => { const u = g(75); const r = 0.08 * Math.sin(Math.PI * Math.sqrt(u)); const a = g(76) * 6.28; return [FLAME[0] + r * Math.cos(a), FLAME[1] - 0.1 + 0.35 * u, FLAME[2] + r * Math.sin(a)]; } },
  ...thingProps,
  ...thingProps.map((p, i) => ({ id: `sh${i}`, kind: 'grains', material: 'shadow', n: 200, k: 0.6, pts: shadowOf(p, THINGS[i].sharp) })),
];

const PH = [0, -0.6, 0];
const knot = (k) => Array.from({ length: 24 }, (_, i) => { const u = i / 23; const a = u * Math.PI * 4 + k * 1.57; const r = 2.6 * (1 - u) + 0.8; return [PH[0] + r * Math.cos(a), PH[1] + 0.6 + 0.9 * Math.sin(a * 0.5 + k) * (1 - u), PH[2] + r * Math.sin(a) * 0.5]; });
const THREADS = [['canon', '#ffd36b'], ['formal system', '#7f8ff0'], ['self-reference', '#ff7438'], ['level-crossing', '#86b86f']];
const PZ = [2.2, 1.3, 1.75]; // the panes' depths: the third stands in front of the knot of threads, not through it
const centralSet = (panes) => [
  { id: 'turntable', kind: 'disc', material: 'brass', pos: PH, rot: [Math.PI / 2, 0, 0], radius: 1.0, thick: 0.25, n: 500 },
  { id: 'disk', kind: 'disc', material: 'iron', pos: [PH[0], PH[1] + 0.16, PH[2]], rot: [Math.PI / 2, 0, 0], radius: 0.85, thick: 0.04, n: 300 },
  { id: 'tonearm', kind: 'bar', material: 'brass', a: [PH[0] + 1.1, PH[1] + 0.2, PH[2] - 0.6], b: [PH[0] + 0.3, PH[1] + 0.25, PH[2] + 0.1], thick: 0.04, n: 120 },
  ...[0, 1, 2].map((k) => rod(`central-turntable-leg${k}`, [PH[0] + 0.7 * Math.cos(0.5 + k * 2.09), PH[1] - 0.125 - 0.02, PH[2] + 0.7 * Math.sin(0.5 + k * 2.09)], {})),
  rod('central-tonearm-pivot', [PH[0] + 1.1, PH[1] + 0.2 - 0.04 + 0.004, PH[2] - 0.6], {}),
  ...THREADS.map(([, tint], k) => floated({ id: `th${k}`, kind: 'tubes', material: 'thread', paths: [knot(k)], thick: 0.035, tint, n: 300 }, 'a thread of one of the book\'s themes, braided with the others over the record: a diagram of where they meet')),
  ...(panes ? ['the events', 'the mapping to Gödel', 'the dialogue does what it tells'].flatMap((t, i) => [
    floated({ id: `pane${i}`, kind: 'slab', material: 'glass', pos: [0, 1.0, PZ[i]], size: [5.6, 1.0, 0.05], n: 300, k: 0.25, live: (l) => ({ pos: [6 * (1 - span(l, 0.6 + i * 2.4, 2.2 + i * 2.4)) * (i % 2 ? -1 : 1), 2.1 - i * 0.9, PZ[i]] }) }, 'a glass caption sliding in: a reading laid over the scene, not a thing on the floor'),
    { id: `pt${i}`, kind: 'text', text: t, pos: [0, 1.0, PZ[i] + 0.1], height: 0.32, font: 'serif', material: 'chalk', channel: 3, n: 400, live: (l) => ({ pos: [6 * (1 - span(l, 0.6 + i * 2.4, 2.2 + i * 2.4)) * (i % 2 ? -1 : 1), 2.1 - i * 0.9, PZ[i] + 0.1] }) },
  ]) : []),
];

const halvesSet = [
  { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.6, 0], size: [9, 0.2, 3], n: 600, k: 0.35 },
  ...rods('halves-floor-leg', [[-4.3, -1.696, -1.3], [4.3, -1.696, -1.3], [-4.3, -1.696, 1.3], [4.3, -1.696, 1.3]], { channel: 1 }),
  { id: 'pane', kind: 'slab', material: 'glass', pos: [0, 0.3, 0], size: [0.06, 3.6, 2.8], n: 600, k: 0.25 },
  { id: 'player', kind: 'disc', material: 'brass', pos: [-2.4, -1.3, 0], rot: [Math.PI / 2, 0, 0], radius: 0.6, thick: 0.25, n: 300, solidAt: (l, s) => s * (1 - span(l, 16.0, 16.4)) },
  { id: 'goblet', kind: 'bowl', material: 'gold', pos: [2.4, -0.2, 0], radius: 0.45, depth: 0.5, n: 300, solidAt: (l, s) => s * (1 - span(l, 23.6, 23.9)) },
  { id: 'stem', kind: 'bar', material: 'gold', a: [2.4, -1.5, 0], b: [2.4, -0.7, 0], thick: 0.05, n: 100, solidAt: (l, s) => s * (1 - span(l, 23.6, 23.9)) },
  floated({ id: 'giftL', kind: 'slab', material: 'wax', pos: [-3.8, -0.4, 0.4], size: [0.4, 0.4, 0.05], n: 60, tint: '#ff9a4a', live: (l) => ({ pos: [-3.8 + 1.0 * span(l, 3.0, 6.0), -0.4, 0.4] }) }, 'a gift held out by the figure of ash and passed on'),
  floated({ id: 'giftR', kind: 'slab', material: 'wax', pos: [3.8, -0.4, 0.7], size: [0.4, 0.4, 0.4], n: 60, tint: '#bfe3ff', live: (l) => ({ pos: [3.8 - 1.0 * span(l, 3.0, 6.0), -0.4, 0.7] }) }, 'a gift held out by the figure of ash and passed on, in front of the goblet'),
  ...[[-3.9, 'T'], [-1.3, 'C'], [1.3, 'T'], [3.9, 'A']].map(([x, w], i) => ({ id: `fig${i}`, kind: 'grains', material: 'ash', n: 450, k: 0.7, pts: (j, g) => (j < 120 ? [x + 0.22 * Math.cos(g(77) * 6.28) * Math.sqrt(g(78)), 0.6 + 0.22 * Math.sin(g(77) * 6.28) * Math.sqrt(g(78)), 0.2] : [x + (g(79) - 0.5) * 0.6 * (1 - 0.4 * g(80)), -1.5 + 1.8 * g(80), 0.2]) })),
];

const SETS = { dust: [], shadows: shadowSet, 'central:knot': centralSet(false), 'central:panes': centralSet(true), halves: halvesSet };

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({ shadows: [[0, [-0.48, 1.52, -1.38], 9.11], [6.6, [-3.9, -0.6, -2.2], 8.6], [12, [3.9, -0.6, -2.2], 9.4], [17.4, [4.6, -0.6, -2.2], 8.6], [23, [0.89, -1, -1.82], 8.75], [28.2, [0.19, -1.21, -1.52], 9.69]], central: [[0, [0.06, 1.06, -0.09], 8], [6.4, [0.05, -0.53, 0.68], 8], [11.8, [0, 0.7, 1], 8], [17.4, [-0.07, 0.25, 0.73], 8]], halves: [[0, [0.02, 1.06, -0.16], 9.6], [6.2, [0.04, 0.04, -0.09], 9.6]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d8',
  title: 'The story and the theorem',
  scenes: [
    {
      id: 'shadows', dur: 32, title: 'Shadows on the wall',
      beats: [
        { at: 0.6, say: 'The story\'s things stand before a flame; their shadows are the theorem.' },
        { at: 6.0, say: 'Phonograph to formal system, record to string, playing to deriving.' },
        { at: 11.4, say: 'The blueprint is the code: a system described, so a record can target it.' },
        { at: 16.8, say: 'Shards and the purse cast blurred shadows: an incomplete system is intact.' },
        { at: 22.2, say: 'Each player has its own record; no one record breaks them all.' },
        { at: 27.4, say: 'The order of "each" and "some" is the whole point.' },
      ],
      camera: [at(0, [0.6, 1.4, 11.6], [0, 0.2, -1], 9.8), at(10, [-2.0, 0.8, 9], [-1.4, 0.6, -2], 7.6), at(18, [2.0, 0.8, 9], [1.4, 0.6, -2], 7.6), at(32, [0, 1.0, 11], [0, 0.4, -1.4], 9.8)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'shadows', dur: 4.0, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'central', dur: 26, title: 'Where the threads meet',
      beats: [
        { at: 0.4, say: 'Four threads of the book knot at this dialogue.' },
        { at: 5.6, say: 'Canon, formal system, self-reference, levels crossing: here they tie.' },
        { at: 11.0, say: 'Three panes: the events, their mapping onto Gödel, and a third.' },
        { at: 16.6, say: 'The dialogue does what it tells: its own performance is cut short.' },
        { at: 21.4, say: 'The story paraphrases the theorem; it does not prove it.' },
      ],
      camera: [at(2.5, [0, 2.4, 9.4], [0, 0, 0], 8), at(12, [1.6, 1.4, 9.8], [0, 0.8, 0.6], 8), at(26, [-1.2, 1.6, 10], [0, 0.8, 0.6], 8)],
      shots: [{ at: 0.3, key: 'central:knot', dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 10.8, key: 'central:panes', dur: 1.6, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'halves', dur: 28, title: 'Two parlours',
      beats: [
        { at: 0.4, say: 'Left, the record story. Right, the goblet. A pane between.' },
        { at: 5.4, say: 'A gift each side: the Tortoise gives on the left, receives on the right.' },
        { at: 11.0, say: 'A playing, then a shattering, on each side in turn.' },
        { at: 16.6, say: 'Like a canon with a free voice: copied with roles shifted, not mirrored.' },
        { at: 22.6, say: 'On the last note the light goes out: dead silence.' },
      ],
      camera: [at(2.5, [0, 0.8, 10.6], [0, -0.1, 0], 9.6), at(14, [-0.6, 1.2, 10.2], [0, -0.1, 0], 9.6), at(28, [0.4, 0.6, 9.8], [0, -0.1, 0], 9.6)],
      shots: [{ at: 0.3, key: 'halves', dur: 3.4, lift: 0.8, stagger: 0.5 }],
    },
  ],
}, FRAMES));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'shadows') {
    thingProps.forEach((p, i) => { const c = project(p.pos ?? p.a ?? p.points[0]); L(`s${i}`, THINGS[i].label, [c[0], c[1] + 1.0, WALL + 0.2], { tone: THINGS[i].sharp ? 'light' : 'dim', alpha: fade(local, 6.0 + i * 1.6, 6.8 + i * 1.6, scene.dur - 0.8, scene.dur) }); });
    const everyMisses = REACH.every((_, i) => missedBy(i).length > 0); const oneMissesAll = REACH[0].some((_, j) => reachedBy(j).length === 0);
    L('order', `each of ${REACH.length} systems misses some string: ${everyMisses ? 'yes' : 'no'}\none string missed by every system: ${oneMissesAll ? 'yes' : 'no'}`, [0, 3.3, WALL + 0.3], { tone: 'gold', alpha: end(22.6, 23.4) });
  }
  if (scene.id === 'central') {
    THREADS.forEach(([name], k) => { const p = knot(k)[2]; L(`t${k}`, name, [p[0], p[1] + 0.3, p[2]], { tone: 'light', alpha: fade(local, 5.8 + k * 0.5, 6.6 + k * 0.5, 10.4, 10.8) }); });
    const n = (g) => MAP.filter((m) => m[2] === g).length;
    L('map', `our reading of ${MAP.length} story things: ${n('exact')} exact · ${n('loose')} loose · ${n('absent')} absent`, [0, -2.0, 1.0], { tone: 'gold', alpha: end(21.8, 22.6) });
  }
  if (scene.id === 'halves') {
    L('rec', 'the record half', [-2.4, 2.4, 0], { tone: 'light', alpha: fade(local, 0.8, 1.6, 22.4, 23.0) });
    L('gob', 'the goblet half', [2.4, 2.4, 0], { tone: 'light', alpha: fade(local, 0.8, 1.6, 22.4, 23.0) });
    L('giver', `giver: ${ROLES[0].giver} · receiver: ${ROLES[0].receiver}`, [-2.4, 1.95, 0], { tone: 'gold', size: 'sm', alpha: fade(local, 6.0, 6.8, 22.4, 23.0) });
    L('giver2', `giver: ${ROLES[1].giver} · receiver: ${ROLES[1].receiver}`, [2.4, 1.45, 0], { tone: 'gold', size: 'sm', alpha: fade(local, 6.0, 6.8, 22.4, 23.0) });
    const a = align(RECORD_HALF, GOBLET_HALF);
    L('align', `events in the same order: ${a.inOrder} · shifted: ${a.shifted} · on one side only: ${a.unmatched}`, [0, 2.95, 0], { tone: 'gold', alpha: fade(local, 17.0, 17.8, 22.4, 23.0) });
    L('brk', 'three characters, roles shifted: a transformed copy, not a mirror', [0, 3.4, 0], { tone: 'dim', size: 'sm', alpha: fade(local, 18.0, 18.8, 22.4, 23.0) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('the story as a paraphrase', 'candle', 'wax', 'shadows', 'each story thing stands for a part of the theorem', 'a flame throws each thing\'s shadow on the wall', 'story.reach',
    'some shadows stay blurred: shattering, malice and money have no counterpart'),
  part('the dialogue\'s levels', 'hall of mirrors', 'glass', 'central', 'events, their mapping, and the dialogue doing what it tells', 'three panes, one behind another', 'story.map',
    'the third level is a reading of the text; the story proves nothing'),
  part('each system\'s own record', 'shards', 'glass', 'halves', 'every strengthened system has its own unprovable string', 'each new player shatters on its own record', 'story.reach',
    'a shattered player is gone; an incomplete system is intact'),
  part('the two halves', 'mirror', 'brass', 'halves', 'the goblet half repeats the record half with roles shifted', 'two parlours on either side of a pane', 'story.halves',
    'the copy is transformed, not reflected: three characters, one role moved'),
]);

export const PROOFS = Object.freeze({
  'story.reach': P('on a table of 20 systems and 20 strings, every system misses some string (its own), and no string is missed by every system', () => {
    const a = every(REACH.map((_, i) => i), (i) => missedBy(i).length > 0 || 'misses none');
    const b = every(REACH[0].map((_, j) => j), (j) => reachedBy(j).length > 0 || 'missed by all');
    return a.ok && b.ok ? { ok: true, cases: a.cases + b.cases } : (a.ok ? b : a);
  }),
  'story.map': P('each of the 20 story things is graded exact, loose or absent, and exactly the absent ones have no counterpart', () => every(MAP, ([, to, g]) => (['exact', 'loose', 'absent'].includes(g) && (g === 'absent') === (to === 'none')) || 'graded wrongly')),
  'story.halves': P('the longest common order of the two halves\' events, over all 36 pairs of events: gift, playing and shattering in order, one shifted, four on one side only; the Tortoise gives in one half and receives in the other', () => {
    const a = align(RECORD_HALF, GOBLET_HALF);
    const roles = ROLES[0].giver === ROLES[1].receiver;
    return a.inOrder === 3 && a.shifted === 1 && a.unmatched === 4 && roles && a.pairs === 36 ? { ok: true, cases: 36 } : { ok: false, cases: a.pairs, fault: JSON.stringify(a) };
  }, { cases: 36, domain: 'every pair of an event of the record half with an event of the goblet half' }),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
  note: 'A deep dive of episode 13. The dialogue is summarised in our own words; the shadows are projections from the flame; the table of systems, the grading and the alignment of the halves are computed (the grading is our reading).',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });
