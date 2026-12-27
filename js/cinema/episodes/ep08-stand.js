/**
 * What holds episode 8's things up (ep08-film.js): thin iron rods down to the floor of the scene check (y = -1.9), on the
 * pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support takes
 * the channel and solidity of the thing it holds (a solid body fades its own channel's grains, so it must fade no others).
 * Pure; every result is a body spec with its own id, scene-thing-part.
 *   rod(id, top, solid, channel, o?)    one upright rod from top straight down to the floor
 *   legsUnder(id, lo, hi, z, y, solid, channel, o?)   two rods under a piece spanning x lo..hi whose lowest point is y
 *   leanLimit(k, phi, pose, w, h)       the largest angle domino k may lean before its top corner enters domino k+1 (tipped phi)
 */
export const FLOOR = -1.9;
export const rod = (id, top, solid, channel, { thick = 0.022, floorY = FLOOR, ...o } = {}) => ({ id, kind: 'bar', material: 'iron', channel, solid, a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...o });
export function legsUnder(id, lo, hi, z, y, solid, channel, { spread = 0.34, ...o } = {}) {
  const c = (lo + hi) / 2; const w = hi - lo;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c + (i ? 1 : -1) * w * spread, y - 0.004, z], solid, channel, o));
}
/**
 * Domino k pivots on its bottom right edge (x0 + w at the floor); domino k+1, tipped by phi about its own pivot x1 + w, fills
 * x in [-w, 0], y in [0, h] of its own frame. The angle at which k's top right corner reaches k+1's left face, by bisection.
 */
export function leanLimit(x0, x1, phi, w, h) {
  const inside = (th) => { const px = x0 + w + h * Math.sin(th) - (x1 + w); const py = h * Math.cos(th);
    const lx = px * Math.cos(phi) - py * Math.sin(phi); const ly = px * Math.sin(phi) + py * Math.cos(phi); return lx > -w && lx < 0 && ly > 0 && ly < h; };
  let b = 0; while (b < Math.PI / 2 && !inside(b)) b += 0.01; if (b >= Math.PI / 2) return Infinity;
  let a = b - 0.01; for (let i = 0; i < 30; i += 1) { const m = (a + b) / 2; if (inside(m)) b = m; else a = m; }
  return a;
}
