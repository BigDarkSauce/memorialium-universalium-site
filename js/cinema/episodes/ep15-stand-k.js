/**
 * What holds episode 15's deep dives 6 and 7 up (ep15-d6.js, ep15-d6-more.js, ep15-d7.js, ep15-d7-more.js): thin iron rods,
 * legs and brackets down to the floor of the scene check (y = -1.9), on the pattern of ep13-stand.js, so nothing hangs in the
 * air (tools/scene-check.mjs) and the approved look is kept. These dives are built with ep15-kit.js, whose props are at once
 * grains and bodies: a support here has no grains at all (it is a body only), takes the channel of the prop it holds and its
 * solidity, so it comes and goes with it. Pure; every result is a prop with an id of its own, scene-thing-part.
 *   iron(id, a, b, p, o?)        a thin iron rod from a to b on p's channel and solidity (o: thick)
 *   leg(id, top, p, o?)          an upright rod from top straight down to the floor (o: floorY, thick)
 *   legs(id, tops, p, o?)        one leg at each top, ids id0, id1, ...
 *   floated(p, why)              a diagram that hangs in the air on purpose, saying why
 *   phonedScenes(scenes, frames) the scenes with a phone frame per caption (phonedPlay of ep11-stand.js), the desktop path kept
 */
import { phonedPlay, FLOOR } from './ep11-stand.js';

export { FLOOR };
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440' };
export const iron = (id, a, b, p, { thick = 0.022 } = {}) => ({ id, ...IRON, channel: p.channel, solid: p.solid, a, b, thick });
export const leg = (id, top, p, { floorY = FLOOR, ...o } = {}) => iron(id, top, [top[0], floorY, top[2]], p, o);
export const legs = (id, tops, p, o) => tops.map((t, k) => leg(`${id}${k}`, t, p, o));
export const floated = (p, why) => ({ ...p, float: why });
export const phonedScenes = (scenes, frames) => phonedPlay({ id: 'scenes', scenes }, frames).scenes;
