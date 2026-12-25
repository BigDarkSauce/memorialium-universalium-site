// Every word the shell itself says, in English and Russian. Lesson text is not here: it travels with
// the lesson, under an `ru` key beside each English object (see localise).

const en = Object.freeze({
  'doc.title': '{title}: Memorialium Universalium',
  'nav.questions': 'Questions',
  'nav.beats': 'Steps of this question',
  'count.label': 'Step shown, of all steps',
  'sources.open': 'Sources',
  'canvas.label': 'The model of this lesson. The card beside it says what the current step shows.',
  'lift.from': 'Diagram',
  'lift.to': 'Object',
  'lift.label': 'Lift from the diagram to the object',
  'stage.stub': 'Placeholder figure: the real stage is switched off for this view.',
  'stage.fallback': 'The 3D figure could not load, so a simple placeholder is shown. The lesson still works.',
  'stage.error': 'The figure could not be drawn. The lesson text still works.',
  'start.error': 'This lesson could not start: {reason}',
  'back': 'Back',
  'back.label': 'Back one step (Ctrl+Z)',
  'forward': 'Forward',
  'forward.label': 'Forward one step (Ctrl+Y)',
  'go.begin': 'Begin',
  'go.next': 'Next',
  'go.commit': 'Commit',
  'go.pick': 'Pick one',
  'go.done': 'Done',
  'go.why.pick': 'Pick one of the choices first.',
  'go.why.done': 'This is the last step: go back or open another view.',
  'beats.label': 'Steps',
  'beat': 'Step {n}',
  'beat.hidden': 'Step {n}, not revealed yet',
  'q.unopened': 'not opened',
  'q.active': 'open now',
  'q.explored': 'explored',
  'q.completed': 'completed',
  'choice.mineRight': 'Your pick, right',
  'choice.right': 'Right',
  'choice.mine': 'Your pick',
  'sheet.less': 'Show less',
  'sheet.more': 'Show more',
  'sheet.scroll': 'Step text, scrollable',
  'sheet.down': 'More below ↓',
  'drawer.title': 'Sources and model',
  'drawer.close': 'Close',
  'drawer.scroll': 'Sources and model, scrollable',
  'drawer.sources': 'Sources',
  'drawer.represents': 'What the model represents',
  'drawer.assumes': 'It assumes',
  'drawer.omits': 'It leaves out',
  'drawer.cannot': 'It cannot show',
  'drawer.status': 'Status',
  'drawer.statusText': 'This contract is written by hand for slice S0. From S1 it is generated from the model itself.',
  'prov.SOURCE': 'Source',
  'prov.EXTERNAL': 'External',
  'prov.INFERENCE': 'Inference',
  'prov.ASSUMPTION': 'Assumption',
  'prov.ILLUSTRATION': 'Illustration',
  'prov.HYPOTHETICAL': 'Hypothetical',
  'prov.SIMPLIFICATION': 'Simplification',
  'prov.UNCERTAIN': 'Uncertain',
});

const ru = Object.freeze({
  'doc.title': '{title}: Memorialium Universalium',
  'nav.questions': 'Вопросы',
  'nav.beats': 'Шаги этого вопроса',
  'count.label': 'Показанный шаг из всех шагов',
  'sources.open': 'Источники',
  'canvas.label': 'Модель этого урока. Карточка рядом говорит, что показывает текущий шаг.',
  'lift.from': 'Схема',
  'lift.to': 'Объект',
  'lift.label': 'Подъём от схемы к объекту',
  'stage.stub': 'Заменяющий рисунок: настоящая сцена отключена для этого вида.',
  'stage.fallback': 'Трёхмерная фигура не загрузилась, поэтому показана простая замена. Урок работает.',
  'stage.error': 'Фигуру не удалось нарисовать. Текст урока работает.',
  'start.error': 'Урок не запустился: {reason}',
  'back': 'Назад',
  'back.label': 'На шаг назад (Ctrl+Z)',
  'forward': 'Вперёд',
  'forward.label': 'На шаг вперёд (Ctrl+Y)',
  'go.begin': 'Начать',
  'go.next': 'Дальше',
  'go.commit': 'Ответить',
  'go.pick': 'Выберите',
  'go.done': 'Готово',
  'go.why.pick': 'Сначала выберите один из ответов.',
  'go.why.done': 'Это последний шаг: вернитесь назад или откройте другой вид.',
  'beats.label': 'Шаги',
  'beat': 'Шаг {n}',
  'beat.hidden': 'Шаг {n}, ещё не открыт',
  'q.unopened': 'не открыт',
  'q.active': 'открыт сейчас',
  'q.explored': 'изучен',
  'q.completed': 'завершён',
  'choice.mineRight': 'Ваш выбор, верно',
  'choice.right': 'Верно',
  'choice.mine': 'Ваш выбор',
  'sheet.less': 'Свернуть',
  'sheet.more': 'Развернуть',
  'sheet.scroll': 'Текст шага, прокрутка',
  'sheet.down': 'Ниже есть ещё ↓',
  'drawer.title': 'Источники и модель',
  'drawer.close': 'Закрыть',
  'drawer.scroll': 'Источники и модель, прокрутка',
  'drawer.sources': 'Источники',
  'drawer.represents': 'Что представляет модель',
  'drawer.assumes': 'Она предполагает',
  'drawer.omits': 'Она опускает',
  'drawer.cannot': 'Она не может показать',
  'drawer.status': 'Состояние',
  'drawer.statusText': 'Этот договор написан вручную для среза S0. Начиная с S1 он строится из самой модели.',
  'prov.SOURCE': 'Источник',
  'prov.EXTERNAL': 'Внешнее',
  'prov.INFERENCE': 'Вывод',
  'prov.ASSUMPTION': 'Допущение',
  'prov.ILLUSTRATION': 'Иллюстрация',
  'prov.HYPOTHETICAL': 'Гипотетическое',
  'prov.SIMPLIFICATION': 'Упрощение',
  'prov.UNCERTAIN': 'Неясно',
});

export const STRINGS = Object.freeze({ en, ru });
export const LANGS = Object.freeze(Object.keys(STRINGS));

/**
 * The language of the room: `?lang=` wins when it names one we have, then the browser's list in order.
 * @param {string} [search] location.search
 * @param {readonly string[]} [preferred] navigator.languages
 * @returns {'en'|'ru'}
 */
export function pickLang(search = '', preferred = []) {
  const asked = new URLSearchParams(search).get('lang');
  if (asked && Object.hasOwn(STRINGS, asked)) return asked;
  for (const tag of preferred) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (Object.hasOwn(STRINGS, base)) return base;
  }
  return 'en';
}

/**
 * @param {string} lang
 * @returns {(key: string, vars?: Record<string, string|number>) => string} throws on a key the language lacks
 */
export function strings(lang) {
  if (!Object.hasOwn(STRINGS, lang)) throw new Error(`strings: no language "${lang}"`);
  const table = STRINGS[lang];
  return (key, vars = {}) => {
    if (!Object.hasOwn(table, key)) throw new Error(`strings: "${key}" is missing in ${lang}`);
    return table[key].replace(/\{(\w+)\}/g, (whole, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : whole));
  };
}

/**
 * A lesson object in one language: the fields under its `ru` key replace the English ones.
 * Returns a new object and never the `ru` key itself; the input is not changed.
 * @template {object} T
 * @param {T} obj
 * @param {string} lang
 * @returns {T}
 */
export function localise(obj, lang) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
  const { ru: inRussian, ...base } = obj;
  return lang === 'ru' && inRussian && typeof inRussian === 'object' ? { ...base, ...inRussian } : base;
}
