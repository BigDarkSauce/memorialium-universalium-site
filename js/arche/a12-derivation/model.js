/**
 * Pattern A12: the derivation model mu-deriv/1 and its checker. Pure. Read FORM.md first.
 *
 *   model = { format, symbols: { name: domain }, lines: [line], results: [lineId], example? }
 *   line  = { id, kind: 'premise'|'definition'|'estimator'|'step', claim, say: { en, ru }, formula?,
 *             one of: lhs + rhs (an equation) | eqs: [[lhs, rhs], ...] (premises only) | cond (a condition) |
 *             estimates: { name: expr } (estimators only),
 *             steps only: rule, from: [lineId, ...] (the line it transforms first), with?: { name: expr }, by?: expr }
 *   example = { values: { name: number }, items: [{ id, expr, digits, show, close?, claim }] }
 *
 *   checkDeriv(model, { claims })  -> faults          lineFault(model, id) -> the fault of one step, or null
 *   exampleValues(model)           -> { itemId: value } (unrounded)
 *   roundHalf(x, digits)           -> x rounded half up (CLAUDE.md: shown results are model values rounded half up)
 *   orderOf(model, ids)            -> the one order of those lines their citations allow, or null
 *
 * A step is never trusted: its rule is applied to the lines it cites and the result compared with what it states
 * (algebra.js: exactly where the expressions are rational arithmetic, at seeded sampled points otherwise).
 */
import { parseExpr, substitute, sameValue, sameTruth, DOMAINS } from './algebra.js';
import { evaluate } from '../../core/util/expr.js';

export const FORMAT = 'mu-deriv/1';
/** The closed set of rules a step may name. */
export const RULES = Object.freeze(['substitute', 'estimate', 'expand', 'factor', 'simplify', 'sqrt-both', 'multiply-both', 'divide-both', 'negate', 'rearrange']);
const SAME_SIDES = new Set(['expand', 'factor', 'simplify', 'rearrange']);
const KINDS = new Set(['premise', 'definition', 'estimator', 'step']);
const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });

export const roundHalf = (x, digits) => { const k = 10 ** digits; return Math.floor(x * k + 0.5 + 1e-9) / k; };

/** Parse every expression of a line; a syntax error becomes a fault, not a throw. */
function parsedOf(line) {
  const p = {};
  if (typeof line.lhs === 'string') p.lhs = parseExpr(line.lhs);
  if (typeof line.rhs === 'string') p.rhs = parseExpr(line.rhs);
  if (typeof line.cond === 'string') p.cond = parseExpr(line.cond);
  if (Array.isArray(line.eqs)) p.eqs = line.eqs.map(([l, r]) => [parseExpr(l), parseExpr(r)]);
  if (isObj(line.with)) p.with = Object.fromEntries(Object.entries(line.with).map(([k, v]) => [k, parseExpr(v)]));
  if (isObj(line.estimates)) p.estimates = Object.fromEntries(Object.entries(line.estimates).map(([k, v]) => [k, parseExpr(v)]));
  if (typeof line.by === 'string') p.by = parseExpr(line.by);
  return p;
}

const isVar = (ast, name) => ast?.t === 'var' && ast.name === name;

/** Is `name := expr` stated by one of the cited lines (an equation, a premise's equalities, or an estimator)? */
function justified(name, expr, cited, rule, symbols) {
  return cited.some(({ p }) => {
    if (rule === 'estimate') return p.estimates && Object.hasOwn(p.estimates, name) && sameValue(p.estimates[name], expr, symbols).same;
    const pairs = p.eqs ?? (p.lhs && p.rhs ? [[p.lhs, p.rhs]] : []);
    return pairs.some(([l, r]) => isVar(l, name) && sameValue(r, expr, symbols).same);
  });
}

const call = (fn, ast) => ({ t: 'call', fn, args: [ast], pos: 0 });
const bin = (op, a, b) => ({ t: 'bin', op, a, b, pos: 0 });

/** What a rule makes of the base line's sides (or condition), or null for rules that keep the sides. */
function transformed(rule, base, p) {
  if (rule === 'substitute' || rule === 'estimate') {
    const f = (ast) => substitute(ast, p.with ?? {});
    return base.cond ? { cond: f(base.cond) } : { lhs: f(base.lhs), rhs: f(base.rhs) };
  }
  if (rule === 'sqrt-both') return { lhs: call('sqrt', base.lhs), rhs: call('sqrt', base.rhs) };
  if (rule === 'multiply-both' || rule === 'divide-both') {
    const op = rule === 'multiply-both' ? '*' : '/';
    return base.cond ? null : { lhs: bin(op, base.lhs, p.by), rhs: bin(op, base.rhs, p.by) };
  }
  return null;
}

function stepFault(line, p, cited, symbols) {
  const base = cited[0]?.p;
  if (!base) return 'it cites no line to transform';
  const rule = line.rule;
  if (rule === 'negate') return base.cond && p.cond && sameTruth(base.cond, p.cond, symbols, { negate: true }).same ? null : 'it is not the negation of the line it cites';
  if ((rule === 'substitute' || rule === 'estimate') && !isObj(line.with)) return `a ${rule} names what it replaces ("with")`;
  for (const [name, expr] of Object.entries(p.with ?? {})) if (!justified(name, expr, cited.slice(1), rule, symbols)) return `no cited line states ${name} = ${line.with[name]}`;
  if ((rule === 'multiply-both' || rule === 'divide-both') && !p.by) return `a ${rule} names what it multiplies or divides by ("by")`;
  const want = transformed(rule, base, p) ?? (SAME_SIDES.has(rule) || rule === 'multiply-both' || rule === 'divide-both' ? base : null);
  if (!want) return `the rule "${rule}" does not apply to this line`;
  if (want.cond || p.cond) return want.cond && p.cond && sameTruth(want.cond, p.cond, symbols).same ? null : 'the condition it states does not follow';
  if (!p.lhs || !p.rhs || !want.lhs || !want.rhs) return 'an equation follows from an equation';
  const straight = sameValue(want.lhs, p.lhs, symbols).same && sameValue(want.rhs, p.rhs, symbols).same;
  const swapped = !straight && SAME_SIDES.has(rule) && sameValue(want.lhs, p.rhs, symbols).same && sameValue(want.rhs, p.lhs, symbols).same;
  return straight || swapped ? null : 'what it states does not follow by this rule';
}

/** The fault of one step (its rule applied to its cited lines), or null. */
export function lineFault(model, id) {
  const lines = list(model.lines);
  const at = lines.findIndex((l) => l.id === id);
  const line = lines[at];
  if (!line || line.kind !== 'step') return null;
  const symbols = model.symbols ?? {};
  try {
    const p = parsedOf(line);
    const cited = list(line.from).map((ref) => ({ line: lines.find((l) => l.id === ref), at: lines.findIndex((l) => l.id === ref) }));
    if (cited.some((c) => !c.line || c.at >= at)) return 'it cites a line that does not come before it';
    return stepFault(line, p, cited.map((c) => ({ line: c.line, p: parsedOf(c.line) })), symbols);
  } catch (e) {
    if (e?.name === 'ExprError' || e instanceof RangeError) return String(e.message);
    throw e;
  }
}

function lineFaults(model, claims) {
  const out = []; const ids = new Set();
  for (const [i, line] of list(model.lines).entries()) {
    if (!isObj(line) || typeof line.id !== 'string' || ids.has(line.id) || !KINDS.has(line.kind)) { out.push(fault('a12-line', String(line?.id ?? i), `line ${i + 1} has no id of its own or an unknown kind`)); continue; }
    ids.add(line.id);
    if (claims.get(line.claim)?.type !== 'claim') out.push(fault('a12-claim', line.id, `line "${line.id}" rests on "${String(line.claim)}", which is not a claim of this lesson`));
    if (typeof line.say?.en !== 'string' || typeof line.say?.ru !== 'string') out.push(fault('a12-words', line.id, `line "${line.id}" is not said in English and Russian`));
    try { parsedOf(line); } catch (e) { if (e?.name === 'ExprError') { out.push(fault('a12-expr', line.id, `line "${line.id}": ${e.message}`)); continue; } throw e; }
    if (line.kind === 'step') {
      if (!RULES.includes(line.rule)) { out.push(fault('a12-rule', line.id, `step "${line.id}" names no rule of ${RULES.join(', ')}`)); continue; }
      const why = lineFault(model, line.id);
      if (why === null) continue;
      const code = /cites a line that does not come before/.test(why) ? 'a12-order' : /no cited line states/.test(why) ? 'a12-unjustified' : 'a12-step';
      out.push(fault(code, line.id, `step "${line.id}" (${line.rule}): ${why}`));
    }
  }
  for (const id of list(model.results)) if (list(model.lines).find((l) => l.id === id)?.kind !== 'step') out.push(fault('a12-result', id, `the result "${id}" is not a step of the derivation`));
  return out;
}

export function exampleValues(model) {
  const ex = model.example;
  const env = { ...(ex?.values ?? {}) };
  for (const item of list(ex?.items)) env[item.id] = evaluate(parseExpr(item.expr), env);
  return Object.fromEntries(list(ex?.items).map((i) => [i.id, env[i.id]]));
}

const quoted = (quote, show) => new RegExp(`(?<![\\d.,])${show.replace('.', '[.,]')}(?![\\d])`).test(String(quote ?? ''));

function exampleFaults(model, claims) {
  const ex = model.example;
  if (ex === undefined) return [];
  const out = [];
  const values = exampleValues(model);
  const shown = { ...(ex.values ?? {}) };
  for (const item of list(ex.items)) {
    const want = roundHalf(values[item.id], item.digits);
    if (Number(item.show) !== want) out.push(fault('a12-example', item.id, `"${item.id}" is ${values[item.id]}, shown rounded to ${item.digits} as ${want}, not ${item.show}`));
    if (typeof item.close === 'string' && roundHalf(evaluate(parseExpr(item.close), shown), item.digits) !== Number(item.show)) out.push(fault('a12-example', item.id, `the written arithmetic of "${item.id}" does not close on the shown numbers`));
    if (!quoted(claims.get(item.claim)?.quote, item.show)) out.push(fault('a12-example-quote', item.id, `"${item.show}" is not stated by the quote of "${item.claim}"`));
    shown[item.id] = Number(item.show);
  }
  return out;
}

/** @returns {{ code, id, message }[]} */
export function checkDeriv(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || !isObj(model.symbols) || !Array.isArray(model.lines)) return [fault('a12-model', '', `not a ${FORMAT} model`)];
  const out = [];
  for (const [name, domain] of Object.entries(model.symbols)) if (!DOMAINS.includes(domain)) out.push(fault('a12-symbol', name, `symbol "${name}" has unknown domain "${domain}"`));
  if (out.length) return out;
  out.push(...lineFaults(model, claims));
  try { out.push(...exampleFaults(model, claims)); } catch (e) {
    if (e?.name !== 'ExprError') throw e;
    out.push(fault('a12-example', '', e.message));
  }
  return out;
}

/** The lines each line rests on, through its citations (transitively). */
function restsOn(model) {
  const lines = new Map(list(model.lines).map((l) => [l.id, l]));
  const memo = new Map();
  const of = (id) => {
    if (memo.has(id)) return memo.get(id);
    const s = new Set();
    memo.set(id, s);
    for (const ref of list(lines.get(id)?.from)) { s.add(ref); for (const x of of(ref)) s.add(x); }
    return s;
  };
  return of;
}

/** The one order of `ids` that their citations allow (each line after every line it rests on), or null. */
export function orderOf(model, ids) {
  const of = restsOn(model);
  const left = [...new Set(ids)]; const out = [];
  while (left.length) {
    const free = left.filter((id) => !left.some((o) => o !== id && of(id).has(o)));
    if (free.length !== 1) return null;
    out.push(free[0]); left.splice(left.indexOf(free[0]), 1);
  }
  return out;
}
