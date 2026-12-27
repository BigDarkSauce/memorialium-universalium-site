/**
 * What holds episode 7's later deep dives up (ep07-d3.js to ep07-d10.js): thin iron rods and legs down to the floor of the
 * scene check (y = -1.9), so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. Supports carry
 * no grains of their own (grains: false), so each shot's formation of grains is exactly what it was; they become solid with
 * the piece they hold (its from/to/alpha/delay). Pure; every result is a dive-kit piece with its own id, scene-thing-part.
 *   stood(name, layout, labels, fix)  ep07-kit set() whose pieces keep their ids by place; fix(pieces, local) returns the
 *                                     same list (pieces may be marked or nudged) followed by supports with ids of their own
 *   box(p)                           a piece's bounds { lo, hi, c } from the kit's own sampler
 *   under(id, p, o?)                 two thin rods under a piece (behind it when back: true), from its lowest point down
 *   pin(id, p, o?)                   one thin rod under a piece's middle
 *   floated(p, why)                  a piece that hangs on purpose, saying why
 *   phonedPlay(raw, frames, step?)   a screenplay whose scenes carry a phone frame per caption (frames[sceneId] = [[arrives at,
 *                                    look, span], ...], the first at 0; each eases in over the 0.8 s before it arrives). The
 *                                    film's own camera path is sampled every `step` seconds into keys, so the desktop camera
 *                                    stays where it was (a few inserted keys alone would bend the path between them).
 */
import { set } from './ep07-kit.js';
import { sample } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { path } from '../camera.js';

export const FLOOR = -1.9;
const IRON = { kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', grains: false };
const KEEP = ['from', 'to', 'alpha', 'delay'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const CACHE = new WeakMap();

/** A piece's bounds from 160 points of its own shape (cached per piece object). */
export function box(p) {
  if (CACHE.has(p)) return CACHE.get(p);
  const pts = Array.from({ length: 160 }, (_, j) => sample(p, j, 160, 0)).filter((q) => q && Number.isFinite(q[0]));
  const lo = [0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))); const hi = [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d])));
  const b = { lo, hi, c: lo.map((x, d) => (x + hi[d]) / 2) }; CACHE.set(p, b); return b;
}
/** One upright rod from top straight down to floorY. */
export const rod = (id, top, p = {}, { floorY = FLOOR, thick = 0.022, ...o } = {}) => ({ id, ...IRON, a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...keep(p), ...o });
/** Two rods under a piece at ±spread of its width; back: behind its back face, from a little up it. */
export function under(id, p, { spread = 0.34, back = false, up = 0.3, floorY = FLOOR, thick = 0.022, dx = 0, z = null, ...o } = {}) {
  const { lo, hi, c } = box(p); const w = hi[0] - lo[0];
  const zz = z ?? (back ? lo[2] - thick - 0.004 : c[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [c[0] + dx + (i ? 1 : -1) * w * spread, top, zz], p, { floorY, thick, ...o }));
}
/** One rod under a piece's middle (or at x, z). */
export function pin(id, p, { x = null, z = null, floorY = FLOOR, thick = 0.022, up = 0.004, ...o } = {}) {
  const { lo, c } = box(p); return rod(`${id}-pin`, [x ?? c[0], lo[1] + up, z ?? c[2]], p, { floorY, thick, ...o });
}
export const floated = (p, why) => ({ ...p, float: why });

/** A set whose pieces keep their place ids; fix adds the supports at the end, each with an id of its own. */
export const stood = (name, layout, labels, fix) => {
  const s = set(name, layout, labels);
  return { ...s, layout: (l) => fix(s.layout(l), l) };
};

const r4 = (v) => v.map((x) => Math.round(x * 1e4) / 1e4);
const smooth = (u) => u * u * (3 - 2 * u);
export function phonedPlay(raw, frames, step = 0.1) {
  const starts = build(raw).scenes.map((sc) => sc.start);
  const cam = path(raw.scenes.flatMap((sc, i) => sc.camera.map((k) => ({ ...k, t: starts[i] + k.at }))));
  return { ...raw, scenes: raw.scenes.map((sc, i) => {
    const fs = frames[sc.id]; if (!fs) return sc;
    const times = new Set([0, ...sc.camera.map((k) => k.at), ...fs.slice(1).flatMap(([t]) => [Math.round((t - 0.8) * 100) / 100, t])]);
    for (let t = 0; t <= sc.dur + 1e-9; t += step) times.add(Math.round(t * 100) / 100);
    // the frame at time t: the last one arrived, or the blend of two while the new one eases in over its 0.8 s
    const phoneAt = (t) => { const k = fs.findIndex(([f], j) => j > 0 && t < f - 1e-9 && t > f - 0.8 + 1e-9);
      if (k < 0) { const [, look, span] = fs.filter(([f]) => f <= t + 1e-9).at(-1) ?? fs[0]; return { look, span }; }
      const s = smooth((t - (fs[k][0] - 0.8)) / 0.8); const [, la, sa] = fs[k - 1]; const [, lb, sb] = fs[k];
      return { look: r4(la.map((x, d) => x + (lb[d] - x) * s)), span: Math.round((sa + (sb - sa) * s) * 1000) / 1000 }; };
    return { ...sc, camera: [...times].sort((a, b) => a - b).map((t) => {
      const own = sc.camera.find((k) => k.at === t); const c = cam(starts[i] + t);
      return { ...(own ?? { at: t, pos: r4(c.pos), look: r4(c.look), span: Math.round(c.span * 1000) / 1000 }), phone: phoneAt(t) };
    }) };
  }) };
}
