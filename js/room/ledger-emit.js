// What the lesson room writes to the learner's ledger (plan 3.11, mu-ledger/1). Pure: two states of the
// reasoning graph go in, the events that the step between them is evidence of come out, without seq, time
// or session (the store gives those). The room adds nothing of its own to them.
//
//   a node is revealed      sighted, then shown, for the node, its claim and each relation it establishes
//   an answer is committed  one attempt on the node's claim (right or wrong)
//   a wrong try at own work one attempt (wrong)
//   the answer is shown     one reveal, and no attempt: a shown answer is not the learner's
//   a hint is taken         one hint (hintEvent)
//
// Which relations a node establishes is the atlas's own reading of the lesson (js/core/atlas `draftAtlas`),
// so the map and the room cannot disagree about it.
import { draftAtlas } from '../core/atlas/index.js';
import { targetKey } from '../core/learn/index.js';
import { CHOICE_SUFFIX } from '../core/learn/credit.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const PRESENT_FACET = 'recall';
// The learner's act at a node, as an item type of the learning core and the facet it is evidence of.
const ACT_ITEM = Object.freeze({
  predict: { type: 'predict', facet: 'predict' },
  rebuild: { type: 'order', facet: 'procedure' },
  derive: { type: 'transfer', facet: 'quantitative' },
  transfer: { type: 'transfer', facet: 'transfer' },
});

/**
 * For every node of the reasoning graph, what revealing it presents: itself, its claim, the relations it establishes.
 * @param {object} lesson a mu-lesson/2 lesson
 * @returns {Map<string, { kind: 'node'|'relation'|'claim', id: string }[]>}
 */
export function targetsOf(lesson) {
  const claims = new Set(list(lesson.know?.nodes).map((k) => k.id));
  const out = new Map();
  for (const n of list(lesson.reason?.nodes)) {
    const targets = [{ kind: 'node', id: n.id }];
    if (claims.has(n.claim)) targets.push({ kind: 'claim', id: n.claim });
    out.set(n.id, targets);
  }
  const seen = new Set();
  for (const e of draftAtlas([lesson]).edges) {
    const by = e.establishedBy?.node;
    if (!out.has(by) || e.target?.kind !== 'relation' || seen.has(e.target.id)) continue;
    seen.add(e.target.id);
    out.get(by).push({ kind: 'relation', id: e.target.id });
  }
  return out;
}

/** `has(type, target)` over the events this lesson already has in the ledger. */
export function knownOf(events, lessonId) {
  const keyOf = (target) => targetKey({ kind: target.kind, id: target.id, lesson: lessonId });
  const keys = new Set(list(events).filter((e) => e.lesson === lessonId).map((e) => `${e.type}|${keyOf(e.target)}`));
  return (type, target) => keys.has(`${type}|${keyOf(target)}`);
}

/** The target, facet and item of the learner's act at a node; null for a node that asks nothing. */
export function attemptMeta(lesson, node) {
  if (!isObj(node?.act)) return null;
  const kind = ACT_ITEM[node.act.type ?? 'predict'];
  if (!kind) return null;
  const claimed = list(lesson.know?.nodes).some((k) => k.id === node.claim);
  // A transfer answered by picking a case is the choice form of its type: it earns no credit (core/learn/credit.js).
  const picked = kind.type === 'transfer' && Array.isArray(node.act.choices) && node.act.choices.length > 0;
  return {
    target: claimed ? { kind: 'claim', id: node.claim } : { kind: 'node', id: node.id },
    facet: kind.facet,
    item: { type: kind.type, template: picked ? `${kind.type}${CHOICE_SUFFIX}` : kind.type },
  };
}

/** One step of the hint ladder taken at a node's own work. */
export function hintEvent(lesson, node) {
  const meta = attemptMeta(lesson, node);
  return meta ? { lesson: lesson.id, target: meta.target, facet: meta.facet, type: 'hint' } : null;
}

function presented(lesson, map, nodeId, has) {
  const out = [];
  for (const target of map.get(nodeId) ?? []) {
    for (const type of ['sighted', 'shown']) {
      if (!has(type, target)) out.push({ lesson: lesson.id, target, facet: PRESENT_FACET, type });
    }
  }
  return out;
}

/** What happened to one answer between two states: null, 'reveal', 'right' or 'wrong'. */
function answerStep(before, after) {
  if (!isObj(after)) return null;
  if (after.shown === true) return before?.shown === true ? null : 'reveal';
  if (after.committed === true && before?.committed !== true) return after.correct === true ? 'right' : 'wrong';
  if ((after.attempts ?? 0) > (before?.attempts ?? 0)) return 'wrong';
  return null;
}

function answered(lesson, prev, next, ctx) {
  const nodes = new Map(list(lesson.reason?.nodes).map((n) => [n.id, n]));
  const changes = [];
  for (const [qid, q] of Object.entries(next.questions ?? {})) {
    const was = prev.questions?.[qid];
    // An answer counts only where the node was already on the page before the step: an answer that arrives
    // with a whole other state (a saved branch opened, a file restored) was not given now.
    for (const [nodeId, after] of Object.entries(q.answers ?? {})) {
      const step = answerStep(was?.answers?.[nodeId], after);
      if (step && list(was?.revealed).includes(nodeId)) changes.push({ nodeId, step });
    }
  }
  if (changes.length !== 1) return [];
  const { nodeId, step } = changes[0];
  const meta = attemptMeta(lesson, nodes.get(nodeId));
  if (!meta) return [];
  const base = { lesson: lesson.id, target: meta.target, facet: meta.facet };
  if (step === 'reveal') return [{ ...base, type: 'reveal' }];
  const confidence = ctx.confidence?.(nodeId);
  const ms = ctx.ms?.(nodeId);
  return [{
    ...base, type: 'attempt', item: meta.item, outcome: step,
    ...([1, 2, 3].includes(confidence) ? { confidence } : {}),
    hints: Math.min(5, Math.max(0, Math.trunc(ctx.hints?.(nodeId) ?? 0))),
    ...(Number.isFinite(ms) && ms >= 0 ? { ms: Math.round(ms) } : {}),
  }];
}

/**
 * The events the step from `prev` to `next` is evidence of, in the order they are to be appended.
 * @param {object} lesson @param {Map} map `targetsOf(lesson)`
 * @param {object} prev @param {object} next states of the reasoning graph (js/core/reason)
 * @param {{ has: (type: string, target: object) => boolean, confidence?: (node: string) => number|undefined,
 *           hints?: (node: string) => number, ms?: (node: string) => number|undefined }} ctx
 * @returns {object[]} events without seq, at and session
 */
export function eventsBetween(lesson, map, prev, next, ctx) {
  if (prev === next || !isObj(prev) || !isObj(next)) return [];
  const out = [];
  let shrank = false;
  for (const [qid, q] of Object.entries(next.questions ?? {})) {
    const before = new Set(list(prev.questions?.[qid]?.revealed));
    const now = new Set(list(q.revealed));
    if ([...before].some((id) => !now.has(id))) shrank = true;
    for (const id of list(q.revealed)) if (!before.has(id)) out.push(...presented(lesson, map, id, ctx.has));
  }
  return shrank ? out : [...out, ...answered(lesson, prev, next, ctx)];
}
