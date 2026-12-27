/**
 * Station rf19 (book cmrbf, "The action potential: Hodgkin and Huxley"): small computations its films need beyond
 * js/core/cmrbf/spike.js, which stays read-only. Pure: no DOM, no random source, no clock. Time in ms, voltage in mV, current
 * density in uA/cm^2, conductance in mS/cm^2, charge in nC/cm^2 (uA/cm^2 x ms).
 *
 *   currents(trace)                  per sample: gNa = gNa m^3 h, gK = gK n^4, and the currents INa, IK, IL (outward positive)
 *   spikeBudget(trace, { rest })     the sodium charge in and potassium charge out over a trace, the least charge C (peak - rest)
 *                                    that would lift the membrane to its peak, and the currents at the voltage peak
 *   stiffest(trace)                  the largest total conductance and the voltage time constant C/g there, with Euler's limit
 *   stepFractions(ts, { from, to })  after a clamp step, how far m and m^3 have gone toward their new steady values
 *   lifPopulation(RI, { lo, hi, n }) mean leaky integrate-and-fire rate over thresholds spread evenly on [lo, hi] (midpoint rule)
 *   fhnRun(I, x0, { dt, T })         RK4 run of FitzHugh-Nagumo: { v, w } arrays (step dt)
 *   fhnKick(dv, { I, T })            largest v after a kick dv from the resting equilibrium
 *   fhnKickBoundary({ I })           the kick at which the largest v first passes 0 (bisection): a steep quasi-threshold
 *   fhnFastShare(I)                  share of one cycle with |dv/dt| above 0.5 (time-scale separation)
 *   fhnGrows(I, { kick, T })         whether a 10^-3 perturbation of the equilibrium grows (a simulated stability test)
 *   axon(n, { ga, amp, dur, T, passive })  a row of n Hodgkin-Huxley patches joined by an axial conductance ga; a pulse on the
 *                                    first; peak voltage and first crossing of 0 mV per patch (passive: gates frozen at rest)
 */
import { HH, rates, gates, rest, fhn, fhnEquilibrium } from './spike.js';
import { stepRK4 } from './ode.js';
import { lifRate } from './spike.js';

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** Conductances and currents of a trace, sample by sample. */
export function currents(tr) {
  const N = tr.v.length; const o = { gNa: new Float64Array(N), gK: new Float64Array(N), INa: new Float64Array(N), IK: new Float64Array(N), IL: new Float64Array(N) };
  for (let k = 0; k < N; k++) {
    const v = tr.v[k]; const gNa = HH.gNa * tr.m[k] ** 3 * tr.h[k]; const gK = HH.gK * tr.n[k] ** 4;
    o.gNa[k] = gNa; o.gK[k] = gK; o.INa[k] = gNa * (v - HH.ENa); o.IK[k] = gK * (v - HH.EK); o.IL[k] = HH.gL * (v - HH.EL);
  }
  return o;
}

/** Charges over a trace (trapezoid rule) and the currents at the voltage peak. */
export function spikeBudget(tr, { rest: r = rest().v } = {}) {
  const c = currents(tr); const dt = tr.dt; let qNa = 0; let qK = 0; let ip = 0; let iNa = 0; let iK = 0;
  for (let k = 1; k < tr.v.length; k++) {
    qNa += (-(c.INa[k] + c.INa[k - 1]) / 2) * dt; qK += ((c.IK[k] + c.IK[k - 1]) / 2) * dt;
    if (tr.v[k] > tr.v[ip]) ip = k;
  }
  for (let k = 0; k < tr.v.length; k++) { if (c.gNa[k] > c.gNa[iNa]) iNa = k; if (c.gK[k] > c.gK[iK]) iK = k; }
  const least = HH.C * (tr.v[ip] - r);
  return { qNa, qK, least, ratio: qNa / least, peak: tr.v[ip], tPeak: tr.t[ip], INaPeak: c.INa[ip], IKPeak: c.IK[ip], ILPeak: c.IL[ip],
    gNaMax: c.gNa[iNa], tNaMax: tr.t[iNa], gKMax: c.gK[iK], tKMax: tr.t[iK] };
}

/** The largest total conductance of a trace and the voltage's own time constant there; Euler is stable below 2 tau. */
export function stiffest(tr) {
  const c = currents(tr); let g = 0; let at = 0;
  for (let k = 0; k < tr.v.length; k++) { const s = c.gNa[k] + c.gK[k] + HH.gL; if (s > g) { g = s; at = tr.t[k]; } }
  const tau = HH.C / g; return { g, at, tau, euler: 2 * tau, rk4: 2.785293563 * tau };
}

/** After a clamp step from `from` to `to` mV, the share of its way m and m^3 have gone at each time. */
export function stepFractions(ts, { from = -65, to = 0 } = {}) {
  const a = gates(from); const b = gates(to);
  return ts.map((t) => { const m = b.m + (a.m - b.m) * Math.exp(-t / b.tm); return { t, m: (m - a.m) / (b.m - a.m), m3: (m ** 3 - a.m ** 3) / (b.m ** 3 - a.m ** 3) }; });
}

/** Mean LIF rate (Hz) over thresholds spread evenly between lo and hi. */
export function lifPopulation(RI, { lo = 10, hi = 20, n = 4000, tau = 10, tref = 2 } = {}) {
  positive('n', n); if (!(hi > lo)) throw new RangeError('hi must exceed lo');
  let s = 0; for (let i = 0; i < n; i++) s += lifRate(RI, { tau, theta: lo + ((hi - lo) * (i + 0.5)) / n, tref });
  return s / n;
}

/** RK4 run of FitzHugh-Nagumo from x0. */
export function fhnRun(I, x0, { dt = 0.05, T = 100 } = {}) {
  positive('dt', dt); positive('T', T);
  const f = fhn({ I }); const n = Math.round(T / dt); const v = new Float64Array(n + 1); const w = new Float64Array(n + 1);
  let x = x0.slice(); v[0] = x[0]; w[0] = x[1];
  for (let k = 0; k < n; k++) { x = stepRK4(f, k * dt, x, dt); v[k + 1] = x[0]; w[k + 1] = x[1]; }
  return { v, w, dt };
}

/** Largest v after a kick dv from the equilibrium at input I. */
export function fhnKick(dv, { I = 0, T = 120, dt = 0.02 } = {}) {
  const e = fhnEquilibrium(I); const r = fhnRun(I, [e.v + dv, e.w], { dt, T }); let mx = -Infinity; for (const x of r.v) mx = Math.max(mx, x); return mx;
}

/** The kick at which the largest v first reaches 0 (bisection on [0, 2]). */
export function fhnKickBoundary({ I = 0, iterations = 40 } = {}) {
  let lo = 0; let hi = 2; if (fhnKick(hi, { I }) < 0) throw new RangeError('no excursion up to a kick of 2');
  for (let k = 0; k < iterations; k++) { const m = (lo + hi) / 2; if (fhnKick(m, { I }) >= 0) hi = m; else lo = m; }
  return hi;
}

/** Share of one late cycle (between two upward crossings of v = 1) spent with |dv/dt| above 0.5. */
export function fhnFastShare(I, { dt = 0.01, T = 600 } = {}) {
  const r = fhnRun(I, [-1.2, -0.6], { dt, T }); const f = fhn({ I }); const ups = [];
  for (let k = 1; k < r.v.length; k++) if (r.v[k - 1] < 1 && r.v[k] >= 1 && k * dt > 200) ups.push(k);
  if (ups.length < 2) return NaN;
  let fast = 0; for (let k = ups[0]; k < ups[1]; k++) if (Math.abs(f(0, [r.v[k], r.w[k]])[0]) > 0.5) fast += 1;
  return fast / (ups[1] - ups[0]);
}

/** Whether a perturbation of 10^-3 off the equilibrium grows within T (by RK4 simulation, not by the trace formula). */
export function fhnGrows(I, { kick = 1e-3, T = 400 } = {}) {
  const e = fhnEquilibrium(I); const r = fhnRun(I, [e.v + kick, e.w], { dt: 0.05, T });
  let late = 0; const n = r.v.length; for (let k = Math.floor(n * 0.9); k < n; k++) late = Math.max(late, Math.hypot(r.v[k] - e.v, r.w[k] - e.w));
  return late > 10 * kick;
}

/**
 * A row of n patches: C dV_i/dt = I_i - ionic_i + ga (V_{i-1} - 2V_i + V_{i+1}) (sealed ends), a pulse amp for dur ms on the
 * first. Active patches carry the full Hodgkin-Huxley gates; passive ones keep their gates frozen at rest.
 * @returns {{ peak: number[], cross: (number|null)[] }}
 */
export function axon(n, { ga = 2, amp = 40, dur = 1, T = 30, dt = 0.01, passive = false } = {}) {
  positive('n', n); positive('ga', ga); positive('dt', dt);
  const r0 = rest(); const S = 4 * n; const x0 = new Array(S);
  for (let i = 0; i < n; i++) { x0[4 * i] = r0.v; x0[4 * i + 1] = r0.m; x0[4 * i + 2] = r0.h; x0[4 * i + 3] = r0.n; }
  const f = (t, x) => {
    const d = new Array(S);
    for (let i = 0; i < n; i++) {
      const v = x[4 * i]; const m = x[4 * i + 1]; const h = x[4 * i + 2]; const nn = x[4 * i + 3];
      const I = i === 0 && t >= 0 && t < dur ? amp : 0;
      const left = i > 0 ? x[4 * (i - 1)] : v; const right = i < n - 1 ? x[4 * (i + 1)] : v;
      d[4 * i] = (I - HH.gNa * m ** 3 * h * (v - HH.ENa) - HH.gK * nn ** 4 * (v - HH.EK) - HH.gL * (v - HH.EL) + ga * (left - 2 * v + right)) / HH.C;
      if (passive) { d[4 * i + 1] = 0; d[4 * i + 2] = 0; d[4 * i + 3] = 0; } else {
        const q = rates(v); d[4 * i + 1] = q.am * (1 - m) - q.bm * m; d[4 * i + 2] = q.ah * (1 - h) - q.bh * h; d[4 * i + 3] = q.an * (1 - nn) - q.bn * nn;
      }
    }
    return d;
  };
  const peak = new Array(n).fill(-Infinity); const cross = new Array(n).fill(null); let x = x0; const steps = Math.round(T / dt);
  for (let k = 0; k < steps; k++) {
    const y = stepRK4(f, k * dt, x, dt);
    for (let i = 0; i < n; i++) { const v = y[4 * i]; if (v > peak[i]) peak[i] = v; if (cross[i] === null && x[4 * i] < 0 && v >= 0) cross[i] = (k + 1) * dt; }
    x = y;
  }
  return { peak, cross };
}

// ---- the resting state under a steady current, its stability, and what a train really does ---------------------------------------
/** The steady state under a constant current I: V where I equals the steady ionic current (bisection; monotone for these rates). */
export function steadyState(I) {
  if (!Number.isFinite(I)) throw new RangeError(`current must be finite, got ${I}`);
  const ion = (v) => { const g = gates(v); return HH.gNa * g.m ** 3 * g.h * (v - HH.ENa) + HH.gK * g.n ** 4 * (v - HH.EK) + HH.gL * (v - HH.EL); };
  let lo = -100; let hi = 50; if ((ion(lo) - I) * (ion(hi) - I) > 0) throw new RangeError('no steady state in [-100, 50] mV');
  for (let k = 0; k < 200 && hi - lo > 1e-13; k++) { const m = (lo + hi) / 2; if ((ion(lo) - I) * (ion(m) - I) <= 0) hi = m; else lo = m; }
  const v = (lo + hi) / 2; const g = gates(v); return { v, m: g.m, h: g.h, n: g.n };
}
/** The Jacobian of the four equations at the steady state for I (central differences, step 10⁻⁶). */
export function jacobian(I) {
  const s = steadyState(I); const x0 = [s.v, s.m, s.h, s.n];
  const f = (x) => { const r = rates(x[0]); return [(I - HH.gNa * x[1] ** 3 * x[2] * (x[0] - HH.ENa) - HH.gK * x[3] ** 4 * (x[0] - HH.EK) - HH.gL * (x[0] - HH.EL)) / HH.C, r.am * (1 - x[1]) - r.bm * x[1], r.ah * (1 - x[2]) - r.bh * x[2], r.an * (1 - x[3]) - r.bn * x[3]]; };
  const J = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  for (let j = 0; j < 4; j++) { const e = 1e-6 * Math.max(1, Math.abs(x0[j])); const a = x0.slice(); const b = x0.slice(); a[j] += e; b[j] -= e; const fa = f(a); const fb = f(b); for (let i = 0; i < 4; i++) J[i][j] = (fa[i] - fb[i]) / (2 * e); }
  return J;
}
/** Eigenvalues of a 4×4 matrix: the characteristic polynomial by Faddeev-LeVerrier, its roots by Durand-Kerner. [[re, im], ...] */
export function eig4(A) {
  const n = 4; const mul = (X, Y) => X.map((r, i) => Y[0].map((_, j) => r.reduce((s, _x, k) => s + X[i][k] * Y[k][j], 0)));
  let M = A.map((r) => r.map(() => 0)); const c = [1];
  for (let k = 1; k <= n; k++) { M = mul(A, M).map((r, i) => r.map((x, j) => x + (i === j ? c[k - 1] : 0))); const AM = mul(A, M); c.push(-AM.reduce((s, r, i) => s + r[i], 0) / k); }
  // p(z) = z⁴ + c1 z³ + c2 z² + c3 z + c4, with M_k built so that c_k are its coefficients
  const p = (re, im) => { let a = 1; let b = 0; for (let k = 1; k <= n; k++) { const ar = a * re - b * im + c[k]; b = a * im + b * re; a = ar; } return [a, b]; };
  let z = [[0.4, 0.9], [-0.7, 0.3], [0.2, -1.1], [-1.3, -0.5]].map(([a, b]) => [a * 3, b * 3]);
  for (let it = 0; it < 500; it++) {
    z = z.map((zi, i) => { let [dr, di] = [1, 0]; z.forEach((zj, j) => { if (j !== i) { const xr = zi[0] - zj[0]; const xi = zi[1] - zj[1]; const t = dr * xr - di * xi; di = dr * xi + di * xr; dr = t; } }); const [pr, pi] = p(zi[0], zi[1]); const den = dr * dr + di * di; return [zi[0] - (pr * dr + pi * di) / den, zi[1] - (pi * dr - pr * di) / den]; });
  }
  return z;
}
/** The largest real part among the eigenvalues at the steady state for I (negative: rest attracts). */
export const maxRealPart = (I) => Math.max(...eig4(jacobian(I)).map(([re]) => re));
/** The current at which rest loses stability (largest real part crosses 0), by bisection on [lo, hi]. */
export function restLosesStability({ lo = 6.5, hi = 12, iterations = 40 } = {}) {
  let a = lo; let b = hi; if (maxRealPart(a) >= 0 || maxRealPart(b) <= 0) throw new RangeError('the bracket must hold a stable rest at lo and an unstable one at hi');
  for (let k = 0; k < iterations; k++) { const m = (a + b) / 2; if (maxRealPart(m) < 0) a = m; else b = m; }
  return b;
}
/**
 * What a constant current really does over its last `last` ms of a T ms run (RK4, step dt), from x0 (default: rest at I = 0):
 * the lowest and highest voltage and h, so a count of 0 mV crossings is never read as silence.
 */
export function lateSwing(I, { T = 1000, last = 200, dt = 0.01, x0 } = {}) {
  const r0 = rest(); let x = x0 ?? [r0.v, r0.m, r0.h, r0.n]; const f = (t, y) => { const r = rates(y[0]); return [(I - HH.gNa * y[1] ** 3 * y[2] * (y[0] - HH.ENa) - HH.gK * y[3] ** 4 * (y[0] - HH.EK) - HH.gL * (y[0] - HH.EL)) / HH.C, r.am * (1 - y[1]) - r.bm * y[1], r.ah * (1 - y[2]) - r.bh * y[2], r.an * (1 - y[3]) - r.bn * y[3]]; };
  const n = Math.round(T / dt); const from = Math.round((T - last) / dt); let vlo = Infinity; let vhi = -Infinity; let hlo = Infinity; let hhi = -Infinity; let crossings = 0; let prev = x[0];
  for (let k = 0; k < n; k++) {
    x = stepRK4(f, k * dt, x, dt);
    if (k >= from) { vlo = Math.min(vlo, x[0]); vhi = Math.max(vhi, x[0]); hlo = Math.min(hlo, x[2]); hhi = Math.max(hhi, x[2]); if (prev < 0 && x[0] >= 0) crossings += 1; }
    prev = x[0];
  }
  return { vlo, vhi, hlo, hhi, swing: vhi - vlo, crossings };
}
