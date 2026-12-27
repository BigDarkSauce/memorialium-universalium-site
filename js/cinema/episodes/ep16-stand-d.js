/**
 * What holds episode 16's deep dives 9 and 10 up (ep16-d9.js, ep16-d10.js): thin iron rods, pins and struts down to the floor
 * of the scene check (y = -1.9), on the pattern of ep11-stand-h.js and ep14-stand-b.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false), takes the
 * channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with
 * an id of its own, scene-thing-part.
 *   rod(id, top, p, o?)            one upright rod from top straight down to the floor, on p's channel and timing
 *   strut(id, a, b, p, o?)         one thin iron bar from a to b (an axle pin, a rail, a slanted leg)
 *   backPin(id, slab, x, toZ, o?)  a short pin from the back face of a slab turned about y, at world x, straight back to z = toZ
 *   floated, phonedPlay, FLOOR     from ep09-stand-e.js / ep11-stand-h.js
 */
import { rod, strut, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export { rod, strut, floated, phonedPlay, FLOOR };

export function backPin(id, slab, x, toZ, { thick = 0.02 } = {}) {
  const [cx, y, cz] = slab.pos; const th = slab.rot?.[1] ?? 0; const hz = slab.size[2] / 2;
  // the slab's back face at local x = lx lands on world x: x = cx + lx cos th - hz sin th
  const lx = (x - cx + hz * Math.sin(th)) / Math.cos(th);
  const back = cz - lx * Math.sin(th) - hz * Math.cos(th);
  return strut(id, [x, y, back - 0.004], [x, y, toZ], slab, { thick });
}
