/**
 * Station c19 of Conscious Mind, Resonant Brain (book `cmrb`), Chapter 14 "How prefrontal cortex works": the computations its
 * films need that the shared modules (cogem, dipole, wm, laminar, shunting) do not already provide. Every function here is our
 * toy or a standard closed form, labelled so on screen; the book prints no equation in Chapter 14 (phase3/ch14.md).
 *
 *   loopAt, loopLearns     the cortex-amygdala-OFC loop held by its cue, fading after it, or held by a timed pilot (ch14.C) [ours]
 *   satiationAt            selective satiation at any degree of fullness, with lesions (ch14.E on the ch14.G toy of cogem.js) [ours]
 *   historyNeeded          samples to tell two reward rates apart, p(1 - p)/(p - q)^2 (ch14.I.2, binomial standard error) [ext]
 *   identifyBest           exact chance that n draws of each option pick the best one, ties split evenly (ch14.I) [ours]
 *   winStay                win-stay lose-shift with no history: stationary choice and reward rate (ch14.I) [ours]
 *   reinforcedGain         the reward gain a short list chunk needs to beat the longer chunk that masks it (ch14.J, wm.js) [ours]
 *   gatedStore             a task sieve and an SNr gate in front of a working memory (ch14.K) [ours]
 *   searchSlope            graded search slope from target-distractor and distractor-distractor similarity (ch14.L.2) [ours]
 *   cueing                 contextual cueing, Old against New layouts, in fixations (ch14.M.3) [ours]
 *   vpa                    a VLPFC prime on eight VPA windows by the ART Matching Rule (ch14.N.2, shunting.js singleCell) [ours]
 *
 * Pure: no DOM, no clock, no randomness. The Masking Field runs (wm.js, RK4) are cached there.
 */
import { MEALS, tasteValue } from './cogem.js';
import { maskingField } from './wm.js';
import { singleCell } from './shunting.js';

const pos = (w) => Math.max(w, 0);

// --- ch14.C: the loop that needs a cue, or a pilot, to stay alive ---------------------------------------------------------

/** The three protocols of the kitchen scene [ours]: cue on [0, off), reward at us (seconds); pilot: timed support level. */
export const PROTOCOLS = Object.freeze({
  delay: Object.freeze({ off: 6, us: 4, pilot: 0 }),
  trace: Object.freeze({ off: 2, us: 5, pilot: 0 }),
  pilot: Object.freeze({ off: 2, us: 5, pilot: 0.8 }),
});
export const LOOP = Object.freeze({ gain: 0.5, theta: 0.5 });

/**
 * Normalised activity of the cortex-amygdala-OFC loop [toy, ours]: dx/dt = -x + c(t) + g x with the cue c = 1 on [0, off) and,
 * after it, a timed pilot input p (the hippocampus holding the loop, ch15). Measured against the cue-held level
 * x* = 1/(1 - g), with rate k = 1 - g:
 *   a(t) = 1 - e^{-k t} while the cue is on;  a(t) = p + (a(off) - p) e^{-k (t - off)} after it.
 * @param {number} t seconds @param {{ off: number, pilot?: number }} proto @param {{ gain?: number }} [o]
 * @returns {number}
 */
export function loopAt(t, { off, pilot = 0 }, { gain = LOOP.gain } = {}) {
  const k = 1 - gain;
  if (t <= 0) return 0;
  if (t <= off) return 1 - Math.exp(-k * t);
  const aOff = 1 - Math.exp(-k * off);
  return pilot + (aOff - pilot) * Math.exp(-k * (t - off));
}

/** Whether the loop is still active enough (a >= theta) when the reward arrives, so the cue's links can learn [ours]. */
export function loopLearns(proto, { gain = LOOP.gain, theta = LOOP.theta } = {}) {
  const a = loopAt(proto.us, proto, { gain });
  return { a, learns: a >= theta };
}

// --- ch14.E: selective satiation at any fullness ----------------------------------------------------------------------------

/**
 * Selective satiation on the main dish of the ch14.G toy, at fullness `fed` in 0..1 [ours]: the salty, umami and fat drives
 * fall linearly from hungry (1) to fed (0.3), and the main dish's cue pathway habituates from 1 to 0.4; the dessert's pathway
 * stays fresh. Choice is the ratio rule p = V_main/(V_main + V_dessert); an OFC or amygdala lesion cuts drive from choice and
 * leaves the object-only baseline 0.5. fed = 1 equals cogem.js satiation().
 * @param {{ fed: number, lesion?: 'none'|'ofc'|'amygdala' }} o
 * @returns {{ drives: number[], hab: number, values: number[], before: number, after: number, score: number }}
 */
export function satiationAt({ fed, lesion = 'none' }) {
  const u = Math.min(1, Math.max(0, fed));
  const drives = MEALS.hungry.map((h, i) => h + u * (MEALS.fed[i] - h));
  const hab = 1 + u * (MEALS.habituated - 1);
  const values = [tasteValue(MEALS.main, drives, hab), tasteValue(MEALS.dessert, drives)];
  const v0 = [tasteValue(MEALS.main, MEALS.hungry), tasteValue(MEALS.dessert, MEALS.hungry)];
  const p = (v) => (lesion === 'none' ? v[0] / (v[0] + v[1]) : 0.5);
  const before = p(v0); const after = p(values);
  return { drives, hab, values, before, after, score: 100 * (before - after) };
}

// --- ch14.I: availability ---------------------------------------------------------------------------------------------------

/**
 * Samples of each option needed for the binomial standard error sqrt(p(1 - p)/n) to fall to the gap |p - q|.
 * @param {number} p @param {number} q @returns {number}
 */
export function historyNeeded(p, q) {
  if (p === q) return Infinity;
  return (p * (1 - p)) / ((p - q) ** 2);
}

const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const binom = (n, p) => Array.from({ length: n + 1 }, (_, k) => choose(n, k) * p ** k * (1 - p) ** (n - k));

/**
 * Exact chance that drawing each option n times and keeping the one with the most rewards picks the best option (ties among
 * the leaders split evenly) [ours]. Enumerates every outcome of up to four options.
 * @param {number[]} ps reward probabilities, the best first @param {number} n draws of each
 * @returns {number}
 */
export function identifyBest(ps, n) {
  if (ps.length > 4) throw new RangeError('identifyBest: at most four options');
  const dists = ps.map((p) => binom(n, p));
  let total = 0;
  const walk = (i, counts, prob) => {
    if (prob === 0) return;
    if (i === ps.length) {
      const top = Math.max(...counts); const leaders = counts.filter((c) => c === top).length;
      if (counts[0] === top) total += prob / leaders;
      return;
    }
    for (let k = 0; k <= n; k++) walk(i + 1, [...counts, k], prob * dists[i][k]);
  };
  walk(0, [], 1);
  return total;
}

/**
 * Win-stay lose-shift with no history [ours]: stay after a reward, otherwise move to one of the other options at random. The
 * flow out of option i, pi_i (1 - p_i), is the same for every option at equilibrium, so pi_i is proportional to 1/(1 - p_i).
 * @param {number[]} ps reward probabilities (each below 1)
 * @returns {{ pi: number[], reward: number, random: number, best: number }}
 */
export function winStay(ps) {
  if (ps.some((p) => !(p >= 0 && p < 1))) throw new RangeError('winStay: probabilities in [0, 1)');
  const w = ps.map((p) => 1 / (1 - p)); const s = w.reduce((a, b) => a + b, 0);
  const pi = w.map((x) => x / s);
  return { pi, reward: pi.reduce((a, x, i) => a + x * ps[i], 0), random: ps.reduce((a, b) => a + b, 0) / ps.length, best: Math.max(...ps) };
}

// --- ch14.J: a reinforced list chunk ----------------------------------------------------------------------------------------

/** The bead-strings toy [ours]: chunks AB, ABC, ABCD, ABCDE of a Masking Field (sizes 2..5), fed by what has been heard. */
export const CHUNKS = Object.freeze({ AB: 'AB', ABC: 'ABC', ABCD: 'ABCD', ABCDE: 'ABCDE' });
export const SIZES = Object.freeze([2, 3, 4, 5]);
export const FIELD = Object.freeze({ dt: 0.01, T: 30 });

/**
 * The resting Masking Field (wm.js maskingField) when the chunk at index `boost` gets extra input `gain` from reinforcement.
 * @param {number[]} inputs @param {number} boost @param {number} gain @returns {number[]}
 */
export function fieldWith(inputs, boost, gain) {
  return maskingField(inputs.map((v, i) => (i === boost ? v + gain : v)), [...SIZES], FIELD);
}

/**
 * The smallest reward gain (on a grid of `step`) that lets the reinforced chunk `boost` win the field over the chunk that
 * masks it, found by bisection on [0, hi] [ours].
 * @param {number[]} inputs @param {number} [boost] @param {{ hi?: number, step?: number }} [o]
 * @returns {number}
 */
export function reinforcedGain(inputs, boost = 0, { hi = 2, step = 0.01 } = {}) {
  const wins = (g) => { const x = fieldWith(inputs, boost, g); return x.every((v, i) => i === boost || v < x[boost]); };
  if (!wins(hi)) return Infinity;
  let lo = 0; let up = Math.round(hi / step);
  if (wins(0)) return 0;
  while (up - lo > 1) { const mid = (lo + up) >> 1; if (wins(mid * step)) up = mid; else lo = mid; }
  return up * step;
}

// --- ch14.K: a sieve and a sluice in front of the store ---------------------------------------------------------------------

/**
 * Items arrive in order; each passes the task sieve if its feature is `want`; a passing item is stored only while the SNr
 * gate is open; 'reset' closes the gate on the whole list and empties the store. Stored items keep their order as a primacy
 * gradient r^(k-1) [ours, r = 0.8; ch12 derives the real gradients].
 * @param {Array<{ f: string, gate?: 'open'|'shut'|'reset' }>} stream @param {{ want: string, r?: number }} o
 * @returns {{ passed: number[], stored: number[], levels: number[], flushed: number }}
 *   passed: indices through the sieve; stored: indices held at the end, in order; flushed: items lost to resets
 */
export function gatedStore(stream, { want, r = 0.8 }) {
  const passed = []; let stored = []; let flushed = 0;
  stream.forEach((it, i) => {
    if (it.gate === 'reset') { flushed += stored.length; stored = []; return; }
    if (it.f !== want) return;
    passed.push(i);
    if ((it.gate ?? 'open') === 'open') stored.push(i);
  });
  return { passed, stored, levels: stored.map((_, k) => r ** k), flushed };
}

// --- ch14.L: graded search ----------------------------------------------------------------------------------------------------

/**
 * Search slope in ms per item [toy, ours, after Duncan and Humphreys]: k TD (1 - DD/2), with TD the target-distractor and DD
 * the distractor-distractor similarity in 0..1. Flat when the target is unlike every distractor; steeper as the target
 * resembles them; shallower as the distractors resemble one another. k = 40 ms.
 * @param {{ td: number, dd: number, k?: number }} o @returns {number}
 */
export function searchSlope({ td, dd, k = 40 }) { return k * td * (1 - dd / 2); }

// --- ch14.M: contextual cueing ----------------------------------------------------------------------------------------------

/**
 * Contextual cueing in fixations [toy, ours]: n items; per epoch the target's own position gains self-association
 * s = 1 - (1 - a)^e and, in Old layouts only, the context gains w = 1 - (1 - b)^e. The chance the eyes go straight to the
 * target is q = kappa s (New) or 1 - (1 - kappa s)(1 - w) (Old); otherwise search is random among the rest, so the expected
 * fixations are q + (1 - q)(1 + n)/2.
 * [ours] n = 12, a = 0.15, b = 0.25, kappa = 0.5.
 * @param {number} epoch @param {{ n?: number, a?: number, b?: number, kappa?: number }} [o]
 * @returns {{ old: number, fresh: number, gap: number }}
 */
export function cueing(epoch, { n = 12, a = 0.15, b = 0.25, kappa = 0.5 } = {}) {
  const s = 1 - (1 - a) ** epoch; const w = 1 - (1 - b) ** epoch;
  const fix = (q) => q + (1 - q) * ((1 + n) / 2);
  const qNew = kappa * s; const qOld = 1 - (1 - kappa * s) * (1 - w);
  return { old: fix(qOld), fresh: fix(qNew), gap: fix(qNew) - fix(qOld) };
}

// --- ch14.N: a VLPFC prime on VPA windows -----------------------------------------------------------------------------------

export const VPA = Object.freeze({ A: 1, B: 1, C: 1, Et: 1, Jt: 0.8, Js: 1 });

/**
 * VPA cells under a VLPFC prime obeying the ART Matching Rule [ours, on shunting.js singleCell]: a window whose object
 * matches the template gets the balanced on-centre (E_t, J_t) beside its bottom-up input E_b; a mismatched window gets the
 * off-surround inhibition J_s; outputs are rectified. Unprimed, each is B E_b/(A + E_b). FEF takes the largest.
 * @param {Array<{ Eb: number, match: boolean }>} items @param {Partial<typeof VPA>} [p]
 * @returns {{ primed: number[], plain: number[], fef: number }}
 */
export function vpa(items, p = {}) {
  const { A, B, C, Et, Jt, Js } = { ...VPA, ...p };
  const plain = items.map((it) => singleCell({ A, B, C, E: it.Eb, J: 0 }));
  const primed = items.map((it) => pos(it.match ? singleCell({ A, B, C, E: it.Eb + Et, J: Jt }) : singleCell({ A, B, C, E: it.Eb, J: Js })));
  let fef = 0; primed.forEach((x, i) => { if (x > primed[fef]) fef = i; });
  return { primed, plain, fef };
}

// --- lesson u19 addition: two ways to lesion the same place (ch14.A) [toy, ours] -----------------------------------------------

/** [ours] What each lesion method removes near the orbitofrontal cortex: its cells, and fibres of passage that run by it. */
export const LESIONS = Object.freeze({
  none: Object.freeze({ cells: 0, fibres: 0 }),
  excitotoxic: Object.freeze({ cells: 1, fibres: 0 }),
  aspiration: Object.freeze({ cells: 1, fibres: 0.8 }),
});
/** [ours] What each task needs: devaluation the orbitofrontal cells themselves; reversal a pathway whose fibres pass by them. */
export const TASKS = Object.freeze({ devaluation: Object.freeze({ cells: 1, fibres: 0 }), reversal: Object.freeze({ cells: 0, fibres: 1 }) });

/**
 * Performance of a task after a lesion (ch14.A, lesson u19) [toy, ours]: the product over what the task needs of the share
 * that survives, (1 - cells)^needs.cells (1 - fibres)^needs.fibres. An aspiration also cuts fibres of passage, so it impairs
 * reversal; an excitotoxic lesion kills only cells, so reversal survives and devaluation does not.
 * @param {'devaluation'|'reversal'} task @param {'none'|'excitotoxic'|'aspiration'} method @returns {number}
 */
export function lesionMap(task, method) {
  const need = TASKS[task]; const cut = LESIONS[method];
  if (!need || !cut) throw new RangeError(`lesionMap: unknown task "${task}" or method "${method}"`);
  return (1 - cut.cells) ** need.cells * (1 - cut.fibres) ** need.fibres;
}
