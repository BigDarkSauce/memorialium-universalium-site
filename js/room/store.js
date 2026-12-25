/**
 * What the room keeps between visits (master prompt 10.4, 14.3). Pure.
 *
 * The reasoning core's state, plus what belongs to the room alone: the question bar's scroll, model
 * parameters the learner changed (only inside their declared ranges), and named branches. Reading is
 * tolerant: whatever does not fit is dropped and nothing throws.
 */

import { restore, serialise, initState } from '../core/reason/index.js';

export const STORE_VERSION = 1;
const MAX_BRANCHES = 12;
const NAME_LIMIT = 40;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Parameters the learner may change: those with a declared range. */
export function editableParams(lesson) {
  return Object.entries(isObj(lesson.mech?.params) ? lesson.mech.params : {})
    .filter(([, p]) => Array.isArray(p.range) && p.range.length === 2 && p.range.every(isNum) && p.range[0] < p.range[1])
    .map(([id, p]) => ({ id, value: p.value, min: p.range[0], max: p.range[1], unit: p.unit ?? '', note: p.note ?? '', provenance: p.provenance ?? '' }));
}

function cleanParams(lesson, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const p of editableParams(lesson)) {
    if (Object.hasOwn(raw, p.id) && isNum(raw[p.id]) && raw[p.id] >= p.min && raw[p.id] <= p.max) out[p.id] = raw[p.id];
  }
  return out;
}

function cleanScroll(lesson, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  if (isNum(raw.bar) && raw.bar >= 0) out.bar = raw.bar;
  for (const q of list(lesson.reason?.questions)) if (isNum(raw[q.id]) && raw[q.id] >= 0) out[q.id] = raw[q.id];
  return out;
}

const cleanName = (name) => (typeof name === 'string' ? name.trim().slice(0, NAME_LIMIT) : '');

function cleanBranches(lesson, raw) {
  const out = [];
  for (const b of list(raw)) {
    const name = cleanName(b?.name);
    if (!name || !isObj(b.core) || out.some((x) => x.name === name)) continue;
    out.push({ name, core: serialise(restore(lesson.reason, b.core)), free: cleanFree(lesson, b.free) });
    if (out.length >= MAX_BRANCHES) break;
  }
  return out;
}

const WHY_LIMIT = 600;
/** The learner's free "why" texts, by node of this lesson: kept, never scored. */
function cleanWhy(lesson, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const n of list(lesson.reason?.nodes)) if (typeof raw[n.id] === 'string' && raw[n.id]) out[n.id] = raw[n.id].slice(0, WHY_LIMIT);
  return out;
}

/**
 * What the learner set on the picture itself, by the node that frees it (a sample size at the node whose
 * slider it is): only numbers, only names that node declares in `free`. The pattern checks the range.
 */
function cleanFree(lesson, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const n of list(lesson.reason?.nodes)) {
    const names = list(n.free).filter((x) => typeof x === 'string');
    if (!names.length || !isObj(raw[n.id])) continue;
    const kept = Object.fromEntries(names.filter((k) => Object.hasOwn(raw[n.id], k) && isNum(raw[n.id][k])).map((k) => [k, raw[n.id][k]]));
    if (Object.keys(kept).length) out[n.id] = kept;
  }
  return out;
}

/** @returns {Record<string, number>} the learner's own values at a node (a copy; empty when none) */
export const freeAt = (extra, node) => (node && isObj(extra?.free?.[node]) ? { ...extra.free[node] } : {});

/**
 * The values the run takes at a node: for any pattern, the lesson's own params with the learner's dragged values
 * at that node over them; a self-held run (the sampling lesson's) takes the node's dragged values only.
 * @returns {Record<string, number>} a fresh record
 */
export function paramsFor(extra, node, selfHeld) {
  const free = freeAt(extra, node);
  return selfHeld ? free : { ...(isObj(extra?.params) ? extra.params : {}), ...free };
}

/** The extra with the learner's values at a node replaced by `values` (an empty record forgets them). */
export function withFree(extra, node, values) {
  const free = { ...(extra.free ?? {}) };
  if (isObj(values) && Object.keys(values).length) free[node] = { ...values }; else delete free[node];
  return { ...extra, free };
}

/** The extra without the learner's values at one node: what a value the model cannot show costs, and no more. */
export const dropFree = (extra, node) => withFree(extra, node, {});

const MAX_HINT_STEPS = 5;
function cleanHints(lesson, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const n of list(lesson.reason?.nodes)) {
    if (Object.hasOwn(raw, n.id) && Number.isInteger(raw[n.id]) && raw[n.id] > 0) out[n.id] = Math.min(MAX_HINT_STEPS, raw[n.id]);
  }
  return out;
}
/** Steps of the hint ladder the learner has taken at a node (0 when none). */
export const hintsAt = (extra, node) => (node && Number.isInteger(extra?.hints?.[node]) ? Math.min(MAX_HINT_STEPS, Math.max(0, extra.hints[node])) : 0);
/** The extra with the steps taken at a node set to the larger of what is kept and `used`. */
export function withHints(extra, node, used) {
  const n = Math.min(MAX_HINT_STEPS, Math.max(hintsAt(extra, node), Number.isInteger(used) ? used : 0));
  return n > 0 ? { ...extra, hints: { ...(extra.hints ?? {}), [node]: n } } : extra;
}

const copyFree = (free) => Object.fromEntries(Object.entries(free ?? {}).map(([k, v]) => [k, { ...v }]));

export const freshExtra = () => ({ scroll: {}, params: {}, branches: [], why: {}, free: {}, hints: {} });

const MAX_EVENTS = 500;
/** The core's state with only its latest events: the log is a record of what was done, not the state itself. */
const trimmed = (core) => (Array.isArray(core?.events) && core.events.length > MAX_EVENTS ? { ...core, events: core.events.slice(-MAX_EVENTS) } : core);

/** @returns plain data to store; the event log, here and in every kept branch, is cut to its latest 500 entries */
export function pack(state, extra) {
  return {
    v: STORE_VERSION, core: trimmed(serialise(state)),
    extra: {
      scroll: { ...extra.scroll }, params: { ...extra.params }, why: { ...(extra.why ?? {}) }, free: copyFree(extra.free), hints: { ...(extra.hints ?? {}) },
      branches: extra.branches.map((b) => ({ ...b, core: trimmed(b.core), free: copyFree(b.free) })),
    },
  };
}

/**
 * @param {object} lesson
 * @param {unknown} raw whatever was stored
 * @returns {{ state: object, extra: { scroll: object, params: object, branches: { name: string, core: object }[] } }}
 */
export function unpack(lesson, raw) {
  if (!isObj(raw) || raw.v !== STORE_VERSION || !isObj(raw.core)) return { state: initState(lesson.reason), extra: freshExtra() };
  const ex = isObj(raw.extra) ? raw.extra : {};
  return {
    state: restore(lesson.reason, raw.core),
    extra: { scroll: cleanScroll(lesson, ex.scroll), params: cleanParams(lesson, ex.params), branches: cleanBranches(lesson, ex.branches), why: cleanWhy(lesson, ex.why), free: cleanFree(lesson, ex.free), hints: cleanHints(lesson, ex.hints) },
  };
}

/** Keep the present state under a name. A used name is replaced; a blank one is refused (the input comes back). */
export function saveBranch(extra, name, state) {
  const clean = cleanName(name);
  if (!clean) return extra;
  const others = extra.branches.filter((b) => b.name !== clean).slice(-(MAX_BRANCHES - 1));
  return { ...extra, branches: [...others, { name: clean, core: serialise(state), free: copyFree(extra.free) }] };
}

/** The learner's own values as they stood when the branch was kept (empty for an unknown branch). */
export function branchFree(lesson, extra, name) {
  const found = extra.branches.find((b) => b.name === name);
  return found ? cleanFree(lesson, found.free) : {};
}

/** @returns the state kept under that name, rebuilt against the lesson, or null */
export function openBranch(lesson, extra, name) {
  const found = extra.branches.find((b) => b.name === name);
  return found ? restore(lesson.reason, found.core) : null;
}
