/**
 * Arithmetization: syntax as numbers (GEB foundations, Board 5, station gf18, dives gf18d1 and gf18d2; also used by
 * gf19 and gf20). Pure: no DOM, no clock, no randomness; BigInt throughout. Codes are prime-power codes in our table
 * (js/core/geb/godel.js TNT_CODES: 0→1, S→2, =→3, +→4, ·→5, (→6, )→7, a→8, '→9, ~→10, ∧→11, ∨→12, ⊃→13, ∃→14, ∀→15, :→16).
 *
 *   code(text) · decode(n) (refuses a gap or an unknown exponent) · codesSomething(n) · exponents(n) · len(x)
 *   concat(x, y) (by exponents alone) · mpHolds(x, y, z): y = ⌜(⌝ x ⌜⊃⌝ z ⌜)⌝ · numeralCode(n)
 *   sub(x, n) (numeral of n for the free variable a) · subLength(x, n) · diag(x) = sub(x, x) (refused above a length)
 *   diagLength(x) · codonCode(text) · codonNumeralLength(text) · codonDiagLength(text) (geb/incompleteness-cinema codons)
 *   isTermCode(x) · isFormulaCode(x) (course-of-values recursion over shorter pieces) · prf(lines, y) (a toy proof system)
 *   proofCodeDigits(lineCodes) · bezout(a, b) -> [g, x, y]
 *   crt(residues, moduli) -> { c, M } | null · coprime(moduli) · beta(c, d, i) · betaWitness(seq, { factorial })
 *   betaAll(maxLen, maxEntry) (cached) · factorialModuliCoprime(k) · decodeAll() · miuArith(n) · miuAgree(k)
 */
import { TNT_CODES, encode, exponents as primeExponents, primes } from '../geb/godel.js';
import { codeOf, ownNumeralLength } from '../geb/incompleteness-cinema.js';
import { arith as miuArithmetic, numberOf } from '../geb/godelnum-cinema.js';
import { successors } from '../geb/miu.js';

export const CODES = TNT_CODES;
const SYMBOL = new Map(Object.entries(TNT_CODES).map(([s, c]) => [c, s]));
const big = (x) => BigInt(x);

/** The prime-power code of a string of our symbols. */
export const code = (text) => encode([...text], TNT_CODES);

/** The exponents of 2, 3, 5, ... (geb/godel.js; refuses a skipped prime). */
export const exponents = (n) => primeExponents(big(n));

/** The string a code stands for; RangeError when a prime is skipped or an exponent names no symbol. */
export function decode(n) {
  return exponents(n).map((e) => {
    if (!SYMBOL.has(e)) throw new RangeError(`no symbol has code ${e}`);
    return SYMBOL.get(e);
  }).join('');
}

export function codesSomething(n) { try { decode(n); return true; } catch { return false; } }

/** The number of symbols a code stands for. */
export const len = (x) => exponents(x).length;

/** code(s ⌢ t) from code(s) and code(t): multiply in t's exponents on the primes after s's. */
export function concat(x, y) {
  const ex = exponents(x); const ey = exponents(y);
  const ps = primes(ex.length + ey.length);
  return ey.reduce((acc, e, i) => acc * big(ps[ex.length + i]) ** big(e), big(x));
}

/** Does y code (A⊃B) where x codes A and z codes B? Checked by concatenation alone. */
export const mpHolds = (x, y, z) => [code('('), big(x), code('⊃'), big(z), code(')')].reduce(concat) === big(y);

export const numeral = (n) => `${'S'.repeat(Number(n))}0`;
export const numeralCode = (n) => code(numeral(n));

/** The free occurrences of the variable a (a not followed by '); a quantifier on a is refused in this toy. */
function freeAs(text) {
  if (/[∀∃]a(?!')/.test(text)) throw new RangeError('this toy sub works on formulas without a quantifier on a');
  return [...text].map((c, i) => (c === 'a' && text[i + 1] !== "'" ? i : -1)).filter((i) => i >= 0);
}

/** Symbols in sub(x, n) without building it: each free a (1 symbol) becomes the numeral of n (n + 1 symbols). */
export function subLength(x, n) {
  const text = decode(x);
  return big(text.length) + big(freeAs(text).length) * big(n);
}

/** sub(x, n): the code of the formula x with the numeral of n put for every free a. */
export function sub(x, n, { limit = 5000 } = {}) {
  const length = subLength(x, n);
  if (length > big(limit)) throw new RangeError(`the result would have ${length} symbols`);
  const text = decode(x); const at = new Set(freeAs(text)); const num = numeral(n);
  return code([...text].map((c, i) => (at.has(i) ? num : c)).join(''));
}

/** diag(x) = sub(x, x): the formula with its own code's numeral put for a. */
export const diag = (x, opts) => sub(x, big(x), opts);
export const diagLength = (x) => subLength(x, big(x));

/** The codon code (geb/incompleteness-cinema.js CODON: three decimal digits per symbol), as a number. */
export const codonCode = (text) => BigInt(codeOf(text));
export const codonNumeralLength = (text) => ownNumeralLength(text);
/** Symbols in diag of a formula in the codon coding: each free a becomes a numeral of code + 1 symbols. */
export function codonDiagLength(text) {
  const free = freeAs(text).length;
  return big([...text].length - free) + big(free) * ownNumeralLength(text);
}

// ---------- syntax by course-of-values recursion ----------
/** Spans of the symbol list that are terms and formulas, filled shortest first: each piece is decided from shorter ones. */
function grammar(sym) {
  const n = sym.length;
  const term = Array.from({ length: n + 1 }, () => Array(n + 1).fill(false));
  const form = Array.from({ length: n + 1 }, () => Array(n + 1).fill(false));
  const isVar = (i, j) => sym[i] === 'a' && sym.slice(i + 1, j).every((c) => c === "'");
  for (let size = 1; size <= n; size += 1) {
    for (let i = 0; i + size <= n; i += 1) {
      const j = i + size;
      let t = (size === 1 && sym[i] === '0') || isVar(i, j) || (sym[i] === 'S' && term[i + 1][j]);
      if (!t && sym[i] === '(' && sym[j - 1] === ')') {
        for (let k = i + 2; k < j - 2 && !t; k += 1) if ((sym[k] === '+' || sym[k] === '·') && term[i + 1][k] && term[k + 1][j - 1]) t = true;
      }
      term[i][j] = t;
      let f = false;
      for (let k = i + 1; k < j - 1 && !f; k += 1) if (sym[k] === '=' && term[i][k] && term[k + 1][j]) f = true;
      if (!f && sym[i] === '~') f = form[i + 1][j];
      if (!f && sym[i] === '(' && sym[j - 1] === ')') {
        for (let k = i + 2; k < j - 2 && !f; k += 1) if (['∧', '∨', '⊃'].includes(sym[k]) && form[i + 1][k] && form[k + 1][j - 1]) f = true;
      }
      if (!f && (sym[i] === '∀' || sym[i] === '∃')) {
        for (let k = i + 2; k < j - 1 && !f; k += 1) if (sym[k] === ':' && isVar(i + 1, k) && form[k + 1][j]) f = true;
      }
      form[i][j] = f;
    }
  }
  return { term: n > 0 && term[0][n], form: n > 0 && form[0][n] };
}

const symbolsOf = (x) => { try { return [...decode(x)]; } catch { return null; } };
export function isTermCode(x) { const s = symbolsOf(x); return s !== null && grammar(s).term; }
export function isFormulaCode(x) { const s = symbolsOf(x); return s !== null && grammar(s).form; }

// ---------- a toy proof system ----------
/**
 * Prf for a toy system: axiom 0=0; rule S, from t=u infer St=Su; modus ponens, from A and (A⊃B) infer B. lines are the
 * codes of the proof's lines (the proof as a sequence of codes); every check is bounded by the proof itself.
 */
export function prf(lines, y) {
  const faults = [];
  const axiom = code('0=0');
  lines.forEach((l, k) => {
    const before = lines.slice(0, k);
    if (big(l) === axiom) return;
    const text = symbolsOf(l)?.join('');
    if (text === undefined) { faults.push(`line ${k + 1}: codes nothing`); return; }
    const m = /^S(.+)=S(.+)$/.exec(text);
    const byS = m && before.some((b) => symbolsOf(b)?.join('') === `${m[1]}=${m[2]}`);
    const byMp = before.some((a) => before.some((imp) => mpHolds(a, imp, l)));
    if (!byS && !byMp) faults.push(`line ${k + 1}: ${text} follows by no rule`);
  });
  if (!lines.length || big(lines.at(-1)) !== big(y)) faults.push('the last line is not y');
  return { ok: faults.length === 0, faults };
}

/** Decimal digits of 2^c1 · 3^c2 · ... (exact for small codes, by logarithms otherwise). */
export function proofCodeDigits(lineCodes) {
  const ps = primes(lineCodes.length);
  const total = lineCodes.reduce((s, c) => s + big(c), 0n);
  if (total < 20000n) return lineCodes.reduce((acc, c, i) => acc * big(ps[i]) ** big(c), 1n).toString().length;
  const lg = lineCodes.reduce((s, c, i) => s + Number(c) * Math.log10(ps[i]), 0);
  return Math.floor(lg) + 1;
}

/** Extended Euclid: [g, x, y] with a x + b y = g = gcd(a, b). */
export function bezout(a, b) {
  if (b === 0) return [a, 1, 0];
  const [g, x, y] = bezout(b, a % b);
  return [g, y, x - Math.floor(a / b) * y];
}

// ---------- the β-function and the Chinese remainder theorem ----------
const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
export const coprime = (moduli) => moduli.every((m, i) => moduli.every((q, j) => i >= j || gcd(big(m), big(q)) === 1n));

function inverse(a, m) {
  let [r0, r1] = [m, ((a % m) + m) % m]; let [x0, x1] = [0n, 1n];
  while (r1 !== 0n) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [x0, x1] = [x1, x0 - q * x1]; }
  return r0 === 1n ? ((x0 % m) + m) % m : null;
}

/** The c below M = product of the moduli with c ≡ residue (mod each modulus); null unless pairwise coprime. */
export function crt(residues, moduli) {
  if (!coprime(moduli)) return null;
  let c = 0n; let M = 1n;
  moduli.forEach((mod, i) => {
    const m = big(mod); const r = big(residues[i]);
    const k = ((((r - c) % m) + m) % m) * inverse(M % m, m) % m;
    c += k * M; M *= m;
  });
  return { c, M };
}

/** Gödel's β-function: β(c, d, i) = c mod (1 + (i+1) d). */
export const beta = (c, d, i) => Number(big(c) % (1n + big(i + 1) * big(d)));

const fact = (k) => { let d = 1; for (let i = 2; i <= k; i += 1) d *= i; return d; };
/**
 * c and d with β(c, d, i) = seq[i]: the smallest d whose moduli are pairwise coprime and exceed the entries, or (factorial)
 * the textbook d = k! with k = max(length, entries).
 */
export function betaWitness(seq, { factorial = false } = {}) {
  const tryD = (d) => {
    const moduli = seq.map((_, i) => 1 + (i + 1) * d);
    if (seq.some((a, i) => a >= moduli[i])) return null;
    const r = crt(seq, moduli);
    return r && { d, moduli, c: r.c, M: r.M };
  };
  if (factorial) return tryD(fact(Math.max(seq.length, ...seq)));
  for (let d = 1; d < 100000; d += 1) { const w = tryD(d); if (w) return w; }
  return null;
}

const BETA_ALL = new Map();
/** Every sequence of length 1..maxLen with entries 0..maxEntry, its witness verified remainder by remainder (cached). */
export function betaAll(maxLen = 3, maxEntry = 3) {
  const key = `${maxLen}/${maxEntry}`;
  if (BETA_ALL.has(key)) return BETA_ALL.get(key);
  let sequences = 0; let witnessed = 0;
  const go = (s) => {
    if (s.length) {
      sequences += 1;
      const w = betaWitness(s);
      if (w && s.every((a, i) => beta(w.c, w.d, i) === a)) witnessed += 1;
    }
    if (s.length < maxLen) for (let a = 0; a <= maxEntry; a += 1) go([...s, a]);
  };
  go([]);
  const out = Object.freeze({ sequences, witnessed });
  BETA_ALL.set(key, out);
  return out;
}

/** For k = 1..maxK, d = k!: count pairs i < j < k whose moduli 1 + (i+1)d, 1 + (j+1)d share a factor. */
export function factorialModuliCoprime(maxK = 7) {
  let pairs = 0; let bad = 0;
  for (let k = 1; k <= maxK; k += 1) {
    const d = big(fact(k));
    for (let i = 0; i < k; i += 1) for (let j = i + 1; j < k; j += 1) {
      pairs += 1;
      if (gcd(1n + big(i + 1) * d, 1n + big(j + 1) * d) !== 1n) bad += 1;
    }
  }
  return { pairs, bad };
}

/** Every string of length 1..3 over 0, S, =, a: does it encode and decode to itself? */
export function decodeAll(alphabet = ['0', 'S', '=', 'a'], maxLen = 3) {
  let strings = 0; let ok = 0;
  const go = (s) => {
    if (s.length) { strings += 1; if (decode(code(s)) === s) ok += 1; }
    if (s.length < maxLen) for (const c of alphabet) go(s + c);
  };
  go('');
  return { strings, ok };
}

/** The MIU rules done as arithmetic on the number of a string (M=3, I=1, U=0; geb/godelnum-cinema.js). */
export const miuArith = (n) => miuArithmetic(big(n));

/** The first k strings M[IU]* of length 2..5: the arithmetic results equal the numbers of the string-rule results. */
export function miuAgree(k = 20) {
  const strs = [];
  const gen = (s) => { if (s.length > 1) strs.push(s); if (s.length < 5) for (const c of 'IU') gen(s + c); };
  gen('M');
  let agree = 0; let applications = 0;
  for (const s of strs.slice(0, k)) {
    const byString = successors(s).map((x) => numberOf(x.result)).sort();
    const byNumber = miuArith(numberOf(s)).map((x) => x.result).sort();
    applications += byString.length;
    if (byString.length === byNumber.length && byString.every((v, i) => v === byNumber[i])) agree += 1;
  }
  return { strings: Math.min(k, strs.length), agree, applications };
}
