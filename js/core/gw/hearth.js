/**
 * One cell that feeds itself through its own trace, under a steady light (pure; for the dive "Wind from its own fire" of the book gw).
 * Study: docs/rebuild/grossberg-study/phase3/p1969g.md E; the constants are those of check/g01c.mjs, "Theorem 3, second part".
 *   x' = -a x + b z (x - G)+ + I ,   z' = -u z + v x (x - G)+
 *
 *   ONE                   the constants of the counterexample
 *   rests(o)              every resting state x above the threshold, lowest first
 *   traceAt(x, o)         the trace that goes with a resting x
 *   burn({ from, T, ... })a run from from times the upper rest (x and z both) or from { x, z }: { h, at(t) -> { x, z } , end, away }; it stops when x passes 1
 *   conditions(o)         the two printed conditions, as numbers with their limits
 *   total(theta, o)       the total of a graph with a pattern of light, started low (the first part of the theorem's neighbour, without a lag)
 */
const pos = (v) => Math.max(0, v);
export const ONE = Object.freeze({ a: 1, u: 1, b: Math.sqrt(150), v: Math.sqrt(150), G: 0.002, I: 0.03 });
export const traceAt = (x, { u, v, G } = ONE) => (v / u) * pos(x - G) * x;
export function rests(o = ONE, top = 0.5) {
  const c = (o.b * o.v) / o.u; const F = (x) => o.I + c * x * pos(x - o.G) ** 2 - o.a * x; const out = []; const h = 1e-4;
  for (let k = 0; k * h < top; k += 1) { let [p, q] = [k * h, (k + 1) * h]; if (F(p) * F(q) < 0) { for (let i = 0; i < 60; i += 1) { const m = (p + q) / 2; if (F(p) * F(m) <= 0) q = m; else p = m; } out.push(p); } }
  return out;
}
export function burn({ from = 0, T = 60, h = 0.01, o = ONE } = {}) {
  const up = rests(o)[1]; let s = typeof from === 'number' ? { x: from * up, z: from * traceAt(up, o) } : { ...from }; const seen = [s]; let away = false;
  const rate = ({ x, z }) => ({ x: -o.a * x + o.b * z * pos(x - o.G) + o.I, z: -o.u * z + o.v * x * pos(x - o.G) });
  for (let m = 0; m < Math.round(T / h) && !away; m += 1) { const p = rate(s); const q = rate({ x: s.x + h * p.x, z: s.z + h * p.z }); s = { x: s.x + (h / 2) * (p.x + q.x), z: s.z + (h / 2) * (p.z + q.z) }; seen.push(s); away = s.x > 1; }
  return { h, away, end: s, at: (t) => seen[Math.max(0, Math.min(seen.length - 1, Math.round(t / h)))] };
}
/** (102) and (103) as printed, with K the steady value reached from nothing and M a bound of the solutions compared. */
export function conditions(o = ONE) { const [low, up] = rests(o); const c = (o.b * o.v) / o.u; return { first: c * low * low, firstOver: o.I, second: ((2 * o.b * o.v) / o.u / o.u / up ** 2) * pos(low - o.G) ** 3, secondOver: o.G }; }
export const PATTERNS = Object.freeze([[1, 0, 0], [0.8, 0.1, 0.1], [0.6, 0.3, 0.1], [0.5, 0.5, 0], [0.4, 0.35, 0.25], [1 / 3, 1 / 3, 1 / 3]]);
/** The sender-and-receiver total of 1969 (Theorem 2): the steady total as a function of the pattern, zero threshold. */
export function total(theta, { a = 1, u = 0.8, b = 0.7, g = 0.7, K = 0.8, I = 1 } = {}) { return I / (a - ((b * g) / u) * K * K * theta.reduce((p, q) => p + q * q, 0)); }
