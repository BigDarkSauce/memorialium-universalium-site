/**
 * The genetic code as a table: degeneracy, substitutions, frames (GEB foundations, station gf26). Pure: no DOM, no clock,
 * no randomness (seeded helpers take their seed). Reads geb/genetic.js (CODE, STOPS, START, translate, mrnaOf,
 * reverseComplement) and geb/typogenetics-cinema.js read-only.
 *
 *   degeneracy() -> { counts, byCount, stops, sense }   codeLength()
 *   substitutions(codon, code) -> the 9 single-base changes, each synonymous | nonsense | missense
 *   tally(code) -> { all 549, synonymous 134, nonsense 23, missense 392 }   byPosition(code) -> 8, 0, 126 of 183
 *   quietCodons() -> sense codons none of whose nine changes makes a stop
 *   randomTable(seed) (our model: the 64 meanings shuffled)   compare(seed, n) -> the real table against n shuffles
 *   frames(mrna)   sixFrames(dna)   insert(mrna, at, bases)   read(mrna) (an independent reader, compared with translate)
 *   seededStrands(count, seed)   seededMrnas(count, seed)   meselsonStahl(generation)
 *   typogenetics(strand)   selfCopyingStrands(maxLen) (cached)
 */
import { CODE, STOPS, START, translate, mrnaOf, reverseComplement } from '../geb/genetic.js';
import * as typo from '../geb/typogenetics-cinema.js';

/** @typedef {Record<string, string>} Table codon → three-letter amino acid or 'Stop' */
/** @typedef {{ codon: string, position: number, base: string, amino: string, kind: 'synonymous' | 'nonsense' | 'missense' }} Substitution */

const RNA = 'UCAG';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const senseCodons = (code) => Object.keys(code).filter((c) => code[c] !== 'Stop');

/** How many codons each amino acid has, grouped by that number. */
export function degeneracy() {
  const counts = {};
  for (const a of Object.values(CODE)) if (a !== 'Stop') counts[a] = (counts[a] ?? 0) + 1;
  const byCount = {};
  for (const [a, n] of Object.entries(counts)) (byCount[n] ??= []).push(a);
  for (const n of Object.keys(byCount)) byCount[n].sort();
  return { counts, byCount, stops: [...STOPS], sense: senseCodons(CODE).length };
}
/** 20 amino acids and a stop are 21 meanings: 16 pairs are too few, 64 triples enough; a base carries 2 bits. */
export const codeLength = () => ({ meanings: 21, pairs: 4 ** 2, triples: 4 ** 3, bitsPerBase: Math.log2(4) });

/** The nine codons one base away from a sense codon, positions 0..2, bases in the order U C A G. @returns {Substitution[]} */
export function substitutions(codon, code = CODE) {
  if (code[codon] === 'Stop') throw new RangeError(`${codon} is a stop codon, not a sense codon`);
  if (!(codon in code)) throw new RangeError(`${codon} is not a codon`);
  const out = [];
  for (let position = 0; position < 3; position += 1) for (const base of RNA) {
    if (base === codon[position]) continue;
    const m = codon.slice(0, position) + base + codon.slice(position + 1);
    const amino = code[m];
    out.push({ codon: m, position, base, amino, kind: amino === code[codon] ? 'synonymous' : amino === 'Stop' ? 'nonsense' : 'missense' });
  }
  return out;
}

/** Every substitution from every sense codon (61 × 9 = 549, exhaustive), by outcome. */
export function tally(code = CODE) {
  const t = { all: 0, synonymous: 0, nonsense: 0, missense: 0 };
  for (const c of senseCodons(code)) for (const s of substitutions(c, code)) { t.all += 1; t[s.kind] += 1; }
  return t;
}
/** Synonymous substitutions at the first, second and third base, of 183 each. */
export function byPosition(code = CODE) {
  const out = range(3).map(() => ({ synonymous: 0, total: 0 }));
  for (const c of senseCodons(code)) for (const s of substitutions(c, code)) {
    out[s.position].total += 1;
    if (s.kind === 'synonymous') out[s.position].synonymous += 1;
  }
  return out;
}
/** Sense codons none of whose nine knocks makes a stop. */
export const quietCodons = () => senseCodons(CODE).filter((c) => substitutions(c).every((s) => s.kind !== 'nonsense'));

// The linear congruential sequence of the study's scratch scripts, kept with its float arithmetic so the counts agree.
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };
const KEYS = Object.keys(CODE);
const VALUES = Object.values(CODE);
function shuffledTable(rnd) {
  const v = [...VALUES];
  for (let i = v.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return Object.fromEntries(KEYS.map((c, i) => [c, v[i]]));
}
/** Our model: the 64 meanings (3 stops included) dealt to the 64 codons by a seeded shuffle. @returns {Table} */
export const randomTable = (seed = 2026) => shuffledTable(lcg(seed));

// Coarse chemical classes (our choice): non-polar, aromatic, polar, acidic, basic.
const CLASS = Object.freeze({ Ala: 'np', Val: 'np', Leu: 'np', Ile: 'np', Met: 'np', Pro: 'np', Gly: 'np', Phe: 'ar', Trp: 'ar', Tyr: 'ar',
  Ser: 'po', Thr: 'po', Cys: 'po', Asn: 'po', Gln: 'po', Asp: 'ac', Glu: 'ac', Lys: 'ba', Arg: 'ba', His: 'ba' });
/** Of the missense substitutions, the share that keeps the amino acid's coarse class. */
function sameClassShare(code) {
  let same = 0; let missense = 0;
  for (const c of senseCodons(code)) for (const s of substitutions(c, code)) {
    if (s.kind !== 'missense') continue;
    missense += 1;
    if (CLASS[s.amino] === CLASS[code[c]]) same += 1;
  }
  return same / missense;
}
const COMPARE = new Map();
/**
 * The real table against n seeded shuffles (one sequence from seed): the shuffles' mean synonymous share, how many reach
 * the real 134, the real same-class share of missense changes and how many shuffles reach it. Labelled our model.
 */
export function compare(seed = 2026, n = 1000) {
  const key = `${seed}:${n}`;
  if (COMPARE.has(key)) return COMPARE.get(key);
  const real = tally(); const realSameClass = sameClassShare(CODE);
  const rnd = lcg(seed); let sum = 0; let atLeastRealSynonymous = 0; let atLeastRealSameClass = 0;
  for (let k = 0; k < n; k += 1) {
    const table = shuffledTable(rnd); const t = tally(table);
    sum += t.synonymous / t.all;
    if (t.synonymous >= real.synonymous) atLeastRealSynonymous += 1;
    if (sameClassShare(table) >= realSameClass) atLeastRealSameClass += 1;
  }
  const out = Object.freeze({ label: 'our model', tables: n, seed, meanSynonymous: sum / n, atLeastRealSynonymous, realSameClass, atLeastRealSameClass });
  COMPARE.set(key, out);
  return out;
}

/** The three reading frames of an mRNA, every whole codon with its meaning (stops included, not cut). */
export function frames(mrna) {
  return range(3).map((f) => {
    const out = [];
    for (let i = f; i + 3 <= mrna.length; i += 3) out.push({ codon: mrna.slice(i, i + 3), amino: CODE[mrna.slice(i, i + 3)] });
    return out;
  });
}
/** Three frames on each strand of a DNA duplex: the given strand and its reverse complement. */
export const sixFrames = (dna) => [...frames(mrnaOf(dna)), ...frames(mrnaOf(reverseComplement(dna)))];
/** Translate after inserting bases at a position (a frameshift unless a multiple of three). */
export const insert = (mrna, at, bases) => translate(mrna.slice(0, at) + bases + mrna.slice(at));

/** An independent reader: find the first A-U-G letter by letter, then read threes until a stop or the end. */
export function read(mrna) {
  let start = -1;
  for (let i = 0; i + 2 < mrna.length && start < 0; i += 1) if (mrna[i] === START[0] && mrna[i + 1] === START[1] && mrna[i + 2] === START[2]) start = i;
  if (start < 0) return { start, codons: [], aminos: [], stop: null };
  const codons = []; const aminos = [];
  for (let i = start; i + 3 <= mrna.length; i += 3) {
    const c = mrna[i] + mrna[i + 1] + mrna[i + 2];
    codons.push(c);
    if (STOPS.includes(c)) return { start, codons, aminos, stop: c };
    aminos.push(CODE[c]);
  }
  return { start, codons, aminos, stop: null };
}

/** count DNA strands of lengths 5, 6, ... (the study's script, seed 3). */
export function seededStrands(count, seed = 3) {
  const rnd = lcg(seed);
  return range(count).map((i) => range(5 + i).map(() => 'ACGT'[Math.floor(rnd() * 4)]).join(''));
}
/** count mRNAs of 30..69 bases; every other one has an AUG planted at a seeded place in its first third. */
export function seededMrnas(count, seed = 4) {
  const rnd = lcg(seed);
  return range(count).map((k) => {
    const s = range(30 + Math.floor(rnd() * 40)).map(() => RNA[Math.floor(rnd() * 4)]).join('');
    if (k % 2) return s;
    const at = Math.floor(rnd() * Math.floor(s.length / 3));
    return s.slice(0, at) + START + s.slice(at + 3);
  });
}

/** Fractions of heavy, hybrid and light duplexes after g generations in light medium, for semi-conservative and conservative copying. */
export function meselsonStahl(g) {
  const total = 2 ** g;
  const semi = g === 0 ? { heavy: 1, hybrid: 0, light: 0 } : { heavy: 0, hybrid: 2 / total, light: (total - 2) / total };
  return { semi, conservative: { heavy: 1 / total, hybrid: 0, light: 1 - 1 / total } };
}

/** Typogenetics through geb/typogenetics-cinema.js: the strand's enzymes, where each binds, and what it leaves. */
export function typogenetics(strand) {
  const genes = typo.translate(strand);
  return { genes, runs: genes.map((e) => { const r = typo.run(e, strand); return { enzyme: e, binds: typo.fold(e).letter, bound: r.bound, strands: r.strands }; }) };
}
const SELF = new Map();
/** Strands of lengths 2..maxLen whose own enzyme leaves at least two copies of the strand (exhaustive, cached). */
export function selfCopyingStrands(maxLen) {
  if (SELF.has(maxLen)) return SELF.get(maxLen);
  const found = []; let searched = 0;
  for (let len = 2; len <= maxLen; len += 1) for (let k = 0; k < 4 ** len; k += 1) {
    searched += 1;
    const s = range(len).map((i) => 'ACGT'[Math.floor(k / 4 ** i) % 4]).join('');
    for (const e of typo.translate(s)) {
      const r = typo.run(e, s);
      if (r.bound && typo.copiesIn(r.strands, s) >= 2) { found.push(s); break; }
    }
  }
  const out = Object.freeze({ searched, found });
  SELF.set(maxLen, out);
  return out;
}
