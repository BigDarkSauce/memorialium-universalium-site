// What lies under and around an actor, as plain numbers (critic round 3, items 8, 9 and the camera's
// finer bounds). Pure: no three objects, so it runs under node.
//
//   UNRAISED_INK                         how much ink a sketch keeps on the floor of a finished frame
//   sketchInk(lift, flat)                -> 0..1  the share of its ink an actor's flat drawing keeps
//   riseInPlace(phases, lift)            -> phases  a thing its own step raises in a standing scene: a solid soon, not a wireframe
//   shadowPose(o)                        -> { x, y, sx, sy, rot, k }  a contact shadow under what is drawn
//     o { pos: [x, y, z], rot, scale, box: { min, max }, crowdSpan?: number, hosted?: boolean, unit: number }
//   partBoxes(position, parts, order)    -> { [partId]: { min, max } }  local bounds of each part of a model
//   poseBox(box, pos, rot, scale)        -> { min, max }  a local box carried into the world (rotation about z)

/** A sketch of an actor whose step has not come keeps this share of its ink in a standing scene: none (critic r4, 8). */
export const UNRAISED_INK = 0;
const RISE_TO_FULL = 0.15; // lift by which the drawing is at full ink again

/**
 * The share of its ink an actor's drawing keeps.
 * @param {number} lift 0 (a sketch) .. 1 (standing) @param {boolean} flat the sheet lies flat (every drawing is shown)
 */
export function sketchInk(lift, flat) {
  if (flat) return 1;
  const u = Math.min(1, Math.max(0, lift / RISE_TO_FULL));
  return UNRAISED_INK + (1 - UNRAISED_INK) * u;
}

/** Lift by which a thing raised by its own step in a standing scene has its solid body whole. */
export const RISE_SOLID = Object.freeze([0.1, 0.4]);

/**
 * Phases for a thing its own step raises while the scene already stands in 3D (not the registered lift off the
 * plate): its solid body comes in early and its strokes stand with it, at its own outline, coming in as the body
 * does, so the eye sees an object arrive and not a wireframe peeling (critic r4, 8: the sugar in energy capstone
 * step 2). Round 6 (critic r5, 11): the strokes no longer swing up from the floor while the body is already there;
 * in mid-swing they hung round the body as tilted rings (the wire ellipses round the cylinder in energy c1.u1 s2). Pure.
 * @param {{ solid: number, hull: number, shadow: number }} ph liftPhases(lift, { cheap: true })
 * @param {number} lift 0..1
 */
export function riseInPlace(ph, lift) {
  const u = Math.min(1, Math.max(0, (lift - RISE_SOLID[0]) / (RISE_SOLID[1] - RISE_SOLID[0])));
  const solid = Math.max(ph.solid, u * u * (3 - 2 * u));
  return { ...ph, all: 1, front: 0, ink: solid, solid, hull: solid > 0.6 ? 1 : 0, shadow: Math.max(ph.shadow, solid * 0.6) };
}

/**
 * A contact shadow under what is drawn: centred under the actor's box (not its origin), as wide as
 * the box, and smaller and lighter the higher the box floats above the floor. A thing that stands
 * on another casts none of its own (its host's shadow is under it).
 * @returns {{ x: number, y: number, sx: number, sy: number, rot: number, k: number }} k: darkness 0..1
 */
export function shadowPose({ pos, rot = 0, scale = 1, box, crowdSpan = 0, hosted = false, unit = 0.01 }) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const lx = ((box.min[0] + box.max[0]) / 2) * scale;
  const ly = ((box.min[1] + box.max[1]) / 2) * scale;
  let w = (box.max[0] - box.min[0]) * scale;
  let d = (box.max[1] - box.min[1]) * scale;
  if (crowdSpan > 0) { w = Math.min(w, crowdSpan); d = Math.min(d, crowdSpan * 0.92); }
  const bottom = pos[2] + box.min[2] * scale;
  const tall = Math.max(box.max[2] - box.min[2], 1e-3) * scale;
  const size = Math.max(w, d, unit);
  // how high it floats, in its own sizes: a hanging sun or a cloud of molecules
  const up = Math.max(0, bottom) / size;
  const shrink = 1 / (1 + up * 0.8);
  let k = 1 / (1 + up * 2.2);
  if (hosted && pos[2] > unit * 2) k = 0;
  // a tall thin body (a person, a thermometer) casts a little more than its foot
  const foot = tall > size * 1.6 ? 1.15 : 1;
  return {
    x: pos[0] + lx * c - ly * s, y: pos[1] + lx * s + ly * c, rot,
    sx: Math.max(unit, (w * 0.98 + d * 0.06) * shrink * foot), sy: Math.max(unit, (d * 1.02 + w * 0.06) * shrink * foot), k,
  };
}

/**
 * Local bounds of each part of a model, from the merged position buffer.
 * @param {ArrayLike<number>} position @param {Record<string, { v0: number, vn: number, hidden?: boolean }>} parts @param {string[]} order
 */
export function partBoxes(position, parts, order) {
  const out = {};
  for (const id of order ?? []) {
    const p = parts[id];
    if (!p || !(p.vn > 0)) continue;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let v = p.v0; v < p.v0 + p.vn; v += 1) for (let k = 0; k < 3; k += 1) { const x = position[v * 3 + k]; if (x < min[k]) min[k] = x; if (x > max[k]) max[k] = x; }
    if (Number.isFinite(min[0])) out[id] = { min, max };
  }
  return out;
}

/** About this many vertices of a model stand for what it draws when the camera fits a shot to it. */
export const SAMPLE_MOST = 600;

/**
 * Local vertices of the parts a model shows, thinned evenly to at most `most` (the camera's drawn extent).
 * A model with no parts table gives all its vertices; a hidden part gives none.
 * @param {ArrayLike<number>} position @param {Record<string, { v0: number, vn: number, hidden?: boolean }>|null} parts
 * @param {string[]|null} order @param {number} [most]
 * @returns {number[][]} [x, y, z] in the model's own space
 */
export function sampleVertices(position, parts, order, most = SAMPLE_MOST) {
  const ranges = parts && order?.length ? order.map((id) => parts[id]).filter((p) => p && p.vn > 0 && !p.hidden).map((p) => [p.v0, p.v0 + p.vn])
    : [[0, Math.floor(position.length / 3)]];
  const total = ranges.reduce((n, [a, b]) => n + (b - a), 0);
  if (total === 0) return [];
  const step = Math.max(1, total / most);
  const out = [];
  let at = 0; // the running index over all shown vertices
  let next = 0;
  for (const [a, b] of ranges) {
    for (let v = a; v < b; v += 1, at += 1) {
      if (at < next) continue;
      next += step;
      out.push([position[v * 3], position[v * 3 + 1], position[v * 3 + 2]]);
    }
  }
  return out;
}

/** A local box carried into the world: scaled, turned about z, moved. */
export function poseBox(box, pos, rot = 0, scale = 1) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const min = [Infinity, Infinity, pos[2] + box.min[2] * scale];
  const max = [-Infinity, -Infinity, pos[2] + box.max[2] * scale];
  for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) {
    const wx = pos[0] + (x * c - y * s) * scale;
    const wy = pos[1] + (x * s + y * c) * scale;
    min[0] = Math.min(min[0], wx); max[0] = Math.max(max[0], wx);
    min[1] = Math.min(min[1], wy); max[1] = Math.max(max[1], wy);
  }
  return { min, max };
}
