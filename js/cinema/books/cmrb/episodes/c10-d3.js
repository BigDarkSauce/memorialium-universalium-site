/**
 * Film c10, deep dive 3: "Saccades, remapping and invariance" (plan: coverage/s3.json c10d3, clusters ch06.K, M, N and O). It
 * branches from the scene "two-towers".
 *   surface-contours      water filling a walled pool laps at closed walls only (filling-in and its contour) (ch06.K)
 *   exploring-object      candles at the corners, tallest where the outline turns most, snuffed after each visit (ch06.M)
 *   predictive-remapping  a map pinned to the table while a lens jumps; the pin moves before the jump (ch06.N)
 *   partscan-view         lanterns that burn on after the match goes out: pARTSCAN's integrators (ch06.O)
 * Every number is computed (js/core/cmrb/attention.js, filling.js via c10-seeing.js) and rounded half up; the toys are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { contourSalience, saccadeSequence, remap, gainField, artscan } from '../../../../core/cmrb/attention.js';
import { surfaceContour } from '../../../../core/cmrb/c10-seeing.js';
import { set, lab, win, slate, txt, cloud, trail, curve, table, cloth, candle, lens, cam, FY, phonedAt } from './c10-kit.js';
import * as V from './c10-values.js';

const { f3, deg } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };
const order1 = V.VISITS.map((i) => i + 1).join(', ');

export const PLAY = Object.freeze({
  id: 'c10d3',
  title: 'Saccades, remapping and invariance',
  scenes: [
    {
      id: 'surface-contours', dur: 28, title: 'Water lapping only at closed walls',
      beats: [
        { at: 0.4, say: 'Boundaries are invisible walls; surfaces fill in between them and are seen.' },
        { at: 4.8, say: 'Water poured inside a closed wall fills it and laps at the rim.' },
        { at: 9.2, say: `The rim's contour: ${f3(V.CLOSED.rims[0])}. Inside an open wall, at most ${f3(V.OPEN.peak)}.` },
        { at: 13.6, say: 'Surface contours confirm the walls that made a good surface.' },
        { at: 18.0, say: 'They raise the near wall and sink its copies at farther depths.' },
        { at: 22.4, say: 'Freed below, walls complete behind the occluder: figure-ground separation begins.' },
        { at: 25.4, say: 'Contours peak at corners: the salient features the eyes will visit.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.6, 8.8], [0, -0.2, 0], 9.5), cam(14, [1.2, 2.8, 8.2], [0.4, -0.2, 0], 9.5), cam(28, [0.0, 2.4, 8.8], [0, -0.1, 0], 9.5)], [[0.0, [0.0, -0.6, -0.5], 6.8], [10.4, [0.0, 1.0, -1.3], 7.2], [13.6, [2.6, 2.0, -1.7], 4.2], [19.0, [-2.2, -1.2, 1.1], 3.6]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our line of 24 cells, sources 1, D = 0.01; contour = centre minus mean of neighbours', up: 0.86 },
    },
    {
      id: 'exploring-object', dur: 28, title: 'Candles snuffed corner by corner',
      beats: [
        { at: 0.4, say: 'Surface contours are strongest where the outline turns most: at corners.' },
        { at: 4.8, say: `Our four corners turn ${f3(V.SALIENCE[0])}, ${f3(V.SALIENCE[1])}, ${f3(V.SALIENCE[2])}, ${f3(V.SALIENCE[3])} of a half turn.` },
        { at: 9.2, say: 'A Target Position stage picks the tallest flame for the next saccade.' },
        { at: 13.6, say: `Each choice snuffs itself: the eyes visit corners ${order1}.` },
        { at: 18.0, say: 'The cloth stays on the shape, so every view is of one object.' },
        { at: 22.4, say: 'Eyes do prefer to explore one object first (Theeuwes and colleagues, 2010).' },
        { at: 25.4, say: 'Snuffed candles relight in time; this happens after V2, perhaps in V3A.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.6, 7.0], [0, -0.8, 0], 8.5), cam(14, [0.6, 3.8, 6.6], [0.3, -0.9, 0], 8.5), cam(28, [0.0, 3.4, 7.2], [0, -0.7, 0], 8.5)], [[0.0, [-0.7, -0.9, 0.3], 4.0], [4.8, [-1.9, -1.2, 1.0], 3.0], [6.8, [1.0, -1.2, 0.8], 3.0], [9.2, [-1.0, -0.9, 0.3], 4.0], [13.6, [3.3, 0.1, -2.1], 4.2], [18.0, [-1.0, -0.9, 0.3], 4.0]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our quadrilateral; salience = turning angle / π', up: 0.86 },
    },
    {
      id: 'predictive-remapping', dur: 28, title: 'A pinned map under a jumping lens',
      beats: [
        { at: 0.4, say: 'A retinotopic shroud would slip off its object at every big saccade.' },
        { at: 4.8, say: 'Each slip would release the reset and wipe the category being built.' },
        { at: 9.2, say: 'So ARTSCAN keeps shrouds head-centred: head = retinal + eye.', concept: 'predictive remapping' },
        { at: 13.6, say: `A surface at retinal ${deg(8)}, eye at ${deg(-3)}: head ${deg(V.REMAP.before)}.` },
        { at: 18.0, say: `Saccade ${deg(6)}: eye ${deg(3)} at once, image ${deg(2)}; still ${deg(V.REMAP.during)}.` },
        { at: 22.4, say: `Without prediction: old ${deg(8)} plus new ${deg(3)} gives ${deg(V.REMAP_LATE.during)}, off the shroud.` },
        { at: 25.4, say: 'Areas are spatiotopic only for attended items (Burr and Morrone, 2011).' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.4, 8.4], [0, -0.4, 0], 9), cam(14, [0.0, 2.6, 8.0], [0, -0.5, 0], 9), cam(28, [0.3, 2.4, 8.4], [0.2, -0.4, 0], 9)], [[0.0, [0.0, -0.2, 0.2], 4.6], [14.6, [0.0, 0.9, -1.6], 5.4], [18.0, [0.0, -0.2, 0.4], 4.6]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'one dimension, degrees; gain field: our Gaussian grid, width 3', up: 0.86 },
    },
    {
      id: 'partscan-view', dur: 28, title: 'Lanterns that burn after the match',
      beats: [
        { at: 0.4, say: 'Object P at the fovea learns view V and object category O.' },
        { at: 4.8, say: 'Later P appears in the periphery: a new view, V1, founds O1.' },
        { at: 9.2, say: 'A saccade foveates P; V and O return, but V1 is already out.' },
        { at: 13.6, say: `Without integrators: ${V.P_PLAIN.categories.length} categories, two of them for P.` },
        { at: 18.0, say: `Lanterns keep each view lit until the cloth lifts: ${V.P_INTEG.categories.length} categories.` },
        { at: 22.4, say: 'One hook for P wherever it fell: position invariance, learned unsupervised.' },
        { at: 25.4, say: 'Persistent IT cells play the lanterns; the cloth lifting puts all out.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.6, 9.0], [0, 0.2, 0], 9.5), cam(14, [0.4, 1.4, 8.6], [0.3, 0.2, 0], 9.5), cam(28, [0.0, 1.6, 9.2], [0, 0.3, 0], 9.5)], [[0.0, [-2.6, -0.3, 0.2], 3.0], [6.0, [2.6, -0.3, 0.2], 3.0], [14.6, [0.0, 0.2, -0.2], 6.4]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our ARTSCAN event logic, with and without integrators (pARTSCAN)', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 6; on Wikipedia, saccade and figure-ground (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Saccade',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The filled line, the quadrilateral, the remapping angles and the event logic are ours, computed by js/core/cmrb/attention.js, filling.js and c10-seeing.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Terraces and lights',
  anchors: Object.freeze([
    Object.freeze({ noun: 'wall', shares: 'holds poured water so it laps at the rim' }),
    Object.freeze({ noun: 'moth', shares: 'flies to the brightest flame in reach' }),
    Object.freeze({ noun: 'pin', shares: 'keeps a sheet fixed while the lens moves' }),
    Object.freeze({ noun: 'match', shares: 'a brief flame that dies within moments' }),
  ]),
});

export const CAST = Object.freeze([
  part('surface contours', 'wall', 'stone', 'surface-contours', 'contrast at the rim of a surface filled in within a closed boundary, near zero for an open one', 'stone walls on a terrace: water poured inside a closed wall laps hard at its rim',
    'c10d3.surface-contours', 'The feedback is a contrast signal computed by neurons, and depth planes are cortical populations, not terraces.'),
  part('salient-feature saccades', 'candle', 'wax', 'exploring-object', 'the most salient corner chosen next, then self-inhibited, corners before straight stretches', 'candles along an outline, tallest at the sharpest corners, snuffed after each visit',
    'c10d3.exploring-object', 'Inhibited targets recover over time, and the choice is a competition among activities, not a moth\'s preference.'),
  part('predictive remapping', 'lens', 'glass', 'predictive-remapping', 'head = retinal + eye, the eye term updated by the outflow command before the image moves', 'a lens jumping over a pinned map while a clerk moves a pin on a second sheet before each jump',
    'c10d3.predictive-remapping', 'Gain fields multiply retinal and eye-position signals in neural populations; the addition shown is a one-dimensional simplification.'),
  part('view-category integrators', 'lantern', 'glass', 'partscan-view', 'a view kept active across a saccade until the shroud collapses, so it binds to the object category', 'a lantern that catches a match\'s flame and burns after the match is out',
    'c10d3.partscan-view', 'Persistence is neural activity lasting after input, bounded by the shroud-linked reset, not a flame that burns on its own.'),
]);

/** pARTSCAN's family of scans: f foveal views of P, k other objects, p peripheral views of P, a saccade, P foveated again. */
function pScan(f, k, p) {
  const ev = []; const P0 = Array.from({ length: f }, (_, i) => `V${i}`); const W = Array.from({ length: p }, (_, i) => `W${i}`);
  P0.forEach((v, i) => { if (i) ev.push({ saccade: true }); ev.push({ look: 0, view: v }); });
  for (let j = 0; j < k; j += 1) ev.push({ look: j + 1, view: `X${j}` });
  W.forEach((v) => ev.push({ look: 0, view: v }));
  ev.push({ saccade: true }); ev.push({ look: 0, view: 'V0' });
  return { ev, mine: [...P0, ...W] };
}
const homes = (run, views) => new Set(views.map((v) => run.categories.findIndex((c) => c.includes(v)))).size;
const POLYS = grid([3, 4, 5, 6, 7], [[1, 1], [1, 0.6], [1.3, 0.8], [0.7, 1.2]]).map(([n, [a, b]]) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; const r = i % 2 ? a : b; return [r * Math.cos(t), r * Math.sin(t)]; }));

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
export const PROOFS = Object.freeze({
  'c10d3.surface-contours': P('For surfaces of several widths and places on a line of cells: filled in within a closed boundary, the contour at both rims is at least 0.45 (of the filled level) and zero inside; within an open boundary it never exceeds 0.05 anywhere.',
    () => every(grid([24, 30], [[4, 10], [6, 14], [7, 17], [9, 15], [5, 20]], [true, false]), ([n, [a, b], closed]) => {
      const r = surfaceContour({ closed, n, from: a, to: b });
      if (!closed) return r.peak <= 0.05 ? true : `open peak ${r.peak}`;
      if (!(r.rims[0] >= 0.45 && r.rims[1] >= 0.45)) return `rims ${r.rims}`;
      return r.C.slice(a + 1, b - 1).every((x) => x < 1e-9) ? true : 'contour inside';
    })),
  'c10d3.exploring-object': P('For twenty polygons with a midpoint inserted on every edge: the midpoints have zero salience and the corners more; the saccade sequence visits every corner before any midpoint, each place exactly once, in order of falling salience.',
    () => every(POLYS, (poly) => {
      const pts = poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length]; return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]; });
      const s = contourSalience(pts); const seq = saccadeSequence(s);
      if (s.some((x, i) => (i % 2 ? Math.abs(x) > 1e-9 : !(x > 0)))) return 'salience';
      if (new Set(seq).size !== pts.length) return 'not a permutation';
      if (!seq.slice(0, poly.length).every((i) => i % 2 === 0)) return 'a midpoint before a corner';
      return seq.every((i, k) => k === 0 || s[seq[k - 1]] >= s[i]) ? true : 'not by salience';
    })),
  'c10d3.predictive-remapping': P('For surfaces at retinal −10° to +10°, eyes at −4° to +4° and saccades of −6° or +5°, the head-centred places remap prints are read back by the gain-field population (LIP units with Gaussian retinal × eye tuning): it decodes remap\'s place before the saccade from (retinal, eye); during the saccade with the outflow command (eye and retinal place both updated) it decodes the same place, which is remap\'s predictive reading; without it (eye updated, image not yet moved) it decodes a place off by the saccade, remap\'s late reading; each within 0.1°. Negative control: a reading that moves the image but not the eye is off by the saccade too, which the check that the shroud holds rejects.',
    () => control(every(grid([-10, -4, 4, 10], [-4, 0, 4], [-6, 5]), ([r, e, s]) => {
      const a = remap({ retinal: r, eye: e, saccade: s, predictive: true }); const b = remap({ retinal: r, eye: e, saccade: s, predictive: false });
      const before = gainField(r, e).head; const pred = gainField(r - s, e + s).head; const late = gainField(r, e + s).head;
      if (Math.abs(before - a.before) >= 0.1) return `decoded ${before} before, remap ${a.before}`;
      if (Math.abs(pred - a.during) >= 0.1 || Math.abs(pred - before) >= 0.1 || !a.shroudHolds) return `predictive: decoded ${pred}, remap ${a.during}`;
      if (Math.abs(late - b.during) >= 0.1 || Math.abs(late - before - s) >= 0.1 || b.shroudHolds) return `late: decoded ${late}, remap ${b.during}`;
      return true;
    }), () => Math.abs(gainField(4 - 5, 0).head - gainField(4, 0).head) >= 0.1, 'an image moved without the eye still held the place'),
  ),
  'c10d3.partscan-view': P('For an object P seen first at the fovea (one to three views), then other objects (one to three), then in the periphery (one to three views), then foveated again: without integrators P\'s views end in two categories; with integrators, in one.',
    () => every(grid([1, 2, 3], [1, 2, 3], [1, 2, 3]), ([f, k, p]) => {
      const { ev, mine } = pScan(f, k, p);
      const a = homes(artscan(ev), mine); const b = homes(artscan(ev, { integrators: true }), mine);
      return a === 2 && b === 1 ? true : `plain ${a}, integrators ${b}`;
    })),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const UP = FY + 0.8; const CX = (i) => -3.3 + 0.28 * i; const SY = 0.011;
const contours = set('sc', (l) => {
  const raise = win(l, 18.4, 19.6); const complete = win(l, 22.8, 24.0);
  const out = [
    table('sc-up', [0, -0.5], 8.0, 1.6, { y: UP, tint: '#5a524a' }),
    table('sc-low', [0, 1.1], 8.0, 1.2, { tint: '#3a342e' }),
    // closed pool on the left: four walls; open patch on the right: a gap in its front and back walls
    ...[[-2.2, -0.1, 2.0, 0.1], [-2.2, -0.9, 2.0, 0.1], [-3.2, -0.5, 0.1, 0.9], [-1.2, -0.5, 0.1, 0.9]].map(([x, z, w, d], i) => ({ id: `sc-pool-w${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#9a9187', pos: [x, UP + 0.12 + 0.1 * raise, z], size: [w, 0.24, d], g: 40 })),
    ...[[1.4, -0.1, 0.7, 0.1], [3.0, -0.1, 0.7, 0.1], [1.4, -0.9, 0.7, 0.1], [3.0, -0.9, 0.7, 0.1]].map(([x, z, w, d], i) => ({ id: `sc-open-o${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#9a9187', pos: [x, UP + 0.12, z], size: [w, 0.24, d], g: 30 })),
    { id: 'sc-pool', kind: 'water', material: 'water', channel: 3, pos: [-2.2, UP + 0.1, -0.5], radius: 0.75, ripples: 2, g: 80, from: 1 },
    { id: 'sc-leak', kind: 'water', material: 'water', channel: 3, pos: [2.2, UP + 0.02, -0.5], radius: 1.3, ripples: 0, g: 80, from: 1, alpha: 0.6 },
    // the lower terrace: copies of the near walls fade; a hidden wall completes
    ...[-3.2, -1.2].map((x, i) => ({ id: `sc-c${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#7a7168', pos: [x, FY + 0.12, 1.1], size: [0.1, 0.24, 0.9], g: 30, from: 3, alpha: 1 - raise })),
    { id: 'sc-hid', kind: 'bar', material: 'chalk', channel: 2, a: [-3.6, FY + 0.03, 1.1], b: [-3.6 + 3.0 * complete, FY + 0.03, 1.1], thick: 0.03, g: 40, from: 4 },
    { ...curve(V.CLOSED.S.map((s, i) => [CX(i), 0.9 + SY * s, -1.3]), { mat: 'brass', thick: 0.025, from: 2 }), id: 'sc-sc', float: 'a plotted profile of the filled-in surface' },
    { ...curve(V.OPEN.S.map((s, i) => [CX(i) + 0.0, 0.9 + SY * s, -1.35]), { mat: 'chalk', thick: 0.02, from: 2 }), id: 'sc-so', float: 'a plotted profile of the filled-in surface' },
    { id: 'sc-rims', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: V.CLOSED.rims.map((c, k) => [CX(k ? 16 : 7), 0.9 + SY * 100 + 0.12, -1.3]), g: 30, from: 2, float: 'the rims marked on the plotted profile' },
    ...slate('sc-sl', [2.6, 2.0, -1.7], [`closed rims: ${f3(V.CLOSED.rims[0])} | ${f3(V.CLOSED.rims[1])}`, `open: at most ${f3(V.OPEN.peak)}`], { h: 0.17, from: 2, ink: 'gold' }),
  ];
  return out;
}, (l, end) => [
  lab('lap', 'laps at the rim: a surface contour', [-2.2, UP + 0.7, -0.5], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('leak', 'open wall: leaks both ways, no lapping', [2.2, UP + 1.15, -0.5], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('prof', 'filled-in profiles: closed (brass), open (chalk)', [-0.6, 2.25, -1.3], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 13.2, 13.6) }),
  lab('far', 'farther depth: copies fade, the hidden wall completes', [-1.6, FY + 0.6, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 19.0, 19.6, 25.0, 25.4) }),
  lab('brk', 'the analogy breaks: the feedback is a neural contrast signal; terraces stand for depth planes', [0, FY - 0.35, 1.8], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

const SC = 0.9; const QX = (p) => [-0.4 + SC * (p[0] - 2), FY + 0.05, 0.4 - SC * (p[1] - 1.2)];
const visitAt = (l) => Math.min(4, Math.max(0, Math.floor((l - 9.4) / 1.6) + 1)) * (l >= 9.4 ? 1 : 0);
const explore = set('ex', (l) => {
  const done = visitAt(l); const pts = V.QUAD.map(QX); const target = done > 0 ? pts[V.VISITS[Math.min(3, done - 1)]] : null;
  const out = [
    table('ex-table', [0, 0], 7.0, 3.4, { tint: '#262126' }),
    { id: 'ex-out', kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#efe6cf', paths: [[...pts, pts[0]]], thick: 0.025, g: 120 },
    { id: 'ex-wax', kind: 'slab', material: 'wax', channel: 1, tint: '#d8c49a', pos: [-0.4, FY + 0.03, 0.0], size: [2.6, 0.03, 1.6], g: 80, k: 0.4 },
    ...cloth('ex-cloth', [{ c: [-0.4, 0.0], w: 3.4, d: 2.0, top: FY + 0.1 }], [l < 22.4 ? 0.35 : 0.35 * (1 - win(l, 26.0, 27.0))], { Y: 0.8, from: 3 }),
  ];
  V.SALIENCE.forEach((s, i) => {
    const snuffed = V.VISITS.slice(0, done).includes(i);
    out.push(...candle(`ex-c${i}`, pts[i], 0.25 + 1.4 * s, { lit: snuffed ? 0 : 1 }));
    out.push({ ...txt(f3(s), [pts[i][0], FY + 0.12, pts[i][2] + 0.4], { h: 0.15, ink: 'gold', from: 1 }), id: `ex-s${i}` });
  });
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; out.push(...candle(`ex-m${i}`, [(p[0] + q[0]) / 2, p[1], (p[2] + q[2]) / 2], 0.12, { lit: 0.25 })); });
  if (target) out.push({ ...trail('light', [[target[0] - 0.3, 0.8, target[2]], [target[0], 0.5, target[2]], [target[0], FY + 1.0, target[2]]], { g: 160, jitter: 0.05, from: 2 }), id: 'ex-moth' });
  out.push(...slate('ex-sl', [2.9, 0.1, -2.1], [`visit order: ${order1}`, 'rectangle 1.0, 0.9, 0.8, 0.7;', `edges 0.4: order ${V.RECT_VISITS.map((i) => i + 1).join(' ')}`], { h: 0.15, from: 2, ink: 'gold' }));
  return out;
}, (l, end) => [
  lab('tall', 'tallest where the outline turns most', [-0.4, 0.9, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 8.8, 9.2) }),
  lab('moth', `saccade ${visitAt(l)}: to the tallest remaining flame`, [-0.4, 1.2, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.2, 13.2, 13.6) }),
  lab('cl', 'the cloth holds: every view of one object', [-0.4, 1.2, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('brk', 'the analogy breaks: snuffed candles relight in time; the choice is competition, not a moth\'s preference', [0, FY - 0.35, 2.0], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

const DX = 0.28; const MAPZ = -0.2;
const remapSet = set('pr', (l) => {
  const jump = win(l, 18.4, 18.9); const pinMove = win(l, 17.9, 18.3); const eye = -3 + 6 * jump;
  const out = [
    table('pr-table', [0, 0], 8.0, 3.0, { tint: '#2a2420' }),
    { id: 'pr-map', kind: 'slab', material: 'chalk', channel: 1, tint: '#e9e0c9', pos: [0, FY + 0.04, MAPZ], size: [6.4, 0.03, 1.6], g: 160, k: 0.6 },
    { id: 'pr-mapgrid', kind: 'grid', material: 'iron', channel: 1, pos: [0, FY + 0.07, MAPZ], rot: [-Math.PI / 2, 0, 0], xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-0.7, 0, 0.7], z: 0, thick: 0.01, g: 100 },
    { id: 'pr-pins', kind: 'spheres', material: 'brass', channel: 2, radius: 0.07, points: [[-3.1, FY + 0.1, MAPZ - 0.7], [3.1, FY + 0.1, MAPZ - 0.7], [-3.1, FY + 0.1, MAPZ + 0.7], [3.1, FY + 0.1, MAPZ + 0.7]], g: 30 },
    { id: 'pr-shroud', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [[DX * V.REMAP.before, FY + 0.15, MAPZ]], g: 30, from: 2 },
    // the lens rides on an arm from a post that slides along the table between the two sheets
    lens('pr-lens-glass', [DX * eye, FY + 0.7, MAPZ + 0.2], { radius: 0.45, rot: [-Math.PI / 2, 0, 0] }),
    { id: 'pr-lens-arm', kind: 'bar', material: 'iron', channel: 1, a: [DX * eye, FY + 0.7, MAPZ + 0.62], b: [DX * eye, FY + 1.1, 0.75], thick: 0.03, g: 20 },
    { id: 'pr-lens-post', kind: 'bar', material: 'iron', channel: 1, a: [DX * eye, FY + 0.04, 0.75], b: [DX * eye, FY + 1.1, 0.75], thick: 0.035, g: 20 },
    { id: 'pr-lens-foot', kind: 'slab', material: 'iron', channel: 1, pos: [DX * eye, FY + 0.02, 0.75], size: [0.22, 0.04, 0.18], g: 12 },
    { id: 'pr-sheet2', kind: 'slab', material: 'chalk', channel: 1, tint: '#d7cdb4', pos: [0, FY + 0.04, 1.15], size: [6.4, 0.03, 0.5], g: 80 },
    { id: 'pr-pin2', kind: 'spheres', material: 'brass', channel: 2, radius: 0.09, points: [[DX * (-3 + 6 * pinMove), FY + 0.12, 1.15]], g: 20 },
    ...[-10, -5, 0, 5, 10].map((d, i) => ({ ...txt(`${d > 0 ? '+' : ''}${d}`, [DX * d, FY + 0.1, 1.55], { h: 0.14, ink: 'chalk' }), id: `pr-n${i}` })),
    { id: 'pr-ghost', kind: 'spheres', material: 'stone', channel: 3, tint: '#c4542c', radius: 0.11, points: [[DX * V.REMAP_LATE.during, FY + 0.15, MAPZ]], g: 20, from: 4 },
    ...slate('pr-sl', [0, 1.4, -1.75], [
      `before: ${deg(8)} + ${deg(-3)} = ${deg(V.REMAP.before)}`,
      `predictive: ${deg(2)} + ${deg(3)} = ${deg(V.REMAP.during)}; decoded ${deg(V.GAIN_AFTER.head)}`,
      `late: ${deg(8)} + ${deg(3)} = ${deg(V.REMAP_LATE.during)}`,
    ], { h: 0.16, from: 2, froms: [2, 3, 4], ink: 'gold' }),
  ];
  return out;
}, (l, end) => [
  lab('lens', `eye ${deg(-3 + 6 * win(l, 18.4, 18.9))}`, [DX * (-3 + 6 * win(l, 18.4, 18.9)), FY + 1.25, MAPZ], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 22.0, 22.4) }),
  lab('cl', 'the clerk moves the pin first: the outflow command', [0, FY + 0.5, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.0, 21.8, 22.2) }),
  lab('sh', 'the shroud stays at +5 on the pinned map', [DX * 5, FY + 0.6, MAPZ], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.4, 17.8) }),
  lab('gh', 'late: +11, off the shroud', [DX * 11, FY + 0.6, MAPZ], { tone: 'ember', size: 'xs', alpha: end(23.0) }),
  lab('brk', 'the analogy breaks: no clerk; gain fields multiply retinal and eye signals in populations', [0, FY - 0.35, 1.9], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

const HOOK = (k) => [-2.4 + 2.4 * k, 1.5, -0.6];
const LANT = { V: [-2.6, -0.2, 0.2], X: [0, -0.2, 0.2], V1: [2.6, -0.2, 0.2] };
const lantern = (id, p, lit, o = {}) => [
  { id: `${id}-foot`, kind: 'slab', material: 'iron', channel: 1, pos: [p[0], FY + 0.02, p[2]], size: [0.3, 0.04, 0.3], g: 12, ...o },
  { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [p[0], FY + 0.04, p[2]], b: [p[0], p[1] - 0.25, p[2]], thick: 0.04, g: 16, ...o },
  { id: `${id}-g`, kind: 'slab', material: 'glass', channel: 2, tint: '#e8d8a8', pos: p, size: [0.36, 0.5, 0.36], g: 40, ...o },
  lit > 0.05 ? { ...cloud('fire', [p[0], p[1], p[2]], [0.16, 0.26, 0.16], { g: Math.round(30 + 120 * lit), k: 1.2, ...o }), id: `${id}-f` } : null,
].filter(Boolean);
const partscan = set('ps', (l) => {
  const integ = l >= 18.2; const out = [ table('ps-floor', [0, 0], 8.0, 2.4, { tint: '#221e1c' }),
    { id: 'ps-rail-bar', kind: 'bar', material: 'iron', channel: 1, a: [-3.6, 1.7, -0.6], b: [3.6, 1.7, -0.6], thick: 0.05, g: 40 },
    ...[-3.6, 3.6].flatMap((x, i) => [{ id: `ps-rail-foot${'LR'[i]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FY + 0.02, -0.6], size: [0.3, 0.04, 0.3], g: 12 }, { id: `ps-rail-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FY + 0.04, -0.6], b: [x, 1.72, -0.6], thick: 0.05, g: 20 }]) ];
  const run = integ ? V.P_INTEG : V.P_PLAIN; const out2 = run.categories;
  out2.forEach((cat, k) => {
    out.push({ id: `ps-rail-h${k}`, kind: 'bar', material: 'iron', channel: 1, a: [HOOK(k)[0], 1.7, -0.6], b: [HOOK(k)[0], 1.35, -0.6], thick: 0.03, g: 20, from: 2 });
    out.push({ ...txt(cat.join(' + '), [HOOK(k)[0], 1.05, -0.45], { h: 0.18, ink: 'gold', from: 2 }), id: `ps-ht${k}` });
    cat.forEach((v) => out.push({ id: `ps-s${k}${v}`, kind: 'tubes', material: 'thread', channel: 1, tint: '#f0d38a', paths: [[[LANT[v][0], LANT[v][1] + 0.26, LANT[v][2]], [(LANT[v][0] + HOOK(k)[0]) / 2, 0.9, -0.2], [HOOK(k)[0], 1.35, -0.6]]], thick: 0.014, g: 30, from: 2 }));
  });
  for (let k = out2.length; k < 3; k += 1) out.push({ id: `ps-rail-h${k}`, kind: 'bar', material: 'iron', channel: 1, a: [HOOK(k)[0], 1.7, -0.6], b: [HOOK(k)[0], 1.35, -0.6], thick: 0.03, g: 20, from: 2, alpha: 0.2 });
  const out3 = win(l, 25.6, 26.6);
  const v1Lit = l < 4.8 ? 0 : l < 9.2 ? 1 : integ ? 1 - out3 : 0;
  out.push(...lantern('ps-lv', LANT.V, 1 - out3));
  out.push(...lantern('ps-lx', LANT.X, l < 4.8 ? 0 : 0.5));
  out.push(...lantern('ps-l1', LANT.V1, v1Lit, { from: 1 }));
  out.push({ ...cloud('fire', [LANT.V1[0] + 0.5, -0.5, 0.4], [0.08, 0.2, 0.08], { g: 60, k: 1.4, from: 1, to: 2 }), id: 'ps-match' });
  out.push(...cloth('ps-cloth', [{ c: [LANT.V[0], 0.2], w: 0.6, d: 0.6, top: 0.08 }], [1 - out3], { Y: 0.9, from: 4 }));
  ['V', 'X', 'V1'].forEach((v, i) => out.push({ ...txt(v, [LANT[v][0], -0.75, 0.42], { h: 0.2, ink: 'gold', ...(i === 2 ? { from: 1 } : {}) }), id: `ps-n${i}` }));
  return out;
}, (l, end) => [
  lab('ph', 'P at the fovea: view V, object O', [LANT.V[0], 0.4, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.4, 4.8) }),
  lab('pp', 'P in the periphery: V1 struck, O1 founded', [LANT.V1[0], 0.4, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 8.8, 9.2) }),
  lab('out', 'the saccade puts V1 out before O returns', [LANT.V1[0], 0.4, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 9.6, 10.2, 17.4, 17.8) }),
  lab('one', 'with integrators: V and V1 on one hook', [0, 2.1, -0.6], { tone: 'gold', size: 'sm', alpha: win(l, 18.6, 19.2, 25.2, 25.6) }),
  lab('brk', 'the analogy breaks: integrators are reset with the shroud, not left to burn', [0, FY - 0.35, 1.4], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'surface-contours': contours, 'exploring-object': explore, 'predictive-remapping': remapSet, 'partscan-view': partscan }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
