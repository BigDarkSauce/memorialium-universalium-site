/**
 * Pattern B2: the words of the classification matrix in English and Russian (prompts, act options, figure
 * frame). The matrix's own names and sentences come from the lesson; these are only the frame. Pure.
 */
const EN = Object.freeze({
  askSort: (item) => `Name this rock: ${item}.`,
  askCriteria: (cls) => `What makes a rock ${cls}?`,
  askBoundary: (item) => `${item}: what decides its name?`,
  askEdge: (at, unit, attr) => `A rock has exactly ${at}${unit} ${attr.toLowerCase()}. Which column is it in?`,
  askMistake: 'One of these rocks was named wrongly. Which?',
  named: (item, cls) => `${item} — named ${cls}`,
  none: 'The chapter does not decide',
  clue: 'Grain size alone',
  cell: (col, row) => `${col} · ${row}`,
  hidden: 'not yet shown',
  open: 'left open',
  edgeOwner: (at, cls) => `exactly ${at} counts as ${cls}`,
  boundary: 'boundary case',
  mistake: 'named wrongly as',
  shown: (k, n) => `step ${k} of ${n}`,
});

const RU = Object.freeze({
  askSort: (item) => `Назовите породу: ${item}.`,
  askCriteria: (cls) => `Что делает породу «${cls}»?`,
  askBoundary: (item) => `${item}: что решает её название?`,
  askEdge: (at, unit, attr) => `В породе ровно ${at}${unit} (${attr.toLowerCase()}). В каком она столбце?`,
  askMistake: 'Одна из этих пород названа неверно. Какая?',
  named: (item, cls) => `${item} — названа «${cls}»`,
  none: 'Глава этого не решает',
  clue: 'Только размер зерна',
  cell: (col, row) => `${col} · ${row}`,
  hidden: 'ещё не показано',
  open: 'не решено',
  edgeOwner: (at, cls) => `ровно ${at} — это «${cls}»`,
  boundary: 'пограничный случай',
  mistake: 'неверно названа',
  shown: (k, n) => `шаг ${k} из ${n}`,
});

/** @param {'en'|'ru'|string} lang */
export const words = (lang) => (lang === 'ru' ? RU : EN);

/**
 * A band's range in words that say who owns each edge: a lower edge the band does not own is "over",
 * an upper edge it does not own is "under" (a band owns its lower edge and not its upper, unless it says
 * `minExcl` or `maxIncl`). So felsic 1–20 with 20 owned by intermediate reads "1 to under 20%".
 * @param {{ min: number, max: number, minExcl?: boolean, maxIncl?: boolean }} b @param {string} unit @param {string} lang
 */
export function rangeText(b, unit, lang) {
  const ru = lang === 'ru';
  const from = b.minExcl ? `${ru ? 'свыше' : 'over'} ${b.min}` : `${ru ? 'от ' : ''}${b.min}`;
  const to = b.maxIncl ? `${b.max}` : `${ru ? 'менее' : 'under'} ${b.max}`;
  return `${from} ${ru ? 'до' : 'to'} ${to}${unit}`;
}
