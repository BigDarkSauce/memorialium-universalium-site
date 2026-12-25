/**
 * Pattern B4: what one node puts on the sheet. Pure. The sheet is always the whole grid (every option a column,
 * every criterion and stakeholder a row), so nothing moves from node to node: what a node and the nodes it rests
 * on have not yet shown is pencil. A cell whose row and column are shown but which the document leaves blank says
 * so ("not stated"). Until an act is answered, what would give it away is a "?": a rank's or a count's column of
 * levels, a cell act's cell, a bearer act's effects.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { LEVELS } from './model.js';
import { answerOf, formOf } from './acts.js';

export const ID = 'B4';
export const TITLE = 'trade-off map';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.options) || !Array.isArray(lesson.model?.criteria)) throw new PatternError('pattern-model', 'the lesson has no mu-trade/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

/** What an unanswered act keeps off the sheet: cell ids ("<option>|<criterion>") and effect ids. */
function hiddenOf(lesson, node, solved) {
  const act = node.act; const form = formOf(act);
  const none = { cells: new Set(), effects: new Set() };
  if (!act || solved) return none;
  const among = list(act.among).length ? list(act.among) : list(lesson.model.options).map((o) => o.id);
  if (form === 'rank') return { cells: new Set(among.flatMap((o) => list(act.by).map((k) => `${o}|${k}`))), effects: new Set() };
  if (form === 'count') return { cells: new Set(among.map((o) => `${o}|${act.criterion}`)), effects: new Set() };
  if (form === 'cell') return { cells: new Set([`${act.option}|${act.criterion}`]), effects: new Set() };
  // Every effect of the pick's direction: another option's "pays" in the same row would give the answer away.
  if (form === 'bearer') return { cells: new Set(), effects: new Set(list(lesson.model.effects).filter((e) => e.dir === act.dir).map((e) => e.id)) };
  return none;
}

const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;

function cellState(model, opt, crit, seen, hidden) {
  const key = `${opt.id}|${crit.id}`;
  if (!seen.options.has(opt.id) || !seen.criteria.has(crit.id)) return { state: 'pencil' };
  if (hidden.cells.has(key)) return { state: 'hidden' };
  const c = list(model.cells).find((x) => x.option === opt.id && x.criterion === crit.id);
  if (!c) return { state: 'blank' };
  return seen.cells.has(c.id) ? { state: 'level', level: LEVELS.indexOf(c.level) } : { state: 'pencil' };
}

function effectState(model, opt, holder, seen, hidden) {
  if (!seen.options.has(opt.id) || !seen.stakeholders.has(holder.id)) return { state: 'pencil' };
  const e = list(model.effects).find((x) => x.option === opt.id && x.stakeholder === holder.id);
  if (e && hidden.effects.has(e.id)) return { state: 'hidden' };
  if (e && seen.effects.has(e.id)) return { state: 'effect', dir: e.dir };
  // An effect the document states but no node has shown yet is still to come, not "none".
  return e ? { state: 'pencil' } : { state: 'none' };
}

/**
 * @returns {{ node, lang, act, weighed, options: object[], rows: object[], cells: object[], hidden: number }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const seen = Object.fromEntries(['options', 'criteria', 'stakeholders', 'cells', 'effects'].map((k) => [k, new Set(upto.flatMap((n) => list(n.shows?.[k])))]));
  const hidden = hiddenOf(lesson, node, solved);
  const own = new Set(list(node.shows?.focus).length ? node.shows.focus : ['options', 'criteria', 'stakeholders'].flatMap((k) => list(node.shows?.[k])));
  const m = lesson.model;
  const ranked = formOf(node.act) === 'rank' && solved ? list(answerOf(lesson, nodeId)) : [];
  const options = list(m.options).map((o) => ({ id: o.id, label: labelOf(o, lang), shown: seen.options.has(o.id), focus: own.has(o.id), ...(ranked.includes(o.id) ? { rank: ranked.indexOf(o.id) + 1 } : {}) }));
  // A solved count outlines the cells it counted: the options at its level on its criterion.
  const act = node.act;
  const counting = formOf(act) === 'count' && solved;
  const countedOf = (c) => counting && c.row === act.criterion && c.state === 'level' && c.level === LEVELS.indexOf(act.level)
    && (list(act.among).length === 0 || list(act.among).includes(c.option));
  const rowOf = (x, kind) => ({ id: x.id, kind, label: labelOf(x, lang), shown: (kind === 'criterion' ? seen.criteria : seen.stakeholders).has(x.id), focus: own.has(x.id) });
  const rows = [...list(m.criteria).map((k) => rowOf(k, 'criterion')), ...list(m.stakeholders).map((s) => rowOf(s, 'stakeholder'))];
  const cells = [
    ...list(m.criteria).flatMap((k) => list(m.options).map((o) => ({ row: k.id, option: o.id, ...cellState(m, o, k, seen, hidden) })))
      .map((c) => (countedOf(c) ? { ...c, counted: true } : c)),
    ...list(m.stakeholders).flatMap((s) => list(m.options).map((o) => ({ row: s.id, option: o.id, ...effectState(m, o, s, seen, hidden) }))),
  ];
  const say = (key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
  const words = { level: LEVELS.map((l) => say(`level.${l}`)), blank: say('level.blank'), gain: say('effect.gain'), lose: say('effect.lose') };
  return {
    node: nodeId, lang, act: formOf(node.act), weighed: node.shows?.weighed === true, words,
    options, rows, cells, hidden: cells.filter((c) => c.state === 'hidden').length,
  };
}
