/**
 * Station rf03 (book cmrbf): every number its films and dives show, computed once from js/core/cmrbf/integral.js,
 * js/core/cmrbf/rf03-film.js and the cmrb cores motor.js, gwave.js and shunting.js, then rounded half up for the screen
 * (js/core/cmrb/round.js). Nothing is typed by hand except the parameters, which are the plan's (section 4, rf03) or ours
 * (labelled "our model" on screen). Minus signs on screen are the true minus (−).
 */
import * as I from '../../../../core/cmrbf/integral.js';
import * as R from '../../../../core/cmrbf/rf03-film.js';
import { oneSided } from '../../../../core/cmrbf/derivative.js';
import { goIntegral, synchrony, toy } from '../../../../core/cmrb/motor.js';
import { halfTime, flashPair, integrateFlashes } from '../../../../core/cmrb/gwave.js';
import { kernelNetwork } from '../../../../core/cmrb/shunting.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export const fmt = (x, d = 2) => fmt0(x, d).replace(/^-/, '−');
export const sq = (x) => x * x;
export { I, R };

// ---- cups: x² on [0, 1] -------------------------------------------------------------------------------------------------
export const AT = { left: 0, right: 1, mid: 0.5 };
export const SUM4 = { left: I.riemann(sq, 0, 1, 4, 0), right: I.riemann(sq, 0, 1, 4, 1), mid: I.riemann(sq, 0, 1, 4, 0.5) };
export const SUM4_SHOW = { left: fmt(SUM4.left, 5), right: fmt(SUM4.right, 5), mid: fmt(SUM4.mid, 6) }; // 0.21875 0.46875 0.328125
export const SUM100_SHOW = { left: fmt(I.riemann(sq, 0, 1, 100, 0), 5), right: fmt(I.riemann(sq, 0, 1, 100, 1), 5), mid: fmt(I.riemann(sq, 0, 1, 100, 0.5), 6) }; // 0.32835 0.33835 0.333325
export const THIRD = fmt(1 / 3, 4);
export const NS = [4, 16, 64, 256];
export const ERR = NS.map((n) => ({ n, left: 1 / 3 - I.riemann(sq, 0, 1, n, 0), mid: 1 / 3 - I.riemann(sq, 0, 1, n, 0.5) }));
export const ERR_LEFT = ERR.map((e) => fmt(e.left, 4)); // 0.1146 0.0306 0.0078 0.0020
export const RATIO_LEFT = ERR.slice(1).map((e, i) => fmt(ERR[i].left / e.left, 1)); // ≈ 3.7 3.9 4.0
export const RATIO_MID = ERR.slice(1).map((e, i) => fmt(ERR[i].mid / e.mid, 1)); // 16.0 each
export const GAP = [4, 100].map((n) => fmt(I.riemann(sq, 0, 1, n, 1) - I.riemann(sq, 0, 1, n, 0), 2)); // 0.25 0.01
export const GAP_RULE = [4, 100].map((n) => fmt((sq(1) - sq(0)) / n, 2));
// additivity: the four midpoint cups split at ½
export const HALVES = { a: I.riemann(sq, 0, 0.5, 2, 0.5), b: I.riemann(sq, 0.5, 1, 2, 0.5) };
export const HALVES_SHOW = { a: fmt(HALVES.a, 7), b: fmt(HALVES.b, 7), sum: fmt(HALVES.a + HALVES.b, 6) }; // 0.0390625 0.2890625 0.328125
// the maximum is not linear: f = x, g = 1 − x on [0, 1]
const maxOn = (f) => { let m = -Infinity; for (let k = 0; k <= 1000; k += 1) m = Math.max(m, f(k / 1000)); return m; };
export const MAXES = { f: fmt(maxOn((x) => x), 0), g: fmt(maxOn((x) => 1 - x), 0), add: fmt(maxOn((x) => x) + maxOn((x) => 1 - x), 0), sum: fmt(maxOn((x) => x + (1 - x)), 0) }; // 1 1 2 1

// ---- float: the fundamental theorem --------------------------------------------------------------------------------------
/** The accumulated area F(x) = ∫₀ˣ t² dt by a 2000-strip midpoint sum (not by the antiderivative). */
export const Facc = (x) => (x <= 0 ? 0 : I.riemann(sq, 0, x, 2000, 0.5));
export const STRIP_H = [0.1, 0.01, 0.001];
export const STRIP = STRIP_H.map((h) => fmt((Facc(0.5 + h) - Facc(0.5)) / h, 4)); // 0.3033 0.2550 0.2505
export const F_AT = fmt(sq(0.5), 2); // 0.25
export const ANTI = fmt(1 ** 3 / 3 - 0, 4); // 0.3333
export const JUMP = oneSided((x) => Math.max(0, x - 1), 1, 1e-4); // F of a unit jump at 1: slopes 0 and 1
export const JUMP_SHOW = { left: fmt(JUMP.left, 0), right: fmt(JUMP.right, 0) };
export const EXPI = [1, 3].map((T) => fmt(I.expIntegral(1, T), 4)); // 0.6321 0.9502
export const EXPI_SUM = [1, 3].map((T) => fmt(I.riemann((t) => Math.exp(-t), 0, T, 4000, 0.5), 4)); // the same by a sum
export const EXP_LIMIT = fmt(1 / 1, 0);
export const LN_TAIL = [10, 100].map((T) => ({ T, sum: fmt(I.riemann((t) => 1 / t, 1, T, 20000, 0.5), 4), ln: fmt(Math.log(T), 4) })); // 2.3026 4.6052

// ---- walk: position from velocity --------------------------------------------------------------------------------------
export const WALK = fmt(I.riemann((t) => t, 0, 2, 200, 0.5), 4); // 2.0000
export const BACK = { disp: fmt(I.riemann((t) => 1 - t, 0, 2, 200, 0.5), 4), path: fmt(R.pathLength((t) => 1 - t, 0, 2), 4) }; // 0.0000 1.0000
export const posT = (t) => 0.5 * t * t; // P(t) = ∫₀ᵗ u du (the walk with v = t)
export const posBack = (t) => t - 0.5 * t * t;

// ---- tanks: synchrony in a reach (G = t, our depths) -------------------------------------------------------------------
export const GO = { g: 1, p: 1 };
export const DEPTHS = [0.6, 0.3, 0.45];
export const S2 = fmt(goIntegral(GO, 2), 4); // 2.0000
export const AT_S2 = synchrony(DEPTHS, goIntegral(GO, 2));
export const AT_S2_SHOW = AT_S2.map((d) => fmt(d, 4)); // 0.0812 0.0406 0.0609
export const KEEP = fmt(Math.exp(-goIntegral(GO, 2)), 4); // 0.1353
export const RATIO_S2 = fmt(AT_S2[0] / AT_S2[1], 1); // 2.0
export const OWN_G = [1, 2, 0.5];
export const OWN_FR = R.fractionsCovered(OWN_G, 1).map((f) => fmt(f, 2)); // 0.39 0.63 0.22
export const depthAt = (D0, t) => synchrony([D0], goIntegral(GO, t))[0];

// ---- dive 1: the bell (motor.toy) ---------------------------------------------------------------------------------------
export const TOY = [1, 4].map((g) => { const t = toy(g); return { g, tPeak: fmt(t.tPeak, 4), peak: fmt(t.peak, 4), tHalf: fmt(t.tHalf, 4), t98: fmt(t.t98, 4), SR: fmt(t.SR, 4) }; });
export const speed = (t, g = 1, D0 = 1) => D0 * g * t * Math.exp(-0.5 * g * t * t);

// ---- dive 2: leaky memory ------------------------------------------------------------------------------------------------
export const MEAN = I.meanValue((t) => Math.exp(-t), 0, 2, 2000);
export const MEAN_SHOW = fmt(MEAN, 4); // 0.4323
export const MEAN_C = fmt(-Math.log(MEAN), 4); // where e^(−c) equals the mean: 0.8387
export const ENDS = [fmt(1, 4), fmt(Math.exp(-2), 4)]; // 1.0000 0.1353
export const FLASH = { A: 10, J: 1, T: 0.1 };
export const FLASH_SHOW = [fmt(I.leakyFlash(FLASH, 0.1), 4), fmt(I.leakyFlash(FLASH, 0.2), 4)]; // 0.0632 0.0233
export const SHARE = [1, 3].map((k) => fmt(R.weightShare(FLASH.A, k / FLASH.A), 4)); // 0.6321 0.9502
export const CROSS = fmt(halfTime({ T: 0.1, ISI: 0.1, A: 10 }), 4); // 0.2209
export const CROSS_LEVEL = fmt(flashPair({ A: 10, J: 1, T: 0.1, ISI: 0.1 })(halfTime({ T: 0.1, ISI: 0.1, A: 10 })).x0, 5); // 0.01887
export const CROSS_RK4 = fmt(integrateFlashes({ A: 10, J: 1, T: 0.1, ISI: 0.1, dt: 0.001, tEnd: 0.4 }).crossing, 5); // 0.22091
export const CROSS_ISI = [0.05, 0.2].map((ISI) => fmt(halfTime({ T: 0.1, ISI, A: 10 }), 4)); // 0.1825 0.3082
export const CROSS_SLOW = fmt(halfTime({ T: 0.1, ISI: 0.1, A: 5 }), 4); // 0.2428
export const PERFECT = R.crossScan({ A: 0, J: 1, T: 0.1, ISI: 0.1 }, 1e-4, 0.29); // null: never before the end of flash 2
export const trace = (t, on, A = 10, J = 1, T = 0.1) => { const s = t - on; if (s <= 0) return 0; const top = (J / A) * (1 - Math.exp(-A * Math.min(s, T))); return s <= T ? top : top * Math.exp(-A * (s - T)); };

// ---- dive 3: sliding sums ------------------------------------------------------------------------------------------------
export const STEP = [0, 0, 0, 1, 1, 1];
export const BLUR = [0.25, 0.5, 0.25];
export const BLURRED = I.convolve(STEP, BLUR, { edge: 'clamp' });
export const BLURRED_SHOW = BLURRED.map((v) => fmt(v, 2)); // 0.00 0.00 0.25 0.75 1.00 1.00
export const FLAT = I.convolve([3, 3, 3, 3], BLUR).map((v) => fmt(v, 0)); // 3 3 3 3
export const TWO = [1, 1, 1, 1, 2, 2, 2, 2];
export const EDGE = [-0.5, 1, -0.5];
export const EDGED = I.convolve(TWO, EDGE);
export const EDGED_SHOW = EDGED.map((v) => fmt(v, 2)); // 0.00 0.00 0.00 −0.50 0.50 0.00 0.00 0.00
export const EDGED10 = I.convolve(TWO.map((v) => 10 * v), EDGE).map((v) => fmt(v, 2)); // … −5.00 5.00 …
export const SHUNT_P = { A: 1, B: 1, D: 1 };
export const SHUNT = [1, 10].map((k) => kernelNetwork(TWO.map((v) => k * v), [1], [0, 0.5], SHUNT_P).map((v) => fmt(v, 4)));
export const BOX = [0.5, 1, 1.5].map((x) => fmt(I.boxSelf(x), 2)); // 0.50 1.00 0.50
export const BOX_AREA = fmt(I.riemann(I.boxSelf, 0, 2, 2000, 0.5), 4); // 1.0000
export const BELL_N = [2, 3, 4, 8];
export const BELL = BELL_N.map((n) => fmt(R.bellGap(n, 1e-3), 4)); // 0.0759 0.0479 0.0243 0.0092
