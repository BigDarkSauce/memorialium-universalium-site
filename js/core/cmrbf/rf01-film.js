/**
 * Station rf01 (CMRB foundations, `functions`): the few computations its films need that functions.js, signal.js and
 * gauss.js do not already give. Pure: no DOM, no random source, no clock. Tested by tests/cinema-rf01.test.mjs.
 *
 *   saturating(I, A, B)            B I/(A + I), the curve a shunting cell rests at (derived at rf04)
 *   disagreements(f, g, xs)        the xs where f(g(x)) and g(f(x)) differ
 *   stirling2(m, n)                ways to split an m-set into n non-empty blocks (an independent count of onto maps)
 *   compound(n)                    (1 + 1/n)^n by n multiplications, the interest paid n times a year
 *   gridMaxima(fn, lo, hi, step)   the local maxima of fn found by scanning a grid (no formula for where they are)
 *   twoBumps(x, D, sigma)          two equal Gaussians of width sigma whose centres are D apart, at x
 *   riemann(fn, lo, hi, step)      a midpoint sum
 *   bisect(fn, lo, hi)             a root of fn bracketed by a sign change
 *   survivors(x, eps)              how many activities stay above eps
 *   sharedLevel(m, f, A, B)        the level m equal survivors share at rest: -A x + (B - m x) f(x) = 0 on (0, B/m)
 *   loopRate(x, f, A, B)           the right-hand side of the recurrent shunting loop at x (zero at rest)
 */

/** @param {number} I input (>= 0) @param {number} A half-saturation @param {number} B ceiling */
export function saturating(I, A, B) {
  if (!(I >= 0) || !(A > 0)) throw new RangeError(`saturating needs I >= 0 and A > 0, got ${I}, ${A}`);
  return (B * I) / (A + I);
}

/** @returns {number[]} the xs where f∘g and g∘f give different values */
export function disagreements(f, g, xs) {
  return xs.filter((x) => f(g(x)) !== g(f(x)));
}

/** Stirling numbers of the second kind, by the recurrence S(m, n) = n S(m-1, n) + S(m-1, n-1). */
export function stirling2(m, n) {
  if (m === 0 && n === 0) return 1;
  if (m === 0 || n === 0) return 0;
  return n * stirling2(m - 1, n) + stirling2(m - 1, n - 1);
}

/** (1 + 1/n)^n by repeated multiplication (n whole, >= 1). */
export function compound(n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`compound needs a whole n >= 1, got ${n}`);
  let v = 1; for (let k = 0; k < n; k += 1) v *= 1 + 1 / n;
  return v;
}

/** Local maxima of fn on a grid: points strictly above the left neighbour and not below the right one. */
export function gridMaxima(fn, lo, hi, step) {
  const out = []; const n = Math.round((hi - lo) / step);
  let a = fn(lo); let b = fn(lo + step);
  for (let i = 1; i < n; i += 1) {
    const c = fn(lo + (i + 1) * step);
    if (b > a && b >= c) out.push(lo + i * step);
    a = b; b = c;
  }
  return out;
}

export function twoBumps(x, D, sigma) {
  const a = D / 2; const s2 = 2 * sigma * sigma;
  return Math.exp(-((x + a) ** 2) / s2) + Math.exp(-((x - a) ** 2) / s2);
}

export function riemann(fn, lo, hi, step) {
  const n = Math.round((hi - lo) / step); let s = 0;
  for (let i = 0; i < n; i += 1) s += fn(lo + (i + 0.5) * step);
  return s * step;
}

export function bisect(fn, lo, hi) {
  let a = lo; let b = hi; let fa = fn(a);
  if ((fa > 0) === (fn(b) > 0)) throw new RangeError(`no sign change on [${lo}, ${hi}]`);
  for (let k = 0; k < 200; k += 1) {
    const m = (a + b) / 2; if (m === a || m === b) break;
    const fm = fn(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

export const survivors = (x, eps = 1e-3) => x.filter((v) => v > eps).length;

/**
 * The level m equal survivors share at rest, no simulation: the largest root of -A x + (B - m x) f(x) on (0, B/m)
 * (scanned down from B/m, then bisected; the upper root is the one a loop settles on, the lower one is its quenching
 * threshold).
 */
export function sharedLevel(m, f, A = 0.1, B = 1) {
  const h = (x) => -A * x + (B - m * x) * f(x); const top = B / m - 1e-9; const n = 2000;
  for (let i = 0; i < n; i += 1) {
    const b = top - (i * top) / n; const a = top - ((i + 1) * top) / n;
    if (a > 0 && (h(a) > 0) !== (h(b) > 0)) return bisect(h, a, b);
  }
  throw new RangeError('no level at rest on (0, B/m)');
}

/** dx_i/dt = -A x_i + (B - x_i) f(x_i) - x_i Σ_{k≠i} f(x_k). */
export function loopRate(x, f, A = 0.1, B = 1) {
  const fx = x.map(f); const S = fx.reduce((p, q) => p + q, 0);
  return x.map((v, i) => -A * v + (B - v) * fx[i] - v * (S - fx[i]));
}
