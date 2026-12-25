/**
 * Pattern B6: the whole check of a procedure lesson (a mu-lesson/2 whose model is mu-proc/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only a procedure has: the model
 * (every branch taken, every slip's consequence reproduced by the simulator), the nodes' references into it,
 * the words on the cards and the acts.
 *
 *   validateB6Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkProc, FORMAT as PROC } from './model.js';
import { actFaults } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'B6';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
export const ISSUE_WORDS = Object.freeze(['hands-dirty', 'wrong-place', 'unmet', 'end-unclean', 'none']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  const procs = new Set(list(lesson.model.procedures).map((p) => p.id));
  const steps = new Map(list(lesson.model.steps).map((s) => [s.id, s]));
  const faults = new Set(list(lesson.model.faults).map((f) => f.id));
  for (const n of list(lesson.reason.nodes)) {
    if (claims.get(n.claim)?.type !== 'claim') out.push(fault('b6-claim', n.id, `node "${n.id}" cites "${String(n.claim)}", which is not a claim of this lesson`));
    const p = n.shows?.procedure;
    if (!procs.has(p)) { out.push(fault('b6-dangling', n.id, `node "${n.id}" shows no procedure of the model`)); continue; }
    for (const id of list(n.shows?.steps)) if (steps.get(id)?.procedure !== p) out.push(fault('b6-dangling', n.id, `node "${n.id}" shows "${id}", which is not a step of "${p}"`));
    if (n.shows?.run?.fault !== undefined && !faults.has(n.shows.run.fault)) out.push(fault('b6-dangling', n.id, `node "${n.id}" runs a slip the model does not have`));
  }
  return out;
}

function wordFaults(lesson) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b6-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b6-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) out.push(fault('b6-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`));
    }
    for (const kind of ISSUE_WORDS) if (typeof s[`issue.${kind}`] !== 'string') out.push(fault('b6-words', kind, `${lang}: no words for the issue "${kind}"`));
    for (const key of ['items', 'steps', 'faults', 'procedures', 'conditions', 'surfaces']) {
      for (const x of list(lesson.model[key])) if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('b6-words', x.id, `${lang}: "${x.id}" has no label`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
/**
 * The order of a procedure's actions is the document's (review 7): along each procedure, each `do` step's quote
 * stands later in the source than the previous one's, unless the step's claim is an inference.
 */
function orderFaults(lesson, claims, sourceText) {
  const out = [];
  const flat = sourceText.replace(/\s+/gu, ' ');
  const step = new Map(list(lesson.model.steps).map((s) => [s.id, s]));
  for (const p of list(lesson.model.procedures)) {
    let id = p.start; let last = -1; const seen = new Set();
    while (id && !seen.has(id) && step.has(id)) {
      seen.add(id);
      const s = step.get(id);
      const c = claims.get(s.claim);
      if (s.kind === 'do' && c?.provenance === 'SOURCE') {
        const at = flat.indexOf(String(c.quote ?? '').replace(/\s+/gu, ' '));
        if (at >= 0 && at < last) out.push(fault('b6-order-unquoted', s.id, `"${s.id}" comes after an action the source states later; order the steps as the source does, or mark the order an inference`));
        if (at >= 0) last = Math.max(last, at);
      }
      id = s.next ?? s.no;
    }
  }
  return out;
}

export function validateB6Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== PROC
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${PROC} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const proc = checkProc(lesson.model, { claims });
  out.push(...proc, ...refFaults(lesson, claims), ...wordFaults(lesson));
  if (typeof opts.sourceText === 'string') out.push(...orderFaults(lesson, claims, opts.sourceText));
  if (proc.length === 0) out.push(...actFaults(lesson));
  return out;
}
