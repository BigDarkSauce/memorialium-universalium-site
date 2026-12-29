/**
 * A brake that comes late (Ellias and Grossberg 1975, equations (10), (11), (14); study docs/rebuild/grossberg-study/phase3/p1975b.md).
 *   dx_i/dt = -A x_i + (B - x_i)(C x_i + I_i) - D x_i * (sum of y_k over the others)          dy_i/dt = E (x_i - y_i)
 * x_i is the activity of group i, y_i the activity of the brake cells it drives. The brake follows at the rate E: its lag is 1/E. The input I_i
 * enters as in the paper's runs, (B - x_i) I_i. With equal strengths D = C and no input,
 *   (log x_i/x_j)' = C (y_i - y_j) - C (x_i - x_j)    and    (y_i - y_j)' = E (x_i - x_j) - E (y_i - y_j),
 * so S = log(x_i/x_j) + (C/E)(y_i - y_j) has the rate nought: the kept sum. At rest y = x and the x add up to B - A/C, so S alone fixes the end.
 * Pure. State of n groups: [x_1 .. x_n, y_1 .. y_n]. brake.js holds another circuit (one cell, one brake, a pure delay).
 */
export const LAW = Object.freeze({ A: 1, B: 2, C: 1, D: 1 });
const range = (n) => Array.from({ length: n }, (_, i) => i);

export function speeds(s, { E, I = [], A = 1, B = 2, C = 1, D = C } = {}) {
  const n = s.length / 2; const all = s.slice(n).reduce((a, v) => a + v, 0);
  return s.map((v, i) => (i < n ? -A * v + (B - v) * (C * v + (I[i] ?? 0)) - D * v * (all - s[n + i]) : E * (s[i - n] - v)));
}
/** The state after a time T, by the classical fourth-order rule with steps of at most h. */
export function run(start, T, { h = 0.02, ...law }) {
  const n = Math.max(1, Math.ceil(T / h - 1e-9)); const d = T / n; const go = (s, k, c) => s.map((v, i) => v + c * k[i]); let s = [...start]; if (T <= 0) return s;
  for (let j = 0; j < n; j += 1) {
    const a = speeds(s, law); const b = speeds(go(s, a, d / 2), law); const c = speeds(go(s, b, d / 2), law); const e = speeds(go(s, c, d), law);
    s = s.map((v, i) => v + (d / 6) * (a[i] + 2 * b[i] + 2 * c[i] + e[i]));
  }
  return s;
}
/** Several spells one after the other, each { T, I? }, kept at n + 1 moments each; at(t) reads between them. */
export function trace(start, spells, law, n = 160) {
  const kept = [{ t: 0, s: [...start] }]; const marks = [0];
  for (const { T, I } of spells) { const t0 = kept.at(-1).t; for (let i = 1; i <= n; i += 1) kept.push({ t: t0 + (T * i) / n, s: run(kept.at(-1).s, T / n, { h: 0.02, ...law, I }) }); marks.push(t0 + T); }
  const T = marks.at(-1);
  const at = (t) => { const u = Math.min(T, Math.max(0, t)); let k = 0; while (k < marks.length - 2 && u > marks[k + 1]) k += 1; const f = ((u - marks[k]) / (marks[k + 1] - marks[k])) * n; const i = k * n + Math.min(n - 1, Math.floor(f)); const w = f - Math.floor(Math.min(n - 1, f)); return kept[i].s.map((v, c) => v + (kept[i + 1].s[c] - v) * w); };
  return Object.freeze({ T, marks: Object.freeze(marks), start: kept[0].s, end: kept.at(-1).s, at });
}

/** For two groups: the two parts of the kept sum, and the sum. */
export const parts = ([x1, x2, y1, y2], E, C = 1) => [Math.log(x1 / x2), (C * (y1 - y2)) / E];
export const sum = (s, E, C = 1) => { const [a, b] = parts(s, E, C); return a + b; };
/** The whole brake on each of two groups, its own part at once and the other's late; a group grows while it is under B - A/C (here 1). */
export const levels = ([x1, x2, y1, y2]) => [x1 + y2, x2 + y1];
export const share = (s) => s[0] / (s[0] + s[1]);

/** The share of the first at rest that belongs to a kept sum S: log(p / (1 - p)) + (M C / E)(2p - 1) = S, M = B - A/C. The left side rises with p. */
export function shareOf(S, E, { A = 1, B = 2, C = 1 } = {}) {
  const M = B - A / C; let a = 0; let b = 1;
  for (let i = 0; i < 60; i += 1) { const p = (a + b) / 2; if (Math.log(p / (1 - p)) + ((M * C) / E) * (2 * p - 1) < S) a = p; else b = p; }
  return (a + b) / 2;
}

/** One order for a long time, then the reverse for a time T: the state when the input stops. */
export const looked = (E, T, { first, second, long = 60, rest = 0.05 }) => run(run(range(4).map(() => rest), long, { E, I: first }), T, { E, I: second });
/** How long the reverse must last until the kept sum changes its sign: the time to overturn, by halving. */
export function overturn(E, o) { const from = looked(E, 0, o); let a = 0; let b = 100; for (let i = 0; i < 40; i += 1) { const m = (a + b) / 2; if (sum(run(from, m, { E, I: o.second, h: 0.02 }), E) > 0) a = m; else b = m; } return (a + b) / 2; }
