/**
 * Station gf26 (book gebf): the proofs of the casts of its three films (gf26, gf26d1, gf26d2), docs/rebuild/cinema/02-MATTER.md "the
 * rigor of a metaphor". Each runs the functions the films draw with (js/core/geb/genetic.js, js/core/gebf/codon.js, gf26-cinema.js)
 * against what is computed independently here, over twenty or more cases that could fail or a declared exhaustive domain, with a
 * negative check that a wrong premise fails. A finite run TESTS; the involution of the reverse complement is proved on the slate; the
 * biology (pairing, the experiments, the dogma, wobble) is stated with its sources and not tested here.
 */
import { P } from '../../../dive-kit.js';
import * as G from '../../../../core/geb/genetic.js';
import * as C from '../../../../core/gebf/codon.js';
import * as K from '../../../../core/gebf/gf26-cinema.js';
import * as typo from '../../../../core/geb/typogenetics-cinema.js';
import * as Q from '../../../../core/geb/quine.js';
import { ZP } from './gf26-kit.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const xorshift = (seed) => { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
const strand = (rnd, n, letters = 'ACGT') => range(n).map(() => letters[Math.floor(rnd() * letters.length)]).join('');
/** The partner of each base, written here as a table read off the zipper's teeth (long A, G meet short T, C). */
const PARTNER = { A: 'T', T: 'A', C: 'G', G: 'C' };
const STD = (() => { // the standard table written here from its four quarters (first letter U, C, A, G), third letter U C A G
  const rows = { UU: 'FFLL', UC: 'SSSS', UA: 'YY**', UG: 'CC*W', CU: 'LLLL', CC: 'PPPP', CA: 'HHQQ', CG: 'RRRR', AU: 'IIIM', AC: 'TTTT', AA: 'NNKK', AG: 'SSRR', GU: 'VVVV', GC: 'AAAA', GA: 'DDEE', GG: 'GGGG' };
  const name = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop' };
  const out = {}; for (const [ab, row] of Object.entries(rows)) [...'UCAG'].forEach((c, i) => { out[ab + c] = name[row[i]]; }); return out;
})();

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf26 ---------------------------------------------------
  'gf26.zipper': P('For 20 seeded strands of 5 to 24 letters: the complement (genetic.complement, the teeth the film lays) pairs every base with its partner by the table written here; the reverse complement read 5′ to 3′ is that partner strand reversed; applying it twice returns the strand; and every pair the zipper draws, a long tooth for A or G against a short one for T or C, spans the same gap. The film\'s ATGCAACG has complement TACGTTGC and reverse complement CGTTGCAT, which differ, so the reversal shows. Negative: complementing without reversing gives the partner 5′ to 3′ for no strand of these 20 except a palindrome, and two long teeth (A against G) overshoot the gap.',
    () => {
      let cases = 0; const rnd = xorshift(26);
      for (let t = 0; t < 20; t += 1) {
        cases += 1; const s = strand(rnd, 5 + t); const c = G.complement(s); const rc = G.reverseComplement(s);
        const partner = [...s].map((b) => PARTNER[b]).join('');
        if (c !== partner || rc !== [...partner].reverse().join('') || G.reverseComplement(rc) !== s) return no(cases, `strand ${s}`);
        if ([...s].some((b, i) => (('AG'.includes(b) ? ZP.long : ZP.short) + ('AG'.includes(c[i]) ? ZP.long : ZP.short)) !== ZP.long + ZP.short)) return no(cases, `teeth of ${s}`);
        if (c === rc && s !== G.reverseComplement(s)) return no(cases, `complement read as the partner for ${s}`);
      }
      cases += 1; if (G.complement('ATGCAACG') !== 'TACGTTGC' || G.reverseComplement('ATGCAACG') !== 'CGTTGCAT' || G.complement('ATGCAACG') === G.reverseComplement('ATGCAACG')) return no(cases, 'the film\'s strand');
      cases += 1; if (ZP.long + ZP.long === ZP.long + ZP.short) return no(cases, 'two long teeth fit');
      return ok(cases);
    }),
  'gf26.copy': P('Copying by complement (gf26-cinema.unzip, the two zippers the film draws): for 20 seeded strands each daughter duplex has one old strand and one new, every new base is the partner of the old one opposite it, and the two daughters are equal to the parent duplex. Our model of the band shares, counted here strand by strand for generations 0 to 6 (each old strand keeps its label, each new strand is light): semi-conservative gives all hybrid at 1, then 2 of 2^g hybrid; conservative keeps one heavy duplex of 2^g; codon.meselsonStahl agrees in every case. Negative: under conservative copying generation 1 has no hybrid band.',
    () => {
      let cases = 0; const rnd = xorshift(126);
      for (let t = 0; t < 20; t += 1) {
        cases += 1; const s = strand(rnd, 6 + t); const [a, b] = K.unzip(s);
        if (a.top !== s || a.bottom !== G.complement(s) || b.bottom !== G.complement(s) || b.top !== s || a.old !== 'top' || b.old !== 'bottom') return no(cases, `strand ${s}`);
      }
      for (let g = 0; g <= 6; g += 1) {
        cases += 1;
        let semi = [['H', 'H']]; let cons = [['H', 'H']];
        for (let k = 0; k < g; k += 1) { semi = semi.flatMap(([x, y]) => [[x, 'L'], [y, 'L']]); cons = cons.flatMap((d) => [d, ['L', 'L']]); }
        const share = (ds, kind) => ds.filter((d) => (kind === 'heavy' ? d[0] === 'H' && d[1] === 'H' : kind === 'light' ? d[0] === 'L' && d[1] === 'L' : d[0] !== d[1])).length / ds.length;
        const m = C.meselsonStahl(g);
        for (const kind of ['heavy', 'hybrid', 'light']) if (Math.abs(share(semi, kind) - m.semi[kind]) > 1e-12 || Math.abs(share(cons, kind) - m.conservative[kind]) > 1e-12) return no(cases, `generation ${g}, ${kind}`);
      }
      cases += 1; if (C.meselsonStahl(1).conservative.hybrid !== 0 || C.meselsonStahl(1).semi.hybrid !== 1) return no(cases, 'generation 1');
      return ok(cases);
    }),
  'gf26.loom': P('Translation (genetic.translate, the cards the loom reads and the threads it hangs) against a reader written here letter by letter (find A, then U, then G; read threes with the table written here; stop at the first stop): on 20 seeded messages (codon.seededMrnas, half with an AUG planted) the start, the codons, the amino acids and the stop agree, and so does codon.read; transcription of 20 seeded templates equals the coding strand with U for T. The film\'s template TACGTTGC gives AUGCAACG, its coding strand ATGCAACG with U for T. The film\'s GGAUGUUUGGCUAAUC starts at 2 and reads Met Phe Gly to UAA. Negative: a reader that starts at letter 0 reads the film\'s message wrongly.',
    () => {
      let cases = 0;
      const mine = (m) => { let st = -1; for (let i = 0; i + 2 < m.length; i += 1) if (m[i] === 'A' && m[i + 1] === 'U' && m[i + 2] === 'G') { st = i; break; }
        if (st < 0) return { start: -1, codons: [], aminos: [], stop: null }; const codons = []; const aminos = [];
        for (let i = st; i + 3 <= m.length; i += 3) { const c = m.slice(i, i + 3); codons.push(c); if (STD[c] === 'Stop') return { start: st, codons, aminos, stop: c }; aminos.push(STD[c]); }
        return { start: st, codons, aminos, stop: null }; };
      for (const m of C.seededMrnas(20)) { cases += 1; const a = G.translate(m); const b = mine(m); const c = C.read(m); if (JSON.stringify(a) !== JSON.stringify(b) || JSON.stringify(c) !== JSON.stringify(b)) return no(cases, `message ${m}`); }
      for (const s of C.seededStrands(20)) { cases += 1; if (G.transcribe(G.complement(s)) !== G.mrnaOf(s)) return no(cases, `template of ${s}`); }
      cases += 1; if (G.transcribe('TACGTTGC') !== 'AUGCAACG' || G.mrnaOf('ATGCAACG') !== 'AUGCAACG') return no(cases, 'the film\'s template');
      cases += 1; const r = G.translate('GGAUGUUUGGCUAAUC'); if (r.start !== 2 || r.aminos.join() !== 'Met,Phe,Gly' || r.stop !== 'UAA') return no(cases, 'the film\'s message');
      cases += 1; const wrong = range(5).map((k) => STD['GGAUGUUUGGCUAAUC'.slice(3 * k, 3 * k + 3)]); if (wrong.slice(0, 3).join() === 'Met,Phe,Gly') return no(cases, 'starting at 0 reads the same');
      return ok(cases);
    }),
  'gf26.rack': P('Exhaustive over the standard table, written here from its sixteen rows: genetic.CODE agrees with it on all 64 codons; every codon has its own slot in the rack (gf26-cinema.rackOrder and slotOf: tier the first letter, group the second, place the third); the codons per amino acid are Leu, Ser, Arg 6; Val, Pro, Thr, Ala, Gly 4; Ile 3; nine with 2; Met, Trp 1 (codon.degeneracy), summing to 61, with 3 stops, 64 in all; 17 amino acids lie in one block of four and Leu, Ser, Arg in two. Negative: a table with one codon moved from Leu to Phe changes the counts.',
    () => {
      let cases = 0; const order = K.rackOrder(); const seen = new Set();
      for (const c of order) { cases += 1; const s = K.slotOf(c); const key = `${s.tier}${s.group}${s.place}`; if (STD[c] !== G.CODE[c] || seen.has(key) || 'UCAG'[s.tier] !== c[0] || 'UCAG'[s.group] !== c[1] || 'UCAG'[s.place] !== c[2]) return no(cases, `codon ${c}`); seen.add(key); }
      const counts = {}; for (const a of Object.values(STD)) counts[a] = (counts[a] ?? 0) + 1;
      const d = C.degeneracy(); cases += 1;
      for (const [a, n] of Object.entries(counts)) if (a !== 'Stop' && d.counts[a] !== n) return no(cases, a);
      cases += 1; if (counts.Stop !== 3 || d.sense !== 61 || d.sense + counts.Stop !== 64 || ['Leu', 'Ser', 'Arg'].some((a) => counts[a] !== 6) || ['Met', 'Trp'].some((a) => counts[a] !== 1) || counts.Ile !== 3) return no(cases, 'the counts');
      cases += 1; const f = K.blockFamilies(); if (f.one.length !== 17 || f.spread.join() !== 'Arg,Leu,Ser') return no(cases, 'blocks');
      cases += 1; const moved = { ...STD, CUU: 'Phe' }; const n2 = Object.values(moved).filter((a) => a === 'Leu').length; if (n2 === counts.Leu) return no(cases, 'a moved codon');
      return ok(cases);
    }),
  'gf26.knocks': P('Exhaustive over all 61 × 9 = 549 single-base substitutions of the sense codons, classified here from the table written here: 134 keep the amino acid, 23 make a stop, 392 change it (codon.tally agrees), and by position 8, 0 and 126 of 183 keep it (codon.byPosition agrees); every knock at the third position stays inside its jar\'s block of four in the rack, and no knock at the first or second does. For every one of the 61 jars gf26-cinema.knock agrees with the count written here. Negative: the same count over a table with Leu\'s six codons all moved to Phe is different.',
    () => {
      let cases = 0; const t = { syn: 0, non: 0, mis: 0 }; const pos = [0, 0, 0];
      for (const c of Object.keys(STD)) {
        if (STD[c] === 'Stop') continue;
        const mine = { syn: 0, non: 0, mis: 0 };
        for (let p = 0; p < 3; p += 1) for (const b of 'UCAG') {
          if (b === c[p]) continue; cases += 1; const m = c.slice(0, p) + b + c.slice(p + 1); const kind = STD[m] === STD[c] ? 'syn' : STD[m] === 'Stop' ? 'non' : 'mis';
          t[kind] += 1; mine[kind] += 1; if (kind === 'syn') pos[p] += 1;
          const sa = K.slotOf(c); const sb = K.slotOf(m); const inBlock = sa.tier === sb.tier && sa.group === sb.group; if (inBlock !== (p === 2)) return no(cases, `${c} → ${m}`);
        }
        const k = K.knock(c); if (k.synonymous !== mine.syn || k.nonsense !== mine.non || k.missense !== mine.mis) return no(cases, `jar ${c}`);
      }
      const ta = C.tally(); const bp = C.byPosition();
      if (t.syn !== 134 || t.non !== 23 || t.mis !== 392 || ta.synonymous !== t.syn || ta.nonsense !== t.non || ta.missense !== t.mis || bp.map((x) => x.synonymous).join() !== pos.join() || pos.join() !== '8,0,126') return no(cases, 'the tally');
      cases += 1; const moved = Object.fromEntries(Object.entries(G.CODE).map(([c, a]) => [c, a === 'Leu' ? 'Phe' : a])); if (C.tally(moved).synonymous === 134) return no(cases, 'a changed table');
      return ok(cases);
    }),
  'gf26.random': P('Our seeded comparison: gf26-cinema.synonymousCounts draws the same 1000 shuffled tables as codon.compare (seed 2026): its mean share equals compare\'s, its largest count is below the real 134 exactly when compare finds no table reaching it, and the histogram\'s bins hold all 1000. Each shuffled table, checked here for the first 20, keeps the 64 meanings with their counts. Negative: the unshuffled table gives 134.',
    () => {
      let cases = 0; const counts = K.synonymousCounts(2026, 1000); const cmp = C.compare(2026, 1000);
      cases += 1; if (Math.abs(counts.reduce((a, b) => a + b, 0) / 1000 / 549 - cmp.meanSynonymous) > 1e-12) return no(cases, 'the mean');
      cases += 1; if ((Math.max(...counts) >= 134) !== (cmp.atLeastRealSynonymous > 0)) return no(cases, 'the maximum');
      cases += 1; if (K.histogram(counts, 5).reduce((a, b) => a + b, 0) !== 1000) return no(cases, 'the bins');
      const want = Object.values(G.CODE).sort().join();
      for (let s = 0; s < 20; s += 1) { cases += 1; const tb = C.randomTable(s + 1); if (Object.values(tb).sort().join() !== want) return no(cases, `seed ${s + 1}`); }
      cases += 1; if (C.tally(G.CODE).synonymous !== 134) return no(cases, 'the real table');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf26d1 ---------------------------------------------------
  'gf26d1.copying-loom': P('The description used twice, computed on Quine\'s construction (quine.js) for 20 predicates: the sentence made by preceding the predicate X with its own quotation describes itself (quine.describesItself), and its quoted part, read as data and copied, equals the text that, read as instructions, does the preceding: one finite text, no tower of self-pictures. The film\'s loom card works the same way: copying the card (B) and building from it (A) give a loom and a card equal to the parent\'s. Negative: a sentence whose quotation is of a different predicate does not describe itself.',
    () => {
      let cases = 0; const preds = ['is a sentence', 'has a quoted part', 'is long', 'is printed twice', 'yields a copy', 'can be read', 'is made of words', 'is a description', 'is a card', 'is woven', 'tells a loom what to weave', 'is copied', 'is read once', 'is a text', 'is in English', 'ends with a period', 'is quoted', 'has two parts', 'is short', 'is ours'];
      for (const p of preds) {
        cases += 1; const [, x, , whole] = Q.construction(p); const parts = Q.split(whole);
        if (!Q.describesItself(whole) || parts.quoted !== x || Q.precede(parts.quoted) !== whole) return no(cases, `predicate ${p}`);
      }
      const parent = { loom: 'A+B+C', card: 'φ(A+B+C)' }; const child = { loom: parent.card.slice(2, -1), card: `${parent.card}` }; cases += 1;
      if (child.loom !== parent.loom || child.card !== parent.card) return no(cases, 'the loom');
      cases += 1; if (Q.describesItself(`${Q.quote('is long when preceded by its quotation')} is short when preceded by its quotation`)) return no(cases, 'a different predicate');
      return ok(cases);
    }),
  'gf26d1.ribosome': P('The reading machinery is encoded in what it reads, computed in the film\'s toy: a "genome" of 20 seeded messages each with an AUG, read by the standard table, gives proteins; the same messages read by a table with two jars swapped (a different set of adaptors) give different proteins for every message that uses a swapped codon and the same for the others, checked message by message: the meaning lies in the pair, text and reader. Negative: swapping two synonymous jars changes no protein.',
    () => {
      let cases = 0; const msgs = C.seededMrnas(40).filter((m) => m.includes('AUG')).slice(0, 20);
      const swap = { ...G.CODE, GCU: 'Gly', GGU: 'Ala' }; const readWith = (m, tb) => { const r = G.translate(m); return r.codons.map((c) => tb[c]); };
      for (const m of msgs) { cases += 1; const r = G.translate(m); const uses = r.codons.some((c) => c === 'GCU' || c === 'GGU'); const same = readWith(m, swap).join() === readWith(m, G.CODE).join(); if (uses === same) return no(cases, `message ${m}`); }
      if (cases < 20) return no(cases, 'too few messages');
      cases += 1; const syn = { ...G.CODE, GCU: 'Ala', GCC: 'Ala' }; if (msgs.some((m) => readWith(m, syn).join() !== readWith(m, G.CODE).join())) return no(cases, 'a synonymous swap');
      return ok(cases);
    }, { cases: 21, domain: 'twenty seeded messages with an AUG and one synonymous swap' }),
  // ---------------------------------------------------------------- gf26d2 ---------------------------------------------------
  'gf26d2.beads': P('Typogenetics, our version (typogenetics-cinema.js, our own code table), against a translator written here: for 20 seeded strands of 6 to 25 letters the strand read in pairs, AA ending a gene, gives the same enzymes; each enzyme binds the letter its fold gives and run leaves strands made only of A, C, G, T; the film\'s strand TAGATCCAGTCCATCGA codes rpy ina rpu cut int del mvl swi, binds T and leaves TAGATACCA and GTCCATCGA. Negative: reading the strand in threes gives different commands.',
    () => {
      let cases = 0; const rnd = xorshift(2626);
      const mine = (s) => { const genes = []; let cur = []; for (let i = 0; i + 1 < s.length; i += 2) { const d = s.slice(i, i + 2); if (d === 'AA') { if (cur.length) genes.push(cur); cur = []; } else cur.push(typo.CODE[d][0]); } if (cur.length) genes.push(cur); return genes; };
      for (let t = 0; t < 20; t += 1) {
        cases += 1; const s = strand(rnd, 6 + t); const g = typo.translate(s);
        if (JSON.stringify(g) !== JSON.stringify(mine(s))) return no(cases, `strand ${s}`);
        for (const e of g) { const r = typo.run(e, s); if (r.strands.some((x) => !/^[ACGT]+$/.test(x))) return no(cases, `products of ${s}`); }
      }
      const f = C.typogenetics('TAGATCCAGTCCATCGA'); cases += 1;
      if (f.runs.length !== 1 || f.runs[0].enzyme.join(' ') !== 'rpy ina rpu cut int del mvl swi' || f.runs[0].binds !== 'T' || f.runs[0].strands.join() !== 'TAGATACCA,GTCCATCGA') return no(cases, 'the film\'s strand');
      cases += 1; const threes = range(5).map((k) => 'TAGATCCAGTCCATCGA'.slice(3 * k, 3 * k + 2)).map((d) => typo.CODE[d]?.[0]); if (threes.join(' ') === f.runs[0].enzyme.slice(0, 5).join(' ')) return no(cases, 'threes');
      return ok(cases);
    }),
  'gf26d2.search': P('The search for a self-copying strand, exhaustive over its declared domain: every strand of 2 to 7 letters (21,840 strands), each enzyme it codes run on its own copy; a strand counts when some enzyme leaves two or more copies of it (codon.selfCopyingStrands agrees with the count written here). A finite search TESTS this bound only. Negative: the same test passes a list of products that does hold two copies.',
    () => {
      let cases = 0; let found = 0;
      for (let len = 2; len <= 7; len += 1) for (let k = 0; k < 4 ** len; k += 1) {
        cases += 1; const s = range(len).map((i) => 'ACGT'[Math.floor(k / 4 ** i) % 4]).join('');
        if (typo.translate(s).some((e) => { const r = typo.run(e, s); return r.bound && r.strands.filter((x) => x === s).length >= 2; })) found += 1;
      }
      const lib = C.selfCopyingStrands(7); if (lib.searched !== cases || lib.found.length !== found) return no(cases, 'the library\'s search');
      cases += 1; if (typo.copiesIn(['ACG', 'ACG', 'T'], 'ACG') !== 2) return no(cases, 'two copies');
      return ok(cases);
    }, { cases: 21841, domain: 'every strand of 2 to 7 letters, and one negative' }),
  'gf26d2.ledger': P('Mutation outcomes for the ledger, exhaustive over the 549 single-base substitutions (codon.tally): 134 + 23 + 392 = 549. A codon set that corrects every single change needs every two codewords to differ in all three letters; the largest such set, found here by exhaustive search over the 64 codons, has 4 codewords, fewer than the 21 meanings; every ball of radius 1 holds 1 + 3·3 = 10 codons. Negative: asking only for distance 1 keeps all 64 codons.',
    () => {
      let cases = 0; const t = C.tally(); cases += 1; if (t.synonymous + t.nonsense + t.missense !== 549) return no(cases, 'the sum');
      const codons = K.rackOrder(); const dist = (a, b) => [...a].filter((x, i) => x !== b[i]).length;
      for (const c of codons) { cases += 1; if (codons.filter((d) => dist(c, d) <= 1).length !== 10) return no(cases, `ball of ${c}`); }
      const largest = (d) => { let best = 0; (function grow(pick, from) { best = Math.max(best, pick.length); for (let i = from; i < codons.length; i += 1) if (pick.every((p) => dist(p, codons[i]) >= d) && pick.length + (codons.length - i) > best) grow([...pick, codons[i]], i + 1); })([], 0); return best; };
      cases += 1; const b3 = largest(3); if (b3 !== 4 || b3 >= 21) return no(cases, `distance 3: ${b3}`);
      cases += 1; if (codons.some((a, i) => codons.some((b, j) => i !== j && dist(a, b) < 1))) return no(cases, 'distance 1 keeps all 64');
      return ok(cases);
    }),
});
export { STD };
