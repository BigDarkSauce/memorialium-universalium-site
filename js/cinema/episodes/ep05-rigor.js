/**
 * The rigor of episode 5, "Recursion" (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping, computed over many
 * cases with js/core/geb/rtn.js. The film draws with the same functions (ep05-forms.js, ep05-film.js): the network B of
 * lesson 4, the walk of a reading through its rooms, and the stack of open networks.
 *
 *   GRAMMAR: network B (lesson u4: nested brackets) · FLOORLESS: B without its base corridor (1 -> 3 on ")")
 *   INPUT: the string the film reads · nested(n): n pairs, each inside the last
 *   walk(trace) -> [{ type, depth, state, sym? }]: where the reader stands after each move (a return puts it back in the
 *     caller's network, past the B corridor)
 *   balanced(s) -> boolean: a non-empty string of brackets that closes every pair it opens
 *   PROOFS
 */
import { rtn } from '../../core/geb/index.js';

export const GRAMMAR = Object.freeze({ main: 'B', networks: Object.freeze({ B: Object.freeze({ start: 0, accept: Object.freeze([3]), arcs: Object.freeze([
  Object.freeze({ from: 0, to: 1, label: '(' }), Object.freeze({ from: 1, to: 2, label: 'B' }), Object.freeze({ from: 2, to: 3, label: ')' }),
  Object.freeze({ from: 1, to: 3, label: ')' }), Object.freeze({ from: 3, to: 1, label: '(' }),
]) }) }) });
export const FLOORLESS = Object.freeze({ main: 'B', networks: { B: { ...GRAMMAR.networks.B, arcs: GRAMMAR.networks.B.arcs.filter((a) => !(a.from === 1 && a.to === 3)) } } });
export const INPUT = '(()(()))';
export const nested = (n) => '('.repeat(n) + ')'.repeat(n);

export function balanced(s) {
  if (!s.length) return false;
  let d = 0; for (const c of s) { d += c === '(' ? 1 : -1; if (d < 0) return false; }
  return d === 0;
}

export function walk(trace) {
  const state = {}; const out = [];
  for (const e of trace) {
    if (e.type === 'call') { state[e.depth] = 0; out.push({ type: 'call', depth: e.depth, state: 0 }); }
    else if (e.type === 'read') { const from = state[e.depth]; state[e.depth] = e.sym === '(' ? 1 : 3; out.push({ type: 'read', depth: e.depth, state: state[e.depth], from, sym: e.sym }); }
    else if (e.depth > 1) { state[e.depth - 1] = 2; out.push({ type: 'return', depth: e.depth - 1, state: 2 }); }
    else out.push({ type: 'return', depth: 1, state: 3 });
  }
  return out;
}

const ALL = (() => { const out = []; for (let L = 1; L <= 10; L += 1) for (let k = 0; k < (1 << L); k += 1) { let s = ''; for (let b = 0; b < L; b += 1) s += (k >> b) & 1 ? ')' : '('; out.push(s); } return out; })();
const ACCEPTED = ALL.filter(balanced);
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const parse = (s) => rtn.parse(GRAMMAR, rtn.tokens(s));

const BASE = Object.freeze({
  'recursion.rtn': P('network B accepts a string of brackets exactly when every pair it opens it closes', () => every(ALL, (s) => (rtn.accepts(GRAMMAR, rtn.tokens(s)) === balanced(s)) || 'disagrees')),
  'recursion.dolls': P('n dolls, each inside the last, are n pairs of brackets, and reading them goes n networks deep', () => every(Array.from({ length: 24 }, (_, i) => i + 1), (n) => { const p = parse(nested(n)); return (p.ok && p.depth === n && p.calls === n) || `depth ${p.depth}`; })),
  'recursion.floor': P('every reading bottoms out: its deepest network leaves by the corridor that calls nothing', () => every(ACCEPTED, (s) => {
    const w = walk(parse(s).trace); const deepest = Math.max(...w.map((e) => e.depth));
    return w.some((e) => e.type === 'read' && e.depth === deepest && e.from === 1 && e.state === 3) || 'no floor';
  })),
  'recursion.regress': P('without that corridor the network can only call itself, and accepts no string at all', () => every(ALL, (s) => !rtn.accepts(FLOORLESS, rtn.tokens(s)) || 'accepted')),
  'recursion.stack': P('each call sets a network on the stack and each return takes off the last one set: the stack is as deep as the reader', () => every(ACCEPTED, (s) => {
    const t = parse(s).trace; const st = rtn.stacks(t); const pushed = [];
    for (let i = 0; i < t.length; i += 1) {
      const e = t[i];
      if (e.type === 'call') { pushed.push(i); if (st[i].length !== e.depth) return 'push miscounted'; }
      if (e.type === 'return') { const j = pushed.pop(); if (j === undefined || t[j].depth !== e.depth || st[i].length !== e.depth - 1) return 'not the last one set'; }
    }
    return pushed.length === 0 || 'left open';
  })),
  'recursion.thread': P('after every return the reader stands in the room it left, past the door it went through', () => every(ACCEPTED, (s) => {
    const t = parse(s).trace; const w = walk(t); const open = [];
    for (let i = 0; i < t.length; i += 1) {
      if (t[i].type === 'call' && i > 0) open.push(w[i - 1]);
      if (t[i].type === 'return' && t[i].depth > 1) { const from = open.pop(); if (!from || from.depth !== w[i].depth || from.state !== 1 || w[i].state !== 2) return 'lost the way'; }
    }
    return true;
  })),
});

// ---- recursive sequences (pure) ---------------------------------------------------------------------------------------
/** FIBO by its recursive definition, recording the tree of calls: { value, n, kids: [] } (bottoms at n = 1 and n = 2). */
export function fiboCalls(n, floor = [1, 1]) {
  if (n <= 2) return { n, value: floor[n - 1], kids: [] };
  const a = fiboCalls(n - 1, floor); const b = fiboCalls(n - 2, floor);
  return { n, value: a.value + b.value, kids: [a, b] };
}
/** The same numbers computed forward, two at a time, with no stack at all. */
export const fiboForward = (k, floor = [1, 1]) => { const out = [...floor]; while (out.length < k) out.push(out.at(-1) + out.at(-2)); return out.slice(0, k); };
/** Diagram G: G(0) = 0, G(n) = n − G(G(n − 1)). */
const G_TABLE = (() => { const g = [0]; for (let n = 1; n <= 5000; n += 1) g[n] = n - g[g[n - 1]]; return g; })();
export const G = (n) => G_TABLE[n];
/** The married pair: F(0) = 1, M(0) = 0, F(n) = n − M(F(n − 1)), M(n) = n − F(M(n − 1)). */
export const FM = (() => { const F = [1]; const M = [0]; for (let n = 1; n <= 200; n += 1) { M[n] = n - F[M[n - 1]]; F[n] = n - M[F[n - 1]]; } return Object.freeze({ F: Object.freeze(F), M: Object.freeze(M) }); })();
/** The Q-sequence: Q(1) = Q(2) = 1, Q(n) = Q(n − Q(n − 1)) + Q(n − Q(n − 2)). */
export const Q = (() => { const q = [0, 1, 1]; for (let n = 3; n <= 400; n += 1) q[n] = q[n - q[n - 1]] + q[n - q[n - 2]]; return Object.freeze(q); })();

// ---- the stack of bowls on a spring -----------------------------------------------------------------------------------
export const SPRING = Object.freeze({ base: -2.3, rest: 1.5, step: 0.36 });
/** Where the spring's top stands under k bowls: each bowl presses it down by one step. */
export const springTop = (k) => SPRING.base + SPRING.rest - k * SPRING.step;
/** The height of the k-th bowl (0 at the bottom) when `count` bowls are on the spring. */
export const bowlHeight = (k, count) => springTop(count) + k * SPRING.step;

// ---- the walk the learner takes in the hold ----------------------------------------------------------------------------
/** A configuration: how many symbols are read, and the open networks from the outermost: [{ state, ret }]. */
export const startConfig = () => ({ pos: 0, frames: [{ state: GRAMMAR.networks.B.start, ret: null }] });
export const encode = (c) => `${c.pos}:${c.frames.map((f) => `${f.state}/${f.ret ?? ''}`).join(',')}`;
export const decode = (s) => { const [p, fr] = String(s).split(':'); return { pos: Number(p), frames: (fr ? fr.split(',') : []).map((x) => { const [a, b] = x.split('/'); return { state: Number(a), ret: b === '' ? null : Number(b) }; }) }; };
/** The moves network B allows from a configuration on a string: read the next symbol, call B, or go back up. */
export function movesFrom(c, text, { maxDepth = 5 } = {}) {
  const net = GRAMMAR.networks.B; const top = c.frames.at(-1); const out = [];
  if (!top) return out;
  for (const a of net.arcs) {
    if (a.from !== top.state) continue;
    if (a.label === 'B') { if (c.frames.length < maxDepth) out.push({ label: 'call B', kind: 'call', next: { pos: c.pos, frames: [...c.frames.slice(0, -1), { ...top, ret: a.to }, { state: net.start, ret: null }] } }); }
    else if (text[c.pos] === a.label) out.push({ label: `read ${a.label}`, kind: 'read', next: { pos: c.pos + 1, frames: [...c.frames.slice(0, -1), { ...top, state: a.to }] } });
  }
  if (net.accept.includes(top.state)) {
    if (c.frames.length > 1) { const caller = c.frames.at(-2); out.push({ label: 'back up', kind: 'return', next: { pos: c.pos, frames: [...c.frames.slice(0, -2), { state: caller.ret, ret: null }] } }); }
    else if (c.pos === text.length) out.push({ label: 'finish', kind: 'return', next: { pos: c.pos, frames: [] } });
  }
  return out;
}
export const won = (c, text) => c.frames.length === 0 && c.pos === text.length;
/** A winning path of moves, found by search (the test wins the hold with it). */
export function solve(text) {
  const seen = new Set(); const queue = [[startConfig(), []]];
  while (queue.length) { const [c, path] = queue.shift(); if (won(c, text)) return path; const k = encode(c); if (seen.has(k)) continue; seen.add(k); for (const m of movesFrom(c, text)) queue.push([m.next, [...path, m.label]]); }
  return null;
}
export const HOLD_TEXT = '(()())';

const PHI = (1 + Math.sqrt(5)) / 2;
const countLeaves = (t) => (t.kids.length ? t.kids.reduce((a, k) => a + countLeaves(k), 0) : 1);
const BASE2 = {
  ...BASE,
  'recursion.fern': P('Diagram G grows like a fern: every node n hangs from the smaller node G(n), and each Fibonacci number hangs from the one before it', () => {
    const fib = fiboForward(30).filter((f) => f <= 5000);
    const nodes = every(Array.from({ length: 2000 }, (_, i) => i + 2), (n) => (G(n) < n && G(n) >= 1 && G(n) === Math.floor((n + 1) / PHI)) || `G(${n}) = ${G(n)}`);
    if (!nodes.ok) return nodes;
    const chain = every(fib.slice(2).map((f, i) => [f, fib[i + 1]]), ([f, prev]) => G(f) === prev || `G(${f}) = ${G(f)}`);
    return chain.ok ? { ok: true, cases: nodes.cases + chain.cases } : chain;
  }),
  'recursion.spring': P('each bowl pushed presses the spring one step, so the top bowl stays at one height however deep the stack, and comes off first', () => every(Array.from({ length: 30 }, (_, k) => k + 1), (k) => (Math.abs(bowlHeight(k - 1, k) - bowlHeight(0, 1)) < 1e-12 && springTop(k) < springTop(k - 1)) || `height at ${k}`)),
  'recursion.fibo': P('FIBO by recursion bottoms out in as many floor calls as its value, and agrees with the forward count that needs no stack', () => every(Array.from({ length: 22 }, (_, i) => i + 3), (n) => { const t = fiboCalls(n); return (t.value === fiboForward(n)[n - 1] && countLeaves(t) === t.value) || `FIBO(${n})`; })),
};

// ---- deep dive 1: looking ahead (ep05-d1.js) --------------------------------------------------------------------------
const LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const winner = (b) => { for (const [a, c, d] of LINES3) if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a]; return null; };
const other = (p) => (p === 'X' ? 'O' : 'X');
const place = (b, i, p) => b.slice(0, i) + p + b.slice(i + 1);
/** A rough guess at a position without looking further: rows still open for X minus rows still open for O. */
export const guess = (b) => { let v = 0; for (const l of LINES3) { const cs = l.map((i) => b[i]); if (!cs.includes('O')) v += 1; if (!cs.includes('X')) v -= 1; } return Math.max(-0.9, Math.min(0.9, v / 8)); };
/** Look-ahead: the best value for p, calling itself for the other side one level down; at depth 0 it bottoms out on a guess. */
export function lookahead(b, p, depth, log = null) {
  log?.push(depth);
  const w = winner(b); if (w) return { value: w === 'X' ? 1 : -1, kids: [], move: null, end: true };
  if (!b.includes('.')) return { value: 0, kids: [], end: true };
  if (depth === 0) return { value: guess(b), kids: [], end: false };
  const kids = []; for (let i = 0; i < 9; i += 1) if (b[i] === '.') kids.push({ ...lookahead(place(b, i, p), other(p), depth - 1, log), move: i });
  const pick = p === 'X' ? Math.max(...kids.map((k) => k.value)) : Math.min(...kids.map((k) => k.value));
  return { value: pick, kids, end: false };
}
export const ROOT = 'XOXOOX...';
export const TREE = Object.freeze(lookahead(ROOT, 'X', 9));
export const CUT = Object.freeze(lookahead(ROOT, 'X', 1));
/** Every position of the game, reachable from the empty board. */
const POSITIONS = (() => { const seen = new Set(); const out = []; const go = (b, p) => { if (seen.has(b)) return; seen.add(b); out.push([b, p]); if (winner(b) || !b.includes('.')) return; for (let i = 0; i < 9; i += 1) if (b[i] === '.') go(place(b, i, p), other(p)); }; go('.........', 'X'); return out; })();
/** The same values without recursion: positions filled most first, each from its already-known successors. */
const RETRO = (() => {
  const v = new Map(); const byFill = [...POSITIONS].sort((a, b) => b[0].replace(/\./g, '').length - a[0].replace(/\./g, '').length);
  for (const [b, p] of byFill) {
    const w = winner(b); if (w) { v.set(b, w === 'X' ? 1 : -1); continue; } if (!b.includes('.')) { v.set(b, 0); continue; }
    const vals = []; for (let i = 0; i < 9; i += 1) if (b[i] === '.') vals.push(v.get(place(b, i, p))); v.set(b, p === 'X' ? Math.max(...vals) : Math.min(...vals));
  }
  return v;
})();
// ---- deep dive 2: keys on a stack (ep05-d2.js) -------------------------------------------------------------------------
export const TONIC = 'G';
/** A piece's key changes as stack moves; the key heard is the top; the piece is at rest when only the tonic is left. */
export function playKeys(ops) { let st = [TONIC]; return ops.map((o) => { st = o === 'pop' ? st.slice(0, -1) : [...st, o]; return { op: o, stack: st, key: st.at(-1) ?? null, rest: st.length === 1 }; }); }
export const MODULATE = Object.freeze(['D', 'A']); export const RESOLVE = Object.freeze(['pop', 'pop']); export const PSEUDO = Object.freeze(['D', 'A', 'pop']);

export const PROOFS = Object.freeze({
  ...BASE2,
  'recursion.minimax': P('looking ahead by recursion gives every one of the 5478 positions the same value as working backward from full boards, with no recursion at all', () => every(POSITIONS, ([b, p]) => (lookahead(b, p, 9).value === RETRO.get(b)) || `${b}`)),
  'recursion.lookahead': P('a look-ahead of depth d calls itself only at depth d minus 1 and bottoms out at 0, and once d covers the empty cells it is exact', () => every(POSITIONS.filter((_, i) => i % 7 === 0), ([b, p]) => {
    const log = []; lookahead(b, p, 2, log);
    const steps = log.every((d) => d >= 0 && d <= 2); const empties = [...b].filter((c) => c === '.').length;
    return (steps && lookahead(b, p, empties).value === RETRO.get(b)) || b;
  })),
  'recursion.keys': P('push a key at each modulation and pop at each return: the key heard is always the top, and the piece rests exactly when the stack is back to the tonic', () => {
    const cases = []; const ops = ['D', 'A', 'E', 'pop'];
    const walk = (seq, depth) => { cases.push(seq); if (seq.length < 8) for (const o of ops) { if (o === 'pop' && depth === 0) continue; walk([...seq, o], o === 'pop' ? depth - 1 : depth + 1); } };
    walk([], 0);
    return every(cases, (seq) => { const r = playKeys(seq); let depth = 0; return r.every((e, i) => { depth += seq[i] === 'pop' ? -1 : 1; return e.rest === (depth === 0) && e.key === e.stack.at(-1); }) || 'out of step'; });
  }),
});
