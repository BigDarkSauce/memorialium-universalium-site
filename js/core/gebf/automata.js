/**
 * Automata, grammars and the stack (GEB foundations, station gf12; read by its film, dives and lesson u12). Pure: no DOM,
 * no clock, no randomness. `catalan` is owned by induction.js and imported here; RTNs are geb/rtn.js, reused as they are.
 *
 * A DFA: { states, alphabet, start, accept: [...], delta: { [state]: { [symbol]: state } } }.
 *   modDfa(m) -> the machine that reads a binary numeral and keeps its value mod m: delta(r, b) = (2r + b) mod m, accept 0
 *   runDfa(dfa, s) -> { trace: the state after each symbol, accepted }
 *   dfaAgrees(dfa, pred, N) -> { agree, total, firstFail }: the machine against pred on the binary numerals of 0..N-1
 *   product(d1, d2, 'and' | 'or') -> the product machine (closure under intersection and union)
 * An NFA: { start, accept, alphabet, delta: { [state]: { [symbol]: [states] } } } (no empty moves).
 *   subset(nfa) -> { states, transitions: [[from, symbol, to]], accept, possible, dfa }: the reachable subsets only
 *   ENDS_01   the three-state NFA for "ends in 01"
 *   pumpRefute(p) -> { splits, failures, cases }: every split w = xyz of a^p b^p with |xy| <= p, |y| >= 1 tried at xy^2z
 * A deterministic PDA: { start, accept, rules: [{ state, read, pop, push: [...], next }] } with '' for "pop nothing"; it
 * accepts by an empty stack at the end of the input in an accepting state.
 *   pda(machine, s) -> { trace: the stack depth after each symbol, accepted, why }      ANBN: the machine for a^n b^n
 *   countBalanced(len) -> how many strings of ( and ) of that length are balanced (brute force over all 2^len)
 *   grammarTrees(n) -> parse trees of S -> (S)S | e yielding n pairs (counted on the grammar, not by the formula)
 *   readingValues(chain) -> the value of every full bracketing of 'a op b op c ...' (x is ×), in induction.readings' order
 *   tokenize(text)   countParses(grammar, tokens) -> how many parse trees a grammar without empty rules gives
 *   AMBIGUOUS (E -> E+E | E×E | d)   PRECEDENCE (E -> E+T | T, T -> T×F | F, F -> d)   BRACKETS_RTN (S -> ( S )...)
 *   twoStackTape(cells, head, ops) -> snapshots { left, right, current } as two stacks play a tape ('R', 'L', 'W0', 'W1')
 */
import { readings } from './induction.js';

// ---- finite automata ------------------------------------------------------------------------------------------------
/** @param {number} m @returns {{ states: number[], alphabet: string[], start: number, accept: number[], delta: Record<number, Record<string, number>> }} */
export function modDfa(m) {
  if (!(Number.isInteger(m) && m >= 1)) throw new RangeError(`modDfa takes m >= 1: ${m}`);
  const states = Array.from({ length: m }, (_, r) => r);
  const delta = Object.fromEntries(states.map((r) => [r, { 0: (2 * r) % m, 1: (2 * r + 1) % m }]));
  return { states, alphabet: ['0', '1'], start: 0, accept: [0], delta };
}

/** @param {{ start: any, accept: any[], delta: Record<string, Record<string, any>> }} dfa @param {string} s */
export function runDfa(dfa, s) {
  let q = dfa.start; const trace = [];
  for (const c of String(s)) {
    const next = dfa.delta[q]?.[c];
    if (next === undefined) throw new RangeError(`no arrow from ${q} on ${c}`);
    q = next; trace.push(q);
  }
  return { trace, accepted: dfa.accept.includes(q) };
}

/** @param {(n: number) => boolean} pred @param {number} N */
export function dfaAgrees(dfa, pred, N) {
  let agree = 0; let firstFail = null;
  for (let n = 0; n < N; n += 1) {
    if (runDfa(dfa, n.toString(2)).accepted === Boolean(pred(n))) agree += 1;
    else if (firstFail === null) firstFail = n;
  }
  return { agree, total: N, firstFail };
}

/** Pairs of states, run side by side; 'and' accepts when both do, 'or' when either does. */
export function product(d1, d2, mode = 'and') {
  const key = (a, b) => `${a}|${b}`;
  const states = []; const delta = {}; const accept = [];
  const start = key(d1.start, d2.start); const todo = [[d1.start, d2.start]]; const seen = new Set([start]);
  while (todo.length) {
    const [a, b] = todo.shift(); const k = key(a, b); states.push(k); delta[k] = {};
    const ok = mode === 'and' ? d1.accept.includes(a) && d2.accept.includes(b) : d1.accept.includes(a) || d2.accept.includes(b);
    if (ok) accept.push(k);
    for (const c of d1.alphabet) {
      const na = d1.delta[a][c]; const nb = d2.delta[b][c]; const nk = key(na, nb);
      delta[k][c] = nk;
      if (!seen.has(nk)) { seen.add(nk); todo.push([na, nb]); }
    }
  }
  return { states, alphabet: [...d1.alphabet], start, accept, delta };
}

export const ENDS_01 = Object.freeze({
  start: 'q0', accept: ['q2'], alphabet: ['0', '1'],
  delta: { q0: { 0: ['q0', 'q1'], 1: ['q0'] }, q1: { 0: [], 1: ['q2'] }, q2: { 0: [], 1: [] } },
});

export function subset(nfa) {
  const name = (S) => `{${[...S].sort().join(',')}}`;
  const start = new Set([nfa.start]);
  const order = [name(start)]; const sets = new Map([[order[0], start]]); const todo = [start];
  const transitions = []; const delta = {};
  while (todo.length) {
    const S = todo.shift(); const from = name(S); delta[from] = {};
    for (const c of nfa.alphabet) {
      const N = new Set([...S].flatMap((q) => nfa.delta[q]?.[c] ?? []));
      const to = name(N);
      transitions.push([from, c, to]); delta[from][c] = to;
      if (!sets.has(to)) { sets.set(to, N); order.push(to); todo.push(N); }
    }
  }
  const accept = order.filter((k) => [...sets.get(k)].some((q) => nfa.accept.includes(q)));
  return { states: order, transitions, accept, possible: 2 ** Object.keys(nfa.delta).length, dfa: { states: order, alphabet: [...nfa.alphabet], start: order[0], accept, delta } };
}

/** The language a^n b^n, n >= 0. */
const inAnBn = (s) => { const m = /^(a*)(b*)$/.exec(s); return Boolean(m) && m[1].length === m[2].length; };

/** @param {number} p the pumping length tried */
export function pumpRefute(p) {
  if (!(Number.isInteger(p) && p >= 1)) throw new RangeError(`pumpRefute takes p >= 1: ${p}`);
  const w = 'a'.repeat(p) + 'b'.repeat(p); const cases = [];
  for (let xy = 1; xy <= p; xy += 1) {
    for (let x = 0; x < xy; x += 1) {
      const X = w.slice(0, x); const Y = w.slice(x, xy); const Z = w.slice(xy); const pumped = X + Y + Y + Z;
      cases.push({ x: X, y: Y, z: Z, pumped, inLanguage: inAnBn(pumped) });
    }
  }
  return { splits: cases.length, failures: cases.filter((c) => !c.inLanguage).length, cases };
}

// ---- the stack ----------------------------------------------------------------------------------------------------
export const ANBN = Object.freeze({
  start: 'push', accept: ['push', 'pop'],
  rules: Object.freeze([
    { state: 'push', read: 'a', pop: '', push: ['A'], next: 'push' },
    { state: 'push', read: 'b', pop: 'A', push: [], next: 'pop' },
    { state: 'pop', read: 'b', pop: 'A', push: [], next: 'pop' },
  ]),
});

export function pda(machine, s) {
  let q = machine.start; let stack = []; const trace = [];
  for (const c of String(s)) {
    const rules = machine.rules.filter((r) => r.state === q && r.read === c);
    const rule = rules.find((r) => r.pop === '' || stack.at(-1) === r.pop);
    if (!rule) return { trace, accepted: false, why: rules.length && stack.length === 0 ? 'pop on an empty stack' : 'no move' };
    stack = rule.pop === '' ? [...stack, ...rule.push] : [...stack.slice(0, -1), ...rule.push];
    q = rule.next; trace.push(stack.length);
  }
  const accepted = stack.length === 0 && machine.accept.includes(q);
  return { trace, accepted, why: accepted ? 'empty stack at the end' : 'symbols left on the stack' };
}

/** @param {number} len */
export function countBalanced(len) {
  if (!(Number.isInteger(len) && len >= 0 && len <= 24)) throw new RangeError(`countBalanced takes a length 0..24: ${len}`);
  let count = 0;
  for (let k = 0; k < 2 ** len; k += 1) {
    let d = 0; let ok = true;
    for (let i = 0; i < len && ok; i += 1) { d += (k >> i) & 1 ? 1 : -1; if (d < 0) ok = false; }
    if (ok && d === 0) count += 1;
  }
  return count;
}

const TREES = [1];
/** Trees of S -> (S)S | e with n pairs: the first S takes i pairs, the second n - 1 - i. */
export function grammarTrees(n) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 30)) throw new RangeError(`grammarTrees takes n = 0..30: ${n}`);
  while (TREES.length <= n) {
    const k = TREES.length; let t = 0;
    for (let i = 0; i < k; i += 1) t += TREES[i] * TREES[k - 1 - i];
    TREES.push(t);
  }
  return TREES[n];
}

const OPS = Object.freeze({ '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, x: (a, b) => a * b, '*': (a, b) => a * b });

/** Values of a fully bracketed reading '((2 + 2) × 2)'. */
function valueOfReading(text) {
  const toks = text.match(/\d+|[()+\-×x*]/gu); let i = 0;
  const term = () => {
    if (toks[i] === '(') { i += 1; const a = term(); const op = toks[i]; i += 1; const b = term(); i += 1; return OPS[op](a, b); }
    const v = Number(toks[i]); i += 1; return v;
  };
  return term();
}

/** @param {string[]} chain operands and operators alternating */
export const readingValues = (chain) => readings(chain).map(valueOfReading);

export const tokenize = (text) => String(text).match(/\d|[^\s\d]/gu) ?? [];

export const AMBIGUOUS = Object.freeze({ start: 'E', rules: { E: [['E', '+', 'E'], ['E', '×', 'E'], ['d']] } });
export const PRECEDENCE = Object.freeze({ start: 'E', rules: { E: [['E', '+', 'T'], ['T']], T: [['T', '×', 'F'], ['F']], F: [['d']] } });

/** Parse trees of a grammar with no empty rules; 'd' is any digit, other terminals match themselves. */
export function countParses(grammar, toks) {
  const memo = new Map(); const busy = new Set();
  const isNt = (s) => Object.hasOwn(grammar.rules, s);
  const sym = (s, i, j) => {
    if (!isNt(s)) return j === i + 1 && (s === 'd' ? /^\d$/u.test(toks[i]) : toks[i] === s) ? 1 : 0;
    const k = `${s}|${i}|${j}`;
    if (memo.has(k)) return memo.get(k);
    if (busy.has(k)) return 0;
    busy.add(k);
    const total = grammar.rules[s].reduce((acc, prod) => acc + seq(prod, 0, i, j), 0);
    busy.delete(k); memo.set(k, total);
    return total;
  };
  const seq = (prod, at, i, j) => {
    if (at === prod.length) return i === j ? 1 : 0;
    const left = prod.length - at - 1; let total = 0;
    for (let m = i + 1; m <= j - left; m += 1) { const a = sym(prod[at], i, m); if (a) total += a * seq(prod, at + 1, m, j); }
    return total;
  };
  return toks.length ? sym(grammar.start, 0, toks.length) : 0;
}

/** S: a row of bracketed groups, each holding an S: ( S ) ( S ) ... */
export const BRACKETS_RTN = Object.freeze({
  main: 'S',
  networks: { S: { start: 0, accept: [0], arcs: [{ from: 0, to: 1, label: '(' }, { from: 1, to: 2, label: 'S' }, { from: 2, to: 0, label: ')' }] } },
});

/**
 * Two stacks hold a tape: `left` ends with the square left of the head, `right` ends with the square under it.
 * @param {number[]} cells @param {number} head @param {string[]} ops 'R', 'L', 'W0', 'W1'
 */
export function twoStackTape(cells, head, ops) {
  let left = cells.slice(0, head); let right = cells.slice(head).reverse();
  const snap = () => ({ left: [...left], right: [...right], current: right.length ? right.at(-1) : 0 });
  const out = [snap()];
  for (const op of ops) {
    if (op === 'R') { const top = right.length ? right.at(-1) : 0; right = right.slice(0, -1); left = [...left, top]; } else if (op === 'L') { const top = left.length ? left.at(-1) : 0; left = left.slice(0, -1); right = [...right, top]; } else if (/^W[01]$/u.test(op)) right = [...right.slice(0, -1), Number(op[1])];
    else throw new RangeError(`a tape move is R, L, W0 or W1: ${op}`);
    out.push(snap());
  }
  return out;
}
