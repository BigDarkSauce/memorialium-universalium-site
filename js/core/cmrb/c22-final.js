/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c22, lesson u22: two toys of ours for the chapter's last arguments
 * (Chapter 17, ch17.C and ch17.O). Both are labelled ours on screen; the book prints no equations for either.
 *
 *   streamLaws({ e, eps, rho, inputs })   complementary learning laws (ch17.C, Table 1.2): the What stream matches excitatorily
 *                                          and learns only when the input matches its expectation well enough (a resonance:
 *                                          ART's match-based learning, else reset and search); the Where/How stream matches
 *                                          inhibitorily and learns from the difference between target and present value
 *                                          (VAM-like mismatch learning), which vanishes at a match.
 *   balance(cases, { A, B })              a final thought (ch17.O) read by the shunting law: two pans, knowledge of the world's
 *                                          tools and of ourselves, are two inputs of one shunting balance, x_i = B I_i/(A + I);
 *                                          each pan's share I_i/I depends only on the proportion, so scaling both up rebalances
 *                                          nothing (the same ratio invariance as ch2's network).
 *
 * Pure: no DOM, no clock, no Math.random.
 */
import { equilibrium } from './shunting.js';

/**
 * @param {{ e: number, eps: number, rho: number, inputs: number[] }} o expectation e > 0, rate eps, vigilance rho in (0, 1],
 *   inputs > 0
 * @returns {Array<{ input: number, match: number, resonates: boolean, what: number, where: number }>}
 *   match = min(i, e)/max(i, e); what = eps min(i, e) if it resonates (match >= rho), else 0; where = eps |e - i|
 */
export function streamLaws({ e, eps, rho, inputs }) {
  if (!(e > 0) || !(eps > 0) || !(rho > 0 && rho <= 1)) throw new RangeError('e, eps > 0 and rho in (0, 1]');
  return inputs.map((i) => {
    if (!(i > 0)) throw new RangeError('inputs must be positive');
    const match = Math.min(i, e) / Math.max(i, e);
    const resonates = match >= rho;
    return { input: i, match, resonates, what: resonates ? eps * Math.min(i, e) : 0, where: eps * Math.abs(e - i) };
  });
}

/**
 * @param {Array<[number, number]>} cases [tools, self] inputs @param {{ A?: number, B?: number }} [o]
 * @returns {Array<{ x: number[], share: number[], level: boolean }>} level: the two shares within 1 % of each other
 */
export function balance(cases, { A = 1, B = 1 } = {}) {
  return cases.map((c) => {
    if (!Array.isArray(c) || c.length !== 2 || !c.every((v) => v > 0)) throw new RangeError('each case is two positive inputs');
    const r = equilibrium(c, { A, B });
    return { x: r.x, share: r.theta, level: Math.abs(r.theta[0] - r.theta[1]) <= 0.01 };
  });
}
