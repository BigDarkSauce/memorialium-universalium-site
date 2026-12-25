// What the compiled course page shows (S6 wave 2), as plain data. Pure: no DOM. A pattern lesson opens in
// the room page by the course id and the unit id only; a reading opens on this page with its rung named;
// front and back matter is listed as not taught.
import { rungTitle } from '../arche/_fallback/index.js';

/** A corpus directory id: the only part of an address that names a course. */
export const COURSE_ID = /^[a-z0-9][a-z0-9-]{1,48}$/;
const UNIT_ID = /^[a-z0-9][a-z0-9.]{0,23}$/;

export const WORDS = Object.freeze({
  en: {
    page: 'Compiled course', lesson: (p) => `Lesson, pattern ${p}`, matter: 'Not taught', notTaught: (r) => `Not taught: ${r}`,
    source: (s) => `From ${s.name}${s.licence ? ` · ${s.licence}` : ''}${s.attribution ? ` · ${s.attribution}` : ''}`,
    cost: (t) => `Compiled with ${t.calls} model calls (${t.cachedCalls ?? 0} from the cache), ${t.in} tokens in, ${t.out} out, cost ${t.cost === null ? 'unknown' : `$${Number(t.cost).toFixed(4)}`}`,
    back: 'Back to the course', quote: 'Quote', inference: 'linked by the compiler, not stated in the text', stated: 'stated in the text',
  },
  ru: {
    page: 'Собранный курс', lesson: (p) => `Урок, шаблон ${p}`, matter: 'Не преподаётся', notTaught: (r) => `Не преподаётся: ${r}`,
    source: (s) => `Из файла ${s.name}${s.licence ? ` · ${s.licence}` : ''}${s.attribution ? ` · ${s.attribution}` : ''}`,
    cost: (t) => `Собрано за ${t.calls} обращений к модели (${t.cachedCalls ?? 0} из кэша), токенов: ${t.in} на входе, ${t.out} на выходе, стоимость ${t.cost === null ? 'неизвестна' : `$${Number(t.cost).toFixed(4)}`}`,
    back: 'Назад к курсу', quote: 'Цитата', inference: 'связь проведена при сборке, в тексте её нет', stated: 'сказано в тексте',
  },
});

/**
 * @param {object} course a mu-course/2 object @param {string} id its corpus id @param {'en'|'ru'} lang
 * @returns {{ title: string, source: string, cost: string, chapters: { id: string, title: string, units: { id: string, title: string, kind: string, label: string, href: string|null }[] }[] }}
 */
export function courseView(course, id, lang = 'en') {
  const w = WORDS[lang] ?? WORDS.en;
  const unitOf = (u) => {
    const safe = UNIT_ID.test(String(u.id ?? ''));
    const at = { id: u.id, title: u.title, lang: scriptLang(u.title) };
    if (u.kind === 'lesson') return { ...at, kind: 'lesson', label: w.lesson(u.pattern), href: safe ? `./course-lesson.html?course=${id}&unit=${u.id}` : null };
    if (u.kind === 'reading') return { ...at, kind: 'reading', label: rungTitle(u.rung, lang), href: safe ? `#u-${u.id}` : null };
    return { ...at, kind: 'matter', label: w.notTaught(u.reason ?? ''), href: null };
  };
  return {
    title: w.page,
    source: w.source(course.source ?? {}),
    cost: w.cost(course.cost?.total ?? { calls: 0, in: 0, out: 0, cost: null }),
    chapters: (course.chapters ?? []).map((c) => ({ id: c.id, title: c.title, lang: scriptLang(c.title), units: (c.units ?? []).map(unitOf) })),
  };
}

/** The language a document's own title is written in, by its script: Cyrillic is Russian, anything else English. */
const scriptLang = (text) => (/[А-Яа-яЁё]/u.test(String(text ?? '')) ? 'ru' : 'en');
