/**
 * Film c07, deep dive 3: "From 2D to 3D: T-junctions, DaVinci stereopsis and surface contours" (plan: coverage/s2.json c07d3,
 * clusters ch04.U, V, W). It branches from the scene "cc-loop".
 *   2d-3d             a T of stone: the horizontal bipole is fed on both poles, the vertical on one, and the stem's boundary
 *                     breaks below the bar; then seesaws of red and green lanterns under tissue: the green partner rises next
 *                     to red and tints the gray disk, until a black ribbon catches the glow
 *   closed-open       panes of glass along the line of sight: the binocular edge etched on one pane, the others cast through
 *                     all; only the closed pane holds the red; allelotropia's midpoint in an inset
 *   surface-contours  a glowing front square prunes copies of its outline on the sheets behind, farther when brighter; the
 *                     derivation of the pruned range line by line; three rectangles separate in depth
 * Every number is computed (js/core/cmrb/boundary.js bipoleAnd, typeTwoGap, endCut, pruneRange; c07-boundary.js closure,
 * fuse) and rounded half up; the parameters are ours, labelled so on screen.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { set, lab, win, at as cam, every } from '../../../episodes/ep01-parts.js';
import * as K from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';
import { floor, slate, curve, FLOOR_Y, phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { chalkBoard } from './c03-kit.js';

const FT = FLOOR_Y + 0.03; // the floor slab's upper face
/** A panel's easel: two posts and a ledge to the floor (c09 kit). */
const stand = (id, pos, size, o = {}) => easel(id, { x: [pos[0] - size[0] / 2, pos[0] + size[0] / 2], y: [pos[1] - size[1] / 2, pos[1] + size[1] / 2], z: pos[2], d: size[2], floorY: FT, ...o });
import { f2, f3, TJ, TISSUE, CLOSED, OPEN, FUSE, PRUNE } from './c07-values.js';

const FUSE_L = '1.0'; const FUSE_R = '0.6'; // the inputs of the worked fusion, as fuse(1.0, 0.6) in ./c07-values.js
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);

export const PLAY = Object.freeze({
  id: 'c07d3',
  title: 'From 2D to 3D: T-junctions, DaVinci stereopsis and surface contours',
  scenes: [
    {
      id: '2d-3d', dur: 36, title: 'A T, and lanterns under tissue',
      beats: [
        { at: 0.4, say: 'At a T-junction the top bar feeds both poles of a horizontal bipole.', concept: 'T-junctions' },
        { at: 5.0, say: `Horizontal: 0.8 + 0.8 = ${f2(TJ.horizontal.sum)}, fires. Vertical, one pole: ${f2(TJ.vertical.sum)}, silent.` },
        { at: 9.8, say: 'The strong horizontal breaks the stem just below the bar: a Type 2 gap.' },
        { at: 14.4, say: 'Feature contours fill the side their boundary faces, ON one way, OFF the other.' },
        { at: 19.0, say: 'Under tissue, a gray disk inside a red ring looks green.' },
        { at: 23.6, say: `Red pressed down across the border; its green partner released to ${f2(TISSUE.yh)}.` },
        { at: 28.4, say: 'Draw a black line on the border: the green lands in the line, lost.' },
        { at: 32.6, say: 'Every line has two sides: lines are thick.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.7, 9.2], [0.0, 0.2, 0], 9), cam(18, [0.4, 0.6, 9.0], [0.2, 0.0, 0], 9), cam(36, [0.0, 0.7, 9.2], [0.0, 0.1, 0], 9)], [[0, [-2.2, 0.4, 0], 3.8], [22, [1.8, 0, 0], 3.8], [32.6, [0, 0.3, 0], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.0, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 0.8, stagger: 0.3, lift: 0.3 }, { at: 28.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our toys: poles capped at 1, tonic 1, inhibition 0.8', up: 0.76 },
    },
    {
      id: 'closed-open', dur: 34, title: 'Panes along the line of sight',
      beats: [
        { at: 0.4, say: 'Only closed boundaries hold a visible surface.', concept: 'closed and open boundaries' },
        { at: 4.8, say: `Closed: border contrast ${f2(CLOSED.contrast)}. One gap: colour flows round, ${f2(OPEN.contrast)}.` },
        { at: 9.6, say: 'DaVinci: a far strip seen by one eye only, yet at its depth.', concept: 'DaVinci stereopsis' },
        { at: 14.6, say: `Fused position halfway: ${FUSE_L} and ${FUSE_R} fuse at ${f2(FUSE.x)}, disparity ${f2(FUSE.d)}.` },
        { at: 19.6, say: 'Edges without disparity are copied to every depth along their line.' },
        { at: 24.2, say: 'With the binocular edge, the outline closes at one depth only.' },
        { at: 29.0, say: 'There the red fills in; on every other pane it runs off.' },
      ],
      camera: phonedAt([cam(1.5, [6.2, 1.6, 6.4], [0.4, 0.1, 0], 9.5), cam(20, [5.4, 1.4, 7.0], [0.4, 0.1, 0], 9.5), cam(34, [4.8, 1.3, 7.4], [0.4, 0.1, 0], 9.5)], [[0, [0.4, 0.2, 0], 5.6], [14.6, [3, 1.7, 0], 2.6], [19.6, [0.4, 0.2, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.6, stagger: 0.3 }, { at: 19.8, dur: 1.6, stagger: 0.3 }, { at: 28.4, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our ring of 24 cells; our midpoint rule', up: 0.86 },
    },
    {
      id: 'surface-contours', dur: 36, title: 'A glowing rim prunes copies',
      beats: [
        { at: 0.4, say: 'Surface contours arise where filled-in colour changes: at closed boundaries.', concept: 'surface contours' },
        { at: 5.0, say: 'Fed back, they strengthen their boundary and prune its copies farther back.' },
        { at: 9.6, say: 'Pruning where S·exp(−d/λ) > θ; divide by S, take logarithms.' },
        { at: 14.4, say: 'Multiply by −λ, which flips the sign: d < λ·ln(S/θ).' },
        { at: 19.0, say: `S = 2 prunes to ${f3(PRUNE.dim)}; S = 4 to ${f3(PRUNE.bright)}, twice as deep.` },
        { at: 24.0, say: 'The brighter square clears more behind it, so it looks closer.' },
        { at: 28.6, say: 'Three rectangles: the front bar closes, its copies go, the back one completes.' },
      ],
      camera: phonedAt([cam(1.5, [6.0, 1.8, 6.0], [0.6, 0.0, -1.0], 10), cam(20, [5.2, 1.4, 7.0], [0.8, 0.0, -0.8], 10), cam(36, [3.0, 1.1, 8.6], [0.4, 0.2, -0.6], 10)], [[0, [0, 0.4, -1], 4.4], [9.6, [-2.9, 1.6, -0.4], 4.4], [19, [1.4, 0, 0], 6.4], [28.6, [0, 0.4, -0.5], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 1.4, stagger: 0.3 }, { at: 28.8, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our pruning: P(d) = S·exp(−d/λ), λ = θ = 1', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 4; on Wikipedia, binocular disparity and stereopsis (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Binocular_disparity',
  note: 'Our own drawings of a T, tissue contrast, DaVinci stereopsis and pruning; no figure of the book is reproduced. The pole caps, the ring of cells, the midpoint rule and the exponential are ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Lamps and kilns',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lantern', shares: 'glows while its partner across the beam sinks' }),
    Object.freeze({ noun: 'kiln', shares: 'heat that fades with distance and melts what it reaches' }),
  ]),
});

export const CAST = Object.freeze([
  part('bipoles at a T-junction', 'lantern', 'glass', '2d-3d',
    'a horizontal bipole fed on both poles at the T\'s top against a vertical one fed on one, then the stem broken', 'lanterns lit on a beam only where two supports reach it',
    'c07d3.t-junction', 'Lanterns emit light; cells only signal, and the gap in the stem is invisible until colour flows through it.'),
  part('opponent filling-in (tissue contrast)', 'seesaw', 'wood', '2d-3d',
    'tonic red and green cells at each place: red inhibited across the border releases its green partner', 'a seesaw with a red and a green lantern, the green swinging up next to bright red',
    'c07d3.tissue', 'Real opponent cells are graded, not seesaws; and the green is a feature contour, not paint on the disk.'),
  part('closed and open boundaries across depths', 'pane', 'glass', 'closed-open',
    'filling-in on a ring of cells: walled on both sides it keeps a border contrast, with one gap it equalizes', 'glass panes along the line of sight, red held only on the pane whose outline closes',
    'c07d3.closed-open', 'Depth planes are representations, not panes; edges are copied along lines of sight, not cast as shadows.'),
  part('pruning by surface contours', 'kiln', 'fire', 'surface-contours',
    'inhibition from a filled-in square\'s surface contours, S·exp(−d/λ), removing copies of its boundary where it exceeds θ', 'a glowing rim whose heat melts copies of its outline on the sheets behind',
    'c07d3.surface-contours', 'No heat flows in the brain; melting is final, pruning is dynamic and lifts when the square goes.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The smallest x in [lo, hi] where the monotone predicate turns true, by bisection (a search, not the closed form). */
const bisect = (pred, lo, hi, iters = 80) => { for (let i = 0; i < iters; i++) { const m = (lo + hi) / 2; if (pred(m)) hi = m; else lo = m; } return hi; };
/** The T-junction's checks for a bar of input `bar`, a stem of `stem` and share k, with poles capped at `bound`. */
function tCheck(bar, stem, k, bound = 1) {
  const and = (L, R) => K.bipoleAnd(L, R, { bound });
  if (!and(bar, bar).fires) return 'the top of the T did not group';
  if (and(stem, 0).fires || and(100, 0).fires) return 'a one-pole bipole fired';
  const h = Math.min(bar, 1);
  const g = K.typeTwoGap({ Jred: stem, Jblack: h, k });
  if (!(g.black > 0)) return 'the bar\'s boundary fell';
  const found = bisect((b) => K.typeTwoGap({ Jred: stem, Jblack: b, k }).red === 0, 0, 10 * stem / k);
  if (Math.abs(found - stem / k) > 1e-9) return `stem breaks from ${found}, not stem/k`;
  if (Math.abs(h - found) > 1e-9 && g.gap !== (h > found)) return 'the break disagrees with the bisected strength';
  return true;
}
/** The lantern seesaw's checks at tonic T and red inhibition i, for a seesaw rule `see({ tonic, inhibition })`. */
function tissueCheck(see, T, i) {
  const e = see({ tonic: T, inhibition: i });
  if (i === 0 && (e.yh !== 0 || e.yv !== 0)) return 'glow at rest';
  if (e.yh > 0 && e.yv > 0) return 'both lanterns lit';
  if (see({ tonic: T, inhibition: i + 0.1 }).yh < e.yh - 1e-12) return 'more red inhibition dimmed green';
  if (e.yh > T + 1e-12) return 'green above its tonic level';
  const line = K.endCutLine({ n: 12, from: 0, to: 5, tonic: T, k: i });
  if (i > 0 && Math.abs(line.yh[6] - e.yh) > 1e-12) return 'the seesaw and the line\'s first empty place disagree';
  return true;
}
/** Where pruning S·e^(−d/λ) − θ crosses zero, by bisection on d (0 when it never exceeds θ). */
const pruneRoot = (S, theta, lambda) => (S <= theta ? 0 : bisect((d) => S * Math.exp(-d / lambda) <= theta, 0, 100 * lambda));

export const PROOFS = Object.freeze({
  'c07d3.t-junction': P('At a T the top bar feeds both poles of the horizontal bipole and the stem one pole of the vertical: for four bar strengths, three stem strengths and three shares (36 cases) the horizontal bipole fires, a one-pole bipole never does (not even at 100), the bar\'s boundary survives the competition, and bisecting on the competitor\'s strength with only the computed w_stem finds the stem breaking at stem/k, so it breaks exactly when the bar\'s capped strength passes that (the film\'s 1.6 fires, 0.8 stays silent, the 0.4 stem breaks under a bar of 1 at k 0.5). Negative control: with uncapped poles a stem of 3 fires the vertical bipole alone, which the check catches.',
    () => {
      const r = every(grid([0.8, 1, 2, 3], [0.3, 0.4, 0.6], [0.4, 0.5, 0.8]), ([bar, stem, k]) => tCheck(bar, stem, k));
      if (r.ok && !(TJ.horizontal.fires && Math.abs(TJ.horizontal.sum - 1.6) < 1e-12 && !TJ.vertical.fires && TJ.gap.gap)) return { ok: false, cases: r.cases, fault: 'the film\'s T' };
      return control(r, () => tCheck(3, 3, 0.5, Infinity) !== true, 'uncapped poles fired the stem\'s bipole');
    }),
  'c07d3.tissue': P('The lantern seesaw under tissue: for four tonic levels and six red inhibitions (24 cases) the seesaw is dark at rest, never lights both lanterns, brightens the green partner as red is pressed harder up to its tonic level and no further, and gives the same green as the two-stage line (endCutLine) at the first empty place past a line end under the same inhibition (the film\'s 0.8). Negative control: a seesaw without the second, perpendicular stage glows green at rest, which the check catches.',
    () => {
      const r = every(grid([0.5, 1, 1.5, 2], [0, 0.2, 0.5, 0.8, 1, 2]), ([T, i]) => tissueCheck(K.endCut, T, i));
      if (r.ok && Math.abs(TISSUE.yh - 0.8) > 1e-12) return { ok: false, cases: r.cases, fault: 'the film\'s green' };
      const oneStage = ({ tonic, inhibition }) => ({ yv: Math.max(tonic - inhibition, 0), yh: tonic });
      return control(r, () => tissueCheck(oneStage, 1, 0) !== true, 'a one-stage seesaw stayed dark at rest');
    }),
  'c07d3.closed-open': P('A pane holds red only if its outline closes: on rings of 12 to 32 cells, a walled region keeps the full border contrast 1 while one gap drops it below 0.15 (colour flows round and the two sides nearly equalize).',
    () => every(grid([12, 16, 20, 24, 32], [3, 5, 8, 10], [0.0005]), ([n, m, D]) => {
      if (m >= n) return true;
      const c = C.closure({ closed: true, n, m, D }); const o = C.closure({ closed: false, n, m, D });
      if (Math.abs(c.contrast - 1) > 1e-9) return `closed ${c.contrast}`;
      if (!(o.contrast < 0.15 && o.contrast > 0)) return `open ${o.contrast}`;
      return true;
    })),
  'c07d3.surface-contours': P('The rim melts copies out to where S e^(−d/λ) falls to θ: for five strengths, three λ and two θ (30 cases) the zero of S e^(−d/λ) − θ found by bisection on d equals pruneRange\'s λ ln(S/θ), a copy at 0.9 of that depth is pruned and one at 1.1 is not, squaring S doubles the depth when θ = 1, and a dimmer rim (S ≤ θ) prunes nothing; the film\'s S = 2 and S = 4 prune to 0.693 and 1.386, twice as deep. Negative control: a range written with log base 10 misses the bisected zero, which the check catches.',
    () => {
      const check = (range, S, lambda, theta) => {
        const r = range({ S, theta, lambda }); const z = pruneRoot(S, theta, lambda);
        if (Math.abs(r - z) > 1e-9 * (1 + z)) return `range ${r}, zero of the pruning at ${z}`;
        if (S <= theta) return r === 0 ? true : 'a dim rim pruned';
        if (!(S * Math.exp(-(0.9 * r) / lambda) > theta) || S * Math.exp(-(1.1 * r) / lambda) > theta) return 'pruning on the wrong side of the range';
        if (theta === 1 && Math.abs(range({ S: S * S, theta, lambda }) - 2 * r) > 1e-9) return 'not doubled';
        return true;
      };
      const r = every(grid([0.5, 1, 2, 3, 4], [0.5, 1, 2], [0.5, 1]), ([S, lambda, theta]) => check(K.pruneRange, S, lambda, theta));
      if (r.ok && !(Math.abs(PRUNE.dim - pruneRoot(2, 1, 1)) < 1e-9 && Math.abs(PRUNE.bright - 2 * PRUNE.dim) < 1e-12)) return { ok: false, cases: r.cases, fault: 'the film\'s ranges' };
      return control(r, () => check(({ S, theta, lambda }) => Math.max(0, lambda * Math.log10(S / theta)), 3, 1, 1) !== true, 'a base-10 range');
    }),
});


// =============================================== 2d-3d =====================================================================
const TX = -2.2; const TY = 1.2;
const DISK = [1.8, 0.3, 0]; const RIM = 1.15;
const ringPath = (c, r, n = 40) => Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2] + 0.1]; });
const LANTERNS = [-0.9, -0.3, 0.3, 0.9]; // a row under the disk: positions across its left border (x from the border)
const seesaw = (id, x, y, tilt, from, to) => {
  const a = [x - 0.24 * Math.cos(tilt), y + 0.24 * Math.sin(tilt), 0.3]; const b = [x + 0.24 * Math.cos(tilt), y - 0.24 * Math.sin(tilt), 0.3];
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, FT, 0.3], b: [x, y - 0.02, 0.3], thick: 0.03, g: 10, from, to },
    { id: `${id}-pl`, kind: 'bar', material: 'wood', channel: 2, a, b, thick: 0.03, g: 16, from, to },
    { id: `${id}-r`, kind: 'spheres', material: 'glass', channel: 3, tint: '#e0453c', radius: 0.1, points: [[a[0], a[1] + 0.12, a[2]]], g: 12, from, to },
    { id: `${id}-g`, kind: 'spheres', material: 'glass', channel: 3, tint: '#5fd06a', radius: 0.1, points: [[b[0], b[1] + 0.12, b[2]]], g: 12, from, to },
  ];
};

const tSet = set('tj', (l) => {
  const green = win(l, 24.0, 25.6) * (1 - win(l, 29.0, 30.4));
  const out = [
    floor('tj-floor'),
    // the T is chalked on one board, the disk under its tissue on another
    ...chalkBoard('tj-boardT', [TX, 0.15, -0.12], [3.2, 2.9]),
    ...chalkBoard('tj-boardD', [DISK[0], DISK[1], -0.12], [2.8, 2.8], { from: 2 }),
    { id: 'tj-top', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d2c6', a: [TX - 1.4, TY, 0], b: [TX + 1.4, TY, 0], thick: 0.07, g: 40 },
    { id: 'tj-stem0', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d2c6', a: [TX, TY - 0.07, 0], b: [TX, TY - 2.4, 0], thick: 0.06, g: 40, to: 1 },
    { id: 'tj-stem1', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d2c6', a: [TX, TY - 0.45, 0], b: [TX, TY - 2.4, 0], thick: 0.06, g: 40, from: 1 },
    { id: 'tj-hpoles', kind: 'tubes', material: 'thread', channel: 2, paths: [[[TX - 1.1, TY + 0.25, 0.1], [TX, TY + 0.25, 0.1]], [[TX, TY + 0.25, 0.1], [TX + 1.1, TY + 0.25, 0.1]]], thick: 0.025, straight: true, g: 60 },
    { id: 'tj-vpole', kind: 'tubes', material: 'iron', channel: 2, paths: [[[TX + 0.3, TY + 0.9, 0.1], [TX + 0.3, TY - 1.2, 0.1]]], thick: 0.015, straight: true, g: 40 },
    { id: 'tj-lamps', kind: 'spheres', material: 'glass', channel: 3, tint: '#ffd36b', radius: 0.07, points: [[TX - 1.1, TY + 0.25, 0.1], [TX + 1.1, TY + 0.25, 0.1]], g: 30 },
    // tissue contrast (from shot 2): the red ring, the gray disk, the tissue, the lantern seesaws
    { id: 'tj-disk', kind: 'disc', material: 'stone', channel: 1, tint: green > 0.5 ? '#6fb070' : '#8c8c8c', pos: DISK, radius: RIM - 0.25, thick: 0.05, g: 120, from: 2, delay: 0.1 },
    { id: 'tj-ring', kind: 'band', material: 'glass', channel: 1, tint: '#d8443c', path: ringPath(DISK, RIM), width: 0.4, closed: true, g: 120, from: 2, delay: 0.1 },
    { id: 'tj-tissue', kind: 'slab', material: 'glass', channel: 3, pos: [DISK[0], DISK[1], 0.13], size: [2.7, 2.7, 0.02], g: 60, from: 2, alpha: 0.35 },
    { id: 'tj-ribbon', kind: 'band', material: 'iron', channel: 2, tint: '#141416', path: ringPath(DISK, RIM - 0.22).map((p) => [p[0], p[1], p[2] + 0.05]), width: 0.06, closed: true, g: 80, from: 3 },
  ];
  LANTERNS.forEach((x, i) => { const near = i === 2; out.push(...seesaw(`tj-s${i}`, DISK[0] - 1.0 + x * 0.9, -1.55, near ? 0.35 * green + 0 : 0, 2)); });
  return out;
}, (l, end) => [
  lab('h', `horizontal bipole: ${f2(TJ.horizontal.sum)} > 1.5`, [TX, TY + 0.6, 0.2], { tone: 'thread', size: 'xs', alpha: win(l, 5.2, 5.8, 18.6, 19.0) }),
  lab('v', `vertical: ${f2(TJ.vertical.sum)}, one pole`, [TX + 1.2, TY - 0.6, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 5.6, 6.2, 18.6, 19.0) }),
  lab('gap', 'the stem\'s boundary breaks here', [TX - 1.3, TY - 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 10.6, 11.2, 18.6, 19.0) }),
  lab('onoff', 'aligned boundary: ON fills one side, OFF the other; misaligned ridges cancel', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 18.6, 19.0) }),
  lab('g', `green partner: ${f2(TISSUE.yh)} · red: ${f2(TISSUE.yv)}`, [DISK[0], -1.0, 0.5], { tone: 'thread', size: 'xs', alpha: win(l, 24.0, 24.6, 28.2, 28.6) }),
  lab('rib', 'black line: two boundaries; the green stays inside it', [DISK[0], 1.75, 0.5], { tone: 'light', size: 'xs', alpha: end(29.4) }),
  lab('brk', 'cells signal, they do not glow; seesaws stand for graded opponents', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(33.0) }),
]);

// =============================================== closed / open =============================================================
const PANES = [-1.8, -0.9, 0, 0.9, 1.8]; // z of each pane (depth planes); the binocular edge on pane index 2
const ETCHED = 2; const PW = 1.0; const PH = 0.8; const PCY = 0.2;
const outline = (z, closed) => { const x0 = -PW; const x1 = PW; const y0 = PCY - PH; const y1 = PCY + PH; return closed ? [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]] : [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]]; };

const paneSet = set('pn', (l) => {
  const out = [floor('pn-floor')];
  PANES.forEach((z, i) => {
    out.push({ id: `pn-pane${i}`, kind: 'slab', material: 'glass', channel: 3, pos: [0, PCY, z], size: [2.8, 2.2, 0.03], g: 70, k: 0.35 });
    out.push(...stand(`pn-ez${i}`, [0, PCY, z], [2.8, 2.2, 0.03]));
    out.push({ id: `pn-cast${i}`, kind: 'tubes', material: 'chalk', channel: 2, paths: [outline(z + 0.03, false)], thick: 0.018, straight: true, g: 40, from: 2 });
  });
  out.push({ id: 'pn-etch', kind: 'bar', material: 'gold', channel: 2, a: [-PW, PCY - PH, PANES[ETCHED] + 0.04], b: [-PW, PCY + PH, PANES[ETCHED] + 0.04], thick: 0.03, g: 30, from: 2 });
  out.push({ id: 'pn-red', kind: 'slab', material: 'wax', channel: 3, tint: '#d8382f', pos: [0, PCY, PANES[ETCHED] + 0.02], size: [2 * PW - 0.06, 2 * PH - 0.06, 0.02], g: 80, from: 3 });
  out.push({ id: 'pn-drips', kind: 'spheres', material: 'water', channel: 3, tint: '#e0453c', radius: 0.05, points: PANES.filter((_, i) => i !== ETCHED).flatMap((z) => [[-0.6, PCY - PH - 0.4 - 0.3 * (l % 1), z], [0.3, PCY - PH - 0.6, z]]), g: 40, from: 3, float: 'drops of red falling from the panes that hold no outline' });
  // the fused-position inset, chalked on a small board: left-eye and right-eye marks and their midpoint
  out.push(...chalkBoard('pn-inset', [3.0, 1.78, -0.08], [1.3, 0.62], { from: 1 }));
  out.push({ id: 'pn-fuse', kind: 'spheres', material: 'glass', channel: 2, radius: 0.06, points: [[2.4 + FUSE.x + 0.2, 1.9, 0], [2.4 + 1.0, 1.9, 0], [2.4 + 0.6, 1.9, 0]].slice(1), g: 20, from: 1 });
  out.push({ id: 'pn-fused', kind: 'spheres', material: 'gold', channel: 2, radius: 0.08, points: [[2.4 + FUSE.x, 1.65, 0]], g: 20, from: 1 });
  return out;
}, (l, end) => [
  lab('cl', `closed outline: contrast ${f2(CLOSED.contrast)}`, [-2.4, 1.6, 0], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 9.2, 9.6) }),
  lab('op', `one gap: ${f2(OPEN.contrast)}, nothing for the output to read`, [-2.4, 1.25, 0], { tone: 'ember', size: 'xs', alpha: win(l, 5.6, 6.2, 9.2, 9.6) }),
  lab('dv', 'nearer wall hides a strip of the far wall from the right eye', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 10.2, 10.8, 14.2, 14.6) }),
  lab('fx', `left eye 1.0, right eye 0.6 → fused ${f2(FUSE.x)}, d ${f2(FUSE.d)}`, [3.4, 2.2, 0], { tone: 'gold', size: 'xs', alpha: win(l, 14.8, 15.4, 19.2, 19.6) }),
  lab('et', 'binocular edge: one depth only', [-PW - 0.4, PCY + PH + 0.3, PANES[ETCHED]], { tone: 'gold', size: 'xs', alpha: end(20.4) }),
  lab('ca', 'edges with no disparity: copied to every pane', [1.6, PCY - PH - 0.4, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 20.8, 21.4, 28.6, 29.0) }),
  lab('yw', 'Yazdanbakhsh and Watanabe (2004) support this', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(29.6) }),
]);

// =============================================== surface contours ==========================================================
const SHEETS = [0, -0.5, -1.0, -1.5, -2.0]; const SQ = 0.7; const SCY = 0.4;
const square = (z, s = SQ) => [[-s, SCY - s, z], [s, SCY - s, z], [s, SCY + s, z], [-s, SCY + s, z], [-s, SCY - s, z]];
const prunedAt = (S) => SHEETS.map((z, i) => i > 0 && -z < K.pruneRange({ S, theta: 1, lambda: 1 }));
const PG = [2.3, -0.75, 0.4]; const PGW = 2.0; const PGH = 0.36; // P(d) plot, d 0..2, P 0..4
const pmap = (d, p) => [PG[0] + (d / 2) * PGW, PG[1] + p * PGH, PG[2]];

const sheetSet = set('sc', () => {
  const out = [floor('sc-floor')];
  SHEETS.forEach((z, i) => out.push({ id: `sc-sheet${i}`, kind: 'slab', material: 'glass', channel: 3, pos: [0, SCY, z], size: [2.0, 2.0, 0.025], g: 60, k: 0.3, to: 3 }, ...stand(`sc-ez${i}`, [0, SCY, z], [2.0, 2.0, 0.025], { to: 3 })));
  [[2, 1, 2], [4, 2, 3]].forEach(([S, from, to]) => {
    const p = prunedAt(S);
    const kept = SHEETS.map((z, i) => (i === 0 || p[i] ? null : square(z + 0.02))).filter(Boolean);
    if (kept.length) out.push({ id: `sc-keep${S}`, kind: 'tubes', material: 'chalk', channel: 2, paths: kept, thick: 0.02, straight: true, g: 80, from, to });
    out.push({ id: `sc-melt${S}`, kind: 'cloud', material: 'ember', body: false, g: 220, k: 1, from, to, points: (j) => { const ks = SHEETS.map((z, i) => (p[i] ? z : null)).filter((z) => z !== null); const z = ks[j % ks.length]; const u = (j * 0.618034) % 1; const side = Math.floor(u * 4); const v = (u * 4) % 1; const e = [[-SQ + 2 * SQ * v, SCY - SQ], [SQ, SCY - SQ + 2 * SQ * v], [SQ - 2 * SQ * v, SCY + SQ], [-SQ, SCY + SQ - 2 * SQ * v]][side]; return [e[0], e[1] - 0.15 * ((j * 0.7548777) % 1), z]; } });
  });
  out.push({ id: 'sc-front', kind: 'slab', material: 'gold', channel: 3, pos: [0, SCY, 0.03], size: [2 * SQ, 2 * SQ, 0.02], g: 80, to: 3 });
  out.push({ id: 'sc-rim', kind: 'cloud', material: 'fire', body: false, g: 360, k: 1.2, to: 3, points: (j) => { const u = (j * 0.618034) % 1; const side = Math.floor(u * 4); const v = (u * 4) % 1; const e = [[-SQ + 2 * SQ * v, SCY - SQ], [SQ, SCY - SQ + 2 * SQ * v], [SQ - 2 * SQ * v, SCY + SQ], [-SQ, SCY + SQ - 2 * SQ * v]][side]; return [e[0], e[1], 0.06]; } });
  out.push(...chalkBoard('sc-board', [PG[0] + PGW / 2, PG[1] + 0.72, PG[2] - 0.08], [2.5, 1.9], { from: 2, to: 3 }));
  out.push({ id: 'sc-axes', kind: 'tubes', material: 'iron', channel: 1, paths: [[pmap(0, 0), pmap(2, 0)], [pmap(0, 0), pmap(0, 4.2)]], thick: 0.014, straight: true, g: 40, from: 2, to: 3 });
  out.push(curve('sc-p2', (d) => 2 * Math.exp(-d), { x0: 0, x1: 2, n: 30, map: pmap, material: 'chalk', from: 2, to: 3 }));
  out.push(curve('sc-p4', (d) => 4 * Math.exp(-d), { x0: 0, x1: 2, n: 30, map: pmap, material: 'brass', thick: 0.03, from: 2, to: 3 }));
  out.push({ id: 'sc-theta', kind: 'bar', material: 'rust', channel: 2, a: pmap(0, 1), b: pmap(2, 1), thick: 0.012, g: 20, from: 2, to: 3 });
  out.push(...slate('sc-slate', [-2.9, 1.65, -0.4], [
    { text: 'S·exp(−d/λ) > θ', from: 1 },
    { text: 'exp(−d/λ) > θ/S', from: 1 },
    { text: '−d/λ > ln(θ/S)', from: 1 },
    { text: 'd < λ·ln(S/θ)', from: 1 },
  ], { h: 0.2, from: 1, to: 3 }));
  // three rectangles (shot 3): the front bar closed and seen, the vertical bar completed behind it, its middle unseen
  out.push(...stand('sc-barez', [0, SCY, 0.1], [3.0, 0.7, 0.04], { from: 3 }), ...chalkBoard('sc-vboard', [0, SCY, -0.97], [1.6, 2.6], { from: 3 }));
  out.push({ id: 'sc-bar', kind: 'slab', material: 'glass', channel: 3, tint: '#f2d9a0', pos: [0, SCY, 0.1], size: [3.0, 0.7, 0.04], g: 80, from: 3 });
  out.push({ id: 'sc-vert', kind: 'tubes', material: 'chalk', channel: 2, paths: [[[-0.45, SCY + 1.2, -0.9], [-0.45, SCY + 0.38, -0.9]], [[0.45, SCY + 1.2, -0.9], [0.45, SCY + 0.38, -0.9]], [[-0.45, SCY - 0.38, -0.9], [-0.45, SCY - 1.2, -0.9]], [[0.45, SCY - 0.38, -0.9], [0.45, SCY - 1.2, -0.9]]], thick: 0.025, straight: true, g: 80, from: 3 });
  out.push({ id: 'sc-amodal', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-0.45, SCY + 0.38, -0.9], [-0.45, SCY - 0.38, -0.9]], [[0.45, SCY + 0.38, -0.9], [0.45, SCY - 0.38, -0.9]]], thick: 0.01, straight: true, g: 40, from: 3 });
  return out;
}, (l, end) => [
  lab('s2', `S = 2: copies within ${f3(PRUNE.dim)} melt`, [0, SCY + 1.15, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 10.2, 10.8, 18.8, 19.2) }),
  lab('s4', `S = 4: within ${f3(PRUNE.bright)}`, [0, SCY + 1.15, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 19.6, 20.2, 28.4, 28.8) }),
  lab('cross', `crossings of θ = 1: ${f3(PRUNE.dim)} and ${f3(PRUNE.bright)}`, [PG[0] + PGW / 2, PG[1] - 0.3, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 19.8, 20.4, 28.4, 28.8) }),
  lab('cl', 'nearer surfaces prune farther copies, not the reverse', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.6) }),
  lab('vb', 'behind: the vertical rectangle completes; its middle stays unseen', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: end(29.4) }),
  lab('brk', 'melting is final; pruning is dynamic', [0, -1.75, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 24.4, 25.0, 28.2, 28.6) }),
]);

const SETS = Object.freeze({ '2d-3d': tSet, 'closed-open': paneSet, 'surface-contours': sheetSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
