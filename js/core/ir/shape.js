// Generic walker: checks a value against a schema descriptor (see schema.js) and reports faults.
// A fault is plain data: { path, code, message, fixable, fix? }. `fix`, when present, is one
// deterministic edit { op: 'set' | 'delete', at: [segments], value? } that fix.js can apply.

import { readingWords } from '../util/text.js';

const ID = /^[\p{L}\p{N}_][\p{L}\p{N}_.:-]{0,63}$/u;

/** @typedef {{ op: 'set'|'delete', at: (string|number)[], value?: unknown }} Fix */
/** @typedef {{ path: string, code: string, message: string, fixable: boolean, fix?: Fix }} Fault */

/** Path text for a list of segments: ["steps", 2, "say"] -> "steps[2].say". */
export function pathText(at) {
  return at.reduce((acc, seg) => (typeof seg === 'number' ? `${acc}[${seg}]` : acc === '' ? seg : `${acc}.${seg}`), '');
}

/**
 * Build a fault.
 * @param {(string|number)[]} at
 * @param {string} code
 * @param {string} message
 * @param {Fix} [fix]
 * @returns {Fault}
 */
export function faultAt(at, code, message, fix) {
  return fix ? { path: pathText(at), code, message, fixable: true, fix } : { path: pathText(at), code, message, fixable: false };
}

export const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Count words the way a reader would: runs of non-space characters, and for text written without
 * spaces (Chinese, Japanese) a fraction of a word per character (see readingWords).
 */
export const wordCount = (text) => readingWords(text);

const kindName = (v) => (v === null ? 'null' : Array.isArray(v) ? 'a list' : typeof v === 'object' ? 'an object' : typeof v === 'string' ? 'text' : `a ${typeof v}`);

function checkString(value, d, at, faults) {
  if (typeof value !== 'string') { faults.push(faultAt(at, 'type', `Expected text, got ${kindName(value)}`)); return; }
  if (value.trim() === '') { faults.push(faultAt(at, 'empty', 'Must not be empty')); return; }
  if (d.words && wordCount(value) > d.words) faults.push(faultAt(at, 'limit', `${wordCount(value)} words; the limit is ${d.words}`));
  if (d.chars && value.length > d.chars) faults.push(faultAt(at, 'limit', `${value.length} characters; the limit is ${d.chars}`));
}

function checkNumber(value, d, at, faults) {
  if (typeof value !== 'number' || !Number.isFinite(value)) { faults.push(faultAt(at, 'type', `Expected a number, got ${kindName(value)}`)); return; }
  if (d.t === 'integer' && !Number.isInteger(value)) { faults.push(faultAt(at, 'type', `Expected a whole number, got ${value}`)); return; }
  if (d.min !== undefined && value < d.min) faults.push(faultAt(at, 'limit', `${value} is below the minimum ${d.min}`));
  if (d.max !== undefined && value > d.max) faults.push(faultAt(at, 'limit', `${value} is above the maximum ${d.max}`));
}

function checkArray(value, d, at, faults) {
  if (!Array.isArray(value)) { faults.push(faultAt(at, 'type', `Expected a list, got ${kindName(value)}`)); return; }
  if (d.min !== undefined && value.length < d.min) faults.push(faultAt(at, value.length === 0 ? 'empty' : 'limit', `Has ${value.length} item${value.length === 1 ? '' : 's'}; at least ${d.min} needed`));
  if (d.max !== undefined && value.length > d.max) faults.push(faultAt(at, 'limit', `Has ${value.length} items; at most ${d.max} allowed`));
  value.forEach((item, i) => checkShape(item, d.item, [...at, i], faults));
}

function checkObject(value, d, at, faults) {
  if (!isPlainObject(value)) { faults.push(faultAt(at, 'type', `Expected an object, got ${kindName(value)}`)); return; }
  for (const [name, field] of Object.entries(d.fields)) {
    const present = Object.hasOwn(value, name) && value[name] !== undefined && value[name] !== null;
    if (present) { checkShape(value[name], field, [...at, name], faults); continue; }
    if (!field.req) continue;
    // a required list that may be empty has an obvious repair; nothing else is invented
    const fill = field.t === 'array' && !field.min ? [] : field.t === 'const' ? field.value : undefined;
    faults.push(faultAt([...at, name], 'required', `Required field "${name}" is missing`, fill === undefined ? undefined : { op: 'set', at: [...at, name], value: fill }));
  }
  for (const name of Object.keys(value)) {
    if (!Object.hasOwn(d.fields, name)) faults.push(faultAt([...at, name], 'field-unknown', `Unknown field "${name}"; known fields: ${Object.keys(d.fields).join(', ')}`, { op: 'delete', at: [...at, name] }));
  }
}

function checkOneOf(value, d, at, faults) {
  const tries = d.options.map((option) => { const f = []; checkShape(value, option, at, f); return f; });
  if (tries.some((f) => f.length === 0)) return;
  // report against the option of the same basic kind, so the message is about the real mistake
  const sameKind = d.options.findIndex((o) => (o.t === 'array') === Array.isArray(value) && (o.t === 'object') === isPlainObject(value) && (o.t === 'const') === (typeof value !== 'object'));
  faults.push(...(sameKind >= 0 ? tries[sameKind] : [faultAt(at, 'type', `Expected ${d.options.map((o) => (o.t === 'const' ? JSON.stringify(o.value) : o.t === 'array' ? 'a list' : 'an object')).join(' or ')}, got ${kindName(value)}`)]));
}

/**
 * Check `value` against descriptor `d`, appending faults.
 * @param {unknown} value
 * @param {object} d descriptor from schema.js
 * @param {(string|number)[]} at path segments of `value`
 * @param {Fault[]} faults
 */
export function checkShape(value, d, at, faults) {
  switch (d.t) {
    case 'string': checkString(value, d, at, faults); return;
    case 'expr':
      if ((typeof value === 'number' && Number.isFinite(value)) || typeof value === 'boolean') return; // a constant
      if (typeof value !== 'string' || value.trim() === '') faults.push(faultAt(at, 'type', `Expected an expression as text, got ${typeof value === 'string' ? 'empty text' : kindName(value)}`));
      return;
    case 'id':
      if (typeof value !== 'string' || !ID.test(value)) faults.push(faultAt(at, 'id-format', `An id is 1-64 letters, digits, "_", ".", ":" or "-"; got ${JSON.stringify(value)}`));
      return;
    case 'ref':
      if (typeof value !== 'string' || value === '') faults.push(faultAt(at, 'type', `Expected the id of a ${d.to}, got ${kindName(value)}`));
      return;
    case 'number': case 'integer': checkNumber(value, d, at, faults); return;
    case 'boolean':
      if (typeof value !== 'boolean') faults.push(faultAt(at, 'type', `Expected true or false, got ${kindName(value)}`));
      return;
    case 'enum':
      if (!d.values.includes(value)) faults.push(faultAt(at, 'enum', `${JSON.stringify(value)} is not one of ${d.values.join(', ')}`));
      return;
    case 'const':
      if (value !== d.value) faults.push(faultAt(at, 'const', `Must be ${JSON.stringify(d.value)}, got ${JSON.stringify(value)}`, typeof d.value === 'string' && d.value.includes('/') ? { op: 'set', at, value: d.value } : undefined));
      return;
    case 'tuple':
      if (!Array.isArray(value) || value.length !== d.n || !value.every((x) => (d.of === 'id' ? typeof x === 'string' && x !== '' : typeof x === 'number' && Number.isFinite(x)))) faults.push(faultAt(at, 'type', `Expected ${d.n} ${d.of === 'id' ? 'ids' : 'numbers'}, got ${JSON.stringify(value)}`));
      return;
    case 'array': checkArray(value, d, at, faults); return;
    case 'object': checkObject(value, d, at, faults); return;
    case 'map':
      if (!isPlainObject(value)) { faults.push(faultAt(at, 'type', `Expected an object of named entries, got ${kindName(value)}`)); return; }
      for (const [name, entry] of Object.entries(value)) checkShape(entry, d.value, [...at, name], faults);
      return;
    case 'oneOf': checkOneOf(value, d, at, faults); return;
    default: // 'any'
  }
}
