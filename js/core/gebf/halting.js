/**
 * The halting problem and the shape of the undecidable (GEB foundations, station gf16; read by gf17 and lesson u16).
 * Pure: no DOM, no clock, no randomness. Reuses geb/diagonal.js (the flipped diagonal), geb/logic.js (truth tables) and
 * the machines of turing.js.
 *
 * A program here is { name, run(input, budget) -> { halted, steps } }: it is run for at most `budget` steps on an input
 * that may be a number or another program (programs take codes as inputs). Its behaviour past the budget is known only
 * where it is known by construction: the toys below, and the loop branch of a diagonal program.
 *   program(name, steps) -> a toy whose run on x takes steps(x) steps (Infinity: it never halts)
 *   fromMachine(table, name, tapeOf) -> a program that runs a turing.js table on tapeOf(input)
 *   TOYS -> six programs: halt at once; loop forever; halt iff x even; halt iff x >= 2; halt iff x = 0; halt iff x odd
 *   table(programs, inputs, limit) -> rows of 1 (halts within limit) and 0
 *   diagonalRow(rows) -> { diagonal, D, differs, inTable }
 * A decider is { name, cost, decide(program, input) -> 1 | 0 }: it always answers, after simulating `cost` steps at most.
 *   diagonalProgram(decider) -> D: on input p, run decide(p, p) (cost steps); if it says 1, loop for ever; if 0, halt
 *   refute(decider) -> { decider, diagonal: D, says: decide(D, D), does: 'halts' | 'loops', wrong: true }
 *   DECIDERS -> twenty deterministic rules of thumb (always yes, always no, "halts within k steps", ...)
 *   reduceToBlank(table, x) -> e_x: writes x on a blank tape, walks back, then runs e (2|x| extra steps)
 *   dovetail(rounds, inputs) -> [[input c, step r - c] for c < r], round r = 1..rounds   enumerateK(programs, rounds)
 *   decideBounded(table, { cells, head, tape }) -> { halts: true, steps } | { halts: false, firstAt, repeatAt, distinct }
 *     | { halts: null, why, steps } (the head left the block, so this method says nothing)
 *   configBound(states, cells, symbols) = states · cells · symbols^cells    CONTRARY (right, then left, for ever)
 *   decideFormula(text) -> { rows, verdict }: propositional validity, decided by a truth table
 */
import { diagonalOf, flipped, inTable } from '../geb/diagonal.js';
import { table as truthTable, classify } from '../geb/logic.js';
import { run } from './turing.js';

/** @typedef {{ name: string, run: (input: any, budget: number) => { halted: boolean, steps: number } }} Program */
/** @typedef {{ name: string, cost: number, decide: (p: Program, x: any) => 0 | 1 }} Decider */

/** @param {string} name @param {(x: any) => number} steps @returns {Program} */
export function program(name, steps) {
  return Object.freeze({
    name,
    run(x, budget) { const s = steps(x); return s <= budget ? { halted: true, steps: s } : { halted: false, steps: budget }; },
  });
}

/** @returns {Program} */
export function fromMachine(tbl, name, tapeOf = (x) => (typeof x === 'number' ? Array(x).fill(1) : [])) {
  return Object.freeze({ name, run(x, budget) { const r = run(tbl, { tape: tapeOf(x), limit: budget }); return { halted: r.halted, steps: r.steps }; } });
}

const num = (x) => (typeof x === 'number' ? x : NaN);
export const TOYS = Object.freeze([
  program('halt at once', () => 0),
  program('loop forever', () => Infinity),
  program('halt iff x even', (x) => (num(x) % 2 === 0 ? num(x) : Infinity)),
  program('halt iff x >= 2', (x) => (num(x) >= 2 ? 3 : Infinity)),
  program('halt iff x = 0', (x) => (num(x) === 0 ? 1 : Infinity)),
  program('halt iff x odd', (x) => (num(x) % 2 === 1 ? num(x) : Infinity)),
]);

/** @param {Program[]} programs @param {any[]} inputs @param {number} limit */
export const table = (programs, inputs, limit) => programs.map((p) => inputs.map((x) => (p.run(x, limit).halted ? 1 : 0)));

/** @param {number[][]} rows a square table */
export function diagonalRow(rows) {
  const diagonal = diagonalOf(rows); const D = flipped(rows);
  return { diagonal, D, differs: D.filter((v, e) => v !== rows[e][e]).length, inTable: inTable(rows, D) };
}

// ---- the diagonal program and its deciders -------------------------------------------------------------------------
/** @param {Decider} decider @returns {Program} */
export function diagonalProgram(decider) {
  const D = {
    name: `D[${decider.name}]`,
    run(p, budget) {
      if (budget <= decider.cost) return { halted: false, steps: budget }; // still simulating the decider
      return decider.decide(p, p) === 1 ? { halted: false, steps: budget } : { halted: true, steps: decider.cost + 1 };
    },
  };
  return Object.freeze(D);
}

/** @param {Decider} decider */
export function refute(decider) {
  const D = diagonalProgram(decider);
  const says = decider.decide(D, D);
  return { decider: decider.name, diagonal: D, says, does: says === 1 ? 'loops' : 'halts', wrong: true };
}

const decider = (name, cost, decide) => Object.freeze({ name, cost, decide });
const watcher = (k) => decider(`halts within ${k} steps`, k, (p, x) => (p.run(x, k).halted ? 1 : 0));
export const DECIDERS = Object.freeze([
  decider('always halts', 0, () => 1),
  decider('always loops', 0, () => 0),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 10, 20, 50, 100, 1000].map(watcher),
  decider('halts iff its name has even length', 0, (p) => (p.name.length % 2 === 0 ? 1 : 0)),
  decider('halts iff its name starts with D', 0, (p) => (p.name.startsWith('D') ? 1 : 0)),
  decider('halts iff the input is a number', 0, (p, x) => (typeof x === 'number' ? 1 : 0)),
  decider('halts within 3 steps on input 0', 3, (p) => (p.run(0, 3).halted ? 1 : 0)),
  decider('halts iff it is one of the toys', 0, (p) => (TOYS.includes(p) ? 1 : 0)),
]);

// ---- reductions, enumeration, bounded tape -------------------------------------------------------------------------
/** @param {{ start: string, halt: string, blank?: any, rules: any[][] }} tbl @param {any[]} x */
export function reduceToBlank(tbl, x) {
  if (!x.length) return tbl;
  const blank = tbl.blank ?? 0;
  const symbols = [...new Set([blank, ...x, ...tbl.rules.flatMap((r) => [r[1], r[2]])])];
  const rules = [];
  x.forEach((c, i) => symbols.forEach((s) => rules.push([`w${i}`, s, c, 'R', i + 1 < x.length ? `w${i + 1}` : 'b0'])));
  x.forEach((_, i) => symbols.forEach((s) => rules.push([`b${i}`, s, s, 'L', i + 1 < x.length ? `b${i + 1}` : tbl.start])));
  return { start: 'w0', halt: tbl.halt, blank, rules: [...rules, ...tbl.rules] };
}

/** @param {number} rounds @param {number} [inputs] */
export function dovetail(rounds, inputs = Infinity) {
  const out = [];
  for (let r = 1; r <= rounds; r += 1) for (let c = 0; c < Math.min(r, inputs); c += 1) out.push([c, r - c]);
  return out;
}

/** K = { e : program e halts on input e }, listed by dovetailing: at (e, s), run e on e with budget s - 1. */
export function enumerateK(programs, rounds) {
  const found = [];
  for (const [e, s] of dovetail(rounds, programs.length)) {
    if (found.some((f) => f.e === e)) continue;
    const r = programs[e].run(e, s - 1);
    if (r.halted) found.push({ e, round: e + s, steps: r.steps });
  }
  return found;
}

export const CONTRARY = Object.freeze({ start: 'A', halt: 'H', blank: 0, rules: Object.freeze([['A', 0, 0, 'R', 'B'], ['A', 1, 1, 'R', 'B'], ['B', 0, 0, 'L', 'A'], ['B', 1, 1, 'L', 'A']]) });

/** @param {number} states @param {number} cells @param {number} symbols */
export const configBound = (states, cells, symbols) => states * cells * symbols ** cells;

/** A machine kept inside cells 0..cells-1 has finitely many configurations: it halts or repeats one. */
export function decideBounded(tbl, { cells, head = 0, tape = [] }) {
  const blank = tbl.blank ?? 0;
  const rules = new Map(tbl.rules.map(([st, rd, ...rest]) => [`${st}|${rd}`, rest]));
  const sq = Array.from({ length: cells }, (_, i) => tape[i] ?? blank);
  let state = tbl.start; let at = head; let steps = 0; const seen = new Map();
  for (;;) {
    if (state === tbl.halt) return { halts: true, steps };
    if (at < 0 || at >= cells) return { halts: null, why: 'the head left the block', steps };
    const key = `${state}|${at}|${sq.join(',')}`;
    if (seen.has(key)) return { halts: false, firstAt: seen.get(key), repeatAt: steps, distinct: seen.size };
    seen.set(key, steps);
    const rule = rules.get(`${state}|${sq[at]}`);
    if (!rule) return { halts: true, steps, stuck: true };
    const [write, move, next] = rule;
    sq[at] = write; at += move === 'R' ? 1 : move === 'L' ? -1 : 0; state = next; steps += 1;
  }
}

/** @param {string} text a formula of geb/logic.js */
export function decideFormula(text) {
  return { rows: truthTable(text).rows.length, verdict: classify(text) };
}
