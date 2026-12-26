/**
 * Station c22 (book cmrb), "A universal developmental code": every number its film, dives, hold and captions show, computed
 * once at load from js/core/cmrb (morph, shunting, dipole, art, motor, cogem, c22-code) and shown half up (round.js). The
 * Gierer-Meinhardt runs (gmSimulate, about 0.3 s together) happen here, at load, never inside a frame. Every parameter is
 * ours unless the book prints it (the GM and shunting laws, the gastrula law, S = N Φ((w - μ)/σ)); scenes that use our
 * parameters carry a model badge.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { gmSteady, gmJacobian, gmDet, gmCriticalDy, gmBand, gmSimulate, flag, absoluteFlag, flagInput, gastrulaW, gastrulaSummary, sitesOn, perUnitPeak, rhodnius, serialArrow } from '../../../../core/cmrb/morph.js';
import { equilibrium, uncoupled } from '../../../../core/cmrb/shunting.js';
import { steady } from '../../../../core/cmrb/dipole.js';
import { art1, grid, LETTERS, matchCases, matchTracking } from '../../../../core/cmrb/art.js';
import { vamTrials, viteRun } from '../../../../core/cmrb/motor.js';
import { extinction } from '../../../../core/cmrb/cogem.js';
import { shuttle, cascade, primedChoice } from '../../../../core/cmrb/c22-code.js';
import { recurrent, recurrentAt, SIGNALS } from '../../../../core/cmrb/signal.js';

const minus = (s) => s.replace('-', '−');
export const f3 = (x) => minus(fmt(x, 3));
export const f2 = (x) => minus(fmt(x, 2));
export const f1 = (x) => minus(fmt(x, 1));
export const f0 = (x) => fmt(x, 0);
export const fmt5 = (x) => fmt(x, 5);

// ---- one bronze: the ART Matching Rule and learning a new bell without detuning the old (ch17.A) ----------------------
export const MATCH = matchCases({ A: 1, B: 1, C: 1 });
const letter = (k) => ({ id: k, v: grid(LETTERS[k]) });
export const BELL_RHO = 0.85;
export const BELLS_OLD = art1(['A', 'C', 'E', 'H'].map(letter), { rho: BELL_RHO });
export const BELLS_NEW = art1(['A', 'C', 'E', 'H', 'D'].map(letter), { rho: BELL_RHO });
export const BELLS_KEPT = BELLS_OLD.categories.filter((c, j) => c.w.every((v, i) => v === BELLS_NEW.categories[j].w[i])).length;
export const BELLS_MODEL = 'our toy: ART 1 on 5×5 letters A, C, E, H then D, vigilance 0.85 (art.js); matching cell A = B = C = 1';

// ---- library and tailor: match learning keeps, mismatch learning re-cuts (ch17.C) ---------------------------------------
export const VAM = vamTrials({ z0: 0.5, k: 1, eps: 0.5, postures: [1, 0.6, 0.8], trials: 9 });
export const VAM2 = vamTrials({ z0: VAM.z.at(-1), k: 1.4, eps: 0.5, postures: [1, 0.6, 0.8], trials: 9 });
export const TAILOR_MODEL = 'our toy: VAM gain z, target gain 1 then 1.4, rate 0.5 (motor.js vamTrials); ART 1 as above';

// ---- the mosaic: shunting keeps ratios at any light; an on-centre alone saturates (ch17.G) -----------------------------
export const SH = Object.freeze({ A: 1, B: 1 });
export const SCALES = Object.freeze([1, 10, 100, 1000]);
export const TRIO = Object.freeze(SCALES.map((k) => equilibrium([1, 2, 1].map((v) => v * k), SH)));
export const TRIO_ALONE = Object.freeze(SCALES.map((k) => uncoupled([1, 2, 1].map((v) => v * k), SH)));
/** The workshop's picture [ours]: a 6 × 4 mosaic of inputs 1 to 3 (a sun over a hill). */
export const PICTURE = Object.freeze([
  [1, 1, 3, 3, 1, 1],
  [1, 2, 3, 3, 2, 1],
  [2, 2, 2, 2, 2, 2],
  [3, 3, 3, 3, 3, 3],
]);
const flat = PICTURE.flat();
export const mosaicAt = (k) => {
  const e = equilibrium(flat.map((v) => v * k), SH); const m = Math.max(...e.x);
  const u = uncoupled(flat.map((v) => v * k), SH); const mu = Math.max(...u);
  return { shunt: e.x.map((v) => v / m), alone: u.map((v) => v / mu), total: e.total, rawAlone: u };
};
export const CASCADE = cascade();
export const MOSAIC_MODEL = 'our toy: A = B = 1, inputs (1, 2, 1) and a 6×4 picture of 1-3, scaled ×1 to ×1000 (shunting.js)';

// ---- the fire: Gierer-Meinhardt corrected, its threshold and its peaks (ch17.H) -----------------------------------------
export const GM = Object.freeze({ Ax: 1, Ay: 2, Dx: 1, Dy: 20 });
export const GM_STEADY = gmSteady(GM);
export const GM_J = gmJacobian(GM);
export const GM_JP = gmJacobian(GM, { printed: true });
export const GM_CRIT = gmCriticalDy(GM);
export const GM_BAND = gmBand(GM);
export const GM_DET = (q, Dy = GM.Dy) => gmDet(q, { ...GM, Dy });
export const gmRun = (n, T = 600) => gmSimulate({ n, ...GM, T, dt: 0.01 });
export const GM_SIZES = Object.freeze([30, 60, 120]);
export const GM_RUNS = Object.freeze(GM_SIZES.map((n) => gmRun(n)));
export const GM_TIMES = Object.freeze([5, 10, 20, 40, 80, 600]);
export const GM_GROW = Object.freeze(GM_TIMES.map((T) => gmRun(60, T)));
export const GM_MODEL = 'our toy: A_x = 1, A_y = 2, D_x = 1, D_y = 20, f = g = x², 2% seeded scatter, RK4 dt 0.01 to T = 600 (morph.js)';

// ---- the balance: three memories, three clocks (ch17.M) -----------------------------------------------------------------
export const BAL_MODEL = 'our toy: STM rate 10, MTM rate 0.5, LTM rate 0.02 (c22-code.js cascade)';

// ---- the flag (ch17.I) ----------------------------------------------------------------------------------------------------
export const FLAG_NS = Object.freeze([12, 24, 48]);
export const FLAGS = Object.freeze(FLAG_NS.map((n) => flag(n, 1)));
export const FLAGS10 = Object.freeze(FLAG_NS.map((n) => flag(n, 10)));
export const ABS = Object.freeze(FLAG_NS.map((n) => absoluteFlag(n, 1)));
export const RATIO3 = equilibrium([1, 2, 1], SH);
export const RATIO6 = equilibrium([1, 1, 2, 2, 1, 1], SH);
export const FLAG_HI = Math.exp(-2 / 3);
export const FLAG_LO = Math.exp(-4 / 3);
export { flag, absoluteFlag, flagInput };
export const FLAG_MODEL = 'our toy: I_i = k e^(−2p), A = B = 1; blue above e^(−2/3) of the most active cell, red below e^(−4/3) (morph.js flag)';

// ---- the hold: grow the tissue (12, 24, 48 cells; the fire on 30, 60, 120) --------------------------------------------
export const holdState = (s) => {
  const g = Math.max(0, Math.min(2, Math.round(s.grow)));
  const n = FLAG_NS[g]; const k = Math.max(1, Math.round(s.k));
  const fl = flag(n, k); const ab = absoluteFlag(n, k);
  return { g, n, k, read: s.read >= 0.5 ? 'absolute' : 'ratio', flag: fl, abs: ab, shown: s.read >= 0.5 ? ab : fl, gm: GM_RUNS[g], gmN: GM_SIZES[g] };
};

// ---- the gastrula (ch17.J) ------------------------------------------------------------------------------------------------
export const GAS = Object.freeze({ b: 0.1, c: 1, p1: 2, p2: 0.5 });
export const GAS_SUM = gastrulaSummary(GAS);
export const GAS_W = (t) => gastrulaW(t, GAS);
export const GAS_W10 = GAS_W(10);
export const GAS_W30 = GAS_W(30);
export const GAS_MODEL = 'our toy: c = 1, p₁ = 2, p₂ = 0.5, b = 0.1 (morph.js gastrulaW)';

// ---- Rhodnius (ch17.K) ----------------------------------------------------------------------------------------------------
export const RHOD = rhodnius({ dt: 0.01, T: 200 });
export const RHOD_FREE = rhodnius({ dt: 0.01, T: 200, coupling: 0 });
export const RHOD_AT = Object.freeze([0, 25, 100, 200].map((t) => RHOD.moved[t]));
export const RHOD_MODEL = 'our toy: 21 cells, ON/OFF pairs A = 1, B = 2, coupling 0.002, cell 4 moved to 16 (morph.js rhodnius)';

// ---- slime mold (ch17.L) --------------------------------------------------------------------------------------------------
export const SITES = Object.freeze({ N: 100, mu: 5, sigma: 1 });
export const SITE_WS = Object.freeze([3, 4, 5, 6, 7]);
export const SITE_S = Object.freeze(SITE_WS.map((w) => sitesOn(w, SITES)));
export const PEAK = perUnitPeak(SITES);
export const sitesAt = (w) => sitesOn(w, SITES);
export const SLIME_MODEL = 'our toy: N = 100 sites, thresholds normal with μ = 5, σ = 1 (morph.js sitesOn)';

// ---- serial learning's arrow (ch17.N) -------------------------------------------------------------------------------------
export const AB = serialArrow(['A', 'B'], { dt: 0.01 });
export const ABC = serialArrow(['A', 'B', 'C'], { dt: 0.01 });
export const SERIAL_MODEL = 'our toy: items 1 s each, input 5 into a shunting cell, decay 1; dz_ij/dt = x_i(−z_ij + x_j) (morph.js serialArrow)';
export const VITE = viteRun({ alpha: 30, g: 1, T: [1, 0.5], P0: [0, 0], dt: 0.005, tEnd: 4 });
/** Largest distance of the VITE path from the straight line start-target. */
export const VITE_BOW = (() => {
  let m = 0; const [tx, ty] = [1, 0.5]; const L = Math.hypot(tx, ty);
  for (let i = 0; i < VITE.P[0].length; i += 1) m = Math.max(m, Math.abs(VITE.P[0][i] * ty - VITE.P[1][i] * tx) / L);
  return m;
})();
export const CHOICE_X0 = Object.freeze([0.3, 0.32, 0.31, 0.29]);
export const CHOICE = primedChoice(CHOICE_X0, null);
export const CHOICE_PRIMED = primedChoice(CHOICE_X0, { cell: 0, size: 0.04 });
export const WAVE_MODEL = 'our toys: VITE α = 30, GO g = 1 (motor.js); four cells, f(w) = w², A = 0.1, B = 1, prime 0.04 (c22-code.js)';

// ---- values, the dark side and belief (ch17.D-F) -------------------------------------------------------------------------
export const EXT = extinction({ kind: 'excitor' });
export const INH = extinction({ kind: 'inhibitor' });
export const ONE = shuttle({ way: 'one', trials: 10 });
export const TWO = shuttle({ way: 'two', trials: 10 });
export const REBOUND = Object.freeze([0, 1, 2, 4].map((J) => (J ? steady({ I: 1, J, A: 1, B: 1 }).rebound : 0)));
export const SHUTTLE_MODEL = 'our toy: each half learns fear when shocked and relief when escaped to, rate 0.3 (c22-code.js shuttle)';
const NETS = ['A', 'C', 'E', 'F', 'H', 'B', 'D', 'G'].map(letter);
export const NETS_LOW = art1(NETS, { rho: 0.3 });
export const NETS_MID = art1(NETS, { rho: 0.6 });
export const NETS_HIGH = art1(NETS, { rho: 0.9 });
/** A costly miss: E filed with F's category until a disconfirmation raises vigilance just past the match. */
export const TRACK = matchTracking({ prototypes: [grid(LETTERS.F)], labels: ['F'], input: grid(LETTERS.E), target: 'E', rho0: 0.3 });
export const NET_MODEL = 'our toy: ART 1 on 5×5 letters, vigilance 0.3, 0.6, 0.9; match tracking from 0.3 (art.js)';

// ---- the pond: the same choice as frames for the film (signal.js recurrent, sampled every unit) ------------------------
export const CHOICE_RUN = recurrent(CHOICE_X0.slice(), SIGNALS.faster, { A: 0.1, B: 1, dt: 0.02, T: 60, sampleDt: 1 });
export const CHOICE_RUN_P = recurrent(CHOICE_PRIMED.start.slice(), SIGNALS.faster, { A: 0.1, B: 1, dt: 0.02, T: 60, sampleDt: 1 });
export const PRIME_SIZE = CHOICE_PRIMED.start[0] - CHOICE_X0[0];
export { recurrentAt };
