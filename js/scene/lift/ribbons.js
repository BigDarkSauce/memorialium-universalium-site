// Ink strokes as camera-facing ribbons, and the lift they perform (research note 18, C.2).
//
// One buffer per actor holds every feature stroke of its prop. The vertex stage runs popLocal()
// (lift/phases.js) per point: a point lies flat on the page as a cabinet-oblique drawing until the
// pen clock reaches it, then hinges up about the actor's foot line and takes its real depth at the
// very end. So one draw call shows both copies of T 15 section 3.1: what the pen has not reached
// is flat, what it has passed is standing, and the stroke peels off the paper in between.
//
// Hidden lines: a wire sketch of a standing prop shows its back as plainly as its front, and a few
// of them rising together read as a tangle. While the solid has not shaded in, a stroke that has
// stood up and lies behind the middle of its own drawing (as the camera sees it now) is drawn faint,
// so each prop reads as a body with a front, but only while the pen is drawing: the finished sketch stands at
// full ink for a moment before the solid shades in. Flat on the page every stroke is as printed. On dark paper
// the strokes are drawn heavier (NIGHT_WEIGHT): a light hairline on a dark page reads as a scratch (platform r5, C: they still were
// at 1.6); once the prop stands shaded its lines take the day's ink and weight (uInkStood).
//
// A compound body (more than COMPOUND_STROKES strokes: a cut organelle, a stack of discs) would stand up as a tangle of
// rims and inner outlines (critic r5, the thylakoid). Its inner strokes, those off the outline of its flat drawing
// (innerStrokes), are drawn faint once they stand and until the solid shades in, and it does not peel stroke by stroke
// behind a pen (aWhole): the whole drawing hinges up off the page together, over most of the peel, as one outlined body.

import * as THREE from 'three';
import { CABINET, HINGE, penSchedule } from './phases.js';

/** Where on the pen's clock a compound body starts to stand, and how much longer than a stroke's hinge it takes. */
export const WHOLE_REACH = 0.08;
export const WHOLE_SPAN = 0.85;

const VERT = /* glsl */`
#define WHOLE_SPAN ${WHOLE_SPAN.toFixed(3)}
attribute vec3 aPrev;
attribute vec3 aNext;
attribute float aSide;
attribute float aReach;
attribute float aWidth;
attribute float aKeep;
attribute vec4 aMid;
attribute float aInner;
attribute float aWhole;
uniform vec2 uRes;
uniform float uPx;
uniform float uPen;
uniform float uAll;
uniform float uFoot;
uniform float uSkin;
uniform vec2 uCab;
uniform float uHinge;
uniform float uWeight;
uniform float uShaded;
varying float vSide;
varying float vFront;
varying float vKeep;
varying float vBack;
varying float vInner;

vec3 pop(vec3 q, float u) {
  float s = clamp(u, 0.0, 1.0);
  float a = 1.5707963 * s * s * (3.0 - 2.0 * s);
  float lam = pow(s, 8.0);
  float d = q.y - uFoot;
  float X = q.x + (1.0 - lam) * d * uCab.x;
  float H = q.z + (1.0 - lam) * d * uCab.y;
  return vec3(X, uFoot + H * cos(a) + lam * d, H * sin(a) + uSkin * (1.0 - s));
}

void main() {
  // a compound body hinges up as one (aWhole), slowly, over most of the pen's clock; any other drawing peels behind the pen
  float u = uAll >= 0.0 ? uAll : (uPen - aReach) / (uHinge + aWhole * WHOLE_SPAN);
  vec4 mvC = modelViewMatrix * vec4(pop(position, u), 1.0);
  vec4 mvP = modelViewMatrix * vec4(pop(aPrev, u), 1.0);
  vec4 mvN = modelViewMatrix * vec4(pop(aNext, u), 1.0);
  // drawn a hair nearer the eye than the surface it lies on
  mvC.xyz *= 0.996; mvP.xyz *= 0.996; mvN.xyz *= 0.996;
  vec4 c = projectionMatrix * mvC;
  vec4 p = projectionMatrix * mvP;
  vec4 n = projectionMatrix * mvN;
  vec2 sc = c.xy / c.w * uRes;
  vec2 sp = p.xy / p.w * uRes;
  vec2 sn = n.xy / n.w * uRes;
  vec2 dir = sn - sp;
  float l = length(dir);
  dir = l > 1e-5 ? dir / l : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  // heavier only while it is a drawing on dark paper: a standing, shaded prop's lines are drawn as by day
  c.xy += nrm * aSide * uPx * mix(uWeight, 1.0, uShaded) * aWidth / uRes * c.w;
  gl_Position = c;
  vSide = aSide;
  vKeep = aKeep;
  vFront = uAll >= 0.0 || aWhole > 0.5 ? 0.0 : 1.0 - smoothstep(0.0, 0.05, abs(uPen - aReach));
  // how far behind the drawing's middle this point is, in the drawing's own radius, once it stands
  vec4 mvM = modelViewMatrix * vec4(pop(aMid.xyz, u), 1.0);
  float r = max(aMid.w * length(modelViewMatrix[0].xyz), 1e-6);
  vBack = smoothstep(0.08, 0.5, (mvM.z - mvC.z / 0.996) / r) * smoothstep(0.2, 0.7, u);
  // an inner stroke of a compound body: as printed while it lies flat, faint once it stands
  vInner = aInner * smoothstep(0.1, 0.45, u);
}`;

/** How much heavier strokes are drawn when the ink is the light value (night paper). */
export const NIGHT_WEIGHT = 2.2;

/** Relative luminance of #rrggbb, 0..1. */
const lum = (hex) => { const n = parseInt(String(hex).slice(1), 16); return Number.isFinite(n) ? (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 : 0; };
/** @param {string} inkHex @returns {number} the stroke weight for this ink: heavier when the ink is light (a dark page) */
export const strokeWeight = (inkHex) => (lum(inkHex) > 0.5 ? NIGHT_WEIGHT : 1);

/** How much fainter a standing stroke behind its drawing's middle is drawn (0: as plain as the front). */
export const BACK_FAINT = 0.82;
/** A drawing of more strokes than this is a compound body: its inner strokes are faint while it stands up. */
export const COMPOUND_STROKES = 24;
/** How much fainter an inner stroke of a compound body is drawn while it stands and is not yet shaded. */
export const INNER_FAINT = 0.86;

const FRAG = /* glsl */`
#define BACK_FAINT ${BACK_FAINT.toFixed(3)}
#define INNER_FAINT ${INNER_FAINT.toFixed(3)}
uniform vec3 uInk;
uniform vec3 uInkStood;
uniform vec3 uTip;
uniform float uAlpha;
uniform float uFrontOn;
uniform float uShaded;
varying float vSide;
varying float vFront;
varying float vKeep;
varying float vBack;
varying float vInner;
void main() {
  float edge = 1.0 - smoothstep(0.55, 1.0, abs(vSide));
  // an outline drawn for the flat sketch leaves when the solid's own hull takes over
  float a = uAlpha * edge * mix(1.0, vKeep, uShaded);
  // hidden lines: what stands behind is faint until the solid covers it (then depth does the work)
  a *= 1.0 - BACK_FAINT * vBack * (1.0 - uShaded) * uFrontOn;
  // a compound body rises as its outline: the inner strokes come back as the solid covers them
  a *= 1.0 - INNER_FAINT * vInner * (1.0 - uShaded);
  if (a < 0.01) discard;
  // a drawing is in the page's ink (by night the light one, as the plate draws it); a standing, shaded prop's lines in the ink
  // it has by day (uInkStood: set by js/stage/look.js sceneSkin), so a thing under the lamp keeps its day outline
  gl_FragColor = vec4(mix(mix(uInk, uInkStood, uShaded), uTip, vFront * uFrontOn), a);
  #include <colorspace_fragment>
}`;

/**
 * The one ribbon program of a scene. Clone per actor with ribbonMaterial(); the clones share
 * `uRes` and `uPx`, which the scene updates once per frame.
 * @param {{ ink: string, tip: string }} hex token colours
 */
export function createRibbonBase(hex) {
  const shared = { uRes: { value: new THREE.Vector2(1, 1) }, uPx: { value: 1.25 } };
  const base = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      uPen: { value: 0 }, uAll: { value: -1 }, uFoot: { value: 0 }, uSkin: { value: 0 }, uHinge: { value: HINGE }, uWeight: { value: strokeWeight(hex.ink) },
      uCab: { value: new THREE.Vector2(CABINET[0], CABINET[1]) },
      uInk: { value: new THREE.Color(hex.ink) }, uInkStood: { value: new THREE.Color(hex.ink) }, uTip: { value: new THREE.Color(hex.tip) },
      uAlpha: { value: 1 }, uFrontOn: { value: 0 }, uShaded: { value: 0 },
    },
  });
  return {
    shared,
    material(foot, skin) {
      const m = base.clone();
      m.uniforms.uRes = shared.uRes;
      m.uniforms.uPx = shared.uPx;
      m.uniforms.uFoot.value = foot;
      m.uniforms.uSkin.value = skin;
      return m;
    },
    dispose() { base.dispose(); },
  };
}

function densify(points, closed, maxSeg) {
  const src = closed ? [...points, points[0]] : points;
  const out = [src[0]];
  for (let i = 1; i < src.length; i += 1) {
    const a = src[i - 1];
    const b = src[i];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.min(48, Math.ceil(d / maxSeg)));
    for (let k = 1; k <= n; k += 1) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]);
  }
  return out;
}

/**
 * The middle of a drawing's points and its radius (half the diagonal of their box): what the hidden-line
 * fade measures "behind" against.
 * @param {{ pts: number[][] }[]} strokes @returns {number[]} [x, y, z, radius]
 */
export function middleOf(strokes) {
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
  for (const s of strokes) for (const p of s.pts) for (let k = 0; k < 3; k += 1) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; }
  if (!Number.isFinite(lo[0])) return [0, 0, 0, 1];
  return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.max(1e-6, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2)];
}

/** The convex hull of 2D points (monotone chain), counter-clockwise. */
function hull2(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  const upper = [];
  for (let i = p.length - 1; i >= 0; i -= 1) { const q = p[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

const segDist = (q, a, b) => {
  const dx = b[0] - a[0]; const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
};

/** A stroke is on the outline when at least this share of its points lies on the hull of the flat drawing. */
export const OUTLINE_SHARE = 0.4;

/**
 * Which strokes of a drawing are inner strokes of a compound body: none for a drawing of COMPOUND_STROKES strokes or fewer;
 * else those with less than OUTLINE_SHARE of their points within a few hundredths of the drawing's size of its outline, the
 * convex hull of the flat cabinet-oblique sketch (the picture the plate shows). Pure.
 * @param {{ pts: number[][] }[]} strokes local polylines @returns {boolean[]}
 */
export function innerStrokes(strokes) {
  if (strokes.length <= COMPOUND_STROKES) return strokes.map(() => false);
  const flat = (p) => [p[0] + p[1] * CABINET[0], p[2] + p[1] * CABINET[1]];
  const all = strokes.flatMap((s) => s.pts.map(flat));
  const ring = hull2(all);
  if (ring.length < 3) return strokes.map(() => false);
  let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
  for (const q of all) { lo = [Math.min(lo[0], q[0]), Math.min(lo[1], q[1])]; hi = [Math.max(hi[0], q[0]), Math.max(hi[1], q[1])]; }
  const near = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]) * 0.03;
  const onHull = (q) => ring.some((a, i) => segDist(q, a, ring[(i + 1) % ring.length]) <= near);
  return strokes.map((s) => {
    const pts = s.pts.map(flat);
    const on = pts.filter(onHull).length;
    return on < pts.length * OUTLINE_SHARE;
  });
}

/**
 * Build the ribbon buffer of one actor.
 * @param {{ points: number[][], closed?: boolean, w?: number, keep?: number }[]} strokes local polylines, build order;
 *   keep 0 marks a sketch outline that fades once the solid is shaded
 * @param {{ size: number, rng: () => number, budget?: number }} opts size: the actor's largest extent
 * @returns {{ geometry: THREE.BufferGeometry, vertices: number, strokes: number } | null}
 */
export function ribbonGeometry(strokes, opts) {
  const size = Math.max(opts.size, 1e-6);
  const budget = opts.budget ?? 6000;
  let maxSeg = size / 28;
  let dense = [];
  for (let pass = 0; pass < 4; pass += 1) {
    dense = strokes.filter((s) => s.points.length >= 2).map((s) => ({ pts: densify(s.points, s.closed === true, maxSeg), closed: s.closed === true, w: s.w ?? 1, keep: s.keep ?? 1 }));
    if (dense.reduce((n, s) => n + s.pts.length * 2, 0) <= budget) break;
    maxSeg *= 1.8;
  }
  if (dense.length === 0) return null;
  const lengths = dense.map((s) => {
    let len = 0;
    for (let i = 1; i < s.pts.length; i += 1) len += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1], s.pts[i][2] - s.pts[i - 1][2]);
    return len;
  });
  const schedule = penSchedule(lengths, size * 3.2);
  const count = dense.reduce((n, s) => n + s.pts.length * 2, 0);
  const pos = new Float32Array(count * 3);
  const prev = new Float32Array(count * 3);
  const next = new Float32Array(count * 3);
  const side = new Float32Array(count);
  const reach = new Float32Array(count);
  const width = new Float32Array(count);
  const keep = new Float32Array(count);
  const mid = new Float32Array(count * 4);
  const [cx, cy, cz, radius] = middleOf(dense);
  const inner = innerStrokes(dense);
  const whole = inner.some(Boolean); // a compound body: it stands as one
  const innerAttr = new Float32Array(count);
  const wholeAttr = new Float32Array(count);
  const index = [];
  const wob = size * 0.0016;
  let v = 0;
  dense.forEach((s, si) => {
    const n = s.pts.length;
    // a hand does not draw a ruled line: a slow seeded wander, zero at the ends of an open stroke
    const ph = [opts.rng() * 6.28, opts.rng() * 6.28, opts.rng() * 6.28];
    const turns = 0.5 + opts.rng() * 1.2;
    const pts = s.pts.map((p, i) => {
      const f = i / (n - 1);
      const k = s.closed ? 1 : Math.sin(Math.PI * f);
      const a = f * turns * 6.28;
      return [p[0] + Math.sin(a + ph[0]) * wob * k, p[1] + Math.sin(a * 1.3 + ph[1]) * wob * k, p[2] + Math.sin(a * 0.8 + ph[2]) * wob * k];
    });
    if (s.closed) pts[n - 1] = pts[0];
    let run = 0;
    const phase = opts.rng() * 6.28;
    for (let i = 0; i < n; i += 1) {
      if (i > 0) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      const f = lengths[si] > 0 ? run / lengths[si] : 0;
      const a = pts[i > 0 ? i - 1 : (s.closed ? n - 2 : 0)];
      const b = pts[i < n - 1 ? i + 1 : (s.closed ? 1 : n - 1)];
      // thick and thin: a taper at open ends, a slow swell along the way
      const taper = s.closed ? 1 : Math.min(1, 0.35 + Math.min(f, 1 - f) * 9);
      const w = s.w * taper * (0.86 + 0.22 * Math.sin(phase + f * 9.4));
      for (const sd of [-1, 1]) {
        pos.set(pts[i], v * 3); prev.set(a, v * 3); next.set(b, v * 3);
        side[v] = sd; reach[v] = whole ? WHOLE_REACH : schedule[si].t0 + schedule[si].dur * f; width[v] = w; keep[v] = s.keep; innerAttr[v] = inner[si] ? 1 : 0; wholeAttr[v] = whole ? 1 : 0;
        mid[v * 4] = cx; mid[v * 4 + 1] = cy; mid[v * 4 + 2] = cz; mid[v * 4 + 3] = radius;
        v += 1;
      }
      if (i > 0) { const o = v - 4; index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('aPrev', new THREE.BufferAttribute(prev, 3));
  geometry.setAttribute('aNext', new THREE.BufferAttribute(next, 3));
  geometry.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  geometry.setAttribute('aReach', new THREE.BufferAttribute(reach, 1));
  geometry.setAttribute('aWidth', new THREE.BufferAttribute(width, 1));
  geometry.setAttribute('aKeep', new THREE.BufferAttribute(keep, 1));
  geometry.setAttribute('aMid', new THREE.BufferAttribute(mid, 4));
  geometry.setAttribute('aInner', new THREE.BufferAttribute(innerAttr, 1));
  geometry.setAttribute('aWhole', new THREE.BufferAttribute(wholeAttr, 1));
  geometry.setIndex(index);
  return { geometry, vertices: count, strokes: dense.length, inner: inner.filter(Boolean).length };
}
