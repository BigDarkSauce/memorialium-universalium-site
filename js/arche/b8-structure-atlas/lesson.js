/**
 * Pattern B8: the whole check of a structure-atlas lesson (mu-lesson/2 with a mu-atlas3/1 model). Pure.
 * The core validators read the knowledge and reasoning graphs; this adds the model (model.js), the nodes'
 * references into it, the words on the cards and the acts. A number on a card must be stated by a quote of its
 * node or be one of the structure's measurements as shown (rounded half up to one decimal): a size is quoted or
 * measured, never asserted. Digits that belong to a name (P680, D1, CP43, 3WU2) are names, not numbers.
 *
 *   validateB8Lesson(lesson, { sourceText }) -> faults
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason } from '../../core/reason/index.js';
import { checkAtlas, rounded, FORMAT as ATLAS } from './model.js';
import { actFaults } from './acts.js';

export const PATTERN_ID = 'B8';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

/** The numbers a text states, as numbers; digits joined to letters are part of a name. */
export function numbersIn(text) {
  return [...String(text ?? '').matchAll(/(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu)].map((m) => Number(m[0].replace(',', '.')));
}

function allowedOf(lesson, node, claims) {
  const quoted = [node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote));
  const measured = Object.values(lesson.model.geometry?.measured ?? {}).filter((v) => typeof v === 'number').map((v) => rounded(v, 1));
  return new Set([...quoted, ...measured]);
}

function refFaults(lesson, claims) {
  const out = [];
  const levels = new Set(list(lesson.model.levels).map((l) => l.id));
  const sites = new Set(list(lesson.model.sites).map((s) => s.id));
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('b8-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const level = list(lesson.model.levels).find((l) => l.id === n.level);
    if (!levels.has(n.level) || !level?.view) out.push(fault('b8-dangling', n.id, `node "${n.id}" shows level "${String(n.level)}", which is not a drawn level`));
    for (const s of [...list(n.focus), ...(n.act?.site ? [n.act.site] : [])]) if (!sites.has(s)) out.push(fault('b8-dangling', n.id, `node "${n.id}" names site "${s}", which the model does not list`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b8-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b8-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (words(body) === 0 || words(body) > BODY_WORDS) out.push(fault('b8-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`));
      if (['ratio', 'distance'].includes(n.act?.form) && words(s[`${n.id}.ask`]) === 0) out.push(fault('b8-words', n.id, `${lang}: the act of "${n.id}" asks nothing`));
      const allowed = allowedOf(lesson, n, claims);
      for (const num of numbersIn(`${title} ${body} ${s[`${n.id}.ask`] ?? ''}`)) if (!allowed.has(num)) out.push(fault('b8-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is neither quoted by its node nor measured from the structure`));
    }
    for (const q of list(lesson.reason.questions)) {
      if (words(s[`${q.id}.hook`]) === 0 || words(s[`${q.id}.hook`]) > TITLE_WORDS) out.push(fault('b8-words', q.id, `${lang}: the hook of "${q.id}" is missing or over ${TITLE_WORDS} words`));
      if (words(s[`${q.id}.hookBody`]) > BODY_WORDS) out.push(fault('b8-words', q.id, `${lang}: the question of "${q.id}" is over ${BODY_WORDS} words`));
    }
    for (const x of [...list(lesson.model.levels), ...list(lesson.model.parts), ...list(lesson.model.sites)]) if (typeof x.label?.[lang] !== 'string' || !x.label[lang].trim()) out.push(fault('b8-words', x.id, `${lang}: "${x.id}" has no label`));
  }
  return out;
}

export function validateB8Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== 'mu-lesson/2' || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== ATLAS || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a mu-lesson/2 lesson of pattern ${PATTERN_ID} with a ${ATLAS} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!isObj(lesson.attribution) || LANGS.some((l) => typeof lesson.attribution[l] !== 'string' || !lesson.attribution[l].trim())) out.push(fault('lesson-attribution', '', 'the lesson does not carry its source\'s attribution in both languages'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkAtlas(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...actFaults(lesson));
  if (typeof opts.measure === 'function') out.push(...geometryFaults(lesson, opts.measure));
  return out;
}

/**
 * The stored geometry against the part measured again (Node: tools/b8-measure.mjs; a page has no files to
 * read, so it trusts the geometry its build checked). Any difference, an unknown part, or a geometry that names
 * another part is refused: a size the atlas shows is measured, never typed.
 */
function geometryFaults(lesson, measure) {
  const id = lesson.model.part;
  let measured;
  try { measured = measure(id); } catch (err) { return [fault('b8-geometry', String(id), `the part "${String(id)}" cannot be measured: ${err.message}`)]; }
  const stored = lesson.model.geometry;
  if (stored?.part !== id) return [fault('b8-geometry', String(id), `the geometry names the part "${String(stored?.part)}", not "${String(id)}"`)];
  if (JSON.stringify(stored) !== JSON.stringify(measured)) return [fault('b8-geometry', String(id), `the stored geometry is not what the part "${id}" measures (re-run tools/b8-geometry.mjs)`)];
  return [];
}
