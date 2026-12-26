/**
 * Peano arithmetic (GEB foundations, station gf11): hereditary base notation and Goodstein sequences, recursion traces,
 * Robinson's Q, and the α, β model in which induction fails. Pure: no DOM, no clock, no randomness. Big numbers are
 * BigInt. Reuses geb/tnt.js, geb/tnt-model.js (the α, β model) and geb/tnt-derive.js (derivations) read only.
 *
 *   hereditary(n, b) -> tree [{ coef, exp: tree }] (highest power first; 0 is [])   evalTree(tree, base)
 *   showHereditary(n, b) · bump(n, b) (every b replaced by b + 1) · goodstein(n, terms) -> BigInt[] (stops at 0)
 *   ordinalOf(n, b) (the tree read with b = ω) · compareOrdinals(x, y) -> -1|0|1 · showOrdinal(tree)
 *   endBase(v, b), goodsteinEndBase(n) -> { c, e, base }: the sequence reaches 0 at base c·2^e − 1 (base written out
 *     only when e ≤ 4096), in closed form once the ordinal is below ω^3
 *   recursionTrace('+'|'·', a, b) -> { lines, recursive, base, value, calls? }
 *   ROBINSON_Q (seven TNT axioms) · qCountermodel() · twoPlusTwo() (Q ⊢ SS0+SS0=SSSS0, 10 checked lines)
 *   inductionCountermodel() -> { base, step, conclusion, failsAt, vacuousAt, cases }
 */
import { parse, freeVars, numeral } from '../geb/tnt.js';
import * as tm from '../geb/tnt-model.js';
import { AXIOMS } from '../geb/tnt-derive.js';

/** @typedef {{ coef: bigint, exp: HTree }[]} HTree */
const big = (x) => BigInt(x);

/** n written in hereditary base b: each exponent again in base b. @returns {HTree} */
export function hereditary(n, b) {
  const N = big(n); const B = big(b);
  if (N < 0n || B < 2n) throw new RangeError('hereditary notation needs n ≥ 0 and a base b ≥ 2');
  const terms = []; let x = N; let e = 0n;
  while (x > 0n) { const d = x % B; if (d) terms.push({ coef: d, exp: hereditary(e, B) }); x /= B; e += 1n; }
  return terms.reverse();
}
/** The value of a hereditary tree with its base set to `base`. */
export function evalTree(tree, base) {
  const B = big(base);
  return tree.reduce((s, t) => s + t.coef * B ** evalTree(t.exp, B), 0n);
}
/** n with every occurrence of the base b replaced by b + 1. */
export const bump = (n, b) => evalTree(hereditary(n, b), big(b) + 1n);

/** Coefficients go before the power for a number (2·3^2) and after it for an ordinal (ω^2·2), as the usages are. */
function showTree(tree, baseText, coefAfter = false) {
  if (!tree.length) return '0';
  return tree.map(({ coef, exp }) => {
    const e = showTree(exp, baseText, coefAfter);
    const c = String(coef);
    if (e === '0') return c;
    const power = e === '1' ? baseText : `${baseText}^${/^[0-9]+$/.test(e) || e === baseText ? e : `(${e})`}`;
    if (coef === 1n) return power;
    return coefAfter ? `${power}·${c}` : `${c}·${power}`;
  }).join(' + ');
}
/** Hereditary notation as text: 26 in base 3 is "2·3^2 + 2·3 + 2". */
export const showHereditary = (n, b) => showTree(hereditary(n, b), String(b));

/**
 * Goodstein's sequence from n: write in hereditary base 2, bump the base, subtract 1, and repeat with base 3, 4, ...
 * @returns {bigint[]} at most `terms` terms, ending at 0 if it is reached
 */
export function goodstein(n, terms) {
  let x = big(n); let b = 2n; const out = [x];
  while (out.length < terms && x > 0n) { x = bump(x, b) - 1n; b += 1n; out.push(x); }
  return out;
}

/** The Cantor normal form below ε0 of n in base b: the hereditary tree with the base read as ω. */
export const ordinalOf = (n, b) => hereditary(n, b);
/** Compare two ordinals in Cantor normal form (trees, highest term first). */
export function compareOrdinals(x, y) {
  for (let k = 0; k < Math.max(x.length, y.length); k += 1) {
    if (k >= x.length) return -1;
    if (k >= y.length) return 1;
    const c = compareOrdinals(x[k].exp, y[k].exp);
    if (c) return c;
    if (x[k].coef !== y[k].coef) return x[k].coef < y[k].coef ? -1 : 1;
  }
  return 0;
}
export const showOrdinal = (tree) => showTree(tree, 'ω', true);

// ---------- where a Goodstein sequence ends ----------
const isFinite = (tree) => tree.every((t) => t.exp.length === 0);
const finiteValue = (tree) => (tree.length ? tree[0].coef : 0n);
const belowOmegaCubed = (tree) => tree.every((t) => isFinite(t.exp) && finiteValue(t.exp) < 3n);
const EXACT_BITS = 4096n; const EXACT_STEP_LIMIT = 1000000n; const PRE_STEPS = 64;

function normalise(mult, shift) {
  let c = mult; let e = shift;
  while (c % 2n === 0n) { c /= 2n; e += 1n; }
  return { c, e, base: e <= EXACT_BITS ? c * 2n ** e - 1n : null };
}

/**
 * The base at which the sequence through value v at base b reaches 0. Steps are run one by one until the ordinal is
 * below ω^3; then, lowest term first: n units take the base from B to B + n, each ω from B to 2B + 1 (so m of them to
 * 2^m (B + 1) − 1), each ω^2 from B to (B + 1)·2^(B+1) − 1. The last ω^2 is kept symbolic: the result is c·2^e − 1.
 */
export function endBase(v, b) {
  let x = big(v); let B = big(b);
  for (let k = 0; x > 0n && !belowOmegaCubed(ordinalOf(x, B)); k += 1) {
    if (k >= PRE_STEPS) throw new RangeError('the ordinal does not fall below ω^3 soon enough for the closed form');
    x = bump(x, B) - 1n; B += 1n;
  }
  const coef = [0n, 0n, 0n];
  for (const t of ordinalOf(x, B)) coef[Number(finiteValue(t.exp))] = t.coef;
  B += coef[0];
  B = 2n ** coef[1] * (B + 1n) - 1n;
  if (coef[2] === 0n) return normalise(B + 1n, 0n);
  for (let k = 1n; k < coef[2]; k += 1n) {
    if (B + 1n > EXACT_STEP_LIMIT) throw new RangeError('an intermediate base is too large to write out');
    B = (B + 1n) * 2n ** (B + 1n) - 1n;
  }
  return normalise(B + 1n, B + 1n);
}
/** Where Goodstein's sequence from n reaches 0: base c·2^e − 1 (G(4): 3·2^402653211 − 1). */
export const goodsteinEndBase = (n) => endBase(big(n), 2n);

// ---------- recursion traces ----------
const N = numeral;
/**
 * The recursion equations at work: a + 0 = a, a + Sb = S(a + b); a · 0 = 0, a · Sb = (a · b) + a. For ·, each + is
 * then computed by its own trace (calls). `recursive` counts uses of the second equation, `base` of the first.
 */
export function recursionTrace(op, a, b) {
  if (!(Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0)) throw new RangeError('traces take two whole numbers');
  if (op === '+') {
    const lines = [];
    for (let k = 0; k <= b; k += 1) lines.push(`${'S'.repeat(k)}(${N(a)}+${N(b - k)})`);
    lines.push(N(a + b));
    return { op, a, b, lines, recursive: b, base: 1, value: a + b };
  }
  if (op !== '·' && op !== '*') throw new RangeError('the operation is + or ·');
  const lines = [];
  const nest = (k, inner) => { let s = inner; for (let j = 0; j < k; j += 1) s = `(${s}+${N(a)})`; return s; };
  for (let k = 0; k <= b; k += 1) lines.push(nest(k, `(${N(a)}·${N(b - k)})`));
  lines.push(b === 0 ? '0' : nest(b - 1, `(0+${N(a)})`));
  const calls = [];
  for (let k = 0; k < b; k += 1) {
    const t = recursionTrace('+', k * a, a);
    calls.push({ a: k * a, b: a, value: t.value, recursive: t.recursive, lines: t.lines });
    lines.push(k === b - 1 ? N(t.value) : nest(b - k - 2, `(${N(t.value)}+${N(a)})`));
  }
  return { op: '·', a, b, lines: lines.filter((l, i) => i === 0 || l !== lines[i - 1]), recursive: b, base: 1, value: a * b, calls };
}

// ---------- Robinson's Q and the α, β model ----------
/** Robinson's arithmetic Q: Peano's axioms without induction, with "every nonzero number is a successor". */
export const ROBINSON_Q = Object.freeze([
  '∀a:~Sa=0',
  '∀a:∀b:<Sa=Sb⊃a=b>',
  '∀a:<~a=0⊃∃b:a=Sb>',
  '∀a:(a+0)=a',
  '∀a:∀b:(a+Sb)=S(a+b)',
  '∀a:(a·0)=0',
  '∀a:∀b:(a·Sb)=((a·b)+a)',
]);

const trueInModel = (text) => { const node = parse(text); return tm.trueIn(node, freeVars(node), tm.DOMAIN()); };

/** Q's axioms in the α, β model (geb/tnt-model.js, domain 0..12, α, β) and the law 0 + a = a, which fails at α and β. */
export function qCountermodel() {
  const D = tm.DOMAIN();
  return {
    axiomsHold: ROBINSON_Q.map(trueInModel),
    zeroPlusFails: !trueInModel('∀a:(0+a)=a'),
    failsAt: D.filter((a) => tm.plus(0, a) !== a),
  };
}

/** Q ⊢ (SS0+SS0)=SSSS0 from the two addition axioms (TNT's axioms 2 and 3, Q's 4 and 5) in 10 lines. */
export function twoPlusTwo() {
  return [
    { f: AXIOMS[2], by: 'axiom' },
    { f: '∀b:(SS0+Sb)=S(SS0+b)', by: 'specification', from: [1], v: 'a', term: 'SS0' },
    { f: '(SS0+SS0)=S(SS0+S0)', by: 'specification', from: [2], v: 'b', term: 'S0' },
    { f: '(SS0+S0)=S(SS0+0)', by: 'specification', from: [2], v: 'b', term: '0' },
    { f: AXIOMS[1], by: 'axiom' },
    { f: '(SS0+0)=SS0', by: 'specification', from: [5], v: 'a', term: 'SS0' },
    { f: 'S(SS0+0)=SSS0', by: 'add S', from: [6] },
    { f: '(SS0+S0)=SSS0', by: 'transitivity', from: [4, 7] },
    { f: 'S(SS0+S0)=SSSS0', by: 'add S', from: [8] },
    { f: '(SS0+SS0)=SSSS0', by: 'transitivity', from: [3, 9] },
  ].map(Object.freeze);
}

/**
 * The induction instance for φ(a) = (0+a)=a in the α, β model: base φ(0), step ∀a:<φ(a)⊃φ(Sa)>, conclusion ∀a:φ(a).
 * Base and step are true (the step vacuously at α and β, where φ is false), the conclusion false: induction fails here
 * while the model satisfies every axiom (`cases`: the checks of geb/tnt-model.js axiomsHold).
 */
export function inductionCountermodel() {
  const D = tm.DOMAIN();
  const phi = (a) => tm.plus(0, a) === a;
  const check = tm.axiomsHold(D);
  if (!check.ok) throw new RangeError(`the model fails an axiom: ${check.fault}`);
  return {
    base: trueInModel('(0+0)=0'),
    step: trueInModel('∀a:<(0+a)=a⊃(0+Sa)=Sa>'),
    conclusion: trueInModel('∀a:(0+a)=a'),
    failsAt: D.filter((a) => !phi(a)),
    vacuousAt: D.filter((a) => !phi(a)),
    cases: check.cases,
  };
}
