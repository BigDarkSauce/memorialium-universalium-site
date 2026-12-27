/**
 * Station rf17 (book cmrbf): the proofs its film and dives rest on. Every case could fail: beats counted as swells of a sampled
 * sum against |f₁ − f₂|; linear filters against new harmonics; clipping against the absence of them; orthogonality of the ten
 * functions sin mt, cos nt (m, n = 1 … 5) over all 100 ordered pairs; the square wave's coefficients by integration and its Gibbs
 * peaks against the closed-form location π/(N + 1); the DOG peak formula against a numerical search over 20 width ratios; the
 * moving-average gain against a filtered sinusoid; Parseval and the mirror symmetry over all 256 binary signals of length 8;
 * the folding rule for 20 frequencies on 16 samples; the Gaussian's width product at 10 widths against other shapes.
 * One file for the station, so the film and its dives carry every proof.
 */
import * as F from '../../../../core/cmrbf/fourier.js';
import * as R from '../../../../core/cmrbf/rf17-film.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** Swells in one second of y = sin 2πf₁t + sin 2πf₂t sampled at 20 kHz: the envelope (peak of |y| in short blocks) falls
 * into silence (below 0.4) once between every two swells; the sum starts at a swell, so the silences counted in [0, 1) s
 * equal the swells. */
function countBeats(f1, f2) {
  const fs = 20000; const win = Math.round(fs / ((f1 + f2) / 2)) + 2;
  const y = (n) => Math.sin((2 * Math.PI * f1 * n) / fs) + Math.sin((2 * Math.PI * f2 * n) / fs);
  let c = 0; let low = false;
  for (let s = 0; s < fs; s += win) {
    let m = 0; for (let n = s; n < s + win; n += 1) m = Math.max(m, Math.abs(y(n)));
    if (!low && m < 0.4) { low = true; c += 1; } else if (low && m > 1.0) low = false;
  }
  return c;
}

export const PROOFS = Object.freeze({
  'rf17.strings': Pr('sinusoids, beats and linearity: for 20 pairs of tones (440 Hz against 441 … 449 Hz, and 200 Hz against 201 … 211 Hz) the swells counted in one second of the sampled sum equal |f₁ − f₂|; for 10 linear filters (three- to twelve-point kernels) a sinusoid comes out with no harmonic above 10⁻⁹ but its own; and for 10 frets clipping the swing at 0.1 … 0.9 the third harmonic exceeds 10⁻³ (40 cases)', () => {
    const cases = [];
    for (const [f1, d] of [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [440, d]), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((d) => [200, d])]) { const c = countBeats(f1, f1 + d); cases.push([c === F.beat(f1, f1 + d), `${f1} and ${f1 + d} Hz: ${c} swells`]); }
    for (let j = 0; j < 10; j += 1) {
      const ker = Array.from({ length: 3 + j }, (_, i) => Math.cos(i * 0.7 + j) + 0.3); const N = 256;
      const out = F.convolve(Array.from({ length: 3 * N }, (_, n) => Math.sin((2 * Math.PI * 3 * n) / N)), ker, { edge: 'full' }).slice(N, 2 * N);
      const a = R.harmonicAmps((t) => out[Math.round((t * N) / (2 * Math.PI)) % N], N, 9);
      cases.push([a.every((v, i) => i === 2 || v < 1e-9) && a[2] > 1e-3, `kernel ${3 + j}: harmonics ${a.map((v) => v.toExponential(1)).join(' ')}`]);
    }
    for (let j = 1; j <= 9; j += 1) { const a = R.harmonicAmps(R.clip(j / 10), 256, 3); cases.push([a[2] > 1e-3, `clip ${j / 10}: third ${a[2].toFixed(5)}`]); }
    cases.push([R.harmonicAmps(R.clip(1.0), 256, 3)[2] < 1e-9, 'a fret beyond the swing clips nothing: no third harmonic']);
    return run(cases);
  }),
  'rf17.pipes': Pr('orthogonality and the square wave: over all 100 ordered pairs of sin mt, cos nt (m, n = 1 … 5) the inner product over a cycle is π for a function with itself and 0 otherwise (to 10⁻⁹); for k = 1 … 9 the coefficient by integration (1/π)∫ sign(sin t) sin kt dt equals 4/(πk) for odd k and 0 for even within 10⁻⁶; and for N = 1, 3, 9, 49, 199 the first peak of the partial sum sits at π/(N + 1) (115 cases)', () => {
    const cases = []; const fs = [];
    for (let m = 1; m <= 5; m += 1) fs.push([`sin ${m}t`, (t) => Math.sin(m * t)]);
    for (let m = 1; m <= 5; m += 1) fs.push([`cos ${m}t`, (t) => Math.cos(m * t)]);
    for (const [a, f] of fs) for (const [b, g] of fs) { const v = F.inner(f, g, 2048); const want = a === b ? Math.PI : 0; cases.push([Math.abs(v - want) < 1e-9, `⟨${a}, ${b}⟩ = ${v}`]); }
    for (let k = 1; k <= 9; k += 1) { const v = F.inner((t) => Math.sign(Math.sin(t)), (t) => Math.sin(k * t), 20000) / Math.PI; cases.push([Math.abs(v - F.squareCoef(k)) < 1e-6, `b${k}: ${v.toFixed(7)}`]); }
    for (const N of [1, 3, 9, 49, 199]) { const g = F.gibbsPeak(N); cases.push([Math.abs(g.at - Math.PI / (N + 1)) < 1e-6, `N ${N}: peak at ${g.at}`]); }
    cases.push([R.squareEnergyLeft(199) < R.squareEnergyLeft(49) && R.squareEnergyLeft(49) < R.squareEnergyLeft(9), 'the energy left falls with N']);
    return run(cases);
  }),
  'rf17.stencil': Pr('filters: for 20 width ratios r = 1.5 … 11 the peak of the balanced difference of Gaussians found by numerical search equals sqrt(2 ln r²/(r² − 1)) within 10⁻⁶; for 10 frequencies f = 0.05 … 0.5 a sinusoid run through the three-point average comes out scaled by |sin 3πf/(3 sin πf)| within 10⁻⁹; and for 10 pairs of rows and kernels the DFT of their full convolution (zero-padded) is the product of their DFTs in every bin (40 cases)', () => {
    const cases = [];
    for (let j = 0; j < 20; j += 1) { const r = 1.5 + (9.5 * j) / 19; const s = R.peakSearch((k) => F.dogResponse(k, 1, r), 0, 4).at; cases.push([Math.abs(s - F.dogPeak(1, r)) < 1e-6, `r ${r.toFixed(2)}: search ${s.toFixed(7)}, formula ${F.dogPeak(1, r).toFixed(7)}`]); }
    for (let j = 1; j <= 10; j += 1) {
      const f = 0.05 * j; const x = Array.from({ length: 400 }, (_, n) => Math.cos(2 * Math.PI * f * n)); const y = F.convolve(x, [1 / 3, 1 / 3, 1 / 3]);
      const want = Math.sin(3 * Math.PI * f) / (3 * Math.sin(Math.PI * f)); const ok = range200().every((n) => Math.abs(y[n] - want * x[n]) < 1e-9);
      cases.push([ok && Math.abs(Math.abs(want) - F.movingAverageGain(3, f)) < 1e-12, `f ${f.toFixed(2)}: gain ${Math.abs(want).toFixed(4)}`]);
    }
    for (let j = 0; j < 10; j += 1) {
      const a = Array.from({ length: 5 }, (_, i) => Math.round(3 * Math.sin(i + j))); const k = Array.from({ length: 3 }, (_, i) => Math.round(2 * Math.cos(i * 2 + j)));
      const pad = (v) => [...v, ...Array(8 - v.length).fill(0)]; const Y = F.dft(pad(F.convolve(a, k, { edge: 'full' }))); const A = F.dft(pad(a)); const K = F.dft(pad(k));
      const ok = Y.every((y, i) => Math.abs(y.re - (A[i].re * K[i].re - A[i].im * K[i].im)) < 1e-9 && Math.abs(y.im - (A[i].re * K[i].im + A[i].im * K[i].re)) < 1e-9);
      cases.push([ok, `row ${a.join(',')} with ${k.join(',')}`]);
    }
    return run(cases);
  }),
  'rf17d1.bells': Pr('the discrete transform: over all 256 binary signals of length 8, the energy in time equals the spectrum\'s energy over N (Parseval) and the magnitudes mirror, |X_k| = |X_(8 − k)|, within 10⁻⁹; and the inverse transform returns the signal (256 cases)', () => {
    const cases = [];
    for (let s = 0; s < 256; s += 1) {
      const x = Array.from({ length: 8 }, (_, i) => (s >> i) & 1); const p = F.parseval(x); const M = F.magnitudes(F.dft(x)); const back = F.idft(F.dft(x));
      cases.push([Math.abs(p.time - p.spectrum) < 1e-9 && M.every((m, k) => k === 0 || Math.abs(m - M[8 - k]) < 1e-9) && back.every((v, i) => Math.abs(v - x[i]) < 1e-9), `signal ${x.join('')}: ${p.time} against ${p.spectrum}`]);
    }
    return run(cases);
  }, { cases: 256, domain: 'all binary signals of length 8' }),
  'rf17d2.fence': Pr('sampling and spreads: for 20 frequencies f = 50 … 1000 Hz sampled at 1000 Hz, cos(2πfn/fs) equals cos(2π alias(f)·n/fs) on 16 samples within 10⁻⁹ and the alias lies in 0 … 500 Hz; for 10 widths σ = 0.5 … 3 a Gaussian\'s spread in time times its spread in frequency is 0.5 within 10⁻⁶; and for 5 other shapes (exp(−|t|ᵖ), p = 1, 1.5, 3, 4, 6) the product exceeds 0.5 (35 cases)', () => {
    const cases = [];
    for (let j = 1; j <= 20; j += 1) {
      const f = 50 * j; const a = F.alias(f, 1000); let ok = a >= 0 && a <= 500;
      for (let n = 0; n < 16; n += 1) ok = ok && Math.abs(Math.cos((2 * Math.PI * f * n) / 1000) - Math.cos((2 * Math.PI * a * n) / 1000)) < 1e-9;
      cases.push([ok, `${f} Hz shows as ${a} Hz`]);
    }
    for (let j = 0; j < 10; j += 1) { const s = 0.5 + (2.5 * j) / 9; const w = R.widthProduct((t) => Math.exp(-(t * t) / (2 * s * s)), (q) => Math.exp(-(q * q * s * s) / 2), 12 * s, 12 / s); cases.push([Math.abs(w - 0.5) < 1e-6, `σ ${s.toFixed(2)}: ${w.toFixed(8)}`]); }
    for (const p of [1, 1.5, 3, 4, 6]) {
      const g = (t) => Math.exp(-(Math.abs(t) ** p)); const G = (q) => R.fourierAt(g, q, 12, 2000);
      const w = R.widthProduct(g, G, 12, 40, 600); cases.push([w > 0.5 + 1e-3, `p ${p}: ${w.toFixed(4)}`]);
    }
    return run(cases);
  }),
});
function range200() { return Array.from({ length: 200 }, (_, i) => i + 100); }
