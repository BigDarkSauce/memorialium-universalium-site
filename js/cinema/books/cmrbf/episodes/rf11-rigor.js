/**
 * Station rf11 (book cmrbf): the proofs its films and dives rest on. Every case could fail: periods and half-lives measured on
 * RK4 runs are compared with the eigenvalue formulas; van der Pol's late orbit must close and be reached from inside and outside;
 * simulated Hopf radii are compared with √μ and the Brusselator's simulated fate with the sign of its trace; May-Leonard's
 * predicted stability with a perturbed run; predicted locking or drift with an RK4 run of the phase equation; and a crowd's
 * order parameter with Kuramoto's prediction on both sides of the threshold. One file for the station, so the film and its
 * dives carry every proof the palette names.
 */
import { oscillator, vanDerPol, hopfNormal, brusselator, mayLeonardEig, lockPhase, driftPeriod } from '../../../../core/cmrbf/rhythm.js';
import { hopfRun, phaseRun, kuramoto, lorentzQuantiles } from '../../../../core/cmrbf/rf11-film.js';
import { stepRK4 } from '../../../../core/cmrbf/ode.js';
import { rng } from '../../../../core/cmrbf/rf08-film.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}

/** Measured on an RK4 run of x″ + 2ζωx′ + ω²x = 0 from (1, 0): the mean gap between upward zero crossings, and the half-life
 * from the ratio of the first and fifth maxima of x. */
export function measureSwing(omega, zeta, dt = 0.002) {
  const f = (_t, [x, y]) => [y, -omega * omega * x - 2 * zeta * omega * y];
  let x = [1, 0]; let t = 0; const ups = []; const peaks = [];
  let prev = x;
  while (ups.length < 6 && t < 400) {
    const nx = stepRK4(f, t, x, dt);
    if (x[0] < 0 && nx[0] >= 0) ups.push(t + (dt * -x[0]) / (nx[0] - x[0]));
    if (x[1] > 0 && nx[1] <= 0) { const u = x[1] / (x[1] - nx[1]); peaks.push({ t: t + u * dt, v: x[0] + (nx[0] - x[0]) * u }); }
    prev = x; x = nx; t += dt;
  }
  void prev;
  const period = (ups.at(-1) - ups[0]) / (ups.length - 1);
  const p0 = peaks[0]; const p4 = peaks[Math.min(4, peaks.length - 1)];
  const rate = Math.log(p0.v / p4.v) / (p4.t - p0.t);
  return { period, half: Math.LN2 / rate };
}

export const PROOFS = Object.freeze({
  'rf11.pendulums': P('damped swings measured, not assumed: for 20 seeded underdamped oscillators (seed 111, ω in [0.5, 2], ζ in [0.02, 0.4]) the mean gap between upward zero crossings of an RK4 run equals the period 2π/(ω√(1 − ζ²)) to 1e−3 relative, and the half-life read from the ratio of its first and fifth maxima equals ln 2/(ζω) to 1e−3 relative (20 cases)', () => {
    const r = rng(111);
    return run(Array.from({ length: 20 }, (_, i) => {
      const omega = 0.5 + 1.5 * r(); const zeta = 0.02 + 0.38 * r(); const o = oscillator(omega, zeta); const m = measureSwing(omega, zeta);
      return [Math.abs(m.period - o.period) < 1e-3 * o.period && Math.abs(m.half - o.halfLife) < 1e-3 * o.halfLife, `${i}: ω ${omega.toFixed(3)} ζ ${zeta.toFixed(3)}: period ${m.period.toFixed(4)}/${o.period.toFixed(4)}, half ${m.half.toFixed(4)}/${o.halfLife.toFixed(4)}`];
    }));
  }),
  'rf11.metronome': P('van der Pol\'s cycle is an isolated attracting orbit: for μ = 0.25, 0.5, …, 5 (20 values) the late returns to the section x = 0 repeat to 1e−6 (the orbit closes), and runs started inside (x = 0.5) and outside (x = 4) reach the same amplitude to 1e−3 (20 cases)', () => {
    const mus = Array.from({ length: 20 }, (_, k) => 0.25 * (k + 1));
    return run(mus.map((mu) => {
      const a = vanDerPol(mu, { dt: 0.005, T: 150, from: 100 }); const b = vanDerPol(mu, { x0: [4, 0], dt: 0.005, T: 150, from: 100 });
      const close = a.returns.length >= 2 && Math.abs(a.returns.at(-1) - a.returns.at(-2)) < 1e-6;
      return [close && Math.abs(a.amplitude - b.amplitude) < 1e-3, `μ ${mu}: returns ${a.returns.slice(-2).map((v) => v.toFixed(7)).join(', ')}, amplitudes ${a.amplitude.toFixed(4)} and ${b.amplitude.toFixed(4)}`];
    }));
  }),
  'rf11.kettle': P('the Hopf onset simulated: for 20 values of μ from 0.01 to 1 the late radius of an RK4 run of the Cartesian normal form equals √μ to 1e−4; and for the Brusselator (a = 1) at b = 1.0, 1.1, …, 3.0 except 2.0 itself (20 values) the run dies (late half-amplitude below 1e−3, shrinking) exactly when b − 1 − a² < 0 and keeps a steady cycle (above 0.05, steady to 1%) when it is positive (40 cases)', () => {
    const mus = Array.from({ length: 20 }, (_, k) => 0.01 + (0.99 * k) / 19);
    const hopf = mus.map((mu) => { const r = hopfRun(mu, { r0: 0.05, T: 1000, dt: 0.05 }); return [Math.abs(r - hopfNormal(mu)) < 1e-4, `μ ${mu.toFixed(3)}: radius ${r.toFixed(6)}, √μ ${hopfNormal(mu).toFixed(6)}`]; });
    const bs = Array.from({ length: 21 }, (_, k) => Math.round((1 + 0.1 * k) * 10) / 10).filter((b) => b !== 2);
    const brus = bs.map((b) => { const s = brusselator(1, b, { dt: 0.01 }); const live = b - 1 - 1 > 0; const ok = live ? s.amplitude > 0.05 && Math.abs(s.trend - 1) < 0.01 : s.amplitude < 1e-3 && s.trend < 1; return [ok, `b ${b}: amplitude ${s.amplitude.toExponential(3)}, trend ${s.trend.toFixed(4)}`]; });
    return run([...hopf, ...brus]);
  }),
  'rf11d1.bonfires': P('May-Leonard\'s interior point tested by a run: for 20 seeded (α, β) (seed 112, each in [0.3, 1.7], α + β never within 0.15 of 2) a run started 0.002 from the interior within the plane x₁ + x₂ + x₃ = 3c moves away by t = 150 exactly when the complex pair\'s real part from the circulant is positive, and closes in when it is negative (20 cases)', () => {
    const r = rng(112); const cases = [];
    while (cases.length < 20) {
      const al = 0.3 + 1.4 * r(); const be = 0.3 + 1.4 * r(); if (Math.abs(al + be - 2) < 0.15) continue;
      const e = mayLeonardEig(al, be); const c = e.interior; const up = e.values[1].re > 0;
      const f = (_t, x) => [0, 1, 2].map((i) => x[i] * (1 - x[i] - al * x[(i + 1) % 3] - be * x[(i + 2) % 3]));
      let x = [c + 0.002, c - 0.001, c - 0.001]; for (let s = 0; s < 15000; s += 1) x = stepRK4(f, s * 0.01, x, 0.01);
      const d = Math.hypot(x[0] - c, x[1] - c, x[2] - c); const d0 = Math.hypot(0.002, 0.001, 0.001);
      cases.push([up ? d > 2 * d0 : d < d0 / 2, `α ${al.toFixed(3)} β ${be.toFixed(3)}: re ${e.values[1].re.toFixed(4)}, distance ${d.toExponential(3)}`]);
    }
    return run(cases);
  }),
  'rf11d2.plank': P('locking or drifting by RK4 of φ′ = Δω − 2K sin φ: for 20 seeded pairs (seed 113, K in [0.3, 1.5], Δω/2K in [0.2, 0.9] or [1.1, 2.0], ten each) a locked prediction must keep φ within one turn and end at arcsin(Δω/2K) to 1e−6, a drifting one must slip with a mean interval equal to 2π/√(Δω² − 4K²) to 1e−3 relative (20 cases)', () => {
    const r = rng(113);
    return run(Array.from({ length: 20 }, (_, i) => {
      const K = 0.3 + 1.2 * r(); const q = i % 2 ? 1.1 + 0.9 * r() : 0.2 + 0.7 * r(); const dw = 2 * K * q;
      const lp = lockPhase(dw, K); const dp = driftPeriod(dw, K); const T = lp === null ? 8 * dp : 60;
      const R = phaseRun(dw, K, { phi0: 0, T, dt: 0.001, every: 1000 });
      if (lp !== null) return [R.slips.length === 0 && Math.abs(R.end - lp) < 1e-6, `${i}: locks at ${lp.toFixed(6)}, run ends ${R.end.toFixed(6)}, slips ${R.slips.length}`];
      const gap = (R.slips.at(-1) - R.slips[0]) / (R.slips.length - 1);
      return [R.slips.length >= 5 && Math.abs(gap - dp) < 1e-3 * dp, `${i}: drift ${dp.toFixed(4)}, measured ${gap.toFixed(4)}`];
    }));
  }),
  'rf11d2.fireflies': P('a crowd falls into step only above the threshold: 20 crowds of 100 oscillators with Lorentzian frequencies of half-width 0.5 (Kc = 1), seeded start phases (seed 114); ten at K = 0.5 keep a late order parameter below 0.2, ten at K = 3 settle within 0.04 of Kuramoto\'s √(1 − Kc/K) = 0.816 (20 cases)', () => {
    const r = rng(114); const om = lorentzQuantiles(100, 0.5);
    return run(Array.from({ length: 20 }, (_, i) => {
      const K = i < 10 ? 0.5 : 3; const th = om.map(() => 2 * Math.PI * r());
      const k = kuramoto(om, K, th, { dt: 0.05, T: 100, every: 10 }); const late = k.rs.slice(-60); const m = late.reduce((a, s) => a + s.r, 0) / late.length;
      return [K < 1 ? m < 0.2 : Math.abs(m - Math.sqrt(1 - 1 / K)) < 0.04, `${i}: K ${K}, late r ${m.toFixed(4)}`];
    }));
  }),
});
