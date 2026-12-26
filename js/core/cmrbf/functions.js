/**
 * Functions and the shapes a brain uses (CMRB foundations, station rf01 `functions`, also read by rf02).
 * Pure: no DOM, no random source, no clock.
 *
 *   compose(f, g)               x -> f(g(x))
 *   inverseLinear(a, b)         the inverse of y = a x + b
 *   countFunctions(m, n)        maps from an m-set to an n-set, counted by enumeration: { total, oneToOne, onto }
 *   eLimit(n)                   (1 + 1/n)^n
 *   crossing(f, g, lo, hi)      where f = g on [lo, hi], by bisection (needs a sign change)
 *   rectify(w, Γ)               [w - Γ]+
 *   hill(w, K, n), hillSlope(K, n)   w^n/(K^n + w^n) and its slope n/(4K) at the half point w = K
 *   perUnit(f, w)               g = f(w)/w, the per-unit signal that decides a recurrent loop's fate
 *   logistic(x)                 1/(1 + e^-x)
 *   gaussianFacts(σ)            FWHM 2√(2 ln 2) σ, height e^(-1/2) at the inflection ±σ, area √(2π) σ
 *   dog(x, σc, σs, ratio)       e^(-x²/2σc²) - ratio e^(-x²/2σs²): centre minus a surround of weight `ratio`
 */

function finite(name, v) {
  if (!Number.isFinite(v)) throw new RangeError(`${name} must be a finite number, got ${v}`);
}

/** @param {(y: number) => number} f @param {(x: number) => number} g @returns {(x: number) => number} f after g */
export function compose(f, g) {
  return (x) => f(g(x));
}

/** @param {number} a slope (non-zero) @param {number} b intercept @returns {(y: number) => number} x = (y - b)/a */
export function inverseLinear(a, b) {
  finite('a', a);
  finite('b', b);
  if (a === 0) throw new RangeError('a flat line y = b sends every x to one value: it has no inverse');
  return (y) => (y - b) / a;
}

/**
 * Every map from {0..m-1} to {0..n-1}, enumerated as the base-n numerals of length m and classified.
 * @param {number} m size of the domain (1..8) @param {number} n size of the codomain (1..8)
 * @returns {{ total: number, oneToOne: number, onto: number }}
 */
export function countFunctions(m, n) {
  for (const [k, v] of [['m', m], ['n', n]]) {
    if (!Number.isInteger(v) || v < 1 || v > 8) throw new RangeError(`${k} must be a whole number in 1..8, got ${v}`);
  }
  let total = 0; let oneToOne = 0; let onto = 0;
  const image = new Array(m).fill(0);
  for (;;) {
    total++;
    const hit = new Set(image).size;
    if (hit === m) oneToOne++;
    if (hit === n) onto++;
    let i = 0; // next numeral
    while (i < m && image[i] === n - 1) { image[i] = 0; i++; }
    if (i === m) break;
    image[i]++;
  }
  return { total, oneToOne, onto };
}

/** (1 + 1/n)^n. @param {number} n (> 0) @returns {number} */
export function eLimit(n) {
  if (!(n > 0)) throw new RangeError(`n must be positive, got ${n}`);
  return (1 + 1 / n) ** n;
}

/**
 * The point in [lo, hi] where f(x) = g(x), by bisection on f - g to double precision.
 * @param {(x: number) => number} f @param {(x: number) => number} g @param {number} lo @param {number} hi
 * @returns {number}
 */
export function crossing(f, g, lo, hi) {
  const h = (x) => f(x) - g(x);
  let a = lo; let b = hi; let ha = h(a); const hb = h(b);
  if (ha === 0) return a;
  if (hb === 0) return b;
  if ((ha > 0) === (hb > 0)) throw new RangeError(`f - g has the same sign at ${lo} and ${hi}: no crossing bracketed`);
  for (let k = 0; k < 200; k++) {
    const m = (a + b) / 2;
    if (m === a || m === b) break;
    const hm = h(m);
    if (hm === 0) return m;
    if ((hm > 0) === (ha > 0)) { a = m; ha = hm; } else b = m;
  }
  return (a + b) / 2;
}

/** Threshold-linear signal [w - Γ]+. @param {number} w @param {number} gamma threshold Γ @returns {number} */
export function rectify(w, gamma) {
  return Math.max(w - gamma, 0);
}

/** Hill curve w^n/(K^n + w^n) for w >= 0. @param {number} w @param {number} K half-saturation @param {number} n exponent */
export function hill(w, K, n) {
  if (w <= 0) return 0;
  const a = w ** n;
  return a / (K ** n + a);
}

/** Slope of the Hill curve at its half point w = K: n/(4K). @param {number} K @param {number} n @returns {number} */
export function hillSlope(K, n) {
  if (!(K > 0)) throw new RangeError(`K must be positive, got ${K}`);
  return n / (4 * K);
}

/** Per-unit signal g(w) = f(w)/w. @param {(w: number) => number} f @param {number} w (> 0) @returns {number} */
export function perUnit(f, w) {
  if (!(w > 0)) throw new RangeError(`the per-unit signal f(w)/w needs w > 0, got ${w}`);
  return f(w) / w;
}

/** 1/(1 + e^-x). @param {number} x @returns {number} */
export function logistic(x) {
  return 1 / (1 + Math.exp(-x));
}

/**
 * Facts about e^(-x²/(2σ²)).
 * @param {number} sigma (> 0)
 * @returns {{ fwhm: number, inflection: number, inflectionHeight: number, area: number }}
 */
export function gaussianFacts(sigma) {
  if (!(sigma > 0)) throw new RangeError(`sigma must be positive, got ${sigma}`);
  return {
    fwhm: 2 * Math.sqrt(2 * Math.LN2) * sigma,
    inflection: sigma,
    inflectionHeight: Math.exp(-0.5),
    area: Math.sqrt(2 * Math.PI) * sigma,
  };
}

/**
 * Difference of Gaussians: an excitatory centre of width σc minus a surround of width σs weighted by `ratio`.
 * ratio = σc/σs balances the areas (a uniform input then gives no response).
 * @param {number} x @param {number} sc centre σ @param {number} ss surround σ @param {number} ratio surround weight
 * @returns {number}
 */
export function dog(x, sc, ss, ratio) {
  return Math.exp(-(x * x) / (2 * sc * sc)) - ratio * Math.exp(-(x * x) / (2 * ss * ss));
}
