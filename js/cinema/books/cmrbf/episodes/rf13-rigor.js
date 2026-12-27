/**
 * Station rf13 (book cmrbf): the proofs its films and dives rest on. Every case could fail: closed forms are compared with RK4
 * runs written here; the finite-sites law is checked against a seeded count of sites filling and emptying one by one; recurrent
 * runs are classified by outcome against the sign of g(xᵢ) − g(xₖ); the stability the Jacobian predicts for equal storage is
 * confirmed by unequal pushes; the market's zero profit is checked in simulated markets; and symmetric competition is shown
 * never to raise its energy while May-Leonard's asymmetric circle never settles. One file for the station, so the film and its
 * dive carry every proof the palette names.
 */
import { stepRK4 } from '../../../../core/cmrbf/ode.js';
import { rng, feedField, equalStability, pushedReturn } from '../../../../core/cmrbf/rf13-film.js';
import { noiseSaturation, zeroProfit } from '../../../../core/cmrbf/competition.js';
import { recurrent, sigmoid, SIGNALS, abcMarket, mayLeonard } from '../../../../core/cmrb/signal.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** RK4 of x' = g(x) from x0 to T with step dt (written here, independent of the cores' integrators). */
export function rk(g, x0, dt, T) { let x = x0.slice(); for (let t = 0; t < T - 1e-12; t += dt) x = stepRK4((_, y) => g(y), t, x, dt); return x; }
/** A crowd of N sites, each free one filled with chance I·dt and each filled one emptied with chance A·dt per tick (seeded). */
export function seatCount(N, A, I, T, seed, dt = 0.01) {
  const r = rng(seed); const full = new Uint8Array(N); let sum = 0; let n = 0; const steps = Math.round(T / dt);
  for (let s = 0; s < steps; s += 1) {
    let k = 0;
    for (let i = 0; i < N; i += 1) { const u = r(); if (full[i]) { if (u < A * dt) full[i] = 0; } else if (u < I * dt) full[i] = 1; k += full[i]; }
    if (s >= steps / 2) { sum += k / N; n += 1; }
  }
  return sum / n;
}

export const PROOFS = Object.freeze({
  'rf13.brim': P('one bounded cell measured: for 20 seeded (A, B, I) (seed 1301; A in [0.2, 2], B in [0.5, 2], I in [0.1, 50]) an RK4 run of x′ = −Ax + (B − x)I from rest equals BI/(A + I) to 1e−9, and doubling the input multiplies the level by a factor strictly between 1 and 2 that shrinks when I is ten times larger (20 cases)', () => {
    const r = rng(1301);
    return run(Array.from({ length: 20 }, (_, c) => {
      const A = 0.2 + 1.8 * r(); const B = 0.5 + 1.5 * r(); const I = 0.1 + 50 * r() ** 2;
      const x = rk((y) => [-A * y[0] + (B - y[0]) * I], [0], 0.002, 40 / (A + I) + 1)[0];
      const u = (J) => noiseSaturation([J], { A, B }).uncoupled[0];
      const ratio = u(2 * I) / u(I); const ratio10 = u(20 * I) / u(10 * I);
      return [Math.abs(x - u(I)) < 1e-9 && ratio > 1 && ratio < 2 && ratio10 < ratio, `case ${c}: run ${x}, closed ${u(I)}, ratios ${ratio}, ${ratio10}`];
    }));
  }),
  'rf13.tray-seats': P('the finite-sites law counted, not assumed: for 20 seeded (A, I) (seed 1302; both in [0.5, 3]) a crowd of 1000 sites, each free site filled with chance I·dt and each filled one emptied with chance A·dt per tick (dt = 0.01), holds on average (second half of 8/(A + I) time units) the fraction I/(A + I) of the rest state x = BI/(A + I) with B = 1, to 0.03 (20 cases)', () => {
    const r = rng(1302);
    return run(Array.from({ length: 20 }, (_, c) => {
      const A = 0.5 + 2.5 * r(); const I = 0.5 + 2.5 * r(); const got = seatCount(1000, A, I, 16 / (A + I), 1400 + c);
      return [Math.abs(got - I / (A + I)) < 0.03, `case ${c}: A ${A.toFixed(3)}, I ${I.toFixed(3)}: counted ${got.toFixed(4)}, law ${(I / (A + I)).toFixed(4)}`];
    }));
  }),
  'rf13.tray': P('the feedforward equilibrium against RK4: for 20 seeded input vectors (seed 1313; n = 3 … 6 cells, inputs in [0, 5], A in [0.1, 1.1], B in [0.5, 1.5]) an RK4 run from rest of the shunting field reaches xᵢ = BIᵢ/(A + I) for every cell to 1e−9, its total stays below B, and its shares equal the input shares θᵢ to 1e−9 (20 cases)', () => {
    const r = rng(1313);
    return run(Array.from({ length: 20 }, (_, c) => {
      const n = 3 + (c % 4); const I = Array.from({ length: n }, () => 5 * r()); const A = 0.1 + r(); const B = 0.5 + r();
      const tot = I.reduce((a, b) => a + b, 0); const x = rk(feedField(I, { A, B }), Array(n).fill(0), 0.01, Math.ceil(40 / (A + tot)) + 1);
      const eq = noiseSaturation(I, { A, B }).shunting; const sx = x.reduce((a, b) => a + b, 0);
      const worst = Math.max(...x.map((v, i) => Math.abs(v - eq.x[i]))); const shares = Math.max(...x.map((v, i) => Math.abs(v / sx - I[i] / tot)));
      return [worst < 1e-9 && sx < B && shares < 1e-9, `vector ${c}: worst ${worst.toExponential(2)}, total ${sx}, shares ${shares.toExponential(2)}`];
    }));
  }),
  'rf13.valves': P('the signal function decides, run by run: 3 signals × 7 seeded starts of five cells in [0.05, 0.30] (seed 77, no two within 0.01), A = 0.1, B = 1, T = 400: with f = w (g constant) the final shares equal the starting shares to 1e−3; with f = √w (g falling) all five end equal to 1e−3; with f = w² (g rising) the largest start alone survives at 0.887 and every other cell is below 1e−3 (21 cases)', () => {
    const r = rng(77); const p = { A: 0.1, B: 1, dt: 0.05, T: 400 }; const cases = [];
    for (let s = 0; s < 7; s += 1) {
      let x0;
      do { x0 = Array.from({ length: 5 }, () => 0.05 + 0.25 * r()); } while (Math.min(...x0.flatMap((a, i) => x0.slice(i + 1).map((b) => Math.abs(a - b)))) < 0.01);
      const tot = x0.reduce((a, b) => a + b, 0); const top = x0.indexOf(Math.max(...x0));
      const lin = recurrent(x0, SIGNALS.linear, p); cases.push([lin.ratios.every((q, i) => Math.abs(q - x0[i] / tot) < 1e-3), `start ${s} linear: ${lin.ratios}`]);
      const slow = recurrent(x0, SIGNALS.slower, p).x; cases.push([slow.every((v) => Math.abs(v - slow[0]) < 1e-3), `start ${s} slower: ${slow}`]);
      const fast = recurrent(x0, SIGNALS.faster, p).x; cases.push([fast.every((v, i) => (i === top ? Math.abs(v - 0.8873) < 1e-3 : v < 1e-3)), `start ${s} faster: ${fast}`]);
    }
    return run(cases);
  }),
  'rf13.threshold': P('quenching levels tested on the network: for m = 1 … 4 equal survivors and K = 0.1, 0.2, 0.3, 0.5, 1.0 (A = 0.1, B = 1), where (A + m)x² − Bx + AK² = 0 has roots, the sign of the Jacobian\'s largest eigenvalue at the stored level must predict the run: pushed unequally by up to 5% it returns within 1e−4 when the sign is negative and leaves by more than 0.05 when positive; where it has none, m cells started at 0.9/m all drain below 1e−3 (20 cases)', () => {
    const p = { A: 0.1, B: 1, dt: 0.05, T: 400 }; const cases = [];
    for (const m of [1, 2, 3, 4]) for (const K of [0.1, 0.2, 0.3, 0.5, 1.0]) {
      const e = equalStability(m, K, p);
      if (!e) { const end = recurrent(Array(m).fill(0.9 / m), sigmoid(K), p).x; cases.push([Math.max(...end) < 1e-3, `m ${m} K ${K}: no storage, ends ${end}`]); continue; }
      const d = pushedReturn(m, K, p).dev; const stable = e.top < 0;
      cases.push([stable ? d < 1e-4 : d > 0.05, `m ${m} K ${K}: eigenvalue ${e.top.toFixed(3)}, pushed ends ${d.toExponential(2)} away`]);
    }
    return run(cases);
  }),
  'rf13d1.stalls': P('zero profit in simulated markets: for 20 seeded markets of four stalls (seed 2013; costs in [0.5, 3.5], slope in [0.3, 1.3], demand 4; markets with a stall within 0.1 of the break-even price skipped, as it settles too slowly), an RK4 run of xᵢ′ = xᵢ(P − cᵢ − s xᵢ) to T = 400 ends where zeroProfit says to 1e−5, and every stall left standing earns zero margin to 1e−5 (20 cases)', () => {
    const r = rng(2013); const cases = [];
    while (cases.length < 20) {
      const base = Array.from({ length: 4 }, () => 0.5 + 3 * r()); const market = { base, slope: 0.3 + r(), demand: 4 }; const z = zeroProfit(market);
      if (base.some((c) => Math.abs(c - z.price) < 0.1)) continue;
      const sim = abcMarket({ ...market, x0: [0.5, 0.5, 0.5, 0.5], dt: 0.01, T: 400 });
      const at = Math.max(...sim.x.map((v, i) => Math.abs(v - z.x[i]))); const margin = Math.max(0, ...sim.x.map((v, i) => (v > 0 ? Math.abs(sim.price - base[i] - market.slope * v) : 0)));
      cases.push([at < 1e-5 && margin < 1e-5, `market ${cases.length}: off by ${at.toExponential(2)}, margin ${margin.toExponential(2)}`]);
    }
    return run(cases);
  }),
  'rf13d1.fires': P('the guarantee and its limit: for 10 seeded symmetric competitions of three species (seed 2014; xᵢ′ = xᵢ(1 − Σₖcᵢₖxₖ), cᵢᵢ = 1, cᵢₖ = cₖᵢ in [0.2, 1.8]) the energy −Σxᵢ + ½Σcᵢₖxᵢxₖ never rises along an RK4 run (to 1e−12) and the run ends at rest (|x′| < 1e−5 by t = 1500); for 10 seeded May-Leonard circles (α in [0.5, 0.9], β = 2.3 − α, so α ≠ β and α + β > 2) the run never settles: by t = 600 the species holding more than half has changed at least three times (a settled run keeps one leader, or none) (20 cases)', () => {
    const r = rng(2014); const cases = [];
    for (let c = 0; c < 10; c += 1) {
      const a = 0.2 + 1.6 * r(); const b = 0.2 + 1.6 * r(); const d = 0.2 + 1.6 * r(); const C = [[1, a, b], [a, 1, d], [b, d, 1]];
      const g = (x) => x.map((v, i) => v * (1 - C[i].reduce((s, w, k) => s + w * x[k], 0)));
      const E = (x) => -x.reduce((s, v) => s + v, 0) + 0.5 * x.reduce((s, v, i) => s + v * C[i].reduce((t, w, k) => t + w * x[k], 0), 0);
      let x = [0.3 + 0.2 * r(), 0.3 + 0.2 * r(), 0.3 + 0.2 * r()]; let e = E(x); let rose = false;
      for (let t = 0; t < 1500; t += 0.02) { x = stepRK4((_, y) => g(y), t, x, 0.02); const e2 = E(x); if (e2 > e + 1e-12) rose = true; e = e2; }
      const still = Math.max(...g(x).map(Math.abs));
      cases.push([!rose && still < 1e-5, `symmetric ${c}: rose ${rose}, |x′| ${still.toExponential(2)}`]);
    }
    for (let c = 0; c < 10; c += 1) {
      const alpha = 0.5 + 0.4 * r(); const beta = 2.3 - alpha; const ml = mayLeonard({ alpha, beta, x0: [0.5, 0.3, 0.2], dt: 0.01, T: 600 });
      const { frames, times, n } = ml; let lead = -1; let switches = 0;
      for (let k = 0; k < times.length; k += 1) { let top = 0; for (let i = 1; i < n; i += 1) if (frames[k * n + i] > frames[k * n + top]) top = i; if (frames[k * n + top] > 0.5 && top !== lead) { if (lead >= 0) switches += 1; lead = top; } }
      cases.push([switches >= 3, `May-Leonard ${c}: α ${alpha.toFixed(3)}, β ${beta.toFixed(3)}, the leader changed ${switches} times`]);
    }
    return run(cases);
  }),
});
