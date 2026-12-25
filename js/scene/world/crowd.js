// Crowds: an actor that stands for many of one thing (eighteen molecules, a hundred gas particles)
// is one prop drawn as instances, so a count is seen as a count of objects (note 17, R3) and costs
// two draw calls whatever the number. Pure: the world (world.js) turns a plan into matrices.
//
//   isCrowd(spec)                          does Actor.p.count mean "this many of them"?
//   planCluster(n, unit, rand, floating)   -> { k, slots: [[x, y, z, yaw]], r, lift }
//     unit   { w, d, h } of one member at full size
//     k      the scale of each member, so a large crowd does not outgrow the scene
//     r      the radius of the cluster on the ground; lift: how far the highest member floats

import { isCrowdSpec, countCap, COUNT_PROPS as COUNT_LIST, COUNT_SHARE as SHARE } from '../../core/scene/places.js';

/** D.7: at most 400 instances of one kind outside a kernel's own limit. */
export const CROWD_MAX = 400;

/** @param {object} spec an Actor of mu-scene/1 (one rule with the layout: js/core/scene/places.js isCrowdSpec) */
export const isCrowd = (spec) => isCrowdSpec(spec);

/**
 * Members on the rings of a hexagonal spiral, nearest first, each turned and nudged by the seed.
 * @param {number} n @param {{ w: number, d: number, h: number }} unit
 * @param {() => number} rand a seeded source in [0, 1) @param {boolean} [floating] members hang at different heights
 */
export function planCluster(n, unit, rand, floating = false) {
  const k = Math.min(1, Math.max(0.42, n ** -0.27));
  // members that float at different heights may overlap in plan, so they stand closer
  // a handful stand clear of one another, so three read as three
  const pitch = Math.max(unit.w, unit.d) * k * (floating ? (n <= 6 ? 1.25 : 0.8) : 1.04);
  const slots = [];
  let reach = 0;
  for (let ring = 0; slots.length < n; ring += 1) {
    const m = ring === 0 ? 1 : ring * 6;
    for (let i = 0; i < m && slots.length < n; i += 1) {
      // walk the six sides of the hexagon of this ring
      const side = ring === 0 ? 0 : Math.floor(i / ring);
      const along = ring === 0 ? 0 : i % ring;
      const a0 = (Math.PI / 3) * side;
      const a1 = (Math.PI / 3) * (side + 2);
      const x = ring * Math.cos(a0) + along * Math.cos(a1);
      const y = ring * Math.sin(a0) + along * Math.sin(a1);
      const jx = (rand() - 0.5) * 0.22;
      const jy = (rand() - 0.5) * 0.22;
      const z = floating ? rand() * unit.h * k * 1.6 : 0;
      slots.push([(x + jx) * pitch, (y + jy) * pitch * 0.92, z, rand() * Math.PI * 2]);
      reach = Math.max(reach, Math.hypot(slots[slots.length - 1][0], slots[slots.length - 1][1]));
    }
  }
  // reach[i]: how far from the middle the first i + 1 members reach (a shadow is as wide as the crowd that is there)
  const far = [];
  slots.forEach((sl, i) => far.push(Math.max(i > 0 ? far[i - 1] : 0, Math.hypot(sl[0], sl[1]))));
  return { k, slots, r: reach, reach: far, lift: floating ? unit.h * k * 1.6 : 0 };
}

/** Flat things counted in rows (envelopes, cards) lean back this far, so their faces are seen and not their edges. */
export const TALLY_TILT = -0.75;
/** The lean of a free crowd's members: only a tally of flat things leans (critic r5, 6). Pure. */
export const tallyTilt = (spec, n) => (n >= TALLY_FROM && ['packet', 'document'].includes(spec?.prop) ? TALLY_TILT : 0);

/**
 * The box a free crowd's shadow lies under: round the members that are drawn (crowd.lay, set as they are laid), not the
 * box of every place (a count of 45 in a tally of 200 cast its pool over the empty rows, critic r5, 6). Pure.
 * @param {{ lay?: number[]|null, reach?: number[], unitW?: number, ranked?: boolean }|null} crowd crowd.ranked: laid in rows (a rack, a tally) @param {{ min: number[], max: number[] }} box
 * @returns {{ min: number[], max: number[] }|null} null: not a free crowd laid out yet
 */
export function crowdShadowBox(crowd, box) {
  if (!crowd?.reach || !crowd.lay || !crowd.ranked) return null; // a floating handful keeps the pool under its middle
  const half = (crowd.unitW ?? 0) / 2;
  const [x0, x1, y0, y1] = crowd.lay;
  return { min: [x0 - half, y0 - half, box.min[2]], max: [x1 + half, y1 + half, box.max[2]] };
}

/** The width on the ground of the first `shown` members of a free crowd. */
export function crowdSpan(crowd, shown) {
  if (!(shown > 0) || !crowd.reach) return 0;
  return 2 * crowd.reach[Math.min(crowd.reach.length, shown) - 1] + (crowd.unitW ?? 0);
}

/**
 * Places in a lane, the head first: member i stands at head + i * step, turned across the lane so that it
 * faces the head. Members beyond the lane's own places pile up at its tail. Pure.
 * @param {number} n @param {{ head: number[], step: number[], n: number, wide: number }} lane (js/scene/props: queue-lane)
 * @param {{ w: number, d: number, h: number }} unit one member at full size
 * @returns {{ k: number, slots: number[][], box: { min: number[], max: number[] } }}
 */
export function laneSlots(n, lane, unit) {
  const pitch = Math.hypot(lane.step[0], lane.step[1], lane.step[2]);
  const k = Math.min(1, (lane.wide * 0.96) / Math.max(unit.w, 1e-6), (pitch * 1.6) / Math.max(unit.d, 1e-6));
  const slots = [];
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i += 1) {
    const at = Math.min(i, lane.n - 1);
    const over = i - at;
    const p = [lane.head[0] + lane.step[0] * at, lane.head[1] + lane.step[1] * at, lane.head[2] + lane.step[2] * at + over * unit.h * k * 0.35];
    slots.push([p[0], p[1], p[2], Math.PI / 2]);
    for (let c = 0; c < 3; c += 1) { min[c] = Math.min(min[c], p[c]); max[c] = Math.max(max[c], p[c]); }
  }
  const half = (unit.w * k) / 2;
  return { k, slots, box: { min: [min[0] - unit.d * k, min[1] - half, min[2]], max: [max[0] + unit.d * k, max[1] + half, max[2] + unit.h * k] } };
}

/** A crowd this large is laid out as rows of ten (a gap after five), so its number can be read off, not guessed from a heap. */
export const TALLY_FROM = 20;
/** From this many members a crowd stands in rows (a rack), never in a heap (critic r4, 9); fewer float as a handful. */
export const RACK_FROM = 5;
/** Props that stand for a count of things, and how big one of them may be beside the largest other thing in its scene. */
export const COUNT_PROPS = Object.freeze(new Set(COUNT_LIST));
export const COUNT_SHARE = SHARE;

/**
 * The size a single counting prop (one molecule, one droplet) is drawn at: never more than COUNT_SHARE of the largest
 * other thing in the scene, so a stand-in for "some sugar" does not dominate the frame (critic r4, 9; r5, 8: 0.4, under
 * a fifth of a two-shot). The same rule as the layout's (js/core/scene/places.js countCap), so the two cannot disagree.
 * @param {object} spec an Actor @param {object[]} specs every Actor of the scene @returns {number|null} null: as written
 */
export const countSize = (spec, specs) => countCap(spec, specs);

/**
 * Members in rows inside a width and a depth (a rack): as many to a row as gives the largest members, a gap after
 * the fifth of a row of ten, rows going back. Centred on the origin. Pure.
 * @param {number} n @param {{ w: number, d: number, h: number }} unit one member at full size
 * @param {number} width @param {number} depth @param {number} [kMost] the largest scale allowed
 * @returns {{ k: number, slots: number[][], r: number, reach: number[], lift: number, perRow: number }}
 */
export function planRack(n, unit, width, depth, kMost = 1) {
  const big = Math.max(unit.w, unit.d, 1e-6);
  let best = { k: -1, perRow: 1 };
  // twenty or more read as a ten-frame: rows of ten, whatever the shape of the space
  for (let per = n >= TALLY_FROM ? 10 : 1; per <= Math.min(10, n); per += 1) {
    const rows = Math.ceil(n / per);
    const k = Math.min(kMost, width / ((per + (per >= 10 ? 0.5 : 0)) * big * 1.08), depth / (rows * big * 1.19));
    if (k > best.k * 1.0001) best = { k, perRow: per };
  }
  const { k, perRow } = best;
  const pitch = big * k * 1.08;
  const rows = Math.ceil(n / perRow);
  const slots = [];
  for (let i = 0; i < n; i += 1) {
    const [c, r] = [i % perRow, Math.floor(i / perRow)];
    const gap = perRow >= 10 ? (c >= perRow / 2 ? pitch * 0.25 : -pitch * 0.25) : 0;
    slots.push([(c - (perRow - 1) / 2) * pitch + gap, ((rows - 1) / 2 - r) * pitch * 1.1, 0, 0]);
  }
  const far = [];
  slots.forEach((sl, i) => far.push(Math.max(i > 0 ? far[i - 1] : 0, Math.hypot(sl[0], sl[1]))));
  return { k, slots, r: far[far.length - 1] ?? 0, reach: far, lift: 0, perRow };
}

/**
 * Members in rows of ten, a gap after the fifth, rows going back: a count one can read like a ten-frame.
 * @param {number} n @param {{ w: number, d: number, h: number }} unit one member at full size
 * @param {number} [width] how wide a row may be, scene units
 * @returns {{ k: number, slots: number[][], r: number, reach: number[], lift: number }}
 */
export function planTally(n, unit, width = 1.3) {
  const big = Math.max(unit.w, unit.d, 1e-6);
  // more than a hundred: squares of a hundred (ten by ten, a gap after the fifth row) side by side, two to a row, so
  // two hundred is two squares and not twenty rows running back out of the frame (critic r5, 6)
  const blocks = Math.ceil(n / 100);
  const across = Math.min(2, blocks);
  const k = Math.min(1, (width * (across > 1 ? 1.5 : 1)) / (big * (11.2 * across + 1.5 * (across - 1))));
  const pitch = big * k * 1.08;
  const rows = blocks > 1 ? 10 : Math.ceil(n / 10);
  const down = Math.ceil(blocks / across);
  const blockW = pitch * 11 + pitch * 1.5;
  const blockD = pitch * 1.1 * 10.5 + pitch * 1.2;
  const slots = [];
  for (let i = 0; i < n; i += 1) {
    const [b, j] = [Math.floor(i / 100), i % 100];
    const [c, r] = [j % 10, Math.floor(j / 10)];
    const x = (c - 4.5) * pitch + (c >= 5 ? pitch * 0.5 : -pitch * 0.5) + (blocks > 1 ? ((b % across) - (across - 1) / 2) * blockW : 0);
    const y = ((rows - 1) / 2 - r) * pitch * 1.1 - (blocks > 1 && r >= 5 ? pitch * 0.5 : 0) + (blocks > 1 ? ((down - 1) / 2 - Math.floor(b / across)) * blockD : 0);
    slots.push([x, y, 0, 0]);
  }
  const far = [];
  slots.forEach((sl, i) => far.push(Math.max(i > 0 ? far[i - 1] : 0, Math.hypot(sl[0], sl[1]))));
  return { k, slots, r: far[far.length - 1] ?? 0, reach: far, lift: 0 };
}

/**
 * Places inside a host's room (a cut organelle, js/scene/props/round4.js): the host's spots are shared out
 * among what is in it, left to right in the order the actors come, so reactants and products do not mix.
 * @param {number} n members @param {{ spots: number[][], lumen?: number[][], r: number }} room host-local places
 * @param {{ w: number, d: number, h: number }} unit one member at full size
 * @param {number} band which share of the room (0-based) @param {number} bands how many shares
 * @param {boolean} [inner] use the inner compartment (lumen) when the host has one
 * @returns {{ k: number, slots: number[][], box: { min: number[], max: number[] } }}
 */
export function roomSlots(n, room, unit, band, bands, inner = false) {
  const pool = inner && room.lumen?.length ? room.lumen : room.spots;
  const big = Math.max(unit.w, unit.d, unit.h, 1e-6);
  const k = Math.min(1, (room.r * 2.2) / big);
  const lo = inner ? 0 : Math.floor((pool.length * band) / Math.max(1, bands));
  const hi = inner ? pool.length : Math.max(lo + 1, Math.floor((pool.length * (band + 1)) / Math.max(1, bands)));
  const share = pool.slice(lo, hi);
  let slots;
  if (n >= RACK_FROM && !inner) {
    // a count in a room is a rack in the middle of its share, on the floor: rows one can count, never a heap
    const xs = share.map((s) => s[0]);
    const ys = share.map((s) => s[1]);
    const width = Math.max(...xs) - Math.min(...xs) + room.r * 2;
    const depth = Math.max(...ys) - Math.min(...ys) + room.r * 2;
    const plan = planRack(n, unit, width, depth, k);
    const mid = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
    slots = plan.slots.map(([x, y]) => [mid[0] + x, mid[1] + y, Math.min(...share.map((s) => s[2])), 0]);
    return finish(slots, plan.k);
  }
  const stride = Math.max(1, Math.floor(share.length / Math.max(1, n)));
  slots = Array.from({ length: n }, (_, i) => { const s = share[(i * stride) % share.length]; const over = Math.floor((i * stride) / share.length); return [s[0], s[1], s[2] + over * big * k, (i * 2.399) % (Math.PI * 2)]; });
  return finish(slots, k);
  function finish(list, kk) {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const s of list) for (let c = 0; c < 3; c += 1) { min[c] = Math.min(min[c], s[c]); max[c] = Math.max(max[c], s[c]); }
    const half = (big * kk) / 2;
    return { k: kk, slots: list, box: { min: [min[0] - half, min[1] - half, min[2]], max: [max[0] + half, max[1] + half, max[2] + unit.h * kk] } };
  }
}
