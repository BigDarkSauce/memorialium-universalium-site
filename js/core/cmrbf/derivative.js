/**
 * Rates of change (CMRB foundations, station rf02 `derivative`). Pure: no DOM, no random source, no clock.
 *
 *   quotient(f, x, h)        (f(x + h) - f(x))/h, the forward difference quotient
 *   symmetric(f, x, h)       (f(x + h) - f(x - h))/(2h), second order
 *   oneSided(f, x, h)        { left, right } slopes; they differ at a corner
 *   taylorExp(x, n)          Σ_{k=0..n} x^k/k!
 *   newton(f, df, x0, n)     [x0, x1, ..., xn] with x_{k+1} = x_k - f/f'; refuses a flat tangent
 *   argmaxPerUnit(K, n)      where the Hill per-unit signal w^(n-1)/(K^n + w^n) peaks, found by golden-section search
 *   gaussianSecond(x, σ)     d²/dx² e^(-x²/2σ²) = ((x² - σ²)/σ⁴) e^(-x²/2σ²)
 */

function nonZeroStep(h) {
  if (!(Number.isFinite(h) && h !== 0)) throw new RangeError(`step h must be a non-zero number, got ${h}`);
}

/** @param {(x: number) => number} f @param {number} x @param {number} h @returns {number} */
export function quotient(f, x, h) {
  nonZeroStep(h);
  return (f(x + h) - f(x)) / h;
}

/** @param {(x: number) => number} f @param {number} x @param {number} h @returns {number} */
export function symmetric(f, x, h) {
  nonZeroStep(h);
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** @param {(x: number) => number} f @param {number} x @param {number} h (> 0) @returns {{ left: number, right: number }} */
export function oneSided(f, x, h) {
  if (!(h > 0)) throw new RangeError(`h must be positive, got ${h}`);
  return { left: (f(x) - f(x - h)) / h, right: (f(x + h) - f(x)) / h };
}

/** Taylor polynomial of e^x of degree n at 0. @param {number} x @param {number} n whole number >= 0 @returns {number} */
export function taylorExp(x, n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`degree must be a whole number, got ${n}`);
  let term = 1; let s = 1;
  for (let k = 1; k <= n; k++) { term *= x / k; s += term; }
  return s;
}

/**
 * Newton's iterates. Throws when a tangent is flat (f' = 0), where the next point does not exist.
 * @param {(x: number) => number} f @param {(x: number) => number} df @param {number} x0 @param {number} n steps
 * @returns {number[]} n + 1 values
 */
export function newton(f, df, x0, n) {
  const xs = [x0];
  let x = x0;
  for (let k = 0; k < n; k++) {
    const d = df(x);
    if (d === 0) throw new RangeError(`flat tangent at x = ${x}: Newton's step is undefined`);
    x -= f(x) / d;
    xs.push(x);
  }
  return xs;
}

const GOLD = (Math.sqrt(5) - 1) / 2;

/**
 * Maximum of the per-unit signal g(w) = hill(w, K, n)/w = w^(n-1)/(K^n + w^n), by golden-section search on (0, 10K].
 * For n = 2 it lands on w = K; generally on K (n - 1)^(1/n) (n > 1). It never evaluates either closed form.
 * @param {number} K (> 0) @param {number} [n] (> 1, default 2) @returns {number}
 */
export function argmaxPerUnit(K, n = 2) {
  if (!(K > 0)) throw new RangeError(`K must be positive, got ${K}`);
  if (!(n > 1)) throw new RangeError(`n must exceed 1 (for n <= 1 the per-unit signal only falls), got ${n}`);
  const g = (w) => w ** (n - 1) / (K ** n + w ** n);
  let a = 0; let b = 10 * K;
  let c = b - GOLD * (b - a); let d = a + GOLD * (b - a);
  let gc = g(c); let gd = g(d);
  for (let k = 0; k < 200 && b - a > 1e-14 * K; k++) {
    if (gc > gd) { b = d; d = c; gd = gc; c = b - GOLD * (b - a); gc = g(c); } else { a = c; c = d; gc = gd; d = a + GOLD * (b - a); gd = g(d); }
  }
  return (a + b) / 2;
}

/** Second derivative of the unit-height Gaussian of width σ. @param {number} x @param {number} sigma @returns {number} */
export function gaussianSecond(x, sigma) {
  const s2 = sigma * sigma;
  return ((x * x - s2) / (s2 * s2)) * Math.exp(-(x * x) / (2 * s2));
}
