/**
 * What holds episode 15's deep dives 8 and 9 up (ep15-d8.js, ep15-d8-more.js, ep15-d9.js): thin iron rods down to the floor of
 * the scene check (y = -1.9) or onto the piece under them, on the pattern of ep13-stand.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: 0, so every shot's
 * formation of grains is exactly what it was), takes the channel of the piece it holds and becomes solid with it. Pure; every
 * result is an ep15-kit prop with an id of its own, scene-thing-part.
 *   rod(id, top, p, o?)        one upright rod from top straight down to o.floorY (FLOOR by default), on p's channel and solidity
 *   strut(id, a, b, p, o?)     one rod from a to b, on p's channel and solidity
 *   stood(scene, fix)          the scene whose stage(local, k) is fix(the scene's own props, local, k)
 *   floated(p, why)            a piece that hangs on purpose, saying why
 *   phoned(scenes, frames)     the scenes, each camera carrying a phone frame per caption (phonedPlay of ep11-stand.js; frames[sceneId] =
 *                              [[arrives at, look, span], ...]); the desktop camera path stays as it was
 */
import { phonedPlay, FLOOR } from './ep11-stand.js';

export { FLOOR };
export const strut = (id, a, b, p, { thick = 0.022 } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel ?? 1, solid: p.solid ?? 1, a, b, thick, grains: 0,
});
export const rod = (id, top, p, { floorY = FLOOR, ...o } = {}) => strut(id, top, [top[0], floorY, top[2]], p, o);
export const stood = (scene, fix) => ({ ...scene, stage(local, k) { return fix(scene.stage.call(this, local, k), local, k); } });
export const floated = (p, why) => ({ ...p, float: why });

export function phoned(scenes, frames) {
  const raw = { id: 'phoned', title: 'phoned', scenes: scenes.map((s) => ({ id: s.id, dur: s.dur, title: s.title, beats: s.beats, camera: s.camera,
    shots: s.shots.map((sh) => ({ at: sh.at, key: `${s.id}:${sh.k ?? 0}`, dur: sh.dur ?? 2.6 })) })) };
  const out = phonedPlay(raw, frames);
  return scenes.map((s, i) => ({ ...s, camera: out.scenes[i].camera }));
}
