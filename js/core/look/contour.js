/**
 * Outlines for the diagram, as closed polygons [[x, y], ...] in nanometres, centred on the origin. The textbook
 * look (docs/rebuild/look/probe-2d): rounded lobes, round-ended ribbons, a diamond for a reaction centre, a
 * chevron for a direction. No sharp inner corner is drawn; every curve is sampled, so a toon outline can follow it. Pure.
 */
const TAU = Math.PI * 2;

/** A superellipse of full width w and height h; n = 2 is an ellipse, larger n a squarer, rounder-cornered lobe. */
export function superellipse(w, h, n = 3, samples = 32) {
  const out = [];
  for (let i = 0; i < samples; i += 1) {
    const t = (i / samples) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    out.push([Math.sign(c) * (Math.abs(c) ** (2 / n)) * (w / 2), Math.sign(s) * (Math.abs(s) ** (2 / n)) * (h / 2)]);
  }
  return out;
}

/**
 * A closed outline with its width scaled by `bottom` at its lowest point and `top` at its highest, in between by a
 * straight rule: an egg or a trapezoid from a superellipse. The middle line stays where it was.
 */
export function taper(poly, top = 1, bottom = 1) {
  const { y0, y1 } = extent(poly);
  const span = y1 - y0 || 1;
  return poly.map(([x, y]) => [x * (bottom + (top - bottom) * ((y - y0) / span)), y]);
}

/** A diamond with softened points. */
export const diamond = (w, h) => superellipse(w, h, 1.35, 32);

/** The box of an outline. */
export function extent(poly) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

const ARC = 8;

/** A line of width `width` along a polyline, with a half-circle at each end. */
export function ribbon(path, width) {
  const r = width / 2;
  const dir = (i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  const offset = (sign) => path.map((p, i) => { const d = dir(i); return [p[0] - sign * d[1] * r, p[1] + sign * d[0] * r]; });
  const cap = (i, from) => {
    const d = dir(i);
    const a0 = Math.atan2(d[0], -d[1]);
    const out = [];
    for (let k = 1; k < ARC; k += 1) { const a = from(a0, (k / ARC) * Math.PI); out.push([path[i][0] + Math.cos(a) * r, path[i][1] + Math.sin(a) * r]); }
    return out;
  };
  const end = path.length - 1;
  return [...offset(1), ...cap(end, (a0, t) => a0 - t), ...offset(-1).reverse(), ...cap(0, (a0, t) => a0 + Math.PI - t)];
}

/** A thick "^" (points up): arms of width t, half-width w, height h. */
export function chevron(w, h, t) {
  const k = t * 0.9;
  return [[-w, -h / 2], [0, h / 2 - k], [w, -h / 2], [w, -h / 2 + k], [0, h / 2], [-w, -h / 2 + k]];
}
