/**
 * A demonstration ledger: what a learner's record could look like after two sittings, so the fog can be
 * seen before any lesson writes to the real one. Pure and seeded by the map alone. Every event's session
 * starts with "demo", and the page marks the map as showing demonstration data while it is loaded.
 *
 * The first unit's first question is well known (so every map task can be asked of it), its second
 * question half known, and the second unit barely opened.
 */
import { DAY_MS } from '../core/learn/index.js';

const WELL = ['secure', 'shown', 'shown', 'lapsed', 'met', 'secure', 'shown', 'met'];
const HALF = ['met', 'sighted', 'shown', 'unknown', 'met', 'sighted'];
const LITTLE = ['sighted', 'unknown', 'met', 'unknown', 'unknown', 'sighted', 'unknown', 'shown'];

/** The events that bring one target to a state, as [day, order, partial event]. */
function eventsFor(target, lesson, state) {
  if (state === 'unknown') return [];
  const base = { lesson, target };
  const attempt = (session, template, type, outcome) => ({ ...base, session, facet: type === 'predict' ? 'predict' : 'construct', type: 'attempt', item: { type, template }, outcome, hints: 0 });
  const out = [[0, 0, { ...base, session: 'demo-1', facet: 'recall', type: 'sighted' }]];
  if (state === 'sighted') return out;
  out.push([0, 1, { ...base, session: 'demo-1', facet: 'recall', type: 'shown' }]);
  if (state === 'met') return out;
  // A typed answer: a choice answered right would earn no credit (js/core/learn/credit.js).
  out.push([0, 2, attempt('demo-1', 'demo.cloze', 'cloze', 'right')]);
  if (state === 'shown') return out;
  if (state === 'lapsed') return [...out, [2, 3, attempt('demo-2', 'demo.order', 'order', 'wrong')]];
  return [...out, [2, 3, attempt('demo-2', 'demo.order', 'order', 'right')]];
}

/**
 * @param {object} atlas mu-atlas/1
 * @param {number} now the clock; the first sitting is three days before it, the second one day before
 * @returns {object[]} mu-ledger/1 events, in order
 */
export function demoLedger(atlas, now) {
  const lessons = atlas.lessons.map((l) => l.id);
  const firstQuestion = new Map(lessons.map((l) => [l, atlas.nodes.find((n) => n.kind === 'question' && n.lesson === l)?.id]));
  const reasoning = atlas.nodes.filter((n) => n.zoom === 'lesson');
  const stateOfNode = new Map();
  const counters = new Map();
  const next = (key, cycle) => { const i = counters.get(key) ?? 0; counters.set(key, i + 1); return cycle[i % cycle.length]; };
  for (const n of reasoning) {
    const first = lessons.indexOf(n.lesson) === 0;
    const cycle = !first ? LITTLE : n.parent === firstQuestion.get(n.lesson) ? WELL : HALF;
    stateOfNode.set(n.id, next(`${n.parent}`, cycle));
  }
  const rows = [];
  const seen = new Set();
  const add = (lesson, target, state) => {
    const key = `${lesson}|${target.kind}:${target.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(...eventsFor({ kind: target.kind, id: target.id }, lesson, state));
  };
  for (const n of reasoning) add(n.lesson, n.target, stateOfNode.get(n.id));
  // A concept is as known as the card that carries it; a part as the card that brings it in.
  for (const n of atlas.nodes) {
    if (n.zoom === 'lesson' || !n.target) continue;
    add(n.lesson, n.target, stateOfNode.get(`${n.opens.lesson}/${n.opens.node}`) ?? 'unknown');
  }
  // An edge is produced only where both its ends are well known; elsewhere it has been shown or only seen.
  const rank = { unknown: 0, sighted: 1, met: 2, lapsed: 3, shown: 3, secure: 4 };
  const ends = (e) => [e.from, e.to].map((id) => {
    const n = atlas.nodes.find((x) => x.id === id);
    return rank[stateOfNode.get(n.zoom === 'lesson' ? n.id : `${n.opens.lesson}/${n.opens.node}`) ?? 'unknown'];
  });
  for (const e of atlas.edges) {
    if (e.zoom === 'chapter' || e.zoom === 'part') continue;
    const least = Math.min(...ends(e));
    add(e.lesson, e.target, least >= 3 ? next(`edge|${e.lesson}`, ['shown', 'met']) : least >= 2 ? 'met' : least >= 1 ? 'sighted' : 'unknown');
  }
  const start = now - 3 * DAY_MS;
  return rows
    .map(([day, order, e], i) => ({ day, order, i, e }))
    .sort((a, b) => a.day - b.day || a.order - b.order || a.i - b.i)
    .map(({ day, e }, i) => ({ seq: i + 1, at: start + day * DAY_MS + i * 1000, ...e }));
}
