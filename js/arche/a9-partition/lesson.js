/**
 * Pattern A9: the whole check of a partition-tree lesson (a mu-lesson/2 whose model is mu-part/1). Pure.
 * The core validators read the knowledge graph and the reasoning graph; this adds what only a partition
 * lesson has: the model (every split a partition, every stated number quoted, every stated rate what the
 * counts give), the nodes' references into the trees, the words on the cards (and every number on a card
 * stated by a quote of its node) and the acts.
 *
 *   validateA9Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason } from '../../core/reason/index.js';
import { checkPart, numbersIn, indexTree, FORMAT as PART } from './model.js';
import { actFaults, formOf, NUMBER_FORMS } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A9';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
/** The room's card budget in characters (tools/room-checks.mjs BUDGET), per language. */
export const CHARS = Object.freeze({ en: { title: 34, body: 180 }, ru: { title: 38, body: 200 } });

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

/** The tree a node draws: its own `shows.tree`, else the nearest one before it in its question. */
export function treeAt(lesson, nodeId) {
  const nodes = list(lesson.reason?.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return null;
  const seen = new Set();
  for (let at = node; at && !seen.has(at.id); at = nodes.find((n) => n.id === list(at.needs)[0])) {
    seen.add(at.id);
    if (typeof at.shows?.tree === 'string') return at.shows.tree;
  }
  return null;
}

function refFaults(lesson, claims) {
  const out = [];
  const trees = new Map(list(lesson.model.trees).map((t) => [t.id, indexTree(t)]));
  const rates = new Set(list(lesson.model.rates).map((r) => r.id));
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a9-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const tree = treeAt(lesson, n.id);
    const ix = trees.get(tree);
    if (!ix) { out.push(fault('a9-dangling', n.id, `node "${n.id}" draws no tree of the model`)); continue; }
    for (const id of [...list(n.shows?.nodes), ...list(n.shows?.focus)]) if (!ix.node(id)) out.push(fault('a9-dangling', n.id, `node "${n.id}" names "${id}", which is not a node of tree "${tree}"`));
    for (const id of list(n.shows?.rates)) if (!rates.has(id)) out.push(fault('a9-dangling', n.id, `node "${n.id}" names rate "${id}", which the model does not state`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a9-words', lang, `the lesson has no ${lang} words`)); continue; }
    const over = (text, kind) => String(text ?? '').length > CHARS[lang][kind];
    for (const q of list(lesson.reason.questions)) {
      const hook = s[`${q.id}.hook`]; const body = s[`${q.id}.hookBody`];
      if (typeof hook !== 'string' || words(hook) > TITLE_WORDS || over(hook, 'title')) out.push(fault('a9-words', q.id, `${lang}: the opening title of "${q.id}" is missing or over budget`));
      if (typeof body !== 'string' || words(body) > BODY_WORDS || over(body, 'body')) out.push(fault('a9-words', q.id, `${lang}: the opening text of "${q.id}" is missing or over budget`));
    }
    for (const n of list(lesson.reason.nodes)) {
      if (over(s[`${n.id}.title`], 'title') || over(s[`${n.id}.body`], 'body')) out.push(fault('a9-words', n.id, `${lang}: a card of "${n.id}" is over the room's character budget`));
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a9-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('a9-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
      const ask = NUMBER_FORMS.includes(formOf(n.act)) ? s[`${n.id}.ask`] : '';
      if (NUMBER_FORMS.includes(formOf(n.act)) && (typeof ask !== 'string' || ask.trim() === '')) out.push(fault('a9-words', n.id, `${lang}: the act of "${n.id}" asks nothing`));
      for (const num of numbersIn(`${title} ${body} ${ask ?? ''}`)) if (!stated.has(num)) out.push(fault('a9-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
    }
    for (const c of list(lesson.model.criteria)) {
      if (typeof c.label?.[lang] !== 'string') out.push(fault('a9-words', c.id, `${lang}: criterion "${c.id}" has no label`));
      for (const v of list(c.values)) if (typeof v.label?.[lang] !== 'string' || v.label[lang].trim() === '') out.push(fault('a9-words', `${c.id}/${v.id}`, `${lang}: a value of "${c.id}" has no label`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA9Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== PART
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${PART} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!isObj(lesson.attribution) || LANGS.some((l) => typeof lesson.attribution[l] !== 'string' || lesson.attribution[l].trim() === '')) out.push(fault('lesson-attribution', '', 'the lesson does not carry its source\'s attribution in both languages'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkPart(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
