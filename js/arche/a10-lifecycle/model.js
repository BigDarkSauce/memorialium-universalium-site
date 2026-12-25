/**
 * Pattern A10: the model, mu-life/1. Pure. A lifecycle is a mu-chart/2 statechart (the S4 core,
 * js/core/chart): its states are life stages, its transitions the events that move a life on. The engine,
 * the checker and the mutation operators are S4's; nothing here steps a machine of its own.
 *
 *   mu-life/1 = { format, chart: mu-chart/2 (English labels), words: { ru: { title, states, events } },
 *                 layouts: { en|ru: { wide, compact } } }     layouts: tools/lesson-layouts.mjs (elk, authoring time)
 *
 *   chartIn(model, lang)        -> the chart with that language's labels (ids unchanged; the English one untouched)
 *   lifeReport(lesson)          -> the S4 checker's report on the lesson's chart (cached per lesson object)
 *   runTo(chart, stateId)       -> { events, states } of the shortest run from the start to that stage, or null
 *   replay(chart, events)       -> the configuration those events leave the machine in
 *   stagesOf(chart)             -> the stage ids in document order
 */
import { checkChart, explore, pathTo, initial, step, modelOf } from '../../core/chart/index.js';

export const FORMAT = 'mu-life/1';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export const stagesOf = (chart) => Object.keys(isObj(chart?.machine?.states) ? chart.machine.states : {});

/** The chart in `lang`: every state's and event's label, and the machine's title, from model.words[lang]. */
export function chartIn(model, lang = 'en') {
  const chart = model.chart;
  const w = model.words?.[lang];
  if (lang === 'en' || !isObj(w)) return chart;
  const c = structuredClone(chart);
  if (typeof w.title === 'string') c.machine.meta = { ...c.machine.meta, label: w.title };
  for (const [id, s] of Object.entries(c.machine.states ?? {})) if (typeof w.states?.[id] === 'string') s.meta = { ...s.meta, label: w.states[id] };
  for (const [id, e] of Object.entries(c.events ?? {})) if (typeof w.events?.[id] === 'string') e.label = w.events[id];
  return c;
}

const reports = new WeakMap();
export function lifeReport(lesson) {
  if (!reports.has(lesson)) reports.set(lesson, checkChart(lesson.model.chart));
  return reports.get(lesson);
}

const graphs = new WeakMap();
const graphOf = (chart) => {
  if (!graphs.has(chart)) graphs.set(chart, explore(chart));
  return graphs.get(chart);
};

/** The configuration a sequence of events leaves the machine in, from its start. */
export function replay(chart, events) {
  const M = modelOf(chart);
  return events.reduce((cfg, ev) => step(M, cfg, ev).config, initial(M));
}

/** The shortest run from the start to the first configuration with `stateId` active: its events and the stages it passes. */
export function runTo(chart, stateId) {
  const g = graphOf(chart);
  const i = g.cfgs.findIndex((c) => c.active.includes(stateId));
  if (i < 0) return null;
  const events = pathTo(g, i);
  const M = modelOf(chart); const stages = new Set(stagesOf(chart));
  const states = [];
  let cfg = initial(M);
  const at = (c) => c.active.find((s) => stages.has(s));
  states.push(at(cfg));
  for (const ev of events) { cfg = step(M, cfg, ev).config; states.push(at(cfg)); }
  return { events, states };
}

/** The transition keys a run takes, in order: the engine's own keys (`<state>.<event>.<n>`). */
export function keysOf(chart, events) {
  const M = modelOf(chart);
  const out = [];
  let cfg = initial(M);
  for (const ev of events) {
    const r = step(M, cfg, ev);
    out.push(...(r.taken ?? []));
    cfg = r.config;
  }
  return out;
}
