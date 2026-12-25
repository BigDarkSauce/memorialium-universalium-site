/** What is wrong with an atlas, as a list of faults. An empty list means it may be shown. Pure. */
import { FORMAT, LANGS, MAX_PHRASE_WORDS, ZOOMS, isObj, list, overlaps, own, wordsIn } from './schema.js';

const fault = (code, id, message) => ({ code, id, message });
const finite = (...v) => v.every((x) => Number.isFinite(x));

function nodeFaults(n, ids, lessonIds) {
  const out = [];
  if (!ZOOMS.includes(n.zoom)) out.push(fault('atlas-zoom', n.id, `"${n.id}" is at no known zoom`));
  if (!finite(n.x, n.y, n.w, n.h) || n.w <= 0 || n.h <= 0) out.push(fault('atlas-box', n.id, `"${n.id}" has no place or size`));
  if (n.parent !== null && !ids.has(n.parent)) out.push(fault('atlas-parent', n.id, `"${n.id}" names a parent that is not on the map`));
  for (const lang of LANGS) {
    if (typeof own(n.title, lang) !== 'string' || n.title[lang].trim() === '') out.push(fault('atlas-title', n.id, `"${n.id}" has no ${lang} title`));
  }
  if (!isObj(n.opens) || !lessonIds.has(n.opens.lesson)) out.push(fault('atlas-no-way-in', n.id, `"${n.id}" has no lesson to open`));
  return out;
}

function edgeFaults(e, byId) {
  const out = [];
  const from = byId.get(e.from);
  const to = byId.get(e.to);
  if (!from || !to) return [fault('atlas-dangling', e.id, `the edge "${e.id}" ends at something that is not on the map`)];
  if (from.zoom !== e.zoom || to.zoom !== e.zoom) out.push(fault('atlas-edge-zoom', e.id, `the edge "${e.id}" joins nodes of another zoom`));
  for (const lang of LANGS) {
    const n = wordsIn(own(e.phrase, lang));
    if (n === 0 || n > MAX_PHRASE_WORDS) out.push(fault('atlas-phrase', e.id, `the ${lang} phrase of "${e.id}" has ${n} words; 1 to ${MAX_PHRASE_WORDS} are allowed`));
  }
  return out;
}

function overlapFaults(nodes) {
  const out = [];
  for (const zoom of ZOOMS) {
    const at = nodes.filter((n) => n.zoom === zoom && finite(n.x, n.y, n.w, n.h)).sort((a, b) => a.x - b.x);
    for (let i = 0; i < at.length; i += 1) {
      for (let j = i + 1; j < at.length && at[j].x < at[i].x + at[i].w; j += 1) {
        if (overlaps(at[i], at[j])) out.push(fault('atlas-overlap', at[i].id, `"${at[i].id}" and "${at[j].id}" overlap at the ${zoom} zoom`));
      }
    }
  }
  return out;
}

/** A chain of "comes before" that returns to its start. */
function cycleFaults(edges) {
  const next = new Map();
  for (const e of edges) if (e.type === 'prerequisite') (next.get(e.from) ?? next.set(e.from, []).get(e.from)).push(e.to);
  const state = new Map();
  const out = [];
  const visit = (id) => {
    state.set(id, 1);
    for (const to of next.get(id) ?? []) {
      if (state.get(to) === 1) out.push(fault('atlas-cycle', to, `"${to}" comes before itself through a chain of prerequisites`));
      else if (!state.has(to)) visit(to);
    }
    state.set(id, 2);
  };
  for (const id of next.keys()) if (!state.has(id)) visit(id);
  return out;
}

/** Each map node against the lesson it names: the thing must exist there, with the same kind. */
function lessonFaults(nodes, lessons) {
  const out = [];
  const byId = new Map(list(lessons).map((l) => [l.id, l]));
  for (const n of nodes) {
    const l = byId.get(n.lesson);
    if (!l) { out.push(fault('atlas-lesson-missing', n.id, `"${n.id}" names the lesson "${n.lesson}", which was not given`)); continue; }
    const kinds = n.zoom === 'course' ? list(l.know?.nodes).filter((k) => k.id === n.ref).map((k) => k.type)
      : n.zoom === 'lesson' ? list(l.reason?.nodes).filter((r) => r.id === n.ref).map((r) => r.kind)
        : n.kind === 'question' ? list(l.reason?.questions).filter((q) => q.id === n.ref).map(() => 'question') : null;
    if (kinds === null) continue;
    if (kinds.length === 0) out.push(fault('atlas-ref-missing', n.id, `the lesson "${n.lesson}" has no "${n.ref}"`));
    else if (kinds[0] !== n.kind) out.push(fault('atlas-kind', n.id, `"${n.id}" is a ${n.kind} on the map and a ${kinds[0]} in its lesson`));
  }
  return out;
}

/**
 * @param {object} atlas
 * @param {object[]|null} [lessons] when given, every node is also checked against its lesson
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateAtlas(atlas, lessons = null) {
  if (!isObj(atlas) || atlas.format !== FORMAT) return [fault('atlas-format', '', `an atlas has the format "${FORMAT}"`)];
  const nodes = list(atlas.nodes).filter(isObj);
  const edges = list(atlas.edges).filter(isObj);
  const out = [];
  const byId = new Map();
  for (const n of nodes) {
    if (byId.has(n.id)) out.push(fault('atlas-id-twice', n.id, `two nodes have the id "${n.id}"`));
    byId.set(n.id, n);
  }
  const edgeIds = new Set();
  for (const e of edges) {
    if (edgeIds.has(e.id)) out.push(fault('atlas-id-twice', e.id, `two edges have the id "${e.id}"`));
    edgeIds.add(e.id);
  }
  const ids = new Set(byId.keys());
  const lessonIds = new Set(list(atlas.lessons).map((l) => l.id));
  for (const n of nodes) out.push(...nodeFaults(n, ids, lessonIds));
  for (const n of nodes) {
    if (!Array.isArray(own(own(atlas.grid, n.zoom), n.id))) out.push(fault('atlas-grid', n.id, `"${n.id}" has no row and column for the arrow keys`));
  }
  for (const e of edges) out.push(...edgeFaults(e, byId));
  out.push(...overlapFaults(nodes), ...cycleFaults(edges));
  if (lessons !== null) out.push(...lessonFaults(nodes, lessons));
  return out;
}
