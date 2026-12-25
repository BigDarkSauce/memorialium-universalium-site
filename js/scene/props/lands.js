// Round 3: the registry's props of land, water, trade and record that had no builder yet:
// reservoir, river, map-tile, city, fort, road, bridge, ship, market-stall, vault, ledger-book.
// Each drives exactly the channels js/core/scene/registry.js lists for it (speed is kept by makeProp
// and drawn by the runtime as markers along the prop's first path).

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, ribbon, decal, roundRect, oval, TAU, glow, count, level, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const prop = (family, build) => ({ family, build });
/** A gabled roof over a w x d plan, ridge along y. */
const gable = (w, d, h) => extrude([[-w / 2, 0], [w / 2, 0], [0, h]], d, 0).upright().at(0, d / 2, 0);
/** Battlements along x: n teeth on a wall top. */
const teeth = (len, n, t = 0.05, h = 0.06) => Array.from({ length: n }, (_, i) => box(len / (2 * n - 1), t, h, { over: 0 }).at(-len / 2 + (len / (2 * n - 1)) * (2 * i + 0.5), 0, 0));

// ---------------------------------------------------------------- reservoir

/** A reservoir: a banked basin of water behind a stone dam with a sluice, and a staff that shows the level. */
export const reservoir = prop('vessels', () => {
  const [RX, RY] = [1.0, 0.72];
  const flat = (s) => s.scale(1, RY / RX, 1);
  const bank = flat(lathe([[0, 0], [RX, 0], [RX, 0.1], [RX - 0.1, 0.34], [RX - 0.2, 0.34], [RX - 0.3, 0.1], [0, 0.06]], { seg: 32 }));
  const water = flat(lathe([[0, 0.07], [RX - 0.29, 0.07], [RX - 0.21, 0.31], [0, 0.31]], { seg: 28, rim: 9 }));
  const dam = [box(0.5, 0.16, 0.42).at(0.1, -RY + 0.1, 0), box(0.56, 0.2, 0.04).at(0.1, -RY + 0.1, 0.42)];
  const sluice = [box(0.16, 0.03, 0.2, { over: 0.004 }).at(0.1, -RY + 0.01, 0.04), cylinder(0.012, 0.3, { seg: 6 }).at(0.1, -RY + 0.1, 0.46), torus(0.06, 0.012, { radial: 5, seg: 12 }).at(0.1, -RY + 0.1, 0.76)];
  const spill = tube([[0.1, -RY - 0.01, 0.1], [0.1, -RY - 0.12, 0.08], [0.14, -RY - 0.2, 0.06]], 0.035, { radial: 6, taper: (t) => 1 + 0.5 * t });
  const staff = box(0.03, 0.012, 0.42, { over: 0 }).at(-0.3, -RY + 0.3, 0.06);
  const marks = Array.from({ length: 6 }, (_, i) => [[-0.315, -RY + 0.293, 0.1 + 0.06 * i], [-0.285 + (i % 2 ? 0 : 0.03), -RY + 0.293, 0.1 + 0.06 * i]]);
  const post = part('staff', 'paper', null, staff);
  post.strokes.push(...marks);
  const ripples = [0.3, 0.52].map((r) => Array.from({ length: 25 }, (_, i) => { const a = (TAU * i) / 24; return [r * Math.cos(a), r * (RY / RX) * Math.sin(a), 0.312]; }));
  const lake = part('water', 'water', null, water);
  lake.strokes.push(...ripples);
  const rocks = [[-0.7, 0.3], [0.62, 0.38], [-0.4, -0.52]].map(([x, y]) => sphere(0.07, { seg: 6, rows: 4, squash: [1.2, 1, 0.6], bare: true }).at(x, y, 0.33));
  return {
    parts: [part('bank', 'clay', 'e', bank), with_(part('rocks', 'stone', null, ...rocks), { outline: 0.6 }), lake, part('dam', 'stone', null, ...dam), part('sluice', 'iron', null, ...sluice), part('spill', 'water', null, spill), post],
    anchors: { surface: [0, 0, 0.32], dam: [0.1, -RY, 0.44], top: [0, 0, 0.5], outlet: [0.14, -RY - 0.2, 0.02] },
    sockets: { out: { at: [0.1, -RY - 0.05, 0.08], dir: [0, -1, 0] }, in: { at: [0, RY - 0.1, 0.36], dir: [0, 1, 0] } },
    channels: { level: (m, v) => { m.pose('water', scaleAbout([0, 0, 0.07], 1, 1, Math.max(0.05, clamp01(v)))); m.show('spill', v > 0.25); } },
    ranges: { level: [0, 1, 0.75] },
    paths: { out: [[0, 0, 0.3], [0.1, -RY + 0.1, 0.2], [0.14, -RY - 0.2, 0.02]] },
    footprint: { w: 2 * RX, d: 2 * RY + 0.2 }, eye: [0, -0.3, 0.4],
  };
});

// ---------------------------------------------------------------- river

/** A stretch of river winding across a strip of land, from a spring on the left to its mouth on the right. */
export const river = prop('organisms', (_, rng) => {
  const [W, D, Z] = [2.1, 0.96, 0.07];
  const course = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [-W / 2 + 0.06 + (W - 0.12) * t, 0.24 * Math.sin(t * TAU * 1.15 + 0.5) * (0.5 + 0.5 * t), Z + 0.004]; });
  const land = extrude(roundRect(W, D, 0.08, 3), Z, 0.02);
  const widths = [0.13, 0.22, 0.34];
  const waters = widths.map((w, i) => with_(part(`water${i}`, 'water', null, ribbon(course.map(([x, y, z]) => [x, y, z + 0.003 * (2 - i)]), w, { taper: (t) => 0.55 + 0.6 * t })), { outline: i === 2 ? 0.5 : 0 }));
  const stones = Array.from({ length: 7 }, (_, i) => { const c = course[3 + i * 3]; const s = i % 2 ? 1 : -1; return sphere(0.04 + 0.015 * (i % 3), { seg: 6, rows: 4, squash: [1.3, 1, 0.6], bare: true }).at(c[0] + rng.range(-0.03, 0.03), c[1] + s * (0.2 + 0.03 * (i % 3)), Z + 0.01); });
  const reeds = Array.from({ length: 8 }, (_, i) => { const c = course[2 + i * 3]; const s = i % 2 ? -1 : 1; return cylinder(0.008, 0.1 + 0.03 * (i % 3), { r2: 0.002, seg: 4 }).at(c[0], c[1] + s * 0.26, Z); });
  const trees = [[-0.7, 0.36], [0.2, -0.38], [0.8, 0.38]].flatMap(([x, y]) => [cylinder(0.02, 0.1, { seg: 5 }).at(x, y, Z), sphere(0.1, { seg: 8, rows: 6, squash: [1, 1, 1.2], bare: true }).at(x, y, Z + 0.2)]);
  const flowMarks = [0.25, 0.5, 0.75].map((t) => { const c = course[Math.round(t * 24)]; return [[c[0] - 0.05, c[1] + 0.03, Z + 0.012], [c[0], c[1], Z + 0.012], [c[0] - 0.05, c[1] - 0.03, Z + 0.012]]; });
  const ground = part('land', 'leaf', 'e', land);
  ground.strokes.push(...flowMarks);
  return {
    parts: [ground, ...waters, with_(part('stones', 'stone', null, ...stones), { outline: 0.6 }), with_(part('reeds', 'leaf', 'c', ...reeds), { outline: 0.3 }), with_(part('trees', 'leaf', null, ...trees), { outline: 0.6 })],
    anchors: { spring: course[0], mouth: course[24], top: [0, 0, 0.32], mid: course[12] },
    sockets: { in: { at: course[0], dir: [-1, 0, 0] }, out: { at: course[24], dir: [1, 0, 0] } },
    channels: {
      // width: the river in a dry season, an ordinary one and in flood. level: how high the water stands in its bed
      width: (m, v) => waters.forEach((q, i) => m.show(q.id, i <= Math.round(clamp01(v) * 2))),
      level: (m, v) => m.pose(waters.map((q) => q.id), shift(0, 0, clamp01(v) * 0.04)),
    },
    ranges: { width: [0, 1, 0.5], level: [0, 1, 0.3] },
    paths: { flow: course.map(([x, y, z]) => [x, y, z + 0.05]) },
    footprint: { w: W, d: D }, eye: [0, -0.3, 0.3],
  };
});

// ---------------------------------------------------------------- map-tile

/** A map laid flat: sea and a coast of land, a graticule and a compass rose, with one territory picked out in colour. */
export const mapTile = prop('history', (p) => {
  const [W, D, Z] = [1.9, 1.5, 0.03];
  const sheet = extrude(roundRect(W, D, 0.02, 2), Z, 0.006);
  const coast = [[-0.8, -0.6], [-0.2, -0.64], [0.1, -0.5], [0.36, -0.56], [0.5, -0.3], [0.38, -0.05], [0.6, 0.2], [0.5, 0.5], [0.1, 0.62], [-0.3, 0.5], [-0.84, 0.6]];
  const land = extrude(coast, 0.018, 0, { corner: 9 }).at(0, 0, Z);
  const R = [-0.3, 0.0];
  const realm = extrude(oval(0.36, 0.3, 9, 0.3).map(([x, y], i) => [x * (1 + 0.14 * Math.sin(i * 2.1)), y * (1 + 0.14 * Math.cos(i * 1.7))]), 0.012, 0, { corner: 9 }).at(R[0], R[1], Z + 0.018);
  const border = part('realm', 'cloth', p.tone ?? 'a', realm);
  const towns = [[-0.36, 0.06], [-0.1, -0.3], [0.3, 0.3], [-0.6, -0.4]].map(([x, y]) => cylinder(0.03, 0.03, { seg: 8 }).at(x, y, Z + 0.03));
  const rose = decal((pen) => { pen.ring(0.72, -0.5, 0.11, 14).line([[0.72, -0.64], [0.72, -0.36]]).line([[0.58, -0.5], [0.86, -0.5]]).line([[0.7, -0.4], [0.72, -0.34], [0.74, -0.4]]); pen.text('N', 0.72, -0.28, 0.05); }).at(0, 0, Z);
  const grid = decal((pen) => { for (const x of [-0.6, -0.2, 0.2, 0.6]) pen.line([[x, -D / 2 + 0.05], [x, D / 2 - 0.05]]); for (const y of [-0.4, 0, 0.4]) pen.line([[-W / 2 + 0.05, y], [W / 2 - 0.05, y]]); pen.rect(0, 0, W - 0.08, D - 0.08); }).at(0, 0, Z + 0.019);
  const hills = [[0.2, 0.0], [0.28, 0.06], [0.1, 0.34]].map(([x, y]) => [[x - 0.05, y - 0.02, Z + 0.02], [x, y + 0.04, Z + 0.02], [x + 0.05, y - 0.02, Z + 0.02]]);
  const ground = part('land', 'clay', 'e', land);
  ground.strokes.push(...hills);
  const roll = [-1, 1].map((s) => cylinder(0.035, D + 0.04, { seg: 8 }).alongY().at(s * (W / 2 + 0.02), -D / 2 - 0.02, 0.035));
  return {
    parts: [part('sea', 'cloth', 'b', sheet), ground, border, part('grid', 'ink', null, grid), part('rose', 'ink', null, rose), with_(part('towns', 'ink', null, ...towns), { outline: 0.4 }), part('rolls', 'paper', 'c', ...roll)],
    anchors: { realm: [R[0], R[1], Z + 0.05], top: [0, 0, 0.1], coast: [0.5, -0.3, Z + 0.03] },
    sockets: { on: { at: [R[0], R[1], Z + 0.03], dir: [0, 0, 1] } },
    // width: how far the territory reaches. glow: it is picked out
    channels: { width: (m, v) => m.pose('realm', scaleAbout([R[0], R[1], Z + 0.018], 0.45 + 0.75 * clamp01(v), 0.45 + 0.75 * clamp01(v), 1)), glow: glow(['realm'], 'ember', 'c', 0.6) },
    ranges: { width: [0, 1, 0.6], glow: [0, 1, 0] },
    footprint: { w: W + 0.1, d: D }, eye: [0, -0.3, 0.15],
  };
});

// ---------------------------------------------------------------- city

/** A town inside its wall: houses of several heights, a hall with a spire, a gate in front. `count` is how many houses stand. */
export const city = prop('history', () => {
  const [W, D] = [1.7, 1.4];
  const ground = extrude(roundRect(W, D, 0.1, 3), 0.04, 0.012);
  const plots = [[-0.5, 0.3, 0.3, 0.34], [-0.1, 0.34, 0.26, 0.5], [0.3, 0.36, 0.3, 0.4], [0.58, 0.02, 0.24, 0.3], [-0.56, -0.1, 0.26, 0.26], [0.2, -0.06, 0.24, 0.44], [-0.2, -0.1, 0.22, 0.3], [0.5, 0.4, 0.2, 0.56]];
  const tones = ['c', 'e', 'c', 'a', 'e', 'c', 'a', 'e'];
  const houses = plots.flatMap(([x, y, w, h], i) => [
    part(`h${i}-walls`, 'clay', tones[i], box(w, w * 0.8, h).at(x, y, 0.04)),
    part(`h${i}-roof`, 'cloth', i % 3 === 1 ? 'd' : 'a', gable(w + 0.04, w * 0.8 + 0.04, w * 0.42).at(x, y, 0.04 + h)),
  ]);
  const hall = [box(0.3, 0.3, 0.5).at(-0.14, 0.04, 0.04), cylinder(0.16, 0.5, { r2: 0, seg: 4 }).rot(0, 0, PI / 4).at(-0.14, 0.04, 0.54)];
  const wallLine = (x0, x1, y) => [box(Math.abs(x1 - x0), 0.06, 0.2).at((x0 + x1) / 2, y, 0.04), ...teeth(Math.abs(x1 - x0), 5).map((t) => t.at((x0 + x1) / 2, y, 0.24))];
  const walls = [...wallLine(-W / 2 + 0.1, -0.16, -D / 2 + 0.12), ...wallLine(0.16, W / 2 - 0.1, -D / 2 + 0.12)];
  const towers = [[-W / 2 + 0.1, -D / 2 + 0.12], [W / 2 - 0.1, -D / 2 + 0.12], [-0.16, -D / 2 + 0.12], [0.16, -D / 2 + 0.12]].map(([x, y]) => cylinder(0.075, 0.32, { seg: 8 }).at(x, y, 0.04));
  const arch = box(0.3, 0.07, 0.07).at(0, -D / 2 + 0.12, 0.26);
  const tall = houses.map((q) => q.id);
  return {
    parts: [part('ground', 'leaf', 'e', ground), part('wall', 'stone', null, ...walls, ...towers, arch), part('hall', 'stone', 'c', ...hall), ...houses],
    anchors: { gate: [0, -D / 2 + 0.1, 0.2], spire: [-0.14, 0.04, 1.04], top: [0, 0, 1.04] },
    sockets: { gate: { at: [0, -D / 2, 0.04], dir: [0, -1, 0] } },
    channels: {
      count: (m, v) => plots.forEach((_, i) => m.show(m.ids(`h${i}-`), i < Math.round(v))),
      // height: the houses grow taller as the town does
      height: (m, v) => m.pose(tall, scaleAbout([0, 0, 0.04], 1, 1, 0.5 + 0.7 * clamp01(v))),
    },
    ranges: { count: [0, plots.length, 6], height: [0, 1, 0.7] },
    footprint: { w: W, d: D }, eye: [0, -0.6, 0.4],
  };
});

// ---------------------------------------------------------------- fort

/** A castle: a square curtain wall with a round tower at each corner, a gatehouse in front and a keep with a flag inside. */
export const fort = prop('history', (p) => {
  const S = 0.5; // half the side of the curtain
  const H = 0.4;
  const mound = lathe([[0, 0], [0.78, 0], [0.74, 0.06], [0, 0.07]], { seg: 24 });
  const side = (a) => { const wall = [box(2 * S, 0.07, H).at(0, -S, 0), ...teeth(2 * S, 6).map((t) => t.at(0, -S, H))]; return wall.map((s) => s.rot(0, 0, a)); };
  const curtain = [0, PI / 2, PI, -PI / 2].flatMap(side).map((s) => s.at(0, 0, 0.06));
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const towers = corners.map(([sx, sy], i) => part(`tower${i}`, 'stone', 'c', cylinder(0.13, H + 0.2, { seg: 12 }).at(sx * S, sy * S, 0.06), lathe([[0.13, 0], [0.16, 0.02], [0.16, 0.08], [0.13, 0.08]], { seg: 12 }).at(sx * S, sy * S, H + 0.24), cylinder(0.15, 0.2, { r2: 0, seg: 12 }).at(sx * S, sy * S, H + 0.32)));
  const gatehouse = [box(0.3, 0.16, H + 0.12).at(0, -S, 0.06), ...teeth(0.3, 3).map((t) => t.at(0, -S - 0.05, H + 0.18))];
  const door = extrude([[-0.08, 0], [0.08, 0], [0.08, 0.14], [0.04, 0.2], [-0.04, 0.2], [-0.08, 0.14]], 0.02, 0, { corner: 9 }).upright().at(0, -S - 0.082, 0.06);
  const keep = [box(0.4, 0.4, 0.66).at(0, 0.05, 0.06), ...[0, PI / 2, PI, -PI / 2].flatMap((a) => teeth(0.4, 4).map((t) => t.at(0, -0.2, 0).rot(0, 0, a).at(0, 0.05, 0.72)))];
  const pole = cylinder(0.01, 0.3, { seg: 5 }).at(0, 0.05, 0.72);
  const flag = extrude([[0, 0], [0.2, 0.045], [0, 0.09]], 0.008, 0, { corner: 9 }).upright().at(0.01, 0.054, 0.92);
  const slits = decal((pen) => { for (const x of [-0.1, 0.1]) for (const z of [0.3, 0.5]) pen.line([[x, z], [x, z + 0.07]]); }).upright().at(0, -0.152, 0.06);
  return {
    parts: [part('mound', 'leaf', 'e', mound), part('curtain', 'stone', null, ...curtain), ...towers, part('gatehouse', 'stone', 'c', ...gatehouse), part('door', 'wood', null, door), part('keep', 'stone', null, ...keep), part('slits', 'ink', null, slits), part('pole', 'wood', null, pole), part('flag', 'cloth', p.tone ?? 'a', flag)],
    anchors: { gate: [0, -S - 0.1, 0.16], keep: [0, 0.05, 0.8], top: [0, 0.05, 1.04] },
    sockets: { gate: { at: [0, -S - 0.1, 0.06], dir: [0, -1, 0] } },
    channels: {
      // height: how high the keep stands over its walls. count: how many towers the wall has
      height: (m, v) => { const k = 0.6 + 0.6 * clamp01(v); m.pose(['keep', 'slits'], scaleAbout([0, 0, 0.06], 1, 1, k)); m.pose(['pole', 'flag'], shift(0, 0, 0.66 * (k - 1))); },
      count: (m, v) => towers.forEach((q, i) => m.show(q.id, i < Math.max(1, Math.round(v)))),
    },
    ranges: { height: [0, 1, 0.66], count: [1, 4, 4] },
    footprint: { w: 1.56, d: 1.56 }, eye: [0, -0.7, 0.4],
  };
});

// ---------------------------------------------------------------- road

/** A paved road between two kerbs, with a milestone, a signpost and a traveller's cart on it. */
export const road = prop('history', () => {
  const [L, Wd, Z] = [2.1, 0.44, 0.03];
  const verge = extrude(roundRect(L, 0.9, 0.06, 3), Z, 0.01);
  const way = box(L - 0.04, Wd, 0.022, { over: 0 }).at(0, 0, Z);
  const kerbs = [-1, 1].map((s) => box(L - 0.04, 0.03, 0.04, { over: 0 }).at(0, s * (Wd / 2 + 0.015), Z));
  const dashes = decal((pen) => { for (let i = 0; i < 9; i += 1) pen.line([[-L / 2 + 0.14 + i * 0.23, 0], [-L / 2 + 0.26 + i * 0.23, 0]]); }).at(0, 0, Z + 0.022);
  const setts = decal((pen) => { for (let i = 0; i < 16; i += 1) { const x = -L / 2 + 0.1 + i * 0.125; pen.line([[x, 0.07], [x, Wd / 2 - 0.02]]).line([[x + 0.06, -0.07], [x + 0.06, -Wd / 2 + 0.02]]); } }).at(0, 0, Z + 0.022);
  const stone = [box(0.08, 0.05, 0.16).at(-0.6, 0.34, Z), cylinder(0.04, 0.05, { seg: 8 }).alongY().at(-0.6, 0.315, Z + 0.16)];
  const sign = [cylinder(0.012, 0.4, { seg: 6 }).at(0.5, 0.36, Z), extrude([[0, -0.035], [0.2, -0.035], [0.25, 0], [0.2, 0.035], [0, 0.035]], 0.014, 0, { corner: 9 }).upright().at(0.48, 0.367, Z + 0.34)];
  const cart = [box(0.3, 0.2, 0.09).at(0, 0, 0.09), ...[-1, 1].map((s) => torus(0.07, 0.014, { radial: 5, seg: 12 }).upright().at(0, s * 0.115, 0.07)), tube([[0.15, 0, 0.12], [0.36, 0, 0.1]], 0.01, { radial: 4 })];
  return {
    parts: [part('verge', 'leaf', 'e', verge), part('way', 'stone', null, way), part('kerbs', 'stone', 'c', ...kerbs), part('setts', 'ink', null, setts), part('dashes', 'paper', null, dashes), part('milestone', 'stone', 'c', ...stone), part('sign', 'wood', null, ...sign), part('cart', 'wood', 'c', ...cart.map((s) => s.at(-0.2, -0.08, Z + 0.022)))],
    anchors: { from: [-L / 2, 0, Z + 0.03], to: [L / 2, 0, Z + 0.03], top: [0, 0, 0.36], sign: [0.6, 0.36, 0.42] },
    sockets: { a: { at: [-L / 2, 0, Z], dir: [-1, 0, 0] }, b: { at: [L / 2, 0, Z], dir: [1, 0, 0] } },
    // width: how broad the carriageway is
    channels: { width: (m, v) => { const k = 0.55 + 0.75 * clamp01(v); m.pose(['way', 'setts', 'kerbs'], scaleAbout([0, 0, 0], 1, k, 1)); } },
    ranges: { width: [0, 1, 0.6] },
    paths: { run: [[-L / 2, -0.08, Z + 0.08], [L / 2, -0.08, Z + 0.08]] },
    footprint: { w: L, d: 0.9 }, eye: [-0.8, -0.08, 0.2],
  };
});

// ---------------------------------------------------------------- bridge

/** A stone bridge of one arch from bank to bank, with parapets, over a stream. */
export const bridge = prop('argument', () => {
  const [L, H, Wd] = [1.5, 0.5, 0.42];
  const side = [[-L / 2, 0], ...Array.from({ length: 13 }, (_, i) => { const a = PI - (PI * i) / 12; return [0.5 * Math.cos(a), 0.34 * Math.sin(a)]; }), [L / 2, 0], [L / 2, H - 0.08], [0.3, H], [-0.3, H], [-L / 2, H - 0.08]];
  const span = extrude(side, Wd, 0, { corner: 0.9 }).upright().at(0, Wd / 2, 0.05);
  const voussoirs = Array.from({ length: 7 }, (_, i) => { const a = (PI * (i + 0.5)) / 7; return [[0.5 * Math.cos(a), -Wd / 2 - 0.002, 0.05 + 0.34 * Math.sin(a)], [0.58 * Math.cos(a), -Wd / 2 - 0.002, 0.05 + 0.42 * Math.sin(a)]]; });
  const body = part('span', 'stone', null, span);
  body.strokes.push(...voussoirs);
  const deckLine = [[-L / 2, H - 0.08], [-0.3, H], [0.3, H], [L / 2, H - 0.08]];
  const parapet = (s) => extrude([...deckLine, ...deckLine.slice().reverse().map(([x, z]) => [x, z + 0.09])], 0.04, 0, { corner: 9 }).upright().at(0, s * (Wd / 2 - 0.02) + 0.02, 0.05);
  const banks = [-1, 1].map((s) => extrude(roundRect(0.44, 0.9, 0.06, 2), 0.05, 0.01).at(s * (L / 2 + 0.06), 0, 0));
  const stream = box(L - 0.36, 0.9, 0.02, { over: 0 }).at(0, 0, 0);
  const ripples = [-0.25, 0.1, 0.3].map((y, i) => [[-0.3 + 0.1 * i, y, 0.022], [-0.1 + 0.1 * i, y + 0.02, 0.022], [0.1 + 0.1 * i, y, 0.022]]);
  const water = part('stream', 'water', null, stream);
  water.strokes.push(...ripples);
  const all = ['span', 'parapets'];
  const set = (m) => {
    const [w, l] = [m.values.w ?? 0.6, m.values.l ?? 1];
    const [ky, kx] = [0.5 + 0.8 * w, 0.6 + 0.4 * l];
    m.pose(all, scaleAbout([0, 0, 0], kx, ky, 1));
    m.pose('stream', scaleAbout([0, 0, 0], kx, 1, 1));
    m.pose('bankL', shift(-(L / 2) * (kx - 1), 0, 0)); m.pose('bankR', shift((L / 2) * (kx - 1), 0, 0));
  };
  return {
    parts: [water, part('bankL', 'leaf', 'e', banks[0]), part('bankR', 'leaf', 'e', banks[1]), body, part('parapets', 'stone', 'c', parapet(-1), parapet(1))],
    anchors: { crown: [0, 0, 0.05 + H], from: [-L / 2 - 0.1, 0, 0.5], to: [L / 2 + 0.1, 0, 0.5], top: [0, 0, 0.05 + H + 0.1], under: [0, -Wd / 2, 0.2] },
    sockets: { a: { at: [-L / 2 - 0.1, 0, 0.47], dir: [-1, 0, 0] }, b: { at: [L / 2 + 0.1, 0, 0.47], dir: [1, 0, 0] } },
    // width: how broad the deck is. length: how far it spans
    channels: { width: (m, v) => { m.values.w = clamp01(v); set(m); }, length: (m, v) => { m.values.l = clamp01(v); set(m); } },
    ranges: { width: [0, 1, 0.6], length: [0, 1, 1] },
    paths: { over: [[-L / 2, 0, 0.5], [-0.3, 0, 0.58], [0.3, 0, 0.58], [L / 2, 0, 0.5]] },
    footprint: { w: L + 0.56, d: 0.9 }, eye: [-0.6, 0, 0.7],
  };
});

// ---------------------------------------------------------------- ship

/** A small merchant ship under sail on a patch of sea; `count` is the cargo on her deck. */
export const ship = prop('economy', (p) => {
  const [L, B, HH] = [1.5, 0.42, 0.26];
  const plan = [[-L / 2, -B * 0.36], [-L / 2 + 0.1, -B / 2], [L * 0.2, -B / 2], [L / 2, 0], [L * 0.2, B / 2], [-L / 2 + 0.1, B / 2], [-L / 2, B * 0.36]];
  const shape = (q) => { const t = q[2] / HH; const x = q[0] / (L / 2); return [q[0] * (0.86 + 0.14 * t), q[1] * (0.5 + 0.5 * t), q[2] + 0.07 * x * x * (0.4 + 0.6 * t)]; };
  const hull = extrude(plan, HH, 0.02, { corner: 9 }).warp(shape, 50).at(0, 0, 0.06);
  const wale = extrude(plan.map(([x, y]) => [x * 1.01, y * 1.03]), 0.035, 0, { corner: 9 }).warp((q) => { const x = q[0] / (L / 2); return [q[0], q[1], q[2] + 0.07 * x * x]; }).at(0, 0, 0.06 + HH - 0.02);
  const deckZ = 0.06 + HH + 0.02;
  const mast = [cylinder(0.022, 1.0, { r2: 0.012, seg: 8 }).at(0.05, 0, deckZ - 0.1), cylinder(0.012, 0.74, { seg: 6 }).alongY().at(0.05, -0.37, deckZ + 0.8)];
  const sail = extrude([[-0.36, 0], [0.36, 0], [0.31, 0.56], [-0.31, 0.56]], 0.012, 0, { corner: 9 }).rot(PI / 2, 0, PI / 2).warp((q) => [q[0] + 0.1 * Math.sin((PI * (q[2]) / 0.56)) * (1 - (q[1] / 0.4) ** 2), q[1], q[2]], 60).at(0.07, 0, deckZ + 0.2);
  const jib = extrude([[0, 0], [0.5, 0], [0, 0.6]], 0.01, 0, { corner: 9 }).upright().at(0.1, 0.005, deckZ + 0.12);
  const pennant = extrude([[0, 0], [-0.16, 0.03], [0, 0.06]], 0.008, 0, { corner: 9 }).upright().at(0.05, 0.004, deckZ + 0.92);
  const castle = box(0.26, B * 0.7, 0.1).at(-L / 2 + 0.2, 0, deckZ);
  const rudder = box(0.03, 0.02, 0.24).at(-L / 2 - 0.02, 0, 0.04);
  const cargo = [[-0.2, -0.08], [-0.2, 0.08], [0.3, 0], [-0.36, 0], [0.42, 0]].map(([x, y], i) => part(`cargo${i}`, 'wood', i % 2 ? 'c' : null, box(0.11, 0.11, 0.1).at(x, y, deckZ)));
  const sea = lathe([[0, 0], [0.95, 0], [0.95, 0.05], [0, 0.07]], { seg: 28 }).scale(1, 0.55, 1);
  const waves = [0.5, 0.75].map((r) => Array.from({ length: 13 }, (_, i) => { const a = PI + (PI * i) / 12; return [r * Math.cos(a), r * 0.55 * Math.sin(a), 0.066 - 0.015 * r]; }));
  const water = part('sea', 'water', null, sea);
  water.strokes.push(...waves);
  const planks = [0.14, 0.22].map((z) => [[-L / 2 + 0.05, -B / 2 * (0.5 + 0.5 * (z - 0.06) / HH) - 0.004, z], [L * 0.3, -B / 2 * (0.5 + 0.5 * (z - 0.06) / HH) - 0.004, z + 0.01]]);
  const body = part('hull', 'wood', 'c', hull, rudder);
  body.strokes.push(...planks);
  return {
    parts: [water, body, part('wale', 'wood', null, wale, castle), part('mast', 'wood', 'd', ...mast), part('sail', 'paper', null, sail, jib), part('pennant', 'cloth', p.tone ?? 'a', pennant), ...cargo],
    anchors: { bow: [L / 2, 0, 0.42], stern: [-L / 2, 0, 0.36], deck: [0, 0, deckZ], top: [0.05, 0, deckZ + 0.94], sail: [0.14, -0.1, deckZ + 0.5] },
    sockets: { deck: { at: [0, 0, deckZ], dir: [0, 0, 1] } },
    channels: { count: count('cargo') },
    ranges: { count: [0, cargo.length, 3] },
    paths: { wake: [[-0.9, 0, 0.07], [0.9, 0, 0.07]] },
    footprint: { w: 1.9, d: 1.04 }, eye: [0, -0.3, deckZ + 0.2],
  };
});

// ---------------------------------------------------------------- market-stall

/** A market stall: a trestle counter under a striped awning, with trays of goods. `count` is how many trays are stocked. */
export const marketStall = prop('economy', (p) => {
  const [W, D, T] = [1.1, 0.6, 0.42];
  const top = box(W, D, 0.04).at(0, 0, T);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => box(0.04, 0.04, T).at(sx * (W / 2 - 0.06), sy * (D / 2 - 0.06), 0));
  const skirt = box(W - 0.02, 0.012, T - 0.12, { over: 0 }).at(0, -D / 2 + 0.03, 0.1);
  const posts = [[-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.018, 1.1, { seg: 6 }).at(sx * (W / 2 - 0.02), sy * (D / 2 - 0.02), 0)).concat([[-1, -1], [1, -1]].map(([sx, sy]) => cylinder(0.018, 0.92, { seg: 6 }).at(sx * (W / 2 - 0.02), sy * (D / 2 - 0.02), 0)));
  const N = 7;
  const tilt = Math.atan2(0.18, D + 0.16);
  const strip = (i) => box(W / N + 0.002, Math.hypot(D + 0.16, 0.18), 0.016, { over: 0 }).rot(tilt, 0, 0).at(-W / 2 + (W / N) * (i + 0.5), -0.04, 1.0);
  const red = Array.from({ length: N }, (_, i) => (i % 2 === 0 ? strip(i) : null)).filter(Boolean);
  const white = Array.from({ length: N }, (_, i) => (i % 2 === 1 ? strip(i) : null)).filter(Boolean);
  const valance = Array.from({ length: N }, (_, i) => extrude([[-W / N / 2, 0], [W / N / 2, 0], [0, -0.09]], 0.01, 0, { corner: 9 }).upright().at(-W / 2 + (W / N) * (i + 0.5), -D / 2 - 0.12, 0.92));
  const trays = [-0.38, -0.13, 0.13, 0.38].flatMap((x, i) => {
    const tray = box(0.2, 0.3, 0.035).at(x, -0.06, T + 0.04);
    const fruit = Array.from({ length: 6 }, (_, k) => sphere(0.04, { seg: 7, rows: 5, bare: k > 0 }).at(x - 0.05 + 0.1 * (k % 2), -0.16 + 0.1 * Math.floor(k / 2), T + 0.105));
    return [part(`tray${i}-box`, 'wood', 'c', tray), with_(part(`tray${i}-goods`, 'cloth', ['a', 'e', 'c', 'd'][i], ...fruit), { outline: 0.6 })];
  });
  const scale = [cylinder(0.008, 0.2, { seg: 5 }).at(0.46, 0.2, T + 0.04), box(0.2, 0.012, 0.012, { over: 0 }).at(0.46, 0.2, T + 0.24), ...[-1, 1].map((s) => lathe([[0, 0], [0.045, 0.01], [0.05, 0.02]], { seg: 8 }).at(0.46 + s * 0.09, 0.2, T + 0.14))];
  return {
    parts: [part('counter', 'wood', null, top, ...legs), part('skirt', 'cloth', 'd', skirt), part('posts', 'wood', 'd', ...posts), part('awning', 'cloth', p.tone ?? 'a', ...red, ...valance.filter((_, i) => i % 2 === 0)), part('awning2', 'paper', null, ...white, ...valance.filter((_, i) => i % 2 === 1)), ...trays, part('scale', 'brass', null, ...scale)],
    anchors: { counter: [0, -D / 2, T + 0.06], top: [0, 0, 1.12], goods: [0, -0.06, T + 0.16] },
    sockets: { front: { at: [0, -D / 2 - 0.2, 0], dir: [0, -1, 0] } },
    channels: { count: (m, v) => [0, 1, 2, 3].forEach((i) => m.show(`tray${i}-goods`, i < Math.round(v))) },
    ranges: { count: [0, 4, 3] },
    footprint: { w: W + 0.06, d: D + 0.34 }, eye: [0, -0.5, 0.7],
  };
});

// ---------------------------------------------------------------- vault

/** A strong-box with its round door swung open: ingots on the shelf (`count`) and a heap of coin below (`level`). */
export const vault = prop('economy', () => {
  const [W, D, H] = [0.8, 0.6, 0.86];
  const T = 0.07;
  const shellParts = [box(W, D, T).at(0, 0, 0.04), box(W, D, T).at(0, 0, 0.04 + H - T), box(T, D, H).at(-W / 2 + T / 2, 0, 0.04), box(T, D, H).at(W / 2 - T / 2, 0, 0.04), box(W, T, H).at(0, D / 2 - T / 2, 0.04)];
  const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.05, 0.04, { seg: 8 }).at(sx * (W / 2 - 0.08), sy * (D / 2 - 0.08), 0));
  const shelf = box(W - 2 * T, D - T - 0.04, 0.02, { over: 0 }).at(0, 0.0, 0.04 + H * 0.5);
  const lining = box(W - 2 * T, 0.01, H - 2 * T, { over: 0 }).at(0, D / 2 - T - 0.006, 0.04 + T);
  const doorY = -D / 2;
  const disc = lathe([[0, 0], [0.3, 0], [0.32, 0.02], [0.32, 0.06], [0.28, 0.08], [0, 0.08]], { seg: 24 }).rot(PI / 2, 0, 0).at(0, 0, 0);
  const wheel = [torus(0.11, 0.014, { radial: 5, seg: 16 }).upright().at(0, -0.13, 0), ...[0, PI / 3, (2 * PI) / 3].map((a) => box(0.22, 0.012, 0.012, { over: 0 }).at(0, -0.13, -0.006).rot(0, a, 0)), cylinder(0.02, 0.06, { seg: 6 }).alongY().at(0, -0.14, 0)];
  const C = [0, doorY, 0.04 + H / 2];
  // the door stands open on its hinge, swung out to the left
  const doorParts = [disc, ...wheel].map((s) => s.at(...C).apply(rotAbout([-0.32, doorY, 0], [0, 0, 1], -1.9)));
  const frame = lathe([[0.3, 0], [0.36, 0], [0.36, 0.02], [0.3, 0.02]], { seg: 24 }).rot(PI / 2, 0, 0).at(0, doorY + 0.012, 0.04 + H / 2);
  const bars = Array.from({ length: 6 }, (_, i) => part(`bar${i}`, 'brass', null, extrude([[-0.09, 0], [0.09, 0], [0.07, 0.05], [-0.07, 0.05]], 0.12, 0.006).upright().at(-0.2 + 0.2 * (i % 3), 0.02 + 0.06, 0.04 + H * 0.5 + 0.02 + 0.052 * Math.floor(i / 3))));
  const heap = lathe([[0, 0], [0.26, 0], [0.2, 0.08], [0.1, 0.16], [0, 0.19]], { seg: 14, rim: 9 }).scale(1, 0.7, 1).at(0, 0, 0.04 + T);
  return {
    parts: [part('body', 'iron', null, ...shellParts, ...feet), part('lining', 'cloth', 'a', lining), part('shelf', 'steel', null, shelf), part('frame', 'steel', null, frame), part('coin', 'brass', null, heap), ...bars, part('door', 'iron', 'd', ...doorParts)],
    anchors: { door: [-0.42, doorY - 0.3, 0.04 + H / 2], inside: [0, -0.05, 0.04 + H * 0.7], top: [0, 0, H + 0.06] },
    sockets: { in: { at: [0, doorY - 0.1, 0.04 + H / 2], dir: [0, -1, 0] } },
    channels: { count: count('bar'), level: level('coin', 0.04 + T, 0.02) },
    ranges: { count: [0, 6, 4], level: [0, 1, 0.6] },
    footprint: { w: W + 0.5, d: D + 0.5 }, eye: [0, -0.5, 0.5],
  };
});

// ---------------------------------------------------------------- ledger-book

/** An account book lying open: two leaves of ruled entries, a running total in the margin, a pen and an inkwell beside it. */
export const ledgerBook = prop('economy', (p) => {
  const [W, D, Z] = [0.42, 0.6, 0.03];
  const cover = extrude(roundRect(2 * W + 0.06, D + 0.04, 0.02, 2), Z, 0.008);
  const leafShape = (s) => extrude(roundRect(W, D, 0.01, 2), 0.05, 0.006).warp((q) => [q[0], q[1], q[2] + 0.02 * Math.sin((PI * (q[0] + W / 2)) / W) * (q[2] > 0.02 ? 1 : 0)], 50).at(s * (W / 2 + 0.004), 0, Z);
  const N = 8;
  const rows = Array.from({ length: N }, (_, i) => {
    const y = D / 2 - 0.1 - i * 0.055;
    const side = i < 4 ? -1 : 1;
    const yy = i < 4 ? y : D / 2 - 0.1 - (i - 4) * 0.055;
    return part(`row${i}`, 'ink', null, box(0.2 + 0.03 * (i % 3), 0.012, 0.004, { over: 0 }).at(side * (W / 2) - 0.04, yy, Z + 0.07), box(0.06, 0.012, 0.004, { over: 0 }).at(side * (W / 2) + 0.13, yy, Z + 0.07));
  });
  const rules = decal((pen) => { for (const s of [-1, 1]) { pen.line([[s * (W / 2) + 0.08, -D / 2 + 0.06], [s * (W / 2) + 0.08, D / 2 - 0.05]]); pen.line([[s * W - s * 0.04, -D / 2 + 0.12], [s * 0.05, -D / 2 + 0.12]]); } }).at(0, 0, Z + 0.066);
  const total = box(0.3, 0.03, 0.006, { over: 0 }).at(0.15, 0, 0);
  const bar = part('total', 'cloth', p.tone ?? 'a', total.at(0.05, -D / 2 + 0.08, Z + 0.07));
  const ribbonMark = box(0.03, 0.2, 0.006, { over: 0 }).at(0.004, -D / 2 - 0.08, Z + 0.02);
  const well = [lathe([[0, 0], [0.07, 0], [0.08, 0.03], [0.06, 0.09], [0.035, 0.1], [0.035, 0.12], [0, 0.12]], { seg: 12 }).at(W + 0.2, 0.18, 0)];
  const quill = [tube([[W + 0.2, 0.18, 0.1], [W + 0.26, 0.1, 0.3], [W + 0.34, 0.0, 0.46]], 0.008, { radial: 4 }), extrude([[0, 0], [0.05, 0.06], [0.04, 0.22], [0, 0.26], [-0.04, 0.2], [-0.04, 0.06]], 0.006, 0, { corner: 9 }).upright().rot(0, -0.45, -0.9).at(W + 0.25, 0.11, 0.26)];
  return {
    parts: [part('cover', 'cloth', 'd', cover), part('leaves', 'paper', null, leafShape(-1), leafShape(1)), part('rules', 'ink', null, rules), ...rows.map((q) => with_(q, { outline: 0 })), with_(bar, { outline: 0.3 }), part('marker', 'cloth', 'a', ribbonMark), part('well', 'ink', null, ...well), part('quill', 'paper', 'c', ...quill)],
    anchors: { page: [0, 0, Z + 0.09], total: [0.2, -D / 2 + 0.08, Z + 0.09], top: [0, 0, Z + 0.12] },
    sockets: { on: { at: [0, 0, Z + 0.08], dir: [0, 0, 1] } },
    // count: entries written so far. length: the running total
    channels: { count: count('row'), length: (m, v) => m.pose('total', scaleAbout([0.05, 0, 0], Math.max(0.03, clamp01(v)), 1, 1)) },
    ranges: { count: [0, N, 5], length: [0, 1, 0.6] },
    footprint: { w: 2 * W + 0.5, d: D + 0.2 }, eye: [0, -0.3, 0.3],
  };
});
