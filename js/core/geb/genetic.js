/**
 * The genetic code (GEB lesson 15). Pure: no DOM, no clock.
 *
 * CODE is the standard genetic code (NCBI translation table 1, "The Standard Code"; the same table as the English
 * Wikipedia article "DNA and RNA codon tables"): 64 mRNA codons, 61 for the 20 amino acids in their three-letter
 * names and 3 for "Stop". RU gives the names as Russian textbooks write them.
 *
 *   complement(dna)   base by base, A–T and C–G          reverseComplement(dna)   the other strand read 5′ to 3′
 *   transcribe(template) -> mRNA paired to the template strand (A→U, T→A, C→G, G→C)
 *   mrnaOf(coding) -> the same mRNA, from the coding strand (T becomes U)
 *   translate(mrna) -> { start, codons, aminos, stop }   from the first AUG, in threes, to the first stop in that frame
 *                      (start −1 when there is no AUG; stop null when the frame runs out first)
 *   STAGES: the order the central dogma's molecules come in: DNA, mRNA, codons, protein
 */

const BASES = 'UCAG';
// The table row by row: first base U, C, A, G; second base U, C, A, G; third base U, C, A, G.
const AMINOS = [
  'Phe', 'Phe', 'Leu', 'Leu', 'Ser', 'Ser', 'Ser', 'Ser', 'Tyr', 'Tyr', 'Stop', 'Stop', 'Cys', 'Cys', 'Stop', 'Trp',
  'Leu', 'Leu', 'Leu', 'Leu', 'Pro', 'Pro', 'Pro', 'Pro', 'His', 'His', 'Gln', 'Gln', 'Arg', 'Arg', 'Arg', 'Arg',
  'Ile', 'Ile', 'Ile', 'Met', 'Thr', 'Thr', 'Thr', 'Thr', 'Asn', 'Asn', 'Lys', 'Lys', 'Ser', 'Ser', 'Arg', 'Arg',
  'Val', 'Val', 'Val', 'Val', 'Ala', 'Ala', 'Ala', 'Ala', 'Asp', 'Asp', 'Glu', 'Glu', 'Gly', 'Gly', 'Gly', 'Gly',
];

export const CODE = Object.freeze(Object.fromEntries(AMINOS.map((a, i) => [
  `${BASES[Math.floor(i / 16)]}${BASES[Math.floor(i / 4) % 4]}${BASES[i % 4]}`, a,
])));

export const STOPS = Object.freeze(Object.keys(CODE).filter((c) => CODE[c] === 'Stop').sort());
export const START = 'AUG';

export const RU = Object.freeze({
  Ala: 'Ала', Arg: 'Арг', Asn: 'Асн', Asp: 'Асп', Cys: 'Цис', Gln: 'Глн', Glu: 'Глу', Gly: 'Гли', His: 'Гис', Ile: 'Иле',
  Leu: 'Лей', Lys: 'Лиз', Met: 'Мет', Phe: 'Фен', Pro: 'Про', Ser: 'Сер', Thr: 'Тре', Trp: 'Три', Tyr: 'Тир', Val: 'Вал', Stop: 'стоп',
});

export const STAGES = Object.freeze(['dna', 'mrna', 'codons', 'protein']);

const PAIR = Object.freeze({ A: 'T', T: 'A', C: 'G', G: 'C' });
const TO_RNA = Object.freeze({ A: 'U', T: 'A', C: 'G', G: 'C' });

export const checkDna = (s) => (typeof s === 'string' && /^[ACGT]+$/.test(s) ? [] : ['a DNA strand is written in A, C, G and T']);
export const complement = (dna) => [...dna].map((b) => PAIR[b]).join('');
export const reverseComplement = (dna) => [...complement(dna)].reverse().join('');
export const transcribe = (template) => [...template].map((b) => TO_RNA[b]).join('');
export const mrnaOf = (coding) => coding.replace(/T/g, 'U');

export function translate(mrna) {
  const start = mrna.indexOf(START);
  if (start < 0) return { start, codons: [], aminos: [], stop: null };
  const codons = []; const aminos = [];
  for (let i = start; i + 3 <= mrna.length; i += 3) {
    const c = mrna.slice(i, i + 3);
    codons.push(c);
    if (CODE[c] === 'Stop') return { start, codons, aminos, stop: c };
    aminos.push(CODE[c]);
  }
  return { start, codons, aminos, stop: null };
}
