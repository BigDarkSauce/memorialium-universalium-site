/**
 * Conscious Mind, Resonant Brain (book `cmrb`): a universal developmental code, computed (Chapter 17, pp. 618-640).
 *
 * Implements, after docs/rebuild/cmrb-study/phase3/ch17.md (corrected against the printed pages):
 *   ch17.H (Table 17.1, the Gierer-Meinhardt equations as printed, corrected):
 *     dx/dt = -A_x x + B_x y^{-1} f(x) + D_x ∂²x/∂w² + I(w)
 *     dy/dt = -A_y y + B_y g(x)       + D_y ∂²y/∂w² + I(w)
 *     The book prints the inhibitor's decay as -A_y x: a misprint for -A_y y (with -A_y x the flat state has trace +1 at
 *     A_x = 1, A_y = 2 and is unstable without any diffusion). The text says f where the line has g. With f = g = x², B = 1,
 *     I = 0: x* = A_y/A_x, y* = A_y/A_x²; det(q) = D_x D_y q² - (A_x D_y - A_y D_x) q + A_x A_y; a pattern needs
 *     (A_x D_y - A_y D_x)² > 4 D_x D_y A_x A_y, i.e. D_y > D_x A_y (3 + 2√2)/A_x = 11.66 at A_x = 1, A_y = 2, D_x = 1.
 *     Its intrinsic wavelength makes peaks multiply as the field grows (3, 6, 13 on 30, 60, 120 cells at D_y = 20) [ours].
 *   ch17.I (Fig. 17.4, the French Flag): the feedforward shunting network x_i = B I_i/(A + I) (shunting.js) read by ratio to the
 *     most active cell keeps bands 4-4-4, 8-8-8, 16-16-16; fixed absolute thresholds lose them (1-8-15, 0-2-46) [ours].
 *   ch17.J (Fig. 17.5): gastrulation as an LTM law, dw_ij/dt = -b_ij w_ij + c_ij p_1i p_2j (the printed c_1j means c_ij; the
 *     process yields the gastrula, not the blastula); constant input: w(t) = c p1 p2/b + (w0 - c p1 p2/b) e^{-b t}.
 *   ch17.K: Rhodnius, a field of opponent ON/OFF pairs (the gated dipole's two channels with linear recurrent signals,
 *     gates at rest [ours]): du/dt = u(B - A - u - v), dv/dt = v(B - A - u - v) keeps u/v, plus weak coupling (ON to nearest
 *     neighbours, OFF up to three cells, weight 1/distance) that drifts a transplanted cell 0.26 -> 0.54 by t = 200 [ours].
 *   ch17.L (Fig. 17.6): a sigmoid from all-or-none sites with Gaussian thresholds, S(w) = N Φ((w - μ)/σ).
 *   ch17.N.1: serial learning's arrow of time, dz_ij/dt = x_i(-z_ij + x_j): z_AB 0.307 > z_BA 0.176; z_BC 0.308 [ours].
 *
 * [ours]: every numeric parameter above (A_x = 1, A_y = 2, D_x = 1, D_y = 20, 2% seeded scatter, T = 600; the flag gradient
 * I_i = k e^{-2 p_i}; c = 1, p1 = 2, p2 = 0.5, b = 0.1; N = 100, μ = 5, σ = 1; the Rhodnius field of 21 cells, A = 1, B = 2,
 * coupling 0.002; serial items shown 1 s with input 5 into a shunting cell, decay 1).
 *
 * Pure: no DOM, no clock, no Math.random (a seeded generator). ODEs by fixed-step RK4 with the step passed in (signal.js rk4);
 * runs are cached by their arguments.
 */
import { rk4 } from './signal.js';
import { equilibrium } from './shunting.js';
import { peaks as interiorPeaks } from './gauss.js';

const CACHE_LIMIT = 32;
function remember(cache, key, make) {
  const hit = cache.get(key);
  if (hit) return hit;
  const value = make();
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(key, value);
  return value;
}
function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}

// --- Gierer-Meinhardt (ch17.H) ----------------------------------------------------------------------------------------

/** @typedef {{ Ax: number, Ay: number, Dx?: number, Dy?: number }} GMParams */

/** Uniform steady state with f = g = x²: x* = A_y/A_x, y* = A_y/A_x². @param {GMParams} p @returns {{ x: number, y: number }} */
export function gmSteady({ Ax, Ay }) {
  positive('Ax', Ax); positive('Ay', Ay);
  return { x: Ay / Ax, y: Ay / (Ax * Ax) };
}

/**
 * Reaction Jacobian at the flat state: [[A_x, -A_x²], [2A_y/A_x, -A_y]]. With printed: true the inhibitor line keeps the
 * misprinted decay -A_y x: [[A_x, -A_x²], [2A_y/A_x - A_y, 0]].
 * @param {GMParams} p @param {{ printed?: boolean }} [o]
 * @returns {{ J: number[][], trace: number, det: number }}
 */
export function gmJacobian({ Ax, Ay }, { printed = false } = {}) {
  const { x } = gmSteady({ Ax, Ay });
  const J = printed ? [[Ax, -Ax * Ax], [2 * x - Ay, 0]] : [[Ax, -Ax * Ax], [2 * x, -Ay]];
  return { J, trace: J[0][0] + J[1][1], det: J[0][0] * J[1][1] - J[0][1] * J[1][0] };
}

/** det(q) = D_x D_y q² - (A_x D_y - A_y D_x) q + A_x A_y for a mode cos(k w), q = k². @param {number} q @param {GMParams} p */
export function gmDet(q, { Ax, Ay, Dx, Dy }) {
  return Dx * Dy * q * q - (Ax * Dy - Ay * Dx) * q + Ax * Ay;
}

/** Turing threshold: D_y > D_x A_y (3 + 2√2)/A_x (11.66 at A_x = 1, A_y = 2, D_x = 1). @param {GMParams} p @returns {number} */
export function gmCriticalDy({ Ax, Ay, Dx }) {
  return (Dx * Ay * (3 + 2 * Math.SQRT2)) / Ax;
}

/** Largest real part of the eigenvalues of J - diag(D_x q, D_y q). */
function growth(q, { Ax, Ay, Dx, Dy }) {
  const a = Ax - Dx * q; const d = -Ay - Dy * q; const bc = -Ax * Ax * ((2 * Ay) / Ax);
  const tr = a + d; const de = a * d - bc; const ds = tr * tr - 4 * de;
  return ds >= 0 ? (tr + Math.sqrt(ds)) / 2 : tr / 2;
}

/**
 * The unstable band: q where det(q) < 0, its wavelengths 2π/√q, the minimum of det, and the fastest-growing mode.
 * @param {Required<GMParams>} p
 * @returns {null | { qLo: number, qHi: number, lambdaShort: number, lambdaLong: number, qMin: number, detMin: number,
 *   lambdaAtMin: number, fastest: { q: number, lambda: number, rate: number } }} null when no mode grows
 */
export function gmBand(p) {
  const { Ax, Ay, Dx, Dy } = p;
  const b = Ax * Dy - Ay * Dx; const disc = b * b - 4 * Dx * Dy * Ax * Ay;
  if (!(b > 0 && disc > 0)) return null;
  const qLo = (b - Math.sqrt(disc)) / (2 * Dx * Dy); const qHi = (b + Math.sqrt(disc)) / (2 * Dx * Dy);
  const qMin = b / (2 * Dx * Dy);
  // golden-section search for the fastest mode inside the band (growth is unimodal there)
  let lo = qLo; let hi = qHi; const gr = (Math.sqrt(5) - 1) / 2;
  for (let k = 0; k < 100; k++) {
    const m1 = hi - gr * (hi - lo); const m2 = lo + gr * (hi - lo);
    if (growth(m1, p) < growth(m2, p)) lo = m1; else hi = m2;
  }
  const qf = (lo + hi) / 2;
  return {
    qLo, qHi, lambdaShort: (2 * Math.PI) / Math.sqrt(qHi), lambdaLong: (2 * Math.PI) / Math.sqrt(qLo),
    qMin, detMin: gmDet(qMin, p), lambdaAtMin: (2 * Math.PI) / Math.sqrt(qMin),
    fastest: { q: qf, lambda: (2 * Math.PI) / Math.sqrt(qf), rate: growth(qf, p) },
  };
}

function lcg(seed) {
  let s = Math.abs(Math.floor(seed)) % 2147483648;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

/**
 * Activator peaks above the flat level x* (interior local maxima, plus an end cell higher than its one neighbour).
 * @param {ArrayLike<number>} x @param {number} level @returns {number[]} cell indices
 */
export function peakCells(x, level) {
  const n = x.length; const out = [];
  if (n > 1 && x[0] > x[1] && x[0] > level) out.push(0);
  for (const p of interiorPeaks(x)) if (p.y > level && x[p.i] > x[p.i - 1] && x[p.i] > x[p.i + 1]) out.push(p.i);
  if (n > 1 && x[n - 1] > x[n - 2] && x[n - 1] > level) out.push(n - 1);
  return out;
}

/** A run whose highest and lowest cells differ by no more than this part of x* is flat: its bumps are rounding or fading scatter. */
const FLAT = 0.005;
const gmCache = new Map();
/**
 * Gierer-Meinhardt on n cells with no-flux ends (corrected inhibitor decay), from the flat state with seeded scatter
 * x_i = x*(1 + scatter (u - 1/2)), integrated by RK4.
 * @param {{ n: number, Ax: number, Ay: number, Dx: number, Dy: number, T: number, dt: number, seed?: number,
 *   scatter?: number }} o
 * @returns {{ x: Float64Array, y: Float64Array, peaks: number[], count: number, max: number, min: number }}
 */
export function gmSimulate(o) {
  const { n, Ax, Ay, Dx, Dy, T, dt, seed = 12345, scatter = 0.02 } = o;
  positive('dt', dt); positive('T', T);
  return remember(gmCache, JSON.stringify([n, Ax, Ay, Dx, Dy, T, dt, seed, scatter]), () => {
    const { x: xs, y: ys } = gmSteady({ Ax, Ay });
    const u = lcg(seed);
    const s0 = new Float64Array(2 * n);
    for (let i = 0; i < n; i++) { s0[i] = xs * (1 + scatter * (u() - 0.5)); s0[n + i] = ys; }
    const deriv = (s, out) => {
      for (let i = 0; i < n; i++) {
        const l = i ? i - 1 : 1; const r = i < n - 1 ? i + 1 : n - 2;
        const x = s[i]; const y = s[n + i];
        out[i] = (x * x) / y - Ax * x + Dx * (s[l] - 2 * x + s[r]);
        out[n + i] = x * x - Ay * y + Dy * (s[n + l] - 2 * y + s[n + r]);
      }
    };
    const s = rk4(deriv, s0, dt, Math.round(T / dt));
    const x = s.slice(0, n); const y = s.slice(n);
    const max = Math.max(...x); const min = Math.min(...x);
    const pk = max - min > FLAT * xs ? peakCells(x, xs) : [];
    return Object.freeze({ x, y, peaks: pk, count: pk.length, max, min });
  });
}

// --- The French flag (ch17.I) -----------------------------------------------------------------------------------------

const FLAG_HI = Math.exp(-2 / 3);
const FLAG_LO = Math.exp(-4 / 3);

/** The gradient laid over relative position [ours]: I_i = k e^{-2 p_i}, p_i = (i + 0.5)/n. */
export function flagInput(n, k = 1) {
  return Array.from({ length: n }, (_, i) => k * Math.exp((-2 * (i + 0.5)) / n));
}

const bandsOf = (col) => ['B', 'W', 'R'].map((c) => [...col].filter((v) => v === c).length);

/**
 * Shunting French flag (A = B = 1 unless given): x = B I_i/(A + I); each cell reads x_i/max x: blue above e^{-2/3}, red
 * below e^{-4/3}, white between.
 * @param {number} n @param {number} [k] input strength @param {{ A?: number, B?: number }} [p]
 * @returns {{ colours: string, bands: number[], x: number[], max: number }} bands = [blue, white, red]
 */
export function flag(n, k = 1, { A = 1, B = 1 } = {}) {
  const { x } = equilibrium(flagInput(n, k), { A, B });
  const max = Math.max(...x);
  const colours = x.map((v) => (v / max > FLAG_HI ? 'B' : v / max > FLAG_LO ? 'W' : 'R')).join('');
  return { colours, bands: bandsOf(colours), x, max };
}

/**
 * The same tissue read by absolute thresholds tuned for 12 cells at k = 1 (the activities at p = 1/3 and 2/3 there).
 * @param {number} n @param {number} [k] @returns {{ colours: string, bands: number[] }}
 */
export function absoluteFlag(n, k = 1) {
  const I12 = flagInput(12, 1); const S12 = I12.reduce((a, b) => a + b, 0);
  const hi = FLAG_HI / (1 + S12); const lo = FLAG_LO / (1 + S12);
  const { x } = equilibrium(flagInput(n, k), { A: 1, B: 1 });
  const colours = x.map((v) => (v > hi ? 'B' : v > lo ? 'W' : 'R')).join('');
  return { colours, bands: bandsOf(colours) };
}

// --- Gastrulation as an LTM law (ch17.J) ------------------------------------------------------------------------------

/** @typedef {{ b: number, c: number, p1: number, p2: number, w0?: number }} GastrulaParams */

/** dw/dt = -b w + c p1 p2. @param {number} w @param {GastrulaParams} p @returns {number} */
export function gastrulaRate(w, { b, c, p1, p2 }) { return -b * w + c * p1 * p2; }

/**
 * Constant-input solution: w(t) = w∞ + (w0 - w∞) e^{-b t}, w∞ = c p1 p2/b; from w0 = 0 half of w∞ at ln 2/b.
 * @param {number} t @param {GastrulaParams} p @returns {number}
 */
export function gastrulaW(t, { b, c, p1, p2, w0 = 0 }) {
  positive('b', b);
  const inf = (c * p1 * p2) / b;
  return inf + (w0 - inf) * Math.exp(-b * t);
}

/** @param {GastrulaParams} p @returns {{ equilibrium: number, halfTime: number }} */
export function gastrulaSummary({ b, c, p1, p2 }) {
  positive('b', b);
  return { equilibrium: (c * p1 * p2) / b, halfTime: Math.LN2 / b };
}

/** RK4 integration of the gastrula law (the check on the closed form). @param {GastrulaParams & { T: number, dt: number }} p */
export function gastrulaRun(p) {
  const s = rk4((y, out) => { out[0] = gastrulaRate(y[0], p); }, [p.w0 ?? 0], p.dt, Math.round(p.T / p.dt));
  return s[0];
}

// --- A sigmoid from scattered thresholds (ch17.L) ---------------------------------------------------------------------

/**
 * erf: the Maclaurin series 2/√π Σ (-1)^n x^{2n+1}/(n! (2n + 1)) for |x| ≤ 3 (error near 1e-13), beyond it
 * Abramowitz-Stegun 7.1.26 (|error| < 1.5e-7, where erf is within 2e-5 of ±1).
 * @param {number} x @returns {number}
 */
export function erf(x) {
  if (Math.abs(x) <= 3) {
    let term = x; let sum = x; const x2 = x * x;
    for (let n = 1; n < 80; n++) {
      term *= -x2 / n;
      const add = term / (2 * n + 1);
      sum += add;
      if (Math.abs(add) < 1e-17) break;
    }
    return (2 / Math.sqrt(Math.PI)) * sum;
  }
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
/** Standard normal cumulative Φ. @param {number} z */
export const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

/** @typedef {{ N: number, mu: number, sigma: number }} SiteParams */

/** S(w) = N Φ((w - μ)/σ): expected number of sites on. @param {number} w @param {SiteParams} p @returns {number} */
export function sitesOn(w, { N, mu, sigma }) { positive('sigma', sigma); return N * Phi((w - mu) / sigma); }

/** dS/dw = (N/σ) φ((w - μ)/σ): rises below μ, falls above (inflection at μ). @param {number} w @param {SiteParams} p */
export function sitesSlope(w, { N, mu, sigma }) {
  const z = (w - mu) / sigma;
  return (N / sigma) * Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/**
 * Where the output per unit activity S(w)/w peaks (w S'(w) = S(w)): below it S grows faster than linearly.
 * @param {SiteParams} p @returns {{ w: number, perUnit: number }}
 */
export function perUnitPeak(p) {
  const h = (w) => w * sitesSlope(w, p) - sitesOn(w, p);
  let lo = p.mu; let hi = p.mu + 8 * p.sigma;
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (h(m) > 0) lo = m; else hi = m; }
  const w = (lo + hi) / 2;
  return { w, perUnit: sitesOn(w, p) / w };
}

// --- Rhodnius: a field of opponent pairs (ch17.K) ---------------------------------------------------------------------

const rhodCache = new Map();
/**
 * 21 cells hold ratios s = u/(u + v) rising 0.10 -> 0.90; the cell at `from` is transplanted to `to`. Each cell's ON/OFF pair
 * obeys du/dt = u(B - A - u - v) (+ coupling), likewise v; ON is shared with nearest neighbours, OFF up to three cells
 * (weight 1/distance), both scaled by `coupling`. RK4, sampled every `sampleDt`.
 * @param {{ dt: number, T: number, n?: number, A?: number, B?: number, coupling?: number, from?: number, to?: number,
 *   sampleDt?: number }} o
 * @returns {{ t: number[], moved: number[], left: number[], right: number[], total: number[], start: number[] }}
 */
export function rhodnius(o) {
  const { dt, T, n = 21, A = 1, B = 2, coupling = 0.002, from = 4, to = 16, sampleDt = 1 } = o;
  positive('dt', dt); positive('T', T);
  return remember(rhodCache, JSON.stringify([dt, T, n, A, B, coupling, from, to, sampleDt]), () => {
    const s0 = new Float64Array(2 * n); const start = [];
    for (let i = 0; i < n; i++) { const s = 0.1 + (0.8 * i) / (n - 1); start.push(s); s0[i] = s * (B - A); s0[n + i] = (1 - s) * (B - A); }
    s0[to] = s0[from]; s0[n + to] = s0[n + from];
    const deriv = (s, out) => {
      for (let i = 0; i < n; i++) {
        const u = s[i]; const v = s[n + i]; const g = B - A - u - v;
        let cu = 0; for (const j of [i - 1, i + 1]) if (j >= 0 && j < n) cu += s[j] - u;
        let cv = 0; for (let d = -3; d <= 3; d++) { const j = i + d; if (d && j >= 0 && j < n) cv += (s[n + j] - v) / Math.abs(d); }
        out[i] = u * g + coupling * cu; out[n + i] = v * g + coupling * cv;
      }
    };
    const out = { t: [], moved: [], left: [], right: [], total: [], start };
    const ratio = (s, i) => s[i] / (s[i] + s[n + i]);
    const every = Math.max(1, Math.round(sampleDt / dt));
    rk4(deriv, s0, dt, Math.round(T / dt), (s, k) => {
      if (k % every) return;
      out.t.push(k * dt); out.moved.push(ratio(s, to)); out.left.push(ratio(s, to - 1)); out.right.push(ratio(s, to + 1));
      out.total.push(s[to] + s[n + to]);
    });
    return Object.freeze(out);
  });
}

// --- Serial learning's arrow of time (ch17.N.1) -----------------------------------------------------------------------

const serialCache = new Map();
/**
 * Items shown 1 s each in order: STM dx/dt = -x + (1 - x) 5 while shown, -x after; every trace learns by the same law in both
 * directions, dz_ij/dt = x_i(-z_ij + x_j). RK4; returns the traces at T.
 * @param {string[]} list one-letter item names @param {{ dt: number, T?: number }} o @returns {Record<string, number>}
 */
export function serialArrow(list, { dt, T = 8 }) {
  positive('dt', dt);
  return remember(serialCache, JSON.stringify([list, dt, T]), () => {
    const items = [...new Set(list)]; const n = items.length;
    const pairs = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) pairs.push([a, b]);
    let s = new Float64Array(n + pairs.length);
    const steps = Math.round(T / dt);
    for (let k = 0; k < steps; k++) {
      const on = items.indexOf(list[Math.floor((k + 0.5) * dt)]);
      s = rk4((y, out) => {
        for (let i = 0; i < n; i++) out[i] = i === on ? -y[i] + (1 - y[i]) * 5 : -y[i];
        pairs.forEach(([i, j], q) => { out[n + q] = y[i] * (-y[n + q] + y[j]); });
      }, s, dt, 1);
    }
    return Object.freeze(Object.fromEntries(pairs.map(([i, j], q) => [items[i] + items[j], s[n + q]])));
  });
}
