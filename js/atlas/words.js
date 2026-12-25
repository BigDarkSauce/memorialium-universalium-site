/** The atlas screen's own words, in English and Russian. Lesson words come from the atlas file. */
import { TYPE_PHRASE } from '../core/atlas/index.js';

const EN = {
  title: 'Atlas', 'zoom.course': 'Concepts', 'zoom.chapter': 'Route', 'zoom.lesson': 'Reasoning', 'zoom.part': 'Parts',
  'zoom.label': 'Level of the map', 'map.label': 'The map. Arrow keys move between nodes, Enter opens one, plus and minus zoom, zero fits.',
  'tool.outline': 'Outline', 'tool.tasks': 'Practise', 'tool.record': 'Record', 'tool.fit': 'Fit', 'tool.fit.label': 'Fit: the node and its neighbours', 'tool.whole': 'All', 'tool.whole.label': 'All: the whole map', 'tool.view': 'View of the map', 'tool.in': 'Zoom in', 'tool.out': 'Zoom out',
  'map.quiet': '{n} more relations elsewhere, drawn quietly', 'map.quiet.one': '1 more relation elsewhere, drawn quietly',
  'state.unknown': 'not met yet', 'state.sighted': 'seen in passing', 'state.met': 'shown in a lesson', 'state.shown': 'answered once', 'state.secure': 'secure', 'state.lapsed': 'slipping',
  'legend.label': 'Legend', 'legend.produced': 'edge you have produced', 'legend.dashed': 'edge not yet produced',
  'card.none.title': 'Pick a node', 'card.none.body': 'Each node is one idea of a lesson. Open one to see what it says and where it leads.',
  'card.state': 'How well you know it', 'card.details': 'Stated with it', 'card.edges': 'Joined to', 'card.deeper': 'Go deeper', 'card.lesson': 'Open this step in its lesson', 'card.capstone': 'The whole lesson as one picture',
  'card.practise': 'Practise what is due', 'card.edge.claims': 'The two claims in full', 'card.close': 'Close', 'card.more': 'More', 'card.less': 'Less', 'card.below': 'More below ↓',
  'card.edge': 'A link', 'card.edge.own': 'Drawn from the order of the lesson\'s reasoning; no quote states it.', 'card.edge.quote': 'The source says',
  'card.edge.produced': 'You have produced this link.', 'card.edge.dashed': 'Dashed until you produce it yourself in a task.',
  'kind.unit': 'Unit', 'kind.question': 'Question', 'kind.claim': 'Concept', 'kind.entity': 'Thing', 'kind.mechanism': 'Mechanism', 'kind.misconception': 'Misconception', 'kind.evidence': 'Evidence', 'kind.step': 'Step', 'kind.part': 'Part',
  'demo.on': 'Demonstration data', 'demo.banner': 'Demonstration data: not your record', 'demo.show': 'Show demonstration data', 'demo.hide': 'Back to my record',
  'record.title': 'Your record', 'record.count': 'events', 'record.empty': 'Nothing is recorded yet. Lessons will write here; so do the tasks on this map.',
  'record.export': 'Save as a file', 'record.import': 'Load a file', 'record.clear': 'Clear the record', 'record.clear.sure': 'Clear it: this cannot be undone',
  'record.kept': 'Kept on this device only.', 'record.memory': 'This browser gives no storage: the record lasts until the page closes.', 'record.states': 'Nodes by state',
  'record.bad': 'That file is not a record and nothing was changed.', 'record.loaded': 'Record loaded.', 'record.cleared': 'Record cleared.', 'record.damaged': 'The stored record is damaged and was left untouched. Save it as a file, or clear it.',
  'outline.title': 'Outline of the map', 'outline.close': 'Close outline',
  'task.pick': 'Choose a task', 'task.none': 'Nothing you have met yet can be asked this way. Open a lesson first, or show the demonstration data.',
  'task.rebuild-edge': 'Rebuild a link', 'task.place-node': 'Put a node back', 'task.complete-skeleton': 'Complete the skeleton', 'task.find': 'Find it', 'task.trace-path': 'Trace a path',
  'task.check': 'Check', 'task.next': 'Another', 'task.done': 'Done', 'task.cancel': 'Leave the task',
  'task.right': 'Right.', 'task.partial': 'Partly right.', 'task.wrong': 'Not right.',
  'task.edge.ask': 'These two are joined. Which way does the link run, and what does it say?', 'task.edge.dir': 'Direction', 'task.edge.type': 'Relation', 'task.edge.phrase': 'In the lesson\'s words',
  'task.edge.counted': 'Counted as produced.', 'task.edge.notyet': 'Recorded. It will count as produced once its lesson has shown you this link.',
  'task.place.ask': 'Four nodes are lifted off the map. Where does this one go?', 'task.place.slot': 'Gap',
  'task.skeleton.ask': 'Five nodes stand. Put the others back and draw the links that touch them.', 'task.skeleton.places': 'Where each node goes', 'task.skeleton.links': 'Links', 'task.skeleton.add': 'Add link', 'task.skeleton.remove': 'Remove', 'task.skeleton.from': 'From', 'task.skeleton.to': 'To', 'task.skeleton.nowhere': 'not placed',
  'task.find.ask': 'The titles are put away. Go to this node and choose it:', 'task.find.this': 'This one', 'task.find.unnamed': 'node',
  'task.path.ask': 'The links are put away. Name every node on the way, in order.', 'task.path.from': 'From', 'task.path.to': 'to', 'task.path.add': 'Add the node in focus', 'task.path.undo': 'Take the last one back', 'task.path.sofar': 'Your path',
  'task.parts': 'of', 'live.zoom': 'Level', 'live.focus': 'At', 'error.start': 'The atlas could not start',
};

const RU = {
  title: 'Атлас', 'zoom.course': 'Понятия', 'zoom.chapter': 'Маршрут', 'zoom.lesson': 'Рассуждение', 'zoom.part': 'Части',
  'zoom.label': 'Уровень карты', 'map.label': 'Карта. Стрелки переходят между узлами, клавиша ввода открывает узел, плюс и минус меняют масштаб, ноль показывает целиком.',
  'tool.outline': 'Оглавление', 'tool.tasks': 'Упражнения', 'tool.record': 'Журнал', 'tool.fit': 'Вид', 'tool.fit.label': 'Вид: узел и его соседи', 'tool.whole': 'Вся', 'tool.whole.label': 'Вся карта целиком', 'tool.view': 'Вид карты', 'tool.in': 'Крупнее', 'tool.out': 'Мельче',
  'map.quiet': 'Ещё связей в других местах: {n}, они приглушены', 'map.quiet.one': 'Ещё одна связь в другом месте, приглушена',
  'state.unknown': 'ещё не встречалось', 'state.sighted': 'видели мельком', 'state.met': 'показано в уроке', 'state.shown': 'один верный ответ', 'state.secure': 'усвоено', 'state.lapsed': 'забывается',
  'legend.label': 'Обозначения', 'legend.produced': 'связь, которую вы построили сами', 'legend.dashed': 'связь ещё не построена',
  'card.none.title': 'Выберите узел', 'card.none.body': 'Каждый узел — одна мысль урока. Откройте узел, чтобы увидеть, что он утверждает и куда ведёт.',
  'card.state': 'Насколько вы это знаете', 'card.details': 'Сказано вместе с этим', 'card.edges': 'Связано с', 'card.deeper': 'Глубже', 'card.lesson': 'Открыть этот шаг в уроке', 'card.capstone': 'Весь урок одной картиной',
  'card.practise': 'Повторить то, что пора', 'card.edge.claims': 'Оба утверждения полностью', 'card.close': 'Закрыть', 'card.more': 'Ещё', 'card.less': 'Свернуть', 'card.below': 'Ниже есть ещё ↓',
  'card.edge': 'Связь', 'card.edge.own': 'Проведена по порядку рассуждения в уроке; цитаты для неё нет.', 'card.edge.quote': 'В источнике сказано',
  'card.edge.produced': 'Эту связь вы построили сами.', 'card.edge.dashed': 'Пунктир, пока вы не построите её сами в упражнении.',
  'kind.unit': 'Тема', 'kind.question': 'Вопрос', 'kind.claim': 'Понятие', 'kind.entity': 'Объект', 'kind.mechanism': 'Механизм', 'kind.misconception': 'Заблуждение', 'kind.evidence': 'Свидетельство', 'kind.step': 'Шаг', 'kind.part': 'Часть',
  'demo.on': 'Демонстрационные данные', 'demo.banner': 'Демонстрационные данные: это не ваш журнал', 'demo.show': 'Показать демонстрационные данные', 'demo.hide': 'Вернуться к моему журналу',
  'record.title': 'Ваш журнал', 'record.count': 'событий', 'record.empty': 'Пока ничего не записано. Сюда пишут уроки и упражнения на этой карте.',
  'record.export': 'Сохранить в файл', 'record.import': 'Загрузить файл', 'record.clear': 'Очистить журнал', 'record.clear.sure': 'Очистить: вернуть будет нельзя',
  'record.kept': 'Хранится только на этом устройстве.', 'record.memory': 'Браузер не даёт хранилища: журнал живёт, пока открыта страница.', 'record.states': 'Узлы по состояниям',
  'record.bad': 'Этот файл не журнал; ничего не изменено.', 'record.loaded': 'Журнал загружен.', 'record.cleared': 'Журнал очищен.', 'record.damaged': 'Сохранённый журнал повреждён и оставлен как есть. Сохраните его в файл или очистите.',
  'outline.title': 'Оглавление карты', 'outline.close': 'Закрыть оглавление',
  'task.pick': 'Выберите упражнение', 'task.none': 'Из того, что вы уже встречали, так спросить пока нечего. Сначала откройте урок или покажите демонстрационные данные.',
  'task.rebuild-edge': 'Восстановить связь', 'task.place-node': 'Вернуть узел на место', 'task.complete-skeleton': 'Достроить каркас', 'task.find': 'Найти узел', 'task.trace-path': 'Пройти путь',
  'task.check': 'Проверить', 'task.next': 'Ещё одно', 'task.done': 'Готово', 'task.cancel': 'Выйти из упражнения',
  'task.right': 'Верно.', 'task.partial': 'Верно отчасти.', 'task.wrong': 'Неверно.',
  'task.edge.ask': 'Эти два узла связаны. В какую сторону идёт связь и что она утверждает?', 'task.edge.dir': 'Направление', 'task.edge.type': 'Отношение', 'task.edge.phrase': 'Словами урока',
  'task.edge.counted': 'Засчитано как построенная связь.', 'task.edge.notyet': 'Записано. Связь будет засчитана, когда урок покажет её вам.',
  'task.place.ask': 'Четыре узла сняты с карты. Куда поставить этот?', 'task.place.slot': 'Место',
  'task.skeleton.ask': 'Пять узлов стоят на месте. Верните остальные и проведите связи, которые их касаются.', 'task.skeleton.places': 'Куда поставить каждый узел', 'task.skeleton.links': 'Связи', 'task.skeleton.add': 'Добавить связь', 'task.skeleton.remove': 'Убрать', 'task.skeleton.from': 'От', 'task.skeleton.to': 'К', 'task.skeleton.nowhere': 'не поставлен',
  'task.find.ask': 'Названия убраны. Перейдите к этому узлу и выберите его:', 'task.find.this': 'Вот этот', 'task.find.unnamed': 'узел',
  'task.path.ask': 'Связи убраны. Назовите по порядку каждый узел на пути.', 'task.path.from': 'От', 'task.path.to': 'до', 'task.path.add': 'Добавить узел в фокусе', 'task.path.undo': 'Убрать последний', 'task.path.sofar': 'Ваш путь',
  'task.parts': 'из', 'live.zoom': 'Уровень', 'live.focus': 'Узел', 'error.start': 'Атлас не запустился',
};

const SHEETS = Object.freeze({ en: Object.freeze(EN), ru: Object.freeze(RU) });

/** @returns {(key: string) => string} the word for a key in a language; a missing key is said as the key */
export function wordsOf(lang) {
  const sheet = SHEETS[lang === 'ru' ? 'ru' : 'en'];
  return (key) => (Object.hasOwn(sheet, key) ? sheet[key] : Object.hasOwn(EN, key) ? EN[key] : key);
}

/** A relation type in words. */
export const typeWord = (type, lang) => (Object.hasOwn(TYPE_PHRASE, type) ? TYPE_PHRASE[type][lang === 'ru' ? 'ru' : 'en'] : String(type));

/** The word for a node's kind: the map's own kinds, and "step" for every kind of reasoning node. */
export function kindWord(node, t) {
  if (node.zoom === 'lesson') return t('kind.step');
  if (node.zoom === 'part') return t('kind.part');
  const key = `kind.${node.kind}`;
  return t(key) === key ? t('kind.claim') : t(key);
}

export const pickLang = (search, prefer) => {
  const asked = new URLSearchParams(search).get('lang');
  if (asked === 'en' || asked === 'ru') return asked;
  return (prefer ?? []).some((l) => String(l).toLowerCase().startsWith('ru')) ? 'ru' : 'en';
};
