// Russian strings for a compiled lesson (S6 wave 3). Every `{ en }` text without `ru` is sent in one
// separate, cached call (prompt `translate`); quotes are never sent and stay in their language. A
// translation is refused when its numbers differ from the English (the number rule of every lesson), or
// when it is empty or carries a link. The lesson's contract records that the Russian is machine-translated.
import { callModel, PATTERN_MAX_TOKENS } from './call.js';
import { CITATION } from './no-citation.js';
import { mixedWords } from './script.js';

const LINK = CITATION;
const MAX_STRINGS = 160;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * The English texts lacking Russian, by path (dot-separated keys and indices).
 * @param {unknown} node
 * @returns {{ path: string, en: string }[]}
 */
export function stringsOf(node, path = '', out = []) {
  if (Array.isArray(node)) node.forEach((v, k) => stringsOf(v, path ? `${path}.${k}` : String(k), out));
  else if (isObj(node)) {
    if (typeof node.en === 'string' && node.en.trim() && node.ru === undefined) out.push({ path, en: node.en });
    else if (isObj(node.en)) {
      // A string table: { en: { key: text }, ru: { key: text } }; each English key lacking Russian.
      const ru = isObj(node.ru) ? node.ru : {};
      for (const [k, v] of Object.entries(node.en)) if (typeof v === 'string' && v.trim() && ru[k] === undefined) out.push({ path: `${path}|${k}`, en: v });
    }
    else for (const [k, v] of Object.entries(node)) if (k !== 'quote' && k !== 'quotes') stringsOf(v, path ? `${path}.${k}` : k, out);
  }
  return out;
}

const numbersOf = (s) => (String(s).match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(',', '.')).sort();
const sameNumbers = (a, b) => JSON.stringify(numbersOf(a)) === JSON.stringify(numbersOf(b));

// Meaning checks a machine translation must pass (review 10, content review 1). They are coarse on purpose:
// they refuse; they never repair.
const NEG = { en: /\b(not|no|never|none|cannot|without|nor)\b|n't\b/giu, ru: /(?<![\p{L}])(не|нет|ни|никогда|без|нельзя)(?![\p{L}])/giu };
const count = (re, s) => (String(s).match(re) ?? []).length;
/** Absolutes a translation may not add: the Russian word only when the English says it too. */
const ABSOLUTES = Object.freeze([
  [/\b(maximum|maximal|at most|largest possible)\b/iu, /максим|наибольш/iu],
  [/\b(minimum|minimal|at least|smallest possible)\b/iu, /миним|наименьш/iu],
  [/\b(always|every time)\b/iu, /всегда/iu],
  [/\b(never)\b/iu, /никогда/iu],
  [/\b(all|every)\b/iu, /(?<![\p{L}])(все|всё|всех|каждый|любой)(?![\p{L}])/iu],
]);
/** Terms whose translation is fixed: an English term must come back as its Russian term. */
const GLOSSARY = Object.freeze([
  [/standard error/iu, /стандартн\p{L}* ошибк/iu],
  [/standard deviation/iu, /стандартн\p{L}* отклонени/iu],
  [/confidence interval/iu, /доверительн\p{L}* интервал/iu],
  [/primary source/iu, /первичн\p{L}* источник/iu],
  [/secondary source/iu, /вторичн\p{L}* источник/iu],
]);

/** Whether a Russian translation keeps the English sentence's negations, absolutes and fixed terms. */
export function meaningKept(en, ru) {
  if (count(NEG.en, en) !== count(NEG.ru, ru)) return false;
  for (const [e, r] of ABSOLUTES) if (r.test(ru) && !e.test(en)) return false;
  for (const [e, r] of GLOSSARY) if (e.test(en) && !r.test(ru)) return false;
  return true;
}

/** Why a Russian translation of an English string is refused, or null when it stands. */
export function refusalOf(en, ru) {
  if (typeof ru !== 'string' || !ru.trim()) return 'no translation';
  if (LINK.test(ru)) return 'the translation carries a link';
  if (!sameNumbers(en, ru)) return 'the translation changes a number';
  if (!meaningKept(en, ru)) return 'the translation changes a negation, adds an absolute or loses a fixed term';
  const mixed = mixedWords(ru);
  if (mixed.length) return `the translation mixes scripts in one word ("${mixed[0]}")`;
  return null;
}

function setAt(root, path, ru) {
  const [where, tableKey] = path.split('|');
  const copy = structuredClone(root);
  let at = copy;
  for (const k of where ? where.split('.') : []) at = at[k];
  if (tableKey === undefined) at.ru = ru;
  else at.ru = { ...(isObj(at.ru) ? at.ru : {}), [tableKey]: ru };
  return copy;
}

/**
 * @param {object} lesson a compiled mu-lesson/2
 * @param {object} env callModel's env, plus `unit` (the unit id for the cost ledger)
 * @returns {Promise<{ lesson: object, refused: { path: string, reason: string }[], error?: string }>}
 */
/** Russian is declared only when no English string is left without it (content review 2). */
function declared(lesson) {
  if (!Array.isArray(lesson.languages)) return lesson;
  const complete = stringsOf(lesson).length === 0;
  const has = lesson.languages.includes('ru');
  if (complete && !has) return { ...lesson, languages: [...lesson.languages, 'ru'] };
  if (!complete && has) return { ...lesson, languages: lesson.languages.filter((l) => l !== 'ru') };
  return lesson;
}

export async function translateLesson(lesson, env) {
  const all = stringsOf(lesson);
  const wanted = all.slice(0, MAX_STRINGS);
  const over = all.slice(MAX_STRINGS).map((w) => ({ path: w.path, reason: 'over the number of strings sent at once' }));
  if (!wanted.length) return { lesson: declared(lesson), refused: [] };
  const list = wanted.map((w) => `${w.path}\t${w.en}`).join('\n');
  const res = await callModel({ prompt: 'translate', input: { text: list }, unit: env.unit ?? '', stage: 'translate', maxTokens: PATTERN_MAX_TOKENS }, env);
  if ('error' in res) return { lesson: declared(lesson), refused: [...wanted.map((w) => ({ path: w.path, reason: 'no answer' })), ...over], error: res.error };
  const answers = isObj(res.json?.strings) ? res.json.strings : {};
  let out = lesson;
  const refused = [...over];
  // A model may key a table entry by its key alone ("title" for "strings|title"); that is taken only when one
  // wanted path ends in that key, so an answer is never given to the wrong string.
  const tail = (p) => p.split('|').at(-1);
  const tails = new Map();
  for (const w of wanted) tails.set(tail(w.path), (tails.get(tail(w.path)) ?? 0) + 1);
  const answerFor = (w) => answers[w.path] ?? (w.path.includes('|') && tails.get(tail(w.path)) === 1 ? answers[tail(w.path)] : undefined);
  for (const w of wanted) {
    const ru = answerFor(w);
    const reason = refusalOf(w.en, ru);
    if (reason) { refused.push({ path: w.path, reason }); continue; }
    out = setAt(out, w.path, ru.trim());
  }
  const translated = wanted.length - (refused.length - over.length);
  if (translated > 0) out = { ...out, contract: { ...(out.contract ?? {}), machineTranslated: { ...(out.contract?.machineTranslated ?? {}), ru: true } } };
  // A lesson declares Russian only when every string has it; a partial translation stays English-only.
  return { lesson: declared(out), refused };
}
