// The concept-map instrument: mu-carto/1.
//
// A document becomes a set of questions. Each question has a central question, categories that
// branch off it, and under every category the sub-nodes that make the category mean something:
// mechanisms, functions, structures, effects and further questions, joined by named relations.
//
// The instrument is data only. It carries no coordinates and no markup: the plate lays it out and
// draws it. Pure here: no DOM, no clock, no randomness.

export const CARTO_FORMAT = 'mu-carto/1';

/** The kinds of relation a sub-node may be joined by. */
export const RELATIONS = Object.freeze(['mechanism', 'effect', 'function', 'structure', 'question']);

/** The kinds of sub-node a category may hold. */
export const SUBNODE_KINDS = Object.freeze(['mechanism', 'function', 'structure', 'effect', 'question']);

/**
 * @typedef {object} CartoSubnode
 * @property {string} id
 * @property {string} title
 * @property {string} [note]
 * @property {string} [kind] one of SUBNODE_KINDS
 * @property {string} [glyph] a glyph name from the kit
 * @property {string} [source] where the claim comes from: "document" | "author"
 */

/**
 * @typedef {object} CartoLink
 * @property {string} from sub-node id
 * @property {string} to sub-node id
 * @property {string} [label]
 * @property {string} [kind] one of RELATIONS
 */

/**
 * @typedef {object} CartoCategory
 * @property {string} id
 * @property {string} title
 * @property {string} [summary]
 * @property {string} [glyph]
 * @property {string} [tone] a pigment role: a | b | c | d | e
 * @property {CartoSubnode[]} subnodes
 * @property {CartoLink[]} links
 */

/**
 * @typedef {object} CartoQuestion
 * @property {string} id
 * @property {string} title the short name on the window in the top strip
 * @property {string} question the central question on the plate
 * @property {string} [glyph]
 * @property {CartoCategory[]} categories
 * @property {string} [locs] where in the document this question sits
 */

/**
 * @typedef {object} CartoMap
 * @property {string} format
 * @property {string} id
 * @property {string} title
 * @property {object} [source] { name, kind, count, author }
 * @property {CartoQuestion[]} questions
 */

/**
 * An empty map, with the fields the plate expects.
 * @param {Partial<CartoMap>} [over]
 * @returns {CartoMap}
 */
export function emptyMap(over = {}) {
  return { format: CARTO_FORMAT, id: 'untitled', title: 'Untitled', source: {}, questions: [], ...over };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * Check a map before it is drawn. The reader should never meet a map whose questions have no
 * categories or whose links point at nothing.
 * @param {CartoMap} map
 * @returns {{ ok: boolean, faults: { path: string, code: string, message: string }[] }}
 */
export function checkMap(map) {
  const faults = [];
  const at = (path, code, message) => faults.push({ path, code, message });
  if (!isObj(map)) {
    at('', 'map-shape', 'A map must be an object');
    return { ok: false, faults };
  }
  if (map.format !== CARTO_FORMAT) at('format', 'map-format', `A map must say "${CARTO_FORMAT}"`);
  if (!str(map.id)) at('id', 'map-id', 'A map needs an id');
  if (!str(map.title)) at('title', 'map-title', 'A map needs a title');
  if (!Array.isArray(map.questions) || map.questions.length === 0) at('questions', 'map-questions', 'A map needs at least one question');
  const qids = new Set();
  (map.questions ?? []).forEach((q, qi) => {
    const p = `questions[${qi}]`;
    if (!isObj(q)) { at(p, 'question-shape', 'A question must be an object'); return; }
    if (!str(q.id)) at(`${p}.id`, 'question-id', 'A question needs an id');
    if (qids.has(q.id)) at(`${p}.id`, 'question-dup', `Two questions share the id "${q.id}"`);
    qids.add(q.id);
    if (!str(q.title)) at(`${p}.title`, 'question-title', 'A question needs a title for its window');
    if (!str(q.question)) at(`${p}.question`, 'question-text', 'A question needs the central question it asks');
    if (!Array.isArray(q.categories) || q.categories.length === 0) at(`${p}.categories`, 'question-categories', 'A question needs at least one category');
    const cids = new Set();
    (q.categories ?? []).forEach((c, ci) => {
      const cp = `${p}.categories[${ci}]`;
      if (!isObj(c)) { at(cp, 'category-shape', 'A category must be an object'); return; }
      if (!str(c.id)) at(`${cp}.id`, 'category-id', 'A category needs an id');
      if (cids.has(c.id)) at(`${cp}.id`, 'category-dup', `Two categories share the id "${c.id}"`);
      cids.add(c.id);
      if (!str(c.title)) at(`${cp}.title`, 'category-title', 'A category needs a title');
      const sids = new Set();
      (c.subnodes ?? []).forEach((s, si) => {
        const sp = `${cp}.subnodes[${si}]`;
        if (!isObj(s)) { at(sp, 'subnode-shape', 'A sub-node must be an object'); return; }
        if (!str(s.id)) at(`${sp}.id`, 'subnode-id', 'A sub-node needs an id');
        if (sids.has(s.id)) at(`${sp}.id`, 'subnode-dup', `Two sub-nodes share the id "${s.id}"`);
        sids.add(s.id);
        if (!str(s.title)) at(`${sp}.title`, 'subnode-title', 'A sub-node needs a title');
        if (s.kind && !SUBNODE_KINDS.includes(s.kind)) at(`${sp}.kind`, 'subnode-kind', `Unknown sub-node kind "${s.kind}"`);
      });
      (c.links ?? []).forEach((l, li) => {
        const lp = `${cp}.links[${li}]`;
        if (!isObj(l)) { at(lp, 'link-shape', 'A link must be an object'); return; }
        if (!sids.has(l.from)) at(`${lp}.from`, 'link-from', `The link starts at "${l.from}", which is not a sub-node of this category`);
        if (!sids.has(l.to)) at(`${lp}.to`, 'link-to', `The link ends at "${l.to}", which is not a sub-node of this category`);
        if (l.kind && !RELATIONS.includes(l.kind)) at(`${lp}.kind`, 'link-kind', `Unknown relation "${l.kind}"`);
      });
    });
  });
  return { ok: faults.length === 0, faults };
}

/**
 * The question with this id, or the first one.
 * @param {CartoMap} map
 * @param {string} id
 * @returns {CartoQuestion|null}
 */
export function questionOf(map, id) {
  const list = map?.questions ?? [];
  return list.find((q) => q.id === id) ?? list[0] ?? null;
}

/**
 * The category with this id inside a question.
 * @param {CartoQuestion} question
 * @param {string} id
 * @returns {CartoCategory|null}
 */
export function categoryOf(question, id) {
  return (question?.categories ?? []).find((c) => c.id === id) ?? null;
}

/**
 * Every sub-node of a category, in the order they were written.
 * @param {CartoCategory} category
 * @returns {CartoSubnode[]}
 */
export function subnodesOf(category) {
  return (category?.subnodes ?? []).filter((s) => s && typeof s === 'object' && typeof s.id === 'string');
}

/**
 * The sub-nodes of one kind, in the order they were written.
 * @param {CartoCategory} category
 * @param {string} kind
 * @returns {CartoSubnode[]}
 */
export function subnodesOfKind(category, kind) {
  return subnodesOf(category).filter((s) => (s.kind ?? 'mechanism') === kind);
}
