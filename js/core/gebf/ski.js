/**
 * Combinators and the λ-calculus: S, K, I as rewriting, and Turing's fixed-point combinator Θ (GEB foundations, Board 5,
 * station gf17, dive gf17d1). Pure: no DOM, no clock, no randomness; fresh names are numbered per call, so every result
 * is the same on every run. Heavy results (factorial on Church numerals) are cached.
 *
 * Combinator terms: an atom (S, K, I or a lowercase variable) or an application [f, a]. Rules: I x -> x, K x y -> x,
 * S x y z -> x z (y z), always at the leftmost-outermost redex.
 *   parse(text) · show(term) · step(term) -> next term or null · normalize(term, max = 200) -> [nf, steps]
 *   isNormal(term) · trace(term, max = 50) -> [terms] · abstract(v, term) (bracket abstraction) · leaves(term)
 *   RIGOR_TERMS: 24 closed terms with hand-derived normal forms
 * λ-terms: { t: 'v', n } | { t: 'l', n, b } | { t: 'a', f, a }, normal-order β-reduction, capture-avoiding substitution.
 *   parseLambda(text) · showLambda(term) · betaStep(term) · betaNormalize(term, max = 200) -> { term, steps, normal }
 *   size(term) · alphaEqual(m, n)
 *   THETA = A A, A = λx.λy.y (x x y) · theta(f) -> { trace, steps: 2, equal } (Θ f -> f (Θ f))
 *   THETA_SKI (Θ by bracket abstraction, 32 leaves) · thetaSki(f) -> { steps, again, headIsF }
 *   thetaNot(max) -> { normal, steps, size, sizes } · factorial(n) -> { value, steps } (Θ F on Church numerals, cached)
 *   THETA_ARGS: 20 different arguments f for the rigor check of Θ f -> f (Θ f)
 */

// ---------- combinators ----------
const COMBINATORS = new Set(['S', 'K', 'I']);
const ap = (f, ...args) => args.reduce((x, a) => [x, a], f);
const isApp = Array.isArray;

function tokens(text, pattern) {
  const out = String(text).match(pattern) ?? [];
  if (out.join('') !== String(text).replace(/\s+/g, '')) throw new RangeError(`unreadable term: ${text}`);
  return out;
}

/** Parse a combinator term: S, K, I, lowercase variables, brackets; application is left-associative. */
export function parse(text) {
  const toks = tokens(text, /[SKI]|[a-z][a-z0-9']*|\(|\)/g);
  let i = 0;
  const atom = () => {
    const t = toks[i];
    if (t === undefined || t === ')') throw new RangeError(`a term is missing in: ${text}`);
    i += 1;
    if (t !== '(') return t;
    const e = expr();
    if (toks[i] !== ')') throw new RangeError(`a bracket is not closed in: ${text}`);
    i += 1;
    return e;
  };
  const expr = () => { let e = atom(); while (i < toks.length && toks[i] !== ')') e = [e, atom()]; return e; };
  const e = expr();
  if (i !== toks.length) throw new RangeError(`unexpected ) in: ${text}`);
  return e;
}

/** Left-associative application, brackets only around an argument that is itself an application. */
export const show = (x) => (isApp(x) ? `${show(x[0])} ${isApp(x[1]) ? `(${show(x[1])})` : x[1]}` : x);

function spine(x) { const args = []; let h = x; while (isApp(h)) { args.unshift(h[1]); h = h[0]; } return { head: h, args }; }

/** One leftmost-outermost step, or null when the term is in normal form. */
export function step(x) {
  const { head, args } = spine(x);
  if (head === 'I' && args.length >= 1) return ap(args[0], ...args.slice(1));
  if (head === 'K' && args.length >= 2) return ap(args[0], ...args.slice(2));
  if (head === 'S' && args.length >= 3) return ap([args[0], args[2]], [args[1], args[2]], ...args.slice(3));
  for (let i = 0; i < args.length; i += 1) {
    const s = step(args[i]);
    if (s !== null) { const c = args.slice(); c[i] = s; return ap(head, ...c); }
  }
  return null;
}

export const isNormal = (x) => step(x) === null;

/** Reduce until normal or until max steps: [the term reached, the steps taken]. A cut term is not normal (isNormal). */
export function normalize(x, max = 200) {
  let k = 0;
  for (; k < max; k += 1) { const s = step(x); if (s === null) return [x, k]; x = s; }
  return [x, k];
}

export function trace(x, max = 50) {
  const out = [x];
  for (let k = 0; k < max; k += 1) { const s = step(out.at(-1)); if (s === null) break; out.push(s); }
  return out;
}

const occurs = (x, v) => (isApp(x) ? occurs(x[0], v) || occurs(x[1], v) : x === v);
/** Bracket abstraction [v]x: [v]v = I; [v]x = K x when v does not occur in x; [v](m n) = S ([v]m) ([v]n). */
export function abstract(v, x) {
  if (x === v) return 'I';
  if (!occurs(x, v)) return ['K', x];
  return [['S', abstract(v, x[0])], abstract(v, x[1])];
}

export const leaves = (x) => (isApp(x) ? leaves(x[0]) + leaves(x[1]) : 1);

/** 24 closed terms and their normal forms, each derived by hand from the three rules (the rigor scene of gf17d1). */
export const RIGOR_TERMS = Object.freeze([
  ['I I', 'I'], ['I K', 'K'], ['K I S', 'I'], ['K K I', 'K'], ['S K K I', 'I'], ['S K S K', 'K'], ['S I I I', 'I'],
  ['K (I I)', 'K I'], ['S (K I)', 'S (K I)'], ['S K I K', 'K'], ['S (K S) K', 'S (K S) K'], ['K I K S', 'S'],
  ['S S K I', 'S I (K I)'], ['I (S K)', 'S K'], ['S K (S K) S', 'S'], ['K (K I) S K', 'I'], ['S (K K) I S', 'K S'],
  ['S I I (K I)', 'I'], ['S (S K) K I', 'K I'], ['I I I I', 'I'], ['S K K (S K K)', 'S K K'], ['K S I K I', 'S K I'],
  ['S (K (S I)) K I', 'S I (K I)'], ['S I K K', 'K (K K)'],
].map(Object.freeze));

// ---------- λ-terms ----------
const V = (n) => ({ t: 'v', n });
const L = (n, b) => ({ t: 'l', n, b });
const A = (f, a) => ({ t: 'a', f, a });

/** Parse a λ-term: λx.M or \x.M (λx y.M for several), variables, brackets; the body of λ reaches as far right as it can. */
export function parseLambda(text) {
  const toks = tokens(text, /λ|\\|\.|\(|\)|[A-Za-z][A-Za-z0-9_']*/g);
  let i = 0;
  const atom = () => {
    const t = toks[i];
    if (t === undefined || t === ')' || t === '.') throw new RangeError(`a term is missing in: ${text}`);
    i += 1;
    if (t === '(') {
      const e = expr();
      if (toks[i] !== ')') throw new RangeError(`a bracket is not closed in: ${text}`);
      i += 1;
      return e;
    }
    if (t === 'λ' || t === '\\') {
      const vs = [];
      while (toks[i] !== '.') { if (toks[i] === undefined || /[().λ\\]/.test(toks[i])) throw new RangeError(`bad binder in: ${text}`); vs.push(toks[i]); i += 1; }
      if (!vs.length) throw new RangeError(`λ binds nothing in: ${text}`);
      i += 1;
      return vs.reduceRight((b, v) => L(v, b), expr());
    }
    return V(t);
  };
  const expr = () => { let e = atom(); while (i < toks.length && toks[i] !== ')') e = A(e, atom()); return e; };
  const e = expr();
  if (i !== toks.length) throw new RangeError(`unexpected ) in: ${text}`);
  return e;
}

export function showLambda(m) {
  if (m.t === 'v') return m.n;
  if (m.t === 'l') return `λ${m.n}.${showLambda(m.b)}`;
  const f = m.f.t === 'l' ? `(${showLambda(m.f)})` : showLambda(m.f);
  const a = m.a.t === 'v' ? m.a.n : `(${showLambda(m.a)})`;
  return `${f} ${a}`;
}

export const size = (m) => (m.t === 'v' ? 1 : m.t === 'l' ? 1 + size(m.b) : 1 + size(m.f) + size(m.a));

function freeVars(m) {
  const out = new Set();
  const go = (x, bound) => {
    if (x.t === 'v') { if (!bound.has(x.n)) out.add(x.n); return; }
    if (x.t === 'l') { const b = new Set(bound); b.add(x.n); go(x.b, b); return; }
    go(x.f, bound); go(x.a, bound);
  };
  go(m, new Set());
  return out;
}

/** m[x := n], renaming a binder that would capture a free variable of n; fresh() numbers the new names. */
function subst(m, x, n, fv, fresh) {
  if (m.t === 'v') return m.n === x ? n : m;
  if (m.t === 'a') { const f = subst(m.f, x, n, fv, fresh); const a = subst(m.a, x, n, fv, fresh); return f === m.f && a === m.a ? m : A(f, a); }
  if (m.n === x) return m;
  if (fv.has(m.n)) {
    const y = `${m.n}′${fresh()}`;
    return L(y, subst(subst(m.b, m.n, V(y), new Set([y]), fresh), x, n, fv, fresh));
  }
  const b = subst(m.b, x, n, fv, fresh);
  return b === m.b ? m : L(m.n, b);
}

function betaWith(m, fresh) {
  if (m.t === 'a' && m.f.t === 'l') return subst(m.f.b, m.f.n, m.a, freeVars(m.a), fresh);
  if (m.t === 'a') {
    const f = betaWith(m.f, fresh); if (f) return A(f, m.a);
    const a = betaWith(m.a, fresh); return a ? A(m.f, a) : null;
  }
  if (m.t === 'l') { const b = betaWith(m.b, fresh); return b ? L(m.n, b) : null; }
  return null;
}

const counter = () => { let k = 0; return () => { k += 1; return k; }; };

/** One normal-order (leftmost-outermost) β-step, or null in normal form. */
export const betaStep = (m) => betaWith(m, counter());

export function betaNormalize(m, max = 200) {
  const fresh = counter();
  let k = 0;
  for (; k < max; k += 1) { const n = betaWith(m, fresh); if (!n) return { term: m, steps: k, normal: true }; m = n; }
  return { term: m, steps: k, normal: betaWith(m, fresh) === null };
}

/** Equal up to renaming of bound variables (compared through de Bruijn indices). */
export function alphaEqual(m, n) {
  const go = (x, y, bx, by) => {
    if (x.t !== y.t) return false;
    if (x.t === 'v') {
      const i = bx.lastIndexOf(x.n); const j = by.lastIndexOf(y.n);
      return i < 0 && j < 0 ? x.n === y.n : i >= 0 && j >= 0 && bx.length - i === by.length - j;
    }
    if (x.t === 'l') return go(x.b, y.b, [...bx, x.n], [...by, y.n]);
    return go(x.f, y.f, bx, by) && go(x.a, y.a, bx, by);
  };
  return go(m, n, [], []);
}

const deepFreeze = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(deepFreeze); Object.freeze(x); } return x; };

const A_TERM = parseLambda('λx.λy.y (x x y)');
/** Turing's fixed-point combinator Θ = A A with A = λx.λy.y (x x y). */
export const THETA = deepFreeze(A(A_TERM, A_TERM));

/** Θ f, two normal-order β-steps, and whether the result is f (Θ f) up to renaming. */
export function theta(f) {
  const fresh = counter();
  const tr = [A(THETA, f)];
  for (let k = 0; k < 2; k += 1) tr.push(betaWith(tr.at(-1), fresh));
  return { trace: tr, steps: 2, equal: alphaEqual(tr[2], A(f, A(THETA, f))) };
}

const A_SKI = abstract('x', abstract('y', ['y', [['x', 'x'], 'y']]));
/** Θ as a pure combinator: A by bracket abstraction, applied to itself (32 leaves). */
export const THETA_SKI = deepFreeze([A_SKI, A_SKI]);

const headIs = (x, f) => isApp(x) && x[0] === f;
/** Head-reduce Θc f until its head is f (steps), then reduce that argument until its head is f again (again). */
export function thetaSki(f, max = 200) {
  let x = [THETA_SKI, f]; let steps = 0;
  while (!headIs(x, f) && steps < max) { x = step(x); steps += 1; }
  let y = x[1]; let again = 0;
  while (!headIs(y, f) && again < max) { y = step(y); again += 1; }
  return { steps, again, headIsF: headIs(x, f) && headIs(y, f) };
}

const TRUE_TERM = parseLambda('λx.λy.x');
const FALSE_TERM = parseLambda('λx.λy.y');
const NOT_TERM = A(A(V('b'), FALSE_TERM), TRUE_TERM);
/** Θ (λb.b false true): normal-order reduction cut at max steps; sizes of the first 13 terms. */
export function thetaNot(max = 200) {
  const fresh = counter();
  let m = A(THETA, L('b', NOT_TERM));
  const sizes = [];
  let steps = 0; let normal = false;
  for (; steps < max; steps += 1) {
    if (sizes.length < 13) sizes.push(size(m));
    const n = betaWith(m, fresh);
    if (!n) { normal = true; break; }
    m = n;
  }
  return { normal, steps, size: size(m), sizes };
}

// ---------- factorial as a fixed point ----------
const DEF = new Map();
const define = (name, text) => {
  const resolve = (m) => (m.t === 'v' ? (DEF.get(m.n) ?? m) : m.t === 'l' ? L(m.n, resolve(m.b)) : A(resolve(m.f), resolve(m.a)));
  DEF.set(name, resolve(parseLambda(text)));
};
define('TRUE', 'λx y.x'); define('FALSE', 'λx y.y'); define('ONE', 'λf x.f x');
define('MULT', 'λm n f.m (n f)'); define('PRED', 'λn f x.n (λg h.h (g f)) (λu.x) (λu.u)');
define('ISZERO', 'λn.n (λz.FALSE) TRUE');
define('F', 'λr n.ISZERO n ONE (MULT n (r (PRED n)))');

const church = (k) => { let b = V('x'); for (let i = 0; i < k; i += 1) b = A(V('f'), b); return L('f', L('x', b)); };
function unchurch(m) {
  if (m.t !== 'l' || m.b.t !== 'l') return null;
  const f = m.n; const x = m.b.n; let b = m.b.b; let k = 0;
  while (b.t === 'a' && b.f.t === 'v' && b.f.n === f) { k += 1; b = b.a; }
  return b.t === 'v' && b.n === x ? k : null;
}

const FACTORIAL = new Map();
/**
 * n! as (Θ F) n on Church numerals, F = λr n. (iszero n) 1 (mult n (r (pred n))): F is not recursive, Θ makes it so.
 * Reduced to normal form by normal order; value read back from the Church numeral; steps counted. Cached (n = 6 takes
 * 214963 steps: never compute it in a film frame).
 */
export function factorial(n, max = 1e6) {
  if (!Number.isInteger(n) || n < 0 || n > 7) throw new RangeError('factorial runs for n = 0..7');
  if (FACTORIAL.has(n)) return FACTORIAL.get(n);
  const r = betaNormalize(A(A(THETA, DEF.get('F')), church(n)), max);
  const out = Object.freeze({ value: r.normal ? unchurch(r.term) : null, steps: r.steps });
  FACTORIAL.set(n, out);
  return out;
}

/** Twenty different arguments for the check Θ f -> f (Θ f) (free variables, combinators, and terms that mention x, y). */
export const THETA_ARGS = Object.freeze([
  'f', 'g', 'x', 'y', 'λz.z', 'λx.x', 'λx.λy.x', 'λx.λy.y', 'λb.b (λx.λy.y) (λx.λy.x)', 'λf.λx.f x',
  'f g', 'x y', 'y y', 'λz.y', 'λz.x z', '(λz.z) (λz.z)', 'λr.λn.n r', 'λx.x x', 'λs.λz.s (s z)', 'λy.y (x x y)',
]);
