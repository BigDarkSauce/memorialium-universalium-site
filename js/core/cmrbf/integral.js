/**
 * Accumulation (CMRB foundations, station rf03 `integral`; `convolve` is also rf17's). Pure: no DOM, no random source, no clock.
 * Binding decisions (plan section 5): prob.js owns `mean`, so the mean of a function here is `meanValue`; this module owns
 * `convolve` with edge 'clamp' (centred odd kernel, edge samples repeated) and 'full' (the full discrete convolution).
 *
 *   riemann(f, a, b, n, at)       Σ f(a + (i + at) Δx) Δx; at = 0 left, 1 right, 0.5 midpoint (or 'left' | 'right' | 'mid')
 *   expIntegral(A, T)             ∫₀^T e^(-At) dt = (1 - e^(-AT))/A
 *   meanValue(f, a, b, n)         midpoint sum / (b - a)
 *   leakyFlash({ A, J, T }, t)    x of dx/dt = -A x + J on [0, T] (0 before, free decay after), from rest
 *   convolve(s, k, { edge })      (s * k)
 *   boxSelf(x)                    the unit box [0, 1) convolved with itself: the triangle on [0, 2]
 */

const AT = { left: 0, right: 1, mid: 0.5 };

/**
 * @param {(x: number) => number} f @param {number} a @param {number} b @param {number} n strips (whole, >= 1)
 * @param {number | 'left' | 'right' | 'mid'} [at] sample point within each strip (default midpoint)
 * @returns {number}
 */
export function riemann(f, a, b, n, at = 0.5) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`strips must be a whole number >= 1, got ${n}`);
  const u = typeof at === 'string' ? AT[at] : at;
  if (!(u >= 0 && u <= 1)) throw new RangeError(`sample point must be in [0, 1] or left/right/mid, got ${at}`);
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + u) * h);
  return s * h;
}

/** @param {number} A rate (> 0) @param {number} T upper limit @returns {number} */
export function expIntegral(A, T) {
  if (!(A > 0)) throw new RangeError(`A must be positive, got ${A}`);
  return -Math.expm1(-A * T) / A;
}

/** Mean value of f on [a, b] by an n-strip midpoint sum. @param {(x: number) => number} f @param {number} a @param {number} b @param {number} n */
export function meanValue(f, a, b, n) {
  if (!(b > a)) throw new RangeError(`need b > a, got [${a}, ${b}]`);
  return riemann(f, a, b, n, 0.5) / (b - a);
}

/**
 * A leaky integrator fed one flash of strength J during [0, T], from rest: J/A (1 - e^(-At)) while on,
 * x(T) e^(-A(t - T)) after, 0 before.
 * @param {{ A: number, J: number, T: number }} p @param {number} t @returns {number}
 */
export function leakyFlash({ A, J, T }, t) {
  if (!(A > 0) || !(T > 0)) throw new RangeError('leakyFlash needs A > 0 and T > 0');
  if (t <= 0) return 0;
  const on = (J / A) * -Math.expm1(-A * Math.min(t, T));
  return t <= T ? on : on * Math.exp(-A * (t - T));
}

/**
 * Discrete convolution.
 * 'clamp': same length as s, kernel centred (odd length), r_i = Σ_j k_j s_{clamp(i - j)} for j = -m..m.
 * 'full': length |s| + |k| - 1, r_n = Σ_i s_i k_{n - i}.
 * @param {number[]} s signal @param {number[]} k kernel @param {{ edge?: 'clamp' | 'full' }} [o]
 * @returns {number[]}
 */
export function convolve(s, k, { edge = 'clamp' } = {}) {
  if (edge === 'full') {
    const out = new Array(s.length + k.length - 1).fill(0);
    for (let i = 0; i < s.length; i++) for (let j = 0; j < k.length; j++) out[i + j] += s[i] * k[j];
    return out;
  }
  if (edge !== 'clamp') throw new RangeError(`edge must be 'clamp' or 'full', got ${edge}`);
  if (k.length % 2 !== 1) throw new RangeError(`a clamped convolution needs an odd, centred kernel; length ${k.length}`);
  const m = (k.length - 1) / 2; const n = s.length;
  return s.map((_, i) => {
    let v = 0;
    for (let j = -m; j <= m; j++) v += k[j + m] * s[Math.min(n - 1, Math.max(0, i - j))];
    return v === 0 ? 0 : v; // no -0 in shown values
  });
}

/** The unit box convolved with itself: x on [0, 1], 2 - x on [1, 2], else 0. @param {number} x @returns {number} */
export function boxSelf(x) {
  if (x <= 0 || x >= 2) return 0;
  return x <= 1 ? x : 2 - x;
}
