/**
 * Proofs of film gf01's analogies (docs/rebuild/cinema/02-MATTER.md): each checks twenty cases or more that could fail, or
 * declares an exhaustive finite domain, with the functions the sets draw with (js/core/gebf/formal.js, gf01-cinema.js) and,
 * where an independent reference exists, against js/core/geb/miu.js.
 */
import { P as proof, fail } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { MIU, apply, successors, layers, checkDerivation, countStrings, residueTable, system, search, isAxiom } from '../../../../core/gebf/formal.js';
import * as miu from '../../../../core/geb/miu.js';
import { countI, ruleEffects, CANDIDATES, candidateVerdict, FIFTH, fifthVerdict, fifthRule, allStrings } from '../../../../core/gebf/gf01-cinema.js';
import { COUNTS, STEPS, CHAIN, TABLE, EFFECTS } from './gf01-sets.js';
import { VERDICTS } from './gf01-sets2.js';

const range = (n, fn) => Array.from({ length: n }, (_, k) => fn(k));

export const PROOFS = Object.freeze({
  'gf01.sorts': proof('There are k^n strings of length n over k letters: counted by brute enumeration for k = 1..4 and n = 0..5 (24 cases) they agree with countStrings, and the film\'s counts 3, 9, 27, 81 are those of k = 3; the one-step successors of MIII are exactly MIIIU, MIIIIII and MU.', () => {
    const cases = range(24, (i) => ({ k: 1 + (i % 4), n: Math.floor(i / 4) }));
    const r = every(cases, ({ k, n }) => {
      const brute = n === 0 ? 1 : allStrings('MIUX'.slice(0, k), n).filter((s) => s.length === n).length;
      return brute === countStrings(k, n) ? true : `${brute} vs ${countStrings(k, n)}`;
    });
    if (!r.ok) return r;
    if (COUNTS.join() !== [1, 2, 3, 4].map((n) => allStrings('MIU', n).filter((s) => s.length === n).length).join()) return fail(r.cases, 'film counts off');
    const want = miu.successors('MIII').map((x) => x.result ?? x).sort();
    if (STEPS.map((s) => s.result).sort().join() !== want.join()) return fail(r.cases, `successors ${STEPS.map((s) => s.result)} vs ${want}`);
    return r;
  }),
  'gf01.stencil': proof('The stencil xI fits a string exactly when the string ends in I, with x the rest: checked on all 363 strings of length 1..5 over {M, I, U}; and a rule whose right side names a slot its left side lacks (a vague rule) is refused.', () => {
    const strs = allStrings('MIU', 5);
    const r = every(strs, (s) => {
      const fits = apply(MIU, s, 1);
      if (s.endsWith('I') !== (fits.length === 1)) return 'fit disagrees with "ends in I"';
      if (fits.length && (fits[0].binding.x !== s.slice(0, -1) || fits[0].result !== `${s}U`)) return 'wrong slot or result';
      return true;
    });
    if (!r.ok) return r;
    try { system({ alphabet: 'MIU', axioms: ['MI'], rules: [{ from: 'Mx', to: 'Mxy' }] }); return fail(r.cases, 'a vague rule was accepted'); } catch { return r; }
  }),
  'gf01.mill': proof('The checker accepts a derivation exactly when each line follows from the one above by its named rule: the film\'s MI, MII, MIIII, MIIIIU passes, and each of 24 corruptions (a wrong rule name, a changed line, a non-axiom start) is refused.', () => {
    if (!checkDerivation(MIU, CHAIN).ok) return fail(1, 'the film\'s derivation is refused');
    const cases = [];
    for (let i = 1; i < CHAIN.length; i += 2) for (const r of [1, 2, 3, 4]) if (r !== CHAIN[i] && !apply(MIU, CHAIN[i - 1], r).some((x) => x.result === CHAIN[i + 1])) cases.push(CHAIN.map((c, j) => (j === i ? r : c)));
    for (let i = 2; i < CHAIN.length; i += 2) for (const extra of ['U', 'I', 'M', 'UU']) cases.push(CHAIN.map((c, j) => (j === i ? c + extra : c)));
    for (const start of ['MII', 'MU', 'IM', 'M']) cases.push([start, ...CHAIN.slice(1)]);
    return every(cases.slice(0, 24), (ch) => (checkDerivation(MIU, ch).ok ? 'a corrupted derivation passed' : true));
  }),
  'gf01.millrace': proof('Rules apply wherever their pattern matches, with no one choosing: for every string reachable within four steps, formal.js successors give exactly the strings geb/miu.js finds, rule by rule.', () => every(layers(MIU, 4).flat(), (s) => {
    const a = successors(MIU, s).map((x) => x.result).sort().join(); const b = [...new Set(miu.successors(s).map((x) => x.result ?? x))].sort().join();
    return a === b ? true : `${s}: ${a} vs ${b}`;
  })),
  'gf01.layers': proof('The layers the wheel presses are exactly the breadth-first layers of geb/miu.js to depth 5, sizes 1, 2, 3, 5, 14, ...; every string of the first five layers (25) has a shortest derivation of exactly k steps.', () => {
    const a = layers(MIU, 5); const b = miu.layers('MI', 6);
    const strs = a.slice(0, 5).flatMap((L, k) => L.map((s) => ({ s, k })));
    const r = every(strs, ({ s, k }) => {
      if (!(b[k] ?? []).includes(s)) return `${s} not in miu.js layer ${k}`;
      const d = search(MIU, s, { maxLen: 18 }); return d && d.length - 1 === k ? true : `shortest derivation ${d ? d.length - 1 : 'none'} vs layer ${k}`;
    });
    if (!r.ok) return r;
    return a.map((L) => L.length).join() === b.map((L) => L.length).join() ? r : fail(r.cases, 'layer sizes differ');
  }),
  'gf01.cups': proof('The twelve-case table (remainder r of #I mod 3, rule 1..4) is what the rules really do: for each case, every application of that rule to a reachable string with remainder r gives a string whose remainder is the table\'s entry.', () => {
    const strs = layers(MIU, 5).flat(); let n = 0;
    for (let r = 0; r < 3; r += 1) for (let rule = 1; rule <= 4; rule += 1) {
      // Remainder 0 never occurs among theorems, so its row is checked on strings M + I^3j + U's built for the purpose.
      const pool = r === 0 ? ['MIII', 'MIIIU', 'MIIIIIIU', 'MUIII', 'MIIIUU', 'MUUIII'] : strs.filter((s) => countI(s) % 3 === r);
      let seen = 0;
      for (const s of pool) for (const { result } of apply(MIU, s, rule)) { seen += 1; if (countI(result) % 3 !== TABLE[r][rule - 1]) return fail(n, `${s} by rule ${rule}`); }
      if (!seen) return fail(n, `no application of rule ${rule} at remainder ${r}`);
      n += 1;
    }
    return { ok: true, cases: n };
  }, { cases: 12, domain: 'remainders {0, 1, 2} × rules {1, 2, 3, 4}' }),
  'gf01.induction': proof('Every theorem reachable within six steps has #I mod 3 in {1, 2} (an illustration of the induction, not a proof), MU has remainder 0, and the outside test (M then I\'s and U\'s, #I not a multiple of 3) agrees with geb/miu.js derivable on every such string.', () => every(layers(MIU, 6, { maxLen: 14 }).flat(), (s) => {
    if (countI(s) % 3 === 0) return 'remainder 0 reached';
    if (!miu.derivable(s)) return 'miu.js disagrees';
    return countI('MU') % 3 === 0 ? true : 'MU has remainder';
  })),
  'gf01.candidates': proof('Each candidate\'s verdict on screen is what the reachable strings say: a candidate that holds is checked on every string within five steps, a failure is checked at the very string named (the axiom, or the first layer that breaks it); five candidates over 82 strings.', () => {
    const strs = layers(MIU, 5).flat(); let n = 0;
    for (const v of VERDICTS) {
      const c = CANDIDATES.find((x) => x.id === v.id);
      if (v.holds) { for (const s of strs) { n += 1; if (!c.prop(s)) return fail(n, `${v.says} fails at ${s}`); } }
      else {
        n += 1;
        if (v.first.depth === 0) { if (c.prop('MI') || !isAxiom(MIU, 'MI')) return fail(n, `${v.says}: the axiom passes`); }
        else if (!v.breaks.strings.every((s) => !c.prop(s) && layers(MIU, v.breaks.depth)[v.breaks.depth].includes(s))) return fail(n, `${v.says}: named failures do not fail`);
      }
    }
    const want = { 'begins-M': true, odd: false, even: false, 'U-even': false, 'I-mod-3': true };
    for (const v of VERDICTS) if (v.holds !== want[v.id] || candidateVerdict(v.id, 5).holds !== want[v.id]) return fail(n, `${v.id} verdict changed`);
    return n >= 20 ? { ok: true, cases: n } : fail(n, 'too few strings');
  }),
  'gf01.fifth': proof('For each of the twelve fifth rules (add, repeat or remove k = 1..4), cup 0 is reachable by the residue table exactly when the search derives MU, and every derivation it finds checks rule by rule in MIU plus that rule.', () => {
    let n = 0;
    for (const { kind, k } of FIFTH) {
      const v = fifthVerdict(kind, k); n += 1;
      if (v.keeps === Boolean(v.derivation)) return fail(n, `${kind} ${k}: residues ${v.residues} but derivation ${Boolean(v.derivation)}`);
      if (v.derivation) {
        const sys = system({ alphabet: 'MIU', axioms: ['MI'], rules: [...MIU.rules.map((r) => r.spec), fifthRule(kind, k)] });
        const ch = v.derivation.flatMap((x, i) => (i === 0 ? [x.string] : [x.rule, x.string]));
        if (!checkDerivation(sys, ch).ok || v.derivation.at(-1).string !== 'MU') return fail(n, `${kind} ${k}: derivation refused`);
      }
    }
    return { ok: true, cases: n };
  }, { cases: 12, domain: 'fifth rules: add, repeat after M, remove × k = 1..4' }),
});

/** Re-exported so tests can check the effects the captions print. */
export const EFFECTS_SHOWN = EFFECTS.map((e) => e.add ?? e.mul);
export { ruleEffects };
