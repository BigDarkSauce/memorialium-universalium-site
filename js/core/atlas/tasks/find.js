/**
 * Map task "find it": a node is named and the learner goes to where it stands, with the labels of its
 * group put away. Finding it is right; ending on a neighbour is partial. Pure. See rebuild-edge.js.
 */
import { indexAtlas, list } from '../schema.js';
import { attempt, met, rngOf } from './common.js';

export const type = 'find';
const FEWEST = 3;

export function make(atlas, fog, seed, opts = {}) {
  const rng = rngOf(`${type}:${seed}`);
  const ix = indexAtlas(atlas);
  const groupOf = (n) => list(atlas.nodes).filter((m) => m.zoom === n.zoom && m.lesson === n.lesson);
  const able = list(atlas.nodes).filter((n) => n.target && met(fog, n.id) && groupOf(n).length >= FEWEST)
    .filter((n) => (opts.zoom === undefined || n.zoom === opts.zoom) && (opts.node === undefined || n.id === opts.node));
  if (able.length === 0) return null;
  const n = rng.pick(able);
  const beside = [...ix.out(n.id).map((e) => e.to), ...ix.into(n.id).map((e) => e.from)];
  return {
    type, lesson: n.lesson, zoom: n.zoom, prompt: n.title, hideLabels: true, candidates: groupOf(n).map((m) => m.id),
    key: { node: n.id, target: n.target, beside },
  };
}

export function score(task, answer) {
  const id = answer?.id;
  const outcome = id === task.key.node ? 'right' : task.key.beside.includes(id) ? 'partial' : 'wrong';
  return { outcome, parts: { found: outcome === 'right' }, events: [attempt(type, task.lesson, task.key.target, outcome)] };
}
