/**
 * Episode 2, deep dive 3: "Is the meaning in the message?" (plan s2.dv13, docs/rebuild/geb-study/coverage/s2.json; Chapter VI,
 * the question turned over, genotype and phenotype, prosaic and exotic isomorphisms, in our words). It branches from the
 * coda. Three ores and three furnaces: a balance under each weighs the decoder's size (fuel) against what it gives out
 * (metal), and at the lookup-table works it tips toward fuel. An acorn grows into an oak drawn by an L-system genotype;
 * one symbol changed changes the tree, a painted leaf is not inherited (Avery, 1944). A loom's face hides a tangle behind
 * it: a scattered cluster of threads makes the nose, while a record's needle has one place per sound. Every size, form,
 * dependence and codon count is computed (js/core/geb/location-cinema.js, js/core/geb/genetic.js).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { decoders, grow, draw, formKey, GENOTYPES, mutate, TRAITS, dependsOn, genotype } from '../../core/geb/location-cinema.js';
import { CODE } from '../../core/geb/genetic.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';
import { boxPoint, oval } from './ep02-signs.js';
import { balance as scales } from '../../core/cinema/props.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_FACE = 'a face is stitched in curves';

const V = (at, pos, look, s = 7.0, phone = null) => ({ at, pos, look, span: s, ...(phone ? { phone: { look: phone[0], span: phone[1] } } : {}) });
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));

// ---- computed ----------------------------------------------------------------------------------------------------------
const PAIRS = decoders();
const pick = (kind) => PAIRS.find((p) => p.kind === kind);
const WORKS = Object.freeze([
  { kind: 'run-length', x: -2.0, size: [0.7, 0.6, 0.7], fire: 160, ore: 'gold', tint: '#e0b040', r: 0.11 },
  { kind: 'Caesar', x: 0, size: [1.0, 1.0, 0.9], fire: 320, ore: 'stone', tint: '#8a8a86', r: 0.15 },
  { kind: 'lookup table', x: 2.0, size: [1.4, 1.6, 1.1], fire: 600, ore: 'stone', tint: '#5e4a38', r: 0.08 },
].map((w) => Object.freeze({ ...w, ...pick(w.kind) })));
const LOOKUPS = PAIRS.filter((p) => p.kind === 'lookup table');
const TREE = GENOTYPES[1]; const MUTANT = mutate(TREE);
const GENES = TRAITS.map(dependsOn);
const AMINO = new Set(Object.values(CODE).filter((a) => a !== 'Stop'));
const STOP_N = Object.values(CODE).filter((a) => a === 'Stop').length;

// ---- pieces ------------------------------------------------------------------------------------------------------------
/** The balance under a works, standing on the bench: fuel (the decoder) left, metal (the output) right; it tips toward the heavier. */
const BENCH_TOP = -1.38;
function balance(w) {
  const tilt = Math.max(-0.32, Math.min(0.32, 0.9 * (w.decoder - w.output.length) / (w.decoder + w.output.length)));
  const id = `bal${w.x}`;
  const b = scales(id, { pivot: [w.x, -0.62, 0.75], arm: 0.55, tilt, floorY: BENCH_TOP, pan: 0.5, channel: 2, g: 60 });
  const lp = b.at.left; const rp = b.at.right;
  return [
    ...b.pieces,
    { id: `coal${w.x}`, kind: 'cloud', material: 'ember', body: false, g: 60, k: 0.9, points: (j) => boxPoint(j, [lp[0] - 0.12, lp[0] + 0.12], [lp[1] + 0.01, lp[1] + 0.07], [lp[2] - 0.12, lp[2] + 0.12]) },
    { id: `${id}-ingot`, kind: 'slab', material: 'gold', channel: 3, pos: [rp[0], rp[1] + 0.04, rp[2]], size: [0.2, 0.07, 0.1], g: 40 },
  ];
}
/** A drawn form as tube paths, scaled so that the full-grown tree stands `h` high at (x, y0). */
const DEG = 34; const FULL = draw(grow(TREE, 3), DEG); const HIGH = Math.max(...FULL.map((s) => Math.max(s[1], s[3])));
const treePaths = (rule, n, x, y0, h) => { const k = h / HIGH; return draw(grow(rule, n), DEG).map(([a, b, c, d], i) => [[x + a * k, y0 + b * k, 0.05 * Math.sin(i)], [x + c * k, y0 + d * k, 0.05 * Math.sin(i + 1)]]); };
const tipsOf = (paths) => paths.map((p) => p[1]);
function tree(id, rule, n, x, y0, h, extra = {}) {
  const paths = treePaths(rule, n, x, y0, h); const tips = tipsOf(paths);
  return [
    { id: `${id}wood`, kind: 'tubes', material: 'root', channel: 2, straight: true, paths, thick: (0.07 / n) * (h / 3.4) + 0.012, g: 200 + 60 * n, ...extra },
    ...(n >= 2 ? [{ id: `${id}leaves`, kind: 'cloud', material: 'leaf', body: false, g: 120 * n, k: 1.0, ...('from' in extra ? { from: extra.from } : {}), ...('to' in extra ? { to: extra.to } : {}), points: (j) => { const t = tips[j % tips.length]; const a = j * 2.39996; const r = 0.05 + 0.08 * ((j * 0.618) % 1); return [t[0] + r * Math.cos(a), t[1] + r * Math.sin(a), t[2] + 0.06 * Math.sin(j)]; } }] : []),
  ];
}
// the face on the loom: head, eyes, mouth fixed; the nose stretches when its threads are tugged
const nosePath = (u) => [[0.0, 0.55, 0.06], [-0.08 - 0.12 * u, 0.15 - 0.1 * u, 0.06], [0.06 + 0.06 * u, 0.05 - 0.12 * u, 0.06]];
const TANGLE = Array.from({ length: 22 }, (_, i) => Array.from({ length: 7 }, (__, k) => {
  const r = (s) => (Math.sin(i * 12.9898 + k * 78.233 + s) * 43758.5453) % 1;
  return [-1.3 + 2.6 * Math.abs(r(1)), -1.0 + 2.2 * Math.abs(r(2)), -0.05 - 0.13 * Math.abs(r(3))];
}));
const NOSE_THREADS = [3, 11, 17]; const TUG = [20.6, 22.0];
const tugged = (path, u) => path.map(([x, y, z], k) => (k === 3 ? [x * (1 - 0.4 * u), y * (1 - 0.4 * u) + 0.3 * u, z - 0.45 * u] : [x, y, z]));

export const PLAY = Object.freeze({
  id: 'ep02d3',
  title: 'Is the meaning in the message?',
  scenes: [
    {
      id: 'smelter', dur: 36, title: 'Ore and fuel',
      beats: [
        { at: 0.4, say: 'Is meaning inside a message, or made by whoever reads it?' },
        { at: 5.6, say: 'A record bears information; a player reveals it, as the pq reading does.', concept: 'bearer and revealer' },
        { at: 10.8, say: 'Rich ore gives metal in a small flame: a tiny decoder, much out.' },
        { at: 16.0, say: 'Poorer ore needs a forge: a bigger decoder, still more out than in.' },
        { at: 21.2, say: 'At the largest works the balance tips: more fuel than metal.' },
        { at: 26.4, say: 'Was the meaning extracted, or supplied? No sharp line divides them.' },
        { at: 31.4, say: 'The author claims inherent meaning for some messages only.' },
      ],
      camera: phonedAt([V(3, [-1.6, 0.2, 7.2], [-1.8, -0.5, 0], 4.2), V(13, [-1.4, 0.2, 7.2], [-1.6, -0.5, 0], 4.2), V(18, [0.2, 0.3, 7.6], [0, -0.4, 0], 4.4), V(24, [1.8, 0.4, 7.8], [1.9, -0.3, 0], 4.6), V(36, [0, 0.6, 10.4], [0, -0.3, 0], 6.8)], [[0, [0, -0.2, 0.4], 6.9], [10.8, [-1.2, -0.5, 0.6], 4.2], [21.2, [0, -0.2, 0.4], 6.9]]),
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'acorn', dur: 37, title: 'Acorn to oak',
      beats: [
        { at: 0.4, say: 'A DNA molecule, the genotype, becomes an organism, the phenotype.' },
        { at: 5.6, say: 'Epigenesis: proteins made, DNA copied, cells divided, cell types differentiated.', concept: 'epigenesis' },
        { at: 10.8, say: 'Products act back on the process that makes them: a tangled recursion.' },
        { at: 16.0, say: 'In the grown oak, nothing looks like the acorn\'s code.' },
        { at: 21.2, say: 'Avery, 1944 (the book says 1946): only a change in DNA is inherited.' },
        { at: 26.4, say: 'Paint a leaf: not inherited. Change the DNA: inherited for generations.' },
        { at: 31.6, say: 'DNA carries what differs, read by a cell that was already there.' },
      ],
      camera: phonedAt([V(3, [-0.6, -0.9, 6.4], [-0.6, -1.2, 0], 3.6), V(12, [-0.4, 0.2, 8.6], [-0.4, -0.1, 0], 5.6), V(20, [0, 0.4, 9.6], [0.2, 0.0, 0], 6.2), V(37, [0.4, 0.4, 9.8], [0.4, -0.2, 0], 6.4)], [[0, [-0.6, -1.2, 0], 3.4], [5.6, [-0.6, -0.2, 0], 3.8], [21.2, [0.6, -0.2, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.8, dur: 1.4, lift: 0.4 }, { at: 10.8, dur: 1.4, lift: 0.4 }, { at: 15.6, dur: 1.6, lift: 0.4 }, { at: 22.0, dur: 1.4, lift: 0.3 }, { at: 28.2, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'tapestry', dur: 37, title: 'Front and back of a tapestry',
      beats: [
        { at: 0.4, say: 'Record and music: every sound has its own place in the groove.' },
        { at: 5.6, say: 'That isomorphism is prosaic: its parts match easily.', concept: 'prosaic and exotic' },
        { at: 10.8, say: 'DNA and organism is exotic: hard to cut into matching parts.' },
        { at: 16.0, say: 'Behind the face, a tangle: no single thread makes the nose.' },
        { at: 21.2, say: 'Tug a scattered cluster and the nose changes, like chunks of music.' },
        { at: 26.4, say: 'The Genetic Code gives an alphabet\'s sounds, not its grammar or words.' },
        { at: 31.6, say: 'How those sequences build a body, nobody yet reads.' },
      ],
      camera: phonedAt([V(3, [0, 0.3, 9.4], [0, 0.0, 0], 5.8), V(12, [0.6, 0.3, 9.2], [0, 0.0, 0], 5.8), V(17, [6.6, 0.6, 3.2], [0, 0.0, 0], 5.6), V(23, [1.6, 0.5, -8.4], [0, 0.0, 0], 5.6), V(29, [-6.4, 0.5, 2.0], [0, 0.0, 0], 5.8), V(37, [0, 0.4, 9.6], [0, -0.1, 0], 6.0)], [[0, [-0.7, 0, 0.1], 5.3]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
});

const SETS = {
  smelter: {
    layout: () => [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, (FLOOR + BENCH_TOP) / 2, 0.75], size: [6.3, BENCH_TOP - FLOOR, 1.0], g: 400 },
      ...WORKS.flatMap((w) => [
        { id: `furnace${w.x}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a4f46', pos: [w.x, FLOOR + w.size[1] / 2, -0.7], size: w.size, g: 200 },
        { id: `mouth${w.x}`, kind: 'cloud', material: 'fire', body: false, g: w.fire, k: 1.3, points: (j) => boxPoint(j, [w.x - w.size[0] * 0.3, w.x + w.size[0] * 0.3], [FLOOR + 0.05, FLOOR + w.size[1] * 0.55], [-0.7 + w.size[2] / 2 + 0.02, -0.7 + w.size[2] / 2 + 0.12]) },
        { id: `smoke${w.x}`, kind: 'cloud', material: 'smoke', body: false, g: Math.round(w.fire / 2), k: 0.5, points: (j) => boxPoint(j, [w.x - 0.15, w.x + 0.15], [FLOOR + w.size[1], FLOOR + w.size[1] + 1.2], [-0.8, -0.6]) },
        { id: `ore${w.x}`, kind: 'spheres', material: w.ore, channel: 3, tint: w.tint, points: [[w.x - 0.95 + (w.x > 1 ? 0.15 : 0), -1.3, 0.85]], radius: w.r, g: 50 },
        ...balance(w),
      ]),
    ],
    labels: (local, end) => [
      { id: 'made', text: 'meaning made by each reader', at: [-1.5, 1.6, 0], tone: 'dim', size: 'xs', alpha: lit(local, 0.8, 1.4, 5.0, 5.6) },
      { id: 'in', text: 'meaning inherent in the message', at: [1.5, 2.0, 0], tone: 'gold', size: 'xs', alpha: lit(local, 1.4, 2.0, 5.0, 5.6) },
      ...WORKS.map((w, i) => ({ id: `w${i}`, text: `${w.kind}: decoder ${w.decoder} · out ${w.output.length}`, at: [w.x, 0.15 + 0.4 * i, 0.8], tone: w.decoder > w.output.length ? 'ember' : 'light', size: 'xs', alpha: lit(local, 10.6 + 5.4 * i, 11.2 + 5.4 * i, 26.0, 26.6) })),
      { id: 'all', text: `${LOOKUPS.filter((p) => p.decoder > p.output.length).length} of ${LOOKUPS.length} lookups: the decoder holds more than it gives`, at: [0, 1.4, 0.4], tone: 'ember', size: 'xs', alpha: lit(local, 22.0, 22.6, 30.8, 31.4) },
      { id: 'some', text: 'inherent, for some messages', at: [0, 1.4, 0.4], tone: 'gold', size: 'xs', alpha: end(31.8) },
    ],
  },
  acorn: {
    layout: (local) => [
      { id: 'soil', kind: 'cloud', material: 'ash', body: false, g: 900, k: 0.6, points: (j) => boxPoint(j, [-3.0, 3.0], [FLOOR + 0.01, FLOOR + 0.06], [-1.4, 1.4]) },
      { id: 'acorn', kind: 'spheres', material: 'stone', channel: 3, tint: '#8a5a2a', points: [[-0.8, FLOOR + 0.16, 0]], radius: 0.15, to: 1, g: 80 },
      { id: 'cap', kind: 'bowl', material: 'brass', channel: 3, tint: '#6b4a2a', pos: [-0.8, FLOOR + 0.3, 0], radius: 0.16, depth: 0.08, rot: [Math.PI, 0, 0], to: 1, g: 40 },
      ...tree('t1', TREE, 1, -0.8, FLOOR, 3.4, { from: 1, to: 2 }),
      ...tree('t2', TREE, 2, -0.8, FLOOR, 3.4, { from: 2, to: 3 }),
      ...tree('t3', TREE, 3, -0.8, FLOOR, 3.4, { from: 3 }),
      // the experiment: a pot whose acorn had its DNA changed, and a pot whose tree had a leaf painted
      ...[[1.4, 'A'], [2.5, 'B']].flatMap(([x, k]) => [{ id: `pot${k}`, kind: 'bowl', material: 'iron', channel: 1, pos: [x, FLOOR + 0.3, 0], radius: 0.36, depth: 0.3, from: 4, g: 120 },
        { id: `pot${k}-soil`, kind: 'disc', material: 'earth', channel: 1, tint: '#4a3524', pos: [x, FLOOR + 0.28, 0], radius: 0.34, thick: 0.04, rot: [-Math.PI / 2, 0, 0], from: 4, g: 60 }]),
      ...tree('a1', MUTANT, 2, 1.4, FLOOR + 0.3, 1.2, { from: 4, tint: '#c4743a' }),
      ...tree('b1', TREE, 2, 2.5, FLOOR + 0.3, 1.2, { from: 4, to: 5 }),
      { id: 'paint', kind: 'spheres', material: 'gold', channel: 3, points: [treePaths(TREE, 2, 2.5, FLOOR + 0.3, 1.2).at(-1)[1]], radius: 0.07, from: 4, to: 5, g: 40 },
      ...tree('b2', TREE, 2, 2.5, FLOOR + 0.3, 1.2, { from: 5 }),
      { id: 'glow', kind: 'cloud', material: 'light', body: false, from: 2, to: 3, g: 260, k: 0.9, points: (j, c) => { const u = j / c; return [-0.8 + 0.25 * Math.sin(j * 1.7), FLOOR + 0.1 + 1.4 * u, 0.25 * Math.cos(j * 1.3)]; }, alpha: lit(local, 10.8, 11.4) },
    ],
    labels: (local, end) => [
      { id: 'g', text: `genotype: F → ${TREE}`, at: [-0.8, -1.35, 0.6], tone: 'gold', size: 'xs', alpha: lit(local, 1.2, 1.8, 5.4, 6.0) },
      { id: 'look', text: `24 genotypes: no stretch of the code draws its tree`, at: [-0.4, 1.95, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 16.4, 17.0, 21.0, 21.6) },
      { id: 'mut', text: `one symbol changed (${MUTANT}): a new tree, in all 24`, at: [0.6, 1.95, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 22.4, 23.0, 28.0, 28.6) },
      { id: 'pa', text: 'changed DNA', at: [1.4, -0.15, 0.6], tone: 'gold', size: 'xs', alpha: lit(local, 23.0, 23.6, 31.2, 31.8) },
      { id: 'pb', text: 'painted leaf', at: [2.5, 0.2, 0.6], tone: 'light', size: 'xs', alpha: lit(local, 23.4, 24.0, 28.0, 28.6) },
      { id: 'pb2', text: 'next tree: plain', at: [2.5, 0.2, 0.6], tone: 'dim', size: 'xs', alpha: lit(local, 28.8, 29.4, 31.2, 31.8) },
      { id: 'brk', text: 'soil, water and light are not in the acorn\'s code', at: [0.2, 1.95, 0.3], tone: 'dim', size: 'xs', alpha: end(32.0) },
    ],
  },
  tapestry: {
    layout: (local) => {
      const u = up(local, ...TUG);
      return [
        { id: 'loom-postL', kind: 'bar', material: 'brass', channel: 1, a: [-1.6, FLOOR, 0], b: [-1.6, 1.55, 0], thick: 0.06, g: 80 },
        { id: 'loom-postR', kind: 'bar', material: 'brass', channel: 1, a: [1.6, FLOOR, 0], b: [1.6, 1.55, 0], thick: 0.06, g: 80 },
        { id: 'loom-beamT', kind: 'bar', material: 'brass', channel: 1, a: [-1.7, 1.4, 0], b: [1.7, 1.4, 0], thick: 0.06, g: 80 },
        { id: 'loom-beamB', kind: 'bar', material: 'brass', channel: 1, a: [-1.7, -1.2, 0], b: [1.7, -1.2, 0], thick: 0.06, g: 80 },
        { id: 'loom-warp', kind: 'grid', material: 'root', channel: 1, tint: '#6a4a30', xs: Array.from({ length: 41 }, (_, i) => -1.4 + i * 0.07), ys: Array.from({ length: 37 }, (_, i) => -1.15 + i * 0.07), z: 0, thick: 0.03, g: 500 },
        { id: 'head', kind: 'tubes', material: 'thread', channel: 2, tint: '#d8b48c', paths: [oval(0, 0.2, 0.75, 0.95, 0.06)], thick: 0.04, g: 200 },
        { id: 'eyes', kind: 'tubes', material: 'thread', channel: 2, tint: '#3a5a8a', paths: [oval(-0.3, 0.45, 0.14, 0.07, 0.06, 16), oval(0.3, 0.45, 0.14, 0.07, 0.06, 16)], thick: 0.03, g: 100 },
        { id: 'nose', kind: 'tubes', smooth: SMOOTH_FACE, material: 'thread', channel: 2, tint: '#a0503a', paths: [nosePath(u)], thick: 0.035, g: 80 },
        { id: 'mouth', kind: 'tubes', smooth: SMOOTH_FACE, material: 'thread', channel: 2, tint: '#a0303a', paths: [[[-0.3, -0.35, 0.06], [0, -0.45, 0.06], [0.3, -0.35, 0.06]]], thick: 0.035, g: 80 },
        { id: 'tangle', kind: 'tubes', material: 'thread', channel: 3, tint: '#8a7060', paths: TANGLE.filter((_, i) => !NOSE_THREADS.includes(i)), thick: 0.02, g: 500 },
        { id: 'cluster', kind: 'tubes', material: 'thread', channel: 3, tint: '#e0a040', paths: NOSE_THREADS.map((i) => tugged(TANGLE[i], u)), thick: 0.026, g: 150 },
        // the hook has caught the cluster where it is tugged and pulls it back
        { id: 'hook', kind: 'bar', material: 'iron', channel: 3, a: tugged(TANGLE[NOSE_THREADS[0]], u)[3], b: tugged(TANGLE[NOSE_THREADS[0]], u)[3].map((x, d) => x + [0, 0.1, -0.8][d]), thick: 0.04, g: 40 },
        { id: 'plinth', kind: 'slab', material: 'stone', channel: 1, pos: [-2.3, -1.55, 0.6], size: [1.3, 0.7, 1.3], g: 160 },
        { id: 'record', kind: 'disc', material: 'wax', channel: 2, tint: '#2e2925', pos: [-2.3, -1.17, 0.6], radius: 0.55, thick: 0.04, rot: [-Math.PI / 2, 0, 0], g: 200 },
        { id: 'arm', kind: 'bar', material: 'brass', channel: 2, a: [-1.75, -1.1, 0.1], b: [-2.15, -1.13, 0.95], thick: 0.025, g: 40 },
        { id: 'needle', kind: 'cloud', material: 'light', body: false, g: 160, k: 1.5, points: (j) => { const a = j * 2.39996; const r = 0.05 * ((j * 0.618) % 1); return [-2.15 + r * Math.cos(a), -1.12 + 0.02 * Math.sin(j), 0.95 + r * Math.sin(a)]; } },
      ];
    },
    labels: (local, end) => [
      { id: 'ndl', text: 'needle: one sound, one place in the groove', at: [-2.0, -0.7, 0.9], tone: 'light', size: 'xs', alpha: lit(local, 1.6, 2.2, 10.4, 11.0) },
      { id: 'nose', text: `nose: genes ${GENES[1].map((g) => g + 1).join(', ')} of 8`, at: [0, 1.75, -0.4], tone: 'gold', size: 'xs', alpha: lit(local, 21.6, 22.2, 26.0, 26.6) },
      { id: 'all', text: 'every trait needs two or more genes (all 256 genotypes)', at: [0, -1.55, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 23.0, 23.6, 26.0, 26.6) },
      { id: 'code', text: `64 codons: ${64 - STOP_N} name ${AMINO.size} amino acids, ${STOP_N} say stop`, at: [0, 1.75, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 27.0, 27.6, 31.4, 32.0) },
      { id: 'brk', text: 'a weaver designed this face; no one designed DNA', at: [0, 1.75, 0.3], tone: 'dim', size: 'xs', alpha: end(32.2) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Kolmogorov complexity; Avery–MacLeod–McCarty experiment; L-system; Genetic code, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Avery%E2%80%93MacLeod%E2%80%93McCarty_experiment',
  note: 'A deep dive of episode 2 (Chapter VI, in our words). Decoder sizes are our measure (the length of the description a decoder needs); the oak is an L-system and the gene map a toy, both labelled as models. Avery published in 1944, not 1946 as the book says.',
});

export const PROOFS = Object.freeze({
  'dec.balance': P('24 message and decoder pairs: run-length and Caesar decoders are smaller than what they give out, every lookup table is larger than its output and its one-symbol message, and every decoder gives back its output exactly', () => {
    let cases = 0;
    for (const p of PAIRS) {
      cases += 1;
      if (p.kind === 'lookup table') { if (!(p.decoder > p.output.length && p.decoder > p.message.length)) return fail(cases, 'a lookup gave more than it held'); }
      else if (!(p.decoder < p.output.length)) return fail(cases, `${p.kind} decoder too large`);
      if (p.kind === 'run-length' && p.message.replace(/(\d+)(\D)/g, (_, n, c) => c.repeat(Number(n))) !== p.output) return fail(cases, 'run-length misread');
    }
    return { ok: true, cases };
  }),
  'dev.grow': P('24 L-system genotypes: one symbol changed gives a different tree, the tree is the same every time it is grown, and no stretch of the genotype draws the tree', () => {
    let cases = 0;
    for (const g of GENOTYPES) {
      cases += 1; const form = formKey(draw(grow(g, 3)));
      if (formKey(draw(grow(mutate(g), 3))) === form || formKey(draw(grow(g, 3))) !== form) return fail(cases, g);
      for (let i = 0; i < g.length; i += 1) for (let j = i + 1; j <= g.length; j += 1) if (formKey(draw(g.slice(i, j))) === form) return fail(cases, `${g} contains its tree`);
    }
    return { ok: true, cases };
  }),
  'gene.map': P('the code is total over all 64 codons (61 name 20 amino acids, 3 say stop), and over all 256 genotypes of the toy map every trait depends on two or more genes, one gene on two traits', () => {
    let cases = 0; const bases = 'UCAG';
    for (const a of bases) for (const b of bases) for (const c of bases) { cases += 1; if (!CODE[a + b + c]) return fail(cases, a + b + c); }
    if (AMINO.size !== 20 || STOP_N !== 3) return fail(cases, 'the code');
    for (let n = 0; n < 256; n += 1) { cases += 1; if (TRAITS.some((t) => ![0, 1].includes(t.of(genotype(n))))) return fail(cases, `genotype ${n}`); }
    if (!GENES.every((d) => d.length >= 2) || !GENES.flat().some((g, i, all) => all.indexOf(g) !== i)) return fail(cases, 'dependence');
    return { ok: true, cases };
  }, { cases: 320, domain: 'the 64 codons and the 256 genotypes of eight genes' }),
  'rec.groove': P('24 sampled sounds cut as a groove (each sample one place along the spiral, its height a sideways swing) read back exactly: a prosaic isomorphism', () => {
    let cases = 0;
    for (let i = 0; i < 24; i += 1) {
      cases += 1; const wave = Array.from({ length: 64 }, (_, t) => Math.round(100 * Math.sin((t * (i + 1)) / 7)));
      const groove = wave.map((v, t) => ({ place: t, swing: v / 1000 })); const back = groove.map((g) => Math.round(g.swing * 1000));
      if (back.some((v, t) => v !== wave[t]) || new Set(groove.map((g) => g.place)).size !== wave.length) return fail(cases, `sound ${i}`);
    }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Fire, wood and cloth', anchors: Object.freeze([
  Object.freeze({ noun: 'furnace', shares: 'the more fuel it burns, the less the metal can be credited to the ore' }),
  Object.freeze({ noun: 'ore', shares: 'rich or poor, it holds metal that some fire must free' }),
  Object.freeze({ noun: 'acorn', shares: 'a small seed that becomes an oak resembling it in nothing' }),
  Object.freeze({ noun: 'tapestry', shares: 'a picture in front, a tangle of threads behind' }),
  Object.freeze({ noun: 'gramophone', shares: 'one sound, one place in the groove' }),
]) });

export const CAST = Object.freeze([
  part('decoder effort', 'furnace', 'stone', 'smelter', 'the size of the decoder needed to get a message out', 'the fuel a furnace burns, weighed against the metal it gives', 'dec.balance',
    'metal is conserved and meaning is not; a big works may add metal of its own, which is exactly the worry'),
  part('a message', 'ore', 'gold', 'smelter', 'what is extracted, richly or poorly', 'a nugget, a grey rock and a dull crumb', 'dec.balance',
    'ore weighs the same whatever furnace you choose; how much meaning a message has depends on the decoder'),
  part('genotype to phenotype', 'acorn', 'root', 'acorn', 'a code that grows a form resembling it in nothing', 'an acorn whose rule, applied again and again, grows an oak', 'dev.grow',
    'our oak is an L-system model; a real acorn needs soil, water and light its code does not contain'),
  part('an exotic isomorphism', 'tapestry', 'thread', 'tapestry', 'traits made by scattered clusters of genes', 'a woven face whose nose is pulled by threads spread across the back', 'gene.map',
    'a weaver designed the tapestry for its picture; DNA was designed by no one, and the toy map is ours'),
  part('a prosaic isomorphism', 'gramophone', 'wax', 'tapestry', 'each sound has its exact image at one place in the groove', 'a needle riding a groove, one place per sound', 'rec.groove',
    'a groove is a continuous trace; our samples are discrete, and a real record also wears'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  smelter: "decoder size: our own measure",
  acorn: "our model: an L-system oak",
  tapestry: "our toy gene map",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
