/**
 * What holds episode 15's deep dives 10 to 12 up (ep15-d10.js, ep15-d11.js, ep15-d12.js, all built with ep15-kit.js): thin
 * iron rods down to the floor of the scene check (y = -1.9) or to the part a thing rests on, on the pattern of ep07-stand.js
 * and ep13-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no
 * grains (grains: false), so every shot's formation of grains stays exactly what it was; it takes the channel of the prop it
 * holds (a solid body fades its channel's grains) and becomes solid with it. Pure; every result is a kit prop with an id of
 * its own, scene-thing-part.
 *   strut(id, a, b, p, o?)      a thin iron rod from a to b, on p's channel and solidity (o.thick)
 *   rod(id, top, p, o?)         one upright rod from top straight down to o.floorY (default the floor)
 *   floated(p, why)             a prop that hangs on purpose, saying why
 *   standing(scene, fix)        the same scene whose stage is fix(props, local): the props (maybe marked) and their supports
 *   phonedScenes(scenes, frames) the scenes with a phone frame per caption on their camera keys (ep07-stand.js phonedPlay:
 *                               frames[sceneId] = [[arrives at, look, span], ...]); the desktop camera path is kept
 *   FLOOR
 */
import { phonedPlay } from './ep11-stand.js';

export const FLOOR = -1.9;
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };

export const strut = (id, a, b, p, { thick = 0.022 } = {}) => ({ id, ...IRON, channel: p.channel, solid: p.solid, a, b, thick });
export const rod = (id, top, p, { floorY = FLOOR, ...o } = {}) => strut(id, top, [top[0], floorY, top[2]], p, o);
export const floated = (p, why) => ({ ...p, float: why });

export const standing = (scene, fix) => ({ ...scene, stage(local, k) { return fix(scene.stage.call(this, local, k), local); } });

export function phonedScenes(scenes, frames) {
  const raw = { id: 'phone', title: 'phone', scenes: scenes.map((s) => ({ id: s.id, dur: s.dur, camera: s.camera })) };
  const out = phonedPlay(raw, frames);
  return scenes.map((s, i) => (frames[s.id] ? { ...s, camera: out.scenes[i].camera } : s));
}
