/**
 * Gaussian profiles, their peaks and the peak shift, for Conscious Mind, Resonant Brain (book `cmrb`).
 *
 *   ch01.K (Fig. 1.12, peak shift and behavioural contrast): net gradient N = max(G+ - G-, 0) peaks away from the punished
 *     colour; renormalising its area (a shunting network conserves total activity) lifts the peak above the rewarded one.
 *   ch09.K (Figs 9.21-9.22, steering): heading and goal Gaussians summed; two equal Gaussians split into two peaks once their
 *     separation exceeds 2 sigma (50 deg apart, sigma = 20: peaks at 3.01 and 46.99 deg; Phase 2 corrected).
 *   ch11.L (binocular fusion by scale): f''(0) = 2 e^{-a^2/2s^2}(a^2 - s^2)/s^4; D = 1.5, s = 0.5 gives peaks at +-0.732
 *     (Phase 2 corrected from +-0.75).
 *
 * Parameters [ours]: G+ = exp(-(w-550)^2/(2*20^2)), G- = 0.8 exp(-(w-570)^2/(2*20^2)) (illustrative, Phase 2); steering
 * sigma 20 deg; fusion D = 1.5. The book draws these curves but prints no numbers for them.
 * Pure: no DOM, no clock, no randomness. Results of the expensive calls are cached.
 */

/**
 * @typedef {{ mu: number, sigma: number, amp?: number }} Component  amp may be negative (an inverted Gaussian, an obstacle).
 */

/** exp(-(x - mu)^2 / (2 sigma^2)) times amp. @param {number} x @param {number} mu @param {number} sigma @param {number} [amp] */
export function gaussian(x, mu, sigma, amp = 1) {
  const d = (x - mu) / sigma;
  return amp * Math.exp(-0.5 * d * d);
}

/** Sum of components at x. @param {Component[]} comps @param {number} x @returns {number} */
export function sumAt(comps, x) {
  let s = 0;
  for (const c of comps) s += gaussian(x, c.mu, c.sigma, c.amp ?? 1);
  return s;
}

/** Slope of the sum at x: each term contributes -((x - mu)/sigma^2) g(x). @param {Component[]} comps @param {number} x */
export function slopeAt(comps, x) {
  let s = 0;
  for (const c of comps) s += (-(x - c.mu) / (c.sigma * c.sigma)) * gaussian(x, c.mu, c.sigma, c.amp ?? 1);
  return s;
}

/** The profile sampled at xs. @param {Component[]} comps @param {ArrayLike<number>} xs @returns {Float64Array} */
export function profile(comps, xs) {
  const out = new Float64Array(xs.length);
  for (let i = 0; i < xs.length; i++) out[i] = sumAt(comps, xs[i]);
  return out;
}

/** Root of a continuous g on [a, b] with g(a), g(b) of opposite signs, by bisection to 1e-12. */
function bisect(g, a, b) {
  let ga = g(a);
  for (let k = 0; k < 200 && b - a > 1e-12 * Math.max(1, Math.abs(a)); k++) {
    const m = (a + b) / 2; const gm = g(m);
    if (gm === 0) return m;
    if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m;
  }
  return (a + b) / 2;
}

/**
 * Local maxima of a sum of Gaussians on [lo, hi], each located where the slope falls through zero, refined by bisection.
 * @param {Component[]} comps @param {{ lo: number, hi: number, step?: number }} range
 * @returns {{ x: number, y: number }[]} in order of x
 */
export function peaksOf(comps, { lo, hi, step }) {
  const h = step ?? (hi - lo) / 2000;
  const out = [];
  let x0 = lo; let s0 = slopeAt(comps, x0);
  for (let x1 = lo + h; x1 <= hi + h / 2; x1 += h) {
    const s1 = slopeAt(comps, x1);
    if (s0 > 0 && s1 <= 0) {
      const x = s1 === 0 ? x1 : bisect((x) => slopeAt(comps, x), x0, x1);
      out.push({ x, y: sumAt(comps, x) });
    }
    x0 = x1; s0 = s1;
  }
  return out;
}

/**
 * Local maxima of a sampled profile, refined by a parabola through each maximum and its neighbours.
 * @param {ArrayLike<number>} values @param {ArrayLike<number>} [xs] sample positions (default the indices, evenly spaced)
 * @returns {{ i: number, x: number, y: number }[]}
 */
export function peaks(values, xs) {
  const out = [];
  const X = (i) => (xs ? xs[i] : i);
  for (let i = 1; i < values.length - 1; i++) {
    const a = values[i - 1]; const b = values[i]; const c = values[i + 1];
    if (b > a && b >= c) {
      const den = a - 2 * b + c;
      const off = den === 0 ? 0 : (0.5 * (a - c)) / den;
      const dx = (X(i + 1) - X(i - 1)) / 2;
      out.push({ i, x: X(i) + off * dx, y: b - 0.25 * (a - c) * off });
    }
  }
  return out;
}

/**
 * Full width at half maximum of a single-peaked f around its peak xp, searched within [lo, hi].
 * @param {(x: number) => number} f @param {number} xp @param {number} lo @param {number} hi
 */
export function fwhm(f, xp, lo, hi) {
  const half = f(xp) / 2;
  const g = (x) => f(x) - half;
  return bisect(g, xp, hi) - bisect(g, lo, xp);
}

/** Simpson's rule on [a, b] with n (even) intervals. */
function simpson(f, a, b, n) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

const shiftCache = new Map();

/**
 * Peak shift and behavioural contrast (ch01.K.2-3). N(w) = max(G+(w) - G-(w), 0).
 * @param {{ plus?: Component, minus?: Component, lo?: number, hi?: number }} [opts]
 * @returns {{ peak: number, shift: number, netPeak: number, areaPlus: number, areaNet: number, areaRatio: number,
 *   renormPeak: number, widthNet: number, widthPlus: number, contrastNeeds: number }}
 */
export function peakShift({ plus = { mu: 550, sigma: 20 }, minus = { mu: 570, sigma: 20, amp: 0.8 }, lo = 400, hi = 720 } = {}) {
  const key = JSON.stringify([plus, minus, lo, hi]);
  const hit = shiftCache.get(key);
  if (hit) return hit;
  const gp = (w) => gaussian(w, plus.mu, plus.sigma, plus.amp ?? 1);
  const comps = [plus, { ...minus, amp: -(minus.amp ?? 1) }];
  const net = (w) => Math.max(sumAt(comps, w), 0);
  const top = peaksOf(comps, { lo, hi, step: 0.05 }).reduce((a, b) => (b.y > a.y ? b : a));
  const areaPlus = simpson(gp, lo, hi, 20000);
  const areaNet = simpson(net, lo, hi, 20000);
  const res = Object.freeze({
    peak: top.x,
    shift: top.x - plus.mu,
    netPeak: top.y,
    areaPlus,
    areaNet,
    areaRatio: areaPlus / areaNet,
    renormPeak: (top.y * areaPlus) / areaNet,
    widthNet: fwhm(net, top.x, lo, hi),
    widthPlus: fwhm(gp, plus.mu, lo, hi),
    contrastNeeds: (plus.amp ?? 1) / top.y,
  });
  shiftCache.set(key, res);
  return res;
}

/**
 * Curvature of two equal unit Gaussians at -a and +a, at their midpoint (ch11.L, ch09.K):
 * f''(0) = 2 e^{-a^2/(2 s^2)} (a^2 - s^2)/s^4; negative (one peak) iff a < s, i.e. separation D = 2a < 2s.
 * @param {number} a half-separation @param {number} sigma
 */
export function midpointCurvature(a, sigma) {
  return (2 * Math.exp(-(a * a) / (2 * sigma * sigma)) * (a * a - sigma * sigma)) / sigma ** 4;
}

/**
 * Peaks of two equal unit Gaussians a distance D apart, centred on 0: one at 0 when D <= 2 sigma, otherwise +-x* with
 * x* = a tanh(a x* / sigma^2) (a = D/2), solved by bisection.
 * @param {number} D separation @param {number} sigma
 * @returns {{ peaks: number[], height: number, dip: number, curvature: number }}
 */
export function twoPeaks(D, sigma) {
  const a = D / 2;
  const comps = [{ mu: -a, sigma }, { mu: a, sigma }];
  const curvature = midpointCurvature(a, sigma);
  const dip = sumAt(comps, 0);
  if (a <= sigma) return { peaks: [0], height: dip, dip, curvature };
  const g = (x) => x - a * Math.tanh((a * x) / (sigma * sigma));
  const x = bisect(g, 1e-9 * a, a);
  return { peaks: [-x, x], height: sumAt(comps, x), dip, curvature };
}
