/**
 * Pattern B2 page: what the card says about a step or a class, as plain data (no DOM). Pure.
 *
 *   stepCard(lesson, stepId, lang)  -> { title, body, quotes }
 *   classCard(model, classId, lang) -> { title, tag, criteria: [{ text, quote }], members }
 *   UI[lang]                        -> the page's own words
 */
import { classOf } from '../../arche/b2-classification/classify.js';
import { rangeText } from '../../arche/b2-classification/words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));

export const UI = Object.freeze({
  en: Object.freeze({
    title: 'Classification', atlas: 'Atlas', back: 'Back', next: 'Next step', practise: 'Questions', check: 'Check', nextAct: 'Next question', map: 'Classification matrix',
    source: 'In the chapter', criteria: 'What puts a rock here', members: 'Rocks on the grid', made: 'An example made for this lesson; its class is computed from the criteria.',
    shown: (k, n) => `Step ${k} of ${n}`, actOf: (i, n) => `Question ${i} of ${n}`, right: 'Right.', wrong: 'Not quite.', answer: 'The matrix says:', done: 'All questions answered.',
    below: 'More below ↓', cardLabel: 'The step and its source', licence: 'Source: Physical Geology, 2nd edition, by Steven Earle, CC BY 4.0.',
  }),
  ru: Object.freeze({
    title: 'Классификация', atlas: 'Атлас', back: 'Назад', next: 'Дальше', practise: 'Вопросы', check: 'Проверить', nextAct: 'Следующий вопрос', map: 'Классификационная матрица',
    source: 'В главе', criteria: 'Что ставит породу сюда', members: 'Породы на сетке', made: 'Пример составлен для урока; его класс вычислен по признакам.',
    shown: (k, n) => `Шаг ${k} из ${n}`, actOf: (i, n) => `Вопрос ${i} из ${n}`, right: 'Верно.', wrong: 'Не совсем.', answer: 'По матрице:', done: 'Все вопросы пройдены.',
    below: 'Ниже есть ещё ↓', cardLabel: 'Шаг и его источник', licence: 'Источник: Physical Geology, 2-е изд., Steven Earle, CC BY 4.0.',
  }),
});

export function stepCard(lesson, stepId, lang = 'en') {
  const s = list(lesson.steps).find((x) => x.id === stepId);
  if (!s) return null;
  return { title: say(s.card?.title, lang), body: say(s.card?.body, lang), quotes: list(s.quotes).map((q) => q.text) };
}

export function classCard(model, id, lang = 'en') {
  const c = list(model.classes).find((x) => x.id === id);
  if (!c) return null;
  const band = list(model.cols?.bands).find((b) => b.id === c.col);
  const row = list(model.rows?.values).find((r) => r.id === c.row);
  const unit = model.cols?.unit ?? '';
  return {
    title: say(c.name, lang), tag: `${say(band?.name, lang)} · ${say(row?.name, lang)}`,
    criteria: [
      { text: `${say(model.cols?.name, lang)}: ${band ? rangeText(band, unit, lang) : ''}`, quote: band?.quote?.text ?? '' },
      { text: `${say(model.rows?.name, lang)}: ${say(row?.name, lang)} (${say(row?.clue, lang)})`, quote: row?.quote?.text ?? '' },
      { text: say(c.name, lang), quote: c.quote?.text ?? '' },
    ],
    members: list(model.items).filter((i) => classOf(model, i.values)?.id === id).map((i) => ({ text: say(i.name, lang), made: i.basis === 'illustration' })),
  };
}
