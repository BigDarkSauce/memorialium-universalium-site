/**
 * Two that hold each other down, a need that calls its own supply, and a background that carries a signal through a chain (pure).
 * Study: docs/rebuild/grossberg-study (p1964b.H, p1964d.K and L); held against the study's own checks (g01h.mjs) by tests/gw-opposites.test.mjs.
 *
 * The pair, no store that tires:  x' = (1 - x) I+ - (b + g y) x,  y' = (1 - y) I- - (b + g x) y      ('shunt')
 *   or  x' = (1 - x) [I+ - g y]+ - b x  and the same for y                                            ('subtract'); each may see the other `lag` late.
 *   pair(p, up, down, T, y0) -> { X, Y, h }    Heun steps; up and down are functions of time
 *   settled(p, i, j, y0)     where the pair comes to rest;  eighty() the study's 80 settings
 *   back(p, tonic, pain)     { rest, low, high } of x: before the pain, at its end, and the highest it comes afterwards
 * Why x cannot pass its rest once the pain stops (ours): while x <= its rest and y >= its rest, x' <= 0 at the first bound and y' >= 0 at the second,
 *   so neither bound is ever crossed. inside(p, i, j) looks at both bounds on a grid.
 * The need:  loop(act, T, h, start) -> { N, X, F, h }    n' = .08 (1 - n) - 1.2 f n,  x' = 2 (1 - x) n - (.8 + 3 f) x,  f' = [x > .35] (1 - f) - .7 f
 * The chain: s1 = 1.5 I / (1.5 I + 1), then s = J / (J + 1), J = g [s - line]+ + rail.   chain({ g, line, rail, I, n }) -> strengths; sixty() the study's settings
 */
const { max, round, floor } = Math; const pos = (v) => max(v, 0); const range = (n) => Array.from({ length: n }, (_, i) => i);
/** The generator of the study's check, so that the same settings are drawn. */
export function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const between = (r, a, b) => a + (b - a) * r();

export function rates({ mode = 'shunt', g, b }, i, j, x, y, xs = x, ys = y) {
  return mode === 'shunt' ? [(1 - x) * i - (b + g * ys) * x, (1 - y) * j - (b + g * xs) * y] : [(1 - x) * pos(i - g * ys) - b * x, (1 - y) * pos(j - g * xs) - b * y];
}
export function pair(p, up, down, T, [x0, y0] = [0, 0], h = 0.02) {
  const N = round(T / h); const L = round((p.lag ?? 0) / h); const X = new Float64Array(N + 1); const Y = new Float64Array(N + 1); X[0] = x0; Y[0] = y0;
  for (let m = 0; m < N; m += 1) {
    const [x, y] = [X[m], Y[m]]; const k = rates(p, up(m * h), down(m * h), x, y, X[max(0, m - L)], Y[max(0, m - L)]); const [u, v] = [x + h * k[0], y + h * k[1]];
    const q = rates(p, up((m + 1) * h), down((m + 1) * h), u, v, L ? X[max(0, m + 1 - L)] : u, L ? Y[max(0, m + 1 - L)] : v); X[m + 1] = x + (h * (k[0] + q[0])) / 2; Y[m + 1] = y + (h * (k[1] + q[1])) / 2;
  }
  return { X, Y, h };
}
export const settled = (p, i, j, y0 = [0, 0], T = 60) => { const q = pair(p, () => i, () => j, T, y0); return [q.X.at(-1), q.Y.at(-1)]; };
export function eighty() {
  const r = random(13); const sets = range(80).map((i) => ({ mode: i % 2 ? 'subtract' : 'shunt', g: between(r, 0.2, 0.9), b: between(r, 0.8, 1.5), lag: i % 4 < 2 ? 0 : 0.2 }));
  const needs = sets.map(() => [between(r, 0.2, 2), between(r, 0.2, 2)]); const pains = sets.map(() => [between(r, 0.3, 1.2), between(r, 1.5, 4)]); return { sets, needs, pains };
}
export function back(p, tonic, pain, before = 0, after = 0) {
  const rest = settled(p, tonic, before, [0, 0], 30); const q = pair(p, () => tonic, (t) => (t < 5 ? before + pain : after), 25, rest); const end = round(5 / q.h); return { rest: rest[0], low: q.X[end], high: q.X.slice(end).reduce((a, v) => max(a, v), 0) };
}
/** With the pain gone, on the bounds of "x at most its rest, y at least its rest": x cannot leave upward, y cannot leave downward. */
export function inside(p, i, j, n = 12) {
  const [xr, yr] = settled(p, i, j); return range(n + 1).every((k) => rates(p, i, j, xr, yr + ((1 - yr) * k) / n)[0] <= 1e-9 && rates(p, i, j, (xr * k) / n, yr)[1] >= -1e-9);
}

export function loop(act = true, T = 60, h = 0.01, start = [0, 0.3, 0]) {
  const N = round(T / h); const [X, S, F] = [0, 1, 2].map(() => new Float64Array(N + 1)); let v = [...start];
  const f = ([x, n, s]) => [(1 - x) * 2 * n - (0.8 + 3 * s) * x, 0.08 * (1 - n) - 1.2 * s * n, (act && x > 0.35 ? 1 : 0) * (1 - s) - 0.7 * s];
  for (let m = 0; m <= N; m += 1) { [X[m], S[m], F[m]] = v; const k = f(v); const q = f(v.map((a, i) => a + h * k[i])); v = v.map((a, i) => a + (h * (k[i] + q[i])) / 2); }
  return { X, N: S, F, h };
}

export function chain({ g, line = 0.15, rail = 0, I = 1, n = 6 }) { let s = (1.5 * I) / (1.5 * I + 1); return [s, ...range(n).map(() => { const J = g * pos(s - line) + rail; s = J / (J + 1); return s; })]; }
export const sixty = () => { const r = random(11); return range(60).map(() => between(r, 1, 1.8)); };
export const at = (a, t, h) => a[Math.max(0, Math.min(a.length - 1, floor(t / h + 0.5)))];
