// Round 4 props (critic round 3, changes 1, 9 and the thin props): the cut organelles a reaction
// happens inside (thylakoid interior, mitochondrial cristae), with a `room` of places for what sits
// in them; the props the lessons asked for (fault block, table of rows, ladle, pan loads); and the
// thin ones raised (wind turbine, orrery, incline with its pulley, enzyme, neuron).
//
// A host's room (read by js/scene/world/crowd.js roomSlots):
//   room { spots: [[x, y, z]], lumen?: [[x, y, z]], r }   spots sorted from left to right; r: the room
//   one member is given, so a crowd of eighteen fits among the stacks and none sinks into a wall.

import { part, box, cylinder, sphere, lathe, extrude, tube, decal, oval, roundRect, smoothProfile, TAU, glow, heat, count, turn, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const prop = (family, build) => ({ family, build });

/** A flat-topped band of wall along the back half of an ellipse (a cut envelope seen from the front). */
function arcWall(rx, ry, t, h, a0 = 0, a1 = PI, n = 28) {
  const outer = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [rx * Math.cos(a), ry * Math.sin(a)]; });
  const inner = outer.map(([x, y]) => [x * (1 - t / rx), y * (1 - t / ry)]).reverse();
  return extrude([...outer, ...inner], h, 0, { corner: 1.2 });
}

/** Places in a box of the room, a jittered grid read from left to right (deterministic from rng). */
function spotsIn(rng, [x0, x1], [y0, y1], [z0, z1], n) {
  const cols = Math.max(2, Math.round(Math.sqrt(n * ((x1 - x0) / Math.max(1e-6, y1 - y0)))));
  const rows = Math.max(1, Math.ceil(n / cols));
  const out = [];
  for (let c = 0; c < cols; c += 1) for (let r = 0; r < rows && out.length < n; r += 1) {
    out.push([x0 + ((c + 0.5 + rng.range(-0.3, 0.3)) / cols) * (x1 - x0), y0 + ((r + 0.5 + rng.range(-0.3, 0.3)) / rows) * (y1 - y0), z0 + rng.range(0, 1) * (z1 - z0)]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

/** A hollow flattened disc (a thylakoid): membrane round its lumen; `cut` opens it to the viewer. */
const disc = (R, H, t, cut) => ({
  wall: lathe(smoothProfile([[0, -H], [R * 0.7, -H], [R, -H * 0.4], [R, H * 0.4], [R * 0.7, H], [0, H]], 1), { seg: 14, cut, rim: 9, smooth: true }),
  lumen: lathe(smoothProfile([[0, -H + t], [R * 0.68 - t, -H + t], [R - t, -H * 0.3], [R - t, H * 0.3], [R * 0.68 - t, H - t], [0, H - t]], 1), { seg: 14, cut, rim: 9, smooth: true }),
});

// ---------------------------------------------------------------- organelle: thylakoid interior

/** The inside of a chloroplast, cut open: stroma on the floor, the envelope as a back wall, grana of thylakoid discs (the middle one cut to show its lumen). */
export const thylakoid = prop('life', (p, rng) => {
  const [W, D, Hw] = [2.6, 1.6, 0.62];
  const floor = extrude(oval(W / 2, D / 2, 44), 0.05, 0.01);
  const lip = arcWall(W / 2, D / 2, 0.05, 0.12, PI, TAU, 30).at(0, 0, 0.04);
  const outer = arcWall(W / 2, D / 2, 0.045, Hw, 0, PI).at(0, 0, 0.04);
  const inner = arcWall(W / 2 - 0.1, D / 2 - 0.1, 0.04, Hw * 0.86, 0.05, PI - 0.05).at(0, 0, 0.04);
  const [R, H, T] = [0.27, 0.042, 0.014];
  const stacks = [[-0.78, 0.26, 5, 0], [0.02, 0.32, 7, 2.1], [0.8, 0.22, 5, 0]];
  const discs = [];
  const lumens = [];
  for (const [x, y, n, cut] of stacks) for (let k = 0; k < n; k += 1) {
    const d = disc(R, H, T, cut);
    const z = 0.1 + H + k * (2 * H + 0.012);
    discs.push(d.wall.at(x, y, z));
    if (cut > 0) lumens.push(d.lumen.at(x, y, z));
  }
  const lamellae = [[0, 1], [1, 2]].flatMap(([a, b]) => [0.2, 0.36].map((z) => {
    const [dx, dy] = [stacks[b][0] - stacks[a][0], stacks[b][1] - stacks[a][1]];
    return box(Math.hypot(dx, dy) - R * 1.6, 0.07, 0.016, { over: 0 }).rot(0, 0, Math.atan2(dy, dx)).at((stacks[a][0] + stacks[b][0]) / 2, (stacks[a][1] + stacks[b][1]) / 2, z);
  }));
  // ATP synthase heads on the stroma side of the stacks, and starch and ribosomes on the floor
  const synthase = stacks.flatMap(([x, y], i) => [-0.5, 0.4].map((a) => [cylinder(0.012, 0.05, { seg: 5 }).rot(PI / 2, 0, 0).rot(0, 0, a).at(x + R * Math.sin(a), y - R * Math.cos(a), 0.2 + 0.06 * i), sphere(0.035, { seg: 7, rows: 5, bare: true }).at(x + (R + 0.06) * Math.sin(a), y - (R + 0.06) * Math.cos(a), 0.2 + 0.06 * i)]).flat());
  const starch = [[-1.0, -0.3], [1.05, -0.2]].map(([x, y]) => sphere(0.11, { seg: 12, rows: 8, squash: [1.4, 1, 0.6] }).at(x, y, 0.1));
  const ribo = Array.from({ length: 14 }, () => sphere(0.022, { seg: 5, rows: 4, bare: true }).at(rng.range(-1.1, 1.1), rng.range(-0.6, 0.05), 0.07));
  const room = { spots: spotsIn(rng, [-1.0, 1.0], [-0.6, -0.08], [0.16, 0.5], 160), lumen: Array.from({ length: 24 }, (_, i) => [0.02 + 0.16 * Math.cos(i * 2.4), 0.32 + 0.12 * Math.sin(i * 2.4), 0.1 + H * 0.7 + (i % 7) * (2 * H + 0.012)]), r: 0.13 };
  const granaIds = discs.map((_, i) => `disc${i}`);
  return {
    parts: [
      part('stroma', 'paper', 'e-wash', floor), with_(part('granules', 'wax', 'c', ...starch, ...ribo), { outline: 0.5 }),
      part('outer', 'wood', 'e', outer, lip), part('inner', 'leaf', 'e', inner),
      part('lamellae', 'leaf', 'e', ...lamellae), ...discs.map((s, i) => with_(part(`disc${i}`, 'leaf', p.tone ?? 'e', s), { outline: 0.35 })),
      part('lumen', 'wax', 'c', ...lumens), with_(part('synthase', 'cloth', 'c', ...synthase), { outline: 0.5 }),
    ],
    anchors: { top: [0, 0.2, Hw + 0.1], membrane: [0.02 - R, 0.32, 0.4], lumen: [0.1, 0.24, 0.3], stroma: [0, -0.35, 0.3], in: [-0.9, -0.35, 0.3], out: [0.9, -0.35, 0.3], grana: [0.02, 0.32, 0.8] },
    sockets: { light: { at: [0, 0.3, Hw + 0.3], dir: [0, 0, 1] }, in: { at: [-0.9, -0.35, 0.2], dir: [0, 0, 1] } },
    channels: {
      // glow: the light reactions in the membranes; level: protons gathered in the lumen; count: discs at work
      glow: glow(granaIds, 'ember', 'c', 0.55),
      level: (m, v) => m.tint('lumen', 'cloth', 'accent', clamp01(v) * 0.85),
      count: count('disc'),
    },
    ranges: { glow: [0, 1, 0], level: [0, 1, 0], count: [0, discs.length, discs.length] },
    // passage: the way a proton takes from the lumen out through the membrane at a synthase head into the stroma
    paths: { passage: [[0.02, 0.32, 0.26], [-0.09, 0.12, 0.26], [-0.138, 0.03, 0.26], [-0.2, -0.2, 0.16]] },
    room, footprint: { w: W, d: D }, eye: [0, -0.3, 0.3],
  };
});

// ---------------------------------------------------------------- organelle: mitochondrion interior

/** Where the cristae stand across the room (x), and how wide a fold is and how thick its membrane (prop units). */
const CRISTAE = [-0.95, -0.55, -0.15, 0.25, 0.65, 1.0];
const FOLD = Object.freeze({ w: 0.11, t: 0.02 });
/** The crista the protons leave by (the passage), and its front end. Pure: from the same numbers as the folds. */
function passageFold(W, D) {
  const [i, x] = [3, CRISTAE[3]];
  const len = 0.5 + 0.12 * ((i * 7) % 3);
  const y0 = Math.sqrt(Math.max(0, 1 - (x / (W / 2 - 0.1)) ** 2)) * (D / 2 - 0.12);
  return { x, back: y0 - FOLD.t * 2, front: y0 - len };
}

/** The inside of a mitochondrion, cut open: matrix on the floor, the outer membrane as a back wall, the inner membrane folded into cristae. */
export const cristae = prop('life', (p, rng) => {
  const [W, D, Hw] = [2.6, 1.5, 0.56];
  const floor = extrude(oval(W / 2, D / 2, 44), 0.05, 0.01);
  const outer = arcWall(W / 2, D / 2, 0.045, Hw, 0, PI).at(0, 0, 0.04);
  const lip = arcWall(W / 2, D / 2, 0.05, 0.12, PI, TAU, 30).at(0, 0, 0.04);
  // each crista: a long rounded fold of inner membrane reaching in from the back wall, open at the top so the space
  // inside it (where the pumped protons are) is seen; the protons leave it through its front end (paths.passage)
  const folds = CRISTAE.map((x, i) => {
    const len = 0.5 + 0.12 * ((i * 7) % 3);
    const y0 = Math.sqrt(Math.max(0, 1 - (x / (W / 2 - 0.1)) ** 2)) * (D / 2 - 0.12);
    return extrude(roundRect(FOLD.w, len, FOLD.w / 2 - 0.004, 3), Hw * 0.72, 0.006, { holes: [roundRect(FOLD.w - 2 * FOLD.t, len - 2 * FOLD.t, FOLD.w / 2 - FOLD.t - 0.004, 3).reverse()] }).at(x, y0 - len / 2, 0.05);
  });
  const lining = arcWall(W / 2 - 0.09, D / 2 - 0.09, 0.035, Hw * 0.78, 0.05, PI - 0.05).at(0, 0, 0.04);
  const heads = folds.flatMap((_, i) => [0.18, 0.3].map((z) => sphere(0.03, { seg: 6, rows: 4, bare: true }).at(CRISTAE[i] + FOLD.w / 2 + 0.024, 0.1 + 0.05 * i % 0.2, z)));
  const way = passageFold(W, D);
  const zq = 0.05 + Hw * 0.72 - 0.014; // just under the rim of the fold: the queue shows over it from the side, inside it from above
  const granules = Array.from({ length: 10 }, () => sphere(0.03, { seg: 6, rows: 4, bare: true }).at(rng.range(-1.0, 1.0), rng.range(-0.55, -0.1), 0.08));
  const dna = tube(Array.from({ length: 9 }, (_, i) => [-0.4 + 0.1 * i, -0.45 + 0.05 * Math.sin(i * 1.7), 0.08]), 0.012, { radial: 4, closed: false });
  return {
    parts: [
      with_(part('matrix', 'paper', 'a-wash', floor), { open: true }), // cut open already: a cutaway has nothing to remove with_(part('granules', 'wax', 'c', ...granules, dna), { outline: 0.5 }),
      part('outer', 'cloth', p.tone ?? 'a', outer, lip), part('inner', 'clay', 'a', lining, ...folds),
      with_(part('synthase', 'cloth', 'c', ...heads), { outline: 0.5 }),
    ],
    anchors: { top: [0, 0.2, Hw + 0.1], membrane: [0.25, 0.2, 0.35], matrix: [0, -0.35, 0.3], in: [-0.9, -0.35, 0.3], out: [0.9, -0.35, 0.3] },
    sockets: { in: { at: [-0.9, -0.35, 0.2], dir: [0, 0, 1] } },
    channels: { glow: glow(['inner', 'synthase'], 'ember', 'c', 0.5), level: (m, v) => m.tint('matrix', 'wax', 'c', clamp01(v) * 0.8), count: count('synthase') },
    ranges: { glow: [0, 1, 0], level: [0, 1, 0], count: [0, 1, 1] },
    // passage: along the inside of a crista (the space the protons were pumped into), out through the membrane at its
    // front end, where the synthase stands in the matrix (critic r5, 2: the protons were seen beside the membrane, never in it)
    paths: { passage: [[way.x, way.back, zq], [way.x, way.front + FOLD.t * 2.5, zq], [way.x, way.front - FOLD.t, zq], [way.x + 0.02, way.front - 0.2, 0.2]] },
    room: { spots: spotsIn(rng, [-1.0, 1.0], [-0.58, -0.12], [0.16, 0.45], 150), r: 0.12 }, footprint: { w: W, d: D }, eye: [0, -0.3, 0.3],
  };
});

// ---------------------------------------------------------------- mountain: fault block

/** A block of ground cut by a fault: four strata on each side, the right block slipping down the fault as `height` grows. */
export const faultBlock = prop('organisms', () => {
  const [W, D, Hb] = [1.9, 0.9, 0.8];
  const dip = 0.5; // the fault leans over to the right
  const xf = (z) => 0.05 + (z - Hb / 2) * dip;
  const layers = [0, 0.2, 0.42, 0.62, Hb];
  const tones = [['stone', null], ['clay', 'c'], ['clay', 'a'], ['stone', 'e']];
  const slab = (x0z0, x1z0, x1z1, x0z1) => extrude([x0z0, x1z0, x1z1, x0z1], D, 0).upright().at(0, D / 2, 0);
  const left = layers.slice(0, -1).map((z0, i) => { const z1 = layers[i + 1]; return part(`left${i}`, tones[i][0], tones[i][1], slab([-W / 2, z0], [xf(z0), z0], [xf(z1), z1], [-W / 2, z1])); });
  const right = layers.slice(0, -1).map((z0, i) => { const z1 = layers[i + 1]; return part(`right${i}`, tones[i][0], tones[i][1], slab([xf(z0) + 0.01, z0], [W / 2, z0], [W / 2, z1], [xf(z1) + 0.01, z1])); });
  const turfL = part('turfL', 'leaf', 'e', extrude([[-W / 2, -D / 2], [xf(Hb), -D / 2], [xf(Hb), D / 2], [-W / 2, D / 2]], 0.04, 0).at(0, 0, Hb));
  const turfR = part('turfR', 'leaf', 'e', extrude([[xf(Hb) + 0.01, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [xf(Hb) + 0.01, D / 2]], 0.04, 0).at(0, 0, Hb));
  const trees = [[-0.6, 0.1], [-0.35, -0.2], [0.65, 0.15]].map(([x, y]) => [cylinder(0.02, 0.08, { seg: 5 }).at(x, y, Hb + 0.04), cylinder(0.08, 0.2, { seg: 8, r2: 0.0 }).at(x, y, Hb + 0.1)]);
  const focus = sphere(0.05, { seg: 8, rows: 6, bare: true }).at(xf(0.3), -D / 2 - 0.01, 0.3);
  const crack = [Array.from({ length: 7 }, (_, i) => [xf(Hb) + 0.02 * Math.sin(i * 2.1), -D / 2 + (D * i) / 6, Hb + 0.045])];
  const rightIds = [...right.map((q) => q.id), 'turfR', 'treesR'];
  const slip = [dip, 0, 1].map((c) => c / Math.hypot(dip, 1));
  return {
    parts: [...left, turfL, part('treesL', 'leaf', 'e', ...trees.slice(0, 2).flat()), ...right, turfR, part('treesR', 'leaf', 'e', ...trees[2]),
      with_(part('focus', 'ember', 'accent', focus), { outline: 0.5 }), { id: 'crack', solid: decal(() => {}).geometry, strokes: crack, silhouette: false, material: 'ink', tone: null }],
    anchors: { top: [0, 0, Hb + 0.3], fault: [xf(Hb), -D / 2, Hb], focus: [xf(0.3), -D / 2, 0.3], left: [-W / 3, 0, Hb], right: [W / 3, 0, Hb] },
    sockets: { top: { at: [-W / 3, 0, Hb + 0.04], dir: [0, 0, 1] } },
    // height: how far the right block has slipped down the fault (0 none, 1 a full stratum)
    channels: { height: (m, v) => m.pose(rightIds, shift(slip[0] * -0.22 * clamp01(v), 0, -slip[2] * 0.22 * clamp01(v))) },
    ranges: { height: [0, 1, 0] },
    footprint: { w: W, d: D }, eye: [-0.4, -0.2, Hb + 0.1],
  };
});

// ---------------------------------------------------------------- database: table of rows

/** A table of records on a lectern: a header, rows of cells and a key column; `count` (and `level`) fill rows. */
export const recordTable = prop('computing', (p) => {
  const [W, Dp, N, C] = [1.3, 0.9, 8, 4];
  const tilt = 0.5;
  const top = (s) => s.rot(-tilt, 0, 0).at(0, 0.05, 0.42);
  const board = top(extrude(roundRect(W, Dp, 0.03, 3), 0.04, 0.008).at(0, 0, -0.04));
  const legs = [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.3], [0.5, 0.3]].map(([x, y]) => cylinder(0.025, 0.42 + (y > 0 ? 0.2 : -0.12), { seg: 6 }).at(x, y, 0));
  const rowH = (Dp - 0.16) / (N + 1);
  const cellW = (W - 0.12) / C;
  const header = top(box(W - 0.08, rowH * 0.8, 0.02, { over: 0 }).at(0, Dp / 2 - 0.08 - rowH / 2, 0));
  const rows = Array.from({ length: N }, (_, r) => part(`row${r}`, 'paper', null, ...Array.from({ length: C }, (_, c) => top(box(cellW - 0.025, rowH * 0.78, 0.016, { over: 0 }).at(-W / 2 + 0.06 + cellW * (c + 0.5), Dp / 2 - 0.08 - rowH * (r + 1.5), 0)))));
  const keys = Array.from({ length: N }, (_, r) => top(box(0.03, rowH * 0.5, 0.024, { over: 0 }).at(-W / 2 + 0.04, Dp / 2 - 0.08 - rowH * (r + 1.5), 0)));
  const ticks = top(decal((pen) => { for (let r = 0; r < N; r += 1) pen.line([[-W / 2 + 0.08 + cellW * 0.2, Dp / 2 - 0.08 - rowH * (r + 1.5)], [-W / 2 + 0.06 + cellW * 0.8, Dp / 2 - 0.08 - rowH * (r + 1.5)]]); }).at(0, 0, 0.02));
  const shown = (m, n) => m.ids('row').forEach((id, i) => m.show(id, i < Math.round(n)));
  return {
    parts: [part('legs', 'iron', null, ...legs), part('board', 'wood', null, board), part('header', 'cloth', p.tone ?? 'd', header), ...rows, part('keys', 'brass', null, ...keys), part('ink', 'ink', null, ticks)],
    anchors: { top: [0, 0.3, 0.9], header: [0, 0.35, 0.75], rows: [0, 0.05, 0.5] },
    sockets: { top: { at: [0, 0.3, 0.9], dir: [0, 0, 1] } },
    channels: { count: shown, level: (m, v) => shown(m, clamp01(v) * N) },
    ranges: { count: [0, N, 6], level: [0, 1, 0.75] },
    footprint: { w: W + 0.1, d: 0.9 }, eye: [0, -0.5, 0.7],
  };
});

// ---------------------------------------------------------------- beaker: ladle

/** A ladle resting in its stand: a deep bowl with a long handle; `level` fills the bowl, `heat` warms it. */
export const ladle = prop('vessels', (p) => {
  const B = [0, -0.05, 0.22];
  const bowl = lathe(smoothProfile([[0, -0.15], [0.12, -0.14], [0.19, -0.07], [0.21, 0.02], [0.2, 0.03], [0.18, -0.06], [0.11, -0.12], [0, -0.13]], 2), { seg: 24, smooth: true, rim: 9 }).at(...B);
  const soup = lathe([[0, -0.12], [0.11, -0.11], [0.17, -0.05], [0.185, 0], [0, 0]], { seg: 20, smooth: true }).at(...B);
  const handle = tube([[0.19, -0.05, B[2] + 0.02], [0.32, 0.0, 0.42], [0.46, 0.05, 0.72], [0.5, 0.06, 0.9]], 0.022, { radial: 7, seg: 16 });
  const hook = tube([[0.5, 0.06, 0.9], [0.52, 0.06, 0.96], [0.47, 0.06, 0.98]], 0.018, { radial: 6, seg: 6 });
  const stand = [extrude(roundRect(0.6, 0.4, 0.05, 3), 0.04, 0.01).at(0.1, 0, 0), cylinder(0.025, 0.95, { seg: 8 }).at(0.6, 0.12, 0.04), box(0.2, 0.04, 0.03).at(0.52, 0.12, 0.98)];
  const ring = lathe([[0.17, 0], [0.22, 0], [0.22, 0.03], [0.17, 0.03]], { seg: 20 }).at(B[0], B[1], 0.04);
  const props3 = [cylinder(0.02, 0.05, { seg: 6 }).at(-0.1, 0.1, 0.04), cylinder(0.02, 0.05, { seg: 6 }).at(0.1, 0.1, 0.04), cylinder(0.02, 0.05, { seg: 6 }).at(0, -0.15, 0.04)];
  const S0 = B[2] - 0.12;
  return {
    parts: [part('stand', 'wood', null, ...stand, ...props3), part('ring', 'iron', null, ring), part('soup', 'water', p.tone ?? 'c', soup), part('bowl', 'steel', null, bowl), part('handle', 'steel', null, handle, hook)],
    anchors: { top: [0.3, 0, 1.0], bowl: [B[0], B[1], B[2] + 0.05], surface: [B[0], B[1], B[2]] },
    sockets: { in: { at: [B[0], B[1], B[2] + 0.05], dir: [0, 0, 1] } },
    channels: { level: (m, v) => m.pose('soup', scaleAbout([B[0], B[1], S0], 0.6 + 0.4 * clamp01(v), 0.6 + 0.4 * clamp01(v), Math.max(0.05, clamp01(v)))), heat: heat(['bowl', 'soup']) },
    ranges: { level: [0, 1, 0.7], heat: [0, 1, 0] },
    footprint: { w: 0.8, d: 0.45 }, eye: [0, -0.3, 0.4],
  };
});

// ---------------------------------------------------------------- coin-stack: pan loads

/** Loads that sit on a balance pan by count: slotted brass weights on a peg, or folded paper slips. */
export const panLoad = prop('economy', (p, rng) => {
  const slips = /slip|paper|note|card|vote/i.test(p.variant ?? '');
  const n = Math.max(1, Math.min(10, Math.round(p.count ?? 6)));
  const unit = slips
    ? (i) => box(0.3, 0.2, 0.014, { over: 0 }).rot(0, 0, rng.range(-0.25, 0.25)).at(rng.range(-0.02, 0.02), rng.range(-0.02, 0.02), 0.03 + 0.018 * i)
    : (i) => lathe([[0.03, 0], [0.13, 0], [0.135, 0.008], [0.135, 0.034], [0.13, 0.042], [0.03, 0.042]], { seg: 20, cut: 0.35, cap: true }).rot(0, 0, i * 0.7).at(0, 0, 0.03 + 0.044 * i);
  const items = Array.from({ length: n }, (_, i) => part(`load${i}`, slips ? 'paper' : 'brass', slips ? p.tone ?? null : null, unit(i)));
  const base = slips ? [extrude(roundRect(0.4, 0.3, 0.03, 3), 0.03, 0.008)] : [lathe([[0, 0], [0.16, 0], [0.17, 0.015], [0.16, 0.03], [0, 0.03]], { seg: 20 }), cylinder(0.018, 0.06 + 0.044 * n, { seg: 6 })];
  const tally = decal((pen) => { for (let i = 0; i < n; i += 1) pen.line([[-0.22, 0.03 + (slips ? 0.018 : 0.044) * i + 0.02], [-0.18, 0.03 + (slips ? 0.018 : 0.044) * i + 0.02]]); }).upright().at(0, -0.16, 0);
  const H = 0.03 + (slips ? 0.018 : 0.044) * n;
  return {
    parts: [part('base', slips ? 'wood' : 'iron', null, ...base), ...items, { id: 'tally', solid: decal(() => {}).geometry, strokes: tally.strokes, silhouette: false, material: 'ink', tone: null }],
    anchors: { top: [0, 0, H + 0.04], base: [0, 0, 0] },
    sockets: { top: { at: [0, 0, H], dir: [0, 0, 1] } },
    channels: { count: count('load'), height: (m, v) => count('load')(m, clamp01(v) * n), glow: glow('load*', 'wax', 'c', 0.4) },
    ranges: { count: [0, n, n] },
    footprint: { w: 0.45, d: 0.35 }, eye: [0, -0.2, 0.2],
  };
});

export { windTurbine, orrery, inclinePlane, enzymeRibbon, neuronFull } from './round4b.js';
