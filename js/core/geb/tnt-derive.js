/**
 * Derivations in TNT, checked line by line (pure; for the deep dives of episode 8). One checker for all the rules the
 * chapter uses: the five axioms, the propositional rules the dives need (fantasy, carry-over, detachment, joining,
 * separation, double tilde and contrapositive, the last two and interchange anywhere inside a line), the quantifier rules with their restrictions (specification, generalization, interchange,
 * existence), the equality rules (symmetry, transitivity), the successor rules (add S, drop S) and induction.
 * A rule is checked on the shape of the strings only; meaning is never consulted.
 *
 *   AXIOMS · checkDerivation(lines, { guarded = true, known = [] }) -> [faults]   (none: every line follows)
 *   line: { f, by, from?: [line numbers, from 1], v?, term? }; 'push' and 'pop' lines carry no f.
 *   cascade(n) -> the lines deriving (0+n)=n without induction      ZERO_PLUS -> the lines deriving ∀a:(0+a)=a by induction
 *   induct(X, v) -> { base, step, out } strings for the formula X with v free (the rule's metalanguage X{0/v}, X{Sv/v})
 */
import { parse, parseTerm, show, substitute, freeVars, numeral } from './tnt.js';

export const AXIOMS = Object.freeze(['∀a:~Sa=0', '∀a:(a+0)=a', '∀a:∀b:(a+Sb)=S(a+b)', '∀a:(a·0)=0', '∀a:∀b:(a·Sb)=((a·b)+a)']);
const norm = (x) => show(parse(x));
const same = (a, b) => { try { return norm(a) === norm(b); } catch { return false; } };
const quantifiedIn = (node) => { const out = new Set(); const go = (x) => { if (!x || typeof x !== 'object') return; if (x.f === 'all' || x.f === 'some') out.add(x.v); for (const k of ['a', 'b']) if (x[k]) go(x[k]); }; go(node); return out; };
const varsOfTerm = (t) => { const out = new Set(); const go = (x) => { if (x.t === 'var') out.add(x.name); if (x.a) go(x.a); if (x.b) go(x.b); }; go(parseTerm(t)); return out; };
/**
 * Is y the formula x with exactly one subformula rewritten, where ok(part of x, part of y) says the rewrite is allowed?
 * (The chapter lets interchange and double tilde act anywhere inside a theorem, not only on the whole string.)
 */
export function within(x, y, ok) {
  if (ok(x, y)) return true;
  if (x.f !== y.f || x.f === 'eq') return false;
  if (x.f === 'not') return within(x.a, y.a, ok);
  if (x.f === 'all' || x.f === 'some') return x.v === y.v && within(x.a, y.a, ok);
  const sa = show(x.a) === show(y.a); const sb = show(x.b) === show(y.b);
  return (sa && within(x.b, y.b, ok)) || (sb && within(x.a, y.a, ok));
}
const swapNot = (a, b) => (a.f === 'all' && a.a.f === 'not' && b.f === 'not' && b.a.f === 'some' && b.a.v === a.v && show(b.a.a) === show(a.a.a))
  || (b.f === 'all' && b.a.f === 'not' && a.f === 'not' && a.a.f === 'some' && a.a.v === b.v && show(a.a.a) === show(b.a.a));
const tildes = (a, b) => (b.f === 'not' && b.a.f === 'not' && show(b.a.a) === show(a)) || (a.f === 'not' && a.a.f === 'not' && show(a.a.a) === show(b));
const contra = (a, b) => a.f === 'imp' && b.f === 'imp' && ((b.a.f === 'not' && b.b.f === 'not' && show(b.a.a) === show(a.b) && show(b.b.a) === show(a.a))
  || (a.a.f === 'not' && a.b.f === 'not' && show(a.a.a) === show(b.b) && show(a.b.a) === show(b.a)));
/** X{t/v}: the formula X with the term t put for every free v. */
export const put = (x, v, t) => show(substitute(x, v, t));
export function induct(x, v) { return { base: put(x, v, '0'), step: `∀${v}:<${x}⊃${put(x, v, `S${v}`)}>`, out: `∀${v}:${x}` }; }

export function checkDerivation(lines, { guarded = true, known = [] } = {}) {
  const faults = []; const stack = []; const frameOf = []; const premise = new Map(); let popped = null;
  const key = () => stack.join('/');
  lines.forEach((l, k) => {
    const n = k + 1; const bad = (m) => faults.push(`line ${n}: ${m}`);
    frameOf[k] = key();
    if (l.by === 'push') { stack.push(n); frameOf[k] = key(); return; }
    if (l.by === 'pop') { const fr = stack.pop(); if (fr === undefined) { bad('no fantasy to leave'); return; } popped = { premise: premise.get(fr), out: lines[k - 1]?.f }; frameOf[k] = key(); return; }
    const refs = l.from ?? [];
    for (const j of refs) {
      if (!(j >= 1 && j < n) || !lines[j - 1].f) { bad(`refers to line ${j}, which it cannot use`); return; }
      const fr = frameOf[j - 1]; const ok = l.by === 'carry over' ? fr === stack.slice(0, -1).join('/') && stack.length > 0 : fr === key();
      if (!ok) { bad(`line ${j} is not in reach here`); return; }
    }
    const fs = refs.map((j) => lines[j - 1].f);
    try {
      const f = parse(l.f);
      switch (l.by) {
        case 'axiom': if (!AXIOMS.some((a) => same(a, l.f))) bad('not an axiom'); return;
        case 'theorem': if (stack.length || !known.some((a) => same(a, l.f))) bad('not a theorem taken as known'); return;
        case 'premise': { if (!stack.length || lines[k - 1]?.by !== 'push') { bad('a premise opens a fantasy'); return; } premise.set(stack.at(-1), l.f); return; }
        case 'fantasy': if (lines[k - 1]?.by !== 'pop' || !popped || !same(l.f, `<${popped.premise}⊃${popped.out}>`)) bad('not the fantasy\'s if-then'); return;
        case 'carry over': if (!same(l.f, fs[0])) bad('not the line carried over'); return;
        case 'detachment': { const imp = parse(fs[1]); if (imp.f !== 'imp' || !same(show(imp.a), fs[0]) || !same(show(imp.b), l.f)) bad('not x and <x⊃y> giving y'); return; }
        case 'joining': if (!same(l.f, `<${fs[0]}∧${fs[1]}>`)) bad('not <x∧y> from x and y'); return;
        case 'separation': { const c = parse(fs[0]); if (c.f !== 'and' || !(same(show(c.a), l.f) || same(show(c.b), l.f))) bad('not a half of <x∧y>'); return; }
        case 'double tilde': if (!within(parse(fs[0]), f, tildes)) bad('not ~~ added or removed'); return;
        case 'contrapositive': if (!within(parse(fs[0]), f, contra)) bad('not <x⊃y> and <~y⊃~x> exchanged'); return;
        case 'specification': {
          const src = parse(fs[0]); if (src.f !== 'all' || src.v !== l.v) { bad('not a ∀ on that variable'); return; }
          if (guarded && [...varsOfTerm(l.term)].some((v) => quantifiedIn(src.a).has(v))) { bad(`the term ${l.term} has a variable quantified inside`); return; }
          if (!same(put(src.a, l.v, l.term), l.f)) bad('not that instance');
          return;
        }
        case 'generalization': {
          if (f.f !== 'all' || !same(show(f.a), fs[0]) || !freeVars(fs[0]).includes(f.v)) { bad('not ∀ put on a free variable'); return; }
          if (guarded) for (const fr of stack) { const p = premise.get(fr); if (p && freeVars(p).includes(f.v)) { bad(`${f.v} is free in a fantasy's premise`); return; } }
          return;
        }
        case 'interchange': if (!within(parse(fs[0]), f, swapNot)) bad('not ∀u:~ and ~∃u: exchanged'); return;
        case 'existence': { if (f.f !== 'some' || freeVars(fs[0]).includes(f.v)) { bad('not ∃ on a new variable'); return; } if (!same(put(show(f.a), f.v, l.term), fs[0])) bad('not the term made a variable'); return; }
        case 'symmetry': { const s = parse(fs[0]); if (s.f !== 'eq' || !same(`${show(s.b)}=${show(s.a)}`, l.f)) bad('not the sides swapped'); return; }
        case 'transitivity': { const [a, b] = fs.map(parse); if (a.f !== 'eq' || b.f !== 'eq' || show(a.b) !== show(b.a) || !same(`${show(a.a)}=${show(b.b)}`, l.f)) bad('not r=s and s=t giving r=t'); return; }
        case 'add S': { const s = parse(fs[0]); if (s.f !== 'eq' || !same(`S${show(s.a)}=S${show(s.b)}`, l.f)) bad('not S added to both sides'); return; }
        case 'drop S': { const s = parse(fs[0]); if (s.f !== 'eq' || s.a.t !== 'S' || s.b.t !== 'S' || !same(`${show(s.a.a)}=${show(s.b.a)}`, l.f)) bad('not S dropped from both sides'); return; }
        case 'induction': {
          if (f.f !== 'all') { bad('induction ends in ∀u:X'); return; }
          const want = induct(show(f.a), f.v);
          if (!same(want.base, fs[0]) || !same(want.step, fs[1])) bad('not X{0/u} and ∀u:<X⊃X{Su/u}>');
          return;
        }
        default: bad(`no rule "${l.by}"`);
      }
    } catch (e) { bad(String(e.message)); }
  });
  if (stack.length) faults.push('a fantasy is left open');
  return faults;
}

/** (0+n)=n derived without induction: axiom 3 specified once, then the same three lines for each step (4 + 3n lines). */
export function cascade(n) {
  const L = [
    { f: AXIOMS[2], by: 'axiom' }, { f: '∀b:(0+Sb)=S(0+b)', by: 'specification', from: [1], v: 'a', term: '0' },
    { f: AXIOMS[1], by: 'axiom' }, { f: '(0+0)=0', by: 'specification', from: [3], v: 'a', term: '0' },
  ];
  let last = 4;
  for (let k = 0; k < n; k += 1) {
    const m = numeral(k); const sm = `S${m}`;
    L.push({ f: `(0+${sm})=S(0+${m})`, by: 'specification', from: [2], v: 'b', term: m });
    L.push({ f: `S(0+${m})=${sm}`, by: 'add S', from: [last] });
    L.push({ f: `(0+${sm})=${sm}`, by: 'transitivity', from: [L.length - 1, L.length] });
    last = L.length;
  }
  return L.map(Object.freeze);
}

/** ∀a:(0+a)=a by induction: the step is built in a fantasy (premise (0+b)=b), then generalized; 16 lines. */
export const ZERO_PLUS = Object.freeze([
  { f: AXIOMS[2], by: 'axiom' },
  { f: '∀b:(0+Sb)=S(0+b)', by: 'specification', from: [1], v: 'a', term: '0' },
  { f: '(0+Sb)=S(0+b)', by: 'specification', from: [2], v: 'b', term: 'b' },
  { by: 'push' },
  { f: '(0+b)=b', by: 'premise' },
  { f: 'S(0+b)=Sb', by: 'add S', from: [5] },
  { f: '(0+Sb)=S(0+b)', by: 'carry over', from: [3] },
  { f: '(0+Sb)=Sb', by: 'transitivity', from: [7, 6] },
  { by: 'pop' },
  { f: '<(0+b)=b⊃(0+Sb)=Sb>', by: 'fantasy' },
  { f: '∀b:<(0+b)=b⊃(0+Sb)=Sb>', by: 'generalization', from: [10] },
  { f: AXIOMS[1], by: 'axiom' },
  { f: '(0+0)=0', by: 'specification', from: [12], v: 'a', term: '0' },
  { f: '∀b:(0+b)=b', by: 'induction', from: [13, 11] },
  { f: '(0+a)=a', by: 'specification', from: [14], v: 'b', term: 'a' },
  { f: '∀a:(0+a)=a', by: 'generalization', from: [15] },
].map(Object.freeze));

/**
 * ∀d:∀c:(c+d)=(d+c), our own derivation in the chapter's plan: ∀a:(0+a)=a (lines 1-16), the lemma that an S slips across
 * a sum by a first induction (to line 42), then the main induction whose step uses the lemma inside a fantasy (to 68).
 * Axiom instances are specified outside each fantasy and carried in.
 */
export const COMMUTE = Object.freeze([
  ...ZERO_PLUS,
  { f: AXIOMS[2], by: 'axiom' },
  { f: '∀b:(d+Sb)=S(d+b)', by: 'specification', from: [17], v: 'a', term: 'd' },
  { f: '(d+S0)=S(d+0)', by: 'specification', from: [18], v: 'b', term: '0' },
  { f: AXIOMS[1], by: 'axiom' },
  { f: '(d+0)=d', by: 'specification', from: [20], v: 'a', term: 'd' },
  { f: 'S(d+0)=Sd', by: 'add S', from: [21] },
  { f: '(d+S0)=Sd', by: 'transitivity', from: [19, 22] },
  { f: '(Sd+0)=Sd', by: 'specification', from: [20], v: 'a', term: 'Sd' },
  { f: 'Sd=(Sd+0)', by: 'symmetry', from: [24] },
  { f: '(d+S0)=(Sd+0)', by: 'transitivity', from: [23, 25] },
  { f: '(d+SSc)=S(d+Sc)', by: 'specification', from: [18], v: 'b', term: 'Sc' },
  { f: '∀b:(Sd+Sb)=S(Sd+b)', by: 'specification', from: [17], v: 'a', term: 'Sd' },
  { f: '(Sd+Sc)=S(Sd+c)', by: 'specification', from: [28], v: 'b', term: 'c' },
  { by: 'push' },
  { f: '(d+Sc)=(Sd+c)', by: 'premise' },
  { f: 'S(d+Sc)=S(Sd+c)', by: 'add S', from: [31] },
  { f: '(d+SSc)=S(d+Sc)', by: 'carry over', from: [27] },
  { f: '(d+SSc)=S(Sd+c)', by: 'transitivity', from: [33, 32] },
  { f: '(Sd+Sc)=S(Sd+c)', by: 'carry over', from: [29] },
  { f: 'S(Sd+c)=(Sd+Sc)', by: 'symmetry', from: [35] },
  { f: '(d+SSc)=(Sd+Sc)', by: 'transitivity', from: [34, 36] },
  { by: 'pop' },
  { f: '<(d+Sc)=(Sd+c)⊃(d+SSc)=(Sd+Sc)>', by: 'fantasy' },
  { f: '∀c:<(d+Sc)=(Sd+c)⊃(d+SSc)=(Sd+Sc)>', by: 'generalization', from: [39] },
  { f: '∀c:(d+Sc)=(Sd+c)', by: 'induction', from: [26, 40] },
  { f: '∀d:∀c:(d+Sc)=(Sd+c)', by: 'generalization', from: [41] },
  { f: '(c+0)=c', by: 'specification', from: [20], v: 'a', term: 'c' },
  { f: '(0+c)=c', by: 'specification', from: [16], v: 'a', term: 'c' },
  { f: 'c=(0+c)', by: 'symmetry', from: [44] },
  { f: '(c+0)=(0+c)', by: 'transitivity', from: [43, 45] },
  { f: '∀c:(c+0)=(0+c)', by: 'generalization', from: [46] },
  { f: '∀b:(c+Sb)=S(c+b)', by: 'specification', from: [17], v: 'a', term: 'c' },
  { f: '(c+Sd)=S(c+d)', by: 'specification', from: [48], v: 'b', term: 'd' },
  { f: '(d+Sc)=S(d+c)', by: 'specification', from: [18], v: 'b', term: 'c' },
  { f: '∀c:(d+Sc)=(Sd+c)', by: 'specification', from: [42], v: 'd', term: 'd' },
  { f: '(d+Sc)=(Sd+c)', by: 'specification', from: [51], v: 'c', term: 'c' },
  { by: 'push' },
  { f: '∀c:(c+d)=(d+c)', by: 'premise' },
  { f: '(c+d)=(d+c)', by: 'specification', from: [54], v: 'c', term: 'c' },
  { f: 'S(c+d)=S(d+c)', by: 'add S', from: [55] },
  { f: '(c+Sd)=S(c+d)', by: 'carry over', from: [49] },
  { f: '(c+Sd)=S(d+c)', by: 'transitivity', from: [57, 56] },
  { f: '(d+Sc)=S(d+c)', by: 'carry over', from: [50] },
  { f: 'S(d+c)=(d+Sc)', by: 'symmetry', from: [59] },
  { f: '(c+Sd)=(d+Sc)', by: 'transitivity', from: [58, 60] },
  { f: '(d+Sc)=(Sd+c)', by: 'carry over', from: [52] },
  { f: '(c+Sd)=(Sd+c)', by: 'transitivity', from: [61, 62] },
  { f: '∀c:(c+Sd)=(Sd+c)', by: 'generalization', from: [63] },
  { by: 'pop' },
  { f: '<∀c:(c+d)=(d+c)⊃∀c:(c+Sd)=(Sd+c)>', by: 'fantasy' },
  { f: '∀d:<∀c:(c+d)=(d+c)⊃∀c:(c+Sd)=(Sd+c)>', by: 'generalization', from: [66] },
  { f: '∀d:∀c:(c+d)=(d+c)', by: 'induction', from: [47, 67] },
].map(Object.freeze));
/** The lines where a phrase of the long derivation resolves: the first theorem used, the lemma, the base, the step, the end. */
export const CADENCES = Object.freeze({ zero: 16, lemma: 42, base: 47, step: 67, end: 68 });

/** The chapter's exercise ~∀b:∃a:Sa=b ("not every number is a successor"), six lines from axiom 1 (ep08d12). */
export const NOT_ALL_SUCC = Object.freeze([
  { f: AXIOMS[0], by: 'axiom' },
  { f: '~∃a:Sa=0', by: 'interchange', from: [1] },
  { f: '∃b:~∃a:Sa=b', by: 'existence', from: [2], term: '0' },
  { f: '~~∃b:~∃a:Sa=b', by: 'double tilde', from: [3] },
  { f: '~∀b:~~∃a:Sa=b', by: 'interchange', from: [4] },
  { f: '~∀b:∃a:Sa=b', by: 'double tilde', from: [5] },
].map(Object.freeze));
/** Peano's fourth postulate, different numbers have different successors, derived with drop S and the contrapositive. */
export const PEANO4 = Object.freeze([
  { by: 'push' },
  { f: 'Sa=Sa′', by: 'premise' },
  { f: 'a=a′', by: 'drop S', from: [2] },
  { by: 'pop' },
  { f: '<Sa=Sa′⊃a=a′>', by: 'fantasy' },
  { f: '<~a=a′⊃~Sa=Sa′>', by: 'contrapositive', from: [5] },
  { f: '∀a′:<~a=a′⊃~Sa=Sa′>', by: 'generalization', from: [6] },
  { f: '∀a:∀a′:<~a=a′⊃~Sa=Sa′>', by: 'generalization', from: [7] },
].map(Object.freeze));
/** Which lines stand outside every fantasy (the ones a theorem-by-theorem argument may read as claims). */
export function topLevel(lines) {
  let depth = 0; return lines.map((l) => { if (l.by === 'push') { depth += 1; return false; } if (l.by === 'pop') { depth -= 1; return false; } return depth === 0; });
}
