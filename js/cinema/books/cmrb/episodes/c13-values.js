/**
 * Film c13 (book cmrb) and its dives: every number they show, computed once at import by js/core/cmrb (heading, gauss, gate)
 * and shown with fmt (half up on the decimal value). Our own parameters are named here and labelled on screen as our models:
 * the twelve-patch field of the two instruments, the snow geometry, the vane population, the steering widths and the 0.6
 * obstacle, the pursuit gain and leak, the transient rates, the four-cell template toy.
 */
import * as H from '../../../../core/cmrb/heading.js';
import * as Gs from '../../../../core/cmrb/gauss.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { H, Gs };
export const DEG = Math.PI / 180;
export const f0 = (x) => fmt(x, 0);
export const f1 = (x) => fmt(x, 1);
export const f2 = (x) => fmt(x, 2);
export const f3 = (x) => fmt(x, 3);
/** A signed number with a true minus sign. */
export const sg = (x, d = 2) => { const s = fmt(x, d); return s.startsWith('-') ? `−${s.slice(1)}` : (Number(s) > 0 ? `+${s}` : s); };
/** A number with a true minus sign and no plus. */
export const mn = (x, d = 2) => { const s = fmt(x, d); return s.startsWith('-') ? `−${s.slice(1)}` : s; };

// ---------------- two instruments: subtract against add (ch09.A) ---------------------------------------------------------
/** Our field: twelve patches of the river, each with a drift direction (degrees, 0 = downstream). */
export const PATCHES = 12;
/** The skimmer (navigation) reads Σ G(φ_i − ref; σ = 38): every patch's MT+ response to the common drift ref, added. */
export const skim = (dirs, ref = 0) => dirs.reduce((a, d) => a + H.mtTuning(d, ref), 0);
export const UNIFORM = Object.freeze(Array(PATCHES).fill(0));
export const CROSS = Object.freeze(UNIFORM.map((d, i) => (i === 7 ? 90 : d)));
export const H_UNIFORM = skim(UNIFORM);
export const H_CROSS = skim(CROSS);
/** A leaf carried downstream through water flowing back upstream: the skimmer, aligned with the water, reads its drift. */
export const AGAINST = Object.freeze(UNIFORM.map((d, i) => (i === 7 ? 0 : 180)));
export const H_AGAINST = skim(AGAINST, 180);
/** The sieve (tracking) at the crossing leaf, preferring its direction: centre carries it, surround does not. */
export const R_UNIFORM = H.tracking({ Cpref: 1, Canti: 0, Spref: 1, Santi: 0 });
export const R_STILL = H.tracking({ Cpref: 1, Canti: 0, Spref: 0, Santi: 0 });
export const R_AGAINST = H.tracking({ Cpref: 1, Canti: 0, Spref: 0, Santi: 1 });

// ---------------- snow: optic flow and the focus of expansion (ch09.B) ---------------------------------------------------
export const TZ = 2; // m/s, the book's walking pace in the rotation data
export const FLOW5 = H.flow(0.1, 0, 5, [0, 0, TZ]);
export const FLOW20 = H.flow(0.1, 0, 20, [0, 0, TZ]);
export const FLOW2 = H.flow(0.1, 0, 2, [0, 0, TZ]);
export const TX = 0.2; // m/s sideways, our case
export const FOE_SIDE = H.focusOfExpansion([TX, 0, TZ]);
/** Flow at the sideways focus for four depths: all zero. */
export const FOE_ZEROS = Object.freeze([1, 3, 7, 50].map((Z) => H.flow(FOE_SIDE.x0, 0, Z, [TX, 0, TZ]).u));

// ---------------- head turn: the false focus (ch09.C) --------------------------------------------------------------------
export const OMEGA = 1 * DEG; // 1 deg/s in rad/s
export const DEPTHS = Object.freeze([2, 5, 10, 20]);
export const SHIFTS = Object.freeze(DEPTHS.map((Z) => H.falseFocus({ x0: 0, omega: OMEGA, Z, Tz: TZ }).shiftDeg));
export const RESID09 = H.efferenceResidual({ g: 0.9, omega: OMEGA, Z: 10, Tz: TZ });
export const RESID08 = H.efferenceResidual({ g: 0.8, omega: OMEGA, Z: 10, Tz: TZ });
/** Doubling both rates leaves the shift as it was: the ratio governs (Li, Sweet and Stone). */
export const SHIFT_DOUBLE = H.falseFocus({ x0: 0, omega: 2 * OMEGA, Z: 10, Tz: 2 * TZ }).shiftDeg;

// ---------------- log-polar map (ch09.D) ---------------------------------------------------------------------------------
export const K = 0.35; // our expansion rate on the plate (1/s)
export const SPIRAL = H.centredCorticalFlow({ k: 1, Omega: 1 });
export const HALF = H.centredCorticalFlow({ k: 1, Omega: 0.5 });
export const EXPAND = H.centredCorticalFlow({ k: 1, Omega: 0 });
export const ROTATE = H.centredCorticalFlow({ k: 0, Omega: 1 });
/** Off-centre expansion about z0 = 1 seen at four places and far away (speeds in units of k, directions in degrees). */
export const OFF = Object.freeze([[2, 0], [-2, 0], [0, 2], [0, -2], [10, 0]].map((z) => H.offCentreCorticalFlow(z, [1, 0], 1)));
/** A laminar retinal drift c = 1 seen in cortex at z = 1, i, -1, 2: direction and speed of c/z. */
export const LAMINAR = Object.freeze([[1, 0], [0, 1], [-1, 0], [2, 0]].map((z) => { const w = H.toCortex(z, [1, 0]); return { w, speed: Math.hypot(...w), dirDeg: Math.atan2(w[1], w[0]) / DEG }; }));

// ---------------- vanes: MT+ tuning, MSTd population (ch09.E) ------------------------------------------------------------
export const MT_SIGMA = H.MT_SIGMA;
export const MSTD_SIGMA = H.MSTD_SIGMA;
export const AT45 = H.mtTuning(45, 0);
export const AT90 = H.mtTuning(90, 0);
export const FWHM = Gs.fwhm((x) => H.mtTuning(x, 0), 0, -180, 180);
export const POP7 = H.populationReadout(7);
/** Ground-plane toy: eccentricities 0 to 1 and the mean cortical direction (our sampling; not phase3's numbers). */
export const ECC = Object.freeze([0, 0.25, 0.5, 0.75, 1]);
export const GROUND = Object.freeze(ECC.map((e) => H.groundPlaneDirection(e)));
/** Twelve brass vanes, MSTd cells tuned every 30 deg over the spiral circle with the book's 61 deg width (our toy). */
export const VANE_PREFS = Object.freeze(Array.from({ length: 12 }, (_, i) => -180 + 30 * i + 30));
export const vaneRates = (dirDeg, sigma = MSTD_SIGMA) => VANE_PREFS.map((p) => H.mtTuning(dirDeg, p, sigma));
export const vaneRead = (dirDeg, sigma = MSTD_SIGMA) => {
  const r = vaneRates(dirDeg, sigma); let sx = 0; let sy = 0; let best = 0;
  r.forEach((v, i) => { sx += v * Math.cos(VANE_PREFS[i] * DEG); sy += v * Math.sin(VANE_PREFS[i] * DEG); if (v > r[best]) best = i; });
  return { rates: r, vectorDeg: Math.atan2(sy, sx) / DEG, top: VANE_PREFS[best] };
};
export const VANE_READS = Object.freeze(GROUND.map((d) => vaneRead(d)));

// ---------------- pursuit (ch09.I, J) -------------------------------------------------------------------------------------
export const PG = 10; // per second, our loop gain
export const PT = 10; // deg/s, the target
export const PL = 1; // per second, our leak
export const PURSUIT = Object.freeze([0.1, 0.2, 0.5].map((t) => H.pursuit(t, { g: PG, T: PT })));
export const LEAKY = H.pursuit(1e3, { g: PG, T: PT, l: PL });
export const PREDICT = Object.freeze([0, 5, 10].map((eye) => H.predictiveDrive({ target: PT, eye })));
export const EXTRA = H.extraretinal({ gain: 0.9, speed: PT });

// ---------------- steering (ch09.K) ---------------------------------------------------------------------------------------
export const SIG = 20; export const SIG_O = 10; export const AMP_O = 0.6;
export const ST_FIRST = H.steer({ heading: 0, goal: 20 });
export const ST_SEQ = Object.freeze(H.steerSequence({ heading: 0, goal: 20, steps: 4 }));
export const ST_O8 = H.steer({ heading: 0, goal: 20, obstacle: 8 });
export const ST_O12 = H.steer({ heading: 0, goal: 20, obstacle: 12 });
export const ST_O10 = H.steer({ heading: 0, goal: 20, obstacle: 10 });
export const ST_50 = H.steer({ heading: 0, goal: 50 });
export const ST_40 = H.steer({ heading: 0, goal: 40 });
export const ST_50B = H.steer({ heading: 0, goal: 50, goalAmp: 1.2 });
export const CURV40 = Gs.midpointCurvature(20, SIG);
export const CURV50 = Gs.midpointCurvature(25, SIG);
export const FW5 = H.fajenWarrenStiffness(5);
export const FW_RUN = H.fajenWarrenRun({ phi0: 0, goal: 20, dGoal: 5, dt: 0.01, Tend: 4 });
export const FW_REP = Object.freeze([2, 5, 10, 20].map((a) => H.fajenWarrenRepulsion(a, 4)));
/** The steering profile S(φ) for an input, sampled. */
export const profileAt = (input, phis) => H.steeringProfile(input, phis);

// ---------------- dive 1: space variance, STARS, double opponency (ch09.F, G, H) ------------------------------------------
export const SPREAD = H.spreadFor(MT_SIGMA, MSTD_SIGMA);
export const TOY10 = H.pooledWidth(10, SPREAD);
export const TOY160 = H.pooledWidth(160, SPREAD);
/** The single-opponent cell and the additive cell in the same three cases. */
export const CASES3 = Object.freeze([
  { name: 'uniform drift', m: { Cpref: 1, Canti: 0, Spref: 1, Santi: 0 } },
  { name: 'object, still ground', m: { Cpref: 1, Canti: 0, Spref: 0, Santi: 0 } },
  { name: 'object, counter ground', m: { Cpref: 1, Canti: 0, Spref: 0, Santi: 1 } },
].map((c) => ({ ...c, r: H.tracking(c.m) })));
export const R_LEFT = H.tracking({ Cpref: 0, Canti: 1, Spref: 0, Santi: 0 });

// ---------------- dive 2: pursuit, prediction, heading's aperture problem (ch09.I, J, L) ----------------------------------
export const TRANSIENT = Object.freeze([0, 0.5, 1, 2, 5].map((t) => H.transientGate(t, { I: 1 })));
export const TRANSIENT_STEADY = H.transientGate(1e3, { I: 1 });
export const TRANSIENT_DOUBLE = H.transientGate(1e3, { I: 2 });
export const TEMPLATE = Object.freeze([1, 1, 0, 0]);
export const ART_MATCH = H.artTemplate([1, 1, 1, 1], TEMPLATE);
export const ART_ALONE = H.artTemplate([0, 0, 0, 0], TEMPLATE);
export const ART_EXCITE = H.artTemplate([1, 1, 1, 1], TEMPLATE, { c: 0 });
