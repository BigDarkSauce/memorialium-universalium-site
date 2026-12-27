/**
 * Station rf20 (CMRB foundations, book cmrbf, "Synapses, transmitters, habituation and the gated dipole"): the computations its
 * films need beyond js/core/cmrbf/synapse.js and the read-only cmrb gate.js and dipole.js. Pure: no DOM, no random source, no clock.
 *
 *   releaseSites(ps)          exact count distribution of quanta from sites with their own release probabilities (convolution):
 *                             ten sites at 0.3 give synapse.release's binomial; five at 0.1 and five at 0.5 keep the mean 3.0
 *                             and lower the variance to 1.70
 *   cvOfMany(cv, N)           the coefficient of variation of a sum of N independent equal synapses, cv/√N
 *   pulsedStore(o)            the store hit by spikes at a steady rate, each using a share f of what is there, refilling at rate A
 *                             between them (exact between spikes): its time average beside the smooth law's y* = AB/(A + f r)
 *   gatedRun(sig, o)          RK4 of dy/dt = A(B − y) − S(t) y for any signal function of time S(t): y and the output S y
 *   facilitating(o)           RK4 of a gate that grows with use, dy/dt = A(B − y) + k S y (runs away once k S > A)
 *   simulatedRebound(p)       the dipole driven through onset and offset by dipole.simulate: the ON plateau just before J stops,
 *                             the rebound just after, and the rebound's measured decay rate
 *   simulatedJump(p)          the net output just after a sudden arousal step, measured from dipole.simulate
 */
import { binomial } from './prob.js';
import { simulate } from '../cmrb/dipole.js';
import { sampleAt } from '../cmrb/gate.js';

function positive(name, v) { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); }
function share(name, v) { if (!(Number.isFinite(v) && v >= 0 && v <= 1)) throw new RangeError(`${name} must lie in [0, 1], got ${v}`); }

/**
 * Count distribution of quanta from independent sites with release probabilities ps (one quantum a site at most).
 * @param {number[]} ps @returns {{ shares: number[], mean: number, variance: number, cv: number }}
 */
export function releaseSites(ps) {
  if (!Array.isArray(ps) || ps.length === 0) throw new RangeError('ps is a non-empty list of probabilities');
  let d = [1];
  for (const p of ps) {
    share('release probability', p);
    const next = new Array(d.length + 1).fill(0);
    d.forEach((w, k) => { next[k] += w * (1 - p); next[k + 1] += w * p; });
    d = next;
  }
  const m = d.reduce((s, w, k) => s + w * k, 0);
  const v = d.reduce((s, w, k) => s + w * (k - m) ** 2, 0);
  return { shares: d, mean: m, variance: v, cv: Math.sqrt(v) / m };
}

/** Binomial shares by prob.js, for comparing with releaseSites. @param {number} n @param {number} p @returns {number[]} */
export const binomialShares = (n, p) => /** @type {number[]} */ (binomial(n, p));

/** cv/√N. @param {number} cv @param {number} N @returns {number} */
export function cvOfMany(cv, N) { positive('N', N); return cv / Math.sqrt(N); }

/**
 * A store refilling toward B at rate A between spikes that come at rate r, each using the share f of what is there. Exact between
 * spikes; returns the periodic level just before and after a spike, the time average over a period, and the smooth law's y* with
 * signal S = f r beside it.
 * @param {{ f: number, r: number, A?: number, B?: number }} o
 * @returns {{ before: number, after: number, average: number, smooth: number, S: number }}
 */
export function pulsedStore({ f, r, A = 1, B = 1 }) {
  share('f', f); positive('r', r); positive('A', A); positive('B', B);
  const e = Math.exp(-A / r);
  const before = (B * (1 - e)) / (1 - (1 - f) * e); // fixed point of y -> B + ((1 - f) y - B) e
  const after = (1 - f) * before;
  // time average of B + (after - B) e^(-A s) over one period 1/r
  const average = B + ((after - B) * r * (1 - e)) / A;
  const S = f * r;
  return { before, after, average, smooth: (A * B) / (A + S), S };
}

/**
 * RK4 of dy/dt = A(B − y) − S(t) y.
 * @param {(t: number) => number} sig signal at time t (>= 0)
 * @param {{ y0: number, A?: number, B?: number, T: number, dt?: number }} o
 * @returns {{ t: Float64Array, S: Float64Array, y: Float64Array, out: Float64Array, dt: number }}
 */
export function gatedRun(sig, { y0, A = 1, B = 1, T, dt = 0.001 }) {
  positive('A', A); positive('B', B); positive('T', T); positive('dt', dt);
  const n = Math.round(T / dt) + 1; const t = new Float64Array(n); const S = new Float64Array(n); const y = new Float64Array(n); const out = new Float64Array(n);
  let v = y0;
  for (let k = 0; k < n; k += 1) {
    const tk = k * dt; t[k] = tk; S[k] = sig(tk); y[k] = v; out[k] = S[k] * v;
    const d = (tt, x) => A * (B - x) - sig(tt) * x;
    const k1 = d(tk, v); const k2 = d(tk + dt / 2, v + (dt / 2) * k1); const k3 = d(tk + dt / 2, v + (dt / 2) * k2); const k4 = d(tk + dt, v + dt * k3);
    v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return { t, S, y, out, dt };
}

/**
 * A facilitating gate dy/dt = A(B − y) + k S y from y0 = B, by RK4.
 * @param {{ k: number, S: number, A?: number, B?: number, T: number, dt?: number }} o @returns {number} y at T
 */
export function facilitating({ k, S, A = 1, B = 1, T, dt = 0.001 }) {
  const d = (x) => A * (B - x) + k * S * x; let v = B;
  for (let i = 0, n = Math.round(T / dt); i < n; i += 1) {
    const k1 = d(v); const k2 = d(v + (dt / 2) * k1); const k3 = d(v + (dt / 2) * k2); const k4 = d(v + dt * k3);
    v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return v;
}

/**
 * The dipole through onset and offset by RK4 (dipole.simulate): J switched on at 1, off at `off` (long enough to settle).
 * @param {{ I: number, J: number, A: number, B: number, f?: (w: number) => number, off?: number, dt?: number }} p
 * @returns {{ on: number, rebound: number, decay: number, peak: number, sim: object, off: number }} the ON plateau just before
 *   offset, the OFF output just after it, the decay rate measured between 0.2 and 0.6 time units after offset, the onset peak
 */
export function simulatedRebound({ I, J, A, B, f, off = 13, dt = 0.001 }) {
  const sim = simulate({ I: [[0, I]], J: [[0, 0], [1, J], [off, 0]] }, { A, B, dt, T: off + 3, ...(f ? { f } : {}) });
  const on = sampleAt(sim, 'net', off - dt);
  const rebound = -sampleAt(sim, 'net', off); // the first sample with J off: gates not yet moved
  const r1 = -sampleAt(sim, 'net', off + 0.2); const r2 = -sampleAt(sim, 'net', off + 0.6);
  let peak = 0; for (let k = 0; k < Math.round(3 / dt); k += 1) peak = Math.max(peak, sim.net[Math.round(1 / dt) + k]);
  return { on, rebound, decay: r1 > 0 && r2 > 0 ? Math.log(r1 / r2) / 0.4 : NaN, peak, sim, off };
}

/**
 * The net output just after a sudden arousal step I → I + dI with J held, measured from dipole.simulate (positive: ON wins).
 * @param {{ I: number, J: number, dI: number, A: number, B: number, f?: (w: number) => number, dt?: number }} p @returns {number}
 */
export function simulatedJump({ I, J, dI, A, B, f, dt = 0.001 }) {
  const t0 = 12;
  const sim = simulate({ I: [[0, I], [t0, I + dI]], J: [[0, J]] }, { A, B, dt, T: t0 + 1, ...(f ? { f } : {}) });
  return sampleAt(sim, 'net', t0); // the first sample at the new arousal: gates not yet moved
}
