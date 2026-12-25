/**
 * Pattern A5: what one node puts on the sheet. Pure. The loop keeps its place from the first node: a leg or a
 * corner not yet shown is pencil. A node shows what it and every node it rests on show, its own marks in focus.
 * What an act asks is hidden until that act is answered: the legs of an order, a corner's value, a readout. A
 * node whose act is the moved drawing draws the cycle with that corner moved.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { runOf } from './model.js';
import { formOf, movedModel } from './acts.js';
import { toNumber } from '../a4-transformation/rational.js';

export const ID = 'A5';
export const TITLE = 'cycle on state axes';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.states) || !Array.isArray(lesson.model?.legs)) throw new PatternError('pattern-model', 'the lesson has no mu-cycle/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

/** A value as the language writes it: rounded half up to `digits`, with its decimal mark. */
export function written(v, digits, lang) {
  const scale = 10 ** digits;
  const s = (Math.round(v * scale + 1e-9) / scale).toFixed(digits);
  return lang === 'ru' ? s.replace('.', ',') : s;
}

const DIGITS = Object.freeze({ TH: 0, TC: 0, QH: 1, QC: 1, W: 1, eta: 1 });
const READ_ORDER = Object.freeze(['TH', 'TC', 'QH', 'QC', 'W', 'eta']);
const valueOfRun = (run, id) => (id === 'eta' ? (run.eta ? toNumber(run.eta) * 100 : NaN) : ['QH', 'QC', 'W'].includes(id) ? toNumber(run[id]) : Object.hasOwn(run.numbers, id) ? toNumber(run.numbers[id]) : NaN);

/** What an unanswered act hides: the legs it orders, a corner's value with its readout, or readouts it asks. */
function hiddenBy(lesson, node) {
  const act = node?.act; const form = formOf(act);
  if (form === 'order') return { legs: new Set(list(act.legs)), corner: null, readouts: new Set() };
  if (form === 'corner') {
    const st = list(lesson.model.states).find((s) => s.id === act.state);
    return { legs: new Set(), corner: act.state, readouts: new Set([act.axis === 'x' ? st?.x : st?.y]) };
  }
  if (form === 'eta') return { legs: new Set(), corner: null, readouts: new Set(['eta']) };
  if (form === 'work') return { legs: new Set(), corner: null, readouts: new Set(['W', 'QC']) };
  return { legs: new Set(), corner: null, readouts: new Set() };
}

function readoutsOf(lesson, run, ids, hidden, focus, lang) {
  const unit = { TH: say(lesson, lang, 'unit.T'), TC: say(lesson, lang, 'unit.T'), QH: say(lesson, lang, 'unit.Q'), QC: say(lesson, lang, 'unit.Q'), W: say(lesson, lang, 'unit.Q'), eta: '%' };
  return ids.flatMap((id) => {
    const v = valueOfRun(run, id);
    if (!Number.isFinite(v)) return [];
    const shown = hidden.has(id) ? '?' : `${written(v, DIGITS[id], lang)}${id === 'eta' ? '' : ' '}${unit[id]}`;
    return [{ id, text: `${say(lesson, lang, `read.${id}`)} = ${shown}`, focus: focus.has(id) }];
  });
}

/**
 * @returns {{ node, lang, case, run, corners, legs, areas, readouts, focus: string[], moved: boolean, values: boolean, act: string|null }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const caseId = node.act?.case ?? [...upto].reverse().find((n) => n.shows?.case)?.shows.case ?? list(lesson.model.cases)[0].id;
  // The case a node shows starts what it inherits: a node of another case does not carry the first case's marks.
  const own = upto.filter((n) => (n.act?.case ?? n.shows?.case ?? caseOfNode(nodes, n, compiled, lesson)) === caseId);
  const moved = formOf(node.act) === 'broken';
  const model = moved ? movedModel(lesson.model, node.act.move) : lesson.model;
  const run = runOf(model, caseId);
  const hide = solved ? { legs: new Set(), corner: null, readouts: new Set() } : hiddenBy(lesson, node);
  const shownLegs = new Set(own.flatMap((n) => list(n.shows?.legs)));
  for (const id of hide.legs) shownLegs.delete(id);
  const shownCorners = new Set(own.flatMap((n) => list(n.shows?.corners)));
  const focus = new Set(list(node.shows?.focus));
  const values = own.some((n) => n.shows?.values === true);
  const unitT = say(lesson, lang, 'unit.T');
  const seenY = new Set();
  const corners = list(model.states).map((s) => {
    const p = run.states[s.id];
    const yKey = String(toNumber(p.y));
    const firstOfY = !seenY.has(yKey); seenY.add(yKey);
    const askd = hide.corner === s.id;
    const value = askd ? '?' : values && firstOfY ? `${written(toNumber(p.y), 0, lang)} ${unitT}` : undefined;
    return { id: s.id, label: s.id, x: toNumber(p.x), y: toNumber(p.y), shown: shownCorners.has(s.id), focus: focus.has(s.id), ...(value !== undefined ? { value } : {}), ...(askd ? { hidden: true } : {}) };
  });
  // A leg the learner's act at this node brought (its order rebuilt, or shown by this node) has run: its trail stays.
  const brought = new Set([...list(node.shows?.legs), ...(solved && formOf(node.act) === 'order' ? list(node.act.legs) : [])]);
  const legs = list(model.legs).map((l) => ({ id: l.id, from: l.from, to: l.to, law: l.law, label: l.label?.[lang] ?? l.label?.en ?? l.id, shown: shownLegs.has(l.id), focus: focus.has(l.id), ran: shownLegs.has(l.id) && brought.has(l.id) }));
  const shownAreas = new Set(own.flatMap((n) => list(n.shows?.areas)));
  const areas = list(model.areas).map((a) => ({ id: a.id, under: a.under, loop: a.loop === true, ink: a.ink, label: a.loop ? say(lesson, lang, 'area.work') : '', shown: shownAreas.has(a.id), focus: focus.has(a.id) }));
  // Readouts in one fixed order, and always of the true cycle: the moved drawing is a picture, not a result.
  const named = new Set(own.flatMap((n) => list(n.shows?.readouts)));
  const readIds = READ_ORDER.filter((id) => named.has(id));
  const readouts = readoutsOf(lesson, moved ? runOf(lesson.model, caseId) : run, readIds, hide.readouts, focus, lang);
  const key = ['isothermal', 'adiabatic', 'area'].map((id) => ({ id: `key.${id}`, text: say(lesson, lang, `key.${id}`) }));
  return { node: nodeId, lang, case: caseId, run, focal: focalOf(lesson, node), corners, legs, areas, readouts, key, focus: [...focus], moved, values, act: formOf(node.act), axes: model.axes, loop: run.loop };
}

/**
 * The focal corner of a node's question: the last corner an act of that question names (a corner asked, a corner
 * moved), else the first state. One per question, so it does not wander from node to node.
 */
export function focalOf(lesson, node) {
  const acts = list(lesson.reason.nodes).filter((n) => n.question === node?.question).map((n) => n.act?.state ?? n.act?.move?.state).filter(Boolean);
  return acts.at(-1) ?? list(lesson.model.states)[0]?.id ?? null;
}

/** The case a node belongs to when it names none: the case of the nearest ancestor that names one. */
function caseOfNode(nodes, n, compiled, lesson) {
  const chain = [...compiled.ancestors[n.id]].reverse().map((id) => nodes.find((x) => x.id === id));
  return chain.find((x) => x.act?.case ?? x.shows?.case)?.shows?.case ?? chain.find((x) => x.act?.case)?.act.case ?? list(lesson.model.cases)[0].id;
}
