/**
 * Station rf11 (book cmrbf): every number its films show, computed from js/core/cmrbf/rhythm.js, rf11-film.js, ode.js and
 * linalg.js and the cmrb core signal.js (mayLeonard), then rounded half up for the screen. Nothing is typed by hand except the
 * parameters (the plan's, section 4 rf11, or ours, labelled "our example" or "our toy" on screen). Runs the scenes draw are
 * computed once, at load, and only read by time in the sets.
 */
import * as R from '../../../../core/cmrbf/rhythm.js';
import * as F from '../../../../core/cmrbf/rf11-film.js';
import { rk4, stepEuler, stepRK4 } from '../../../../core/cmrbf/ode.js';
import { eig2 } from '../../../../core/cmrbf/linalg.js';
import { mayLeonard } from '../../../../core/cmrb/signal.js';
import { fmt } from './rf07-values.js';

export { R, F, fmt };

/** A run [{ t, x }] read at time t (clamped), component i, linear between samples dt apart. */
export function at(run, t, dt, i = 0) {
  const n = run.length - 1; const s = Math.min(n, Math.max(0, t / dt)); const k = Math.min(n - 1, Math.floor(s)); const u = s - k;
  return run[k].x[i] + (run[k + 1].x[i] - run[k].x[i]) * u;
}
const pm = (re, im, d = 3) => `${fmt(re, d)} ± ${fmt(Math.abs(im), d)}i`;

// ---- pendulums: x'' + 2ζx' + x = 0 -----------------------------------------------------------------------------------------
export const ZETAS = Object.freeze([0.1, 1, 1.5]);
const O1 = R.oscillator(1, 0.1); const O2 = R.oscillator(1, 1); const O3 = R.oscillator(1, 1.5);
export const OSC = Object.freeze({
  eig: pm(O1.eig.re, O1.eig.im, 3).replace(/^−0\.100/, '−0.10'), period: fmt(O1.period, 3), half: fmt(O1.halfLife, 3), twoPi: fmt(2 * Math.PI, 3),
  crit: fmt(O2.eig.values[0], 0), over: O3.eig.values.map((v) => fmt(v, 3)), types: [O1.type, O2.type, O3.type],
}); // −0.10 ± 0.995i 6.315 6.931 6.283; −1; −0.382 −2.618
export const SWING_DT = 0.02;
/** The three pendulums released from x = 1 at rest (ω = 1): water ζ = 0.1, light honey ζ = 1, thick honey ζ = 1.5. */
export const SWINGS = ZETAS.map((z) => rk4((_t, [x, y]) => [y, -x - 2 * z * y], [1, 0], { dt: SWING_DT, T: 30 }));

// ---- the centre and its fragility ------------------------------------------------------------------------------------------
export const CENTRE = Object.freeze({ euler: fmt(F.centreRadius(stepEuler, 0.1, 63), 4), rk4: fmt(F.centreRadius(stepRK4, 0.1, 63), 8), growth: fmt(Math.sqrt(1.01), 4) }); // 1.3681 0.99999956 1.0050
const walk = (step) => { const out = [[1, 0]]; let x = [1, 0]; for (let i = 0; i < 63; i += 1) { x = step((_t, [a, b]) => [b, -a], 0, x, 0.1); out.push(x); } return out; };
export const EULER_PATH = walk(stepEuler); export const RK4_PATH = walk(stepRK4);
export const WIDE = Object.freeze({ A: 1.5, period: fmt(F.pendulumPeriod(1.5), 2), small: fmt(F.pendulumPeriod(0.2), 2) }); // 7.30 6.30
/** The free pendulum θ'' = −sin θ from 0.18 (small) and from 1.5 rad (wide), by RK4. */
export const FREE = rk4((_t, [a, w]) => [w, -Math.sin(a)], [0.18, 0], { dt: SWING_DT, T: 30 });
export const WIDE_RUN = rk4((_t, [a, w]) => [w, -Math.sin(a)], [1.5, 0], { dt: SWING_DT, T: 30 });

// ---- forcing ---------------------------------------------------------------------------------------------------------------
const P05 = F.forcedPeak(0.05); const P1 = F.forcedPeak(0.1); const P3 = F.forcedPeak(0.3);
export const FORCE = Object.freeze({
  at: fmt(P1.at, 4), peak: fmt(P1.height, 3), at1: fmt(F.forced(0.1, 1), 3), p05: fmt(P05.height, 2), p3: fmt(P3.height, 3),
  far: [0.05, 0.1, 0.3].map((z) => fmt(F.forced(z, 2), 2)), sim: fmt(F.forcedRun(0.1, 1).swing, 3),
}); // 0.9899 5.025 5.000 10.01 1.747 [0.33 0.33 0.31] 5.000
export const DRIVES = Object.freeze([0.5, 1, 2]);
export const DRIVE_DT = 0.02;
export const DRIVEN = DRIVES.map((Om) => F.forcedRun(0.1, Om, { T: 60, dt: DRIVE_DT }).run);
export const RESP = (z, Om) => F.forced(z, Om);

// ---- van der Pol ------------------------------------------------------------------------------------------------------------
const VDP = [0.1, 1, 5].map((m) => R.vanDerPol(m));
export const VDPV = Object.freeze({ amp: VDP.map((v) => fmt(v.amplitude, 2)), per: VDP.map((v) => fmt(v.period, 2)), out: fmt(R.vanDerPol(1, { x0: [4, 0] }).amplitude, 2) }); // 2.00 2.01 2.02; 6.29 6.66 11.61; 2.01
const E0 = eig2([[0, 1], [-1, 1]]);
export const ORIGIN = Object.freeze({ eig: pm(E0.re, E0.im, 3) }); // 0.500 ± 0.866i at μ = 1
export const VDP_DT = 0.02;
const vdpLaw = (mu) => (_t, [x, y]) => [y, mu * (1 - x * x) * y - x];
export const VDP_IN = rk4(vdpLaw(1), [0.5, 0], { dt: VDP_DT, T: 40 });
export const VDP_OUT = rk4(vdpLaw(1), [3.5, 0], { dt: VDP_DT, T: 40 });
export const VDP_RELAX = rk4(vdpLaw(5), [2, 0], { dt: VDP_DT, T: 40 });

// ---- the annulus -----------------------------------------------------------------------------------------------------------
const rdot = (r) => r * (1 - r * r);
export const ANN = Object.freeze({ inner: fmt(rdot(0.5), 3), outer: fmt(rdot(2), 0) }); // 0.375 −6
const hopfLaw = (mu) => (_t, [x, y]) => { const r2 = x * x + y * y; return [mu * x - y - x * r2, x + mu * y - y * r2]; };
export const HOPF_DT = 0.02;
export const ANN_IN = rk4(hopfLaw(1), [0.2, 0], { dt: HOPF_DT, T: 16 });
export const ANN_OUT = rk4(hopfLaw(1), [-1.9, 0], { dt: HOPF_DT, T: 16 });

// ---- Dulac and the marble --------------------------------------------------------------------------------------------------
export const DULAC = Object.freeze({ div: fmt(-1 + -1, 0) }); // −2 for x' = −x, y' = −y + x
/** A marble rolling round a bowl with friction: x'' = −x − 0.15 x', started with a sideways push; its energy at each turn. */
export const ROLL_DT = 0.02;
export const ROLL = rk4((_t, [x, y, u, v]) => [u, v, -x - 0.15 * u, -y - 0.15 * v], [0.9, 0, 0, 0.9], { dt: ROLL_DT, T: 30 });
const energy = (s) => 0.5 * (s.x[0] ** 2 + s.x[1] ** 2 + s.x[2] ** 2 + s.x[3] ** 2);
export const ROLLE = Object.freeze({ e0: fmt(energy(ROLL[0]), 3), e1: fmt(energy(ROLL[Math.round((2 * Math.PI) / ROLL_DT)]), 3), e2: fmt(energy(ROLL[Math.round((4 * Math.PI) / ROLL_DT)]), 3) });

// ---- the kettle: Hopf normal form and the Brusselator ------------------------------------------------------------------------
export const MUS = Object.freeze([0.04, 0.25, 1]);
export const HOPFR = MUS.map((m) => F.hopfRun(m));
export const KETTLE = Object.freeze({ r: HOPFR.map((r) => fmt(r, 3)), sub: (() => { const s = F.subRadii(-0.1); return [fmt(s.inner, 3), fmt(s.outer, 3)]; })() }); // 0.200 0.500 1.000; 0.336 0.942
const BR = [1.8, 2.1, 3].map((b) => R.brusselator(1, b));
export const BRUS = Object.freeze({
  bc: fmt(BR[0].bc, 0), eigLo: pm(BR[0].eig.re, BR[0].eig.im, 3).replace(/^−0\.100/, '−0.10'), eigHi: pm(BR[1].eig.re, BR[1].eig.im, 3),
  amp: [fmt(BR[0].amplitude, 3), fmt(BR[1].amplitude, 3), fmt(BR[2].amplitude, 3)], per: [fmt(BR[1].period, 2), fmt(BR[2].period, 2)],
  lin: fmt((2 * Math.PI) / 1, 3), grew: fmt(BR[2].amplitude / BR[1].amplitude, 1), root: fmt(Math.sqrt(10), 2), longer: fmt(100 * (BR[2].period / ((2 * Math.PI) / 1) - 1), 0),
}); // 2; −0.10 ± 0.995i; 0.050 ± 0.999i; 0.000 0.382 1.691; 6.32 7.16; 6.283; 4.4; 3.16; 14
const brusLaw = (b) => (_t, [x, y]) => [1 - (b + 1) * x + x * x * y, b * x - x * x * y];
export const BRUS_DT = 0.02;
export const BRUS_A = rk4(brusLaw(3), [1.1, 3], { dt: BRUS_DT, T: 40 });
export const BRUS_B = rk4(brusLaw(3), [0.3, 1.2], { dt: BRUS_DT, T: 40 });
export const BRUS_LO = rk4(brusLaw(1.8), [1.6, 1.8], { dt: BRUS_DT, T: 40 });

const ORBITS = new Map();
/**
 * The Brusselator at a = 1 and b for the hold: the late orbit (40 points over the last 2π) from a coarse RK4 run, and its
 * half-amplitude over the late window; cached per b. Equal to rhythm.js brusselator's to 3 decimals (tests/cinema-rf11).
 */
export function orbitAt(b) {
  const key = Math.round(b * 100) / 100; if (ORBITS.has(key)) return ORBITS.get(key);
  const R1 = rk4(brusLaw(key), [1.1, key], { dt: 0.01, T: 300 }); const late = R1.slice(20000);
  const xs = late.map((s) => s.x[0]); const amp = (Math.max(...xs) - Math.min(...xs)) / 2;
  const tail = R1.slice(-760).filter((_, i) => i % 19 === 0).map((s) => s.x);
  const out = Object.freeze({ amp, tail, trace: key - 2 }); ORBITS.set(key, out); return out;
}

// ---- dive 1: May-Leonard ----------------------------------------------------------------------------------------------------
const MLE = R.mayLeonardEig(0.8, 1.3);
export const ML = Object.freeze({ c: fmt(MLE.interior, 4), lam: fmt(MLE.values[0].re, 0), pair: pm(MLE.values[1].re, MLE.values[1].im, 4), crit: fmt(1 - 0.8, 1), lose: fmt(1 - 1.3, 1) }); // 0.3226 −1 0.0161 ± 0.1397i 0.2 −0.3
export const MLRUN = mayLeonard({ dt: 0.01, T: 600, sampleDt: 0.25 });
export const ML_DT = 0.25;
export const PEAKS = MLRUN.peaks.map((t) => fmt(t, 1)); // 3.8 53.9 120.5 250.8
export const GAPS = MLRUN.peaks.slice(1).map((t, i) => fmt(t - MLRUN.peaks[i], 1)); // 50.1 66.6 130.3
/** The smallest value of the first fire between its blazes, as a power of ten, pass by pass. */
export const LOWS = (() => { const fr = MLRUN.frames; const n = fr.length / 3; const out = []; let lo = 1; let prev = 0; for (let i = 0; i < n; i += 1) { const v = fr[3 * i]; if (v < lo) lo = v; if (prev < 0.5 && v >= 0.5) { out.push(Math.floor(Math.log10(lo))); lo = 1; } prev = v; } return out; })(); // −1 −1 −2 −4 −12
export const mlAt = (t) => { const fr = MLRUN.frames; const n = fr.length / 3 - 1; const s = Math.min(n, Math.max(0, t / ML_DT)); const k = Math.min(n - 1, Math.floor(s)); const u = s - k; return [0, 1, 2].map((i) => fr[3 * k + i] + (fr[3 * (k + 1) + i] - fr[3 * k + i]) * u); };
const ML_CALM = mayLeonard({ beta: 1.0, dt: 0.01, T: 300 });
export const CALM = Object.freeze({ end: fmt(ML_CALM.x[0], 3), exact: fmt(1 / 2.8, 3) }); // 0.357 0.357
export const CALM_RUN = mayLeonard({ beta: 1.0, dt: 0.01, T: 60, sampleDt: 0.25 });
const ML_SYM = mayLeonard({ alpha: 1.05, beta: 1.05, dt: 0.01, T: 300 });
export const SYM = Object.freeze({ win: fmt(ML_SYM.x[0], 3), lose: fmt(Math.max(ML_SYM.x[1], ML_SYM.x[2]), 3) }); // 1.000 0.000
export const SYM_RUN = mayLeonard({ alpha: 1.05, beta: 1.05, dt: 0.01, T: 60, sampleDt: 0.25 });
export const runAt = (run, t) => { const fr = run.frames; const n = fr.length / 3 - 1; const s = Math.min(n, Math.max(0, t / ML_DT)); const k = Math.min(n - 1, Math.floor(s)); const u = s - k; return [0, 1, 2].map((i) => fr[3 * k + i] + (fr[3 * (k + 1) + i] - fr[3 * k + i]) * u); };

/** A whole number written as a superscript power of ten: 10⁻¹². */
export const tenTo = (k) => `10${String(k).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
