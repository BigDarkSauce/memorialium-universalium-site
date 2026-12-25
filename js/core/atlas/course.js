/**
 * Which knowledge nodes of a lesson are concepts of the course map, and where the others hang. Pure.
 *
 * A concept is a knowledge node that a card carries or that a relation joins, and that leads to a card.
 * Every other knowledge node is a detail of the concept that uses it: the card that states it as a number,
 * the claim or relation it is a premise of, the card that brings the thing in. What nothing uses is listed
 * with its unit. Nothing is invented: two concepts are joined only by a relation of the lesson, or by an
 * edge of its reasoning graph, and that second kind is marked as the authors' own (SYNTHESIS).
 */
import { isObj, list } from './schema.js';

/** Does this value hold the text `id` anywhere inside it? */
function mentions(value, id) {
  if (typeof value === 'string') return value === id;
  if (Array.isArray(value)) return value.some((v) => mentions(v, id));
  if (isObj(value)) return Object.values(value).some((v) => mentions(v, id));
  return false;
}

/** The first card reached from a knowledge node along the lesson's relations, the node's own card first. */
function cardFor(id, byClaim, relations) {
  const seen = new Set([id]);
  const queue = [id];
  while (queue.length > 0) {
    const at = queue.shift();
    const card = byClaim(at);
    if (card) return card;
    for (const r of relations) {
      const next = r.from === at ? r.to : r.to === at ? r.from : null;
      if (next !== null && !seen.has(next)) { seen.add(next); queue.push(next); }
    }
  }
  return null;
}

/** The concept a detail hangs under, or null when nothing in the lesson uses it. */
function hostOf(k, lesson, byClaim) {
  const rnodes = list(lesson.reason?.nodes);
  const stating = rnodes.find((n) => n.claim !== k.id && mentions({ ...n, claim: undefined }, k.id));
  if (stating) return stating.claim;
  const premise = list(lesson.know?.nodes).find((o) => o.id !== k.id && list(o.premises).includes(k.id));
  if (premise) return premise.id;
  const relation = list(lesson.know?.relations).find((r) => list(r.premises).includes(k.id) || list(r.via).includes(k.id));
  if (relation) return relation.to;
  const bringing = k.mech === undefined ? undefined : rnodes.find((n) => list(n.introduces).includes(k.mech));
  return bringing ? bringing.claim : byClaim(k.id)?.claim ?? null;
}

/** Edges of the reasoning graph between two concepts that no relation of the lesson already joins. */
function derivedEdges(lesson, isConcept) {
  const claimOf = new Map(list(lesson.reason?.nodes).map((n) => [n.id, n.claim]));
  const joined = new Set(list(lesson.know?.relations).flatMap((r) => [`${r.from}>${r.to}`, `${r.to}>${r.from}`]));
  const out = [];
  for (const e of list(lesson.reason?.edges)) {
    const from = claimOf.get(e.from);
    const to = claimOf.get(e.to);
    if (from === undefined || to === undefined || from === to || !isConcept(from) || !isConcept(to)) continue;
    if (joined.has(`${from}>${to}`)) continue;
    joined.add(`${from}>${to}`).add(`${to}>${from}`);
    out.push({ ref: `via.${e.from}.${e.to}`, from, to, type: e.type, by: e.to, relation: `e.${e.from}.${e.to}` });
  }
  return out;
}

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @returns {{ concepts: { k: object, card: object|null, opens: object }[], details: Map<string, object[]>, loose: object[], derived: object[] }}
 *   `card` is the reasoning node that carries the concept; `opens` the node it opens; `details` by concept id
 */
export function courseOf(lesson) {
  const know = list(lesson.know?.nodes);
  const relations = list(lesson.know?.relations);
  const rnodes = list(lesson.reason?.nodes);
  const byClaim = (id) => rnodes.find((n) => n.claim === id);
  const inRelation = new Set(relations.flatMap((r) => [r.from, r.to]));
  const concepts = [];
  const rest = [];
  for (const k of know) {
    const card = byClaim(k.id) ?? null;
    const opens = card !== null || inRelation.has(k.id) ? cardFor(k.id, byClaim, relations) : null;
    if (opens === null) rest.push(k);
    else concepts.push({ k, card, opens });
  }
  const isConcept = (id) => concepts.some((c) => c.k.id === id);
  const details = new Map();
  const loose = [];
  for (const k of rest) {
    const host = hostOf(k, lesson, byClaim);
    if (host !== null && isConcept(host)) (details.get(host) ?? details.set(host, []).get(host)).push(k);
    else loose.push(k);
  }
  return { concepts, details, loose, derived: derivedEdges(lesson, isConcept) };
}
