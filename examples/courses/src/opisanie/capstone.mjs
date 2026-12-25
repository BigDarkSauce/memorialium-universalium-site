// «Описание данных», capstone: a small statechart of the one unit (five commutes summarised before and
// after one person moves), with its scene, so that the Russian sample is a whole course that
// `npm run check` accepts. Every state and transition names the unit it comes from.

import { ask, doc, own, step, node, edge, glyph, lesson } from '../lib.mjs';
import { actor, qty, beat, add, point, run, emit, move, scene, card, linksOf } from '../scene-lib.mjs';

const G = {
  data: glyph(['dots', [50, 50], [70, 30], 'ink', 'solid', { h: 6 }], ['line', [50, 70], [76, 0], 'ink', 'none', { pts: [[12, 70], [88, 70]] }]),
  moved: glyph(['dots', [36, 50], [40, 30], 'ink', 'solid', { h: 6 }], ['circle', [84, 50], [12, 12], 'accent', 'solid', { h: 10 }], ['line', [60, 70], [50, 0], 'accent', 'none', { pts: [[40, 70], [84, 70]] }]),
  mean: glyph(['line', [50, 50], [76, 0], 'ink', 'none', { pts: [[12, 50], [88, 50]] }], ['path', [50, 66], [20, 16], 'accent', 'solid', { pts: [[40, 74], [50, 58], [60, 74]] }]),
  median: glyph(['dots', [50, 40], [70, 12], 'ink', 'solid', { h: 4 }], ['line', [50, 50], [0, 40], 'accent', 'none', { pts: [[50, 30], [50, 70]] }]),
  report: glyph(['rect', [50, 50], [52, 70], 'paper', 'solid', { h: 4 }], ['rect', [50, 50], [52, 70], 'ink', 'none', { h: 4 }], ['line', [50, 36], [34, 0], 'ink', 'none', { pts: [[33, 36], [67, 36]] }], ['line', [50, 52], [34, 0], 'accent', 'none', { pts: [[33, 52], [67, 52]] }]),
};

const chart = {
  id: 'svodka', kind: 'statechart', title: 'Пять дорог: от данных к отчёту',
  epistemic: {
    represents: 'Путь пяти значений до отчёта: их можно свести к среднему или к медиане, до или после того, как пятый человек переехал.',
    question: 'Какая сводка попадает в отчёт после переезда и что она говорит о типичной дороге?',
    assumptions: ['Переезд случается до подсчёта сводки или не случается вовсе.', 'Любое событие может прийти, когда его условие выполнено.'],
    simplifications: ['Сводок только две: среднее и медиана.', 'Схема показывает, что может случиться, но не сами числа.'],
    behaviour: 'deterministic',
    establishes: ['Среднее можно сообщить и после переезда, и тогда оно тянется за выбросом.', 'Каждая сводка заканчивается в отчёте.'],
    cannot: ['Посчитать среднее или медиану: числа считает график урока.', 'Сказать, какую сводку выбрать для конкретного вопроса.'],
    check: ask('check', 'Схема доказывает, что каждая сводка попадает в отчёт. Значит ли это, что любая сводка подходит для отчёта?', 1, [
      ['Да: раз она попала в отчёт, она годится', 'Так путь по схеме принимают за оценку сводки. Тогда среднее 53 минуты было бы хорошим описанием типичной дороги, а оно не описывает никого.'],
      ['Нет: схема знает только, куда можно прийти, а не какая сводка честнее', 'Верно: выбор сводки зависит от вопроса и от формы данных.'],
    ]),
  },
  nodes: [
    node('data', 'Пять дорог', { kind: 'initial', glyph: G.data, note: 'Пять значений времени в пути: 10, 20, 25, 30 и 40 минут.', from: ['c1.u1'], claims: ['a1'] }),
    node('moved', 'Пятый переехал', { kind: 'state', glyph: G.moved, note: 'Пятая дорога теперь 180 минут; остальные прежние.', from: ['c1.u1'], claims: ['a1'] }),
    node('mean', 'Среднее', { kind: 'state', glyph: G.mean, note: 'Сумма значений, делённая на их количество.', from: ['c1.u1'], claims: ['k1'] }),
    node('median', 'Медиана', { kind: 'state', glyph: G.median, note: 'Значение посередине упорядоченных данных.', from: ['c1.u1'], claims: ['k2'] }),
    node('report', 'В отчёте', { kind: 'terminal', glyph: G.report, note: 'Сводка записана и сообщена.', from: ['c1.u1'], claims: ['k7'] }),
  ],
  vars: {
    moved: { label: 'Переехал ли пятый', type: 'enum', values: ['no', 'yes'], init: 'no', unit: 'переезд пятого человека', source: 'illustrative', claim: 'a1' },
  },
  edges: [
    edge('t1', 'data', 'moved', { label: 'пятый переезжает', effect: { moved: "'yes'" }, units: ['c1.u1'] }),
    edge('t2', 'data', 'mean', { label: 'найти среднее', units: ['c1.u1'] }),
    edge('t3', 'moved', 'mean', { label: 'найти среднее', units: ['c1.u1'] }),
    edge('t4', 'data', 'median', { label: 'найти медиану', units: ['c1.u1'] }),
    edge('t5', 'moved', 'median', { label: 'найти медиану', units: ['c1.u1'] }),
    edge('t6', 'mean', 'report', { label: 'записать в отчёт', units: ['c1.u1'] }),
    edge('t7', 'median', 'report', { label: 'записать в отчёт', units: ['c1.u1'] }),
  ],
  props: [
    { id: 'p-dragged', kind: 'reach', expr: "state == 'mean' && moved == 'yes'", expect: 'holds', text: 'Среднее можно сообщить и после переезда' },
    { id: 'p-order', kind: 'never', expr: "state == 'data' && moved == 'yes'", expect: 'holds', text: 'Переезд не возвращает к исходным данным' },
    { id: 'p-only', kind: 'never', expr: "state == 'median' && moved == 'yes'", expect: 'violated', text: 'После переезда медиану уже не сообщают' },
    { id: 'p-plain-mean', kind: 'reach', expr: "state == 'mean' && moved == 'no'", expect: 'holds', text: 'Среднее можно найти и без переезда' },
    { id: 'p-plain-median', kind: 'reach', expr: "state == 'median' && moved == 'no'", expect: 'holds', text: 'Медиану можно найти и без переезда' },
    { id: 'p-report', kind: 'response', from: 'data', to: 'report', expect: 'holds', text: 'Каждая сводка попадает в отчёт' },
  ],
};

const claims = [
  doc('k1', 'Среднее — это сумма значений, делённая на их количество.', 5, 'Среднее — это сумма значений, делённая на их количество'),
  doc('k2', 'Медиана — это значение посередине упорядоченных данных.', 6, 'Медиана — это значение посередине, когда данные упорядочены'),
  doc('k5', 'Одно крайнее значение тянет среднее к себе.', 11, 'Одно крайнее значение тянет среднее к себе'),
  doc('k7', 'Доходы распределены неравномерно, поэтому сообщают медианный доход.', 13, 'Доходы распределены неравномерно, поэтому сообщают медианный доход'),
  own('a1', 'Пять значений времени в пути придуманы для урока; пятое меняется с 40 на 180 минут.'),
];

const steps = [
  step('s1', 'curiosity', 'Весь урок на одной схеме', 'Урок свёл пять дорог к одному числу. Эта схема проводит их от данных до отчёта и спрашивает, какая сводка туда попадает.', 'svodka', { frame: 'overview', reveal: ['data'] }, { claims: ['a1'] }),
  step('s2', 'orientation', 'Переезд', 'Сначала пятый человек переезжает за город. Остальные дороги прежние.', 'svodka', { frame: 'component', reveal: ['data', 'moved', 't1'], play: { path: ['t1'] } }, { claims: ['a1'] }),
  step('s3', 'prediction', 'Что попадёт в отчёт?', 'Пятый уже переехал. Дальше можно найти среднее или медиану, а потом записать сводку в отчёт.', 'svodka', { frame: 'mechanism', reveal: ['data', 'moved', 'mean', 'median', 't1', 't3', 't5'] }, {
    ask: ask('predict', 'Может ли после переезда в отчёт попасть среднее?', 1, [
      ['Нет: после выброса среднее считать нельзя', 'Так выброс считают запретом. Тогда переход «найти среднее» из состояния «Пятый переехал» был бы закрыт, а он открыт.'],
      ['Да: схема позволяет найти среднее и после переезда', 'Верно: ничто в схеме не мешает, и в отчёт попадёт число, которое тянется за выбросом.'],
    ]),
    claims: ['a1'],
  }),
  step('s4', 'explanation', 'Среднее после переезда', 'Схема доходит до среднего и после переезда. Одно крайнее значение тянет среднее к себе, и в отчёт может попасть число, которое не описывает никого.', 'svodka', { frame: 'mechanism', reveal: 'all', play: { path: ['t3'] }, mark: [{ id: 'p-dragged', as: 'достижимо' }] }, { reveal: 'rule', claims: ['k5', 'k1'] }),
  step('s5', 'reflection', 'Всё кончается отчётом', 'Какую бы сводку ни выбрали, путь заканчивается в отчёте. Схема не судит, какая из них честнее: доходы сообщают медианой не по схеме, а по форме данных.', 'svodka', { frame: 'overview', reveal: 'all', play: { path: ['t6'] }, mark: [{ id: 'p-report', as: 'верно' }] }, { reveal: 'boundary', claims: ['k7', 'k2'] }),
  step('s6', 'transfer', 'Отчёт о доходах', 'В отчёте о доходах города записано только среднее. Несколько жителей очень богаты.', 'svodka', { frame: 'overview', reveal: 'all' }, {
    reveal: 'transfer', claims: ['k7', 'k5'],
    ask: ask('transfer', 'Каким путём по схеме пришла эта сводка и что она могла упустить?', 0, [
      ['Через «найти среднее» после выброса: она тянется за богатыми и не описывает типичного жителя', 'Верно: это путь урока, где среднее 53 минуты не описывает никого.'],
      ['Через «найти медиану»: она устойчива к богатым', 'В отчёте записано среднее, а не медиана.'],
      ['Никаким: по схеме доходы в отчёт не попадают', 'Каждый путь схемы заканчивается в отчёте, любой сводкой.'],
    ]),
  }),
];

const capstoneLesson = lesson({
  id: 'opisanie-capstone', unit: 'capstone', title: 'Пять дорог: от данных к отчёту', grammar: 'inquiry',
  question: 'Какая сводка пяти дорог попадает в отчёт и что она о них говорит?',
  hook: { kind: 'stakes', text: 'После переезда одного человека в отчёт можно записать среднее 53 минуты. Можно ли так делать?', resolvedIn: 's4' },
  instruments: [chart], steps, claims,
  intents: [],
});

const SCRIPT = ['t1', 't3', 't6'].map((id) => chart.edges.find((e) => e.id === id).label);

export const capstoneScene = scene('pyat-dorog', 'Пять дорог: от данных к отчёту',
  card(
    'Состояния схемы как вещи на столе: пять человек, пятый на чемодане, прибор среднего, отметка медианы и отчёт. Метка проходит по ним по той же схеме, что и на листе.',
    'Какая сводка попадает в отчёт после переезда?',
    'deterministic',
    {
      assumptions: ['Схема листа проигрывается как написана; сцена ничего к ней не добавляет.'],
      simplifications: ['Проигрывается один путь: переезд, среднее, отчёт.'],
      establishes: ['Среднее после переезда может попасть в отчёт.'],
      cannot: ['Посчитать среднее или медиану.'],
    },
  ), 'desk', {
    actors: [
      actor('data', 'Пять дорог', 'person', 'grid:1/5', 'store', { variant: 'standing', tone: 'b', size: 1.6 }),
      actor('moved', 'Пятый переехал', 'person', 'grid:2/5', 'subject', { variant: 'standing', tone: 'a', size: 1.6 }),
      actor('mean', 'Среднее', 'meter', 'grid:3/5', 'gauge', { variant: 'ammeter', label: 'мин', size: 1.8 }),
      actor('median', 'Медиана', 'document', 'grid:4/5', 'setting', { variant: 'paper', label: 'медиана', size: 2 }),
      actor('report', 'В отчёте', 'document', 'grid:5/5', 'store', { variant: 'letter', label: 'отчёт', size: 2 }),
      actor('token', 'Где сейчас сводка', 'droplet', 'on:data', 'subject', { variant: 'bead', size: 0.8, tone: 'c' }),
    ],
    quantities: [
      qty('at.moved', 'Переезд', '', 'moved', 'tag'),
      qty('at.mean', 'Среднее найдено', '', 'mean', 'dial'),
      qty('at.report', 'В отчёте', '', 'report', 'tag'),
    ],
    rule: {
      kernel: 'machine',
      wire: { states: ['data', 'moved', 'mean', 'median', 'report'], token: 'token', gauges: ['mean'] },
      net: { chart: { nodes: chart.nodes, edges: chart.edges, vars: chart.vars, props: chart.props }, script: SCRIPT },
      params: { every: 1 },
    },
    steps: [
      beat('s1', 'establish', null, ['data', 'Пять дорог, один стол'], [add(['data', 'moved', 'mean', 'median', 'report', 'token'], 'left-right')]),
      beat('s2', 'two', ['data', 'moved'], ['moved', 'Пятый уезжает'], [emit('data', 'flow', 'moved'), run('token'), move('token', 'moved')], { run: { for: 1 } }),
      beat('s4', 'two', ['moved', 'mean'], ['mean', 'Среднее тянется следом'], [emit('moved', 'flow', 'mean'), run('token'), move('token', 'mean')], { run: { for: 1 } }),
      beat('s5', 'handover', null, ['report', 'Отчёт ничего не судит'], [run('token'), move('token', 'report'), point('report')], { run: { for: 1 } }),
    ],
    links: linksOf('svodka', { data: 'data', moved: 'moved', mean: 'mean', median: 'median', report: 'report' }),
  });

export default capstoneLesson;
