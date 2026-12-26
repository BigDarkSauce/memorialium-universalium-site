/**
 * Station c06 (book cmrb), "Brightness and filling-in": every number its film shows, computed once from js/core/cmrb
 * (filling, shunting, c06-surface). Only the inputs are typed here: the synthesis's worked cases (phase3/ch04.md) or our own
 * toys, as each comment says. Shared by the screenplay (captions), the sets (labels, tints and motion) and the rigor file.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { coceToy, borderRatio, mill, millStimulus, koffkaBenussi, kanizsaMinguzzi, sectorRise, anchor, permeability, diffuse, steady } from '../../../../core/cmrb/filling.js';
import { equilibrium, uncoupled, kernelNetwork, suppressesUniform, stepInput, reflectanceShare } from '../../../../core/cmrb/shunting.js';
import { yarbus, balanceReading, diskAnnulus } from '../../../../core/cmrb/c06-surface.js';

/** A number as the screen prints it: half up (round.js), with a true minus sign. */
export const f4 = (x) => fmt(x, 4).replace('-', '−');
export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');
/** Signed, with a plus on positive values. */
export const s2 = (x) => (x > 0 ? `+${f2(x)}` : f2(x));

// ---- dikes: Yarbus on a line [ours] -----------------------------------------------------------------------------------
export const YARBUS = yarbus();

// ---- coce: the toy (f = 5, a = 10, D = 1, joined width 100; ch04.B.2) and the mill's cusp, framed and open ----------------
export const COCE_TOY_P = Object.freeze({ f: 5, a: 10, D: 1, joinedWidth: 100 });
export const COCE_TOY = coceToy(COCE_TOY_P);
export const COCE_STIM = millStimulus('coce');
/** Filling-in's permeability for the drawn strips [ours]: delta 400 (D 0.01) mixes a compartment nearly flat; the means ΣX/(D N) do not depend on it. */
export const FLAT = Object.freeze({ delta: 400 });
export const COCE_FRAMED = mill(COCE_STIM, FLAT);
export const COCE_OPEN = mill(COCE_STIM, { ...FLAT, openCentre: true });

// ---- illuminant: disk and annulus shares (ch02.O.3), the lantern balances [ours], the mill's disk, anchoring ----------------
export const SHARE = Object.freeze({
  base: reflectanceShare({ Rd: 0.5, Ra: 0.4 }),
  both: reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 100, La: 100 }),
  disk: reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 2 }),
});
/** The lantern [ours]: height 3, power 30, swinging over x in [−4, 4]; trays of reflectance 0.8 (left) and 0.3 (right) meet at x = 0. */
export const LANTERN = Object.freeze({ h: 3, P: 30 });
export const TRAYS = Object.freeze({ left: 0.8, right: 0.3 });
/** The lantern's place at scene time l (a slow swing). */
export const lanternX = (l) => 4 * Math.sin((2 * Math.PI * (l - 15)) / 9);
export const acrossAt = (xl) => balanceReading({ x1: -0.06, x2: 0.06, R1: TRAYS.left, R2: TRAYS.right, xl, ...LANTERN });
export const withinAt = (xl) => balanceReading({ x1: -2.6, x2: -1.4, R1: TRAYS.left, R2: TRAYS.left, xl, ...LANTERN });
export const DISK = Object.freeze({ one: diskAnnulus({ whole: 1 }), hundred: diskAnnulus({ whole: 100 }), lit: diskAnnulus({ whole: 1, disk: 1 }) });
/** BHLAW with a box of width 4 (ch03.V): a narrow bright patch glows, a broad one is white. */
export const GLOW = Object.freeze({
  narrow: anchor(Array.from({ length: 20 }, (_, i) => (i === 10 ? 10 : 1)), { width: 4 }).lightness[10],
  broad: anchor(Array.from({ length: 20 }, (_, i) => (i >= 8 && i < 12 ? 10 : 1)), { width: 4 }).lightness[10],
});

// ---- good competition: A = B = 1, inputs (1, 2, 1) and a hundred times more (ch04.D.2) ------------------------------------
export const NET = Object.freeze({ A: 1, B: 1 });
export const IN = Object.freeze([1, 2, 1]);
export const LOW = equilibrium(IN, NET);
export const HIGH = equilibrium(IN.map((v) => v * 100), NET);
export const BARE_LOW = uncoupled([...IN], NET);
export const BARE_HIGH = uncoupled(IN.map((v) => v * 100), NET);
/** The distance-dependent form, balanced kernels (filling.js's [ours] widths 1 and 4, D = 0.25): uniform light gives zero. */
export const KERN = Object.freeze({ C: { amp: 1, sigma: 1 }, E: { amp: 1, sigma: 4 }, p: { A: 0.01, B: 1, D: 0.25 } });
export const BALANCED = suppressesUniform(KERN.C, KERN.E, KERN.p);
export const UNIFORM_OUT = kernelNetwork(new Array(40).fill(10), KERN.C, KERN.E, KERN.p);
export const STEP_OUT = kernelNetwork(stepInput(40, 20, 5, 15), KERN.C, KERN.E, KERN.p);

// ---- ratios across: A = 0.8, B = 0.2, I = 100, eps = 1 (ch04.E.2) ---------------------------------------------------------
export const RATIO_P = Object.freeze({ A: 0.8, B: 0.2, I: 100, eps: 1 });
export const RATIO = borderRatio(RATIO_P);
/** The expanded numerator (A − B)I + (A + B)eps and denominator (A + B)I + (A − B)eps of the worked case. */
export const RATIO_TOP = (RATIO_P.A - RATIO_P.B) * RATIO_P.I + (RATIO_P.A + RATIO_P.B) * RATIO_P.eps;
export const RATIO_BOT = (RATIO_P.A + RATIO_P.B) * RATIO_P.I + (RATIO_P.A - RATIO_P.B) * RATIO_P.eps;
/** The roof's slope eps at scene time l: 1, steepening to 5 between 9.4 and 12.4 s, back to 1 by 17 s (I = 100). */
export const epsAt = (l) => 1 + 4 * (Math.min(1, Math.max(0, (l - 9.4) / 3)) - Math.min(1, Math.max(0, (l - 15.4) / 1.6)));

// ---- the mill (ch04.F): the five stimuli through Stimulus -> Feature -> Boundary -> Output -------------------------------------
export const MILL = Object.freeze(Object.fromEntries(['uniform', 'gradient', 'contrast', 'coce', 'double'].map((k) => [k, mill(millStimulus(k), FLAT)])));
/** A double step 0.4 | 0.6 [ours]: its edge contrast matches the cusp's, so it fills to nearly the cusp's two levels (ch04.F.3). */
export const DOUBLE = mill(Array.from({ length: 120 }, (_, i) => (i < 60 ? 0.4 : 0.6)), FLAT);
/** The bars' compartments (interior; the strip ends drift under the gradient, so constancy is read on the bars). */
export const BARS = Object.freeze({
  uniform: MILL.uniform.compartments.filter((c) => c.bar).map((c) => c.mean),
  gradient: [1, 3].map((k) => MILL.gradient.compartments[k].mean),
  contrast: MILL.contrast.compartments.filter((c) => c.from === 30 || c.from === 75).map((c) => c.mean),
});
/** Paradiso and Nakayama, caught on the fly [ours]: a 60-cell line across a flashed disk, its edge sources at cells 0 and 59; the
 * brightness spreads inward (RK4) until, at model time 2, a mask ring (walls at links 14 and 44) closes and the centre is cut
 * off: it keeps only what had arrived, which then decays. FLASH.at(t) is the profile at model time t in [0, 12]. */
export const FLASH = (() => {
  const n = 60; const X = new Array(n).fill(0); X[0] = 1; X[n - 1] = 1; const D = 0.05; const dt = 0.01; const every = 20;
  const open = permeability(new Array(n).fill(0), { delta: 25, epsilon: 0 });
  const masked = permeability(new Array(n).fill(0), { delta: 25, epsilon: 0, walls: [14, 44] });
  const frames = [new Array(n).fill(0)];
  const S3 = diffuse(new Array(n).fill(0), open, X, D, { dt, steps: 200, onStep: (s, k) => { if (k > 0 && k % every === 0) frames.push(Array.from(s)); } });
  diffuse(S3, masked, X, D, { dt, steps: 1000, onStep: (s, k) => { if (k > 0 && k % every === 0) frames.push(Array.from(s)); } });
  const step = dt * every;
  const at = (t) => frames[Math.min(frames.length - 1, Math.max(0, Math.round(t / step)))];
  return Object.freeze({ n, mask: 2, frames: Object.freeze(frames), at, unmasked: steady(X, open, D) });
})();

// ---- rings (ch04.T): Koffka-Benussi and Kanizsa-Minguzzi on rings of 40 cells (filling.js test values [ours]) ----------------
export const KB_P = Object.freeze({ n: 40, ring: 0.5, left: 0.8, right: 0.2, D: 0.05, delta: 100 });
export const KB_SPLIT = koffkaBenussi({ ...KB_P, split: true });
export const KB_WHOLE = koffkaBenussi({ ...KB_P, split: false });
export const KB_WHOLE_MEAN = (KB_WHOLE.leftMean + KB_WHOLE.rightMean) / 2;
export const KM_P = Object.freeze({ n: 40, small: 10, F: 1, D: 0.02 });
export const KM = kanizsaMinguzzi(KM_P);
export const KM_RISE = Object.freeze({ small: sectorRise(1, 1), large: sectorRise(1, 3), diff: sectorRise(1, 1) - sectorRise(1, 3) });

/** A grey tint for a level v mapped from [lo, hi] to [dark, light] (a picture of brightness, not a computed number). */
export function grey(v, lo, hi, dark = 0.12, light = 0.92) {
  const u = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); const c = Math.round(255 * (dark + (light - dark) * u));
  const h = c.toString(16).padStart(2, '0'); return `#${h}${h}${h}`;
}
/** A colour mixed between two hex colours by u. */
export function mixHex(a, b, u) {
  const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = p(a); const B = p(b); const k = Math.min(1, Math.max(0, u));
  return `#${A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, '0')).join('')}`;
}
