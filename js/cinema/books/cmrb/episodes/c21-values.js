/**
 * Station c21 (book cmrb), "Learning maps to navigate space": every number its film, dives, hold and captions show, computed once
 * at load from js/core/cmrb (grid, c21-space, art, learn, motor, shunting). The trigonometry (cos θ = n/m), the lattice counts,
 * the least common multiple and the printed Fig. 16.25 laws are the book's (phase3/ch16.md); every walk, stake pattern, rate,
 * leak and noise level is ours and labelled on screen. Expensive runs (gridness, the inactivation toy, the ten sampling windows)
 * are done here, at scene load, never inside a frame.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import {
  coincidenceTable, mostFrequent, hexSpacing, hexLattice, squareLattice, coactivationEnergy, runCoincidences, lcm, placePeriod,
  moduleCheck, ringPhase, gridMap, gridScore, inactivation, INACTIVATION_BOOK, cellWindow, ltmEquilibrium, precessionTime,
  goApproach, reactiveDV, routeMoves, pathIntegrate,
} from '../../../../core/cmrb/grid.js';
import { runCount, bestRunAngle, tripleCount, firstJoint, mapPeaks, vote } from '../../../../core/cmrb/c21-space.js';
import { art1, and, size } from '../../../../core/cmrb/art.js';
import { gsd } from '../../../../core/cmrb/learn.js';

const dash = (s) => s.replace('-', '−');
export const f0 = (x) => dash(fmt(x, 0));
export const f1 = (x) => dash(fmt(x, 1));
export const f2 = (x) => dash(fmt(x, 2));
export const f3 = (x) => dash(fmt(x, 3));
export const f4 = (x) => dash(fmt(x, 4));
export const f5 = (x) => dash(fmt(x, 5));
export const list = (xs, f = f2) => xs.map(f).join(', ');
/** 128207 -> "128,207" (whole numbers only). */
export const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const RAD = Math.PI / 180;

// ---- meadow: a walk as turns and runs (our route, cm) ----------------------------------------------------------------------
export const ROUTE = Object.freeze([[0, 0], [120, 0], [160, 70], [60, 130], [0, 0]]);
export const MOVES = routeMoves(ROUTE);
export const BACK = pathIntegrate(ROUTE[0], 0, MOVES);
export const CLOSE = Math.hypot(BACK.at(-1)[0] - ROUTE[0][0], BACK.at(-1)[1] - ROUTE[0][1]);

// ---- lanterns: our place fields over a dark field (x, z in world units; radius) ---------------------------------------------
export const LANTERNS = Object.freeze([[-4.2, -0.6], [-2.8, 0.5], [-1.4, -0.8], [0, 0.4], [1.4, -0.5], [2.8, 0.7], [4.0, -0.3]]);
export const FIELD_R = 0.75;

// ---- honeycomb: grid lattices (s = 20 and 35 cm stripe spacings) ----------------------------------------------------------
export const S1 = 20; export const S2 = 35; export const BOX = 100;
export const HS1 = hexSpacing(S1); export const HS2 = hexSpacing(S2);
export const HEX1 = hexLattice(S1, BOX); export const HEX2 = hexLattice(S2, BOX);
export const SQ1 = squareLattice(S1, BOX);

// ---- ring-track: a bead integrates the velocity component along its direction (our walk: three legs) ----------------------
export const RING_L = 20; export const RING_DT = 0.05; export const RING_V = 20;
export const LEGS = Object.freeze([{ h: 0, T: 4 }, { h: 90, T: 3 }, { h: 45, T: 4 }]);
function legWalk(legs) {
  const v = []; const h = [];
  for (const g of legs) for (let k = 0; k < Math.round(g.T / RING_DT); k += 1) { v.push(RING_V); h.push(g.h); }
  return { v: Float64Array.from(v), h: Float64Array.from(h), dt: RING_DT };
}
export const WALK = legWalk(LEGS);
export const RING = ringPhase(WALK, { thetaDeg: 0, l: RING_L });
export const LEG_LAPS = Object.freeze(LEGS.map((_, i) => ringPhase(legWalk([LEGS[i]]), { thetaDeg: 0, l: RING_L }).unwrapped));
/** Position (cm) along the walk at time t (s), from the same velocities the ring integrates. */
export function walkerAt(t) {
  let x = 0; let y = 0; let left = Math.max(0, t);
  for (const g of LEGS) {
    const d = Math.min(left, g.T); x += RING_V * d * Math.cos(g.h * RAD); y += RING_V * d * Math.sin(g.h * RAD); left -= d;
    if (left <= 0) break;
  }
  return [x, y];
}
/** The bead's unwrapped phase at walk time t (the integral of v cos(h − 0)/l). */
export function phaseAt(t) {
  let phi = 0; let left = Math.max(0, t);
  for (const g of LEGS) { const d = Math.min(left, g.T); phi += (RING_V * d * Math.cos(g.h * RAD)) / RING_L; left -= d; if (left <= 0) break; }
  return phi;
}
export const WALK_T = LEGS.reduce((s, g) => s + g.T, 0);

// ---- crossed-fences: why hexagons --------------------------------------------------------------------------------------------
export const PAIRS = Object.freeze([[1, 2], [1, 3], [2, 3], [3, 4], [4, 5]]);
export const TABLE = coincidenceTable(PAIRS);
export const MOST = mostFrequent();
export const RUN60 = runCount(60);
export const THETA45 = TABLE[4].thetaDeg; // arccos(4/5)
export const RUN37 = runCount(THETA45);
export const BEST = bestRunAngle(20, 90);
export const TRIPLE60 = tripleCount(60, S1, BOX);

// ---- cogs: place cells at the least common multiple ----------------------------------------------------------------------
export const COGS = Object.freeze([41, 53, 59]);
export const PP = placePeriod(COGS);
export const FIRST = firstJoint(COGS);
export const SHARED = Object.freeze([40, 50, 60]);
export const PP_SHARED = placePeriod(SHARED);
export const STRIPE_LCM = lcm(S1, S2);

// ---- surveyor: ART matching of stake patterns (our 12 stakes, vigilance 0.7) ----------------------------------------------
export const RHO = 0.7;
export const STAKES = Object.freeze({
  A1: [1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0],
  A2: [1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0],
  A3: [1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0],
  B1: [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1],
});
export const VISITS = Object.freeze(['A1', 'A2', 'A3', 'B1']);
export const ARTRUN = art1(VISITS.map((id) => ({ id, v: STAKES[id] })), { rho: RHO });
export const TRACE = Object.freeze(ARTRUN.trace.map((s) => Object.freeze({ id: s.id, chosen: s.chosen, isNew: s.isNew, resets: s.resets.length, match: s.match, w: s.w })));
/** Match of the A3 visit against the plan after A2: |A3 ∧ w|/|A3|. */
export const A3_MATCH = size(and(STAKES.A3, TRACE[1].w)) / size(STAKES.A3);
export const B1_MATCH = size(and(STAKES.B1, TRACE[2].w)) / size(STAKES.B1);

// ---- dive 1: VITE, the instar mould -----------------------------------------------------------------------------------------
export const GO = Object.freeze({
  one: [1, 2, 3].map((t) => goApproach([10], [0], { g: 1, p: 0 }, t)[0]),
  two: [1, 2].map((t) => goApproach([10], [0], { g: 2, p: 0 }, t)[0]),
  ramp: [1, 2].map((t) => goApproach([10], [0], { g: 1, p: 1 }, t)[0]),
});
export const DV = reactiveDV([3, 4], [1, 1]);
export const MOULD_X = Object.freeze([0.1, 0.6, 0.2, 0.1]);
export const MOULD_Z0 = Object.freeze([0.25, 0.25, 0.25, 0.25]);
export const MOULD_EPS = 1;
export const MOULD_TS = Object.freeze([0, 0.5, 1, 2, 4]);
export const MOULD = Object.freeze(MOULD_TS.map((t) => MOULD_Z0.map((z, i) => gsd(z, MOULD_X[i], MOULD_EPS, 1, t))));
export const VOYAGE = Object.freeze([[0, 0], [60, 40], [90, -10], [150, 30], [200, 0]]);
export const VOYAGE_MOVES = routeMoves(VOYAGE);

// ---- dive 2: hexagons beat squares ----------------------------------------------------------------------------------------
export const GRID_RING = Object.freeze({ rIn: 3.5, rOut: 10 });
export const MAP_HEX = gridMap({ n: 30, L: BOX, s: S1, dirs: [0, 60, 120] });
export const MAP_SQ = gridMap({ n: 30, L: BOX, s: S1, dirs: [0, 90] });
export const MAP_45 = gridMap({ n: 30, L: BOX, s: S1, dirs: [0, 45, 90] });
export const SCORE_HEX = gridScore(MAP_HEX, GRID_RING).score;
export const SCORE_SQ = gridScore(MAP_SQ, GRID_RING).score;
export const SCORE_45 = gridScore(MAP_45, GRID_RING).score;
export const PEAK_HEX = mapPeaks(MAP_HEX, 0.9);
export const PEAK_45 = mapPeaks(MAP_45, 0.9);
export const ENERGY = coactivationEnergy(S1, BOX);
export const ENERGY_CLOSED = coactivationEnergy(S1, BOX, { closed: true });
export const RUN = runCoincidences(S1, 200);
export const HEX_ROWS_EVEN = Object.freeze(HEX1.filter(([x]) => x === 0).map(([, y]) => y));
export const HEX_ROWS_ODD = Object.freeze(HEX1.filter(([x]) => Math.abs(x - S1) < 1e-9).map(([, y]) => y));

// ---- dive 3: spectral spacing ---------------------------------------------------------------------------------------------
export const MUS = Object.freeze([1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]);
export const WINDOWS = Object.freeze(MUS.map((mu) => cellWindow({ mu, k: 0, dt: 0.001 })));
export const MUS5 = Object.freeze([1, 0.7, 0.5, 0.3, 0.1]);
export const GATED = Object.freeze(MUS5.map((mu) => cellWindow({ mu, k: 0.5, dt: 0.001 })));
export const MODULES = moduleCheck();
export const LTM_X = Object.freeze([0.5, 1, 0, 2.5]);
export const LTM_W = ltmEquilibrium(LTM_X);

// ---- dive 4: inactivation, leak, precession --------------------------------------------------------------------------------
export const INACT = inactivation({ n: 30, L: BOX, s: S1, noise: 0.5, tonic: 0.4, samples: 12, seed: 3 });
export { INACTIVATION_BOOK };
export const LEAKS = Object.freeze([1, 1.5]);
export const LEAKY = Object.freeze(LEAKS.map((A) => cellWindow({ mu: 1, k: 0, dt: 0.001, A })));
export const PREC_I = Object.freeze([0.5, 1, 2, 4]);
export const PREC_P = Object.freeze({ A: 1, B: 1, G: 0.3 });
export const PREC = Object.freeze(PREC_I.map((I) => precessionTime(I, PREC_P)));
export const PREC_LOW = precessionTime(0.3, PREC_P);

// ---- dive 5: SOVEREIGN's turns and runs -------------------------------------------------------------------------------------
export const MAZE = Object.freeze([[0, 0], [100, 0], [100, 100], [0, 100]]);
export const MAZE_MOVES = routeMoves(MAZE);
export const MAZE_BACK = pathIntegrate(MAZE[0], 0, MAZE_MOVES);
export const TPV = Object.freeze([3, 4]); export const NET = Object.freeze([1, 1]);

/** Two scouts at a two-branch fork (left, right): the cord of turns and the sketchbook of landmarks, our motivational weights. */
export const SCOUT_W = Object.freeze([0.8, 0.6]);
export const MAZE_A = Object.freeze({ preds: [[1, 0], [0.5, 0.5]], right: 0 }); // only the turns predict
export const MAZE_B = Object.freeze({ preds: [[0.5, 0.5], [0, 1]], right: 1 }); // only the landmarks predict
export const VOTE_A = vote(MAZE_A.preds, SCOUT_W);
export const VOTE_B = vote(MAZE_B.preds, SCOUT_W);
