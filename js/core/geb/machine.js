/**
 * A tiny Turing machine and the halting table (GEB lesson 9). Pure: no DOM, no clock.
 *
 * A machine: { start, halt, rules: [[state, read, write, move, next], ...] } over the symbols 0 and 1 (0 is blank),
 * move 'L' or 'R'. It stops in the halt state or when no rule fits; it is cut off at the step limit otherwise.
 *
 *   checkMachine(m) -> messages
 *   run(m, { tape, head, limit }) -> { halted, steps, frames: [{ state, head, low, cells }] }   one frame per step
 *   cellsOf(frame, from, to) -> the symbols on squares from..to       ones(frame) -> how many 1 are on the tape
 *
 * The halting table: row i holds what a would-be decider says about program i on each input (1 halts, 0 runs forever).
 *   contrary(table) -> what the contrary program does on each input i: the opposite of the decider's word on (i, i)
 *   decidesItself(table) -> whether the contrary program's row is in the table (it never is)
 */
import { flipped, inTable } from './diagonal.js';

const MOVES = Object.freeze({ L: -1, R: 1 });
const SYMBOL = (d) => d === 0 || d === 1;
const key = (state, sym) => `${state}|${sym}`;

export function checkMachine(m) {
  if (!m || typeof m.start !== 'string' || typeof m.halt !== 'string' || !Array.isArray(m.rules) || !m.rules.length) return ['a machine has a start state, a halt state and rules'];
  const out = []; const seen = new Set();
  const states = new Set([m.start, ...m.rules.map((r) => r?.[0])]);
  m.rules.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 5) { out.push(`rule ${i + 1} is [state, read, write, move, next]`); return; }
    const [st, read, write, move, next] = r;
    if (!SYMBOL(read) || !SYMBOL(write)) out.push(`rule ${i + 1} reads and writes only 0 and 1`);
    if (!Object.hasOwn(MOVES, move)) out.push(`rule ${i + 1} moves L or R`);
    if (next !== m.halt && !states.has(next)) out.push(`rule ${i + 1} goes to "${String(next)}", a state with no rules`);
    if (st === m.halt) out.push(`rule ${i + 1} starts from the halt state`);
    if (seen.has(key(st, read))) out.push(`two rules for state ${st} reading ${read}`);
    seen.add(key(st, read));
  });
  return out;
}

function frameOf(state, head, tape) {
  const pos = [...tape.keys(), head];
  const low = Math.min(...pos); const high = Math.max(...pos);
  return Object.freeze({ state, head, low, cells: Object.freeze(Array.from({ length: high - low + 1 }, (_, i) => tape.get(low + i) ?? 0)) });
}

export function run(m, { tape = [], head = 0, limit = 100 } = {}) {
  const rules = new Map(m.rules.map(([st, read, ...rest]) => [key(st, read), rest]));
  const cells = new Map(tape.map((d, i) => [i, d]));
  let state = m.start; let at = head; let steps = 0;
  const frames = [frameOf(state, at, cells)];
  while (state !== m.halt && steps < limit) {
    const rule = rules.get(key(state, cells.get(at) ?? 0));
    if (!rule) return { halted: true, steps, frames };
    const [write, move, next] = rule;
    cells.set(at, write); at += MOVES[move]; state = next; steps += 1;
    frames.push(frameOf(state, at, cells));
  }
  return { halted: state === m.halt, steps, frames };
}

export const cellsOf = (frame, from, to) => Array.from({ length: to - from + 1 }, (_, i) => frame.cells[from + i - frame.low] ?? 0);
export const ones = (frame) => frame.cells.filter((d) => d === 1).length;

export const contrary = (table) => flipped(table);
export const decidesItself = (table) => inTable(table, contrary(table));
