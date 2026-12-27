/**
 * What holds episode 16's deep dives 3, 4 and 5 up (ep16-d3.js, ep16-d4.js, ep16-d5.js): thin iron legs under the shelves,
 * the tower's ground floor, the table, the desk, the plinths and the tile floor; a stem under each bowl; posts behind the
 * hopper, the panes and the gears; short brackets from the tower's panes to the floor above them and from the watchers'
 * panes to the gold ring; rods under the ranked coils and the braid, on the pattern of ep14-stand-b.js, so nothing hangs in
 * the air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false),
 * takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit
 * piece with an id of its own, scene-thing-part.
 *   legs(id, slab, o?)            a thin rod under each corner of an unturned slab (inset by o.inset), down to o.floorY
 *   lathePair(id, x, base, r, h, o?)  a hollow glass jar on the lathe (up the outside, back down the inside) and its lid
 *   bracket(id, a, b, p)          one short iron bar from a to b, on p's channel and timing
 *   rod, under, pin, stood, bounds, strut, floated, phonedPlay, FLOOR   from ep11-stand-h.js / ep09-stand-e.js
 */
import { rod, under, pin, stood, bounds, strut, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export { rod, under, pin, stood, bounds, strut, floated, phonedPlay, FLOOR };

const T = 0.022; // a support's radius

export function legs(id, slab, { inset = 0.3, floorY = FLOOR, dz = null } = {}) {
  const [x, y, z] = slab.pos; const [w, h, d] = slab.size; const top = y - h / 2;
  const ix = Math.min(inset, w / 4); const iz = dz ?? Math.min(inset, d / 4);
  return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => rod(`${id}-leg${k}`, [x + sx * (w / 2 - ix), top, z + sz * (d / 2 - iz)], slab, { floorY, thick: T }));
}

/** An upright glass jar with a wall and a floor (scene-check reads it as hollow) and its lid resting on the rim. */
export function lathePair(id, x, base, r, h, { channel = 2, wall = 0.04, glassG = 520, lidG = 120 } = {}) {
  const profile = [[0, 0], [r, 0], [r, h], [r - wall, h], [r - wall, 0.05], [0, 0.05]];
  return [
    { id: `${id}-glass`, kind: 'lathe', material: 'glass', channel, pos: [x, base, 0], profile, g: glassG },
    { id: `${id}-lid`, kind: 'disc', material: 'brass', channel: 3, pos: [x, base + h + 0.06, 0], radius: r + 0.03, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: lidG },
  ];
}

export const bracket = (id, a, b, p, o = {}) => strut(id, a, b, p, { thick: T, ...o });
