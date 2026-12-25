/**
 * Pattern A11: where each variable sits (laid out once per lesson) and what one node puts on the sheet. Pure.
 * A node shows what it and every node it rests on show; its own variables are in focus. A node's run (or, once
 * its act is answered, the act's run) marks how each shown variable moves. Until an act is answered, what would
 * give it away is kept off the sheet: a sign act's target, an order act's arrows between its variables.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', layer, slot, ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { phraseOf } from '../_shared/link-phrase.js';
import { propagate } from './model.js';
import { answerOf, formOf } from './acts.js';

export const ID = 'A11';
export const TITLE = 'causal chain';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

/** Each variable's layer: one more than the deepest cause before it (links named as feedback set aside). */
export function layersOf(model) {
  const links = list(model.links).filter((l) => l.feedback !== true);
  const layer = Object.fromEntries(list(model.vars).map((v) => [v.id, 0]));
  for (let pass = 0; pass < list(model.vars).length; pass += 1) {
    let moved = false;
    for (const l of links) if (layer[l.to] < layer[l.from] + 1) { layer[l.to] = layer[l.from] + 1; moved = true; }
    if (!moved) break;
  }
  const slot = {}; const count = {};
  for (const v of list(model.vars)) { slot[v.id] = count[layer[v.id]] ?? 0; count[layer[v.id]] = slot[v.id] + 1; }
  return { layer, slot };
}

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.vars)) throw new PatternError('pattern-model', 'the lesson has no mu-cause/1 model');
  const { layer, slot } = layersOf(lesson.model);
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', layer, slot, ancestors, stageSpec: null, lifts: [] });
}

/** The run a node draws: its own, or once its act is answered, the act's. */
function runOf(lesson, node, solved) {
  if (node.shows?.run) return node.shows.run;
  const act = node.act; const form = formOf(act);
  if (!act || form === 'order') return null;
  // A cut act shows the run before it is answered (what the cut must change); the others only after.
  if (!solved) return form === 'cut' ? { set: act.set } : null;
  if (form === 'cut') return { set: act.set, cut: [answerOf(lesson, node.id)] };
  return { set: act.set, cut: act.cut };
}

/** What an unanswered act keeps off the sheet. */
function hiddenOf(lesson, node, solved) {
  const act = node.act; const form = formOf(act);
  if (!act || solved) return { vars: new Set(), links: new Set() };
  if (form === 'sign') return { vars: new Set([act.target]), links: new Set(list(lesson.model.links).filter((l) => l.to === act.target).map((l) => l.id)) };
  if (form === 'order') {
    const items = new Set(list(answerOf(lesson, node.id)));
    return { vars: new Set(), links: new Set(list(lesson.model.links).filter((l) => items.has(l.from) && items.has(l.to)).map((l) => l.id)) };
  }
  return { vars: new Set(), links: new Set() };
}

/**
 * @returns {{ node, lang, vars, pencil, links, focus: string[], act: string|null, run: object|null, hidden: string[] }}
 */

export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const hidden = hiddenOf(lesson, node, solved);
  const shownVars = new Set(upto.flatMap((n) => list(n.shows?.vars)).filter((id) => !hidden.vars.has(id)));
  const shownLinks = new Set(upto.flatMap((n) => list(n.shows?.links)).filter((id) => !hidden.links.has(id)));
  const own = new Set(list(node.shows?.focus ?? node.shows?.vars));
  const run = runOf(lesson, node, solved);
  const moved = run ? propagate(lesson.model, { set: run.set, cut: run.cut, conditions: run.conditions }) : {};
  const cut = new Set(list(run?.cut));
  // An order act, once answered, inks the chain it asked for.
  const chain = formOf(node.act) === 'order' && solved ? list(answerOf(lesson, nodeId)) : [];
  const onPath = new Set(chain.slice(1).map((to, i) => list(lesson.model.links).find((l) => l.from === chain[i] && l.to === to)?.id));
  const say = (v) => v.label?.[lang] ?? v.label?.en ?? v.id;
  const place = (v) => ({ id: v.id, label: say(v), layer: compiled.layer[v.id], slot: compiled.slot[v.id] });
  const model = lesson.model;
  // A link the shown run passed along: its cause moved, its effect moved, and it is not cut (its trail stays drawn).
  const moves = (id) => moved[id] !== undefined && moved[id] !== 'none';
  return {
    node: nodeId, lang, lesson: lesson.id,
    vars: list(model.vars).filter((v) => shownVars.has(v.id)).map((v) => ({ ...place(v), focus: own.has(v.id), ...(moved[v.id] && moved[v.id] !== 'none' ? { dir: moved[v.id] } : {}) })),
    // Every other variable, in its own place: the wide sheet draws them as pencil boxes, so nothing moves.
    pencil: list(model.vars).filter((v) => !shownVars.has(v.id)).map((v) => ({ ...place(v), pencil: true })),
    links: list(model.links).filter((l) => shownLinks.has(l.id) || cut.has(l.id)).map((l) => ({
      id: l.id, from: l.from, to: l.to, sign: l.sign,
      // Every link says what it does after its sign: its own phrase, or "raises"/"lowers" (what the sign means).
      phrase: phraseOf(l, lang),
      // An arrow resting on evidence alone (no stated mechanism) is dashed; a cut one is marked as cut.
      ...(l.how === undefined || l.how === null ? { dashed: true } : {}), ...(cut.has(l.id) ? { cut: true } : {}), ...(onPath.has(l.id) ? { onPath: true } : {}),
      ...(run && !cut.has(l.id) && moves(l.from) && moves(l.to) ? { ran: true } : {}),
    })),
    focus: [...own], act: formOf(node.act), run, hidden: [...hidden.vars, ...hidden.links],
    layoutLinks: list(model.links).filter((l) => l.feedback !== true).map((l) => ({ id: l.id, from: l.from, to: l.to, phrase: phraseOf(l, lang) })),
  };
}
