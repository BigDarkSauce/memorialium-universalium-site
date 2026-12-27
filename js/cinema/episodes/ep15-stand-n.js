/**
 * What holds episode 15's deep dives 13 and 14 up (ep15-d13.js, ep15-d14.js): thin iron rods down to the floor of the scene
 * check (y = -1.9), on the pattern of ep13-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look
 * is kept. These dives are built on ep15-kit.js, whose props carry their solidity directly (no from/to), so a support copies
 * the channel and solid of the prop it holds and carries no grains (the kit paints only props with grains > 0). Pure; every
 * result is a kit prop with an id of its own, scene-thing-part.
 *   rod(id, a, b, p, o?)         one thin iron rod from a to b on p's channel and solidity (o.thick, default 0.022)
 *   post(id, top, p, o?)         one upright rod from top straight down to o.floorY (default FLOOR)
 *   floated(p, why)              a prop that hangs in the air on purpose, saying why
 *   phonedScenes(id, title, scenes, frames)   the kit scenes with phone frames per caption on their camera keys
 *                                (ep07-stand.js phonedPlay: the desktop camera path is sampled and kept)
 *   FLOOR
 */
import { phonedPlay } from './ep07-stand.js';

export const FLOOR = -1.9;
const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };

export const rod = (id, a, b, p, { thick = 0.022 } = {}) => ({ id, ...IRON, channel: p.channel ?? 1, solid: p.solid, a, b, thick });
export const post = (id, top, p, { floorY = FLOOR, ...o } = {}) => rod(id, top, [top[0], floorY, top[2]], p, o);
export const floated = (p, why) => ({ ...p, float: why });

/** The scenes again, each with the camera keys phonedPlay makes from frames[scene id] = [[arrives at, look, span], ...]. */
export function phonedScenes(id, title, scenes, frames) {
  const raw = { id, title, scenes: scenes.map((s) => ({ id: s.id, dur: s.dur, title: s.title, beats: s.beats, camera: s.camera })) };
  const phoned = phonedPlay(raw, frames);
  return scenes.map((s, i) => Object.assign(Object.create(Object.getPrototypeOf(s)), s, { camera: phoned.scenes[i].camera }));
}
