/**
 * Pattern B2: the checks of a lesson around its matrix (FORM.md "Lesson"). Pure.
 *
 *   lessonFaults(lesson, blocks, { anyBlock }) -> [{ code, id, message }]
 *
 * Steps reveal the matrix: every id a step shows exists, every class is shown by some step, every card keeps
 * to five title words and 28 body words in both languages, and every number on a card is in the step's own
 * quotes, which are found word for word in the source.
 */
import { quoteFound, numbersIn } from '../b3-evidence/check.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = Object.freeze(['en', 'ru']);
const TITLE_WORDS = 5;
const BODY_WORDS = 28;
const wordsIn = (s) => String(s ?? '').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/** Every id a step may show: bands, classes, items, boundaries, edges and mistakes. */
export function showable(m) {
  return new Set(['bands', 'classes', 'items', 'boundaries', 'edges', 'mistakes'].flatMap((k) => (k === 'bands' ? list(m?.cols?.bands) : list(m?.[k])).map((x) => x.id)));
}

export function lessonFaults(lesson, blocks, opts = {}) {
  const out = [];
  const known = showable(lesson.model);
  const steps = list(lesson.steps);
  if (!steps.length) out.push({ code: 'lesson-step', id: '', message: 'a B2 lesson reveals its matrix in steps' });
  const shown = new Set();
  for (const s of steps) {
    for (const id of list(s.show)) {
      if (!known.has(id)) out.push({ code: 'lesson-step', id: s.id, message: `${s.id}: shows "${id}", which is not in the matrix` });
      shown.add(id);
    }
    // A hand lesson carries both languages; a compiled one declares the ones it has (Russian is added later).
    for (const lang of Array.isArray(lesson.languages) ? lesson.languages : LANGS) {
      const t = s.card?.title?.[lang]; const b = s.card?.body?.[lang];
      if (!t || !b) out.push({ code: 'lesson-card', id: s.id, message: `${s.id}: the card has a title and a body in ${lang}` });
      else if (wordsIn(t) > TITLE_WORDS || wordsIn(b) > BODY_WORDS) out.push({ code: 'lesson-card', id: s.id, message: `${s.id} (${lang}): a card keeps to ${TITLE_WORDS} title words and ${BODY_WORDS} body words` });
    }
    const quotes = list(s.quotes);
    for (const q of quotes) if (!quoteFound(blocks, q, opts)) out.push({ code: 'class-quote', id: s.id, message: `${s.id}: a step quote is not, word for word, in the source` });
    const said = new Set(quotes.flatMap((q) => numbersIn(q.text)));
    for (const lang of LANGS) for (const n of numbersIn(s.card?.body?.[lang])) {
      if (!said.has(n)) out.push({ code: 'lesson-number', id: s.id, message: `${s.id} (${lang}): the number ${n} is in none of the step's quotes` });
    }
  }
  for (const c of list(lesson.model?.classes)) if (!shown.has(c.id)) out.push({ code: 'lesson-step', id: c.id, message: `${c.id}: no step shows this class` });
  // The page a claim is anchored to (source.pages) is the page the extracted source gives its block.
  for (const [block, page] of Object.entries(lesson.source?.pages ?? {})) {
    const b = list(blocks).find((x) => String(x.i) === block);
    if (b && Number.isFinite(b.loc) && b.loc !== page) out.push({ code: 'lesson-page', id: block, message: `block ${block} is on page ${b.loc}, not ${page}` });
  }
  return out;
}
