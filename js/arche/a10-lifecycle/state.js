/**
 * Pattern A10: what one node puts on the plate. Pure. The whole lifecycle is drawn from the first node (plan
 * 3.13: the unexplored region in pencil); a node inks what it and every node it rests on have shown, lights the
 * stage it ends on, and marks the moves it adds. An act's answer (a run's stages and moves, the stage after an
 * event, the move a broken property turns on) is inked only once the act is answered.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors, ... }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { chartIn, runTo, keysOf, FORMAT, lifeReport } from './model.js';
import { answerOf, formOf, startStage } from './acts.js';

export const ID = 'A10';
export const TITLE = 'lifecycle state machine';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(values, k) ? values[k] : all));

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (lesson.model?.format !== FORMAT || !lesson.model?.chart) throw new PatternError('pattern-model', `the lesson has no ${FORMAT} model`);
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

/** What an answered act adds: the stages and moves it inks, the stage it lights, the moves it marks. */
function answered(lesson, node) {
  const form = formOf(node.act); const chart = lesson.model.chart;
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  if (form === 'order' || form === 'fire') {
    const to = form === 'fire' ? node.act.to : key[key.length - 1];
    const run = runTo(chart, to);
    const edges = keysOf(chart, run.events);
    return { states: run.states, edges, active: to, taken: edges };
  }
  if (form === 'next') {
    const opt = list(node.act.options).find((o) => o.id === key);
    const run = runTo(chart, node.act.from);
    const edges = keysOf(chart, [...run.events, node.act.event]).slice(-1);
    return { states: [opt.state], edges, active: opt.state, taken: edges };
  }
  const opt = list(node.act.options).find((o) => o.id === key);
  return { states: [], edges: [], active: null, taken: [opt.at] };
}

/** The checker's summary line, in the learner's language: how many configurations, how many properties hold. */
function summaryOf(lesson, lang) {
  const r = lifeReport(lesson);
  const held = r.results.filter((x) => x.ok).length;
  return fill(say(lesson, lang, 'plate.check'), { n: String(r.header.configurations), k: String(held), m: String(r.results.length) });
}

/**
 * @returns {{ node, lang, chart, active: Set<string>, visited: Set<string>, taken: string[], summary, act, layouts }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId].map((id) => nodes.find((n) => n.id === id)), node];
  const visited = new Set(); let active = startStage(lesson.model.chart); let taken = [];
  for (const n of upto) {
    for (const s of list(n.shows?.states)) visited.add(s);
    for (const e of list(n.shows?.edges)) visited.add(e);
    if (typeof n.shows?.active === 'string') active = n.shows.active;
    // An earlier node's act was answered on the way here: what it inked stays inked.
    const a = n.act && (n !== node || solved) ? answered(lesson, n) : null;
    if (a) { for (const x of [...a.states, ...a.edges]) visited.add(x); if (a.active) active = a.active; }
    if (n === node) taken = a ? a.taken : list(n.shows?.edges);
  }
  visited.add(active);
  return {
    node: nodeId, lang, chart: chartIn(lesson.model, lang), layouts: lesson.model.layouts?.[lang] ?? null,
    active: new Set([active]), visited, taken, summary: summaryOf(lesson, lang), act: formOf(node.act),
    // What each stage's organism looks like (a drawing kind per stage), outside the chart so layouts stay valid.
    glyphs: lesson.model.glyphs ?? {},
  };
}
