/**
 * An episode laid out in time (pure). A screenplay is { id, scenes: [{ id, dur, title, beats?: [{ at, say, ... }],
 * hold?: { at, id } }] }; times inside a scene are local seconds. Everything an episode draws is a function of t.
 *
 *   build(screenplay) -> episode { id, total, scenes: [{ ...scene, start, end }], holds: [{ t, id }] }
 *   locate(ep, t)     -> { scene, index, local }          t clamped to 0..total
 *   beatAt(ep, t)     -> the scene's last beat already started at t, or null
 *   chapters(ep)      -> [{ id, at, title }]                 a mark on the scrubber for every scene
 *   span(local, a, b, curve?) -> eased progress of local time through [a, b], clamped to 0..1
 */
import { smooth } from './ease.js';

export function build(play) {
  if (!play || !Array.isArray(play.scenes) || !play.scenes.length) throw new RangeError('an episode has at least one scene');
  let at = 0; const holds = [];
  const scenes = play.scenes.map((s) => {
    if (!(Number.isFinite(s.dur) && s.dur > 0)) throw new RangeError(`scene "${s.id}" needs a duration in seconds`);
    const out = { ...s, beats: [...(s.beats ?? [])].sort((a, b) => a.at - b.at), start: at, end: at + s.dur };
    if (s.hold) holds.push({ t: at + s.hold.at, id: s.hold.id });
    at += s.dur;
    return out;
  });
  return Object.freeze({ ...play, total: at, scenes, holds });
}

export function locate(ep, t) {
  const u = Math.min(Math.max(t, 0), ep.total);
  let index = ep.scenes.findIndex((s) => u >= s.start && u < s.end);
  if (index < 0) index = ep.scenes.length - 1;
  const scene = ep.scenes[index];
  return { scene, index, local: u - scene.start };
}

export function beatAt(ep, t) {
  const { scene, local } = locate(ep, t);
  let beat = null;
  for (const b of scene.beats) if (b.at <= local) beat = b;
  return beat;
}

export const chapters = (ep) => ep.scenes.map((s) => ({ id: s.id, at: s.start, title: s.title ?? s.id }));

export function span(local, a, b, curve = smooth) {
  if (b <= a) return local >= b ? 1 : 0;
  return curve((local - a) / (b - a));
}
