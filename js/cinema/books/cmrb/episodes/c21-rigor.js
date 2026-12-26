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
import { tripleCount, firstJoint, vote } from '../../../../core/cmrb/c21-space.js';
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
  'c21.crossed-fences': P('Fences meet where cos θ = n/m, every m-th picket: for all 21 reduced fractions n/m with m ≤ 8, the angle grid.coincidence gives has cos θ = n/m, and walking along fence A, picket k (k = 1..3m) lies on a line of fence B exactly when k is a multiple of m (tested with the line equation itself, grid.onStripe); a negative control at 50° (irrational cosine) finds no exact meeting in 200 pickets.',
    () => {
      const pairs = []; for (let m = 2; m <= 8; m += 1) for (let n = 1; n < m; n += 1) if (gcd(n, m) === 1) pairs.push([n, m]);
      const cases = pairs.map(([n, m]) => () => {
        const c = coincidence(n, m); if (!near(Math.cos(c.thetaDeg * RAD), n / m, 1e-12)) return `cos of ${c.thetaDeg} is not ${n}/${m}`;
        for (let k = 1; k <= 3 * m; k += 1) if (onStripe(k, 0, c.thetaDeg, 1, 1e-9) !== (k % m === 0)) return `picket ${k} at n/m = ${n}/${m}`;
        return true;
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
  'c21.surveyor': P('The surveyor\'s check is the ART vigilance test: for 24 runs (seeded lists of four stake patterns of 12 stakes; vigilance 0.5, 0.7, 0.9) every visit that joins an existing plan matches it at |I ∧ w|/|I| ≥ ρ, every plan it rejected on the way matched below ρ, a plan after resonance is exactly I ∧ w (a stray stake never enters, a plan only loses stakes), and our worked visits resonate (A2, A3) or open a new plan (B1).',
    () => {
      const runs = grid([1, 2, 3, 4, 5, 6, 7, 8], [0.5, 0.7, 0.9]).map(([seed, rho]) => () => {
        const u = lcg(seed * 31 + 7);
        const list = Array.from({ length: 4 }, (_, j) => ({ id: `v${j}`, v: Array.from({ length: 12 }, (_, i) => (u() < 0.45 || i === j ? 1 : 0)) }));
        const run = art1(list, { rho }); const W = [];
        for (const [j, st] of run.trace.entries()) {
          const I = list[j].v;
          for (const rs of st.resets) if (!(rs.match < rho)) return `seed ${seed}: a plan was rejected at match ${rs.match} ≥ ${rho}`;
          if (st.isNew) { W.push(I.slice()); continue; }
          const prev = W[st.chosen]; const X = and(I, prev);
          if (!(size(X) / size(I) >= rho - 1e-12)) return `seed ${seed}: joined at match below ρ`;
          if (X.some((v, i) => v !== st.w[i])) return `seed ${seed}: plan is not I ∧ w`;
          if (st.w.some((v, i) => v > prev[i])) return `seed ${seed}: the plan gained a stake`;
          W[st.chosen] = st.w.slice();
        }
        return true;
      });
      runs.push(() => {
        const S = { A1: [1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0], A2: [1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0], A3: [1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0], B1: [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1] };
        const t = art1(['A1', 'A2', 'A3', 'B1'].map((id) => ({ id, v: S[id] })), { rho: 0.7 }).trace;
        return (t[1].chosen === 0 && t[2].chosen === 0 && t[3].isNew) || 'worked visits';
      });
      return every(runs, (f) => f());
    }),

  // ------------------------------------------------------------- dive c21d1 -----------------------------------------------
  'c21d1.visual-path': P('A knotted cord of turns and runs carries the whole route: for 24 seeded routes of 3 to 8 points, the turns and runs SOVEREIGN would store (grid.routeMoves) integrate back (grid.pathIntegrate) to every point of the route within 1e-9 cm, and each run equals the straight distance between its points.',
    () => every(grid([1, 2, 3, 4, 5, 6], [3, 4, 6, 8]), ([seed, n]) => {
      const pts = route(seed * 13 + n, n).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      const mv = routeMoves(pts); const back = pathIntegrate(pts[0], 0, mv);
      for (let i = 0; i < pts.length; i += 1) if (Math.hypot(back[i][0] - pts[i][0], back[i][1] - pts[i][1]) > 1e-9) return `seed ${seed}: point ${i} off`;
      return mv.every((m, i) => near(m.d, Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), 1e-9)) || 'a run is not the distance';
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
  'c21d2.most-frequent': P('Three-spout cisterns collect more than two-spout ones: for 24 boxes (stripe spacing 10, 15, 20, 25 cm; side 3 to 8 spacings) the lattice counts of grid.coactivationEnergy equal a brute-force count of crossings of the 0° and 90° families and of 0°/60°/120° triple meetings, and three inputs per triple beat two per pair in every box.',
    () => every(grid([10, 15, 20, 25], [3, 4, 5, 6, 7, 8]), ([s, k]) => {
      const L = s * k; const e = coactivationEnergy(s, L);
      let sq = 0; for (let i = 0; i * s < L - 1e-9; i += 1) for (let j = 0; j * s < L - 1e-9; j += 1) if (onStripe(i * s, j * s, 0, s, 1e-9) && onStripe(i * s, j * s, 90, s, 1e-9)) sq += 1;
      if (sq !== e.square) return `square ${e.square} against count ${sq}`;
      if (tripleCount(60, s, L).count !== e.hex) return `hex ${e.hex} against search`;
      return e.energyHex > e.energySquare || `box ${L}: hex ${e.energyHex} ≤ square ${e.energySquare}`;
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
  'c21d3.spectral-laws': P('Each map cell\'s film settles on the pattern it saw, and μ only rescales time: for 20 input patterns the printed LTM law of Fig. 16.25 with its gate open, run by RK4 (grid.spectralStep), settles at w_i = x_i/Σx (grid.ltmEquilibrium) to 1e-6, and for 4 of them a cell at rate μ = 0.5 at time 2t sits where a cell at μ = 1 sits at time t (to 1e-9).',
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
        let a = { V: [0, 0.1], z: [1, 1], w: [x.slice(0, 2), x.slice(2, 4)] }; let b = a;
        for (let k = 0; k < 100; k += 1) a = spectralStep(a, x.slice(0, 2), { ...base, mu: 1 }, 0.005);
        for (let k = 0; k < 100; k += 1) b = spectralStep(b, x.slice(0, 2), { ...base, mu: 0.5 }, 0.01);
        return a.V.every((v, j) => near(v, b.V[j], 1e-9)) || `pattern ${i}: μ did not only rescale time`;
      });
      return every(cases, (f) => f());
    }),
  'c21d3.grid-modules': P('A walking carousel turns by the share of motion along its direction, and a head-direction ring reads the heading back: for 24 cases (four seeded walks; ring directions 0°, 45°, 90°, 160°, 230°, 300°) the rings at θ and θ + 180° stay at opposite phases (sum ≡ 0 mod 1, to 1e-9) all along the walk; and for 24 headings eight cosine-tuned head-direction cells (motor.cosineRates) give a population vector pointing at the heading (to 1e-9 degrees).',
    () => {
      const rings = grid([1, 2, 3, 4], [0, 45, 90, 160, 230, 300]).map(([seed, th]) => () => {
        const w = randomWalk({ steps: 300, dt: 0.05, seed: seed + 40 });
        const a = ringPhase(w, { thetaDeg: th, l: 25 }); const b = ringPhase(w, { thetaDeg: th + 180, l: 25 });
        for (let k = 0; k <= 300; k += 1) if (circ(a.series[k] + b.series[k], 0) > 1e-9) return `seed ${seed}, θ ${th}, step ${k}`;
        return true;
      });
      const prefs = [0, 45, 90, 135, 180, 225, 270, 315];
      const heads = Array.from({ length: 24 }, (_, i) => () => {
        const h = -170 + i * 15; const v = populationVector(cosineRates(h, prefs), prefs);
        return near(((v.angleDeg - h + 540) % 360) - 180, 0, 1e-9) || `heading ${h}: vector at ${v.angleDeg}`;
      });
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
  'c21d5.sovereign-moves': P('The cord of turns and runs is the route: for 24 seeded routes of 4 to 9 points, the (a, d) moves (grid.routeMoves) integrate back to every point (grid.pathIntegrate, to 1e-9 cm), the turns sum to the final heading (mod 360), and reversing the route gives the same runs in reverse order.',
    () => every(grid([11, 12, 13, 14, 15, 16], [4, 5, 7, 9]), ([seed, n]) => {
      const pts = route(seed * 7 + n, n).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      const mv = routeMoves(pts); const back = pathIntegrate(pts[0], 0, mv);
      for (let i = 0; i < pts.length; i += 1) if (Math.hypot(back[i][0] - pts[i][0], back[i][1] - pts[i][1]) > 1e-9) return `seed ${seed}: point ${i}`;
      const last = pts.at(-1); const pen = pts.at(-2); const head = Math.atan2(last[1] - pen[1], last[0] - pen[0]) / RAD;
      const sum = mv.reduce((s, m) => s + m.a, 0);
      if (circ(sum / 360, head / 360) > 1e-9) return `seed ${seed}: turns sum ${sum} against heading ${head}`;
      const rev = routeMoves([...pts].reverse()).map((m) => m.d).reverse();
      return rev.every((d, i) => near(d, mv[i].d, 1e-9)) || 'reversed runs differ';
    })),
  'c21d5.sovereign-vote': P('The larger pile of weighed pebbles chooses the branch the reliable scout predicts: for 24 forks (two or three branches; the reliable scout on any branch; weights from 0.2 to 1 for each scout) where one scout is certain and the other spreads its pebbles evenly, the vote (c21-space.vote) picks the reliable scout\'s branch, and its piles equal the weighted sums worked by hand; a negative control: a heavier scout that is wrong wins instead.',
    () => every(grid([2, 3], [0, 1], [[0.2, 1], [0.6, 0.6], [1, 0.2], [0.8, 0.5], [0.3, 0.9], [1, 1]]).map(([nb, rb, w]) => [nb, Math.min(rb, nb - 1), w]), ([nb, rb, w]) => {
      const sure = Array.from({ length: nb }, (_, b) => (b === rb ? 1 : 0)); const flat = Array(nb).fill(1 / nb);
      const r = vote([sure, flat], w);
      if (r.choice !== rb) return `${nb} branches, right ${rb}, weights ${w}: chose ${r.choice}`;
      if (!r.piles.every((v, b) => near(v, w[0] * sure[b] + w[1] / nb, 1e-12))) return 'piles are not the weighted sums';
      const wrong = Array.from({ length: nb }, (_, b) => (b === (rb + 1) % nb ? 1 : 0));
      return vote([sure, wrong], [w[0], w[0] + 0.5]).choice === (rb + 1) % nb || 'a heavier wrong scout did not win';
    })),
  'c21d5.difference-vector': P('The reactive difference vector points from where you are to where you look, and GO only sets the pace: for 24 cases (targets and present positions on a grid; GO g = 1 or 3) TPV − NET (grid.reactiveDV) equals the remaining line T − P, and moving by VITE (grid.goApproach) keeps the line parallel to it while it shrinks by e^(−∫G), faster for the larger GO.',
    () => every(grid([[3, 4], [-2, 5], [6, -1]], [[1, 1], [0, 0], [-2, 3], [4, 4]], [1, 3]), ([T, P0, g]) => {
      const D = reactiveDV(T, P0); if (!(near(D[0], T[0] - P0[0]) && near(D[1], T[1] - P0[1]))) return 'DV is not T − P';
      const P1 = goApproach(T, P0, { g, p: 0 }, 0.5); const R = [T[0] - P1[0], T[1] - P1[1]]; const k = Math.exp(-g * 0.5);
      if (!(near(R[0], D[0] * k, 1e-9) && near(R[1], D[1] * k, 1e-9))) return `T ${T}, P ${P0}: remaining line not e^(−∫G)·D`;
      if (g === 1) { const P3 = goApproach(T, P0, { g: 3, p: 0 }, 0.5); if (!(Math.hypot(T[0] - P3[0], T[1] - P3[1]) < Math.hypot(R[0], R[1]) || (D[0] === 0 && D[1] === 0))) return 'larger GO not faster'; }
      return true;
    })),
  'c21d5.toward-synthesis': P('Space and time share one rate law: for 20 rates μ from 0.1 to 1, a shunting cell run at rate μ (grid.spectralStep, gate and learning frozen) reaches at time t/μ exactly the activity a rate-1 cell reaches at t (to 1e-9), so a spectrum of rates gives a spectrum of windows in time and, at running speed, in space.',
    () => every(Array.from({ length: 20 }, (_, i) => Math.round((0.1 + 0.05 * i) * 100) / 100), (mu) => {
      const base = { A: 1, B: 1, C: 1, eta: 0, gamma: 0, lambda: 0, f: (v) => v * v, g: (v) => Math.max(v, 0) };
      const x = [1, 0.5]; const dt = 0.002; const n = 50;
      let a = { V: [0, 0.1], z: [1, 1], w: [[0.5, 0.2], [0.1, 0.4]] }; let b = a;
      for (let k = 0; k < n; k += 1) a = spectralStep(a, x, { ...base, mu: 1 }, dt);
      for (let k = 0; k < n; k += 1) b = spectralStep(b, x, { ...base, mu }, dt / mu);
      return a.V.every((v, j) => near(v, b.V[j], 1e-9)) || `μ ${mu}: ${a.V} against ${b.V}`;
    })),
});
