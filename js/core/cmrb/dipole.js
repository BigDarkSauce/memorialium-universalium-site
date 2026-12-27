/**
 * The gated dipole of Conscious Mind, Resonant Brain: Chapter 1 (Figures 1.14 and 1.18, ch01.L-O) and Chapter 13 (Figures
 * 13.29-13.34, ch13.O-Q), with the Chapter 14 parameters (ch14.H). Two opponent channels share a tonic arousal I; the ON
 * channel also receives the phasic input J (the book's naming: I tonic, J phasic). A signal function f turns each channel's
 * input into a signal, S1 = f(I + J) and S2 = f(I); each signal passes its own habituative gate (js/core/cmrb/gate.js),
 * y_k = AB/(A + S_k) at equilibrium, T_k = S_k y_k; the channels compete, net = T1 - T2, and each output is rectified.
 *
 * Derivations, one step at a time (phase3/ch13.md):
 *   ON  = AB[S1/(A + S1) - S2/(A + S2)] = AB[S1(A + S2) - S2(A + S1)] / ((A + S1)(A + S2))
 *       = A²B[f(I + J) - f(I)] / ((A + f(I))(A + f(I + J)))                    (Figure 13.29, cross terms cancel)
 *   OFF just after J -> 0 (gates not yet moved): f(I)(y2 - y1) = ABf(I)[f(I + J) - f(I)] / (same)   (Figure 13.30)
 *   OFF/ON = f(I)/A; the rebound then decays as e^{-(A + f(I)) t} because y1 relaxes to y2 at that rate.
 *   Arousal step I -> I* = I + ΔI with J kept (Figure 13.33, corrected): OFF = f(I*) y2 - f(I* + J) y1
 *       = AB[A(f(I*) - f(I* + J)) + f(I*) f(I + J) - f(I) f(I* + J)] / ((A + f(I))(A + f(I + J))).
 *   The printed Figure 13.33 pairs f(I* + J) with y2 and f(I*) with y1 and prints the numerator
 *   AB(f(I*) - f(I* + J)) - B(f(I*) f(I + J) - f(I) f(I* + J)); with A = 2, B = 1, f = w, I = 1, J = 2, ΔI = 3 that gives
 *   -0.667 where the true rebound is 4/15 = 0.267 (arousalStepPrinted keeps the slip so a scene can cross it through).
 *   With f(w) = Cw the corrected form reduces to OFF = ABCJ(CΔI - A) / ((A + CI)(A + C(I + J))) (Figure 13.34 is C = 1).
 *   Inverted U: the threshold sits inside each channel before the gate, f(w) = [w - Γ]⁺ (Chapter 13, p. 506), not on the
 *   net output (our Phase 2 placement, withdrawn).
 *
 * Pure: no DOM, no clock, no randomness. The worked numbers in the tests are the synthesis's illustrative choices; the partial
 * reward toy (I = 0.5, J = 1, J_n = 1), the threshold-quadratic unblocking toy and any film parameters are [ours].
 */
import { sampleAt } from './gate.js';

export { sampleAt };

/** @typedef {(w: number) => number} Signal an increasing signal function */
/** @typedef {{I: number, J: number, f?: Signal, A: number, B: number}} DipoleParams tonic I, phasic J, gate rates A, B */

const identity = (w) => w;
const CACHE_LIMIT = 32;
const simCache = new Map();
const fnIds = new WeakMap();
let nextFnId = 1;

/** f(w) = C w. @param {number} C @returns {Signal} */
export function linear(C = 1) { return (w) => C * w; }
/** f(w) = [w - Γ]⁺. @param {number} G threshold Γ @returns {Signal} */
export function threshold(G) { return (w) => Math.max(w - G, 0); }
/** f(w) = ([w - Γ]⁺)², faster than linear above threshold. @param {number} G @returns {Signal} */
export function thresholdSquare(G) { return (w) => Math.max(w - G, 0) ** 2; }

function check(name, v, { strict = false } = {}) {
  if (!Number.isFinite(v) || v < 0 || (strict && v === 0)) {
    throw new RangeError(`${name} must be a ${strict ? 'positive' : 'non-negative'} number (got ${v})`);
  }
}
function checkRates(A, B) { check('A (transmitter recovery rate)', A, { strict: true }); check('B (transmitter maximum)', B, { strict: true }); }

/**
 * Net ON output (T1 - T2) at the instant the inputs change from `before` to `after`: gates still at their equilibrium for
 * the before inputs, signals already at the after inputs. Positive means ON wins; negative means an OFF rebound.
 * @param {[number, number]} before inputs (ON, OFF) the gates equilibrated to
 * @param {[number, number]} after inputs (ON, OFF) now
 * @param {Signal} f @param {number} A @param {number} B
 * @returns {number}
 */
function gatedNet(before, after, f, A, B) {
  const y1 = (A * B) / (A + f(before[0]));
  const y2 = (A * B) / (A + f(before[1]));
  return f(after[0]) * y1 - f(after[1]) * y2;
}

/**
 * Equilibrium of the dipole while J is on, and the rebound just after J shuts off.
 * @param {DipoleParams} p
 * @returns {{on: number, rebound: number, ratio: number, decayRate: number, y1: number, y2: number, T1: number, T2: number}}
 */
export function steady({ I, J, f = identity, A, B }) {
  check('I (tonic arousal)', I); check('J (phasic input)', J); checkRates(A, B);
  const s1 = f(I + J); const s2 = f(I);
  const y1 = (A * B) / (A + s1); const y2 = (A * B) / (A + s2);
  const den = (A + s2) * (A + s1);
  return {
    on: (A * A * B * (s1 - s2)) / den,
    rebound: (A * B * s2 * (s1 - s2)) / den,
    ratio: s2 / A,
    decayRate: A + s2,
    y1, y2, T1: s1 * y1, T2: s2 * y2,
  };
}

/**
 * The OFF rebound t time units after J shuts off (exact: y1 relaxes to y2 at rate A + f(I)).
 * @param {number} t time since offset (>= 0) @param {DipoleParams} p
 * @returns {number} f(I)(y2 - y1(t))
 */
export function offsetRebound(t, p) {
  check('t', t);
  const d = steady(p);
  return d.rebound * Math.exp(-d.decayRate * t);
}

/**
 * Net ON output just after a sudden change of tonic and phasic inputs, the gates still at the old equilibrium.
 * @param {{before: {I: number, J: number}, after: {I: number, J: number}, f?: Signal, A: number, B: number}} p
 * @returns {number} T1 - T2 (negative: the OFF channel wins)
 */
export function jump({ before, after, f = identity, A, B }) {
  for (const s of [before, after]) { check('I', s.I); check('J', s.J); }
  checkRates(A, B);
  return gatedNet([before.I + before.J, before.I], [after.I + after.J, after.I], f, A, B);
}

/**
 * The OFF rebound to a sudden arousal increment ΔI with J unchanged (corrected Figure 13.33), for any signal f.
 * @param {DipoleParams & {dI: number}} p
 * @returns {number} f(I*) y2 - f(I* + J) y1 (negative: no rebound; ON still wins, though weaker than before the step,
 *   since y1 < y2 makes any rise of arousal lower the net ON output)
 */
export function arousalStep({ I, J, dI, f = identity, A, B }) {
  check('ΔI', dI);
  return -jump({ before: { I, J }, after: { I: I + dI, J }, f, A, B });
}

/**
 * The arousal-step rebound as printed in Figure 13.33 (a slip, kept only to be shown crossed through beside the truth).
 * @param {DipoleParams & {dI: number}} p
 * @returns {number} [AB(f(I*) - f(I* + J)) - B(f(I*) f(I + J) - f(I) f(I* + J))] / ((A + f(I))(A + f(I + J)))
 */
export function arousalStepPrinted({ I, J, dI, f = identity, A, B }) {
  check('I', I); check('J', J); check('ΔI', dI); checkRates(A, B);
  const Is = I + dI;
  const num = A * B * (f(Is) - f(Is + J)) - B * (f(Is) * f(I + J) - f(I) * f(Is + J));
  return num / ((A + f(I)) * (A + f(I + J)));
}

/**
 * Closed-form novelty rebound for a linear signal f(w) = C w.
 * @param {{I: number, J: number, dI: number, A: number, B: number, C?: number}} p
 * @returns {number} ABCJ(CΔI - A) / ((A + CI)(A + C(I + J))); positive only if CΔI > A
 */
export function noveltyRebound({ I, J, dI, A, B, C = 1 }) {
  check('I', I); check('J', J); check('ΔI', dI); check('C', C, { strict: true }); checkRates(A, B);
  return (A * B * C * J * (C * dI - A)) / ((A + C * I) * (A + C * (I + J)));
}

function gammaOf(p) {
  const G = p.Γ ?? p.G;
  check('Γ (signal threshold)', G);
  return G;
}

/**
 * Steady ON response at tonic arousal I with the threshold inside each channel, f(w) = [w - Γ]⁺ (the Inverted U).
 * @param {{J: number, Γ?: number, G?: number, A: number, B: number}} p
 * @param {number} I tonic arousal
 * @returns {number}
 */
export function invertedU(p, I) {
  return steady({ I, J: p.J, f: threshold(gammaOf(p)), A: p.A, B: p.B }).on;
}

/**
 * The phasic input needed before the dipole responds at all: [Γ - I]⁺ (raised threshold of underarousal).
 * @param {{Γ?: number, G?: number}} p @param {number} I
 * @returns {number}
 */
export function invertedUThreshold(p, I) {
  check('I', I);
  return Math.max(gammaOf(p) - I, 0);
}

/**
 * Slope of the ON response with respect to J just above threshold: A²B / (A + f(I))² (B for any I up to Γ).
 * @param {{Γ?: number, G?: number, A: number, B: number}} p @param {number} I
 * @returns {number}
 */
export function invertedUSlope(p, I) {
  check('I', I); checkRates(p.A, p.B);
  const fI = threshold(gammaOf(p))(I);
  return (p.A * p.A * p.B) / (p.A + fI) ** 2;
}

/**
 * Partial reward (ch01.L): an expected non-reward J_n has depleted the OFF gate; the reward both removes it and adds J.
 * @param {{I: number, J: number, Jn: number, f?: Signal, A: number, B: number}} p
 * @returns {{continuousOnset: number, partialOnset: number, excess: number, steady: number}}
 */
export function partialReward({ I, J, Jn, f = identity, A, B }) {
  check('I', I); check('J', J); check('J_n', Jn); checkRates(A, B);
  const continuousOnset = gatedNet([I, I], [I + J, I], f, A, B);
  const partialOnset = gatedNet([I, I + Jn], [I + J, I], f, A, B);
  return { continuousOnset, partialOnset, excess: partialOnset - continuousOnset, steady: steady({ I, J, f, A, B }).on };
}

function valueAt(pairs, t, eps) {
  let v = pairs[0][1];
  for (const [tb, x] of pairs) if (t >= tb - eps) v = x; else break;
  return v;
}

function checkPairs(name, pairs) {
  if (!Array.isArray(pairs) || pairs.length === 0) throw new RangeError(`${name} schedule is a non-empty list of [time, value]`);
  pairs.forEach(([tb, v], k) => {
    check(`${name} value`, v);
    if (k > 0 && !(tb > pairs[k - 1][0])) throw new RangeError(`${name} schedule times must increase`);
  });
}

function fnId(f) {
  if (!fnIds.has(f)) fnIds.set(f, nextFnId++);
  return fnIds.get(f);
}

/**
 * Integrates both gates by fixed-step RK4 under piecewise-constant tonic and phasic inputs (held over each step), starting
 * from the equilibrium of the first inputs. Cached by arguments (the signal function by identity), so a film may call it per
 * frame and read values with sampleAt.
 * @param {{I: Array<[number, number]>, J: Array<[number, number]>}} schedule [[time, value], ...] for each input
 * @param {{A: number, B: number, dt: number, T: number, f?: Signal}} opts
 * @returns {{t: Float64Array, I: Float64Array, J: Float64Array, y1: Float64Array, y2: Float64Array, T1: Float64Array,
 *   T2: Float64Array, net: Float64Array, on: Float64Array, off: Float64Array, dt: number}}
 */
export function simulate(schedule, opts) {
  const { A, B, dt, T, f = identity } = opts;
  const key = JSON.stringify([schedule, A, B, dt, T, fnId(f)]);
  const hit = simCache.get(key);
  if (hit) return hit;
  checkRates(A, B); check('dt', dt, { strict: true }); check('T (duration)', T, { strict: true });
  checkPairs('I', schedule.I); checkPairs('J', schedule.J);
  const n = Math.round(T / dt) + 1;
  const names = ['t', 'I', 'J', 'y1', 'y2', 'T1', 'T2', 'net', 'on', 'off'];
  const out = Object.fromEntries(names.map((k) => [k, new Float64Array(n)]));
  out.dt = dt;
  const eps = dt * 1e-9;
  const I0 = schedule.I[0][1]; const J0 = schedule.J[0][1];
  let y1 = (A * B) / (A + f(I0 + J0));
  let y2 = (A * B) / (A + f(I0));
  const rk4 = (y, S) => {
    const d = (v) => A * (B - v) - S * v;
    const k1 = d(y); const k2 = d(y + 0.5 * dt * k1); const k3 = d(y + 0.5 * dt * k2); const k4 = d(y + dt * k3);
    return y + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  };
  for (let k = 0; k < n; k += 1) {
    const t = k * dt;
    const I = valueAt(schedule.I, t, eps); const J = valueAt(schedule.J, t, eps);
    const s1 = f(I + J); const s2 = f(I);
    const T1 = s1 * y1; const T2 = s2 * y2; const net = T1 - T2;
    out.t[k] = t; out.I[k] = I; out.J[k] = J; out.y1[k] = y1; out.y2[k] = y2;
    out.T1[k] = T1; out.T2[k] = T2; out.net[k] = net; out.on[k] = Math.max(net, 0); out.off[k] = Math.max(-net, 0);
    y1 = rk4(y1, s1); y2 = rk4(y2, s2);
  }
  if (simCache.size >= CACHE_LIMIT) simCache.delete(simCache.keys().next().value);
  simCache.set(key, Object.freeze(out));
  return out;
}
