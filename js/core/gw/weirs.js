/**
 * A filter that lets one picture through (pure): p1970c F, G and p1972b B, C. Study: docs/rebuild/grossberg-study/phase3; every value is held against the
 * study's own check (check/g01d2.mjs) by tests/gw-weirs.test.mjs. A picture is a list of shares that add up to 1.
 *
 *   spill(shares, rims)                what runs over all rims together, for a total of 1; rimsOf(theta, eps); worst(theta) all of it in the lowest channel
 *   GATE                               the study's learned filter: theta, K (how strongly the memory acts), eps, g0 (the light it is tuned to)
 *   boards(g), slots(g)                the height a channel's input must top: theta_i K; the room over it before the upper cut: slot_i (fixed at g0)
 *   band(i, light, step)               the shares of channel i that pass at `light` times the tuned light; step: memory and slots move with the light
 *   streams(shares, light, step)       for each channel -1 (under its board), 1 (passes), 0 (over its upper mark)
 *   accepts(streams, all)              the last threshold: all channels, or one is enough
 *   blend(pictures, strengths, light)  boards of several memories at once: { heights, edges, mean }
 *   seen(shares, C, own, cross)        the dividing circuit (6), (9): each input over the weighted sum of all
 */
const { max, min } = Math; const sum = (a) => a.reduce((s, v) => s + v, 0); const pos = (v) => max(v, 0);
export const rimsOf = (theta, eps) => theta.map((v) => v - eps);
export const spill = (shares, rims) => sum(shares.map((v, i) => pos(v - rims[i])));
export const worst = (theta) => { const k = theta.indexOf(min(...theta)); return theta.map((_, i) => (i === k ? 1 : 0)); };

export const GATE = Object.freeze({ theta: Object.freeze([0.5, 0.3, 0.2]), K: 1, eps: 0.06, g0: 1 / 0.9 });
export const boards = (step = 1, q = GATE) => q.theta.map((v) => v * q.K * step);
export const slots = (step = 1, q = GATE) => q.theta.map((v) => ((v + 0.9 * q.eps) * q.g0 - v * q.K) * step);
export const band = (i, light = 1, step = 1, q = GATE) => { const g = q.g0 * light; const b = boards(step, q)[i]; return [b / g, (b + slots(step, q)[i]) / g]; };
const TIE = 1e-9;
export const streams = (shares, light = 1, step = 1, q = GATE) => { const b = boards(step, q); const s = slots(step, q); return shares.map((v, i) => { const over = v * q.g0 * light - b[i]; return over <= TIE ? -1 : over > s[i] + TIE ? 0 : 1; }); };
export const accepts = (list, all = true) => (all ? list.every((v) => v === 1) : list.some((v) => v === 1));

export function blend(pictures, strengths, light) {
  const heights = pictures[0].map((_, i) => sum(pictures.map((p, j) => strengths[j] * p[i]))); const all = sum(heights);
  return { heights, edges: heights.map((v) => v / light), mean: heights.map((v) => v / all) };
}
export const seen = (shares, C, own = shares.map(() => 1), cross = null, { alpha = 1, M = 1 } = {}) => shares.map((v, i) => (v * own[i] * M * C) / (alpha + C * sum(shares.map((w, k) => w * (k === i ? own[i] : cross ? cross[k][i] : 1)))));
