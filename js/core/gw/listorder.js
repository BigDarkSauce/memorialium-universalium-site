/**
 * A list held as strengths under one rule (pure): Grossberg 1978, Behavioral contrast in short-term memory (p1978d), pages 210-213. Every value is
 * held against docs/rebuild/grossberg-study/check/g02-synthesis.mjs by tests/gw-listorder.test.mjs.
 *
 *   invariance     item k multiplies every older strength by ONE factor w_k and enters with the strength u_k
 *   normalization  the total after item k is S_k
 *   together       S_k = w_k S_(k-1) + u_k, so w_k = (S_k - u_k) / S_(k-1) and x_i = u_i w_(i+1) ... w_n
 *
 *   ceiling({ u1, M, theta, n })   the paper's rule (8) for the totals: the way left to M is multiplied by theta at every item
 *   entering({ u1, last, phi, n }) the paper's example rule (12) for the strengths at entry, from u1 towards `last`
 *   store(u, S) -> { x, w, S, steps }   w[0] is 1; steps[k] = the strengths after item k + 1; refuses a factor that is not above nought
 *   growths(S) -> [S_2 - S_1, ...]      with equal u, item j - 1 stands above item j exactly when S_j - S_(j-1) > u
 *   lowest(x) -> { at, ties }           places from 1; ties lists every place that shares the least strength
 *   byGrowth(S, u) -> { at, ties }      the same, by the rule for equal u and growth that only falls; never looks at the strengths
 *   recall(x) -> [places]               largest first (an assumption of the paper); of equals the earlier one
 *   turns(x) -> 'du', 'udu' ...         the runs of falling (d) and rising (u) steps
 *   steady(u, S) -> bool                our condition that is enough for one bow at most: the steps of S_k / u_k never grow
 */
const TIE = 1e-9; const range = (n) => Array.from({ length: n }, (_, i) => i);
export const ceiling = ({ u1 = 1, M, theta, n }) => range(n).map((i) => u1 * theta ** i + M * (1 - theta ** i));
export const entering = ({ u1 = 1, last, phi, n }) => range(n).map((i) => u1 * phi ** i + last * (1 - phi ** i));
export function store(u, S) {
  if (u.length !== S.length || !u.length) throw new RangeError('one total for every item');
  if (Math.abs(S[0] - u[0]) > TIE) throw new RangeError('the first total is the first strength');
  const w = u.map((v, k) => (k ? (S[k] - v) / S[k - 1] : 1));
  if (w.some((v) => !(v > 0))) throw new RangeError('a factor must be above nought: the total must exceed the new strength');
  const steps = u.reduce((all, v, k) => [...all, [...(all.at(-1) ?? []).map((x) => x * w[k]), v]], []);
  return { x: steps.at(-1), w, S, steps };
}
export const growths = (S) => S.slice(1).map((v, i) => v - S[i]);
export function lowest(x) { const m = Math.min(...x); const ties = x.map((v, i) => (v < m + TIE ? i + 1 : 0)).filter(Boolean); return { at: ties[0], ties }; }
export function byGrowth(S, u = 1) { const g = growths(S); const over = g.filter((v) => v > u + TIE).length; const tie = Math.abs((g[over] ?? Infinity) - u) <= TIE; return { at: over + 1, ties: tie ? [over + 1, over + 2] : [over + 1] }; }
export const recall = (x) => x.map((v, i) => [v, i + 1]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(([, i]) => i);
export const turns = (x) => x.slice(1).reduce((s, v, i) => { const d = v - x[i]; const c = d > TIE ? 'u' : d < -TIE ? 'd' : ''; return c && s.at(-1) !== c ? s + c : s; }, '');
export const steady = (u, S) => { const B = S.map((v, i) => v / u[i]); const d = growths(B); return d.every((v, i) => !i || v <= d[i - 1] + 1e-12); };
