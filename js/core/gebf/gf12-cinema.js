/**
 * Station gf12 of the GEB foundations (automata, grammars and the stack): the few computations its films need beyond
 * js/core/gebf/automata.js and js/core/geb/rtn.js. Pure: no DOM, no clock, no randomness.
 *
 *   HOLD_M, HOLD_N              -> the hold's divisor (5) and how many numerals it is checked on (0..255)
 *   dividerDfa(ones)            -> the five-stop machine whose 0-arrows are fixed at r -> 2r mod 5 and whose 1-arrows are
 *                                  ones[r] (the viewer's dials); start 0, accepting 0
 *   holdVerdict(ones)           -> { agree, total, firstFail, won, said, truth } against "n is divisible by 5"
 *   holdWinners()               -> every dial setting that wins (all 5^5 tried)
 *   statesOf(dfa, w)            -> the start state followed by the state after each symbol
 *   pumpSplit(dfa, w)           -> the first repeat among the states after 0..p symbols (p = number of states): j, k, x, y, z
 *   pumpDown(p)                 -> every admissible split of a^p b^p tried at i = 0 (x z): how many leave the language
 *   arrowsCovered(m, N)         -> how many of the 2m arrows of the mod-m machine the numerals 0..N-1 use
 *   complement(dfa)             -> the same machine with accepting and other states swapped
 *   treesSPS(s), treesPS(s)     -> parse trees of a bracket string under S -> S(S)S | e and under S -> (S)S | e (both
 *                                  counted on the grammar by splitting the string, never by a formula)
 *   anbnRun(w)                  -> the grammar-to-PDA machine for S -> aSb | e on w: every move (expand or match) with the
 *                                  stack after it, top first, and the input read so far; accepted when both run out
 *   anbnGrammar(w)              -> whether S -> aSb | e derives w (by peeling an a and a b off the ends)
 *   callTrace(n, limit)         -> the call stack of sum(n) = n + sum(n - 1), sum(0) = 0: depth after each call and return,
 *                                  and whether it would pass a stack of `limit` frames
 *   tapeDirect(cells, head, ops) -> a tape moved and written directly (an array and a head), as twoStackTape's check
 */
import { runDfa, dfaAgrees } from './automata.js';

export const HOLD_M = 5;
export const HOLD_N = 256;

/** @param {number[]} ones the 1-arrow from each stop 0..4 */
export function dividerDfa(ones) {
  if (!Array.isArray(ones) || ones.length !== HOLD_M || !ones.every((v) => Number.isInteger(v) && v >= 0 && v < HOLD_M)) throw new RangeError(`dividerDfa takes five stops 0..4: ${ones}`);
  const states = [0, 1, 2, 3, 4];
  const delta = Object.fromEntries(states.map((r) => [r, { 0: (2 * r) % HOLD_M, 1: ones[r] }]));
  return { states, alphabet: ['0', '1'], start: 0, accept: [0], delta };
}

export function holdVerdict(ones) {
  const dfa = dividerDfa(ones); const r = dfaAgrees(dfa, (n) => n % HOLD_M === 0, HOLD_N);
  const f = r.firstFail;
  return Object.freeze({ ...r, won: r.agree === r.total, said: f === null ? null : runDfa(dfa, f.toString(2)).accepted, truth: f === null ? null : f % HOLD_M === 0 });
}

export function holdWinners() {
  const out = [];
  for (let k = 0; k < HOLD_M ** HOLD_M; k += 1) {
    const ones = [0, 1, 2, 3, 4].map((i) => Math.floor(k / HOLD_M ** i) % HOLD_M);
    if (holdVerdict(ones).won) out.push(ones);
  }
  return out;
}

export const statesOf = (dfa, w) => [dfa.start, ...runDfa(dfa, w).trace];

export function pumpSplit(dfa, w) {
  const p = dfa.states.length; const s = statesOf(dfa, w).slice(0, p + 1);
  if (s.length < p + 1) throw new RangeError(`pumpSplit needs a word of length >= ${p}: ${w}`);
  for (let k = 1; k <= p; k += 1) for (let j = 0; j < k; j += 1) if (s[j] === s[k]) return { j, k, state: s[j], x: w.slice(0, j), y: w.slice(j, k), z: w.slice(k), states: s };
  throw new Error('no repeat: the pigeonhole failed');
}

const inAnBn = (s) => { const m = /^(a*)(b*)$/.exec(s); return Boolean(m) && m[1].length === m[2].length; };
export function pumpDown(p) {
  const w = 'a'.repeat(p) + 'b'.repeat(p); let splits = 0; let out = 0;
  for (let xy = 1; xy <= p; xy += 1) for (let x = 0; x < xy; x += 1) { splits += 1; if (!inAnBn(w.slice(0, x) + w.slice(xy))) out += 1; }
  return { splits, failures: out };
}

export function arrowsCovered(m, N) {
  const used = new Set();
  for (let n = 0; n < N; n += 1) { let r = 0; for (const c of n.toString(2)) { used.add(`${r}${c}`); r = (2 * r + Number(c)) % m; } }
  return used.size;
}

export const complement = (dfa) => ({ ...dfa, accept: dfa.states.filter((q) => !dfa.accept.includes(q)) });

function treeCounter(rule) {
  return (s) => {
    const n = s.length; const memo = new Map();
    const S = (i, j) => {
      const key = i * 64 + j; if (memo.has(key)) return memo.get(key);
      let t = i === j ? 1 : 0;
      t += rule(S, s, i, j);
      memo.set(key, t); return t;
    };
    return S(0, n);
  };
}
/** S -> S ( S ) S | e: an outer S, then a bracket pair round an S, then an S. */
export const treesSPS = treeCounter((S, s, i, j) => {
  let t = 0;
  for (let a = i; a < j; a += 1) if (s[a] === '(') for (let b = a + 1; b < j; b += 1) if (s[b] === ')') {
    const left = S(i, a); if (!left) continue; const mid = S(a + 1, b); if (!mid) continue; t += left * mid * S(b + 1, j);
  }
  return t;
});
/** S -> ( S ) S | e. */
export const treesPS = treeCounter((S, s, i, j) => {
  let t = 0;
  if (s[i] === '(') for (let b = i + 1; b < j; b += 1) if (s[b] === ')') { const mid = S(i + 1, b); if (mid) t += mid * S(b + 1, j); }
  return t;
});

export function anbnGrammar(w) { let s = String(w); while (s.length) { if (s[0] !== 'a' || s.at(-1) !== 'b') return false; s = s.slice(1, -1); } return true; }

/** The grammar-to-PDA machine for S -> aSb | e, choosing the rule by the next input symbol (a: aSb, otherwise e). */
export function anbnRun(w) {
  const s = String(w); let stack = ['S']; let at = 0; const moves = [{ move: 'start', stack: [...stack], read: '' }];
  while (stack.length) {
    const top = stack[0];
    if (top === 'S') { stack = s[at] === 'a' ? ['a', 'S', 'b', ...stack.slice(1)] : stack.slice(1); moves.push({ move: s[at] === 'a' ? 'S → aSb' : 'S → ε', stack: [...stack], read: s.slice(0, at) }); continue; }
    if (s[at] !== top) return { moves, accepted: false, why: `expected ${top}, read ${s[at] ?? 'the end'}` };
    at += 1; stack = stack.slice(1); moves.push({ move: `match ${top}`, stack: [...stack], read: s.slice(0, at) });
  }
  return { moves, accepted: at === s.length, why: at === s.length ? 'input and stack run out together' : 'input left over' };
}

export function callTrace(n, limit = Infinity) {
  const depths = []; let d = 0;
  for (let k = 0; k <= n; k += 1) { d += 1; depths.push(d); }
  for (let k = 0; k <= n; k += 1) { d -= 1; depths.push(d); }
  return { depths, deepest: n + 1, overflow: n + 1 > limit };
}

export function tapeDirect(cells, head, ops) {
  let tape = [...cells]; let h = head; let off = 0; const out = [];
  const read = () => tape[h + off] ?? 0;
  out.push(read());
  for (const op of ops) {
    if (op === 'R') h += 1; else if (op === 'L') { h -= 1; if (h + off < 0) { tape = [0, ...tape]; off += 1; } } else { while (tape.length <= h + off) tape = [...tape, 0]; tape = tape.map((c, i) => (i === h + off ? Number(op[1]) : c)); }
    out.push(read());
  }
  return out;
}
