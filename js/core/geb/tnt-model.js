/**
 * A small model of TNT's five axioms with two supernatural elements (pure; deep dive ep08d4, the fog). The domain is the
 * natural numbers and two extra elements α and β, each its own successor. Sums and products are defined so that every
 * axiom holds, yet 0+α is β, not α: so ∀a:(0+a)=a is false here, and no axiom (without the rule of induction) can
 * derive it. Each numeral still obeys 0+n=n, so the counterexample has no name in TNT.
 *
 *   ALPHA, BETA · S(x) · plus(x, y) · times(x, y) · axiomsHold(domain) -> { ok, cases, fault? } · DOMAIN(k)
 */
export const ALPHA = 'α'; export const BETA = 'β';
const extra = (x) => x === ALPHA || x === BETA;
export const S = (x) => (extra(x) ? x : x + 1);
export function plus(x, y) {
  if (y === ALPHA) return BETA;
  if (y === BETA) return ALPHA;
  return extra(x) ? x : x + y; // adding a numeral: S applied y times
}
export function times(x, y) {
  if (y === ALPHA || y === BETA) {
    // x·y must equal (x·y)+x (axiom 5, since Sy = y): a fixed point of "+x"
    if (x === 0) return 0;
    if (x === ALPHA) return BETA; // β+α = β
    if (x === BETA) return ALPHA; // α+β = α
    return y; // α+n = α, β+n = β
  }
  if (extra(x)) { if (y === 0) return 0; return x === ALPHA ? BETA : ALPHA; } // α·1 = 0+α = β, then β+α = β ...
  return x * y;
}
export const DOMAIN = (k = 12) => [...Array.from({ length: k + 1 }, (_, n) => n), ALPHA, BETA];

/** Axioms 1 to 5, and that S never merges two elements, over every element and pair of the domain. */
export function axiomsHold(domain = DOMAIN()) {
  let cases = 0;
  const fail = (m) => ({ ok: false, cases, fault: m });
  for (const a of domain) {
    cases += 1;
    if (S(a) === 0) return fail(`axiom 1 fails at ${a}`);
    if (plus(a, 0) !== a) return fail(`axiom 2 fails at ${a}`);
    if (times(a, 0) !== 0) return fail(`axiom 4 fails at ${a}`);
    for (const b of domain) {
      cases += 1;
      if (plus(a, S(b)) !== S(plus(a, b))) return fail(`axiom 3 fails at ${a}, ${b}`);
      if (times(a, S(b)) !== plus(times(a, b), a)) return fail(`axiom 5 fails at ${a}, ${b}`);
      if (a !== b && S(a) === S(b)) return fail(`S merges ${a} and ${b}`);
    }
  }
  return { ok: true, cases };
}
