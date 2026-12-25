/**
 * Pattern B2: the learner's acts on a classification matrix, generated and keyed from the model alone
 * (FORM.md "Acts"). Pure; options are ordered by id, so the same lesson always asks the same questions.
 *
 *   itemsOf(lesson, { lang }) -> [{ id, act, lesson, target, facet, itemType, prompt, options, key }]
 *   checkItem(item, answer)   -> { outcome: 'right'|'wrong', key }
 *   mistakeOptions(model, mistake, lang) -> the wrongly named rock among two rightly named ones
 *
 * These are the practice questions of the pattern's own page (b2.html); the room asks host.js's acts and the
 * session asks catalog.js's production items.
 *
 * Five acts: sort a rock into its class (the computed one); say which two criteria make a class; say what
 * decides a boundary case (or that the document does not); put a shared edge in the band that owns it; find
 * the rock that was named wrongly.
 */
import { classOf } from './classify.js';
import { words } from './words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const byId = (xs) => new Map(list(xs).map((x) => [x.id, x]));
const sorted = (xs) => [...xs].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
const MAX = 5;

/** The key and the classes nearest to it on the grid (same column, then same row), at most five. */
function nearClasses(m, key) {
  const cols = list(m.cols?.bands).map((b) => b.id);
  const dist = (c) => Math.abs(cols.indexOf(c.col) - cols.indexOf(key.col)) + (c.row === key.row ? 0 : 1);
  const rest = list(m.classes).filter((c) => c.id !== key.id).sort((a, b) => dist(a) - dist(b) || (a.id < b.id ? -1 : 1));
  return [key, ...rest].slice(0, MAX);
}

function sortActs(lesson, m, lang) {
  const w = words(lang);
  return list(m.items).filter((i) => i.basis === 'illustration' && !i.clue).flatMap((i) => {
    const key = classOf(m, i.values);
    if (!key) return [];
    return [{
      id: `b2.sort.${i.id}`, act: 'sort', itemType: 'classify', facet: 'recall', target: { kind: 'node', id: key.id },
      prompt: w.askSort(say(i.name, lang)),
      options: sorted(nearClasses(m, key).map((c) => ({ id: c.id, text: say(c.name, lang) }))), key: key.id,
    }];
  });
}

function criteriaActs(lesson, m, lang) {
  const w = words(lang); const bands = byId(m.cols?.bands); const rows = byId(m.rows?.values);
  const cellText = (c) => w.cell(say(bands.get(c.col)?.name, lang), say(rows.get(c.row)?.name, lang));
  return list(m.classes).map((c) => ({
    id: `b2.criteria.${c.id}`, act: 'criteria', itemType: 'label', facet: 'boundary', target: { kind: 'node', id: c.id },
    prompt: w.askCriteria(say(c.name, lang)),
    options: sorted(nearClasses(m, c).map((x) => ({ id: x.id, text: cellText(x) }))), key: c.id,
  }));
}

function boundaryActs(lesson, m, lang) {
  const w = words(lang); const items = byId(m.items);
  const options = [
    { id: 'clue', text: w.clue }, { id: 'cols', text: say(m.cols?.name, lang) },
    { id: 'none', text: w.none }, { id: 'rows', text: say(m.rows?.name, lang) },
  ];
  return list(m.boundaries).filter((b) => items.has(b.item)).map((b) => ({
    id: `b2.boundary.${b.id}`, act: 'boundary', itemType: 'diagnose', facet: 'boundary', target: { kind: 'claim', id: b.id },
    prompt: w.askBoundary(say(items.get(b.item).name, lang)), options, key: b.resolved === true && b.decides ? b.decides : 'none',
  }));
}

function edgeActs(lesson, m, lang) {
  const w = words(lang);
  return list(m.edges).map((e) => ({
    id: `b2.edge.${e.id}`, act: 'edge', itemType: 'label', facet: 'boundary', target: { kind: 'claim', id: e.id },
    prompt: w.askEdge(e.at, m.cols?.unit ?? '', say(m.cols?.name, lang)),
    options: sorted(list(m.cols?.bands).map((b) => ({ id: b.id, text: say(b.name, lang) }))), key: e.owner,
  }));
}

/** The wrongly named rock among two rightly named ones (the first illustrations of other classes). */
export function mistakeOptions(m, k, lang) {
  const w = words(lang); const items = byId(m.items); const classes = byId(m.classes);
  const wrong = items.get(k.item);
  if (!wrong) return [];
  const others = list(m.items).filter((i) => i.basis === 'illustration' && !i.clue && i.id !== k.item && classOf(m, i.values)?.id !== classOf(m, wrong.values)?.id).slice(0, 2);
  const line = (i, cls) => ({ id: i.id, text: w.named(say(i.name, lang), say(cls?.name, lang)) });
  return sorted([line(wrong, classes.get(k.wrong)), ...others.map((i) => line(i, classOf(m, i.values)))]);
}

function mistakeActs(lesson, m, lang) {
  const items = byId(m.items);
  return list(m.mistakes).filter((k) => items.has(k.item)).map((k) => ({
    id: `b2.mistake.${k.id}`, act: 'mistake', itemType: 'diagnose', facet: 'evidence', target: { kind: 'claim', id: k.id },
    prompt: words(lang).askMistake, options: mistakeOptions(m, k, lang), key: k.item,
  }));
}

/** Every act the lesson's matrix can ask, in a fixed order. */
export function itemsOf(lesson, { lang = 'en' } = {}) {
  const m = lesson?.model ?? {};
  return [...sortActs(lesson, m, lang), ...criteriaActs(lesson, m, lang), ...boundaryActs(lesson, m, lang), ...edgeActs(lesson, m, lang), ...mistakeActs(lesson, m, lang)]
    .map((it) => Object.freeze({ ...it, lesson: lesson.id }));
}

/** @returns {{ outcome: 'right'|'wrong', key: string }} */
export const checkItem = (item, answer) => ({ outcome: answer === item.key ? 'right' : 'wrong', key: item.key });

