/**
 * What holds episode 15's deep dives 4 and 5 up (ep15-d4.js, ep15-d5.js): thin iron rods down to the floor of the scene
 * check (y = -1.9), on the pattern of ep13-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved
 * look is kept. A support carries no grains of its own (grains: false, so the kit paints no grains for it), takes the
 * channel of the prop it holds and becomes solid with it. Pure; every result is an ep15-kit prop with an id of its own,
 * scene-thing-part.
 *   rod(id, a, b, held, o?)     a thin iron rod from a to b on held's channel and solidity (o: thick)
 *   down(id, top, held, o?)     a rod from top straight down to the floor (o: floorY, thick)
 *   floated(p, why)             a prop that hangs on purpose, saying why
 *   phoned(scenes, frames)      the kit's scenes with a phone frame per caption on their camera keys (ep07-stand.js
 *                               phonedPlay; frames[sceneId] = [[arrives at, look, span], ...]); the desktop path is kept
 *   FLOOR
 */
import { phonedPlay, FLOOR } from './ep11-stand.js';

export { FLOOR };
export const rod = (id, a, b, held, { thick = 0.022 } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', grains: false, channel: held.channel, solid: held.solid, a, b, thick,
});
export const down = (id, top, held, { floorY = FLOOR, ...o } = {}) => rod(id, top, [top[0], floorY, top[2]], held, o);
export const floated = (p, why) => ({ ...p, float: why });
export function phoned(scenes, frames) {
  const play = phonedPlay({ id: 'phoned', scenes }, frames);
  return scenes.map((s, i) => ({ ...s, camera: play.scenes[i].camera }));
}
