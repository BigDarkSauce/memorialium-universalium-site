/**
 * Four patterns in one fixed cycle that change cells for ever (pure, exact fractions). An example of ours for the law of js/core/gw/dragged.js; that four
 * patterns can be enough is said, without an example, in S. Grossberg, Competitive learning, Cognitive Science 11 (1987), p. 29, citing Carpenter and Grossberg.
 *
 *   A = 11000, B = 01111, C = 10001, E = 00001, each divided by its sum; always in this order; two cells; the winner goes the part g of the way; r = 1 - g.
 *   Claim: for every g above 3/4 there is a state in which one cell wins A, C, E and the other wins B, and after the round the two cells have changed places.
 *   So at every visit each pattern meets the other cell than a round before, and after two rounds the state is exactly the old one: this never ends.
 *
 * Proof. Let u be the cell that won only B in the round before, v the one that won A, C, E. If this round goes u v u u, then
 *   v' = r^3 u + r^2 g A + r g C + g E,   u' = r v + g B.
 * Asking v' = v, u' = u gives v = (r^3 B + r^2 A + r C + E) / S with S = 1 + r + r^2 + r^3, and u = r v + g B. The four choices are then won if
 *   A: 1 - r - 3 r^2 > 0     B: 1 - r > 0     C: 1 - 2 r - 2 r^2 > 0     E: 1 - 4 r > 0
 * (each margin is this polynomial times a positive factor). The last is the narrowest: r < 1/4, that is g > 3/4. At g = 3/4 the visit of E is a tie.
 * Starts near by: a win multiplies a cell's deviation from the cycle by r, and a signal is a mean of weights, so a start whose weights lie within less than half
 * of the least margin makes the same choices for ever.
 */
const gcd = (a, b) => { let [x, y] = [a < 0n ? -a : a, b]; while (y) [x, y] = [y, x % y]; return x || 1n; };
/** An exact fraction [numerator, denominator], denominator above 0. */
export const frac = (a, b = 1n) => { const d = gcd(BigInt(a), BigInt(b)); return Object.freeze([BigInt(a) / d, BigInt(b) / d]); };
const add = (p, q) => frac(p[0] * q[1] + q[0] * p[1], p[1] * q[1]); const mul = (p, q) => frac(p[0] * q[0], p[1] * q[1]); const sub = (p, q) => add(p, [-q[0], q[1]]);
export const less = (p, q) => p[0] * q[1] < q[0] * p[1];
const dot = (u, v) => u.reduce((s, x, i) => add(s, mul(x, v[i])), frac(0)); const mix = (u, p, g) => u.map((x, i) => add(mul(sub(frac(1), g), x), mul(g, p[i])));

export const CYCLE = Object.freeze(['11000', '01111', '10001', '00001']);
export const SHARES = Object.freeze(CYCLE.map((s) => { const n = [...s].filter((c) => c === '1').length; return Object.freeze([...s].map((c) => frac(c, n))); }));

/** The state that should come back, for the part g: [u, v]. */
export function start(g) {
  const r = sub(frac(1), g); const r2 = mul(r, r); const r3 = mul(r2, r); const S = [frac(1), r, r2, r3].reduce(add); const [A, B, C, E] = SHARES;
  const v = A.map((_, i) => { const n = [mul(r3, B[i]), mul(r2, A[i]), mul(r, C[i]), E[i]].reduce(add); return mul(n, [S[1], S[0]]); }); return [mix(v, B, g), v];
}
/** One round of the law from two cells: who wins each pattern (0 or 1; null at an exact tie), by how much, and the state after it. */
export function round(cells, g) {
  let z = cells; const wins = []; const margins = [];
  for (const p of SHARES) { const s = z.map((v) => dot(v, p)); const d = sub(s[0], s[1]); const j = d[0] === 0n ? null : d[0] > 0n ? 0 : 1; wins.push(j); margins.push(d[0] < 0n ? frac(-d[0], d[1]) : d); z = z.map((v, i) => (i === (j ?? 0) ? mix(v, p, g) : v)); }
  return Object.freeze({ wins, margins, cells: z });
}
/** Two rounds from `start(g)`: does every pattern meet the other cell in the second, and is the state after them exactly the first one? */
export function never(g) {
  const s = start(g); const one = round(s, g); const two = round(one.cells, g); const same = (a, b) => a.every((v, j) => v.every((x, i) => x[0] === b[j][i][0] && x[1] === b[j][i][1]));
  const least = [...one.margins, ...two.margins].reduce((m, x) => (less(x, m) ? x : m));
  return Object.freeze({ ok: one.wins.join() === '0,1,0,0' && two.wins.join() === '1,0,1,1' && same(two.cells, s) && same(one.cells, [s[1], s[0]]), first: one.wins, second: two.wins, least });
}
/** Which cell each pattern would win if asked after the round. */
export const asked = (cells) => SHARES.map((p) => { const [a, b] = cells.map((v) => dot(v, p)); return less(a, b) ? 1 : less(b, a) ? 0 : null; });
