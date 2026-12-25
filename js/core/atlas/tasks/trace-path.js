/**
 * Map task "trace a path": from one node to another along the edges, naming every node on the way. Each
 * edge of the way is its own unit. Any true path between the two is accepted. Pure. See rebuild-edge.js.
 */
import { list } from '../schema.js';
import { attempt, met, rngOf } from './common.js';

export const type = 'trace-path';
const LONGEST = 4;

/** Every directed path of 2 to LONGEST edges through nodes the learner has met. */
function pathsOf(edges) {
  const out = new Map();
  for (const e of edges) (out.get(e.from) ?? out.set(e.from, []).get(e.from)).push(e);
  const found = [];
  const walk = (path, seen) => {
    if (path.length >= 2) found.push(path);
    if (path.length === LONGEST) return;
    for (const e of out.get(path.at(-1).to) ?? []) if (!seen.has(e.to)) walk([...path, e], new Set([...seen, e.to]));
  };
  for (const e of edges) if (e.from !== e.to) walk([e], new Set([e.from, e.to]));
  return found;
}

export function make(atlas, fog, seed, opts = {}) {
  const rng = rngOf(`${type}:${seed}`);
  const open = list(atlas.edges).filter((e) => met(fog, e.from) && met(fog, e.to) && (opts.zoom === undefined || e.zoom === opts.zoom));
  const paths = pathsOf(open);
  if (paths.length === 0) return null;
  const longest = Math.max(...paths.map((p) => p.length));
  const path = rng.pick(paths.filter((p) => p.length === longest));
  const zoom = path[0].zoom;
  return {
    type, lesson: path[0].lesson, zoom, from: path[0].from, to: path.at(-1).to, steps: path.length,
    valid: open.filter((e) => e.zoom === zoom && e.lesson === path[0].lesson).map((e) => ({ edge: e.id, from: e.from, to: e.to, target: e.target })),
    key: path.map((e) => e.id),
  };
}

export function score(task, answer) {
  const path = list(answer?.path);
  const stated = [];
  for (let i = 0; i + 1 < path.length; i += 1) stated.push(task.valid.find((v) => v.from === path[i] && v.to === path[i + 1]) ?? null);
  const whole = path.length >= 2 && path[0] === task.from && path.at(-1) === task.to && stated.every(Boolean);
  const said = new Set(stated.filter(Boolean).map((v) => v.edge));
  const units = whole ? stated : task.key.map((id) => task.valid.find((v) => v.edge === id));
  const events = units.map((v) => attempt(type, task.lesson, v.target, whole || said.has(v.edge) ? 'right' : 'wrong'));
  const outcome = whole ? 'right' : events.some((e) => e.outcome === 'right') ? 'partial' : 'wrong';
  return { outcome, parts: { edges: events.filter((e) => e.outcome === 'right').length, of: events.length }, events };
}
