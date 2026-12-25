/**
 * The rigor of episode 8, "Typographical number theory" (pure; docs/rebuild/cinema/02-MATTER.md). Every string on screen is
 * read by js/core/geb/tnt.js, and the laws that place things are shared with the film, so each proof checks the drawing:
 *   a tally stick      a numeral has one notch per S, and laying sticks end to end adds them
 *   an odometer        each S turns the wheel one tooth forward, and only forward
 *   a net              ∀a: covers every number at once; every number under the net is an instance that holds
 *   a fence            each post an instance of ∀a:(0+a)=a, each one true and each its own string; the whole is a further claim
 *   dominoes           the claim for 0, and from a to Sa, topple every domino in turn: induction
 * A finite computation cannot show that a universal statement is unprovable; the proofs check what the film maps, over
 * stated ranges, and the cast's `breaks` say the rest plainly.
 *
 *   NOTCH · notchX(k) · stickOf(n) · ODOMETER · wheelAngle(n) · NET · netCovers(x) · FENCE · postX(k) · DOMINOES · dominoX(k)
 *   fallStart(k) · fallAngle(k, t) · PROOFS
 */
import { tnt } from '../../core/geb/index.js';

/** A tally stick lying along x from x0: notch k (from 0) is cut at x0 + 0.35 + k * NOTCH. */
export const NOTCH = 0.32;
export const notchX = (x0, k) => x0 + 0.35 + k * NOTCH;
/** The stick for the number a numeral names: its notches, and its length (a little wood past the last notch). */
export function stickOf(numeral, x0 = 0) {
  const n = tnt.numberOf(numeral);
  if (n === null) throw new RangeError(`${numeral} is not a numeral`);
  return { n, notches: Array.from({ length: n }, (_, k) => notchX(x0, k)), length: 0.7 + Math.max(0, n - 1) * NOTCH + 0.35 };
}

/** The odometer's wheel: one tooth per S. */
export const ODOMETER = Object.freeze({ teeth: 10, r: 1.25, c: Object.freeze([0, 0.9, 0]) });
export const wheelAngle = (n) => -(n * 2 * Math.PI) / ODOMETER.teeth;

/** The number line of the quantifier scene and the fence: number k stands at x0 + k * step. */
export const ROW = Object.freeze({ x0: -5.2, step: 0.95, count: 12 });
export const postX = (k) => ROW.x0 + k * ROW.step;
/** The net thrown over the row: it reaches past the last number drawn, so nothing drawn is left out. */
export const NET = Object.freeze({ x0: ROW.x0 - 0.6, x1: ROW.x0 + (ROW.count - 1) * ROW.step + 0.6, rows: 5, cols: 14 });
export const netCovers = (x) => x >= NET.x0 && x <= NET.x1;
export const UNIVERSAL = '∀a:(a+0)=a';
export const FENCE_CLAIM = '∀a:(0+a)=a';

/** The dominoes of induction: one per number, each toppled when the one before it reaches it. */
export const DOMINOES = Object.freeze({ x0: -5.0, gap: 0.82, w: 0.2, h: 1.3, count: 12, start: 11.0, fall: 0.55 });
export const dominoX = (k) => DOMINOES.x0 + k * DOMINOES.gap;
/** The angle at which a domino of height h, tipping right, touches the next one. */
export const CONTACT = Math.asin((DOMINOES.gap - DOMINOES.w) / DOMINOES.h);
/** When domino k starts to fall: the first at `start`, each other when the one before has tipped to the contact angle. */
export const fallStart = (k, start = DOMINOES.start) => start + k * DOMINOES.fall;
/** How far domino k has tipped at local time t: up to the contact angle by the next one's start, then down to rest on it. */
export function fallAngle(k, t, start = DOMINOES.start) {
  const u = (t - fallStart(k, start)) / DOMINOES.fall;
  if (u <= 0) return 0;
  if (u <= 1) return CONTACT * u * u;
  const rest = k === DOMINOES.count - 1 ? 1.45 : CONTACT + 0.18;
  return CONTACT + (rest - CONTACT) * Math.min(1, (u - 1) / 1.5);
}

// ---- open formulas, quantifiers, translation ------------------------------------------------------------------------
/** (b+S0)=SS0 has b free: a property. Each number b passes or fails it; ∃ asks for one, ∀ for all. */
export const OPEN = '(b+S0)=SS0';
export const openRow = (count = 8) => Array.from({ length: count }, (_, b) => ({ b, holds: tnt.evaluate(OPEN, { b }) }));
export const EXISTS = `∃b:${OPEN}`; export const FORALL = `∀b:${OPEN}`;
/** "Two is not a square", spelled with · and a quantifier; checked over a stated range, as every quantifier here is. */
export const NOT_SQUARE = '~∃b:(b·b)=SS0';
export const FIVE_PRIME = '~∃a:∃b:(SSa·SSb)=SSSSS0';
export const squaresUpTo = (k) => Array.from({ length: k + 1 }, (_, b) => b * b);

// ---- the axioms, and a checker for the derivations the film shows --------------------------------------------------
export const AXIOMS = Object.freeze(['∀a:~Sa=0', '∀a:(a+0)=a', '∀a:∀b:(a+Sb)=S(a+b)', '∀a:(a·0)=0', '∀a:∀b:(a·Sb)=((a·b)+a)']);
const norm = (x) => tnt.show(tnt.parse(x));
/**
 * Lines { f, by, from?, term?, v? }: 'axiom' (one of the five), 'specification' (∀v:x with a term put for v), 'add S'
 * (r=t to Sr=St), 'symmetry', 'transitivity' (r=s and s=t to r=t). Returns the faults (none: sound).
 */
export function checkTNT(lines) {
  const out = [];
  lines.forEach((l, k) => {
    const n = k + 1; const fs = (l.from ?? []).map((i) => lines[i - 1]?.f);
    if ((l.from ?? []).some((i) => !(i >= 1 && i < n))) { out.push(`line ${n}: uses a later line`); return; }
    let ok;
    try {
      const f = tnt.parse(l.f);
      switch (l.by) {
        case 'axiom': ok = AXIOMS.map(norm).includes(norm(l.f)); break;
        case 'specification': { const src = tnt.parse(fs[0]); ok = src.f === 'all' && src.v === l.v && norm(tnt.show(tnt.substitute(src.a, l.v, l.term))) === norm(l.f); break; }
        case 'add S': { const src = tnt.parse(fs[0]); ok = src.f === 'eq' && f.f === 'eq' && norm(`S${tnt.show(src.a)}=S${tnt.show(src.b)}`) === norm(l.f); break; }
        case 'symmetry': { const src = tnt.parse(fs[0]); ok = src.f === 'eq' && norm(`${tnt.show(src.b)}=${tnt.show(src.a)}`) === norm(l.f); break; }
        case 'transitivity': { const [a, b] = fs.map((x) => tnt.parse(x)); ok = a.f === 'eq' && b.f === 'eq' && tnt.show(a.b) === tnt.show(b.a) && norm(`${tnt.show(a.a)}=${tnt.show(b.b)}`) === norm(l.f); break; }
        default: ok = false;
      }
    } catch { ok = false; }
    if (!ok) out.push(`line ${n} does not follow by ${l.by}`);
  });
  return out;
}
/** The derivation of (S0+S0)=SS0 from the axioms (the book shows one like it; this one is checked line by line). */
export const ONE_PLUS_ONE = Object.freeze([
  { f: AXIOMS[2], by: 'axiom' },
  { f: '∀b:(S0+Sb)=S(S0+b)', by: 'specification', from: [1], v: 'a', term: 'S0' },
  { f: '(S0+S0)=S(S0+0)', by: 'specification', from: [2], v: 'b', term: '0' },
  { f: AXIOMS[1], by: 'axiom' },
  { f: '(S0+0)=S0', by: 'specification', from: [4], v: 'a', term: 'S0' },
  { f: 'S(S0+0)=SS0', by: 'add S', from: [5] },
  { f: '(S0+S0)=SS0', by: 'transitivity', from: [3, 6] },
].map(Object.freeze));

// ---- the hold: stamp (SS0+SSS0) down to a numeral with axioms 3 and 2 ------------------------------------------------
export const HOLD_START = '(SS0+SSS0)';
const isNum = (x) => x.t === 'zero' || (x.t === 'S' && isNum(x.a));
/** The one addition in a term whose two sides are already free of additions (where an axiom can be pressed). */
function innermost(x, path = []) {
  if (x.t === '+' && !['+', '·'].includes(x.a.t) && !['+', '·'].includes(x.b.t) && !hasOp(x.a) && !hasOp(x.b)) return path;
  for (const k of ['a', 'b']) if (x[k] && hasOp(x[k])) return innermost(x[k], [...path, k]);
  return null;
}
const hasOp = (x) => x.t === '+' || x.t === '·' || (x.a ? hasOp(x.a) || (x.b ? hasOp(x.b) : false) : false);
const get = (x, path) => path.reduce((y, k) => y[k], x);
const put = (x, path, v) => (path.length ? { ...x, [path[0]]: put(x[path[0]], path.slice(1), v) } : v);
/** Press axiom 2 ((a+0)=a) or axiom 3 ((a+Sb)=S(a+b)) at the innermost addition, if it fits there. */
export function press(term, axiom) {
  const x = tnt.parseTerm(term); const path = innermost(x);
  if (!path) return { ok: false, why: 'there is no addition left' };
  const node = get(x, path);
  if (axiom === 2) return node.b.t === 'zero' ? { ok: true, to: tnt.show(put(x, path, node.a)) } : { ok: false, why: 'axiom 2 needs +0 there' };
  if (axiom === 3) return node.b.t === 'S' ? { ok: true, to: tnt.show(put(x, path, { t: 'S', a: { t: '+', a: node.a, b: node.b.a } })) } : { ok: false, why: 'axiom 3 needs +S... there' };
  return { ok: false, why: 'no such axiom' };
}
export const isNumeral = (term) => isNum(tnt.parseTerm(term));
export const pressMoves = (term) => [[3, '(a+Sb)=S(a+b)'], [2, '(a+0)=a']].map(([ax, rule]) => { const r = press(term, ax); return { rule: `axiom ${ax}`, label: r.ok ? r.to : rule, to: r.to, ok: r.ok, why: r.why }; });

// ---- commutativity, by two inductions (deep dive 1) --------------------------------------------------------------------
/** The lemma: S can slip from one side of a sum to the other. Base (c = 0) and step (c to Sc), over a stated range. */
export const LEMMA = '∀d:(d+Sc)=(Sd+c)';
export const COMM = '∀c:∀d:(c+d)=(d+c)';
const holdsAt = (f, env, range) => tnt.evaluate(f, env, range);
export function inductionCheck(claim, v, range) {
  const at = (n) => holdsAt(tnt.substitute(claim, v, tnt.numeral(n)), {}, range);
  const cases = Array.from({ length: range[1] - range[0] }, (_, k) => k + range[0]);
  if (!at(0)) return { ok: false, cases: 1, fault: `fails at ${v} = 0` };
  for (const n of cases) if (at(n) && !at(n + 1)) return { ok: false, cases: cases.length, fault: `the step fails from ${n}` };
  return { ok: true, cases: cases.length + 1 };
}

// ---- why specification and generalization are restricted (deep dive 2) ----------------------------------------------------
/** Strings taken as earlier theorems in the derivations below (each a theorem of TNT; the book derives them). */
export const KNOWN = Object.freeze(['0=0', '∀a:a=a']);
const freeIn = (f, v) => tnt.freeVars(f).includes(v);
const quantifiedIn = (node) => { const out = new Set(); const go = (x) => { if (!x || typeof x !== 'object') return; if (x.f === 'all' || x.f === 'some') out.add(x.v); for (const k of ['a', 'b']) if (x[k]) go(x[k]); }; go(node); return out; };
const varsOfTerm = (t) => { const out = new Set(); const go = (x) => { if (x.t === 'var') out.add(x.name); if (x.a) go(x.a); if (x.b) go(x.b); }; go(tnt.parseTerm(t)); return out; };
/**
 * A checker with fantasies and the quantifier rules: 'theorem' (one of KNOWN), 'push', 'premise', 'pop', 'fantasy',
 * 'specification' (term for v, restricted: no variable of the term may be quantified in the formula), 'generalization'
 * (restricted: not on a variable free in an open fantasy's premise), 'existence' (some appearances of a term made a new
 * variable under ∃), 'detachment'. With { guarded: false } the two restrictions are dropped, to show what they prevent.
 */
export function checkTNT2(lines, { guarded = true } = {}) {
  const faults = []; const premises = []; let last = null;
  lines.forEach((l, k) => {
    const n = k + 1; const fs = (l.from ?? []).map((i) => lines[i - 1]?.f); const bad = (m) => faults.push(`line ${n}: ${m}`);
    try {
      switch (l.by) {
        case 'push': premises.push(null); return;
        case 'premise': premises[premises.length - 1] = l.f; return;
        case 'pop': last = { premise: premises.pop(), out: lines[k - 1].f }; return;
        case 'fantasy': if (norm(l.f) !== norm(`<${last.premise}⊃${last.out}>`)) bad('not the fantasy\'s if-then'); return;
        case 'theorem': if (!KNOWN.map(norm).includes(norm(l.f))) bad('not a known theorem'); return;
        case 'specification': {
          const src = tnt.parse(fs[0]); if (src.f !== 'all' || src.v !== l.v) { bad('not a ∀ on that variable'); return; }
          if (guarded && [...varsOfTerm(l.term)].some((v) => quantifiedIn(src.a).has(v))) { bad(`specification puts in ${l.term}, whose variable is quantified inside`); return; }
          if (norm(tnt.show(tnt.substitute(src.a, l.v, l.term))) !== norm(l.f)) bad('not that instance');
          return;
        }
        case 'generalization': {
          const t = tnt.parse(l.f); if (t.f !== 'all' || norm(tnt.show(t.a)) !== norm(fs[0]) || !freeIn(fs[0], t.v)) { bad('not ∀ put on a free variable'); return; }
          if (guarded && premises.some((p) => p && freeIn(p, t.v))) bad(`generalization on ${t.v}, which a fantasy's premise holds fixed`);
          return;
        }
        case 'existence': {
          const t = tnt.parse(l.f); if (t.f !== 'some' || freeIn(fs[0], t.v)) { bad('not ∃ on a new variable'); return; }
          if (norm(tnt.show(tnt.substitute(t.a, t.v, l.term))) !== norm(fs[0])) bad('not the term made a variable');
          return;
        }
        case 'detachment': { const [a, b] = fs; const imp = tnt.parse(b); if (imp.f !== 'imp' || norm(tnt.show(imp.a)) !== norm(a) || norm(tnt.show(imp.b)) !== norm(l.f)) bad('not x and <x⊃y> giving y'); return; }
        default: bad(`no rule ${l.by}`);
      }
    } catch (e) { bad(String(e.message)); }
  });
  return faults;
}
/** The first disaster: generalizing inside a fantasy on the premise's own variable ends in S0=0. */
export const DISASTER1 = Object.freeze([
  { by: 'push' }, { f: 'a=0', by: 'premise' }, { f: '∀a:a=0', by: 'generalization', from: [2] }, { f: 'Sa=0', by: 'specification', from: [3], v: 'a', term: 'Sa' },
  { by: 'pop' }, { f: '<a=0⊃Sa=0>', by: 'fantasy' }, { f: '∀a:<a=0⊃Sa=0>', by: 'generalization', from: [6] },
  { f: '<0=0⊃S0=0>', by: 'specification', from: [7], v: 'a', term: '0' }, { f: '0=0', by: 'theorem' }, { f: 'S0=0', by: 'detachment', from: [9, 8] },
].map(Object.freeze));
/** The second: putting a quantified variable in by specification ends in ∃b:b=Sb. */
export const DISASTER2 = Object.freeze([
  { f: '∀a:a=a', by: 'theorem' }, { f: 'Sa=Sa', by: 'specification', from: [1], v: 'a', term: 'Sa' }, { f: '∃b:b=Sa', by: 'existence', from: [2], term: 'Sa' },
  { f: '∀a:∃b:b=Sa', by: 'generalization', from: [3] }, { f: '∃b:b=Sb', by: 'specification', from: [4], v: 'a', term: 'b' },
].map(Object.freeze));

// ---- proofs ---------------------------------------------------------------------------------------------------------
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 80)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
// exhaustive: { cases, domain } for a proof that covers its whole finite domain (it may then run fewer than 20 cases).
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const upto = (n) => Array.from({ length: n + 1 }, (_, k) => k);
const RANGE = [0, 60];

export const PROOFS = Object.freeze({
  'tnt.lemma': P('S slips across a sum: (d+Sc)=(Sd+c) holds at c = 0, and wherever it holds for c it holds for Sc, for every d checked', () => {
    let cases = 0;
    for (let d = 0; d <= 12; d += 1) { const r = inductionCheck(`(${tnt.numeral(d)}+Sc)=(S${tnt.numeral(d)}+c)`, 'c', [0, 20]); if (!r.ok) return { ok: false, cases, fault: `d = ${d}: ${r.fault}` }; cases += r.cases; }
    return { ok: true, cases };
  }),
  'tnt.comm': P('(c+d)=(d+c) holds at d = 0, and steps from d to Sd, for every c checked: addition commutes in the range', () => {
    let cases = 0;
    for (let c = 0; c <= 12; c += 1) { const r = inductionCheck(`(${tnt.numeral(c)}+d)=(d+${tnt.numeral(c)})`, 'd', [0, 20]); if (!r.ok) return { ok: false, cases, fault: `c = ${c}: ${r.fault}` }; cases += r.cases; }
    return { ok: true, cases };
  }),
  'tnt.restrict': P('with its restrictions the checker refuses both disasters; without them it accepts each and ends in a falsehood', () => {
    const r1 = checkTNT2(DISASTER1); const r2 = checkTNT2(DISASTER2);
    const u1 = checkTNT2(DISASTER1, { guarded: false }); const u2 = checkTNT2(DISASTER2, { guarded: false });
    if (!r1.length || !r2.length) return { ok: false, cases: 2, fault: 'a disaster passed the guarded checker' };
    if (u1.length || u2.length) return { ok: false, cases: 2, fault: `unguarded refused: ${[...u1, ...u2].join('; ')}` };
    const false1 = !tnt.evaluate(DISASTER1.at(-1).f, {}); const false2 = !tnt.evaluate(DISASTER2.at(-1).f, {}, [0, 50]);
    return false1 && false2 ? { ok: true, cases: DISASTER1.length + DISASTER2.length } : { ok: false, cases: 2, fault: 'a disaster ended in a truth' };
  }, {cases: 15,domain: "every line of the two bad derivations, checked with and without the restrictions"}),
  'tnt.specify': P('an axiom pressed with any numeral gives an instance that holds, and the film\'s derivation passes the rules line by line', () => {
    const faults = checkTNT(ONE_PLUS_ONE);
    if (faults.length) return { ok: false, cases: 1, fault: faults.join('; ') };
    const cases = [1, 2, 3].flatMap((k) => upto(15).map((n) => ({ k, n })));
    const r = every(cases, ({ k, n }) => {
      const ax = tnt.parse(AXIOMS[k]); const inst = tnt.substitute(ax.a, ax.v, tnt.numeral(n));
      return tnt.evaluate(inst, {}, [0, 15]) || `axiom ${k + 1} fails at ${n}`;
    });
    return r.ok ? { ok: true, cases: r.cases + ONE_PLUS_ONE.length } : r;
  }),
  'tnt.numeral': P('a numeral has exactly one notch per S, and two sticks laid end to end carry the notches of their sum', () => {
    const cases = upto(40).flatMap((a) => upto(40).map((b) => ({ a, b })));
    return every(cases, ({ a, b }) => {
      const s = stickOf(tnt.numeral(a)); if (s.notches.length !== tnt.numeral(a).split('S').length - 1) return 'notches and S disagree';
      const sum = tnt.rewrite(`(${tnt.numeral(a)}+${tnt.numeral(b)})`).at(-1);
      return (tnt.numberOf(sum) === a + b && stickOf(sum).notches.length === s.notches.length + stickOf(tnt.numeral(b)).notches.length) || 'the joined stick is not the sum';
    });
  }),
  'tnt.successor': P('S adds one, and turns the wheel exactly one tooth forward, never back', () => every(upto(300), (n) => {
    const m = tnt.numeral(n); const next = `S${m}`;
    if (tnt.value(next) !== tnt.value(m) + 1) return 'S is not one more';
    const step = wheelAngle(n + 1) - wheelAngle(n);
    return (Math.abs(step + (2 * Math.PI) / ODOMETER.teeth) < 1e-12) || 'not one tooth forward';
  })),
  'tnt.net': P('every number the net covers gives an instance of ∀a:(a+0)=a that holds, and the net covers every number drawn', () => {
    const inst = tnt.instances(UNIVERSAL, RANGE);
    if (!tnt.evaluate(UNIVERSAL, {}, RANGE)) return { ok: false, cases: 0, fault: 'the universal fails in range' };
    const r = every(inst, (row) => (row.holds && row.left === row.right) || `${row.instance} fails`);
    if (!r.ok) return r;
    for (let k = 0; k < ROW.count; k += 1) if (!netCovers(postX(k))) return { ok: false, cases: r.cases, fault: `number ${k} is outside the net` };
    return { ok: true, cases: r.cases + ROW.count };
  }),
  'tnt.fence': P('each post is an instance of ∀a:(0+a)=a that holds, each a different string, and none of them is the universal itself', () => {
    const inst = tnt.instances(FENCE_CLAIM, RANGE);
    const strings = new Set(inst.map((r) => r.instance));
    if (strings.size !== inst.length || strings.has(FENCE_CLAIM)) return { ok: false, cases: inst.length, fault: 'instances repeat or include the whole' };
    return every(inst, (row) => (row.holds && tnt.freeVars(row.instance).length === 0 && row.left === row.n) || `${row.instance} fails`);
  }),
  'tnt.induction': P('(0+a)=a holds for 0, and wherever it holds for a it holds for Sa; each domino starts to fall only once the one before reaches it', () => {
    const claim = (n) => tnt.evaluate(`(0+${tnt.numeral(n)})=${tnt.numeral(n)}`, {});
    const r = every(upto(200), (n) => ((n > 0 || claim(0)) && (!claim(n) || claim(n + 1))) || 'a step fails');
    if (!r.ok) return r;
    for (let k = 1; k < DOMINOES.count; k += 1) {
      const t = fallStart(k);
      if (Math.abs(fallAngle(k - 1, t) - CONTACT) > 1e-9 || fallAngle(k, t) !== 0) return { ok: false, cases: r.cases, fault: `domino ${k} falls before it is reached` };
    }
    return { ok: true, cases: r.cases + DOMINOES.count };
  }),
});
