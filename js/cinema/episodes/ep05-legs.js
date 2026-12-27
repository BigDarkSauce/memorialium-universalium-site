/**
 * What holds episode 5's later deep dives up (ep05-d6.js to ep05-d11.js): thin iron rods, legs and rails down to the floor
 * of the scene check (y = -1.9), so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept: the
 * supports are thin, sit behind or below what they hold, and carry no grains of their own. Pure; every result is a body spec.
 *   rod(id, top, o?)              one upright rod from top straight down to the floor
 *   legs(id, spec, o?)            two rods under a slab, a disc or any piece whose lowest point and width are given
 *   rail(id, x0, x1, y, z, o?)    a thin horizontal rod at height y from x0 to x1, on two rods
 *   opened(play)                  a screenplay whose scenes all have a camera key at 0, taken from the film's own path (so the
 *                                 desktop view does not jump) with the scene's first phone frame, so a phone never opens a scene
 *                                 easing from the last scene's frame
 */
import { build } from '../../core/cinema/timeline.js';
import { path } from '../camera.js';

export const FLOOR = -1.9;
const IRON = { material: 'iron', channel: 1, tint: '#4a4440' };

const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
/** One upright rod from top down to floorY (an option given as undefined, such as tint, is left off). */
export const rod = (id, top, { floorY = FLOOR, thick = 0.02, ...o } = {}) => defined({ id, kind: 'bar', ...IRON, a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...o });

/** Two rods under a box-like piece: at ±spread of its width, from its lowest face down; behind it (back) when it stands upright. */
export function legs(id, spec, { spread = 0.36, floorY = FLOOR, thick = 0.02, back = false, bottom = null, width = null, ...o } = {}) {
  const [x, y, z] = spec.pos; const size = spec.size ?? [2 * (spec.radius ?? 0.3), 2 * (spec.radius ?? 0.3), spec.thick ?? 0.1];
  const w = width ?? size[0]; const y0 = bottom ?? y - size[1] / 2; const zb = back ? z - size[2] / 2 - thick - 0.006 : z;
  const top = back ? y0 + Math.min(size[1] * 0.4, 0.3) : y0;
  return ['L', 'R'].map((s, i) => rod(`${id}-leg${s}`, [x + (i ? 1 : -1) * w * spread, top, zb], { floorY, thick, ...o }));
}

/** A thin rail at height y (its top under what rests on it), from x0 to x1 at depth z, on two rods. */
export function rail(id, x0, x1, y, z, { thick = 0.025, floorY = FLOOR, ...o } = {}) {
  const c = y - thick;
  return [{ id: `${id}-rail`, kind: 'bar', ...IRON, a: [x0, c, z], b: [x1, c, z], thick, ...o },
    rod(`${id}-legL`, [x0 + 0.08, c - thick, z], { floorY, ...o }), rod(`${id}-legR`, [x1 - 0.08, c - thick, z], { floorY, ...o })];
}

const r3 = (v) => v.map((x) => Math.round(x * 1000) / 1000);
export function opened(play) {
  const starts = build(play).scenes.map((sc) => sc.start);
  const cam = path(play.scenes.flatMap((sc, i) => sc.camera.map((k) => ({ ...k, t: starts[i] + k.at }))));
  return { ...play, scenes: play.scenes.map((sc, i) => {
    if (sc.camera[0].at <= 0) return sc;
    const c = cam(starts[i]);
    return { ...sc, camera: [{ at: 0, pos: r3(c.pos), look: r3(c.look), span: Math.round(c.span * 100) / 100, ...(sc.camera[0].phone ? { phone: sc.camera[0].phone } : {}) }, ...sc.camera] };
  }) };
}
