/**
 * Formal systems in general (GEB foundations, station gf01; reused by gf12 and gf26). Pure: no DOM, no clock, no randomness.
 *
 * A system is a finite alphabet, axioms and rule schemas. A schema is written as two patterns over the alphabet and
 * variables: `xI -> xIU` means "any string ending in I may have U appended". A variable is a letter declared in `vars`
 * or, when none are declared, any lowercase Latin letter that is not in the alphabet; by default it stands for any
 * string over the alphabet (empty allowed). An axiom may itself be a schema (pq: `xp-qx-`). This generalises
 * geb/miu.js and geb/pq.js, which the tests use as references.
 *
 *   system({ alphabet, axioms, rules, vars }) -> frozen system (throws RangeError on a vague or malformed rule)
 *   withRule(sys, rule) -> a new system with one more rule
 *   apply(sys, s, ruleName) -> [{ rule, binding, result }]      successors(sys, s) -> each result once, rules in order
 *   isAxiom(sys, s)     layers(sys, steps, { start, maxLen }) -> steps + 1 breadth-first layers
 *   checkDerivation(sys, [s0, rule, s1, ...]) -> { ok, steps } | { ok: false, step, from, rule, to }
 *   countStrings(k, n) -> k^n (BigInt past 2^53)      countStringsBetween(k, lo, hi)
 *   invariantHolds(sys, prop, depth) -> { holds, checked } | { holds: false, counterexample: { string, depth } }
 *   reachableResidues(effects, mod, start) -> sorted residues     residueTable(effects, mod) -> [residue][effect]
 *   search(sys, target, { maxLen, maxNodes }) -> [{ string, rule }] from an axiom to the target, or null
 *   MIU, PQ: the two named systems of GEB chapters 1 and 2
 */

const LOWER = /^[a-z]$/;

function compile(pattern, isVar) {
  return [...String(pattern)].map((c) => (isVar(c) ? { v: c } : { c }));
}

/** Every binding of the pattern's variables that makes it equal s (shortest first for the leftmost variable). */
function matchAll(tokens, s, vars) {
  const out = [];
  const go = (ti, si, bind) => {
    if (ti === tokens.length) { if (si === s.length) out.push({ ...bind }); return; }
    const t = tokens[ti];
    if (t.c !== undefined) { if (s[si] === t.c) go(ti + 1, si + 1, bind); return; }
    if (bind[t.v] !== undefined) { if (s.startsWith(bind[t.v], si)) go(ti + 1, si + bind[t.v].length, bind); return; }
    const spec = vars[t.v];
    for (let end = si + spec.min; end <= s.length; end += 1) {
      const piece = s.slice(si, end);
      if (end > si && !spec.over.includes(s[end - 1])) break;
      bind[t.v] = piece; go(ti + 1, end, bind); delete bind[t.v];
    }
  };
  go(0, 0, {});
  return out;
}

const fill = (tokens, bind) => tokens.map((t) => (t.c !== undefined ? t.c : bind[t.v])).join('');

/**
 * @param {{ alphabet: string, axioms: string[], rules: { name?: string|number, from: string, to: string }[],
 *   vars?: Record<string, { min?: number, over?: string }> }} spec
 */
export function system({ alphabet, axioms, rules, vars } = {}) {
  const A = String(alphabet ?? '');
  if (!A.length) throw new RangeError('a formal system needs an alphabet');
  if (!Array.isArray(rules) || !rules.length) throw new RangeError('a formal system needs at least one rule');
  if (!Array.isArray(axioms) || !axioms.length) throw new RangeError('a formal system needs at least one axiom');
  const declared = vars ? Object.keys(vars) : null;
  const isVar = (c) => (declared ? declared.includes(c) : LOWER.test(c) && !A.includes(c));
  const varSpec = {};
  const note = (c) => {
    if (varSpec[c]) return;
    const v = vars?.[c] ?? {};
    varSpec[c] = Object.freeze({ min: v.min ?? 0, over: v.over ?? A });
  };
  const checkPattern = (p, what) => {
    for (const c of String(p)) {
      if (isVar(c)) note(c);
      else if (!A.includes(c)) throw new RangeError(`${what} "${p}" uses "${c}", which is neither a letter of the alphabet nor a variable`);
    }
  };
  const axiomList = axioms.map((a) => { checkPattern(a, 'axiom'); return compile(a, isVar); });
  const ruleList = rules.map((r, i) => {
    checkPattern(r.from, 'rule'); checkPattern(r.to, 'rule');
    const from = compile(r.from, isVar); const to = compile(r.to, isVar);
    const left = new Set(from.filter((t) => t.v).map((t) => t.v));
    for (const t of to) if (t.v && !left.has(t.v)) throw new RangeError(`rule ${r.from} -> ${r.to}: variable ${t.v} appears only on the right, so the rule is vague`);
    return Object.freeze({ name: r.name ?? i + 1, from, to, text: `${r.from} -> ${r.to}`, spec: { name: r.name, from: r.from, to: r.to } });
  });
  return Object.freeze({ alphabet: A, axioms: Object.freeze(axiomList), axiomText: Object.freeze([...axioms]), rules: Object.freeze(ruleList),
    vars: Object.freeze(varSpec), varsSpec: vars ?? null });
}

/** A new system: the old one with one more rule (the old one is unchanged). */
export function withRule(sys, rule) {
  return system({ alphabet: sys.alphabet, axioms: sys.axiomText, rules: [...sys.rules.map((r) => r.spec), rule], vars: sys.varsSpec ?? undefined });
}

const ruleOf = (sys, name) => {
  const r = sys.rules.find((x) => x.name === name);
  if (!r) throw new RangeError(`no rule ${String(name)}`);
  return r;
};

/** Every way one rule applies to s, one entry per binding of its variables. */
export function apply(sys, s, ruleName) {
  const r = ruleOf(sys, ruleName);
  return matchAll(r.from, String(s), sys.vars).map((binding) => ({ rule: r.name, binding, result: fill(r.to, binding) }));
}

/** All one-step results of s, rules in order, each result once (its first way). */
export function successors(sys, s) {
  const seen = new Set(); const out = [];
  for (const r of sys.rules) for (const step of apply(sys, s, r.name)) if (!seen.has(step.result)) { seen.add(step.result); out.push(step); }
  return out;
}

export function isAxiom(sys, s) {
  return sys.axioms.some((tokens) => matchAll(tokens, String(s), sys.vars).length > 0);
}

/** Every axiom of length at most maxLen (schema axioms are enumerated). */
function axiomsUpTo(sys, maxLen) {
  const out = new Set();
  for (const tokens of sys.axioms) {
    const go = (ti, bind, len) => {
      if (len > maxLen) return;
      if (ti === tokens.length) { out.add(fill(tokens, bind)); return; }
      const t = tokens[ti];
      if (t.c !== undefined || bind[t.v] !== undefined) { go(ti + 1, bind, len + (t.c !== undefined ? 1 : bind[t.v].length)); return; }
      const spec = sys.vars[t.v];
      const words = (n) => (n === 0 ? [''] : words(n - 1).flatMap((w) => [...spec.over].map((c) => w + c)));
      for (let n = spec.min; len + n <= maxLen; n += 1) for (const w of words(n)) { bind[t.v] = w; go(ti + 1, bind, len + n); delete bind[t.v]; }
    };
    go(0, {}, 0);
  }
  return [...out];
}

/** Breadth-first layers: layer k holds the strings first reached in k steps. */
export function layers(sys, steps, { start, maxLen = Infinity } = {}) {
  const first = start !== undefined ? [].concat(start) : axiomsUpTo(sys, Number.isFinite(maxLen) ? maxLen : 64);
  const seen = new Set(first); const out = [first];
  while (out.length <= steps) {
    const next = [];
    for (const s of out.at(-1)) for (const { result } of successors(sys, s)) {
      if (result.length > maxLen || seen.has(result)) continue;
      seen.add(result); next.push(result);
    }
    out.push(next);
    if (!next.length) break;
  }
  return out;
}

/** Checks a stated derivation [s0, rule, s1, rule, s2, ...]: s0 an axiom, each step one the named rule allows. */
export function checkDerivation(sys, chain) {
  if (!Array.isArray(chain) || !chain.length) return { ok: false, step: 0, reason: 'a derivation has lines' };
  if (!isAxiom(sys, chain[0])) return { ok: false, step: 0, from: chain[0], reason: 'a derivation starts at an axiom' };
  let steps = 0;
  for (let i = 0; i + 2 < chain.length; i += 2) {
    const [from, rule, to] = chain.slice(i, i + 3);
    steps += 1;
    if (!apply(sys, from, rule).some((x) => x.result === to)) return { ok: false, step: steps, from, rule, to };
  }
  return { ok: true, steps };
}

const SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const num = (b) => (b <= SAFE ? Number(b) : b);

/** The number of strings of length n over k letters: k^n. */
export const countStrings = (k, n) => num(BigInt(k) ** BigInt(n));

/** The number of strings of length lo..hi over k letters. */
export function countStringsBetween(k, lo, hi) {
  let s = 0n;
  for (let n = lo; n <= hi; n += 1) s += BigInt(k) ** BigInt(n);
  return num(s);
}

/** Does prop hold of every string reachable within depth steps? The first failure in breadth-first order otherwise. */
export function invariantHolds(sys, prop, depth, opts = {}) {
  const L = layers(sys, depth, opts);
  let checked = 0;
  for (let d = 0; d < L.length; d += 1) for (const s of L[d]) {
    checked += 1;
    if (!prop(s)) return { holds: false, counterexample: { string: s, depth: d }, checked };
  }
  return { holds: true, checked };
}

const effectFn = (e) => (typeof e === 'function' ? e : e.mul !== undefined ? (r) => r * e.mul : (r) => r + (e.add ?? 0));
const mod = (a, m) => ((a % m) + m) % m;

/**
 * The residues mod m reachable from start when each rule changes a count by its effect ({ add: k }, { mul: m } or a
 * function). Valid as a statement about strings only when each effect on the residue depends on the residue alone.
 */
export function reachableResidues(effects, m, start) {
  const fns = effects.map(effectFn);
  const seen = new Set([mod(start, m)]); const queue = [mod(start, m)];
  while (queue.length) {
    const r = queue.shift();
    for (const f of fns) { const s = mod(f(r), m); if (!seen.has(s)) { seen.add(s); queue.push(s); } }
  }
  return [...seen].sort((a, b) => a - b);
}

/** [residue][effect] -> the residue after that effect (the exhaustive case table of an invariant proof). */
export function residueTable(effects, m) {
  const fns = effects.map(effectFn);
  return Array.from({ length: m }, (_, r) => fns.map((f) => mod(f(r), m)));
}

/** A shortest derivation of target as [{ string, rule }] (rule null on the axiom), or null within the bounds. */
export function search(sys, target, { maxLen = String(target).length + 4, maxNodes = 200000 } = {}) {
  const goal = String(target);
  const start = axiomsUpTo(sys, maxLen);
  const parent = new Map(start.map((s) => [s, null]));
  let frontier = start; let nodes = start.length;
  const path = (s) => {
    const out = [];
    for (let x = s; ; x = parent.get(x).from) {
      const p = parent.get(x);
      out.unshift({ string: x, rule: p ? p.rule : null });
      if (!p) return out;
    }
  };
  if (parent.has(goal)) return path(goal);
  while (frontier.length && nodes < maxNodes) {
    const next = [];
    for (const s of frontier) for (const { rule, result } of successors(sys, s)) {
      if (result.length > maxLen || parent.has(result)) continue;
      parent.set(result, { from: s, rule }); nodes += 1; next.push(result);
      if (result === goal) return path(goal);
    }
    frontier = next;
  }
  return null;
}

/** GEB's MIU system: axiom MI; 1 xI -> xIU, 2 Mx -> Mxx, 3 III -> U anywhere, 4 UU -> nothing anywhere. */
export const MIU = system({ alphabet: 'MIU', axioms: ['MI'], rules: [
  { name: 1, from: 'xI', to: 'xIU' }, { name: 2, from: 'Mx', to: 'Mxx' }, { name: 3, from: 'xIIIy', to: 'xUy' }, { name: 4, from: 'xUUy', to: 'xy' }] });

/** GEB's pq-system: axioms x p - q x - ; rule x p y q z -> x p y - q z - (x, y, z runs of one or more hyphens). */
const RUN = { min: 1, over: '-' };
export const PQ = system({ alphabet: '-pq', axioms: ['xp-qx-'], vars: { x: RUN, y: RUN, z: RUN }, rules: [{ name: 1, from: 'xpyqz', to: 'xpy-qz-' }] });
