/**
 * Typographical number theory as strings, for GEB lesson 13. Pure. The notation is the one the source article shows:
 * numerals 0, S0, SS0, ...; variables a to e with primes (a′); terms (s+t) and (s·t) always in parentheses; atoms
 * s=t; ~ for not; compounds <x∧y>, <x∨y>, <x⊃y>; quantifiers ∀a: and ∃a:.
 *
 * Checking a formula here is mechanical arithmetic, not proof: a quantifier is only checked over a stated finite
 * range of numbers, and the functions say so by asking for that range.
 *
 *   numeral(n), numberOf(text) -> n | null           parseTerm(text), parse(text) (formula), show(node, { spaced })
 *   value(term, env) -> number                       evaluate(formula, env, [lo, hi]) -> boolean
 *   freeVars(formula) -> names                        substitute(formula, name, term)
 *   instances('∀b:...', [lo, hi]) -> [{ n, instance, left?, right?, holds }]
 *   rewrite(closed term) -> strings, innermost operation first, ending in a numeral       symbols(text) -> count
 */
export const BUILT = true;

const CONN = Object.freeze({ '∧': 'and', '∨': 'or', '⊃': 'imp' });
const CONN_SYM = Object.freeze({ and: '∧', or: '∨', imp: '⊃' });

export const numeral = (n) => `${'S'.repeat(n)}0`;
export function numberOf(text) {
  const s = String(text).replace(/\s/g, '');
  return /^S*0$/.test(s) ? s.length - 1 : null;
}

function reader(text) {
  const s = [...String(text).replace(/\s/g, '')]; let i = 0;
  return {
    peek: () => s[i],
    next: () => s[i++],
    done: () => i >= s.length,
    expect(c) { if (s[i] !== c) throw new SyntaxError(`"${c}" expected at symbol ${i + 1}`); i += 1; },
    variable() {
      if (!/[a-e]/.test(s[i] ?? '')) return null;
      let name = s[i++];
      while (s[i] === '′' || s[i] === "'") { name += '′'; i += 1; }
      return name;
    },
  };
}

function term(r) {
  const c = r.peek();
  if (c === '0') { r.next(); return { t: 'zero' }; }
  if (c === 'S') { r.next(); return { t: 'S', a: term(r) }; }
  if (c === '(') {
    r.next(); const a = term(r); const op = r.next();
    if (op !== '+' && op !== '·' && op !== '*') throw new SyntaxError('a term in parentheses joins two terms with + or ·');
    const b = term(r); r.expect(')');
    return { t: op === '+' ? '+' : '·', a, b };
  }
  const v = r.variable();
  if (v) return { t: 'var', name: v };
  throw new SyntaxError('a term is missing');
}

function formula(r) {
  const c = r.peek();
  if (c === '~') { r.next(); return { f: 'not', a: formula(r) }; }
  if (c === '∀' || c === '∃') {
    r.next(); const v = r.variable();
    if (!v) throw new SyntaxError('a quantifier names a variable');
    r.expect(':');
    return { f: c === '∀' ? 'all' : 'some', v, a: formula(r) };
  }
  if (c === '<') {
    r.next(); const a = formula(r); const k = CONN[r.next()];
    if (!k) throw new SyntaxError('a compound joins two formulas with ∧, ∨ or ⊃');
    const b = formula(r); r.expect('>');
    return { f: k, a, b };
  }
  const a = term(r); r.expect('='); const b = term(r);
  return { f: 'eq', a, b };
}

const whole = (fn) => (text) => {
  if (text && typeof text === 'object') return text;
  const r = reader(text); const node = fn(r);
  if (!r.done()) throw new SyntaxError('the string goes on after a complete expression');
  return node;
};
export const parseTerm = whole(term);
export const parse = whole(formula);

export function show(node, { spaced = false } = {}) {
  const sp = spaced ? ' ' : '';
  const go = (x) => {
    switch (x.t ?? x.f) {
      case 'zero': return '0';
      case 'S': return `S${go(x.a)}`;
      case 'var': return x.name;
      case '+': case '·': return `(${go(x.a)}${sp}${x.t}${sp}${go(x.b)})`;
      case 'eq': return `${go(x.a)}${sp}=${sp}${go(x.b)}`;
      case 'not': return `~${go(x.a)}`;
      case 'all': return `∀${x.v}:${go(x.a)}`;
      case 'some': return `∃${x.v}:${go(x.a)}`;
      default: return `<${go(x.a)}${sp}${CONN_SYM[x.f]}${sp}${go(x.b)}>`;
    }
  };
  return go(node);
}

export function value(t, env = {}) {
  const go = (x) => {
    if (x.t === 'zero') return 0;
    if (x.t === 'S') return go(x.a) + 1;
    if (x.t === 'var') { if (!Number.isInteger(env[x.name])) throw new RangeError(`the variable ${x.name} has no value`); return env[x.name]; }
    return x.t === '+' ? go(x.a) + go(x.b) : go(x.a) * go(x.b);
  };
  return go(parseTerm(t));
}

const checkRange = (range) => {
  if (!(Array.isArray(range) && range.length === 2 && range.every(Number.isInteger) && range[0] >= 0 && range[0] <= range[1])) throw new RangeError('a quantifier is checked only over a stated range [lo, hi]');
};

export function evaluate(f, env = {}, range) {
  const go = (x, e) => {
    switch (x.f) {
      case 'eq': return value(x.a, e) === value(x.b, e);
      case 'not': return !go(x.a, e);
      case 'and': return go(x.a, e) && go(x.b, e);
      case 'or': return go(x.a, e) || go(x.b, e);
      case 'imp': return !go(x.a, e) || go(x.b, e);
      default: {
        checkRange(range);
        const ns = Array.from({ length: range[1] - range[0] + 1 }, (_, k) => range[0] + k);
        const at = (n) => go(x.a, { ...e, [x.v]: n });
        return x.f === 'all' ? ns.every(at) : ns.some(at);
      }
    }
  };
  return go(parse(f), env);
}

export function freeVars(f) {
  const out = new Set();
  const goT = (x, bound) => { if (x.t === 'var') { if (!bound.has(x.name)) out.add(x.name); } else if (x.a) { goT(x.a, bound); if (x.b) goT(x.b, bound); } };
  const goF = (x, bound) => {
    if (x.f === 'eq') { goT(x.a, bound); goT(x.b, bound); return; }
    if (x.f === 'all' || x.f === 'some') { goF(x.a, new Set([...bound, x.v])); return; }
    goF(x.a, bound); if (x.b) goF(x.b, bound);
  };
  goF(parse(f), new Set());
  return [...out].sort();
}

export const isClosedTerm = (t) => { const go = (x) => x.t !== 'var' && (!x.a || go(x.a)) && (!x.b || go(x.b)); return go(parseTerm(t)); };

/** The formula with every free occurrence of a variable replaced by a term. */
export function substitute(f, name, t) {
  const by = parseTerm(t);
  const goT = (x) => (x.t === 'var' ? (x.name === name ? by : x) : x.a ? { ...x, a: goT(x.a), ...(x.b ? { b: goT(x.b) } : {}) } : x);
  const goF = (x) => {
    if (x.f === 'eq') return { ...x, a: goT(x.a), b: goT(x.b) };
    if (x.f === 'all' || x.f === 'some') return x.v === name ? x : { ...x, a: goF(x.a) };
    return { ...x, a: goF(x.a), ...(x.b ? { b: goF(x.b) } : {}) };
  };
  return goF(parse(f));
}

/** Each instance of ∀v:φ for v = lo..hi, with numerals put in, its two sides' values (if φ is an equation) and whether it holds. */
export function instances(f, range) {
  const node = parse(f);
  if (node.f !== 'all') throw new RangeError('instances are taken of a universal formula ∀v:φ');
  checkRange(range);
  return Array.from({ length: range[1] - range[0] + 1 }, (_, k) => {
    const n = range[0] + k; const inst = substitute(node.a, node.v, numeral(n));
    const row = { n, instance: show(inst), holds: evaluate(inst, {}, range) };
    if (inst.f === 'eq' && freeVars(inst).length === 0) { row.left = value(inst.a); row.right = value(inst.b); }
    return row;
  });
}

const isNumeral = (x) => x.t === 'zero' || (x.t === 'S' && isNumeral(x.a));
const numeralNode = (n) => parseTerm(numeral(n));

/** A closed term rewritten one operation at a time, innermost and leftmost first, until it is a numeral. */
export function rewrite(t) {
  let node = parseTerm(t);
  if (!isClosedTerm(node)) throw new RangeError('only a closed term (no variables) can be rewritten to a numeral');
  const step = (x) => {
    if (x.t === 'zero') return null;
    if (x.t === 'S') { const a = step(x.a); return a ? { t: 'S', a } : null; }
    if (isNumeral(x.a) && isNumeral(x.b)) return numeralNode(value(x));
    const a = step(x.a);
    if (a) return { ...x, a };
    const b = step(x.b);
    return b ? { ...x, b } : null;
  };
  const out = [show(node)];
  for (let next = step(node); next; next = step(node)) { node = next; out.push(show(node)); }
  return out;
}

/** How many typographical symbols a string has (spaces are not symbols). */
export const symbols = (text) => [...String(text)].filter((c) => !/\s/.test(c)).length;
