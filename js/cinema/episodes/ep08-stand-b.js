/**
 * What holds episode 8's deep dives 3 to 6 up (ep08-d3.js to ep08-d6.js): thin iron rods and rails down to the floor of the
 * scene check (y = -1.9), so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support is a
 * prop of the dive workshop (ep08-dive.js) with no grains of its own (g: 0), on the same grain channel as the thing it holds
 * and solid in the same window (its on/off), so every shot's formation of grains is exactly what it was. Pure.
 *   stand(scene, fix)            a dive scene whose props are followed by fix(props, local, key) -> [support] (added at the
 *                                end, so the grains of the props before them are handed out as before)
 *   bounds(p)                    a prop's box { lo, hi, c }
 *   rod(id, top, holder, o?)     one upright rod from top straight down to the floor
 *   legs(id, p, o?)              two rods under a prop (behind it when back: true), from its lowest point down
 *   pin(id, p, o?)               one rod under a prop's middle (or at x, z)
 *   rail(id, a, b, holder, o?)   a thin rod from a to b (a guide or a hanger), held by what its ends meet
 *   floated(p, why)              a prop that hangs on purpose, saying why
 *   byId(props)                  the props as a map by id
 */
import { sample } from '../dive-kit.js';

export const FLOOR = -1.9;
const IRON = Object.freeze({ kind: 'bar', material: 'iron', tint: '#4a4440', g: 0 });
const chOf = (p) => p.ch ?? (p.kind === 'text' ? 3 : 1);
const windowOf = (p) => Object.fromEntries(['on', 'off'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const sub = (a, b) => a.map((x, i) => x - b[i]); const plus = (a, b) => a.map((x, i) => x + b[i]);
const pack = (lo, hi) => ({ lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) });

/** A prop's bounds: exact for unturned slabs, bars, discs, balls and tubes; from 160 of its own points otherwise. */
export function bounds(p) {
  const pos = p.pos ?? [0, 0, 0];
  if (p.kind === 'slab' && !p.rot) { const h = p.size.map((v) => v / 2); return pack(sub(pos, h), plus(pos, h)); }
  if (p.kind === 'bar') { const t = p.thick ?? 0.05; const dir = sub(p.b, p.a); const L = Math.hypot(...dir) || 1; const e = dir.map((x) => t * Math.sqrt(Math.max(0, 1 - (x / L) ** 2)));
    return pack([0, 1, 2].map((d) => Math.min(p.a[d], p.b[d]) - e[d]), [0, 1, 2].map((d) => Math.max(p.a[d], p.b[d]) + e[d])); }
  if (p.kind === 'disc' && !p.rot) { const r = p.radius; const t = (p.thick ?? 0.25) / 2; return pack(sub(pos, [r, r, t]), plus(pos, [r, r, t])); }
  if (p.kind === 'spheres') { const r = p.radius; return pack([0, 1, 2].map((d) => Math.min(...p.points.map((q) => q[d])) - r), [0, 1, 2].map((d) => Math.max(...p.points.map((q) => q[d])) + r)); }
  if (p.kind === 'tubes' && !p.rot) { const t = p.thick ?? 0.04; const all = p.paths.flat(); return pack([0, 1, 2].map((d) => pos[d] + Math.min(...all.map((q) => q[d])) - t), [0, 1, 2].map((d) => pos[d] + Math.max(...all.map((q) => q[d])) + t)); }
  const pts = Array.from({ length: 160 }, (_, j) => sample(p, j, 160, 0)).filter((q) => q && Number.isFinite(q[0]));
  return pack([0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))), [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d]))));
}

/** One upright rod from top down to floorY, on the holder's channel and in its window. */
export const rod = (id, top, holder = {}, { floorY = FLOOR, thick = 0.022, ...o } = {}) => ({ id, ...IRON, ch: chOf(holder), ...windowOf(holder), a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...o });
/** Two rods under a prop at ±spread of its width; back: behind its back face, from a little up it. */
export function legs(id, p, { spread = 0.34, back = false, up = 0.3, floorY = FLOOR, thick = 0.022, dx = 0, z = null, ...o } = {}) {
  const { lo, hi, c } = bounds(p); const w = hi[0] - lo[0];
  const zz = z ?? (back ? lo[2] - thick - 0.004 : c[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c[0] + dx + (i ? 1 : -1) * w * spread, top, zz], p, { floorY, thick, ...o }));
}
/** One rod under a prop's middle (or at x, z). */
export function pin(id, p, { x = null, z = null, floorY = FLOOR, thick = 0.022, up = 0.004, ...o } = {}) {
  const { lo, c } = bounds(p); return rod(`${id}-pin`, [x ?? c[0], lo[1] + up, z ?? c[2]], p, { floorY, thick, ...o });
}
/** A thin rod between two points, on the holder's channel and in its window. */
export const rail = (id, a, b, holder = {}, { thick = 0.02, ...o } = {}) => ({ id, ...IRON, ch: chOf(holder), ...windowOf(holder), a, b, thick, ...o });
export const floated = (p, why) => ({ ...p, float: why });
export const byId = (props) => new Map(props.map((p) => [p.id, p]));

/** A dive scene ({ props, labels? }) whose props are followed by the supports fix returns. */
export const stand = (scene, fix) => ({ ...scene, props: (local, key) => { const ps = scene.props(local, key); return [...ps, ...fix(ps, local, key).filter(Boolean)]; } });
