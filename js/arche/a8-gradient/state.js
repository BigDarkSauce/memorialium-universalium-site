/**
 * Pattern A8: what one node puts on the sheet. Pure. The sides and every layer of the node's case keep their
 * places from the first node (a layer not yet shown is a pencil outline with no words); a node shows what it and
 * every node it rests on show. A layer an act asks about is added only once that act is answered (an earlier
 * node's act counts as answered: the path went through it): the way the heat runs, the flux and the profile
 * through the wall, the rate through the whole area, each layer's resistance, and the drop across a layer.
 *
 *   compile(lesson)                                             -> { id, view: 'figure', ancestors, ... }
 *   stateFor(lesson, compiled, nodeId, { lang, solved, free })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { valueOf, fluxOf, rateOf, dropsOf, resistanceOf, profileOf, hotOf, driveOf, totalOf } from './model.js';
import { answerOf, formOf, caseOf } from './acts.js';

export const ID = 'A8';
export const TITLE = 'gradient across a barrier';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
/** What an answered act adds to the picture. */
const ACT_LAYER = Object.freeze({ way: 'way', order: 'resist', flux: 'flux', rate: 'rate', drop: 'drop' });

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.cases) || !lesson.model.cases.length) throw new PatternError('pattern-model', 'the lesson has no mu-gradient/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
/** A number as the language writes it: rounded half up to `digits`, with its decimal mark, thousands grouped. */
export function written(v, digits, lang) {
  const scale = 10 ** digits;
  const [whole, frac] = (Math.round(v * scale) / scale).toFixed(digits).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? ' ' : ',');
  return frac ? `${grouped}${lang === 'ru' ? ',' : '.'}${frac}` : grouped;
}
/** As few decimals as the value needs, up to four (a stated 0.125 stays 0.125, 0.8 stays 0.8). */
const plain = (v, lang) => { for (let d = 0; d <= 4; d += 1) if (Math.abs(Math.round(v * 10 ** d) / 10 ** d - v) < 1e-9) return written(v, d, lang); return written(v, 4, lang); };
const fill = (t, values) => String(t).replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(values, k) ? values[k] : all));
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;

function layersOf(lesson, compiled, node, solved) {
  const nodes = list(lesson.reason.nodes);
  const upto = compiled.ancestors[node.id].map((id) => nodes.find((n) => n.id === id)).filter((n) => n.case === node.case);
  const out = new Set(upto.flatMap((n) => [...list(n.shows?.layers), ...(ACT_LAYER[formOf(n.act)] ? [ACT_LAYER[formOf(n.act)]] : [])]));
  for (const g of list(node.shows?.layers)) out.add(g);
  if (solved && ACT_LAYER[formOf(node.act)]) out.add(ACT_LAYER[formOf(node.act)]);
  if (out.has('flux') || out.has('rate') || out.has('drop')) out.add('way');
  return out;
}

const dragMax = (base) => Math.max(12, Math.ceil(base * 3));

/**
 * The thickest the case's wall is ever drawn: its own layers, with a layer the learner may drag at the slider's
 * end and a what-if's example thickness. Every node of the case is drawn on this one scale, so a thicker wall
 * looks thicker and nothing jumps between nodes.
 */
function reachOf(lesson, c) {
  const nodes = list(lesson.reason.nodes).filter((n) => n.case === c.id);
  return list(c.layers).reduce((sum, l) => {
    const t = valueOf(l.thickness);
    const asked = nodes.flatMap((n) => [...(list(n.free).includes(l.id) ? [dragMax(t)] : []), ...(isNum(n.act?.set?.[l.id]) ? [n.act.set[l.id]] : [])]);
    return sum + Math.max(t, ...asked);
  }, 0);
}

/** The thickness the learner may drag (docs/rebuild/PATTERN-CONTRACT.md, free values): never starts on the key. */
function freeFor(lesson, node, c, free, lang) {
  const id = list(node.free)[0];
  const layer = list(c.layers).find((l) => l.id === id);
  if (!layer) return null;
  const base = valueOf(layer.thickness);
  const max = dragMax(base);
  const given = isNum(free?.[id]) ? Math.min(max, Math.max(1, Math.round(free[id]))) : null;
  return { param: id, value: given ?? Math.round(base), min: 1, max, step: 1, base: Math.round(base), tried: given !== null, label: say(lesson, lang, 'free.thick') };
}

/**
 * @param {{ lang?: string, solved?: boolean, free?: Record<string, number> }} [opts] free: the learner's dragged values
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false, free = null } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const c = caseOf(lesson, node.case);
  if (!c) throw new PatternError('pattern-node', `node "${nodeId}" names no case`);
  const m = lesson.model;
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id)).filter((n) => n.case === node.case);
  const shown = new Set(upto.flatMap((n) => [...list(n.shows?.layers), ...list(n.act?.layers), ...(n.act?.layer ? [n.act.layer] : [])]));
  const focus = new Set(list(node.shows?.focus));
  const on = layersOf(lesson, compiled, node, solved);
  const drag0 = freeFor(lesson, node, c, free, lang);
  // Once the what-if is answered, the slider stands at the example the picture shows (the key, a flux, is already given).
  const example = drag0 && !drag0.tried && solved ? node.act?.set?.[drag0.param] : undefined;
  const drag = isNum(example) ? { ...drag0, value: example } : drag0;
  // Once a what-if's act is answered, the picture shows the lesson's example case it asked about.
  const set = drag?.tried ? { [drag.param]: drag.value } : solved && node.act?.set ? { ...node.act.set } : {};
  const units = m.units; const unit = (k) => say(lesson, lang, `unit.${k}`);
  const drops = dropsOf(m, c, { set });
  const dropAct = upto.find((n) => formOf(n.act) === 'drop');
  const hot = hotOf(m, c);
  const profiled = on.has('flux') || Boolean(drag?.tried);
  const layer = (l) => {
    const words = [labelOf(l, lang), `${plain(set[l.id] ?? valueOf(l.thickness), lang)} ${unit('thickness')}`, `k ${plain(valueOf(l.coef), lang)}`];
    if (on.has('resist')) {
      // Three significant figures: 0.000347, 0.217, 7.58 (the handbook's own precision).
      const rv = resistanceOf(m, c, l.id, { set });
      words.push(`R ${written(rv, Math.max(0, 2 - Math.floor(Math.log10(rv))), lang)}`);
    }
    if (on.has('drop') && dropAct?.act.layer === l.id) words.push(fill(say(lesson, lang, 'mark.drop'), { v: written(answerOf(lesson, dropAct.id), dropAct.act.digits ?? 0, lang), u: units.drive }));
    // Its share of the wall's resistance, only where the profile already draws it (each layer's share of the fall).
    const share = profiled ? resistanceOf(m, c, l.id, { set }) / totalOf(m, c, { set }) : null;
    return { id: l.id, words, thickness: set[l.id] ?? valueOf(l.thickness), shown: shown.has(l.id), focus: focus.has(l.id), share };
  };
  const q = fluxOf(m, c, { set }); const r = rateOf(m, c, { set });
  const fluxAct = upto.find((n) => formOf(n.act) === 'flux' && !Object.keys(n.act.set ?? {}).length);
  const shownSet = Object.keys(set).length > 0;
  const qText = shownSet ? written(q, 1, lang) : written(fluxAct ? answerOf(lesson, fluxAct.id) : q, fluxAct?.act.digits ?? 1, lang);
  const side = (s) => ({ id: s.id, label: labelOf(s, lang), value: isNum(valueOf(s.value)) ? `${plain(valueOf(s.value), lang)} ${units.drive}` : null, hot: s === hot });
  return {
    node: nodeId, lang, case: c.id, act: formOf(node.act), focus: [...focus],
    sides: c.sides.map(side),
    drive: fill(say(lesson, lang, 'mark.drive'), { v: plain(driveOf(m, c), lang), u: units.drive }),
    layers: list(c.layers).map(layer),
    reach: reachOf(lesson, c),
    profile: on.has('flux') || drag?.tried ? profileOf(m, c, { set }) : null,
    way: on.has('way'),
    flux: on.has('flux') || drag?.tried ? fill(say(lesson, lang, 'mark.flux'), { v: qText, u: unit('flux') }) : null,
    rate: on.has('rate') && isNum(r) ? fill(say(lesson, lang, 'mark.rate'), { a: plain(valueOf(c.area), lang), v: written(r, 0, lang), u: unit('rate') }) : null,
    free: drag,
    // The flux as a number for the pipe's width, against the largest this case can give over its thicknesses (the
    // slider's thinnest, a what-if's example): known only once the flux is shown, so a width never answers an act.
    fluxRate: profiled ? q : null, fluxMax: fluxMaxOf(lesson, m, c),
    fluxRan: profiled && (Boolean(drag?.tried) || (solved && ['flux', 'rate'].includes(formOf(node.act)))),
    focal: focalOf(lesson, node),
  };
}

/** The largest flux the case can give over the thicknesses its nodes may set (a what-if's, the slider's thinnest). */
function fluxMaxOf(lesson, m, c) {
  const nodes = list(lesson.reason.nodes).filter((n) => n.case === c.id);
  const sets = [{}, ...nodes.filter((n) => isNum(Object.values(n.act?.set ?? {})[0])).map((n) => n.act.set), ...nodes.flatMap((n) => list(n.free).map((id) => ({ [id]: 1 })))];
  return Math.max(...sets.map((set) => fluxOf(m, c, { set })));
}

/** The focal layer of a node's question: the last layer its acts name, else the last it focuses, else the first. */
export function focalOf(lesson, node) {
  const mine = list(lesson.reason.nodes).filter((n) => n.question === node?.question);
  const acted = mine.flatMap((n) => [...list(n.act?.layers).slice(-1), ...(n.act?.layer ? [n.act.layer] : [])]);
  const named = mine.flatMap((n) => list(n.shows?.focus));
  return acted.at(-1) ?? named.at(-1) ?? list(caseOf(lesson, node.case)?.layers)[0]?.id ?? null;
}
