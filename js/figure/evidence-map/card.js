/**
 * Pattern B3 page: what the card says about one claim, as plain data (no DOM). Pure.
 *
 *   cardOf(model, claimId, lang) -> { title, tag, text, quote, method, results, limits, relations }
 *   UI[lang]                     -> the page's own words
 */
import { words } from '../../arche/b3-evidence/words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));

export const UI = Object.freeze({
  en: Object.freeze({
    title: 'Evidence map', atlas: 'Atlas', back: 'Back', next: 'Next claim', practise: 'Questions', check: 'Check', nextAct: 'Next question', map: 'Evidence map',
    source: 'In the paper', method: 'How it was found', sample: 'On', measure: 'Measured', results: 'Results', limits: 'Limits the paper states', joins: 'On the map',
    shown: (k, n) => `${k} of ${n} claims shown`, actOf: (i, n) => `Question ${i} of ${n}`, right: 'Right.', wrong: 'Not quite.', answer: 'The map says:', done: 'All questions answered.', pick: 'Press a claim on the map to read it.',
    noMethod: 'Asserted: the paper gives no method for it here.', inference: 'the lesson\'s inference, not a sentence of the paper', below: 'More below ↓', cardLabel: 'The claim and its evidence',
  }),
  ru: Object.freeze({
    title: 'Карта доказательств', atlas: 'Атлас', back: 'Назад', next: 'Дальше', practise: 'Вопросы', check: 'Проверить', nextAct: 'Следующий вопрос', map: 'Карта доказательств',
    source: 'В статье', method: 'Как установлено', sample: 'На чём', measure: 'Что измеряли', results: 'Результаты', limits: 'Ограничения, названные в статье', joins: 'На карте',
    shown: (k, n) => `показано утверждений: ${k} из ${n}`, actOf: (i, n) => `Вопрос ${i} из ${n}`, right: 'Верно.', wrong: 'Не совсем.', answer: 'По карте:', done: 'Все вопросы пройдены.', pick: 'Нажмите утверждение на карте, чтобы его прочитать.',
    noMethod: 'Утверждается: метода для этого в статье здесь нет.', inference: 'вывод автора урока, а не фраза статьи', below: 'Ниже есть ещё ↓', cardLabel: 'Утверждение и его доказательства',
  }),
});

/** @returns {{ title: string, tag: string, text: string, quote: string, method: object|null, results: object[], limits: object[], relations: object[] }} */
export function cardOf(model, id, lang = 'en') {
  const w = words(lang); const c = list(model.claims).find((x) => x.id === id);
  if (!c) return null;
  const m = list(model.methods).find((x) => x.id === c.method) ?? null;
  const short = (cid) => say(list(model.claims).find((x) => x.id === cid)?.short, lang);
  return {
    title: say(c.short, lang), tag: m ? `${w.kind[c.kind]} · ${w.design[m.design]}` : w.kind[c.kind], text: say(c.text, lang), quote: c.quote?.text ?? '',
    method: m && { text: say(m.text, lang), sample: say(m.sample, lang), measure: say(m.measure, lang), quote: m.quote?.text ?? '' },
    results: list(model.results).filter((r) => r.claim === id).map((r) => ({ text: say(r.text, lang), quote: r.quote?.text ?? '' })),
    limits: list(model.limits).filter((l) => l.of === id).map((l) => ({ text: say(l.text, lang), effect: words(lang).effect[l.effect], quote: l.quote?.text ?? '' })),
    relations: list(model.relations).filter((r) => r.from === id || r.to === id).map((r) => ({
      text: `${short(r.from)} — ${w.relation[r.type]} — ${short(r.to)}`, inference: r.inference === true, quote: r.quote?.text ?? '',
    })),
  };
}
