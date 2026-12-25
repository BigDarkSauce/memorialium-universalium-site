// The expression language (SPEC section 4). The only way behaviour enters a lesson spec.
// A hand-written tokeniser and precedence-climbing parser produce a plain-data AST; a small
// interpreter walks it. Nothing is ever compiled to JavaScript.
//
// Grammar, loosest to tightest:
//   cond    := or ('?' cond ':' cond)?
//   or      := and ('||' and)*            and := eq ('&&' eq)*
//   eq      := rel (('==' | '!=') rel)*   rel := add (('<' | '<=' | '>' | '>=') add)*
//   add     := mul (('+' | '-') mul)*     mul := unary (('*' | '/' | '%') unary)*
//   unary   := ('!' | '-') unary | power  power := primary ('^' unary)?      (right associative)
//   primary := number | 'string' | true | false | pi | name | name '(' args ')' | '(' cond ')'
// Types are strict: arithmetic takes numbers, logic takes booleans, equality takes two values
// of one type. A result that is not finite is an error, never a silent Infinity or NaN.

const MAX_SOURCE = 600;
const MAX_DEPTH = 48;

/** @typedef {{ t: 'num', v: number, pos: number } | { t: 'str', v: string, pos: number } |
 *   { t: 'bool', v: boolean, pos: number } | { t: 'var', name: string, pos: number } |
 *   { t: 'un', op: string, a: Ast, pos: number } | { t: 'bin', op: string, a: Ast, b: Ast, pos: number } |
 *   { t: 'cond', c: Ast, a: Ast, b: Ast, pos: number } |
 *   { t: 'call', fn: string, args: Ast[], pos: number }} Ast */

/** Error raised by parse, evaluate and typeOf. `pos` is a 0-based character offset. */
export class ExprError extends Error {
  /**
   * @param {string} code machine-readable: syntax, unknown-name, unknown-function, arity, type,
   *   non-finite, domain, too-long, too-deep
   * @param {string} message
   * @param {number} pos
   * @param {string} [src]
   */
  constructor(code, message, pos, src) {
    super(src === undefined ? `${message} (at ${pos})` : `${message} (at ${pos} in "${src}")`);
    this.name = 'ExprError';
    this.code = code;
    this.pos = pos;
    this.src = src;
  }
}

const finite1 = (f) => (x) => f(x);
/** name -> [min arity, max arity, implementation] */
const FUNCTIONS = Object.freeze({
  min: [1, Infinity, (...xs) => xs.reduce((m, x) => (x < m ? x : m))],
  max: [1, Infinity, (...xs) => xs.reduce((m, x) => (x > m ? x : m))],
  abs: [1, 1, finite1(Math.abs)],
  sqrt: [1, 1, finite1(Math.sqrt)],
  exp: [1, 1, finite1(Math.exp)],
  ln: [1, 1, finite1(Math.log)],
  log10: [1, 1, finite1(Math.log10)],
  sin: [1, 1, finite1(Math.sin)],
  cos: [1, 1, finite1(Math.cos)],
  tan: [1, 1, finite1(Math.tan)],
  floor: [1, 1, finite1(Math.floor)],
  ceil: [1, 1, finite1(Math.ceil)],
  round: [1, 1, (x) => Math.floor(x + 0.5)],
  clamp: [3, 3, (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x)],
});

/** Names an author may call. */
export const FUNCTION_NAMES = Object.freeze(Object.keys(FUNCTIONS));
/** Words that are literals and can never be variable names. */
export const RESERVED = Object.freeze(['true', 'false', 'pi']);

const PUNCT = ['&&', '||', '==', '!=', '<=', '>=', '+', '-', '*', '/', '%', '^', '<', '>', '!', '?', ':', '(', ')', ','];
const NAME_START = /[\p{L}_]/u;
const NAME_PART = /[\p{L}\p{N}_]/u;
const DIGIT = /[0-9]/;

/**
 * @param {string} src
 * @returns {{ k: string, v?: number | string, pos: number }[]}
 */
function tokenise(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i += 1; continue; }
    if (DIGIT.test(ch) || (ch === '.' && DIGIT.test(src[i + 1] ?? ''))) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      const v = Number(m[0]);
      if (!Number.isFinite(v)) throw new ExprError('syntax', `Number "${m[0]}" is out of range`, i, src);
      out.push({ k: 'num', v, pos: i });
      i += m[0].length;
      continue;
    }
    if (ch === "'") { const s = readString(src, i); out.push({ k: 'str', v: s.v, pos: i }); i = s.end; continue; }
    if (NAME_START.test(ch)) { const n = readName(src, i); out.push({ k: 'name', v: n.v, pos: i }); i = n.end; continue; }
    const p = PUNCT.find((sym) => src.startsWith(sym, i));
    if (!p) {
      const hint = ch === '"' ? ' (strings use single quotes)' : ch === '=' ? ' (equality is ==)' : ch === '&' || ch === '|' ? ` (use ${ch}${ch})` : '';
      throw new ExprError('syntax', `Unexpected character "${ch}"${hint}`, i, src);
    }
    out.push({ k: p, pos: i });
    i += p.length;
  }
  out.push({ k: 'end', pos: src.length });
  return out;
}

function readString(src, start) {
  let v = '';
  let i = start + 1;
  while (i < src.length && src[i] !== "'") {
    if (src[i] === '\\' && (src[i + 1] === "'" || src[i + 1] === '\\')) { v += src[i + 1]; i += 2; } else { v += src[i]; i += 1; }
  }
  if (i >= src.length) throw new ExprError('syntax', 'String is not closed with a single quote', start, src);
  return { v, end: i + 1 };
}

function readName(src, start) {
  let i = start + 1;
  for (;;) {
    while (i < src.length && NAME_PART.test(src[i])) i += 1;
    if (src[i] === '.' && NAME_START.test(src[i + 1] ?? '')) { i += 2; continue; }
    break;
  }
  return { v: src.slice(start, i), end: i };
}

const BINARY_LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];

/**
 * Parse an expression.
 * @param {string} src
 * @returns {Ast} a frozen-shape plain object tree; every node carries `pos`
 * @throws {ExprError}
 */
export function parse(src) {
  if (typeof src !== 'string') throw new ExprError('syntax', `Expression must be a string, got ${src === null ? 'null' : typeof src}`, 0);
  if (src.trim() === '') throw new ExprError('syntax', 'Expression is empty', 0, src);
  if (src.length > MAX_SOURCE) throw new ExprError('too-long', `Expression is longer than ${MAX_SOURCE} characters`, MAX_SOURCE, src);
  const toks = tokenise(src);
  let at = 0;
  let depth = 0;
  const peek = () => toks[at];
  const fail = (msg, tok = peek()) => { throw new ExprError('syntax', msg, tok.pos, src); };
  const show = (tok) => (tok.k === 'end' ? 'end of expression' : tok.k === 'num' || tok.k === 'name' ? `"${tok.v}"` : tok.k === 'str' ? `'${tok.v}'` : `"${tok.k}"`);
  const expect = (k, why) => { if (peek().k !== k) fail(`Expected "${k}" ${why}, found ${show(peek())}`); at += 1; };
  const enter = (tok) => { depth += 1; if (depth > MAX_DEPTH) throw new ExprError('too-deep', `Expression nests deeper than ${MAX_DEPTH} levels`, tok.pos, src); };

  function cond() {
    enter(peek());
    const c = binary(0);
    let node = c;
    if (peek().k === '?') {
      const pos = peek().pos;
      at += 1;
      const a = cond();
      expect(':', 'between the two branches of ?:');
      const b = cond();
      node = { t: 'cond', c, a, b, pos };
    }
    depth -= 1;
    return node;
  }
  function binary(level) {
    if (level === BINARY_LEVELS.length) return unary();
    let left = binary(level + 1);
    while (BINARY_LEVELS[level].includes(peek().k)) {
      const tok = peek();
      at += 1;
      left = { t: 'bin', op: tok.k, a: left, b: binary(level + 1), pos: tok.pos };
    }
    return left;
  }
  function unary() {
    const tok = peek();
    if (tok.k === '!' || tok.k === '-') {
      enter(tok);
      at += 1;
      const a = unary();
      depth -= 1;
      return { t: 'un', op: tok.k, a, pos: tok.pos };
    }
    const base = primary();
    if (peek().k === '^') {
      const pos = peek().pos;
      enter(peek());
      at += 1;
      const b = unary();
      depth -= 1;
      return { t: 'bin', op: '^', a: base, b, pos };
    }
    return base;
  }
  function primary() {
    const tok = peek();
    at += 1;
    if (tok.k === 'num') return { t: 'num', v: tok.v, pos: tok.pos };
    if (tok.k === 'str') return { t: 'str', v: tok.v, pos: tok.pos };
    if (tok.k === '(') { const inner = cond(); expect(')', 'to close the bracket'); return inner; }
    if (tok.k === 'name') return named(tok);
    at -= 1;
    return fail(`Expected a value, found ${show(tok)}`, tok);
  }
  function named(tok) {
    if (tok.v === 'true' || tok.v === 'false') return { t: 'bool', v: tok.v === 'true', pos: tok.pos };
    if (tok.v === 'pi') return { t: 'num', v: Math.PI, pos: tok.pos };
    if (peek().k !== '(') return { t: 'var', name: tok.v, pos: tok.pos };
    const spec = FUNCTIONS[tok.v];
    if (!Object.hasOwn(FUNCTIONS, tok.v)) {
      throw new ExprError('unknown-function', `Unknown function "${tok.v}"; available: ${FUNCTION_NAMES.join(', ')}`, tok.pos, src);
    }
    at += 1;
    const args = [];
    if (peek().k !== ')') {
      args.push(cond());
      while (peek().k === ',') { at += 1; args.push(cond()); }
    }
    expect(')', `to close the call to ${tok.v}`);
    if (args.length < spec[0] || args.length > spec[1]) {
      const want = spec[0] === spec[1] ? `${spec[0]}` : `at least ${spec[0]}`;
      throw new ExprError('arity', `${tok.v}() takes ${want} argument${want === '1' ? '' : 's'}, got ${args.length}`, tok.pos, src);
    }
    return { t: 'call', fn: tok.v, args, pos: tok.pos };
  }

  const ast = cond();
  if (peek().k !== 'end') fail(`Unexpected ${show(peek())} after the end of the expression`);
  return ast;
}

/**
 * Names of the variables an expression reads, in first-use order, without duplicates.
 * @param {Ast} ast
 * @returns {string[]}
 */
export function vars(ast) {
  const seen = new Set();
  const walk = (n) => {
    if (n.t === 'var') seen.add(n.name);
    else if (n.t === 'un') walk(n.a);
    else if (n.t === 'bin') { walk(n.a); walk(n.b); } else if (n.t === 'cond') { walk(n.c); walk(n.a); walk(n.b); } else if (n.t === 'call') n.args.forEach(walk);
  };
  walk(ast);
  return [...seen];
}

const kindOf = (v) => (typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'boolean' : typeof v === 'string' ? 'string' : 'other');

function lookup(env, name, pos) {
  if (env !== null && typeof env === 'object') {
    if (Object.hasOwn(env, name)) return env[name];
    if (name.includes('.')) {
      let cur = env;
      for (const part of name.split('.')) {
        if (cur === null || typeof cur !== 'object' || !Object.hasOwn(cur, part)) { cur = undefined; break; }
        cur = cur[part];
      }
      if (cur !== undefined) return cur;
    }
  }
  throw new ExprError('unknown-name', `Unknown name "${name}"`, pos);
}

function need(kind, v, what, pos) {
  if (kindOf(v) !== kind) throw new ExprError('type', `${what} needs a ${kind}, got ${describe(v)}`, pos);
  return v;
}
const describe = (v) => (typeof v === 'string' ? `the string '${v}'` : typeof v === 'number' ? `the number ${v}` : typeof v === 'boolean' ? `the boolean ${v}` : String(v));

function finite(v, what, pos) {
  if (!Number.isFinite(v)) throw new ExprError(Number.isNaN(v) ? 'domain' : 'non-finite', `${what} has no finite value`, pos);
  return v === 0 ? 0 : v; // normalise -0 so keys and comparisons stay stable
}

function arithmetic(op, a, b, pos) {
  if (op === '+') return finite(a + b, 'Sum', pos);
  if (op === '-') return finite(a - b, 'Difference', pos);
  if (op === '*') return finite(a * b, 'Product', pos);
  if (op === '^') return finite(a ** b, `${a} ^ ${b}`, pos);
  if (b === 0) throw new ExprError('non-finite', op === '/' ? 'Division by zero' : 'Remainder of division by zero', pos);
  if (op === '/') return finite(a / b, 'Quotient', pos);
  return finite(a - b * Math.floor(a / b), 'Remainder', pos); // floored: the sign follows the divisor
}

function evalBinary(n, env) {
  const { op } = n;
  if (op === '&&' || op === '||') {
    const a = need('boolean', run(n.a, env), `Left side of ${op}`, n.a.pos);
    if (op === '&&' ? !a : a) return a;
    return need('boolean', run(n.b, env), `Right side of ${op}`, n.b.pos);
  }
  const a = run(n.a, env);
  const b = run(n.b, env);
  if (op === '==' || op === '!=') {
    if (kindOf(a) !== kindOf(b)) throw new ExprError('type', `Cannot compare ${describe(a)} with ${describe(b)}`, n.pos);
    return op === '==' ? a === b : a !== b;
  }
  need('number', a, `Left side of ${op}`, n.a.pos);
  need('number', b, `Right side of ${op}`, n.b.pos);
  if (op === '<') return a < b;
  if (op === '<=') return a <= b;
  if (op === '>') return a > b;
  if (op === '>=') return a >= b;
  return arithmetic(op, a, b, n.pos);
}

function run(n, env) {
  switch (n.t) {
    case 'num': case 'str': case 'bool': return n.v;
    case 'var': {
      const v = lookup(env, n.name, n.pos);
      if (kindOf(v) === 'other') throw new ExprError('type', `"${n.name}" is not a number, boolean or string`, n.pos);
      if (typeof v === 'number') return finite(v, `"${n.name}"`, n.pos);
      return v;
    }
    case 'un':
      if (n.op === '!') return !need('boolean', run(n.a, env), 'Operand of !', n.a.pos);
      return finite(-need('number', run(n.a, env), 'Operand of unary -', n.a.pos), 'Negation', n.pos);
    case 'bin': return evalBinary(n, env);
    case 'cond': return need('boolean', run(n.c, env), 'Condition of ?:', n.c.pos) ? run(n.a, env) : run(n.b, env);
    case 'call': {
      const args = n.args.map((a, i) => need('number', run(a, env), `Argument ${i + 1} of ${n.fn}()`, a.pos));
      return finite(FUNCTIONS[n.fn][2](...args), `${n.fn}(${args.join(', ')})`, n.pos);
    }
    default: throw new ExprError('syntax', `Not an expression node: ${JSON.stringify(n)}`, 0);
  }
}

/**
 * Evaluate a parsed expression. `env` maps names to values; a dotted name such as `C1.orient`
 * is looked up first as the flat key "C1.orient", then as env.C1.orient.
 * @param {Ast} ast
 * @param {Record<string, unknown>} [env]
 * @returns {number | boolean | string}
 * @throws {ExprError}
 */
export function evaluate(ast, env = {}) {
  if (ast === null || typeof ast !== 'object' || typeof ast.t !== 'string') {
    throw new ExprError('syntax', 'evaluate() needs an AST from parse()', 0);
  }
  return run(ast, env);
}

/**
 * Static type of an expression given the types of its variables. Catches a guard that is a
 * number, or `'open' + 1`, before any search runs.
 * @param {Ast} ast
 * @param {Record<string, 'number' | 'boolean' | 'string'>} types
 * @returns {'number' | 'boolean' | 'string'}
 * @throws {ExprError} code "type" or "unknown-name"
 */
export function typeOf(ast, types = {}) {
  const want = (n, kind, what) => {
    const got = typeOf(n, types);
    if (got !== kind) throw new ExprError('type', `${what} needs a ${kind}, got a ${got}`, n.pos);
  };
  switch (ast.t) {
    case 'num': return 'number';
    case 'str': return 'string';
    case 'bool': return 'boolean';
    case 'var':
      if (!Object.hasOwn(types, ast.name)) throw new ExprError('unknown-name', `Unknown name "${ast.name}"`, ast.pos);
      return types[ast.name];
    case 'un':
      want(ast.a, ast.op === '!' ? 'boolean' : 'number', ast.op === '!' ? 'Operand of !' : 'Operand of unary -');
      return ast.op === '!' ? 'boolean' : 'number';
    case 'cond': {
      want(ast.c, 'boolean', 'Condition of ?:');
      const a = typeOf(ast.a, types);
      const b = typeOf(ast.b, types);
      if (a !== b) throw new ExprError('type', `Branches of ?: differ: a ${a} and a ${b}`, ast.pos);
      return a;
    }
    case 'call':
      ast.args.forEach((arg, i) => want(arg, 'number', `Argument ${i + 1} of ${ast.fn}()`));
      return 'number';
    default: return typeOfBinary(ast, types, want);
  }
}

function typeOfBinary(ast, types, want) {
  const { op } = ast;
  if (op === '&&' || op === '||') {
    want(ast.a, 'boolean', `Left side of ${op}`);
    want(ast.b, 'boolean', `Right side of ${op}`);
    return 'boolean';
  }
  if (op === '==' || op === '!=') {
    const a = typeOf(ast.a, types);
    const b = typeOf(ast.b, types);
    if (a !== b) throw new ExprError('type', `Cannot compare a ${a} with a ${b}`, ast.pos);
    return 'boolean';
  }
  want(ast.a, 'number', `Left side of ${op}`);
  want(ast.b, 'number', `Right side of ${op}`);
  return ['<', '<=', '>', '>='].includes(op) ? 'boolean' : 'number';
}

/**
 * Parse once, evaluate many times.
 * @param {string} src
 * @returns {{ src: string, ast: Ast, vars: string[], eval: (env?: Record<string, unknown>) => number | boolean | string }}
 * @throws {ExprError}
 */
export function compile(src) {
  const ast = parse(src);
  return Object.freeze({ src, ast, vars: vars(ast), eval: (env = {}) => run(ast, env) });
}
