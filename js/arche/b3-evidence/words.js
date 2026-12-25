/**
 * Pattern B3: the words of the evidence map in English and Russian (prompts, kinds, designs, relation words).
 * The map's own sentences come from the lesson; these are only the frame around them. Pure.
 */
const EN = Object.freeze({
  askMethod: (claim) => `How was this found? “${claim}”`,
  askLimit: (limit, claim) => `The paper says: “${limit}” What does that do to the claim “${claim}”?`,
  askUnsupported: (result) => `Which claim does this result not support? “${result}”`,
  askPlace: (result) => `Where does this result belong on the map? “${result}”`,
  effect: Object.freeze({ weakens: 'Weakens it: true, but less certain', bounds: 'Bounds it: true only within a range', reverses: 'Reverses it: the opposite holds' }),
  kind: Object.freeze({ proposal: 'proposal', finding: 'finding', assertion: 'asserted' }),
  design: Object.freeze({ analytic: 'algebra', simulation: 'simulation', experiment: 'experiment', correlational: 'correlational', observational: 'observation', example: 'worked example', review: 'review' }),
  relation: Object.freeze({ supports: 'supports', undermines: 'undermines', qualifies: 'qualifies', 'depends-on': 'depends on' }),
  inference: 'inference',
  inferenceShort: 'inference',
  ahead: (n) => `A map of ${n} claims, still in pencil`,
  hidden: 'not yet shown',
  limits: (n) => `${n} limit${n === 1 ? '' : 's'}`,
  results: (n) => `${n} result${n === 1 ? '' : 's'}`,
});

const RU = Object.freeze({
  askMethod: (claim) => `Как это установлено? «${claim}»`,
  askLimit: (limit, claim) => `В статье сказано: «${limit}» Что это делает с утверждением «${claim}»?`,
  askUnsupported: (result) => `Какое утверждение этот результат не подтверждает? «${result}»`,
  askPlace: (result) => `К какому утверждению на карте относится этот результат? «${result}»`,
  effect: Object.freeze({ weakens: 'Ослабляет: верно, но менее надёжно', bounds: 'Ограничивает: верно лишь в пределах', reverses: 'Опровергает: верно обратное' }),
  kind: Object.freeze({ proposal: 'предложение', finding: 'вывод', assertion: 'утверждается' }),
  design: Object.freeze({ analytic: 'алгебра', simulation: 'моделирование', experiment: 'эксперимент', correlational: 'корреляционное', observational: 'наблюдение', example: 'разобранный пример', review: 'обзор' }),
  relation: Object.freeze({ supports: 'подтверждает', undermines: 'подрывает', qualifies: 'уточняет', 'depends-on': 'зависит от' }),
  inference: 'вывод автора урока',
  // On the map across a word has the width of the gap between two columns.
  inferenceShort: 'вывод урока',
  ahead: (n) => `Карта из ${n} утверждений, пока карандашом`,
  hidden: 'ещё не показано',
  limits: (n) => `ограничений: ${n}`,
  results: (n) => `результатов: ${n}`,
});

/** @param {'en'|'ru'|string} lang */
export const words = (lang) => (lang === 'ru' ? RU : EN);
