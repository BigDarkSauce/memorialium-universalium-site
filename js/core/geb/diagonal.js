/**
 * The diagonal argument and the outline of a proof that uses it (GEB lessons 8 and 9). Pure: no DOM, no clock.
 *
 * A table is a list of rows of 0 and 1, each at least as long as there are rows. Its diagonal is the n-th digit of the
 * n-th row; the flipped diagonal swaps each of those digits, so it differs from row n at column n at the latest and is
 * no row of the table. Rows and columns are counted from 1 where a learner sees them (firstDifference, firstDifferences).
 *
 *   checkTable(rows) -> messages          diagonalOf(rows), flipped(rows) -> digits
 *   firstDifference(a, b) -> first column (from 1) where they differ, 0 if none
 *   firstDifferences(rows) -> for each row, the first column where the flipped diagonal differs from it
 *   inTable(rows, row) -> whether the row (cut to the table's width) is one of the rows
 *
 * A proof outline is a list of steps { id, needs: [ids] }, each listed after what it needs.
 *   checkOutline(steps) -> messages    closure(steps) -> Map id -> Set of everything it rests on
 *   countOrders(steps, ids) -> how many orders of these ids respect the dependencies (through steps left out too)
 *   orderOf(steps, ids) -> that order when it is the only one, else null
 */

const list = (v) => (Array.isArray(v) ? v : []);
const BIT = (d) => d === 0 || d === 1;

export function checkTable(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return ['a table has two rows or more'];
  const out = [];
  rows.forEach((r, i) => {
    if (!Array.isArray(r) || r.length < rows.length) out.push(`row ${i + 1} is shorter than the table is tall`);
    else if (!r.every(BIT)) out.push(`row ${i + 1} holds digits other than 0 and 1`);
  });
  return out;
}

export const diagonalOf = (rows) => rows.map((r, i) => r[i]);
export const flipped = (rows) => diagonalOf(rows).map((d) => 1 - d);

export function firstDifference(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) if (a[i] !== b[i]) return i + 1;
  return 0;
}

export function firstDifferences(rows) {
  const s = flipped(rows);
  return rows.map((r) => firstDifference(s, r.slice(0, s.length)));
}

export function inTable(rows, row) {
  return rows.some((r) => firstDifference(row, r.slice(0, row.length)) === 0);
}

// --- proof outlines ------------------------------------------------------------------------------------------------
export function checkOutline(steps) {
  if (!Array.isArray(steps) || steps.length < 2) return ['an outline has two steps or more'];
  const out = []; const seen = new Set();
  steps.forEach((s, i) => {
    if (typeof s?.id !== 'string' || !s.id || seen.has(s.id)) { out.push(`step ${i + 1} has no id of its own`); return; }
    for (const need of list(s.needs)) {
      if (!steps.some((x) => x?.id === need)) out.push(`step "${s.id}" needs "${String(need)}", which is no step`);
      else if (!seen.has(need)) out.push(`step "${s.id}" is listed before "${need}", which it needs`);
    }
    seen.add(s.id);
  });
  return out;
}

/** Everything each step rests on, directly or through other steps. */
export function closure(steps) {
  const out = new Map();
  for (const s of steps) {
    const all = new Set();
    for (const need of list(s.needs)) { all.add(need); for (const x of out.get(need) ?? []) all.add(x); }
    out.set(s.id, all);
  }
  return out;
}

const CAP = 1000;

function orders(steps, ids, limit) {
  const before = closure(steps);
  const found = [];
  const walk = (path, rest) => {
    if (found.length >= limit) return;
    if (!rest.length) { found.push(path); return; }
    rest.forEach((id, i) => {
      const others = rest.filter((_, j) => j !== i);
      if (!others.some((o) => before.get(id)?.has(o))) walk([...path, id], others);
    });
  };
  if (ids.every((id) => before.has(id)) && new Set(ids).size === ids.length) walk([], ids);
  return found;
}

export const countOrders = (steps, ids) => orders(steps, ids, CAP).length;

export function orderOf(steps, ids) {
  const found = orders(steps, ids, 2);
  return found.length === 1 ? found[0] : null;
}
