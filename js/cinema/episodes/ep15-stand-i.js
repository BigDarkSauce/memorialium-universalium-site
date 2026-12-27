/**
 * What holds episode 15's deep dive 3 up (ep15-d3.js): thin iron legs behind the canvases, the tablet, the boards and the
 * sheets, short feet under the bookcase sides, the press posts and the balance's foot, posts under the three cubes, a stem
 * under the verdict lamp, pegs on the rack, an arm for the search lamp and a rod behind the gear, on the pattern of
 * ep13-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no
 * grains of its own (grains: false), takes the channel of the body it holds and becomes solid with it. Pure; every result
 * is a body spec with an id of its own, scene-thing-part.
 *   bar(id, a, b, held, o?)          one thin iron bar from a to b, on held's channel and solidity (o.thick: its radius)
 *   post(id, top, held, o?)          one upright rod from top straight down to the floor
 *   easel(id, slab, xs, o?)          one rod behind an upright slab at each x offset, from a little up its back to the floor
 *   floated(p, why)                  a body that hangs on purpose, saying why
 *   phonedDive(makeDive, spec, frames)  ep15-kit.js's makeDive over a screenplay whose scenes carry a phone frame per caption
 *                                    (ep07-stand.js phonedPlay): the desktop camera path is kept, only the phone keys are added
 *   FLOOR                            from ep11-stand.js
 */
import { FLOOR, phonedPlay } from './ep11-stand.js';

export { FLOOR };
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };
export const bar = (id, a, b, held, { thick = 0.022 } = {}) => ({ id, ...IRON, channel: held.channel, solid: held.solid, a, b, thick });
export const post = (id, top, held, o) => bar(id, top, [top[0], FLOOR, top[2]], held, o);
export function easel(id, slab, xs, { up = 0.3, thick = 0.022 } = {}) {
  const [x, y, z] = slab.pos; const [, h, d] = slab.size; const back = z - d / 2 - thick - 0.004;
  return xs.map((dx, k) => post(`${id}${k}`, [x + dx, y - h / 2 + up, back], slab, { thick }));
}
export const floated = (p, why) => ({ ...p, float: why });

/** makeDive twice: once for its screenplay, then over the same scenes with the phone keys phonedPlay adds to each camera. */
export function phonedDive(makeDive, spec, frames) {
  const raw = makeDive(spec).PLAY; const phoned = phonedPlay(raw, frames);
  const cams = new Map(phoned.scenes.map((s) => [s.id, s.camera]));
  return makeDive({ ...spec, scenes: spec.scenes.map((s) => ({ ...s, camera: cams.get(s.id) })) });
}
