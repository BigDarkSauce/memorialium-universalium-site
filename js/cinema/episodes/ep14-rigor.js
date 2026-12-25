/**
 * The rigor of episode 14's metaphors (pure; docs/rebuild/cinema/02-MATTER.md). Each cast part names a computation over
 * many cases: the film's strand makes two of itself each round, so the pool doubles; the press prints exactly the
 * program it runs; pairing undoes itself and the film's gene reads as its protein; every enzyme of every short strand
 * writes, wherever it writes, the true partner of the base it passes; a strand copied whole parts into itself and its
 * partner read the other way round. The film draws with the same functions (run, offspring, translate, press).
 *
 *   PROOFS: { 'replication.*': { says, run() -> { ok, cases, fault? } } }
 */
import { genetic, quine } from '../../core/geb/index.js';
import { partner, reversePartner, press, PAIR, anticodon, RNA_PAIR } from '../../core/geb/replication-cinema.js';
import { translate, run, offspring, copiesIn, fold } from '../../core/geb/typogenetics-cinema.js';
import { PROGRAM } from './ep14-play.js';
import { GENE, STRAND } from './ep14-forms.js';

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const strands = (len) => { let out = ['']; for (let k = 0; k < len; k += 1) out = out.flatMap((s) => [...'ACGT'].map((b) => s + b)); return out; };
const UP_TO_6 = [1, 2, 3, 4, 5, 6].flatMap(strands);
const UP_TO_5 = [1, 2, 3, 4, 5].flatMap(strands);
const VERBS = ['print this twice', 'say this', 'copy me', 'write this out', 'read this aloud', 'x', 'a b'];
const TAILS = ['', ', first in quotes', ' after its quotation', ' again'];
/** Twenty-eight lines: seven instructions, each with four tails (the film's line among them). */
const LINES = VERBS.flatMap((v) => TAILS.map((t) => `${v}${t}`));

export const PROOFS = Object.freeze({
  // Only cases that could fail count (owner's session, 2026-12-26): the film's strand doubling round by round, and every
  // near-miss of it (each single-base change, deletion, neighbour swap and cut) failing to copy itself. A sweep of short
  // palindromes was dropped: none of them copies itself, so those cases tested nothing.
  'replication.seed': P('the film\'s strand makes two of itself and doubles for five rounds, while every one of the 107 distinct strands one change away from it (single-base changes, deletions, neighbour swaps, cuts) fails to copy itself', () => {
    let pool = [STRAND];
    for (let g = 1; g <= 5; g += 1) { pool = pool.flatMap(offspring); if (pool.length !== 2 ** g || copiesIn(pool, STRAND) !== 2 ** g) return { ok: false, cases: g, fault: `round ${g}: ${pool.length}` }; }
    const near = new Set();
    for (let i = 0; i < STRAND.length; i += 1) {
      for (const b of 'ACGT') if (b !== STRAND[i]) near.add(STRAND.slice(0, i) + b + STRAND.slice(i + 1));
      near.add(STRAND.slice(0, i) + STRAND.slice(i + 1));
      if (i < STRAND.length - 1 && STRAND[i] !== STRAND[i + 1]) near.add(STRAND.slice(0, i) + STRAND[i + 1] + STRAND[i] + STRAND.slice(i + 2));
    }
    for (let k = 1; k < STRAND.length; k += 1) { near.add(STRAND.slice(0, k)); near.add(STRAND.slice(k)); }
    near.delete(STRAND);
    const r = every([...near], (s0) => copiesIn(offspring(s0), s0) < 2 || 'a near-miss copies itself too');
    return { ...r, cases: r.cases + 5 };
  }),
  'replication.press': P('the press prints exactly the program it runs, and no other line it is given comes back unchanged', () => {
    const r = every(LINES, (d) => { const q = quine.precede(d); return (press(q) === q && press(d) !== d && press(`${quine.quote(d)} ${d}!`) !== `${quine.quote(d)} ${d}!`) || 'not a fixed point'; });
    return r.ok && press(PROGRAM) === PROGRAM ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'the film\'s program' };
  }),
  'replication.braid': P('pairing A with T and C with G undoes itself on every strand, and the film\'s gene reads ten amino acids, then UGA', () => {
    const r = every(UP_TO_6, (s) => (partner(partner(s)) === s && genetic.complement(s) === partner(s) && [...s].every((b, i) => PAIR[partner(s)[i]] === b)) || 'pairing fails');
    const t = genetic.translate(genetic.mrnaOf(GENE));
    return r.ok && t.aminos.length === 10 && t.aminos[0] === 'Met' && t.stop === 'UGA' ? r : { ok: false, cases: r.cases, fault: r.fault ?? t.aminos.join() };
  }),
  'replication.bead': P('on every strand of up to six bases, every enzyme it codes binds to the letter its fold names, and writes only true partners', () => every(UP_TO_6, (s) => {
    for (const e of translate(s)) {
      const r = run(e, s); const letter = fold(e).letter;
      if (r.bound !== s.includes(letter)) return 'binding disagrees with the fold';
      for (const st of r.trace) for (let i = 0; i < st.rows[0].length; i += 1) if (st.rows[0][i] && st.rows[1][i] && PAIR[st.rows[0][i]] !== st.rows[1][i]) return `a wrong partner under ${e}`;
    }
    return true;
  })),
  'replication.mirror': P('a strand whose enzyme writes its whole partner parts into itself and its partner read the other way round; the quine\'s quoted part is the rest of it', () => {
    const r = every(UP_TO_6, (s) => {
      for (const e of translate(s)) {
        const t = run(e, s); const last = t.trace.at(-1);
        if (t.bound && last && last.rows[1].every((b) => b !== null) && last.rows[0].every((b) => b !== null) && last.cuts.length === 0) {
          if (!(t.strands.includes(last.rows[0].join('')) && t.strands.includes([...last.rows[1]].reverse().join('')))) return 'did not part into the pair';
          if (last.rows[0].join('') === s && !t.strands.includes(reversePartner(s))) return 'the partner is not read the other way';
        }
      }
      return true;
    });
    return r.ok && quine.split(PROGRAM).quoted === quine.split(PROGRAM).rest ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'quine' };
  }),
  'replication.insert': P('an insert command on any short strand adds exactly its base, just right of the unit the enzyme is bound to', () => every(UP_TO_5, (s0) => {
    for (const c of ['ina', 'inc', 'ing', 'int']) {
      const p = s0.indexOf(fold([c]).letter); const r = run([c], s0);
      if ((p >= 0) !== r.bound) return 'binding';
      if (p >= 0 && r.strands.join() !== s0.slice(0, p + 1) + c[2].toUpperCase() + s0.slice(p + 1)) return `${c} gave ${r.strands}`;
    }
    return true;
  })),
  'replication.delete': P('a delete removes exactly the bound unit and leaves the rest as the pieces either side of the gap', () => every(UP_TO_5, (s0) => {
    const p = s0.indexOf(fold(['del']).letter); const r = run(['del'], s0); if (p < 0) return true;
    return r.strands.join('|') === [s0.slice(0, p), s0.slice(p + 1)].filter(Boolean).join('|') || `gave ${r.strands}`;
  })),
  'replication.cut': P('a cut splits the strand just right of the bound unit, and no base is lost', () => every(UP_TO_5, (s0) => {
    const p = s0.indexOf(fold(['cut']).letter); const r = run(['cut'], s0); if (p < 0) return true;
    return (r.strands.join('|') === [s0.slice(0, p + 1), s0.slice(p + 1)].filter(Boolean).join('|') && r.strands.join('').length === s0.length) || `gave ${r.strands}`;
  })),
  'replication.switch': P('a switch with no partner base under the enzyme ends its work; after copying, it moves onto the partner, which parts off read the other way', () => every(UP_TO_5, (s0) => {
    const r0 = run(['swi'], s0); if (r0.bound && r0.strands.join() !== s0) return 'a bare switch changed the strand';
    const e = ['cop', 'swi']; const p = s0.indexOf(fold(e).letter); const r = run(e, s0); if (p < 0) return true;
    return (r.trace.at(-1).row === 1 && r.strands.includes(s0) && r.strands.includes(PAIR[s0[p]])) || `gave ${r.strands}`;
  })),
  'replication.order': P('an enzyme does its commands one at a time, in order, and stops for good when it runs off the strand', () => every(UP_TO_5, (s0) => {
    for (const e of translate(s0)) { const r = run(e, s0); if (!r.bound) continue; const done = r.trace.slice(1).map((t) => t.cmd); if (done.length > e.length || done.some((c, i) => c !== e[i])) return 'out of order'; }
    return true;
  })),
  'replication.trna': P('each of the 64 codons has one anticodon that pairs with it base by base, read the other way; pairing twice gives the codon back', () => every(Object.keys(genetic.CODE), (c) => {
    const a = anticodon(c);
    return ([...c].every((b, i) => RNA_PAIR[b] === a[2 - i]) && anticodon(a) === c) || 'mispaired';
  })),
});
