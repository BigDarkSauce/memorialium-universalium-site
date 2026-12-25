/**
 * Self-reference in small (pure; for the cinema's episode 14): the quine press and pairing. The typogenetics the episode
 * films is js/core/geb/typogenetics-cinema.js.
 *
 *   PAIR · partner(s) -> base by base partner · reversePartner(s) -> the partner read the other way (as a parted strand)
 *   anticodon(codon) -> the tRNA anticodon that pairs with it (RNA_PAIR, read the other way)
 *   press(program) -> what the episode's printing press prints: the quoted part in quotes, then bare (a quine's run)
 */
import { quote, split } from './quine.js';

export const PAIR = Object.freeze({ A: 'T', T: 'A', C: 'G', G: 'C' });
export const partner = (s) => [...s].map((b) => PAIR[b]).join('');
export const reversePartner = (s) => [...partner(s)].reverse().join('');

/** The press runs a program '"D" D': it prints its quoted part in quotes, then the same part bare. */
export function press(program) {
  const p = split(program);
  if (!p) return '';
  return `${quote(p.quoted)} ${p.quoted}`;
}

/** RNA pairing (A with U, C with G): a tRNA's anticodon is the codon's partner, read the other way (5′ to 3′). */
export const RNA_PAIR = Object.freeze({ A: 'U', U: 'A', C: 'G', G: 'C' });
export const anticodon = (codon) => [...codon].reverse().map((b) => RNA_PAIR[b]).join('');
