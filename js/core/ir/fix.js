// Deterministic repairs. A fixable fault carries one edit, { op: 'set' | 'delete', at, value? },
// that needs no judgement: drop an id that points at nothing, restore a quote to the document's
// own characters, strip a link from prose, fill a required empty list, give a numeric option the
// value it writes. A numeric question that came without ask.computed is given it only where the
// instrument leaves no choice (computed.js: one reading, whose value at the step's view is the
// option marked right and no other); a contradicted answer is never repaired into place.
// applyFixes performs the edits on a copy; fixLesson repeats validate-and-fix until nothing
// fixable is left.

import { validateLesson } from './validate.js';

const MAX_ROUNDS = 4;

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

function parentOf(root, at) {
  let cur = root;
  for (let i = 0; i < at.length - 1; i += 1) {
    if (cur === null || typeof cur !== 'object' || !Object.hasOwn(cur, at[i])) return null;
    cur = cur[at[i]];
  }
  return cur !== null && typeof cur === 'object' ? cur : null;
}

/** Order deletions so that removing one list item never shifts another that is still to go. */
function later(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    if (a[i] === b[i]) continue;
    if (typeof a[i] === 'number' && typeof b[i] === 'number') return b[i] - a[i];
    return String(a[i]) < String(b[i]) ? -1 : 1;
  }
  return b.length - a.length;
}

/**
 * Apply the edits carried by fixable faults. The input is not modified.
 * @template T
 * @param {T} document a lesson (or course)
 * @param {{ fixable?: boolean, fix?: import('./shape.js').Fix, path: string, code: string }[]} faults
 * @returns {{ document: T, applied: { path: string, code: string, op: string }[] }}
 */
export function applyFixes(document, faults) {
  const next = clone(document);
  const applied = [];
  const unsafe = (seg) => seg === '__proto__' || seg === 'constructor' || seg === 'prototype';
  const usable = faults.filter((f) => f.fixable && f.fix && Array.isArray(f.fix.at) && f.fix.at.length > 0 && !f.fix.at.some(unsafe));
  const sets = usable.filter((f) => f.fix.op === 'set');
  const deletes = usable.filter((f) => f.fix.op === 'delete').sort((a, b) => later(a.fix.at, b.fix.at));
  const done = new Set();
  for (const f of [...sets, ...deletes]) {
    const { at, op } = f.fix;
    const key = `${op}:${JSON.stringify(at)}`;
    if (done.has(key)) continue;
    const parent = parentOf(next, at);
    const last = at[at.length - 1];
    if (parent === null) continue;
    if (op === 'set') parent[last] = clone(f.fix.value);
    else if (Array.isArray(parent)) { if (typeof last !== 'number' || last >= parent.length) continue; parent.splice(last, 1); }
    else if (Object.hasOwn(parent, last)) delete parent[last];
    else continue;
    done.add(key);
    applied.push({ path: f.path, code: f.code, op });
  }
  return { document: next, applied };
}

/**
 * Validate, apply every deterministic fix, and validate again until stable.
 * @param {object} lesson
 * @param {Parameters<typeof validateLesson>[1]} [ctx]
 * @returns {{ lesson: object, applied: { path: string, code: string, op: string }[], ok: boolean, faults: import('./shape.js').Fault[] }}
 *   `faults` are what remains: these need the author (or one repair call to the model)
 */
export function fixLesson(lesson, ctx = {}) {
  let current = lesson;
  const applied = [];
  let result = validateLesson(current, ctx);
  for (let round = 0; round < MAX_ROUNDS && result.faults.some((f) => f.fixable); round += 1) {
    const step = applyFixes(current, result.faults);
    if (step.applied.length === 0) break;
    current = step.document;
    applied.push(...step.applied);
    result = validateLesson(current, ctx);
  }
  return { lesson: current, applied, ok: result.ok, faults: result.faults };
}
