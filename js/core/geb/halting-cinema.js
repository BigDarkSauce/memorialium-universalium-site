/**
 * What the halting episode of the GEB cinema computes beyond js/core/geb/machine.js (episode 15,
 * js/cinema/episodes/ep15*.js). Pure: no DOM, no clock, no randomness.
 *
 *   TWO, THREE         the two machines of lesson u9 (two and three states)
 *   ADDER              a three-state machine that adds in unary: 1^m 0 1^n  ->  1^(m+n)
 *   SPINNER            a two-state machine that shuttles between two squares forever
 *   ruleText(m)        'A0→1RB  A1→1LB …' (state, symbol read → symbol written, move, next state)
 *   stepFrame(m, f)    the next frame by one rule, worked out independently of machine.run (null when no rule applies)
 *   sameFrame(a, b)    two frames show the same state, head and squares
 *   fate(m, opts)      { halts: true, steps } | { halts: false, steps, why: 'cycle' | 'drift' } | { halts: null, steps }
 *                      a configuration seen before, or a head running off into blanks in a state that keeps it running,
 *                      proves the run never stops
 *   twoStateMachines() every machine with states A and B over 0 and 1 (12^4 = 20736), in a fixed order
 *   tables(n)          every n × n table of 0 and 1 (a generator)
 *   unary(m, n)        the tape 1^m 0 1^n          addByMachine(m, n) -> { halted, steps, ones }
 *   schoolbook(a, b)   long multiplication: { product, steps } (one step per pair of digits)
 *   wellFormed(s)      is s a pq string? { ok, steps }, at most one look per symbol
 */
import { run, ones } from './machine.js';

export const TWO = Object.freeze({ start: 'A', halt: 'H', rules: Object.freeze([['A', 0, 1, 'R', 'B'], ['A', 1, 1, 'L', 'B'], ['B', 0, 1, 'L', 'A'], ['B', 1, 1, 'R', 'H']]) });
export const THREE = Object.freeze({ start: 'A', halt: 'H', rules: Object.freeze([['A', 0, 1, 'R', 'B'], ['A', 1, 1, 'R', 'H'], ['B', 0, 0, 'R', 'C'], ['B', 1, 1, 'R', 'B'], ['C', 0, 1, 'L', 'C'], ['C', 1, 1, 'L', 'A']]) });
export const ADDER = Object.freeze({ start: 'A', halt: 'H', rules: Object.freeze([['A', 1, 1, 'R', 'A'], ['A', 0, 1, 'R', 'B'], ['B', 1, 1, 'R', 'B'], ['B', 0, 0, 'L', 'C'], ['C', 1, 0, 'L', 'H']]) });
export const SPINNER = Object.freeze({ start: 'A', halt: 'H', rules: Object.freeze([['A', 0, 1, 'R', 'B'], ['A', 1, 1, 'R', 'B'], ['B', 0, 0, 'L', 'A'], ['B', 1, 1, 'L', 'A']]) });

const MOVE = { L: -1, R: 1 };

export const ruleText = (m) => m.rules.map(([st, read, write, move, next]) => `${st}${read}→${write}${move}${next}`).join('  ');

const symbolAt = (f, p) => f.cells[p - f.low] ?? 0;

export function stepFrame(m, f) {
  if (f.state === m.halt) return null;
  const read = symbolAt(f, f.head);
  const rule = m.rules.find(([st, r]) => st === f.state && r === read);
  if (!rule) return null;
  const [, , write, move, next] = rule;
  const head = f.head + MOVE[move];
  const low = Math.min(f.low, head); const high = Math.max(f.low + f.cells.length - 1, head);
  const cells = Array.from({ length: high - low + 1 }, (_, i) => (low + i === f.head ? write : symbolAt(f, low + i)));
  return { state: next, head, low, cells };
}

export function sameFrame(a, b) {
  if (a.state !== b.state || a.head !== b.head) return false;
  const low = Math.min(a.low, b.low); const high = Math.max(a.low + a.cells.length, b.low + b.cells.length);
  for (let p = low; p < high; p += 1) if (symbolAt(a, p) !== symbolAt(b, p)) return false;
  return true;
}

const marks = (f) => { const at = []; f.cells.forEach((d, i) => { if (d) at.push(f.low + i); }); return at; };
const configKey = (f) => `${f.state}|${f.head}|${marks(f).join(',')}`;

export function fate(m, { tape = [], head = 0, limit = 200 } = {}) {
  let f = { state: m.start, head, low: Math.min(0, head), cells: tape.length ? [...tape] : [0] };
  const seen = new Set();
  for (let steps = 0; steps <= limit; steps += 1) {
    if (f.state === m.halt) return { halts: true, steps };
    const key = configKey(f);
    if (seen.has(key)) return { halts: false, steps, why: 'cycle' };
    seen.add(key);
    const read = symbolAt(f, f.head);
    const rule = m.rules.find(([st, r]) => st === f.state && r === read);
    if (!rule) return { halts: true, steps };
    const [, , , move, next] = rule; const at = marks(f);
    const beyond = move === 'R' ? at.every((p) => p < f.head) : at.every((p) => p > f.head);
    if (read === 0 && beyond && next === f.state) return { halts: false, steps, why: 'drift' };
    f = stepFrame(m, f);
  }
  return { halts: null, steps: limit };
}

const OPTIONS = (() => { const out = []; for (const write of [0, 1]) for (const move of ['L', 'R']) for (const next of ['A', 'B', 'H']) out.push([write, move, next]); return out; })();

export function twoStateMachines() {
  const keys = [['A', 0], ['A', 1], ['B', 0], ['B', 1]]; const out = [];
  for (let code = 0; code < 12 ** 4; code += 1) {
    let c = code;
    const rules = keys.map(([st, read]) => { const o = OPTIONS[c % 12]; c = Math.floor(c / 12); return [st, read, ...o]; });
    out.push({ start: 'A', halt: 'H', rules });
  }
  return out;
}

export function* tables(n) {
  for (let code = 0; code < 2 ** (n * n); code += 1) yield Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (code >> (i * n + j)) & 1));
}

/** Long multiplication digit by digit, as a person or a calculator does it: the product, and how many one-digit
 *  products it took (every digit of a times every digit of b). */
export function schoolbook(a, b) {
  const da = String(a).split('').reverse().map(Number); const db = String(b).split('').reverse().map(Number);
  const out = Array(da.length + db.length).fill(0); let steps = 0;
  for (let i = 0; i < da.length; i += 1) for (let j = 0; j < db.length; j += 1) { out[i + j] += da[i] * db[j]; steps += 1; }
  for (let k = 0; k < out.length - 1; k += 1) { out[k + 1] += Math.floor(out[k] / 10); out[k] %= 10; }
  return { product: BigInt(out.reverse().join('')), steps };
}

/** A check that ends after at most one look per symbol: is the string hyphens, p, hyphens, q, hyphens? */
export function wellFormed(s) {
  const want = ['-', 'p', '-', 'q', '-']; let at = 0; let run = 0; let steps = 0;
  for (const ch of s) {
    steps += 1;
    if (ch === '-') { if (at % 2 === 1) return { ok: false, steps }; run += 1; continue; }
    if (at % 2 === 1 || run === 0 || ch !== want[at + 1]) return { ok: false, steps };
    at += 2; run = 0;
  }
  return { ok: at === 4 && run > 0, steps };
}

export const unary = (m, n) => [...Array(m).fill(1), 0, ...Array(n).fill(1)];

export function addByMachine(m, n) {
  const r = run(ADDER, { tape: unary(m, n), head: 0, limit: 4 * (m + n) + 8 });
  return { halted: r.halted, steps: r.steps, ones: ones(r.frames.at(-1)), frames: r.frames };
}

/** How many two-state machines halt after exactly s steps (s = 1..), found by running each until fate decides. */
export function haltingTimes(limit = 60) {
  const out = new Map();
  for (const m of twoStateMachines()) { const r = fate(m, { limit }); if (r.halts === true) out.set(r.steps, (out.get(r.steps) ?? 0) + 1); }
  return new Map([...out.entries()].sort((a, b) => a[0] - b[0]));
}

/** A watcher: it runs a machine for n steps and says "halts" if it has stopped by then, "runs forever" otherwise.
 *  watcherErrs(n, times) -> how many halting machines it calls endless (those that stop only after step n). */
export const watcherErrs = (n, times) => [...times.entries()].filter(([s]) => s > n).reduce((a, [, c]) => a + c, 0);
