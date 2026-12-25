/**
 * The sets of the cinematic lesson room (docs/rebuild/lesson3/00-DESIGN.md): each plate of a lesson, at each of its
 * steps, becomes a set on the cinema stage, built by the same method as the films (docs/rebuild/cinema/02-MATTER.md):
 * grains gather into the plate's shape, the shapes the eye rests on solidify into real things, and the set acts as a
 * pure function of the time since the step began. Every number comes from the plate's own computation (js/core/geb),
 * the same one that checks the learner's answers.
 *
 *   createSets({ glyph, n }) -> { frame(plate, step, local, { from, fromKey, hide, lang, camera }) -> frame, keyOf(plate, step, hide),
 *     formOf(plate, step, hide), focusOf(plate, step, hide, ask) -> camera on what this step adds (the map's pictures),
 *     cueOf(plate, step, hide, ask) -> a short computed cue, built(kind) -> whether the kind has its own set }
 *   One module per plate kind: js/lesson3/kinds/<kind>.js (registry: kinds/index.js).
 */
import { makeKit } from './kit.js';
import { KINDS } from './kinds/index.js';

export function createSets({ glyph, n = 12000 }) {
  const kit = makeKit({ glyph, n });
  const made = new Map(); const cache = new Map();
  const kindOf = (plate) => {
    const k = KINDS[plate.kind] ? plate.kind : 'placeholder';
    if (!made.has(k)) made.set(k, (KINDS[k] ?? KINDS.dialogue)(kit));
    return made.get(k);
  };
  // The key names everything a set depends on: the plate, its step, what an open act hides and which marks the step shows.
  const keyOf = (plate, step, hide, marks = []) => `${plate.id}@${step}${hide ? `?${JSON.stringify(hide)}` : ''}${marks.length ? `+${marks.join(',')}` : ''}`;
  function formOf(plate, step, hide, marks = []) {
    const key = keyOf(plate, step, hide, marks);
    if (!cache.has(key)) cache.set(key, Object.freeze(kindOf(plate).form(plate, step, hide, marks)));
    return cache.get(key);
  }
  /** The whole frame of a set at local time since the step began, flowing from what was on screen. */
  function frame(plate, step, local, { from = null, fromKey = null, hide = null, lang = 'en', camera = null, marks = [] } = {}) {
    const k = kindOf(plate); const to = formOf(plate, step, hide, marks); const key = keyOf(plate, step, hide, marks);
    const cam = camera ?? k.camera(plate, step, hide, marks);
    return {
      from: from ?? kit.dust, to, fromKey: fromKey ?? 'dust', toKey: key, mix: Math.min(1, local / kit.GATHER), lift: 0.9, stagger: 0.45, jitter: 1.2, time: local, size: 6, glow: 1,
      camera: { ...cam, pos: cam.pos.map((x, i) => x + (i === 0 ? 0.25 * Math.sin(local * 0.12) : i === 1 ? 0.12 * Math.sin(local * 0.09) : 0)) },
      labels: k.labels(plate, step, local, lang, hide, marks), bodies: k.bodies(plate, step, local, hide, marks),
    };
  }
  return {
    frame, keyOf, formOf,
    focusOf: (plate, step, hide, ask = null, marks = []) => kindOf(plate).focus(plate, step, hide, ask, marks),
    cueOf: (plate, step, hide, ask = null, marks = []) => kindOf(plate).cue(plate, step, hide, ask, marks),
    built: (kind) => Boolean(KINDS[kind]) && !KINDS[kind](kit).placeholder,
  };
}
