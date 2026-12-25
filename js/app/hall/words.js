/**
 * The hall's own words, in the app's language. The hall has no document of its own, so, like the
 * list view and the settings (model/strings.js `uiStrings`), it follows the browser's first language:
 * Russian where the browser asks for it, English otherwise. Every visible word of the hall's chrome
 * (the bar, the corner, the tips, the walk controls, the menus, the scroll opening) comes from here.
 * Pure: no DOM.
 */
import { SHEET_WORDS } from './words-sheets.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** Russian plural: 1 свиток, 2 свитка, 5 свитков. */
const ru = (n, one, few, many) => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  const w = a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
  return `${n} ${w}`;
};

const EN = Object.freeze({
  search: 'Search the library',
  searchShort: 'Search the library',
  found: (n) => `${n} found`,
  add: 'Add a document',
  addHere: 'Add a document: it lands here',
  get: 'Get scroll',
  more: 'More',
  doneArranging: 'Done arranging',
  overview: 'Overview',
  walk: 'Walk',
  speed: 'Speed',
  speedLabel: 'Walking speed, metres a second',
  howYouMove: 'How you move',
  corner: 'Sound, quality, engine, map',
  hallMap: 'Map of the hall (M)',
  hallMapShort: 'Map of the hall',
  scrollMenu: '⋯ Scroll menu',
  scrollMenuTitle: 'The scroll’s menu (right click, the menu key or Shift+F10)',
  untitled: 'Untitled',
  table: 'On the table',
  lede: (name, scrolls, units, cases) => `${name} · ${plural(scrolls, 'scroll', 'scrolls')}, ${plural(units, 'unit', 'units')}, ${plural(cases, 'bookcase', 'bookcases')}`,
  ledeEmpty: (name) => `${name} · no scroll yet: add a PDF or a deck of slides`,
  tips: Object.freeze({
    look: 'Drag, or hold A or D, to look round the hall',
    walk: 'Press V to walk among the shelves',
    open: 'Click a scroll to take it out and open it',
    done: 'A D look · W S lean in · V walk · [ ] scrolls · Enter open · M map · L list · / search',
    walking: 'W S walk · A D step sideways · arrows or drag turn · Shift faster · V overview · Enter open',
    arranging: 'Drag a scroll to a cradle, or a bookcase by its name plate or plinth along the wall. Click a scroll for its menu.',
  }),
  selected: (title, shelf) => `${title}, ${shelf}. Enter opens it.`,
  back: 'The scroll is back in its place.',
  arranging: 'Arranging the library.',
  doneSaid: 'Done arranging.',
  menu: Object.freeze({
    open: 'Open scroll', star: '★ Tag as important', unstar: '★ Remove the star', hang: 'Hang on chains', lay: 'Lay in a cradle',
    move: 'Move to…', duplicate: 'Duplicate', visible: '● Visible · make private', private: '○ Private · mark visible',
    export: 'Export as a course file', delete: 'Delete scroll…', onChains: 'on chains', row: (n) => `row ${n}`, place: (n) => `place ${n}`,
  }),
  more_: Object.freeze({
    title: 'The library', arrange: 'Arrange library', ledger: 'Ledger', port: 'Import / export', saves: 'Libraries (save slots)',
    list: 'List view · L', settings: 'Settings', main: 'Main menu',
  }),
  sound: (on) => (on ? 'Sound is on: turn it off' : 'Sound is off: turn it on'),
  volume: 'Volume',
  quality: (q) => `Graphics quality: ${q}. Click to change`,
  qualities: Object.freeze({ auto: 'automatic', low: 'low', high: 'high' }),
  engine: 'Who authors the lessons',
  opening: 'Esc puts it back · Enter opens it',
  facts: (units, revealed, state) => `${plural(units, 'unit', 'units')} · ${revealed} revealed · ${state}`,
  states: Object.freeze({ untouched: 'not started', predicted: 'begun', revealed: 'in progress', 'boundary-seen': 'in progress', 'transfer-passed': 'complete' }),
  doorTitle: 'Title page',
  doorTo: (title) => (title ? `The door: back to ${title}` : 'The door: to the title page'),
});

const RU = Object.freeze({
  search: 'Поиск по библиотеке',
  searchShort: 'Поиск',
  found: (n) => `найдено: ${n}`,
  add: 'Добавить документ',
  addHere: 'Добавить документ: он ляжет сюда',
  get: 'Взять свиток',
  more: 'Ещё',
  doneArranging: 'Готово',
  overview: 'Обзор',
  walk: 'Прогулка',
  speed: 'Скорость',
  speedLabel: 'Скорость шага, метров в секунду',
  howYouMove: 'Как двигаться',
  corner: 'Звук, качество, движок, план',
  hallMap: 'План зала (M)',
  hallMapShort: 'План зала',
  scrollMenu: '⋯ Меню свитка',
  scrollMenuTitle: 'Меню свитка (правая кнопка, клавиша меню или Shift+F10)',
  untitled: 'Без названия',
  table: 'На столе',
  lede: (name, scrolls, units, cases) => `${name} · ${ru(scrolls, 'свиток', 'свитка', 'свитков')}, ${ru(units, 'раздел', 'раздела', 'разделов')}, ${ru(cases, 'шкаф', 'шкафа', 'шкафов')}`,
  ledeEmpty: (name) => `${name} · свитков пока нет: добавьте PDF или презентацию`,
  tips: Object.freeze({
    look: 'Потяните или держите A или D, чтобы осмотреть зал',
    walk: 'Нажмите V, чтобы пройтись между полками',
    open: 'Нажмите на свиток, чтобы достать и развернуть его',
    done: 'A D осмотр · W S ближе · V прогулка · [ ] свитки · Enter открыть · M план · L список · / поиск',
    walking: 'W S шаг · A D вбок · стрелки или мышь поворот · Shift быстрее · V обзор · Enter открыть',
    arranging: 'Перетащите свиток в ячейку, а шкаф — за табличку или цоколь вдоль стены. Нажмите на свиток, чтобы открыть его меню.',
  }),
  selected: (title, shelf) => `${title}, ${shelf}. Enter открывает его.`,
  back: 'Свиток снова на своём месте.',
  arranging: 'Расстановка библиотеки.',
  doneSaid: 'Расстановка закончена.',
  menu: Object.freeze({
    open: 'Открыть свиток', star: '★ Отметить как важный', unstar: '★ Снять отметку', hang: 'Повесить на цепи', lay: 'Положить в ячейку',
    move: 'Переместить…', duplicate: 'Сделать копию', visible: '● Виден · сделать личным', private: '○ Личный · сделать видимым',
    export: 'Экспорт в файл курса', delete: 'Удалить свиток…', onChains: 'на цепях', row: (n) => `ряд ${n}`, place: (n) => `место ${n}`,
  }),
  more_: Object.freeze({
    title: 'Библиотека', arrange: 'Расставить библиотеку', ledger: 'Журнал', port: 'Импорт и экспорт', saves: 'Библиотеки (сохранения)',
    list: 'Список · L', settings: 'Настройки', main: 'Главное меню',
  }),
  sound: (on) => (on ? 'Звук включён: выключить' : 'Звук выключен: включить'),
  volume: 'Громкость',
  quality: (q) => `Качество графики: ${q}. Нажмите, чтобы сменить`,
  qualities: Object.freeze({ auto: 'автоматически', low: 'низкое', high: 'высокое' }),
  engine: 'Кто пишет уроки',
  opening: 'Esc вернёт его на место · Enter откроет',
  facts: (units, revealed, state) => `${ru(units, 'раздел', 'раздела', 'разделов')} · открыто: ${revealed} · ${state}`,
  states: Object.freeze({ untouched: 'не начат', predicted: 'начат', revealed: 'в работе', 'boundary-seen': 'в работе', 'transfer-passed': 'пройден' }),
  doorTitle: 'Титульная страница',
  doorTo: (title) => (title ? `Дверь: назад в «${title}»` : 'Дверь: на титульную страницу'),
});

/** Tables by language code: the chrome above, and (hall/words-sheets.js) the names said aloud, toasts, tools, dialogs and the list view. */
export const HALL_WORDS = Object.freeze({ en: Object.freeze({ ...EN, ...SHEET_WORDS.en }), ru: Object.freeze({ ...RU, ...SHEET_WORDS.ru }) });

/**
 * The hall's words for a language tag, or for the browser's first language.
 * @param {string|{ language?: string, languages?: readonly string[] }|null} [from] a tag ("ru-RU"), a navigator, or nothing
 * @returns {typeof EN & typeof SHEET_WORDS.en & { lang: 'en'|'ru' }}
 */
export function hallWords(from = globalThis.navigator ?? null) {
  const tag = typeof from === 'string' ? from : from?.languages?.[0] ?? from?.language ?? 'en';
  const code = String(tag).toLowerCase().split(/[-_]/)[0];
  const lang = code === 'ru' ? 'ru' : 'en';
  return Object.freeze({ ...HALL_WORDS[lang], lang });
}

/** The name a bookcase shows: the table's name in the hall's language, any other shelf's name as its owner wrote it. */
export function caseName(w, c) {
  return c.id === '' ? w.table : c.name;
}
