/**
 * How long an answer takes, who answers first, and one movement at many speeds (pure). Study: docs/rebuild/grossberg-study
 * (p1969j.F, p1970c.D and E, p1964b.E and I); held against the study's own checks (g01d2.mjs, g01f.mjs) by tests/gw-races.test.mjs.
 *
 * Two cells in a row, from rest 0:  x1' = -a x1 + I,  x2' = -a x2 + g [x1(t - lag) - d]+ ; the answer comes when x2 is at `out`.
 *   passes(I, d, a)            when a steady input lifts a cell over the line d: (1/a) log(I / (I - a d)), Infinity if it never does
 *   answer(p) -> { kettle, way, bath, all }    the three stretches of the reaction time
 *   first(p, t), second(p, t)  the two levels at time t from the start of the input (closed forms)
 *   beats(I1, I2, late, d, a)  does a second input, `late` later, pass its line before the first? The paper's rule (67)
 *   starts(q, line)            1964: when s' = (1 - s) q t e^-t - s / 2 first sends, if it sends only over `line`
 * One source, two replies that hold each other down once they are over a low line `low`:
 *   replies(p, T, h) -> { A, B, h }    x' = -x + g [x1 - d]+ + own - c [other - low]+
 * Majority rule: each input drives its own cell and brakes all the others alike.
 *   nets(I) -> own input less all the others;  chosen(I, line, a) -> { who, at }
 * One command, many muscles:  u' = -u + I,  v_i' = -b v_i + p_i [u - d]+ ; v_i is the speed at which string i is wound.
 *   gesture({ I, p, d, b, T, h }) -> { V, L, h }    speeds and wound lengths of the strings, step by step
 */
const { log, exp, max, round } = Math; const pos = (v) => max(v, 0); const sum = (a) => a.reduce((s, v) => s + v, 0);

export const passes = (I, d, a = 1) => (I > a * d ? log(I / (I - a * d)) / a : Infinity);
export const first = ({ I, a = 1 }, t) => (t > 0 ? (I / a) * (1 - exp(-a * t)) : 0);
export function second(p, t) {
  const { I, d, g, lag, a = 1 } = p; const T1 = passes(I, d, a); const u = t - lag - T1; if (!(u > 0)) return 0;
  return g * (((I / a - d) / a) * (1 - exp(-a * u)) - (I / a) * u * exp(-a * (u + T1)));
}
export function answer(p) {
  const { I, d, g, lag, out, a = 1 } = p; const kettle = passes(I, d, a); const top = Number.isFinite(kettle) ? (g * (I / a - d)) / a : 0;
  if (!(top > out)) return { kettle, way: lag, bath: Infinity, all: Infinity };
  let lo = 0; let hi = 1; while (second(p, lag + kettle + hi) < out) hi *= 2;
  for (let k = 0; k < 80; k += 1) { const m = (lo + hi) / 2; if (second(p, lag + kettle + m) < out) lo = m; else hi = m; }
  return { kettle, way: lag, bath: hi, all: kettle + lag + hi };
}
export const beats = (I1, I2, late, d, a = 1) => (I1 * (I2 - a * d)) / (I2 * (I1 - a * d)) > exp(late * a);
export function starts(q, line, T = 6, h = 0.002) {
  let s = 0; const f = (t, v) => (1 - v) * q * t * exp(-t) - 0.5 * v;
  for (let m = 0; m * h < T; m += 1) { if (s > line) return m * h; const k = f(m * h, s); s += (h * (k + f((m + 1) * h, s + h * k))) / 2; }
  return Infinity;
}

export function replies({ I, d, gA, gB, low, c, own = 0 }, T, h = 0.005) {
  const N = round(T / h); const A = new Float64Array(N + 1); const B = new Float64Array(N + 1); let x = 0; let y = 0;
  const f = (t, a, b) => { const s = pos(first({ I }, t) - d); return [-a + gA * s - c * pos(b - low), -b + gB * s + own - c * pos(a - low)]; };
  for (let m = 0; m <= N; m += 1) { A[m] = x; B[m] = y; const k = f(m * h, x, y); const q = f((m + 1) * h, x + h * k[0], y + h * k[1]); x += (h * (k[0] + q[0])) / 2; y += (h * (k[1] + q[1])) / 2; }
  return { A, B, h };
}

export const nets = (I) => I.map((v) => 2 * v - sum(I));
export function chosen(I, line, a = 1) { const n = nets(I); const who = n.findIndex((v) => v > 0); return { who, at: who < 0 ? Infinity : passes(n[who], line, a) }; }

export function gesture({ I, p, d = 1, b = 2, T = 6, h = 0.01 }) {
  const N = round(T / h); const V = p.map(() => new Float64Array(N + 1)); const L = p.map(() => new Float64Array(N + 1)); const v = p.map(() => 0); const at = (t) => pos(first({ I }, t) - d);
  for (let m = 1; m <= N; m += 1) p.forEach((w, i) => { const k = -b * v[i] + w * at((m - 1) * h); const q = -b * (v[i] + h * k) + w * at(m * h); const was = v[i]; v[i] += (h * (k + q)) / 2; V[i][m] = v[i]; L[i][m] = L[i][m - 1] + (h * (was + v[i])) / 2; });
  return { V, L, h };
}
