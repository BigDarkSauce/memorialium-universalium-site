/**
 * Station rf11 (book cmrbf, rhythm): the computations its films need beyond rhythm.js, each a standard result run by RK4
 * (ode.js) or a closed form. Pure: no DOM, no random source (seeds go through rf08-film.js rng), no clock.
 *
 *   forced(zeta, Om)            steady amplitude of x'' + 2 zeta x' + x = cos(Om t): 1 / sqrt((1 - Om²)² + (2 zeta Om)²)
 *   forcedPeak(zeta)            where that amplitude peaks, from a fine scan (not the closed form): { at, height }
 *   forcedRun(zeta, Om, T, dt)  the same oscillator started at rest and driven, by RK4 (its late swing is measured)
 *   centreRadius(step, h, n)    the radius of x' = y, y' = -x after n steps of a method from (1, 0)
 *   pendulumPeriod(A)           period of theta'' = -sin(theta) released from rest at amplitude A, by RK4 and a refined crossing
 *   subRadii(mu)                cycles of r' = mu r + r³ - r⁵: { inner, outer } (null where none)
 *   hopfRun(mu, r0, T, dt)      the Cartesian Hopf normal form x' = mu x - y - x r², y' = x + mu y - y r², late radius
 *   phaseRun(dw, K, phi0, T, dt)  RK4 of phi' = dw - 2K sin(phi): samples, the end, and the times phi passes each 2 pi
 *   kuramoto(omegas, K, theta0, { dt, T, every })  mean-field RK4 of theta_j' = omega_j + K r sin(psi - theta_j)
 *   rivalry({ I, b, g, tau, k, dt, T })  two populations with cross-inhibition b and slow adaptation g, tau (our toy)
 */
import { stepRK4, rk4 } from './ode.js';

const pos = (n, v) => { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${n} must be positive, got ${v}`); };

export function forced(zeta, Om) {
  if (!(zeta >= 0) || !(Om >= 0)) throw new RangeError('forced: zeta and Om must be >= 0');
  return 1 / Math.sqrt((1 - Om * Om) ** 2 + (2 * zeta * Om) ** 2);
}

/** Scans Om in [0.01, 2] in steps of 1e-5, then refines by golden section: the peak found by search, not by formula. */
export function forcedPeak(zeta) {
  pos('zeta', zeta);
  let best = 0.01; let hb = 0;
  for (let k = 0; k <= 199000; k += 1) { const Om = 0.01 + k * 1e-5; const h = forced(zeta, Om); if (h > hb) { hb = h; best = Om; } }
  let a = best - 1e-5; let b = best + 1e-5; const g = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 60; i += 1) { const c = b - g * (b - a); const d = a + g * (b - a); if (forced(zeta, c) > forced(zeta, d)) b = d; else a = c; }
  const at = (a + b) / 2; return { at, height: forced(zeta, at) };
}

/** Driven from rest; returns samples [{ t, x: [x, v] }] and the late half-range of x over the last fifth. */
export function forcedRun(zeta, Om, { T = 200, dt = 0.01 } = {}) {
  const R = rk4((t, [x, v]) => [v, Math.cos(Om * t) - 2 * zeta * v - x], [0, 0], { dt, T });
  const late = R.slice(Math.floor(R.length * 0.8)).map((s) => s.x[0]);
  return { run: R, swing: (Math.max(...late) - Math.min(...late)) / 2 };
}

export function centreRadius(step, h, n) {
  let x = [1, 0]; const f = (_t, [a, b]) => [b, -a];
  for (let i = 0; i < n; i += 1) x = step(f, i * h, x, h);
  return Math.hypot(x[0], x[1]);
}

/** Period of the full pendulum from amplitude A (0 < A < pi): four times the time to first reach theta = 0. */
export function pendulumPeriod(A, dt = 0.001) {
  if (!(A > 0 && A < Math.PI)) throw new RangeError('pendulumPeriod: 0 < A < pi');
  const f = (_t, [th, w]) => [w, -Math.sin(th)];
  let x = [A, 0]; let t = 0;
  for (;;) {
    const nx = stepRK4(f, t, x, dt);
    if (nx[0] <= 0) {
      let h = (dt * x[0]) / (x[0] - nx[0]); let y = stepRK4(f, t, x, h);
      for (let k = 0; k < 2; k += 1) { h -= y[0] / f(0, y)[0]; y = stepRK4(f, t, x, h); }
      return 4 * (t + h);
    }
    x = nx; t += dt;
    if (t > 1e4) throw new Error('pendulumPeriod: no crossing');
  }
}

export function subRadii(mu) {
  const d = 1 + 4 * mu; if (d < 0) return null;
  const hi = (1 + Math.sqrt(d)) / 2; const lo = (1 - Math.sqrt(d)) / 2;
  return { inner: lo > 0 ? Math.sqrt(lo) : null, outer: Math.sqrt(hi) };
}

/** The Hopf normal form in the plane, run from (r0, 0): the radius averaged over the last 10 time units. */
export function hopfRun(mu, { r0 = 0.05, T = 400, dt = 0.01 } = {}) {
  const f = (_t, [x, y]) => { const r2 = x * x + y * y; return [mu * x - y - x * r2, x + mu * y - y * r2]; };
  let x = [r0, 0]; const n = Math.round(T / dt); let acc = 0; let m = 0;
  for (let s = 0; s < n; s += 1) { x = stepRK4(f, s * dt, x, dt); if ((s + 1) * dt > T - 10) { acc += Math.hypot(x[0], x[1]); m += 1; } }
  return acc / m;
}

/** phi' = dw - 2K sin phi from phi0: samples every `every` steps, the end, and the times phi crosses phi0 + 2 pi k. */
export function phaseRun(dw, K, { phi0 = 0, T = 30, dt = 0.001, every = 10 } = {}) {
  const f = (_t, [p]) => [dw - 2 * K * Math.sin(p)];
  let x = [phi0]; const n = Math.round(T / dt); const samples = [{ t: 0, phi: phi0 }]; const slips = []; let next = phi0 + 2 * Math.PI;
  for (let s = 1; s <= n; s += 1) {
    const nx = stepRK4(f, (s - 1) * dt, x, dt);
    if (nx[0] >= next) { slips.push((s - 1) * dt + (dt * (next - x[0])) / (nx[0] - x[0])); next += 2 * Math.PI; }
    x = nx; if (s % every === 0) samples.push({ t: s * dt, phi: x[0] });
  }
  return { samples, end: x[0], slips };
}

/** Mean field of phases: { r, psi }. */
export function meanField(th) {
  let c = 0; let s = 0; for (const v of th) { c += Math.cos(v); s += Math.sin(v); }
  return { r: Math.hypot(c, s) / th.length, psi: Math.atan2(s, c) };
}

/** Kuramoto's crowd, all-to-all through the mean field: samples of r (and of the phases every `every` steps). */
export function kuramoto(omegas, K, theta0, { dt = 0.05, T = 100, every = 10 } = {}) {
  const N = omegas.length; if (theta0.length !== N) throw new RangeError('kuramoto: one start phase per oscillator');
  const f = (_t, th) => { const { r, psi } = meanField(th); return th.map((v, j) => omegas[j] + K * r * Math.sin(psi - v)); };
  let th = theta0.slice(); const n = Math.round(T / dt); const rs = [{ t: 0, r: meanField(th).r }]; const phases = [{ t: 0, th: th.slice() }];
  for (let s = 1; s <= n; s += 1) { th = stepRK4(f, (s - 1) * dt, th, dt); if (s % every === 0) { rs.push({ t: s * dt, r: meanField(th).r }); phases.push({ t: s * dt, th: th.slice() }); } }
  return { rs, phases, end: th };
}

/** Lorentzian frequencies of half-width gamma placed at the N mid-quantiles (deterministic, symmetric about 0). */
export const lorentzQuantiles = (N, gamma) => Array.from({ length: N }, (_, j) => gamma * Math.tan(Math.PI * ((j + 0.5) / N - 0.5)));

/**
 * Our rivalry toy: x_i' = -x_i + S(I - b x_j - g a_i), a_i' = (x_i - a_i)/tau, S(u) = 1/(1 + e^(-k u)). Returns samples every
 * `every` steps and the dominance durations (times between switches of which x is larger), the first dropped.
 */
export function rivalry({ I = 0.7, b = 1, g = 2, tau = 20, k = 20, dt = 0.01, T = 300, every = 10 } = {}) {
  const S = (u) => 1 / (1 + Math.exp(-k * u));
  const f = (_t, [x1, x2, a1, a2]) => [-x1 + S(I - b * x2 - g * a1), -x2 + S(I - b * x1 - g * a2), (x1 - a1) / tau, (x2 - a2) / tau];
  let x = [0.6, 0.1, 0, 0]; const n = Math.round(T / dt); const samples = [{ t: 0, x: x.slice() }]; const switches = []; let lead = 0;
  for (let s = 1; s <= n; s += 1) {
    x = stepRK4(f, (s - 1) * dt, x, dt); const now = x[0] >= x[1] ? 0 : 1;
    if (now !== lead) { switches.push(s * dt); lead = now; }
    if (s % every === 0) samples.push({ t: s * dt, x: x.slice() });
  }
  const durs = switches.slice(1).map((t, i) => t - switches[i]).slice(1);
  return { samples, switches, durations: durs, mean: durs.length ? durs.reduce((a, v) => a + v, 0) / durs.length : null };
}
