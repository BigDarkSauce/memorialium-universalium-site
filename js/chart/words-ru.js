/**
 * What the capstone page says in Russian about the checker's findings (S4 fix round). The engine and the
 * derivation write English sentences from a few fixed shapes; each shape is matched here and said again in
 * Russian with the chart's own Russian labels (js/figure/chart/words-ru.js). A sentence of a shape not
 * known here is refused, so a Russian page never prints an English finding unnoticed. Pure.
 * A second reader has not checked these words.
 *
 *   propertySaid(chart, result, lang) -> string
 *   diffSaid(chart, lesson, d, lang)  -> { stated, derived, quote, quoteLang }
 *   reasonSaid(reason, lang)          -> string
 */
import { RU } from '../figure/chart/words-ru.js';

const ru = (en) => { const s = RU[en]; if (!s) throw new RangeError(`no Russian for the label "${en}"`); return s; };
const LEVEL = Object.freeze({ low: 'мало', high: 'много' });
const SWITCHES = Object.freeze({ 'no uncoupler': 'разобщителя нет', 'the uncoupler open': 'разобщитель введён' });

const FIXED = Object.freeze({
  'every state can be reached': 'в каждое состояние можно попасть',
  'every transition can fire': 'каждый переход может сработать',
  'every configuration that is not an end has an event that changes it': 'из каждой конфигурации, кроме конечной, есть событие, которое её меняет',
  'no event enables two transitions of one state at once': 'ни одно событие не открывает сразу два перехода одного состояния',
  'no two regions take moves whose exits overlap in one step': 'никакие две области не делают за один шаг ходов с пересекающимися выходами',
  'every guard is true somewhere its state is active': 'каждое условие где-то выполняется, пока его состояние активно',
  'no assignment leaves its declared range': 'ни одно присваивание не выходит за объявленный диапазон',
  'ATP synthase runs only where the model has it flowing': 'АТФ-синтаза работает только там, где модель даёт поток через неё',
  'ATP synthase can always come to rest': 'АТФ-синтаза всегда может остановиться',
  'ATP synthase can always be brought to run': 'АТФ-синтазу всегда можно снова запустить',
});

const SHAPES = [
  [/^no chain of eventless moves runs longer than (\d+) steps$/, (m) => `ни одна цепочка ходов без событий не длиннее ${m[1]} шагов`],
  [/^At the start protons inside are (low|high)$/, (m) => `в начале протонов внутри ${LEVEL[m[1]]}`],
  [/^At the start: light at (\d), no uncoupler$/, (m) => `в начале: свет ${m[1]}, разобщителя нет`],
  [/^With light at (\d), (no uncoupler|the uncoupler open), protons inside settle (low|high)$/,
    (m) => `при свете ${m[1]}, когда ${SWITCHES[m[2]]}, протонов внутри становится ${LEVEL[m[3]]}`],
  [/^With light at (\d), (no uncoupler|the uncoupler open), once (low|high) protons inside stay (low|high) until a switch moves$/,
    (m) => `при свете ${m[1]}, когда ${SWITCHES[m[2]]}: если протонов внутри ${LEVEL[m[3]]}, их остаётся ${LEVEL[m[4]]}, пока не сдвинется переключатель`],
  [/^protons inside can always return to (low|high)$/, (m) => `протонов внутри всегда снова может стать ${LEVEL[m[1]]}`],
  [/^(.+): protons inside end (low|high)$/, (m) => `${ru(m[1])}: в конце протонов внутри ${LEVEL[m[2]]}`],
];

/** The engine's checks in a learner's words (the engine's own sentence stays in the drawer's raw lines). */
const PLAIN = Object.freeze({
  'every state can be reached': ['Every state can be reached.', 'В каждое состояние можно попасть.'],
  'every transition can fire': ['Every move on the chart can happen.', 'Каждый переход на диаграмме может случиться.'],
  'every configuration that is not an end has an event that changes it': ['The model never gets stuck: from every state something can happen next.', 'Модель нигде не застревает: из любого состояния что-то может произойти дальше.'],
  'no event enables two transitions of one state at once': ['No event leaves a choice between two moves.', 'Ни одно событие не оставляет выбора между двумя переходами.'],
  'no two regions take moves whose exits overlap in one step': ['Parts that change together never undo each other.', 'Части, меняющиеся одновременно, никогда не мешают друг другу.'],
  'every guard is true somewhere its state is active': ['Every condition on an arrow can actually be met.', 'Каждое условие на стрелке на деле может выполниться.'],
  'no assignment leaves its declared range': ['No value runs outside its stated range.', 'Ни одно значение не выходит за свой диапазон.'],
});

export function propertySaid(chart, result, lang = 'en') {
  if (PLAIN[result.text]) return PLAIN[result.text][lang === 'ru' ? 1 : 0];
  if (lang !== 'ru') return result.text;
  if (FIXED[result.text]) return FIXED[result.text];
  for (const [re, say] of SHAPES) { const m = re.exec(result.text); if (m) return say(m); }
  throw new RangeError(`no Russian for the property "${result.id}": "${result.text}"`);
}

const DERIVED = [
  [/^not a state of the chart: it changes no level of (\S+) by itself$/, (m) => `не состояние диаграммы: само по себе оно не меняет уровень области «${ru(m[1] === 'inside' ? 'protons inside' : m[1])}»`],
  [/^(\S+): the chart lets it open and close; no stated step names it$/, (m) => `${ru(m[1])}: на диаграмме его вводят и убирают, но ни один шаг текста его не называет`],
];

export function diffSaid(chart, lesson, d, lang = 'en') {
  const quote = d.quote ?? null; const quoteLang = 'en';
  if (lang !== 'ru') return { stated: d.stated, derived: d.derived, quote, quoteLang };
  const stated = d.stated == null ? null : lesson.strings?.ru?.[`claim.${d.claim}`] ?? null;
  if (d.stated != null && !stated) throw new RangeError(`no Russian for the stated step of "${d.claim}"`);
  for (const [re, say] of DERIVED) { const m = re.exec(d.derived); if (m) return { stated, derived: say(m), quote, quoteLang }; }
  throw new RangeError(`no Russian for the difference at "${d.at}": "${d.derived}"`);
}

const REASONS = Object.freeze({
  'the sampling model has no states that persist until an event: every draw is independent and nothing is remembered between draws':
    'в модели выборок нет состояний, которые держатся до события: каждый отбор независим, и между отборами ничего не запоминается',
});

export function reasonSaid(reason, lang = 'en') {
  if (lang !== 'ru' || reason == null) return reason;
  const s = REASONS[reason];
  if (!s) throw new RangeError(`no Russian for the reason "${reason}"`);
  return s;
}
