/**
 * Computations for episode 1's planned deep dives (ep01-d2 onwards): random walks of the count of I, candidate
 * invariants, sieves over all strings, backward searches in the pq- and MIU-systems, counts of routes, level statistics,
 * a guided search, the length rules, successor sets, and the Zeno sums. Pure: no DOM, no clock; randomness is seeded.
 */
import * as miu from './miu.js';
import * as pq from './pq.js';

/** A seeded generator (LCG on 32 bits): same seed, same run. */
export function seeded(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

/** n random legal moves from MI, never past maxLength (a walk with no legal move left starts again at MI): the strings visited. */
export function walk(seed, n, { maxLength = 14 } = {}) {
  const rnd = seeded(seed); const out = [miu.AXIOM]; let s = miu.AXIOM;
  for (let k = 0; k < n; k += 1) {
    const moves = miu.RULES.flatMap((r) => miu.apply(s, r)).filter((m) => m.result.length <= maxLength);
    s = moves.length ? moves[Math.floor(rnd() * moves.length)].result : miu.AXIOM; out.push(s);
  }
  return out;
}

/** Every theorem within `steps` steps of MI. */
export function theoremsWithin(steps, opts) { return miu.layers(miu.AXIOM, steps + 1, opts).flat(); }

/** Candidate properties a player might try as an invariant against MU. */
export const CANDIDATES = Object.freeze([
  ['count of I leaves 1 or 2 on division by 3', (s) => miu.countI(s) % 3 !== 0],
  ['begins with M', (s) => s[0] === 'M'],
  ['exactly one M', (s) => [...s].filter((c) => c === 'M').length === 1],
  ['ends in I', (s) => s.endsWith('I')],
  ['length is even', (s) => s.length % 2 === 0],
  ['length is at most 9', (s) => s.length <= 9],
  ['count of I is odd', (s) => miu.countI(s) % 2 === 1],
  ['count of I is 1', (s) => miu.countI(s) === 1],
  ['no U at all', (s) => !s.includes('U')],
  ['count of U is even', (s) => [...s].filter((c) => c === 'U').length % 2 === 0],
  ['at least one I', (s) => miu.countI(s) >= 1],
  ['no two U in a row', (s) => !s.includes('UU')],
  ['no three I in a row', (s) => !s.includes('III')],
  ['second letter is I', (s) => s[1] === 'I'],
  ['more I than U', (s) => miu.countI(s) > s.length - 1 - miu.countI(s)],
  ['count of I is a power of two', (s) => { const n = miu.countI(s); return n > 0 && (n & (n - 1)) === 0; }],
  ['count of I leaves 1 on division by 3', (s) => miu.countI(s) % 3 === 1],
  ['length leaves 2 on division by 3', (s) => s.length % 3 === 2],
  ['count of I is not 0 mod 2', (s) => miu.countI(s) % 2 !== 0],
  ['length is at most 2', (s) => s.length <= 2],
  ['count of I leaves 1 or 3 on division by 4', (s) => miu.countI(s) % 4 === 1 || miu.countI(s) % 4 === 3],
]);
/** The three checks for a candidate: true of MI, kept by every rule (on every string up to maxLen that has it), false of MU. */
export function invariantChecks(test, maxLen = 9) {
  const holdsAxiom = test(miu.AXIOM);
  const kept = allStrings(maxLen).every((s) => !test(s) || miu.RULES.every((r) => miu.apply(s, r).every((m) => test(m.result))));
  return { holdsAxiom, kept, ruleOutMU: !test('MU') };
}
/** Candidates that pass all three checks. */
export const survivors = (maxLen = 9) => CANDIDATES.filter(([, t]) => { const c = invariantChecks(t, maxLen); return c.holdsAxiom && c.kept && c.ruleOutMU; }).map(([n]) => n);

/** Every string over M, I, U of length 1 to maxLen. */
export function allStrings(maxLen) {
  const out = []; let layer = [''];
  for (let L = 1; L <= maxLen; L += 1) { layer = layer.flatMap((s) => ['M', 'I', 'U'].map((c) => s + c)); out.push(...layer); }
  return out;
}
/** The first-letter sieve: says no to strings not beginning with M, and cannot answer the rest. */
export const firstLetter = (s) => (s[0] === 'M' ? 'maybe' : 'no');
/** The sieve of threes (the decision procedure): shape M then I and U, and a count of I not divisible by three. */
export const sieveOfThrees = (s) => (miu.derivable(s) ? 'yes' : 'no');
/** Sieve statistics over all strings up to maxLen. */
export function sieveStats(maxLen = 7) {
  const all = allStrings(maxLen); const theorems = all.filter((s) => miu.derivable(s));
  const maybe = all.filter((s) => firstLetter(s) === 'maybe');
  return { total: all.length, theorems: theorems.length, firstNo: all.length - maybe.length, maybe: maybe.length, maybeNonTheorems: maybe.filter((s) => !miu.derivable(s)).length };
}

/** pq backward: strip one hyphen from the middle and last groups until an axiom or a dead end. Returns { theorem, steps }. */
export function pqBackward(s) {
  let t = pq.parse(s); if (!t) return { theorem: false, steps: 0 };
  let steps = 0;
  for (;;) {
    if (t.y === 1 && t.z === t.x + 1) return { theorem: true, steps };
    if (t.y <= 1 || t.z <= 1) return { theorem: false, steps };
    t = { x: t.x, y: t.y - 1, z: t.z - 1 }; steps += 1;
  }
}

/** Every string one reversed MIU rule turns s into (its possible parents). */
export function parents(s) {
  const out = new Set();
  if (s.endsWith('IU')) out.add(s.slice(0, -1));
  const tail = s.slice(1); if (s[0] === 'M' && tail.length % 2 === 0 && tail.length && tail.slice(0, tail.length / 2) === tail.slice(tail.length / 2)) out.add(`M${tail.slice(0, tail.length / 2)}`);
  for (let i = 1; i < s.length; i += 1) if (s[i] === 'U') out.add(`${s.slice(0, i)}III${s.slice(i + 1)}`);
  for (let i = 1; i <= s.length; i += 1) out.add(`${s.slice(0, i)}UU${s.slice(i)}`);
  return [...out];
}
/** Backward layers from a target: per depth the count of new ancestors and the longest. */
export function ancestorLayers(target, depth) {
  const seen = new Set([target]); let layer = [target]; const out = [];
  for (let d = 1; d <= depth; d += 1) {
    const next = []; for (const s of layer) for (const p of parents(s)) if (!seen.has(p)) { seen.add(p); next.push(p); }
    out.push({ depth: d, count: next.length, longest: Math.max(...next.map((s) => s.length)) }); layer = next;
  }
  return out;
}

/** Number of distinct derivations (sequences of strings) from MI to target in at most `steps` steps. */
export function routeCount(target, steps) {
  let ways = new Map([[miu.AXIOM, 1]]); let total = target === miu.AXIOM ? 1 : 0;
  for (let k = 1; k <= steps; k += 1) {
    const next = new Map();
    for (const [s, w] of ways) for (const r of miu.RULES) for (const m of miu.apply(s, r)) next.set(m.result, (next.get(m.result) ?? 0) + w);
    total += next.get(target) ?? 0; ways = next;
  }
  return total;
}

/** New strings, repeats and the longest string per level, for levels 1 to count. */
export function levelStats(count) {
  const seen = new Set([miu.AXIOM]); let layer = [miu.AXIOM]; const out = [];
  for (let k = 1; k <= count; k += 1) {
    const next = []; let repeats = 0; let longest = 0;
    for (const s of layer) for (const m of miu.successors(s)) { longest = Math.max(longest, m.result.length); if (seen.has(m.result)) repeats += 1; else { seen.add(m.result); next.push(m.result); } }
    out.push({ level: k, fresh: next.length, repeats, longest }); layer = next;
  }
  return out;
}

/** Breadth-first search to a target: strings expanded before it is found (null when not found within maxLength). */
export function blindCost(target, maxLength = 16) {
  const seen = new Set([miu.AXIOM]); let frontier = [miu.AXIOM]; let expanded = 0;
  while (frontier.length) {
    const next = [];
    for (const s of frontier) { if (s === target) return expanded; expanded += 1; for (const m of miu.successors(s)) if (m.result.length <= maxLength && !seen.has(m.result)) { seen.add(m.result); next.push(m.result); } }
    frontier = next;
  }
  return null;
}
/** A search guided by the count of I: it refuses a target whose count is a multiple of three at once (0 strings expanded). */
export function guidedCost(target, maxLength = 16) { return miu.derivable(target) ? blindCost(target, maxLength) : 0; }

/** The four length rules: lengths after one move of each rule that applies. */
export function lengthsAfter(s) { return miu.RULES.flatMap((r) => miu.apply(s, r).map((m) => ({ rule: r, from: s.length, to: m.result.length }))); }

/** The book's derivation of MUIIU (with line 3 corrected to MIIII) and its rules. */
export const BOOK_MUIIU = Object.freeze(['MI', 2, 'MII', 2, 'MIIII', 1, 'MIIIIU', 3, 'MUIU', 2, 'MUIUUIU', 4, 'MUIIU']);

/** Exact partial sums as fractions [num, den] (BigInt): halves 1/2 + ... + 1/2^n and tenths 10 + 1 + ... + 10/10^n. */
export function halves(n) { const den = 2n ** BigInt(n); return [den - 1n, den]; }
export function tenths(n) { const den = 10n ** BigInt(n - 1); let num = 0n; for (let k = 0; k < n; k += 1) num += 10n * den / 10n ** BigInt(k); return [num, den]; }

/** Initials of a phrase, by rule: the first letter of each word, upper case. */
export const initials = (phrase) => phrase.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join('');

/** Sides and edges of a strip with h half twists: one side and one edge when h is odd, two of each when even. */
export function strip(h) {
  // Walk the core circle once: each half twist swaps the faces. Returning to the start on the other face joins them.
  let face = 0; for (let k = 0; k < h; k += 1) face = 1 - face;
  return face === 1 ? { sides: 1, edges: 1 } : { sides: 2, edges: 2 };
}

/** Breadth-first search for a target among strings of at most maxLength letters: { found, expanded }. Without the cap
 *  the search for a non-theorem would never end; with it, it ends only after exhausting the capped space. */
export function blindSearch(target, maxLength = 12) {
  const seen = new Set([miu.AXIOM]); let frontier = [miu.AXIOM]; let expanded = 0;
  while (frontier.length) {
    const next = [];
    for (const s of frontier) { if (s === target) return { found: true, expanded }; expanded += 1; for (const m of miu.successors(s)) if (m.result.length <= maxLength && !seen.has(m.result)) { seen.add(m.result); next.push(m.result); } }
    frontier = next;
  }
  return { found: false, expanded };
}
/** Theorems reached within `steps` steps from a set of axioms (none, one or several). */
export function reachedFrom(axioms, steps) {
  const seen = new Set(axioms); let fr = [...axioms];
  for (let k = 0; k < steps; k += 1) { const nx = []; for (const s of fr) for (const m of miu.successors(s)) if (!seen.has(m.result)) { seen.add(m.result); nx.push(m.result); } fr = nx; }
  return [...seen];
}

/** The unobservant program: list theorems breadth-first and stop when U appears. Returns how many it listed in `budget`
 *  steps and whether it stopped (it never does: every theorem begins with M). */
export function listUntilU(budget) {
  const seen = new Set([miu.AXIOM]); const queue = [miu.AXIOM]; let listed = 0;
  while (queue.length && listed < budget) {
    const s = queue.shift(); listed += 1; if (s === 'U') return { stopped: true, listed };
    for (const m of miu.successors(s)) if (!seen.has(m.result)) { seen.add(m.result); queue.push(m.result); }
  }
  return { stopped: false, listed };
}
/** A question sorter: 'yes', 'no', or 'ill-posed' when the thing asked about is not a string of the system. */
export const sortQuestion = (s) => (!/^[MIU]+$/.test(s) ? 'ill-posed' : miu.derivable(s) ? 'yes' : 'no');

// ---- chapter XVIII: searching, representing ------------------------------------------------------------------------------
/** Backward chaining over facts and rules (rule: { if: [goals], then: goal }): 'yes' when the goal is shown, else 'unknown'. */
export function backchain(goal, facts, rules, depth = 8) {
  if (facts.includes(goal)) return 'yes';
  if (depth === 0) return 'unknown';
  for (const r of rules) if (r.then === goal && r.if.every((g) => backchain(g, facts, rules, depth - 1) === 'yes')) return 'yes';
  return 'unknown';
}
/** The dog's yard (feet): fence along y = 0 except a gate at x = 50; dog at (0, -5), bone at (0, 5). */
export const YARD = Object.freeze({ dog: [0, -5], bone: [0, 5], gate: [50, 0] });
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Shortest distance to the bone without crossing the fence: straight if on the bone's side, else via the gate. */
export const pathDistance = (p) => (p[1] >= 0 ? d2(p, YARD.bone) : d2(p, YARD.gate) + d2(YARD.gate, YARD.bone));
export const straightDistance = (p) => d2(p, YARD.bone);
/** n positions along the clever dog's walk: dog to gate, then gate to bone (equal steps by length). */
export function walkPositions(n) {
  const a = d2(YARD.dog, YARD.gate); const b = d2(YARD.gate, YARD.bone); const out = [];
  for (let k = 0; k < n; k += 1) {
    const s = ((a + b) * k) / (n - 1);
    const p = s <= a ? YARD.dog.map((x, i) => x + (YARD.gate[i] - x) * (s / a)) : YARD.gate.map((x, i) => x + (YARD.bone[i] - x) * ((s - a) / b));
    out.push(p);
  }
  return out;
}
/** Primes up to n (sieve). */
export function primes(n) { const is = new Uint8Array(n + 1).fill(1); is[0] = 0; is[1] = 0; for (let i = 2; i * i <= n; i += 1) if (is[i]) for (let j = i * i; j <= n; j += i) is[j] = 0; return [...is.keys()].filter((i) => is[i]); }
/** A Goldbach pair p + q = n (p ≤ q, both prime), or null. */
export function goldbach(n) { const ps = new Set(primes(n)); for (const p of ps) if (p <= n / 2 && ps.has(n - p)) return [p, n - p]; return null; }
