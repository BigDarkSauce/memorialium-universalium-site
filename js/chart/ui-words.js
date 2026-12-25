/**
 * The words of the capstone page (s4.html) in English and Russian. Chart labels come from the chart
 * (js/figure/chart/words.js); tree words from js/figure/derivation-tree/steps.js. Russian: no second reader yet.
 */
export const UI = Object.freeze({
  en: Object.freeze({
    title: 'Capstone', pick: 'Lesson', chart: 'Light reactions', tree: 'Sampling error', atlas: 'Atlas',
    region: 'Part', of: 'of', events: 'Fire an event', trace: 'What happened', traceEmpty: 'Nothing yet: the chart is at its start.',
    back: 'Back', reset: 'Start again', replay: 'Replay', props: 'Checked by the engine', diff: 'Where the text puts it otherwise',
    raw: 'The checker\'s own lines', now: 'Now', folded: 'Stated as a step; not a state here', unstated: 'In the chart; no stated step names it',
    concurrent: 'Runs at the same time as another step', stated: 'Text', derived: 'Chart', quote: 'Quote', noQuote: 'no quote',
    summary: (r) => `The engine tried ${r.header.exhaustive ? `every one of the ${r.header.configurations} states the model can be in` : `${r.header.configurations} of the model's states (not all)`}: ${r.results.filter((x) => x.ok).length} of ${r.results.length} checks hold`,
    treeHead: 'Not a statechart: a derivation', treeWhy: 'This lesson has no states that persist; what it builds is a chain of reasons. Each step rests on the ones below it.',
    size: 'Sample size', fold: 'Fold', unfold: 'Unfold', work: 'The arithmetic', claim: 'Licensed by', choose: 'Press a step to see its arithmetic.',
    stepped: (words) => `Now: ${words}.`, plateLabel: 'Statechart plate', treeLabel: 'Derivation tree', english: 'in English',
    reasonLabel: 'Why the engine gives no chart', below: 'More below ↓', practise: 'Practise what is due', prevPart: 'Previous part', nextPart: 'Next part',
    inOriginal: '(in the source\'s language)',
    inked: (known) => known ? 'Inked: its claim met in a lesson, or visited here. Pencil: not yet.' : 'Inked: visited here. Pencil: not yet. No lesson record on this device.',
    popout: 'See it fill in the lesson', popoutAlt: 'The step of the lesson where the interior fills',
    tabs: Object.freeze({ events: 'Events', props: 'Checked', diff: 'Text' }), conditions: 'Every move\'s condition in full', replaying: 'Replaying the path…', scxml: ['Download as ', 'SCXML'], xstate: ['Download for ', 'XState'],
  }),
  ru: Object.freeze({
    title: 'Итог', pick: 'Урок', chart: 'Световые реакции', tree: 'Стандартная ошибка', atlas: 'Атлас',
    region: 'Часть', of: 'из', events: 'Вызвать событие', trace: 'Что произошло', traceEmpty: 'Пока ничего: диаграмма в начале.',
    back: 'Назад', reset: 'Сначала', replay: 'Повторить', props: 'Проверено движком', diff: 'Где текст говорит иначе',
    raw: 'Строки проверки как есть', now: 'Сейчас', folded: 'В тексте это шаг; здесь не состояние', unstated: 'Есть в диаграмме; ни один шаг текста его не называет',
    concurrent: 'Идёт одновременно с другим шагом', stated: 'Текст', derived: 'Диаграмма', quote: 'Цитата', noQuote: 'цитаты нет',
    summary: (r) => `Движок перебрал ${r.header.exhaustive ? `все ${r.header.configurations} состояний модели` : `${r.header.configurations} состояний модели (не все)`}: выполняются ${r.results.filter((x) => x.ok).length} проверок из ${r.results.length}`,
    treeHead: 'Не диаграмма состояний, а вывод', treeWhy: 'В этом уроке нет состояний, которые сохраняются; он строит цепочку доводов. Каждый шаг опирается на те, что под ним.',
    size: 'Объём выборки', fold: 'Свернуть', unfold: 'Развернуть', work: 'Вычисление', claim: 'Основание', choose: 'Нажмите на шаг, чтобы увидеть вычисление.',
    stepped: (words) => `Сейчас: ${words}.`, plateLabel: 'Диаграмма состояний', treeLabel: 'Дерево вывода', english: 'на английском',
    reasonLabel: 'Почему движок не строит диаграмму', below: 'Ниже есть ещё ↓', practise: 'Повторить пройденное', prevPart: 'Предыдущая часть', nextPart: 'Следующая часть',
    inOriginal: '(на языке источника)',
    inked: (known) => known ? 'Чернилами: его утверждение встречено в уроке или состояние пройдено здесь. Карандашом: ещё нет.' : 'Чернилами: пройдено здесь. Карандашом: ещё нет. Записей уроков на этом устройстве нет.',
    popout: 'Посмотреть, как она заполняется', popoutAlt: 'Шаг урока, где полость заполняется',
    tabs: Object.freeze({ events: 'События', props: 'Проверка', diff: 'Текст' }), conditions: 'Условия всех переходов полностью', replaying: 'Повторяется путь…', scxml: ['Скачать в формате ', 'SCXML', 'Скачать диаграмму в стандартном формате диаграмм состояний'], xstate: ['Скачать для ', 'XState', 'Скачать диаграмму как конфигурацию машины состояний'],
  }),
});

export function langOf(win) {
  const asked = new URLSearchParams(win.location.search).get('lang');
  if (asked === 'en' || asked === 'ru') return asked;
  return (win.navigator.languages ?? [win.navigator.language]).some((l) => String(l).toLowerCase().startsWith('ru')) ? 'ru' : 'en';
}
