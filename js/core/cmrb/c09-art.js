/**
 * Station c09 of Conscious Mind, Resonant Brain (book `cmrb`, Chapter 5, clusters K-AD): the few computations its films need
 * that js/core/cmrb/art.js, learn.js, shunting.js and dipole.js do not already provide. Every function is closed form or a
 * short loop over its arguments; all toy parameters are ours [inf] and the films label them so.
 *
 *   drift            ch05.N.2: competitive learning on the unit circle; the winner copies each input (fast learning), so a
 *                    slow sequence of near inputs walks a category away from its first input, which is then recoded.
 *   passes           ch05.R.3, ch05.Y.3: ART 1 (art.art1) over repeated passes of one list; resets per pass fall to zero
 *                    (direct access) once the categories are learned.
 *   reallocate       ch05.R.2: the shunting equilibrium x_j = B T_j/(A + Σ T) before and after some categories are held off.
 *   conditional      ch05.Y.1: shares renormalised after one is rejected, p_k/(1 - p_j): the conditional choice.
 *   periodMs         ch05.Z.1: the period of a rhythm in milliseconds, 1000/f.
 *   inducers         ch05.AD.3: n inducers each exciting 1 against a self-normalising inhibitory pool whose total is B for
 *                    any n ≥ 1 (shunting.equilibrium with A = 0): one against one is 0, two against one is 1.
 *   arousalNet       ch05.S.3 step 5: exogenous arousal ρ|I| - |X*| against an endogenous source e - |X*|.
 *   achVigilance     ch05.AA.1: a phasic acetylcholine burst adds to the tonic vigilance (our toy: ρ = min(1, ρ0 + burst)).
 * Pure: no DOM, no clock, no randomness.
 */
import { art1, vigilance } from './art.js';
import { equilibrium } from './shunting.js';

const DEG = Math.PI / 180;

function finite(name, v) {
  if (!Number.isFinite(v)) throw new RangeError(`${name} must be a finite number (got ${v})`);
}

/**
 * Competitive learning with fast learning on the unit circle (ch05.N.2): two categories at angles z1, z2 (degrees); each
 * input θ goes to the category with the larger cos(θ - z) and that category copies it. Finally the first input is shown
 * again.
 * @param {{ start?: number, rival?: number, inputs?: number[] }} o
 * @returns {{ steps: { input: number, T: [number, number], winner: number, z: [number, number] }[],
 *   recall: { input: number, T: [number, number], winner: number } }}
 */
export function drift({ start = 0, rival = -60, inputs = [20, 40, 60, 80, 100] } = {}) {
  finite('start', start); finite('rival', rival);
  let z = [start, rival];
  const steps = inputs.map((input) => {
    finite('input', input);
    const T = [Math.cos((input - z[0]) * DEG), Math.cos((input - z[1]) * DEG)];
    const winner = T[1] > T[0] ? 1 : 0;
    z = winner === 0 ? [input, z[1]] : [z[0], input];
    return { input, T, winner, z: [...z] };
  });
  const T = [Math.cos((start - z[0]) * DEG), Math.cos((start - z[1]) * DEG)];
  return { steps, recall: { input: start, T, winner: T[1] > T[0] ? 1 : 0 } };
}

/**
 * ART 1 with fast learning over `n` passes of the same list (art.art1 on the list repeated).
 * @param {{ id: string, v: number[] }[]} inputs @param {number} rho @param {number} n
 * @returns {{ pass: number, searched: number, resets: number, made: number, categories: number }[]}
 */
export function passes(inputs, rho, n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`passes: n must be a positive integer (got ${n})`);
  const list = Array.from({ length: n }, () => inputs).flat();
  const { trace } = art1(list, { rho });
  const out = [];
  let made = 0;
  for (let p = 0; p < n; p++) {
    const part = trace.slice(p * inputs.length, (p + 1) * inputs.length);
    const newHere = part.filter((s) => s.isNew).length;
    made += newHere;
    out.push({
      pass: p + 1,
      searched: part.filter((s) => s.resets.length > 0).length,
      resets: part.reduce((a, s) => a + s.resets.length, 0),
      made: newHere,
      categories: made,
    });
  }
  return out;
}

/**
 * The normalised category field before and after some categories are held off by reset (ch05.R.2).
 * @param {number[]} T inputs @param {number[]} off indices held off @param {{ A?: number, B?: number }} p
 * @returns {{ before: number[], after: number[] }}
 */
export function reallocate(T, off, { A = 0.4, B = 1 } = {}) {
  const held = new Set(off);
  return {
    before: equilibrium(T, { A, B }).x,
    after: equilibrium(T.map((t, j) => (held.has(j) ? 0 : t)), { A, B }).x,
  };
}

/**
 * Shares renormalised after share j is rejected: p_k/(1 - p_j) for k ≠ j, 0 at j (ch05.Y.1).
 * @param {number[]} p shares summing to 1 @param {number} j
 * @returns {number[]}
 */
export function conditional(p, j) {
  const rest = 1 - p[j];
  if (!(rest > 0)) throw new RangeError('conditional: nothing is left after the rejected share');
  return p.map((v, k) => (k === j ? 0 : v / rest));
}

/** Period in milliseconds of a rhythm of f hertz. @param {number} f @returns {number} */
export function periodMs(f) {
  if (!(f > 0)) throw new RangeError(`periodMs: frequency must be positive (got ${f})`);
  return 1000 / f;
}

/**
 * n inducers, each sending excitation 1 to a target, against a recurrent self-normalising inhibitory pool of ceiling B
 * (ch05.AD.3): the pool's total is B for any n ≥ 1, so the net drive is n - B.
 * @param {number} n @param {{ B?: number }} o
 * @returns {{ excitation: number, inhibition: number, net: number }}
 */
export function inducers(n, { B = 1 } = {}) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`inducers: n must be a whole number (got ${n})`);
  const inhibition = n === 0 ? 0 : equilibrium(Array(n).fill(1), { A: 0, B }).total;
  return { excitation: n, inhibition, net: n - inhibition };
}

/**
 * The arousal node's net input: exogenous (driven by the input, ρ|I| - |X*|) or endogenous (a steady source e, e - |X*|)
 * (ch05.S.3, step 5). It fires when the net is positive.
 * @param {{ mode: 'exogenous' | 'endogenous', rho?: number, I: number, X: number, e?: number }} p sizes |I| and |X*|
 * @returns {{ net: number, fires: boolean }}
 */
export function arousalNet({ mode, rho = 1, I, X, e = 1 }) {
  if (mode !== 'exogenous' && mode !== 'endogenous') throw new RangeError(`arousalNet: unknown mode ${mode}`);
  const net = mode === 'exogenous' ? vigilance(rho, I, X).net : e - X;
  return { net, fires: net > 1e-12 };
}

/**
 * Our toy of cholinergic vigilance (ch05.AA.1-2): tonic vigilance ρ0 plus a phasic burst, capped at 1.
 * @param {number} rho0 @param {number} burst @returns {number}
 */
export function achVigilance(rho0, burst) {
  finite('rho0', rho0); finite('burst', burst);
  return Math.min(1, Math.max(0, rho0 + burst));
}
