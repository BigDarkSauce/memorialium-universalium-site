/**
 * Station gf15 (book gebf): the computations its films show that js/core/gebf/turing.js does not already give, built on it and
 * on primrec.js. Pure: no DOM, no clock, no randomness.
 *   cells(config, from, n, blank) -> n symbols of a configuration's tape starting at cell `from` (blanks outside)
 *   register machines: runRegisters(program, regs, { limit }) -> { regs, steps, halted }; ADD_REGISTERS (r0 := r0 + r1)
 *   Church numerals as closures: church(n), churchAdd, unchurch(f)
 *   sums(a, b) -> the four models' a + b: the unary adder (turing.ADDER), the primitive recursive term add (primrec.lib),
 *     the register program and the Church numerals
 *   tapeAsNumbers(config, blank) -> { left, right }: the tape left of the head and from the head rightward as two numbers in
 *     base 2 (the cell next to the head is the lowest digit), the two-stack picture of a register machine; numbersAsTape
 *     back again
 *   fold(config, blank) -> { top, bottom }: a two-way tape folded at cell 0 onto a one-way tape of two tracks (cell i >= 0
 *     on the top track at i, cell -i on the bottom track at i - 1)
 *   outcome(table, tape, limit) -> 'halted' | 'stuck' | 'running' (still running at the cut-off: no verdict)
 *   holdTable(entries) -> a two-state table from four choices (each 0..11: write 0/1, move L/R, next A/B/H)
 *   cumulative(card, tape) -> the universal machine's step count after each simulated step (turing.universal cut at k)
 */
import { run, universal, ADDER } from './turing.js';
import { evaluate, lib } from './primrec.js';

const whole = (n) => Number.isInteger(n) && n >= 0;

/** @param {{ low: number, cells: any[] }} c */
export const cells = (c, from, n, blank = 0) => Array.from({ length: n }, (_, i) => { const k = from + i - c.low; return k >= 0 && k < c.cells.length ? c.cells[k] : blank; });

// ---- register machines ----------------------------------------------------------------------------------------------------
/** Instructions: ['inc', r, next] · ['dec', r, next, ifZero] (if r is 0 jump to ifZero, else r -= 1 and go to next) · ['halt']. */
export function runRegisters(program, regs, { limit = 10000 } = {}) {
  const r = [...regs]; let pc = 0; let steps = 0;
  while (steps < limit) {
    const ins = program[pc];
    if (!ins) throw new RangeError(`no instruction ${pc}`);
    if (ins[0] === 'halt') return { regs: r, steps, halted: true };
    if (ins[0] === 'inc') { r[ins[1]] = (r[ins[1]] ?? 0) + 1; pc = ins[2]; } else if (ins[0] === 'dec') { if (!r[ins[1]]) pc = ins[3]; else { r[ins[1]] -= 1; pc = ins[2]; } } else throw new RangeError(`not an instruction: ${ins[0]}`);
    steps += 1;
  }
  return { regs: r, steps, halted: false };
}
/** r0 := r0 + r1: while r1 > 0, take one from r1 and give it to r0. */
export const ADD_REGISTERS = Object.freeze([Object.freeze(['dec', 1, 1, 2]), Object.freeze(['inc', 0, 0]), Object.freeze(['halt'])]);

// ---- Church numerals ----------------------------------------------------------------------------------------------------
/** n as an iterator: f applied n times. */
export const church = (n) => { if (!whole(n)) throw new RangeError(`a numeral is a natural number: ${n}`); return (f) => (x) => { let y = x; for (let i = 0; i < n; i += 1) y = f(y); return y; }; };
/** λm.λn.λf.λx. m f (n f x) */
export const churchAdd = (m) => (n) => (f) => (x) => m(f)(n(f)(x));
export const unchurch = (m) => m((k) => k + 1)(0);

// ---- four models of a + b ----------------------------------------------------------------------------------------------
export const unaryTape = (a, b) => [...Array(a).fill(1), 0, ...Array(b).fill(1)];
export function sums(a, b) {
  if (!whole(a) || !whole(b)) throw new RangeError('a and b are natural numbers');
  const t = run(ADDER, { tape: unaryTape(a, b) });
  return Object.freeze({ tm: t.halted ? t.ones : null, mu: evaluate(lib.add, [a, b]).value, reg: runRegisters(ADD_REGISTERS, [a, b]).regs[0], lambda: unchurch(churchAdd(church(a))(church(b))) });
}

// ---- the tape as two numbers ----------------------------------------------------------------------------------------------
const digit = (s, blank) => (s === blank ? 0 : Number(s));
export function tapeAsNumbers(c, blank = 0) {
  const i = c.head - c.low; let left = 0n; let right = 0n;
  for (let k = 0; k < i; k += 1) left = left * 2n + BigInt(digit(c.cells[k], blank));
  for (let k = c.cells.length - 1; k >= Math.max(0, i); k -= 1) right = right * 2n + BigInt(digit(c.cells[k], blank));
  return Object.freeze({ left, right });
}
/** The symbols the two numbers hold: the cells left of the head (nearest last) and from the head on (head first). */
export function numbersAsTape({ left, right }) {
  const l = []; let x = left; while (x > 0n) { l.unshift(Number(x % 2n)); x /= 2n; }
  const r = []; let y = right; while (y > 0n) { r.push(Number(y % 2n)); y /= 2n; }
  return { left: l, right: r };
}

// ---- folding a two-way tape -----------------------------------------------------------------------------------------------
export function fold(c, blank = 0) {
  const at = (i) => { const k = i - c.low; return k >= 0 && k < c.cells.length ? c.cells[k] : blank; };
  const hi = Math.max(0, c.low + c.cells.length - 1); const lo = Math.min(0, c.low);
  const n = Math.max(hi + 1, -lo);
  return Object.freeze({ top: Array.from({ length: n }, (_, i) => at(i)), bottom: Array.from({ length: n }, (_, i) => at(-(i + 1))), head: c.head >= 0 ? ['top', c.head] : ['bottom', -c.head - 1] });
}

// ---- outcomes -------------------------------------------------------------------------------------------------------------
export function outcome(table, tape, limit = 1000) {
  const r = run(table, { tape, limit });
  return r.halted ? 'halted' : r.stuck ? 'stuck' : 'running';
}

// ---- the two-state hold ------------------------------------------------------------------------------------------------------
/** The twelve ways to fill one entry: write 0 or 1, move L or R, go to A, B or halt. */
export const CHOICES = Object.freeze([0, 1].flatMap((w) => ['L', 'R'].flatMap((m) => ['A', 'B', 'H'].map((q) => Object.freeze([w, m, q])))));
export const ENTRIES = Object.freeze([['A', 0], ['A', 1], ['B', 0], ['B', 1]]);
export const choiceText = (k) => { const [w, m, q] = CHOICES[k]; return `${w}${m}${q}`; };
export const choiceOf = (w, m, q) => CHOICES.findIndex((c) => c[0] === w && c[1] === m && c[2] === q);
/** @param {number[]} entries four choices for A0, A1, B0, B1 */
export function holdTable(entries) {
  if (entries.length !== 4 || !entries.every((k) => Number.isInteger(k) && k >= 0 && k < CHOICES.length)) throw new RangeError('four choices, each 0..11');
  return { start: 'A', halt: 'H', blank: 0, rules: ENTRIES.map(([s, r], i) => [s, r, ...CHOICES[entries[i]]]) };
}

// ---- the universal machine, step by step ---------------------------------------------------------------------------------------
export const cumulative = (card, tape) => { const total = universal(card, tape).steps; return Array.from({ length: total + 1 }, (_, k) => universal(card, tape, { limit: k }).uSteps); };

// ---- several tapes, traced ------------------------------------------------------------------------------------------------------
const MOVES = Object.freeze({ L: -1, R: 1, N: 0 });
/** A k-tape machine (turing.PALINDROME's shape) run with every configuration kept: { state, heads, tapes: Map[] } frozen copies. */
export function multiTrace(machine, tapes, { limit = 1000 } = {}) {
  const ts = tapes.map((t) => new Map(t.map((d, i) => [i, d]))); let heads = tapes.map(() => 0); let state = machine.start;
  const snap = () => Object.freeze({ state, heads: Object.freeze([...heads]), tapes: Object.freeze(ts.map((t) => new Map(t))) });
  const out = [snap()];
  while (state !== machine.halt && out.length <= limit) {
    const reads = ts.map((t, i) => t.get(heads[i]) ?? machine.blank);
    const rule = machine.rules.find(([st, rd]) => st === state && rd.every((c, i) => c === reads[i]));
    if (!rule) break;
    const [, , writes, moves, next] = rule; writes.forEach((w, i) => ts[i].set(heads[i], w));
    heads = heads.map((h, i) => h + MOVES[moves[i]]); state = next; out.push(snap());
  }
  return out;
}
export const isPalindrome = (w) => w === [...w].reverse().join('');
/** All words over {a, b} of length 0..n, shortest first. */
export const words = (n) => { const out = ['']; for (let len = 1; len <= n; len += 1) for (let k = 0; k < 2 ** len; k += 1) out.push(k.toString(2).padStart(len, '0').replace(/0/g, 'a').replace(/1/g, 'b')); return out; };
/** A step of 2^-k seconds, k = 1, 2, ...: the time after k steps as an exact fraction [numerator, denominator]. */
export const zeno = (k) => [2n ** BigInt(k) - 1n, 2n ** BigInt(k)];
