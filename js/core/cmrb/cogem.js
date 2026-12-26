/**
 * Cognitive-emotional learning of Conscious Mind, Resonant Brain (book `cmrb`): Chapter 13 (CogEM, pp. 480-516) and Chapter
 * 14 (MOTIVATOR, pp. 517-538), computed.
 *
 *   ch13.B   conditioned reinforcer learning (object -> value) and incentive motivational learning (value -> object-value),
 *            the incentive law weakening links to inactive object-value cells; polyvalent object-value cells     pairing()
 *   ch13.G   blocking by limited capacity plus feedback: shares 3/(3+1) = 0.75 and 0.25; the dynamic loop  blockingShares(),
 *            (equal growth first, then the conditioned reinforcer's amplification suppresses the other cue)  blockingRun()
 *   ch13.J   outstar law dz_i/dt = S0(-z_i + x_i) (Fig. 5.14 with M = 1, h = x): z(t) = x + (z0 - x) e^{-S0 t}; z0 = 0,
 *            x = 0.8, S0 = 1: 0.506 after 1, 0.760 after 3; sampling must be timed by the US          outstar(), outstarSampling()
 *   ch13.K   the circuits of Fig. 13.18: (a), (b) impossible, (c), (d) possible, (d) also learns across a trace gap, (e) the
 *            CS stored in STM with no US starts no conditioning                                              gedanken()
 *   ch13.L   avalanches: one cell suffices but cannot stop; polyvalent links with arousal give GO, STOP and speed  avalanche()
 *   ch13.R-S the READ circuit's opponent competition between read-out and read-in: equal readouts teach zero (opponent
 *            extinction), a net pattern is written back unchanged (stable LTM-STM-LTM cycle)    readTeach(), readCycle()
 *   ch13.U   extinction asymmetry: a disconfirmed shock expectation drives a novelty rebound (dipole.js) and opponent
 *            extinction of an excitor; a confirmed no-shock expectation leaves an inhibitor intact             extinction()
 *   ch14.D   polyvalent value: V = R x D lets satiety veto a vivid cue; V = R + D does not                    polyvalent()
 *   ch14.G   MOTIVATOR taste-drive values: main dish (0.1, 0.8, 0.9, 0.6) gives 2.40 -> 0.79 after the meal -> 0.32 with its
 *            cue habituated to 0.4, against dessert (1, 0, 0, 0.3) at 1.09                              tasteValue(), MEALS
 *   ch14.E   selective satiation difference score (percent choosing the sated food before minus after) with lesions satiation()
 *   ch14.F   reward expectation filter balance D = W_PD [P - Gamma_P]^+ - timed inhibition: 0.8, 0.6, 0, -0.8, 0.8  rewardFilter()
 *
 * The book prints the outstar, transmitter and dipole laws but none of the circuits above as equations with values. [ours]:
 * every parameter below that is not 0.506/0.760/0.75/0.25 is our toy, labelled so on screen: the pairing toy (thresholds
 * 1.2, rate 0.5, initial incentive 0.3), the blocking loop (A = B = 1, inputs 1, w = 1, c = 4, threshold 0.25), the sampling
 * stream, the avalanche link (input 1, threshold 1.5), the extinction toy (I = 0.5, A = 0.1, B = 1, kappa = 1, rho = 12,
 * eta = 0.5, beta = 0.3), the satiation choice rule p = V1/(V1 + V2), and the reward filter numbers of ch14.F.3.
 *
 * Pure: no DOM, no clock, no randomness. The one ODE (blockingRun) is integrated by fixed-step RK4 with the step passed in and
 * cached; everything else is closed form or a short discrete loop.
 */
import { gsd } from './learn.js';
import { rk4 } from './signal.js';
import { noveltyRebound } from './dipole.js';

const pos = (w) => Math.max(w, 0);
const cache = new Map();
function cached(key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size >= 32) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}

// --- ch13.J: the outstar and why sampling must be timed by the US -------------------------------------------------------

/**
 * Outstar trace after t time units of sampling signal S0 with the sampled activity x held (ch13.J.1, exact):
 * z(t) = x + (z0 - x) e^{-S0 t}. S0 = 0: the gate is shut and the trace neither learns nor forgets.
 * @param {number} z0 @param {number} x @param {number} S0 @param {number} t @returns {number}
 */
export function outstar(z0, x, S0, t) { return gsd(z0, x, 1, S0, t); }

/** The toy pattern stream crossing the outstar border [ours]: the US pattern and the fillers seen at other moments. */
export const STREAM = Object.freeze({
  us: Object.freeze([0.8, 0.1, 0.1]),
  fillers: Object.freeze([Object.freeze([0.1, 0.8, 0.1]), Object.freeze([0.1, 0.1, 0.8]), Object.freeze([0.3, 0.4, 0.3]),
    Object.freeze([0.4, 0.3, 0.3])]),
});

/**
 * The gedanken experiment of ch13.J.2 [toy, ours]: on each trial the US pattern crosses the border at a lag (in moments)
 * after the CS; at every other moment a filler does. A sampler that opens at a fixed delay after its CS catches the US only
 * when lag = delay and otherwise learns fillers; a sampler opened by the US's own arousal (polyvalent: CS and US) always
 * catches the US pattern. Each sample moves the trace by the outstar law for one time unit at S0.
 * @param {{ lags?: number[], delay?: number, trials?: number, S0?: number }} [o]
 * @returns {{ fixed: number[], timed: number[], us: readonly number[], errFixed: number, errTimed: number }}
 *   err = largest |z_i - us_i|
 */
export function outstarSampling({ lags = [1, 2, 3, 2, 1, 3], delay = 2, trials = 24, S0 = 1 } = {}) {
  const at = (t, lag) => (t === lag ? STREAM.us : STREAM.fillers[(t - 1) % STREAM.fillers.length]);
  let fixed = [0, 0, 0]; let timed = [0, 0, 0];
  for (let k = 0; k < trials; k++) {
    const lag = lags[k % lags.length];
    const seenFixed = at(delay, lag);
    fixed = fixed.map((z, i) => outstar(z, seenFixed[i], S0, 1));
    timed = timed.map((z, i) => outstar(z, STREAM.us[i], S0, 1));
  }
  const err = (z) => Math.max(...z.map((v, i) => Math.abs(v - STREAM.us[i])));
  return { fixed, timed, us: STREAM.us, errFixed: err(fixed), errTimed: err(timed) };
}

// --- ch13.K: which circuit can work (Fig. 13.18) ------------------------------------------------------------------------

/** Circuits of Fig. 13.18 as we read them [inf]: whether a first stage v1 exists, whether it holds STM, and which cell learns
 * to drive the arousal (drive) cells A. */
export const CIRCUITS = Object.freeze({
  a: Object.freeze({ v1: false, stm: false, src: 'v2' }),
  b: Object.freeze({ v1: true, stm: false, src: 'v2' }),
  c: Object.freeze({ v1: true, stm: false, src: 'v1' }),
  d: Object.freeze({ v1: true, stm: true, src: 'v1' }),
  e: Object.freeze({ v1: true, stm: true, src: 'v1' }),
});

/** Protocols in discrete moments: CS on [csOn, csOff), US on [usOn, usOff). */
export const PROTOCOLS = Object.freeze({
  delay: Object.freeze({ cs: [0, 7], us: [3, 6] }),
  trace: Object.freeze({ cs: [0, 2], us: [4, 7] }),
  none: Object.freeze({ cs: [0, 7], us: [0, 0] }),
});

function runCircuit(c, proto, learned, steps = 10) { // one trial; returns what was learned and whether the CS was held in STM
  const on = ([a, b], t) => t >= a && t < b;
  let v1 = false; let v2 = false; let A = false; let learnedNow = learned; let sampled = false; let stored = false;
  for (let t = 0; t < steps; t++) {
    const cs = on(proto.cs, t); const us = on(proto.us, t);
    const src = c.src === 'v1' ? v1 : v2;
    if (src && A && us) learnedNow = true; // conditioned arousal: source active with US-driven arousal
    if (v2 && us) sampled = true; // the polyvalent sampling cell open while the US pattern arrives
    const nv1 = c.v1 && (cs || (c.stm && v1));
    const nv2 = (c.v1 ? v1 : cs) && A;
    const nA = us || (learnedNow && src);
    v1 = nv1; v2 = nv2; A = nA;
    if (c.v1 && !cs && v1) stored = true;
  }
  return { learned: learnedNow && sampled, stored };
}

/**
 * Thought experiment of ch13.K.2 (Fig. 13.18) as synchronous logic [toy; the cell rules are the book's, the moments ours]:
 * a polyvalent sampling cell v2 fires only when its specific input (v1, or the CS when there is no v1) and arousal A converge;
 * A fires on the US or, once learned, on its learned source; learning happens while the source and US-driven A are active
 * and v2 samples the US. Training under `protocol`, then a recall trial with the CS alone.
 * (a), (b): A's learned source is v2 itself, which can only fire after A: recall is impossible. (c), (d): the first stage
 * drives A and v2 waits for it. Only (d), whose first stage holds the CS in STM, also learns across a trace gap.
 * (e): (d) with no US: the CS is stored in STM and no conditioning starts.
 * @param {'a'|'b'|'c'|'d'|'e'} id @param {'delay'|'trace'} [protocol]
 * @returns {{ learned: boolean, recall: boolean, stored: boolean }}
 */
export function gedanken(id, protocol = 'delay') {
  const c = CIRCUITS[id];
  if (!c) throw new Error(`gedanken: unknown circuit ${id}`);
  const tr = runCircuit(c, id === 'e' ? PROTOCOLS.none : PROTOCOLS[protocol], false);
  let recall = false; // recall trial: CS alone; does the sampling cell v2 ever fire?
  {
    let v1 = false; let v2 = false; let A = false;
    for (let t = 0; t < 10; t++) {
      const cs = t < 7; const src = c.src === 'v1' ? v1 : v2;
      const nv1 = c.v1 && (cs || (c.stm && v1)); const nv2 = (c.v1 ? v1 : cs) && A; const nA = tr.learned && src;
      v1 = nv1; v2 = nv2; A = nA; if (v2) recall = true;
    }
  }
  return { learned: tr.learned, recall, stored: tr.stored };
}

// --- ch13.B: conditioned reinforcer and incentive motivational learning [toy, ours] -------------------------------------

/**
 * Pairing a CS (object cell 0) with a US, a second object cell (1) silent (ch13.B.2). Per trial (one time unit, rate lambda):
 *   conditioned reinforcer, outstar from object k to the value cell: w_k <- gsd(w_k, v, lambda, o_k)
 *   incentive, outstar from the value cell to object-value k:         z_k <- gsd(z_k, ov_k, lambda, v)
 * During pairing the US fires the value cell (v = 1). Object-value cells are polyvalent: ov_k fires (1) iff
 * o_k + z_k v >= theta; object input alone (1 < theta) only primes. On recall the value cell is driven by w_k o_k times the
 * drive D (drive representations are polyvalent too: a sated drive, D = 0, fires nothing).
 * [ours] theta = 1.2, lambda = 0.5, initial w = 0, initial incentive z = 0.3 to both.
 * @param {{ trials?: number, lambda?: number, theta?: number, z0?: number, D?: number }} [o]
 * @returns {{ w: number[], z: number[], before: { v: number, ov: number[] }, after: { v: number, ov: number[] },
 *   set: number[], fires: boolean[], theta: number }} after: CS alone after training; set: incentive priming of each object-value cell by the value cell
 *   alone (the emotional set)
 */
export function pairing({ trials = 6, lambda = 0.5, theta = 1.2, z0 = 0.3, D = 1 } = {}) {
  const o = [1, 0];
  let w = [0, 0]; let z = [z0, z0];
  const recall = (wv, zv) => { const v = D * wv.reduce((s, wi, k) => s + wi * o[k], 0); return { v, ov: o.map((ok, k) => ok + zv[k] * v) }; };
  const before = recall(w, z);
  for (let k = 0; k < trials; k++) {
    const v = 1;
    const ov = o.map((ok, i) => (ok + z[i] * v >= theta ? 1 : 0));
    w = w.map((wi, i) => gsd(wi, v, lambda, o[i], 1));
    z = z.map((zi, i) => gsd(zi, ov[i], lambda, v, 1));
  }
  const after = recall(w, z);
  return { w, z, before, after, set: z.map((zi) => zi * D), fires: after.ov.map((x) => x >= theta), theta };
}

// --- ch13.G: blocking -----------------------------------------------------------------------------------------------------

/**
 * Limited capacity as a normalization (ch13.G.2, toy): total activity 1 shared in proportion to effective inputs.
 * [3, 1] gives 0.75 and 0.25.
 * @param {number[]} inputs @returns {number[]}
 */
export function blockingShares(inputs) {
  const s = inputs.reduce((a, b) => a + b, 0);
  return inputs.map((v) => (s > 0 ? v / s : 0));
}

/**
 * The blocking loop of Figs 13.11-13.12 [toy, ours]: two sensory cells with equal inputs compete for capacity in a shunting
 * on-centre off-surround network; the first is a conditioned reinforcer whose activity drives the drive cell d through w,
 * which feeds incentive c d back to it:
 *   dx_i/dt = -A x_i + (B - x_i)(I_i + c_i d) - x_i sum_{k != i}(I_k + c_k d),     dd/dt = -d + sum_i w_i x_i
 * Early on the two grow alike (the loop has not closed); then x1 is amplified and x2 pushed down. At equilibrium d = x1 and
 * x1 = (1 + 4 x1)/(3 + 4 x1), so 4 x1^2 - x1 - 1 = 0: x1 = (1 + sqrt 17)/8 = 0.640, x2 = 1/(3 + 4 x1) = 0.180. Below the
 * sampling threshold 0.25 the second cue cannot learn: it is blocked (without feedback it would sit at 1/3 and learn).
 * [ours] A = B = 1, I = (1, 1), w = (1, 0), c = (4, 0), threshold 0.25, dt = 0.01, T = 40.
 * @param {{ c?: number, w?: number, dt?: number, T?: number, threshold?: number }} [o]
 * @returns {{ dt: number, x1: Float64Array, x2: Float64Array, d: Float64Array, final: number[], blocked: boolean }}
 */
export function blockingRun({ c = 4, w = 1, dt = 0.01, T = 40, threshold = 0.25 } = {}) {
  return cached(JSON.stringify(['block', c, w, dt, T, threshold]), () => {
    const steps = Math.round(T / dt);
    const X1 = new Float64Array(steps + 1); const X2 = new Float64Array(steps + 1); const Dd = new Float64Array(steps + 1);
    const deriv = (s, out) => {
      const [x1, x2, d] = s; const e1 = 1 + c * d; const e2 = 1;
      out[0] = -x1 + (1 - x1) * e1 - x1 * e2;
      out[1] = -x2 + (1 - x2) * e2 - x2 * e1;
      out[2] = -d + w * x1;
    };
    const end = rk4(deriv, [0, 0, 0], dt, steps, (s, k) => { X1[k] = s[0]; X2[k] = s[1]; Dd[k] = s[2]; });
    return { dt, x1: X1, x2: X2, d: Dd, final: [end[0], end[1]], blocked: end[1] < threshold };
  });
}

// --- ch13.L: avalanches ---------------------------------------------------------------------------------------------------

/**
 * An avalanche of n links (ch13.L). Each link cell charges as x(t) = (s + a)(1 - e^{-t}) from the moment its predecessor
 * fires (specific input s, arousal a) and fires on reaching theta, after tau = -ln(1 - theta/(s + a)) (never if
 * s + a <= theta). Polyvalent links (theta > s) need arousal: a = 0 stops, larger a runs faster; withdrawing arousal at
 * stopAt halts the chain. A pure avalanche (theta < s) runs to its end whatever happens.
 * [ours] s = 1, theta = 1.5 (polyvalent) or 0.5 (pure).
 * @param {{ n?: number, arousal?: number, theta?: number, s?: number, stopAt?: number }} [o]
 * @returns {{ tau: number, times: number[], fired: number }} times: firing time of each link that fired
 */
export function avalanche({ n = 8, arousal = 1, theta = 1.5, s = 1, stopAt = Infinity } = {}) {
  const drive = s + arousal;
  const tau = drive > theta ? -Math.log(1 - theta / drive) : Infinity;
  const pure = theta < s;
  const times = [];
  for (let k = 1; k <= n; k++) {
    const t = k * (pure ? -Math.log(1 - theta / s) : tau);
    if (!Number.isFinite(t) || (!pure && t > stopAt)) break;
    times.push(t);
  }
  return { tau: pure ? -Math.log(1 - theta / s) : tau, times, fired: times.length };
}

// --- ch13.R-S: READ, opponent extinction ---------------------------------------------------------------------------------

/**
 * Opponent competition between read-out and read-in in the READ circuit (ch13.S.2-3): the smaller channel is suppressed to
 * zero and the larger keeps the net difference; equal channels teach nothing (informational noise suppression).
 * @param {number} on @param {number} off @returns {{ on: number, off: number }} teaching signals sent back up the dendrites
 */
export function readTeach(on, off) { return { on: pos(on - off), off: pos(off - on) }; }

/**
 * Repeated recall trials through READ: the probe S reads both traces out, competition decides, and the traces track the
 * teaching signals (rate eta per trial) — or, with mode 'raw', track the raw read-outs, the design READ rejects.
 * @param {{ wOn: number, wOff: number, trials?: number, eta?: number, mode?: 'read'|'raw' }} o
 * @returns {Array<{ on: number, off: number }>} traces after each trial (index 0 = start)
 */
export function readCycle({ wOn, wOff, trials = 10, eta = 0.5, mode = 'read' }) {
  const out = [{ on: wOn, off: wOff }];
  let a = wOn; let b = wOff;
  for (let k = 0; k < trials; k++) {
    const t = mode === 'raw' ? { on: a, off: b } : readTeach(a, b);
    a += eta * (t.on - a); b += eta * (t.off - b);
    out.push({ on: a, off: b });
  }
  return out;
}

// --- ch13.U: why excitors extinguish and inhibitors do not [toy, ours] ---------------------------------------------------

/**
 * Extinction trials of a bell presented alone, no shock (ch13.U.3). The bell carries fear and relief traces (wF, wR) and a
 * learned expectation e of shock. Per trial: mismatch m = [e - 0]^+; arousal burst dI = kappa m; the READ dipole's novelty
 * rebound, with the fear read-out as its phasic input, r = noveltyRebound({ I, J: wF, dI, A, B }) (dipole.js; zero unless
 * dI > A), enters the relief channel as rho r; competition (readTeach) decides the teaching signals; traces move by eta;
 * the expectation is disconfirmed, e <- (1 - beta) e. Excitor: wF = 1, wR = 0, e = 1. Inhibitor: wF = 0, wR = 1, e = 0
 * (it predicts no shock, which is confirmed: no burst, no rebound, no change). Excitor run: fear 1 -> 0.5 -> 0.25 ... while
 * relief first grows (0.063, 0.085) and then, as it approaches fear, competition drives both toward zero (opponent
 * extinction); after 20 trials fear 0.000, relief 0.009. Inhibitor: relief stays 1.
 * [ours] I = 0.5, A = 0.1, B = 1, kappa = 1, rho = 12, eta = 0.5, beta = 0.3.
 * @param {{ kind: 'excitor'|'inhibitor', trials?: number, rho?: number, eta?: number, beta?: number, kappa?: number }} o
 * @returns {Array<{ fear: number, relief: number, net: number, expectation: number, rebound: number }>} index 0 = start
 */
export function extinction({ kind, trials = 20, rho = 12, eta = 0.5, beta = 0.3, kappa = 1 }) {
  const I = 0.5; const A = 0.1; const B = 1;
  let wF = kind === 'excitor' ? 1 : 0; let wR = kind === 'excitor' ? 0 : 1; let e = kind === 'excitor' ? 1 : 0;
  const out = [{ fear: wF, relief: wR, net: wF - wR, expectation: e, rebound: 0 }];
  for (let k = 0; k < trials; k++) {
    const dI = kappa * pos(e);
    const r = wF > 0 ? pos(noveltyRebound({ I, J: wF, dI, A, B })) : 0;
    const t = readTeach(wF, wR + rho * r);
    wF += eta * (t.on - wF); wR += eta * (t.off - wR); e *= 1 - beta;
    out.push({ fear: wF, relief: wR, net: wF - wR, expectation: e, rebound: r });
  }
  return out;
}

// --- ch14.D, G, E: polyvalent value, taste-drive values, selective satiation --------------------------------------------

/**
 * Value inputs combined multiplicatively (V = R x D) or additively (V = R + D) (ch14.D.2, toy).
 * R1 = R2 = 1, D = (0.2, 1): products 0.2 and 1, sums 1.2 and 2. A vivid sated cue R1 = 2: product 0.4 still loses, sum 2.2
 * wins: only products let satiety veto any cue.
 * @param {{ R: number[], D: number[] }} o
 * @returns {{ product: number[], sum: number[], winnerProduct: number, winnerSum: number }}
 */
export function polyvalent({ R, D }) {
  const product = R.map((r, i) => r * D[i]); const sum = R.map((r, i) => r + D[i]);
  const arg = (v) => v.indexOf(Math.max(...v));
  return { product, sum, winnerProduct: arg(product), winnerSum: arg(sum) };
}

/** Tastes (sweet, salty, umami, fat) and drives of the ch14.G.3 toy [ours]. */
export const MEALS = Object.freeze({
  main: Object.freeze([0.1, 0.8, 0.9, 0.6]),
  dessert: Object.freeze([1, 0, 0, 0.3]),
  hungry: Object.freeze([1, 1, 1, 1]),
  fed: Object.freeze([1, 0.3, 0.3, 0.3]),
  habituated: 0.4,
});

/**
 * MOTIVATOR value input (ch14.G.1): taste-drive cells multiply each taste by its drive; the value category sums them; a
 * habituated conditioned reinforcer pathway scales the sum. main: 2.40 hungry, 0.79 fed, 0.32 fed and habituated (0.4);
 * dessert fed, fresh pathway: 1.09.
 * @param {readonly number[]} tastes @param {readonly number[]} drives @param {number} [habituation] pathway gain (1 fresh)
 * @returns {number}
 */
export function tasteValue(tastes, drives, habituation = 1) {
  return habituation * tastes.reduce((s, t, i) => s + t * drives[i], 0);
}

/**
 * Selective satiation (ch14.E) on the ch14.G toy [ours]: choice between the main-dish object and the dessert object is the
 * ratio rule p = V_main/(V_main + V_dessert); difference score = 100 (p before - p after), in percentage points. An amygdala
 * lesion (no value categories) or an OFC lesion (no object-value stage) cuts the route from drive to choice, so choice stays at
 * the object-only baseline 0.5 and the score is 0.
 * @param {{ lesion?: 'none'|'amygdala'|'ofc' }} [o]
 * @returns {{ before: number, after: number, score: number, values: { before: number[], after: number[] } }}
 */
export function satiation({ lesion = 'none' } = {}) {
  const vb = [tasteValue(MEALS.main, MEALS.hungry), tasteValue(MEALS.dessert, MEALS.hungry)];
  const va = [tasteValue(MEALS.main, MEALS.fed, MEALS.habituated), tasteValue(MEALS.dessert, MEALS.fed)];
  const p = (v) => (lesion === 'none' ? v[0] / (v[0] + v[1]) : 0.5);
  const before = p(vb); const after = p(va);
  return { before, after, score: 100 * (before - after), values: { before: vb, after: va } };
}

// --- ch14.F: the reward expectation filter balance [toy, ours] ----------------------------------------------------------

/**
 * Dopamine deviation of the SNc in our sketch of Fig. 14.4a (ch14.F.3; the book prints no equation):
 * D = W_PD [P - Gamma_P]^+ - (timed inhibition), positive a burst, negative a dip. P = W_RP (reward) or W_SP W_iS (trained
 * cue). Cases: reward with no cue 0.8; trained cue onset 0.6; predicted reward 0; omitted reward -0.8; early reward (before
 * the timed inhibition rises) 0.8. The timed shape of the inhibition is timing.js sncFilter.
 * @param {{ WPD?: number, GP?: number, WRP?: number, WSP?: number, WiS?: number, inhibition?: number }} [o]
 * @returns {{ untrained: number, cue: number, predicted: number, omitted: number, early: number }}
 */
export function rewardFilter({ WPD = 1, GP = 0.2, WRP = 1, WSP = 1, WiS = 0.8, inhibition = 0.8 } = {}) {
  const D = (P, inh) => WPD * pos(P - GP) - inh;
  return {
    untrained: D(WRP, 0), cue: D(WSP * WiS, 0), predicted: D(WRP, inhibition), omitted: D(0, inhibition), early: D(WRP, 0),
  };
}
