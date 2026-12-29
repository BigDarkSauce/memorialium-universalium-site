/**
 * Film helpers for station gf26 of the GEB foundations, "The genetic code: life as a formal system". Pure: no DOM, no clock, no
 * randomness (the seeded run takes its seed). Reads geb/genetic.js and gebf/codon.js read-only; adds what the films draw:
 *
 *   rackOrder()                      the 64 codons as the rack holds them: tier = first base, group = second, place = third (U C A G)
 *   blockFamilies()                  amino acids whose codons all share their first two letters, and those that do not
 *   codingMessages(aminos)           every codon string that translates to the given amino acids (synonyms multiply)
 *   shift(mrna, at, bases)           a frameshift laid out codon by codon: the frame read before and after the insertion
 *   synonymousCounts(seed, n)        the synonymous count of each of n seeded shuffles, in the very order codon.compare draws them
 *   histogram(counts, width)         counts per bin of `width`
 *   knock(codon) / quietAndBest(codon, position)   one jar's nine knocks; the hold's goal (a stop-free jar, knocked at its best position)
 *   duplex(top) / unzip(top)         a strand and the partner laid opposite it; the two duplexes after one round of copying
 */
import { CODE, complement, translate } from '../geb/genetic.js';
import { substitutions, byPosition, tally } from './codon.js';

export const BASES = 'UCAG';
/** The 64 codons tier by tier (first base), group by group (second base), place by place (third base), in the order U C A G. */
export const rackOrder = () => [...BASES].flatMap((a) => [...BASES].flatMap((b) => [...BASES].map((c) => `${a}${b}${c}`)));
/** Where codon c stands in the rack: { tier, group, place } (0..3 each). */
export const slotOf = (c) => ({ tier: BASES.indexOf(c[0]), group: BASES.indexOf(c[1]), place: BASES.indexOf(c[2]) });

/** Amino acids whose codons lie in one block of the same first two letters, and those spread over two blocks. */
export function blockFamilies() {
  const blocks = {};
  for (const [c, a] of Object.entries(CODE)) if (a !== 'Stop') (blocks[a] ??= new Set()).add(c.slice(0, 2));
  const one = Object.keys(blocks).filter((a) => blocks[a].size === 1).sort();
  const spread = Object.keys(blocks).filter((a) => blocks[a].size > 1).sort();
  return { one, spread };
}

/** Every mRNA string (codons joined) that translates codon by codon to `aminos`. */
export function codingMessages(aminos) {
  const of = (a) => Object.keys(CODE).filter((c) => CODE[c] === a);
  return aminos.reduce((acc, a) => acc.flatMap((m) => of(a).map((c) => m + c)), ['']);
}

/** A frameshift: the codons read from `start` before and after `bases` are inserted at index `at`. */
export function shift(mrna, at, bases) {
  const after = mrna.slice(0, at) + bases + mrna.slice(at);
  const before = translate(mrna); const then = translate(after);
  return { after, before, then, firstChanged: then.codons.findIndex((c, i) => c !== before.codons[i]) };
}

// The study's linear congruential sequence and shuffle, exactly as js/core/gebf/codon.js draws them (tests check the mean agrees).
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };
const KEYS = Object.keys(CODE); const VALUES = Object.values(CODE);
function shuffled(rnd) {
  const v = [...VALUES];
  for (let i = v.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return Object.fromEntries(KEYS.map((c, i) => [c, v[i]]));
}
const COUNTS = new Map();
/** Our model: the synonymous count of each of n shuffled tables from one seeded sequence (the tables codon.compare draws). */
export function synonymousCounts(seed = 2026, n = 1000) {
  const key = `${seed}:${n}`; if (COUNTS.has(key)) return COUNTS.get(key);
  const rnd = lcg(seed); const out = [];
  for (let k = 0; k < n; k += 1) out.push(tally(shuffled(rnd)).synonymous);
  const frozen = Object.freeze(out); COUNTS.set(key, frozen); return frozen;
}
/** How many counts fall in each bin [k·width, (k+1)·width), up to the largest. */
export function histogram(counts, width) {
  const bins = Array.from({ length: Math.floor(Math.max(...counts) / width) + 1 }, () => 0);
  for (const c of counts) bins[Math.floor(c / width)] += 1;
  return bins;
}

/** A jar knocked into each of its nine neighbours: the substitutions, and how many of each kind. */
export function knock(codon) {
  const subs = substitutions(codon);
  const count = (k) => subs.filter((s) => s.kind === k).length;
  return { subs, synonymous: count('synonymous'), nonsense: count('nonsense'), missense: count('missense') };
}
/** The position (1..3) whose single-base changes keep the amino acid most often over the whole table. */
export const bestPosition = () => { const p = byPosition(); return 1 + p.reduce((b, x, i) => (x.synonymous > p[b].synonymous ? i : b), 0); };
/** The hold's goal: a sense codon none of whose nine knocks makes a stop, knocked at the best position. */
export function quietAndBest(codon, position) {
  if (!(codon in CODE) || CODE[codon] === 'Stop') return { won: false, quiet: false, best: position === bestPosition() };
  const quiet = knock(codon).nonsense === 0; const best = position === bestPosition();
  return { won: quiet && best, quiet, best };
}

/** A strand and the partner laid opposite it, base by base (the partner read left to right under it, 3′ to 5′). */
export const duplex = (top) => ({ top, bottom: complement(top) });
/** One round of copying: each old strand is the template of a new partner (semi-conservative). */
export function unzip(top) {
  const d = duplex(top);
  return [{ top: d.top, bottom: complement(d.top), old: 'top' }, { top: complement(d.bottom), bottom: d.bottom, old: 'bottom' }];
}
