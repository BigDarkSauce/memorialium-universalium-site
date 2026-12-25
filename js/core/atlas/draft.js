/**
 * From lessons to the map's nodes and edges, before any position is given. Pure.
 *
 * Nothing is invented here: every node is a thing the lesson names, every edge a relation it states or an
 * order it fixes. An edge no claim states carries provenance SYNTHESIS.
 */
import {
  AtlasError, LANGS, MAX_PHRASE_WORDS, SIZES, SYNTHESIS, TYPE_PHRASE, isLocalId, isObj, list, own, wordsIn,
} from './schema.js';
import { courseOf } from './course.js';

const text = (v) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined);

/** A title in both languages: the first string key that exists, else the fallback, else the id. */
function titleOf(lesson, keys, fallback, id) {
  const out = {};
  for (const lang of LANGS) {
    const strings = own(lesson.strings, lang);
    const hit = keys.map((k) => text(own(strings, k))).find(Boolean);
    out[lang] = hit ?? text(fallback) ?? out.en ?? id;
  }
  return out;
}

function phraseOf(type, phrase) {
  const fromLesson = text(phrase);
  const byType = own(TYPE_PHRASE, type) ?? { en: String(type), ru: String(type) };
  if (fromLesson !== undefined && wordsIn(fromLesson) <= MAX_PHRASE_WORDS) {
    return { phrase: { en: fromLesson, ru: byType.ru }, phraseFrom: 'lesson' };
  }
  return { phrase: { en: byType.en, ru: byType.ru }, phraseFrom: 'type' };
}

/** The parts of the lesson's one model: a mechanism's places and machines, or a figure lesson's layers. */
function partsOf(lesson) {
  const mech = lesson.mech;
  if (isObj(mech)) {
    const of = (kind, items) => list(items).map((p) => ({ id: p.id, kind, name: p.name }));
    const parts = [...of('compartment', mech.compartments), ...of('barrier', mech.barriers), ...of('entity', mech.entities)];
    const links = [
      ...list(mech.entities).filter((e) => e.at !== undefined).map((e) => ({ id: `at.${e.id}`, from: e.id, to: e.at, type: 'located-in' })),
      ...list(mech.connections).map((c) => ({ id: `link.${c.id}`, from: c.from, to: c.to, type: 'mechanism-step' })),
    ];
    return { parts, links };
  }
  const layers = list(lesson.layers);
  return {
    parts: layers.map((l) => ({ id: l.id, kind: 'layer' })),
    links: layers.filter((l) => l.in !== undefined).map((l) => ({ id: `in.${l.id}`, from: l.in, to: l.id, type: 'prerequisite' })),
  };
}

function lessonDraft(lesson) {
  const L = lesson.id;
  const at = (id) => `${L}/${id}`;
  const questions = list(lesson.reason?.questions);
  const rnodes = list(lesson.reason?.nodes);
  const first = questions[0]?.id ?? null;
  const open = (node) => ({ lesson: L, question: node?.question ?? first, node: node?.id ?? null });
  const byClaim = (claim) => rnodes.find((n) => n.claim === claim);
  const introducing = (part) => rnodes.find((n) => list(n.introduces).includes(part));
  const size = (zoom) => ({ w: SIZES[zoom].w, h: SIZES[zoom].h });
  const node = (zoom, ref, kind, title, parent, target, opens) => ({
    id: ref === null ? L : at(ref), zoom, kind, title, lesson: L, parent, ref: ref ?? L, target, ...size(zoom), still: null, opens,
  });

  const nodes = [node('chapter', null, 'unit', titleOf(lesson, ['title'], undefined, L), null, null, open(undefined))];
  for (const q of questions) {
    nodes.push(node('chapter', q.id, 'question', titleOf(lesson, [`${q.id}.label`, `${q.id}.hook`], undefined, q.id), L, null,
      { lesson: L, question: q.id, node: null }));
  }
  const course = courseOf(lesson);
  const said = (k) => titleOf(lesson, [`claim.${k.id}`, `name.${k.mech}`], k.name, k.id);
  const detail = (k) => ({ ref: k.id, kind: k.type, title: said(k), target: { kind: 'claim', id: k.id } });
  for (const { k, card, opens } of course.concepts) {
    const title = card ? titleOf(lesson, [`${card.id}.title`], k.name, k.id) : said(k);
    nodes.push({
      ...node('course', k.id, k.type, title, L, { kind: 'claim', id: k.id }, open(opens)),
      claim: said(k), details: list(course.details.get(k.id)).map(detail),
    });
  }
  const knowOf = (id) => list(lesson.know?.nodes).find((k) => k.id === id);
  for (const n of rnodes) {
    const k = knowOf(n.claim);
    nodes.push({
      ...node('lesson', n.id, n.kind, titleOf(lesson, [`${n.id}.title`], undefined, n.id), at(n.question), { kind: 'node', id: n.id }, open(n)),
      ...(k ? { claim: said(k) } : {}),
    });
  }
  const { parts, links } = partsOf(lesson);
  const entityFor = (part) => list(lesson.know?.nodes).find((k) => k.mech === part && k.type === 'entity');
  for (const p of parts) {
    const reasoned = introducing(p.id);
    const known = entityFor(p.id);
    const target = reasoned ? { kind: 'node', id: reasoned.id } : known ? { kind: 'claim', id: known.id } : null;
    nodes.push(node('part', p.id, p.kind, titleOf(lesson, [`layer.${p.id}`, `name.${p.id}`], p.name, p.id), L, target, open(reasoned)));
  }

  const edge = (zoom, ref, from, to, type, more) => ({
    id: at(ref), zoom, from: at(from), to: at(to), type, ...phraseOf(type, more.phrase), quote: more.quote ?? null,
    anchor: more.anchor ?? null, provenance: more.provenance ?? SYNTHESIS, lesson: L, ref,
    target: { kind: 'relation', id: ref }, establishedBy: more.by ? { lesson: L, node: more.by } : null,
  });
  const edges = [];
  const isConcept = (id) => course.concepts.some((c) => c.k.id === id);
  const apart = [];
  for (const r of list(lesson.know?.relations)) {
    // A relation between two things no card leads to is kept with the unit, as a sentence, and is no edge.
    const known = (id) => list(lesson.know?.nodes).some((k) => k.id === id);
    if (known(r.from) && known(r.to) && (!isConcept(r.from) || !isConcept(r.to))) { apart.push({ ref: r.id, from: r.from, to: r.to, type: r.type, ...phraseOf(r.type, r.phrase) }); continue; }
    const by = byClaim(r.to) ?? byClaim(r.from);
    edges.push(edge('course', r.id, r.from, r.to, r.type, { phrase: r.phrase, quote: text(r.quote), anchor: r.anchor, provenance: r.provenance, by: by?.id }));
  }
  for (const d of course.derived) {
    edges.push({ ...edge('course', d.ref, d.from, d.to, d.type, { by: d.by }), target: { kind: 'relation', id: d.relation }, derivedFrom: 'reason' });
  }
  for (const e of list(lesson.reason?.edges)) edges.push(edge('lesson', `e.${e.from}.${e.to}`, e.from, e.to, e.type, { by: e.to }));
  for (const q of questions) {
    for (const before of list(q.after)) edges.push(edge('chapter', `after.${before}.${q.id}`, before, q.id, 'prerequisite', {}));
  }
  for (const l of links) edges.push(edge('part', l.id, l.from, l.to, l.type, { by: introducing(l.to)?.id }));
  return { nodes, edges, loose: course.loose.map(detail), apart };
}

function checkLesson(lesson, seen) {
  if (!isObj(lesson) || !isLocalId(lesson.id)) throw new AtlasError('atlas-lesson', 'a lesson needs an id of letters, digits, dot, dash or underscore');
  if (seen.has(lesson.id)) throw new AtlasError('atlas-lesson-twice', `the lesson "${lesson.id}" is given twice`);
  seen.add(lesson.id);
}

/**
 * @param {object[]} lessons mu-lesson/2 lessons, in course order
 * @returns {{ lessons: object[], nodes: object[], edges: object[] }} nodes without x and y
 */
export function draftAtlas(lessons) {
  const seen = new Set();
  const out = { lessons: [], nodes: [], edges: [] };
  for (const lesson of list(lessons)) {
    checkLesson(lesson, seen);
    const { nodes, edges, loose, apart } = lessonDraft(lesson);
    const ids = new Set();
    for (const n of nodes) {
      if (ids.has(n.id)) throw new AtlasError('atlas-id-twice', `"${n.ref}" names two things in the lesson "${lesson.id}"`);
      ids.add(n.id);
    }
    const kept = edges.filter((e) => ids.has(e.from) && ids.has(e.to));
    out.lessons.push({ id: lesson.id, title: nodes[0].title, source: { name: lesson.source?.name ?? null, hash: lesson.source?.hash ?? null }, details: loose, apart });
    out.nodes.push(...nodes);
    out.edges.push(...kept);
    out.dropped = [...(out.dropped ?? []), ...edges.filter((e) => !kept.includes(e)).map((e) => e.id)];
  }
  return out;
}
