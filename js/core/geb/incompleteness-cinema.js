/**
 * The incompleteness argument in small, computed (pure; for the cinema's episode 13, "The incompleteness theorem").
 *
 *   godelWorlds({ complete? }) -> every assignment of (G true?, G provable?, not-G provable?) that honours what G says
 *     ("G is true exactly when G has no proof") and soundness (whatever is provable is true); with complete, also that
 *     G or not-G is provable. Sound: exactly one world, G true and unprovable, not-G unprovable. Sound and complete: none.
 *   LIAR · liarWorlds() -> the consistent assignments of "this sentence is false" (none)
 *   patch(rows) -> the table with its flipped diagonal added as a new row (padded with 0)   patches(rows, k) -> k + 1 tables
 *   tableOf(rows, cols, seed) -> a deterministic table of 0 and 1 (a list of proofs, as rows)
 */
import { consistent } from './quine.js';
import { flipped } from './diagonal.js';

export function godelWorlds({ complete = false } = {}) {
  const out = [];
  for (const trueG of [true, false]) for (const provG of [true, false]) for (const provNotG of [true, false]) {
    const says = trueG === !provG;
    const sound = (!provG || trueG) && (!provNotG || !trueG);
    const whole = !complete || provG || provNotG;
    if (says && sound && whole) out.push(Object.freeze({ trueG, provG, provNotG }));
  }
  return out;
}

export const LIAR = Object.freeze([Object.freeze({ id: 'L', of: 'L', value: false })]);
export const liarWorlds = () => consistent(LIAR);

export function patch(rows) {
  const w = rows[0].length; const d = flipped(rows);
  if (d.length > w) throw new RangeError('the table is too narrow to patch again');
  return [...rows.map((r) => [...r]), [...d, ...Array(w - d.length).fill(0)]];
}
export function patches(rows, k) { const out = [rows]; for (let i = 0; i < k; i += 1) out.push(patch(out.at(-1))); return out; }

export function tableOf(rows, cols, seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  const bit = () => { a = (Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return (a >>> 13) & 1; };
  return Array.from({ length: rows }, () => Array.from({ length: cols }, bit));
}

/** "G or not-G" under every value of G: true in each row (a tautology, so a theorem of any system with the propositional calculus). */
export const excludedMiddle = () => [true, false].map((g) => g || !g);

/**
 * Arithmoquining a formula of one free variable a (our code table, js/core/geb/godel.js TNT_CODES): its Gödel number g
 * goes in as a numeral (g copies of S before 0). The numeral is far too long to write, so it is described: the result
 * says "g = n" (or its negation) for the formula a=S…0 with n copies of S, and its truth is computed.
 *   arithmoquine(formula) -> { g, says, value }      formula: 'a=S0', '~a=SS0', ...
 */
export function arithmoquine(formula, encode, codes) {
  const m = /^(~?)a=(S*)0$/.exec(formula);
  if (!m) throw new RangeError('a formula a=S…0, perhaps negated');
  const g = encode([...formula], codes); const n = BigInt(m[2].length); const eq = g === n;
  return { g, says: `${m[1] ? 'not ' : ''}${g} = ${n}`, value: m[1] ? !eq : eq };
}

/**
 * Gödel's second theorem in small: every assignment of (Con provable?, G provable?, G true?) that honours what G says,
 * soundness, the fact that the system proves "Con implies G" (the first theorem done inside it), and closure under
 * detachment (a proof of Con and of Con→G gives a proof of G), for a system that is in fact consistent.
 * Every world left has Con unprovable.   secondWorlds() -> [{ provCon, provG, trueG }]
 */
export function secondWorlds() {
  const out = [];
  for (const provCon of [true, false]) for (const provG of [true, false]) for (const trueG of [true, false]) {
    const says = trueG === !provG; const sound = !provG || trueG; const detach = !provCon || provG;
    if (says && sound && detach) out.push(Object.freeze({ provCon, provG, trueG }));
  }
  return out;
}

// ---- deep dives of episode 13 (ep13-d3 and on): serial numbers, the uncle, G, readings ---------------------------------
/**
 * A three-digit code of our own (not the book's table): each symbol is a codon of three digits and a string's number is
 * its codons written one after another, so its decimal digits can be read off. Capitals, braces, comma and hyphen let the
 * abbreviations (PROOF-PAIR, AQ) stand in a shortened formula as words.
 *   CODON · tokens(text) -> symbols (a″ is a, ′, ′) · codeOf(text) -> digit string · group3(digits) -> '320 302 …'
 */
export const CODON = Object.freeze({
  0: 300, S: 301, '=': 302, '+': 303, '·': 304, '(': 305, ')': 306, '<': 307, '>': 308, a: 320, "'": 321,
  '∧': 331, '∨': 332, '⊃': 333, '~': 340, '∃': 341, '∀': 342, ':': 343, '{': 430, '}': 431, ',': 432, '-': 433,
  ...Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((c) => c !== 'S').map((c, i) => [c, 401 + i])),
});
const SYM_OF = new Map(Object.entries(CODON).map(([s, c]) => [c, s]));
export const tokens = (text) => [...String(text).replace(/″/g, "''").replace(/′/g, "'")].filter((c) => !/\s/.test(c));
export function codeOf(text) { return tokens(text).map((s) => { const c = CODON[s]; if (!c) throw new RangeError(`no codon for ${s}`); return String(c); }).join(''); }
export const group3 = (digits) => String(digits).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** The variables of a token list: a followed by its primes; quantified ones are bound. The one free variable, or an error. */
export function freeVariable(syms) {
  const vars = []; for (let i = 0; i < syms.length; i += 1) if (syms[i] === 'a') { let k = 0; while (syms[i + 1 + k] === "'") k += 1; vars.push({ at: i, primes: k, bound: syms[i - 1] === '∃' || syms[i - 1] === '∀' }); i += k; }
  const bound = new Set(vars.filter((v) => v.bound).map((v) => v.primes));
  const free = [...new Set(vars.filter((v) => !bound.has(v.primes)).map((v) => v.primes))];
  if (free.length !== 1) throw new RangeError(`arithmoquining needs exactly one free variable (found ${free.length})`);
  return { primes: free[0], places: vars.filter((v) => v.primes === free[0]).map((v) => v.at) };
}

/**
 * Runs of codons ([[codon, times], ...], times a BigInt), merged, so a number with billions of digits is held exactly.
 * substitute(syms, n): the formula with the numeral for n (n copies of S, then 0) put in for its free variable, as runs of
 * symbols coded. aqOfNumber(n): the same, computed from the number n alone by arithmetic (n mod 1000, n / 1000 ...).
 */
const merge = (runs) => { const out = []; for (const [c, k] of runs) { if (k === 0n) continue; const last = out.at(-1); if (last && last[0] === c) last[1] += k; else out.push([c, k]); } return out; };
export function substitute(syms, n) {
  const { primes, places } = freeVariable(syms); const at = new Set(places); const runs = [];
  for (let i = 0; i < syms.length; i += 1) {
    if (at.has(i)) { runs.push([CODON.S, n], [CODON[0], 1n]); i += primes; } else runs.push([CODON[syms[i]], 1n]);
  }
  return merge(runs);
}
export function aqOfNumber(n) {
  const syms = []; let x = BigInt(n);
  while (x > 0n) { const c = Number(x % 1000n); if (!SYM_OF.has(c)) throw new RangeError(`${c} is no codon`); syms.unshift(SYM_OF.get(c)); x /= 1000n; }
  return substitute(syms, BigInt(n));
}
export const sameRuns = (a, b) => a.length === b.length && a.every(([c, k], i) => b[i][0] === c && b[i][1] === k);
export const runDigits = (runs) => runs.reduce((s, [, k]) => s + 3n * k, 0n);
/** A number held as runs, said briefly: '301 ×320 302 301 300 · 302 301 300'. */
export function sayRuns(runs, { many = 3n } = {}) {
  const parts = []; let plain = [];
  for (const [c, k] of runs) { if (k >= many) { if (plain.length) parts.push(plain.join(' ')); plain = []; parts.push(`${c} ×${group3(String(k))}`); } else for (let j = 0n; j < k; j += 1n) plain.push(String(c)); }
  if (plain.length) parts.push(plain.join(' '));
  return parts.join(' · ');
}

/** Arithmoquining a formula: its number g, the result's number as runs, what the result says (for a=S…0 forms) and the size. */
export function aqFormula(text) {
  const g = BigInt(codeOf(text)); const runs = substitute(tokens(text), g);
  const m = /^(~?)a=(S*)0$/.exec(tokens(text).join('')); let says = null; let value = null;
  if (m) { const k = BigInt(m[2].length); value = m[1] ? g !== k : g === k; says = `${m[1] ? 'not ' : ''}${group3(String(g))} = ${k}`; }
  return { g, runs, says, value, digits: runDigits(runs) };
}

/** A formula never holds its own numeral: the numeral for its number has number + 1 symbols, far more than the formula has. */
export const ownNumeralLength = (text) => BigInt(codeOf(text)) + 1n;

/** The shortened uncle (abbreviations kept as words) and its leading digits, which the full uncle shares. */
export const UNCLE = "~∃a:∃a':<PROOF-PAIR{a,a'}∧AQ{a'',a'}>";
export const UNCLE_HEAD = "~∃a:∃a':<";

/**
 * Reading G in stages, on a finite model: pairs(a, b) says "a proves the formula numbered b"; target is the number the
 * description names. The literal reading (no a, b with pairs(a, b) and b = target), the middle one (no a with
 * pairs(a, target)) and the last (target is no theorem: nothing proves it) agree for every relation. Returns the three.
 */
export function readings(pairs, target, bound) {
  let r1 = true; let r2 = true;
  for (let a = 0; a <= bound; a += 1) { if (pairs(a, target)) r2 = false; for (let b = 0; b <= bound; b += 1) if (pairs(a, b) && b === target) r1 = false; }
  const theorems = new Set(); for (let a = 0; a <= bound; a += 1) for (let b = 0; b <= bound; b += 1) if (pairs(a, b)) theorems.add(b);
  return [r1, r2, !theorems.has(target)];
}

// ---- Chapter XV and its neighbours (ep13-d10 and on): jumping out of the system ------------------------------------
/** The extension ladder TNT, TNT+G, TNT+G+G′ ...: the name of the k-th added sentence and of the k-th system. */
export const ladderName = (k) => (k < 4 ? `G${'′'.repeat(k)}` : `G(${k})`);
export const systemName = (k) => ['TNT', ...Array.from({ length: k }, (_, i) => ladderName(i))].join('+');
/** The Gödel sentence a system's own proof-pair formula yields, held as the system it denies provability in. */
export const sentenceOf = (system) => `G[${system}]`;
export const ladderSentence = (k) => sentenceOf(systemName(k));
export const OMEGA_SYSTEM = 'TNT+Gω';
/** The schema Gω as a bounded test: is s the sentence of TNT+G+…+G(k) for some k no larger than its own length? */
export function isOmegaAxiom(s) { for (let k = 0; k <= s.length; k += 1) if (ladderSentence(k) === s) return true; return false; }

/**
 * A fair theorem press (Lucas's machine) for MIU with the axiom schema M I U^k: even turns stamp the next axiom, odd turns
 * apply the four rules to the oldest theorem not yet worked on; each new string is printed once. pressRun(count) -> strings.
 */
export function pressRun(count) {
  const printed = []; const seen = new Set(); let k = 0; let work = 0; let turn = 0;
  const print = (s) => { if (!seen.has(s)) { seen.add(s); printed.push(s); } };
  while (printed.length < count && turn < 100000) {
    if (turn % 2 === 0) { print(`MI${'U'.repeat(k)}`); k += 1; }
    else if (work < printed.length) { for (const st of succ(printed[work])) print(st); work += 1; }
    turn += 1;
  }
  return printed.slice(0, count);
}
const succ = (s) => { const out = []; if (s.endsWith('I')) out.push(`${s}U`); out.push(`M${s.slice(1)}${s.slice(1)}`); for (let i = s.indexOf('III'); i !== -1; i = s.indexOf('III', i + 1)) out.push(`${s.slice(0, i)}U${s.slice(i + 3)}`); for (let i = s.indexOf('UU'); i !== -1; i = s.indexOf('UU', i + 1)) out.push(s.slice(0, i) + s.slice(i + 2)); return [...new Set(out)].filter((x) => x.length <= 14); };

/**
 * Ordinals below ε0 in Cantor normal form: an ordinal is a list of [exponent, coefficient] terms, exponents (themselves
 * ordinals) strictly decreasing, coefficients positive integers; zero is []. cmpOrd(a, b) -> -1 | 0 | 1. ordName(a) -> 'ω^ω·2+3'.
 */
export const nat = (n) => (n === 0 ? [] : [[[], n]]);
export const ONE = nat(1);
export const wPow = (e, c = 1) => [[e, c]];
export const OMEGA = wPow(ONE);
export const ordSum = (...parts) => parts.flat();
export function cmpOrd(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if (i >= a.length) return -1; if (i >= b.length) return 1;
    const e = cmpOrd(a[i][0], b[i][0]); if (e) return e;
    if (a[i][1] !== b[i][1]) return a[i][1] < b[i][1] ? -1 : 1;
  }
  return 0;
}
export function ordName(a) {
  if (!a.length) return '0';
  return a.map(([e, c]) => {
    if (!e.length) return String(c);
    const base = cmpOrd(e, ONE) === 0 ? 'ω' : `ω^${e.length === 1 && (e[0][1] === 1 || !e[0][0].length) ? ordName(e) : `(${ordName(e)})`}`;
    return c === 1 ? base : `${base}·${c}`;
  }).join('+');
}
/** The tower ω, ω^ω, ω^(ω^ω) ...: tower(1) = ω, tower(n + 1) = ω^tower(n); its limit is ε0, the least ε with ω^ε = ε. */
export const tower = (n) => (n <= 1 ? OMEGA : wPow(tower(n - 1)));
/** An ordinal below ω^(ω·4) with coefficients below 10 read as a whole number by putting ω = 10 (order-preserving there). */
export function atTen(a) { const ev = (e) => (e.length ? e.reduce((s, [x, c]) => s + c * 10 ** (x.length ? ev(x) : 0), 0) : 0); return a.reduce((s, [e, c]) => s + BigInt(c) * 10n ** BigInt(ev(e)), 0n); }

/** Whiteley's sentence W, "Lucas cannot consistently assert W": every (asserts, true) pair that honours what W says, and those Lucas can hold consistently. */
export function whiteleyWorlds() {
  const out = [];
  for (const asserts of [true, false]) for (const value of [true, false]) out.push({ asserts, value, honours: value === !asserts, consistent: value === !asserts && (!asserts || value) });
  return out;
}
/** n people at a table: whom each can see (everyone but themselves). */
export const facesSeen = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j).filter((j) => j !== i));

/** The flat dragon: a curve on the sheet (z = 0); a fold lifts head and tail out of it; a photograph sets every depth to 0. */
export const dragonCurve = (n = 40) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); const a = u * Math.PI * 2.2; return [-2.2 + 4.4 * u, 0.9 * Math.sin(a) * (1 - 0.3 * u), 0]; });
export const foldLift = (pts, u) => pts.map(([x, y], i) => [x, y, u * 0.9 * Math.max(0, Math.sin(Math.PI * ((i / (pts.length - 1)) * 2 - 0.3)))]);
export const photograph = (pts) => pts.map(([x, y]) => [x, y, 0]);
export const depthOf = (pts) => Math.max(...pts.map((p) => Math.abs(p[2])));

// ---- Chapter XV, the patch: the dam, the stencil and the tree ----------------------------------------------------
/** MIU+MU proof-pairs: a derivation's number is its lines' numbers written one after another (a line starts at each 3). */
const DIGIT = { M: '3', I: '1', U: '0' };
export const miuNum = (s) => [...s].map((c) => DIGIT[c]).join('');
export const proofNum = (lines) => lines.map(miuNum).join('');
export function checkPair(m, n, axioms) {
  const lines = String(m).split(/(?=3)/).map((d) => d.replace(/3/, 'M').replace(/1/g, 'I').replace(/0/g, 'U'));
  if (!axioms.includes(lines[0])) return false;
  for (let i = 1; i < lines.length; i += 1) if (!succ(lines[i - 1]).includes(lines[i])) return false;
  return miuNum(lines.at(-1)) === String(n);
}
export const isMiuPair = (m, n) => checkPair(m, n, ['MI']);
export const isMiuMuPair = (m, n) => checkPair(m, n, ['MI', 'MU']);
/** Derivations in MIU+MU starting from the new axiom MU, by rules 2 and 4 only (the only ones that apply): count of them. */
export function muDerivations(count) {
  const out = []; const q = [['MU']];
  while (out.length < count && q.length) { const d = q.shift(); out.push(d); for (const s of succ(d.at(-1))) if (s !== d.at(-1)) q.push([...d, s]); }
  return out;
}
/** The tree of Figure 75: nodes at depth n are the 2^n choices of sentence or negation; left path G, G′, G″ … */
export const treeLevel = (n) => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, d) => ((i >> (n - 1 - d)) & 1 ? `~${ladderName(d)}` : ladderName(d))));
/** Rows of a table with every subset of the extra rows added: is the flipped diagonal outside each? (toy extensions). */
export const outside = (rows) => { const d = flipped(rows); return rows.every((r) => r.slice(0, d.length).some((x, i) => x !== d[i])); };

// ---- Chapter XV: the mould, the tray and the mill -------------------------------------------------------------------
/** A schema instance and its number in a two-symbol code (G -> 7, ′ -> 1): N(0) = 7 and N(n + 1) = 10·N(n) + 1. */
export const instanceText = (n) => `G${'′'.repeat(n)}`;
export const instanceNumber = (n) => BigInt(`7${'1'.repeat(n)}`);
/** Cantor's diagonal of digit rows: each diagonal digit goes one up, 8 and 9 become 1 (no 0s or 9s are made). */
export const bump = (d) => (d >= 8 ? 1 : d + 1);
export const diagonalDigits = (rows) => rows.map((r, i) => bump(r[i]));
export const differsFromAll = (rows, d) => rows.every((r, i) => r[i] !== d[i]);
/** The three conditions (express, represent, recognise by rule) over all 8 settings, each with what goes wrong. */
export function millTable() {
  const out = [];
  for (const express of [true, false]) for (const represent of [true, false]) for (const recognise of [true, false]) {
    const fault = !express ? 'too weak to state it' : !represent ? 'misses a computable truth' : !recognise ? 'not a formal system' : null;
    out.push({ express, represent, recognise, incomplete: express && represent && recognise, fault });
  }
  return out;
}

// ---- Chapter XIV, M and N: which arithmetic, and a Diophantine G -----------------------------------------------------
/** Numbers a + b·w with a supernatural w (polynomials in w, compared by leading coefficient): sums and products. */
export const sAdd = (p, q) => [p[0] + q[0], p[1] + q[1], (p[2] ?? 0) + (q[2] ?? 0)];
export const sMul = (p, q) => [p[0] * q[0], p[0] * q[1] + p[1] * q[0], p[0] * (q[2] ?? 0) + p[1] * q[1] + (p[2] ?? 0) * q[0]];
export const sEq = (p, q) => p[0] === q[0] && p[1] === q[1] && (p[2] ?? 0) === (q[2] ?? 0);
export const sSucc = (p) => sAdd(p, [1, 0, 0]);
/** All integer solutions of a·x + b·y = c in a window of t (by the extended Euclid algorithm), or [] if gcd does not divide c. */
export function linearSolutions(a, b, c, ts) {
  const eg = (x, y) => (y === 0 ? [x, 1, 0] : (() => { const [g, s, t] = eg(y, x % y); return [g, t, s - Math.floor(x / y) * t]; })());
  const [g, s, t] = eg(a, b); if (c % g) return [];
  return ts.map((k) => [s * (c / g) + (b / g) * k, t * (c / g) - (a / g) * k]);
}
export function boxSolutions(f, r) { const out = []; for (let x = -r; x <= r; x += 1) for (let y = -r; y <= r; y += 1) if (f(x, y) === 0) out.push([x, y]); return out; }
/** Cubes: a³ + b³ = c³ with 0 < a ≤ b, c ≤ limit (none, as Euler and Fermat knew). */
export function cubeSolutions(limit) { const cubes = new Map(); for (let c = 1; c <= limit; c += 1) cubes.set(c ** 3, c); const out = []; for (let a = 1; a <= limit; a += 1) for (let b = a; b <= limit; b += 1) { const c = cubes.get(a ** 3 + b ** 3); if (c) out.push([a, b, c]); } return out; }

// ---- Chapter XX, H and I: the theorem as a mirror ---------------------------------------------------------------------
/** A picture that contains itself at scale s: the sizes of the nested copies (never 0, so the nesting never closes). */
export const nested = (s, depth) => Array.from({ length: depth }, (_, k) => s ** (k + 1));
/** The three cases of the chapter's self argument and how each ends. */
export const SELF_CASES = Object.freeze([
  Object.freeze({ consistent: true, fidelity: 'low', ends: 'incomplete', why: 'below the critical point by assumption' }),
  Object.freeze({ consistent: true, fidelity: 'high', ends: 'incomplete', why: 'past the point, a Gödel-like loop applies' }),
  Object.freeze({ consistent: false, fidelity: 'any', ends: 'incomplete', why: 'contradictions it cannot understand' }),
]);
/** A machine of capacity c (cells) that would list itself needs 3 cells a state: 3c > c; a machine of 3c can list it. */
export const selfListFits = (c) => 3 * c <= c;
export const otherListFits = (c, by) => 3 * c <= by;
/** Mixing a thermometer into water: the reading, and the correction that recovers the water's own temperature. */
export const mixReading = ({ mw, tw, mt, tt, cw = 4.18, ct = 0.8 }) => (mw * cw * tw + mt * ct * tt) / (mw * cw + mt * ct);
export const correctReading = ({ mw, mt, tt, cw = 4.18, ct = 0.8 }, r) => (r * (mw * cw + mt * ct) - mt * ct * tt) / (mw * cw);
