/**
 * The rigor of episode 13's metaphors (pure; docs/rebuild/cinema/02-MATTER.md). Each cast part names a computation
 * over many cases: the liar has no consistent value; quining puts a phrase after its own quotation, so the sentence is
 * about itself; G is true and unprovable in the one world a sound system allows, and none is left if it were also
 * complete; the flipped diagonal of every table (patched as often as the width allows) is in none of its rows.
 * The film draws its tables, its quined sentence and its flicker with the same functions.
 *
 *   PROOFS: { 'incompleteness.*': { says, run() -> { ok, cases, fault? } } }
 */
import { quine, diagonal } from '../../core/geb/index.js';
import { godelWorlds, liarWorlds, patches, tableOf, excludedMiddle, secondWorlds } from '../../core/geb/incompleteness-cinema.js';
import { isProofPair, miuNumbers } from '../../core/geb/godelnum-cinema.js';
import { miu } from '../../core/geb/index.js';
import { TABLES } from './ep13-forms.js';
import { QUINED } from './ep13-play.js';

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const VERBS = ['has no proof', 'is false', 'is true', 'has a proof', 'is short', 'is long', 'yields a theorem', 'is about numbers', 'is printed twice', 'is written in English'];
const ADVERBS = ['', ' in TNT', ' in any system'];
/** Thirty predicates: ten verbs, each bare, in TNT, and in any system. */
const PREDICATES = VERBS.flatMap((v) => ADVERBS.map((a) => `${v}${a}`));
const PHRASES = [...PREDICATES, 'is preceded by its quotation', 'has five words', 'x', 'a b c', 'the stamp'];
/** Every system of one to three sentences, each saying of one of them that it is true, or that it is false (234 systems). */
const SYSTEMS = (() => { const out = []; for (let n = 1; n <= 3; n += 1) { const ids = ['A', 'B', 'C'].slice(0, n); const total = (2 * n) ** n; for (let x = 0; x < total; x += 1) { let v = x; out.push(ids.map((id) => { const c = v % (2 * n); v = Math.floor(v / (2 * n)); return { id, of: ids[c >> 1], value: (c & 1) === 0 }; })); } } return out; })();

export const PROOFS = Object.freeze({
  'incompleteness.liar': P('over every system of one to three sentences about each other\'s truth, the consistent values are exactly those where each sentence is true just when its claim holds; of the one-sentence systems only the liar has none', () => {
    const r = every(SYSTEMS, (sys) => {
      const rows = quine.rows(sys);
      for (const row of rows) { const direct = sys.every((x) => row.values[x.id] === (row.values[x.of] === x.value)); if (direct !== row.consistent) return 'a value misjudged'; }
      if (sys.length === 1) { const none = rows.every((row) => !row.consistent); if (none !== (sys[0].value === false)) return 'the one-sentence case'; }
      return true;
    });
    return r.ok && liarWorlds().length === 0 ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'the liar' };
  }),
  'incompleteness.stamp': P('quining prints the phrase in quotation marks, then the phrase again, and nothing else', () => every(PHRASES, (x) => {
    const s = quine.precede(x); const parts = quine.split(s);
    return (s === `${quine.quote(x)} ${x}` && parts.quoted === x && parts.rest === x) || 'not quote then phrase';
  })),
  'incompleteness.mirror': P('for every predicate, the quined sentence speaks of exactly itself, and the unquined phrase does not', () => {
    const r = every(PREDICATES, (p) => {
      const [, x, , s] = quine.construction(p);
      return (quine.describesItself(s) && !quine.describesItself(x) && quine.precede(quine.split(s).quoted) === s) || 'not about itself';
    });
    return r.ok && quine.describesItself(QUINED) ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'the film\'s sentence' };
  }),
  'incompleteness.iceberg': P('a sound system leaves one world, where G is true and unprovable; a sound and complete one leaves none', () => {
    const sound = godelWorlds(); const whole = godelWorlds({ complete: true });
    const ok = sound.length === 1 && sound[0].trueG && !sound[0].provG && whole.length === 0;
    return ok ? { ok: true, cases: 16 } : { ok: false, cases: 16, fault: JSON.stringify({ sound, whole }) };
  }, { cases: 16, domain: 'the 8 assignments of G true?, G provable?, not-G provable?, once under soundness and once under soundness with completeness' }),
  'incompleteness.lock': P('in every world a sound system allows, neither G nor not-G is provable, while "G or not-G" is true in every row', () => {
    const all = []; for (const trueG of [true, false]) for (const provG of [true, false]) for (const provNotG of [true, false]) all.push({ trueG, provG, provNotG });
    const allowed = new Set(godelWorlds().map((w) => JSON.stringify(w)));
    const r = every(all, (w) => !allowed.has(JSON.stringify(w)) || (!w.provG && !w.provNotG) || 'one side is provable');
    return r.ok && excludedMiddle().length === 2 && excludedMiddle().every(Boolean) ? { ok: true, cases: r.cases + 2 } : { ok: false, cases: r.cases, fault: r.fault ?? 'excluded middle' };
  }, { cases: 10, domain: 'the 8 assignments of G true?, G provable?, not-G provable?, and the 2 values of G for "G or not-G"' }),
  'incompleteness.well': P('every number up to 50 000 fails the bounded proof-pair test against MU\'s number 30, and no MIU-number within six steps has a count of 1-digits divisible by three (the outside reason why none ever will)', () => {
    const ks = Array.from({ length: 50001 }, (_, k) => k);
    const r = every(ks, (k) => !isProofPair(BigInt(k), 30n).ok || 'a proof of MU');
    if (!r.ok) return r;
    const made = [...miuNumbers(6)];
    return made.every((x) => [...String(x)].filter((d) => d === '1').length % 3 !== 0) && !miu.derivable('MU') ? { ok: true, cases: r.cases + made.length } : { ok: false, cases: r.cases, fault: 'the invariant' };
  }),
  'incompleteness.cage': P('the flipped diagonal of every table is in none of its rows, and stays out however often the table is patched', () => {
    const tables = [...TABLES];
    for (let seed = 1; seed <= 300; seed += 1) tables.push(...patches(tableOf(3 + (seed % 4), 9, seed), 3));
    return every(tables.map((t) => t.map((r) => r.join(''))), (rows) => {
      const t = rows.map((r) => [...r].map(Number)); const d = diagonal.flipped(t);
      if (diagonal.inTable(t, d)) return 'the diagonal is a row';
      return diagonal.firstDifferences(t).every((c, i) => c >= 1 && c <= i + 1) || 'differs too late';
    });
  }),
  'incompleteness.second': P('with the first theorem proved inside ("Con implies G"), detachment and soundness, no world lets the system prove its own consistency', () => {
    const w = secondWorlds();
    return w.length >= 1 && w.every((x) => !x.provCon && !x.provG && x.trueG) ? { ok: true, cases: 8 } : { ok: false, cases: 8, fault: JSON.stringify(w) };
  }, { cases: 8, domain: 'the 8 assignments of consistency provable?, G provable?, G true?' }),
  'incompleteness.uncle': P('for every predicate, the uncle alone is about something else, and the uncle put after its own quotation is about exactly itself', () => every(PREDICATES, (p) => {
    const [, uncle, , g] = quine.construction(p);
    return (!quine.describesItself(uncle) && quine.describesItself(g) && quine.split(g).quoted === uncle && quine.split(g).rest === uncle) || 'not the uncle\'s trick';
  })),
});
