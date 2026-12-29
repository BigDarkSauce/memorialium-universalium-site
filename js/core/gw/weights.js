/**
 * Races in one shared store when the places are not equal (Grossberg and Levine 1975, equation (1) without input; study
 * docs/rebuild/grossberg-study/phase3/p1975a.md).
 *   dx_i/dt = -A x_i + (B_i - x_i) f(x_i) - x_i * (sum of f(x_k) over the others)  =  x_i [ B_i f(x_i)/x_i - (A + H) ],  H = sum of all f(x_k)
 * The toll A + H is one number for all, so it drops out of the ratio of any two: (ln x_i/x_j)' = B_i f(x_i)/x_i - B_j f(x_j)/x_j.
 * Pure. competition.js keeps the case of one B for all.
 */
export const SIGNALS = Object.freeze({ straight: (w) => w, square: (w) => w * w });

/** What every member pays per unit of its size. */
export const toll = (x, { A = 0.1, f = SIGNALS.square } = {}) => A + x.reduce((s, v) => s + f(v), 0);
/** What member i gains per unit of its size: B f(x) / x. */
export const gain = (v, B, f = SIGNALS.square) => (v > 0 ? (B * f(v)) / v : 0);

/** The speeds of change of all sizes; B is a list, one weight for each. */
export function speeds(x, { A = 0.1, B, f = SIGNALS.square }) {
  const s = x.map(f); const pay = A + s.reduce((a, v) => a + v, 0);
  return x.map((v, i) => B[i] * s[i] - v * pay);
}

/** The sizes after a time T, by the classical fourth-order rule with steps of at most h. */
export function race(start, T, { h = 0.02, ...law }) {
  const n = Math.max(1, Math.ceil(T / h)); const d = T / n; const go = (x, k, c) => x.map((v, i) => v + c * k[i]); let x = [...start];
  for (let j = 0; j < n; j += 1) {
    const a = speeds(x, law); const b = speeds(go(x, a, d / 2), law); const c = speeds(go(x, b, d / 2), law); const e = speeds(go(x, c, d), law);
    x = x.map((v, i) => v + (d / 6) * (a[i] + 2 * b[i] + 2 * c[i] + e[i]));
  }
  return x;
}

/** A whole race kept at n + 1 moments; at(t) reads between them. */
export function trace(start, T, law, n = 240) {
  const kept = [[...start]]; for (let i = 0; i < n; i += 1) kept.push(race(kept[i], T / n, { h: 0.05, ...law }));
  return Object.freeze({ T, start: kept[0], end: kept[n], at(t) { const s = (Math.min(T, Math.max(0, t)) / T) * n; const i = Math.min(n - 1, Math.floor(s)); return kept[i].map((v, c) => v + (kept[i + 1][c] - v) * (s - i)); } });
}

/** Who is left at the end: the places (from 1) of all sizes above `floor`. */
export const left = (x, floor = 0.02) => x.flatMap((v, i) => (v > floor ? [i + 1] : []));
export const leader = (x) => x.reduce((k, v, i) => (v > x[k] ? i : k), 0) + 1;

/** The changes of leader in a race: [{ t, to }], each moment found to 1e-6 by halving. */
export function changes(start, T, law, steps = 1200) {
  const d = T / steps; let x = [...start]; let who = leader(x); const out = [];
  for (let i = 0; i < steps; i += 1) {
    const y = race(x, d, law); const now = leader(y);
    if (now !== who) { let a = 0; let b = d; while (b - a > 1e-6) { const m = (a + b) / 2; if (leader(race(x, m, law)) === who) a = m; else b = m; } out.push({ t: i * d + b, to: now }); who = now; }
    x = y;
  }
  return out;
}

/** With the squared signal, the two rests at which every member stands with one product s = B_i x_i: s = A + s^2 * (sum of 1/B_i^2). */
export function sideBySide({ A = 0.1, B }) {
  const c = B.reduce((s, b) => s + 1 / (b * b), 0); const root = Math.sqrt(1 - 4 * A * c);
  return Object.freeze([(1 + root) / (2 * c), (1 - root) / (2 * c)].map((s) => Object.freeze({ s, x: Object.freeze(B.map((b) => s / b)) })));
}
/** How fast a small difference between the shares at that rest grows: with r = B1 x1 / (B2 x2), (ln r)' = B1 x1 - B2 x2, near r = 1 the rate is s. */
export const tipping = (rest) => rest.s;
