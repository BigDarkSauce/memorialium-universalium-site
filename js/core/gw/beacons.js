/**
 * A message handed on from station to station (pure; for the dive "Beacon fires" of the book gw). Study: docs/rebuild/grossberg-study/phase3/p1964c.md K.3 and
 * K.4, p1964d.md H.1; the runs repeat those of check/g01g.mjs. Every stretch multiplies what a station sends by v; the station answers by its rule.
 *
 *   RULE.share         the answer is what arrives (the author's premise of 1964)
 *   RULE.full(theta)   1 above the threshold, else 0
 *   RULE.graded({ n, top, half })   top z^n / (z^n + half^n): it grows, up to a ceiling
 *   chain({ v, rule, start, m, wobble, seed })   -> { sent: the fires of stations 0 .. m, came: the light that arrived at 1 .. m (came[0] null) }
 *   level(v, { top, half })   where the graded rule with n = 1 settles: top - half / v (0 if that is negative)
 *   wait(I, { a, b, M, gate })   how long a cell x' = -b x + a I (M - x) needs to reach its gate; Infinity if it never does
 */
export const RULE = Object.freeze({
  share: (z) => z,
  full: (theta) => (z) => (z > theta ? 1 : 0),
  graded: ({ n = 4, top = 1.3, half = 0.3 } = {}) => (z) => (z > 0 ? (top * z ** n) / (z ** n + half ** n) : 0),
});
function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function chain({ v, rule = RULE.share, start = 1, m = 100, wobble = 0, seed = 8 }) {
  const r = random(seed); const sent = [start]; const came = [null];
  for (let i = 0; i < m; i += 1) { const z = sent[i] * v * (1 + wobble * (2 * r() - 1)); came.push(z); sent.push(rule(z)); }
  return { sent, came };
}
export const level = (v, { top = 1.3, half = 0.3 } = {}) => Math.max(0, top - half / v);
export function wait(I, { a = 1, b = 0.5, M = 1, gate = 0.4 } = {}) { const rest = (a * I * M) / (a * I + b); return rest > gate ? Math.log(rest / (rest - gate)) / (a * I + b) : Infinity; }
