/**
 * Map task "rebuild an edge" (the exemplar): two nodes the learner has met, the edge between them hidden.
 * The learner gives the direction, the relation, and the phrase when the lesson has its own. Pure.
 *
 * Every task file has the same two functions:
 *   make(atlas, fog, seed, opts) -> task | null   null when nothing the learner has met can be asked
 *   score(task, answer) -> { outcome, parts, events }   events are ledger attempts without seq, at, session
 * `task.key` holds the answer: a page shows the rest of the task and never the key.
 */
import { indexAtlas, list } from '../schema.js';
import { SYMMETRIC, attempt, met, outcomeOf, rngOf } from './common.js';

export const type = 'rebuild-edge';
const OPTIONS = 4;

export function make(atlas, fog, seed, opts = {}) {
  const rng = rngOf(`${type}:${seed}`);
  const ix = indexAtlas(atlas);
  const open = list(atlas.edges).filter((e) => met(fog, e.from) && met(fog, e.to) && (opts.zoom === undefined || e.zoom === opts.zoom));
  const asked = opts.edge !== undefined ? open.filter((e) => e.id === opts.edge) : open;
  if (asked.length === 0) return null;
  const todo = asked.filter((e) => fog.edges?.get(e.id)?.produced !== true);
  const e = rng.pick(todo.length > 0 ? todo : asked);
  const types = [...new Set(list(atlas.edges).map((x) => x.type))].filter((t) => t !== e.type);
  const typeOptions = rng.shuffle([e.type, ...rng.shuffle(types).slice(0, OPTIONS - 1)]);
  let phraseOptions = null;
  if (e.phraseFrom === 'lesson') {
    const others = new Map(list(atlas.edges).filter((x) => x.phrase.en !== e.phrase.en).map((x) => [x.phrase.en, x.phrase]));
    phraseOptions = rng.shuffle([e.phrase, ...rng.shuffle([...others.values()]).slice(0, OPTIONS - 1)]);
  }
  return {
    type, edge: e.id, lesson: e.lesson, zoom: e.zoom, ends: rng.shuffle([e.from, e.to]),
    titles: Object.fromEntries([e.from, e.to].map((id) => [id, ix.node(id).title])), typeOptions, phraseOptions,
    directed: !SYMMETRIC.includes(e.type),
    key: { from: e.from, to: e.to, type: e.type, phrase: e.phrase, target: e.target },
  };
}

export function score(task, answer) {
  const a = answer ?? {};
  const parts = {
    direction: task.directed ? a.from === task.key.from : a.from === task.key.from || a.from === task.key.to,
    type: a.type === task.key.type,
  };
  if (task.phraseOptions !== null) parts.phrase = task.phraseOptions[a.phrase]?.en === task.key.phrase.en;
  const outcome = outcomeOf(Object.values(parts));
  return { outcome, parts, events: [attempt(type, task.lesson, task.key.target, outcome)] };
}
