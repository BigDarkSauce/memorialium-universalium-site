/**
 * Film c21, deep dive 2: "GRIDSmap, hexagons beat squares, and development" (plan: coverage/s6.json c21d2, clusters ch16.I,
 * ch16.K, ch16.L). It branches from the scene "ring-track".
 *   gridsmap-hexagonal  iron grates at three angles over a sand tray: where coincidence maps peak (ch16.I.1-I.3)
 *   most-frequent       a measuring chain on a straight run, then two- and three-spout cisterns in the rain: 50 < 69 (ch16.K.1-K.3)
 *   grid-cells          a nest in the corner of an arena: why grid cells at all, development in pups (ch16.L.1-L.3)
 * Every number is computed by js/core/cmrb (grid.gridMap, gridScore, coactivationEnergy, runCoincidences, lcm; c21-space.mapPeaks).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, txt, FLOOR_Y, boardUp as board, rod, FT, phonedPlay, cam, clamp01, cloud, ground, onFloor, fence, nodes, honeycomb } from './c21-kit.js';
import * as V from './c21-values.js';
import { PROOFS as ALL } from './c21-rigor.js';
import { shots } from './c21-play.js';

const { f0, f1, f2 } = V;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
const PHONE = {
  'gridsmap-hexagonal': { O: [[-1.5, -0.9, -2.8], 5.85], S: [[1.5, -0.9, -2.8], 5.85], plan: ['o', 'o', 'o', 's', 's', 's'] },
  'most-frequent': { O: [[0, -1.2, 0.4], 5.8], S: [[0, -0.9, -2.8], 4.9], plan: ['o', 'o', 'o', 's', 's', 's'] },
  'grid-cells': { O: [[-1.4, -1.0, -0.6], 5.2], S: [[3.6, -0.5, -2.2], 4.0], plan: ['o', 'o', 's', 's', 's', 's'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c21d2',
  title: 'GRIDSmap, hexagons beat squares, development',
  scenes: [
    {
      id: 'gridsmap-hexagonal', dur: 26, title: 'Gravel through angled grates',
      beats: [
        { at: 0.4, say: 'GRIDSmap: real rat paths become velocities, then stripe activities, feeding one map.' },
        { at: 4.6, say: 'Map cells win where the most stripe cells fire together.' },
        { at: 8.8, say: `Our coincidence maps: 0/60/120° gridness ${f2(V.SCORE_HEX)}; 0/45/90° only ${f2(V.SCORE_45)}.` },
        { at: 13.0, say: 'The book: stripes 7, 10, 15 or 20° apart, even random, still give hexagons.' },
        { at: 17.2, say: 'Interference needs exactly three oscillators at 60°; at 45° it draws rectangles.' },
        { at: 21.4, say: 'Competition picks the hexagonal meetings out of whatever directions arrive.' },
      ],
      camera: [cam(0, [0.0, 4.4, 7.6], [0, -1.0, -0.6], 10.5), cam(13, [0.3, 4.2, 7.4], [0.2, -1.0, -0.6], 10.5), cam(26, [0.0, 4.4, 7.8], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'our coincidence maps: fixed families, not the learned SOM', right: -0.65, up: 0.86 },
    },
    {
      id: 'most-frequent', dur: 28, title: 'Two spouts or three',
      beats: [
        { at: 0.4, say: 'On a straight run along x, a 0/90° pair meets every s.' },
        { at: 4.6, say: 'A 0/60/120° triplet needs x/2 a multiple of s: every 2s.' },
        { at: 8.8, say: 'Pairs meet more often; but real paths run straight only 0.88 cm.' },
        { at: 13.0, say: `In the 100 cm box: ${V.ENERGY.square} square meetings, ${V.ENERGY.hex} triple ones.` },
        { at: 17.2, say: `Inputs: ${V.ENERGY.square} × 2 = ${V.ENERGY.energySquare} against ${V.ENERGY.hex} × 3 = ${V.ENERGY.energyHex}.` },
        { at: 21.4, say: `Closed box: ${V.ENERGY_CLOSED.energySquare} against ${V.ENERGY_CLOSED.energyHex}. The hexagon still wins.` },
      ],
      camera: [cam(1.6, [0.0, 4.4, 7.6], [0, -1.0, -0.6], 10.5), cam(14, [0.3, 4.2, 7.4], [0.2, -1.0, -0.6], 10.5), cam(28, [0.0, 4.4, 7.8], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'box [0, 100) cm, stripe spacing 20 cm, as the book counts', up: 0.86 },
    },
    {
      id: 'grid-cells', dur: 26, title: 'Leaving the nest',
      beats: [
        { at: 0.4, say: 'Some place cells appear in pups before grid cells develop.' },
        { at: 4.6, say: 'Near the nest, vision and stripe inputs are enough to localize.' },
        { at: 8.8, say: 'At about two and a half weeks pups explore, and grids sharpen fast.' },
        { at: 13.0, say: `Stripes alone reach an LCM of ${V.STRIPE_LCM} cm; grids reach a town.` },
        { at: 17.2, say: 'Head direction cells are adultlike already; grid score rises, spacing stays flat.' },
        { at: 21.4, say: 'Open: fast gamma for nest place cells, slower gamma later? A prediction.' },
      ],
      camera: [cam(1.6, [0.0, 4.0, 7.8], [0, -1.0, -0.6], 10.5), cam(13, [0.3, 3.8, 7.6], [0.2, -1.0, -0.6], 10.5), cam(26, [0.0, 4.0, 8.0], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'our arena and nest; the ages and findings are the book\'s', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, grid cell (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Grid_cell',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The counts 25, 23, 50, 69 are the book\'s, recomputed; the coincidence maps are ours, computed by js/core/cmrb (grid, c21-space).',
});

export const ANCHORS = G('Sieves, cisterns and nests', A('sieve', 'grates whose bars cross where the gravel can fall'), A('gravel', 'stones that pile where the openings line up'), A('cistern', 'a tank filled by as many spouts as meet over it'), A('measuring chain', 'links counted along a straight run'), A('nest', 'the small home pups stay in before they explore'));

export const CAST = Object.freeze([
  part('stripe families feeding a map', 'sieve', 'iron', 'gridsmap-hexagonal', 'stripe families at several directions whose coincidences decide where map cells win', 'iron grates at different angles over a tray, gravel falling where openings line up',
    'c21d2.gridsmap-hexagonal', 'Gravel falls at once; the map learns over trials, and competition, not gravity, picks the winners.'),
  part('coincidence energy', 'cistern', 'water', 'most-frequent', 'meetings of stripe families weighted by how many inputs they bring', 'cisterns filled by two or three spouts in the same rain',
    'c21d2.most-frequent', 'Rain falls evenly; a rat\'s path is uneven, so the real count is an average over the trajectory.'),
  part('meetings along a straight run', 'measuring chain', 'iron', 'most-frequent', 'pair meetings every s and triplet meetings every 2s along a straight run', 'a measuring chain laid along the run, its links counted',
    'c21d2.straight-run', 'A chain is straight; real runs average under a centimetre before turning.'),
  part('place cells before grids', 'nest', 'root', 'grid-cells', 'place cells near the nest, grid-driven place cells over the whole arena later', 'a nest of twigs in the corner of a large arena',
    'c21d2.grid-cells', 'Rats develop in days; the gamma ordering is a prediction, not data.'),
]);
export const PROOFS = ALL;

// ---- gridsmap-hexagonal ----------------------------------------------------------------------------------------------------
const GA = { c: [-2.7, -0.6], w: 0.046 }; const GB = { c: [2.7, -0.6], w: 0.046 };
const grates = set('gs', (l) => {
  const out = [ground('gs-floor', { tint: '#5c4f3e' })];
  [0, 60, 120].forEach((d, i) => out.push(...fence(`gs-a${i}`, { thetaDeg: d, s: V.S1, box: GA, mat: 'iron', thick: 0.022, posts: false })));
  [0, 45, 90].forEach((d, i) => out.push(...fence(`gs-b${i}`, { thetaDeg: d, s: V.S1, box: GB, mat: 'iron', thick: 0.022, posts: false, from: 1 })));
  out.push({ id: 'gs-pour', ...cloud('sand', [0, FLOOR_Y + 2.2, -0.6], [3.6, 0.6, 1.2], { g: 260, to: 2 }) });
  out.push({ id: 'gs-pa', kind: 'spheres', material: 'stone', channel: 3, tint: '#d8d0c0', radius: 0.11, points: V.PEAK_HEX.map((p) => onFloor(p, { ...GA, lift: 0.08 })), g: 120, from: 2 });
  out.push({ id: 'gs-pb', kind: 'spheres', material: 'stone', channel: 3, tint: '#a89c88', radius: 0.11, points: V.PEAK_45.map((p) => onFloor(p, { ...GB, lift: 0.08 })), g: 120, from: 2 });
  out.push({ id: 'gs-ta', ...txt(`0/60/120°: gridness ${f2(V.SCORE_HEX)}`, [GA.c[0] - 0.25, FLOOR_Y + 0.4, GA.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 2 }) });
  out.push({ id: 'gs-tb', ...txt(`0/45/90°: gridness ${f2(V.SCORE_45)}`, [GB.c[0] + 0.25, FLOOR_Y + 0.4, GB.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 2 }) });
  // a narrow slate between the two sieves, so a phone can frame it with either one
  out.push(...board('gs-sl', [0, 0.1, -3.7], [
    'map cells: largest', 'total input wins',
    'trials: regular by', 'about trial 3',
    'stripe steps 7,', '10, 15, 20°,', 'random: hexagons',
    'the 0/90 pair', 'alone: gridness', f2(V.SCORE_SQ),
  ], { h: 0.19, froms: [1, 1, 3, 3, 3, 3, 3, 4, 4, 4], from: 1 }));
  return out;
}, (l, end) => [
  lab('peak', 'stones pile where the most grates line up', [0, 0.2, 1.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('brk', 'gravel falls at once; the map learns over trials, by competition', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- most-frequent ----------------------------------------------------------------------------------------------------------
const CA = { c: [-2.7, -0.9], w: 0.042 }; const CB = { c: [2.7, -0.9], w: 0.042 };
const RUN_Z = 2.0; const RX = (x) => -4.5 + x * 0.042;
const cisterns = set('mf', (l) => {
  const out = [ground('mf-floor', { tint: '#4a4440' })];
  // the straight run and its measuring chain (first two beats)
  if (l < 13.0) {
    out.push({ id: 'mf-chain', kind: 'tubes', material: 'iron', channel: 1, paths: [[[RX(0), FLOOR_Y + 0.06, RUN_Z], [RX(200), FLOOR_Y + 0.06, RUN_Z]]], thick: 0.03, g: 80, straight: true, to: 3 });
    out.push({ id: 'mf-links', kind: 'spheres', material: 'brass', channel: 1, radius: 0.04, points: Array.from({ length: 41 }, (_, i) => [RX(i * 5), FLOOR_Y + 0.08, RUN_Z]), g: 60, to: 3 });
    out.push(...nodes('mf-pair', V.RUN.pair.map((x) => [x, 0]), { box: { c: [RX(0) + 50 * 0.042, RUN_Z - 50 * 0.042], w: 0.042 }, radius: 0.1, mat: 'gold', lift: 0.06, to: 3 }));
    out.push({ id: 'mf-trip', kind: 'spheres', material: 'stone', channel: 3, tint: '#d8d0c0', radius: 0.13, points: V.RUN.triplet.map((x) => [RX(x), FLOOR_Y + 0.25, RUN_Z]), g: 60, from: 1, to: 3 });
    out.push({ id: 'mf-rt', ...txt(`pair: ${V.RUN.pair.length} meetings in 200 cm · triplet: ${V.RUN.triplet.length}`, [0, FLOOR_Y + 0.5, RUN_Z], { h: 0.18, ink: 'gold', from: 1, to: 3 }) });
  }
  if (l >= 13.0) {
    out.push(...V.SQ1.map(([x, y], i) => ({ id: `mf-sq${i}`, kind: 'water', material: 'water', channel: 2, pos: onFloor([x, y], { ...CA, lift: 0.04 }), radius: 0.16, ripples: 1, g: 14, from: 3 })));
    out.push(...V.HEX1.map(([x, y], i) => ({ id: `mf-hx${i}`, kind: 'water', material: 'water', channel: 2, pos: onFloor([x, y], { ...CB, lift: 0.04 }), radius: 0.2, ripples: 1, g: 14, from: 3 })));
    out.push(...honeycomb('mf-hc', V.HEX1, V.HS1, { box: CB, from: 4, alpha: 0.6 }));
    out.push({ id: 'mf-rain', ...cloud('ash', [0, FLOOR_Y + 2.4, -0.9], [5.2, 0.8, 1.6], { g: 200, from: 3 }) });
    out.push({ id: 'mf-ga', ...txt(`${V.ENERGY.square} × 2 = ${V.ENERGY.energySquare}`, [-1.6, FLOOR_Y + 0.4, CA.c[1] - 2.5], { h: 0.22, ink: 'gold', from: 4 }) });
    out.push({ id: 'mf-gb', ...txt(`${V.ENERGY.hex} × 3 = ${V.ENERGY.energyHex}`, [1.6, FLOOR_Y + 0.4, CB.c[1] - 2.5], { h: 0.22, ink: 'gold', from: 4 }) });
  }
  out.push(...board('mf-sl', [0, -0.35, -3.7], [
    'triplet rows at x = 0:',
    `y = ${V.HEX_ROWS_EVEN.map(f1).join(', ')}`,
    `at x = 20: y = ${V.HEX_ROWS_ODD.map(f1).join(', ')}`,
    '5 + 4 + 5 + 4 + 5 = 23 triple meetings',
    'closed box [0, 100]:',
    `${V.ENERGY_CLOSED.square} · 2 = ${V.ENERGY_CLOSED.energySquare} < ${V.ENERGY_CLOSED.hex} · 3 = ${V.ENERGY_CLOSED.energyHex}`,
  ], { h: 0.17, froms: [3, 3, 3, 3, 5, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('pair', 'gold: the pair meets every 20 cm', [0, -0.6, 2.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('trip', 'stone: the triplet every 40 cm', [0, -0.6, 2.6], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.4, 13.0) }),
  lab('brk', 'rain falls evenly; a rat\'s path does not, so the count is an average over its path', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- grid-cells ---------------------------------------------------------------------------------------------------------------
const AB = { c: [-1.2, -0.6], w: 0.05 };
const NEAR = [[12, 14], [26, 8], [8, 30], [22, 26]];
const FAR = [[55, 20], [80, 40], [40, 60], [70, 78], [20, 85], [90, 90], [60, 45]];
const pups = set('gc', (l) => {
  const out = [ground('gc-floor', { tint: '#4f4536' })];
  out.push({ id: 'gc-wall', kind: 'tubes', material: 'wood', channel: 1, paths: [[onFloor([0, 0], AB), onFloor([100, 0], AB), onFloor([100, 100], AB), onFloor([0, 100], AB), onFloor([0, 0], AB)].map((p) => [p[0], p[1] + 0.15, p[2]])], thick: 0.05, g: 120, straight: true });
  const nest = onFloor([10, 10], AB);
  out.push({ id: 'gc-nest', kind: 'tubes', material: 'root', channel: 1, paths: Array.from({ length: 9 }, (_, k) => { const a = (k * Math.PI) / 9; return [[nest[0] - 0.45 * Math.cos(a), FLOOR_Y + 0.1, nest[2] - 0.45 * Math.sin(a) * 0.6], [nest[0] + 0.45 * Math.cos(a), FLOOR_Y + 0.18, nest[2] + 0.45 * Math.sin(a) * 0.6]]; }), thick: 0.035, g: 90 });
  out.push(...nodes('gc-near', NEAR, { box: AB, radius: 0.22, mat: 'gold', from: 1 }));
  out.push(...honeycomb('gc-hc', V.HEX1, V.HS1, { box: AB, from: 2, alpha: clamp01((l - 8.8) / 4) }));
  out.push(...nodes('gc-far', FAR, { box: AB, radius: 0.26, mat: 'gold', from: 3 }));
  out.push(...board('gc-sl', [3.6, 0.1, -2.9], [
    'pups stay by the nest ~2.5 weeks',
    'then explore; grids sharpen fast',
    `stripes alone: LCM(20, 35) = ${V.STRIPE_LCM} cm`,
    `grids 41, 53, 59: ${V.thousands(V.PP.cm)} cm`,
    'grid score rises; spacing flat',
    'gamma: fast early, slow later?',
  ], { h: 0.15, froms: [1, 2, 3, 3, 4, 5], from: 1 }));
  return out;
}, (l, end) => [
  lab('near', 'early place fields near the nest', [-1.6, 0.0, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.8) }),
  lab('brk', 'rats develop in days; the gamma ordering is a prediction, not data', [3.6, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'gridsmap-hexagonal': grates, 'most-frequent': cisterns, 'grid-cells': pups }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { f0 };
