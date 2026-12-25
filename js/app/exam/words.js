// The exam page's words, English and Russian. No points, no streaks, no praise (note 24 R25).

const en = {
  'doc.title': 'Exam: Memorialium Universalium', title: 'Exam',
  'to.atlas': 'Atlas', 'to.session': 'Practise what is due', 'to.hall': 'Hall', 'more.below': 'More below ↓',
  'intro.eyebrow': 'Mock paper', 'intro.title': 'A closed-book paper',
  'intro.body': 'Questions are drawn from the lessons you choose, mostly ones you write or order yourself. Nothing is marked until you hand the paper in; no hints.',
  'intro.lessons': 'Lessons on the paper', 'intro.size': 'Questions', 'intro.timed': 'Timed: {m} minutes', 'intro.untimed': 'No time limit',
  'intro.none': 'Choose at least one lesson.', 'intro.missing': 'Not on offer: {list}.',
  'cover.title': 'What the lessons cover', 'cover.lesson': 'Lesson', 'cover.cells': 'asked about', 'cover.askable': 'on a paper',
  'cover.shown': 'shown', 'cover.secure': 'secure', 'cover.caption': 'Per lesson: targets the lessons ask about, how many a paper can ask, how many your record shows, and how many are secure.',
  'demo.later': 'Two days later', 'demo.real': 'Real time', 'demo.clock': 'Demo clock: +{n} days', 'demo.note': 'For looking at a later paper, the clock of this device\'s pages can be set ahead. Records made with it are kept apart.',
  'start': 'Start the paper', 'next': 'Next', 'back': 'Previous', 'handin': 'Hand in', 'again': 'New paper',
  'item.of': 'Question {i} of {n}', 'item.sure': 'How sure are you?', 'sure.1': 'A guess', 'sure.2': 'Fairly sure', 'sure.3': 'Sure',
  'item.type': 'Your answer', 'item.number': 'Your answer (a number)', 'item.order': 'Put these in order: move each with its buttons.',
  'item.compute': 'Work it out from the values given.', 'item.up': 'Move up', 'item.down': 'Move down', 'item.relation': 'How are they related?', 'item.left': '{m} min left',
  'short': 'The lessons chosen give only {k} questions that suit a paper; the paper has {k}, not more choices to fill it.',
  'end.eyebrow': 'Handed in', 'end.title': 'This paper',
  'end.count': 'Right: {k} of {n}.', 'end.refuse.same-day': 'This paper came on the day you first met this material. It shows what is in mind now; how ready you are needs a paper after at least a day.',
  'end.refuse.thin': 'Too few questions from material met at least a day before ({n}; at least {min} are needed) to say how ready you are. Take a paper again after a day.',
  'end.refuse.none': 'No paper handed in yet.',
  'end.ready': 'On questions like these, from material met at least a day before, you would likely get between {low}% and {high}% right ({level}% interval, from {k} of {n}).',
  'end.coverage': 'This covers {c}% of what these lessons can ask, relative to these lessons only: {list}.',
  'end.calibration': 'How sure against how it went', 'end.cal.row': '{label}: right {right} of {n}',
  'end.rows': 'Question by question', 'end.yours': 'Yours', 'end.right': 'Right answer', 'end.none': '(no answer)',
  'outcome.right': 'right', 'outcome.partial': 'partly', 'outcome.wrong': 'not yet',
  'end.review': 'Go back to this step', 'end.practise': 'Practise what is due',
  'live.item': 'Question {i} of {n}.', 'live.end': 'Paper handed in.',
  'load.error': 'The exam could not start: {reason}', 'record.damaged': 'Your stored papers could not be read; new papers are not saved over them.',
};

const ru = {
  'doc.title': 'Экзамен: Memorialium Universalium', title: 'Экзамен',
  'to.atlas': 'Атлас', 'to.session': 'Повторить то, что пора', 'to.hall': 'Зал', 'more.below': 'Ниже есть ещё ↓',
  'intro.eyebrow': 'Пробный билет', 'intro.title': 'Работа без подсказок',
  'intro.body': 'Вопросы берутся из выбранных уроков, в основном такие, где ответ нужно написать или расставить самим. Оценка — только после сдачи работы; подсказок нет.',
  'intro.lessons': 'Уроки в билете', 'intro.size': 'Вопросов', 'intro.timed': 'С ограничением: {m} мин', 'intro.untimed': 'Без ограничения времени',
  'intro.none': 'Выберите хотя бы один урок.', 'intro.missing': 'Недоступны: {list}.',
  'cover.title': 'Что охватывают уроки', 'cover.lesson': 'Урок', 'cover.cells': 'о чём спрашивают', 'cover.askable': 'в билете',
  'cover.shown': 'показано', 'cover.secure': 'усвоено', 'cover.caption': 'По каждому уроку: о скольких целях он спрашивает, сколько из них может войти в билет, сколько показывает ваш журнал и сколько усвоено.',
  'demo.later': 'Через два дня', 'demo.real': 'Настоящее время', 'demo.clock': 'Демо-часы: +{n} дн.', 'demo.note': 'Чтобы посмотреть более поздний билет, часы страниц этого устройства можно перевести вперёд. Записи с ними хранятся отдельно.',
  'start': 'Начать работу', 'next': 'Дальше', 'back': 'Назад', 'handin': 'Сдать работу', 'again': 'Новый билет',
  'item.of': 'Вопрос {i} из {n}', 'item.sure': 'Насколько вы уверены?', 'sure.1': 'Наугад', 'sure.2': 'Скорее уверен(а)', 'sure.3': 'Уверен(а)',
  'item.type': 'Ваш ответ', 'item.number': 'Ваш ответ (число)', 'item.order': 'Расставьте по порядку: двигайте кнопками.',
  'item.compute': 'Вычислите по данным значениям.', 'item.up': 'Выше', 'item.down': 'Ниже', 'item.relation': 'Как они связаны?', 'item.left': 'осталось {m} мин',
  'short': 'Выбранные уроки дают только {k} подходящих вопросов; в билете {k}, без добавления вопросов с выбором.',
  'end.eyebrow': 'Работа сдана', 'end.title': 'Этот билет',
  'end.count': 'Верно: {k} из {n}.', 'end.refuse.same-day': 'Работа написана в тот же день, когда вы впервые встретили этот материал. Она показывает, что в памяти сейчас; о готовности скажет работа хотя бы через сутки.',
  'end.refuse.thin': 'Слишком мало вопросов по материалу, встреченному хотя бы сутки назад ({n}; нужно не меньше {min}), чтобы судить о готовности. Напишите работу ещё раз через сутки.',
  'end.refuse.none': 'Сданных работ пока нет.',
  'end.ready': 'На таких вопросах по материалу, встреченному хотя бы сутки назад, вы, вероятно, ответите верно на {low}–{high} % ({level}-процентный интервал, по {k} из {n}).',
  'end.coverage': 'Это охватывает {c} % того, о чём могут спросить эти уроки, и только их: {list}.',
  'end.calibration': 'Уверенность и результат', 'end.cal.row': '{label}: верно {right} из {n}',
  'end.rows': 'По вопросам', 'end.yours': 'Ваш ответ', 'end.right': 'Верный ответ', 'end.none': '(нет ответа)',
  'outcome.right': 'верно', 'outcome.partial': 'отчасти', 'outcome.wrong': 'пока нет',
  'end.review': 'Вернуться к этому шагу', 'end.practise': 'Повторить то, что пора',
  'live.item': 'Вопрос {i} из {n}.', 'live.end': 'Работа сдана.',
  'load.error': 'Экзамен не открылся: {reason}', 'record.damaged': 'Сохранённые работы не читаются; новые работы поверх них не записываются.',
};

const TABLE = Object.freeze({ en, ru });

/** A reader of the page's words in a language, with `{name}` filled in. */
export function examStrings(lang) {
  const own = TABLE[lang] ?? en;
  return (key, vars = {}) => String(own[key] ?? en[key] ?? key).replace(/\{(\w+)\}/gu, (_, k) => (vars[k] === undefined ? `{${k}}` : String(vars[k])));
}
