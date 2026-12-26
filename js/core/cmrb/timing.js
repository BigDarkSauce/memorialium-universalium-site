/**
 * Adaptively timed learning of Conscious Mind, Resonant Brain (book `cmrb`), Chapter 15 (pp. 539-571), computed.
 *
 * Spectral timing, the book's printed laws (Figures 15.7, 15.9, 15.11, 15.13), one population of sites i = 1..N:
 *     dx_i/dt = r_i [ -A x_i + (1 - B x_i) I_CS ]          activation, the only difference between sites is the rate r_i
 *     f(x)    = x^n / (K^n + x^n)                          sigmoid signal (the book writes the half-saturation as B too;
 *                                                          it is a different parameter, K here: ch15.D.2, plan section 6)
 *     dy_i/dt = C (1 - y_i) - D f(x_i) y_i                 habituative gate, same C and D for every site
 *     dz_i/dt = E f(x_i) y_i ( -z_i + I_US )               gated steepest descent: learning only while the site samples
 *     R       = sum_i f(x_i) y_i z_i                       the timed response (printed with a stray capital X_i)
 *
 * Derivation of the held step (ch15.D.1), one step at a time: with I = I_CS held, collect terms,
 * dx/dt = r [I - (A + B I) x]; the bracket vanishes at x_inf = I/(A + B I); the law is linear with constant coefficients, so
 * x(t) = x_inf (1 - e^{-r (A + B I) t}). Every site ends at the same height; only the speed r (A + B I) differs, which orders
 * the spectrum. With the CS cleared (I = 0), x(t) = x0 e^{-r A t}. Gate at a steady signal f: y* = C/(C + D f).
 * Peak of a gated signal (ch15.D.3): d(f y)/dt = f' y + f[C(1 - y) - D f y] = 0; with C << D f this is f' = D f^2. Because x
 * depends on t only through s = r t, f' = r phi'(s) and the condition reads phi'(s)/phi(s)^2 = D/r: an approximate
 * individual Weber law (exact only if D/r were the same for every site).
 *
 * Also here: the SNc reward expectation filter (ch15.N, toy), START's timed inhibition of the orienting system (ch15.G-H,
 * toy), nSTART consolidation after training (ch15.K-L, toy) and a Gated Pacemaker (ch15.Q.2, toy). The book prints the forms
 * of the spectral timing laws but no parameter values, and no equations at all for the SNc filter, START's orienting
 * balance, nSTART consolidation or the pacemaker: every number those produce is [ours] and must be labelled so on screen.
 *
 * [ours] A = B = I_CS = 1, n = 8, K = 0.3, C = 0.01, D = 40, E = 30, I_US = 1, 60 sites with rates log-spaced from 0.08 to
 * 6 per second, a 0.05 s US pulse at the ISI, five training trials (the plan says four; the synthesis numbers, which these
 * reproduce, came from five), each trial 8 s long and starting from x = 0, y = 1 (z carries over), then a recall trial with
 * the CS alone. Step dt = 0.001 s. The synthesis integrated by Euler; RK4 (converged: halving dt moves nothing at the digits
 * shown) differs in the last digit in a few places: heights 0.353 (not 0.354) and 0.159 (not 0.160) at ISIs 0.25 and 0.4,
 * 0.0127 (not 0.0128) at 1.6, 1.160 (not 1.175) at 0.1; widths 0.436 (not 0.435) at 0.8; the second two-ISI peak 1.118 s
 * (not 1.119); single-site heights 0.144, 0.248, 0.314 (not 0.145, 0.250, 0.317). The weak-habituation ablation peaks at
 * 0.212 s (the study text says 0.321; its own script, rerun, gives 0.212), width 2.58 times the peak.
 *
 * Pure: no DOM, no clock, no randomness. ODEs by fixed-step RK4 with the step passed in; runs are cached by their arguments.
 */

/** @typedef {{ N: number, rmin: number, rmax: number, A: number, B: number, I: number, n: number, K: number, C: number,
 *   D: number, E: number, Ius: number, T: number, dt: number, trials: number, usDur: number }} TimingParams */

/** The parameter set of the synthesis runs [ours]. */
export const PARAMS = Object.freeze({
  N: 60, rmin: 0.08, rmax: 6, A: 1, B: 1, I: 1, n: 8, K: 0.3, C: 0.01, D: 40, E: 30, Ius: 1,
  T: 8, dt: 0.001, trials: 5, usDur: 0.05,
});

const CACHE_LIMIT = 48;
const cache = new Map();
function cached(key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}
const withDefaults = (p) => ({ ...PARAMS, ...p });

// --- Closed forms -------------------------------------------------------------------------------------------------------

/**
 * Site rates, logarithmically spaced: r_i = rmin (rmax/rmin)^{i/(N-1)}.
 * @param {number} [N] @param {number} [rmin] @param {number} [rmax] @returns {number[]}
 */
export function rates(N = PARAMS.N, rmin = PARAMS.rmin, rmax = PARAMS.rmax) {
  if (N === 1) return [rmin];
  return Array.from({ length: N }, (_, i) => rmin * (rmax / rmin) ** (i / (N - 1)));
}

/**
 * Sigmoid signal f(x) = x^n/(K^n + x^n) (Fig. 15.9; K is the book's second B). 0 for x <= 0.
 * @param {number} x @param {number} [n] @param {number} [K] @returns {number}
 */
export function sigmoid(x, n = PARAMS.n, K = PARAMS.K) {
  if (x <= 0) return 0;
  const xn = x ** n;
  return xn / (K ** n + xn);
}

/**
 * Held-step solution of the activation law (ch15.D.1): x(t) = x_inf (1 - e^{-r(A + BI)t}), x_inf = I/(A + BI).
 * @param {number} t time since the CS step (s) @param {number} r site rate
 * @param {{ A?: number, B?: number, I?: number }} [p]
 * @returns {{ x: number, xInf: number, rate: number }} rate = r(A + BI), the relaxation rate
 */
export function heldStep(t, r, { A = PARAMS.A, B = PARAMS.B, I = PARAMS.I } = {}) {
  const xInf = I / (A + B * I);
  const rate = r * (A + B * I);
  return { x: xInf * (1 - Math.exp(-rate * t)), xInf, rate };
}

/**
 * Decay after the CS store is cleared (I = 0): x(t) = x0 e^{-r A t}.
 * @param {number} t @param {number} x0 @param {number} r @param {number} [A] @returns {number}
 */
export function clearedDecay(t, x0, r, A = PARAMS.A) { return x0 * Math.exp(-r * A * t); }

/**
 * Gate equilibrium under a steady signal f: y* = C/(C + D f); gated plateau f y*.
 * @param {number} f @param {number} [C] @param {number} [D] @returns {{ y: number, plateau: number }}
 */
export function gateSteady(f, C = PARAMS.C, D = PARAMS.D) {
  const y = C / (C + D * f);
  return { y, plateau: f * y };
}

/**
 * One trial of gated steepest descent with a constant sampling signal g during a US pulse (exact):
 * z = I_US + (z0 - I_US) e^{-E g dur}. Worked number: g = 0.2, dur = 0.05 s, E = 30 gives 0.259 from z0 = 0.
 * @param {number} g sampling signal f y @param {number} dur US duration @param {{ E?: number, Ius?: number, z0?: number }} [p]
 * @returns {number}
 */
export function zAfterPulse(g, dur, { E = PARAMS.E, Ius = PARAMS.Ius, z0 = 0 } = {}) {
  return Ius + (z0 - Ius) * Math.exp(-E * g * dur);
}

// --- One site, integrated -----------------------------------------------------------------------------------------------

/**
 * Integrates (x, y) of one site by RK4 under a held CS, and records the gated signal g = f(x) y at every step and at the
 * three inner RK4 stages, so that z (which does not feed back) can be integrated afterwards exactly as a joint RK4 of
 * (x, y, z) would.
 * @param {number} r @param {TimingParams} p
 * @returns {{ x: Float64Array, y: Float64Array, f: Float64Array, g: Float64Array, stages: Float64Array }}
 *   samples at k·dt (k = 0..steps); stages[4k + s] = g at RK4 stage s of step k
 */
function integrateSite(r, p) {
  const { A, B, I, n, K, C, D, dt } = p;
  const steps = Math.round(p.T / dt);
  const x = new Float64Array(steps + 1); const y = new Float64Array(steps + 1);
  const f = new Float64Array(steps + 1); const g = new Float64Array(steps + 1);
  const stages = new Float64Array(4 * steps);
  const Kn = K ** n;
  const sig = (v) => { if (v <= 0) return 0; const vn = v ** n; return vn / (Kn + vn); };
  let xs = 0; let ys = 1;
  for (let k = 0; ; k++) {
    const f0 = sig(xs);
    x[k] = xs; y[k] = ys; f[k] = f0; g[k] = f0 * ys;
    if (k === steps) break;
    const dx = (xv) => r * (-A * xv + (1 - B * xv) * I);
    const dy = (fv, yv) => C * (1 - yv) - D * fv * yv;
    const k1x = dx(xs); const k1y = dy(f0, ys);
    const x2 = xs + 0.5 * dt * k1x; const y2 = ys + 0.5 * dt * k1y; const f2 = sig(x2);
    const k2x = dx(x2); const k2y = dy(f2, y2);
    const x3 = xs + 0.5 * dt * k2x; const y3 = ys + 0.5 * dt * k2y; const f3 = sig(x3);
    const k3x = dx(x3); const k3y = dy(f3, y3);
    const x4 = xs + dt * k3x; const y4 = ys + dt * k3y; const f4 = sig(x4);
    const k4x = dx(x4); const k4y = dy(f4, y4);
    stages[4 * k] = f0 * ys; stages[4 * k + 1] = f2 * y2; stages[4 * k + 2] = f3 * y3; stages[4 * k + 3] = f4 * y4;
    xs += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    ys += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
  }
  return { x, y, f, g, stages };
}

/**
 * Peak, its time and the full width at half maximum of a sampled curve (half-crossings interpolated linearly).
 * @param {ArrayLike<number>} v samples @param {number} dt spacing
 * @returns {{ peak: number, amp: number, fwhm: number, ratio: number, rise: number, fall: number }}
 */
export function profile(v, dt) {
  let amp = -Infinity; let kb = 0;
  for (let k = 0; k < v.length; k++) if (v[k] > amp) { amp = v[k]; kb = k; }
  const half = amp / 2;
  let a = kb; while (a > 0 && v[a] >= half) a--;
  let c = kb; while (c < v.length - 1 && v[c] >= half) c++;
  const rise = v[a] >= half ? 0 : (a + (half - v[a]) / (v[a + 1] - v[a])) * dt;
  const fall = v[c] >= half ? c * dt : (c - 1 + (v[c - 1] - half) / (v[c - 1] - v[c])) * dt;
  const peak = kb * dt;
  return { peak, amp, fwhm: fall - rise, ratio: (fall - rise) / peak, rise, fall };
}

/**
 * One site of the spectrum under a held CS (no learning): x, f, y and the gated signal g = f y, with its peak and width.
 * Worked numbers for r = 1 (ch15.D.2): t = 0.25 s: f = 0.033, y = 0.955 (printed 0.956); t = 0.5 s: f = 0.603, y = 0.057; g peaks at 0.134
 * at 0.375 s; plateau y* = 0.00025.
 * @param {number} r rate @param {Partial<TimingParams>} [opts]
 * @returns {{ r: number, dt: number, x: Float64Array, y: Float64Array, f: Float64Array, g: Float64Array, peak: number,
 *   amp: number, fwhm: number, ratio: number }}
 */
export function site(r, opts = {}) {
  const p = withDefaults(opts);
  return cached(JSON.stringify(['site', r, p]), () => {
    const s = integrateSite(r, p);
    const pr = profile(s.g, p.dt);
    return { r, dt: p.dt, x: s.x, y: s.y, f: s.f, g: s.g, peak: pr.peak, amp: pr.amp, fwhm: pr.fwhm, ratio: pr.ratio };
  });
}

/**
 * Value of one series of a site (or of a training run's R) at time t, linearly interpolated, clamped to the run.
 * @param {{ dt: number }} run @param {string} key 'x' | 'y' | 'f' | 'g' | 'R' @param {number} t @returns {number}
 */
export function valueAt(run, key, t) {
  const a = run[key];
  const u = Math.max(0, Math.min(a.length - 1, t / run.dt));
  const k = Math.floor(u);
  if (k >= a.length - 1) return a[a.length - 1];
  return a[k] + (u - k) * (a[k + 1] - a[k]);
}

/**
 * The peak condition of ch15.D.3 at a time t: d(fy)/dt = f'y + f[C(1 - y) - D f y]; with C << D f the peak is f' = D f^2.
 * f' is taken as the exact derivative of the sigmoid along the solution.
 * @param {number} r @param {number} t @param {Partial<TimingParams>} [opts]
 * @returns {{ fPrime: number, Df2: number, dfy: number }}
 */
export function peakCondition(r, t, opts = {}) {
  const p = withDefaults(opts);
  const s = site(r, opts);
  const x = valueAt(s, 'x', t); const y = valueAt(s, 'y', t);
  const { A, B, I, n, K, C, D } = p;
  const xn = x ** n; const Kn = K ** n;
  const dfdx = (n * x ** (n - 1) * Kn) / (Kn + xn) ** 2;
  const fx = xn / (Kn + xn);
  const fPrime = dfdx * r * (-A * x + (1 - B * x) * I);
  return { fPrime, Df2: D * fx * fx, dfy: fPrime * y + fx * (C * (1 - y) - D * fx * y) };
}

/**
 * The whole spectrum without learning: every site's peak time, width, ratio and height (the dentate data pattern: later,
 * wider and lower together).
 * @param {Partial<TimingParams>} [opts]
 * @returns {Array<{ r: number, peak: number, fwhm: number, ratio: number, amp: number }>}
 */
export function spectrum(opts = {}) {
  const p = withDefaults(opts);
  return cached(JSON.stringify(['spectrum', p]), () =>
    rates(p.N, p.rmin, p.rmax).map((r) => { const s = site(r, opts); return { r, peak: s.peak, fwhm: s.fwhm, ratio: s.ratio, amp: s.amp }; }));
}

// --- Training and recall ------------------------------------------------------------------------------------------------

/**
 * Trains the spectrum on CS-US pairings and records the recall response to the CS alone (ch15.E). Trials cycle through
 * `isis` (one ISI: ordinary training; [0.4, 1.2]: the two-ISI experiment of Fig. 15.5). Each trial starts from x = 0, y = 1;
 * z carries over. z is integrated by RK4 with the stage values of the gated signal, i.e. exactly a joint RK4 of (x, y, z).
 * @param {{ isis: number[] } & Partial<TimingParams>} opts
 * @returns {{ isis: number[], dt: number, z: Float64Array, R: Float64Array, peak: number, amp: number, fwhm: number,
 *   ratio: number, maxima: Array<[number, number]>, bestRate: number, rates: number[] }}
 *   R sampled at k·dt over the recall trial; maxima = local maxima of R above 2 % of its peak, [time, height]
 */
export function train({ isis, ...opts }) {
  const p = withDefaults(opts);
  return cached(JSON.stringify(['train', isis, p]), () => {
    const { dt, E, Ius, trials, usDur } = p;
    const steps = Math.round(p.T / dt);
    const rs = rates(p.N, p.rmin, p.rmax);
    const z = new Float64Array(rs.length);
    const R = new Float64Array(steps + 1);
    const pulse = isis.map((isi) => { const k0 = Math.round(isi / dt); return [2 * k0, 2 * (k0 + Math.round(usDur / dt))]; });
    rs.forEach((r, i) => {
      const { g, stages } = integrateSite(r, p);
      let zi = 0;
      for (let tr = 0; tr < trials; tr++) {
        const [m0, m1] = pulse[tr % isis.length];
        const u = (m) => (m >= m0 && m < m1 ? Ius : 0); // m counts half steps, so the pulse edges are exact
        for (let k = 0; k < steps; k++) {
          const m = 2 * k;
          const k1 = E * stages[4 * k] * (u(m) - zi);
          const k2 = E * stages[4 * k + 1] * (u(m + 1) - (zi + 0.5 * dt * k1));
          const k3 = E * stages[4 * k + 2] * (u(m + 1) - (zi + 0.5 * dt * k2));
          const k4 = E * stages[4 * k + 3] * (u(m + 2) - (zi + dt * k3));
          zi += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        }
      }
      z[i] = zi;
      for (let k = 0; k <= steps; k++) R[k] += g[k] * zi;
    });
    const pr = profile(R, dt);
    const maxima = [];
    for (let k = 1; k < steps; k++) if (R[k] > R[k - 1] && R[k] >= R[k + 1] && R[k] > 0.02 * pr.amp) maxima.push([k * dt, R[k]]);
    let bi = 0; z.forEach((v, i) => { if (v > z[bi]) bi = i; });
    return { isis, dt, z, R, peak: pr.peak, amp: pr.amp, fwhm: pr.fwhm, ratio: pr.ratio, maxima, bestRate: rs[bi], rates: rs };
  });
}

/**
 * The Weber law table: train at each ISI and report peak time, height, width and width/peak.
 * @param {number[]} isis @param {Partial<TimingParams>} [opts]
 * @returns {Array<{ isi: number, peak: number, amp: number, fwhm: number, ratio: number }>}
 */
export function weberTable(isis, opts = {}) {
  return isis.map((isi) => { const t = train({ isis: [isi], ...opts }); return { isi, peak: t.peak, amp: t.amp, fwhm: t.fwhm, ratio: t.ratio }; });
}

// --- The SNc reward expectation filter (ch15.N) [toy, ours] -------------------------------------------------------------

/**
 * Toy of the SNc reward expectation filter (ch15.N.2; the book prints the symbols but no equations). The striosomal
 * spectrum is the same law as above (A = B = I = 1); SNc deviation d(t) = US(t) - sum_j g_j(t) Z_j (positive: burst, negative:
 * dip); dZ_j/dt = eta g_j d (bursts strengthen, dips weaken). Trials run in sequence from the same Z; each block is
 * { trials, mag, learn = true, us = true }. Per trial: peak burst, deepest dip and the net deviation (integral of d) in a
 * window from 50 ms before the reward to 50 ms after it ends. Z is integrated by RK4 (the Z_j are coupled through d).
 * [ours] T = 2 s, reward a 0.05 s pulse at 0.5 s, eta = 60, dt = 0.001.
 * @param {Array<{ trials: number, mag: number, learn?: boolean, us?: boolean }>} blocks
 * @param {Partial<TimingParams> & { eta?: number, isi?: number }} [opts]
 * @returns {Array<Array<{ burst: number, dip: number, net: number }>>} one array of trial results per block
 */
export function sncFilter(blocks, opts = {}) {
  const p = withDefaults({ T: 2, ...opts });
  const eta = opts.eta ?? 60; const isi = opts.isi ?? 0.5;
  return cached(JSON.stringify(['snc', blocks, p, eta, isi]), () => {
    const { dt, usDur } = p; const steps = Math.round(p.T / dt);
    const rs = rates(p.N, p.rmin, p.rmax); const N = rs.length;
    const st = rs.map((r) => integrateSite(r, p).stages);
    const Z = new Float64Array(N);
    const k0 = Math.round(isi / dt); const k1 = k0 + Math.round(usDur / dt);
    const w0 = k0 - Math.round(0.05 / dt); const w1 = k1 + Math.round(0.05 / dt);
    const kz = [new Float64Array(N), new Float64Array(N), new Float64Array(N), new Float64Array(N)];
    const tmp = new Float64Array(N);
    const deriv = (k, s, us, zv, out) => {
      let inh = 0; for (let j = 0; j < N; j++) inh += st[j][4 * k + s] * zv[j];
      const d = us - inh;
      for (let j = 0; j < N; j++) out[j] = eta * st[j][4 * k + s] * d;
      return d;
    };
    const usAt = (m, mag, on) => (on && m >= 2 * k0 && m < 2 * k1 ? mag : 0);
    return blocks.map(({ trials, mag, learn = true, us = true }) => {
      const out = [];
      for (let t = 0; t < trials; t++) {
        let burst = -Infinity; let dip = Infinity; let net = 0;
        for (let k = 0; k < steps; k++) {
          const m = 2 * k;
          const d = deriv(k, 0, usAt(m, mag, us), Z, kz[0]);
          if (k >= w0 && k < w1) { burst = Math.max(burst, d); dip = Math.min(dip, d); net += d * dt; }
          if (!learn) continue;
          for (let j = 0; j < N; j++) tmp[j] = Z[j] + 0.5 * dt * kz[0][j];
          deriv(k, 1, usAt(m + 1, mag, us), tmp, kz[1]);
          for (let j = 0; j < N; j++) tmp[j] = Z[j] + 0.5 * dt * kz[1][j];
          deriv(k, 2, usAt(m + 1, mag, us), tmp, kz[2]);
          for (let j = 0; j < N; j++) tmp[j] = Z[j] + dt * kz[2][j];
          deriv(k, 3, usAt(m + 2, mag, us), tmp, kz[3]);
          for (let j = 0; j < N; j++) Z[j] += (dt / 6) * (kz[0][j] + 2 * kz[1][j] + 2 * kz[2][j] + kz[3][j]);
        }
        out.push({ burst, dip, net });
      }
      return out;
    });
  });
}

// --- START: timed inhibition of the orienting system (ch15.G-H) [toy, ours] ---------------------------------------------

/**
 * START's balance at the orienting system (ch15.G.3, [inf] as an equation): a mismatch removes inhibition m from the
 * attended feature level; the adaptively timed signal from the value representation adds inhibition gain·R(t)/R_peak.
 * Orienting (reset, frustration, exploration) fires iff m - gain·R(t)/R_peak > vigilance.
 * The protected window is where it does not fire: an absence inside it is an expected non-occurrence, an absence after it
 * an unexpected one.
 * [ours] mismatch 1, vigilance 0.5, gain 10 (the timed signal outweighs a full mismatch tenfold at its peak).
 * @param {{ isi: number, mismatch?: number, vigilance?: number, gain?: number } & Partial<TimingParams>} opts
 * @returns {{ start: number, end: number, peak: number, at: (t: number) => { excess: number, reset: boolean },
 *   windows: Array<[number, number]>, contiguous: boolean }}
 *   start, end: the protected window (s) around the peak of the recall response trained at `isi`; windows: every
 *   grid interval where the leash holds. From an ISI of about 0.9 s the fast sites' early bump makes a second, earlier
 *   window (contiguous false); start then marks the window around the peak, not the bump (fixed 2026-12-26: start had
 *   been the first crossing, before the gap).
 */
export function startWindow({ isi, mismatch = 1, vigilance = 0.5, gain = 10, ...opts }) {
  const run = train({ isis: [isi], ...opts });
  const at = (t) => { const excess = mismatch - (gain * valueAt(run, 'R', t)) / run.amp; return { excess, reset: excess > vigilance }; };
  const need = ((mismatch - vigilance) / gain) * run.amp;
  const { R, dt } = run;
  const p0 = Math.round(run.peak / dt);
  let k = p0; while (k > 0 && R[k - 1] >= need) k--;
  const start = k === 0 ? 0 : (k - 1 + (need - R[k - 1]) / (R[k] - R[k - 1])) * dt;
  let j = p0; while (j < R.length - 1 && R[j] >= need) j++;
  const end = R[j] >= need ? j * dt : (j - 1 + (R[j - 1] - need) / (R[j - 1] - R[j])) * dt;
  const windows = []; let a = -1;
  for (let i = 0; i < R.length; i++) {
    if (R[i] >= need && a < 0) a = i;
    if ((R[i] < need || i === R.length - 1) && a >= 0) { windows.push([a * dt, (R[i] < need ? i - 1 : i) * dt]); a = -1; }
  }
  return { start, end, peak: run.peak, at, windows, contiguous: windows.length === 1 };
}

// --- nSTART consolidation (ch15.K-L) [toy, ours] ------------------------------------------------------------------------

/**
 * nSTART consolidation without further training (ch15.L.2), our toy: endogenous hippocampal activity after training,
 * h(t) = (t/tau) e^{1 - t/tau} (peak 1 at t = tau = 24 h, practically 0 by 14 days, as the CA1/CA3 data), with BDNF level b
 * strengthens a partly learned thalamocortical weight: dw/dt = lambda b h(t) (1 - w). Exact solution, with
 * H(t) = integral_0^t h = tau e [1 - e^{-t/tau}(1 + t/tau)]: w(t) = 1 - (1 - w0) e^{-lambda b H(t)}. A hippocampal lesion at
 * t_L stops h; the CR survives iff the cortex can carry it alone, w(t_L) >= theta.
 * [ours] w0 = 0.2, theta = 0.6, tau = 24 h, lambda = 0.02 per hour, b = 1.
 * @param {{ t: number, w0?: number, theta?: number, tau?: number, lambda?: number, b?: number }} o t in hours
 * @returns {{ h: number, H: number, w: number, survivesLesion: boolean, wFinal: number, critical: number }}
 *   critical: the earliest lesion time (h) the CR survives (Infinity if never)
 */
export function consolidation({ t, w0 = 0.2, theta = 0.6, tau = 24, lambda = 0.02, b = 1 }) {
  const H = (s) => tau * Math.E * (1 - Math.exp(-s / tau) * (1 + s / tau));
  const w = (s) => 1 - (1 - w0) * Math.exp(-lambda * b * H(s));
  const wFinal = 1 - (1 - w0) * Math.exp(-lambda * b * tau * Math.E);
  let critical = Infinity;
  if (w0 >= theta) critical = 0;
  else if (wFinal > theta) { // bisection on the increasing w(s) = theta
    let lo = 0; let hi = tau; while (w(hi) < theta) hi *= 2;
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (w(mid) < theta) lo = mid; else hi = mid; }
    critical = (lo + hi) / 2;
  }
  return { h: (t / tau) * Math.exp(1 - t / tau), H: H(t), w: w(t), survivesLesion: w(t) >= theta, wFinal, critical };
}

// --- The Gated Pacemaker (ch15.Q.2) [toy, ours] -------------------------------------------------------------------------

/**
 * A gated pacemaker in the spirit of Carpenter and Grossberg (1983-1985); the book describes it but prints no equations, so
 * this form is ours: two recurrent shunting cells (ON, OFF) whose self-excitation passes habituative gates, competing,
 * energized by tonic arousal I (and light L to ON):
 *   dx1/dt = -a x1 + (1 - x1)(I + L + b f(x1) z1) - x1 c f(x2)
 *   dx2/dt = -a x2 + (1 - x2)(I + b f(x2) z2) - x2 c f(x1)
 *   dz_k/dt = eps (1 - z_k) - f(x_k) z_k,        f(w) = w^2/(0.25 + w^2) (a sigmoid)
 * The slow gate is what decides: the winner's gate depletes until the loser takes over, and the cycle repeats.
 * The arousal sets the period (I = 0.1, 0.2, 0.3, 0.5: periods 81.6, 25.0, 19.1, 14.9); with no arousal, with gates that
 * recover too fast (eps = 0.1) or with strong light on ON (L = 0.2) there is no cycle.
 * [ours] a = 1, b = 8, c = 8, I = 0.2, eps = 0.05, dt = 0.01, T = 1000, x0 = (0.6, 0.1), z0 = (1, 1).
 * @param {{ I?: number, L?: number, eps?: number, a?: number, b?: number, c?: number, dt?: number, T?: number }} [o]
 * @returns {{ dt: number, x1: Float64Array, x2: Float64Array, z1: Float64Array, z2: Float64Array, period: number,
 *   swing: number, crossings: number[] }} period: mean interval between ON onsets after the first two (NaN if none);
 *   swing: max - min of x1 over the second half; crossings: times x1 rises through x2
 */
export function pacemaker({ I = 0.2, L = 0, eps = 0.05, a = 1, b = 8, c = 8, dt = 0.01, T = 1000 } = {}) {
  return cached(JSON.stringify(['pace', I, L, eps, a, b, c, dt, T]), () => {
    const f = (w) => (w > 0 ? (w * w) / (0.25 + w * w) : 0);
    const deriv = (s, o) => {
      const [x1, x2, z1, z2] = s; const f1 = f(x1); const f2 = f(x2);
      o[0] = -a * x1 + (1 - x1) * (I + L + b * f1 * z1) - x1 * c * f2;
      o[1] = -a * x2 + (1 - x2) * (I + b * f2 * z2) - x2 * c * f1;
      o[2] = eps * (1 - z1) - f1 * z1;
      o[3] = eps * (1 - z2) - f2 * z2;
    };
    const steps = Math.round(T / dt);
    const X1 = new Float64Array(steps + 1); const X2 = new Float64Array(steps + 1);
    const Z1 = new Float64Array(steps + 1); const Z2 = new Float64Array(steps + 1);
    let s = [0.6, 0.1, 1, 1];
    const k1 = [0, 0, 0, 0]; const k2 = [0, 0, 0, 0]; const k3 = [0, 0, 0, 0]; const k4 = [0, 0, 0, 0];
    for (let k = 0; ; k++) {
      [X1[k], X2[k], Z1[k], Z2[k]] = s;
      if (k === steps) break;
      deriv(s, k1); deriv(s.map((v, i) => v + 0.5 * dt * k1[i]), k2);
      deriv(s.map((v, i) => v + 0.5 * dt * k2[i]), k3); deriv(s.map((v, i) => v + dt * k3[i]), k4);
      s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    const crossings = [];
    for (let k = 1; k <= steps; k++) if (X1[k - 1] <= X2[k - 1] && X1[k] > X2[k]) crossings.push(k * dt);
    const late = crossings.slice(2);
    const period = late.length >= 2 ? (late[late.length - 1] - late[0]) / (late.length - 1) : NaN;
    let lo = Infinity; let hi = -Infinity;
    for (let k = Math.floor(steps / 2); k <= steps; k++) { lo = Math.min(lo, X1[k]); hi = Math.max(hi, X1[k]); }
    return { dt, x1: X1, x2: X2, z1: Z1, z2: Z2, period, swing: hi - lo, crossings };
  });
}
