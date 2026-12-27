/**
 * What holds episode 8's deep dives 7 to 12 up (ep08-d7.js to ep08-d12.js): thin iron rods, stakes and legs down to the floor
 * of the scene check (y = -1.9, below the sand at -1.45), so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. A support is a prop of the dive workshop (ep08-dive.js) with no grains of its own (g: 0), on the
 * same grain channel as the piece it holds (so it fades no other grains), and solid with it (its on/off). Pure.
 *   rod(id, top, held, o?)          one upright rod from top straight down to the floor
 *   legs(id, held, o?)              two rods under a piece: at ±spread of its width, from its lowest point (behind it: back)
 *   pin(id, held, o?)               one rod under a piece's middle (or at x, z), from its lowest point
 *   foot(id, held)                  a piece already resting on the sand gets a short pin hidden in the sand to the check floor
 *   floated(p, why)                 a piece that hangs on purpose, saying why
 *   bounds(p)                       a prop's bounds { lo, hi, c } from the kit's own sampler (cached by geometry)
 */
import { sample } from '../dive-kit.js';

export const FLOOR = -1.9;
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', g: 0 };
const chOf = (p) => p.ch ?? (p.kind === 'text' ? 3 : 1);
const keep = (p) => Object.fromEntries(['on', 'off'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const CACHE = new Map();
const geom = (p) => JSON.stringify([p.kind, p.pos, p.size, p.a, p.b, p.radius, p.thick, p.rot, p.paths, p.points, p.profile, p.teeth]);

/** A prop's bounds from 160 points of its own shape. */
export function bounds(p) {
  const k = geom(p); const hit = CACHE.get(k); if (hit) return hit;
  const pts = Array.from({ length: 160 }, (_, j) => sample(p, j, 160, 0)).filter((q) => q && Number.isFinite(q[0]));
  const lo = [0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))); const hi = [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d])));
  const b = { lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) };
  if (CACHE.size > 4000) CACHE.clear();
  CACHE.set(k, b); return b;
}
/** One upright rod from top down to the floor, on the held piece's channel and window. */
export const rod = (id, top, held = {}, { thick = 0.022, floorY = FLOOR, ...o } = {}) => ({ id, ...IRON, ch: chOf(held), ...keep(held), a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...o });
/** Two rods under a piece at ±spread of its width; back: behind its back face, from a little up it. */
export function legs(id, p, { spread = 0.34, back = false, up = 0.3, dx = 0, z = null, thick = 0.022, ...o } = {}) {
  const { lo, hi, c } = bounds(p); const w = hi[0] - lo[0];
  const zz = z ?? (back ? lo[2] - thick - 0.004 : c[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c[0] + dx + (i ? 1 : -1) * w * spread, top, zz], p, { thick, ...o }));
}
/** One rod under a piece's middle (or at x, z). */
export function pin(id, p, { x = null, z = null, up = 0.004, thick = 0.022, ...o } = {}) {
  const { lo, c } = bounds(p); return rod(`${id}-pin`, [x ?? c[0], lo[1] + up, z ?? c[2]], p, { thick, ...o });
}
/** A piece resting on (or in) the sand: two short rods close behind its back face, mostly hidden in the sand, to the check's floor. */
export const foot = (id, p) => legs(id, p, { back: true, up: 0.25, spread: 0.3 });
export const floated = (p, why) => ({ ...p, float: why });
