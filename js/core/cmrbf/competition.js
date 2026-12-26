/**
 * Competition of the CMRB foundations book (station rf13 `competition`; used by rf16, rf18). Thin: the shunting equations
 * live in js/core/cmrb/shunting.js and signal.js and are reused here. Pure: no DOM, no random source, no clock.
 *
 *   noiseSaturation(Is, { A, B })   the dilemma side by side: uncoupled cells B I/(A + I), the additive network, and the
 *                                   feedforward shunting network (shunting.uncoupled, additive, equilibrium)
 *   tie(x0, f, p)                   the recurrent network (signal.recurrent) from equal starts: the common level kept
 *   nudge(x0, eps, f, p)            the same with the last start raised by eps: who wins, at what level
 *   zeroProfit(market)              the exact end of the ABC market x_i' = x_i (P - c_i - s x_i), P = demand - Σ x
 */
import { uncoupled, additive, equilibrium } from '../cmrb/shunting.js';
import { recurrent } from '../cmrb/signal.js';

/** @typedef {{ A: number, B: number, dt: number, T: number }} RecurrentParams */
/** @typedef {(w: number) => number} Signal */

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function inputs(Is) {
  if (!Array.isArray(Is) || Is.length === 0 || Is.some((v) => !(Number.isFinite(v) && v >= 0))) {
    throw new RangeError('inputs must be a non-empty array of numbers >= 0');
  }
}

/**
 * One input pattern through three networks. A = B = 1: uncoupled 0.500, 0.909, 0.990 at I = 1, 10, 100; additive (1, 2, 1)
 * gives (-2, 0, -2); shunting (1, 2, 1) gives (0.2, 0.4, 0.2), total 0.8, rate A + I = 5.
 * @param {number[]} Is @param {{ A: number, B: number }} p
 * @returns {{ uncoupled: number[], additive: number[], shunting: ReturnType<typeof equilibrium> }}
 */
export function noiseSaturation(Is, { A, B }) {
  inputs(Is); positive('A', A); positive('B', B);
  return {
    uncoupled: /** @type {number[]} */ (uncoupled(Is, { A, B })),
    additive: additive(Is, { A }),
    shunting: equilibrium(Is, { A, B }),
  };
}

/**
 * The recurrent shunting network from equal starts: symmetry keeps them equal, so they share one level. f = w^2 from 0.2:
 * 0.3618 each, the root (1 + sqrt 0.2)/4 of 2x^2 - x + 0.1 = 0 (A = 0.1, B = 1).
 * @param {number[]} x0 equal starts @param {Signal} f @param {RecurrentParams} p
 * @returns {{ x: number[], level: number }}
 */
export function tie(x0, f, p) {
  if (!Array.isArray(x0) || x0.length < 2) throw new RangeError('tie: needs at least two starts');
  if (x0.some((v) => v !== x0[0])) throw new RangeError('tie: the starts must be equal');
  const run = recurrent(x0, f, p);
  return { x: run.x, level: run.x.reduce((a, b) => a + b, 0) / run.x.length };
}

/**
 * The tie broken: the last start raised by eps. With f = w^2 a nudge of 0.0001 on (0.2, 0.2) gives (0, 0.8873): the winner is
 * the nudged cell, at (1 + sqrt 0.6)/2. winner is the index of the largest final activity, level its value.
 * @param {number[]} x0 @param {number} eps @param {Signal} f @param {RecurrentParams} p
 * @returns {{ x: number[], winner: number, level: number, start: number[] }}
 */
export function nudge(x0, eps, f, p) {
  if (!Array.isArray(x0) || x0.length < 2) throw new RangeError('nudge: needs at least two starts');
  if (!Number.isFinite(eps)) throw new RangeError(`nudge: eps must be finite, got ${eps}`);
  const start = x0.map((v, i) => (i === x0.length - 1 ? v + eps : v));
  const { x } = recurrent(start, f, p);
  const level = Math.max(...x);
  return { x, winner: x.indexOf(level), level, start };
}

/**
 * The end state of the market x_i' = x_i (P - c_i - s x_i) with shared price P = demand - Σ x_k [ours]. Survivors earn zero
 * profit: x_i = (P - c_i)/s, so P = (demand s + Σ_S c_i)/(s + |S|). Stalls join in order of cost while their cost is below the
 * price the cheaper ones set. Costs 1, 1.5, 3, slope 0.5, demand 4: (1.6, 0.6, 0), price 1.8.
 * @param {{ base: number[], slope: number, demand: number }} market
 * @returns {{ x: number[], price: number, profits: number[], survivors: number[] }}
 */
export function zeroProfit({ base, slope, demand }) {
  if (!Array.isArray(base) || base.length === 0 || base.some((c) => !Number.isFinite(c))) throw new RangeError('zeroProfit: base must be costs');
  positive('slope', slope); positive('demand', demand);
  const order = base.map((c, i) => i).sort((i, j) => base[i] - base[j]);
  const priceOf = (S) => (demand * slope + S.reduce((a, i) => a + base[i], 0)) / (slope + S.length);
  let S = [];
  for (const i of order) {
    const next = [...S, i];
    if (base[i] < priceOf(next)) S = next; else break;
  }
  const price = S.length ? priceOf(S) : demand;
  const x = base.map((c, i) => (S.includes(i) ? (price - c) / slope : 0));
  return { x, price, profits: base.map((c, i) => price - c - slope * x[i]), survivors: S.slice().sort((a, b) => a - b) };
}
