/**
 * What the dives of film w06 compute beside ./list.js (pure): traces burning at once, the rivals of each link one by one, the printed sum of 1969 that
 * stops one word short, and the ends of the list as the threshold rises. Study: docs/rebuild/grossberg-study, phase3/p1969b.md C, F and p1971c.md B, E.
 *
 *   burning({ span, pace, n }, t) -> [indices]     words struck at 0, pace, 2 pace, ...; each burns for `span`
 *   rivals(o, i) -> { past: [{ d, v }], future: [{ d, v }] }     the wrong links of link i (from 1) of a list o = { a, tau, lam, pulse, L, G }
 *   heardAt(o, j, k, m) -> the overlap of word j with word k by time m tau, for a half-sine pulse
 *   futureField(o, j, m) -> { printed, whole }     the sum over the words from j + 2 on, as printed in 1969 and with every word heard so far
 *   ends(o) -> { first, last, h, g, ratio }     rival layers of the first and of the last link, their sums, and first link / last link
 *   crossing(o), best(o)     the threshold at which the two are equal, and the one at which the first leads most
 *   helper(o)     W of the 1971 proof, from the second derivatives of the overlaps in the threshold
 */
import { overlaps, links, peakOf, traceAt } from './list.js';

const { exp, sin, cos, PI, log, abs, floor, max, min, sign } = Math; const range = (n) => Array.from({ length: n }, (_, i) => i); const sum = (a) => a.reduce((p, v) => p + v, 0);
export const burning = ({ span, pace, n }, t) => range(n).filter((i) => t >= i * pace && t < i * pace + span);

export function rivals(o, i) { const F = overlaps(o); return { past: range(i - 1).map((k) => ({ d: -(k + 1), v: F[-(k + 1)] })), future: range(max(0, o.L - i - 1)).map((k) => ({ d: k + 2, v: F[k + 2] })) }; }

/** Trace of a half-sine pulse: solved by hand. */
export function sineTrace({ a, lam }, v) { if (v <= 0) return 0; const b = PI / lam; const u = min(v, lam); return (exp(-a * v) * (exp(a * u) * (a * sin(b * u) - b * cos(b * u)) + b)) / (a * a + b * b); }
export function heardAt(o, j, k, m, N = 200) {
  const from = max(j, k - 1) * o.tau; const to = m * o.tau; if (to <= from) return 0; const f = (t) => sineTrace(o, t - j * o.tau) * sineTrace(o, t - (k - 1) * o.tau);
  const M = 2 * N; const pieces = [from, min(to, from + o.lam), to]; let s = 0; // the pulse is one piece, the fading the other
  for (const [p, q] of [[pieces[0], pieces[1]], [pieces[1], pieces[2]]]) { const h = (q - p) / M; if (h <= 0) continue; for (let i = 0; i <= M; i += 1) s += (f(p + i * h) * (i === 0 || i === M ? 1 : i % 2 ? 4 : 2) * h) / 3; }
  return s;
}
export function futureField(o, j, m) { const upTo = (e) => sum(range(max(0, e - j - 1)).map((i) => heardAt(o, j, j + 2 + i, m))); return { printed: upTo(m <= o.L ? m - 1 : o.L), whole: upTo(min(m, o.L)) }; }

export function ends(o) { const F = overlaps(o); const y = links(o); const first = range(o.L - 2).map((i) => F[i + 2]); const last = range(o.L - 2).map((i) => F[-(i + 1)]); return { first, last, h: sum(first), g: sum(last), ratio: y[0] / y.at(-1) }; }
/** The threshold where the rivals of the two ends are equal: bisection between a tenth of a thousandth of the peak and 9/10 of it. */
export function crossing(o) { const u = (G) => { const e = ends({ ...o, G }); return e.h - e.g; }; let lo = 1e-4 * peakOf(o); let hi = 0.9 * peakOf(o); if (!(u(lo) > 0 && u(hi) < 0)) return null; for (let i = 0; i < 22; i += 1) { const m = (lo + hi) / 2; if (u(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
/** Of `n` thresholds evenly spread below the peak, the one with the largest ratio. */
export function best(o, n = 119) { const P = peakOf(o); return range(n).map((i) => { const G = (P * (i + 0.5)) / (n + 1); return { G, ratio: ends({ ...o, G }).ratio }; }).reduce((a, b) => (b.ratio > a.ratio ? b : a)); }
/** How often a row of numbers turns round; steps smaller than tol have no direction. */
export function turnings(row, tol) { let last = 0; let n = 0; for (let i = 1; i < row.length; i += 1) { const d = row[i] - row[i - 1]; if (abs(d) < tol) continue; if (last && sign(d) !== last) n += 1; last = sign(d); } return n; }
/** Second derivative of an overlap in G for the flat pulse: x_k over the slope of x, at the two times the trace passes G. */
export function helper(o) {
  const { a, lam, tau, L, G } = o; const A = (exp(a * lam) - 1) / a; const up = -log(1 - a * G) / a; const down = log(A / G) / a;
  const second = (d) => { const k = (v) => traceAt({ a, lam, pulse: 'flat' }, v - (d - 1) * tau); return k(up) / (1 - a * G) + k(down) / (a * G); };
  const f = second(1); const g = sum(range(L - 2).map((i) => second(-(i + 1)))); const h = sum(range(L - 2).map((i) => second(i + 2))); return (f + g) / (f + h);
}
export const fits = (span, pace) => floor(span / pace);
