// Camera mathematics for the scene director (research note 18, section D). Pure: no DOM, no
// three.js, no clock, no randomness. Runs under node --test (tests/scene-camera.test.mjs).
//
// World: z is up (the convention of js/stage/look.js). Vectors are [x, y, z] arrays.
//
//   Box      { min: [x, y, z], max: [x, y, z] }
//   Viewport { width, height }                 CSS pixels of the canvas
//   Rect     { x, y, width, height }           CSS pixels inside the viewport, y down
//   Pose     { focus: [x, y, z],               the point the rig turns about
//              az, el,                         radians: where the camera sits as seen from the focus
//              dist,                           camera to focus
//              fov,                            vertical field of view, degrees
//              shift: [sx, sy],                lens shift in NDC (y up): moves the whole picture on the
//                                              screen without changing its perspective. This is how a
//                                              subject is put inside the free rectangle.
//              near? }                         optional near-plane override (point of view)
//
// The camera sits at focus + dist * dirOf(az, el) and looks at the focus; roll is always zero.

import { pickAngle, hullArea } from './broad.js';
import { pickOrbit, boxShare, ORBIT } from './orbit.js';

export const DEG = Math.PI / 180;
/** Azimuth of the reader's side of the page: the camera stands at -y and looks toward +y. */
export const FRONT = -Math.PI / 2;
export const LENS = Object.freeze({ normal: 30, flat: 2.2, pov: 74, medium: 36, close: 24 });
export const SHOTS = Object.freeze(['plate', 'establish', 'wide', 'medium', 'close', 'push', 'two', 'top', 'side', 'cutaway', 'follow', 'track', 'orbit', 'pov', 'handover']);
export const MOVING_SHOTS = Object.freeze(['push', 'follow', 'track', 'orbit', 'pov']);
export const INSET = 24;
export const PUSH = Object.freeze({ back: 1.45, seconds: 3.5 });
export const ORBIT_SWEEP = 90 * DEG;
export const FLY = Object.freeze({ min: 0.7, max: 2.6 });
// near: the near plane of an eye, as a share of the actor's size. Half its size: whatever passes through the body one
// looks out of (the charge in a resistor, the gas in a cylinder) is cut away instead of filling the frame.
export const POV = Object.freeze({ small: 0.08, raise: 0.25, near: 0.5, turn: 60 * DEG, follow: 10, pitch: 1.2, centrePull: 0.35 });

// shot name -> azimuth offset from FRONT (null keeps the rig's current azimuth), elevation, lens,
// and the share of the stage rectangle the fitted bounds fill along their tighter side. The stage
// rectangle is the free rectangle less the inset and the keep-out margins, so 0.82 to 0.9 here
// comes out as 62 to 86 % of the whole canvas once the caption and the callout have their room.
// (Round 3: the fills went up from 0.78-0.8. A prop rarely reaches the corners of its box, so a box
// fitted to 80 % showed things at 55 to 60 %; the wide shots now go to 90 %.)
// `tilt` is how many degrees the camera may rise above `el` when that fills the stage better (a flat
// row of things seen from low down is a thin strip; from higher it is a group).
// `vary` says how a shot is told apart from an identical frame before it: 'az' turns it, 'pull' steps back.
const FRAMING = Object.freeze({
  plate: { az: 0, el: 90, fov: LENS.flat, fill: 1, vary: 'pull' },
  establish: { az: 40, el: 34, fov: LENS.normal, fill: 0.9, vary: 'az', tilt: 14 },   // the fixed three-quarter view
  handover: { az: -38, el: 30, fov: LENS.normal, fill: 0.9, vary: 'az', tilt: 16 },   // the other three-quarter, for the learner
  wide: { az: 20, el: 30, fov: LENS.normal, fill: 0.9, vary: 'az', tilt: 16 },
  medium: { az: 32, el: 24, fov: LENS.medium, fill: 0.82, third: true, vary: 'az', tilt: 22 },
  close: { az: -18, el: 19, fov: LENS.close, fill: 0.86, vary: 'az', tilt: 16 },
  push: { az: 32, el: 24, fov: LENS.medium, fill: 0.82, third: true, vary: 'az', tilt: 22 },
  two: { az: null, el: 22, fov: LENS.normal, fill: 0.84, vary: 'pull', tilt: 14 },   // a pair on the floor is a strip from 22 degrees: it may rise
  top: { az: 0, el: 88, fov: LENS.normal, fill: 0.84, vary: 'pull' },
  side: { az: null, el: 6, fov: LENS.normal, fill: 0.84, vary: 'pull' },
  cutaway: { az: -18, el: 19, fov: LENS.close, fill: 0.86, vary: 'az' },
  follow: { az: 28, el: 26, fov: LENS.normal, fill: 0.5, vary: 'az' }, // room round the subject: what it moves through is the point
  track: { az: 32, el: 22, fov: LENS.medium, fill: 0.6, vary: 'az' },
  orbit: { az: null, el: 24, fov: LENS.normal, fill: 0.86, vary: 'pull', tilt: 16 },   // its arc is chosen (./orbit.js) so every frame is full
});
/** The share of the stage rectangle a drift's group fills on its binding side (a still shot's own FRAMING.fill when that is more). */
export const DRIFT_FILL = 0.92;
/** A drift carries no callout: no keep-out for one at the top, and a thinner inset inside the free rectangle. */
export const DRIFT_ROOM = Object.freeze({ margins: Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 }), inset: 12 });
/** The least share of the stage rectangle a subject keeps when the camera steps back for a soft body (the wiring). */
export const SOFT_FLOOR = 0.64;
/** How an identical frame is told apart from the one before it (the director alternates the sign). */
export const VARY = Object.freeze({ az: 28 * DEG, pull: 0.8, angle: 9 * DEG, ratio: 1.12, slide: 0.12 });
/** Pixels kept clear inside the free rectangle for the DOM overlays that sit on the picture (the callout box rides above its actor). */
export const MARGINS = Object.freeze({ top: 44, right: 0, bottom: 0, left: 0 });
/** When a point of view from the eye is good enough, and the over-the-shoulder shot it falls back to. */
export const POV_RULE = Object.freeze({ cover: 0.16, tooNear: 0.55, quality: 0.5, steep: 40 * DEG, steepUp: 20 * DEG, aim: 0.42, lensMin: 26, big: 0.5, shoulderFov: 38, shoulderEl: 24, shoulderFill: 0.82, turns: [22, -22, 45, -45, 70, -70, 0] });
/** The stand-in a moving shot gets when the shot before it was moving too. */
export const STILL_FOR = Object.freeze({ push: 'medium', follow: 'medium', track: 'wide', orbit: 'medium' });

// ------------------------------------------------------------------ vectors

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a) => Math.hypot(a[0], a[1], a[2]);
export const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** @returns {number[]} a unit vector, or `fallback` when `a` has no length */
export function unit(a, fallback = [0, 0, 1]) {
  const l = length(a);
  return l > 1e-12 ? scale(a, 1 / l) : fallback;
}
/** The signed shortest turn from angle a to angle b, in (-pi, pi]. */
export function turnBetween(a, b) {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}
export const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2);
/** Exponential smoothing factor for a step of dt seconds with time constant tau. */
export const smoothing = (dt, tau) => (tau <= 0 ? 1 : 1 - Math.exp(-dt / tau));

// ------------------------------------------------------------------ boxes

export const boxCentre = (b) => mix(b.min, b.max, 0.5);
export const boxSize = (b) => sub(b.max, b.min);
export const boxRadius = (b) => length(boxSize(b)) / 2;
/** The points that stand for a box on screen: its `pts` when it carries them (what is drawn, drawnBox), else its eight corners. */
export function boxCorners(b) {
  if (b.pts && b.pts.length > 0) return b.pts;
  const out = [];
  for (let i = 0; i < 8; i += 1) out.push([i & 1 ? b.max[0] : b.min[0], i & 2 ? b.max[1] : b.min[1], i & 4 ? b.max[2] : b.min[2]]);
  return out;
}
/** @param {Array<{min:number[],max:number[]}>} boxes @returns {{min:number[],max:number[]}|null} */
export function unionBox(boxes) {
  if (!boxes || boxes.length === 0) return null;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const b of boxes) for (let k = 0; k < 3; k += 1) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); }
  return { min, max };
}
/** Directions on a sphere (a golden spiral), one of each opposite pair: the axes drawnBox keeps the extremes along. */
const HULL_AXES = (() => {
  const n = 48;
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const z = 1 - (i + 0.5) / n;   // the upper half only: -d gives the other extreme
    const r = Math.sqrt(1 - z * z);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    out.push([r * Math.cos(a), r * Math.sin(a), z]);
  }
  return out;
})();
/** Points beyond this many are thinned to their extremes along HULL_AXES (and pushed out by HULL_PAD of their reach). */
export const HULL = Object.freeze({ most: 96, pad: 0.035 });
/**
 * One body's box from finer boxes (its parts, or the members of a crowd that are drawn): the union of
 * them, carrying `pts`, the points a shot is fitted to. A prop rarely reaches the corners of its one box
 * (a ring of molecules, a round organelle seen at a slant), so a shot fitted to the eight corners showed
 * it at half the size the director reported; fitted to its parts it fills what it says.
 * A part may also be a point [x, y, z] (a vertex of the model): sampled vertices are the closest fit.
 * @param {Array<{min:number[],max:number[]}|number[]>} parts world boxes or world points
 * @returns {{min:number[],max:number[],pts:number[][]}|null} null when there are none
 */
export function drawnBox(parts) {
  const list = (parts ?? []).map((b) => (Array.isArray(b) && b.length === 3 && b.every(Number.isFinite) ? { min: b, max: b } : b))
    .filter((b) => b && b.min && b.max && [...b.min, ...b.max].every(Number.isFinite));
  if (list.length === 0) return null;
  const u = unionBox(list);
  let pts = list.flatMap((b) => (b.min === b.max ? [b.min] : boxCorners({ min: b.min, max: b.max })));
  if (pts.length > HULL.most) {
    const c = boxCentre(u);
    const keep = new Set();
    for (const d of HULL_AXES) {
      let lo = 0; let hi = 0; let vlo = Infinity; let vhi = -Infinity;
      pts.forEach((p, i) => { const v = dot(sub(p, c), d); if (v < vlo) { vlo = v; lo = i; } if (v > vhi) { vhi = v; hi = i; } });
      keep.add(lo); keep.add(hi);
    }
    // the extremes along 48 axes miss a little between them: pushed out a few per cent, never past the union
    pts = [...keep].map((i) => { const p = add(c, scale(sub(pts[i], c), 1 + HULL.pad)); return p.map((v, k) => clamp(v, u.min[k], u.max[k])); });
  }
  return { min: u.min, max: u.max, pts };
}
export function insetRect(rect, by) {
  const dx = Math.min(by, Math.max(0, rect.width / 2 - 8));
  const dy = Math.min(by, Math.max(0, rect.height / 2 - 8));
  return { x: rect.x + dx, y: rect.y + dy, width: Math.max(16, rect.width - 2 * dx), height: Math.max(16, rect.height - 2 * dy) };
}
/** A rectangle less a margin on each side (never smaller than 16 px). */
export function marginRect(rect, m) {
  if (!m) return rect;
  const l = Math.max(0, m.left ?? 0); const r = Math.max(0, m.right ?? 0); const t = Math.max(0, m.top ?? 0); const b = Math.max(0, m.bottom ?? 0);
  const kx = l + r > rect.width - 16 ? Math.max(0, rect.width - 16) / (l + r) : 1;
  const ky = t + b > rect.height - 16 ? Math.max(0, rect.height - 16) / (t + b) : 1;
  return { x: rect.x + l * kx, y: rect.y + t * ky, width: rect.width - (l + r) * kx, height: rect.height - (t + b) * ky };
}
function shrinkRect(rect, k) {
  const w = rect.width * k;
  const h = rect.height * k;
  return { x: rect.x + (rect.width - w) / 2, y: rect.y + (rect.height - h) / 2, width: w, height: h };
}

// ------------------------------------------------------------------ rig

/** Unit vector from the focus to the camera. */
export function dirOf(az, el) {
  const ce = Math.cos(el);
  return [ce * Math.cos(az), ce * Math.sin(az), Math.sin(el)];
}
/** Azimuth and elevation of a focus-to-camera direction. */
export function anglesOf(d) {
  const n = unit(d);
  return { az: Math.atan2(n[1], n[0]), el: Math.asin(clamp(n[2], -1, 1)) };
}
/** Camera axes: f forward, r right, u up. Defined at every elevation, the zenith included. */
export function basis(az, el) {
  const f = scale(dirOf(az, el), -1);
  const r = [-Math.sin(az), Math.cos(az), 0];
  return { f, r, u: cross(r, f) };
}
export const eyeOf = (pose) => add(pose.focus, scale(dirOf(pose.az, pose.el), pose.dist));
/** World height seen at the focus distance. */
export const frameHeight = (pose) => 2 * pose.dist * Math.tan((pose.fov * DEG) / 2);
/** Rotation of the camera as a quaternion [x, y, z, w] (camera looks down its own -z, y up). */
export function quatOf(pose) {
  const { f, r, u } = basis(pose.az, pose.el);
  const b = scale(f, -1);
  const [m00, m10, m20] = r;
  const [m01, m11, m21] = u;
  const [m02, m12, m22] = b;
  const tr = m00 + m11 + m22;
  if (tr > 0) {
    const s = 0.5 / Math.sqrt(tr + 1);
    return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}

/**
 * Where a world point lands on the canvas.
 * @returns {{ x: number, y: number, depth: number }} CSS pixels (y down) and distance along the view axis
 */
export function project(pose, viewport, p) {
  const { f, r, u } = basis(pose.az, pose.el);
  const v = sub(p, eyeOf(pose));
  const depth = dot(v, f);
  const t = Math.tan((pose.fov * DEG) / 2);
  const d = Math.max(depth, 1e-9);
  const nx = dot(v, r) / (d * t * (viewport.width / viewport.height)) + pose.shift[0];
  const ny = dot(v, u) / (d * t) + pose.shift[1];
  return { x: (nx + 1) / 2 * viewport.width, y: (1 - ny) / 2 * viewport.height, depth };
}
/** Screen bounds of a set of world points. */
export function screenBox(pose, viewport, points) {
  const out = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const p of points) {
    const s = project(pose, viewport, p);
    out.x0 = Math.min(out.x0, s.x); out.x1 = Math.max(out.x1, s.x);
    out.y0 = Math.min(out.y0, s.y); out.y1 = Math.max(out.y1, s.y);
  }
  return out;
}

// ------------------------------------------------------------------ framing

/**
 * The nearest pose, at a given angle and lens, from which every point projects inside `rect`,
 * with the picture centred in it by lens shift.
 * @param {{ points: number[][], centre?: number[], az: number, el: number, fov: number, viewport: {width:number,height:number}, rect: {x:number,y:number,width:number,height:number} }} q
 * @returns {object} Pose
 */
export function fitPose({ points, centre, az, el, fov, viewport, rect }) {
  const { f, r, u } = basis(az, el);
  const o = centre ?? boxCentre(unionBox(points.map((p) => ({ min: p, max: p }))));
  const t = Math.tan((fov * DEG) / 2);
  const aspect = viewport.width / viewport.height;
  const local = points.map((p) => { const v = sub(p, o); return [dot(v, r), dot(v, u), dot(v, f)]; });
  const wN = 2 * rect.width / viewport.width;
  const hN = 2 * rect.height / viewport.height;
  let reach = 1e-6;
  let front = 0;
  for (const [a, b, c] of local) { reach = Math.max(reach, Math.abs(a), Math.abs(b), Math.abs(c)); front = Math.max(front, -c); }
  const extent = (d) => {
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    for (const [a, b, c] of local) {
      const z = d + c;
      const x = a / (z * t * aspect);
      const y = b / (z * t);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, x1, y0, y1 };
  };
  const fits = (d) => { const e = extent(d); return e.x1 - e.x0 <= wN && e.y1 - e.y0 <= hN; };
  let lo = front + reach * 0.05;
  let hi = Math.max(lo * 2, reach);
  for (let i = 0; i < 80 && !fits(hi); i += 1) hi *= 2;
  if (fits(lo)) hi = lo;
  else for (let i = 0; i < 56; i += 1) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
  const e = extent(hi);
  const cx = 2 * (rect.x + rect.width / 2) / viewport.width - 1;
  const cy = 1 - 2 * (rect.y + rect.height / 2) / viewport.height;
  return { focus: o, az, el, dist: hi, fov, shift: [cx - (e.x0 + e.x1) / 2, cy - (e.y0 + e.y1) / 2] };
}

/** Slide the picture so the subject's centre comes to the nearer third of `rect`, as far as `all` stays inside it. */
export function placeOnThird(pose, viewport, rect, subject, all) {
  const sb = screenBox(pose, viewport, subject);
  const ab = screenBox(pose, viewport, all);
  const cx = (sb.x0 + sb.x1) / 2;
  const left = rect.x + rect.width / 3;
  const right = rect.x + 2 * rect.width / 3;
  const want = Math.abs(cx - right) < Math.abs(cx - left) - 1e-6 ? right : left;
  const dx = clamp(want - cx, Math.min(0, rect.x - ab.x0), Math.max(0, rect.x + rect.width - ab.x1));
  return { ...pose, shift: [pose.shift[0] + 2 * dx / viewport.width, pose.shift[1]] };
}

const cornersOf = (boxes) => boxes.flatMap(boxCorners);
/** A subject standing this many times taller than it is broad (a cylinder on its stand) is taken from low down, side-on. */
export const TALL = 1.25;
/**
 * Is this a tall single subject: the largest box (by volume) stands taller than it is broad and holds at least half of all
 * the volume (a cylinder with its gauge, not a lamp among a cell and a meter)? Then it is taken from low down (./broad.js `tall`).
 */
export function tallOf(boxes) {
  let s = null;
  let all = 0;
  for (const b of boxes ?? []) { const z = boxSize(b); const v = z[0] * z[1] * z[2]; all += v; if (!s || v > s[0] * s[1] * s[2]) s = z; }
  return Boolean(s) && s[2] > TALL * Math.max(s[0], s[1]) && s[0] * s[1] * s[2] >= 0.5 * all;
}

/**
 * Solve one named shot from actor bounds.
 * @param {string} name one of SHOTS except pov (a state of the director)
 * @param {object} ctx
 * @param {Array<{min:number[],max:number[]}>} ctx.subject the shot's subject (the step's "on" actors); the first box is the principal
 * @param {Array<{min:number[],max:number[]}>} [ctx.also] actors that changed in the step: held in frame with the subject, never the principal
 * @param {Array<{min:number[],max:number[]}>} [ctx.all] every lifted actor (wide, establish, handover)
 * @param {Array<{min:number[],max:number[]}>} [ctx.soft] bodies that go with the subject but do not set its size (the
 *   wiring between things): the subject is fitted as if they were not there, and the camera steps back only as far
 *   as it takes to keep them inside the whole stage rectangle, and never so far that the subject is under SOFT_FLOOR of it
 * @param {{min:number[],max:number[]}|null} [ctx.page] the page on the floor (plate; establish before anything has lifted)
 * @param {{width:number,height:number}} ctx.viewport
 * @param {{x:number,y:number,width:number,height:number}} [ctx.free] the free rectangle; default the whole viewport
 * @param {number} [ctx.inset] default 24
 * @param {{top?:number,right?:number,bottom?:number,left?:number}} [ctx.margins] keep-out for overlays, pixels inside the free rectangle
 * @param {number} [ctx.az] the rig's present azimuth (shots that keep it, and tie-breaks)
 * @param {number} [ctx.bias] extra azimuth (idle drift, the orbit shot, a varied frame); the fit is redone at this angle
 * @param {number} [ctx.el] radians: hold this elevation (the one a first solve returned) instead of choosing the tilt again
 * @param {number} [ctx.pull] 0..1 multiplies the fill (a varied frame of a shot that may not turn)
 * @param {number} [ctx.turn] degrees: hold this turn of the azimuth (the one a first solve returned, ./broad.js)
 * @returns {{ pose: object, motion: null | { kind: string, from?: object, seconds?: number, sweep?: number, rail?: number[][] }, cut: boolean, keep: number[][], rect: object, vary: 'az'|'pull', turn: number }}
 *   keep: the world points this shot promises to hold inside rect (the inset free rectangle less the margins)
 * @throws {Error} 'shot-empty' when the subject has no bounds, 'shot-unknown' for a name outside the grammar
 */
export function solveShot(name, ctx) {
  const frame = FRAMING[name];
  if (!frame) throw new Error(`shot-unknown: ${name}`);
  const viewport = ctx.viewport;
  const rect = marginRect(insetRect(ctx.free ?? { x: 0, y: 0, width: viewport.width, height: viewport.height }, ctx.inset ?? INSET), name === 'plate' ? null : ctx.margins);
  const all = ctx.all ?? [];
  const also = name === 'plate' ? [] : ctx.also ?? [];
  let subject = ctx.subject ?? [];
  if (name === 'plate') subject = ctx.page ? [ctx.page] : subject.length > 0 ? subject : all;
  else if (name === 'establish' || name === 'wide') subject = all.length > 0 ? [...all, ...subject] : subject.length > 0 ? subject : ctx.page ? [ctx.page] : [];
  // a shot that names no subject films what stands; while nothing stands yet (the sheet is flat), the page
  else if (subject.length === 0) subject = all.length > 0 ? all : ctx.page ? [ctx.page] : [];
  if (subject.length === 0) throw new Error(`shot-empty: ${name} has no subject with bounds`);

  const here = ctx.az ?? FRONT + 20 * DEG;
  let az = frame.az === null ? here : FRONT + frame.az * DEG;
  if (name === 'side') {
    // square to the principal's long side; a principal as deep as it is wide (one of a pair) takes the group's
    const one = boxSize(subject[0]);
    const s = Math.max(one[0], one[1]) < 1.15 * Math.min(one[0], one[1]) ? boxSize(unionBox(subject)) : one;
    const square = s[0] >= s[1] ? [FRONT, FRONT + Math.PI] : [0, Math.PI];
    az = Math.abs(turnBetween(here, square[0])) <= Math.abs(turnBetween(here, square[1])) ? square[0] : square[1];
  } else if (name === 'two' && subject.length >= 2) {
    const d = sub(boxCentre(subject[1]), boxCentre(subject[0]));
    if (Math.hypot(d[0], d[1]) > 1e-9) {
      const along = Math.atan2(d[1], d[0]);
      const sides = [along - Math.PI / 2, along + Math.PI / 2];
      az = Math.abs(turnBetween(here, sides[0])) <= Math.abs(turnBetween(here, sides[1])) ? sides[0] : sides[1];
    }
  }
  az += ctx.bias ?? 0;
  // a drift fills the stage closer and in its middle: it is the picture left up while the text is about something else (round 6)
  const fill = (ctx.drift ? Math.max(frame.fill, DRIFT_FILL) : frame.fill) * clamp(ctx.pull ?? 1, 0.3, 1);
  const principal = name === 'follow' ? [subject[0]] : [...subject, ...also];
  const points = cornersOf(principal);
  const centre = boxCentre(unionBox(principal));
  // the angle, of a few turns and elevations in the shot's range, at which the subject covers most of the stage (./broad.js)
  const fitAt = (e, a) => fitPose({ points, centre, az: a, el: e, fov: frame.fov, viewport, rect: shrinkRect(rect, fill) });
  // what it draws (its hull) and how far it reaches across the stage (its screen box), in equal parts: a thin rail on the diagonal reaches far and draws little
  // a drift (round 6) is judged as the pixel measure judges it: the screen box of what it holds over the free rectangle, less a
  // frame in which one held body hides another, a face shows its back or the edge cuts a body (ctx.badness, ./drift.js)
  const freeR = ctx.free ?? { x: 0, y: 0, width: viewport.width, height: viewport.height };
  const bad = (p) => (ctx.badness ? Math.min(0.9, Math.max(0, ctx.badness(p))) : 0);
  const tall = tallOf((ctx.subject ?? []).length > 0 && name !== 'establish' && name !== 'wide' ? [subject[0]] : subject);
  const cover = ctx.drift ? (p) => boxShare(p, viewport, points, freeR) * (1 - bad(p))
    : (p) => { const s = points.map((q) => project(p, viewport, q)); const b = screenBox(p, viewport, points); return (1 - bad(p)) * Math.sqrt(hullArea(s) * Math.max(0, (b.x1 - b.x0) * (b.y1 - b.y0))) / (rect.width * rect.height); };
  const narrow = rect.height > rect.width;   // a phone's stage: turned to the narrow side, never placed on a third
  // an orbit's arc is chosen so every frame of it keeps half the stage (./orbit.js); held, its frames are fitted at their angle
  const arc = name === 'orbit' && !Number.isFinite(ctx.turn)
    ? pickOrbit({ az, el: frame.el, tilt: frame.tilt ?? 0, fitAt, share: (p) => boxShare(p, viewport, points, freeR), badness: ctx.badness ?? null }) : null;
  // (the arc's start turn is taken into the rig's azimuth when the shot is filmed, so the frames of the sweep hold turn 0)
  const chose = arc ? { pose: arc.pose, turn: 0, el: arc.el } : pickAngle({ name, az, el: frame.el, tilt: frame.tilt ?? 0, heldEl: ctx.el, heldTurn: ctx.turn, fitAt, cover, top: ctx.drift ? ORBIT.top : Infinity, tall, narrow, drift: Boolean(ctx.drift) });
  let pose = chose.pose;
  az = pose.az;
  const soft = name === 'plate' || name === 'follow' ? [] : ctx.soft ?? [];
  if (soft.length > 0) {
    // step back to hold the wiring whole, but never so far that the things fall under SOFT_FLOOR of the stage rectangle
    const withSoft = fitPose({ points: [...points, ...cornersOf(soft)], az, el: pose.el, fov: frame.fov, viewport, rect });
    const most = pose.dist * fill / SOFT_FLOOR;
    if (withSoft.dist > pose.dist) pose = withSoft.dist <= most ? withSoft : { ...pose, dist: most };
  }
  if (frame.third && !ctx.drift && !narrow) pose = placeOnThird(pose, viewport, rect, boxCorners(subject[0]), points);

  let keep = points;
  let motion = null;
  if (name === 'push') motion = { kind: 'push', from: { ...pose, dist: pose.dist * PUSH.back }, seconds: PUSH.seconds };
  else if (name === 'orbit') motion = { kind: 'orbit', sweep: arc ? arc.sweep : ORBIT_SWEEP, picked: Boolean(arc) };
  else if (name === 'follow') motion = { kind: 'follow' };
  else if (name === 'track' && subject.length >= 2) {
    // ride from the first subject to the last at the framing of one of them, not of all at once
    const el = pose.el;
    const one = fitPose({ points: boxCorners(subject[0]), az, el, fov: frame.fov, viewport, rect: shrinkRect(rect, fill) });
    const widest = Math.max(...subject.map((b) => fitPose({ points: boxCorners(b), az, el, fov: frame.fov, viewport, rect: shrinkRect(rect, fill) }).dist));
    pose = { ...one, dist: widest };
    keep = boxCorners(subject[0]);
    motion = { kind: 'track', rail: subject.map(boxCentre) };
  }
  return { pose, motion, cut: name === 'cutaway', keep, rect, vary: frame.vary, turn: chose.turn };
}

/**
 * How a set of boxes sits in a rectangle under a pose: the share of the rectangle its screen box
 * takes along the tighter side, and how far (pixels) it runs over the rectangle's edge.
 * @returns {{ fill: number, over: number, box: {x0:number,y0:number,x1:number,y1:number}, behind: boolean }}
 */
export function framingOf(pose, viewport, rect, boxes) {
  const pts = cornersOf(boxes);
  if (pts.length === 0) return { fill: 0, over: 0, box: { x0: 0, y0: 0, x1: 0, y1: 0 }, behind: false };
  const b = screenBox(pose, viewport, pts);
  const behind = pts.some((p) => project(pose, viewport, p).depth <= 0);
  const over = Math.max(0, rect.x - b.x0, b.x1 - (rect.x + rect.width), rect.y - b.y0, b.y1 - (rect.y + rect.height));
  return { fill: Math.max((b.x1 - b.x0) / rect.width, (b.y1 - b.y0) / rect.height), over: behind ? Infinity : over, box: b, behind };
}

/** Would the eye take these two poses for the same frame? (same angle, same size, same place) */
export function sameFrame(a, b) {
  if (!a || !b) return false;
  const ha = frameHeight(a);
  const hb = frameHeight(b);
  const ratio = Math.max(ha, hb) / Math.max(1e-9, Math.min(ha, hb));
  const slide = length(sub(a.focus, b.focus)) / Math.max(1e-9, Math.min(ha, hb));
  const nudge = Math.hypot(a.shift[0] - b.shift[0], a.shift[1] - b.shift[1]) / 2;
  return poseAngle(a, b) < VARY.angle && ratio < VARY.ratio && slide + nudge < VARY.slide;
}

/** Two poses so near that going on easing between them draws nothing new. */
export function poseNear(a, b, eps = 1e-3) {
  return length(sub(a.focus, b.focus)) < eps * frameHeight(b) && Math.abs(turnBetween(a.az, b.az)) < eps && Math.abs(a.el - b.el) < eps
    && Math.abs(Math.log(a.dist / b.dist)) < eps && Math.abs(a.fov - b.fov) < eps * 30 && Math.abs(a.shift[0] - b.shift[0]) < eps && Math.abs(a.shift[1] - b.shift[1]) < eps;
}

// ------------------------------------------------------------------ moving between poses

/** Angle between the viewing directions of two poses, radians. */
export function poseAngle(a, b) {
  return Math.acos(clamp(dot(dirOf(a.az, a.el), dirOf(b.az, b.el)), -1, 1));
}
/**
 * How to go from a to b: always an eased arc round the focus (the rig's own angles go the short
 * way while the focus slides and the frame height goes in log space). There is no straight cut and
 * no dip between two shots; a dip is kept for reduced motion and for going into an eye.
 */
export function chooseMove(a, b) {
  const angle = poseAngle(a, b);
  const ha = frameHeight(a);
  const hb = frameHeight(b);
  const ratio = Math.max(ha, hb) / Math.max(1e-9, Math.min(ha, hb));
  const far = length(sub(eyeOf(a), eyeOf(b)));
  const unitLen = Math.max(1e-9, Math.min(ha, hb));
  const seconds = clamp(0.75 + 0.06 * (far / unitLen) * 4 + 1.35 * (angle / Math.PI), FLY.min, FLY.max);
  return { kind: 'arc', seconds, angle, ratio };
}

function slerpDir(a, b, u) {
  const c = clamp(dot(a, b), -1, 1);
  const w = Math.acos(c);
  if (w < 1e-6) return unit(mix(a, b, u));
  if (Math.PI - w < 1e-4) { const m = anglesOf(a); const n = anglesOf(b); return dirOf(m.az + turnBetween(m.az, n.az) * u, m.el + (n.el - m.el) * u); }
  const s = Math.sin(w);
  return unit(add(scale(a, Math.sin((1 - u) * w) / s), scale(b, Math.sin(u * w) / s)));
}

/**
 * A pose between two poses. The lens goes linearly in tan(fov/2) and the frame height in log
 * space, so what stands at the focus keeps a steady size while the perspective changes.
 *   'line'  the camera position goes straight and the view direction turns by slerp
 *   'arc'   the rig's own angles go the short way round the focus (used when the angle is large)
 * @param {object} a Pose @param {object} b Pose @param {number} u 0..1 @param {'line'|'arc'} [mode]
 */
export function interpPose(a, b, u, mode = 'arc') {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const ta = Math.tan((a.fov * DEG) / 2);
  const tb = Math.tan((b.fov * DEG) / 2);
  const t = ta + (tb - ta) * u;
  const fov = 2 * Math.atan(t) / DEG;
  const h = Math.exp(Math.log(frameHeight(a)) * (1 - u) + Math.log(frameHeight(b)) * u);
  const dist = h / (2 * t);
  const shift = [a.shift[0] + (b.shift[0] - a.shift[0]) * u, a.shift[1] + (b.shift[1] - a.shift[1]) * u];
  if (mode === 'line') {
    const d = slerpDir(dirOf(a.az, a.el), dirOf(b.az, b.el), u);
    const { az, el } = anglesOf(d);
    const eye = mix(eyeOf(a), eyeOf(b), u);
    // near the zenith the azimuth of a direction is ill-defined: take it from the rig instead
    const zen = Math.abs(d[2]) > 0.9995;
    const azOut = zen ? a.az + turnBetween(a.az, b.az) * u : az;
    return { focus: sub(eye, scale(dirOf(azOut, el), dist)), az: azOut, el, dist, fov, shift };
  }
  return { focus: mix(a.focus, b.focus, u), az: a.az + turnBetween(a.az, b.az) * u, el: a.el + (b.el - a.el) * u, dist, fov, shift };
}

/**
 * The dolly zoom from the flat plate key to a shot (note 18, C.2; the predecessor's poseAt):
 * tan(fov/2) linear, frame height in log space, distance derived. u = 0 is the page seen flat
 * through a 2.2 degree lens from far away; u = 1 is the shot.
 */
export function dollyPose(flat, shot, u) {
  return interpPose(flat, shot, clamp(u, 0, 1), 'arc');
}

/**
 * Hold a set of points inside a rectangle without turning the camera or changing its lens: slide
 * the picture by lens shift when that is enough, and step back to the fitting distance when it is not.
 * Used on every in-between pose of the lift, so nothing is cut by the window edge on the way.
 */
export function keepInside(pose, points, viewport, rect) {
  if (!points || points.length === 0) return pose;
  const b = screenBox(pose, viewport, points);
  const behind = points.some((p) => project(pose, viewport, p).depth <= 0);
  if (behind || b.x1 - b.x0 > rect.width + 1e-6 || b.y1 - b.y0 > rect.height + 1e-6) {
    const fit = fitPose({ points, centre: pose.focus, az: pose.az, el: pose.el, fov: pose.fov, viewport, rect });
    return { ...pose, dist: fit.dist, shift: fit.shift };
  }
  const dx = b.x0 < rect.x ? rect.x - b.x0 : b.x1 > rect.x + rect.width ? rect.x + rect.width - b.x1 : 0;
  const dy = b.y0 < rect.y ? rect.y - b.y0 : b.y1 > rect.y + rect.height ? rect.y + rect.height - b.y1 : 0;
  if (dx === 0 && dy === 0) return pose;
  return { ...pose, shift: [pose.shift[0] + 2 * dx / viewport.width, pose.shift[1] - 2 * dy / viewport.height] };
}

/** The lift's camera: the dolly zoom from the flat key, with the shot's own subject held in the free rectangle all the way. */
export function liftPose(flat, shot, u, keep, viewport, rect) {
  if (u >= 1) return shot;
  const d = dollyPose(flat, shot, u); const held = keepInside(d, keep, viewport, rect);
  // a subject the flat key itself shows past the edge (the host's plate framed close) starts where its picture is: it is brought in
  // as the lift goes (by LIFT_IN), never pulled in at u = 0, where the camera must be the flat key the drawings were measured under
  const s = clamp(u / LIFT_IN, 0, 1);
  const w = held === d || keepInside(flat, keep, viewport, rect) === flat ? 1 : s * s * (3 - 2 * s);
  return w >= 1 ? held : { ...d, dist: d.dist ** (1 - w) * held.dist ** w, shift: [0, 1].map((i) => d.shift[i] + (held.shift[i] - d.shift[i]) * w) };
}
export const LIFT_IN = 0.35;

/** Pixels per world unit at the focus distance. */
export const scaleAtFocus = (pose, viewport) => viewport.height / frameHeight(pose);

// ------------------------------------------------------------------ point of view

/**
 * Where the eye of an actor is, and what to do with its own body while we are inside it.
 * @param {{min:number[],max:number[]}} box @param {number[]|null} anchor the prop's 'eye' anchor, if it declares one
 * @param {number} sceneRadius
 * @returns {{ eye: number[], body: 'hidden'|'ghost', size: number }}
 */
export function povEye(box, anchor, sceneRadius) {
  const s = boxSize(box);
  const size = Math.max(s[0], s[1], s[2], 1e-6);
  const small = boxRadius(box) < POV.small * sceneRadius;
  const centre = boxCentre(box);
  const eye = anchor ?? (small ? add(centre, [0, 0, size * POV.raise]) : centre);
  return { eye, body: small ? 'hidden' : 'ghost', size };
}
/** A pose whose camera is exactly at `eye`, looking along `look`. */
export function povPose(eye, look, size = 1, fov = LENS.pov) {
  const d = unit(look, [0, 1, 0]);
  const { az, el } = anglesOf(scale(d, -1));
  const dist = Math.max(size, 1e-6);
  return { focus: add(eye, scale(d, dist)), az, el, dist, fov, shift: [0, 0], near: Math.max(size * POV.near, 1e-4) };
}
/**
 * How much of a box shows from a direction, against the most it can ever show: 1 is its broadest
 * view, near 0 is edge-on (a radiator seen from its end, a page seen along the floor).
 * @param {{min:number[],max:number[]}} box @param {number[]} dir any vector along the line of sight
 */
export function silhouette(box, dir) {
  const s = boxSize(box).map((v) => Math.max(v, 1e-9));
  const d = unit(dir);
  const faces = [s[1] * s[2], s[0] * s[2], s[0] * s[1]];
  const shown = Math.abs(d[0]) * faces[0] + Math.abs(d[1]) * faces[1] + Math.abs(d[2]) * faces[2];
  return clamp(shown / Math.hypot(faces[0], faces[1], faces[2]), 0, 1);
}

/**
 * The view from an eye toward a target, and whether it is worth showing. The lens narrows (never
 * under POV_RULE.lensMin) until the target takes POV_RULE.aim of the frame; the view is accepted
 * only if the target then covers at least POV_RULE.cover of the frame along its larger side, is
 * not wrapped round the eye, is not seen edge-on, and is not steeply above or below the eye (looking up more than
 * 20 degrees shows a thing from under it against an empty wall: round 4, the hot gauge looking up at the piston).
 * @returns {{ ok: boolean, why: string|null, pose: object, fov: number, cover: number, quality: number }}
 */
export function eyeView(eye, target, size, viewport, rect = null) {
  const centre = boxCentre(target);
  const to = sub(centre, eye);
  const far = length(to);
  const inside = eye.every((v, k) => v >= target.min[k] && v <= target.max[k]);
  const look = far > 1e-9 ? unit(to) : [0, 1, 0];
  const shift = rect ? [2 * (rect.x + rect.width / 2) / viewport.width - 1, 1 - 2 * (rect.y + rect.height / 2) / viewport.height] : [0, 0];
  const coverAt = (fov) => {
    const pose = { ...povPose(eye, look, size, fov), shift };
    const corners = boxCorners(target);
    if (corners.some((p) => project(pose, viewport, p).depth <= 1e-9)) return { pose, cover: 1 };
    const b = screenBox(pose, viewport, corners);
    return { pose, cover: Math.max((b.x1 - b.x0) / viewport.width, (b.y1 - b.y0) / viewport.height) };
  };
  let fov = LENS.pov;
  let at = coverAt(fov);
  if (!inside && at.cover < POV_RULE.aim) {
    // cover goes as 1 / tan(fov / 2): one step lands on the aim
    const t = Math.tan((LENS.pov * DEG) / 2) * at.cover / POV_RULE.aim;
    fov = clamp(2 * Math.atan(t) / DEG, POV_RULE.lensMin, LENS.pov);
    at = coverAt(fov);
  }
  const quality = silhouette(target, to);
  const why = inside || far < 1e-9 ? 'inside' : at.cover > POV_RULE.tooNear ? 'too-near' : at.cover < POV_RULE.cover ? 'too-small' : quality < POV_RULE.quality ? 'edge-on' : Math.asin(clamp(look[2], -1, 1)) > POV_RULE.steepUp || Math.asin(clamp(look[2], -1, 1)) < -POV_RULE.steep ? 'steep' : null;
  return { ok: why === null, why, pose: at.pose, fov, cover: at.cover, quality };
}

/**
 * The over-the-shoulder shot a point of view falls back to: the camera stands behind and above
 * the eye actor, a little to one side, and holds the actor and its target both inside `rect`.
 * Of the sides tried, those that show the target edge-on are set aside, and the one where the
 * target is largest on screen and least hidden behind the actor wins; `turn` keeps a side once
 * chosen, so the shot does not swap shoulders while the actor moves.
 * `fill` is the share of the stage rectangle the pair takes on its binding side (a holder view, the actor with its company, takes more).
 * @param {{ actor: object, target: object|null, viewport: object, rect: object, here?: number, turn?: number|null, yaw?: number, pitch?: number, zoom?: number, fill?: number }} q
 * @returns {{ pose: object, turn: number, quality: number, keep: number[][] }}
 */
export function shoulderView({ actor, target, viewport, rect, here = FRONT, turn = null, yaw = 0, pitch = 0, zoom = 1, fill = POV_RULE.shoulderFill }) {
  const boxes = target ? [actor, target] : [actor];
  const points = cornersOf(boxes);
  const centre = boxCentre(unionBox(boxes));
  const back = target ? sub(boxCentre(actor), boxCentre(target)) : [0, 0, 0];
  const apart = Math.hypot(back[0], back[1]) > 1e-6 * (1 + boxRadius(actor));
  const behind = apart ? Math.atan2(back[1], back[0]) : here;
  const el = clamp(POV_RULE.shoulderEl * DEG + pitch, 0.1, 1.35);
  const fit = (t) => {
    const az = behind + t * DEG + yaw;
    const pose = fitPose({ points, centre, az, el, fov: POV_RULE.shoulderFov, viewport, rect: shrinkRect(rect, fill) });
    return { pose: zoom === 1 ? pose : { ...pose, dist: pose.dist * zoom }, turn: t, quality: target ? silhouette(target, dirOf(az, el)) : 1, keep: points };
  };
  if (turn !== null || !target) return fit(turn ?? POV_RULE.turns[0]);
  const tried = POV_RULE.turns.map(fit);
  const fair = tried.filter((v) => v.quality >= POV_RULE.quality);
  if (fair.length === 0) return tried.reduce((a, b) => (b.quality > a.quality + 1e-9 ? b : a));
  const score = (v) => {
    const t = screenBox(v.pose, viewport, boxCorners(target));
    const a = screenBox(v.pose, viewport, boxCorners(actor));
    const area = Math.max(1e-9, (t.x1 - t.x0) * (t.y1 - t.y0));
    const hidden = Math.max(0, Math.min(t.x1, a.x1) - Math.max(t.x0, a.x0)) * Math.max(0, Math.min(t.y1, a.y1) - Math.max(t.y0, a.y0)) / area;
    const share = Math.max((t.x1 - t.x0) / rect.width, (t.y1 - t.y0) / rect.height);
    return share * (1 - 0.8 * hidden) * Math.min(1, v.quality / 0.7) * (1 - 0.002 * Math.abs(v.turn));
  };
  return fair.reduce((a, b) => (score(b) > score(a) + 1e-9 ? b : a));
}

/** Where a point-of-view eye looks: a named target, else its heading pulled 35 % toward the scene centre, else level at the centre. */
export function povLook(eye, { target = null, heading = null, centre = [0, 0, 0] } = {}) {
  if (target) { const d = sub(target, eye); if (length(d) > 1e-9) return unit(d); }
  const inward = sub(centre, eye);
  const level = unit([inward[0], inward[1], 0], [0, 1, 0]);
  if (heading && length(heading) > 1e-9) return unit(mix(unit(heading), unit(inward, level), POV.centrePull), level);
  return level;
}
/** Turn a direction toward another by at most `maxAngle` radians. */
export function turnToward(from, to, maxAngle) {
  const w = Math.acos(clamp(dot(from, to), -1, 1));
  if (w <= maxAngle || w < 1e-9) return to;
  return slerpDir(from, to, maxAngle / w);
}
/** Add a learner's yaw and pitch to a look direction (roll stays locked). */
export function lookOffset(look, yaw, pitch) {
  const el = Math.asin(clamp(look[2], -1, 1));
  const az = Math.atan2(look[1], look[0]);
  const e = clamp(el + pitch, -POV.pitch, POV.pitch);
  return [Math.cos(e) * Math.cos(az + yaw), Math.cos(e) * Math.sin(az + yaw), Math.sin(e)];
}

/** Does the segment a..b pass through the box? (slab test) */
export function segmentHitsBox(a, b, box) {
  let t0 = 0;
  let t1 = 1;
  for (let k = 0; k < 3; k += 1) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-12) { if (a[k] < box.min[k] || a[k] > box.max[k]) return false; continue; }
    let u0 = (box.min[k] - a[k]) / d;
    let u1 = (box.max[k] - a[k]) / d;
    if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
    if (t0 > t1) return false;
  }
  return true;
}
/**
 * The actors standing between an eye and what it looks at: a 3 x 3 fan of sight lines, plus any
 * box that contains the eye.
 * @param {number[]} eye @param {number[]} goal @param {Array<{id:string, box:{min:number[],max:number[]}}>} boxes
 * @returns {string[]} ids
 */
export function occluders(eye, goal, boxes) {
  const d = sub(goal, eye);
  const far = length(d);
  if (far < 1e-9) return [];
  const { az, el } = anglesOf(scale(d, -1));
  const { r, u } = basis(az, el);
  const spread = far * 0.08;
  const out = [];
  for (const { id, box } of boxes) {
    const inside = eye.every((v, k) => v >= box.min[k] && v <= box.max[k]);
    let hit = inside;
    for (let i = -1; i <= 1 && !hit; i += 1) for (let j = -1; j <= 1 && !hit; j += 1) {
      const end = add(eye, scale(add(d, add(scale(r, i * spread), scale(u, j * spread))), 0.92));
      hit = segmentHitsBox(eye, end, box);
    }
    if (hit) out.push(id);
  }
  return out;
}

// ------------------------------------------------------------------ rails and the overview inset

function catmull(p0, p1, p2, p3, u) {
  // centripetal Catmull-Rom (alpha 0.5) between p1 and p2
  const knot = (a, b) => Math.max(1e-6, Math.sqrt(length(sub(b, a))));
  const t0 = 0; const t1 = t0 + knot(p0, p1); const t2 = t1 + knot(p1, p2); const t3 = t2 + knot(p2, p3);
  const t = t1 + (t2 - t1) * u;
  const w = (a, b, ta, tb) => add(scale(a, (tb - t) / (tb - ta)), scale(b, (t - ta) / (tb - ta)));
  const a1 = w(p0, p1, t0, t1); const a2 = w(p1, p2, t1, t2); const a3 = w(p2, p3, t2, t3);
  const b1 = w(a1, a2, t0, t2); const b2 = w(a2, a3, t1, t3);
  return w(b1, b2, t1, t2);
}
/**
 * A rail through points, parametrised by arc length.
 * @param {number[][]} points at least one @returns {{ length: number, at: (s: number) => number[] }} s in 0..1
 */
export function rail(points) {
  if (points.length === 1) return { length: 0, at: () => points[0] };
  const pts = [sub(scale(points[0], 2), points[1]), ...points, sub(scale(points[points.length - 1], 2), points[points.length - 2])];
  const samples = [points[0]];
  const STEPS = 16;
  for (let i = 0; i + 3 < pts.length; i += 1) for (let k = 1; k <= STEPS; k += 1) samples.push(catmull(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], k / STEPS));
  const acc = [0];
  for (let i = 1; i < samples.length; i += 1) acc.push(acc[i - 1] + length(sub(samples[i], samples[i - 1])));
  const total = acc[acc.length - 1];
  return {
    length: total,
    at(s) {
      const want = clamp(s, 0, 1) * total;
      let i = 1;
      while (i < acc.length - 1 && acc[i] < want) i += 1;
      const span = acc[i] - acc[i - 1];
      return mix(samples[i - 1], samples[i], span > 1e-12 ? (want - acc[i - 1]) / span : 0);
    },
  };
}

/**
 * The plan for the "you are here" inset, drawn by the caller as SVG (no second WebGL pass).
 * @param {object} establish the establishing pose, solved for a viewport of `size`
 * @param {Array<{id:string, box:{min:number[],max:number[]}}>} boxes
 * @param {object} view the pose the main camera has now
 * @param {{width:number,height:number}} size
 * @returns {{ footprints: Array<{id:string, points:number[][]}>, eye: number[], wedge: number[][] }} inset pixels
 */
export function insetPlan(establish, boxes, view, size) {
  const at = (p) => { const s = project(establish, size, p); return [s.x, s.y]; };
  const footprints = boxes.map(({ id, box }) => ({
    id,
    points: [[box.min[0], box.min[1]], [box.max[0], box.min[1]], [box.max[0], box.max[1]], [box.min[0], box.max[1]]].map(([x, y]) => at([x, y, box.min[2]])),
  }));
  const eye = eyeOf(view);
  const floor = Math.min(...boxes.map((b) => b.box.min[2]), view.focus[2]);
  const { f, r } = basis(view.az, view.el);
  const flat = unit([f[0], f[1], 0], [r[1], -r[0], 0]);
  const side = [-flat[1], flat[0], 0];
  const half = Math.tan((view.fov * DEG) / 2) * (size.width / size.height);
  const reach = Math.max(length(sub(view.focus, eye)), 1e-6);
  const ground = [eye[0], eye[1], floor];
  const arm = (k) => at(add(ground, scale(add(flat, scale(side, k * half)), reach)));
  return { footprints, eye: at(ground), wedge: [arm(-1), arm(1)] };
}

/** The pose a learner sees after their own orbit, zoom and pan are laid over an authored pose. */
export function withOffsets(pose, user, limits = { lo: 0.22, hi: 1.22 }) {
  const lo = Math.min(limits.lo, pose.el);
  const hi = Math.max(limits.hi, pose.el);
  return { ...pose, focus: add(pose.focus, user.pan), az: pose.az + user.yaw, el: clamp(pose.el + user.pitch, lo, hi), dist: pose.dist * user.zoom };
}
