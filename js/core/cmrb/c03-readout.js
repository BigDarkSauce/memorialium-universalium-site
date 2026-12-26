/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c03: reading a stored list out of working memory (Chapter 1, section E;
 * docs/rebuild/cmrb-study/phase3/ch01.md, ch01.E.3), computed for the film's springs.
 *
 * A list is stored as activities x_1, x_2, ... across item cells. Recall sends a rehearsal wave w(t) = rate·t, the same for every
 * cell, and cell i is performed when x_i + w(t) first reaches the output threshold Γ, at t_i = (Γ - x_i)/rate; once performed it
 * inhibits itself (inhibition of return), so the next largest follows. The order of performance is therefore the order of the
 * activities, largest first: a primacy gradient x_1 > x_2 > ... is read out as 1, 2, ..., n, and the first fault in a gradient
 * that is not strictly decreasing is a transposition of the neighbours that are out of order.
 *
 * [ours] The worked gradient (0.5, 0.4, 0.3, 0.2), threshold 0.6 and unit rate are the study's toy (phase3 ch01.E.3), not the
 * book's numbers. Pure: no DOM, no clock, no randomness.
 */

/**
 * Times at which each stored item reaches threshold, and the order they are performed in.
 * @param {number[]} x stored activities (item i at index i)
 * @param {{ threshold: number, rate?: number }} p output threshold Γ and the wave's rate (w(t) = rate·t)
 * @returns {{ times: number[], order: number[], firstError: null | [number, number] }} times t_i (0 if already above
 *   threshold), order the item indices by performance (ties keep list order), firstError the first adjacent pair (i, i + 1)
 *   whose stored activities are out of primacy order (x_{i+1} >= x_i), or null for a strict primacy gradient
 */
export function readout(x, { threshold, rate = 1 }) {
  if (!(rate > 0)) throw new RangeError('the rehearsal wave rises at a positive rate');
  const times = x.map((v) => Math.max(0, (threshold - v) / rate));
  const order = times.map((t, i) => [t, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => i);
  let firstError = null;
  for (let i = 0; i + 1 < x.length; i += 1) if (x[i + 1] >= x[i]) { firstError = [i, i + 1]; break; }
  return { times, order, firstError };
}

/**
 * Who is being performed at wave time t: the items already performed (their times passed) and the one now crossing.
 * @param {number[]} x @param {number} t @param {{ threshold: number, rate?: number }} p
 * @returns {{ done: number[], wave: number }} done the indices performed by time t (in order), wave = rate·t
 */
export function performedBy(x, t, p) {
  const { times, order } = readout(x, p);
  return { done: order.filter((i) => times[i] <= t), wave: (p.rate ?? 1) * t };
}
