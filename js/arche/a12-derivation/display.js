/**
 * Pattern A12: what a line shows must be what it is checked on. Pure.
 *
 * A line's `say` (the formula drawn on the page, en and ru) and its compiled formula's TeX are read back into
 * the expression language and compared with the line's checked `lhs`/`rhs` (or `eqs`) by algebra.js's
 * sameValue: a display that says "3σ²" over a checked "2*sigma^2" is refused. The Russian display must have the
 * English one's shape: the same numbers, operators and brackets, symbols free to be named otherwise ("S_об").
 *
 * Read: one-letter symbols (Latin or Greek) with a subscript (σ_D, σ₁₂, S_pool, \sigma_{12}, S_{\mathrm{pool}}),
 * numbers, + − × · / ^ and superscript ² ³, brackets, √ and \sqrt{}, \frac{}{}; implicit multiplication.
 * Lines that are conditions or estimators (≈, <, >, |·|, words) are not read; their checked forms are
 * conditions the checker compares by truth, and their displays are prose.
 *
 *   sayFaultsOf(line, text, symbols, how) -> faults (code a12-say)      how: 'say' | 'tex'
 *   shapeOf(text)                         -> the display with every symbol written as X (for en/ru)
 */
import { parseExpr, sameValue } from './algebra.js';

const fault = (code, id, message) => ({ code, id, message });
const GREEK = { σ: 'sigma', ρ: 'rho', μ: 'mu', α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', λ: 'lambda', θ: 'theta', τ: 'tau', ν: 'nu', π: 'pi' };
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = { '²': '^2', '³': '^3' };

/** Replace `\cmd{A}{B}` (brace-matched) by `make(A, B)`. */
function replaceCmd(s, cmd, arity, make) {
  let out = s; let at = out.indexOf(cmd);
  while (at >= 0) {
    let i = at + cmd.length; const args = [];
    for (let k = 0; k < arity; k += 1) {
      if (out[i] !== '{') return out;
      let depth = 0; let j = i;
      for (; j < out.length; j += 1) { if (out[j] === '{') depth += 1; else if (out[j] === '}' && (depth -= 1) === 0) break; }
      args.push(out.slice(i + 1, j)); i = j + 1;
    }
    out = out.slice(0, at) + make(...args) + out.slice(i);
    at = out.indexOf(cmd, at + 1);
  }
  return out;
}

function fromTex(tex) {
  let s = String(tex).replace(/\\[,;!]|\\quad|\\qquad/g, ' ');
  s = replaceCmd(s, '\\mathrm', 1, (a) => a);
  for (const f of ['\\dfrac', '\\frac']) s = replaceCmd(s, f, 2, (a, b) => `(${a})/(${b})`);
  s = replaceCmd(s, '\\sqrt', 1, (a) => `√(${a})`);
  for (const [g, name] of Object.entries(GREEK)) s = s.replaceAll(`\\${name}`, g);
  // A TeX subscript is bounded ("\sigma_1\sigma_2" is two symbols): mark it so it cannot run on.
  s = s.replace(/_\{([^{}]*)\}/g, '⌊$1⌋').replace(/_([^\s{\\])/g, '⌊$1⌋').replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\\cdot|\\times/g, '·');
  return s.replace(/\{/g, '(').replace(/\}/g, ')');
}

// Unicode display to tokens. A symbol is one letter and an optional subscript.
const TOKEN = /(\d+(?:\.\d+)?)|([\p{L}](?:⌊[^⌋]+⌋|_[\p{L}\d]+|[₀-₉]+)?)|(√)|([-+*/^()=])|(\S)/gu;

function tokensOf(text) {
  let s = String(text).replace(/−/g, '-').replace(/[×·]/g, '*');
  for (const [sup, rep] of Object.entries(SUP)) s = s.replaceAll(sup, rep);
  const out = [];
  for (const m of s.matchAll(TOKEN)) {
    if (m[1]) out.push({ t: 'num', v: m[1] });
    else if (m[2]) out.push({ t: 'sym', v: m[2] });
    else if (m[3]) out.push({ t: 'root' });
    else if (m[4]) out.push({ t: 'op', v: m[4] });
    else out.push({ t: 'other', v: m[5] });
  }
  return out;
}

/** A symbol token's name: Greek spelled out, the subscript appended ("σ_D" -> sigmaD, "σ₁₂" -> sigma12). */
function nameOf(tok) {
  const [base, ...rest] = [...tok];
  const sub = rest.join('').replace(/^_|[⌊⌋]/g, '').replace(/[₀-₉]/g, (c) => String(SUB.indexOf(c)));
  return (GREEK[base] ?? base) + sub;
}

/** The expression-language source of each side of a display, split at "=", or a reason it cannot be read. */
export function sidesOf(text, symbols) {
  const toks = tokensOf(text);
  if (toks.some((k) => k.t === 'other')) return { why: `"${toks.find((k) => k.t === 'other').v}" is not read as arithmetic` };
  const sides = [[]];
  const operand = (k) => k && (k.t === 'num' || k.t === 'sym' || (k.t === 'op' && k.v === ')'));
  for (let i = 0; i < toks.length; i += 1) {
    const k = toks[i];
    if (k.t === 'op' && k.v === '=') { sides.push([]); continue; }
    const cur = sides.at(-1);
    const prev = cur.at(-1);
    const startsOperand = k.t === 'num' || k.t === 'sym' || k.t === 'root' || (k.t === 'op' && k.v === '(');
    if (startsOperand && prev && prev.end) cur.push({ src: '*' });
    if (k.t === 'sym') {
      const name = nameOf(k.v);
      if (!Object.hasOwn(symbols, name)) return { why: `"${k.v}" is not a symbol of the model` };
      cur.push({ src: name, end: true });
    } else if (k.t === 'num') cur.push({ src: k.v, end: true });
    else if (k.t === 'root') {
      const next = toks[i + 1];
      if (next && (next.t === 'num' || next.t === 'sym')) { cur.push({ src: `sqrt(${next.t === 'sym' ? nameOf(next.v) : next.v})`, end: true }); i += 1; }
      else cur.push({ src: 'sqrt' });
    } else cur.push({ src: k.v, end: operand(k) });
  }
  return { sides: sides.map((s) => s.map((x) => x.src).join('')) };
}

const tryParse = (src) => { try { return parseExpr(src); } catch { return null; } };

/** Faults when a display (a line's `say`, or its formula's TeX) is not the expression the line is checked on. */
export function sayFaultsOf(line, text, symbols, how = 'say') {
  if (!(typeof line.lhs === 'string' && typeof line.rhs === 'string') && !Array.isArray(line.eqs)) return [];
  const shown = how === 'tex' ? fromTex(text) : text;
  const where = `${line.id} (${how})`;
  const read = sidesOf(shown, symbols);
  if (read.why) return [fault('a12-say', line.id, `${where}: ${read.why}`)];
  const sides = read.sides.map(tryParse);
  if (sides.some((s) => s === null)) return [fault('a12-say', line.id, `${where}: "${text}" cannot be read as an expression`)];
  const same = (a, b) => sameValue(a, parseExpr(b), symbols, { identity: `say/${line.id}` }).same;
  if (typeof line.lhs === 'string' && typeof line.rhs === 'string') {
    if (sides.length !== 2 || !same(sides[0], line.lhs) || !same(sides[1], line.rhs)) {
      return [fault('a12-say', line.id, `${where}: "${text}" is not the checked ${line.lhs} = ${line.rhs}`)];
    }
    return [];
  }
  if (Array.isArray(line.eqs)) {
    const ok = sides.length === line.eqs.length + 1 && line.eqs.every(([l, r]) => sides.some((s) => same(s, l)) && sides.some((s) => same(s, r)));
    return ok ? [] : [fault('a12-say', line.id, `${where}: "${text}" is not the checked equalities`)];
  }
  return [];
}

/** The display's shape: symbols written as X, so English and Russian can be compared token by token. */
export const shapeOf = (text) => tokensOf(text).map((k) => (k.t === 'sym' ? 'X' : k.t === 'root' ? '√' : k.v)).join(' ');

/** Every line with an equation or equalities: its displays read back and compared; en and ru of one shape. */
export function displayFaults(model) {
  const out = [];
  for (const line of Array.isArray(model?.lines) ? model.lines : []) {
    if (!(typeof line.lhs === 'string' && typeof line.rhs === 'string') && !Array.isArray(line.eqs)) continue;
    if (typeof line.say?.en === 'string') out.push(...sayFaultsOf(line, line.say.en, model.symbols ?? {}, 'say'));
    if (typeof line.say?.ru === 'string' && shapeOf(line.say.ru) !== shapeOf(line.say.en)) {
      out.push(fault('a12-say', line.id, `${line.id}: the Russian formula "${line.say.ru}" is not the English one's shape`));
    }
  }
  return out;
}
