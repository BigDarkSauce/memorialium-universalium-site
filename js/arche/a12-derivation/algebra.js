/**
 * Pattern A12: the algebra a derivation is checked with. Pure; no Math.random (points come from a seeded stream).
 * Expressions are the project's safe expression language (js/core/util/expr.js): parsed to plain data, never run
 * as code.
 *
 *   parseExpr(src)                          -> AST
 *   substitute(ast, { name: ast })          -> AST with each name replaced (a chain of names followed; a loop refused)
 *   exactValue(ast, { name: {n, d} })       -> { n, d } (BigInt, reduced) or null when the expression is not
 *                                              rational arithmetic (a root, an absolute value, a fractional power)
 *   samplesOf(symbols, identity, count)     -> seeded rational points, each symbol inside its domain
 *   sameValue(a, b, symbols, opts)          -> { same, how: 'exact'|'sampled', at? }   equal at every point
 *   sameTruth(a, b, symbols, { negate })    -> { same, at? }      two conditions true at the same points (or opposite)
 *
 * Domains: positive (a spread, a size), corr (a correlation, strictly between -1 and 1), real, count (a whole
 * number of 2 or more). "Exact" means rational arithmetic agreed at every point; "sampled" means floating values
 * agreed to a relative 1e-9 at every point. Sampling is evidence, not proof: a rule that differs only on a set of
 * measure zero (the boundary of an inequality) is not told apart.
 */
import { parse, evaluate, ExprError } from '../../core/util/expr.js';
import { stream } from '../../core/util/rng.js';

export const DOMAINS = Object.freeze(['positive', 'corr', 'real', 'count']);
const SAMPLES = 24;
const TOL = 1e-9;
const MAX_DEPTH = 8;

export const parseExpr = (src) => parse(src);

/** Replace each name in `map` by its expression; a replacement's own names are replaced too, up to MAX_DEPTH. */
export function substitute(ast, map, depth = 0, seen = []) {
  if (ast.t === 'var' && Object.hasOwn(map, ast.name)) {
    if (seen.includes(ast.name) || depth >= MAX_DEPTH) throw new RangeError(`the substitution for "${ast.name}" loops`);
    return substitute(map[ast.name], map, depth + 1, [...seen, ast.name]);
  }
  if (ast.t === 'un') return { ...ast, a: substitute(ast.a, map, depth, seen) };
  if (ast.t === 'bin') return { ...ast, a: substitute(ast.a, map, depth, seen), b: substitute(ast.b, map, depth, seen) };
  if (ast.t === 'cond') return { ...ast, c: substitute(ast.c, map, depth, seen), a: substitute(ast.a, map, depth, seen), b: substitute(ast.b, map, depth, seen) };
  if (ast.t === 'call') return { ...ast, args: ast.args.map((x) => substitute(x, map, depth, seen)) };
  return ast;
}

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function q(n, d) {
  if (d === 0n) return null;
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
function decimalOf(v) {
  const s = String(v);
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const [whole, frac = ''] = s.split('.');
  return q(BigInt(whole + frac), 10n ** BigInt(frac.length));
}
function power(a, k) {
  if (!Number.isInteger(k) || Math.abs(k) > 12) return null;
  let r = { n: 1n, d: 1n };
  for (let i = 0; i < Math.abs(k); i += 1) r = { n: r.n * a.n, d: r.d * a.d };
  return k < 0 ? q(r.d, r.n) : q(r.n, r.d);
}
const OPS = Object.freeze({
  '+': (a, b) => q(a.n * b.d + b.n * a.d, a.d * b.d),
  '-': (a, b) => q(a.n * b.d - b.n * a.d, a.d * b.d),
  '*': (a, b) => q(a.n * b.n, a.d * b.d),
  '/': (a, b) => (b.n === 0n ? null : q(a.n * b.d, a.d * b.n)),
});

/** Rational arithmetic, or null when the expression leaves it. */
export function exactValue(ast, env) {
  if (ast.t === 'num') return decimalOf(ast.v);
  if (ast.t === 'var') return Object.hasOwn(env, ast.name) ? env[ast.name] : null;
  if (ast.t === 'un' && ast.op === '-') { const a = exactValue(ast.a, env); return a && q(-a.n, a.d); }
  if (ast.t !== 'bin') return null;
  const a = exactValue(ast.a, env);
  if (!a) return null;
  if (ast.op === '^') { const k = exactValue(ast.b, env); return k && k.d === 1n ? power(a, Number(k.n)) : null; }
  const b = exactValue(ast.b, env);
  return b && Object.hasOwn(OPS, ast.op) ? OPS[ast.op](a, b) : null;
}

const floatOf = (env) => Object.fromEntries(Object.entries(env).map(([k, v]) => [k, Number(v.n) / Number(v.d)]));

function draw(domain, s) {
  if (domain === 'positive') return q(BigInt(s.int(1, 40)), BigInt(s.int(1, 8)));
  if (domain === 'corr') { const d = s.int(2, 9); return q(BigInt(s.int(-(d - 1), d - 1)), BigInt(d)); }
  if (domain === 'count') return q(BigInt(s.int(2, 40)), 1n);
  return q(BigInt(s.int(-40, 40)), BigInt(s.int(1, 8)));
}

/** @param {Record<string, string>} symbols name -> domain */
export function samplesOf(symbols, identity = 'a12', count = SAMPLES) {
  const s = stream(`a12/${identity}`);
  return Array.from({ length: count }, () => Object.fromEntries(Object.entries(symbols).map(([name, domain]) => {
    if (!DOMAINS.includes(domain)) throw new RangeError(`symbol "${name}": unknown domain "${domain}"`);
    return [name, draw(domain, s)];
  })));
}

const close = (x, y) => Math.abs(x - y) <= TOL * Math.max(1, Math.abs(x), Math.abs(y));

/** A value at one point, or undefined where the expression has none there (a root of a negative). */
function floatAt(ast, env) {
  try { return evaluate(ast, floatOf(env)); } catch (e) {
    if (e instanceof ExprError && (e.code === 'domain' || e.code === 'non-finite')) return undefined;
    throw e;
  }
}

export function sameValue(a, b, symbols, { identity = 'a12' } = {}) {
  const points = samplesOf(symbols, identity);
  let how = 'exact'; let compared = 0;
  for (const env of points) {
    const x = exactValue(a, env); const y = exactValue(b, env);
    if (x && y) { compared += 1; if (x.n !== y.n || x.d !== y.d) return { same: false, how, at: floatOf(env) }; continue; }
    how = 'sampled';
    const fx = floatAt(a, env); const fy = floatAt(b, env);
    if (fx === undefined && fy === undefined) continue;
    if (fx === undefined || fy === undefined || typeof fx !== 'number' || typeof fy !== 'number' || !close(fx, fy)) return { same: false, how, at: floatOf(env) };
    compared += 1;
  }
  return compared > 0 ? { same: true, how } : { same: false, how, at: null };
}

export function sameTruth(a, b, symbols, { negate = false, identity = 'a12' } = {}) {
  let compared = 0;
  for (const env of samplesOf(symbols, identity, SAMPLES * 4)) {
    const x = floatAt(a, env); const y = floatAt(b, env);
    if (x === undefined || y === undefined) continue;
    if (typeof x !== 'boolean' || typeof y !== 'boolean') return { same: false, at: floatOf(env) };
    compared += 1;
    if ((x === y) === negate) return { same: false, at: floatOf(env) };
  }
  return compared > 0 ? { same: true } : { same: false, at: null };
}
