/**
 * Station gf17 (book gebf, "Fixed points, quines and Kleene's recursion theorem"): the computations its films show that
 * kleene.js, ski.js and quine.js do not already make. Pure: no DOM, no clock, no randomness; nothing is ever evaluated as
 * JavaScript (programs of the toy language run in kleene.js's own interpreter).
 *
 *   attempt(k) -> the naive print("…") program nested k deep · regress(n) -> [{ depth, length, quotes, closes }]
 *   quoteParts(template) -> { template, quoted, code, total }: the 113 = 54 + 59 of the press
 *   sameLetters(a, b) -> letters equal place by place (and the length of the longer text)
 *   lines(text, width) -> the text cut into lines of at most width characters
 *   gapAt(i) -> our template with its first marker moved to place i · GAPS: the places the hold offers
 *   noSelf(F) -> the construction with the diagonal step taken out (x in place of d(x)): its e and F(e) disagree
 *   padded(F, k) -> fixed points made from v padded with 0..k-1 extra spaces: k different texts, each a fixed point
 *   smnRows(e, x, ys) -> [{ y, left, right }]: φ_s(e,x)(y) against φ_e(x, y)
 *   SIX: the diagonal skeleton's six rows (table, diagonal, flip, fixed point of the flip, outcome)
 */
import { TEMPLATE, quineCheck, run, smn, diag, agree, literal } from './kleene.js';

// ---------- the regress ----------
/** The naive attempt nested k deep: print("…") with its own text put in for the dots k - 1 times. */
export function attempt(k) {
  if (!Number.isInteger(k) || k < 1) throw new RangeError('depth from 1');
  let s = 'print("…")';
  for (let i = 1; i < k; i += 1) s = `print(${JSON.stringify(s)})`;
  return s;
}
/** Depths 1..n: the length, the quotation marks in it, and whether it is finished (it never is: the dots stay inside). */
export const regress = (n) => Array.from({ length: n }, (_, i) => { const s = attempt(i + 1); return Object.freeze({ depth: i + 1, length: [...s].length, quotes: [...s].filter((c) => c === '"').length, closes: !s.includes('…') }); });

// ---------- the press ----------
/** The template once as code (without its marker) and once quoted: their lengths add up to the program's. */
export function quoteParts(template = TEMPLATE) {
  const quoted = JSON.stringify(template);
  return Object.freeze({ template: template.length, quoted: quoted.length, code: template.length - 1, total: quineCheck(template).length, escapes: quoted.length - template.length - 2 });
}
/** Letters equal place by place, and the length of the longer text (113 of 113 when they are the same text). */
export function sameLetters(a, b) {
  const n = Math.max(a.length, b.length); let same = 0;
  for (let i = 0; i < n; i += 1) if (a[i] === b[i]) same += 1;
  return Object.freeze({ same, of: n });
}
/** A text cut into lines of at most `width` characters (no letter is lost: joined back they give the text). */
export const lines = (text, width) => Array.from({ length: Math.ceil(text.length / width) }, (_, i) => text.slice(i * width, (i + 1) * width));

/** Our template with its first marker taken out and put back at place i (i = 8 gives the template itself). */
const BARE = TEMPLATE.replace('%', '');
export const gapAt = (i) => BARE.slice(0, i) + '%' + BARE.slice(i);
/** The places the hold offers for the gap: the start, inside the name, the right place, after the semicolon, inside print. */
export const GAPS = Object.freeze([0, 6, 8, 9, 21]);

// ---------- the recursion theorem, taken apart ----------
/**
 * The construction without its diagonal step: v′ runs F on its own first input x as it is, not on d(x). Then e′ = s(v′, v′)
 * behaves as F(v′), not as F(e′): the self-reference is gone and so is the fixed point.
 */
export function noSelf(F) {
  const v = `(fn (x y) (run (run ${literal(F)} x) y))`;
  const e = diag(v); const Fe = run(F, [e]).value;
  return Object.freeze({ v, e, Fe });
}
/** Fixed points from v padded with k = 0..n-1 extra spaces after "fn": n different texts e, each with φ_e = φ_F(e). */
export function padded(F, n) {
  const D = '(cat "(fn (y) (run " (quote x) " " (quote x) " y))")';
  return Array.from({ length: n }, (_, k) => { const v = `(fn${' '.repeat(k + 1)}(x y) (run (run ${literal(F)} ${D}) y))`; const e = diag(v); return Object.freeze({ k, e, Fe: run(F, [e]).value }); });
}
/** s-m-n on a sample: the program s(e, x) on y against e on (x, y). */
export const smnRows = (e, x, ys) => ys.map((y) => Object.freeze({ y, left: run(smn(e, x), [y]).value, right: run(e, [x, y]).value }));

/** Agreement of e and F(e) on inputs 0..n-1. */
export const agreeOn = (e, Fe, n = 20) => agree(e, Fe, Array.from({ length: n }, (_, y) => y));

// ---------- the diagonal skeleton ----------
/** The six rows: what the table is, the diagonal entry, the flip, whether the flip has a fixed point, how it ends. */
export const SIX = Object.freeze([
  { name: 'Cantor', table: 'x and the set f(x)', flip: 'complement', fixed: false, ends: 'size' },
  { name: 'Russell', table: 'sets, x ∈ x?', flip: 'not a member', fixed: false, ends: 'contradiction' },
  { name: 'liar', table: 'sentences', flip: 'is false', fixed: false, ends: 'contradiction' },
  { name: 'halting', table: 'programs on inputs', flip: 'loop if it halts', fixed: false, ends: 'undecidable' },
  { name: 'Gödel', table: 'formulas, own code', flip: 'not provable', fixed: true, ends: 'unprovable' },
  { name: 'Kleene', table: 'programs, s(x, x)', flip: 'any computable F', fixed: true, ends: 'existence' },
].map(Object.freeze));
