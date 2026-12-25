/**
 * Export of a mu-chart/2 (S4 fix round 2). Pure; nothing is evaluated.
 *
 *   toXState(chart)  -> a plain-JSON XState v5 machine config: guards as { type: 'expr', params: { expr } },
 *                       assignments as { type: 'assign', params } (parameterised objects the v5 setup()
 *                       resolves by name); context as initial values; meta kept.
 *   fromXState(cfg)  -> the mu-chart/2 machine again (transitions as lists), for a round-trip check.
 *   toSCXML(chart)   -> an escaped SCXML 1.0 document: <state>, <parallel>, <final>, <history>,
 *                       <transition event cond target type>, <assign>; a guard's in_x reads In('x').
 */
import { compileChart } from './model.js';

const list = (x) => (x === undefined || x === null ? [] : [].concat(x));
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function xTransition(t) {
  const out = { ...t };
  if (typeof t.guard === 'string') out.guard = { type: 'expr', params: { expr: t.guard } };
  return out;
}

function xState(def) {
  const out = {};
  for (const [k, v] of Object.entries(def)) {
    if (v === undefined) continue;
    if (k === 'states') out.states = Object.fromEntries(Object.entries(v).map(([id, s]) => [id, xState(s)]));
    else if (k === 'on') out.on = Object.fromEntries(Object.entries(v).map(([e, t]) => [e, list(t).map(xTransition)]));
    else if (k === 'always' || k === 'onDone') out[k] = list(v).map(xTransition);
    else out[k] = v;
  }
  return out;
}

export function toXState(chart) {
  const context = Object.fromEntries(Object.entries(chart.context ?? {}).map(([k, d]) => [k, d.init]));
  return { ...xState(chart.machine), ...(Object.keys(context).length ? { context } : {}) };
}

function mTransition(t) {
  const out = { ...t };
  if (isObj(t.guard) && t.guard.type === 'expr') out.guard = t.guard.params.expr;
  return out;
}

function mState(def) {
  const out = {};
  for (const [k, v] of Object.entries(def)) {
    if (k === 'context') continue;
    if (k === 'states') out.states = Object.fromEntries(Object.entries(v).map(([id, s]) => [id, mState(s)]));
    else if (k === 'on') out.on = Object.fromEntries(Object.entries(v).map(([e, t]) => [e, list(t).map(mTransition)]));
    else if (k === 'always' || k === 'onDone') out[k] = list(v).map(mTransition);
    else out[k] = v;
  }
  return out;
}

export const fromXState = (cfg) => mState(cfg);

// ---- SCXML ------------------------------------------------------------------------------------------------

// Characters XML 1.0 does not allow at all (no entity can carry them) are dropped, then the rest escaped.
// eslint-disable-next-line no-control-regex
const NOT_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/gu;
const esc = (s) => String(s).replace(NOT_XML, '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
/** A context value as an ECMAScript expression: strings quoted, numbers and booleans as themselves. */
const literal = (v) => (typeof v === 'string' ? JSON.stringify(v) : String(v));
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
const cond = (src) => String(src).replace(/\bin_([A-Za-z0-9_]+)/g, "In('$1')");

function assigns(actions, pad) {
  return list(actions).flatMap((a) => (a?.type === 'assign' ? Object.entries(a.params ?? {}).map(([k, v]) => `${pad}<assign${attrs({ location: k, expr: v })}/>`) : []));
}

function transitionXml(t, event, pad) {
  const a = assigns(t.actions, `${pad}  `);
  const at = attrs({ event, cond: t.guard ? cond(t.guard) : null, target: t.target ? String(t.target).replace(/^#/, '') : null, type: t.reenter === false ? 'internal' : null });
  return a.length ? [`${pad}<transition${at}>`, ...a, `${pad}</transition>`] : [`${pad}<transition${at}/>`];
}

function block(tag, actions, pad) {
  const a = assigns(actions, `${pad}  `);
  return a.length ? [`${pad}<${tag}>`, ...a, `${pad}</${tag}>`] : [];
}

function stateXml(id, def, pad) {
  if (def.type === 'history') {
    const kids = def.target ? transitionXml({ target: def.target }, null, `${pad}  `) : [];
    return kids.length ? [`${pad}<history${attrs({ id, type: def.history ?? 'shallow' })}>`, ...kids, `${pad}</history>`] : [`${pad}<history${attrs({ id, type: def.history ?? 'shallow' })}/>`];
  }
  const tag = def.type === 'final' ? 'final' : def.type === 'parallel' ? 'parallel' : 'state';
  const body = [
    ...block('onentry', def.entry, `${pad}  `), ...block('onexit', def.exit, `${pad}  `),
    ...Object.entries(def.on ?? {}).flatMap(([ev, ts]) => list(ts).flatMap((t) => transitionXml(t, ev, `${pad}  `))),
    ...list(def.always).flatMap((t) => transitionXml(t, null, `${pad}  `)),
    ...list(def.onDone).flatMap((t) => transitionXml(t, `done.state.${id}`, `${pad}  `)),
    ...Object.entries(def.states ?? {}).flatMap(([k, s]) => stateXml(k, s, `${pad}  `)),
  ];
  const at = attrs({ id, initial: tag === 'state' ? def.initial : null });
  return body.length ? [`${pad}<${tag}${at}>`, ...body, `${pad}</${tag}>`] : [`${pad}<${tag}${at}/>`];
}

/**
 * @throws {ChartError} for a chart the engine itself refuses (a state id used twice, a target that names no
 *   state, a dotted or relative path): ids are the engine's (one namespace, ID pattern), so what is written
 *   is valid SCXML ids and targets.
 */
export function toSCXML(chart) {
  compileChart(chart);
  const m = chart.machine;
  const data = Object.entries(chart.context ?? {}).map(([k, d]) => `    <data${attrs({ id: k, expr: literal(d.init) })}/>`);
  // The machine is one top-level state, so transitions on the root itself have a home (<scxml> takes none).
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0"${attrs({ name: chart.id, initial: m.id, datamodel: 'ecmascript' })}>`,
    ...(data.length ? ['  <datamodel>', ...data, '  </datamodel>'] : []),
    ...stateXml(m.id, m, '  '),
    '</scxml>',
  ].join('\n');
}
