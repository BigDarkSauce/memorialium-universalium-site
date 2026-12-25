// The hall's words (plan 3.14), English and Russian. Counts are said with the right Russian plural.

const ruPlural = (n, one, few, many) => {
  const m10 = n % 10; const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

// The course on the pedestal: the two showcase chapters of the rebuild. No document names it, so the hall says
// plainly what it is rather than inventing a title.
export const WORDS = Object.freeze({
  en: {
    title: 'Hall',
    course: 'Course',
    courseName: 'Two showcase chapters',
    courseBody: 'Two chapters stand in their bays. Walk to one, or go on where you stopped.',
    list: 'List', room: 'Room', overview: 'Whole room', walkPrev: 'Walk left', walkNext: 'Walk right',
    continue: 'Continue', stage: 'The hall', bays: 'Chapters', doors: 'Doors', menu: 'Doors',
    door: { atlas: 'Atlas', session: 'Practise what is due', capstone: 'Capstone', run: 'The run', list: 'Plain list' },
    doorNote: {},
    goes: {
      run: (chapter) => `Your run through ${chapter} is not finished: Continue takes you back to it.`,
      repair: () => 'A repair card is ready to close: Continue opens the run, where it is asked.',
      session: (n) => `${n} ${n === 1 ? 'question is' : 'questions are'} due: Continue opens practice.`,
      lesson: (chapter, step) => `Continue opens ${chapter} at the next step: ${step}.`,
      start: (chapter) => `Nothing begun yet: Continue opens ${chapter} at its start.`,
    },
    progress: (p) => `${p.met + p.shown + p.secure} of ${p.total} steps seen, ${p.shown + p.secure} answered, ${p.secure} secure` + (p.due ? `, ${p.due} due` : '') + (p.lapsed ? `, ${p.lapsed} slipping` : ''),
    short: (p) => `${p.met + p.shown + p.secure} of ${p.total} seen` + (p.due ? ` · ${p.due} due` : ''),
    plaque: (p) => [`${p.met + p.shown + p.secure} of ${p.total} steps seen`, `${p.secure} secure${p.due ? ` · ${p.due} due` : ''}`],
    fresh: 'Not begun',
    openChapter: 'Open the chapter',
    questions: 'Questions',
    capstone: 'Its capstone',
    enter: (t) => `Walk to ${t}`,
    entered: (t) => `In front of ${t}.`,
    atOverview: 'The whole room.',
    hint: 'Arrows walk between the bays; drag turns a little; Escape returns to the whole room.',
    failed: 'The room could not be drawn on this device; the list holds everything.',
    record: { memory: 'Your record is kept only while this page is open.', demo: 'Demo clock: the hall reads the demonstration record.', damaged: 'Part of your record could not be read; the hall shows what could.', lost: 'The room lost its drawing on this device; the list holds everything.' },
  },
  ru: {
    title: 'Зал',
    course: 'Курс',
    courseName: 'Две показательные главы',
    courseBody: 'Две главы стоят в своих нишах. Подойдите к одной или продолжите с того места, где остановились.',
    list: 'Список', room: 'Зал', overview: 'Весь зал', walkPrev: 'Шаг влево', walkNext: 'Шаг вправо',
    continue: 'Продолжить', stage: 'Зал', bays: 'Главы', doors: 'Двери', menu: 'Двери',
    door: { atlas: 'Атлас', session: 'Повторить то, что пора', capstone: 'Итог', run: 'Поход', list: 'Простой список' },
    doorNote: {},
    goes: {
      run: (chapter) => `Поход по главе «${chapter}» не закончен: «Продолжить» вернёт к нему.`,
      repair: () => 'Карточку исправления пора закрыть: «Продолжить» откроет поход, где её спросят.',
      session: (n) => `${n} ${ruPlural(n, 'вопрос пора', 'вопроса пора', 'вопросов пора')} повторить: «Продолжить» откроет повторение.`,
      lesson: (chapter, step) => `«Продолжить» откроет главу «${chapter}» на следующем шаге: ${step}.`,
      start: (chapter) => `Ещё ничего не начато: «Продолжить» откроет главу «${chapter}» с начала.`,
    },
    progress: (p) => `пройдено ${p.met + p.shown + p.secure} из ${p.total} ${ruPlural(p.total, 'шага', 'шагов', 'шагов')}, с ответом ${p.shown + p.secure}, усвоено ${p.secure}` + (p.due ? `, ${p.due} пора повторить` : '') + (p.lapsed ? `, ${p.lapsed} забывается` : ''),
    short: (p) => `пройдено ${p.met + p.shown + p.secure} из ${p.total}` + (p.due ? ` · пора: ${p.due}` : ''),
    plaque: (p) => [`пройдено ${p.met + p.shown + p.secure} из ${p.total} ${ruPlural(p.total, 'шага', 'шагов', 'шагов')}`, `усвоено ${p.secure}${p.due ? ` · пора: ${p.due}` : ''}`],
    fresh: 'Не начато',
    openChapter: 'Открыть главу',
    questions: 'Вопросы',
    capstone: 'Её итог',
    enter: (t) => `Подойти к главе «${t}»`,
    entered: (t) => `Перед главой «${t}».`,
    atOverview: 'Весь зал.',
    hint: 'Стрелки ведут от ниши к нише; перетаскивание немного поворачивает; Escape возвращает весь зал.',
    failed: 'Зал не удалось нарисовать на этом устройстве; в списке есть всё.',
    record: { memory: 'Журнал хранится, только пока открыта эта страница.', demo: 'Демонстрационные часы: зал читает демонстрационный журнал.', damaged: 'Часть журнала не удалось прочесть; зал показывает то, что прочлось.', lost: 'Зал потерял изображение на этом устройстве; в списке есть всё.' },
  },
});

export const wordsOf = (lang) => WORDS[lang === 'ru' ? 'ru' : 'en'];
