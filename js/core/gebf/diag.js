/**
 * The diagonal lemma as an executable construction, and the first incompleteness theorem, Rosser and Tarski as logic
 * over it (GEB foundations, Board 5, station gf20, dives gf20d1 and gf20d2, the hold "insert the print"). Pure: no DOM,
 * no clock, no randomness.
 *
 * The toy language writes numerals in decimal, so its Gödel sentence can be printed in full. A text's code is the decimal
 * number made of three digits per character (character code + 100). diag(x) decodes x, puts the decimal numeral of x for
 * every slot letter x, and encodes again. For ψ(y): θ(x) = ψ(diag(x)), m = ⌜θ⌝, G = θ(m); then diag(m) = ⌜G⌝, so G says
 * ψ of its own code (checked by computing both numbers).
 *
 *   toyCode(text) · toyDecode(n) · toyDiag(x) · toyDiagonal(psi) -> { psi, theta, m, G, diagM, check }
 *   unaryNumeralLength(m) · codonNumeralLength(text) (geb/incompleteness-cinema.js) · PSI_SAMPLES (20)
 *   firstTheoremCases() · godelWorlds (geb) · rosser(list) · rosserRace(n, r) · rosserTable(posts) · ROSSER_ORDERINGS (20)
 *   ladder(k) -> [{ level, system, toySystem, diagonal }] · tarski() -> { L, worlds }
 */
import { godelWorlds as worldsOfG, liarWorlds, systemName, ownNumeralLength } from '../geb/incompleteness-cinema.js';

export const SLOT = 'x';

/** Three decimal digits per character: its code + 100 (characters with codes 0..899). */
export function toyCode(text) {
  if (!text.length) throw new RangeError('the empty text has no code here');
  return BigInt([...text].map((c) => {
    const k = c.charCodeAt(0);
    if (c.length !== 1 || k > 899) throw new RangeError(`no toy code for ${c}`);
    return String(k + 100);
  }).join(''));
}

export function toyDecode(n) {
  const d = BigInt(n).toString();
  if (d.length % 3 !== 0) throw new RangeError('a toy code has three digits per character');
  return d.match(/.{3}/g).map((g) => {
    const k = Number(g) - 100;
    if (k < 0) throw new RangeError(`no character for ${g}`);
    return String.fromCharCode(k);
  }).join('');
}

/** diag(x): the text x codes, with the decimal numeral of x put for every slot letter, encoded again. */
export const toyDiag = (x) => toyCode(toyDecode(x).split(SLOT).join(BigInt(x).toString()));

/**
 * The diagonal lemma for ψ(y): ψ must mention y and must not contain the slot letter x.
 * @param {string} psi
 */
export function toyDiagonal(psi) {
  if (psi.includes(SLOT)) throw new RangeError(`ψ may not contain the slot letter ${SLOT}`);
  if (!psi.includes('y')) throw new RangeError('ψ speaks of y');
  const theta = psi.split('y').join(`diag(${SLOT})`);
  const m = toyCode(theta);
  const G = theta.split(SLOT).join(m.toString());
  const diagM = toyDiag(m);
  return { psi, theta, m, G, diagM, check: diagM === toyCode(G) };
}

/** Symbols in the unary numeral S…S0 of m. */
export const unaryNumeralLength = (m) => BigInt(m) + 1n;
export const codonNumeralLength = (text) => ownNumeralLength(text);

/** Twenty formulas ψ(y) for the rigor scene (none contains the slot letter). */
export const PSI_SAMPLES = Object.freeze([
  '~Prov(y)', 'Prov(y)', '~True(y)', 'Even(y)', 'y=y', '~(y=0)', 'Long(y)', '~Prov(Neg(y))', 'Prov(Neg(y))',
  'Short(y)|Odd(y)', 'Code(y)', '~Prf(0,y)', 'Prime(y)', 'y<1000', 'Says(y,T)', 'Holds(y)&Prov(y)', '~Ref(y)',
  'Prov(Prov(y))', 'Con(T)>~Prov(y)', 'Mirror(y,y)',
]);

export const godelWorlds = worldsOfG;

/**
 * The four cases for G ↔ ¬Prov(⌜G⌝): G is true exactly when unprovable. consistent: not both; sound: every proved
 * sentence true. Only "neither" is consistent and sound, and there G is true.
 */
export function firstTheoremCases() {
  const out = [];
  for (const provG of [true, false]) for (const provNotG of [true, false]) {
    const trueG = !provG;
    out.push({ provG, provNotG, consistent: !(provG && provNotG), trueG, sound: (!provG || trueG) && (!provNotG || !trueG) });
  }
  return out;
}

/**
 * Rosser's sentence R says: every proof of R has an earlier proof of ¬R. Given the list of what each proof proves, in
 * order: the first proof of R and of ¬R, whether R is true in that reading, and whether the list is consistent.
 * @param {string[]} list
 */
export function rosser(list) {
  const iR = list.indexOf('R'); const iN = list.indexOf('¬R');
  return rosserRace(iR < 0 ? null : iR, iN < 0 ? null : iN);
}

/** n: the post of the first proof of R (null: none); r: of ¬R. */
export function rosserRace(n, r) {
  return { firstR: n, firstNotR: r, provesR: n !== null, provesNotR: r !== null, rTrue: n === null || (r !== null && r < n), consistent: n === null || r === null };
}

export function rosserTable(posts = [null, 0, 1, 2, 3, 4]) {
  const out = [];
  for (const n of posts) for (const r of posts) out.push(rosserRace(n, r));
  return out;
}

/** Twenty orderings of proofs (labels of what each proves) for the rigor scene of gf20d1. */
export const ROSSER_ORDERINGS = Object.freeze([
  [], ['A'], ['R'], ['¬R'], ['A', 'R'], ['A', '¬R'], ['R', '¬R'], ['¬R', 'R'], ['A', 'B', 'R'], ['A', '¬R', 'B'],
  ['B', 'A', 'C', 'D'], ['R', 'A', '¬R'], ['¬R', 'A', 'R'], ['A', 'B', 'C', '¬R'], ['C', 'R', 'R'], ['¬R', '¬R', 'A'],
  ['A', 'B', '¬R', 'C', 'R'], ['A', 'R', 'B', '¬R'], ['B', 'C', 'A', 'B', 'R'], ['D', 'C', 'B', 'A', '¬R'],
].map(Object.freeze));

/** The ladder: each system T + G0 + ... has its own Gödel sentence, built by the same diagonal construction. */
export function ladder(k) {
  return Array.from({ length: k + 1 }, (_, level) => {
    const toySystem = ['T', ...Array.from({ length: level }, (_, i) => `G${i}`)].join('+');
    return { level, system: systemName(level), toySystem, diagonal: toyDiagonal(`~Prov[${toySystem}](y)`) };
  });
}

/** Tarski: L ↔ ¬True(⌜L⌝) by the same construction; were True a truth definition, L ↔ ¬L, and no assignment fits. */
export const tarski = () => ({ L: toyDiagonal('~True(y)'), worlds: liarWorlds() });
