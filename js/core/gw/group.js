/**
 * A closed group: cells that send only to one another (pure; for film w03 of the book gw). The law of the ratio, no lag:
 *   x_i' = -a x_i + b sum_j x_j y_ji + I_i ;  y_jk = z_jk / sum_m z_jm ;  z_jk' = -u z_jk + b x_j x_k
 * Study: docs/rebuild/grossberg-study/10-WAVE1-SYNTHESIS.md, T6; phase3/p1969c.md, p1968f.md, p1968b.md; the runs are those of check/g01c.mjs.
 *
 *   sigma({ a, b, u })              u + 2 (b - a): above nought the group forgets, below nought it freezes
 *   rootOf(a, b, lag) sigmaLag(o)   with a lag: s is the largest root of s + a - b e^(-lag s) = 0, and sigma = u + 2 s
 *   rows(Z) partsOf(x)              the shares y of each sender (its own link left out unless loops), the shares X of the activity
 *   field(o)                        the law as it stands; o = { x0, Z0, a, b, u, input?, loops?, T, h?, each?(t, x, Z) } -> { x, Z }
 *   three(o)                        three without loops, by shares alone: o = { x0, Z0, b, s, T, h?, each?(t, X, Y) } -> { X, Y }
 *   endOf(o)                        three, run until nothing moves any more: { X, Y, sigma, kind: 'even' | 'frozen' | 'edge' }
 *   BLEND                           the limits when sigma > 0 and the traces start symmetric: 1/3 and 1/2
 *   printedBound({ x0, Z0, b, s })  sigma < 0: no share of sender j moves by more than 2 log(1 + K_j / |s|), K_j = b x(0)^2 / (4 sum_k z_jk(0))
 *
 * three() rests on one line of algebra: with w_j = (sum of j's traces) / x^2, w_j' = -sigma w_j + b X_j (1 - X_j). Leak, gain and
 * fading enter the shares only through b and sigma; that is why one number can decide. The theorem is for three cells, one lag for
 * all, no inhibition and no thresholds, and says nothing of sigma = 0.
 */
const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (v) => v.reduce((p, q) => p + q, 0);

export const BLEND = Object.freeze({ cell: 1 / 3, link: 1 / 2 });
export const sigma = ({ a, b, u }) => u + 2 * (b - a);
/** Symmetric traces of three cells from the three pairs 01, 02, 12. */
export const pairs = (p, q, r) => [[0, p, q], [p, 0, r], [q, r, 0]];
export const partsOf = (x) => { const s = total(x); return x.map((v) => v / s); };
export const rows = (Z, loops = false) => Z.map((r, j) => { const s = total(r.map((v, k) => (k === j && !loops ? 0 : v))); return r.map((v, k) => (k === j && !loops ? 0 : v / s)); });

/** The largest real root of s + a - b e^(-lag s) = 0 (the left side only rises, so there is one). */
export function rootOf(a, b, lag = 0) {
  if (!(a > 0 && b > 0 && lag >= 0)) throw new RangeError('leak and gain above nought, a lag of nought or more');
  let lo = -a; let hi = Math.max(b, 1);
  for (let k = 0; k < 80; k += 1) { const m = (lo + hi) / 2; if (m + a - b * Math.exp(-lag * m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
export const sigmaLag = ({ a, b, u, lag = 0 }) => u + 2 * rootOf(a, b, lag);

const heun = (state, rate, h) => { const p = rate(state); const q = rate(state.map((v, i) => v + h * p[i])); return state.map((v, i) => v + (h / 2) * (p[i] + q[i])); };

export function field({ x0, Z0, a, b, u, input, loops = false, T, h = 0.01, each }) {
  const n = x0.length; if (n < 2 || Z0.length !== n) throw new RangeError('two cells or more, a row of traces for each');
  const I = input ?? range(n).map(() => 0); const split = (s) => ({ x: s.slice(0, n), Z: range(n).map((j) => s.slice(n + j * n, n + j * n + n)) });
  const rate = (s) => { const { x, Z } = split(s); const Y = rows(Z, loops);
    return [...x.map((v, i) => -a * v + b * total(x.map((w, j) => w * Y[j][i])) + I[i]), ...Z.flatMap((r, j) => r.map((v, k) => (j === k && !loops ? 0 : -u * v + b * x[j] * x[k])))]; };
  let s = [...x0, ...Z0.flat()]; each?.(0, ...Object.values(split(s)));
  for (let k = 1; k <= Math.round(T / h); k += 1) { s = heun(s, rate, h); each?.(k * h, ...Object.values(split(s))); }
  return split(s);
}

export function three({ x0, Z0, b, s, T, h = 0.02, each }) {
  if (x0.length !== 3) throw new RangeError('three cells');
  const sum = total(x0); const OTHER = [[1, 2], [0, 2], [0, 1]];
  // state: X0 X1 X2, the share each sender gives to the first of its two partners, and log w
  const open = (v) => { const Y = OTHER.map(([p, q], j) => { const r = [0, 0, 0]; r[p] = v[3 + j]; r[q] = 1 - v[3 + j]; return r; }); return { X: v.slice(0, 3), Y }; };
  const rate = (v) => { const { X, Y } = open(v); const flow = X.map((q, j) => (b * q * (1 - q)) / Math.exp(v[6 + j]));
    return [...X.map((q, i) => b * (X.reduce((acc, w, j) => acc + w * Y[j][i], 0) - q)), ...OTHER.map(([p], j) => flow[j] * (X[p] / (1 - X[j]) - v[3 + j])), ...flow.map((f) => -s + f)]; };
  let v = [...partsOf(x0), ...OTHER.map(([p], j) => rows(Z0)[j][p]), ...Z0.map((r) => Math.log(total(r) / sum ** 2))];
  each?.(0, ...Object.values(open(v)));
  for (let k = 1; k <= Math.round(T / h); k += 1) { v = heun(v, rate, h); each?.(k * h, ...Object.values(open(v))); }
  return open(v);
}

export function endOf({ x0, Z0, a, b, u }) {
  const s = sigma({ a, b, u }); const kind = s > 1e-9 ? 'even' : s < -1e-9 ? 'frozen' : 'edge';
  // every speed in three() scales with b, so time is counted in 1/b; past these lengths the shares no longer move (tests)
  const T = kind === 'edge' ? 200 : Math.min(400, 30 / Math.min(1, Math.abs(s) / b)); const h = Math.max(0.02, T / 8000);
  return { ...three({ x0, Z0, b: 1, s: s / b, T, h }), sigma: s, kind };
}

export function printedBound({ x0, Z0, b, s }) {
  if (!(s < 0)) throw new RangeError('the bound is for a sigma below nought');
  const x = total(x0); return Z0.map((r) => 2 * Math.log(1 + (b * x * x) / (4 * total(r) * -s)));
}
/** The largest change of any share between two tables of shares. */
export const movedBy = (Y, W) => Math.max(...Y.flatMap((r, j) => r.map((v, k) => Math.abs(v - W[j][k]))));
