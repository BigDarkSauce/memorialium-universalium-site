/**
 * Two cells compared, seen from the third (pure; for the dive "Three bowls: the proof" of the book gw). Closed group of three cells without own links:
 * study docs/rebuild/grossberg-study/phase3/p1969c.md B, p1968b.md C; with own links p1968f.md B, D and p1969c.md C.
 *
 * For sender j with partners i < k the place of the pair is
 *   across = 1/2 - X_i / (X_i + X_k)    below nought when i holds more;   up = 1/2 - y_ji    below nought when the link j -> i is the stronger one.
 * If the traces start equal both ways, then up' = G (across - up), and where across = 0 its speed has the sign of up. So the two lines across = 0 and
 * up = across can be crossed in one direction only, into the wedge between them (its pen) or into the mirror pen.
 *
 *   PARTNERS  placeOf(X, Y, j) -> { across, up }      region(p) -> 'pen' | 'mirror' | 'left' | 'right' | 'line'
 *   herd({ x0, Z0, b, s, T, h })                      the run of three(): { h, paths: [[{ across, up }]] per sender }
 *   passages(path) -> { gates, back, turns }          gates passed into a pen, passages out of one, changes of direction of `up`
 *   speeds(X, Y, w, b, j)                             d across, d up at one state (the difference of the law itself)
 *   lane({ x0, Z0, a, b, u, input, T, h, to })        the graph with own links: per step the share X_to and the shares of the links that end there
 */
import { three, field, rows, partsOf } from './group.js';

export const PARTNERS = Object.freeze([[1, 2], [0, 2], [0, 1]]);
export const placeOf = (X, Y, j) => { const [i, k] = PARTNERS[j]; return { across: 0.5 - X[i] / (X[i] + X[k]), up: 0.5 - Y[j][i] }; };
export function region({ across, up }, eps = 0) {
  if (across > eps && up > across + eps) return 'pen'; if (across < -eps && up < across - eps) return 'mirror';
  if (up > across + eps && across < -eps) return 'left'; if (up < across - eps && across > eps) return 'right'; return 'line';
}
export function herd({ x0, Z0, b, s, T, h = 0.02 }) {
  const paths = [[], [], []]; three({ x0, Z0, b, s, T, h, each: (_, X, Y) => paths.forEach((p, j) => p.push(placeOf(X, Y, j))) }); return { h, paths };
}
/** What a path did; places nearer to a line than eps count for neither side, so rounding makes no passage. */
export function passages(path, eps = 1e-7) {
  let [gates, back, turns, was, way] = [0, 0, 0, null, 0]; const isPen = (r) => r === 'pen' || r === 'mirror';
  path.forEach((p, m) => { const r = region(p, eps); if (r !== 'line') { if (was && r !== was) { if (isPen(r) && !isPen(was)) gates += 1; else if (isPen(was)) back += 1; } was = r; }
    if (m) { const d = p.up - path[m - 1].up; if (Math.abs(d) > 1e-10) { const w = Math.sign(d); if (way && w !== way) turns += 1; way = w; } } });
  return { gates, back, turns };
}
export function speeds(X, Y, w, b, j) {
  const [i, k] = PARTNERS[j]; const flow = X.map((_, n) => b * (X.reduce((acc, q, m) => acc + q * Y[m][n], 0) - X[n])); const sum = X[i] + X[k];
  return { across: -(flow[i] * X[k] - flow[k] * X[i]) / (sum * sum), up: -((b * X[j] * (1 - X[j])) / w[j]) * (X[i] / (1 - X[j]) - Y[j][i]) };
}
export function lane({ x0, Z0, a, b, u, input, T, h = 0.01, to = 0 }) {
  const out = []; field({ x0, Z0, a, b, u, input, loops: true, T, h, each: (_, x, Z) => { const Y = rows(Z, true); out.push({ share: partsOf(x)[to], links: Y.map((r) => r[to]) }); } }); return { h, out };
}
