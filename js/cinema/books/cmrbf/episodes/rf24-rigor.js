/**
 * Station rf24 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself:
 * the vergence from atan against the angle between unit vectors; the derivative against a finite difference; the inscribed angle
 * on 20 arc points; the sign of disparity against inside or outside the circle; the shadows' gap against the disparity formula;
 * the threshold step against η; an enumeration of the match lattice against n²; the random-dot match against its shift; the
 * ordering flip against the lines of sight; the fusion rule over its whole stated domain; ray-traced strips against the formula;
 * the habituative gate's RK4 run against its closed-form rest. Each proof names the premise whose removal breaks it; the station
 * test removes it and watches the proof fail.
 */
import * as B from '../../../../core/cmrbf/binocular.js';
import * as F from '../../../../core/cmrbf/rf24-film.js';
import * as S from '../../../../core/cmrb/stereo.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { P as Pr, fail } from '../../../dive-kit.js';

const I = 0.065;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Vergence by the dot product of the two unit sight vectors, for any eye separation (a premise the proof can drop). */
export const vergenceCheck = (sep = I, vergence = B.vergence) => run(range(20).map((k) => { const Z = 0.1 + 0.5 * k; const a = F.angleByVectors(I, [0, Z]); return [near(a, vergence(sep, Z), 1e-9), `Z ${Z}: vectors ${a}, formula ${vergence(sep, Z)}`]; }));
/** The inscribed angle on 20 front-arc points of a circle of radius scale × R (scale 1: the Vieth-Müller circle). */
export function arcCheck(scale = 1) {
  const h = B.horopter(I, 1); const v = B.vergence(I, 1);
  return run(range(20).map((k) => { const a = ((63 + (57 * k) / 19) * Math.PI) / 180; const R = h.radius * scale; const p = [R * Math.cos(a), h.centre[1] + R * Math.sin(a)]; const s = F.angleByVectors(I, p); return [near(s, v, 1e-12), `point ${k}: ${s} against ${v}`]; }));
}
/** Gate dz/dt = A(1 − z) − λ S z run by RK4 from z = 1. */
export const gateRun = (Sg, A = 0.5, lambda = 1) => rk4((t, z) => [A * (1 - z[0]) - lambda * Sg * z[0]], [1], { dt: 0.01, T: 40 }).at(-1).x[0];
/**
 * Which side of the mark the pole appears on, in each eye: for an eye at x = ex, the pole (0, dp) is right of the mark (m, W) when
 * its image coordinate is the larger. With the true eyes (left at −I/2, right at +I/2) a mark inside the pole's sight lines is
 * seen with the pole to its right by the left eye and to its left by the right eye; leftX and rightX let a test swap the eyes.
 */
export function sideCheck(leftX = -I / 2, rightX = I / 2) {
  const dp = 0.3; const W = 0.6; const half = (I / 2) * ((W - dp) / dp);
  return run(range(20).map((k) => {
    const m = -0.9 * half + (1.8 * half * k) / 19; const right = (ex) => F.imageX(ex, [0, dp]) > F.imageX(ex, [m, W]);
    return [right(leftX) && !right(rightX), `m ${m}: left eye sees the pole ${right(leftX) ? 'right' : 'left'}, right eye ${right(rightX) ? 'right' : 'left'}`];
  }));
}
/** Order of a pole at depth dp on the midline and a wall mark at (m, W) in the two eyes. */
export const flips = (dp, W, m) => { const o = F.order(I, [0, dp], [m, W]); return o.left !== o.right; };

export const PROOFS = Object.freeze({
  'rf24.lighthouses': Pr('vergence: for 20 distances Z from 0.1 to 9.6 m the angle between the two eyes\' unit sight vectors to (0, Z), found by acos of their dot product, equals 2 atan(I/2Z) within 10⁻⁹ degrees (20 cases); without the factor 2 (the half angle) every case fails', () => vergenceCheck()),
  'rf24.drift': Pr('sensitivity: for 20 distances from 0.2 to 6 m a central finite difference of 2 atan(I/2Z) over ±10 μm equals the exact rate I/(Z² + I²/4) within 10⁻⁷ of itself, and the small-angle rate I/Z² exceeds it by exactly the factor 1 + I²/4Z² (20 cases)', () => run(range(20).map((k) => {
    const Z = 0.2 + (5.8 * k) / 19; const h = 1e-5; const fd = ((B.vergence(I, Z - h) - B.vergence(I, Z + h)) * Math.PI) / 180 / (2 * h); const ex = F.vergenceRate(I, Z);
    return [near(fd / ex, 1, 1e-7) && near((I / (Z * Z)) / ex, 1 + (I * I) / (4 * Z * Z), 1e-12), `Z ${Z}: ${fd} against ${ex}`];
  }))),
  'rf24.path': Pr('the inscribed angle: 20 points on the front arc of the Vieth-Müller circle for fixation at 1 m (polar angles 63° to 120° about its centre) each subtend the vergence 3.7229° at the two eyes within 10⁻¹² degrees (20 cases); on a circle 1 percent larger every case fails', () => arcCheck()),
  'rf24.measured': Pr('crossed and uncrossed: for 20 points at 0.90 to 1.10 times the circle\'s radius from its centre (none on it), at directions 70° to 110°, the signed disparity is positive (crossed) exactly when the point lies inside the circle (20 cases)', () => {
    const h = B.horopter(I, 1);
    return run(range(20).map((k) => { const f = [0.9, 0.93, 0.96, 0.98, 0.995, 1.005, 1.02, 1.04, 1.07, 1.1][k % 10]; const a = ((70 + 2 * k) * Math.PI) / 180; const p = [f * h.radius * Math.cos(a), h.centre[1] + f * h.radius * Math.sin(a)]; const inside = Math.hypot(p[0], p[1] - h.centre[1]) < h.radius; const d = B.disparityAt(I, 1, p); return [(d > 0) === inside && Math.abs(d) > 1e-6, `point ${k}: ${d}′, inside ${inside}`]; }));
  }),
  'rf24.shadows': Pr('two shadows: for 20 pairs (post d, wall W) with d from 0.15 to 0.6 m and W − d from 2 to 40 cm, the gap between the lamps\' shadows, found by following each lamp\'s ray through the post to the wall, divided by W, equals I dZ/(Z(Z + dZ)) with Z = d, dZ = W − d within 10⁻¹², and the small-angle shortcut overshoots it by exactly dZ/Z (20 cases)', () => run(range(20).map((k) => {
    const d = 0.15 + (0.45 * k) / 19; const dZ = 0.02 + (0.38 * ((k * 7) % 20)) / 19; const W = d + dZ; const g = F.shadowGap(I, d, W); const s = S.disparity({ I, Z: d, dZ });
    return [near(g.gap / W, s.exact, 1e-12) && near(s.relError, dZ / d, 1e-12) && near(g.ofLeft - g.ofRight, g.gap, 1e-12), `d ${d}, W ${W}: ${g.gap / W} against ${s.exact}`];
  }))),
  'rf24.threshold': Pr('the smallest step: for 20 distances from 0.5 to 50 m, the step η Z²/I at η = 10″ has small-angle disparity exactly η (within 10⁻¹² of it), and its exact disparity falls short of η by the factor 1/(1 + dZ/Z) (20 cases)', () => run(range(20).map((k) => {
    const Z = 0.5 * 100 ** (k / 19); const dZ = S.depthThreshold({ etaArcsec: 10, Z, I }); const s = S.disparity({ I, Z, dZ }); const eta = 10 / 60;
    return [near(s.approxArcmin / eta, 1, 1e-12) && near(s.exactArcmin * (1 + dZ / Z), eta, 1e-12), `Z ${Z}: ${s.approxArcmin}′`];
  }))),
  'rf24d1.threads': Pr('candidates: for n = 1 … 20 identical features at 0 … n − 1 in each eye, enumerating every left-right pairing (matchLattice) gives n² pairings of which exactly n join equal places, the count candidates(n) states (20 cases)', () => run(range(20).map((k) => {
    const n = k + 1; const xs = range(n); const ms = S.matchLattice(xs, xs); const c = S.candidates(n); const ok = ms.filter((m) => m.i === m.j).length;
    return [ms.length === c.total && ok === c.correct && ms.length - ok === c.false, `n ${n}: ${ms.length}, ${ok}`];
  }))),
  'rf24d1.dots': Pr('a random-dot stereogram: for 20 seeds and shifts 1, 2 or 3 of a 16 × 16 image with a central 6 × 6 square, the disparity that matches every cell of the square is the shift and every cell outside it (the uncovered strip aside) matches at 0, while at 0 the square agrees only about half the time, by chance (20 cases)', () => run(range(20).map((k) => {
    const shift = 1 + (k % 3); const r = F.rds2d({ n: 16, lo: 5, hi: 11, seed: 11 + 37 * k, shift }); const sq = (x, y) => x >= r.lo && x < r.hi && y >= r.lo && y < r.hi; const out = (x, y) => !sq(x, y) && !(y >= r.lo && y < r.hi && x >= r.hi && x < r.hi + shift);
    const s0 = F.match2d(r.left, r.right, 0, sq);
    return [F.match2d(r.left, r.right, shift, sq) === 1 && F.match2d(r.left, r.right, 0, out) === 1 && s0 > 0.2 && s0 < 0.8, `seed ${11 + 37 * k}: square at 0 ${s0}`];
  }))),
  'rf24d1.rules': Pr('ordering: a pole at depth dp on the midline before a wall at W; for 20 wall marks at lateral m, the pole and the mark swap order between the two eyes exactly when the mark lies between the pole\'s two lines of sight on the wall, |m| < (I/2)(W − dp)/dp (20 cases)', () => {
    const dp = 0.3; const W = 0.6; const half = (I / 2) * ((W - dp) / dp);
    return run(range(20).map((k) => { const m = -0.06 + (0.12 * k) / 19 + 0.0013; const between = Math.abs(m) < half; return [flips(dp, W, m) === between, `m ${m}: between ${between}`]; }));
  }),
  'rf24d1.sides': Pr('which side: for 20 wall marks inside the pole\'s two sight lines (pole 0.3 m, wall 0.6 m), the left eye (at −I/2) sees the pole to the right of the mark and the right eye (at +I/2) sees it to the left, by comparing image coordinates (x − e)/z (20 cases); with the eyes swapped every case fails', () => sideCheck()),
  'rf24d1.blind': Pr('the venetian blind: over the 9 candidate pairings within |d| ≤ 2 of bars 0, 3, 6, 9 (left) and 0, 2, 4, 6, 8, 10 (right), a pairing is removed exactly when it is not a fixation match and shares a left or a right bar with one (the whole stated domain)', () => {
    const v = S.venetianBlind(); const all = S.matchLattice([0, 3, 6, 9], [0, 2, 4, 6, 8, 10], { dmax: 2 }); const fix = all.filter((m) => m.d === 0);
    return run(all.map((m) => { const should = m.d !== 0 && fix.some((f) => f.xL === m.xL || f.xR === m.xR); const removed = v.removed.some((r) => r.xL === m.xL && r.xR === m.xR); return [should === removed, `(${m.xL}, ${m.xR}): removed ${removed}`]; }));
  }, { cases: 9, domain: 'the 9 candidate pairings within |d| ≤ 2 of the venetian-blind bars' }),
  'rf24d1.network': Pr('cooperation and competition: for 20 input gains from 0.10 to 0.48 a unit for each candidate strength, the recurrent shunting network on the three-feature display ends with every true match (d = 0) above every false one, and the discrete filter keeps exactly the true three (20 cases)', () => run(range(20).map((k) => {
    const gain = 0.1 + 0.02 * k; const t = S.threeRectangles({ gain }); const tr = t.activity.filter((_, i) => t.matches[i].d === 0); const fa = t.activity.filter((_, i) => t.matches[i].d !== 0);
    return [Math.min(...tr) > Math.max(...fa) && t.keep.every((kp, i) => kp === (t.matches[i].d === 0)), `gain ${gain}: ${Math.min(...tr)} against ${Math.max(...fa)}`];
  }))),
  'rf24d2.dunes': Pr('fusion: for every separation D = 0.1, 0.2, … 2.0 of two equal Gaussian dunes of width σ = 0.5, the summed sand has one summit exactly when D ≤ 2σ = 1 (the whole stated domain of 20 separations)', () => run(range(20).map((k) => {
    const D = (k + 1) / 10; const s = S.sizeDisparity({ D, sigma: 0.5 }); return [s.fuses === (D <= 1 + 1e-12), `D ${D}: ${s.peaks.length} summit(s)`];
  })), { cases: 20, domain: 'separations 0.1 to 2.0 in steps of 0.1 at σ = 0.5' }),
  'rf24d2.fence': Pr('one eye alone: for 20 pairs (edge Z, wall Zb), rays traced from each eye past the edge land I(Zb − Z)/Z apart on the wall, and the left eye\'s ray lands to the right of the right eye\'s, so the strip beyond the right edge is the right eye\'s alone (20 cases)', () => run(range(20).map((k) => {
    const Z = 0.3 + 0.05 * k; const Zb = Z + 0.1 + 0.03 * ((k * 3) % 20); const s = F.stripLandings(I, Z, Zb, 0.02);
    return [near(s.width, B.monocularStrip(I, Z, Zb), 1e-12) && s.left > s.right, `Z ${Z}, Zb ${Zb}: ${s.width}`];
  }))),
  'rf24d2.bells': Pr('fatigue: for 20 signals S from 0.1 to 4, an RK4 run of the gate dz/dt = A(1 − z) − λ S z (A = 0.5, λ = 1) from z = 1 settles at A/(A + λS) within 10⁻⁶ (20 cases); with no recovery term (A = 0) it would drain to 0 instead', () => run(range(20).map((k) => {
    const Sg = 0.1 + (3.9 * k) / 19; const z = gateRun(Sg); return [near(z, S.rivalryGate(Sg).z, 1e-6) && near(z, 0.5 / (0.5 + Sg), 1e-6), `S ${Sg}: ${z}`];
  }))),
});
