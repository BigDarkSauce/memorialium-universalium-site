// View-state reduction for plates. A step's View (SPEC section 5) is absolute: it says what is on
// stage at the end of the step. This module turns a View into a normal form, compares two normal
// forms, works out what a `play` really does by asking the engine (js/core/check run), and lays
// the resulting changes out in time. Everything here is plain data in, plain data out; the DOM
// side (motion.js) only binds the scheduled tracks to setters.

import { init, run } from '../core/check/index.js';

/** Seconds. One dominant action per step; nothing lingers (SPEC section 8: 160 to 450 ms). */
export const TIMING = Object.freeze({ shift: 0.32, draw: 0.45, trace: 2, drawSpan: 2.4, stagger: 0.2, mark: 0.36, markStagger: 0.18, set: 0.45, hop: 0.7, rest: 0.1 });
export const FRAMES = Object.freeze(['overview', 'component', 'mechanism', 'subject']);
const RUN_LIMIT = 12;

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Everything in an instrument a view can point at, in drawing order.
 * @param {object} inst
 * @param {{ id: string, needs: string[] }[]} [derived] elements the renderer adds (mapping threads,
 *   loop badges); each is on stage exactly when everything it needs is
 * @returns {{ order: string[], type: Map<string, string>, edges: Map<string, object>, members: Map<string, string[]>, groupOf: Map<string, string>, derived: { id: string, needs: string[] }[] }}
 */
export function indexElements(inst, derived = []) {
  const type = new Map();
  const add = (items, t) => list(items).forEach((x) => { if (isObj(x) && typeof x.id === 'string' && !type.has(x.id)) type.set(x.id, t); });
  add(inst?.groups, 'group');
  add(inst?.nodes, 'node');
  add(inst?.edges, 'edge');
  add(inst?.fns, 'fn');
  add(inst?.marks, 'mark');
  const drawn = [...type.keys()];
  add(inst?.props, 'prop');
  const members = new Map(list(inst?.groups).map((g) => [g.id, []]));
  const groupOf = new Map();
  for (const n of list(inst?.nodes)) if (members.has(n.group)) { members.get(n.group).push(n.id); groupOf.set(n.id, n.group); }
  for (const d of derived) type.set(d.id, 'derived');
  return { order: [...drawn, ...derived.map((d) => d.id)], type, edges: new Map(list(inst?.edges).map((e) => [e.id, e])), members, groupOf, derived };
}

/**
 * @typedef {object} ViewState
 * @property {string[]} shown ids on stage, in drawing order
 * @property {string[]} focus ids emphasised (the rest recede)
 * @property {{ id: string, as: string }[]} marks
 * @property {Record<string, unknown>} set variable values named by the view
 * @property {null | 'run' | { path: string[] }} play
 * @property {'overview'|'component'|'mechanism'|'subject'} frame
 */

/**
 * Normal form of a View. Rules:
 *   reveal absent or "all": everything. A list: those ids, plus the members of a listed group, the
 *   two ends of a listed edge, and the group of any shown node. Unknown ids are dropped (the
 *   validator reports them; a plate never fails to draw because of one).
 *   focus, mark: kept in order, without duplicates, only for ids that exist.
 * @param {object} inst
 * @param {object} [view]
 * @param {ReturnType<typeof indexElements>} [index]
 * @returns {ViewState}
 */
export function normaliseView(inst, view = {}, index = indexElements(inst)) {
  const v = isObj(view) ? view : {};
  const drawable = (id) => index.type.has(id) && index.type.get(id) !== 'prop' && index.type.get(id) !== 'derived';
  const on = new Set();
  if (!Array.isArray(v.reveal)) index.order.forEach((id) => { if (drawable(id)) on.add(id); });
  else {
    for (const id of v.reveal) {
      if (!drawable(id)) continue;
      on.add(id);
      if (index.type.get(id) === 'group') index.members.get(id).forEach((m) => on.add(m));
      if (index.type.get(id) === 'edge') { const e = index.edges.get(id); if (index.type.has(e.from)) on.add(e.from); if (index.type.has(e.to)) on.add(e.to); }
    }
    for (const id of [...on]) if (index.groupOf.has(id)) on.add(index.groupOf.get(id));
  }
  for (const d of index.derived) if (d.needs.every((n) => on.has(n))) on.add(d.id);
  const seen = new Set();
  const once = (id) => index.type.has(id) && !seen.has(id) && Boolean(seen.add(id));
  const focus = list(v.focus).filter((id) => typeof id === 'string' && once(id));
  seen.clear();
  const marks = list(v.mark).filter((m) => isObj(m) && typeof m.as === 'string' && once(m.id)).map((m) => ({ id: m.id, as: m.as }));
  const path = isObj(v.play) ? list(v.play.path).filter((id) => index.type.get(id) === 'edge') : [];
  return {
    shown: index.order.filter((id) => on.has(id)),
    focus, marks,
    set: isObj(v.set) ? { ...v.set } : {},
    play: v.play === 'run' ? 'run' : path.length > 0 ? { path } : null,
    frame: FRAMES.includes(v.frame) ? v.frame : 'overview',
  };
}

const markKey = (m) => `${m.id}\u0000${m.as}`;

/**
 * What changes between two view states.
 * @param {ViewState} a
 * @param {ViewState} b
 * @returns {{ appear: string[], vanish: string[], focusChanged: boolean, markOn: { id: string, as: string }[], markOff: { id: string, as: string }[], setChanged: boolean, frameChanged: boolean }}
 */
export function diffView(a, b) {
  const [was, now] = [new Set(a.shown), new Set(b.shown)];
  const [had, has] = [new Set(a.marks.map(markKey)), new Set(b.marks.map(markKey))];
  return {
    appear: b.shown.filter((id) => !was.has(id)),
    vanish: a.shown.filter((id) => !now.has(id)),
    focusChanged: a.focus.join('\u0000') !== b.focus.join('\u0000'),
    markOn: b.marks.filter((m) => !had.has(markKey(m))),
    markOff: a.marks.filter((m) => !has.has(markKey(m))),
    setChanged: JSON.stringify(Object.entries(a.set).sort()) !== JSON.stringify(Object.entries(b.set).sort()),
    frameChanged: a.frame !== b.frame,
  };
}

/** @typedef {{ edge: string, from: string, to: string, fired: boolean, message: string, vars: Record<string, unknown> }} Hop */
/** @typedef {{ start: { at: string|null, vars: Record<string, unknown> }, hops: Hop[], end: { at: string|null, vars: Record<string, unknown> } }} PlayPlan */

function walkChart(inst, start, events) {
  const hops = [];
  let state = start;
  for (const ev of events) {
    const edge = list(inst.edges).find((e) => e.id === ev);
    const r = run(inst, state, ev);
    if (r.fired === null) {
      // the engine names the transition by its id; a reader knows it by its event and its condition
      const said = r.reason === 'guard' && edge?.guard ? `“${edge.label}” is blocked here: ${edge.guard} is false` : r.reason === 'ignored' && edge ? `“${edge.label}” does nothing here` : r.message;
      hops.push({ edge: ev, from: state.at, to: edge?.to ?? state.at, fired: false, reason: r.reason, message: said, vars: state.vars });
      break;
    }
    hops.push({ edge: r.fired, from: state.at, to: r.state.at, fired: true, message: '', vars: r.state.vars });
    state = r.state;
  }
  return { start, hops, end: state };
}

function chartPlan(inst, st) {
  const base = init(inst);
  const { state: named, ...values } = st.set;
  const withSet = { ...base.vars, ...values };
  const edges = new Map(list(inst.edges).map((e) => [e.id, e]));
  if (st.play === null) return { start: { at: named ?? null, vars: withSet }, hops: [], end: { at: named ?? null, vars: withSet } };
  if (st.play === 'run') {
    const hops = [];
    const seen = new Set();
    let state = { at: named ?? base.at, vars: withSet };
    const start = state;
    for (let i = 0; i < RUN_LIMIT; i += 1) {
      const key = JSON.stringify(state);
      if (seen.has(key)) break;
      seen.add(key);
      const next = run(inst, state, '').enabled[0]; // an unknown event fires nothing and reports what could
      if (!next) break;
      const r = run(inst, state, next.edge);
      if (r.fired === null) break;
      hops.push({ edge: r.fired, from: state.at, to: r.state.at, fired: true, message: '', vars: r.state.vars });
      state = r.state;
    }
    return { start, hops, end: state };
  }
  const at = named ?? edges.get(st.play.path[0])?.from ?? base.at;
  // `set` may describe where the path starts or where it ends. The path is played from the
  // values under which every hop is real; if neither works, it is played from `set` and stops
  // at the hop the engine refuses, with the engine's reason.
  const tries = [{ at, vars: withSet }, { at, vars: base.vars }].map((s) => walkChart(inst, s, st.play.path));
  return tries.find((p) => p.hops.length > 0 && p.hops.every((h) => h.fired)) ?? tries[0];
}

function processPlan(inst, st) {
  const edges = new Map(list(inst.edges).map((e) => [e.id, e]));
  const first = st.play === 'run' ? init(inst).at : edges.get(st.play.path[0])?.from ?? null;
  let state = { at: first, path: [] };
  const start = { at: first, vars: {} };
  const hops = [];
  const todo = st.play === 'run' ? null : st.play.path;
  const seen = new Set([first]);
  for (let i = 0; i < (todo ? todo.length : RUN_LIMIT); i += 1) {
    const id = todo ? todo[i] : list(inst.edges).find((e) => e.from === state.at)?.id;
    if (!id) break;
    const r = run(inst, state, id);
    if (r.fired === null) { hops.push({ edge: id, from: state.at, to: edges.get(id).to, fired: false, message: r.note?.message ?? '', vars: {} }); break; }
    hops.push({ edge: id, from: state.at, to: r.state.at, fired: true, message: '', vars: {} });
    state = r.state;
    if (!todo && seen.has(state.at)) break; // a loop has closed
    seen.add(state.at);
  }
  return { start, hops, end: { at: state.at, vars: {} } };
}

/**
 * What `play` does on this instrument, hop by hop. For a statechart and a process every hop is a
 * call to the engine's run(), so the motion on the plate is the real semantics: a transition whose
 * guard is false is not travelled, and the engine's message says why.
 * @param {object} inst
 * @param {ViewState} st
 * @param {string[]} [runOrder] for kinds without run semantics: the edges "run" visits, in order
 * @returns {PlayPlan}
 */
export function planPlay(inst, st, runOrder = []) {
  if (inst?.kind === 'statechart') return chartPlan(inst, st);
  const none = { start: { at: null, vars: {} }, hops: [], end: { at: null, vars: {} } };
  if (st.play === null) return none;
  if (inst?.kind === 'process') return processPlan(inst, st);
  const edges = new Map(list(inst?.edges).map((e) => [e.id, e]));
  const ids = (st.play === 'run' ? runOrder : st.play.path).filter((id) => edges.has(id));
  if (ids.length === 0) return none;
  const hops = ids.map((id) => ({ edge: id, from: edges.get(id).from, to: edges.get(id).to, fired: true, message: '', vars: {} }));
  return { start: { at: hops[0].from, vars: {} }, hops, end: { at: hops[hops.length - 1].to, vars: {} } };
}

/**
 * Lay a transition out in time: recede and remove first, then draw what is new one stroke after
 * another, then marks, then values, then the token's hops. Each phase ends on a cue, and the last
 * instant is the complete still of the new view.
 * @param {{ camera?: boolean, veil?: boolean, vanish?: string[], appear?: string[], traced?: string[], together?: string[], markOff?: string[], markOn?: string[], set?: boolean, hops?: number }} change
 *   together: ids of `appear` written on at once, with the last of the others
 * @returns {{ duration: number, cues: { t: number, name: string }[], tracks: { kind: string, id?: string, index?: number, from: number, to: number }[] }}
 */
export function schedule(change) {
  const tracks = [];
  const cues = [];
  let t = 0;
  const vanish = change.vanish ?? [];
  const markOff = change.markOff ?? [];
  if (change.camera || change.veil || vanish.length > 0 || markOff.length > 0) {
    if (change.camera) tracks.push({ kind: 'camera', from: t, to: t + TIMING.shift });
    if (change.veil) tracks.push({ kind: 'veil', from: t, to: t + TIMING.shift });
    vanish.forEach((id) => tracks.push({ kind: 'vanish', id, from: t, to: t + TIMING.shift }));
    markOff.forEach((id) => tracks.push({ kind: 'unmark', id, from: t, to: t + TIMING.shift }));
    t += TIMING.shift;
    cues.push({ t, name: 'shift' });
  }
  // what is drawn `together` (the strip of a scene's objects, an overlay still empty) takes no turn of its
  // own: it is written on with the last of the rest, so a chart with seven objects under it is not
  // built one picture at a time
  const together = new Set(change.together ?? []);
  const phase = (ids, kind, each, gapMax, span, name) => {
    if (ids.length === 0) return;
    const turns = ids.filter((id) => !together.has(id));
    const order = turns.length > 0 ? turns : ids;
    const gap = order.length > 1 ? Math.min(gapMax, (span - each) / (order.length - 1)) : 0;
    order.forEach((id, i) => tracks.push({ kind, id, from: t + i * gap, to: t + i * gap + each }));
    const last = t + (order.length - 1) * gap;
    if (order !== ids) ids.filter((id) => together.has(id)).forEach((id) => tracks.push({ kind, id, from: last, to: last + each }));
    t += each + (order.length - 1) * gap;
    cues.push({ t, name });
  };
  // a plotted curve is traced, not stamped: it takes the pen twice as long as a node does
  const traced = new Set(change.traced ?? []);
  const before = tracks.length;
  phase(change.appear ?? [], 'appear', TIMING.draw, TIMING.stagger, TIMING.drawSpan, 'drawn');
  if (traced.size > 0) {
    let end = t;
    for (const k of tracks.slice(before)) if (traced.has(k.id)) { k.to = k.from + TIMING.draw * TIMING.trace; end = Math.max(end, k.to); }
    if (end > t) { t = end; cues[cues.length - 1].t = t; }
  }
  phase(change.markOn ?? [], 'mark', TIMING.mark, TIMING.markStagger, 1.6, 'marked');
  if (change.set) { tracks.push({ kind: 'set', from: t, to: t + TIMING.set }); t += TIMING.set; cues.push({ t, name: 'set' }); }
  for (let i = 0; i < (change.hops ?? 0); i += 1) {
    tracks.push({ kind: 'hop', index: i, from: t, to: t + TIMING.hop });
    t += TIMING.hop;
    cues.push({ t, name: `hop-${i + 1}` });
    if (i < change.hops - 1) t += TIMING.rest;
  }
  const round = (n) => Math.round(n * 1000) / 1000;
  return { duration: round(t), cues: cues.map((c) => ({ t: round(c.t), name: c.name })), tracks: tracks.map((k) => ({ ...k, from: round(k.from), to: round(k.to) })) };
}
