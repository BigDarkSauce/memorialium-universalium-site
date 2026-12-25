/**
 * The rest of the hall's words, in English and Russian: what the walls and the scrolls are called
 * aloud (accessible names), the plan of the hall, the toasts, the arranging tools, every dialog of
 * the hall (map, Move to, chains, symbol, import and export, ledger, libraries, engine, Get scroll)
 * and the list view of the library. hall/words.js merges these tables into hallWords(), so a view
 * asks one table for every word, in the browser's first language. Pure: no DOM.
 */

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** Russian plural: 1 свиток, 2 свитка, 5 свитков. */
const ru = (n, one, few, many) => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  const w = a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
  return `${n} ${w}`;
};

const EN = Object.freeze({
  /** The name of a library as stored: the first library's own default name is said in the hall's language. */
  libraryName: (name) => name,
  walls: Object.freeze({ north: 'north wall', east: 'east wall', south: 'south wall', west: 'west wall' }),
  scrolls: (n) => plural(n, 'scroll', 'scrolls'),
  caseLabel: (name, n, wall) => `${name}: ${plural(n, 'scroll', 'scrolls')}, ${wall}`,
  scrollLabel: (o) => `${o.title}. ${o.state}; ${o.revealed} of ${plural(o.units, 'unit', 'units')} revealed.${o.important ? ' Tagged as important.' : ''}${o.hang ? ' Hangs on chains.' : ''}`,
  floor: (n) => `+${n} on the floor`,
  floorTitle: 'This bookcase is full. These scrolls wait on the floor; the list view shows them.',
  plan: Object.freeze({ label: 'The hall from above', door: 'DOOR', fly: (name) => `${name}: fly there` }),
  dismiss: 'Dismiss',
  undo: 'Undo',
  close: 'Close',
  toast: Object.freeze({
    noCradle: 'That bookcase has no free cradle.',
    removed: (t) => `Removed “${t}”.`,
    duplicated: (t) => `“${t}” duplicated. The copy starts with an empty ledger.`,
    copyTitle: (t) => `${t} (copy)`,
    noWall: 'The walls have no room for another bookcase of that kind. Make the hall wider or deeper.',
    caseRemoved: 'The bookcase is removed; its scrolls are on the table.',
    quality: (q) => `Graphics quality: ${q}. It governs the raised 3D scenes of lessons; the hall is drawn the same at every setting.`,
    noExamples: 'The example courses are not part of this copy yet, so the hall starts empty. Add a document of your own.',
    noStorage: 'Storage is unavailable in this window, so nothing from this session will be kept.',
    seedFault: (why) => `An example course could not be shelved: ${why}`,
    draft: (t) => `The outline of “${t}” waits to be confirmed. `,
    aDocument: 'a document',
    continue: 'Continue',
    discard: 'Discard',
    forCase: (name) => `For the bookcase “${name}”`,
  }),
  fault: Object.freeze({
    star: 'The star could not be changed.', move: 'The scroll could not be moved.', chains: 'The chains could not be changed.',
    duplicate: 'The scroll could not be duplicated.', mark: 'The mark could not be changed.', exportCourse: 'The course could not be exported.',
    remove: 'The scroll could not be removed.', caseAdd: 'The bookcase could not be added.', size: 'The size could not be kept.',
    caseRename: 'The bookcase could not be renamed.', kind: 'The kind could not be changed.', symbol: 'The symbol could not be kept.',
    caseRemove: 'The bookcase could not be removed.', caseMove: 'The bookcase could not be moved.',
  }),
  tools: Object.freeze({
    newName: 'Name of a new bookcase', name: 'Name of the bookcase',
    addHorizontal: 'Add horizontal', addVertical: 'Add vertical',
    rows: (tiers, slots) => `${tiers} rows of ${slots} cradles`, pigeonholes: (tiers, slots) => `${tiers} rows of ${slots} pigeonholes`,
    makeIt: (kind) => `Make it ${kind === 'vertical' ? 'vertical' : 'horizontal'}`, reflow: (rows) => `${rows}; its scrolls are put back in order`,
    fit: 'Size it to its scrolls', symbol: 'Symbol…', addHere: 'Add a document here', remove: 'Remove bookcase',
    tableStays: 'The table stays; new scrolls land here.', pick: 'Click a bookcase’s name plate to rename it, change its kind or symbol, or remove it.',
    sizes: Object.freeze({ w: 'Width', d: 'Depth', h: 'Height' }), sizeLabel: (what) => `${what} of the hall, metres`,
    grows: 'The hall grows with the library.', fitHall: 'Fit the hall to the library',
  }),
  port: Object.freeze({
    lessonAlone: 'A lesson on its own cannot be shelved: it is checked against its document. Import the course file that holds it.',
    onTable: (t) => `“${t}” is on the table.`,
    imported: (n) => `${plural(n, 'course', 'courses')} imported from the library file.`,
    written: (n, format) => `${plural(n, 'course', 'courses')} written to one ${format} file.`,
    noExamples: 'The example courses are not part of this copy.',
    reseeded: (added, skipped) => `${plural(added, 'example course', 'example courses')} shelved${skipped ? `; ${skipped} already stood here` : ''}.`,
  }),
  dialog: Object.freeze({
    hang: Object.freeze({ drop: 'Length of the chains, in metres', metal: 'Metal of the chains', of: (metal) => `Chains of ${metal}`, chains: 'Chains',
      metals: Object.freeze({ brass: 'brass', iron: 'iron', silver: 'silver', copper: 'copper' }) }),
    map: Object.freeze({
      kicker: 'The library hall', title: 'Map of the hall', close: 'Close · M', symbolFor: (name) => `Select a symbol for ${name}`,
      row: (n, wall) => ` ${plural(n, 'scroll', 'scrolls')} · ${wall}`, cases: (n) => plural(n, 'bookcase', 'bookcases'),
      homeless: (n) => `${plural(n, 'bookcase has', 'bookcases have')} no wall to stand against.`,
      homelessBody: 'Make the hall wider or deeper in Arrange, or remove a bookcase. The list view still shows every scroll.',
      how: 'Click a bookcase to fly there. The arrow is where you stand, the wedge what you see.',
    }),
    symbol: Object.freeze({ kicker: 'Symbol on the map', group: 'Symbols', note: (n) => `${n} symbols. The predecessor's set of two thousand icons is not carried over; these are signs every text font has.` }),
    move: Object.freeze({
      kicker: 'Move to', label: (t) => `Move ${t}`, chains: 'chains', row: (n) => `row ${n}`, place: (n) => `place ${n}`, taken: ', taken',
      hangHow: 'Pick a place under a cornice. The outline in the hall shows where it would hang.',
      lieHow: 'Pick a free cradle. The outline in the hall shows where it would lie.',
    }),
    port: Object.freeze({
      kicker: 'Storage', title: 'Import and export', course: 'Course to export', importFault: 'The file could not be imported.',
      export: 'Export', whole: 'The whole library', libraryFault: 'The library could not be exported.', visible: (n) => `Only the ${n} marked visible`,
      oneFile: (format) => `One file (${format}): every course with its document, lessons and ledger, the bookcases, and where each scroll lies.`,
      thisCourse: 'Export this course', courseFault: 'The course could not be exported.',
      import: 'Import', choose: 'Choose a file', importHow: 'A library file or a course file exported from here. A course whose id is already on a shelf is added as a copy; nothing is overwritten.',
      pack: 'Prompt pack', copy: 'Copy', copyFault: 'The prompt pack could not be copied.', noAuthor: 'The lesson author is not part of this copy.',
      copied: 'The prompt pack is on the clipboard.', download: 'Download', packFault: 'The prompt pack could not be made.',
      packHow: 'The instructions any outside model needs to write a lesson. With the engine set to “copy and paste”, each unit shows its own prompt and a box for the answer, which goes through the same checks.',
    }),
    ledger: Object.freeze({
      kicker: 'Ledger', title: 'What has been studied', cols: Object.freeze(['Volume', 'Units', 'Authored', 'Revealed', 'Transfer passed', 'Transfer rate', 'State', 'Last opened']),
      all: 'All volumes', none: 'No volume yet.',
      note: 'Each lesson room keeps the full ledger of its course in its margin: predictions with their confidence, reveals, skips, links and branches.',
    }),
    saves: Object.freeze({
      kicker: 'Libraries', title: 'Load or begin a library', name: 'Name of the library', openNow: 'open now', opened: (ago) => `opened ${ago}`, never: 'never opened',
      load: 'Load', noMemory: 'This window cannot remember which library is open.', noMemoryBody: 'Its local storage is unavailable.', remove: (name) => `Delete ${name}`,
      renameFault: 'The library could not be renamed.', placeholder: 'e.g. Second year', makeFault: 'The library could not be made.',
      begin: 'Begin a new library', go: 'Begin', examples: 'Shelve the example courses in it', note: 'Each library is its own database in this browser. Loading one reloads the page.',
    }),
    engine: Object.freeze({
      kicker: 'Engine', title: 'Who authors the lessons', notReady: 'This engine is not ready.', all: 'All settings',
      names: Object.freeze({
        none: Object.freeze({ name: 'No model', gist: 'Lessons are drafted by rule from the document alone. Free, instant, plainer.' }),
        bridge: Object.freeze({ name: 'Local free bridge', gist: 'A small helper on this computer forwards requests to free model APIs.' }),
        byok: Object.freeze({ name: 'Your own key', gist: 'Requests go straight from this page to the provider you choose, with your key.' }),
        paste: Object.freeze({ name: 'Copy and paste', gist: 'Copy the prompt into any chat model and paste its JSON answer back. Nothing is sent from this page.' }),
      }),
    }),
    get: Object.freeze({
      kicker: 'Get scroll', title: 'Bring a scroll into the hall', fromFile: 'From a course or library file', again: 'Shelve the examples again',
      fileFault: 'The file could not be imported.', examplesFault: 'The examples could not be shelved.', shared: 'There is no shared shelf yet.',
      sharedBody: 'In the predecessor, scrolls marked visible could be searched and copied by others. That needs a server, and this page has none: it is a static page and uploads nothing. Mark scrolls visible in their menu, export “only the marked visible” in Import and export, and pass the file on.',
    }),
    ago: Object.freeze({ now: 'just now', minutes: (n) => `${plural(n, 'minute', 'minutes')} ago`, hours: (n) => `${plural(n, 'hour', 'hours')} ago`, days: (n) => `${plural(n, 'day', 'days')} ago` }),
  }),
  list: Object.freeze({
    volumes: (n) => plural(n, 'volume', 'volumes'),
    lede: (n, units, revealed) => `${plural(n, 'volume', 'volumes')}, ${plural(units, 'unit', 'units')}, ${revealed} revealed.`,
    empty: 'No volume yet. Add a PDF or a deck of slides and it will be cut into units.',
    count: (n, unit) => plural(n, unit === 'slide' ? 'slide' : 'page', unit === 'slide' ? 'slides' : 'pages'), example: 'example',
    shelfFor: (t) => `Shelf for ${t}`, openMap: (t) => `Open the map of ${t}`,
    facts: Object.freeze({ units: 'Units', revealed: 'Revealed', transfer: 'Transfer' }), meter: 'Units revealed',
    authored: (a, u) => ` · ${a} of ${u} lessons authored`, broken: 'This volume is incomplete.',
    brokenBody: 'Its document or outline is missing from storage. Remove it and add the document again.',
    continue: 'Continue', open: 'Open', exportAs: (t) => `Export ${t} as a course file`, remove: (t) => `Remove ${t}`,
    shelfName: 'Name of the shelf', rename: 'Rename', removeShelf: 'Remove shelf',
    shelfEmpty: 'Nothing stands here yet. Move a volume with its shelf menu.', tableEmpty: 'The table is clear. Add a document to begin.',
    newShelf: 'Name a new shelf', newShelfHint: 'e.g. Mechanics, term two', addShelf: 'Add shelf',
    hallView: 'Hall view', hallViewTitle: 'Show the hall (L)', add: 'Add a document', addHow: 'PDF, PPTX, or a course file exported from here',
    seedMissing: 'The example courses are not part of this copy yet.',
    seedMissingBody: 'examples/courses/index.json was not found, so the table starts empty. Add a document of your own.',
    fault: Object.freeze({ move: 'The volume could not be moved.', exportCourse: 'The course could not be exported.', remove: 'The volume could not be removed.',
      rename: 'The shelf could not be renamed.', removeShelf: 'The shelf could not be removed.', addShelf: 'The shelf could not be added.' }),
  }),
});

const RU_NAMES = Object.freeze({ 'My library': 'Моя библиотека', Library: 'Библиотека' });

const RU = Object.freeze({
  libraryName: (name) => RU_NAMES[name] ?? name,
  walls: Object.freeze({ north: 'северная стена', east: 'восточная стена', south: 'южная стена', west: 'западная стена' }),
  scrolls: (n) => ru(n, 'свиток', 'свитка', 'свитков'),
  caseLabel: (name, n, wall) => `${name}: ${ru(n, 'свиток', 'свитка', 'свитков')}, ${wall}`,
  scrollLabel: (o) => `${o.title}. ${o.state}; открыто ${o.revealed} из ${ru(o.units, 'раздела', 'разделов', 'разделов')}.${o.important ? ' Отмечен как важный.' : ''}${o.hang ? ' Висит на цепях.' : ''}`,
  floor: (n) => `+${n} на полу`,
  floorTitle: 'Шкаф полон. Эти свитки ждут на полу; их видно в виде списка.',
  plan: Object.freeze({ label: 'Зал сверху', door: 'ДВЕРЬ', fly: (name) => `${name}: перелететь туда` }),
  dismiss: 'Закрыть',
  undo: 'Отменить',
  close: 'Закрыть',
  toast: Object.freeze({
    noCradle: 'В этом шкафу нет свободной ячейки.',
    removed: (t) => `«${t}» удалён.`,
    duplicated: (t) => `Сделана копия «${t}». Журнал копии начинается пустым.`,
    copyTitle: (t) => `${t} (копия)`,
    noWall: 'У стен нет места для ещё одного такого шкафа. Сделайте зал шире или глубже.',
    caseRemoved: 'Шкаф убран; его свитки лежат на столе.',
    quality: (q) => `Качество графики: ${q}. Оно управляет поднятыми 3D-сценами уроков; зал рисуется одинаково при любом качестве.`,
    noExamples: 'Примеров курсов в этой копии пока нет, поэтому зал пуст. Добавьте свой документ.',
    noStorage: 'В этом окне нет хранилища, поэтому ничего из этого сеанса не сохранится.',
    seedFault: (why) => `Не удалось поставить на полку пример курса: ${why}`,
    draft: (t) => `План «${t}» ждёт подтверждения. `,
    aDocument: 'документа',
    continue: 'Продолжить',
    discard: 'Отбросить',
    forCase: (name) => `Для шкафа «${name}»`,
  }),
  fault: Object.freeze({
    star: 'Не удалось изменить отметку.', move: 'Не удалось переместить свиток.', chains: 'Не удалось изменить цепи.',
    duplicate: 'Не удалось сделать копию свитка.', mark: 'Не удалось изменить видимость.', exportCourse: 'Не удалось экспортировать курс.',
    remove: 'Не удалось удалить свиток.', caseAdd: 'Не удалось добавить шкаф.', size: 'Не удалось сохранить размер.',
    caseRename: 'Не удалось переименовать шкаф.', kind: 'Не удалось изменить вид шкафа.', symbol: 'Не удалось сохранить символ.',
    caseRemove: 'Не удалось убрать шкаф.', caseMove: 'Не удалось передвинуть шкаф.',
  }),
  tools: Object.freeze({
    newName: 'Название нового шкафа', name: 'Название шкафа',
    addHorizontal: 'Добавить горизонтальный', addVertical: 'Добавить вертикальный',
    rows: (tiers, slots) => `${ru(tiers, 'ряд', 'ряда', 'рядов')} по ${ru(slots, 'ячейке', 'ячейки', 'ячеек')}`, pigeonholes: (tiers, slots) => `${ru(tiers, 'ряд', 'ряда', 'рядов')} по ${ru(slots, 'гнезду', 'гнезда', 'гнёзд')}`,
    makeIt: (kind) => (kind === 'vertical' ? 'Сделать вертикальным' : 'Сделать горизонтальным'), reflow: (rows) => `${rows}; свитки встанут по порядку`,
    fit: 'Подогнать под свитки', symbol: 'Символ…', addHere: 'Добавить документ сюда', remove: 'Убрать шкаф',
    tableStays: 'Стол остаётся; новые свитки ложатся сюда.', pick: 'Нажмите на табличку шкафа, чтобы переименовать его, сменить вид или символ, или убрать.',
    sizes: Object.freeze({ w: 'Ширина', d: 'Глубина', h: 'Высота' }), sizeLabel: (what) => `${what} зала, метров`,
    grows: 'Зал растёт вместе с библиотекой.', fitHall: 'Подогнать зал под библиотеку',
  }),
  port: Object.freeze({
    lessonAlone: 'Отдельный урок нельзя поставить на полку: он проверяется по своему документу. Импортируйте файл курса, в котором он есть.',
    onTable: (t) => `«${t}» лежит на столе.`,
    imported: (n) => `Из файла библиотеки импортировано: ${ru(n, 'курс', 'курса', 'курсов')}.`,
    written: (n, format) => `В один файл ${format} записано: ${ru(n, 'курс', 'курса', 'курсов')}.`,
    noExamples: 'Примеров курсов в этой копии нет.',
    reseeded: (added, skipped) => `На полки поставлено примеров: ${added}${skipped ? `; ещё ${skipped} уже стояли здесь` : ''}.`,
  }),
  dialog: Object.freeze({
    hang: Object.freeze({ drop: 'Длина цепей, в метрах', metal: 'Металл цепей', of: (metal) => `Цепи: ${metal}`, chains: 'Цепи',
      metals: Object.freeze({ brass: 'латунь', iron: 'железо', silver: 'серебро', copper: 'медь' }) }),
    map: Object.freeze({
      kicker: 'Зал библиотеки', title: 'План зала', close: 'Закрыть · M', symbolFor: (name) => `Выбрать символ для «${name}»`,
      row: (n, wall) => ` ${ru(n, 'свиток', 'свитка', 'свитков')} · ${wall}`, cases: (n) => ru(n, 'шкаф', 'шкафа', 'шкафов'),
      homeless: (n) => `${ru(n, 'шкафу', 'шкафам', 'шкафам')} не хватило стены.`,
      homelessBody: 'Сделайте зал шире или глубже в режиме расстановки или уберите шкаф. В виде списка видны все свитки.',
      how: 'Нажмите на шкаф, чтобы перелететь к нему. Стрелка — где вы стоите, клин — что вы видите.',
    }),
    symbol: Object.freeze({ kicker: 'Символ на плане', group: 'Символы', note: (n) => `Символов: ${n}. Набор из двух тысяч значков предшественника не перенесён; это знаки, которые есть в любом текстовом шрифте.` }),
    move: Object.freeze({
      kicker: 'Переместить', label: (t) => `Переместить «${t}»`, chains: 'цепи', row: (n) => `ряд ${n}`, place: (n) => `место ${n}`, taken: ', занято',
      hangHow: 'Выберите место под карнизом. Контур в зале покажет, где свиток повиснет.',
      lieHow: 'Выберите свободную ячейку. Контур в зале покажет, где свиток ляжет.',
    }),
    port: Object.freeze({
      kicker: 'Хранение', title: 'Импорт и экспорт', course: 'Курс для экспорта', importFault: 'Не удалось импортировать файл.',
      export: 'Экспорт', whole: 'Вся библиотека', libraryFault: 'Не удалось экспортировать библиотеку.', visible: (n) => `Только видимые (${n})`,
      oneFile: (format) => `Один файл (${format}): каждый курс со своим документом, уроками и журналом, шкафы и место каждого свитка.`,
      thisCourse: 'Экспортировать этот курс', courseFault: 'Не удалось экспортировать курс.',
      import: 'Импорт', choose: 'Выбрать файл', importHow: 'Файл библиотеки или курса, экспортированный отсюда. Курс, чей id уже стоит на полке, добавляется копией; ничего не перезаписывается.',
      pack: 'Набор подсказок', copy: 'Копировать', copyFault: 'Не удалось скопировать набор подсказок.', noAuthor: 'Автора уроков нет в этой копии.',
      copied: 'Набор подсказок в буфере обмена.', download: 'Скачать', packFault: 'Не удалось собрать набор подсказок.',
      packHow: 'Указания, которые нужны любой внешней модели, чтобы написать урок. Если движок — «копировать и вставить», у каждого раздела есть своя подсказка и поле для ответа, который проходит те же проверки.',
    }),
    ledger: Object.freeze({
      kicker: 'Журнал', title: 'Что изучено', cols: Object.freeze(['Том', 'Разделы', 'Написано', 'Открыто', 'Перенос пройден', 'Доля переноса', 'Состояние', 'Открывался']),
      all: 'Все тома', none: 'Томов пока нет.',
      note: 'Каждая комната урока хранит полный журнал своего курса на полях: предсказания с уверенностью, открытия, пропуски, связи и ветви.',
    }),
    saves: Object.freeze({
      kicker: 'Библиотеки', title: 'Открыть или начать библиотеку', name: 'Название библиотеки', openNow: 'открыта сейчас', opened: (ago) => `открывалась ${ago}`, never: 'ни разу не открывалась',
      load: 'Открыть', noMemory: 'Это окно не может запомнить, какая библиотека открыта.', noMemoryBody: 'Его локальное хранилище недоступно.', remove: (name) => `Удалить «${name}»`,
      renameFault: 'Не удалось переименовать библиотеку.', placeholder: 'например, Второй курс', makeFault: 'Не удалось создать библиотеку.',
      begin: 'Начать новую библиотеку', go: 'Начать', examples: 'Поставить в неё примеры курсов', note: 'Каждая библиотека — отдельная база данных в этом браузере. При открытии страница перезагружается.',
    }),
    engine: Object.freeze({
      kicker: 'Движок', title: 'Кто пишет уроки', notReady: 'Этот движок не готов.', all: 'Все настройки',
      names: Object.freeze({
        none: Object.freeze({ name: 'Без модели', gist: 'Уроки составляются по правилам только из документа. Бесплатно, сразу, проще.' }),
        bridge: Object.freeze({ name: 'Местный бесплатный мост', gist: 'Небольшая программа на этом компьютере передаёт запросы бесплатным API моделей.' }),
        byok: Object.freeze({ name: 'Свой ключ', gist: 'Запросы идут с этой страницы прямо к выбранному поставщику с вашим ключом.' }),
        paste: Object.freeze({ name: 'Копировать и вставить', gist: 'Скопируйте подсказку в любую чат-модель и вставьте обратно её ответ в JSON. С этой страницы ничего не отправляется.' }),
      }),
    }),
    get: Object.freeze({
      kicker: 'Взять свиток', title: 'Принести свиток в зал', fromFile: 'Из файла курса или библиотеки', again: 'Снова поставить примеры',
      fileFault: 'Не удалось импортировать файл.', examplesFault: 'Не удалось поставить примеры на полки.', shared: 'Общей полки пока нет.',
      sharedBody: 'У предшественника свитки, отмеченные видимыми, могли искать и копировать другие. Для этого нужен сервер, а у этой страницы его нет: она статична и ничего не загружает. Отметьте свитки видимыми в их меню, экспортируйте «только видимые» в окне импорта и экспорта и передайте файл.',
    }),
    ago: Object.freeze({ now: 'только что', minutes: (n) => `${ru(n, 'минуту', 'минуты', 'минут')} назад`, hours: (n) => `${ru(n, 'час', 'часа', 'часов')} назад`, days: (n) => `${ru(n, 'день', 'дня', 'дней')} назад` }),
  }),
  list: Object.freeze({
    volumes: (n) => ru(n, 'том', 'тома', 'томов'),
    lede: (n, units, revealed) => `${ru(n, 'том', 'тома', 'томов')}, ${ru(units, 'раздел', 'раздела', 'разделов')}, открыто: ${revealed}.`,
    empty: 'Томов пока нет. Добавьте PDF или презентацию, и она будет разрезана на разделы.',
    count: (n, unit) => (unit === 'slide' ? ru(n, 'слайд', 'слайда', 'слайдов') : ru(n, 'страница', 'страницы', 'страниц')), example: 'пример',
    shelfFor: (t) => `Полка для «${t}»`, openMap: (t) => `Открыть карту «${t}»`,
    facts: Object.freeze({ units: 'Разделы', revealed: 'Открыто', transfer: 'Перенос' }), meter: 'Открыто разделов',
    authored: (a, u) => ` · написано уроков: ${a} из ${u}`, broken: 'Этот том неполон.',
    brokenBody: 'Его документа или плана нет в хранилище. Удалите том и добавьте документ снова.',
    continue: 'Продолжить', open: 'Открыть', exportAs: (t) => `Экспортировать «${t}» в файл курса`, remove: (t) => `Удалить «${t}»`,
    shelfName: 'Название полки', rename: 'Переименовать', removeShelf: 'Убрать полку',
    shelfEmpty: 'Здесь пока ничего нет. Переставьте том через его меню полки.', tableEmpty: 'Стол пуст. Добавьте документ, чтобы начать.',
    newShelf: 'Название новой полки', newShelfHint: 'например, Механика, второй семестр', addShelf: 'Добавить полку',
    hallView: 'Зал', hallViewTitle: 'Показать зал (L)', add: 'Добавить документ', addHow: 'PDF, PPTX или файл курса, экспортированный отсюда',
    seedMissing: 'Примеров курсов в этой копии пока нет.',
    seedMissingBody: 'Файл examples/courses/index.json не найден, поэтому стол пуст. Добавьте свой документ.',
    fault: Object.freeze({ move: 'Не удалось переместить том.', exportCourse: 'Не удалось экспортировать курс.', remove: 'Не удалось удалить том.',
      rename: 'Не удалось переименовать полку.', removeShelf: 'Не удалось убрать полку.', addShelf: 'Не удалось добавить полку.' }),
  }),
});

/** Tables by language code; hall/words.js merges them into its own. */
export const SHEET_WORDS = Object.freeze({ en: EN, ru: RU });

/**
 * "3 days ago" in the hall's language. @param {{ dialog: { ago: object } }} w the hall's words
 * @param {number|null} at @param {number} now
 */
export function agoIn(w, at, now) {
  if (!Number.isFinite(at) || !Number.isFinite(now) || at > now) return '';
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return w.dialog.ago.now;
  if (min < 60) return w.dialog.ago.minutes(min);
  const hours = Math.floor(min / 60);
  return hours < 24 ? w.dialog.ago.hours(hours) : w.dialog.ago.days(Math.floor(hours / 24));
}
