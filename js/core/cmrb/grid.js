/**
 * Conscious Mind, Resonant Brain (book `cmrb`): learning maps to navigate space, computed (Chapter 16, pp. 572-617).
 *
 * Implements, after docs/rebuild/cmrb-study/phase3/ch16.md (corrected against the printed pages):
 *   ch16.G (Figs 16.6, book eqs 1-4): d_θ = d_0 cos θ; n l = m l cos θ; cos θ = n/m; the smallest admissible pair n = 1,
 *     m = 2 gives θ = ±60°. Three stripe families at 0, 60 and 120° coincide at (k s, (2n - k) s/√3), a triangular
 *     ("hexagonal") lattice of spacing 2s/√3 [inf, our algebra].
 *   ch16.H (stripe cells as ring attractors): dφ/dt = v(t) cos(h(t) - θ)/l, so φ = (displacement along θ)/l modulo 1.
 *   ch16.K (Fig. 16.17): frequency times energy: in a 100 cm box at s = 20 cm, 25 square points x 2 inputs = 50 against
 *     23 hexagonal points x 3 inputs = 69 (half-open box; closed box 72 < 81).
 *   ch16.J (Fig. 16.16): place fields repeat at the least common multiple of grid scales: LCM(41, 53, 59) = 128,207 cm.
 *   ch16.M (Figs 16.24-16.25): the Spectral Spacing laws transcribed from the printed figure:
 *     STM  dV_j/dt = μ [-A V_j + (B - V_j)(Σ_i w_ji x_i + f(V_j) z_j) - (C + V_j) Σ_{k≠j} g(V_k)]
 *     MTM  dz_j/dt = η [(1 - z_j) - γ z_j f(V_j)²]
 *     LTM  dw_ji/dt = λ g(V_j) [(1 - w_ji) x_i - w_ji Σ_{l≠i} x_l]   (equilibrium w_ji = x_i/Σ x)
 *     (the printed index set under the last sum reuses p; it means every input other than i. The gate gates the recurrent
 *     self-excitation, not the bottom-up input: Phase 2's sketch is withdrawn.)
 *   ch16.M.3 / ch16.N.1: book modules 23.58 and 41 cm against 2s/√3 = 23.09 and 40.41 cm.
 *   ch16.P.2 (Figs 16.38b-c): hippocampal inactivation, gridness 1.41 -> 0.05, peak 14.56 -> 11.33 Hz (stated, the book's run).
 *   ch16.S.3: phase precession, t* = -ln(1 - Γ(A + I)/(B I))/(A + I) (computed by shunting.js timeToThreshold).
 *   ch16.E, ch16.T (Figs 16.42-16.45): SOVEREIGN's difference vectors (VITE, motor.js) and routes as turns and runs (d, a).
 *
 * [ours]: the random walk (speeds 15-25 cm/s, heading jitter), the cosine stripe tuning (1 + cos)/2, the gridness annulus and
 * map resolution, the inactivation toy (phase noise in periods, tonic inhibition as a fraction of the maximal total input),
 * the single-cell window parameters (A = B = 1, η = 0.2, γ = 20, f(V) = kV²/(0.5² + V²), a pulse of height 1 for 0.2 s,
 * v = 25 cm/s) and SOVEREIGN's worked VITE numbers (T = 10, P(0) = 0).
 *
 * Pure: no DOM, no clock, no Math.random (a seeded generator). ODEs by fixed-step RK4 with the step passed in (signal.js rk4);
 * expensive results are cached by their arguments.
 */
import { rk4 } from './signal.js';
import { timeToThreshold } from './shunting.js';
import { difference, goIntegral } from './motor.js';

const RAD = Math.PI / 180;
const SQRT3 = Math.sqrt(3);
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

// --- Why hexagons: cos θ = n/m (ch16.G) -------------------------------------------------------------------------------

/**
 * Two stripe cells of equal period coincide repeatedly along a run on direction 0 only if cos θ = n/m (book eq. 3); the
 * coincidence recurs every |m| periods of travel.
 * @param {number} n whole number, |n| < |m| @param {number} m whole number
 * @returns {{ n: number, m: number, cos: number, thetaDeg: number, every: number }}
 */
export function coincidence(n, m) {
  if (!Number.isInteger(n) || !Number.isInteger(m) || m === 0) throw new RangeError('n and m must be whole numbers, m ≠ 0');
  if (n === m) throw new RangeError('n = m means θ = 0: the two cells share one direction');
  if (Math.abs(n) >= Math.abs(m)) throw new RangeError('need |n| < |m| (a cosine below 1)');
  const cos = n / m;
  return { n, m, cos, thetaDeg: Math.acos(cos) / RAD, every: Math.abs(m) };
}

/** @param {Array<[number, number]>} pairs @returns {ReturnType<typeof coincidence>[]} */
export function coincidenceTable(pairs) { return pairs.map(([n, m]) => coincidence(n, m)); }

/**
 * The most frequent coincidence: the admissible pair with the smallest m (rarest is largest m), searched up to maxM.
 * @param {number} [maxM] @returns {ReturnType<typeof coincidence>}
 */
export function mostFrequent(maxM = 6) {
  for (let m = 2; m <= maxM; m++) for (let n = 1; n < m; n++) return coincidence(n, m);
  throw new RangeError('maxM must be at least 2');
}

/** Nearest-neighbour distance of the triple-coincidence lattice: 2s/√3. @param {number} s @returns {number} */
export function hexSpacing(s) { return (2 * s) / SQRT3; }

/**
 * Is (x, y) on a firing line of the stripe family of period s along thetaDeg (displacement along θ a multiple of s)?
 * @param {number} x @param {number} y @param {number} thetaDeg @param {number} s @param {number} [tol] in periods
 * @returns {boolean}
 */
export function onStripe(x, y, thetaDeg, s, tol = 1e-9) {
  const d = (x * Math.cos(thetaDeg * RAD) + y * Math.sin(thetaDeg * RAD)) / s;
  return Math.abs(d - Math.round(d)) <= tol;
}

function inBox(v, L, closed) { return closed ? v >= -1e-9 && v <= L + 1e-9 : v >= -1e-9 && v < L - 1e-9; }

/**
 * Coincidence points of the 0/60/120° families in the box [0, L)² (or [0, L]² if closed): (k s, (2n - k) s/√3).
 * @param {number} s @param {number} L @param {{ closed?: boolean }} [o] @returns {Array<[number, number]>}
 */
export function hexLattice(s, L, { closed = false } = {}) {
  const pts = [];
  const K = Math.ceil(L / s) + 1;
  const J = Math.ceil((L * SQRT3) / (2 * s)) + K + 1;
  for (let k = 0; k <= K; k++) {
    for (let j = -J; j <= J; j++) {
      const x = k * s; const y = ((2 * j - k) * s) / SQRT3;
      if (inBox(x, L, closed) && inBox(y, L, closed)) pts.push([x, y]);
    }
  }
  return pts;
}

/** Coincidence points of the 0/90° pair: (i s, j s). @param {number} s @param {number} L @param {{ closed?: boolean }} [o] */
export function squareLattice(s, L, { closed = false } = {}) {
  const pts = [];
  const K = Math.ceil(L / s) + 1;
  for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) {
    const x = i * s; const y = j * s;
    if (inBox(x, L, closed) && inBox(y, L, closed)) pts.push([x, y]);
  }
  return pts;
}

/**
 * Frequency times energy (ch16.K.2): coincidence counts in the box and the total input they deliver (2 per pair point,
 * 3 per triplet point). Half-open box at s = 20, L = 100: 25 x 2 = 50 < 23 x 3 = 69; closed: 72 < 81.
 * @param {number} s @param {number} L @param {{ closed?: boolean }} [o]
 * @returns {{ square: number, hex: number, energySquare: number, energyHex: number }}
 */
export function coactivationEnergy(s, L, o = {}) {
  const square = squareLattice(s, L, o).length;
  const hex = hexLattice(s, L, o).length;
  return { square, hex, energySquare: 2 * square, energyHex: 3 * hex };
}

/**
 * Straight run along x (ch16.K.1): a 90° stripe whose line holds the path is always on, so the 0/90 pair coincides every s;
 * the 0/60/120 triplet needs x/2 to be a multiple of s too, every 2 s.
 * @param {number} s @param {number} len @returns {{ pair: number[], triplet: number[] }}
 */
export function runCoincidences(s, len) {
  const pair = []; const triplet = [];
  const step = s / 20;
  for (let i = 0; i * step <= len + 1e-9; i++) {
    const x = i * step;
    if (!onStripe(x, 0, 0, s, 1e-9)) continue;
    pair.push(Math.round(x * 1e9) / 1e9);
    if (onStripe(x, 0, 60, s, 1e-9) && onStripe(x, 0, 120, s, 1e-9)) triplet.push(Math.round(x * 1e9) / 1e9);
  }
  return { pair, triplet };
}

// --- Place cells as least common multiples (ch16.J) -------------------------------------------------------------------

/** @param {number} a @param {number} b @returns {number} */
export function gcd(a, b) {
  let x = Math.abs(a); let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** @param {...number} xs whole numbers @returns {number} */
export function lcm(...xs) {
  if (!xs.length || xs.some((v) => !Number.isInteger(v) || v <= 0)) throw new RangeError('lcm needs positive whole numbers');
  return xs.reduce((acc, v) => (acc / gcd(acc, v)) * v);
}

/**
 * The repeat distance of a place cell fed by 1D grid scales: their LCM (all fields at 0 together again).
 * @param {number[]} scalesCm @returns {{ cm: number, km: number, product: number, coprime: boolean }}
 */
export function placePeriod(scalesCm) {
  const cm = lcm(...scalesCm);
  const product = scalesCm.reduce((a, b) => a * b, 1);
  return { cm, km: cm / 1e5, product, coprime: cm === product };
}

/**
 * The book's learned modules against the trigonometry (ch16.M.3): 23.58 and 41 cm against 2s/√3 for s = 20 and 35 cm; the
 * third module, 63.64 cm, corresponds to an effective stripe spacing 63.64 √3/2 = 55.1 cm, no input scale.
 * @returns {{ modules: Array<{ s: number, learned: number, predicted: number, relError: number }>, learnedRatio: number,
 *   stripeRatio: number, thirdEffectiveStripe: number }}
 */
export function moduleCheck() {
  const modules = [[20, 23.58], [35, 41]].map(([s, learned]) => {
    const predicted = hexSpacing(s);
    return { s, learned, predicted, relError: (learned - predicted) / predicted };
  });
  return { modules, learnedRatio: 41 / 23.58, stripeRatio: 35 / 20, thirdEffectiveStripe: (63.64 * SQRT3) / 2 };
}

// --- Stripe cells as ring attractors (ch16.H) -------------------------------------------------------------------------

/** Seeded uniform generator (LCG, glibc constants). @param {number} seed @returns {() => number} in [0, 1) */
function lcg(seed) {
  let s = Math.abs(Math.floor(seed)) % 2147483648;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
/** @param {() => number} u @returns {() => number} standard normal (Box-Muller) */
function normal(u) {
  return () => { const a = Math.max(u(), 1e-300); const b = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); };
}

const walkCache = new Map();
/**
 * A seeded wandering walk [ours]: speed uniform in 15-25 cm/s, heading jittered each step (σ = 0.15 rad).
 * @param {{ steps: number, dt: number, seed?: number }} o
 * @returns {{ v: Float64Array, h: Float64Array, dt: number, x: Float64Array, y: Float64Array, distance: number }}
 *   v (cm/s) and heading h (deg) per step; positions x, y (cm) after each step (index 0 the start).
 */
export function randomWalk({ steps, dt, seed = 1 }) {
  positive('dt', dt);
  return remember(walkCache, JSON.stringify([steps, dt, seed]), () => {
    const u = lcg(seed); const g = normal(u);
    const v = new Float64Array(steps); const h = new Float64Array(steps);
    const x = new Float64Array(steps + 1); const y = new Float64Array(steps + 1);
    let head = 0; let distance = 0;
    for (let k = 0; k < steps; k++) {
      head += 0.15 * g();
      v[k] = 15 + 10 * u(); h[k] = head / RAD;
      x[k + 1] = x[k] + v[k] * Math.cos(head) * dt; y[k + 1] = y[k] + v[k] * Math.sin(head) * dt;
      distance += v[k] * dt;
    }
    return Object.freeze({ v, h, dt, x, y, distance });
  });
}

const ringCache = new WeakMap();
/**
 * Ring attractor phase (ch16.H.1 step 3): dφ/dt = v cos(h - θ)/l, integrated step by step (the input is constant over a
 * step, so RK4 is exact), reported modulo 1. The bump does not move at zero speed or perpendicular motion.
 * @param {{ v: ArrayLike<number>, h: ArrayLike<number>, dt: number }} walk
 * @param {{ thetaDeg: number, l: number }} p
 * @returns {{ phase: number, unwrapped: number, series: Float64Array }} series: φ mod 1 after each step (index 0 the start)
 */
export function ringPhase(walk, { thetaDeg, l }) {
  positive('l', l);
  let per = ringCache.get(walk);
  if (!per) { per = new Map(); ringCache.set(walk, per); }
  return remember(per, `${thetaDeg}|${l}`, () => {
    const n = walk.v.length; const series = new Float64Array(n + 1);
    let phi = 0;
    for (let k = 0; k < n; k++) {
      phi += (walk.v[k] * Math.cos((walk.h[k] - thetaDeg) * RAD) * walk.dt) / l;
      series[k + 1] = phi - Math.floor(phi);
    }
    return { phase: phi - Math.floor(phi), unwrapped: phi, series };
  });
}

/**
 * Activities of the cells of one ring holding a bump at phase φ: cell i sits at phase i/n; a Gaussian in circular distance.
 * @param {number} phi @param {number} n @param {number} width in ring fractions @returns {number[]}
 */
export function ringBump(phi, n, width) {
  return Array.from({ length: n }, (_, i) => {
    let d = Math.abs(i / n - (phi - Math.floor(phi)));
    d = Math.min(d, 1 - d);
    return Math.exp(-(d * d) / (2 * width * width));
  });
}

/**
 * A stripe cell's rate at (x, y) [ours: cosine tuning]: (1 + cos 2π(d/l - phase))/2, d the displacement along θ. Firing
 * lines are perpendicular to θ and l apart.
 * @param {number} x @param {number} y @param {{ thetaDeg: number, l: number, phase?: number }} c @returns {number}
 */
export function stripeRate(x, y, { thetaDeg, l, phase = 0 }) {
  const d = (x * Math.cos(thetaDeg * RAD) + y * Math.sin(thetaDeg * RAD)) / l;
  return 0.5 * (1 + Math.cos(2 * Math.PI * (d - phase)));
}

/** Total stripe input to a map cell with equal weights: largest where the families coincide. */
export function stripeTotal(x, y, families) {
  let t = 0;
  for (const c of families) t += stripeRate(x, y, c);
  return t;
}

// --- Rate maps and gridness -------------------------------------------------------------------------------------------

/**
 * A grid cell's rate map built from stripe coincidences [ours]: r = [Σ_d stripe_d - θ]⁺ on n x n bins of a box of side L.
 * @param {{ n: number, L: number, s: number, dirs: number[], phase?: number, threshold?: number }} o
 * @returns {{ n: number, L: number, data: Float64Array, peak: number }}
 */
export function gridMap({ n, L, s, dirs, phase = 0, threshold = 0 }) {
  const data = new Float64Array(n * n);
  const fam = dirs.map((d) => ({ thetaDeg: d, l: s, phase }));
  let peak = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * L) / n; const y = ((j + 0.5) * L) / n;
    const v = Math.max(stripeTotal(x, y, fam) - threshold, 0);
    data[j * n + i] = v; if (v > peak) peak = v;
  }
  return { n, L, data, peak };
}

function autocorrelogram({ n, data }) {
  const m = 2 * n - 1; const ac = new Float64Array(m); const out = new Float64Array(m * m).fill(NaN);
  for (let dy = -(n - 1); dy <= n - 1; dy++) for (let dx = -(n - 1); dx <= n - 1; dx++) {
    let c = 0; let sa = 0; let sb = 0; let saa = 0; let sbb = 0; let sab = 0;
    for (let y = Math.max(0, -dy); y < Math.min(n, n - dy); y++) for (let x = Math.max(0, -dx); x < Math.min(n, n - dx); x++) {
      const a = data[y * n + x]; const b = data[(y + dy) * n + x + dx];
      c++; sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b;
    }
    if (c < 20) continue;
    const va = saa - (sa * sa) / c; const vb = sbb - (sb * sb) / c;
    out[(dy + n - 1) * m + dx + n - 1] = va > 0 && vb > 0 ? (sab - (sa * sb) / c) / Math.sqrt(va * vb) : 0;
  }
  void ac;
  return { m, out };
}

function sampleBilinear({ m, out }, fx, fy) {
  const x0 = Math.floor(fx); const y0 = Math.floor(fy);
  if (x0 < 0 || y0 < 0 || x0 + 1 >= m || y0 + 1 >= m) return NaN;
  const tx = fx - x0; const ty = fy - y0;
  const v = (x, y) => out[y * m + x];
  return (1 - ty) * ((1 - tx) * v(x0, y0) + tx * v(x0 + 1, y0)) + ty * ((1 - tx) * v(x0, y0 + 1) + tx * v(x0 + 1, y0 + 1));
}

const scoreCache = new WeakMap();
/**
 * Gridness [ours: the standard rotational score]: the autocorrelogram's annulus rIn ≤ r ≤ rOut (bins) is correlated with
 * itself rotated by 30, 60, 90, 120 and 150°; score = min(r60, r120) - max(r30, r90, r150).
 * @param {{ n: number, data: Float64Array }} map
 * @param {{ rIn: number, rOut: number }} ring
 * @returns {{ score: number, r30: number, r60: number, r90: number, r120: number, r150: number }}
 */
export function gridScore(map, { rIn, rOut }) {
  let per = scoreCache.get(map);
  if (!per) { per = new Map(); scoreCache.set(map, per); }
  return remember(per, `${rIn}|${rOut}`, () => {
    const ac = autocorrelogram(map);
    const c = map.n - 1;
    const rot = (deg) => {
      const cs = Math.cos(deg * RAD); const sn = Math.sin(deg * RAD);
      let k = 0; let sa = 0; let sb = 0; let saa = 0; let sbb = 0; let sab = 0;
      for (let y = 0; y < ac.m; y++) for (let x = 0; x < ac.m; x++) {
        const dx = x - c; const dy = y - c; const rr = Math.hypot(dx, dy);
        if (rr < rIn || rr > rOut) continue;
        const a = ac.out[y * ac.m + x];
        const b = sampleBilinear(ac, c + cs * dx - sn * dy, c + sn * dx + cs * dy);
        if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
        k++; sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b;
      }
      const va = saa - (sa * sa) / k; const vb = sbb - (sb * sb) / k;
      return (sab - (sa * sb) / k) / Math.sqrt(va * vb);
    };
    const [r30, r60, r90, r120, r150] = [30, 60, 90, 120, 150].map(rot);
    return Object.freeze({ score: Math.min(r60, r120) - Math.max(r30, r90, r150), r30, r60, r90, r120, r150 });
  });
}

/** Figs 16.38b-c (the book's simulation, stated, not recomputed). */
export const INACTIVATION_BOOK = Object.freeze({
  before: Object.freeze({ gridness: 1.41, peakHz: 14.56 }),
  after: Object.freeze({ gridness: 0.05, peakHz: 11.33 }),
});

const inactCache = new Map();
/**
 * Hippocampal inactivation toy [ours] (ch16.P.2): the book emulates lost top-down stabilisation by noise on the path
 * integration inputs and the shifted excitation-inhibition balance by tonic inhibition. Here each bin averages `samples`
 * visits whose stripe phases carry Gaussian noise (σ = noise periods), minus tonic x (number of families), rectified.
 * @param {{ n: number, L: number, s: number, noise: number, tonic: number, samples: number, seed?: number,
 *   ring?: { rIn: number, rOut: number } }} o
 * @returns {{ before: { score: number, peak: number, map: object }, after: { score: number, peak: number, map: object } }}
 */
export function inactivation(o) {
  const { n, L, s, noise, tonic, samples, seed = 1 } = o;
  const ring = o.ring ?? { rIn: (0.5 * hexSpacing(s) * n) / L, rOut: (1.45 * hexSpacing(s) * n) / L };
  return remember(inactCache, JSON.stringify([n, L, s, noise, tonic, samples, seed, ring]), () => {
    const dirs = [0, 60, 120];
    const mapBefore = gridMap({ n, L, s, dirs });
    const g = normal(lcg(seed));
    const data = new Float64Array(n * n); let peak = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * L) / n; const y = ((j + 0.5) * L) / n;
      let acc = 0;
      for (let k = 0; k < samples; k++) {
        let t = 0;
        for (const d of dirs) t += stripeRate(x, y, { thetaDeg: d, l: s, phase: noise * g() });
        acc += Math.max(t - tonic * dirs.length, 0);
      }
      data[j * n + i] = acc / samples; if (acc / samples > peak) peak = acc / samples;
    }
    const mapAfter = { n, L, data, peak };
    return Object.freeze({
      before: { score: gridScore(mapBefore, ring).score, peak: mapBefore.peak, map: mapBefore },
      after: { score: gridScore(mapAfter, ring).score, peak, map: mapAfter },
    });
  });
}

// --- Spectral Spacing (Fig. 16.25) ------------------------------------------------------------------------------------

/** @typedef {{ V: number[], z: number[], w: number[][] }} SpectralState map cells V, gates z, weights w[j][i] */
/** @typedef {{ mu: number, A: number, B: number, C: number, eta: number, gamma: number, lambda: number,
 *   f: (v: number) => number, g: (v: number) => number }} SpectralParams */

function flatDeriv(nc, ni, x, p) {
  const { mu, A, B, C, eta, gamma, lambda, f, g } = p;
  let X = 0; for (let i = 0; i < ni; i++) X += x[i];
  return (s, out) => {
    let G = 0; for (let j = 0; j < nc; j++) G += g(s[j]);
    for (let j = 0; j < nc; j++) {
      const V = s[j]; const z = s[nc + j]; const fV = f(V); const gV = g(V);
      let filt = 0; const base = 2 * nc + j * ni;
      for (let i = 0; i < ni; i++) filt += s[base + i] * x[i];
      out[j] = mu * (-A * V + (B - V) * (filt + fV * z) - (C + V) * (G - gV));
      out[nc + j] = eta * ((1 - z) - gamma * z * fV * fV);
      for (let i = 0; i < ni; i++) {
        const w = s[base + i];
        out[base + i] = lambda * gV * ((1 - w) * x[i] - w * (X - x[i]));
      }
    }
  };
}
const pack = (st) => Float64Array.from([...st.V, ...st.z, ...st.w.flat()]);
function unpack(a, nc, ni) {
  return Object.freeze({
    V: Array.from(a.subarray(0, nc)),
    z: Array.from(a.subarray(nc, 2 * nc)),
    w: Array.from({ length: nc }, (_, j) => Array.from(a.subarray(2 * nc + j * ni, 2 * nc + (j + 1) * ni))),
  });
}

/**
 * Right-hand sides of the printed STM, MTM and LTM laws of Fig. 16.25 for one response-rate group.
 * @param {SpectralState} state @param {number[]} x stripe inputs x_dps (flattened) @param {SpectralParams} p
 * @returns {SpectralState} the rates dV/dt, dz/dt, dw/dt
 */
export function spectralDeriv(state, x, p) {
  const nc = state.V.length; const ni = x.length;
  const out = new Float64Array(nc * (2 + ni));
  flatDeriv(nc, ni, x, p)(pack(state), out);
  return unpack(out, nc, ni);
}

/**
 * One RK4 step of the Fig. 16.25 laws (inputs held over the step). Returns a new frozen state.
 * @param {SpectralState} state @param {number[]} x @param {SpectralParams} p @param {number} dt @returns {SpectralState}
 */
export function spectralStep(state, x, p, dt) {
  const nc = state.V.length; const ni = x.length;
  return unpack(rk4(flatDeriv(nc, ni, x, p), pack(state), dt, 1), nc, ni);
}

/** LTM equilibrium of Fig. 16.25 under an open gate: w_i = x_i/Σ x. @param {number[]} x @returns {number[]} */
export function ltmEquilibrium(x) {
  const X = x.reduce((a, b) => a + b, 0);
  return x.map((v) => (X > 0 ? v / X : 0));
}

const windowCache = new Map();
/**
 * Sampling window of one Spectral Spacing cell [ours] (ch16.M.3): Fig. 16.25 STM and MTM with competition and learning off,
 * f(V) = k V²/(h² + V²), a pulse of height `height` for `pulse` s. The half-height duration times the running speed v is the
 * stretch of path the cell samples.
 * @param {{ mu: number, k: number, dt: number, A?: number, B?: number, eta?: number, gamma?: number, h?: number,
 *   pulse?: number, height?: number, v?: number, T?: number }} o
 * @returns {{ peak: number, duration: number, window: number, zMin: number }}
 */
export function cellWindow(o) {
  const { mu, k, dt, A = 1, B = 1, eta = 0.2, gamma = 20, h = 0.5, pulse = 0.2, height = 1, v = 25, T = 40 } = o;
  positive('dt', dt); positive('mu', mu);
  return remember(windowCache, JSON.stringify([mu, k, dt, A, B, eta, gamma, h, pulse, height, v, T]), () => {
    const f = (V) => { const q = Math.max(V, 0); return (k * q * q) / (h * h + q * q); };
    const p = { mu, A, B, C: 0, eta, gamma, lambda: 0, f, g: () => 0 };
    const on = flatDeriv(1, 1, [height], p); const off = flatDeriv(1, 1, [0], p);
    const steps = Math.round(T / dt); const Vs = new Float64Array(steps + 1);
    let s = Float64Array.from([0, 1, 1]); let zMin = 1;
    for (let n = 0; n < steps; n++) {
      s = rk4((n + 0.5) * dt < pulse ? on : off, s, dt, 1);
      Vs[n + 1] = s[0]; if (s[1] < zMin) zMin = s[1];
    }
    let peak = 0; for (let n = 0; n <= steps; n++) if (Vs[n] > peak) peak = Vs[n];
    const half = peak / 2;
    let a = NaN; let b = NaN;
    for (let n = 1; n <= steps; n++) {
      if (Number.isNaN(a) && Vs[n - 1] < half && Vs[n] >= half) a = (n - 1 + (half - Vs[n - 1]) / (Vs[n] - Vs[n - 1])) * dt;
      if (Vs[n - 1] >= half && Vs[n] < half) b = (n - 1 + (Vs[n - 1] - half) / (Vs[n - 1] - Vs[n])) * dt;
    }
    const duration = b - a;
    return Object.freeze({ peak, duration, window: duration * v, zMin });
  });
}

// --- Phase precession (ch16.S.3) --------------------------------------------------------------------------------------

/**
 * Time for a shunting cell dx/dt = -A x + (B - x) I, x(0) = 0, to reach the threshold Γ:
 * x(t) = (B I/(A + I))(1 - e^{-(A + I) t}) ⇒ t* = -ln(1 - Γ(A + I)/(B I))/(A + I); Infinity if the equilibrium is ≤ Γ.
 * @param {number} I @param {{ A: number, B: number, G: number }} p @returns {number}
 */
export function precessionTime(I, { A, B, G }) {
  return timeToThreshold(G, { A, B, Ii: I, S: I });
}

// --- SOVEREIGN: difference vectors and routes (ch16.E, ch16.T) --------------------------------------------------------

/**
 * VITE with a GO signal G(t) = g t^p (ch16.E.1): dP/dt = G (T - P) ⇒ P(t) = T - (T - P0) e^{-∫G}.
 * @param {number[]} T target @param {number[]} P0 start @param {{ g: number, p: number }} go @param {number} t
 * @returns {number[]}
 */
export function goApproach(T, P0, go, t) {
  const k = Math.exp(-goIntegral(go, t));
  const D = difference(T, P0);
  return T.map((v, i) => v - D[i] * k);
}

/** Reactive difference vector (Fig. 16.44): TPV - NET. @param {number[]} tpv @param {number[]} net @returns {number[]} */
export function reactiveDV(tpv, net) { return difference(tpv, net); }

const wrapDeg = (a) => { let d = ((a + 180) % 360 + 360) % 360 - 180; if (d === -180) d = 180; return d; };

/**
 * A route as SOVEREIGN's elementary moves (Fig. 16.45): for each leg, the turn a (deg, counter-clockwise, relative to the
 * previous heading, the first relative to heading 0) and then the straight run d.
 * @param {Array<[number, number]>} points @returns {Array<{ a: number, d: number }>}
 */
export function routeMoves(points) {
  const moves = []; let heading = 0;
  for (let k = 1; k < points.length; k++) {
    const dx = points[k][0] - points[k - 1][0]; const dy = points[k][1] - points[k - 1][1];
    const hd = Math.atan2(dy, dx) / RAD;
    moves.push({ a: wrapDeg(hd - heading), d: Math.hypot(dx, dy) });
    heading = hd;
  }
  return moves;
}

/**
 * Path integration of (a, d) moves back into positions (angles from turns, distances from runs).
 * @param {[number, number]} start @param {number} headingDeg @param {Array<{ a: number, d: number }>} moves
 * @returns {Array<[number, number]>}
 */
export function pathIntegrate(start, headingDeg, moves) {
  const pts = [[start[0], start[1]]]; let h = headingDeg;
  for (const { a, d } of moves) {
    h += a;
    const [x, y] = pts[pts.length - 1];
    pts.push([x + d * Math.cos(h * RAD), y + d * Math.sin(h * RAD)]);
  }
  return pts;
}
