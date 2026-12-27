/**
 * What holds episode 16's deep dives 6, 7 and 8 up (ep16-d6.js, ep16-d7.js, ep16-d8.js): thin iron legs, easel rods, a
 * stem and a wall peg down to the floor of the scene check (y = -1.9) or onto a table already in the scene, on the pattern
 * of ep09-stand-e.js and ep14-stand-b.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is
 * kept. A support carries no grains of its own (grains: false), takes the channel of what it holds and becomes solid with
 * it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   butt(bars)                    the four bars of a rectangular frame meeting in butt joints: each level bar runs on past
 *                                 the corners by its radius, each upright stops on it, so no bar runs inside another
 *   easelRods(id, slab, xs, o?)   one rod behind an upright slab at each x offset, from a little up its back to the floor
 *   rod, strut, under, pin, bounds, holdUp, floated, phonedPlay, FLOOR   from ep11-stand-h.js
 */
import { rod, strut, under, pin, bounds, holdUp, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export { rod, strut, under, pin, bounds, holdUp, floated, phonedPlay, FLOOR };

export function butt(bars) {
  return bars.map((p) => {
    const t = p.thick ?? 0.05;
    if (Math.abs(p.a[1] - p.b[1]) < 1e-9) { const s = Math.sign(p.b[0] - p.a[0]) || 1; return { ...p, a: [p.a[0] - s * t, p.a[1], p.a[2]], b: [p.b[0] + s * t, p.b[1], p.b[2]] }; }
    if (Math.abs(p.a[0] - p.b[0]) < 1e-9) { const s = Math.sign(p.b[1] - p.a[1]) || 1; return { ...p, a: [p.a[0], p.a[1] + s * t, p.a[2]], b: [p.b[0], p.b[1] - s * t, p.b[2]] }; }
    return p;
  });
}

export function easelRods(id, slab, xs, { up = 0.3, thick = 0.022, floorY = FLOOR } = {}) {
  const [x, y, z] = slab.pos; const [, h, d] = slab.size; const back = z - d / 2 - thick - 0.004;
  return xs.map((dx, k) => rod(`${id}${k}`, [x + dx, y - h / 2 + up, back], slab, { thick, floorY }));
}
