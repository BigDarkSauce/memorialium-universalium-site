/**
 * Map task "complete the skeleton": one question's reasoning graph with five nodes left standing. The rest
 * wait beside the map; the learner places each and draws the edges that touch them. Each placed node and
 * each drawn edge is scored as its own unit. Pure. See rebuild-edge.js for the shape every task shares.
 */
import { indexAtlas, list } from '../schema.js';
import { SYMMETRIC, attempt, met, rngOf } from './common.js';

export const type = 'complete-skeleton';
const KEPT = 5;

export function make(atlas, fog, seed, opts = {}) {
  const rng = rngOf(`${type}:${seed}`);
  const ix = indexAtlas(atlas);
  const able = list(atlas.nodes).filter((q) => q.kind === 'question' && (opts.question === undefined || q.id === opts.question))
    .filter((q) => { const kids = ix.children(q.id); return kids.length > KEPT && kids.every((n) => met(fog, n.id)); });
  if (able.length === 0) return null;
  const q = rng.pick(able);
  const kids = ix.children(q.id);
  const inside = new Set(kids.map((n) => n.id));
  const edges = list(atlas.edges).filter((e) => inside.has(e.from) && inside.has(e.to));
  const degree = (id) => edges.filter((e) => e.from === id || e.to === id).length;
  const ranked = kids.map((n, i) => ({ n, i, d: degree(n.id) })).sort((a, b) => b.d - a.d || a.i - b.i);
  const kept = ranked.slice(0, KEPT).map((x) => x.n.id);
  const parkedNodes = rng.shuffle(ranked.slice(KEPT).map((x) => x.n));
  const slots = rng.shuffle(parkedNodes).map((n, i) => ({ id: `s${i}`, x: n.x, y: n.y, w: n.w, h: n.h }));
  const slotOf = (n) => slots.find((s) => s.x === n.x && s.y === n.y).id;
  const hidden = edges.filter((e) => !kept.includes(e.from) || !kept.includes(e.to));
  return {
    type, question: q.id, lesson: q.lesson, zoom: 'lesson', kept, parked: parkedNodes.map((n) => n.id),
    titles: Object.fromEntries(kids.map((n) => [n.id, n.title])), slots,
    shown: edges.filter((e) => !hidden.includes(e)).map((e) => e.id),
    shownPairs: edges.filter((e) => !hidden.includes(e)).map((e) => `${e.from}>${e.to}`),
    key: {
      places: parkedNodes.map((n) => ({ node: n.id, slot: slotOf(n), target: n.target })),
      links: hidden.map((e) => ({ edge: e.id, from: e.from, to: e.to, type: e.type, either: SYMMETRIC.includes(e.type), target: e.target })),
    },
  };
}

export function score(task, answer) {
  const places = answer?.places ?? {};
  const drawn = [...new Set(list(answer?.links).filter((l) => Array.isArray(l) && l.length === 2).map(([from, to]) => `${from}>${to}`))];
  const placed = task.key.places.map((p) => ({ ...p, ok: Object.hasOwn(places, p.node) && places[p.node] === p.slot }));
  // A link of a relation that reads the same both ways counts drawn either way round.
  const matches = (l, d) => d === `${l.from}>${l.to}` || (l.either && d === `${l.to}>${l.from}`);
  const linked = task.key.links.map((l) => ({ ...l, ok: drawn.some((d) => matches(l, d)) }));
  // A drawn link that is no hidden edge and none of the shown ones is an extra: it costs (precision).
  const shownPairs = new Set(list(task.shownPairs));
  const extras = drawn.filter((d) => !task.key.links.some((l) => matches(l, d)) && !shownPairs.has(d)).length;
  const flags = [...placed, ...linked].map((x) => x.ok);
  const share = flags.filter(Boolean).length / (flags.length + extras);
  const outcome = share === 1 ? 'right' : share >= 0.5 ? 'partial' : 'wrong';
  const word = (ok) => (ok ? 'right' : 'wrong');
  // A right link among extras earns no credit: drawing every pair must not pass for knowing them.
  const linkWord = (ok) => (ok && extras > 0 ? 'partial' : word(ok));
  return {
    outcome,
    parts: { placed: placed.filter((p) => p.ok).length, places: placed.length, linked: linked.filter((l) => l.ok).length, links: linked.length, extras },
    events: [
      ...placed.map((p) => attempt(type, task.lesson, p.target, word(p.ok))),
      ...linked.map((l) => attempt(type, task.lesson, l.target, linkWord(l.ok))),
    ],
  };
}
