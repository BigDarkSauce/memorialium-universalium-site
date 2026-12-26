/**
 * Adaptive Resonance Theory of Conscious Mind, Resonant Brain (book `cmrb`, Chapter 5 and Fig. 1.25), computed.
 *
 *   Fig. 1.25, ch01.T, ch05.F: the ART Matching Rule as a counting rule in shunting form. A feature cell receives E excitatory
 *     and N inhibitory unit inputs, dx/dt = -A x + (B - x) E - (C + x) N, so x = (B E - C N)/(A + E + N) (shunting.singleCell);
 *     bottom-up alone 1 - 0 fires, a prime alone 1 - 1 does not, match 2 - 1 fires, mismatch 1 - 1 is suppressed.
 *   Fig. 5.16, ch05.L: the adaptive filter T_j = S . z_j = |S| |z_j| cos θ_j, and the winner's tuning z <- z + r (S - z).
 *   Fig. 5.19, ch05.P, ch05.V: the search cycle; vigilance at the orienting system, net input ρ|I| - |X*|, resonance iff ≤ 0,
 *     reset and search iff ρ > |X*|/|I|.
 *   Fig. 5.32, ch05.X: ART 1 with fast learning [ext: Carpenter and Grossberg, 1987a, not printed in the book]: choice
 *     T_j = |I ∧ w_j|/(α + |w_j|), match |I ∧ w_j|/|I|, learning w_j <- I ∧ w_j, a new category starts at w = I.
 *   Fig. 5.35, ch05.X.3: superset recoding; A ⊃ C ⊃ D, A ⊃ B, B ∩ C = ∅, |D| < |B| < |C|, presented A B C A D, recodes forever
 *     when the winner's prototype is replaced by the input, and settles in one cycle under the matching rule.
 *   ch05.W: match tracking; after a wrong prediction ρ rises to just above the current match ratio, then returns to baseline.
 *   ch05.AC: Nosofsky's GCM P_iA = Σ_A S_ij/(Σ_A S_ij + Σ_B S_ij), S_ij = e^{-c d_ij} [ext: Nosofsky 1986, city-block d];
 *     its shunting normalization x_A = T_A/(a + T_A + T_B) (shunting.equilibrium); the 5-4 structure of Fig. 5.45 and its
 *     within/between similarity (the book's 2.4, 1.6, 1.5 reproduced only with self-pairs: computed 2.39, 1.65, 1.45).
 *   ch05.O.2: resonance gates learning, the share of the way a trace moves in t, 1 - e^{-t/τ} (learn.gsd).
 *
 * Toy choices [ours]: our 8 letters A-H on a 5 × 5 grid and E, F on 5 × 3 (the book's own letter grids are not reproduced);
 * α = 0.5; an uncommitted node competes with T = |I|/(α + N) (all-ones prototype) in the letter runs and with T = 0.05 |I|
 * (small initial bottom-up weights) in the superset run; match tracking's ε = 0.001.
 * Pure: no DOM, no clock, no Math.random. Results of the search runs are cached by their arguments.
 */
import { singleCell, equilibrium } from './shunting.js';
import { gsd } from './learn.js';

/** Tolerance for the vigilance comparison, so ρ|I| = |X*| up to rounding counts as the boundary case (resonance). */
const VIGILANCE_EPS = 1e-12;

// --- Matching rule (Fig. 1.25) -----------------------------------------------------------------------------------------

/**
 * One feature cell under the ART Matching Rule, counting unit inputs: x = (B E - C N)/(A + E + N).
 * @param {{ A: number, B: number, C: number, E: number, N: number }} p E excitatory and N inhibitory inputs
 * @returns {number}
 */
export function matchCell({ A, B, C, E, N }) {
  return singleCell({ A, B, C, E, J: N });
}

/**
 * The four cases of the matching rule: bottom-up only (E 1, N 0), top-down prime only (on-centre and its own off-surround,
 * E 1, N 1), match (E 2, N 1), mismatch (bottom-up at a feature the active prototype lacks, E 1, N 1).
 * @param {{ A: number, B: number, C: number }} p
 * @returns {Record<'bottomUp'|'prime'|'match'|'mismatch', { E: number, N: number, x: number, fires: boolean }>}
 */
export function matchCases({ A, B, C }) {
  const one = (E, N) => {
    const x = matchCell({ A, B, C, E, N });
    return { E, N, x, fires: x > 0 };
  };
  return { bottomUp: one(1, 0), prime: one(1, 1), match: one(2, 1), mismatch: one(1, 1) };
}

// --- Adaptive filter (Fig. 5.16) ---------------------------------------------------------------------------------------

const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a) => Math.sqrt(dot(a, a));

/**
 * The adaptive filter: T_j = S . z_j for each weight vector, and the winner (largest T, first on a tie).
 * @param {number[]} S signal vector @param {number[][]} Z weight vectors z_j
 * @returns {{ T: number[], winner: number }}
 */
export function choice(S, Z) {
  const T = Z.map((z) => dot(S, z));
  let winner = 0;
  T.forEach((t, j) => { if (t > T[winner]) winner = j; });
  return { T, winner };
}

/** cos θ between S and z. @param {number[]} S @param {number[]} z @returns {number} */
export function cosine(S, z) {
  return dot(S, z) / (norm(S) * norm(z));
}

/** One winner learning step z <- z + r (S - z). @param {number[]} z @param {number[]} S @param {number} r @returns {number[]} */
export function tuneStep(z, S, r) {
  return z.map((v, i) => v + r * (S[i] - v));
}

/**
 * Repeated tuning of the winner toward S: entry k is the state after k steps, with its input T = S . z and cos θ.
 * @param {number[]} S @param {number[]} z0 @param {number} r @param {number} steps
 * @returns {{ z: number[], T: number, cos: number }[]}
 */
export function tune(S, z0, r, steps) {
  const out = [];
  let z = z0.slice();
  for (let k = 0; k <= steps; k++) {
    out.push({ z, T: dot(S, z), cos: cosine(S, z) });
    z = tuneStep(z, S, r);
  }
  return out;
}

// --- Binary patterns ---------------------------------------------------------------------------------------------------

/** Feature-wise AND. @param {number[]} a @param {number[]} b @returns {number[]} */
export function and(a, b) {
  return a.map((v, i) => (v && b[i] ? 1 : 0));
}

/** |a|, the number of active features (or the sum of an analog pattern). @param {number[]} a @returns {number} */
export function size(a) {
  return a.reduce((s, v) => s + v, 0);
}

/** A grid of '#' (on) and '.' (off) rows read row by row into a binary vector. @param {string[]} rows @returns {number[]} */
export function grid(rows) {
  return rows.join('').split('').map((c) => (c === '#' ? 1 : 0));
}

/** Our letters A-H on a 5 × 5 grid [ours]. */
export const LETTERS = Object.freeze({
  A: ['.###.', '#...#', '#####', '#...#', '#...#'],
  B: ['####.', '#...#', '####.', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'],
  F: ['#####', '#....', '####.', '#....', '#....'],
  G: ['.####', '#....', '#..##', '#...#', '.####'],
  H: ['#...#', '#...#', '#####', '#...#', '#...#'],
});

/** E (11 cells) and F (9 cells, all inside E) on a 5 × 3 grid (ch05.V.2) [ours]. */
export const EF = Object.freeze({
  E: ['###', '#..', '###', '#..', '###'],
  F: ['###', '#..', '###', '#..', '#..'],
});

// --- Vigilance (Fig. 5.19) ---------------------------------------------------------------------------------------------

/**
 * The orienting system's test: excitation ρ|I| against inhibition |X*|.
 * @param {number} rho vigilance @param {number | number[]} I the input (or its size) @param {number | number[]} X the
 *   attended pattern X* (or its size)
 * @returns {{ net: number, ratio: number, resonance: boolean }} net ρ|I| - |X*|; ratio |X*|/|I|; resonance iff net ≤ 0
 */
export function vigilance(rho, I, X) {
  const nI = typeof I === 'number' ? I : size(I);
  const nX = typeof X === 'number' ? X : size(X);
  const net = rho * nI - nX;
  return { net, ratio: nI > 0 ? nX / nI : 1, resonance: net <= VIGILANCE_EPS };
}

// --- ART 1 (Fig. 5.32) -------------------------------------------------------------------------------------------------

const cache = new Map();
const cached = (key, make) => {
  if (!cache.has(key)) cache.set(key, Object.freeze(make()));
  return cache.get(key);
};

/**
 * @typedef {{ j: number, T: number, match: number }} Tried
 * @typedef {{ id: string, T: number[], resets: Tried[], chosen: number, match: number, isNew: boolean, changed: boolean,
 *   w: number[] }} Step
 */

/**
 * Present one input to ART 1: rank committed categories by T_j = |I ∧ w_j|/(α + |w_j|) beside one uncommitted node, test
 * each in turn (stable order, first on a tie), reset on a failed vigilance test, and learn on the first resonance.
 * @param {number[][]} W prototypes (mutated in place: the caller owns a private copy)
 * @param {number[]} I input
 * @param {{ rho: number, alpha: number, fresh: 'ones' | number, rule: 'match' | 'replace' }} o fresh: the uncommitted node's
 *   choice value, |I|/(α + N) for 'ones' or fresh·|I|; rule 'match' learns w <- I ∧ w after a vigilance test, 'replace'
 *   (no top-down matching) gives the winner w <- I with no test
 * @returns {Omit<Step, 'id'>}
 */
function present(W, I, { rho, alpha, fresh, rule }) {
  const nI = size(I);
  const T = W.map((w) => size(and(I, w)) / (alpha + size(w)));
  const freshT = fresh === 'ones' ? nI / (alpha + I.length) : fresh * nI;
  const cand = T.map((t, j) => ({ j, T: t })).concat([{ j: -1, T: freshT }]).sort((a, b) => b.T - a.T);
  const resets = [];
  for (const c of cand) {
    if (c.j < 0) {
      W.push(I.slice());
      return { T, resets, chosen: W.length - 1, match: 1, isNew: true, changed: true, w: I.slice() };
    }
    const X = and(I, W[c.j]);
    const match = size(X) / nI;
    if (rule === 'replace') {
      const changed = W[c.j].some((v, i) => v !== I[i]);
      W[c.j] = I.slice();
      return { T, resets, chosen: c.j, match, isNew: false, changed, w: I.slice() };
    }
    if (vigilance(rho, nI, size(X)).resonance) {
      const changed = W[c.j].some((v, i) => v !== X[i]);
      W[c.j] = X;
      return { T, resets, chosen: c.j, match, isNew: false, changed, w: X.slice() };
    }
    resets.push({ j: c.j, T: c.T, match });
  }
  throw new Error('unreachable: the uncommitted node always accepts');
}

/**
 * ART 1 with fast learning over a list of inputs.
 * @param {{ id: string, v: number[] }[]} inputs
 * @param {{ rho: number, alpha?: number, fresh?: 'ones' | number, rule?: 'match' | 'replace' }} opts
 * @returns {{ categories: { w: number[], members: string[] }[], trace: Step[] }} members: ids of the inputs whose last
 *   presentation resonated with the category, in first-arrival order
 */
export function art1(inputs, { rho, alpha = 0.5, fresh = 'ones', rule = 'match' }) {
  const key = JSON.stringify(['art1', inputs, rho, alpha, fresh, rule]);
  return cached(key, () => {
    const W = [];
    const trace = [];
    const home = new Map();
    for (const { id, v } of inputs) {
      const s = present(W, v, { rho, alpha, fresh, rule });
      trace.push({ id, ...s });
      home.delete(id);
      home.set(id, s.chosen);
    }
    const categories = W.map((w) => ({ w, members: [] }));
    for (const [id, j] of home) categories[j].members.push(id);
    return { categories, trace };
  });
}

// --- Superset recoding (Fig. 5.35) -------------------------------------------------------------------------------------

/** The chain of Fig. 5.35 on features 1-5 (ch05.X.3) [ours]. */
export const SUPERSET = Object.freeze({
  A: [1, 1, 1, 1, 1], B: [0, 0, 0, 1, 1], C: [1, 1, 1, 0, 0], D: [1, 0, 0, 0, 0], order: 'ABCAD',
});

const subset = (a, b) => a.every((v, i) => !v || b[i]);

/**
 * The superset-recoding sequence A B C A D repeated, with or without the matching rule (vigilance 0 under the rule, so the
 * contrast is the learning law alone).
 * @param {{ match: boolean, cycles?: number, alpha?: number, fresh?: number }} o
 * @returns {{ cycles: { nodes: number[], steps: Step[], recodes: number, prototypes: number[][] }[], settled: boolean,
 *   settledAt: number | null, conditions: Record<string, boolean> }} nodes 1-based; recodes, presentations in the cycle that
 *   changed a prototype; settledAt the first cycle (1-based) from which no prototype changes again
 */
export function supersetRecoding({ match, cycles = 4, alpha = 0.5, fresh = 0.05 }) {
  return cached(JSON.stringify(['superset', match, cycles, alpha, fresh]), () => {
    const { A, B, C, D, order } = SUPERSET;
    const W = [];
    const out = [];
    for (let k = 0; k < cycles; k++) {
      const steps = order.split('').map((id) => ({ id, ...present(W, SUPERSET[id], { rho: 0, alpha, fresh, rule: match ? 'match' : 'replace' }) }));
      out.push({ nodes: steps.map((s) => s.chosen + 1), steps, recodes: steps.filter((s) => s.changed).length, prototypes: W.map((w) => w.slice()) });
    }
    let settledAt = null;
    for (let k = out.length - 1; k >= 0 && out[k].recodes === 0; k--) settledAt = k + 1;
    return {
      cycles: out,
      settled: settledAt !== null,
      settledAt,
      conditions: {
        DinC: subset(D, C), CinA: subset(C, A), BinA: subset(B, A),
        BCdisjoint: size(and(B, C)) === 0, sizes: size(D) < size(B) && size(B) < size(C),
      },
    };
  });
}

// --- Match tracking (ch05.W) -------------------------------------------------------------------------------------------

/**
 * One supervised presentation with match tracking. Categories carry labels; a resonating category whose label is wrong
 * raises ρ to (its match ratio + ε), which resets it and continues the search; an uncommitted category is given I and the
 * target label; ρ returns to its baseline afterwards.
 * @param {{ prototypes: number[][], labels: string[], input: number[], target: string, rho0: number, eps?: number,
 *   alpha?: number }} p
 * @returns {{ steps: { j: number, T: number, match: number, predicted: string, outcome: 'resonance' | 'reset' | 'tracked',
 *   rhoAfter: number }[], chosen: number, isNew: boolean, prototypes: number[][], labels: string[], rhoAfter: number }}
 */
export function matchTracking({ prototypes, labels, input: I, target, rho0, eps = 0.001, alpha = 0.5 }) {
  const W = prototypes.map((w) => w.slice());
  const L = labels.slice();
  const nI = size(I);
  const order = W.map((w, j) => ({ j, T: size(and(I, w)) / (alpha + size(w)) })).sort((a, b) => b.T - a.T);
  const steps = [];
  let rho = rho0;
  for (const c of order) {
    const X = and(I, W[c.j]);
    const v = vigilance(rho, nI, size(X));
    if (!v.resonance) {
      steps.push({ j: c.j, T: c.T, match: v.ratio, predicted: L[c.j], outcome: 'reset', rhoAfter: rho });
      continue;
    }
    if (L[c.j] !== target) {
      rho = v.ratio + eps;
      steps.push({ j: c.j, T: c.T, match: v.ratio, predicted: L[c.j], outcome: 'tracked', rhoAfter: rho });
      continue;
    }
    W[c.j] = X;
    steps.push({ j: c.j, T: c.T, match: v.ratio, predicted: L[c.j], outcome: 'resonance', rhoAfter: rho });
    return { steps, chosen: c.j, isNew: false, prototypes: W, labels: L, rhoAfter: rho0 };
  }
  W.push(I.slice());
  L.push(target);
  return { steps, chosen: W.length - 1, isNew: true, prototypes: W, labels: L, rhoAfter: rho0 };
}

// --- GCM and the 5-4 structure (ch05.AC) -------------------------------------------------------------------------------

const cityBlock = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0);

/**
 * Nosofsky's GCM: P(A | item) = Σ_A e^{-c d}/(Σ_A e^{-c d} + Σ_B e^{-c d}), d the city-block distance.
 * @param {number[]} item @param {number[][]} A stored exemplars of A @param {number[][]} B of B @param {number} c sensitivity
 * @returns {number}
 */
export function gcm(item, A, B, c) {
  const sim = (set) => set.reduce((s, e) => s + Math.exp(-c * cityBlock(item, e)), 0);
  const sA = sim(A);
  return sA / (sA + sim(B));
}

/** The 5-4 category structure transcribed from Fig. 5.45: four binary features per item. */
export const FIVE_FOUR = (() => {
  const items = {
    A1: '1110', A2: '1010', A3: '1011', A4: '1101', A5: '0111',
    B1: '1100', B2: '0110', B3: '0001', B4: '0000',
    T10: '1001', T11: '1000', T12: '1111', T13: '0010', T14: '0101', T15: '0011', T16: '0100',
  };
  const v = Object.fromEntries(Object.entries(items).map(([k, s]) => [k, Object.freeze(s.split('').map(Number))]));
  return Object.freeze({
    items: Object.freeze(v),
    A: Object.freeze(['A1', 'A2', 'A3', 'A4', 'A5'].map((k) => v[k])),
    B: Object.freeze(['B1', 'B2', 'B3', 'B4'].map((k) => v[k])),
  });
})();

const shared = (a, b) => a.reduce((s, x, i) => s + (x === b[i] ? 1 : 0), 0);

/**
 * Within- and between-category similarity of the 5-4 structure (features shared per pair) and their ratio.
 * @param {{ selfPairs: boolean }} o selfPairs: every ordered pair including each item with itself (the reading that
 *   reproduces the book's 2.4), otherwise distinct unordered pairs
 * @returns {{ withinA: number, withinB: number, within: number, between: number, ratio: number,
 *   counts: Record<'withinA'|'withinB'|'between', [number, number]> }} counts [total shared features, pairs]
 */
export function structuralRatio({ selfPairs }) {
  const { A, B } = FIVE_FOUR;
  const within = (S) => {
    let tot = 0, n = 0;
    for (let i = 0; i < S.length; i++) {
      for (let j = selfPairs ? 0 : i + 1; j < S.length; j++) { tot += shared(S[i], S[j]); n++; }
    }
    return [tot, n];
  };
  const wa = within(A), wb = within(B);
  let bt = 0, bn = 0;
  for (const a of A) for (const b of B) { bt += shared(a, b); bn++; }
  const w = (wa[0] + wb[0]) / (wa[1] + wb[1]);
  const between = bt / bn;
  return {
    withinA: wa[0] / wa[1], withinB: wb[0] / wb[1], within: w, between, ratio: w / between,
    counts: { withinA: wa, withinB: wb, between: [bt, bn] },
  };
}

/**
 * Shunting normalization of two category inputs: x_A = T_A/(a + T_A + T_B), x_B likewise (shunting.equilibrium, B = 1);
 * share x_A/(x_A + x_B) = T_A/(T_A + T_B) for every a.
 * @param {number} TA @param {number} TB @param {number} a decay
 * @returns {{ xA: number, xB: number, share: number }}
 */
export function shuntingShare(TA, TB, a) {
  const { x: [xA, xB] } = equilibrium([TA, TB], { A: a, B: 1 });
  return { xA, xB, share: xA / (xA + xB) };
}

/**
 * The share of the way a trace with time constant τ moves toward its target in t (instar closed form, learn.gsd).
 * @param {number} tau trace time constant @param {number} t time of open gate
 * @returns {number} 1 - e^{-t/τ}
 */
export function resonanceShare(tau, t) {
  return gsd(0, 1, 1 / tau, 1, t);
}
