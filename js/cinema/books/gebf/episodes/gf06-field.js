/**
 * Station gf06 (book gebf): the field of stepping stones its first dive and its hold share. Stone (x, y) lies on the floor at
 * FX(x), FZ(y); the sand path visits the stones in the order cardinal.pair gives them (stone z sits at unpair(z)). Pure.
 */
import { pair, unpair } from '../../../../core/gebf/cardinal.js';
import { stones, txt, GROUND } from './gf06-kit.js';

export const N = 11; export const STEP = 0.42; export const R = 0.11;
export const FX = (x) => -3.2 + x * STEP;
export const FZ = (y) => 1.7 - y * STEP;
export const stoneAt = (x, y, lift = 0) => [FX(x), GROUND + R + lift, FZ(y)];
const GRID = Object.freeze(Array.from({ length: N * N }, (_, i) => stoneAt(i % N, Math.floor(i / N))));

/** Every stone of the field (one body). */
export const field = (id, o = {}) => stones(id, GRID, { r: R, ...o });
/** The stamped numbers π(x, y) for every stone on diagonals 0..w, alpha(z) per number. */
export const stamps = (id, w, alpha = () => 1, o = {}) => Array.from({ length: ((w + 1) * (w + 2)) / 2 }, (_, z) => {
  const [x, y] = unpair(z); const p = stoneAt(x, y);
  return txt(`${id}${z}`, String(z), [p[0], p[1] + 0.27, p[2]], { h: o.h ?? 0.17, ink: o.ink?.(z) ?? 'chalk', alpha: alpha(z) });
}).filter((t) => t.alpha === undefined || t.alpha > 0.001);
/** The sand path through stones a..b in walking order (grains only: sand is granular). */
export function path(id, a, b, o = {}) {
  const pts = Array.from({ length: b - a + 1 }, (_, k) => { const [x, y] = unpair(a + k); const p = stoneAt(x, y); return [p[0], GROUND + 0.04, p[2]]; });
  const seg = Math.max(1, pts.length - 1);
  return { id, kind: 'cloud', material: o.material ?? 'sand', body: false, g: o.g ?? Math.max(60, 26 * seg), ...(o.from !== undefined ? { from: o.from } : {}),
    points: (j, n) => { const u = (j / n) * seg; const i = Math.min(seg - 1, Math.floor(u)); const f = u - i; const p = pts[i]; const q = pts[Math.min(pts.length - 1, i + 1)]; const s = Math.sin(j * 7.31) * 0.05; return [p[0] + (q[0] - p[0]) * f + s, p[1], p[2] + (q[2] - p[2]) * f + Math.cos(j * 3.7) * 0.05]; } };
}
export { pair, unpair };
