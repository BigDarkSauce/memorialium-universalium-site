/**
 * Pattern A2: what one node puts on the sheet. Pure. Every variable has its own cell on a 3 by 3 diagram
 * (model.vars[].at), so nothing moves between nodes; what is not yet shown stands there in pencil. A node shows
 * what it and every node it rests on show; its own variables are in focus. Until an act is answered, what would
 * give it away is kept off the sheet: a loop's mark (its sign and fate), an order act's arrows, the run past the
 * loss a window act asks about.
 *
 *   compile(lesson)                                             -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved, free })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { phraseOf } from '../_shared/link-phrase.js';
import { loopSign, runSeries, lossesOf } from './model.js';
import { formOf, loopOrder } from './acts.js';

export const ID = 'A2';
export const TITLE = 'closed loop';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const SPAN_RANK = Object.freeze({ start: 1, peak: 2, all: 3 });
/** How far the learner may drag the bottleneck: wide enough to see the sawtooth move, never to stop it. */
export const CAP_RANGE = Object.freeze({ min: 8, max: 60 });

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.vars) || !Array.isArray(lesson.model?.loops)) throw new PatternError('pattern-model', 'the lesson has no mu-loop/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const loopOfAct = (node) => (node.act && (formOf(node.act) === 'fate' || formOf(node.act) === 'count') ? node.act.loop : null);

/** What an unanswered act keeps off the sheet. */
function hiddenOf(lesson, node, solved) {
  const none = { loops: new Set(), links: new Set(), pastLoss: false };
  if (!node.act || solved) return none;
  const form = formOf(node.act);
  if (form === 'fate' || form === 'count') return { ...none, loops: new Set([node.act.loop]) };
  if (form === 'order') return { ...none, links: new Set(list(lesson.model.loops.find((l) => l.id === node.act.loop)?.links)) };
  if (form === 'window') return { ...none, pastLoss: true };
  return none;
}

/** The bottleneck the learner dragged, if this node lets them. */
function freeFor(lesson, node, free, lang) {
  if (!list(node.free).includes('f.cap') || !lesson.model.run) return null;
  const base = lesson.model.run.capacity;
  const given = isNum(free?.['f.cap']) ? Math.min(CAP_RANGE.max, Math.max(CAP_RANGE.min, Math.round(free['f.cap']))) : null;
  return { param: 'f.cap', value: given ?? base, min: CAP_RANGE.min, max: CAP_RANGE.max, step: 1, base, tried: given !== null, label: say(lesson, lang, 'free.cap') };
}

/** The run a node draws, cut where it must stop: at the threshold, at the first peak, or whole. */
function graphOf(lesson, upto, hidden, drag, lang) {
  const run = lesson.model.run;
  const rank = Math.max(0, ...upto.map((n) => SPAN_RANK[n.shows?.run] ?? 0));
  if (!run || rank === 0) return null;
  const capacity = drag ? drag.value : run.capacity;
  const series = runSeries({ ...run, capacity });
  const losses = lossesOf(series);
  const reach = series.findIndex((v) => v >= run.threshold);
  let end = rank === 1 ? reach : rank === 2 ? (losses[0] ?? series.length) - 1 : series.length - 1;
  if (hidden.pastLoss) end = Math.min(end, (losses[0] ?? series.length) - 1);
  return {
    series: series.slice(0, end + 1), rounds: run.rounds, capacity, threshold: run.threshold, top: Math.max(CAP_RANGE.max + 1, ...series),
    words: { x: say(lesson, lang, 'graph.x'), y: say(lesson, lang, 'graph.y'), cap: say(lesson, lang, 'mark.cap'), thr: say(lesson, lang, 'mark.thr'), example: say(lesson, lang, 'mark.example') },
  };
}

/**
 * @returns {{ node, lang, vars, links, loops, graph, focus: string[], act: string|null, free: object|null, hidden: string[] }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false, free = null } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const hidden = hiddenOf(lesson, node, solved);
  const shownVars = new Set(upto.flatMap((n) => list(n.shows?.vars)));
  const shownLinks = new Set(upto.flatMap((n) => list(n.shows?.links)).filter((id) => !hidden.links.has(id)));
  const shownLoops = new Set(upto.flatMap((n) => list(n.shows?.loops)).filter((id) => !hidden.loops.has(id)));
  const own = new Set(list(node.shows?.focus ?? node.shows?.vars));
  // The open question's own boxes stand by name from its first node (its frame), never its links or signs.
  const frame = new Set(nodes.filter((n) => n.question === node.question).flatMap((n) => list(n.shows?.vars)));
  // An order act, once answered, inks the loop it asked for, in its order.
  const order = formOf(node.act) === 'order' && solved ? loopOrder(lesson, node.act.loop, node.act.from) ?? [] : [];
  const onPath = new Set(list(lesson.model.loops.find((l) => l.id === node.act?.loop)?.links).filter(() => order.length));
  const asked = loopOfAct(node);
  const drag = freeFor(lesson, node, free, lang);
  const model = lesson.model;
  return {
    node: nodeId, lang, lesson: lesson.id,
    vars: list(model.vars).map((v) => ({ id: v.id, label: v.label?.[lang] ?? v.label?.en ?? v.id, col: v.at[0], row: v.at[1], ...(shownVars.has(v.id) ? { focus: own.has(v.id) } : frame.has(v.id) ? { context: true } : { pencil: true }) })),
    links: list(model.links).filter((l) => shownLinks.has(l.id)).map((l) => ({ id: l.id, from: l.from, to: l.to, sign: l.sign, phrase: phraseOf(l, lang), ...(onPath.has(l.id) ? { onPath: true } : {}) })),
    loops: list(model.loops).filter((l) => shownLoops.has(l.id)).map((l) => {
      const sign = loopSign(model, l.id);
      return { id: l.id, sign, word: say(lesson, lang, sign === 1 ? 'loop.run' : 'loop.hold'), vars: l.links.map((id) => model.links.find((x) => x.id === id).from), focus: l.id === asked || own.has(l.id) };
    }),
    graph: graphOf(lesson, upto, hidden, drag, lang),
    focus: [...own], act: formOf(node.act), free: drag,
    hidden: [...hidden.loops, ...hidden.links, ...(hidden.pastLoss ? ['run.past-loss'] : [])],
  };
}
