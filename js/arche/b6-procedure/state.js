/**
 * Pattern B6: where each step sits (laid out once per lesson) and what one node puts on the flow. Pure.
 * A node shows what it and every node it rests on show for its procedure; its own steps are in focus. An order
 * act keeps the steps it asks about off the flow until it is answered. Once a node's work about a fault is
 * done, the run with that fault is drawn: its path inked and its first issue written beside its step.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', layout, ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { simulate, graphOf, edgesOf } from './model.js';
import { answerOf, formOf } from './acts.js';

export const ID = 'B6';
export const TITLE = 'procedure with decision points and faults';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

/**
 * Rows and lanes of one procedure: the steps of its plain run on the left lane, the rest on the right; one
 * row per step, in an order where a step comes after everything that leads to it (branches before the main
 * line when both are ready, so a branch sits beside the step it returns to).
 */
export function layoutOf(model, procedure) {
  const { steps, edges } = graphOf(model, procedure);
  const main = new Set(simulate(model, { procedure }).path);
  const lane = Object.fromEntries(steps.map((s) => [s.id, main.has(s.id) ? 0 : 1]));
  const indeg = new Map(steps.map((s) => [s.id, 0]));
  for (const e of edges) indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  const ready = steps.filter((s) => indeg.get(s.id) === 0).map((s) => s.id);
  const row = {}; let n = 0;
  while (ready.length) {
    ready.sort((a, b) => lane[b] - lane[a]);
    const id = ready.shift();
    row[id] = n; n += 1;
    for (const e of edges.filter((x) => x.from === id)) { indeg.set(e.to, indeg.get(e.to) - 1); if (indeg.get(e.to) === 0) ready.push(e.to); }
  }
  return { row, lane, rows: n };
}

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.procedures)) throw new PatternError('pattern-model', 'the lesson has no mu-proc/1 model');
  const layout = Object.fromEntries(lesson.model.procedures.map((p) => [p.id, layoutOf(lesson.model, p.id)]));
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', layout, ancestors, stageSpec: null, lifts: [] });
}

/** The edges between shown steps, passing through steps that are not shown. */
function shownEdges(model, shown) {
  const steps = new Map(list(model.steps).map((s) => [s.id, s]));
  const out = new Map();
  for (const id of shown) {
    for (const first of edgesOf(steps.get(id))) {
      const stack = [first.to]; const seen = new Set();
      while (stack.length) {
        const t = stack.pop();
        if (seen.has(t) || !steps.has(t)) continue;
        seen.add(t);
        if (shown.has(t)) { const key = `${id}>${t}`; if (!out.has(key)) out.set(key, { id: key, from: id, to: t, branch: first.branch }); continue; }
        for (const e of edgesOf(steps.get(t))) stack.push(e.to);
      }
    }
  }
  // A step whose way splits at a hidden decision reaches a shown step both directly and through another shown step
  // (the gown reaches the end past the hidden respirator, and through the mask): the direct edge would run through
  // that step's box, so it is left out until the decision is shown. A shown decision keeps both its ways.
  const decides = new Set([...shown].filter((id) => steps.get(id)?.kind === 'decide'));
  const all = [...out.values()];
  const reaches = (from, to, skip) => {
    const seen = new Set(); const stack = all.filter((x) => x !== skip && x.from === from).map((x) => x.to);
    while (stack.length) { const t = stack.pop(); if (t === to) return true; if (seen.has(t)) continue; seen.add(t); for (const x of all) if (x !== skip && x.from === t) stack.push(x.to); }
    return false;
  };
  const kept = all.filter((e) => decides.has(e.from) || !reaches(e.from, e.to, e));
  // A branch that splits at a hidden decision becomes several edges; its yes or no is written on the first only.
  const worded = new Set();
  return kept.map((e) => {
    if (!e.branch) return e;
    const k = `${e.from}:${e.branch}`;
    if (worded.has(k)) return { ...e, branch: null };
    worded.add(k); return e;
  });
}

/** The run a node draws: its own (shows.run), or, once its fault act is done, the act's. */
function runOf(lesson, node, solved) {
  if (node.shows?.run) return node.shows.run;
  const act = node.act;
  if (!act || !solved) return null;
  if (formOf(act) === 'diagnose') return { fault: answerOf(lesson, node.id) };
  if (act.fault) return { fault: act.fault, conditions: act.conditions };
  return null;
}

/**
 * @returns {{ node, lang, procedure, rows, steps, edges, marks, focus: string[], hidden: string[], act: string|null, run: object|null }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const procedure = node.shows?.procedure;
  const lay = compiled.layout[procedure];
  if (!lay) throw new PatternError('pattern-node', `node "${nodeId}" shows no procedure of the model`);
  const model = lesson.model;
  const stepOf = new Map(list(model.steps).map((s) => [s.id, s]));
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const shown = new Set(upto.flatMap((n) => list(n.shows?.steps)).filter((id) => stepOf.get(id)?.procedure === procedure));
  const own = new Set(list(node.shows?.steps));
  const asked = formOf(node.act) === 'order' ? new Set(node.act.items) : new Set();
  const hidden = solved ? [] : [...shown].filter((id) => asked.has(stepOf.get(id).removes) || asked.has(stepOf.get(id).wears));
  for (const h of hidden) shown.delete(h);
  const say = (x) => x.label?.[lang] ?? x.label?.en ?? x.id;
  const run = runOf(lesson, node, solved);
  const sim = run ? simulate(model, { procedure, ...run }) : null;
  const path = sim ? sim.path.filter((id) => shown.has(id)) : [];
  const onPath = new Set(path.slice(1).map((id, i) => `${path[i]}>${id}`));
  const issue = sim?.issues[0];
  // The step a slip skips is drawn faded: the run did not pass through it.
  const slip = run?.fault ? list(model.faults).find((f) => f.id === run.fault) : null;
  const skipped = slip?.change?.skip === true ? slip.step : null;
  return {
    node: nodeId, lang, procedure, rows: lay.rows,
    steps: [...shown].map((id) => { const s = stepOf.get(id); return { id, kind: s.kind, label: say(s), row: lay.row[id], lane: lay.lane[id], focus: own.has(id), ...(id === skipped ? { dim: true } : {}) }; }),
    edges: shownEdges(model, shown).map((e) => ({ ...e, onPath: onPath.has(e.id) })),
    marks: issue && shown.has(issue.at) ? [{ id: 'issue', step: issue.at, kind: issue.kind }] : [],
    focus: [...own], hidden, act: formOf(node.act), run, words: wordsOf(lesson, lang),
    // The steps an order act puts away, with their places (a stamp draws them faint and wordless).
    away: hidden.map((id) => { const s = stepOf.get(id); return { id, kind: s.kind, label: say(s), row: lay.row[id], lane: lay.lane[id] }; }),
    // Every other step of the procedure, in its own place: the wide sheet draws them as wordless pencil boxes,
    // so the sheet is the whole procedure's from the first node and nothing moves (figure.js).
    pencil: list(model.steps).filter((s) => s.procedure === procedure && !shown.has(s.id)).map((s) => ({ id: s.id, kind: s.kind, label: say(s), row: lay.row[s.id], lane: lay.lane[s.id] })),
  };
}

/** The words the drawing writes: yes, no and the issues, in one language. */
function wordsOf(lesson, lang) {
  const S = { ...lesson.strings?.en, ...lesson.strings?.[lang] };
  const issue = Object.fromEntries(Object.keys(S).filter((k) => k.startsWith('issue.')).map((k) => [k.slice(6), S[k]]));
  return { yes: S['word.yes'] ?? 'yes', no: S['word.no'] ?? 'no', issue };
}
