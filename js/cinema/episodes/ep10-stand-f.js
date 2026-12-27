/**
 * What holds episode 10's deep dives 17 and 18 up (ep10-d17.js, ep10-d18.js): thin iron rods, legs, struts and a hoist down to
 * the floor of the scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs)
 * and the approved look is kept. A support carries no grains of its own, takes the channel of the piece it holds (a solid body
 * fades its channel's grains) and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with
 * an id of its own, scene-thing-part.
 *   legs(id, p, o?)          two rods under a piece (behind it when back: true), from its lowest point down (ep07-stand under)
 *   strut(id, a, b, p, o?)   one thin rod from a to b, on p's channel and timing
 *   hoist(id, x, low, high, at, end, p) a thin post at x behind a moving rod and an arm from the post to the rod's side at `at`
 *   stood(set, fix)          a dive-kit set whose layout is fix(pieces, local): the same pieces and their supports
 *   floated, phonedPlay      from ep07-stand.js
 */
import { under } from './ep07-stand.js';

export { floated, phonedPlay, FLOOR } from './ep07-stand.js';
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };
const KEEP = ['from', 'to', 'alpha', 'delay'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));

export const legs = (id, p, o = {}) => under(id, p, { channel: p.channel ?? 1, ...o });
export const strut = (id, a, b, p, { thick = 0.022, ...o } = {}) => ({ id, ...IRON, channel: p.channel ?? 1, a, b, thick, ...keep(p), ...o });
/** A post standing at [x, low, z] up to high, and an arm along z from the post to `end` (a point on the side of the rod it holds). */
export function hoist(id, [x, z], low, high, end, p, { thick = 0.022 } = {}) {
  return [
    strut(`${id}-post`, [x, low, z], [x, high, z], p, { thick }),
    strut(`${id}-arm`, [end[0], end[1], z + thick], end, p, { thick }),
  ];
}
export const stood = (set, fix) => ({ ...set, layout: (local) => fix(set.layout(local), local) });
