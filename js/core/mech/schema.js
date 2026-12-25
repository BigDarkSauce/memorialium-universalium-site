/**
 * mu-mech/1: one mechanism as a net of things and processes (plan 3.1, note 27 section 5.1). Pure.
 *
 * This module checks shape only: the format, ids, references between parts, numbers and that every
 * expression parses. Meaning is checked by check.js (the eighteen rules).
 *
 * Ids are plain names (letters, digits, underscore) because they are read inside rate laws, where a dash
 * would be a minus. An amount is named "<token>.<place>", a firing count "fired.<process>".
 */

import { parse, ExprError } from '../util/expr.js';

export const FORMAT = 'mu-mech/1';
export const ID_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;
export const ENTITY_TYPES = Object.freeze(['machine', 'carrier', 'store', 'part', 'population', 'box']);
export const PROCESS_TYPES = Object.freeze([
  'transform', 'transport', 'transfer', 'bind', 'store', 'dissipate', 'transduce', 'sample', 'decide', 'event',
]);
export const PROCESS_KINDS = Object.freeze(['sequential', 'emergent']);
export const MEDIA = Object.freeze([
  'wire', 'pipe', 'membrane', 'shaft', 'mesh', 'belt', 'field', 'diffusion', 'signal', 'inference',
]);
export const GRANULARITY = Object.freeze(['discrete', 'continuous']);
const RESERVED = new Set(['fired', 't', 'true', 'false', 'pi', 'before', 'after', '__proto__', 'constructor', 'prototype']);

export const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const list = (v) => (Array.isArray(v) ? v : []);
export const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
export const fault = (code, id, message) => ({ code, id, message });
// No id may be a name every object inherits (toString, valueOf ...): ids are used as keys of plain objects.
export const isId = (id) => typeof id === 'string' && ID_PATTERN.test(id) && !RESERVED.has(id) && !(id in Object.prototype);

/** Every part that has an id, with the list it came from. */
export function partsOf(mech) {
  const groups = ['compartments', 'barriers', 'entities', 'quantities', 'tokens', 'connections', 'processes', 'observables', 'interventions'];
  return groups.flatMap((group) => list(mech[group]).map((item) => ({ group, item })));
}

/** Parse an expression, or say why not. @returns {{ ast?: object, error?: string }} */
export function tryParse(src) {
  if (typeof src !== 'string' || src.trim() === '') return { error: 'no expression' };
  try { return { ast: parse(src) }; } catch (e) {
    if (e instanceof ExprError) return { error: e.message };
    throw e;
  }
}

function idFaults(mech) {
  const out = [];
  const seen = new Set();
  if (!isId(mech.id)) out.push(fault('mech-id-bad', String(mech.id), `the mechanism's id "${String(mech.id)}" is not a plain name`));
  for (const { group, item } of partsOf(mech)) {
    if (!isObj(item) || !isId(item.id)) { out.push(fault('mech-id-bad', String(item?.id), `${group}: "${String(item?.id)}" is not a plain name`)); continue; }
    if (seen.has(item.id)) out.push(fault('mech-id-duplicate', item.id, `"${item.id}" is used twice`));
    seen.add(item.id);
  }
  for (const name of Object.keys(isObj(mech.params) ? mech.params : {})) {
    if (!isId(name)) out.push(fault('mech-id-bad', name, `parameter "${name}" is not a plain name`));
    else if (seen.has(name)) out.push(fault('mech-id-duplicate', name, `parameter "${name}" shares its name with a part`));
  }
  return out;
}

function refFaults(mech) {
  const ids = (group) => new Set(list(mech[group]).map((x) => x?.id));
  const places = new Set([...ids('compartments'), ...ids('entities')]);
  const sites = new Set([...places, ...ids('barriers')]);
  const tokens = ids('tokens');
  const quantities = ids('quantities');
  const out = [];
  const need = (set, id, owner, what) => { if (!set.has(id)) out.push(fault('mech-ref', owner, `"${owner}" names ${what} "${String(id)}", which does not exist`)); };
  for (const b of list(mech.barriers)) for (const c of list(b.between)) need(ids('compartments'), c, b.id, 'compartment');
  for (const e of list(mech.entities)) need(sites, e.at, e.id, 'place');
  for (const t of list(mech.tokens)) {
    for (const q of Object.keys(isObj(t.carries) ? t.carries : {})) need(quantities, q, t.id, 'quantity');
    for (const place of Object.keys(isObj(t.init) ? t.init : {})) need(places, place, t.id, 'place');
  }
  for (const c of list(mech.connections)) {
    need(places, c.from, c.id, 'place'); need(places, c.to, c.id, 'place');
    for (const t of list(c.carries)) need(tokens, t, c.id, 'token');
  }
  for (const p of list(mech.processes)) {
    if (p.at !== undefined) need(sites, p.at, p.id, 'site');
    for (const arc of list(p.consumes)) { need(tokens, arc.token, p.id, 'token'); need(places, arc.from, p.id, 'place'); }
    for (const arc of list(p.produces)) { need(tokens, arc.token, p.id, 'token'); need(places, arc.to, p.id, 'place'); }
    for (const arc of list(p.requires)) { need(tokens, arc.token, p.id, 'token'); need(places, arc.at, p.id, 'place'); }
  }
  return out;
}

function numberFaults(mech) {
  const out = [];
  const bad = (id, what) => out.push(fault('mech-number', id, `"${id}": ${what}`));
  for (const t of list(mech.tokens)) {
    if (!GRANULARITY.includes(t.granularity)) bad(t.id, 'granularity must be discrete or continuous');
    for (const v of Object.values(isObj(t.carries) ? t.carries : {})) if (!isNum(v)) bad(t.id, 'carried amounts must be numbers');
    for (const v of Object.values(isObj(t.init) ? t.init : {})) if (!isNum(v) || v < 0) bad(t.id, 'starting amounts must be numbers from 0 up');
  }
  for (const p of list(mech.processes)) {
    for (const arc of [...list(p.consumes), ...list(p.produces), ...list(p.requires)]) {
      if (!isNum(arc.n) || arc.n <= 0) bad(p.id, 'an arc needs a count above 0');
    }
  }
  for (const [name, spec] of Object.entries(isObj(mech.params) ? mech.params : {})) {
    if (!isObj(spec) || !isNum(spec.value)) { bad(name, 'a parameter needs a numeric value'); continue; }
    if (spec.range === undefined) continue;
    const [lo, hi] = list(spec.range);
    if (list(spec.range).length !== 2 || !isNum(lo) || !isNum(hi) || lo >= hi) bad(name, 'a range needs two numbers, low then high');
    else if (spec.value < lo || spec.value > hi) bad(name, 'the declared value lies outside its own range');
  }
  for (const i of list(mech.interventions)) {
    const [lo, hi] = list(i.range);
    if (!isNum(lo) || !isNum(hi) || lo >= hi) bad(i.id, 'a range needs two numbers, low then high');
  }
  return out;
}

function exprFaults(mech) {
  const out = [];
  const check = (id, src) => { const r = tryParse(src); if (r.error) out.push(fault('mech-expr', id, `"${id}": ${r.error}`)); };
  for (const p of list(mech.processes)) check(p.id, p.rate?.expr);
  for (const o of list(mech.observables)) check(o.id, o.expr);
  for (const pr of list(mech.predictions)) for (const c of list(pr.choices)) check(String(pr.id), c.when);
  return out;
}

/** One arc per token and place on each side of a process: two would let it take more than is there. */
function arcFaults(mech) {
  const out = [];
  for (const p of list(mech.processes)) {
    for (const [arcs, end] of [[p.consumes, 'from'], [p.produces, 'to'], [p.requires, 'at']]) {
      const seen = new Set();
      for (const arc of list(arcs)) {
        const key = `${arc?.token}@${arc?.[end]}`;
        if (seen.has(key)) out.push(fault('mech-arc-duplicate', p.id, `"${p.id}" names "${arc.token}" at "${arc[end]}" twice; give one arc its whole count`));
        seen.add(key);
      }
    }
  }
  return out;
}

function mixFaults(mech) {
  const grain = new Map(list(mech.tokens).map((t) => [t.id, t.granularity]));
  return list(mech.processes).flatMap((p) => {
    const kinds = new Set([...list(p.consumes), ...list(p.produces)].map((arc) => grain.get(arc.token)));
    return kinds.size > 1 ? [fault('mech-granularity-mixed', p.id, `"${p.id}" mixes counted tokens with continuous levels`)] : [];
  });
}

/**
 * @param {unknown} mech
 * @returns {{ code: string, id: string, message: string }[]} empty when the shape is sound
 */
export function validateMech(mech) {
  if (!isObj(mech) || mech.format !== FORMAT) return [fault('mech-format', '', `not a ${FORMAT} mechanism`)];
  for (const key of ['compartments', 'tokens', 'processes']) {
    if (!Array.isArray(mech[key])) return [fault('mech-format', key, `${FORMAT} needs a list of ${key}`)];
  }
  const ids = idFaults(mech);
  if (ids.length) return ids;
  return [...refFaults(mech), ...numberFaults(mech), ...exprFaults(mech), ...arcFaults(mech), ...mixFaults(mech)];
}
