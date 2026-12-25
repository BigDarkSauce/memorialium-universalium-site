/**
 * Motion for a pattern figure's relations when the learner acts or the model runs (docs/research/43 "A4-A8").
 * Pure. A relation rides once, the moment its run is first shown, and leaves its trail; a still picture shows the
 * trail alone (reduced motion jumps there). What rides is what the family moves (connect-motion.js).
 *
 *   ridesOf(prev, next, objects, { at, step })  -> { anims, ids }
 *     prev, next: [{ id, type, ran, sign?, rate?, maxRate?, provenance? }] the figure's relations before and after
 *     objects: the next picture's objects (the trail `${id}.trail` gives the route the run follows)
 *     anims: engine verbs, one run after another `step` seconds apart, in the order of `next`
 *     ids: the trails the runs reveal, so the caller does not also fade them in
 */
import { runAnims } from '../connect-motion.js';
import { pointsOfPath } from '../connect.js';

export function ridesOf(prev, next, objects, { at = 0, step = 0.5, dur = 0.6 } = {}) {
  const before = new Set((prev ?? []).filter((e) => e.ran).map((e) => e.id));
  const byId = new Map((objects ?? []).map((o) => [o.id, o]));
  const anims = []; const ids = new Set();
  let k = 0;
  for (const e of next ?? []) {
    if (!e.ran || before.has(e.id)) continue;
    const trail = byId.get(`${e.id}.trail`);
    if (!trail?.d) continue;
    const points = pointsOfPath(trail.d);
    if (points.length < 2) continue;
    const run = runAnims({ ...e, points, provenance: e.provenance ?? 'computed' }, { dur, at: at + k * step });
    if (!run) continue;
    anims.push(run); ids.add(`${e.id}.trail`); k += 1;
  }
  return { anims, ids };
}
