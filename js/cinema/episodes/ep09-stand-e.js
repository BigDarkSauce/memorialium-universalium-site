/**
 * What holds episode 9's deep dives 5 to 9 up (ep09-d5.js to ep09-d9.js): thin iron rods and legs down to the floor of the
 * scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved
 * look is kept. A support carries no grains of their own (grains: false), so every shot's formation of grains is exactly what
 * it was; it takes the channel of the piece it holds (a solid body fades its channel's grains) and becomes solid with it (its
 * from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds(p)                     a piece's bounds { lo, hi, c }: exact for an unturned slab, else from the kit's own sampler
 *   rod(id, top, p, o?)           one upright rod from top straight down to floorY, on p's channel and timing
 *   under(id, p, o?)              two rods under a piece (behind it when back: true), from its lowest point down
 *   pin(id, p, o?)                one rod under a piece's middle (or at x, z)
 *   stood(set, fix)               a dive-kit set whose layout is fix(pieces, local): the same pieces (maybe marked) and supports
 *   holdUp(pieces, rules)         supports for the pieces whose ids rules name: rules[id] = (p) => [support] | 'why' (floats)
 *   floated, phonedPlay           from ep07-stand.js
 */
import { sample } from '../dive-kit.js';
export { floated, phonedPlay } from './ep07-stand.js';

export const FLOOR = -1.9;
const KEEP = ['from', 'to', 'alpha', 'delay'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const CACHE = new WeakMap();

/** A piece's bounds: exact for an unturned slab, else from 120 points of its own shape (cached per piece object). */
export function bounds(p) {
  if (CACHE.has(p)) return CACHE.get(p);
  let lo; let hi;
  if (p.kind === 'slab' && !p.rot) { lo = p.pos.map((x, d) => x - p.size[d] / 2); hi = p.pos.map((x, d) => x + p.size[d] / 2); } else {
    const pts = Array.from({ length: 120 }, (_, j) => sample(p, j, 120, 0)).filter((q) => q && Number.isFinite(q[0]));
    lo = [0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))); hi = [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d])));
  }
  const b = { lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) }; CACHE.set(p, b); return b;
}
/** One upright rod from top straight down to floorY, on the channel and timing of the piece it holds. */
export const rod = (id, top, p = {}, { floorY = FLOOR, thick = 0.022, ...o } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel ?? 1, grains: false,
  a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...keep(p), ...o,
});
/** Two rods under a piece at ±spread of its width; back: behind its back face, from a little up it. */
export function under(id, p, { spread = 0.34, back = false, up = 0.3, floorY = FLOOR, thick = 0.022, dx = 0, z = null, ...o } = {}) {
  const { lo, hi, c } = bounds(p); const w = hi[0] - lo[0];
  const zz = z ?? (back ? lo[2] - thick - 0.004 : c[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c[0] + dx + (i ? 1 : -1) * w * spread, top, zz], p, { floorY, thick, ...o }));
}
/** One rod under a piece's middle (or at x, z). */
export function pin(id, p, { x = null, z = null, floorY = FLOOR, thick = 0.022, up = 0.004, ...o } = {}) {
  const { lo, c } = bounds(p); return [rod(`${id}-pin`, [x ?? c[0], lo[1] + up, z ?? c[2]], p, { floorY, thick, ...o })];
}
/** A set whose layout is fixed up: fix(pieces, local) returns the same pieces (maybe marked) followed by their supports. */
export const stood = (set, fix) => ({ ...set, layout: (l) => fix(set.layout(l), l) });
/** The pieces, with the supports their rules give (a rule returning a string marks the piece as floating on purpose). */
export function holdUp(pieces, rules) {
  const out = []; const extra = [];
  for (const p of pieces) {
    const r = p && p.id ? rules[p.id] : null;
    if (!r) { out.push(p); continue; }
    const s = r(p);
    if (typeof s === 'string') out.push({ ...p, float: s }); else { out.push(p); extra.push(...s); }
  }
  return [...out, ...extra];
}
