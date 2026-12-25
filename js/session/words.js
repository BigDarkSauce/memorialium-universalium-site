// The session page's own words, in English and Russian. Everything about a lesson's subject comes from the
// lesson's strings; a relation's name comes from the atlas's table of relation types.

const en = {
  title: 'Session', 'to.atlas': 'Atlas', 'doc.title': 'Session: Memorialium Universalium', 'more.below': 'More below ↓',
  'intro.title': 'What is asked now',
  'intro.goal': '{n} questions: {due} to review, {fresh} new from the lessons you have opened.',
  'intro.goal.one': '1 question: {due} to review, {fresh} new from the lessons you have opened.',
  'intro.rule': 'One question at a time. No time limit. Hints are free; an answer shown in full does not count as yours.',
  'intro.none': 'Nothing is due, and the lessons you have opened hold nothing new to ask.',
  'intro.none.next': 'The next review comes due on {when}.', 'intro.none.open': 'Open a lesson first: a session asks only about what a lesson has shown you.',
  'intro.lessons': 'Lessons', 'lesson.open': 'Open the lesson',
  start: 'Start', check: 'Check', next: 'Next', finish: 'Finish', 'again': 'Ask what is left', 'to.atlas.go': 'Open the atlas',
  'count': '{k} / {n}', 'where.due': 'Review', 'where.new': 'New',
  'head.choice': 'Which one?', 'head.number': 'Work it out', 'head.order': 'Put in order', 'head.edge': 'Name the link', 'head.rebuild': 'Rebuild from memory',
  'replay.stills': 'Stills of each step, in your order.', 'replay.figure': 'The figure, played in your order.', 'replay.again': 'Play again', 'end.atlas': 'See these on the atlas', 'picture.figure': 'The figure of the step this question comes from',
  'ask.choice': 'Before the model shows it: which one?', 'ask.number': 'A new case. Work it out:', 'ask.order': 'Put these in order, first at the top.',
  'ask.rebuild': 'From memory, with the picture put away: rebuild the chain of this question, first step at the top.',
  'ask.edge': 'What is the relation from the first to the second?', 'edge.from': 'First', 'edge.to': 'Second',
  'number.label': 'Your answer', 'number.unit': 'Your answer, in {unit}', 'order.up': 'Move {name} up', 'order.down': 'Move {name} down', 'order.pos': 'place {k}',
  'sure': 'How sure are you?', 'sure.1': 'A guess', 'sure.2': 'Fairly sure', 'sure.3': 'Sure',
  'hint.next': 'Hint {k} of {n}', 'hint.full': 'Show the full answer', 'hint.attend': 'Look at: {names}.', 'hint.cue': 'It rests on: {names}.',
  'hint.relation': 'The relation: {claim}.', 'hint.answer': 'The answer: {answer}. It will not count as yours.',
  'unread': 'That cannot be read as an answer. Give a number.', 'unanswered': 'Give an answer first.',
  'right': 'Right.', 'wrong': 'Not yet.', 'partial': 'Partly right.', 'answer.is': 'The answer: {answer}.', 'why': 'Why: {claim}.',
  'answer.shown': 'The full answer was shown before you answered: this one does not count as yours. It will be asked again.',
  'open.step': 'Open this step in its lesson', 'replay': 'Your order, replayed', 'replay.right': 'in place', 'replay.wrong': 'out of place', 'replay.none': 'no picture',
  'picture.alt': 'The picture of the step this question comes from', 'picture.away': 'The picture is put away for this one.',
  'picture.before': 'What you had seen just before: the model has not answered yet.',
  'end.title': 'This session', 'end.asked': '{n} asked: {right} right, {partial} partly, {wrong} not yet.',
  'end.moved': 'What changed', 'end.moved.none': 'Nothing changed state this time.', 'end.move': '{name}: {from} → {to}',
  'end.now.unknown': 'not met yet', 'end.now.sighted': 'now seen in passing', 'end.now.met': 'now met in a lesson', 'end.now.shown': 'now answered once', 'end.now.secure': 'now secure', 'end.now.lapsed': 'slipping', 'end.on.atlas': 'on the atlas',
  'end.sure': 'How sure you were, and how it went', 'end.sure.row': '{level}: {right} of {n} right', 'end.sure.none': 'No confidence was given.',
  'end.next': 'What comes due next', 'end.next.row': '{name}: {when}', 'end.next.none': 'Nothing is scheduled yet.',
  'state.unknown': 'unknown', 'state.sighted': 'sighted', 'state.met': 'met', 'state.shown': 'shown', 'state.secure': 'secure',
  'demo.clock': 'Demo clock: +{n} days', 'demo.label': 'Demo clock', 'demo.plus': 'Two days later', 'demo.reset': 'Real time',
  'demo.why': 'For looking at what a later session asks, the clock of this device\'s lesson pages can be set ahead. Real records made with it carry that time.',
  'load.error': 'The session could not start: {reason}', 'ledger.error': 'This answer could not be saved: {reason}',
  'when.now': 'now', 'when.hours': 'in {n} h', 'when.days': 'in {n} days', 'when.day': 'tomorrow',
};

const ru = {
  title: 'Сессия', 'to.atlas': 'Атлас', 'doc.title': 'Сессия: Memorialium Universalium', 'more.below': 'Ниже есть ещё ↓',
  'intro.title': 'Что спрашивается сейчас',
  'intro.goal': 'Вопросов: {n}. К повторению: {due}, новых из открытых вами уроков: {fresh}.',
  'intro.goal.one': 'Один вопрос. К повторению: {due}, новых из открытых вами уроков: {fresh}.',
  'intro.rule': 'По одному вопросу. Времени сколько угодно. Подсказки бесплатны; ответ, показанный целиком, не засчитывается как ваш.',
  'intro.none': 'Повторять пока нечего, и в открытых вами уроках нет нового для вопросов.',
  'intro.none.next': 'Следующее повторение наступит {when}.', 'intro.none.open': 'Сначала откройте урок: сессия спрашивает только о том, что показал урок.',
  'intro.lessons': 'Уроки', 'lesson.open': 'Открыть урок',
  start: 'Начать', check: 'Проверить', next: 'Дальше', finish: 'Закончить', 'again': 'Спросить оставшееся', 'to.atlas.go': 'Открыть атлас',
  'count': '{k} / {n}', 'where.due': 'Повторение', 'where.new': 'Новое',
  'head.choice': 'Что из этого?', 'head.number': 'Вычислите', 'head.order': 'Расставьте по порядку', 'head.edge': 'Назовите связь', 'head.rebuild': 'Восстановите по памяти',
  'replay.stills': 'Кадры каждого шага в вашем порядке.', 'replay.figure': 'Рисунок, сыгранный в вашем порядке.', 'replay.again': 'Сыграть ещё раз', 'end.atlas': 'Посмотреть это в атласе', 'picture.figure': 'Рисунок шага, из которого взят этот вопрос',
  'ask.choice': 'До того как покажет модель: что из этого?', 'ask.number': 'Новый случай. Вычислите:', 'ask.order': 'Расставьте по порядку, первое сверху.',
  'ask.rebuild': 'По памяти, рисунок убран: восстановите цепочку этого вопроса, первый шаг сверху.',
  'ask.edge': 'Какова связь от первого ко второму?', 'edge.from': 'Первое', 'edge.to': 'Второе',
  'number.label': 'Ваш ответ', 'number.unit': 'Ваш ответ, {unit}', 'order.up': 'Поднять: {name}', 'order.down': 'Опустить: {name}', 'order.pos': 'место {k}',
  'sure': 'Насколько вы уверены?', 'sure.1': 'Наугад', 'sure.2': 'Скорее уверен(а)', 'sure.3': 'Уверен(а)',
  'hint.next': 'Подсказка {k} из {n}', 'hint.full': 'Показать полный ответ', 'hint.attend': 'Посмотрите на: {names}.', 'hint.cue': 'Это опирается на: {names}.',
  'hint.relation': 'Связь: {claim}.', 'hint.answer': 'Ответ: {answer}. Он не засчитается как ваш.',
  'unread': 'Это не читается как ответ. Введите число.', 'unanswered': 'Сначала дайте ответ.',
  'right': 'Верно.', 'wrong': 'Пока нет.', 'partial': 'Отчасти верно.', 'answer.is': 'Ответ: {answer}.', 'why': 'Почему: {claim}.',
  'answer.shown': 'Полный ответ был показан до вашего ответа: этот ответ не засчитывается как ваш. Вопрос будет задан снова.',
  'open.step': 'Открыть этот шаг в уроке', 'replay': 'Ваш порядок, шаг за шагом', 'replay.right': 'на месте', 'replay.wrong': 'не на месте', 'replay.none': 'нет рисунка',
  'picture.alt': 'Рисунок шага, из которого взят этот вопрос', 'picture.away': 'Для этого вопроса рисунок убран.',
  'picture.before': 'То, что вы видели перед этим: модель ещё не ответила.',
  'end.title': 'Эта сессия', 'end.asked': 'Спрошено: {n}. Верно: {right}, отчасти: {partial}, пока нет: {wrong}.',
  'end.moved': 'Что изменилось', 'end.moved.none': 'В этот раз ничто не сменило состояние.', 'end.move': '{name}: {from} → {to}',
  'end.now.unknown': 'ещё не встречалось', 'end.now.sighted': 'теперь видели мельком', 'end.now.met': 'теперь показано в уроке', 'end.now.shown': 'теперь один верный ответ', 'end.now.secure': 'теперь усвоено', 'end.now.lapsed': 'забывается', 'end.on.atlas': 'в атласе',
  'end.sure': 'Насколько вы были уверены и что вышло', 'end.sure.row': '{level}: верно {right} из {n}', 'end.sure.none': 'Уверенность не указывалась.',
  'end.next': 'Что повторять следующим', 'end.next.row': '{name}: {when}', 'end.next.none': 'Пока ничего не запланировано.',
  'state.unknown': 'неизвестно', 'state.sighted': 'замечено', 'state.met': 'встречено', 'state.shown': 'показано', 'state.secure': 'прочно',
  'demo.clock': 'Демо-часы: +{n} дн.', 'demo.label': 'Демо-часы', 'demo.plus': 'Два дня спустя', 'demo.reset': 'Настоящее время',
  'demo.why': 'Чтобы посмотреть, что спросит более поздняя сессия, часы страниц уроков на этом устройстве можно перевести вперёд. Записи, сделанные так, несут это время.',
  'load.error': 'Сессия не смогла начаться: {reason}', 'ledger.error': 'Этот ответ не удалось сохранить: {reason}',
  'when.now': 'сейчас', 'when.hours': 'через {n} ч', 'when.days': 'через {n} дн.', 'when.day': 'завтра',
};

export const SESSION_STRINGS = Object.freeze({ en, ru });

/** @returns {(key: string, vars?: Record<string, string|number>) => string} throws on a key the page has no word for */
export function sessionStrings(lang) {
  const own = SESSION_STRINGS[lang] ?? en;
  return (key, vars = {}) => {
    if (!Object.hasOwn(own, key)) throw new RangeError(`the session has no word "${key}"`);
    return own[key].replace(/\{(\w+)\}/g, (whole, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : whole));
  };
}

/** When a time is, said from now: now, in hours, tomorrow, in days. Pure. */
export function whenOf(t, at, now) {
  const hours = (at - now) / 3600000;
  if (hours <= 0) return t('when.now');
  if (hours < 20) return t('when.hours', { n: Math.max(1, Math.round(hours)) });
  const days = Math.round(hours / 24);
  return days <= 1 ? t('when.day') : t('when.days', { n: days });
}
