/**
 * Pattern A1, file 6 of 8: GRAPH. Which quantities the linked figures show and from which counts.
 * Every number comes from the run's kernel state; the bars and the stage's crowds read the same run. Pure.
 *
 * A bar shows crowding (count per volume) when the lesson declares observables for it, because the two
 * sides of a barrier seldom have the same volume; the count itself is always given beside it.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { observeRun } from '../../core/lesson2/run.js';

// FILL: the figures this pattern mounts beside the stage, by kind (js/figure/index.js).
export const FIGURES = Object.freeze(['bar-ledger', 'trace']);

// FILL: the figures' own few words, per language (names of things come from the lesson's strings).
const WORDS = Object.freeze({
  en: Object.freeze({ each: 'crowding', eachCount: 'on each side', time: 'over time', count: 'count', note: 'count ÷ volume' }),
  ru: Object.freeze({ each: 'теснота', eachCount: 'по обе стороны', time: 'во времени', count: 'число', note: 'число ÷ объём' }),
});

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A thing's display name: the lesson's string "name.<id>" in this language, else the mechanism's own name. */
export function nameOf(lesson, id, lang = 'en') {
  const key = `name.${id}`;
  for (const l of [lang, 'en']) if (isObj(lesson.strings?.[l]) && Object.hasOwn(lesson.strings[l], key)) return lesson.strings[l][key];
  const mech = lesson.mech;
  return [...list(mech.compartments), ...list(mech.entities), ...list(mech.barriers), ...list(mech.tokens)].find((x) => x.id === id)?.name ?? id;
}

/** An observable's label: the lesson's string "obs.<id>", else the mechanism's label. */
export function labelOf(lesson, observable, lang = 'en') {
  const key = `obs.${observable.id}`;
  for (const l of [lang, 'en']) if (isObj(lesson.strings?.[l]) && Object.hasOwn(lesson.strings[l], key)) return lesson.strings[l][key];
  return observable.label ?? observable.id;
}

/**
 * @param {object} compiled from compile()
 * @param {object} run a run state from beats.js
 * @returns {{ token: string, tokenName: string, tokenKey: string, unit: string, density: boolean, words: object, bars: object[], total: null, trace: object }}
 *   bars: [{ id: compartment, key: 'name.<id>', label, value, count, ids: stage ids that show the same count, tone: 'high'|'low' }]
 *   trace: { observable, key, label, points: [{ t, v }], faultAt: number|null }
 */
export function figureOf(lesson, compiled, run, lang = 'en') {
  const amounts = run.kernelState.amounts;
  const declared = isObj(lesson.pattern?.figure?.bars) ? lesson.pattern.figure.bars : null;
  const values = declared ? observeRun(compiled.run, run) : {};
  const words = WORDS[lang] ?? WORDS.en;
  // FILL: one bar per side of the barrier, for the carrier token.
  const bars = [['high', compiled.high], ['low', compiled.low]].map(([tone, compartment]) => {
    const count = amounts[`${compiled.carrier}.${compartment}`] ?? 0;
    const observable = declared && Object.hasOwn(declared, compartment) ? declared[compartment] : null;
    return {
      id: compartment,
      key: `name.${compartment}`,
      label: nameOf(lesson, compartment, lang),
      value: observable !== null && typeof values[observable] === 'number' ? values[observable] : count,
      count,
      ids: [`${compiled.carrierBody}-in-${compartment}`],
      tone,
    };
  });
  const density = Boolean(declared);
  return {
    token: compiled.carrier,
    tokenKey: `name.${compiled.carrier}`,
    tokenName: nameOf(lesson, compiled.carrier, lang),
    unit: density ? (lesson.pattern.figure.unit ?? 'count per volume') : 'count',
    density,
    words: { ...words, each: density ? words.each : words.eachCount, note: density ? words.note : '' },
    bars,
    // The two sides do not add up to a conserved quantity (splitting water adds protons), so no total is shown.
    total: null,
    trace: { observable: compiled.high, key: `name.${compiled.high}`, label: `${nameOf(lesson, compiled.high, lang)}, ${words.count}`, points: run.trace, faultAt: run.faulted ? run.faultAt : null },
  };
}
