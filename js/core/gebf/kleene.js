/**
 * Quines, the s-m-n theorem and Kleene's recursion theorem, built and run (GEB foundations, Board 5, station gf17, dive
 * gf17d2, the hold "set the press"). Pure: no DOM, no clock, no randomness, and nothing is ever evaluated as JavaScript:
 * programs are texts of our own tiny language, run by our own interpreter under a step budget.
 *
 * The press (quineCheck): a template with a marker % is assembled into a source text; the source is read by a strict
 * reader of one program shape, `const t=<string>;console.log(t.replace("%",JSON.stringify(t)))` (replace or replaceAll,
 * with or without JSON.stringify), and what it would print is worked out from that reading.
 *   TEMPLATE · quineCheck(template, { replace: 'first'|'all', quote }) -> { source, runs, output, equal, length, firstDiff }
 *
 * The toy language: a program is `(fn (y) body)` or `(fn (x y) body)`. Expressions: whole numbers, JSON strings, names,
 * and calls (op arg ...): add, sub (stops at 0), mul, mod, eq, lt, if (lazy), len, cat, str, quote (the JSON literal of a
 * string), run (program text, arguments...), next (the text one place further in the numbering). A text that does not
 * parse, a type error, or an exhausted budget gives no answer (halted: false, with the reason).
 *   run(text, args, { budget }) -> { halted, value?, reason?, steps } · literal(v) · smn(e, x) · diag(x) = smn(x, x)
 *   fixedPoint(F) -> { v, e }: e = d(v), φ_e = φ_F(e) · agree(e1, e2, inputs) -> { equal, total, rows }
 *   index(text) -> BigInt · textOf(n) (a bijective numbering of texts) · LOOP (a program that runs itself forever)
 *   selfLength() · quineProgram() · TRANSFORMS (20) · DECIDERS (4) · haltingRefute(H) · rice(R)
 */

// ---------- the press ----------
/** Our JavaScript template: the program text with its own literal replaced by %. */
export const TEMPLATE = 'const t=%;console.log(t.replace("%",JSON.stringify(t)))';

/** The source the press assembles: the marker(s) filled with the template, quoted as a string literal or bare. */
function assemble(template, { replace, quote }) {
  const fill = quote ? JSON.stringify(template) : template;
  return replace === 'all' ? template.split('%').join(fill) : template.replace('%', () => fill);
}

/** Read a JSON string literal starting at i: { value, end } or null. */
function readString(text, i) {
  if (text[i] !== '"') return null;
  for (let j = i + 1; j < text.length; j += 1) {
    if (text[j] === '\\') { j += 1; continue; }
    if (text[j] === '"') {
      try { return { value: JSON.parse(text.slice(i, j + 1)), end: j + 1 }; } catch { return null; }
    }
  }
  return null;
}

const SHAPE = /^;console\.log\(t\.(replace|replaceAll)\("%",(JSON\.stringify\(t\)|t)\)\)$/;
/** What the source prints, read from its own text (null when it is not a program of the one shape we read). */
function printed(source) {
  if (!source.startsWith('const t=')) return null;
  const lit = readString(source, 8);
  if (!lit) return null;
  const m = SHAPE.exec(source.slice(lit.end));
  if (!m || lit.value.includes('$')) return null;
  return assemble(lit.value, { replace: m[1] === 'replaceAll' ? 'all' : 'first', quote: m[2] !== 't' });
}

/**
 * @param {string} template
 * @param {{ replace?: 'first'|'all', quote?: boolean }} [opts]
 */
export function quineCheck(template, { replace = 'first', quote = true } = {}) {
  const source = assemble(template, { replace, quote });
  const output = printed(source);
  let firstDiff = -1;
  if (output !== null && output !== source) {
    firstDiff = 0;
    while (firstDiff < source.length && output[firstDiff] === source[firstDiff]) firstDiff += 1;
  }
  return { source, runs: output !== null, output, equal: output === source, length: source.length, firstDiff };
}

// ---------- the toy language ----------
const TOKEN = /\s+|\(|\)|\d+|"(?:[^"\\]|\\.)*"|[a-z][a-z0-9]*/y;
function tokenize(text) {
  const out = []; TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex; const m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`unreadable at ${at}`);
    if (!/^\s+$/.test(m[0])) out.push(m[0]);
  }
  return out;
}

function parseExpr(toks, pos) {
  const t = toks[pos.i];
  if (t === undefined) throw new SyntaxError('unexpected end');
  pos.i += 1;
  if (t === ')') throw new SyntaxError('unexpected )');
  if (/^\d+$/.test(t)) return { k: 'num', v: Number(t) };
  if (t.startsWith('"')) return { k: 'str', v: JSON.parse(t) };
  if (t !== '(') return { k: 'var', v: t };
  const op = toks[pos.i]; pos.i += 1;
  if (!op || !/^[a-z]/.test(op)) throw new SyntaxError('a call starts with an operation');
  const args = [];
  while (toks[pos.i] !== ')') { if (toks[pos.i] === undefined) throw new SyntaxError('unclosed call'); args.push(parseExpr(toks, pos)); }
  pos.i += 1;
  return { k: 'call', op, args };
}

const PARSED = new Map();
/** Parse a program text `(fn (params) body)` (memoised by text; the result is never shared mutably). */
function parseProgram(text) {
  if (PARSED.has(text)) return PARSED.get(text);
  let prog;
  try {
    const toks = tokenize(text);
    if (toks[0] !== '(' || toks[1] !== 'fn' || toks[2] !== '(') throw new SyntaxError('a program is (fn (params) body)');
    const pos = { i: 3 }; const params = [];
    while (toks[pos.i] !== ')') { const p = toks[pos.i]; if (!p || !/^[a-z]/.test(p)) throw new SyntaxError('bad parameter'); params.push(p); pos.i += 1; }
    pos.i += 1;
    if (!params.length || params.length > 2) throw new SyntaxError('one or two parameters');
    const body = parseExpr(toks, pos);
    if (toks[pos.i] !== ')' || pos.i !== toks.length - 1) throw new SyntaxError('text after the body');
    prog = { params, body };
  } catch (e) {
    prog = { error: String(e.message) };
  }
  if (PARSED.size > 5000) PARSED.clear();
  PARSED.set(text, prog);
  return prog;
}

class NoAnswer extends Error { constructor(reason) { super(reason); this.reason = reason; } }

const ALPHABET = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));
const BASE = BigInt(ALPHABET.length);
/** Bijective base-95 numbering of texts over printable ASCII: '' is 0, ' ' is 1, ... Every whole number names a text. */
export function index(text) {
  let n = 0n;
  for (const c of text) {
    const d = c.charCodeAt(0) - 31;
    if (d < 1 || d > 95) throw new RangeError('texts are printable ASCII');
    n = n * BASE + BigInt(d);
  }
  return n;
}
export function textOf(n) {
  let m = BigInt(n); let s = '';
  while (m > 0n) { const d = (m - 1n) % BASE; s = ALPHABET[Number(d)] + s; m = (m - 1n - d) / BASE; }
  return s;
}

const DEPTH = 400;
function makeRunner(budget) {
  let steps = 0;
  const num = (x) => { if (typeof x !== 'number') throw new NoAnswer('error'); return x; };
  const str = (x) => { if (typeof x !== 'string') throw new NoAnswer('error'); return x; };
  const call = (text, args, depth) => {
    if (depth > DEPTH) throw new NoAnswer('depth');
    const prog = parseProgram(str(text));
    if (prog.error) throw new NoAnswer(depth === 0 ? 'syntax' : 'error');
    if (prog.params.length !== args.length) throw new NoAnswer('error');
    const env = Object.fromEntries(prog.params.map((p, i) => [p, args[i]]));
    return ev(prog.body, env, depth);
  };
  const ev = (x, env, depth) => {
    steps += 1;
    if (steps > budget) throw new NoAnswer('budget');
    if (x.k === 'num' || x.k === 'str') return x.v;
    if (x.k === 'var') { if (!(x.v in env)) throw new NoAnswer('error'); return env[x.v]; }
    if (x.op === 'if') {
      if (x.args.length !== 3) throw new NoAnswer('error');
      const c = ev(x.args[0], env, depth);
      return ev(c === 0 || c === '' ? x.args[2] : x.args[1], env, depth);
    }
    const a = x.args.map((y) => ev(y, env, depth));
    const two = () => { if (a.length !== 2) throw new NoAnswer('error'); };
    const one = () => { if (a.length !== 1) throw new NoAnswer('error'); };
    switch (x.op) {
      case 'add': two(); return num(a[0]) + num(a[1]);
      case 'sub': two(); return Math.max(0, num(a[0]) - num(a[1]));
      case 'mul': two(); return num(a[0]) * num(a[1]);
      case 'mod': two(); if (num(a[1]) === 0) throw new NoAnswer('error'); return num(a[0]) % a[1];
      case 'eq': two(); return a[0] === a[1] ? 1 : 0;
      case 'lt': two(); return num(a[0]) < num(a[1]) ? 1 : 0;
      case 'len': one(); return str(a[0]).length;
      case 'str': one(); return String(num(a[0]));
      case 'quote': one(); return JSON.stringify(str(a[0]));
      case 'cat': return a.map((v) => (typeof v === 'number' ? String(v) : str(v))).join('');
      case 'next': one(); return textOf(index(str(a[0])) + 1n);
      case 'run': if (a.length < 2) throw new NoAnswer('error'); return call(a[0], a.slice(1), depth + 1);
      default: throw new NoAnswer('error');
    }
  };
  return { call, steps: () => steps };
}

/**
 * Run a program text on its arguments.
 * @param {string} text
 * @param {(number|string)[]} args
 * @returns {{ halted: boolean, value?: number|string, reason?: string, steps: number }}
 */
export function run(text, args, { budget = 200000 } = {}) {
  const r = makeRunner(budget);
  try {
    const value = r.call(text, args, 0);
    return { halted: true, value, steps: r.steps() };
  } catch (e) {
    if (e instanceof NoAnswer) return { halted: false, reason: e.reason, steps: r.steps() };
    if (e instanceof RangeError) return { halted: false, reason: 'depth', steps: r.steps() }; // the host's own stack
    throw e;
  }
}

/** The literal that denotes a value: a whole number in decimal, a string as its JSON text. */
export const literal = (v) => (typeof v === 'number' ? String(v) : JSON.stringify(v));

/** s(e, x): the one-argument program that runs e with x fixed. φ_{s(e,x)}(y) = φ_e(x, y). */
export const smn = (e, x) => `(fn (y) (run ${literal(e)} ${literal(x)} y))`;
/** d(x) = s(x, x). */
export const diag = (x) => smn(x, x);

/** The same d, written inside the language: the text (fn (y) (run "x" "x" y)) built from x. */
const D_IN_LANGUAGE = '(cat "(fn (y) (run " (quote x) " " (quote x) " y))")';

/**
 * Kleene's recursion theorem as a construction: v(x, y) = φ_{F(d(x))}(y); e = d(v). Then φ_e(y) = φ_v(v, y) = φ_{F(d(v))}(y)
 * = φ_{F(e)}(y). F is a one-argument program from texts to texts.
 */
export function fixedPoint(F) {
  const v = `(fn (x y) (run (run ${literal(F)} ${D_IN_LANGUAGE}) y))`;
  return { v, e: diag(v) };
}

const same = (a, b) => (a.halted && b.halted ? a.value === b.value : !a.halted && !b.halted);
/** Compare two programs on the inputs: equal counts inputs where both answer alike or both give no answer. */
export function agree(e1, e2, inputs, opts) {
  const rows = inputs.map((y) => { const left = run(e1, [y], opts); const right = run(e2, [y], opts); return { y, left, right, same: same(left, right) }; });
  return { equal: rows.filter((r) => r.same).length, total: rows.length, rows };
}

/** F maps p to prefix + quote(p) + suffix: written in the language with the fixed parts as literals. */
const wrap = (prefix, suffix) => `(fn (p) (cat ${literal(prefix)} (quote p) ${literal(suffix)}))`;

/** A program that runs itself forever: the fixed point of p -> (fn (y) (run "p" y)). */
export const LOOP = fixedPoint(wrap('(fn (y) (run ', ' y))')).e;

const OWN_LENGTH = '(fn (p) (cat "(fn (y) " (str (len p)) ")"))';
const OWN_TEXT = '(fn (p) (cat "(fn (y) " (quote p) ")"))';
/** A program whose answer on every input is the length of its own text. */
export const selfLength = () => fixedPoint(OWN_LENGTH).e;
/** A quine from the theorem: its answer on every input is its own text. */
export const quineProgram = () => fixedPoint(OWN_TEXT).e;

/** Twenty transformations of programs (the rigor scene of gf17d2): each fixed point is checked on inputs 0..19. */
export const TRANSFORMS = Object.freeze([
  { name: 'own length', F: OWN_LENGTH },
  { name: 'own text (a quine)', F: OWN_TEXT },
  { name: 'own length plus input', F: '(fn (p) (cat "(fn (y) (add y " (str (len p)) "))"))' },
  { name: 'own text then input', F: wrap('(fn (y) (cat ', ' (str y)))') },
  { name: 'add one to own output', F: wrap('(fn (y) (add (run ', ' y) 1))') },
  { name: 'square the input (ignores p)', F: '(fn (p) "(fn (y) (mul y y))")' },
  { name: 'constant 7 (ignores p)', F: '(fn (p) "(fn (y) 7)")' },
  { name: 'double the input', F: '(fn (p) "(fn (y) (add y y))")' },
  { name: 'input mod 3', F: '(fn (p) "(fn (y) (mod y 3))")' },
  { name: 'first character of own text', F: '(fn (p) (cat "(fn (y) " (quote (next "")) ")"))' },
  { name: 'own length mod input+1', F: '(fn (p) (cat "(fn (y) (mod " (str (len p)) " (add y 1)))"))' },
  { name: 'own length times input', F: '(fn (p) (cat "(fn (y) (mul y " (str (len p)) "))"))' },
  { name: 'is the input its own length?', F: '(fn (p) (cat "(fn (y) (eq y " (str (len p)) "))"))' },
  { name: 'own text quoted', F: wrap('(fn (y) (quote ', '))') },
  { name: 'length of own quoted text', F: wrap('(fn (y) (len (quote ', ')))') },
  { name: 'own text twice', F: '(fn (p) (cat "(fn (y) (cat " (quote p) " \\"|\\" " (quote p) "))"))' },
  { name: 'parity of input', F: '(fn (p) "(fn (y) (if (eq (mod y 2) 0) \\"even\\" \\"odd\\"))")' },
  { name: 'own length below input?', F: '(fn (p) (cat "(fn (y) (lt " (str (len p)) " y))"))' },
  { name: 'input plus 100', F: '(fn (p) "(fn (y) (add y 100))")' },
  { name: 'own length minus input', F: '(fn (p) (cat "(fn (y) (sub " (str (len p)) " y))"))' },
].map(Object.freeze));

/** Would-be halting (or property) deciders: one-argument programs answering 1 or 0 about a program text. */
export const DECIDERS = Object.freeze([
  { name: 'yes iff the text has even length', text: '(fn (p) (eq (mod (len p) 2) 0))' },
  { name: 'always yes', text: '(fn (p) 1)' },
  { name: 'always no', text: '(fn (p) 0)' },
  { name: 'yes iff the text is longer than 300', text: '(fn (p) (lt 300 (len p)))' },
].map(Object.freeze));

/**
 * The halting problem from the theorem: e loops on 0 when H says e halts, and answers 0 when H says it loops. halts is
 * read by running e under the budget (the looping branch is LOOP, which never answers).
 */
export function haltingRefute(H) {
  const F = wrap(`(fn (y) (if (run ${literal(H)} `, `) (run ${literal(LOOP)} y) 0))`);
  const { e } = fixedPoint(F);
  const says = run(H, [e]).value;
  const halts = run(e, [0]).halted;
  return { e, says, halts, wrong: (says === 1) !== halts };
}

/**
 * Rice's theorem for the property "φ(0) = 0", witnesses a = (fn (y) 0) (has it) and b = (fn (y) 1) (lacks it): e behaves
 * as b when R says yes and as a when R says no, so R errs on e.
 */
export function rice(R, { a = '(fn (y) 0)', b = '(fn (y) 1)' } = {}) {
  const F = wrap(`(fn (y) (if (run ${literal(R)} `, `) (run ${literal(b)} y) (run ${literal(a)} y)))`);
  const { e } = fixedPoint(F);
  const says = run(R, [e]).value;
  const out = run(e, [0]);
  const has = out.halted && out.value === 0;
  return { e, says, has, wrong: (says === 1) !== has };
}
