/**
 * Conscious Mind, Resonant Brain (book `cmrb`): how a boundary held by feedback lets go, computed.
 *
 * Implements Chapter 7 (pp. 280-288, PDF 307-315; Figures 7.1-7.7): habituative gates on the spatial competition pathways make
 * the Boundary Contour System a field of gated dipoles whose ON and OFF channels are perpendicular orientations (ch07.C); at an
 * input's offset the perpendicular rebound inhibits the bipole cells that held the vanished boundary and resets it (ch07.D);
 * and the eight parametric properties of visual persistence follow (ch07.B.2, E-H). Equations follow
 * docs/rebuild/cmrb-study/phase3/ch07.md; the gate is the MTM law of Figure 2.11 with a time scale r,
 *     dy/dt = r [A (B - y) - S y],   so for constant S   y(t) = y* + (y0 - y*) e^{-r (A + S) t},  y* = AB/(A + S)
 * (js/core/cmrb/gate.js yAt with time r t). While the flash J is on, the ON gate sees S1 = f(I + J), the OFF gate S2 = f(I); at
 * offset both signals become f(I) at once while the gates lag, so the OFF channel wins by the rebound
 *     R0 = [f(I) (y_OFF - y_ON)]⁺        (Figure 13.30; at equilibrium AB f(I)[f(I + J) - f(I)]/((A + f(I))(A + f(I + J))))
 * which then decays as e^{-ρ t}, ρ = r (A + f(I)), because both gates relax toward the same level at the same rate.
 *
 * The linking hypothesis (Francis and Grossberg): persistence is the time to reset the boundary after offset. Our rendering
 * [inf, ours]: the boundary strength b, held by the bipole loop with only a slow leak λ, is cut by the rebound injected at a
 * fraction φ of its positions (all of a real contour, the inducer ends of an illusory one):
 *     db/dt = -λ b - κ φ R0 e^{-ρ t},   b(0) = s   ⇒   b(t) = e^{-λ t} [s - κ φ R0 (1 - e^{-(ρ - λ) t})/(ρ - λ)]
 * and persistence is the time b falls to the visibility threshold θ (b is decreasing, so the crossing is unique).
 *
 * Two parameter sets reproduce the two worked toys: STUDY (phase3 ch07.E.2 and G.2: A = B = 1, I = 0.5, J = 1, r = 0.01 per
 * ms) and COVERAGE (the coverage map's ch07.E and G: A = B = 1, I = J = 1, r = 1 per time unit, so z_ON relaxes at rate 3 from
 * 0.5 to 1/3). [ours]: both sets; λ = 0.002 /ms, κ = 0.1 /ms per unit rebound, θ = 0.5; illusory formation time constant
 * 10 ms and reset fraction 4/20; the adapter 500 ms, blank 30 ms; flank competition 0.6 with width 1; mask depth 0.4. The model
 * reproduces directions, not the book's milliseconds (the book's simulations used the full BCS and are shown only as plots).
 *
 * Pure: no DOM, no clock, no randomness. Everything is closed form plus a 60-step bisection; reuses gate.js and boundary.js.
 */

import { yAt } from './gate.js';
import { bipole } from './boundary.js';

const identity = (w) => w;

/** The phase3 toy, time in milliseconds. */
export const STUDY = Object.freeze({ A: 1, B: 1, I: 0.5, J: 1, rate: 0.01, f: identity });
/** The coverage-map toy, time in units of the gate. */
export const COVERAGE = Object.freeze({ A: 1, B: 1, I: 1, J: 1, rate: 1, f: identity });

/** Reset parameters [ours]: leak λ, rebound gain κ, threshold θ (per ms, with STUDY). */
const RESET = Object.freeze({ lam: 0.002, kap: 0.1, theta: 0.5 });

/**
 * @typedef {{ A: number, B: number, I: number, J: number, rate: number, f?: (w: number) => number }} GateParams
 */

function relax(y0, S, t, { A, B, rate }) {
  return yAt(rate * t, S, y0, { A, B });
}

/**
 * One flash: the gates at its offset and the rebound they release.
 * @param {GateParams & { duration: number, yOn0?: number, yOff0?: number }} p gates start at rest (AB/(A + f(I))) unless given
 * @returns {{ yOn: number, yOff: number, rebound: number, decay: number, timeConstant: number }}
 *   STUDY: 10 ms 0.6077, 0.0295; 50 ms 0.4764, 0.0951; 400 ms 0.4000, 0.1333. COVERAGE: 0.25 -> 0.412, 0.088; 4 -> 0.333, 0.167.
 */
export function flashRebound(p) {
  const { A, B, I, J, rate, duration } = p;
  const f = p.f || identity;
  const rest = (A * B) / (A + f(I));
  const S1 = f(I + J); const S2 = f(I);
  const yOn = relax(p.yOn0 ?? rest, S1, duration, p);
  const yOff = relax(p.yOff0 ?? rest, S2, duration, p);
  return {
    yOn, yOff,
    rebound: reboundFromGates({ fI: S2, zOn: yOn, zOff: yOff }),
    decay: rate * (A + S2),
    timeConstant: 1 / (rate * (A + S1)),
  };
}

/**
 * The rebound at offset from the two gate levels: [f(I) (z_OFF - z_ON)]⁺ (rectified output).
 * @param {{ fI: number, zOn: number, zOff: number }} p
 * @returns {number} f(I) = 1, z_ON = 1/3: z_OFF 0.5, 0.45, 0.40 give 0.167, 0.117, 0.067.
 */
export function reboundFromGates({ fI, zOn, zOff }) {
  const r = fI * (zOff - zOn);
  return r > 0 ? r : 0;
}

/** Rebounds for a list of flash durations. @param {number[]} durations @param {GateParams} p @returns {object[]} */
export function reboundCurve(durations, p) {
  return durations.map((duration) => ({ duration, ...flashRebound({ ...p, duration }) }));
}

/** Rebounds for a list of flash intensities J. @param {number[]} Js @param {GateParams & { duration: number }} p */
export function luminanceCurve(Js, p) {
  return Js.map((J) => ({ J, ...flashRebound({ ...p, J }) }));
}

/**
 * Pre-adaptation (Meyer, Lawson and Cohen 1975; ch07.G.2): an adapter at J for `adapt`, a blank for `blank`, then the test
 * flash for `test`. 'same' drains the test's own gate, 'perpendicular' the opponent gate, 'none' is the baseline.
 * @param {GateParams & { adapt: number, blank: number, test: number, relation: 'none'|'same'|'perpendicular' }} p
 * @returns {{ adaptedAfterBlank: number|null, yOn: number, yOff: number, rebound: number, decay: number }}
 *   STUDY, 500/30/50 ms: baseline 0.0951; same: 0.4966 after the blank, 0.4277 vs 0.6667, 0.1195; perpendicular: 0.4764 vs
 *   0.5863, 0.0550.
 */
export function adaptation(p) {
  const { A, B, I, J, adapt, blank, test, relation } = p;
  const f = p.f || identity;
  const rest = (A * B) / (A + f(I));
  if (relation === 'none') return { adaptedAfterBlank: null, ...flashRebound({ ...p, duration: test }) };
  const drained = relax(rest, f(I + J), adapt, p);
  const adaptedAfterBlank = relax(drained, f(I), blank, p);
  const start = relation === 'same' ? { yOn0: adaptedAfterBlank } : { yOff0: adaptedAfterBlank };
  return { adaptedAfterBlank, ...flashRebound({ ...p, ...start, duration: test }) };
}

/**
 * Remove one ingredient of the dipole at a time (ch07.D.3): gates that do not habituate (r = 0), no tonic arousal (I = 0), no
 * opponent channel to read the gate difference.
 * @param {GateParams & { duration: number }} p
 * @returns {{ intact: number, noGates: number, noArousal: number, noOpponent: number }}
 */
export function ablation(p) {
  return {
    intact: flashRebound(p).rebound,
    noGates: flashRebound({ ...p, rate: 0 }).rebound,
    noArousal: flashRebound({ ...p, I: 0 }).rebound,
    noOpponent: 0, // without the perpendicular channel nothing is disinhibited: the habituated channel merely falls silent
  };
}

/**
 * Time to reset a boundary of strength s after offset, cut by a rebound R0 at a fraction `sites` of its positions.
 * @param {number} R0 rebound at offset
 * @param {{ strength: number, sites?: number, decay?: number, lam?: number, kap?: number, theta?: number }} p decay ρ defaults
 *   to STUDY's 0.015 /ms
 * @returns {number} ms; 0 if the boundary never stood above θ; ln(s/θ)/λ with no rebound.
 */
export function resetTime(R0, { strength, sites = 1, decay = STUDY.rate * (STUDY.A + STUDY.I), ...o }) {
  const { lam, kap, theta } = { ...RESET, ...o };
  if (strength <= theta) return 0;
  const cut = kap * sites * R0;
  const k = decay - lam;
  const b = (t) => Math.exp(-lam * t) * (strength - (cut * (1 - Math.exp(-k * t))) / k);
  let lo = 0; let hi = Math.log(strength / theta) / lam;
  for (let n = 0; n < 60; n++) {
    const m = 0.5 * (lo + hi);
    if (b(m) > theta) lo = m; else hi = m;
  }
  return 0.5 * (lo + hi);
}

/**
 * Persistence of one contour after its flash (STUDY gate, time in ms).
 * @param {{ duration: number, J: number, adapter?: 'same'|'perpendicular', sites?: number, formation?: number,
 *   flank?: { distance: number, competition?: number, width?: number }, mask?: { isi: number, depth?: number } }} p
 *   sites: fraction of positions that receive the rebound (1 real, 0.2 illusory); formation: time constant of bipole
 *   completion (0 real, 10 ms illusory), strength s = 1 - e^{-D/formation}; flank: spatial competition divides s by
 *   1 + c e^{-d²/(2 w²)}; mask: at isi ms after offset the boundary is scaled by 1 - depth (0.4).
 * @returns {number} ms
 */
export function persistence({ duration, J, adapter, sites = 1, formation = 0, flank, mask }) {
  const g = adapter
    ? adaptation({ ...STUDY, J, adapt: 500, blank: 30, test: duration, relation: adapter })
    : flashRebound({ ...STUDY, J, duration });
  let strength = formation > 0 ? 1 - Math.exp(-duration / formation) : 1;
  if (flank) {
    const { distance, competition = 0.6, width = 1 } = flank;
    strength /= 1 + competition * Math.exp(-(distance * distance) / (2 * width * width));
  }
  const q = { strength, sites, decay: g.decay };
  const T0 = resetTime(g.rebound, q);
  if (!mask) return T0;
  const depth = mask.depth ?? 0.4;
  if (mask.isi >= T0) return T0;
  const T1 = resetTime(g.rebound, { ...q, theta: RESET.theta / (1 - depth) });
  return Math.max(T1, mask.isi);
}

/**
 * Reset sites of a contour of `length` positions: all of them for a real contour, `inducerSites` at each end for an
 * illusory one (ch07.F.1). @param {number} length @param {{ inducerSites: number }} p
 * @returns {{ real: number, illusory: number, ratio: number }} 20 and 2: 20, 4, 0.2.
 */
export function resetSites(length, { inducerSites }) {
  const illusory = 2 * inducerSites;
  return { real: length, illusory, ratio: illusory / length };
}

const ILLUSORY = Object.freeze({ sites: resetSites(20, { inducerSites: 2 }).ratio, formation: 10 });

/** Real against illusory persistence at one inducer duration. @param {number} duration @returns {{ real: number, illusory: number }} */
export function realVersusIllusory(duration) {
  return {
    real: persistence({ duration, J: 1 }),
    illusory: persistence({ duration, J: 1, ...ILLUSORY }),
  };
}

/** Persistence against inducer duration for both kinds (property 8). @param {number[]} durations */
export function illusoryCurve(durations) {
  return durations.map((duration) => ({ duration, ...realVersusIllusory(duration) }));
}

/** Persistence against the distance of a trailing flank (property 5); competition 0 turns spatial competition off. */
export function flankCurve(distances, { competition = 0.6, duration = 50 } = {}) {
  return distances.map((distance) => ({ distance, persistence: persistence({ duration, J: 1, flank: { distance, competition } }) }));
}

/** Persistence against the interval before a mask at the test's place (property 6). */
export function maskCurve(isis, { duration = 50, depth = 0.4 } = {}) {
  return isis.map((isi) => ({ isi, persistence: persistence({ duration, J: 1, mask: { isi, depth } }) }));
}

/**
 * Inward erosion of an illusory contour (ch07.F.3; Francis, Grossberg and Mingolla 1994, Fig. 7.5): the rebound resets the
 * inducer ends; each interior position is a bipole cell (boundary.js, w = v = 1, a = 0.1, theta 0.3) that stays on only with
 * both neighbours on, so the collapse runs from both ends to the middle, one position per step.
 * @param {number} n positions
 * @returns {{ steps: number[][], lost: number[][] }} steps[0] is the contour just after the ends are reset.
 */
export function inwardErosion(n) {
  const p = { w: 1, v: 1, a: 0.1, theta: 0.3 };
  let cur = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 0 : 1));
  const steps = [cur]; const lost = [[0, n - 1].filter((v, i, a) => a.indexOf(v) === i)];
  while (cur.some((v) => v === 1)) {
    const next = cur.map((v, i) => (v && bipole(cur[i - 1] || 0, cur[i + 1] || 0, p).fires ? 1 : 0));
    lost.push(next.map((v, i) => (cur[i] && !v ? i : -1)).filter((i) => i >= 0));
    steps.push(next); cur = next;
  }
  return { steps, lost };
}

function falls(xs) { return xs.every((x, k) => k === 0 || x < xs[k - 1]); }
function rises(xs) { return xs.every((x, k) => k === 0 || x > xs[k - 1]); }

/**
 * The eight properties of persistence (ch07.B.2), each checked as a direction in this model.
 * @returns {{ name: string, holds: boolean, values: number[] }[]}
 */
export function eightProperties() {
  const durs = [10, 25, 50, 100, 200];
  const real = durs.map((D) => persistence({ duration: D, J: 1 }));
  const lum = [0.5, 1, 2, 4].map((J) => persistence({ duration: 50, J }));
  const base = persistence({ duration: 50, J: 1 });
  const same = persistence({ duration: 50, J: 1, adapter: 'same' });
  const perp = persistence({ duration: 50, J: 1, adapter: 'perpendicular' });
  const flank = flankCurve([0.5, 1, 2, 3]).map((r) => r.persistence);
  const mask = maskCurve([0, 50, 100, 200]).map((r) => r.persistence);
  const kinds = [25, 50, 100].map(realVersusIllusory);
  const ill = illusoryCurve([10, 20, 50, 100, 200]).map((r) => r.illusory);
  const peak = ill.indexOf(Math.max(...ill));
  return [
    { name: '1 falls with real-contour duration', holds: falls(real), values: real },
    { name: '2 falls with luminance', holds: falls(lum), values: lum },
    { name: '3 shorter after a same-orientation adapter', holds: same < base, values: [base, same] },
    { name: '4 longer after a perpendicular adapter', holds: perp > base, values: [base, perp] },
    { name: '5 rises with mask (flank) distance', holds: rises(flank), values: flank },
    { name: '6 rises with the interval before the mask', holds: mask.every((x, k) => k === 0 || x >= mask[k - 1]) && mask[3] > mask[0], values: mask },
    { name: '7 longer for illusory than real contours', holds: kinds.every((k) => k.illusory > k.real), values: kinds.flatMap((k) => [k.real, k.illusory]) },
    { name: '8 illusory rises then falls with inducer duration', holds: peak > 0 && peak < ill.length - 1 && rises(ill.slice(0, peak + 1)) && falls(ill.slice(peak)), values: ill },
  ];
}
