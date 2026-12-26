/**
 * The G-wave of Conscious Mind, Resonant Brain (book `cmrb`): Chapter 8, sections F and G (Figures 8.17-8.21), from
 * Grossberg (1977) and Grossberg and Rudd (1989). Equations as corrected in docs/rebuild/cmrb-study/phase3/ch08.md.
 *
 *   one flash (Fig 8.18)   dx/dt = -A x + J(t):  x = (J/A)(1 - e^{-At}) while on, x(T) e^{-A(t - T)} after
 *   kernel (Fig 8.17)      g(w) = exp(-w^2 / (2K^2))   K is the width (standard deviation); the text's "as K increases the
 *                          Gaussian becomes narrower" (PDF 329) is a slip, settled from the printed kernel
 *   G-wave (Fig 8.18)      G(w, t) = x0(t) g(w) + xL(t) g(w - L)
 *   summit between flashes ln(xL/x0) = h(w) = ln(w/(L - w)) + L(L - 2w)/(2K^2)
 *   slope                  h'(w) = L/(w(L - w)) - L/K^2 >= 4/L - L/K^2   (w(L - w) is largest, L^2/4, at the midpoint)
 *   Theorem 1              the summit moves continuously from 0 to L iff L < 2K (L_crit = 2K)
 *   Theorem 2 (Fig 8.20)   the summit is at L/2 exactly when x0 = xL, which involves neither L nor K;
 *                          t_1/2 = T + (1/A) ln[e^{A ISI} + 1 - e^{-AT}]  (the printed leading "t" is the flash duration T
 *                          and I the ISI; with I read as flash 2's onset the same algebra gives (1/A) ln(e^{AI} + e^{AT} - 1))
 *   midpoint speed         dw/dt = [d/dt ln(xL/x0)] / (4/L - L/K^2)
 *
 * [ours]: the toy weights x0 = e^{-t/tau}, xL = 1 - e^{-t/tau} with tau = 100 ms (ch08.F.3), the flash parameters A = 10/s,
 * T = 50 ms used in the tests, and the scale set K = 0.7, 1, 1.5, 3. The book prints the theorems, not these numbers.
 *
 * Pure: no DOM, no clock, no randomness. RK4 runs take the step from the caller and are cached.
 */

const LOG_RATIO_MAX = 700; // beyond this ln(xL/x0) the summit sits on a flash to double precision

/** g(w) = exp(-w^2 / (2K^2)). @param {number} w @param {number} K @returns {number} */
export function kernel(w, K) {
  const d = w / K;
  return Math.exp(-0.5 * d * d);
}

/**
 * G with explicit weights: x0 g(w) + xL g(w - L).
 * @param {number} w @param {number} x0 @param {number} xL @param {number} L @param {number} K @returns {number}
 */
export function Gw(w, x0, xL, L, K) {
  return x0 * kernel(w, K) + xL * kernel(w - L, K);
}

/**
 * The toy time courses of ch08.F.3 [ours]: x0 = e^{-t/tau} wanes, xL = 1 - e^{-t/tau} waxes; equal at t = tau ln 2.
 * @param {number} t seconds @param {number} [tau] seconds (default 0.1)
 * @returns {{ x0: number, xL: number }}
 */
export function toyWeights(t, tau = 0.1) {
  const e = Math.exp(-t / tau);
  return { x0: e, xL: 1 - e };
}

/**
 * The book's G(w, t) with time courses from `weights` (default the toy weights with time constant tau).
 * @param {number} w @param {number} t
 * @param {{ L: number, K: number, tau?: number, weights?: (t: number) => { x0: number, xL: number } }} p
 * @returns {number}
 */
export function G(w, t, { L, K, tau = 0.1, weights }) {
  const { x0, xL } = weights ? weights(t) : toyWeights(t, tau);
  return Gw(w, x0, xL, L, K);
}

/**
 * One flash alone: x(t) g(w) is the same Gaussian scaled by x(t) > 0, so its maximum is at w = 0 at every moment
 * (ch08.F.2: a single flash sends out no wave). Returns null before the flash has started.
 * @param {{ t: number, A: number, J: number, T: number, K: number }} p
 * @returns {number | null}
 */
export function singleFlashPeak({ t, A, J, T }) {
  const x = t <= 0 ? 0 : t <= T ? (J / A) * (1 - Math.exp(-A * t)) : (J / A) * (1 - Math.exp(-A * T)) * Math.exp(-A * (t - T));
  return x > 0 ? 0 : null;
}

/** h(w) = ln(w/(L - w)) + L(L - 2w)/(2K^2), for 0 < w < L. */
export function h(w, L, K) {
  return Math.log(w / (L - w)) + (L * (L - 2 * w)) / (2 * K * K);
}

/** h'(w) = L/(w(L - w)) - L/K^2. */
export function hPrime(w, L, K) {
  return L / (w * (L - w)) - L / (K * K);
}

/** The smallest slope of h, at w = L/2: 4/L - L/K^2 (positive iff L < 2K). */
export function hPrimeMid(L, K) {
  return 4 / L - L / (K * K);
}

/** Theorem 1: the summit travels continuously from 0 to L iff L < 2K. @param {number} L @param {number} K */
export function travels(L, K) {
  return L < 2 * K;
}

/**
 * 'travels' (L < 2K), 'critical' (L = 2K: still continuous, but h'(L/2) = 0 so the summit crosses the midpoint at infinite
 * speed; the book's theorem excludes it) or 'leaps' (L > 2K: a saddle opens and the summit jumps).
 * @param {number} L @param {number} K @returns {'travels' | 'critical' | 'leaps'}
 */
export function regime(L, K) {
  const d = L - 2 * K;
  if (Math.abs(d) <= 1e-12 * Math.max(1, L)) return 'critical';
  return d < 0 ? 'travels' : 'leaps';
}

/** Root of g on [a, b] given opposite signs at the ends, by bisection (to about 1e-14 of L). */
function bisect(g, a, b) {
  let ga = g(a);
  for (let k = 0; k < 100 && b - a > 1e-15 * Math.max(1, Math.abs(b)); k++) {
    const m = 0.5 * (a + b); const gm = g(m);
    if (gm === 0) return m;
    if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m;
  }
  return 0.5 * (a + b);
}

/** Monotone pieces of h on (0, L): one piece if L <= 2K, else three split at w± = L/2 ± sqrt(L^2/4 - K^2). */
function pieces(L, K) {
  const e = L * 1e-15;
  const disc = (L * L) / 4 - K * K;
  if (disc <= 0) return [[e, L - e, 1]];
  const s = Math.sqrt(disc);
  return [[e, L / 2 - s, 1], [L / 2 - s, L / 2 + s, -1], [L / 2 + s, L - e, 1]];
}

/**
 * Stationary points of G between the flashes for x0 = 1, xL = ratio: the solutions of h(w) = ln(ratio). Roots on rising
 * pieces of h are summits (G' changes from + to -), a root on the falling middle piece is the saddle between them.
 * @param {number} L @param {number} K @param {number} ratio xL/x0 (>= 0, may be Infinity)
 * @returns {{ w: number, y: number, summits: { w: number, y: number }[], saddle: number | null }} w, y the global maximum
 */
export function peak(L, K, ratio) {
  if (!(ratio >= 0)) throw new RangeError(`ratio must be >= 0 (got ${ratio})`);
  if (ratio === 0) return { w: 0, y: 1, summits: [{ w: 0, y: 1 }], saddle: null };
  if (ratio === Infinity) return { w: L, y: 1, summits: [{ w: L, y: 1 }], saddle: null };
  const c = Math.max(-LOG_RATIO_MAX, Math.min(LOG_RATIO_MAX, Math.log(ratio)));
  const f = (w) => h(w, L, K) - c;
  const summits = []; let saddle = null;
  for (const [a, b, dir] of pieces(L, K)) {
    const fa = f(a); const fb = f(b);
    if (fa === 0 || fb === 0 || (fa < 0) !== (fb < 0)) {
      const w = fa === 0 ? a : fb === 0 ? b : bisect(f, a, b);
      if (dir > 0) summits.push({ w, y: Gw(w, 1, ratio, L, K) }); else saddle = w;
    }
  }
  if (summits.length === 0) { // only possible at the clamp limits: the summit sits on a flash
    const w = c < 0 ? 0 : L;
    summits.push({ w, y: Gw(w, 1, ratio, L, K) });
  }
  let best = summits[0];
  for (const s of summits) if (s.y > best.y) best = s;
  return { w: best.w, y: best.y, summits, saddle };
}

/**
 * Global summit position for each ratio xL/x0.
 * @param {number} L @param {number} K @param {number[]} ratios @returns {number[]}
 */
export function track(L, K, ratios) {
  return ratios.map((q) => peak(L, K, q).w);
}

const leapCache = new Map();

/**
 * Past the 2K limit, the ratio xL/x0 at which the two summits are equally high and the global maximum jumps across the
 * saddle (K = 1, L = 2.5: from 0.15 to 2.35 at the ratio 1). Null when L <= 2K.
 * @param {number} L @param {number} K
 * @returns {{ ratio: number, from: number, to: number, height: number } | null}
 */
export function leap(L, K) {
  if (L <= 2 * K) return null;
  const key = `${L}|${K}`;
  const hit = leapCache.get(key);
  if (hit) return hit;
  const s = Math.sqrt((L * L) / 4 - K * K);
  const lo = h(L / 2 + s, L, K); const hi = h(L / 2 - s, L, K); // two summits exist for ln(ratio) in (lo, hi)
  const diff = (c) => { const p = peak(L, K, Math.exp(c)).summits; return p[p.length - 1].y - p[0].y; };
  const c = bisect(diff, lo + 1e-12, hi - 1e-12);
  const p = peak(L, K, Math.exp(c));
  const out = Object.freeze({ ratio: Math.exp(c), from: p.summits[0].w, to: p.summits[p.summits.length - 1].w, height: p.y });
  leapCache.set(key, out);
  return out;
}

/**
 * Theorem 2, the equal half-time: flash 1 on [0, T], flash 2 (same intensity) from T + ISI; the summit is at L/2 at
 * t_1/2 = T + (1/A) ln[e^{A ISI} + 1 - e^{-AT}], independent of L and K. Valid while flash 2 is still on at the crossing.
 * @param {{ T: number, ISI: number, A: number }} p seconds and per second
 * @returns {number} seconds from flash 1's onset
 */
export function halfTime({ T, ISI, A }) {
  return T + Math.log(Math.exp(A * ISI) + 1 - Math.exp(-A * T)) / A;
}

/**
 * The same crossing under Fig 8.18's sketch, flash 2 on from `onset` (measured from flash 1's onset):
 * t_1/2 = (1/A) ln(e^{A onset} + e^{AT} - 1).
 * @param {{ T: number, onset: number, A: number }} p @returns {number}
 */
export function halfTimeOnset({ T, onset, A }) {
  return Math.log(Math.exp(A * onset) + Math.exp(A * T) - 1) / A;
}

/** x of dx/dt = -A x + J over an on-interval starting at `on` of length T, closed form. */
function flashAt(t, on, T, A, J) {
  const s = t - on;
  if (s <= 0) return 0;
  if (s <= T) return (J / A) * (1 - Math.exp(-A * s));
  return (J / A) * (1 - Math.exp(-A * T)) * Math.exp(-A * (s - T));
}

/**
 * Exact time courses of the two flash cells (flash 1 on [0, T], flash 2 on [T + ISI, 2T + ISI]).
 * @param {{ A: number, J: number, T: number, ISI: number }} p
 * @returns {(t: number) => { x0: number, xL: number }}
 */
export function flashPair({ A, J, T, ISI }) {
  return (t) => ({ x0: flashAt(t, 0, T, A, J), xL: flashAt(t, T + ISI, T, A, J) });
}

const runCache = new Map();
const RUN_CACHE_LIMIT = 32;

/**
 * Direct integration of both flash cells by fixed-step RK4 (the input is piecewise constant and sampled at each step's
 * midpoint, exact when dt divides the switch times), with the crossing x0 = xL after flash 2's onset found by linear
 * interpolation. Cached.
 * @param {{ A: number, J: number, T: number, ISI: number, dt: number, tEnd: number }} p
 * @returns {{ times: Float64Array, x0: Float64Array, xL: Float64Array, crossing: number | null }}
 */
export function integrateFlashes({ A, J, T, ISI, dt, tEnd }) {
  const key = `${A}|${J}|${T}|${ISI}|${dt}|${tEnd}`;
  const hit = runCache.get(key);
  if (hit) return hit;
  const on2 = T + ISI;
  const input = (t, on) => (t > on && t < on + T ? J : 0);
  const n = Math.round(tEnd / dt);
  const times = new Float64Array(n + 1); const a = new Float64Array(n + 1); const b = new Float64Array(n + 1);
  let x = 0; let y = 0; let crossing = null;
  const step = (v, I) => { // RK4 for dv/dt = -A v + I with I constant over the step
    const k1 = -A * v + I; const k2 = -A * (v + 0.5 * dt * k1) + I;
    const k3 = -A * (v + 0.5 * dt * k2) + I; const k4 = -A * (v + dt * k3) + I;
    return v + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  };
  for (let i = 1; i <= n; i++) {
    const tm = (i - 0.5) * dt;
    x = step(x, input(tm, 0)); y = step(y, input(tm, on2));
    times[i] = i * dt; a[i] = x; b[i] = y;
    if (crossing === null && times[i] > on2 && a[i - 1] - b[i - 1] > 0 && a[i] - b[i] <= 0) {
      const d0 = a[i - 1] - b[i - 1]; const d1 = a[i] - b[i];
      crossing = times[i - 1] + (dt * d0) / (d0 - d1);
    }
  }
  const out = Object.freeze({ times, x0: a, xL: b, crossing });
  if (runCache.size >= RUN_CACHE_LIMIT) runCache.delete(runCache.keys().next().value);
  runCache.set(key, out);
  return out;
}

/**
 * Speed of the summit as it crosses the midpoint: rate / (4/L - L/K^2), where rate = d/dt ln(xL/x0) at the crossing.
 * Infinity at and past the 2K limit (the summit no longer glides through the midpoint).
 * @param {number} L @param {number} K @param {number} rate per second @returns {number} units of w per second
 */
export function midSpeed(L, K, rate) {
  const s = hPrimeMid(L, K);
  return s > 0 ? rate / s : Infinity;
}

/**
 * Midpoint speed for the toy weights: at the crossing x0 = xL = 1/2, so d/dt ln(xL/x0) = 2/tau (20 per second at 100 ms).
 * @param {number} L @param {number} K @param {number} [tau] @returns {number}
 */
export function toyMidSpeed(L, K, tau = 0.1) {
  return midSpeed(L, K, 2 / tau);
}

/**
 * Summit positions of several scales K at several times, toy weights: all scales start at 0, cross L/2 together at
 * tau ln 2 and end at L; in between narrow scales lag early and lead late (ch08.G.3).
 * @param {number} L @param {number[]} Ks @param {number[]} ts @param {number} [tau]
 * @returns {number[][]} one row per time, one entry per K
 */
export function multiScale(L, Ks, ts, tau = 0.1) {
  return ts.map((t) => {
    const { x0, xL } = toyWeights(t, tau);
    return Ks.map((K) => peak(L, K, xL / x0).w);
  });
}
