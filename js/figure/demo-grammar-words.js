/**
 * Words of the grammar proof page (assets/grammar-proof.html; docs/research/41), en and ru. Every word the page
 * shows comes from here or from a scene, so the ru page has no English left in it.
 */
export const W = Object.freeze({
  title: { en: 'Relation grammar', ru: 'Грамматика связей' }, today: { en: 'Today', ru: 'Сейчас' },
  legend: { en: 'Connectors here', ru: 'Связи на рисунке' }, measured: { en: 'Measured', ru: 'Измерено' },
  says: { en: 'What each connector says', ru: 'Что говорит каждая связь' }, gaps: { en: 'Nodes without an honest picture', ru: 'Узлы без честной картинки' },
  none: { en: 'none', ru: 'нет' }, nodes: { en: 'Nodes here', ru: 'Узлы на рисунке' },
});

/** The measured rows, in order: [key of metrics, en, ru, how the value is shown]. */
export const METRIC_ROWS = Object.freeze([
  ['families', 'connector families', 'семейства связей', (m) => `${m.families} / 4`],
  ['nodes', 'nodes', 'узлы', (m) => m.nodes],
  ['edges', 'connectors', 'связи', (m) => m.edges],
  ['crossings', 'crossings', 'пересечения', (m) => m.crossings],
  ['bends', 'bends', 'изломы', (m) => m.bends],
  ['throughNodes', 'lines through a node', 'линии сквозь узел', (m) => m.throughNodes.length],
  ['struckLabels', 'words struck by a line', 'слова под линией', (m) => m.struckLabels.length],
  ['wordsOnHeads', 'words on an arrowhead', 'слова на наконечнике', (m) => m.wordsOnHeads.length],
  ['textOverlaps', 'words drawn over words', 'слова поверх слов', (m) => m.textOverlaps.length],
  ['cutLabels', 'cut or split labels', 'обрезанные подписи', (m) => m.cutLabels.length],
  ['nodeGaps', 'nodes closer than 12', 'узлы ближе 12', (m) => m.nodeGaps.length],
  ['samePictures', 'sibling pictures alike', 'одинаковые картинки соседей', (m) => m.samePictures.length],
  ['unbound', 'pictures bound to no given value', 'картинки без данного значения', (m) => m.unbound.length],
  ['pictures', 'nodes with a picture', 'узлы с картинкой', (m) => `${m.nodes - m.gaps.length} / ${m.nodes}`],
  ['hidden', 'relations not drawn here', 'связи, не показанные здесь', (m) => m.hidden],
]);
export const FRAME_ROW = Object.freeze({ en: 'frame ms', ru: 'кадр, мс' });

export const FAM = Object.freeze({
  influence: { en: 'raises or lowers (wide at the cause; ↑/↓ rides it when the model runs)', ru: 'повышает или понижает (широко у причины; ↑/↓ едет по ней, когда модель считает)', type: 'causes', sign: 1 },
  flow: { en: 'moves material (a pipe; width and bead speed = computed rate)', ru: 'переносит вещество (труба; ширина и бег бусин = вычисленная скорость)', type: 'flows-into', rate: 2, maxRate: 3, provenance: 'computed' },
  transformation: { en: 'becomes, through a step (what is transformed rides it)', ru: 'превращается через шаг (по линии едет то, что превращается)', type: 'transforms-into' },
  order: { en: 'comes before (chevron; a cursor walks it)', ru: 'идёт раньше (шеврон; по нему идёт курсор)', type: 'before' },
  derivation: { en: 'licensed by the bar above (✓ or ✕ stamped when checked)', ru: 'следует из строк над чертой (✓ или ✕ ставится при проверке)', type: 'implies' },
  argument: { en: 'supports (strut), qualifies (clamp), undermines (notch, ✕)', ru: 'подкрепляет (опора), уточняет (скоба), подрывает (зазубрина, ✕)', type: 'supports' },
  composition: { en: 'is part of (◇ on the whole)', ru: 'часть целого (◇ у целого)', type: 'part-of' },
  association: { en: 'is like / differs from (worded)', ru: 'похоже / отличается (словами)', type: 'contrast', label: '≠' },
});

export const NODE_SAYS = Object.freeze({
  entity: { en: 'thing or structure', ru: 'объект или устройство' }, quantity: { en: 'quantity (#)', ru: 'величина (#)' },
  state: { en: 'state (double edge)', ru: 'состояние (двойной край)' }, process: { en: 'process (arrow-shaped)', ru: 'процесс (стрелка)' },
  event: { en: 'event (round)', ru: 'событие (круглое)' }, step: { en: 'numbered step (tab)', ru: 'шаг с номером (вкладка)' },
  decision: { en: 'decision or question (◇)', ru: 'решение или вопрос (◇)' }, claim: { en: 'claim (ribbon)', ru: 'утверждение (лента)' },
  evidence: { en: 'finding from a source (page)', ru: 'данные из источника (лист)' }, inference: { en: 'inference (∴)', ru: 'вывод (∴)' },
  concept: { en: 'definition (≡)', ru: 'определение (≡)' }, design: { en: 'design (bar)', ru: 'устройство (планка)' },
  derivation: { en: 'derived line (rule)', ru: 'выведенная строка (черта)' },
});
