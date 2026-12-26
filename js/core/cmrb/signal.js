/**
 * Conscious Mind, Resonant Brain (book `cmrb`): signal functions decide what a recurrent shunting network stores, and the
 * adaptation-level (ABC) systems that keep competition stable.
 *
 * Implements Chapter 1, section F (Figures 1.7-1.9: linear, slower-than-linear, faster-than-linear and sigmoid signals; the
 * quenching threshold) and section G (the ABC theorem, its market of firms, and the warning that competition outside that class
 * can cycle). Equations follow docs/rebuild/cmrb-study/phase3/ch01.md:
 *   recurrent network  dx_i/dt = -A x_i + (B - x_i) f(x_i) - x_i Σ_{k≠i} f(x_k)
 *   relative activity  dX_i/dt = B X_i Σ_k X_k [g(x_i) - g(x_k)],  f(w) = w g(w)
 *
 * [ours] marks our own toy parameters, not the book's: A = 0.1, B = 1 and the initial pattern (0.30, 0.25, 0.20, 0.05, 0.02);
 * the sigmoid w²/(K² + w²); the three-firm market (unit costs c_i + 0.5 x_i with c = 1, 1.5, 3; price 4 - Σ x; start 0.5 each);
 * May and Leonard's coefficients 0.8 and 1.3 and the start (0.5, 0.3, 0.2) [ext: May and Leonard 1975]. The late capture of the
 * May-Leonard run by one species is a finite-precision artefact of a heteroclinic cycle [unc].
 *
 * Pure: no DOM, no clock, no randomness. ODEs are integrated by fixed-step RK4 with the step passed in; finished runs are cached,
 * so a film asking for the same run every frame pays for it once.
 */

/**
 * Fixed-step fourth-order Runge-Kutta, in place on typed arrays.
 * @param {(x: Float64Array, out: Float64Array) => void} deriv writes dx/dt at x into out
 * @param {number[] | Float64Array} x0 start
 * @param {number} dt step
 * @param {number} steps number of steps
 * @param {(x: Float64Array, step: number) => void} [onStep] called after each step (and with step 0 before the first)
 * @returns {Float64Array} the state after `steps` steps
 */
export function rk4(deriv, x0, dt, steps, onStep) {
  const n = x0.length;
  const x = Float64Array.from(x0);
  const k1 = new Float64Array(n); const k2 = new Float64Array(n); const k3 = new Float64Array(n); const k4 = new Float64Array(n);
  const y = new Float64Array(n);
  if (onStep) onStep(x, 0);
  for (let s = 1; s <= steps; s++) {
    deriv(x, k1);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k1[i];
    deriv(y, k2);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k2[i];
    deriv(y, k3);
    for (let i = 0; i < n; i++) y[i] = x[i] + dt * k3[i];
    deriv(y, k4);
    for (let i = 0; i < n; i++) x[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    if (onStep) onStep(x, s);
  }
  return x;
}

// --- Signal functions (memoised so each has one identity, which the run cache keys on) ---------------------------------

const powerCache = new Map();
const sigmoidCache = new Map();

/**
 * f(w) = w^p for w ≥ 0 (0 below): p < 1 slower than linear, p = 1 linear, p > 1 faster than linear.
 * @param {number} p
 * @returns {(w: number) => number}
 */
export function power(p) {
  let f = powerCache.get(p);
  if (!f) {
    f = p === 1 ? (w) => (w > 0 ? w : 0) : (w) => (w > 0 ? w ** p : 0);
    powerCache.set(p, f);
  }
  return f;
}

/**
 * Sigmoid signal f(w) = w²/(K² + w²) [ours]: faster than linear below K, slower above, bounded by 1.
 * @param {number} K half-saturation
 * @returns {(w: number) => number}
 */
export function sigmoid(K) {
  let f = sigmoidCache.get(K);
  if (!f) {
    const K2 = K * K;
    f = (w) => { if (w <= 0) return 0; const w2 = w * w; return w2 / (K2 + w2); };
    sigmoidCache.set(K, f);
  }
  return f;
}

/** The three classic signals of Figure 1.7 (their g = f/w constant, falling, rising). */
export const SIGNALS = Object.freeze({ linear: power(1), slower: power(0.5), faster: power(2) });

// --- The recurrent shunting network ----------------------------------------------------------------------------------

/** @typedef {{ x: number[], total: number, ratios: number[], times: Float64Array, frames: Float64Array, n: number }} RecurrentRun */

const runCache = new WeakMap();

/**
 * Recurrent shunting on-centre off-surround network with inputs off (Fig. 1.7):
 *   dx_i/dt = -A x_i + (B - x_i) f(x_i) - x_i Σ_{k≠i} f(x_k), integrated by RK4 from x0 to time T.
 * @param {number[]} x0 initial activities (the stored input pattern)
 * @param {(w: number) => number} f signal function (use power, sigmoid or SIGNALS so repeated calls hit the cache)
 * @param {{ A: number, B: number, dt: number, T: number, sampleDt?: number }} p sampleDt spacing of stored frames (default 0.25)
 * @returns {RecurrentRun} x the final activities, total Σ x, ratios x_i/total, times and frames (row-major, n per frame) for films
 */
export function recurrent(x0, f, { A, B, dt, T, sampleDt = 0.25 }) {
  const key = `${x0.join(',')}|${A}|${B}|${dt}|${T}|${sampleDt}`;
  let byF = runCache.get(f);
  if (!byF) { byF = new Map(); runCache.set(f, byF); }
  const hit = byF.get(key);
  if (hit) return hit;

  const n = x0.length;
  const fx = new Float64Array(n);
  const deriv = (x, out) => {
    let S = 0;
    for (let i = 0; i < n; i++) { fx[i] = f(x[i]); S += fx[i]; }
    for (let i = 0; i < n; i++) out[i] = -A * x[i] + (B - x[i]) * fx[i] - x[i] * (S - fx[i]);
  };
  const { end, times, frames } = sampled(deriv, x0, dt, T, sampleDt);
  const x = Array.from(end, (v) => (Math.abs(v) < 1e-300 ? 0 : v));
  const total = x.reduce((a, b) => a + b, 0);
  const run = Object.freeze({
    x, total, ratios: x.map((v) => (total > 0 ? v / total : 0)), times, frames, n,
  });
  byF.set(key, run);
  return run;
}

/**
 * Activities of a finished run at time t, interpolated linearly between stored frames (clamped to [0, T]).
 * @param {RecurrentRun} run
 * @param {number} t
 * @returns {number[]}
 */
export function recurrentAt(run, t) {
  const { times, frames, n } = run;
  const last = times.length - 1;
  if (t <= times[0]) return Array.from(frames.subarray(0, n));
  if (t >= times[last]) return Array.from(frames.subarray(last * n, last * n + n));
  let lo = 0; let hi = last;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (times[mid] <= t) lo = mid; else hi = mid; }
  const u = (t - times[lo]) / (times[hi] - times[lo]);
  const out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = frames[lo * n + i] * (1 - u) + frames[hi * n + i] * u;
  return out;
}

/**
 * Equal survivors of the sigmoid network in closed form (ch01.F.2): m populations left at a common level x satisfy
 * A x = (B - x) f(x) - (m - 1) x f(x) with f = w²/(K² + w²), i.e. (A + m) x² - B x + A K² = 0. For m = 1 the smaller root is the
 * quenching threshold and the larger the stored activity.
 * @param {number} m number of survivors
 * @param {{ A: number, B: number, K: number }} p
 * @returns {{ threshold: number, stored: number } | null} null when no real root (nothing can be stored)
 */
export function survivorLevel(m, { A, B, K }) {
  const a = A + m; const disc = B * B - 4 * a * A * K * K;
  if (disc < 0) return null;
  const r = Math.sqrt(disc);
  return { threshold: (B - r) / (2 * a), stored: (B + r) / (2 * a) };
}

/**
 * The one line that decides what is stored (ch01.F.1, Step 4): dX_i/dt = B X_i Σ_k X_k [g(x_i) - g(x_k)], X_i = x_i/Σ x.
 * @param {number[]} x activities
 * @param {(w: number) => number} g signal per unit activity, f(w)/w
 * @param {number} B ceiling
 * @returns {number[]} the drift of each relative activity
 */
export function relativeDrift(x, g, B) {
  const tot = x.reduce((a, b) => a + b, 0);
  const X = x.map((v) => v / tot);
  const gx = x.map(g);
  return X.map((Xi, i) => {
    let s = 0;
    for (let k = 0; k < x.length; k++) s += X[k] * (gx[i] - gx[k]);
    return B * Xi * s;
  });
}

// --- Adaptation Level Systems (ch01.G) ---------------------------------------------------------------------------------

const marketCache = new Map();

/**
 * Firms in ABC form (ch01.G.2) [ours]: unit cost u_i = c_i + slope·x_i, public price P = demand - Σ_k x_k, and each firm grows
 * only at a profit: dx_i/dt = x_i (P - u_i). Here b_i is the firm's cost turned into a preference and c(x) = P the shared level.
 * @param {{ base?: number[], slope?: number, demand?: number, x0?: number[], dt: number, T: number, sampleDt?: number }} p
 * @returns {{ x: number[], price: number, costs: number[], times: Float64Array, frames: Float64Array, n: number }}
 */
export function abcMarket({ base = [1, 1.5, 3], slope = 0.5, demand = 4, x0 = [0.5, 0.5, 0.5], dt, T, sampleDt = 0.25 }) {
  const key = `${base}|${slope}|${demand}|${x0}|${dt}|${T}|${sampleDt}`;
  const hit = marketCache.get(key);
  if (hit) return hit;
  const n = x0.length;
  const deriv = (x, out) => {
    let tot = 0; for (let i = 0; i < n; i++) tot += x[i];
    const P = demand - tot;
    for (let i = 0; i < n; i++) out[i] = x[i] * (P - (base[i] + slope * x[i]));
  };
  const { end, times, frames } = sampled(deriv, x0, dt, T, sampleDt);
  const x = Array.from(end, (v) => (Math.abs(v) < 1e-12 ? 0 : v));
  const price = demand - x.reduce((a, b) => a + b, 0);
  const out = Object.freeze({ x, price, costs: x.map((v, i) => base[i] + slope * v), times, frames, n });
  marketCache.set(key, out);
  return out;
}

const mayCache = new Map();

/**
 * May and Leonard's cyclic competition, outside the ABC class (ch01.F.3) [ext: May and Leonard 1975]:
 *   dx_i/dt = x_i (1 - x_i - α x_{i+1} - β x_{i+2}) (indices mod 3).
 * With α = 0.8, β = 1.3 (α + β > 2) it never settles: it circles a heteroclinic cycle with lengthening periods.
 * @param {{ alpha?: number, beta?: number, x0?: number[], dt: number, T: number, sampleDt?: number }} p
 * @returns {{ peaks: number[], x: number[], times: Float64Array, frames: Float64Array, n: number }} peaks the times when the
 *   first population passes a local maximum above 0.5 (parabolic vertex through three steps)
 */
export function mayLeonard({ alpha = 0.8, beta = 1.3, x0 = [0.5, 0.3, 0.2], dt, T, sampleDt = 0.25 }) {
  const key = `${alpha}|${beta}|${x0}|${dt}|${T}|${sampleDt}`;
  const hit = mayCache.get(key);
  if (hit) return hit;
  const deriv = (x, out) => {
    out[0] = x[0] * (1 - x[0] - alpha * x[1] - beta * x[2]);
    out[1] = x[1] * (1 - x[1] - alpha * x[2] - beta * x[0]);
    out[2] = x[2] * (1 - x[2] - alpha * x[0] - beta * x[1]);
  };
  const peaks = [];
  let p2 = NaN; let p1 = NaN;
  const { end, times, frames } = sampled(deriv, x0, dt, T, sampleDt, (x, s) => {
    const v = x[0];
    if (p1 > p2 && p1 >= v && p1 > 0.5) {
      const den = p2 - 2 * p1 + v;
      const off = den !== 0 ? (0.5 * (p2 - v)) / den : 0;
      peaks.push((s - 1 + off) * dt);
    }
    p2 = p1; p1 = v;
  });
  const out = Object.freeze({ peaks, x: Array.from(end), times, frames, n: 3 });
  mayCache.set(key, out);
  return out;
}

/** RK4 run that keeps frames every sampleDt and lets the caller watch each step. */
function sampled(deriv, x0, dt, T, sampleDt, watch) {
  const n = x0.length;
  const steps = Math.round(T / dt);
  const every = Math.max(1, Math.round(sampleDt / dt));
  const count = Math.floor(steps / every) + 1 + (steps % every ? 1 : 0);
  const frames = new Float64Array(count * n);
  const times = new Float64Array(count);
  let row = 0;
  const end = rk4(deriv, x0, dt, steps, (x, s) => {
    if (watch) watch(x, s);
    if (s % every === 0 || s === steps) { times[row] = s * dt; frames.set(x, row * n); row++; }
  });
  return { end, times, frames };
}
