/**
 * Pattern A3: what one node puts on the sheet. Pure. Every flow keeps its place from the first node (a flow
 * not yet shown is a pencil pipe); a node shows what it and every node it rests on show, its own flows in
 * focus. The graph below the drawing gathers layers: the level today, the balance, the run with nothing
 * changed, and a what-if's run, settling level, half-way time and example load. A layer an act asks about is
 * added only once that act is answered (an earlier node's act counts as answered: the path went through it).
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors, run, ... }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { ratesAt, startOf, equilibriumOf, simulate, shownOf } from './model.js';
import { answerOf, formOf, ACT_LAYER } from './acts.js';

export const ID = 'A3';
export const TITLE = 'stocks and flows';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
/** What an answered act adds to the graph. */
// The layer each act's answer is drawn on (acts.js keeps the table, so its check and this drawing agree).

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.stocks) || !Array.isArray(lesson.model?.flows)) throw new PatternError('pattern-model', 'the lesson has no mu-stock/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
/**
 * The words under the pipes: a pipe's width ranks the flows and does not measure them. The lesson may say it in its
 * own words (`note.widths`); a lesson that does not (one compiled from a document) gets the frame's.
 */
const WIDTH_NOTE = Object.freeze({
  en: 'Pipe widths: wider means more; not to scale.',
  ru: 'Ширина труб: шире — значит больше; не в масштабе.',
});
const widthNote = (lesson, lang) => lesson.strings?.[lang]?.['note.widths'] ?? WIDTH_NOTE[lang] ?? WIDTH_NOTE.en;
/** A number as the language writes it: rounded half up to `digits`, with its decimal mark. */
export function written(v, digits, lang) {
  const scale = 10 ** digits;
  const s = (Math.round(v * scale) / scale).toFixed(digits);
  return lang === 'ru' ? s.replace('.', ',') : s;
}
const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(values, k) ? values[k] : all));

/** The run of the stock in shown units against shown time, one point a shown time unit. */
function pathOf(lesson, set) {
  const m = lesson.model; const id = m.stocks[0].id;
  const factor = m.time?.show?.factor ?? 1;
  const every = Math.max(1, Math.round(1 / m.time.step));
  return simulate(m, { set }).points.filter((_, i) => i % every === 0).map((p) => [Math.round(p.t * factor * 1e6) / 1e6, shownOf(m, id, p[id])]);
}

function layersOf(lesson, compiled, node, solved) {
  const nodes = list(lesson.reason.nodes);
  const upto = compiled.ancestors[node.id].map((id) => nodes.find((n) => n.id === id));
  const out = new Set(upto.flatMap((n) => [...list(n.shows?.graph), ...(ACT_LAYER[formOf(n.act)] ? [ACT_LAYER[formOf(n.act)]] : [])]));
  for (const g of list(node.shows?.graph)) out.add(g);
  if (solved && ACT_LAYER[formOf(node.act)]) out.add(ACT_LAYER[formOf(node.act)]);
  // The run with nothing changed is the balance drawn out in time: it carries the balance's words.
  if (out.has('base')) out.add('balance');
  if (out.has('balance') || out.has('cut')) out.delete('now');
  return out;
}

function graphOf(lesson, compiled, node, solved, lang) {
  const m = lesson.model; const id = m.stocks[0].id;
  const layers = layersOf(lesson, compiled, node, solved);
  const unit = say(lesson, lang, 'unit.level');
  const today = shownOf(m, id, startOf(m)[id]);
  const set = Object.assign({}, ...[...compiled.ancestors[node.id], node.id].map((x) => list(lesson.reason.nodes).find((n) => n.id === x)?.shows?.cut ?? {}));
  const g = { xMax: m.time.horizon, yMax: Math.ceil((today * 1.1) / 5) * 5, xTitle: say(lesson, lang, 'graph.x'), yTitle: say(lesson, lang, 'graph.y'), paths: [], levels: [], marks: [] };
  g.xTicks = [0, 1, 2, 3].map((i) => Math.round((g.xMax * i) / 3));
  g.yTicks = [0, g.yMax / 2, g.yMax];
  if (layers.has('now')) g.levels.push({ id: 'now', y: today, label: `${say(lesson, lang, 'mark.now')}: ${written(today, 1, lang)} ${unit}` });
  if (layers.has('balance')) g.levels.push({ id: 'balance', y: today, label: say(lesson, lang, 'mark.balance'), ink: 'accent' });
  if (layers.has('base')) g.paths.push({ id: 'run.base', points: pathOf(lesson, {}), ink: 'ink-2' });
  // While the settling level is asked, the run is drawn only for its first stretch: read off its tail, the
  // answer would need no working out.
  const reach = formOf(node.act) === 'level' && !solved ? m.time.horizon / 3 : Infinity;
  if (layers.has('cut')) g.paths.push({ id: 'run.cut', points: pathOf(lesson, set).filter(([x]) => x <= reach + 1e-9), ink: 'accent' });
  const actOf = (form) => list(lesson.reason.nodes).find((n) => formOf(n.act) === form);
  if (layers.has('settle') && actOf('level')) {
    const eq = equilibriumOf(m, { set });
    g.levels.push({ id: 'settle', y: shownOf(m, id, eq[id]), label: fill(say(lesson, lang, 'mark.settles'), { v: written(answerOf(lesson, actOf('level').id), actOf('level').act.digits ?? 1, lang) }), ink: 'accent', below: shownOf(m, id, eq[id]) < today });
  }
  if (layers.has('half') && actOf('time')) {
    const t = answerOf(lesson, actOf('time').id);
    g.marks.push({ id: 'half', x: t, label: fill(say(lesson, lang, 'mark.half'), { v: written(t, actOf('time').act.digits ?? 0, lang) }) });
  }
  if (layers.has('goal') && actOf('set')) {
    const act = actOf('set').act; const r = answerOf(lesson, actOf('set').id);
    g.paths.push({ id: 'run.goal', points: pathOf(lesson, { ...set, [act.flow]: r }), ink: 'b-ink', dash: '6 4' });
    g.levels.push({ id: 'goal', y: act.want, label: fill(say(lesson, lang, 'mark.goal'), { v: written(r, act.digits ?? 0, lang), w: written(act.want, 1, lang) }), ink: 'b-ink', below: act.want < today });
  }
  return g;
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const ceilTo = (v, step) => Math.ceil(v / step) * step;

/**
 * At the node whose act sets a flow to hold a target, the learner may drag that flow (docs/rebuild/PATTERN-CONTRACT.md,
 * free values): the slider starts at the flow's own size, and once moved the run at the dragged size is drawn with
 * the level it settles at. The typed size stays the credited answer; the slider never starts on it.
 * @returns {{ param, value, min, max, step, base, tried: boolean, label }|null}
 */
function freeFor(lesson, node, set, free, lang) {
  if (formOf(node.act) !== 'set') return null;
  const m = lesson.model; const flow = node.act.flow;
  // The flow's own size, not what an earlier what-if set it to: the slider starts from the bay as it is.
  const others = Object.fromEntries(Object.entries(set).filter(([k]) => k !== flow));
  const base = ratesAt(m, startOf(m), { set: others })[flow];
  if (!isNum(base)) return null;
  const max = ceilTo(Math.max(base, 1) * 1.25, 10);
  const given = isNum(free?.[flow]) ? Math.min(max, Math.max(0, Math.round(free[flow]))) : null;
  return { param: flow, value: given ?? Math.round(base), min: 0, max, step: 1, base: Math.round(base), tried: given !== null, label: say(lesson, lang, 'free.load') };
}

/** The tried run and its settling level on the graph; the graph's height takes the slider's whole reach. */
function withTried(lesson, graph, set, f, lang) {
  const m = lesson.model; const id = m.stocks[0].id;
  const at = (v) => shownOf(m, id, equilibriumOf(m, { set: { ...set, [f.param]: v } })[id]);
  const top = Math.max(graph.yMax, ceilTo(at(f.max) * 1.05, 5));
  const g = { ...graph, yMax: top, yTicks: [0, top / 2, top], paths: [...graph.paths], levels: [...graph.levels] };
  if (!f.tried) return g;
  const level = at(f.value);
  g.paths.push({ id: 'run.try', points: pathOf(lesson, { ...set, [f.param]: f.value }), ink: 'accent' });
  g.levels.push({ id: 'try', y: level, label: fill(say(lesson, lang, 'mark.try'), { v: written(f.value, 0, lang), w: written(level, 1, lang) }), ink: 'accent', below: level < g.levels.find((l) => l.id === 'now')?.y });
  return g;
}

/**
 * @param {{ lang?: string, solved?: boolean, free?: Record<string, number> }} [opts] free: the learner's dragged values
 * @returns {{ node, lang, stock, inflows, outflows, graph, focus: string[], act: string|null, free: object|null, note: string }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false, free = null } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const shown = new Set(upto.flatMap((n) => [...list(n.shows?.flows), ...(formOf(n.act) === 'order' ? list(n.act.flows) : [])]));
  const focus = new Set(list(node.shows?.focus));
  const set = Object.assign({}, ...upto.map((n) => n.shows?.cut ?? {}));
  const m = lesson.model; const st = m.stocks[0];
  const rates = ratesAt(m, startOf(m), { set });
  const today = shownOf(m, st.id, startOf(m)[st.id]);
  const drag = freeFor(lesson, node, set, free, lang);
  const graph = drag ? withTried(lesson, graphOf(lesson, compiled, node, solved, lang), set, drag, lang) : graphOf(lesson, compiled, node, solved, lang);
  const flow = (f) => ({ id: f.id, label: f.label?.[lang] ?? f.label?.en ?? f.id, value: written(rates[f.id], 0, lang), rate: rates[f.id], shown: shown.has(f.id), focus: focus.has(f.id), cut: Object.hasOwn(set, f.id) && shown.has(f.id) });
  return {
    node: nodeId, lang,
    stock: { id: st.id, label: st.label?.[lang] ?? st.label?.en ?? st.id, value: `${written(today, 1, lang)} ${say(lesson, lang, 'unit.level')}`, share: today / graph.yMax, focus: focus.size === 0 && upto.length === 1 },
    inflows: list(m.flows).filter((f) => f.to !== undefined).map(flow),
    outflows: list(m.flows).filter((f) => f.from !== undefined).map(flow),
    graph, focus: [...focus], act: formOf(node.act), free: drag, note: widthNote(lesson, lang),
  };
}
