/**
 * TNT strings as numbers, with our own three-digit codes (pure; for the deep dives of episode 8: ep08d5 "austere", ep08d12
 * "successor"). Each symbol gets a codon of three digits, so a string is the number whose digits are its codons in order.
 * The table is ours, not the book's (Chapter IX gives its own). Two things the chapter promises are computed here:
 * a rule of TNT becomes arithmetic on these numbers (add S puts the codon of S in front of each side), and austere TNT,
 * with one letter and a tick, makes "is a variable" one plain digit pattern, like "is a numeral".
 *
 *   CODONS, AUSTERE_SYMBOLS, FULL_SYMBOLS · codonsOf(text) -> ['101', ...] · codeOf(text) -> BigInt · textOf(code)
 *   addSArith(code) -> BigInt (S put before each side, by division and multiplication only) · splitCodons(code) -> BigInt[]
 *   isVariableCode(code, { austere }) · isNumeralCode(code) · austerize(formula) -> the formula with b..e renamed a′, a″ ...
 */
import { parse, show } from './tnt.js';

/** Our codons: 101 upward in the order the chapter introduces the symbols; b to e (not austere) at the end. */
export const CODONS = Object.freeze({
  0: '101', S: '102', '=': '103', '+': '104', '·': '105', '(': '106', ')': '107', a: '108', '′': '109', '~': '110',
  '∧': '111', '∨': '112', '⊃': '113', '<': '114', '>': '115', '∃': '116', '∀': '117', ':': '118',
  b: '119', c: '120', d: '121', e: '122',
});
export const FULL_SYMBOLS = Object.freeze(Object.keys(CODONS));
export const AUSTERE_SYMBOLS = Object.freeze(FULL_SYMBOLS.filter((s) => !'bcde'.includes(s)));
const SYMBOL_OF = Object.freeze(Object.fromEntries(Object.entries(CODONS).map(([s, c]) => [c, s])));
const THOUSAND = 1000n;

export function codonsOf(text) {
  return [...String(text).replace(/\s/g, '').replace(/'/g, '′')].map((ch) => {
    const c = CODONS[ch]; if (!c) throw new RangeError(`no code for "${ch}"`); return c;
  });
}
export const codeOf = (text) => BigInt(codonsOf(text).join(''));
/** The codons of a number, most significant first, peeled off by division by 1000. */
export function splitCodons(code) {
  const out = []; for (let x = code; x > 0n; x /= THOUSAND) out.unshift(x % THOUSAND); return out;
}
export const textOf = (code) => splitCodons(code).map((c) => { const s = SYMBOL_OF[String(c)]; if (!s) throw new RangeError(`no symbol for ${c}`); return s; }).join('');
const join = (cs) => cs.reduce((n, c) => n * THOUSAND + c, 0n);

/**
 * Add S as arithmetic: for the number of an equation r=t, the number of Sr=St. Only the codon of = is looked for
 * (one division by 1000 at a time); the codon of S is multiplied in front of each side.
 */
export function addSArith(code) {
  const cs = splitCodons(code); const eq = BigInt(CODONS['=']); const s = BigInt(CODONS.S);
  const k = cs.indexOf(eq); if (k < 0) throw new RangeError('not an equation');
  return join([s, ...cs.slice(0, k), eq, s, ...cs.slice(k + 1)]);
}

/** "Is a variable": one letter codon, then any number of tick codons (austere: the letter must be a). */
export function isVariableCode(code, { austere = true } = {}) {
  const cs = splitCodons(code).map(String); if (!cs.length) return false;
  const letters = austere ? [CODONS.a] : ['a', 'b', 'c', 'd', 'e'].map((l) => CODONS[l]);
  return letters.includes(cs[0]) && cs.slice(1).every((c) => c === CODONS['′']);
}
/** "Is a numeral": any number of S codons, then the codon of 0. The same shape as an austere variable, mirrored. */
export function isNumeralCode(code) {
  const cs = splitCodons(code).map(String);
  return cs.length > 0 && cs.at(-1) === CODONS[0] && cs.slice(0, -1).every((c) => c === CODONS.S);
}

/** Rename every variable of a formula into austere TNT: a stays a, then b, c, d, e (and primed forms) become fresh a′, a″ ... */
export function austerize(formula) {
  const x = parse(formula); const names = []; const seen = (n) => { if (!names.includes(n)) names.push(n); };
  const walk = (t) => { if (!t || typeof t !== 'object') return; if (t.t === 'var') seen(t.name); if (t.v) seen(t.v); for (const k of ['a', 'b']) walk(t[k]); };
  walk(x);
  const taken = new Set(names.filter((n) => /^a′*$/.test(n)));
  const map = new Map(); let k = 0;
  for (const n of names) {
    if (/^a′*$/.test(n)) { map.set(n, n); continue; }
    let m; do { m = `a${'′'.repeat(k)}`; k += 1; } while (taken.has(m));
    taken.add(m); map.set(n, m);
  }
  const ren = (t) => {
    if (!t || typeof t !== 'object') return t;
    const out = { ...t };
    if (t.t === 'var') out.name = map.get(t.name);
    if (t.v) out.v = map.get(t.v);
    for (const key of ['a', 'b']) if (t[key]) out[key] = ren(t[key]);
    return out;
  };
  return show(ren(x));
}
