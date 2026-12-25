// The run page's own words, English and Russian. A question, a claim or a choice is always the lesson's own
// string (through the session's item words); these are only the words of the expedition itself.
import { sessionStrings } from '../../session/words.js';

const en = {
  'doc.title': 'Expedition: Memorialium Universalium', title: 'Expedition', 'to.atlas': 'Atlas', 'to.session': 'Practise what is due', journal: 'Journal', 'map.label': 'The route of this expedition',
  'kind.orient': 'Orient', 'kind.inspect': 'Inspect', 'kind.predict': 'Predict', 'kind.trace': 'Trace a link', 'kind.build': 'Build the order', 'kind.transfer': 'New case', 'kind.repair': 'Repair', 'kind.camp': 'Camp', 'kind.boss': 'Closed-book test',
  'goal.orient': 'See the whole question before any item.', 'goal.inspect': 'Say what this stage states: name it, write its number back.', 'goal.predict': 'Commit to what the model will do, then see it.',
  'goal.trace': 'Name the link between two claims of this stage.', 'goal.build': 'Put this stage in the order the model runs it.', 'goal.transfer': 'Work the rule out at values you have not seen.',
  'goal.repair': 'Answer again what went wrong before, as a new case.', 'goal.camp': 'Review what is due, read this run\'s page.', 'goal.boss': 'The whole chapter, with no help: rebuild its chain from memory, predict under a change, work a new case.',
  'constraint.orient': 'Nothing is scored.', 'constraint.inspect': 'Hints are free; a full answer does not count as yours.', 'constraint.predict': 'Choices feed how sure you were, not your record.',
  'constraint.trace': 'Hints are free.', 'constraint.build': 'Any order the model accepts passes.', 'constraint.transfer': 'The values are drawn first, the answer is computed after.',
  'constraint.repair': 'It closes only a day or more after it opened.', 'constraint.camp': 'At most three items.', 'constraint.boss': 'Closed book: no hints, no verdict until the end.',
  'constraint.label': 'Rule', 'items.label': 'Items', 'time.label': 'Time',
  'brief.items': '{n} items', 'brief.items.one': '1 item', 'brief.none': 'no items', 'brief.time': 'about {n} min', 'brief.stage': 'Stage {k} of {n}',
  enter: 'Enter', leave: 'Leave for the map', back: 'Back to the brief', 'to.map': 'Back to the map', 'next.item': 'Next', 'submit': 'Hand in',
  'more.map': 'More below ↓', 'map.next': 'Choose where to go next', 'map.go': 'Go to: {kind}', 'map.done': 'The route is done.', 'map.sealed': 'Sealed: needs the {tool}', 'map.open.sealed': 'Opened by the {tool}', 'map.gate': 'Behind a gate', 'map.you': 'Done',
  'resolved.S': 'Done.', 'resolved.P': 'Partly done.', 'resolved.F': 'Not yet: the run goes on.', 'resolved.items': '{right} of {n} right.',
  'resolved.repair': 'A repair card is open: "{wrong}" was your answer. It comes back as a new case on {when}.', 'resolved.principle': 'The principle behind the missed item: {claim}',
  'resolved.kept': 'Nothing you have done is lost.', 'resolved.tool': 'New tool: the {tool}. {use}.',
  'gate.title': 'Locked until stage {k} is shown', 'gate.body': 'This stage rests on: {claim}', 'gate.why': 'You have not answered it yourself yet. Two ways through:',
  'gate.prove': 'Show it: 3 items', 'gate.detour': 'Take the detour: inspect that stage', 'gate.failed': 'Not this time. The detour opens the gate whatever happens.', 'gate.open': 'The gate is open.',
  'camp.none': 'Nothing is due here today.', 'camp.more': 'More is waiting; it will come in a later camp.', 'camp.page': 'This run so far',
  'boss.report': 'The report', 'boss.k': '{k} of {n} right.', 'boss.interval': 'A day or more after meeting this material: on items like these, between {low}% and {high}% right ({cover}% interval), relative to what this chapter covers.', 'boss.again': 'It can be taken again after a day, with new items.',
  'journal.title': 'Journal', 'journal.empty': 'Nothing yet.', 'journal.discovery': 'Found: {name}', 'journal.repair': 'Open repair: {name} (you said "{wrong}")', 'journal.repaired': 'Repaired: {name}', 'journal.boss': 'Closed-book test: {k} of {n}',
  'journal.tools': 'Tools', 'journal.notools': 'No tool yet.', 'journal.repairs': 'Open repairs',
  'tool.inspector': 'mechanism inspector', 'tool.tracer': 'causal tracer', 'tool.counterfactual': 'counterfactual lens', 'tool.boundary': 'boundary tester', 'tool.scale': 'scale lens', 'tool.comparator': 'evidence comparator',
  'run.new': 'Start a new expedition', 'run.done': 'This expedition is complete. The atlas shows what moved.', 'run.chapter': 'Chapter',
  'load.error': 'The expedition could not start: {reason}', 'store.error': 'This could not be saved: {reason}',
  'store.damaged': 'Your {which} could not be read; it is kept as it is and nothing is written over it.', 'record.campaign': 'expedition record', 'record.journal': 'journal',
  'map.shape': '{stops} stops · about {min} min · ends in a closed-book test', 'map.locked': 'Locked: show stage {k} first',
  'map.sealed.short': 'needs the {tool}', 'map.sealed.open.short': 'opened by the {tool}',
  'effort.produce': '{n} to write or build', 'effort.pick': '{n} to pick', 'effort.mixed': '{n} items, some to write',
  'effort.short.produce': '{min} min · {n} to write', 'effort.short.pick': '{min} min · {n} to pick', 'effort.short.mixed': '{min} min · {n} mixed',
  answer: 'Hand in', 'check': 'Check',
  'compare.title': 'You and the model', 'compare.you': 'You said: {answer}', 'compare.model': 'What the model does at this step:',
  'boss.today': 'This was taken the day you met this material. It says what is in mind now; readiness needs a retest after a day.',
  'boss.sure': 'When you were sure: {right} of {n} right.', 'boss.reasked': '{n} of these items come back from this map, as new cases.',
  'journal.question': 'To come back to: {name}', 'map.only': 'Next on the route: {kind}.',
  'end.title': 'The expedition is done', 'end.can': 'What you produced yourself this time', 'end.can.none': 'Nothing produced unaided yet: the repairs below are the way in.',
  'end.fixed': 'Old answers, put right', 'end.question': 'Pick one question to come back to', 'end.repair': 'Next chance to repair "{name}": {when}.',
  'tool.use.inspector': 'It lets you open sealed inspect nodes', 'tool.use.tracer': 'It lets you open sealed trace nodes', 'tool.use.counterfactual': 'It lets you open sealed prediction nodes',
  'tool.use.boundary': 'It lets you open sealed new-case nodes', 'tool.use.scale': 'It lets you open sealed build nodes', 'tool.use.comparator': 'It lets you compare evidence across chapters',
};

const ru = {
  'doc.title': 'Экспедиция: Memorialium Universalium', title: 'Экспедиция', 'to.atlas': 'Атлас', 'to.session': 'Повторить то, что пора', journal: 'Журнал', 'map.label': 'Маршрут этой экспедиции',
  'kind.orient': 'Обзор', 'kind.inspect': 'Осмотр', 'kind.predict': 'Прогноз', 'kind.trace': 'Найти связь', 'kind.build': 'Собрать порядок', 'kind.transfer': 'Новый случай', 'kind.repair': 'Исправление', 'kind.camp': 'Привал', 'kind.boss': 'Закрытая проверка',
  'goal.orient': 'Увидеть весь вопрос до заданий.', 'goal.inspect': 'Сказать, что утверждает этот этап: назвать, вписать число.', 'goal.predict': 'Решить, что сделает модель, затем увидеть.',
  'goal.trace': 'Назвать связь между двумя утверждениями этапа.', 'goal.build': 'Расставить этап в том порядке, в каком его проходит модель.', 'goal.transfer': 'Применить правило к значениям, которых вы не видели.',
  'goal.repair': 'Ответить заново там, где была ошибка, на новом случае.', 'goal.camp': 'Повторить то, что пора, прочитать страницу этой экспедиции.', 'goal.boss': 'Вся глава без подсказок: восстановить цепочку по памяти, предсказать при изменении, решить новый случай.',
  'constraint.orient': 'Ничего не оценивается.', 'constraint.inspect': 'Подсказки бесплатны; показанный ответ не засчитывается.', 'constraint.predict': 'Выбор показывает уверенность, а не входит в журнал знаний.',
  'constraint.trace': 'Подсказки бесплатны.', 'constraint.build': 'Подходит любой порядок, который принимает модель.', 'constraint.transfer': 'Сначала выбираются значения, потом вычисляется ответ.',
  'constraint.repair': 'Закрывается не раньше чем через сутки.', 'constraint.camp': 'Не больше трёх заданий.', 'constraint.boss': 'Без книги: без подсказок, итог только в конце.',
  'constraint.label': 'Правило', 'items.label': 'Задания', 'time.label': 'Время',
  'brief.items': 'заданий: {n}', 'brief.items.one': '1 задание', 'brief.none': 'без заданий', 'brief.time': 'около {n} мин', 'brief.stage': 'Этап {k} из {n}',
  enter: 'Войти', leave: 'Вернуться к карте', back: 'Назад к описанию', 'to.map': 'К карте', 'next.item': 'Дальше', 'submit': 'Сдать',
  'more.map': 'Ниже есть ещё ↓', 'map.next': 'Выберите, куда идти дальше', 'map.go': 'Дальше: {kind}', 'map.done': 'Маршрут пройден.', 'map.sealed': 'Закрыто: нужен инструмент «{tool}»', 'map.open.sealed': 'Открыто инструментом «{tool}»', 'map.gate': 'За воротами', 'map.you': 'Пройдено',
  'resolved.S': 'Готово.', 'resolved.P': 'Частично.', 'resolved.F': 'Пока нет: экспедиция продолжается.', 'resolved.items': 'Верно: {right} из {n}.',
  'resolved.repair': 'Открыта карточка исправления: вы ответили «{wrong}». Она вернётся новым случаем {when}.', 'resolved.principle': 'Принцип за ошибкой: {claim}',
  'resolved.kept': 'Ничего из сделанного не потеряно.', 'resolved.tool': 'Новый инструмент: «{tool}». {use}.',
  'gate.title': 'Закрыто, пока не показан этап {k}', 'gate.body': 'Этот этап опирается на: {claim}', 'gate.why': 'Вы ещё не ответили на это сами. Два пути:',
  'gate.prove': 'Показать: 3 задания', 'gate.detour': 'Обойти: осмотреть тот этап', 'gate.failed': 'Не в этот раз. Обход откроет ворота при любом исходе.', 'gate.open': 'Ворота открыты.',
  'camp.none': 'Сегодня здесь повторять нечего.', 'camp.more': 'Есть ещё: это придёт на следующем привале.', 'camp.page': 'Эта экспедиция пока',
  'boss.report': 'Итог', 'boss.k': 'Верно: {k} из {n}.', 'boss.interval': 'Через сутки и больше после знакомства с материалом: на таких заданиях верно {low}–{high}% (интервал {cover}%), в пределах того, что охватывает эта глава.', 'boss.again': 'Пройти снова можно через сутки, с новыми заданиями.',
  'journal.title': 'Журнал', 'journal.empty': 'Пока пусто.', 'journal.discovery': 'Найдено: {name}', 'journal.repair': 'Открыто исправление: {name} (вы ответили «{wrong}»)', 'journal.repaired': 'Исправлено: {name}', 'journal.boss': 'Закрытая проверка: {k} из {n}',
  'journal.tools': 'Инструменты', 'journal.notools': 'Инструментов пока нет.', 'journal.repairs': 'Открытые исправления',
  'tool.inspector': 'осмотр механизма', 'tool.tracer': 'след причин', 'tool.counterfactual': 'линза «что если»', 'tool.boundary': 'проверка границ', 'tool.scale': 'линза масштаба', 'tool.comparator': 'сравнение свидетельств',
  'run.new': 'Начать новую экспедицию', 'run.done': 'Экспедиция завершена. Атлас показывает, что изменилось.', 'run.chapter': 'Глава',
  'load.error': 'Экспедиция не запустилась: {reason}', 'store.error': 'Не удалось сохранить: {reason}',
  'store.damaged': 'Не удалось прочитать: {which}. Запись оставлена как есть, поверх ничего не пишется.', 'record.campaign': 'журнал экспедиций', 'record.journal': 'дневник',
  'map.shape': 'остановок: {stops} · около {min} мин · в конце закрытая проверка', 'map.locked': 'Закрыто: сначала этап {k}',
  'map.sealed.short': 'нужен «{tool}»', 'map.sealed.open.short': 'открыто: «{tool}»',
  'effort.produce': 'написать или собрать: {n}', 'effort.pick': 'выбрать: {n}', 'effort.mixed': 'заданий: {n}, часть письменных',
  'effort.short.produce': '{min} мин · писать: {n}', 'effort.short.pick': '{min} мин · выбрать: {n}', 'effort.short.mixed': '{min} мин · смешанно: {n}',
  answer: 'Сдать ответ', 'check': 'Проверить',
  'compare.title': 'Вы и модель', 'compare.you': 'Вы ответили: {answer}', 'compare.model': 'Что делает модель на этом шаге:',
  'boss.today': 'Проверка пройдена в день знакомства с материалом. Она показывает, что в памяти сейчас; о готовности скажет повтор через сутки.',
  'boss.sure': 'Когда вы были уверены: верно {right} из {n}.', 'boss.reasked': 'Заданий, вернувшихся с этой карты новыми случаями: {n}.',
  'journal.question': 'Вернуться к: {name}', 'map.only': 'Дальше по маршруту: {kind}.',
  'end.title': 'Экспедиция пройдена', 'end.can': 'Что вы сделали сами на этот раз', 'end.can.none': 'Самостоятельных ответов пока нет: путь к ним — исправления ниже.',
  'end.fixed': 'Старые ответы, исправленные', 'end.question': 'Выберите один вопрос, к которому вернуться', 'end.repair': 'Следующая возможность исправить «{name}»: {when}.',
  'tool.use.inspector': 'Открывает закрытые узлы осмотра', 'tool.use.tracer': 'Открывает закрытые узлы связей', 'tool.use.counterfactual': 'Открывает закрытые узлы прогноза',
  'tool.use.boundary': 'Открывает закрытые узлы новых случаев', 'tool.use.scale': 'Открывает закрытые узлы сборки', 'tool.use.comparator': 'Позволяет сравнивать свидетельства разных глав',
};

export const RUN_STRINGS = Object.freeze({ en, ru });

/** The run's words with the session's item words under them: `t(key, vars)`. */
export function runStrings(lang) {
  const own = RUN_STRINGS[lang] ?? en;
  const items = sessionStrings(lang);
  return (key, vars = {}) => {
    const text = Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : null;
    if (text === null) return items(key, vars);
    return text.replace(/\{(\w+)\}/gu, (_, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : `{${k}}`));
  };
}
