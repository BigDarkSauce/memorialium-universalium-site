/**
 * Computations station gf01's films show that js/core/gebf/formal.js does not name directly (pure: no DOM, no clock, no
 * randomness). Everything here is built on formal.js (MIU, PQ, apply, layers, search, invariantHolds, reachableResidues)
 * and js/core/geb/miu.js, pq.js (read-only references).
 *
 *   countI(s)                          the number of I's in a string
 *   ruleEffects(sys)                   what each rule does to #I, measured on the rule's own applications: { add } or { mul }
 *   FIFTH                              the fifth-rule options of the hold: kind add/mul/rem with amount 1..4
 *   fifthRule(kind, k) -> rule schema  fifthEffect(kind, k) -> { add } | { mul }
 *   fifthVerdict(kind, k) -> { rule, text, residues, keeps, derivation }   (derivation of MU found by search, or null)
 *   CANDIDATES                         candidate invariants of MIU, each { id, says, prop }
 *   candidateVerdict(id, depth)        invariantHolds over the reachable strings, with the first failure if any
 *   allStrings(alphabet, maxLen)       every string of length 1..maxLen, shortlex
 *   listTheorems(sys, n, opts)         the first n theorems in order of derivation length (breadth-first)
 *   twoListsDecide(s, maxSteps)        dovetail pq's theorem list and its complement's list; the first to print s answers
 *   readPq(s, reading)                 the numbers a pq string states under a reading, and whether that statement is true
 */
import { MIU, PQ, apply, layers, search, withRule, invariantHolds, reachableResidues, successors } from './formal.js';
import { parse, isTheorem } from '../geb/pq.js';

export const countI = (s) => [...String(s)].filter((c) => c === 'I').length;

/**
 * Each rule's effect on #I, measured on every application of it to every string reachable within `depth` steps: the
 * effect is { add: k } when the change is always the same k, { mul: m } when the ratio is always m; a rule whose
 * applications disagree throws.
 */
export function ruleEffects(sys = MIU, depth = 4) {
  const strings = layers(sys, depth).flat();
  return sys.rules.map((r) => {
    const diffs = new Set(); const ratios = new Set(); let n = 0;
    for (const s of strings) for (const { result } of apply(sys, s, r.name)) {
      n += 1; const a = countI(s); const b = countI(result);
      diffs.add(b - a); if (a > 0) ratios.add(b / a);
    }
    if (!n) throw new RangeError(`rule ${r.name} never applies within ${depth} steps`);
    if (diffs.size === 1) return Object.freeze({ rule: r.name, add: [...diffs][0], applications: n });
    if (ratios.size === 1) return Object.freeze({ rule: r.name, mul: [...ratios][0], applications: n });
    throw new RangeError(`rule ${r.name} changes #I by no single amount or factor`);
  });
}

export const effectText = (e) => (e.mul !== undefined ? `×${e.mul}` : e.add === 0 ? '+0' : e.add > 0 ? `+${e.add}` : `−${-e.add}`);

export const FIFTH_KINDS = Object.freeze(['add', 'mul', 'rem']);
export const FIFTH = Object.freeze(FIFTH_KINDS.flatMap((kind) => [1, 2, 3, 4].map((k) => Object.freeze({ kind, k }))));

/** The fifth rule as a schema: add k I's after an I, repeat the part after M k times, or remove k I's in a row. */
export function fifthRule(kind, k) {
  if (!FIFTH_KINDS.includes(kind) || !(Number.isInteger(k) && k >= 1)) throw new RangeError(`no fifth rule ${kind} ${k}`);
  if (kind === 'add') return Object.freeze({ name: 5, from: 'xIy', to: `xI${'I'.repeat(k)}y` });
  if (kind === 'mul') return Object.freeze({ name: 5, from: 'Mx', to: `M${'x'.repeat(k)}` });
  return Object.freeze({ name: 5, from: `x${'I'.repeat(k)}y`, to: 'xy' });
}
export const fifthEffect = (kind, k) => (kind === 'add' ? { add: k } : kind === 'mul' ? { mul: k } : { add: -k });

/**
 * The fifth rule's verdict: the residues of #I mod 3 the five rules can reach from MI (an over-estimate of what strings
 * reach: each effect depends on the residue alone), and a shortest derivation of MU when the search finds one.
 */
export function fifthVerdict(kind, k, { maxLen = 10 } = {}) {
  const rule = fifthRule(kind, k);
  const effects = [...ruleEffects(MIU).map(({ add, mul }) => (mul !== undefined ? { mul } : { add })), fifthEffect(kind, k)];
  const residues = reachableResidues(effects, 3, countI('MI'));
  const derivation = search(withRule(MIU, rule), 'MU', { maxLen });
  return Object.freeze({ kind, k, rule, text: `${rule.from} → ${rule.to === 'xy' ? 'xy' : rule.to}`, effect: effectText(fifthEffect(kind, k)),
    residues: Object.freeze(residues), keeps: !residues.includes(0), derivation: derivation ? Object.freeze(derivation) : null });
}

/** Candidate invariants of MIU, in the order the film tests them. */
export const CANDIDATES = Object.freeze([
  Object.freeze({ id: 'begins-M', says: 'begins with M', prop: (s) => s[0] === 'M' }),
  Object.freeze({ id: 'odd', says: 'length is odd', prop: (s) => s.length % 2 === 1 }),
  Object.freeze({ id: 'even', says: 'length is even', prop: (s) => s.length % 2 === 0 }),
  Object.freeze({ id: 'U-even', says: 'number of U is even', prop: (s) => [...s].filter((c) => c === 'U').length % 2 === 0 }),
  Object.freeze({ id: 'I-mod-3', says: '#I mod 3 is not 0', prop: (s) => countI(s) % 3 !== 0 }),
]);

/**
 * Does the candidate hold of every string reachable within depth steps, and where does it first fail? Also: does the
 * axiom have it (condition i), and the first rule step that breaks it (condition ii), with every string of that layer
 * that breaks it.
 */
export function candidateVerdict(id, depth = 4) {
  const c = CANDIDATES.find((x) => x.id === id);
  if (!c) throw new RangeError(`no candidate ${id}`);
  const r = invariantHolds(MIU, c.prop, depth);
  const L = layers(MIU, depth);
  const axiomHas = c.prop('MI');
  let breaks = null;
  if (!r.holds && r.counterexample.depth > 0) breaks = Object.freeze({ depth: r.counterexample.depth, strings: Object.freeze(L[r.counterexample.depth].filter((s) => !c.prop(s))) });
  return Object.freeze({ id, says: c.says, holds: r.holds, checked: r.checked, axiomHas, first: r.holds ? null : r.counterexample, breaks });
}

/** Every string of length 1..maxLen over the alphabet, shortlex (a generator, so a long listing is never built whole). */
export function* stringsShortlex(alphabet, maxLen = Infinity) {
  let layer = [''];
  for (let n = 1; n <= maxLen; n += 1) { layer = layer.flatMap((w) => [...alphabet].map((c) => w + c)); yield* layer; }
}
export const allStrings = (alphabet, maxLen) => [...stringsShortlex(alphabet, maxLen)];

/** The first n theorems printed by a breadth-first listing (derivation length, then the order rules produce them). */
export function listTheorems(sys, n, { maxLen = 16 } = {}) {
  const out = [];
  for (const layer of layers(sys, 64, { maxLen })) { for (const s of layer) { out.push(s); if (out.length >= n) return out; } }
  return out;
}

/** The first n pq strings over {-, p, q} that are not theorems, shortlex: the complement's listing. */
export function listNonTheorems(n, maxLen = 12) {
  const out = [];
  for (const s of stringsShortlex('-pq', maxLen)) { if (!isTheorem(s)) { out.push(s); if (out.length >= n) return out; } }
  return out;
}

/**
 * Two lists decide: print one string from the theorem list, then one from the complement list, in turn, until s
 * appears; answer by the list that printed it. Returns { answer, steps } or { answer: null } within maxSteps.
 */
export function twoListsDecide(s, maxSteps = 200000) {
  const len = String(s).length;
  const yes = listTheorems(PQ, maxSteps, { maxLen: len }); // pq rules lengthen, so every theorem of length len is here
  const no = stringsShortlex('-pq', len);
  for (let i = 0; i < maxSteps; i += 1) {
    if (yes[i] === s) return { answer: true, steps: 2 * i + 1 };
    let n = no.next();
    while (!n.done && isTheorem(n.value)) n = no.next();
    if (!n.done && n.value === s) return { answer: false, steps: 2 * i + 2 };
    if (n.done && i >= yes.length) break;
  }
  return { answer: null, steps: 2 * maxSteps };
}

/** The pq string read under a reading: 'plus' (x + y = z), 'taken' (z − y = x), 'times' (x × y = z). */
export function readPq(s, reading = 'plus') {
  const t = parse(s);
  if (!t) throw new RangeError(`not a well-formed pq string: ${s}`);
  const { x, y, z } = t;
  if (reading === 'plus') return Object.freeze({ x, y, z, text: `${x} + ${y} = ${z}`, true: x + y === z });
  if (reading === 'taken') return Object.freeze({ x, y, z, text: `${z} − ${y} = ${x}`, true: z - y === x });
  if (reading === 'times') return Object.freeze({ x, y, z, text: `${x} × ${y} = ${z}`, true: x * y === z });
  throw new RangeError(`no reading ${reading}`);
}

/** The lengths along a derivation and whether any step shortens the string. */
export function lengthsAlong(chain) {
  const lens = chain.map((s) => s.length);
  return Object.freeze({ lens: Object.freeze(lens), shortens: lens.some((n, i) => i > 0 && n < lens[i - 1]), peak: Math.max(...lens) });
}

/** Does every rule of the system make every string it applies to strictly longer, over the given strings? */
export function alwaysLengthens(sys, strings) {
  for (const s of strings) for (const { result } of successors(sys, s)) if (!(result.length > s.length)) return { ok: false, from: s, to: result };
  return { ok: true };
}
