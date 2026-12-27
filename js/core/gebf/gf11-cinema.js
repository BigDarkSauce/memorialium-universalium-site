/**
 * Station gf11 of the GEB foundations (Peano arithmetic): the few computations its films need beyond js/core/gebf/peano.js
 * and js/core/geb/tnt-derive.js. Pure: no DOM, no clock, no randomness.
 *
 *   LEMMAS                      -> the lemmas a viewer may call in the hold: none, 0 + a = a, Sa + b = S(a + b)
 *   commuteBy(v, baseLemma, stepLemma) -> a TNT derivation of ∀v:(a+b)=(b+a) by induction on v ('a' or 'b'), its base
 *                                  calling LEMMAS[baseLemma] and its step LEMMAS[stepLemma]; the lemmas are taken as known
 *                                  theorems (they are lines 16 and 42 of tnt-derive COMMUTE)
 *   holdVerdict(state)          -> { lines, faults, first, closes } for the hold's dials { v: 0|1, base: 0..2, step: 0..2 }
 *   baseDigits(n, b)            -> n in plain base b (lowest digit first), by repeated division: an independent check of
 *                                  hereditary notation
 *   bumpDirect(n, b)            -> the base bump computed from baseDigits alone (exponents converted recursively the same way)
 *   cascadeLength(n)            -> 3n + 4, the length the cascade for 0 + n = n should have
 */
import { checkDerivation, AXIOMS } from '../geb/tnt-derive.js';

/** The lemmas, written with their own bound letters so that specifying them never captures a or b. */
export const LEMMAS = Object.freeze([
  Object.freeze({ id: 'none', label: 'no lemma', f: null }),
  Object.freeze({ id: 'zero', label: '0 + a = a', f: '∀c:(0+c)=c' }),
  Object.freeze({ id: 'slip', label: 'Sa + b = S(a + b)', f: '∀c:∀d:(Sc+d)=S(c+d)' }),
]);
export const KNOWN = Object.freeze(LEMMAS.filter((l) => l.f).map((l) => l.f));

const L = (f, by, from, v, term) => Object.freeze({ f, by, ...(from ? { from } : {}), ...(v ? { v, term } : {}) });

/**
 * Lines that bring an instance of lemma k into the derivation (outside any fantasy). `want` names the instance the proof needs:
 * for 'zero' the c, for 'slip' the c and the d. Returns the lines and the line number (from `at`) of the last one, or none.
 */
function lemmaLines(k, at, want) {
  const lem = LEMMAS[k];
  if (!lem.f) return { lines: [], last: null };
  if (lem.id === 'zero') {
    const c = want.c ?? want.d ?? 'a';
    return { lines: [L(lem.f, 'theorem'), L(`(0+${c})=${c}`, 'specification', [at], 'c', c)], last: at + 1 };
  }
  const c = want.c ?? 'a'; const d = want.d ?? 'b';
  return { lines: [L(lem.f, 'theorem'), L(`∀d:(S${c}+d)=S(${c}+d)`, 'specification', [at], 'c', c), L(`(S${c}+${d})=S(${c}+${d})`, 'specification', [at + 1], 'd', d)], last: at + 2 };
}

/**
 * ∀v:(a+b)=(b+a) by induction on v. The base needs (0+w)=w where w is the other letter; the step needs an S slipped across
 * a sum, (Sv+w)=S(v+w). A wrong or missing lemma leaves a transitivity that does not join, and the checker says where.
 */
export function commuteBy(v, baseLemma, stepLemma) {
  if (v !== 'a' && v !== 'b') throw new RangeError('induct on a or on b');
  const w = v === 'a' ? 'b' : 'a';
  const X = '(a+b)=(b+a)';
  const out = [];
  const n = () => out.length + 1;
  // ---- base: X with 0 for v
  const baseGoal = v === 'b' ? '(a+0)=(0+a)' : '(0+b)=(b+0)';
  const bl = lemmaLines(baseLemma, n(), { c: w, d: w }); out.push(...bl.lines);
  out.push(L(AXIOMS[1], 'axiom')); const ax2 = n() - 1;
  out.push(L(`(${w}+0)=${w}`, 'specification', [ax2], 'a', w)); const wPlus0 = n() - 1;
  let baseLine;
  if (v === 'b') {
    // (a+0)=a, a=(0+a)  ->  (a+0)=(0+a)
    const sym = bl.last ? (() => { out.push(L(`${w}=(0+${w})`, 'symmetry', [bl.last])); return n() - 1; })() : wPlus0;
    out.push(L(baseGoal, 'transitivity', [wPlus0, sym])); baseLine = n() - 1;
  } else {
    // (0+b)=b, b=(b+0)  ->  (0+b)=(b+0)
    out.push(L(`${w}=(${w}+0)`, 'symmetry', [wPlus0])); const sym = n() - 1;
    out.push(L(baseGoal, 'transitivity', [bl.last ?? sym, sym])); baseLine = n() - 1;
  }
  // ---- step: from X derive X with Sv for v
  out.push(L(AXIOMS[2], 'axiom')); const ax3 = n() - 1;
  // the axiom instance (w+Sv)=S(w+v) or (a+Sb)=S(a+b); a letter of the term may not be bound inside, so go round by c
  let axInst;
  if (v === 'b') {
    out.push(L('∀b:(a+Sb)=S(a+b)', 'specification', [ax3], 'a', 'a'));
    out.push(L('(a+Sb)=S(a+b)', 'specification', [n() - 1], 'b', 'b')); axInst = n() - 1;
  } else {
    out.push(L('∀b:(c+Sb)=S(c+b)', 'specification', [ax3], 'a', 'c'));
    out.push(L('(c+Sa)=S(c+a)', 'specification', [n() - 1], 'b', 'a'));
    out.push(L('∀c:(c+Sa)=S(c+a)', 'generalization', [n() - 1]));
    out.push(L('(b+Sa)=S(b+a)', 'specification', [n() - 1], 'c', 'b')); axInst = n() - 1;
  }
  const sl = lemmaLines(stepLemma, n(), { c: v, d: w }); out.push(...sl.lines);
  out.push(Object.freeze({ by: 'push' }));
  out.push(L(X, 'premise')); const prem = n() - 1;
  const stepGoal = v === 'b' ? '(a+Sb)=(Sb+a)' : '(Sa+b)=(b+Sa)';
  if (v === 'b') {
    out.push(L('S(a+b)=S(b+a)', 'add S', [prem])); const sAdd = n() - 1;
    out.push(L('(a+Sb)=S(a+b)', 'carry over', [axInst])); const ci = n() - 1;
    out.push(L('(a+Sb)=S(b+a)', 'transitivity', [ci, sAdd])); const chain = n() - 1;
    let sym = chain;
    if (sl.last) { out.push(L(out[sl.last - 1].f, 'carry over', [sl.last])); const c2 = n() - 1; out.push(L(symOf(out[c2 - 1].f), 'symmetry', [c2])); sym = n() - 1; }
    out.push(L(stepGoal, 'transitivity', [chain, sym]));
  } else {
    let lem = null;
    if (sl.last) { out.push(L(out[sl.last - 1].f, 'carry over', [sl.last])); lem = n() - 1; }
    out.push(L('S(a+b)=S(b+a)', 'add S', [prem])); const sAdd = n() - 1;
    out.push(L('(Sa+b)=S(b+a)', 'transitivity', [lem ?? sAdd, sAdd])); const chain = n() - 1;
    out.push(L('(b+Sa)=S(b+a)', 'carry over', [axInst])); const ci = n() - 1;
    out.push(L('S(b+a)=(b+Sa)', 'symmetry', [ci])); const sym = n() - 1;
    out.push(L(stepGoal, 'transitivity', [chain, sym]));
  }
  out.push(Object.freeze({ by: 'pop' }));
  out.push(L(`<${X}⊃${stepGoal}>`, 'fantasy'));
  out.push(L(`∀${v}:<${X}⊃${stepGoal}>`, 'generalization', [n() - 1])); const stepLine = n() - 1;
  out.push(L(`∀${v}:${X}`, 'induction', [baseLine, stepLine]));
  return Object.freeze(out);
}
/** r=s written as s=r (both sides as written). */
function symOf(f) { const k = depthEq(f); return `${f.slice(k + 1)}=${f.slice(0, k)}`; }
function depthEq(f) { let d = 0; for (let i = 0; i < f.length; i += 1) { const c = f[i]; if (c === '(') d += 1; else if (c === ')') d -= 1; else if (c === '=' && d === 0) return i; } throw new RangeError(`no top-level = in ${f}`); }

/** The hold's verdict: the derivation for the dials, its faults, the first failing line and whether the induction closes. */
export function holdVerdict({ v, base, step }) {
  const lines = commuteBy(v >= 0.5 ? 'b' : 'a', Math.round(base), Math.round(step));
  const faults = checkDerivation(lines, { known: [...KNOWN] });
  const m = faults.length ? /^line (\d+)/.exec(faults[0]) : null;
  const first = m ? Number(m[1]) : null;
  const baseEnd = lines.findIndex((l) => l.f === '(a+0)=(0+a)' || l.f === '(0+b)=(b+0)') + 1;
  return { lines, faults, first, closes: faults.length === 0, part: first === null ? null : first <= baseEnd ? 'base' : 'step' };
}

/** n in plain base b, lowest digit first, by repeated division. */
export function baseDigits(n, b) {
  let x = BigInt(n); const B = BigInt(b); const out = [];
  while (x > 0n) { out.push(x % B); x /= B; }
  return out;
}
/** The bump from plain digits alone: Σ dᵢ·(b+1)^(bump(i)), each exponent bumped the same way. */
export function bumpDirect(n, b) {
  const B = BigInt(b);
  return baseDigits(n, b).reduce((s, d, i) => (d ? s + d * (B + 1n) ** bumpDirect(i, b) : s), 0n);
}
export const cascadeLength = (n) => 3 * n + 4;
