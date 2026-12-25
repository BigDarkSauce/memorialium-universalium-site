/**
 * A screenplay made into a film: a pure function of time (docs/rebuild/cinema/00-DESIGN.md). Formations come from the
 * episode's own forms (built once, cached by key); frameAt(t) only picks keys and computes the mix, lift, size, camera and
 * labels from t, so any moment can be drawn again exactly. Episode 1 keeps its own runner (ep01-miu.js); later episodes
 * use this one.
 *
 *   makeFilm({ play, forms: { get(key) }, labelsAt?(scene, local), bodiesAt?(scene, local, t), credit, index, size?, jitter? })
 *   bodiesAt gives the solid bodies of the moment (js/core/cinema/bodies.js), also a pure function of time.
 *     -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { timeline } from '../core/cinema/index.js';
import { path, drift } from './camera.js';

export function makeFilm({ play, forms, labelsAt = () => [], bodiesAt = () => [], credit, index, size: size0 = 6, jitter = 1.5 }) {
  const ep = timeline.build(play);
  const shots = []; let size = size0;
  for (const s of ep.scenes) for (const sh of s.shots) { size = sh.size ?? size; shots.push({ T: s.start + sh.at, key: sh.key, dur: sh.dur, lift: sh.lift ?? 0, stagger: sh.stagger ?? 0.35, size }); }
  if (!shots.length) throw new RangeError(`${play.id}: a film needs at least one shot`);
  const cam = path(ep.scenes.flatMap((s) => s.camera.map((k) => ({ ...k, t: s.start + k.at }))));
  const shotAt = (t) => { let k = 0; while (k + 1 < shots.length && shots[k + 1].T <= t) k += 1; return k; };

  function frameAt(t) {
    const u = Math.min(Math.max(t, 0), ep.total);
    const k = shotAt(u); const sh = shots[k]; const prev = shots[Math.max(0, k - 1)];
    const mix = sh.dur > 0 ? Math.min(1, Math.max(0, (u - sh.T) / sh.dur)) : 1;
    const { scene, local } = timeline.locate(ep, u);
    return {
      from: forms.get(prev.key), to: forms.get(sh.key), fromKey: prev.key, toKey: sh.key,
      mix, lift: sh.lift, stagger: sh.stagger, jitter, time: u,
      size: prev.size + (sh.size - prev.size) * mix, glow: 1,
      camera: drift(cam(u), u),
      labels: labelsAt(scene, local),
      bodies: bodiesAt(scene, local, u),
    };
  }

  return { play, ep, frameAt, index, holds: ep.holds, hold: null, credit, forms };
}
