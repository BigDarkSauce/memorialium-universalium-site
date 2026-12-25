// The burin: a seeded stroke generator for the 2D plates. Every function is pure and returns SVG
// path data; the same identity string always yields the same characters, on every machine.
//
// How a line is made (research note 09, A1-A4, own code):
//   - jitter scales with length: short strokes barely move, long ones are damped so they stay calm
//   - every stroke is drawn twice; the second pass wanders half as far (that is the "sketched" look)
//   - a stroke overshoots its end points a little, and a closed loop runs past its own start
//   - hachure is scan lines at a given angle, drawn boustrophedon as one hand fills an area
//   - a wash is two wobbled closed curves: a wide pale one and a tighter one, slightly off register
// Coordinates are rounded to one decimal, so snapshot tests are string equality.
// One returned string is one pass: render each as its own <path pathLength="1"> to draw it on.

import { stream } from '../core/util/rng.js';

/** @typedef {[number, number]} Pt */
/** @typedef {{ rough?: number, bow?: number, over?: number, passes?: number }} StrokeOpts */

const DEFAULTS = Object.freeze({ rough: 1.1, bow: 1, over: 1.6, passes: 2 });
const SECOND_PASS = 0.55;

/** Round to one decimal and print without a trailing ".0" or a negative zero. */
export const r1 = (n) => {
  const v = Math.round(n * 10) / 10;
  return v === 0 ? '0' : String(v);
};
const P = (x, y) => `${r1(x)} ${r1(y)}`;

function need(id) {
  if (typeof id !== 'string' || id === '') throw new TypeError('rough: every stroke needs an identity string to seed it');
}

function eachPass(id, opts, draw) {
  need(id);
  const o = { ...DEFAULTS, ...opts };
  return Array.from({ length: Math.max(1, o.passes) }, (_, p) => draw(stream(`${id}#${p}`).next, { ...o, rough: o.rough * (p === 0 ? 1 : SECOND_PASS) }, p));
}

/** A jitter source whose reach depends on the length of the stroke being drawn. */
function jitterFor(rnd, len, rough) {
  const k = Math.min(rough, len / 10);
  const gain = len < 200 ? 1 : len > 500 ? 0.4 : 1 - (0.6 * (len - 200)) / 300;
  return (m = 1) => (rnd() * 2 - 1) * k * gain * m;
}

function segment(rnd, ax, ay, bx, by, o) {
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  const j = jitterFor(rnd, len, o.rough);
  const reach = o.over * Math.min(1, len / 40);
  const before = reach * (0.3 + rnd());
  const after = reach * (0.3 + rnd());
  const bow = (rnd() * 2 - 1) * o.bow * o.rough * (len / 100);
  const t1 = 0.3 + rnd() * 0.2;
  const t2 = Math.min(0.85, t1 * 2);
  const c = (t) => P(ax + (bx - ax) * t - uy * bow + j(), ay + (by - ay) * t + ux * bow + j());
  return `M${P(ax - ux * before + j(), ay - uy * before + j())}C${c(t1)} ${c(t2)} ${P(bx + ux * after + j(), by + uy * after + j())}`;
}

/** Catmull-Rom through q, written as cubic Beziers. `wrap` treats q as a closed ring. */
function spline(q, wrap, from = 0, count = q.length - 1) {
  const n = q.length;
  const at = (i) => (wrap ? q[((i % n) + n) % n] : q[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(at(from)[0], at(from)[1])}`;
  for (let s = 0; s < count; s += 1) {
    const [p0, p1, p2, p3] = [at(from + s - 1), at(from + s), at(from + s + 1), at(from + s + 2)];
    d += `${s === 0 ? 'C' : ' '}${P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P(p2[0], p2[1])}`;
  }
  return d;
}

const spanOf = (pts, closed) => {
  let total = 0;
  for (let i = 1; i < pts.length; i += 1) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (closed && pts.length > 1) total += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  return total / Math.max(1, closed ? pts.length : pts.length - 1);
};

/**
 * A straight stroke from a to b.
 * @param {string} id identity that seeds the stroke
 * @param {Pt} a
 * @param {Pt} b
 * @param {StrokeOpts} [opts]
 * @returns {string[]} one path per pass
 */
export function line(id, a, b, opts) {
  return eachPass(id, opts, (rnd, o) => segment(rnd, a[0], a[1], b[0], b[1], o));
}

/**
 * Straight strokes joined at corners; each side is lifted and set down again, so corners cross.
 * @param {string} id
 * @param {Pt[]} pts
 * @param {StrokeOpts & { closed?: boolean }} [opts]
 * @returns {string[]}
 */
export function polyline(id, pts, opts = {}) {
  if (!Array.isArray(pts) || pts.length < 2) throw new RangeError('rough.polyline: need at least two points');
  const ring = opts.closed ? [...pts, pts[0]] : pts;
  return eachPass(id, opts, (rnd, o) => ring.slice(1).map((p, i) => segment(rnd, ring[i][0], ring[i][1], p[0], p[1], o)).join(''));
}

/**
 * An axis-aligned rectangle given by its top-left corner, drawn as four strokes.
 * @returns {string[]}
 */
export function rect(id, x, y, w, h, opts) {
  return polyline(id, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { ...opts, closed: true });
}

/**
 * One flowing stroke through the given points (an edge of a graph, a leader, a tie).
 * @param {string} id
 * @param {Pt[]} pts two points give a bowed straight stroke
 * @param {StrokeOpts} [opts]
 * @returns {string[]}
 */
export function curve(id, pts, opts) {
  if (!Array.isArray(pts) || pts.length < 2) throw new RangeError('rough.curve: need at least two points');
  if (pts.length === 2) return line(id, pts[0], pts[1], opts);
  return eachPass(id, opts, (rnd, o) => {
    const j = jitterFor(rnd, spanOf(pts, false), o.rough);
    return spline(pts.map(([x, y]) => [x + j(), y + j()]), false);
  });
}

/**
 * A closed loop through the points (an ellipse, a cartouche, a blob). Each pass starts at its own
 * seeded vertex and runs a little past where it began, as a pen does.
 * @param {string} id
 * @param {Pt[]} pts at least three
 * @param {StrokeOpts} [opts]
 * @returns {string[]}
 */
export function loop(id, pts, opts) {
  if (!Array.isArray(pts) || pts.length < 3) throw new RangeError('rough.loop: need at least three points');
  return eachPass(id, opts, (rnd, o) => {
    const j = jitterFor(rnd, spanOf(pts, true), o.rough);
    const start = Math.floor(rnd() * pts.length);
    const q = pts.map(([x, y]) => [x + j(), y + j()]);
    const first = q[start];
    q[start] = [first[0] + j(1.6), first[1] + j(1.6)]; // where the pen comes back to, a touch off
    const body = spline(q, true, start, pts.length);
    const next = q[(start + 1) % pts.length];
    const u = 0.1 + rnd() * 0.12 * Math.min(1, o.over);
    return `${body.replace(/^M[^C]+/, `M${P(first[0], first[1])}`)}L${P(q[start][0] + (next[0] - q[start][0]) * u, q[start][1] + (next[1] - q[start][1]) * u)}`;
  });
}

/**
 * Scan-line hachure of a polygon: parallel strokes at `angle`, alternating direction.
 * @param {string} id
 * @param {Pt[]} poly
 * @param {{ angle?: number, gap?: number, rough?: number }} [opts] angle in degrees
 * @returns {string} one path holding every hatch line
 */
export function hachure(id, poly, opts = {}) {
  need(id);
  if (!Array.isArray(poly) || poly.length < 3) throw new RangeError('rough.hachure: need a polygon of at least three points');
  const { angle = 45, gap = 5, rough = 0.6 } = opts;
  if (!(gap > 0.5)) throw new RangeError('rough.hachure: gap must be greater than 0.5');
  const rnd = stream(`${id}#hatch`).next;
  const a = (-angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const turned = poly.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
  const back = (x, y) => [x * cos + y * sin, -x * sin + y * cos];
  const ys = turned.map((p) => p[1]);
  const [lo, hi] = [Math.min(...ys), Math.max(...ys)];
  let d = '';
  let flip = false;
  for (let y = lo + gap * (0.35 + rnd() * 0.3); y < hi; y += gap) {
    const xs = [];
    for (let i = 0; i < turned.length; i += 1) {
      const [p, q] = [turned[i], turned[(i + 1) % turned.length]];
      if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    }
    xs.sort((m, n) => m - n);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      if (xs[k + 1] - xs[k] < 1.5) continue;
      const j = () => (rnd() * 2 - 1) * rough;
      const [s, e] = [back(xs[k] + j(), y + j()), back(xs[k + 1] + j(), y + j())];
      d += flip ? `M${P(e[0], e[1])}L${P(s[0], s[1])}` : `M${P(s[0], s[1])}L${P(e[0], e[1])}`;
      flip = !flip;
    }
  }
  return d;
}

function densify(poly, min) {
  if (poly.length >= min) return poly;
  const per = Math.ceil(min / poly.length);
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length];
    return Array.from({ length: per }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / per, p[1] + ((q[1] - p[1]) * k) / per]);
  });
}

/**
 * A wash: two closed, wobbled curves over a polygon. The first spreads past the outline; the
 * second sits inside it and is printed slightly out of register, as a second stone would be.
 * @param {string} id
 * @param {Pt[]} poly
 * @param {{ spread?: number, shift?: number }} [opts]
 * @returns {[string, string]}
 */
export function wash(id, poly, opts = {}) {
  need(id);
  if (!Array.isArray(poly) || poly.length < 3) throw new RangeError('rough.wash: need a polygon of at least three points');
  const { spread = 3, shift = 1.8 } = opts;
  const pts = densify(poly, 10);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const layer = (n) => {
    const rnd = stream(`${id}#wash${n}`).next;
    const [dx, dy] = n === 0 ? [0, 0] : [(rnd() * 2 - 1) * shift, (0.4 + rnd() * 0.6) * shift];
    const q = pts.map(([x, y]) => {
      const len = Math.hypot(x - cx, y - cy) || 1;
      const push = n === 0 ? spread * (0.3 + rnd() * 1.1) : -spread * (0.2 + rnd() * 1.2);
      return [x + ((x - cx) / len) * push + dx, y + ((y - cy) / len) * push + dy];
    });
    return `${spline(q, true, 0, q.length)}Z`;
  };
  return [layer(0), layer(1)];
}

/**
 * The two barbs of an arrowhead whose tip is at `tip`, pointing along `angle` (radians).
 * @returns {string} one path, to be appended to the stroke it ends
 */
export function arrow(id, tip, angle, size = 9, splay = 0.44) {
  need(id);
  const rnd = stream(`${id}#arrow`).next;
  const barb = (side) => {
    const a = angle + Math.PI + side * splay * (0.9 + rnd() * 0.25);
    const len = size * (0.9 + rnd() * 0.25);
    return [tip[0] + Math.cos(a) * len, tip[1] + Math.sin(a) * len];
  };
  const [l, r] = [barb(-1), barb(1)];
  return `M${P(l[0], l[1])}L${P(tip[0], tip[1])}L${P(r[0], r[1])}`;
}

/**
 * Small inked signs used by stamps and marks.
 * @param {string} id
 * @param {'tick'|'cross'|'bar'|'ring'|'half'} kind
 * @param {number} x centre
 * @param {number} y centre
 * @param {number} s half-size
 * @returns {string} one path
 */
export function sign(id, kind, x, y, s) {
  need(id);
  const rnd = stream(`${id}#sign`).next;
  const j = () => (rnd() * 2 - 1) * Math.min(0.6, s / 8);
  const pt = (dx, dy) => P(x + dx * s + j(), y + dy * s + j());
  switch (kind) {
    case 'tick': return `M${pt(-0.9, 0.05)}L${pt(-0.3, 0.75)}L${pt(0.95, -0.85)}`;
    case 'cross': return `M${pt(-0.8, -0.8)}L${pt(0.8, 0.8)}M${pt(0.8, -0.8)}L${pt(-0.8, 0.8)}`;
    case 'bar': return `M${pt(-0.9, 0)}L${pt(0.9, 0)}`;
    case 'half': return `M${pt(0, -1)}A${r1(s)} ${r1(s)} 0 0 0 ${pt(0, 1)}M${pt(0, -1)}L${pt(0, 1)}`;
    case 'ring': return `M${P(x - s, y)}a${r1(s)} ${r1(s)} 0 1 0 ${r1(2 * s)} 0a${r1(s)} ${r1(s)} 0 1 0 ${r1(-2 * s)} 0Z`;
    default: throw new RangeError(`rough.sign: unknown kind ${JSON.stringify(kind)}`);
  }
}

/** A clean filled disc (a token, an initial dot). Not seeded: a dot is a dot. @returns {string} */
export function disc(x, y, r) {
  return `M${P(x - r, y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;
}
