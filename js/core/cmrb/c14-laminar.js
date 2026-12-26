/**
 * Station c14 (book cmrb), "The laminar cortex": the toys its films need beyond js/core/cmrb/laminar.js, each a closed form
 * on the same equations (phase3/ch10.md). Every parameter here is ours [inf], and the films say so on screen.
 *
 *   tilt(shares, { A, B, G, cycles })   the trough rescued by feedback: n groupings sharing a total input n, the shares
 *                                       passed through the square-law loop (boundary.js ccLoop); the winner's ceiling
 *                                       x* = B n s/(A + n) and its time to the spout G after each cycle (ch10.C.2, G.2).
 *   reach({ lambda, ... })              the bipole's reach in an area whose flank signal decays as e^{-d/lambda}: the
 *                                       smallest flank s* at which two flanks fire, and the largest half-gap
 *                                       d* = -lambda ln s* (ch10.H.3). gapNet(d, p) the net input at half-gap d.
 *   loomCell({ attention, flanks, Eb }) one column of the hold's loom: layer 4 (direct input, plus the biased 6-to-4
 *                                       on-centre when attention is on) feeding a layer 2/3 bipole (ch10.E, F).
 *   selfPriming({ n, ... })             a grouping that primes itself (ch10.J): which stones are grouped, what layer 4 holds
 *                                       there, what a stray cell keeps under the off-surround, and how fast mortar
 *                                       (horizontal learning) sets, with or without a lantern of attention.
 *   rimLearning({ coherence, nights })  learning without attention (ch10.L.1): a coherent motion grouping resonating in
 *                                       its own loop learns slowly; random directions and a motion inside the task's
 *                                       attentional off-surround do not.
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { singleCell, timeToThreshold } from './shunting.js';
import { bipole, ccLoop } from './boundary.js';
import { onCenter } from './laminar.js';
import { gsd } from './learn.js';

const pos = (x) => (x > 0 ? x : 0);

/**
 * The tilting floor of the trough (ours): n groupings with shares s_i of a total input n (so equal shares give each input 1,
 * the race of laminar.js groupingRace). Each feedback cycle squares and renormalizes the shares; the winner's ceiling is
 * x* = B n s_w/(A + n) and it reaches G at t = -ln(1 - G/x*)/(A + n) (Infinity while x* ≤ G).
 * @param {number[]} shares @param {{ A: number, B: number, G: number, cycles: number }} p
 * @returns {{ rows: { cycle: number, shares: number[], winner: number, ceiling: number, time: number, fires: boolean }[], firstFiring: number }}
 */
export function tilt(shares, { A, B, G, cycles }) {
  const n = shares.length; const { cycles: cs } = ccLoop(shares, cycles);
  const rows = cs.map((sh, cycle) => {
    let w = 0; for (let i = 1; i < n; i++) if (sh[i] > sh[w]) w = i;
    const Ii = n * sh[w]; const ceiling = (B * Ii) / (A + n); const time = timeToThreshold(G, { A, B, Ii, S: n });
    return { cycle, shares: sh, winner: w, ceiling, time, fires: Number.isFinite(time) };
  });
  const first = rows.findIndex((r) => r.fires);
  return { rows, firstFiring: first };
}

/**
 * The reach of an area's bipoles (ours, ch10.H.3): both flanks at half-gap d send s = e^{-d/lambda}; with the shared pool the
 * net input is u = w 2s - v 2s/(a + 2s). Firing needs u > theta: with y = 2s, w y² + (w a - v - theta) y - theta a > 0, so
 * y_c = [-(w a - v - theta) + sqrt((w a - v - theta)² + 4 w theta a)]/(2w), s_c = y_c / 2 and d_c = -lambda ln s_c (0 if s_c ≥ 1).
 * @param {{ lambda: number, a?: number, theta?: number, w?: number, v?: number }} p
 * @returns {{ s: number, d: number }} theta = 0.3, a = 0.1, w = v = 1: s_c = 0.612; lambda = 1: 0.491, lambda = 3: 1.472.
 */
export function reach({ lambda, a = 0.1, theta = 0.3, w = 1, v = 1 }) {
  const q = w * a - v - theta;
  const y = (-q + Math.sqrt(q * q + 4 * w * theta * a)) / (2 * w);
  const s = y / 2;
  return { s, d: s < 1 ? -lambda * Math.log(s) : 0 };
}

/**
 * Net input of the bipole midway across a gap of half-width d (ours, ch10.H.3): bipole.js with both flanks s = e^{-d/lambda}.
 * @param {number} d @param {{ lambda: number, a?: number, theta?: number, w?: number, v?: number }} p
 * @returns {{ s: number, u: number, fires: boolean }} d = 0.5: V1 (lambda 1) 0.289, V2 (lambda 3) 0.749; d = 1.5: -0.371, 0.289.
 */
export function gapNet(d, { lambda, a = 0.1, theta = 0.3, w = 1, v = 1 }) {
  const s = Math.exp(-d / lambda);
  const r = bipole(s, s, { w, v, a, theta });
  return { s, u: r.u, fires: r.fires };
}

/** The loom's on-centre and thresholds (ours; laminar.js worked case): E_t = 1, J_t = 0.8 (bias 0.2); layer 4 fires above 0.1. */
export const LOOM = Object.freeze({ A: 1, B: 1, C: 1, Et: 1, Jt: 0.8, theta4: 0.1, w: 1, v: 1, a: 0.1, theta: 0.3 });

/**
 * One column of the hold's loom (ours): layer 4 sits at x = (B(E_b + E_t) - C J_t)/(A + E_b + E_t + J_t) with attention, at
 * B E_b/(A + E_b) without; it fires above theta4. Layer 2/3 takes x as its bottom-up b and adds `flanks` collinear flanks
 * (0, 1 or 2, each 1) through the shared pool: u = b + w S - v S/(a + S); it fires above theta.
 * @param {{ attention: boolean, flanks: number, Eb: number }} s
 * @returns {{ x0: number, x: number, layer4: boolean, u: number, inhibition: number, layer23: boolean, effect: 'enhanced'|'suppressed'|'unchanged'|'none' }}
 */
export function loomCell({ attention, flanks, Eb }) {
  const { A, B, C, Et, Jt, theta4, w, v, a, theta } = LOOM;
  const x0 = singleCell({ A, B, C, E: Eb, J: 0 });
  const x = attention ? onCenter({ A, B, C, Eb, Et, Jt }) : x0;
  const L = flanks >= 1 ? 1 : 0; const R = flanks >= 2 ? 1 : 0;
  const bp = bipole(L, R, { b: x, w, v, a, theta });
  const d = x - x0;
  const effect = !attention ? 'none' : Math.abs(d) < 1e-12 ? 'unchanged' : d > 0 ? 'enhanced' : 'suppressed';
  return { x0, x, layer4: x > theta4, u: bp.u, inhibition: bp.inhibition, layer23: bp.fires, effect };
}

/** The self-priming toy's constants (ours). */
export const PRIME = Object.freeze({ A: 1, B: 1, C: 1, Et: 1, Jt: 0.9, inducer: 1, theta4: 0.1, theta: 0.3, w: 1, v: 1, a: 0.1, surround: 0.5, eps: 1, bias: 0.3, spread: 0.6, set: 0.5 });

/**
 * A grouping that primes itself (ours, ch10.J): stones 0..n-1 in a line, inducers (bottom-up input 1) at both ends, nothing
 * between; a stray cell off the line has bottom-up input `stray`. An interior stone has collinear flanks on both sides, so its
 * 2/3 cell fires by two-against-one (u = w 2 - v 2/(a + 2)); an end stone has its own layer 4 input and one flank. Every
 * grouped stone sends 2/3 -> 6 feedback, so its layer 4 receives the modulatory on-centre: matched, yet below theta4 where it
 * has no input. The stray gets no flanks and the grouping's off-surround (J = surround) on its layer 4.
 * Mortar: the horizontal weight onto stone i grows as dz/dt = eps y_i (1 - z), y_i = u_i/(1 + u_i) for a firing 2/3 cell and 0
 * otherwise, so it reaches `set` at t = ln(1/(1 - set))/(eps y_i) (Infinity if y_i = 0). A lantern at stone p adds
 * bias·spread^|i-p| to u along grouped stones only.
 * @param {{ n: number, stray?: number, lantern?: number|null }} p
 * @returns {{ stones: { i: number, grouped: boolean, matched: boolean, layer4: number, u: number, y: number, setTime: number }[],
 *   stray: { x0: number, x: number, u: number, grouped: boolean, setTime: number } }}
 */
export function selfPriming({ n, stray = 0.3, lantern = null }) {
  const P = PRIME; const out = [];
  for (let i = 0; i < n; i++) {
    const end = i === 0 || i === n - 1;
    const Eb = end ? P.inducer : 0;
    const flanks = end ? [1, 0] : [1, 1];
    const pre = bipole(flanks[0], flanks[1], { b: end ? singleCell({ A: P.A, B: P.B, C: P.C, E: Eb, J: 0 }) : 0, w: P.w, v: P.v, a: P.a, theta: P.theta });
    const grouped = pre.fires;
    const layer4 = grouped ? onCenter({ A: P.A, B: P.B, C: P.C, Eb, Et: P.Et, Jt: P.Jt }) : singleCell({ A: P.A, B: P.B, C: P.C, E: Eb, J: 0 });
    const lift = grouped && lantern !== null ? P.bias * P.spread ** Math.abs(i - lantern) : 0;
    const u = pre.u + lift;
    const y = grouped ? u / (1 + u) : 0;
    out.push({ i, grouped, matched: grouped, layer4, u, y, setTime: y > 0 ? Math.log(1 / (1 - P.set)) / (P.eps * y) : Infinity });
  }
  const x0 = singleCell({ A: P.A, B: P.B, C: P.C, E: stray, J: 0 });
  const x = singleCell({ A: P.A, B: P.B, C: P.C, E: stray, J: P.surround });
  const su = bipole(0, 0, { b: pos(x), w: P.w, v: P.v, a: P.a, theta: P.theta });
  const sy = su.fires ? su.u / (1 + su.u) : 0;
  return { stones: out, stray: { x0, x, u: su.u, grouped: su.fires, setTime: sy > 0 ? Math.log(1 / (1 - P.set)) / (P.eps * sy) : Infinity } };
}

/** The courtyard's constants (ours): aligned dots per trajectory K, slow and fast learning rates, the letters' drive. */
export const RIM = Object.freeze({ K: 20, eps: 0.05, epsFast: 1, letters: 1, bias: 0.2 });

/**
 * Learning without attention (ours, ch10.L.1). Only the coherent dots line up into trajectories, so only the coherent
 * direction has grouping evidence E = coherence·K (random directions: 0). Its resonance through 2/3 -> 6 -> 4 -> 2/3 holds
 * y = max(0, E - J)/(1 + E + J) (the membrane form, J the task's attentional off-surround reaching the rim: 0 outside it), and
 * the weight for that direction grows as dz/dt = eps y (1 - z): z(n) = 1 - e^{-eps y n} after n nights (learn.js gsd). The
 * attended letters resonate with attention's bias added, y_L = (E_L + bias)/(1 + E_L + bias), and learn at the fast rate.
 * @param {{ coherence: number, nights: number, surround?: number }} p
 * @returns {{ y: number, z: number, zRandom: number, yLetters: number, zLetters: number }}
 *   coherence 0.05 (E = 1), 20 nights: y 0.5, z 0.393; letters y 0.545, one night 0.420.
 */
export function rimLearning({ coherence, nights, surround = 0 }) {
  const E = coherence * RIM.K;
  const y = pos(E - surround) / (1 + E + surround);
  const z = gsd(0, 1, RIM.eps, y, nights);
  const EL = RIM.letters + RIM.bias; const yLetters = EL / (1 + EL);
  return { y, z, zRandom: gsd(0, 1, RIM.eps, 0, nights), yLetters, zLetters: gsd(0, 1, RIM.epsFast, yLetters, 1) };
}
