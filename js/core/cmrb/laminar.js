/**
 * Conscious Mind, Resonant Brain (book `cmrb`): the laminar circuit of cortex (LAMINART), computed.
 *
 * Implements Chapter 10 (pp. 353-369, PDF 380-396; Figures 10.3-10.18): the modulatory 6-to-4 on-centre (ch10.E.2), attention
 * as a biased on-centre and the crossover where it turns from enhancing to suppressing (ch10.E.3), the labelled gain
 * simplification, time to threshold rising with the number of competing groupings (ch10.C.2, Fig. 10.3), the bipole with one
 * shared inhibitory pool (ch10.F.2), learned balance of inhibition against excitation (ch10.F.3), folded feedback choosing the
 * strongest grouping while keeping its analog level (ch10.G.2, Fig. 10.11), primes that cascade without firing (ch10.I.3), and
 * the data toys of ch10.K (Polat flankers, Fig. 10.16; Reynolds masking, Fig. 10.15; Knierim and Van Essen, Fig. 10.18).
 * Equations follow docs/rebuild/cmrb-study/phase3/ch10.md.
 *
 * Chapter 10 prints no equation. The single-cell membrane form is reconstructed from Fig. 2.28 by relabelling the inputs:
 *     dx/dt = -A x + (B - x) E - (x + C) J        0 = -(A + E + J) x + B E - C J        x = (B E - C J)/(A + E + J)
 * (js/core/cmrb/shunting.js singleCell). With the direct input E_b and the 6-to-4 on-centre (E_t, J_t), E = E_b + E_t, J = J_t.
 * Attention: with bias e = B E_t - C J_t and the unattended x0 = B E_b/(A + E_b), the attended x1 = (B E_b + e)/(A + E_b + E_t +
 * J_t), and x1 > x0 ⇔ B E_b + e > x0 (A + E_b) + x0 (E_t + J_t) ⇔ e > x0 (E_t + J_t), since x0 (A + E_b) = B E_b.
 * Every formula here is [inf] in phase3; [ours] marks our parameters: A = B = C = 1, E_t = 1, J_t = 0.8 (bias 0.2) or 0.9, firing
 * threshold 0.1; G = 0.15; w = v = 1, a = 0.1, theta 0.3; gT = 1; e = 0.3, k = 0.6; the masking and surround toys' weights.
 *
 * Pure: no DOM, no clock, no randomness. Closed forms where they exist; the one integration (groupingRaceIntegrated) is fixed-
 * step RK4 with the step passed in, and its runs are cached. Reuses shunting.js, boundary.js, learn.js and signal.js.
 */

import { singleCell, timeCourse, timeToThreshold } from './shunting.js';
import { bipole, ccLoop, analogLevel, flanker, flankerCrossover } from './boundary.js';
import { gsd, rk4 as rk4Scalar } from './learn.js';
import { rk4 } from './signal.js';

export { bipole, flanker, flankerCrossover };

// --- The modulatory on-centre (ch10.E.2) ----------------------------------------------------------------------------------

/**
 * Layer 4 cell at equilibrium with the direct input E_b and the 6-to-4 on-centre excitation E_t and inhibition J_t:
 *   x = (B (E_b + E_t) - C J_t)/(A + E_b + E_t + J_t).  Balanced (B E_t = C J_t) and alone (E_b = 0): x = 0.
 * @param {{ A: number, B: number, C: number, Eb: number, Et: number, Jt: number }} p
 * @returns {number} A = B = C = 1, E_t = 1, J_t = 0.8 alone: 0.071 (below 0.1: modulatory); J_t = 0.9: 0.034.
 */
export function onCenter({ A, B, C, Eb, Et, Jt }) {
  return singleCell({ A, B, C, E: Eb + Et, J: Jt });
}

/**
 * Attention as a slightly biased on-centre added to a cell driven bottom-up (ch10.E.3).
 * @param {{ A: number, B: number, C: number, Eb: number, Et: number, Jt: number }} p
 * @returns {{ x0: number, x1: number, bias: number, change: number, effect: 'enhanced'|'suppressed'|'unchanged' }}
 *   x0 = B E_b/(A + E_b) unattended, x1 attended, change = x1/x0 - 1. E_t = 1, J_t = 0.8: E_b = 0.05: 0.0476 -> 0.0877 (+84%);
 *   0.125: no change; 0.25: 0.2 -> 0.148; 1: 0.5 -> 0.316; 4: 0.8 -> 0.618.
 */
export function attend({ A, B, C, Eb, Et, Jt }) {
  const x0 = singleCell({ A, B, C, E: Eb, J: 0 });
  const x1 = onCenter({ A, B, C, Eb, Et, Jt });
  const d = x1 - x0;
  const effect = Math.abs(d) < 1e-12 ? 'unchanged' : d > 0 ? 'enhanced' : 'suppressed';
  return { x0, x1, bias: B * Et - C * Jt, change: x0 > 0 ? x1 / x0 - 1 : Infinity, effect };
}

/**
 * The crossover of attention: enhancement iff e > x0 (E_t + J_t), so it turns at x0 = e/(E_t + J_t), reached at the direct
 * input E_b = A x0/(B - x0) (from x0 = B E_b/(A + E_b)).
 * @param {{ A: number, B: number, C: number, Et: number, Jt: number }} p
 * @returns {{ bias: number, x0: number, Eb: number }} E_t = 1, J_t = 0.8: bias 0.2, x0 = 0.111, E_b = 0.125.
 */
export function attentionCrossover({ A, B, C, Et, Jt }) {
  const bias = B * Et - C * Jt;
  const x0 = bias / (Et + Jt);
  return { bias, x0, Eb: x0 < B ? (A * x0) / (B - x0) : Infinity };
}

/**
 * The gain simplification (standard ART-style, not printed in this book; kept and labelled so): attention multiplies the
 * bottom-up input by (1 + gT): x = B E (1 + gT)/(A + E (1 + gT)). E = 0 gives 0 whatever the gain.
 * @param {number} E bottom-up input @param {{ A: number, B: number, gT: number }} p
 * @returns {{ before: number, after: number, change: number }} gT = 1: 0.25: 0.2 -> 0.333 (+67%); 4: 0.8 -> 0.889 (+11%).
 */
export function gainToy(E, { A, B, gT }) {
  const before = (B * E) / (A + E);
  const g = E * (1 + gT);
  const after = (B * g) / (A + g);
  return { before, after, change: before > 0 ? after / before - 1 : 0 };
}

// --- Trading certainty for speed (ch10.C.2) -------------------------------------------------------------------------------

/**
 * n equal groupings, each input 1, in the printed shunting network (Fig. 2.23): total S = n, x_i(t) = x* (1 - e^{-(A + S) t}),
 * x* = B/(A + S); time to the output threshold G: t = -ln(1 - G/x*)/(A + S), never if x* ≤ G.
 * @param {number} n competing groupings @param {{ A: number, B: number, G: number }} p
 * @returns {{ ceiling: number, rate: number, time: number, fires: boolean, at: (t: number) => number }}
 *   G = 0.15: n = 1: 0.5, 0.178; 2: 0.333, 0.199; 3: 0.25, 0.229; 4: 0.2, 0.277; 8: 0.111, never.
 */
export function groupingRace(n, { A, B, G }) {
  const q = { A, B, Ii: 1, S: n };
  const time = timeToThreshold(G, q);
  return { ceiling: B / (A + n), rate: A + n, time, fires: Number.isFinite(time), at: (t) => timeCourse(t, q) };
}

const raceCache = new Map();

/**
 * The same race integrated: dx_i/dt = -A x_i + (B - x_i) I_i - x_i Σ_{k≠i} I_k for n cells (RK4, step dt, to time T); the
 * crossing of G is located by linear interpolation inside the step. Cached by arguments.
 * @param {number} n @param {{ A: number, B: number, G: number, dt: number, T: number }} p
 * @returns {{ time: number, final: number }}
 */
export function groupingRaceIntegrated(n, { A, B, G, dt, T }) {
  const key = `${n}|${A}|${B}|${G}|${dt}|${T}`;
  const hit = raceCache.get(key);
  if (hit) return hit;
  const deriv = (x, out) => { for (let i = 0; i < n; i++) out[i] = -A * x[i] + (B - x[i]) - x[i] * (n - 1); };
  let time = Infinity; let prev = 0;
  const steps = Math.round(T / dt);
  const end = rk4(deriv, new Float64Array(n), dt, steps, (x, s) => {
    if (time === Infinity && s > 0 && x[0] >= G) time = (s - 1) * dt + (dt * (G - prev)) / (x[0] - prev);
    prev = x[0];
  });
  const r = { time, final: end[0] };
  if (raceCache.size > 64) raceCache.clear();
  raceCache.set(key, r);
  return r;
}

// --- Layer 2/3: the bipole with one shared pool (ch10.F.2) ----------------------------------------------------------------

/**
 * The limiting cases of the bipole rule (threshold 0.3): each flank with its own inhibition (never groups); a pool that
 * saturates very early (a = 0.01) or late (a = 1, grouping spreads outward); excitation stronger (w = 1.3) or weaker (w = 0.6)
 * than the pool's ceiling v.
 * @returns {{ unshared: object, smallPool: object, largePool: object, strongExcitation: object, weakExcitation: object }}
 *   two unshared flanks 0.182; a = 0.01 one flank 0.0099; a = 1 one flank 0.5; w = 1.3 one flank 0.391; w = 0.6 two 0.248.
 */
export function bipoleCases() {
  const p = { w: 1, v: 1, a: 0.1, theta: 0.3 };
  return {
    unshared: bipole(1, 1, { ...p, shared: false }),
    smallPool: bipole(1, 0, { ...p, a: 0.01 }),
    largePool: bipole(1, 0, { ...p, a: 1 }),
    strongExcitation: bipole(1, 0, { ...p, w: 1.3 }),
    weakExcitation: bipole(1, 1, { ...p, w: 0.6 }),
  };
}

/**
 * Learned balance (ch10.F.3): the inhibitory weight z follows the excitation w it accompanies by an outstar-like law gated by
 * the flank's activity L, dz/dt = L (w - z), z(0) = 0: z = w (1 - e^{-L t}) (learn.js gsd), so the single-flank net input
 * w - z falls to zero. zIntegrated is the same law by RK4 (step 0.001), as a check.
 * @param {number} t @param {{ w: number, L: number }} p
 * @returns {{ z: number, net: number, zIntegrated: number }} w = L = 1: t = 1, 2, 3: z 0.632, 0.865, 0.950; net 0.368, 0.135, 0.050.
 */
export function balance(t, { w, L }) {
  const key = `${t}|${w}|${L}`;
  const hit = balanceCache.get(key);
  if (hit) return hit;
  const z = gsd(0, w, 1, L, t);
  const zIntegrated = rk4Scalar((_, y) => [L * (w - y[0])], [0], 0, t, 0.001)[0];
  const r = { z, net: w - z, zIntegrated };
  if (balanceCache.size > 256) balanceCache.clear();
  balanceCache.set(key, r);
  return r;
}
const balanceCache = new Map();

// --- Folded feedback (ch10.G) ---------------------------------------------------------------------------------------------

/**
 * Folded feedback as a decision circuit: each 2/3 -> 6 -> 4 -> 2/3 cycle passes the groupings' shares through a faster-than-
 * linear signal (square law, boundary.js ccLoop); the modulatory on-centre keeps the winner analog, so once its rivals are gone
 * its level is its own bottom-up equilibrium E/(1 + E) (boundary.js analogLevel), not a saturated maximum.
 * @param {number[]} shares starting shares @param {number} n cycles @param {{ evidence: number }} p the winner's evidence E
 * @returns {{ cycles: number[][], ratios: number[], winner: number, level: number }}
 *   (0.40, 0.35, 0.25): 0.464 0.355 0.181; 0.575 0.337 0.088; 0.732 0.2514 0.017; E = 0.5 sustains 0.333, E = 2 sustains 0.667.
 */
export function foldedFeedback(shares, n, { evidence }) {
  const { cycles, ratios } = ccLoop(shares, n);
  const last = cycles[cycles.length - 1];
  let winner = 0;
  for (let i = 1; i < last.length; i++) if (last[i] > last[winner]) winner = i;
  return { cycles, ratios, winner, level: analogLevel(evidence) };
}

/**
 * A prime that cascades down a chain of areas (ch10.I.3): each level's layer 6 passes the top-down signal to the next level's
 * layer 6 and applies the on-centre (E_t, J_t) to its own layer 4; layer 4 fires (x > theta) only where bottom-up input agrees.
 * @param {{ levels: number, Et: number, Jt: number, theta: number, A?: number, B?: number, C?: number,
 *   input?: { level: number, Eb: number } }} p
 * @returns {{ levels: { level: number, layer6: boolean, layer4: number, fires: boolean }[] }}
 *   E_t = 1, J_t = 0.9: every layer 4 sits at 0.034 (< 0.1); with E_b = 0.5 at one level, only that level fires (0.176).
 */
export function primeChain({ levels, Et, Jt, theta, A = 1, B = 1, C = 1, input }) {
  const out = [];
  for (let k = 0; k < levels; k++) {
    const Eb = input && input.level === k ? input.Eb : 0;
    const layer4 = onCenter({ A, B, C, Eb, Et, Jt });
    out.push({ level: k, layer6: true, layer4, fires: layer4 > theta });
  }
  return { levels: out };
}

// --- One model, many data (ch10.K) ----------------------------------------------------------------------------------------

/**
 * Attention and flankers obey the same sign rule with different crossovers: attention enhances iff the input is below the
 * on-centre crossover (E_t = 1, J_t = 0.8: E_b = 0.125); flankers facilitate iff b < e/k (e = 0.3, k = 0.6: 0.5).
 * @param {number[]} inputs bottom-up drives (E_b for attention, b for flankers)
 * @returns {{ crossovers: { attention: number, flanker: number }, rows: { input: number, attentionHelps: boolean,
 *   flankersHelp: boolean }[] }}
 */
export function attentionVersusFlanker(inputs) {
  const at = { A: 1, B: 1, C: 1, Et: 1, Jt: 0.8 };
  const fl = { e: 0.3, k: 0.6 };
  return {
    crossovers: { attention: attentionCrossover(at).Eb, flanker: flankerCrossover(fl).b },
    rows: inputs.map((input) => ({
      input,
      attentionHelps: attend({ ...at, Eb: input }).effect === 'enhanced',
      flankersHelp: flanker(input, fl).facilitated,
    })),
  };
}

/**
 * Attention protects a target from a nearby mask (Reynolds, Chelazzi and Desimone 1999; ch10.K.3 toy): the mask cell sits at
 * 1/(A + 1 + attended surround), the target at (1 + bias)/(A + 1 + bias + c m) with c = 2.
 * @param {{ bias?: number, surround?: number, c?: number }} [p] attention's on-centre bias at the target (0.1), its
 *   off-surround input to the mask (2), the mask's inhibitory weight on the target (2) [ours]
 * @returns {{ alone: number, masked: number, maskLevel: number, maskLevelAttended: number, attendedNoBias: number,
 *   attended: number }} 0.5, 0.333, 0.5, 0.25, 0.400, 0.423.
 */
export function maskProtection({ bias = 0.1, surround = 2, c = 2 } = {}) {
  const A = 1;
  const maskLevel = 1 / (A + 1);
  const maskLevelAttended = 1 / (A + 1 + surround);
  const target = (b, m) => (1 + b) / (A + 1 + b + c * m);
  return {
    alone: target(0, 0),
    masked: target(0, maskLevel),
    maskLevel,
    maskLevelAttended,
    attendedNoBias: target(0, maskLevelAttended),
    attended: target(bias, maskLevelAttended),
  };
}

/**
 * Orientation contrast (Knierim and Van Essen 1992; ch10.K.3 toy): x = 1/(1 + 1 + k n), n neighbours, like orientations
 * inhibiting more (k = 0.5) than perpendicular ones (k = 0.1).
 * @param {{ n?: number, parallel?: number, perpendicular?: number }} [p]
 * @returns {{ alone: number, parallel: number, perpendicular: number }} 0.5, 0.167, 0.357.
 */
export function orientationContrast({ n = 8, parallel = 0.5, perpendicular = 0.1 } = {}) {
  const x = (k) => 1 / (1 + 1 + k * n);
  return { alone: x(0), parallel: x(parallel), perpendicular: x(perpendicular) };
}
