/**
 * An elementary cellular automaton and a detector of its patterns at a higher level (GEB lesson 10). Pure.
 *
 * A run: { rule (0 to 255), width, start: [live cells, counted from 0], steps }. Each new cell is read from the rule's
 * bits by the cell and its two neighbours (111 is bit 7, 000 is bit 0); cells beyond the edge are dead.
 *
 *   checkRun(run) -> messages      next(rule, l, c, r) -> 0 | 1      stepRow(row, rule) -> row
 *   run(run) -> rows (steps + 1 of them)                             live(row) -> how many cells are alive
 *   copies(rows, h, seed) -> [[t, x], ...] every place where the first h rows around the seed column turn up again,
 *                            exactly (live and dead cells alike); x is the copy's left column
 *   unitLive(rows, h, seed) -> live cells in one such copy
 */

export function checkRun(r) {
  const out = [];
  if (!(Number.isInteger(r?.rule) && r.rule >= 0 && r.rule <= 255)) out.push('a rule is a whole number from 0 to 255');
  if (!(Number.isInteger(r?.width) && r.width >= 3 && r.width <= 64)) out.push('the width is a whole number from 3 to 64');
  if (!(Number.isInteger(r?.steps) && r.steps >= 1 && r.steps <= 40)) out.push('the steps are a whole number from 1 to 40');
  if (!Array.isArray(r?.start) || !r.start.length || !r.start.every((x) => Number.isInteger(x) && x >= 0 && x < r.width)) out.push('the start names live cells inside the row');
  return out;
}

export const next = (rule, l, c, r) => (rule >> ((l << 2) | (c << 1) | r)) & 1;

export const stepRow = (row, rule) => row.map((c, i) => next(rule, row[i - 1] ?? 0, c, row[i + 1] ?? 0));

export function run({ rule, width, start, steps }) {
  const first = Array.from({ length: width }, (_, i) => (start.includes(i) ? 1 : 0));
  const rows = [first];
  for (let t = 0; t < steps; t += 1) rows.push(stepRow(rows[t], rule));
  return rows;
}

export const live = (row) => row.filter((c) => c === 1).length;

function windowAt(rows, t, x, h) {
  return rows.slice(t, t + h).map((r) => r.slice(x, x + 2 * h - 1));
}

export function copies(rows, h, seed) {
  const width = rows[0].length; const w = 2 * h - 1; const x0 = seed - h + 1;
  if (h < 1 || h > rows.length || x0 < 0 || x0 + w > width) return [];
  const unit = JSON.stringify(windowAt(rows, 0, x0, h));
  const out = [];
  for (let t = 0; t + h <= rows.length; t += 1) for (let x = 0; x + w <= width; x += 1) if (JSON.stringify(windowAt(rows, t, x, h)) === unit) out.push([t, x]);
  return out;
}

export function unitLive(rows, h, seed) {
  return windowAt(rows, 0, seed - h + 1, h).reduce((n, r) => n + live(r), 0);
}
