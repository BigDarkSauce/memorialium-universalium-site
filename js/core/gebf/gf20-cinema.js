/**
 * Station gf20 (GEB foundations, Board 5): the computations its films show beyond js/core/gebf/diag.js. Pure: no DOM, no clock,
 * no randomness. Everything works over diag.js's toy language (three decimal digits per character, decimal numerals).
 *
 *   insert(psi, n)       θ for ψ with the number n put in its slot: { theta, m, n, G, diagN, codeG, check, own }; check is
 *                        diag(n) = ⌜G⌝, computed (false when n codes no text). Only n = m = ⌜θ⌝ closes the loop.
 *   evaluated(psi)       steps 5 and 6 of the lemma on real codes: G with its term diag(m̄) replaced by the term's value equals
 *                        ψ with ⌜G⌝ put for y (G ↔ ψ(⌜G⌝) by computing one closed term).
 *   plainSentence(psi,k) ψ(k̄), a sentence about the number k: never a fixed point (its code is not k).
 *   halves({ drop })     the two halves of the first theorem as bookkeeping over the 256 assignments of eight facts, under the
 *                        rules the paper proof uses; drop names a rule to remove (a negative test).
 *   LIAR_SYSTEMS (20) · liarCount(system) (our own count of consistent assignments, against geb/quine.js consistent)
 *   rosserScan(list, { bounded }) R's truth read off a list of proofs, scanning only below each proof of R (or anywhere)
 *   digits(n)            how many decimal digits n has
 */
import { toyCode, toyDecode, toyDiag, SLOT } from './diag.js';

export const digits = (n) => BigInt(n).toString().length;

const thetaOf = (psi) => psi.split('y').join(`diag(${SLOT})`);

/** θ for ψ, and the sentence made by putting the number n in θ's slot; does diag(n) equal that sentence's code? */
export function insert(psi, n) {
  const theta = thetaOf(psi); const m = toyCode(theta); const nn = BigInt(n);
  const G = theta.split(SLOT).join(nn.toString()); const codeG = toyCode(G);
  let diagN = null; try { diagN = toyDiag(nn); } catch { diagN = null; }
  return { psi, theta, m, n: nn, G, diagN, codeG, check: diagN === codeG, own: nn === m };
}

/** Steps 5-6: evaluate the one closed term diag(m̄) inside G; the result is ψ with ⌜G⌝ for y, letter for letter. */
export function evaluated(psi) {
  const r = insert(psi, toyCode(thetaOf(psi)));
  const term = `diag(${r.m})`; const value = toyDiag(r.m).toString();
  const left = r.G.split(term).join(value); const right = psi.split('y').join(r.codeG.toString());
  return { ...r, term, value, left, right, same: left === right };
}

/** ψ(k̄): the property said of a fixed number k. It speaks of itself only if k were its own code, which never happens here. */
export function plainSentence(psi, k) {
  const S = psi.split('y').join(String(k)); const code = toyCode(S);
  return { S, k: BigInt(k), code, fixed: code === BigInt(k) };
}

/**
 * The first theorem's two halves as bookkeeping. Facts (each true or false, 2^8 = 256 assignments):
 *   pG  T ⊢ G          pNG  T ⊢ ¬G         pP  T ⊢ Prov(⌜G⌝)     pNP  T ⊢ ¬Prov(⌜G⌝)
 *   real  some number codes a T-proof of G    ref  T ⊢ ¬Prf(n̄, ⌜G⌝) for every n    con  T consistent    wcon  T ω-consistent
 * Rules (the premises of the paper proof):
 *   proofs   real ⇔ pG (a theorem has a proof, a proof makes a theorem)
 *   sigma1   real ⇒ pP (Σ1-completeness: T sees a real proof)
 *   fixG     pG ⇒ pNP (G → ¬Prov(⌜G⌝) and modus ponens)
 *   fixNG    pNG ⇒ pP (¬G → Prov(⌜G⌝) and modus ponens)
 *   strong   ¬real ⇒ ref (strong representability of Prf: each non-proof refuted)
 *   cons     con ⇒ not (pP and pNP), not (pG and pNG)
 *   omega    wcon ⇒ not (pP and ref)   (Prov(⌜G⌝) is ∃x Prf(x, ⌜G⌝))
 *   wcon     wcon ⇒ con
 */
export const RULES = Object.freeze(['proofs', 'sigma1', 'fixG', 'fixNG', 'strong', 'cons', 'omega', 'wcon']);
const FACTS = Object.freeze(['pG', 'pNG', 'pP', 'pNP', 'real', 'ref', 'con', 'wcon']);
const HOLDS = {
  proofs: (f) => f.real === f.pG,
  sigma1: (f) => !f.real || f.pP,
  fixG: (f) => !f.pG || f.pNP,
  fixNG: (f) => !f.pNG || f.pP,
  strong: (f) => f.real || f.ref,
  cons: (f) => !f.con || (!(f.pP && f.pNP) && !(f.pG && f.pNG)),
  omega: (f) => !f.wcon || !(f.pP && f.ref),
  wcon: (f) => !f.wcon || f.con,
};
export function halves({ drop = [] } = {}) {
  const rules = RULES.filter((r) => !drop.includes(r)); const worlds = [];
  for (let mask = 0; mask < 256; mask += 1) {
    const f = Object.fromEntries(FACTS.map((k, i) => [k, ((mask >> i) & 1) === 1]));
    if (rules.every((r) => HOLDS[r](f))) worlds.push(Object.freeze(f));
  }
  return {
    cases: 256, worlds: worlds.length,
    firstHalf: worlds.every((f) => !f.con || !f.pG), // consistent ⇒ T ⊬ G
    secondHalf: worlds.every((f) => !f.wcon || !f.pNG), // ω-consistent ⇒ T ⊬ ¬G
    consProvesNotG: worlds.some((f) => f.con && !f.wcon && f.pNG), // consistency alone leaves T ⊢ ¬G open
    incomplete: worlds.every((f) => !f.wcon || (!f.pG && !f.pNG)),
  };
}

/** Twenty small systems of sentences, each saying of one sentence of the system that it is true or false (geb/quine.js format). */
const ring = (n, value) => Array.from({ length: n }, (_, i) => Object.freeze({ id: `s${i}`, of: `s${(i + 1) % n}`, value }));
export const LIAR_SYSTEMS = Object.freeze([
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ring(n, false)), // rings of "the next is false"; n = 1 is the liar
  ...[1, 2, 3, 4].map((n) => ring(n, true)), // rings of "the next is true"; n = 1 is the truth-teller
  [{ id: 'a', of: 'b', value: true }, { id: 'b', of: 'a', value: false }], // a says b is true, b says a is false
  [{ id: 'a', of: 'a', value: false }, { id: 'b', of: 'a', value: true }], // a liar with a witness
  [{ id: 'a', of: 'a', value: true }, { id: 'b', of: 'a', value: false }], // a truth-teller with a denier
  [{ id: 'a', of: 'b', value: false }, { id: 'b', of: 'c', value: true }, { id: 'c', of: 'a', value: true }],
  [{ id: 'a', of: 'b', value: false }, { id: 'b', of: 'c', value: false }, { id: 'c', of: 'a', value: true }],
  [{ id: 'a', of: 'a', value: true }, { id: 'b', of: 'b', value: false }],
  [{ id: 'a', of: 'b', value: true }, { id: 'b', of: 'c', value: true }, { id: 'c', of: 'd', value: true }, { id: 'd', of: 'a', value: false }],
  [{ id: 'a', of: 'c', value: false }, { id: 'b', of: 'a', value: true }, { id: 'c', of: 'b', value: true }],
].map((sys) => Object.freeze(sys.map(Object.freeze))));

/** Our own count: every assignment of values, kept when each sentence's value is the truth of what it says. */
export function liarCount(sys) {
  let n = 0; const k = sys.length;
  for (let mask = 0; mask < 2 ** k; mask += 1) {
    const v = Object.fromEntries(sys.map((s, i) => [s.id, ((mask >> i) & 1) === 1]));
    if (sys.every((s) => v[s.id] === (v[s.of] === s.value))) n += 1;
  }
  return n;
}

/**
 * R says: every proof of R has an earlier proof of ¬R. Read off a list (what each proof, by its code's place, proves), by
 * scanning, for each proof of R at place x, only the places y < x (bounded) or the whole list (unbounded: not R's sentence).
 */
export function rosserScan(list, { bounded = true } = {}) {
  let rTrue = true;
  list.forEach((p, x) => { if (p === 'R') { const scope = bounded ? list.slice(0, x) : list; if (!scope.includes('¬R')) rTrue = false; } });
  return { rTrue, provesR: list.includes('R'), provesNotR: list.includes('¬R'), consistent: !(list.includes('R') && list.includes('¬R')) };
}

/** The decoded text a code stands for, or null. */
export const textOf = (n) => { try { return toyDecode(n); } catch { return null; } };
