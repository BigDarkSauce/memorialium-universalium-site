/**
 * Two inputs that must meet at one contact, and a race between one long fibre and a chain of short ones (pure; for the dive "A vine on an espalier" of
 * the book gw). Study: docs/rebuild/grossberg-study/phase3/p1969i.md E.2 and G.2, p1964d.md E.5 (Studies Appl. Math. 48, 1969, laws 1, 2 and 11, pp. 109, 127);
 * the lessons repeat a run of check/g01d1.mjs.
 *
 *   lessons(o)     the wide input m and the narrow input c, both on for `on` units at the start of every lesson of `every` units -> trace after 0, 1 ... n lessons
 *                    x' = -decay x + c gain,  z' = -fade z + m [x - level]+
 *   race(o)        lag xi learned by every fibre; `cell`: how long a cell needs to answer -> { long: [first, second], links: [first, second] } moments of arrival
 *   edgeShare(d, w)  a cell d from the edge of a sheet, whose partners lie evenly within w on all sides of a line: the share of partners it has
 *   fibreFor(xi, theta, d)  the length of the fibre whose signal needs xi for the way d, when speed grows with length (lag = d / (theta L))
 */
export function lessons({ m = 1, c = 1, n = 10, every = 4, on = 0.5, decay = 3, gain = 3, level = 0.1, fade = 0.05, h = 0.01 } = {}) {
  const out = [0]; let x = 0; let z = 0; const steps = Math.round(every / h);
  for (let k = 0; k < n * steps; k += 1) {
    const lit = (k % steps) * h < on; x += h * (-decay * x + (lit ? c * gain : 0)); z += h * (-fade * z + (lit ? m : 0) * Math.max(0, x - level));
    if ((k + 1) % steps === 0) out.push(z);
  }
  return out;
}
export const fibreFor = (xi, theta, d) => d / (theta * xi);
export function race({ xi = 0.3, cell = 0.15 } = {}) {
  if (!(xi > 0 && cell >= 0)) throw new RangeError(`no race with a lag of ${xi} and a delay of ${cell}`);
  return { long: [xi, 2 * xi], links: [xi, xi + cell + xi] };
}
export const edgeShare = (d, w) => (Math.min(d, w) + w) / (2 * w);
