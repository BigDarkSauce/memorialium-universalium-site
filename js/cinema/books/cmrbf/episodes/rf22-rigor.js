/**
 * Station rf22 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself:
 * the thin-lens image against two rays traced as lines and intersected; aliases against the strongest frequency a DFT finds in
 * the samples; the closed-form disk response against numerical integration and the best radius against a scan; the shunting
 * equilibrium and its Weber property against RK4 runs; metamers against the catches recomputed; blind-spot widths against the
 * rotated rays' intersection with the wall; the time in flight against a millisecond timeline.
 */
import * as E from '../../../../core/cmrbf/eye.js';
import * as F from '../../../../core/cmrbf/rf22-film.js';
import { dft, magnitudes, alias } from '../../../../core/cmrbf/fourier.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const rel = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** Trace two rays from (−d, h) through a thin lens of focal length f at x = 0 and intersect them: [x, y] of the image point. */
export function traceImage(f, d, h = 1) {
  // ray A through the centre: y = −(h/d) x; ray B parallel, then through (f, 0): y = h − (h/f) x
  const sA = -h / d; const sB = -h / f; const x = (h - 0) / (sA - sB); return [x, sA * x];
}
/** The strongest nonzero frequency (cycles per sample spacing) in n samples of cos(2π f k + phase). */
export function strongest(f, n = 240, phase = 0.3) {
  const x = Array.from({ length: n }, (_, k) => Math.cos(2 * Math.PI * f * k + phase));
  const m = magnitudes(dft(x)); let best = 1;
  for (let k = 1; k <= n / 2; k += 1) if (m[k] > m[best]) best = k;
  return best / n;
}
/** The disk response by Simpson's rule on the radial integral of the DOG weight (2n intervals). */
export function diskNumeric(r, sc, ss, ks = 1, n = 400) {
  const w = (p) => 2 * Math.PI * p * (Math.exp(-(p * p) / (2 * sc * sc)) / (2 * Math.PI * sc * sc) - ks * Math.exp(-(p * p) / (2 * ss * ss)) / (2 * Math.PI * ss * ss));
  const h = r / (2 * n); let s = w(0) + w(r);
  for (let i = 1; i < 2 * n; i += 1) s += (i % 2 ? 4 : 2) * w(i * h);
  return (s * h) / 3;
}
/** Equilibrium of dx/dt = −σx + (1 − x)I by RK4 from 0 (step 0.01 / (σ + I), long enough to settle). */
export function shuntRun(I, s) {
  const dt = 0.01 / (s + I); const T = 30 / (s + I);
  return rk4((t, x) => [-s * x[0] + (1 - x[0]) * I], [0], { dt, T }).at(-1).x[0];
}
/** Share of a millisecond timeline spent in flight: saccades of dur s every 1/rate s, over 100 s. */
export function flightShare(rate, dur, T = 100) {
  const n = Math.round(T * 1000); let fly = 0;
  for (let i = 0; i < n; i += 1) { const ph = ((i + 0.5) / 1000) * rate; if (ph - Math.floor(ph) < dur * rate) fly += 1; }
  return fly / n;
}

export const PROOFS = Object.freeze({
  'rf22.obscura': Pr('the thin-lens image against two rays traced and intersected: for 20 object distances from 12 cm to 2.02 m and f = 17 mm, the ray through the centre and the ray bent through the focus meet at the image distance 1/(1/f − 1/dₒ) within 10⁻⁹ mm and at the height −h dᵢ/dₒ (20 cases); a lens law 1/f = 1/dₒ − 1/dᵢ misses every case', () => {
    const cases = [];
    for (let k = 0; k < 20; k += 1) {
      const d = 120 + 100 * k; const [x, y] = traceImage(17, d, 1); const di = E.thinLens(17, d);
      cases.push([near(x, di, 1e-9) && near(y, -di / d, 1e-12), `dₒ ${d}: traced ${x}, formula ${di}`]);
    }
    return run(cases);
  }),
  'rf22.mosaic': Pr('aliasing on a sampled grating: for 24 grating frequencies from 0.05 to 0.95 cycles per sample, the strongest frequency a DFT finds in 240 samples is |f − k| for the nearest whole k (the alias rule), within one bin; below the Nyquist limit 0.5 it is the grating itself (24 cases); reading the alias as f itself fails above 0.5', () => {
    const cases = [];
    for (let k = 0; k < 24; k += 1) {
      const f = 0.05 + (0.9 * k) / 23; const s = strongest(f); const want = alias(f, 1);
      cases.push([near(s, want, 1 / 240 + 1e-12) && (f < 0.5 ? near(s, f, 1 / 240 + 1e-12) : true), `f ${f.toFixed(4)}: DFT ${s}, alias ${want.toFixed(4)}`]);
    }
    return run(cases);
  }),
  'rf22.sombrero': Pr('the centre-surround field\'s disk response and best radius: for 20 pairs (σc in {0.5, 1, 1.5, 2} × σs/σc in {1.5, 2, 3, 4, 5}) the closed form agrees with Simpson\'s rule on the radial integral at r = best within 10⁻⁹, and the closed-form best radius agrees with a scan in steps of 10⁻⁴ within one step (20 cases); without the logarithm\'s factor σs²/σc² the radius misses', () => {
    const cases = [];
    for (const sc of [0.5, 1, 1.5, 2]) for (const q of [1.5, 2, 3, 4, 5]) {
      const ss = sc * q; const r = E.dogBestRadius(sc, ss); const sn = F.diskScan(sc, ss, { step: 1e-4 * sc }).r;
      cases.push([near(E.dogDisk(r, sc, ss), diskNumeric(r, sc, ss), 1e-9) && near(r, sn, 1e-4 * sc + 1e-12), `σc ${sc}, σs ${ss}: best ${r}, scan ${sn}`]);
    }
    return run(cases);
  }),
  'rf22d1.funnels': Pr('the saturating receptor and its Weber property, run as a shunting cell dx/dt = −σx + (1 − x)I by RK4: for 20 pairs (I, σ) the run settles at I/(I + σ) within 10⁻⁶ and the run with both ten times larger settles at the same level (20 cases); and for 20 target wavelengths 540 to 635 nm the computed two-light metamer, 530 and 600 nm, gives the target\'s L and M catches when recomputed from the cone curves (20 cases); a linear receptor x = I fails the Weber cases', () => {
    const cases = [];
    for (let k = 0; k < 20; k += 1) {
      const s = [0.5, 1, 2, 5, 10][k % 5]; const I = s * [0.1, 0.5, 1, 4][Math.floor(k / 5)];
      const a = shuntRun(I, s); const b = shuntRun(10 * I, 10 * s);
      cases.push([near(a, E.nakaRushton(I, s), 1e-6) && near(a, b, 1e-6), `I ${I}, σ ${s}: ${a} and ${b}`]);
    }
    for (let k = 0; k < 20; k += 1) {
      const t = 540 + 5 * k; const m = F.metamer(t, 530, 600); const [la, ma] = F.cones(530); const [lb, mb] = F.cones(600); const [lt, mt] = F.cones(t);
      cases.push([rel(m.amounts[0] * la + m.amounts[1] * lb, lt, 1e-12) && rel(m.amounts[0] * ma + m.amounts[1] * mb, mt, 1e-12), `target ${t}: ${m.amounts}`]);
    }
    return run(cases);
  }),
  'rf22d2.window': Pr('the blind spot\'s size on a wall and the eye\'s time in flight: for 20 (angle, distance) pairs (angles 2 to 9.5°, distances 0.3 to 2.2 m) the two edge rays, unit vectors turned by ±angle/2, meet the wall at points 2d tan(angle/2) apart within 10⁻¹² (20 cases); and for 20 (rate, duration) pairs, 2 to 4 saccades a second of 20 to 50 ms, a millisecond timeline over 100 s spends rate × duration of its time in flight within 0.002 (20 cases)', () => {
    const cases = [];
    for (let k = 0; k < 20; k += 1) {
      const a = ((2 + 0.375 * k) * Math.PI) / 180; const d = 0.3 + 0.1 * k;
      const hit = (s) => { const u = [Math.sin(s * a / 2), Math.cos(s * a / 2)]; const t = d / u[1]; return u[0] * t; };
      cases.push([near(hit(1) - hit(-1), E.blindWidth((a * 180) / Math.PI, d), 1e-12), `${(a * 180 / Math.PI).toFixed(3)}° at ${d.toFixed(1)}`]);
    }
    for (let k = 0; k < 20; k += 1) {
      const rate = 2 + 0.5 * (k % 5); const dur = 0.02 + 0.01 * Math.floor(k / 5) + (k % 2 ? 0.0025 : 0);
      cases.push([near(flightShare(rate, dur), F.saccades(rate, dur).flight, 0.002), `rate ${rate}, ${dur} s: ${flightShare(rate, dur)}`]);
    }
    return run(cases);
  }),
});
