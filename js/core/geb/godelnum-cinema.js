/**
 * Numbering the MIU game, and its rules done as arithmetic (pure; for the cinema's episode 12, "Numbers that name
 * sentences"). Each symbol is a digit (M 3, I 1, U 0, as js/core/geb/miu.js toNumber), so a string is a number. A rule
 * that shifts, drops or inserts digits is the same as an arithmetic step with powers of ten: here the four rules are
 * written with nothing but division, remainder, multiplication and addition (no letters are read). Numbers made from 31
 * by these steps are the MIU-numbers. A derivation is its lines written one after the other (each line begins with 3, so
 * no separator is needed): a proof-number m; m and n form a proof-pair when m's lines start at 31, each follows from the
 * one before by an arithmetic rule, and the last is n. That test is bounded; asking whether n has any partner is not.
 *
 *   numberOf(s) · stringOf(n) · holes(s) -> digit per symbol · arith(n) -> [{ rule, result }] · miuNumbers(depth) -> Set
 *   proofNumber(lines) · linesOf(m) · isProofPair(m, n) -> { ok, checks, fault? } · searchPartner(n, depth) -> { found, tried }
 *   knots(n) -> decimal digits, units first · readKnots(k)
 */
import { toNumber, fromNumber } from './miu.js';

export const MIU_DIGITS = Object.freeze({ M: 3, I: 1, U: 0 });
export const numberOf = (s) => toNumber(s);
export const stringOf = (n) => fromNumber(n);
export const holes = (s) => [...s].map((c) => MIU_DIGITS[c]);

const TEN = 10n;
const pow = (k) => TEN ** BigInt(k);
/** How many decimal places n has, by division alone. */
export function places(n) { let k = 0; for (let x = n; x > 0n; x /= TEN) k += 1; return k; }

/** The four rules as arithmetic: rule 1 multiplies by 10, the others cut the number at powers of ten and join it again. */
export function arith(n) {
  const out = []; const len = places(n); const seen = new Set();
  const add = (rule, result) => { if (!seen.has(result)) { seen.add(result); out.push({ rule, result }); } };
  if (n % TEN === 1n) add(1, n * TEN);
  { const m = len - 1; const k = n % pow(m); if (n / pow(m) === 3n) add(2, n * pow(m) + k); }
  for (let m = len - 4; m >= 0; m -= 1) if ((n / pow(m)) % 1000n === 111n) add(3, (n / pow(m + 3)) * pow(m + 1) + n % pow(m));
  for (let m = len - 3; m >= 0; m -= 1) if ((n / pow(m)) % 100n === 0n) add(4, (n / pow(m + 2)) * pow(m) + n % pow(m));
  return out;
}

export function miuNumbers(depth) {
  const seen = new Set([31n]); let layer = [31n];
  for (let d = 0; d < depth; d += 1) { const next = []; for (const x of layer) for (const { result } of arith(x)) if (!seen.has(result)) { seen.add(result); next.push(result); } layer = next; }
  return seen;
}

export const proofNumber = (lines) => BigInt(lines.map((l) => String(numberOf(l))).join(''));
/** The lines a proof-number codes: a new line starts at every 3. */
export function linesOf(m) { return String(m).split(/(?=3)/).map((d) => BigInt(d)); }

/** The bounded test: at most (lines × rules × places) small checks, decided every time. */
export function isProofPair(m, n) {
  const ls = linesOf(m); let checks = 1;
  if (ls[0] !== 31n) return { ok: false, checks, fault: 'the first line is not the axiom 31' };
  for (let k = 1; k < ls.length; k += 1) {
    const next = arith(ls[k - 1]); checks += next.length + 1;
    if (!next.some((s) => s.result === ls[k])) return { ok: false, checks, fault: `${ls[k - 1]} does not lead to ${ls[k]}` };
  }
  checks += 1;
  return ls.at(-1) === n ? { ok: true, checks } : { ok: false, checks, fault: 'the last line is not n' };
}

/** The unbounded question, cut off at a depth: is there any proof-number for n? (tried counts the numbers made). */
export function searchPartner(n, depth) {
  const back = new Map([[31n, null]]); let layer = [31n]; let tried = 1;
  for (let d = 0; d < depth && !back.has(n); d += 1) {
    const next = [];
    for (const x of layer) for (const { result } of arith(x)) { tried += 1; if (!back.has(result)) { back.set(result, x); next.push(result); } }
    layer = next;
  }
  if (!back.has(n)) return { found: null, tried };
  const lines = []; for (let x = n; x !== null; x = back.get(x)) lines.unshift(x);
  return { found: BigInt(lines.map(String).join('')), tried };
}

export const knots = (n) => [...String(n)].reverse().map(Number);
export const readKnots = (k) => BigInt([...k].reverse().join('') || '0');
