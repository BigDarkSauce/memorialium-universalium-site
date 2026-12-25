/**
 * SVG path data as plain segments, for the figure engine (plan 3.7) and the formula compiler.
 *
 *   parsePath(d)            -> [['M',x,y] | ['L',x,y] | ['Q',cx,cy,x,y] | ['C',c1x,c1y,c2x,c2y,x,y] | ['Z']]
 *                              absolute; H, V, S, T and relative commands are rewritten; arcs are refused
 *   serialise(segments)     -> d
 *   transformPath(segs, m)  -> segments under x' = a·x + e, y' = d·y + f  (m = { a, d, e, f }, defaults 1, 1, 0, 0)
 *   boxOfPath(segments)     -> { x, y, w, h } of its points and control points
 *   flatten(segments, n)    -> [{ points: [[x, y]], closed }] one polyline per subpath, curves sampled n times
 *
 * Pure: no DOM.
 */

const ARITY = Object.freeze({ M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, C: 6, S: 4, Z: 0, A: 7 });
const TOKEN = /([MLHVQTCSZAmlhvqtcsza])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g;
const round = (n) => Math.round(n * 100) / 100;

/** @param {string} d @returns {Array<Array<string|number>>} */
export function parsePath(d) {
  if (typeof d !== 'string') throw new TypeError('a path is a string of path data');
  const out = [];
  let cmd = null; let args = [];
  let x = 0; let y = 0; let sx = 0; let sy = 0;   // the pen, and where this subpath began
  let lastCtl = null;                              // the last control point, for S and T
  const emit = () => {
    const rel = cmd !== cmd.toUpperCase(); const C = cmd.toUpperCase();
    const ox = rel ? x : 0; const oy = rel ? y : 0;
    if (C === 'A') throw new RangeError('a path with an arc cannot be read: write it as curves');
    if (C !== 'M' && out.length === 0) throw new RangeError('a path starts with a move');
    let ctl = null;
    if (C === 'M') { x = args[0] + ox; y = args[1] + oy; sx = x; sy = y; out.push(['M', x, y]); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { x = args[0] + ox; y = args[1] + oy; out.push(['L', x, y]); }
    else if (C === 'H') { x = args[0] + ox; out.push(['L', x, y]); }
    else if (C === 'V') { y = args[0] + oy; out.push(['L', x, y]); }
    else if (C === 'Q') { ctl = [args[0] + ox, args[1] + oy]; x = args[2] + ox; y = args[3] + oy; out.push(['Q', ...ctl, x, y]); }
    else if (C === 'T') { ctl = lastCtl?.q ? [2 * x - lastCtl.q[0], 2 * y - lastCtl.q[1]] : [x, y]; x = args[0] + ox; y = args[1] + oy; out.push(['Q', ...ctl, x, y]); }
    else if (C === 'C') { ctl = [args[2] + ox, args[3] + oy]; const c1 = [args[0] + ox, args[1] + oy]; x = args[4] + ox; y = args[5] + oy; out.push(['C', ...c1, ...ctl, x, y]); }
    else if (C === 'S') { const c1 = lastCtl?.c ? [2 * x - lastCtl.c[0], 2 * y - lastCtl.c[1]] : [x, y]; ctl = [args[0] + ox, args[1] + oy]; x = args[2] + ox; y = args[3] + oy; out.push(['C', ...c1, ...ctl, x, y]); }
    lastCtl = ctl ? (C === 'Q' || C === 'T' ? { q: ctl } : { c: ctl }) : null;
    args = [];
  };
  for (const m of d.matchAll(TOKEN)) {
    if (m[1]) {
      if (cmd && args.length) throw new RangeError(`a path command "${cmd}" has too few numbers`);
      cmd = m[1];
      if (cmd.toUpperCase() === 'Z') { if (out.length === 0) throw new RangeError('a path starts with a move'); out.push(['Z']); x = sx; y = sy; lastCtl = null; cmd = null; }
    } else {
      if (!cmd) throw new RangeError('a path starts with a move');
      args.push(Number(m[2]));
      if (args.length === ARITY[cmd.toUpperCase()]) emit();
    }
  }
  if (args.length) throw new RangeError(`a path command "${cmd}" has too few numbers`);
  return out;
}

/** @param {Array<Array<string|number>>} segments @returns {string} */
export function serialise(segments) {
  let d = '';
  for (const [c, ...n] of segments) d += c + n.map(round).join(' ');
  return d;
}

/** Scale then shift every point: x' = a·x + e, y' = d·y + f. */
export function transformPath(segments, { a = 1, d = 1, e = 0, f = 0 } = {}) {
  return segments.map(([c, ...n]) => [c, ...n.map((v, i) => (i % 2 === 0 ? a * v + e : d * v + f))]);
}

/** The box of every point and control point (never smaller than the drawn shape). */
export function boxOfPath(segments) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const [, ...n] of segments) {
    for (let i = 0; i < n.length; i += 2) {
      if (n[i] < x0) x0 = n[i]; if (n[i] > x1) x1 = n[i];
      if (n[i + 1] < y0) y0 = n[i + 1]; if (n[i + 1] > y1) y1 = n[i + 1];
    }
  }
  if (x0 === Infinity) return { x: 0, y: 0, w: 0, h: 0 };
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** One polyline per subpath; a curve becomes `samples` straight pieces. */
export function flatten(segments, samples = 8) {
  const subs = []; let cur = null; let x = 0; let y = 0;
  for (const s of segments) {
    if (s[0] === 'M') { cur = { points: [[s[1], s[2]]], closed: false }; subs.push(cur); x = s[1]; y = s[2]; }
    else if (s[0] === 'L') { cur.points.push([s[1], s[2]]); x = s[1]; y = s[2]; }
    else if (s[0] === 'Q') {
      for (let k = 1; k <= samples; k += 1) { const t = k / samples; const u = 1 - t; cur.points.push([u * u * x + 2 * u * t * s[1] + t * t * s[3], u * u * y + 2 * u * t * s[2] + t * t * s[4]]); }
      x = s[3]; y = s[4];
    } else if (s[0] === 'C') {
      for (let k = 1; k <= samples; k += 1) { const t = k / samples; const u = 1 - t; cur.points.push([u * u * u * x + 3 * u * u * t * s[1] + 3 * u * t * t * s[3] + t * t * t * s[5], u * u * u * y + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6]]); }
      x = s[5]; y = s[6];
    } else if (s[0] === 'Z') { cur.closed = true; [x, y] = cur.points[0]; }
  }
  return subs;
}
