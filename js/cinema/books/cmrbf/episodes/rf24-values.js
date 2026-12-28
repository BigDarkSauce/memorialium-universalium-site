/**
 * Station rf24 (book cmrbf): every number its films show, computed from js/core/cmrbf/binocular.js, the station's own
 * js/core/cmrbf/rf24-film.js and the read-only cmrb core stereo.js, rounded half up for the screen. Nothing is typed by hand
 * but the inputs: the interocular distance I = 6.5 cm (a round adult value; a survey of 3976 US Army adults averaged 63.36 mm,
 * Murray, Hunfalvay and Bolte 2017 citing Dodgson 2004), the stereo threshold eta = 10 arcseconds (a good, practised
 * observer reaches a few arcseconds, Westheimer 2011), the fusion model's sigma = 0.5, the rivalry toy's parameters, and the
 * measured fusion range of Georgeson and Wallis (2014) for blurred edges, 2.4 B + 3 arcmin, said on screen as such.
 */
import * as B from '../../../../core/cmrbf/binocular.js';
import * as F from '../../../../core/cmrbf/rf24-film.js';
import * as S from '../../../../core/cmrb/stereo.js';
import { fmt } from './rf07-values.js';

export { B, F, S, fmt };
const f1 = (x) => fmt(x, 1); const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);
/** Our interocular distance, metres, and the measured mean it stands for (mm). */
export const I = 0.065;
export const IPD = Object.freeze({ ours: '6.5', survey: f2(63.36 / 10), n: '3976' }); // 6.5 cm; 6.34 cm (US Army survey)
export const ETA = 10; // arcseconds
const ARCMIN = Math.PI / (180 * 60);

// ---- vergence -------------------------------------------------------------------------------------------------------------------
export const VZ = Object.freeze([0.25, 0.5, 1, 2, 6]);
export const VERG = Object.freeze({
  deg: VZ.map((z) => f2(B.vergence(I, z))), // 14.81 7.44 3.72 1.86 0.62
  fine: f4(B.vergence(I, 1)), // 3.7229
  small: [0.25, 6].map((z) => f3(100 * ((2 * I) / (2 * z) / (B.vergence(I, z) * (Math.PI / 180)) - 1))), // the small-angle shortcut's excess, percent: 0.563 0.001
});
const S05 = B.vergenceSensitivity(I, 0.5); const S6 = B.vergenceSensitivity(I, 6);
export const SENS = Object.freeze({
  d05: f2(S05.derivative), e05: f2(S05.exact), d6: f3(S6.derivative), e6: f3(S6.exact), // 8.94 8.73 0.062 0.062
  sec6: f2(S6.derivative * 60), // 3.72 arcseconds
  ratio: fmt((6 / 0.5) ** 2, 0), // 144
  eta: String(ETA), etaMin: f3(ETA / 60), // 10, 0.167 arcmin
});
// a finger at 20 cm while the eyes fixate a door at 3 m: its disparity
export const FINGER = Object.freeze({ door: f2(B.vergence(I, 3)), finger: f2(B.vergence(I, 0.2)), disp: f2(F.diplopiaDeg ? F.diplopiaDeg(I, 3, 0.2) : B.vergence(I, 0.2) - B.vergence(I, 3)) }); // 1.24 18.46 17.22

// ---- the horopter -------------------------------------------------------------------------------------------------------------------
const H1 = B.horopter(I, 1);
export const HOR = Object.freeze({ c: fmt(H1.centre[1], 5), r: fmt(H1.radius, 5), half: fmt(I / 2, 4) }); // 0.49947 0.50053 0.0325
/** The 20 front-arc points of the proof (polar angles 63° to 120° about the centre) and the angles they subtend. */
export const ARC = Object.freeze(Array.from({ length: 20 }, (_, k) => { const a = ((63 + (57 * k) / 19) * Math.PI) / 180; return Object.freeze([H1.radius * Math.cos(a), H1.centre[1] + H1.radius * Math.sin(a)]); }));
const ARC_ANG = ARC.map((p) => F.angleByVectors(I, p));
export const ARCV = Object.freeze({ deg: f4(ARC_ANG[0]), worst: Math.max(...ARC_ANG.map((a) => Math.abs(a - B.vergence(I, 1)))) });
export const CROSS = Object.freeze({ near: f2(B.disparityAt(I, 1, 0.9)), far: f2(B.disparityAt(I, 1, 1.1)), nearDeg: f4(F.angleByVectors(I, [0, 0.9])), farDeg: f4(F.angleByVectors(I, [0, 1.1])) }); // +24.80 −20.29

// ---- disparity --------------------------------------------------------------------------------------------------------------------
const D1 = S.disparity({ I, Z: 1, dZ: 0.01 }); const D2 = S.disparity({ I, Z: 2, dZ: 0.01 });
export const DISP = Object.freeze({
  exact: f2(D1.exactArcmin), approx: f2(D1.approxArcmin), rel: f3(D1.relError), // 2.21 2.23 0.010
  exact2: f3(D2.exactArcmin), rel2: f3(D2.relError), // 0.556 0.005
  atan: f3((B.vergence(I, 1) - B.vergence(I, 1.01)) * 60), // 2.210 by subtracting the exact angles
  sec10: f3(S.disparity({ I, Z: 10, dZ: 0.01 }).exactArcmin * 60), // 1.339 arcseconds at 10 m
});
export const TZ = Object.freeze([1, 2, 10, 50]);
const TH = TZ.map((z) => S.depthThreshold({ etaArcsec: ETA, Z: z, I }));
export const THR = Object.freeze({ mm: TH.slice(0, 3).map((m) => f2(1000 * m)), far: f2(TH[3]), ratio: f1(TH[1] / TH[0]) }); // 0.75 2.98 74.59 mm; 1.86 m; 4.0
/** One arcminute of disparity as depth (cm) at 0.5 m and at 2 m: dZ = δ Z²/I. */
const one = (z) => (ARCMIN * z * z) / I;
export const REL = Object.freeze({ cm: [0.5, 2].map((z) => f2(100 * one(z))), ratio: fmt(one(2) / one(0.5), 0) }); // 0.11 1.79; 16

// ---- correspondence (dive 1) -----------------------------------------------------------------------------------------------------------
export const CAND = Object.freeze([2, 3, 4, 10].map((n) => { const c = S.candidates(n); return Object.freeze({ n, total: String(c.total), correct: String(c.correct), wrong: String(c.false), share: f2(c.false / c.total) }); }));
export const DOTS = (() => {
  const r = F.rds2d({ n: 16, lo: 5, hi: 11 }); const sq = (x, y) => x >= r.lo && x < r.hi && y >= r.lo && y < r.hi; const out = (x, y) => !sq(x, y) && !(y >= r.lo && y < r.hi && x >= r.hi && x < r.hi + r.shift);
  const best = (inside) => { let bd = 0; let bf = -1; for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4]) { const f = F.match2d(r.left, r.right, d, inside); if (f > bf + 1e-12) { bf = f; bd = d; } } return { d: bd, f: bf }; };
  const c = best(sq); const o = best(out);
  return Object.freeze({ r, sq, out, centre: c.d, centreF: f2(c.f), surround: o.d, surroundF: f2(o.f), zeroInCentre: f2(F.match2d(r.left, r.right, 0, sq)), cells: String(r.n * r.n), side: String(r.hi - r.lo) });
})(); // 2 (1.00) in the square, 0 (1.00) outside it
export const BLIND = (() => { const v = S.venetianBlind(); return Object.freeze({ v, ratio: f1(v.periodRatio), ds: v.nearest.map((m) => m.d), total: String(v.kept.length + v.removed.length), removed: String(v.removed.length), kept: String(v.kept.length) }); })();
export const NET = (() => { const t = S.threeRectangles(); return Object.freeze({ t, strength: t.strength, act: t.activity.map(f3), right: t.activity.filter((_, k) => t.keep[k]).map(f3), d1: f3(t.activity[1]), d2: f3(t.activity[2]) }); })(); // 0.494 0.447 0.494; 0.142 0.069

// ---- fusion, hiding, rivalry (dive 2) ------------------------------------------------------------------------------------------------
export const SIGMA = 0.5;
export const FUSE_D = Object.freeze([0.5, 1, 1.5]);
export const FUSE = Object.freeze({
  limit: f1(S.fusionLimit(SIGMA)), // 1.0
  curv: FUSE_D.map((D) => f3(S.sizeDisparity({ D, sigma: SIGMA }).curvature)), // −5.295 0.000 3.247
  peaks: f3(S.sizeDisparity({ D: 1.5, sigma: SIGMA }).peaks[1]), // 0.732
});
/** Georgeson and Wallis (2014): fusion range for blurred edges 2.4 B + 3 arcmin (four observers, 200 ms flashes). */
export const PANUM = Object.freeze({ sharp: ['5', '10'], B: [8, 32], range: [8, 32].map((b) => f1(2.4 * b + 3)), ratio: f2((2.4 * 32 + 3) / (2.4 * 8 + 3)), exponent: '0.77' }); // 22.2 79.8, 3.59
export const STRIP = Object.freeze({ cm: f1(100 * B.monocularStrip(I, 0.25, 0.5)), traced: f1(100 * F.stripLandings(I, 0.25, 0.5).width) }); // 6.5 6.5, the fence at 25 cm, the wall at 50 cm as drawn
export const DAVINCI = (() => { const d = S.davinci(S.NAKAYAMA_SHIMOJO); const near = d.closed.find((c) => c.d > 0); const far = d.closed.find((c) => c.d < 0); return Object.freeze({ d, matches: String(d.matches.length), near, far }); })();
const G = S.rivalryGate(1);
export const GATE = Object.freeze({ z: f3(G.z), tau: f3(G.tau), rec: f2(G.recoveryTau) }); // 0.333 0.667 2.00
const R1 = S.rivalryRun(); const R2 = S.rivalryRun({ contrast: 2 });
export const RIVAL = Object.freeze({ n: String(R1.switches.length), mean: f2(R1.meanDominance), mean2: f2(R2.meanDominance), r1: R1 }); // 12 2.50 1.66
void f4;
