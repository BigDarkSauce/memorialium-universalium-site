/**
 * A lag in a closed group of cells (pure; for the dive "Long pipe, slow leak" of the book gw). Study: docs/rebuild/grossberg-study/phase3/p1968b.md
 * B, D and p1969d.md; the runs repeat those of check/g01c.mjs.
 *
 *   tank({ a, b, lag, T, h })        x' = -a x + b x(t - lag), x = 1 before the start: { h, x, at(t) }. b < a: of all that leaves (a x) the part b/a comes back
 *   newPart({ a, b, u, lag, T, z0 }) one link of an even group, z' = -u z + b x(t - lag) x(t): the part of z laid down since the start, at(t)
 *   turnLag({ a, b, u })             the lag at which sigma = u + 2 S(lag) passes nought (null when it never does)
 *   straightLimit(Q, j)              where the straight-line system sends the links of sender j: (Q_k + Q_j) / (1 + n Q_j); the law itself sends them to Q_k
 *   swing({ a, b, u, lag, x0, Z0, T, h })   three cells without own links, with the lag: { h, X: [[...]] shares per step }
 *   allowed({ a, b, u, lag, n })     the printed condition of 1969 for the straight-line system without own links: k + sigma > k (1 + lag sigma) / (n - 1)
 *   lagEdge({ a, b, u, n })          the longest lag that this condition allows
 */
import { rootOf, sigmaLag, rows, partsOf } from './group.js';

const total = (v) => v.reduce((p, q) => p + q, 0); const steps = (lag, h) => { const n = Math.round(lag / h); if (Math.abs(n * h - lag) > 1e-9) throw new RangeError('the lag is a whole number of steps'); return n; };
const half = (test, lo, hi) => { let [a, b] = [lo, hi]; for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (test(m)) a = m; else b = m; } return (a + b) / 2; };

export function tank({ a, b, lag, T, h = 0.01 }) {
  if (!(a > 0 && b >= 0 && lag >= 0)) throw new RangeError('a leak above nought, a return and a lag of nought or more');
  const n = steps(lag, h); const x = [1]; const back = (m) => (m < 0 ? 1 : x[m]);
  for (let m = 0; m < Math.round(T / h); m += 1) { const p = -a * x[m] + b * back(m - n); const guess = x[m] + h * p; const q = -a * guess + b * (n ? back(m + 1 - n) : guess); x.push(x[m] + (h / 2) * (p + q)); }
  return { h, x, at: (t) => x[Math.max(0, Math.min(x.length - 1, Math.round(t / h)))] };
}
export function newPart({ a, b, u, lag, T, z0 = 1, h = 0.01 }) {
  const r = tank({ a, b, lag, T, h }); const n = steps(lag, h); const pour = (m) => b * r.x[m] * (m < n ? 1 : r.x[m - n]); const part = [0]; let fresh = 0; const keep = Math.exp(-u * h);
  for (let m = 0; m + 1 < r.x.length; m += 1) { fresh = fresh * keep + (h / 2) * (pour(m) * keep + pour(m + 1)); part.push(fresh / (fresh + z0 * Math.exp(-u * h * (m + 1)))); }
  return { h, part, tank: r, at: (t) => part[Math.max(0, Math.min(part.length - 1, Math.round(t / h)))] };
}
export function turnLag({ a, b, u }) {
  if (sigmaLag({ a, b, u }) >= 0) return 0; if (!(a > b && u > 0)) return null;
  return half((lag) => sigmaLag({ a, b, u, lag }) < 0, 0, 1000);
}
export const straightLimit = (Q, j) => Q.map((q) => (q + Q[j]) / (1 + Q.length * Q[j]));
export const allowed = ({ a, b, u, lag, n }) => { const s = rootOf(a, b, lag); const [k, sg] = [a + s, u + 2 * s]; return k + sg > (k * (1 + lag * sg)) / (n - 1); };
export const lagEdge = (o) => (allowed({ ...o, lag: 60 }) ? Infinity : half((lag) => allowed({ ...o, lag }), 0, 60));

/** The nonlinear graph without own links. To keep the numbers in reach the state is scaled down or up together with its own past: only shares are read. */
export function swing({ a, b, u, lag, x0, Z0, T, h = 0.02 }) {
  const n = steps(lag, h); const N = x0.length; let x = [...x0]; let Z = Z0.map((r) => [...r]); let past = Array.from({ length: n + 1 }, () => [...x0]); const X = [partsOf(x)];
  const rate = (v, W, old) => { const Y = rows(W); return { x: v.map((q, i) => -a * q + b * old.reduce((acc, w, j) => acc + w * Y[j][i], 0)), Z: W.map((r, j) => r.map((z, k) => (j === k ? 0 : -u * z + b * old[j] * v[k]))) }; };
  for (let m = 0; m < Math.round(T / h); m += 1) {
    const p = rate(x, Z, n ? past[0] : x); const gx = x.map((v, i) => v + h * p.x[i]); const gZ = Z.map((r, j) => r.map((z, k) => z + h * p.Z[j][k])); const q = rate(gx, gZ, n ? past[1] : gx);
    x = x.map((v, i) => v + (h / 2) * (p.x[i] + q.x[i])); Z = Z.map((r, j) => r.map((z, k) => z + (h / 2) * (p.Z[j][k] + q.Z[j][k]))); past = [...past.slice(1), x];
    const s = total(x); if (s < 1e-3) { x = x.map((v) => v / s); past = past.map((r) => r.map((v) => v / s)); Z = Z.map((r) => r.map((z) => z / (s * s))); }
    X.push(partsOf(x)); if (X[0].length !== N) throw new Error('lost a cell');
  }
  return { h, X, at: (t) => X[Math.max(0, Math.min(X.length - 1, Math.round(t / h)))] };
}
