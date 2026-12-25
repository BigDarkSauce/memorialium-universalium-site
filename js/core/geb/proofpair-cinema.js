/**
 * Keys, locks and proof-pairs, computed for the deep dive "Keys, locks and proof-pairs" (js/cinema/episodes/ep12-d5.js;
 * docs/rebuild/geb-study/coverage/s4.json, s4.dv22). Pure.
 *
 *   TNT_EXAMPLES: the chapter's two alleged TNT proof-pairs (codons, 611 between lines)
 *   splitLines(m) -> the lines of a TNT proof-number (at each 611) · checkTNT(m, n) -> { ok, lines, steps, fault? }
 *     (axioms, specification of a by a numeral, and the interchange of ∀u:~ with ~∃u: are the rules it knows)
 *   miuLineChecks(m) -> each line of a MIU proof-number and whether it follows from the line before
 *   miuStrings(maxLen) -> every string M[IU]* up to maxLen · theoremBySearch(s, depth) · theoremByInvariant(s)
 */
import { fromCodons } from './mumon-cinema.js';
import { linesOf, arith } from './godelnum-cinema.js';
import { successors, layers, derivable } from './miu.js';

export const TNT_AXIOMS = Object.freeze(['∀a:~Sa=0', '∀a:(a+0)=a', "∀a:∀a':(a+Sa')=S(a+a')", '∀a:(a·0)=0', "∀a:∀a':(a·Sa')=((a·a')+a)"]);
export const TNT_EXAMPLES = Object.freeze([
  Object.freeze({ m: '626,262,636,223,123,262,111,666,611,223,123,666,111,666', n: '123,666,111,666' }),
  Object.freeze({ m: '626,262,636,223,123,262,111,666,611,223,333,262,636,123,262,111,666', n: '223,333,262,636,123,262,111,666' }),
]);
export const splitLines = (m) => m.split(',611,').map(fromCodons);
const numerals = Array.from({ length: 6 }, (_, k) => `${'S'.repeat(k)}0`);
function follows(prev, line) {
  if (TNT_AXIOMS.includes(line)) return 'axiom';
  for (const p of prev) {
    if (p.startsWith('∀a:') && !p.includes("a'")) for (const t of numerals) if (p.slice(3).replaceAll('a', t) === line) return 'specification';
    for (let i = p.indexOf('∀a:~'); i !== -1; i = p.indexOf('∀a:~', i + 1)) if (`${p.slice(0, i)}~∃a:${p.slice(i + 4)}` === line) return 'interchange';
    for (let i = p.indexOf('~∃a:'); i !== -1; i = p.indexOf('~∃a:', i + 1)) if (`${p.slice(0, i)}∀a:~${p.slice(i + 4)}` === line) return 'interchange';
  }
  return null;
}
export function checkTNT(m, n) {
  const lines = splitLines(m); const steps = [];
  for (let i = 0; i < lines.length; i += 1) {
    const why = follows(lines.slice(0, i), lines[i]); steps.push({ line: lines[i], why });
    if (!why) return { ok: false, lines, steps, fault: `line ${i + 1} follows from nothing` };
  }
  const last = lines.at(-1); const want = fromCodons(n);
  return last === want ? { ok: true, lines, steps } : { ok: false, lines, steps, fault: `the last line is ${last}, not ${want}` };
}

export function miuLineChecks(m) {
  const ls = linesOf(m);
  return ls.map((x, i) => ({ line: x, ok: i === 0 ? x === 31n : arith(ls[i - 1]).some((s) => s.result === x) }));
}
export function miuStrings(maxLen) {
  const out = []; const grow = (s) => { out.push(s); if (s.length < maxLen) for (const c of 'IU') grow(s + c); };
  grow('M'); return out;
}
const FOUND = new Map();
/** Found by search: the theorems reached from MI in 14 steps through strings of up to 18 letters. */
export function theoremBySearch(s, depth = 14, maxLength = 18) {
  const key = `${depth}|${maxLength}`; if (!FOUND.has(key)) FOUND.set(key, new Set(layers('MI', depth, { maxLength }).flat()));
  return FOUND.get(key).has(s);
}
export const theoremByInvariant = (s) => derivable(s);
export { successors };
