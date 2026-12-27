/**
 * Station rf17 (book cmrbf): every number its films show, computed from js/core/cmrbf/fourier.js, integral.js (through
 * fourier.convolve), the station's own rf17-film.js and cmrb's audio.js, then rounded half up for the screen. Nothing is typed
 * by hand but the examples (the plan's, section 4 rf17, or ours, labelled on screen) and one external value, a foveal cone
 * spacing of 0.5 arcmin (said so on screen). Every value is computed from the same signal, kernel or widths its scene draws.
 */
import * as F from '../../../../core/cmrbf/fourier.js';
import * as R from '../../../../core/cmrbf/rf17-film.js';
import { harmonics, sieve } from '../../../../core/cmrb/audio.js';
import { cdfNormal } from '../../../../core/cmrbf/prob.js';
import { fmt } from './rf07-values.js';

export { F, R, fmt };
const f4 = (x) => fmt(x, 4);
const f3 = (x) => fmt(x, 3);

// ---- strings: one sinusoid -------------------------------------------------------------------------------------------------
export const STRING = Object.freeze({ f: 440, periodMs: f4(1000 / 440), A: 1 }); // 2.2727 ms
// ---- forks: beats ------------------------------------------------------------------------------------------------------------
export const FORKS = Object.freeze({ f1: 440, f2: 444, beat: fmt(F.beat(440, 444), 0), mean: fmt((440 + 444) / 2, 0), env: fmt(F.beat(440, 444) / 2, 0) }); // 4, 442, 2
// ---- fret: linear in, the same frequency out; clipping makes new ones -------------------------------------------------------
export const CLIP_C = 0.5; export const GAIN = 0.6;
const lin = R.harmonicAmps((t) => GAIN * Math.sin(t), 256, 7); const clp = R.harmonicAmps(R.clip(CLIP_C), 256, 7);
export const FRET = Object.freeze({ linV: lin, clipV: clp, lin: lin.slice(0, 5).map(f4), clip: clp.slice(0, 5).map(f4) });
// lin 0.6000 0 0 0 0 | clip 0.6090 0.0000 0.1378 0.0000 0.0276
// ---- harp: the harmonic series ------------------------------------------------------------------------------------------------
const H = harmonics(220, 3);
export const HARP = Object.freeze({ f0: 220, freqs: H.freqs, log2: H.log2.map(f3), log2V: H.log2 }); // 0.000 1.000 1.585
// ---- pipes: the square wave's coefficients ------------------------------------------------------------------------------------
export const PIPES = Object.freeze({ ks: [1, 3, 5, 7], bV: [1, 3, 5, 7].map(F.squareCoef), b: [1, 3, 5, 7].map((k) => f4(F.squareCoef(k))), share: f4(F.squareCoef(1) ** 2 / 2) });
// 1.2732 0.4244 0.2546 0.1819 | 0.8106
// ---- ears: Gibbs ----------------------------------------------------------------------------------------------------------------
export const EARS_N = [1, 3, 9, 49, 199];
const gp = EARS_N.map((n) => F.gibbsPeak(n));
export const EARS = Object.freeze({ peaksV: gp.map((g) => g.value), peaks: gp.map((g) => f4(g.value)), over: f3(gp[4].value - 1), pct: fmt(((gp[4].value - 1) / 2) * 100, 2),
  left: EARS_N.map((n) => f4(R.squareEnergyLeft(n))), mid: f4(F.partialSquare(0, 199)), at: gp.map((g) => g.at) });
// 1.2732 1.2004 1.1823 1.1791 1.1790 | 0.179 | 8.95 | 0.1894 0.0994 0.0404 0.0081 0.0020 | 0.0000
// ---- orthogonal: inner products ---------------------------------------------------------------------------------------------------
export const ORTHO = Object.freeze({ s23: fmt(F.inner((t) => Math.sin(2 * t), (t) => Math.sin(3 * t)), 6), s22: f4(F.inner((t) => Math.sin(2 * t), (t) => Math.sin(2 * t))),
  b3: f4(F.inner((t) => Math.sign(Math.sin(t)), (t) => Math.sin(3 * t), 8192) / Math.PI) }); // 0.000000 3.1416 0.4244
// ---- stencil: convolution ---------------------------------------------------------------------------------------------------------
export const ROW = [0, 0, 1, 1, 1]; export const KER = [-1, 2, -1];
const out = F.convolve(ROW, KER, { edge: 'full' });
const pad = (x) => [...x, ...Array(8 - x.length).fill(0)]; const mag = (x) => F.magnitudes(F.dft(pad(x)));
export const STENCIL = Object.freeze({ outV: out, out: out.map((v) => fmt(v, 0)), len: out.length,
  y1: f4(mag(out)[1]), s1k1: f4(mag(ROW)[1] * mag(KER)[1]), y2: f4(mag(out)[2]), s2k2: f4(mag(ROW)[2] * mag(KER)[2]) });
// 0,0,−1,1,0,1,−1 | 7 | 1.4142 1.4142 2.0000 2.0000
// ---- average: the moving average's gain -----------------------------------------------------------------------------------------
export const MA_F = [0.1, 0.2, 1 / 3, 0.5];
export const AVG = Object.freeze({ gainV: MA_F.map((f) => F.movingAverageGain(3, f)), gain: MA_F.map((f) => f4(F.movingAverageGain(3, f))) }); // 0.8727 0.5393 0.0000 0.3333
// ---- dog: the centre-surround stencil ---------------------------------------------------------------------------------------------
export const DOG_K = [0, 0.1, 0.7412, 2];
const kp = F.dogPeak(1, 3);
// the same filter met by an edge (a step from 0 to 1: Φ(p) − Φ(p/3) at distance p) and by a speck of unit area (the centre's height)
const edgeAt = (p) => cdfNormal(p, 0, 1) - cdfNormal(p, 0, 3); const edgePk = R.peakSearch(edgeAt, 0, 6);
export const DOG = Object.freeze({ peakV: kp, peak: f4(kp), gainPeak: f4(F.dogResponse(kp, 1, 3)), at0: f4(F.dogResponse(0, 1, 3)), at01: f4(F.dogResponse(0.1, 1, 3)), at2: f4(F.dogResponse(2, 1, 3)),
  gainsV: [0, 0.1, kp, 2].map((k) => F.dogResponse(k, 1, 3)),
  edge: f4(edgePk.value), edgeAt: f4(edgePk.at), speck: f4(R.dogKernel(1, 3, 1, 0)[0]), edgeV: edgePk.value, speckV: R.dogKernel(1, 3, 1, 0)[0] });
// 0.7412 0.6754 0.0000 0.0390 0.1353 | edge 0.2422 at 1.5722, speck 0.2660
// ---- tune: the hold ---------------------------------------------------------------------------------------------------------------
export const TUNE = Object.freeze({ need: f4(kp / 0.5), target: 0.5 }); // 1.4823 (centre width for a peak at 0.5 with surround three times wider)
// ---- chord: the square wave heard through bells ------------------------------------------------------------------------------------
const shares = [1, 3, 5, 7].map((k) => F.squareCoef(k) ** 2 / 2);
export const CHORD = Object.freeze({ bells: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => F.squareCoef(k)), sharesV: shares, shares: shares.map(f4), sum4: f4(shares.reduce((a, b) => a + b, 0)),
  power: f4(F.inner((t) => Math.sign(Math.sin(t)), (t) => Math.sign(Math.sin(t)), 8192) / (2 * Math.PI)) }); // 0.8106 0.0901 0.0324 0.0165 | 0.9496 | 1.0000

// ================================================ dive 1: the DFT =================================================================
export const PULSE = [1, 1, 1, 1, 0, 0, 0, 0];
const X = F.dft(PULSE); const M = F.magnitudes(X); const pv = F.parseval(PULSE);
export const DFT = Object.freeze({ magV: M, mag: M.map(f4), time: fmt(pv.time, 0), spec: f4(pv.spectrum), x1: [f4(X[1].re), f4(X[1].im)],
  fs: 8000, N: 8, bin: fmt(8000 / 8, 0) }); // 4.0000 2.6131 0.0000 1.0824 0.0000 1.0824 0.0000 2.6131 | 4 = 4.0000 | 1000 Hz
const tone = (c) => Array.from({ length: 8 }, (_, n) => Math.cos((2 * Math.PI * c * n) / 8));
const hann = (x) => x.map((v, n) => v * 0.5 * (1 - Math.cos((2 * Math.PI * n) / x.length)));
const fitM = F.magnitudes(F.dft(tone(2))); const offM = F.magnitudes(F.dft(tone(2.5))); const winM = F.magnitudes(F.dft(hann(tone(2.5))));
export const LEAK = Object.freeze({ fitV: fitM, offV: offM, winV: winM, fit: fitM.map(f4), off: offM.map(f4), win: winM.map(f4) });
// fit 0 0 4 0 0 0 4 0 | off 1.0000 1.1921 2.7979 2.3980 1.0000 … | win 0.0000 0.3289 1.6892 1.7431 0.0000 …
const cost = F.dftCost(1024);
export const FFT = Object.freeze({ direct: String(cost.direct), fft: String(cost.fft), ratio: fmt(cost.direct / cost.fft, 1) }); // 1048576 10240 102.4

// ================================================ dive 2: sampling and beyond ========================================================
export const FOLD = Object.freeze({ f: 900, fs: 1000, shows: fmt(F.alias(900, 1000), 0), nyq: fmt(1000 / 2, 0),
  // the sine samples of 900 Hz are the 100 Hz sine's turned over: sin(2π·900n/1000) = −sin(2π·100n/1000)
  flip: f4(Math.max(...Array.from({ length: 16 }, (_, n) => Math.abs(Math.sin((2 * Math.PI * 900 * n) / 1000) + Math.sin((2 * Math.PI * 100 * n) / 1000))))) });
// 100 | 500 | 0.0000
export const CONE = Object.freeze({ spacing: '0.5', cpd: fmt(F.nyquistCpd(0.5), 0) }); // 60
const wpG = R.widthProduct((t) => Math.exp(-(t * t) / 2), (w) => Math.exp(-(w * w) / 2), 12, 12);
const wpE = R.widthProduct((t) => Math.exp(-Math.abs(t)), (w) => 2 / (1 + w * w), 30, 4000, 2000000);
export const GABOR = Object.freeze({ gauss: f4(wpG), expo: f3(wpE), gaussV: wpG }); // 0.5000 0.707
const rectAll = R.harmonicAmps((t) => Math.max(0, Math.sin(2 * t) + Math.sin(3 * t) + Math.sin(4 * t)), 1024, 4);
const linAll = R.harmonicAmps((t) => Math.sin(2 * t) + Math.sin(3 * t) + Math.sin(4 * t), 1024, 4);
const linSum = R.harmonicAmps((t) => Math.sin(2 * t) + Math.sin(3 * t) + Math.sin(4 * t), 1024, 1)[0];
export const RECT = Object.freeze({ rectV: rectAll, linV: linAll, sine: f4(R.rectifiedFundamental(0)), cosine: f4(R.rectifiedFundamental(Math.PI / 2)), lin: f4(linSum),
  sieve2: fmt(sieve([220, 440, 660]).pitch, 2), sieve4: fmt(sieve([400, 600, 800]).pitch, 2) }); // 0.3793 0.3953 | 0.0000 | 220.00 200.00
