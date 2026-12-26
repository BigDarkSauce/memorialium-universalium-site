/**
 * Station c21 (book cmrb): the proofs of its casts, for the film and its five dives (docs/rebuild/cinema/02-MATTER.md, "the rigor
 * of a metaphor"). Each runs the js/core/cmrb functions the films draw with (grid, c21-space, art, learn, motor, shunting, signal)
 * over twenty or more cases that could fail: two independent computations that must agree (a lattice formula against a brute-force
 * search, a closed form against RK4, an LCM against a centimetre-by-centimetre count), or a direction the film shows checked at
 * every point of a stated grid, with a negative control where a property could hold trivially.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import {
  coincidence, hexSpacing, hexLattice, squareLattice, onStripe, coactivationEnergy, runCoincidences, gcd, lcm, placePeriod,
  randomWalk, ringPhase, gridMap, gridScore, inactivation, spectralStep, ltmEquilibrium, cellWindow, precessionTime, goApproach,
  routeMoves, pathIntegrate, reactiveDV,
} from '../../../../core/cmrb/grid.js';
import { tripleCount, pairCount, firstJoint, vote, homeVector } from '../../../../core/cmrb/c21-space.js';
import { art1, and, size } from '../../../../core/cmrb/art.js';
import { gsd } from '../../../../core/cmrb/learn.js';
import { populationVector, cosineRates } from '../../../../core/cmrb/motor.js';
import { rk4 } from '../../../../core/cmrb/signal.js';

const RAD = Math.PI / 180;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const frac = (x) => x - Math.floor(x);
const circ = (a, b) => { const d = Math.abs(frac(a) - frac(b)); return Math.min(d, 1 - d); };
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const route = (seed, n) => { const u = lcg(seed); return Array.from({ length: n }, () => [Math.round(200 * u() - 100), Math.round(200 * u() - 100)]); };
/**
 * A route's cord checked two ways: grid.routeMoves then grid.pathIntegrate must give back every point, and the independent
 * dead-reckoner c21-space.homeVector, fed the same (turn, run) pairs, must be as far from the start as each point after each run
 * and point home along the true bearing at the end. Returns true or a failure message.
 */
function cordChecks(pts) {
  const mv = routeMoves(pts); const back = pathIntegrate(pts[0], 0, mv);
  for (let i = 0; i < pts.length; i += 1) if (Math.hypot(back[i][0] - pts[i][0], back[i][1] - pts[i][1]) > 1e-9) return `point ${i} not retraced`;
  const hv = homeVector(mv.map((m) => [m.a, m.d]));
  for (let i = 0; i < mv.length; i += 1) {
    const want = Math.hypot(pts[i + 1][0] - pts[0][0], pts[i + 1][1] - pts[0][1]);
    if (!near(hv.away[i], want, 1e-9)) return `run ${i}: the dead-reckoner is ${hv.away[i]} from the start, the route ${want}`;
  }
  const last = pts.at(-1); const bearing = Math.atan2(pts[0][1] - last[1], pts[0][0] - last[0]) / RAD;
  return circ(hv.bearing / 360, bearing / 360) * 360 <= 1e-9 || `home bearing ${hv.bearing} against ${bearing}`;
}

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c21 -------------------------------------------------
  'c21.honeycomb': P('The honeycomb is the meeting place of three stripe families: for 20 boxes (stripe spacing 10, 15, 20, 25, 35 cm; side 60, 100, 140, 200 cm) every point of the lattice formula (k·s, (2n − k)·s/√3) lies on a firing line of the 0°, 60° and 120° families, the formula finds exactly the points a brute-force search over all 0°/60° line crossings that also lie on a 120° line finds, the nearest neighbours are 2s/√3 apart, and (a negative control) the square lattice of the same box has points off the 60° family.',
    () => every(grid([10, 15, 20, 25, 35], [60, 100, 140, 200]), ([s, L]) => {
      const pts = hexLattice(s, L);
      for (const [x, y] of pts) if (![0, 60, 120].every((d) => onStripe(x, y, d, s, 1e-7))) return `(${x}, ${y}) is off a family at s ${s}`;
      const brute = tripleCount(60, s, L).count;
      if (brute !== pts.length) return `formula ${pts.length} against search ${brute} at s ${s}, L ${L}`;
      let dmin = Infinity; for (let i = 0; i < pts.length; i += 1) for (let j = i + 1; j < pts.length; j += 1) dmin = Math.min(dmin, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
      if (!near(dmin, hexSpacing(s), 1e-9)) return `nearest ${dmin} against 2s/√3 ${hexSpacing(s)}`;
      return squareLattice(s, L).some(([x, y]) => !onStripe(x, y, 60, s, 1e-7)) || 'every square point on the 60° family';
    })),
  'c21.ring-track': P('The bead\'s phase is the distance walked along its direction, divided by l, modulo 1: for 24 rings (six seeded random walks of 400 steps; directions 0°, 60°, 135°, 250°; periods 20 and 33 cm) the integrated ring phase (grid.ringPhase, dφ/dt = v cos(h − θ)/l) equals the projected displacement of the walk\'s own positions over l, modulo 1, at every step (to 1e-9); and a straight walk perpendicular to the ring leaves its bead where it was while a walk along it laps distance/l times.',
    () => every(grid([1, 2, 3, 4, 5, 6], [0, 60, 135, 250]), ([seed, th]) => {
      const l = seed % 2 ? 33 : 20; const w = randomWalk({ steps: 400, dt: 0.05, seed });
      const r = ringPhase(w, { thetaDeg: th, l });
      for (let k = 0; k <= 400; k += 1) {
        const want = (w.x[k] * Math.cos(th * RAD) + w.y[k] * Math.sin(th * RAD)) / l;
        if (circ(r.series[k], want) > 1e-9) return `step ${k}: ring ${r.series[k]} against projection ${frac(want)}`;
      }
      const n = 80; const perp = { v: new Float64Array(n).fill(20), h: new Float64Array(n).fill(th + 90), dt: 0.05 };
      if (Math.abs(ringPhase(perp, { thetaDeg: th, l }).unwrapped) > 1e-9) return 'a perpendicular walk moved the bead';
      const along = { v: new Float64Array(n).fill(20), h: new Float64Array(n).fill(th), dt: 0.05 };
      return near(ringPhase(along, { thetaDeg: th, l }).unwrapped, (20 * n * 0.05) / l, 1e-9) || 'a walk along the ring did not lap distance/l';
    })),
  'c21.crossed-fences': P('Fences meet where cos θ = n/m, every m-th picket: for all 21 reduced fractions n/m with m ≤ 8, walking along fence A at the angle grid.coincidence gives, picket k (k = 1..3m) lies on a line of fence B (the line equation itself, grid.onStripe) exactly when k is a multiple of the period grid.coincidence reports, the first meeting is that period, and the same walk at the angle turned by 0.5° (a negative control) meets nothing in 3m pickets; a further control at 50° (irrational cosine) finds no exact meeting in 200 pickets.',
    () => {
      const pairs = []; for (let m = 2; m <= 8; m += 1) for (let n = 1; n < m; n += 1) if (gcd(n, m) === 1) pairs.push([n, m]);
      const cases = pairs.map(([n, m]) => () => {
        const c = coincidence(n, m); const hits = []; const off = [];
        for (let k = 1; k <= 3 * m; k += 1) { if (onStripe(k, 0, c.thetaDeg, 1, 1e-9)) hits.push(k); if (onStripe(k, 0, c.thetaDeg + 0.5, 1, 1e-9)) off.push(k); }
        if (hits[0] !== c.every) return `n/m = ${n}/${m}: first meeting ${hits[0]} against period ${c.every}`;
        for (let k = 1; k <= 3 * m; k += 1) if (hits.includes(k) !== (k % c.every === 0)) return `picket ${k} at n/m = ${n}/${m}`;
        return off.length === 0 || `n/m = ${n}/${m}: the turned angle met at ${off}`;
      });
      cases.push(() => { for (let k = 1; k <= 200; k += 1) if (onStripe(k, 0, 50, 1, 1e-9)) return `picket ${k} met at 50°`; return true; });
      return every(cases, (f) => f());
    }),
  'c21.cogs': P('Cog marks meet first at the least common multiple: for 24 sets of two or three scales (some coprime, some sharing factors), the first whole centimetre where every cog has finished whole turns, counted one centimetre at a time (c21-space.firstJoint), equals grid.lcm, and the LCM equals the product exactly when the scales are pairwise coprime.',
    () => every([[41, 53, 59], [40, 50, 60], [20, 35], [3, 5, 7], [6, 10, 15], [11, 13], [12, 18], [7, 11, 13], [9, 12, 16], [23, 29], [21, 22, 25], [8, 9], [14, 21, 35], [17, 19, 23], [30, 42], [5, 25, 125], [31, 37], [16, 24, 36], [13, 26, 39], [19, 29, 31], [27, 64], [33, 44, 55], [37, 41, 43], [10, 14, 22]], (sc) => {
      const L = lcm(...sc); const J = firstJoint(sc, 1e6);
      if (J !== L) return `${sc}: count ${J} against lcm ${L}`;
      const co = sc.every((a, i) => sc.every((b, j) => i >= j || gcd(a, b) === 1));
      return (placePeriod(sc).coprime === co) || `${sc}: coprime flag wrong`;
    })),
  'c21.surveyor': P('The surveyor\'s check is the ART vigilance test: for 24 runs (seeded lists of four stake patterns of 12 stakes; vigilance 0.5, 0.7, 0.9; every run holds at least one join or rejection, checked) our own copy of the plans, rebuilt from the inputs, shows every visit that joins a plan matching it at |I ∧ w|/|I| ≥ ρ, every plan it rejected on the way matching below ρ (recomputed from our copy, not read from the trace), a plan after resonance exactly I ∧ w (a stray stake never enters, a plan only loses stakes), and our worked visits resonate (A2, A3) or open a new plan (B1).',
    () => {
      const runs = grid([1, 2, 3, 4, 5, 6, 7, 8], [0.5, 0.7, 0.9]).map(([seed, rho]) => () => {
        const u = lcg(seed * 31 + 7);
        const list = Array.from({ length: 4 }, (_, j) => ({ id: `v${j}`, v: Array.from({ length: 12 }, (_, i) => (u() < 0.45 || i === j ? 1 : 0)) }));
        const run = art1(list, { rho }); const W = []; let tested = 0;
        for (const [j, st] of run.trace.entries()) {
          const I = list[j].v;
          for (const rs of st.resets) {
            const m = size(and(I, W[rs.j])) / size(I); tested += 1;
            if (!(m < rho)) return `seed ${seed}: plan ${rs.j} was rejected at match ${m} ≥ ${rho}`;
          }
          if (st.isNew) { W.push(I.slice()); continue; }
          const prev = W[st.chosen]; const X = and(I, prev); tested += 1;
          if (!(size(X) / size(I) >= rho - 1e-12)) return `seed ${seed}: joined at match below ρ`;
          if (X.some((v, i) => v !== st.w[i])) return `seed ${seed}: plan is not I ∧ w`;
          if (st.w.some((v, i) => v > prev[i])) return `seed ${seed}: the plan gained a stake`;
          W[st.chosen] = st.w.slice();
        }
        return tested > 0 || `seed ${seed}, ρ ${rho}: nothing joined or was rejected (a vacuous run)`;
      });
      runs.push(() => {
        const S = { A1: [1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0], A2: [1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0], A3: [1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0], B1: [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1] };
        const t = art1(['A1', 'A2', 'A3', 'B1'].map((id) => ({ id, v: S[id] })), { rho: 0.7 }).trace;
        return (t[1].chosen === 0 && t[2].chosen === 0 && t[3].isNew) || 'worked visits';
      });
      return every(runs, (f) => f());
    }),

  // ------------------------------------------------------------- dive c21d1 -----------------------------------------------
  'c21d1.visual-path': P('A knotted cord of turns and runs carries the whole route: for 24 seeded routes of 3 to 8 points, the turns and runs SOVEREIGN would store (grid.routeMoves) integrate back (grid.pathIntegrate) to every point of the route within 1e-9 cm, and an independent dead-reckoner (c21-space.homeVector) fed the same cord is, after each run, exactly as far from the start as the route\'s point (1e-9 cm) and at the end points home along the true bearing (1e-9°); a negative control: reading the turns as absolute headings misses our maze\'s last corner by more than 1 cm.',
    () => every([...grid([1, 2, 3, 4, 5, 6], [3, 4, 6, 8]).map(([seed, n]) => route(seed * 13 + n, n)), null], (raw) => {
      if (raw === null) {
        const maze = [[0, 0], [100, 0], [100, 100], [0, 100]]; const pts = [[0, 0]];
        for (const { a, d } of routeMoves(maze)) { const [x, y] = pts.at(-1); pts.push([x + d * Math.cos(a * RAD), y + d * Math.sin(a * RAD)]); }
        return Math.hypot(pts[3][0], pts[3][1] - 100) > 1 || 'absolute headings still reached the corner (the check cannot tell)';
      }
      const pts = raw.filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      return cordChecks(pts);
    })),
  'c21d1.looking-reaching': P('The reel stops at the target, faster with a stronger throttle: for 24 cases (targets 4 to 12 from 0; GO = g·t^p with g 1 or 2, p 0 or 1) the closed form P(t) = T − (T − P0)·e^(−∫G) (grid.goApproach) matches an RK4 run of dP/dt = G(t)·(T − P) at t = 1, 2, 3 (to 1e-6), approaches T monotonically without passing it, and a larger g is nearer the target at every t.',
    () => every(grid([4, 7, 10, 12], [1, 2], [0, 1]).concat(grid([5, 9], [1, 2], [0, 1])), ([T, g, p]) => {
      // RK4 of the non-autonomous law dP/dt = g·t^p·(T − P), time carried by the step count
      const run = []; const dt = 1e-3; const f = (tq, x) => g * tq ** p * (T - x); let P = 0; let k = 0;
      for (const tt of [1, 2, 3]) {
        for (; k < Math.round(tt / dt); k += 1) {
          const tc = k * dt; const k1 = f(tc, P); const k2 = f(tc + dt / 2, P + (dt * k1) / 2); const k3 = f(tc + dt / 2, P + (dt * k2) / 2); const k4 = f(tc + dt, P + dt * k3);
          P += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        }
        run.push(P);
      }
      const cf = [1, 2, 3].map((tt) => goApproach([T], [0], { g, p }, tt)[0]);
      for (let k = 0; k < 3; k += 1) if (!near(cf[k], run[k], 1e-6)) return `T ${T}, g ${g}, p ${p}, t ${k + 1}: ${cf[k]} against RK4 ${run[k]}`;
      if (!(cf[0] < cf[1] && cf[1] < cf[2] && cf[2] < T)) return 'not monotone toward T';
      const strong = [1, 2, 3].map((tt) => goApproach([T], [0], { g: g + 1, p }, tt)[0]);
      return strong.every((v, k) => v > cf[k]) || 'a stronger throttle was not nearer';
    })),
  'c21d1.grid-place': P('The winning mould takes the shape of what pressed it, and keeps its total: for 24 cases (six input patterns that sum to 1, four learning times) the instar weights z(t) = x + (z0 − x)·e^(−εt) (learn.gsd) match an RK4 run of dz/dt = ε(x − z) to 1e-6, every weight moves toward its input and never past it, and the weights keep summing to 1 (normalised) at every time.',
    () => every(grid([[0.1, 0.6, 0.2, 0.1], [0.4, 0.3, 0.2, 0.1], [0.25, 0.25, 0.25, 0.25], [0.7, 0.1, 0.1, 0.1], [0.05, 0.05, 0.45, 0.45], [0, 0.5, 0, 0.5]], [0.5, 1, 2, 4]), ([x, t]) => {
      const z0 = [0.25, 0.25, 0.25, 0.25];
      const cf = z0.map((z, i) => gsd(z, x[i], 1, 1, t));
      const num = rk4((z, o) => { for (let i = 0; i < 4; i += 1) o[i] = x[i] - z[i]; }, z0, 1e-3, Math.round(t / 1e-3));
      if (!cf.every((v, i) => near(v, num[i], 1e-6))) return `t ${t}: closed form against RK4`;
      if (!cf.every((v, i) => (z0[i] <= x[i] ? v >= z0[i] - 1e-12 && v <= x[i] + 1e-12 : v <= z0[i] + 1e-12 && v >= x[i] - 1e-12))) return 'a weight overshot its input';
      return near(cf.reduce((a, b) => a + b, 0), 1, 1e-12) || 'the total weight changed';
    })),

  // ------------------------------------------------------------- dive c21d2 -----------------------------------------------
  'c21d2.gridsmap-hexagonal': P('Three families 60° apart make a hexagonal map, 45° apart do not: for 20 maps (stripe spacing 15, 20, 25, 30 cm; phases 0, 0.2, 0.4, 0.6, 0.8 of a period) the rotational gridness of the coincidence map of the 0/60/120° families (grid.gridScore) is above 1, while the 0/45/90° map of the same spacing and phase scores below 0.',
    () => every(grid([15, 20, 25, 30], [0, 0.2, 0.4, 0.6, 0.8]), ([s, phase]) => {
      const ring = { rIn: (0.5 * hexSpacing(s) * 30) / 100, rOut: (1.45 * hexSpacing(s) * 30) / 100 };
      const h = gridScore(gridMap({ n: 30, L: 100, s, dirs: [0, 60, 120], phase }), ring).score;
      const q = gridScore(gridMap({ n: 30, L: 100, s, dirs: [0, 45, 90], phase }), ring).score;
      return (h > 1 && q < 0) || `s ${s}, phase ${phase}: hex ${h}, 45° ${q}`;
    })),
  'c21d2.most-frequent': P('Three-spout cisterns collect more than two-spout ones: for 24 boxes (stripe spacing 10, 15, 20, 25 cm; side 3 to 8 spacings) the lattice counts of grid.coactivationEnergy equal independent counts by line intersection (c21-space: crossings of the 0° family with the 90° family, and 0°/60° crossings that also lie on a 120° line), the energies equal 2 per counted pair and 3 per counted triple, three inputs per triple beat two per pair in every box, and the film\'s box (s = 20, L = 100) gives 50 < 69.',
    () => every(grid([10, 15, 20, 25], [3, 4, 5, 6, 7, 8]), ([s, k]) => {
      const L = s * k; const e = coactivationEnergy(s, L);
      const sq = pairCount(90, s, L); const hx = tripleCount(60, s, L).count;
      if (sq !== e.square) return `square ${e.square} against intersection count ${sq}`;
      if (hx !== e.hex) return `hex ${e.hex} against intersection search ${hx}`;
      if (e.energySquare !== 2 * sq || e.energyHex !== 3 * hx) return `energies ${e.energySquare}, ${e.energyHex} against ${2 * sq}, ${3 * hx}`;
      if (s === 20 && k === 5 && !(2 * sq === 50 && 3 * hx === 69)) return `film box ${2 * sq} < ${3 * hx}`;
      return 3 * hx > 2 * sq || `box ${L}: hex ${3 * hx} ≤ square ${2 * sq}`;
    })),
  'c21d2.straight-run': P('On a straight run a 0/90° pair meets every s and a 0/60/120° triplet every 2s: for 24 runs (spacing 10, 20, 25, 40 cm; length 4 to 9 spacings) the meetings grid.runCoincidences finds are exactly the multiples of s for the pair and of 2s for the triplet.',
    () => every(grid([10, 20, 25, 40], [4, 5, 6, 7, 8, 9]), ([s, k]) => {
      const r = runCoincidences(s, k * s);
      const pair = Array.from({ length: k + 1 }, (_, i) => i * s); const trip = pair.filter((_, i) => i % 2 === 0);
      if (r.pair.length !== pair.length || !r.pair.every((v, i) => near(v, pair[i], 1e-6))) return `pair ${r.pair}`;
      return (r.triplet.length === trip.length && r.triplet.every((v, i) => near(v, trip[i], 1e-6))) || `triplet ${r.triplet}`;
    })),
  'c21d2.grid-cells': P('Grids stretch the place range, stripes alone do not: for 24 sets of stripe periods and grid periods, a place cell fed by periods repeats at their LCM, and adding a period coprime to that LCM multiplies the range by it (lcm(S ∪ {p}) = lcm(S)·p, counted one centimetre at a time), while a period sharing a factor multiplies it by less.',
    () => every(grid([[20, 35], [41, 53], [12, 18], [9, 10], [7, 11], [15, 25]], [13, 17, 6, 5]), ([S, p]) => {
      const a = firstJoint(S, 1e6); const b = firstJoint([...S, p], 1e7);
      if (a !== lcm(...S) || b !== lcm(...S, p)) return `${S} + ${p}: count against lcm`;
      return (gcd(a, p) === 1 ? b === a * p : b < a * p) || `${S} + ${p}: ${b} against ${a}·${p}`;
    })),

  // ------------------------------------------------------------- dive c21d3 -----------------------------------------------
  'c21d3.spectral-windows': P('Slower shutters expose longer stretches: for the ten response rates μ = 1, 0.9, …, 0.1, with and without gated self-excitation (k = 0 and 0.5: 20 cells), the printed STM and MTM laws of Fig. 16.25 (grid.cellWindow, RK4) give a peak that falls and a half-height window that grows strictly as μ falls, and the gated cell\'s window is never shorter than the ungated one.',
    () => every(grid([0, 0.5], [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]), ([k, mu]) => {
      const w = cellWindow({ mu, k, dt: 0.001 });
      if (mu < 1) { const prev = cellWindow({ mu: Math.round((mu + 0.1) * 10) / 10, k, dt: 0.001 }); if (!(w.peak < prev.peak && w.window > prev.window)) return `μ ${mu}, k ${k}: peak ${w.peak} window ${w.window}`; }
      return (k === 0 || w.window >= cellWindow({ mu, k: 0, dt: 0.001 }).window) || `μ ${mu}: gated window shorter`;
    })),
  'c21d3.spectral-laws': P('Each map cell\'s film settles on the pattern it saw, and μ only rescales time: for 20 input patterns the printed LTM law of Fig. 16.25 with its gate open, run by RK4 (grid.spectralStep), settles at the closed form w_i = x_i/Σx (grid.ltmEquilibrium) to 1e-6; and for 4 of them a cell at rate μ = 0.5 integrated with a five times finer step to time 1 sits where a rate-1 cell integrated to time 0.5 sits (two different discretisations, to 1e-7), while the μ = 0.5 cell read at time 0.5 (a negative control) is more than 1e-3 away.',
    () => {
      const u = lcg(99);
      const pats = Array.from({ length: 20 }, () => Array.from({ length: 4 }, () => Math.round(u() * 30) / 10 + (u() < 0.2 ? 0 : 0.1)));
      const cases = pats.map((x, i) => () => {
        let s = { V: [0.6], z: [1], w: [[0.3, 0.3, 0.3, 0.3]] };
        const p = { mu: 1, A: 1, B: 1, C: 0.5, eta: 0.2, gamma: 1, lambda: 1, f: () => 0, g: () => 1 };
        for (let k = 0; k < 3000; k += 1) s = spectralStep(s, x, p, 0.01);
        const eq = ltmEquilibrium(x);
        if (!s.w[0].every((v, j) => near(v, eq[j], 1e-6))) return `pattern ${i}: ${s.w[0]} against ${eq}`;
        if (i >= 4) return true;
        const base = { A: 1, B: 1, C: 1, eta: 0, gamma: 0, lambda: 0, f: (v) => v * v, g: (v) => Math.max(v, 0) };
        const x2 = x.slice(0, 2); const s0 = { V: [0, 0.1], z: [1, 1], w: [x.slice(0, 2), x.slice(2, 4)] };
        const runTo = (mu, dt, n) => { let st = s0; for (let k = 0; k < n; k += 1) st = spectralStep(st, x2, { ...base, mu }, dt); return st.V; };
        const a = runTo(1, 0.005, 100); const b = runTo(0.5, 0.001, 1000); const c = runTo(0.5, 0.001, 500);
        if (!a.every((v, j) => near(v, b[j], 1e-7))) return `pattern ${i}: μ = 0.5 at time 1 ${b} against μ = 1 at 0.5 ${a}`;
        return a.some((v, j) => Math.abs(v - c[j]) > 1e-3) || `pattern ${i}: the unscaled reading also agreed (the check cannot tell)`;
      });
      return every(cases, (f) => f());
    }),
  'c21d3.grid-modules': P('A walking carousel turns by the share of motion along its direction, and a head-direction ring reads the heading back: for 24 cases (four seeded walks; ring directions 0°, 45°, 90°, 160°, 230°, 300°; period 25 cm) the ring phase integrated from speed and heading (grid.ringPhase) equals, at every step, the walk\'s own position (integrated separately by grid.randomWalk) projected on the ring\'s direction over l, modulo 1 (to 1e-9), and a pair of rings at θ and θ + 90° recovers the position modulo l; for 24 headings eight evenly spaced cosine-tuned riders (motor.cosineRates) give a population vector pointing at the heading (to 1e-9°); and (a negative control) eight riders crowded on one side miss some heading by more than 1°.',
    () => {
      const rings = grid([1, 2, 3, 4], [0, 45, 90, 160, 230, 300]).map(([seed, th]) => () => {
        const w = randomWalk({ steps: 300, dt: 0.05, seed: seed + 40 }); const l = 25;
        const a = ringPhase(w, { thetaDeg: th, l }); const b = ringPhase(w, { thetaDeg: th + 90, l });
        const c = Math.cos(th * RAD); const sn = Math.sin(th * RAD);
        for (let k = 0; k <= 300; k += 1) {
          const pa = (w.x[k] * c + w.y[k] * sn) / l; const pb = (-w.x[k] * sn + w.y[k] * c) / l;
          if (circ(a.series[k], pa) > 1e-9 || circ(b.series[k], pb) > 1e-9) return `seed ${seed}, θ ${th}, step ${k}: rings against the walked position`;
        }
        return true;
      });
      const prefs = [0, 45, 90, 135, 180, 225, 270, 315];
      const off = (h, pr) => { const v = populationVector(cosineRates(h, pr), pr); return Math.abs(((v.angleDeg - h + 540) % 360) - 180); };
      const heads = Array.from({ length: 24 }, (_, i) => () => {
        const h = -170 + i * 15; return off(h, prefs) <= 1e-9 || `heading ${h}: vector off by ${off(h, prefs)}°`;
      });
      const crowd = [0, 15, 30, 45, 60, 75, 90, 180];
      heads.push(() => Array.from({ length: 24 }, (_, i) => -170 + i * 15).some((h) => off(h, crowd) > 1) || 'crowded riders read every heading (the check cannot tell)');
      return every([...rings, ...heads], (f) => f());
    }),

  // ------------------------------------------------------------- dive c21d4 -----------------------------------------------
  'c21d4.remapping-realignment': P('Wind and pressure on the stakes blur the honeycomb: for 20 runs of our inactivation toy (seeds 1 to 20: noise of 0.5 period on the path-integration phases, tonic inhibition 0.4 of the maximal input, 12 visits a bin) the gridness falls from above 1 to below 0.3 and the peak rate falls, while (a control) the same toy with no noise and no inhibition keeps the intact score exactly.',
    () => every(Array.from({ length: 20 }, (_, i) => i + 1), (seed) => {
      const t = inactivation({ n: 24, L: 100, s: 20, noise: 0.5, tonic: 0.4, samples: 6, seed });
      if (!(t.before.score > 1 && t.after.score < 0.3 && t.after.peak < t.before.peak)) return `seed ${seed}: ${t.before.score} -> ${t.after.score}`;
      if (seed > 1) return true;
      const c = inactivation({ n: 24, L: 100, s: 20, noise: 0, tonic: 0, samples: 1, seed });
      return near(c.after.score, c.before.score, 1e-9) || 'the control changed the score';
    })),
  'c21d4.medial-septum': P('Less oil, slower shutters: with acetylcholine\'s loss read as a larger leak A (Pilly and Grossberg 2013 raise leak and AHP conductances), the printed STM and MTM laws (grid.cellWindow) give a lower peak and a shorter window for every larger leak, over 20 leaks from 0.6 to 2.5, at μ = 1.',
    () => every(Array.from({ length: 20 }, (_, i) => Math.round((0.6 + 0.1 * i) * 10) / 10), (A) => {
      const w = cellWindow({ mu: 1, k: 0, dt: 0.001, A }); const prev = cellWindow({ mu: 1, k: 0, dt: 0.001, A: Math.round((A - 0.1) * 10) / 10 });
      return (w.peak < prev.peak && w.window < prev.window) || `A ${A}: peak ${w.peak}, window ${w.window}`;
    })),
  'c21d4.kinds-grid': P('An interference loom weaves hexagons only at exactly 60°: for 20 angles θ from 30° to 88° the coincidence map of the families 0°, θ, 2θ (grid.gridMap, spacing 20 cm) has gridness above 1 for every θ within 4° of 60° and below 0.35 for every θ 10° or more from 60°.',
    () => every([22, 26, 30, 34, 38, 42, 45, 48, 50, 56, 58, 60, 62, 64, 70, 72, 76, 80, 84, 86], (th) => {
      const sc = gridScore(gridMap({ n: 30, L: 100, s: 20, dirs: [0, th, 2 * th] }), { rIn: 3.5, rOut: 10 }).score;
      if (Math.abs(th - 60) >= 10 && !(sc < 0.35)) return `θ ${th}: gridness ${sc}`;
      if (Math.abs(th - 60) <= 4 && !(sc > 1)) return `θ ${th}: gridness ${sc} not above 1`;
      return true;
    })),
  'c21d4.intrinsic-theta': P('Stronger input, earlier spike: for 24 inputs I from 0.5 to 6.25 the closed form t* = −ln(1 − Γ(A + I)/(B·I))/(A + I) (grid.precessionTime, A = B = 1, Γ = 0.3) matches the moment an RK4 run of dx/dt = −Ax + (B − x)I first reaches Γ (to 1e-3 s), and t* falls as I grows; below I = Γ·A/(B − Γ) the cell never fires.',
    () => every(Array.from({ length: 24 }, (_, i) => Math.round((0.5 + 0.25 * i) * 100) / 100), (I) => {
      const t = precessionTime(I, { A: 1, B: 1, G: 0.3 }); let x = 0; let tt = 0; const dt = 1e-4;
      while (x < 0.3 && tt < 20) { const f = (v) => -v + (1 - v) * I; const k1 = f(x); const k2 = f(x + dt * k1 / 2); const k3 = f(x + dt * k2 / 2); const k4 = f(x + dt * k3); x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); tt += dt; }
      if (!near(t, tt, 1e-3)) return `I ${I}: ${t} against RK4 ${tt}`;
      if (I > 0.5 && !(t < precessionTime(I - 0.25, { A: 1, B: 1, G: 0.3 }))) return `I ${I}: not earlier`;
      return precessionTime(0.3 * 1 / (1 - 0.3) - 1e-6, { A: 1, B: 1, G: 0.3 }) === Infinity || 'fired below the threshold input';
    })),

  // ------------------------------------------------------------- dive c21d5 -----------------------------------------------
  'c21d5.sovereign-moves': P('The cord of turns and runs is the route: for 24 seeded routes of 4 to 9 points and our maze (0,0) → (100,0) → (100,100) → (0,100), the (a, d) moves (grid.routeMoves) integrate back to every point (grid.pathIntegrate, to 1e-9 cm), an independent dead-reckoner fed the same cord (c21-space.homeVector) is after each run exactly as far from the start as the route\'s point and at the end points home along the true bearing, and the maze\'s cord is (100, 0°), (100, 90°), (100, 90°); a negative control: reading the turns as absolute headings misses the maze\'s last corner by more than 1 cm.',
    () => {
      const maze = [[0, 0], [100, 0], [100, 100], [0, 100]];
      const cases = grid([11, 12, 13, 14, 15, 16], [4, 5, 7, 9]).map(([seed, n]) => () => cordChecks(route(seed * 7 + n, n).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1])));
      cases.push(() => {
        const mv = routeMoves(maze);
        if (!mv.every((m, i) => near(m.d, 100, 1e-9) && near(m.a, [0, 90, 90][i], 1e-9))) return `maze cord ${JSON.stringify(mv)}`;
        return cordChecks(maze);
      });
      cases.push(() => {
        const pts = [[0, 0]];
        for (const { a, d } of routeMoves(maze)) { const [x, y] = pts.at(-1); pts.push([x + d * Math.cos(a * RAD), y + d * Math.sin(a * RAD)]); }
        return Math.hypot(pts[3][0], pts[3][1] - 100) > 1 || 'absolute headings still reached the corner (the check cannot tell)';
      });
      return every(cases, (f) => f());
    }),
  'c21d5.sovereign-vote': P('The larger pile of weighed pebbles chooses the branch: for 18 forks (two or three branches; scout 1 backs the left branch with confidence c, scout 2 the right with confidence d, the rest of each spread evenly; weights 0.8/0.6, 0.4/0.9, 0.9/0.3) the vote (c21-space.vote) picks the left branch exactly when the margin w₁(c − (1 − c)/(k − 1)) − w₂(d − (1 − d)/(k − 1)) is positive, a crossover derived by hand that falls on both sides across the grid (12 left, 6 right, no ties), and for our two mazes (weights 0.8 and 0.6; one scout certain, the other spreading ½, ½) the piles are 1.1, 0.3 (left wins) and 0.4, 1 (right wins).',
    () => {
      const pred = (k, a, c) => Array.from({ length: k }, (_, b) => (b === a ? c : (1 - c) / (k - 1)));
      const cases = grid([2, 3], [[1, 0.6], [0.9, 0.9], [0.7, 1]], [[0.8, 0.6], [0.4, 0.9], [0.9, 0.3]]).map(([k, [c, d], [w1, w2]]) => () => {
        const m = w1 * (c - (1 - c) / (k - 1)) - w2 * (d - (1 - d) / (k - 1));
        if (Math.abs(m) < 1e-9) return 'a tie: the case cannot discriminate';
        const r = vote([pred(k, 0, c), pred(k, 1, d)], [w1, w2]);
        return (r.choice === (m > 0 ? 0 : 1)) || `${k} branches, c ${c}, d ${d}, weights ${w1}/${w2}: chose ${r.choice}, margin ${m}`;
      });
      for (const [preds, piles, choice] of [[[[1, 0], [0.5, 0.5]], [1.1, 0.3], 0], [[[0.5, 0.5], [0, 1]], [0.4, 1], 1]]) {
        cases.push(() => { const r = vote(preds, [0.8, 0.6]); return (r.choice === choice && r.piles.every((v, b) => near(v, piles[b], 1e-12))) || `maze piles ${r.piles}`; });
      }
      return every(cases, (f) => f());
    }),
  'c21d5.difference-vector': P('The reactive difference vector points from where you are to where you look, and GO only sets the pace: for 24 cases (targets and present positions on a grid; GO g = 1 or 3) an RK4 run of dP/dt = g·(T − P) in the plane to t = 0.5 lands where the closed form grid.goApproach puts it (to 1e-9), the remaining line T − P of the run stays parallel to TPV − NET (grid.reactiveDV, cross product below 1e-9) and has shrunk by e^(−g·0.5), and the larger GO is nearer the target; a negative control: a law that moves each coordinate at a fixed speed toward its target (no shared difference vector) leaves a remaining line off parallel by more than 0.1.',
    () => {
      const run = (T, P0, law) => rk4((p, o) => { o[0] = law(T[0] - p[0]); o[1] = law(T[1] - p[1]); }, P0, 0.001, 500);
      const cases = grid([[3, 4], [-2, 5], [6, -1]], [[1, 1], [0, 0], [-2, 3], [4, 4]], [1, 3]).map(([T, P0, g]) => () => {
        const D = reactiveDV(T, P0); if (!(near(D[0], T[0] - P0[0]) && near(D[1], T[1] - P0[1]))) return 'DV is not T − P';
        const P1 = run(T, P0, (e) => g * e); const cf = goApproach(T, P0, { g, p: 0 }, 0.5);
        if (!(near(P1[0], cf[0], 1e-9) && near(P1[1], cf[1], 1e-9))) return `T ${T}, P ${P0}, g ${g}: RK4 ${P1} against closed form ${cf}`;
        const R = [T[0] - P1[0], T[1] - P1[1]];
        if (Math.abs(R[0] * D[1] - R[1] * D[0]) > 1e-9) return `T ${T}, P ${P0}: remaining line not parallel to the DV`;
        if (!near(Math.hypot(...R), Math.hypot(...D) * Math.exp(-g * 0.5), 1e-9)) return `T ${T}, P ${P0}: shrank to ${Math.hypot(...R)}`;
        const other = run(T, P0, (e) => (g === 1 ? 3 : 1) * e); const dOther = Math.hypot(T[0] - other[0], T[1] - other[1]);
        return (g === 1 ? dOther < Math.hypot(...R) : dOther > Math.hypot(...R)) || 'the larger GO was not nearer';
      });
      cases.push(() => {
        const T = [3, 4]; const P0 = [1, 1]; const D = reactiveDV(T, P0); const C = run(T, P0, (e) => Math.sign(e));
        const R = [T[0] - C[0], T[1] - C[1]];
        return Math.abs(R[0] * D[1] - R[1] * D[0]) > 0.1 || 'the per-coordinate law stayed parallel (the check cannot tell)';
      });
      return every(cases, (f) => f());
    }),
  'c21d5.toward-synthesis': P('Space and time share one rate law: for 20 rates μ from 0.1 to 1, a shunting cell run at rate μ (grid.spectralStep, gate and learning frozen) with its own step of 0.0005 to time 0.3/μ reaches the activity a rate-1 cell reaches at 0.3 integrated with a step of 0.0001 (two different discretisations, to 1e-9), the activity is still changing at 0.3 (more than 1e-3 between 0.3 and 0.6, so the match is not a settled state), and (a negative control) the μ = 0.5 cell read at 0.3 instead of 0.6 is more than 1e-3 away; so a spectrum of rates gives a spectrum of windows in time and, at running speed, in space.',
    () => {
      const base = { A: 1, B: 1, C: 1, eta: 0, gamma: 0, lambda: 0, f: (v) => v * v, g: (v) => Math.max(v, 0) };
      const x = [1, 0.5]; const s0 = { V: [0, 0.1], z: [1, 1], w: [[0.5, 0.2], [0.1, 0.4]] };
      const runTo = (mu, dt, n) => { let s = s0; for (let k = 0; k < n; k += 1) s = spectralStep(s, x, { ...base, mu }, dt); return s.V; };
      const ref = runTo(1, 0.0001, 3000);
      const mus = [1, 0.96, 0.8, 0.75, 0.6, 0.5, 0.48, 0.4, 0.375, 0.32, 0.3125, 0.3, 0.25, 0.24, 0.2, 0.16, 0.15, 0.125, 0.12, 0.1];
      const cases = mus.map((mu) => () => {
        const v = runTo(mu, 0.0005, Math.round(600 / mu));
        return v.every((q, j) => near(q, ref[j], 1e-9)) || `μ ${mu}: ${v} against ${ref}`;
      });
      cases.push(() => runTo(1, 0.0001, 6000).some((q, j) => Math.abs(q - ref[j]) > 1e-3) || 'the cell had settled by 0.3 (the match proves nothing)');
      cases.push(() => runTo(0.5, 0.0005, 600).some((q, j) => Math.abs(q - ref[j]) > 1e-3) || 'the unscaled reading also agreed (the check cannot tell)');
      return every(cases, (f) => f());
    }),
});
