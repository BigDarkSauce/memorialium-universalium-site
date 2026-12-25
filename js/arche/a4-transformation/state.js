/**
 * Pattern A4: what one node puts on the sheet. Pure. Every row keeps its place from the first node (a row not yet
 * shown is a pencil outline); a node shows what it and every node it rests on show, its own rows in focus. A row
 * an act asks about is drawn without its bar and with a "?" until that act is answered (an earlier node's act
 * counts as answered: the path went through it). The product's bar is made of its parts: the element it carries
 * and what the reaction took from outside.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { runOf, chainOf, toNumber } from './model.js';
import { formOf } from './acts.js';
import { AIR } from './lesson.js';

export const ID = 'A4';
export const TITLE = 'transformation with conservation';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.streams) || !Array.isArray(lesson.model?.steps)) throw new PatternError('pattern-model', 'the lesson has no mu-conserve/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
/** A mass as the language writes it: rounded half up to `digits`, with its decimal mark, no thousands mark. */
export function written(v, digits, lang) {
  const scale = 10 ** digits;
  const s = (Math.round(v * scale) / scale).toFixed(digits);
  return lang === 'ru' ? s.replace('.', ',') : s;
}

/** The row an act asks about, if any. */
function askedRow(lesson, node) {
  const form = formOf(node?.act);
  if (form === 'mass') return node.act.stream;
  if (form === 'air') return AIR;
  return null;
}

/** The reaction step's product stream (the row whose bar is made of parts), and the step itself. */
function reactOf(model) {
  const step = list(model.steps).find((s) => s.kind === 'react');
  return step ?? null;
}

function rowsOf(lesson, input, shown, focus, hidden, lang) {
  const m = lesson.model;
  const run = runOf(m, input);
  const react = reactOf(m);
  const unit = say(lesson, lang, 'unit.mass');
  const digitsOf = (id) => (toNumber(id === AIR ? run.air[react?.id] : run.streams[id]) < 100 ? 1 : 0);
  const value = (id, v) => (hidden.has(id) ? '?' : `${written(v, digitsOf(id), lang)} ${unit}`);
  const order = chainOf(m).flatMap((sid) => { const st = list(m.steps).find((s) => s.id === sid); return [st.to, ...(st.rest ? [st.rest] : []), ...(st.kind === 'react' ? [AIR] : [])]; });
  // The air row sits just above the product, so the product's parts line up under the rows they came from.
  const rows = order.filter((id) => id !== react?.to).concat(react ? [react.to] : []);
  const feed = react ? toNumber(run.streams[react.from]) : 0;
  return rows.map((id) => {
    const isAir = id === AIR;
    const mass = toNumber(isAir ? run.air[react.id] : run.streams[id]);
    const stream = list(m.streams).find((s) => s.id === id);
    const label = isAir ? say(lesson, lang, 'row.air') : stream?.label?.[lang] ?? stream?.label?.en ?? id;
    const element = isAir ? false : list(m.species).find((s) => s.id === stream?.species)?.atoms?.[m.element] > 0;
    let parts;
    if (react && id === react.to) {
      // The product's parts: the element it carries (the burned feed) and what came from outside.
      const air = toNumber(run.air[react.id]);
      parts = [{ id: `${id}.c`, at: 0, mass: feed, ink: 'a' }, { id: `${id}.o`, at: feed, mass: air, ink: 'c' }];
    } else if (isAir) parts = [{ id: `${id}.o`, at: feed, mass, ink: 'c' }];
    else parts = [{ id: `${id}.c`, at: 0, mass, ink: element ? 'a' : 'c' }];
    return { id, label, value: value(id, mass), shown: shown.has(id), focus: focus.has(id), hidden: hidden.has(id), parts };
  });
}

/**
 * @returns {{ node, lang, input, rows, equation, max, focus: string[], act: string|null }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const input = [...upto].reverse().find((n) => n.shows?.input)?.shows.input ?? list(lesson.model.inputs)[0].id;
  const shown = new Set(upto.flatMap((n) => list(n.shows?.rows)));
  const focus = new Set(list(node.shows?.focus));
  const hidden = new Set(solved ? [] : [askedRow(lesson, node)].filter(Boolean));
  // A product asked for is the sum of its parts: what the reaction takes from outside is hidden with it.
  const react = reactOf(lesson.model);
  if (react && hidden.has(react.to)) hidden.add(AIR);
  for (const id of hidden) if (shown.has(id) || id === askedRow(lesson, node)) shown.add(id);
  const rows = rowsOf(lesson, input, shown, focus, hidden, lang);
  const max = Math.max(...rows.flatMap((r) => r.parts.map((p) => p.at + p.mass)));
  const r = list(lesson.model.reactions)[0];
  const sp = (id) => list(lesson.model.species).find((s) => s.id === id);
  const side = (xs) => list(xs).map((x) => `${x.n > 1 ? x.n : ''}${sp(x.species)?.formula ?? x.species.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d])}`).join(' + ');
  const eqShown = upto.some((n) => n.shows?.equation === true);
  const equation = r ? { shown: eqShown, focus: node.shows?.equation === true, top: `${side(r.reactants)} → ${side(r.products)}`, weights: say(lesson, lang, 'eq.weights') } : null;
  const brought = new Set([...list(node.shows?.rows), ...(solved ? [askedRow(lesson, node)].filter(Boolean) : [])]);
  return { node: nodeId, lang, input, rows, equation, max, focus: [...focus], act: formOf(node.act), links: linksOf(lesson.model, rows, brought, lang), focal: focalOf(lesson, node) };
}

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const num = (v, lang) => (lang === 'ru' ? String(v).replace('.', ',') : String(v));
/**
 * Each step as a transformation between rows, its rule named by the model's own numbers: a split by its stated
 * fraction (and the rest by one less it), a reaction by its weights (product over feed) and by what it takes from
 * outside. Shown when both rows are; it ran at the node that brought its target.
 */
function linksOf(m, rows, brought, lang) {
  const row = new Map(rows.map((r) => [r.id, r]));
  const mw = (sp) => list(m.species).find((s) => s.id === sp)?.mw?.value;
  const stream = (id) => list(m.streams).find((s) => s.id === id);
  const out = [];
  for (const st of list(m.steps)) {
    if (st.kind === 'split') {
      const f = st.fraction?.value;
      out.push({ id: `${st.id}.to`, from: st.from, to: st.to, rule: `× ${num(f, lang)}` });
      if (st.rest) out.push({ id: `${st.id}.rest`, from: st.from, to: st.rest, rule: `× ${num(Math.round((1 - f) * 1e6) / 1e6, lang)}` });
    } else if (st.kind === 'react') {
      out.push({ id: `${st.id}.to`, from: st.from, to: st.to, rule: `× ${mw(stream(st.to)?.species)}/${mw(stream(st.from)?.species)}` });
      const r = list(m.reactions).find((x) => x.id === st.reaction);
      const other = list(r?.reactants).find((x) => x.species !== stream(st.from)?.species);
      if (other && row.has(AIR)) out.push({ id: `${st.id}.air`, from: AIR, to: st.to, rule: `+ ${other.species.replace(/\d/g, (d) => SUBS[d])}` });
    }
  }
  return out.filter((l) => row.has(l.from) && row.has(l.to)).map((l) => {
    const a = row.get(l.from); const b = row.get(l.to);
    const shown = a.shown && b.shown && !b.hidden;
    return { ...l, shown, ran: shown && brought.has(l.to) };
  });
}

/** The focal row of a node's question: the last row its nodes put in focus (what the question ends on). */
export function focalOf(lesson, node) {
  const named = list(lesson.reason.nodes).filter((n) => n.question === node?.question).flatMap((n) => list(n.shows?.focus));
  return named.at(-1) ?? null;
}
