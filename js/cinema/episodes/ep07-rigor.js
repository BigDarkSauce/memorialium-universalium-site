/**
 * The rigor of episode 7, "The propositional calculus" (pure; docs/rebuild/cinema/02-MATTER.md). Truth is water: a true
 * sentence is a full basin, a false one a dry basin. The laws below are what the film draws with, and the proofs check
 * them over every assignment of many formulas (truth tables by js/core/geb/logic.js):
 *   iron gates in channels     water reaches the outlet (a search through the channel graph) exactly when the formula is true
 *   a river channel            water at P and an open channel P to Q fill Q: detachment never leads from full to dry
 *   a match                    what is derived in its light from a supposition comes out as an if-then that is a tautology
 *   two dominoes               if the first falling fells the second, a second still standing means the first never fell
 *   a balance                  the cases where a string is true weigh as much as all the cases exactly for a tautology
 *
 * Strings are written as in the book: <P∧Q>, <P∨Q>, <P⊃Q>, ~P. A small checker of the book's rules (joining, separation,
 * double-tilde, detachment, contrapositive, carry-over, and the fantasy rule with its push and pop) proves the film's
 * derivations line by line.
 *
 *   toLogic(s) · truth(s, env) · ROWS · LANES · flows(lane, env) · checkGEB(lines) -> faults · FANTASY · CONTRA
 *   tiltOf(s) · DOMINO · PROOFS
 */
import { logic } from '../../core/geb/index.js';

/**
 * The book's strings, strictly: atoms P, Q, R (with primes), ~x, <x∧y>, <x∨y>, <x⊃y>, nothing else. parseG returns the
 * tree or null; the decomposition runs the formation rules backwards to the atoms (a top-down decision procedure).
 */
export function parseG(str) {
  const s = [...String(str)]; let i = 0;
  const go = () => {
    const c = s[i];
    if (c === '~') { i += 1; const a = go(); return a && { op: 'not', a }; }
    if (c === '<') {
      i += 1; const a = go(); if (!a) return null; const k = { '∧': 'and', '∨': 'or', '⊃': 'imp' }[s[i]]; if (!k) return null; i += 1;
      const b = go(); if (!b || s[i] !== '>') return null; i += 1; return { op: k, a, b };
    }
    if (/[PQR]/.test(c ?? '')) { let name = c; i += 1; while (s[i] === '′' || s[i] === "'") { name += '′'; i += 1; } return { op: 'atom', name }; }
    return null;
  };
  const t = go();
  return t && i === s.length ? t : null;
}
export const isWellFormed = (s) => parseG(s) !== null;
export function showG(t) {
  if (t.op === 'atom') return t.name;
  if (t.op === 'not') return `~${showG(t.a)}`;
  return `<${showG(t.a)}${{ and: '∧', or: '∨', imp: '⊃' }[t.op]}${showG(t.b)}>`;
}
/** The decomposition tree of a string: each node with the rule that formed it and its parts (for the film's tree). */
export function decompose(s) {
  const t = parseG(s); if (!t) return null;
  const node = (x) => ({ s: showG(x), rule: x.op === 'atom' ? 'atom' : x.op === 'not' ? '~x' : `<x${{ and: '∧', or: '∨', imp: '⊃' }[x.op]}y>`, parts: x.op === 'atom' ? [] : x.op === 'not' ? [node(x.a)] : [node(x.a), node(x.b)] });
  return node(t);
}
/** Strings that differ by one '~~' put in or taken out (anywhere), the result well formed. */
export function tildeVariants(s) {
  const out = new Set();
  for (let k = 0; k < s.length - 1; k += 1) if (s[k] === '~' && s[k + 1] === '~') { const t = s.slice(0, k) + s.slice(k + 2); if (isWellFormed(t)) out.add(t); }
  for (let k = 0; k <= s.length; k += 1) { const t = `${s.slice(0, k)}~~${s.slice(k)}`; if (isWellFormed(t)) out.add(t); }
  return out;
}
/** The rules of interchange, on a whole line: contrapositive, switcheroo and De Morgan, both ways. */
export function interchanges(s) {
  const t = parseG(s); const out = [];
  if (!t) return out;
  const n = (x) => ({ op: 'not', a: x }); const un = (x) => (x.op === 'not' ? x.a : null);
  if (t.op === 'imp') {
    out.push(['contrapositive', showG({ op: 'imp', a: n(t.b), b: n(t.a) })]);
    if (un(t.a) && un(t.b)) out.push(['contrapositive', showG({ op: 'imp', a: un(t.b), b: un(t.a) })]);
    if (un(t.a)) out.push(['switcheroo', showG({ op: 'or', a: un(t.a), b: t.b })]);
  }
  if (t.op === 'or') out.push(['switcheroo', showG({ op: 'imp', a: n(t.a), b: t.b })]);
  if (t.op === 'and' && un(t.a) && un(t.b)) out.push(['De Morgan', showG(n({ op: 'or', a: un(t.a), b: un(t.b) }))]);
  if (t.op === 'not' && t.a.op === 'or') out.push(['De Morgan', showG({ op: 'and', a: n(t.a.a), b: n(t.a.b) })]);
  return out;
}

/** The book's notation as logic.js reads it: angle brackets become parentheses, ⊃ is the arrow. */
export const toLogic = (s) => String(s).replaceAll('<', '(').replaceAll('>', ')');
const tree = (s) => logic.parse(toLogic(s));
const same = (a, b) => logic.show(tree(a)) === logic.show(tree(b));
export const truth = (s, env) => logic.evaluate(tree(s), env);
/** The four ways two basins can be filled, in the order the film shows them. */
export const ROWS = Object.freeze(logic.assignments(['P', 'Q']).map(Object.freeze));

// ---- channels and gates --------------------------------------------------------------------------------------------
/**
 * A lane of channels: nodes S (the spring) to O (the outlet), edges with a gate that opens when its atom is true
 * (or, for a latch, when it is false). The film draws each gate at its edge; the water reaches O by a search.
 */
const E = (a, b, atom, latch = false) => Object.freeze({ a, b, atom, latch });
export const LANES = Object.freeze({
  and: Object.freeze({ formula: '<P∧Q>', edges: Object.freeze([E('S', 'm', 'P'), E('m', 'O', 'Q')]) }),
  or: Object.freeze({ formula: '<P∨Q>', edges: Object.freeze([E('S', 'O', 'P'), E('S', 'O', 'Q')]) }),
  not: Object.freeze({ formula: '~P', edges: Object.freeze([E('S', 'O', 'P', true)]) }),
});
export const gateOpen = (e, env) => (e.latch ? !env[e.atom] : env[e.atom]);
export function flows(lane, env) {
  const seen = new Set(['S']); const todo = ['S'];
  while (todo.length) {
    const v = todo.pop();
    for (const e of lane.edges) if (e.a === v && gateOpen(e, env) && !seen.has(e.b)) { seen.add(e.b); todo.push(e.b); }
  }
  return seen.has('O');
}

// ---- the book's rules -----------------------------------------------------------------------------------------------
const kind = (s) => tree(s).op;
const parts = (s) => { const t = tree(s); return [logic.show(t.a), t.b ? logic.show(t.b) : null]; };
const isAnd = (s) => kind(s) === 'and'; const isImp = (s) => kind(s) === 'imp';
/**
 * A derivation in the book's style: lines { f?, by, from? } where by is 'push' (open a fantasy), 'premise' (the line after
 * a push), 'pop' (close it), 'fantasy' (right after a pop: <premise⊃last line inside>), 'separation', 'joining',
 * 'double-tilde', 'detachment', 'contrapositive', 'carry' (a line of an enclosing level brought in). `from` names earlier
 * lines by number (from 1); a line inside a closed fantasy cannot be used outside it. Returns the faults (none: sound).
 */
export function checkGEB(lines) {
  const faults = []; const scope = [[]]; const premises = []; const visible = new Set(); let lastPopped = null;
  const usable = (k) => visible.has(k);
  lines.forEach((l, i) => {
    const n = i + 1; const from = l.from ?? []; const fs = from.map((k) => lines[k - 1]?.f);
    const bad = (m) => faults.push(`line ${n}: ${m}`);
    if (!['push', 'pop'].includes(l.by) && !isWellFormed(l.f)) { bad('not a well-formed string'); return; }
    if (from.some((k) => !Number.isInteger(k) || k < 1 || k >= n || !usable(k))) { bad('uses a line out of reach: nothing comes out of a closed fantasy'); return; }
    const ok = (() => {
      switch (l.by) {
        case 'push': scope.push([]); premises.push(null); return true;
        case 'premise': if (lines[i - 1]?.by !== 'push') return 'a premise comes right after a push'; premises[premises.length - 1] = l.f; return true;
        case 'pop': {
          if (scope.length < 2) return 'nothing to pop';
          const inner = scope.pop(); for (const k of inner) visible.delete(k);
          lastPopped = { premise: premises.pop(), last: lines[inner.at(-1) - 1]?.f }; return true;
        }
        case 'fantasy': return (lines[i - 1]?.by === 'pop' && lastPopped && same(l.f, `<${lastPopped.premise}⊃${lastPopped.last}>`)) || 'not <premise⊃conclusion> of the fantasy just closed';
        case 'carry': return (scope.length > 1 && fs.length === 1 && same(l.f, fs[0])) || 'not a line carried in';
        case 'separation': return (fs.length === 1 && isAnd(fs[0]) && parts(fs[0]).some((p) => same(p, l.f))) || 'not a part of a conjunction';
        case 'joining': return (fs.length === 2 && isAnd(l.f) && same(parts(l.f)[0], fs[0]) && same(parts(l.f)[1], fs[1])) || 'not the two lines joined';
        case 'double-tilde': return (fs.length === 1 && tildeVariants(fs[0]).has(l.f)) || 'not one ~~ put in or taken out';
        case 'switcheroo': case 'De Morgan': return (fs.length === 1 && interchanges(fs[0]).some(([r, t]) => r === l.by && t === l.f)) || `not the ${l.by} rule`;
        case 'detachment': return (fs.length === 2 && fs.some((x, k) => isImp(x) && same(parts(x)[0], fs[1 - k]) && same(parts(x)[1], l.f))) || 'not x and <x⊃y> giving y';
        case 'contrapositive': return (fs.length === 1 && interchanges(fs[0]).some(([r, t]) => r === 'contrapositive' && t === l.f)) || 'not the contrapositive';
        default: return `no rule "${l.by}"`;
      }
    })();
    if (ok !== true) { bad(ok); return; }
    if (l.by !== 'push' && l.by !== 'pop') { scope[scope.length - 1].push(n); visible.add(n); }
  });
  if (scope.length !== 1) faults.push('a fantasy is left open');
  return faults;
}
/** The theorems of a sound derivation: its lines outside every fantasy. */
export function theoremsOf(lines) {
  let depth = 0; const out = [];
  for (const l of lines) { if (l.by === 'push') depth += 1; else if (l.by === 'pop') depth -= 1; else if (depth === 0) out.push(l.f); }
  return out;
}

/** The film's fantasy: suppose <P∧Q>, separate, join the other way round, step out. */
export const fantasyOf = (x, y) => Object.freeze([
  { by: 'push' }, { f: `<${x}∧${y}>`, by: 'premise' }, { f: x, by: 'separation', from: [2] }, { f: y, by: 'separation', from: [2] },
  { f: `<${y}∧${x}>`, by: 'joining', from: [4, 3] }, { by: 'pop' }, { f: `<<${x}∧${y}>⊃<${y}∧${x}>>`, by: 'fantasy' },
].map(Object.freeze));
export const FANTASY = fantasyOf('P', 'Q');
/** Detachment inside two fantasies: suppose <x⊃y>, then x; carry the if-then in, detach y. */
export const detachOf = (x, y) => Object.freeze([
  { by: 'push' }, { f: `<${x}⊃${y}>`, by: 'premise' }, { by: 'push' }, { f: x, by: 'premise' }, { f: `<${x}⊃${y}>`, by: 'carry', from: [2] },
  { f: y, by: 'detachment', from: [4, 5] }, { by: 'pop' }, { f: `<${x}⊃${y}>`, by: 'fantasy' }, { by: 'pop' }, { f: `<<${x}⊃${y}>⊃<${x}⊃${y}>>`, by: 'fantasy' },
].map(Object.freeze));
/** The film's contrapositive and detachment, inside a fantasy on <P⊃Q>. */
export const CONTRA = Object.freeze([
  { by: 'push' }, { f: '<P⊃Q>', by: 'premise' }, { f: '<~Q⊃~P>', by: 'contrapositive', from: [2] }, { by: 'pop' }, { f: '<<P⊃Q>⊃<~Q⊃~P>>', by: 'fantasy' },
].map(Object.freeze));

/** Fantasies inside fantasies, and carry-over inward (the book's illustration of push and pop, built anew). */
export const NESTED = Object.freeze([
  { by: 'push' }, { f: 'P', by: 'premise' }, { by: 'push' }, { f: 'Q', by: 'premise' }, { f: 'P', by: 'carry', from: [2] },
  { f: '<P∧Q>', by: 'joining', from: [5, 4] }, { by: 'pop' }, { f: '<Q⊃<P∧Q>>', by: 'fantasy' }, { by: 'pop' }, { f: '<P⊃<Q⊃<P∧Q>>>', by: 'fantasy' },
].map(Object.freeze));
/** Stepping from theorem to theorem: <P⊃~~P> becomes <P∨~P>. */
export const CHAIN = Object.freeze([
  { by: 'push' }, { f: 'P', by: 'premise' }, { f: '~~P', by: 'double-tilde', from: [2] }, { by: 'pop' }, { f: '<P⊃~~P>', by: 'fantasy' },
  { f: '<~~~P⊃~P>', by: 'contrapositive', from: [5] }, { f: '<~P⊃~P>', by: 'double-tilde', from: [6] }, { f: '<P∨~P>', by: 'switcheroo', from: [7] },
].map(Object.freeze));
/** From a contradiction, anything: <<P∧~P>⊃x> for any string x. */
export const explodeOf = (x) => Object.freeze([
  { by: 'push' }, { f: '<P∧~P>', by: 'premise' }, { f: 'P', by: 'separation', from: [2] }, { f: '~P', by: 'separation', from: [2] },
  { by: 'push' }, { f: `~${x}`, by: 'premise' }, { f: 'P', by: 'carry', from: [3] }, { f: '~~P', by: 'double-tilde', from: [7] }, { by: 'pop' },
  { f: `<~${x}⊃~~P>`, by: 'fantasy' }, { f: `<~~~P⊃~~${x}>`, by: 'contrapositive', from: [10] }, { f: `<~P⊃~~${x}>`, by: 'double-tilde', from: [11] },
  { f: `<~P⊃${x}>`, by: 'double-tilde', from: [12] }, { f: x, by: 'detachment', from: [4, 13] }, { by: 'pop' }, { f: `<<P∧~P>⊃${x}>`, by: 'fantasy' },
].map(Object.freeze));
export const EXPLODE = explodeOf('Q');

// ---- the hold: the learner derives <P∨~P> from nothing but rules ------------------------------------------------------
export const DERIVE_GOAL = '<P∨~P>';
const MAX_LINE = 12;
const linesOf = (state) => (state ? JSON.parse(state) : []);
/** The open fantasies of a derivation, innermost last: the line number of each premise. */
function openPremises(lines) { const st = []; lines.forEach((l, k) => { if (l.by === 'premise') st.push(k + 1); if (l.by === 'pop') st.pop(); }); return st; }
/**
 * The moves offered at a state (a derivation as JSON): suppose a string, put in or take out a double tilde, step out of a
 * fantasy, turn a line by contrapositive, switcheroo or De Morgan; and one tempting move that the rules refuse (carrying a
 * line out of a closed fantasy). Each move is checked by checkGEB; a refused move carries the checker's reason.
 */
export function derivationMoves(state) {
  const lines = linesOf(state); const n = lines.length; const open = openPremises(lines);
  const last = [...lines].reverse().find((l) => l.f); const lastN = last ? lines.lastIndexOf(last) + 1 : 0;
  const cands = [];
  if (!open.length) for (const x of ['P', '~P']) cands.push(['suppose', [{ by: 'push' }, { f: x, by: 'premise' }]]);
  if (last && last.f.length <= MAX_LINE) {
    for (const t of tildeVariants(last.f)) if (t.length <= MAX_LINE && (open.length || t.length < last.f.length)) cands.push(['double tilde', [{ f: t, by: 'double-tilde', from: [lastN] }]]);
    if (!open.length) for (const [rule, t] of interchanges(last.f)) if (t.length <= MAX_LINE) cands.push([rule, [{ f: t, by: rule, from: [lastN] }]]);
  }
  if (open.length && last && lastN >= open.at(-1)) cands.push(['fantasy rule', [{ by: 'pop' }, { f: `<${lines[open.at(-1) - 1].f}⊃${last.f}>`, by: 'fantasy' }]]);
  const closed = lines.map((l, k) => [l, k + 1]).filter(([l, k]) => l.by === 'premise' && !open.includes(k));
  if (!open.length && closed.length) { const [l, k] = closed.at(-1); cands.push(['carry out', [{ f: l.f, by: 'carry', from: [k] }]]); }
  return cands.map(([rule, add]) => {
    const next = [...lines, ...add].map((l) => ({ ...l }));
    const faults = checkGEB(next).filter((f) => f !== 'a fantasy is left open');
    return { rule, label: add.at(-1).f, to: JSON.stringify(next), ok: !faults.length, why: faults[0]?.replace(/^line \d+: /, '') ?? '' };
  }).filter((m, k, all) => all.findIndex((o) => o.rule === m.rule && o.label === m.label) === k);
}
export const derivationLines = linesOf;
export const reached = (state) => { const l = linesOf(state); return !openPremises(l).length && theoremsOf(l).includes(DERIVE_GOAL); };
export const lastLine = (state) => [...linesOf(state)].reverse().find((l) => l.f)?.f ?? '';

// ---- the Tortoise's regress: a rule written down as a string ------------------------------------------------------------
/**
 * Given <P∧Q> and <<P∧Q>⊃R>, detachment gives R. Write that step down as a string instead, and you must use it with the
 * strings before it; write that down too, and so on: J0 = <<P∧Q>⊃R>, J(k+1) = <<(everything so far, joined)>⊃R>.
 */
export function regress(depth = 4) {
  const premises = ['<P∧Q>', '<<P∧Q>⊃R>']; const out = [premises[1]];
  for (let k = 0; k < depth; k += 1) { const all = premises.reduce((a, b) => `<${a}∧${b}>`); const next = `<${all}⊃R>`; premises.push(next); out.push(next); }
  return out;
}
/** The strings separation alone can reach from a set (it only ever takes a conjunction apart). */
export function separationClosure(strings) {
  const seen = new Set(strings); const todo = [...strings];
  while (todo.length) { const t = parseG(todo.pop()); if (t?.op === 'and') for (const x of [showG(t.a), showG(t.b)]) if (!seen.has(x)) { seen.add(x); todo.push(x); } }
  return seen;
}

// ---- derived rules ----------------------------------------------------------------------------------------------------
/** The chain of three dominoes: from <x⊃y> and <y⊃z>, <x⊃z>, derived once with fantasies, carry-over and detachment. */
export const syllogismOf = (x, y, z) => Object.freeze([
  { by: 'push' }, { f: `<${x}⊃${y}>`, by: 'premise' }, { by: 'push' }, { f: `<${y}⊃${z}>`, by: 'premise' }, { by: 'push' }, { f: x, by: 'premise' },
  { f: `<${x}⊃${y}>`, by: 'carry', from: [2] }, { f: y, by: 'detachment', from: [6, 7] }, { f: `<${y}⊃${z}>`, by: 'carry', from: [4] }, { f: z, by: 'detachment', from: [8, 9] },
  { by: 'pop' }, { f: `<${x}⊃${z}>`, by: 'fantasy' }, { by: 'pop' }, { f: `<<${y}⊃${z}>⊃<${x}⊃${z}>>`, by: 'fantasy' }, { by: 'pop' }, { f: `<<${x}⊃${y}>⊃<<${y}⊃${z}>⊃<${x}⊃${z}>>>`, by: 'fantasy' },
].map(Object.freeze));
export const SYLLOGISM = syllogismOf('P', 'Q', 'R');
/** The stepping-stone chain with any string x in place of P: one derivation, a mould for <x∨~x>. */
export const schemaOf = (x) => Object.freeze(CHAIN.map((l) => (l.f ? Object.freeze({ ...l, f: l.f.replaceAll('P', x) }) : l)));
export const SCHEMA_XS = Object.freeze(['Q', '<P∧Q>', '~R', '<P⊃Q>']);

/** The balance: true rows in one pan, all rows in the other; the beam tips toward the heavier (positive: right pan down). */
/** The cases a string is weighed in: every assignment of P and Q (and of any other atom it has), the four rows at least. */
const casesOf = (s) => logic.assignments([...new Set(['P', 'Q', ...logic.atoms(tree(s))])].sort());
export const trueCount = (s) => casesOf(s).filter((env) => truth(s, env)).length;
export const caseCount = (s) => casesOf(s).length;
export const tiltOf = (s) => { const all = caseCount(s); return Math.min(0.3, ((all - trueCount(s)) / all) * 0.4); };

/** Two dominoes: the first, falling, fells the second. A state is (first fell, second fell); the law forbids (true, false). */
export const DOMINO = Object.freeze({ fells: (first) => first, allowed: (p, q) => !(p && !q) });

// ---- proofs ---------------------------------------------------------------------------------------------------------
const ATOMS = ['P', 'Q', 'R'];
const FORMULAS = (() => {
  const out = [...ATOMS, '~P', '~Q'];
  for (const a of ATOMS) for (const b of ATOMS) out.push(`<${a}∧${b}>`, `<${a}∨${b}>`, `<${a}⊃${b}>`, `<~${a}⊃${b}>`);
  return [...new Set(out)];
})();
const ENVS = logic.assignments(ATOMS);
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 90)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
// exhaustive: { cases, domain } for a proof that covers its whole finite domain (it may then run fewer than 20 cases).
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const pairs = () => FORMULAS.flatMap((x) => FORMULAS.map((y) => ({ x, y })));

export const PROOFS = Object.freeze({
  'propcalc.regress': P('every string the Tortoise adds is a tautology, longer than the last, yet no pile of them yields R without the move of detachment', () => {
    const js = regress(4); const cases = js.map((j, k) => ({ j, k }));
    return every(cases, ({ j, k }) => {
      if (k > 0 && !logic.isTautology(tree(j))) return 'not a tautology';
      if (k > 0 && j.length <= js[k - 1].length) return 'not longer';
      const pile = ['<P∧Q>', ...js.slice(0, k + 1)];
      return !separationClosure(pile).has('R') || 'R without detachment';
    });
  }, {cases: 5,domain: "the five tablets J0 to J4 the film shows"}),
  'propcalc.syllogism': P('the chain rule <<x⊃y>⊃<<y⊃z>⊃<x⊃z>>> passes the rules for every x, y, z tried, and is a tautology each time', () => {
    const xs = ['P', 'Q', 'R', '~P', '<P∧Q>', '<Q∨R>'];
    const cases = xs.flatMap((x) => xs.flatMap((y) => xs.map((z) => ({ x, y, z }))));
    return every(cases, ({ x, y, z }) => { const d = syllogismOf(x, y, z); const f = checkGEB(d); return (!f.length && logic.isTautology(tree(theoremsOf(d)[0]))) || f.join('; ') || 'not a tautology'; });
  }),
  'propcalc.gates': P('water reaches the outlet through the gates exactly when the lane\'s formula is true, in every row', () => {
    const cases = Object.entries(LANES).flatMap(([name, lane]) => ENVS.map((env) => ({ name, lane, env })));
    return every(cases, ({ lane, env }) => flows(lane, env) === truth(lane.formula, env) || 'the water and the truth disagree');
  }),
  'propcalc.detach': P('a full basin at x and an open channel <x⊃y> always fill y: detachment passes the rules and no row has both true and y dry', () => every(pairs(), ({ x, y }) => {
    const d = detachOf(x, y); const f = checkGEB(d);
    if (f.length) return f.join('; ');
    if (!theoremsOf(d).every((t) => logic.isTautology(tree(t)))) return 'a theorem that is not a tautology';
    return ENVS.every((env) => !(truth(x, env) && truth(`<${x}⊃${y}>`, env)) || truth(y, env)) || 'water at x and the channel, and y dry';
  })),
  'propcalc.fantasy': P('the film\'s fantasy passes the rules line by line, and for every x, y: y follows from x in every row exactly when <x⊃y> is a tautology', () => {
    const film = checkGEB(FANTASY);
    if (film.length) return { ok: false, cases: 1, fault: film.join('; ') };
    const derived = FORMULAS.flatMap((x) => FORMULAS.map((y) => fantasyOf(x, y)));
    for (const d of derived) { const f = checkGEB(d); if (f.length || !theoremsOf(d).every((t) => logic.isTautology(tree(t)))) return { ok: false, cases: derived.length, fault: f.join('; ') || 'a theorem that is not a tautology' }; }
    const r = every(pairs(), ({ x, y }) => (ENVS.every((env) => !truth(x, env) || truth(y, env)) === logic.isTautology(tree(`<${x}⊃${y}>`))) || 'entailment and the if-then disagree');
    return r.ok ? { ok: true, cases: r.cases + derived.length } : r;
  }),
  'propcalc.contra': P('<x⊃y> and <~y⊃~x> agree in every row, and of the domino states the law allows, a standing second means a standing first', () => {
    const film = checkGEB(CONTRA);
    if (film.length) return { ok: false, cases: 1, fault: film.join('; ') };
    const r = every(pairs(), ({ x, y }) => ENVS.every((env) => truth(`<${x}⊃${y}>`, env) === truth(`<~${y}⊃~${x}>`, env)) || 'the contrapositive disagrees');
    if (!r.ok) return r;
    const states = [[false, false], [false, true], [true, false], [true, true]];
    for (const [p, q] of states) {
      if (DOMINO.allowed(p, q) !== truth('<P⊃Q>', { P: p, Q: q })) return { ok: false, cases: r.cases, fault: 'the domino law is not the if-then' };
      if (DOMINO.allowed(p, q) && !q && p) return { ok: false, cases: r.cases, fault: 'a standing second with a fallen first' };
    }
    return { ok: true, cases: r.cases + states.length };
  }),
  'propcalc.balance': P('the beam rests level exactly for a tautology, and tips toward the pan of all the cases otherwise', () => {
    const all = [...FORMULAS, ...FORMULAS.map((x) => `<${x}∨~${x}>`), ...FORMULAS.map((x) => `<${x}⊃${x}>`), ...theoremsOf(FANTASY), ...theoremsOf(CONTRA)];
    return every(all, (s) => { const t = tiltOf(s); return ((t === 0) === logic.isTautology(tree(s)) && t >= 0) || `tilt ${t}`; });
  }),
});
