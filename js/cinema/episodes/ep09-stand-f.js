/**
 * What holds episode 9's deep dives 10 to 13 up (ep09-d10.js to ep09-d13.js): thin iron rods, legs and stand-off pins down to
 * the floor of the scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs)
 * and the approved look is kept. A support carries no grains of its own (grains: false), so every shot's formation of grains is
 * exactly what it was; it sits on the channel of the piece it holds and becomes solid with it (its from/to/alpha/delay), so it
 * never fades another channel's grains. Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   box(p)                         a piece's bounds { lo, hi, c } (exact for slabs, discs and bars, else from the kit's sampler)
 *   rod(id, top, held, o?)         one upright rod from top straight down to floorY
 *   bar(id, a, b, held, o?)        a thin iron bar from a to b (a stand-off pin, a bracket)
 *   legs(id, held, o?)             two rods under a piece, at ±spread of its width (behind it when back: true)
 *   pin(id, held, o?)              one rod under a piece's middle (or at x, z)
 *   floated(p, why)                a piece that hangs on purpose, saying why
 *   stood(set, fix)                a dive-kit set whose layout(l) is fix(pieces, l): the same pieces (marked or nudged) and then
 *                                  the supports, so the pieces keep their ids by place
 */
import { sample } from '../dive-kit.js';

export const FLOOR = -1.9;
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };
const KEEP = ['from', 'to', 'alpha', 'delay'];
const keep = (p) => Object.fromEntries([...KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]), ['channel', p.channel ?? 1]]);

/** A piece's bounds: exact for slabs (unrotated), discs and bars; otherwise from 120 points of its own shape. */
export function box(p) {
  if (p.kind === 'slab' && !p.rot) { const lo = p.pos.map((x, d) => x - p.size[d] / 2); const hi = p.pos.map((x, d) => x + p.size[d] / 2); return { lo, hi, c: [...p.pos] }; }
  if (p.kind === 'bar') { const t = p.thick ?? 0.05; const lo = [0, 1, 2].map((d) => Math.min(p.a[d], p.b[d]) - t); const hi = [0, 1, 2].map((d) => Math.max(p.a[d], p.b[d]) + t); return { lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) }; }
  const pts = Array.from({ length: 120 }, (_, j) => sample(p, j, 120, 0)).filter((q) => q && Number.isFinite(q[0]));
  const lo = [0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))); const hi = [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d])));
  return { lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) };
}
/** One upright rod from top straight down to floorY, on the held piece's channel and shots. */
export const rod = (id, top, held = {}, { floorY = FLOOR, thick = 0.022, ...o } = {}) => ({ id, ...IRON, a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...keep(held), ...o });
/** A thin iron bar from a to b (a stand-off pin or bracket), on the held piece's channel and shots. */
export const bar = (id, a, b, held = {}, { thick = 0.02, ...o } = {}) => ({ id, ...IRON, a, b, thick, ...keep(held), ...o });
/** Two rods under a piece at ±spread of its width; back: behind its back face, from a little up it. */
export function legs(id, p, { spread = 0.34, back = false, up = 0.3, floorY = FLOOR, thick = 0.022, dx = 0, z = null, ...o } = {}) {
  const { lo, hi, c } = box(p); const w = hi[0] - lo[0];
  const zz = z ?? (back ? lo[2] - thick - 0.004 : c[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c[0] + dx + (i ? 1 : -1) * w * spread, top, zz], p, { floorY, thick, ...o }));
}
/** One rod under a piece's middle (or at x, z). */
export function pin(id, p, { x = null, z = null, floorY = FLOOR, thick = 0.022, up = 0.004, ...o } = {}) {
  const { lo, c } = box(p); return rod(`${id}-pin`, [x ?? c[0], lo[1] + up, z ?? c[2]], p, { floorY, thick, ...o });
}
export const floated = (p, why) => ({ ...p, float: why });
/** A set whose pieces keep their place ids; fix returns them (maybe marked) followed by the supports. */
export const stood = (s, fix) => ({ ...s, layout: (l) => fix(s.layout(l), l) });
