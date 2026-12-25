/**
 * Chapter XVII of GEB in small, computed (pure; for the deep dives of the cinema's episode 15, "Church, Turing and
 * halting", js/cinema/episodes/ep15-d3.js and later). Every number a dive shows about form, theorems, versions of the
 * thesis, the liar and level-crossing errors comes from here; tests/cinema-ep15.test.mjs and the dives' PROOFS check it.
 *
 *   formCheck(s) -> { ok, looks }       a test of TNT well-formedness that always ends: one pass, one look per symbol
 *   FRAGMENT · fragment(depth) -> [[theorems of depth 0], [depth 1], ...]   a toy fragment of arithmetic, listed level by level
 *   searchFor(target, depth) -> { found, depth?, listed }   the open-ended search for a theorem, cut off at a depth
 *   aboutTwo(levels) -> per level, how many theorems so far say something equal to 2 (the tablet's links)
 *   cube(depth) -> 12 edges in 3D · flat(edges) -> the same edges projected onto the picture plane
 *   VERSIONS · crabVerdict(version, { beautyIsBrain }) -> 'forbidden' | 'allowed' | 'undecided'
 *   checkFantasy(lines) -> [faults]     a derivation in the propositional calculus of the book, checked line by line
 *   EXPLOSION                           the derivation of <<P∧~P>⊃Q>
 *   beliefStore(beliefs, rules, asks) -> the sentences a store derives by detachment alone
 *   press(program) -> { printed, faults }  a faultless printer: prints exactly what it is told, contradictions included
 */
import { parse as tntParse, symbols, value as tntValue, parseTerm } from './tnt.js';
import { parse as pcParse, show as pcShow, isTautology } from './logic.js';

/** Well-formedness of a TNT string: the parser reads each symbol once, left to right, and stops with yes or no. */
export function formCheck(s) {
  const looks = symbols(s);
  try { tntParse(s); return { ok: true, looks }; } catch { return { ok: false, looks }; }
}

// ---- a toy fragment of arithmetic -------------------------------------------------------------------------------
/** Its axiom and three rules: 0=0; from x=y, Sx=Sy; from x=y, (x+0)=y; from (x+y)=z, (x+Sy)=Sz. */
export const FRAGMENT = Object.freeze({ axiom: '0=0', rules: Object.freeze(['successor', 'add zero', 'add one']) });

function split(eq) { const i = eq.lastIndexOf('='); return [eq.slice(0, i), eq.slice(i + 1)]; }
/** The top-level parts of a term (x+y), or null. */
function sumParts(t) {
  if (!t.startsWith('(') || !t.endsWith(')')) return null;
  let d = 0;
  for (let i = 1; i < t.length - 1; i += 1) {
    const c = t[i]; if (c === '(') d += 1; else if (c === ')') d -= 1; else if (c === '+' && d === 0) return [t.slice(1, i), t.slice(i + 1, -1)];
  }
  return null;
}
function next(eq) {
  const [x, y] = split(eq); const out = [`S${x}=S${y}`, `(${x}+0)=${y}`];
  const p = sumParts(x); if (p) out.push(`(${p[0]}+S${p[1]})=S${y}`);
  return out;
}

/** The theorems of the fragment by the depth of their derivation (each listed once, at its least depth). */
export function fragment(depth) {
  const seen = new Set([FRAGMENT.axiom]); const levels = [[FRAGMENT.axiom]];
  for (let d = 1; d <= depth; d += 1) {
    const lvl = [];
    for (const t of levels[d - 1]) for (const u of next(t)) if (!seen.has(u)) { seen.add(u); lvl.push(u); }
    levels.push(lvl);
  }
  return levels;
}
export const listedBy = (levels, d) => levels.slice(0, d + 1).reduce((s, l) => s + l.length, 0);

/** The search a lamp makes through the fragment for a target string, level by level, cut off at a depth. */
export function searchFor(target, depth) {
  const levels = fragment(depth);
  for (let d = 0; d <= depth; d += 1) if (levels[d].includes(target)) return { found: true, depth: d, listed: listedBy(levels, d) };
  return { found: false, listed: listedBy(levels, depth) };
}
/** Is a closed equation of the fragment true? (both sides have the same value) */
export const isTrue = (eq) => { const [a, b] = split(eq); return tntValue(parseTerm(a)) === tntValue(parseTerm(b)); };
/** Per level, how many theorems listed so far say that something equals 2: the links a string about 2 gathers. */
export const aboutTwo = (levels) => levels.map((_, d) => levels.slice(0, d + 1).flat().filter((t) => tntValue(parseTerm(split(t)[1])) === 2).length);

// ---- a flat picture of a solid ----------------------------------------------------------------------------------
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
/** The twelve edges of a cube (half side 1) seen at a slant, with its depth stretched by `depth` (1 = a true cube). */
export function cube(depth = 1, { yaw = 0.62, pitch = 0.38 } = {}) {
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw); const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch); const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    return [x1, y2, z2];
  };
  // stretch along the viewing direction only: the picture stays the same, the solid does not
  const P = (x, y, z) => { const p = rot([x, y, z]); return [p[0], p[1], p[2] * depth]; };
  const v = [...CORNERS.map(([x, y]) => P(x, y, -1)), ...CORNERS.map(([x, y]) => P(x, y, 1))];
  const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  return E.map(([a, b]) => [v[a], v[b]]);
}
/** What reaches the eye: each edge flattened onto the picture plane (depth dropped). */
export const flat = (edges) => edges.map(([a, b]) => [[a[0], a[1], 0], [b[0], b[1], 0]]);

// ---- the versions of the thesis and the Magnificrab -------------------------------------------------------------
/**
 * What each version claims can be done by a program (the book's own sorting of them against the Crab). covers: the
 * processes the version says a computer can match; 'communicable' only, all 'brain' processes, all 'mental' ones, or
 * 'few' (the soulists: not the interesting ones). wavers: the book says intermediate versions leave room to waffle.
 */
export const VERSIONS = Object.freeze([
  Object.freeze({ id: 'public', name: 'public processes', covers: 'communicable' }),
  Object.freeze({ id: 'isomorphism', name: 'isomorphism', covers: 'communicable', wavers: true }),
  Object.freeze({ id: 'reductionist', name: 'reductionist', covers: 'brain' }),
  Object.freeze({ id: 'ai', name: 'AI version', covers: 'mental' }),
  Object.freeze({ id: 'soulists', name: 'soulists', covers: 'few' }),
  Object.freeze({ id: 'roszak', name: 'Roszak', covers: 'few' }),
]);
/**
 * Can a believer in this version believe the Crab, whose gift is to tell TNT's theorems (or truths) from the rest? Church's
 * Theorem (and Tarski's) say no program can. So the Crab is forbidden exactly when the version says a program can match
 * the Crab's gift: a brain process ('brain' covers it if the gift is one, 'mental' covers it in any case). A version that
 * claims only communicable processes allows it (the gift need not be teachable); one that claims few allows it.
 */
export function crabVerdict(v, { beautyIsBrain = true } = {}) {
  const matched = v.covers === 'mental' || (v.covers === 'brain' && beautyIsBrain);
  if (matched) return 'forbidden';
  return v.wavers ? 'undecided' : 'allowed';
}

// ---- propositional calculus: <<P∧~P>⊃Q> and a store that does not explode ---------------------------------------
const same = (x, y) => pcShow(x) === pcShow(y);
const N = (x) => ({ op: 'not', a: x });
/**
 * A derivation of the book's propositional calculus: lines { f, by, from?, depth } where by is premise (opens a fantasy),
 * separation, carry, double-tilde, contrapositive, detachment, or fantasy (closes the innermost fantasy into premise ⊃ last).
 * Returns the faults (empty when every line follows).
 */
export function checkFantasy(lines) {
  const faults = []; const stack = [[]];
  const avail = () => stack.flat();
  lines.forEach((l, k) => {
    const n = k + 1; let f;
    try { f = pcParse(l.f); } catch (e) { faults.push(`line ${n}: ${e.message}`); return; }
    const src = (l.from ?? []).map((i) => lines[i - 1] && pcParse(lines[i - 1].f));
    const inScope = (l.from ?? []).every((i) => stack.at(-1).includes(i) || (l.by === 'carry' && avail().includes(i)));
    const ok = (() => {
      switch (l.by) {
        case 'premise': stack.push([]); return true;
        case 'separation': return inScope && src[0]?.op === 'and' && (same(src[0].a, f) || same(src[0].b, f));
        case 'carry': return src.length === 1 && stack.length > 1 && !stack.at(-1).includes(l.from[0]) && avail().includes(l.from[0]) && same(src[0], f);
        case 'double-tilde': return inScope && (same(N(N(src[0])), f) || (src[0]?.op === 'not' && src[0].a.op === 'not' && same(src[0].a.a, f)));
        case 'contrapositive': return inScope && src[0]?.op === 'imp' && f.op === 'imp' && ((same(f.a, N(src[0].b)) && same(f.b, N(src[0].a))) || (src[0].a.op === 'not' && src[0].b.op === 'not' && same(f.a, src[0].b.a) && same(f.b, src[0].a.a)));
        case 'detachment': return inScope && src.length === 2 && src.some((x, i) => x.op === 'imp' && same(x.a, src[1 - i]) && same(x.b, f));
        case 'fantasy': {
          if (stack.length < 2) return false;
          const inner = stack.pop(); const first = lines[inner[0] - 1]; const last = lines[inner.at(-1) - 1];
          return first.by === 'premise' && f.op === 'imp' && same(f.a, pcParse(first.f)) && same(f.b, pcParse(last.f));
        }
        default: return false;
      }
    })();
    if (!ok) faults.push(`line ${n} (${l.by}) does not follow`);
    stack.at(-1).push(n);
  });
  if (stack.length !== 1) faults.push('a fantasy is left open');
  return faults;
}
/** <<P∧~P>⊃Q>: from a contradiction, any Q at all (the derivation in the style of Chapter VII). */
export const EXPLOSION = Object.freeze([
  { f: 'P∧~P', by: 'premise' },
  { f: 'P', by: 'separation', from: [1] },
  { f: '~P', by: 'separation', from: [1] },
  { f: '~Q', by: 'premise' },
  { f: 'P', by: 'carry', from: [2] },
  { f: '~~P', by: 'double-tilde', from: [5] },
  { f: '~Q⊃~~P', by: 'fantasy' },
  { f: '~P⊃Q', by: 'contrapositive', from: [7] },
  { f: 'Q', by: 'detachment', from: [3, 8] },
  { f: '(P∧~P)⊃Q', by: 'fantasy' },
].map(Object.freeze));
export const explosionHolds = () => checkFantasy(EXPLOSION).length === 0 && isTautology('(P∧~P)→Q');

/** A belief store that only detaches: it holds sentences and if-then rules, and adds a sentence when a rule fires. */
export function beliefStore(beliefs, rules, asks) {
  const held = new Set(beliefs); let grew = true;
  while (grew) { grew = false; for (const [a, b] of rules) if (held.has(a) && !held.has(b)) { held.add(b); grew = true; } }
  return asks.filter((q) => held.has(q));
}

/** A faultless printer: each instruction prints its sentence; a fault is a printed line that differs from its order. */
export function press(program) {
  const printed = program.map((p) => p.print);
  return { printed, faults: printed.filter((s, i) => s !== program[i].print).length };
}

// ---- dive 5: ants below, soup above -------------------------------------------------------------------------------
/** Long multiplication with every step named: one-digit products (with their places), then the column sum. */
export function multiplySteps(a, b) {
  const A = String(a); const B = String(b); const steps = [];
  for (let i = B.length - 1; i >= 0; i -= 1) for (let j = A.length - 1; j >= 0; j -= 1) {
    const place = (B.length - 1 - i) + (A.length - 1 - j);
    steps.push({ text: `${B[i]} × ${A[j]} = ${+B[i] * +A[j]}${place ? ` (×10${place > 1 ? `^${place}` : ''})` : ''}`, value: +B[i] * +A[j] * 10 ** place });
  }
  const total = steps.reduce((s, x) => s + x.value, 0);
  return { steps, total };
}

/** A seeded shuffle (no Math.random): a fixed hash of the seed. */
function hash(i, seed) { let x = Math.imul((i + 1) ^ Math.imul(seed + 3, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
/**
 * Letters in a bowl, moved by one local rule: swap two neighbours. Unguided, the pair to swap is picked by the seed alone;
 * guided (organised input), the same swap is made only where it brings a letter nearer its place in the word. After the
 * given number of swaps: does the row read the word?
 */
export function soup(word, { seed = 1, swaps = 400, guided = false } = {}) {
  const target = [...word]; const order = target.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) { const j = Math.floor(hash(i, seed) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let row = order.map((k) => target[k]); let pos = [...order];
  for (let s = 0; s < swaps; s += 1) {
    const i = Math.floor(hash(s + 1000, seed) * (row.length - 1));
    if (!guided || pos[i] > pos[i + 1]) { [row[i], row[i + 1]] = [row[i + 1], row[i]]; [pos[i], pos[i + 1]] = [pos[i + 1], pos[i]]; }
  }
  return { row: row.join(''), reads: row.join('') === word };
}

/** The logistic map x -> 4x(1 - x) from two starts: how far apart after each step. */
export function divergence(x0, eps, steps) {
  let x = x0; let y = x0 + eps; const gaps = [Math.abs(eps)];
  for (let n = 0; n < steps; n += 1) { x = 4 * x * (1 - x); y = 4 * y * (1 - y); gaps.push(Math.abs(x - y)); }
  return gaps;
}

/** A toy map of everyday links (the chapter's chain from a light bulb to a dog), each thing with its domain. */
export const WORLD = Object.freeze({
  nodes: Object.freeze({ 'light bulb': 'lighting', 'garbage bag': 'household', pills: 'medicine', dog: 'pets', broom: 'household', 7: 'numbers', prime: 'numbers', 'two factors': 'numbers' }),
  links: Object.freeze([['light bulb', 'garbage bag'], ['garbage bag', 'pills'], ['pills', 'dog'], ['pills', 'broom'], [7, 'prime'], ['prime', 'two factors']]),
});
/** Everything reachable from a start in the toy map, with the domains it touches. */
export function reach(start) {
  const seen = new Set([String(start)]); const q = [String(start)];
  while (q.length) { const a = q.shift(); for (const [x, y] of WORLD.links) for (const [u, v] of [[String(x), String(y)], [String(y), String(x)]]) if (u === a && !seen.has(v)) { seen.add(v); q.push(v); } }
  return { things: [...seen], domains: [...new Set([...seen].map((t) => WORLD.nodes[t]))] };
}

// ---- dive 6: looms, hourglasses and two instruments --------------------------------------------------------------
/** Four questions about a number, each answered by two different methods (a loop of trials, and a table built first). */
export const PREDICATES = Object.freeze(['prime', 'even', 'square', 'power of 2']);
export function byTrial(pred, n) {
  if (pred === 'prime') { if (n < 2) return 0; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return 0; return 1; }
  if (pred === 'even') return n % 2 === 0 ? 1 : 0;
  if (pred === 'square') { for (let r = 0; r * r <= n; r += 1) if (r * r === n) return 1; return 0; }
  let m = n; while (m > 1 && m % 2 === 0) m /= 2; return m === 1 ? 1 : 0;
}
export function byTable(pred, top) {
  const t = new Array(top + 1).fill(0);
  if (pred === 'prime') { for (let i = 2; i <= top; i += 1) t[i] = 1; for (let i = 2; i * i <= top; i += 1) if (t[i]) for (let j = i * i; j <= top; j += i) t[j] = 0; }
  if (pred === 'even') for (let i = 0; i <= top; i += 2) t[i] = 1;
  if (pred === 'square') for (let r = 0; r * r <= top; r += 1) t[r * r] = 1;
  if (pred === 'power of 2') for (let p = 1; p <= top; p *= 2) t[p] = 1;
  return t;
}

/** One-digit products: the schoolbook takes n·n for two n-digit numbers; Karatsuba's splitting takes three halves each time. */
export const schoolSteps = (n) => n * n;
export const karatsubaSteps = (n) => (n <= 1 ? 1 : 3 * karatsubaSteps(Math.ceil(n / 2)));

/** The ladder of versions (weak to strong), each with what it claims a program can match. */
export const LADDER = Object.freeze([
  Object.freeze({ name: 'public processes', claims: Object.freeze(['answers of taught methods']) }),
  Object.freeze({ name: 'tautological', claims: Object.freeze(['answers of taught methods', 'mathematics as looped operations']) }),
  Object.freeze({ name: 'standard', claims: Object.freeze(['answers of taught methods', 'mathematics as looped operations', 'answers of any sure method']) }),
  Object.freeze({ name: 'isomorphism', claims: Object.freeze(['answers of taught methods', 'mathematics as looped operations', 'answers of any sure method', 'its steps']) }),
  Object.freeze({ name: 'reductionist', claims: Object.freeze(['answers of taught methods', 'mathematics as looped operations', 'answers of any sure method', 'its steps', 'every cell', 'every brain process']) }),
  Object.freeze({ name: 'AI version', claims: Object.freeze(['answers of taught methods', 'mathematics as looped operations', 'answers of any sure method', 'its steps', 'every cell', 'every brain process', 'every mental process']) }),
]);

/**
 * The series a calculator (or a savant) runs for a natural logarithm: ln x = 2·(y + y³/3 + y⁵/5 + ...), y = (x−1)/(x+1),
 * until a term drops below 1e-12. Played on two devices with different insides: one keeps decimal digits (BigInt, 30
 * places), the other binary words (64-bit floats). The score is the list of steps, each value rounded to 10 places.
 */
export function logScore(x, device) {
  const R = (v) => v.toFixed(10);
  if (device === 'binary') {
    const y = (x - 1) / (x + 1); const y2 = y * y; let p = y; let sum = 0; const steps = [`y = ${R(y)}`, `y² = ${R(y2)}`];
    for (let k = 0; ; k += 1) { const term = p / (2 * k + 1); if (Math.abs(term) < 1e-12) break; sum += term; steps.push(`term ${2 * k + 1}: ${R(term)}`); p *= y2; }
    steps.push(`ln ${x} = ${R(2 * sum)}`); return { steps, value: 2 * sum };
  }
  const S = 10n ** 30n; const big = (v) => BigInt(Math.round(v * 1e6)) * (S / 1000000n);
  const X = big(x); const y = ((X - S) * S) / (X + S); const y2 = (y * y) / S; let p = y; let sum = 0n;
  const dec = (v) => { const neg = v < 0n; const a = neg ? -v : v; const r = (a + 5n * 10n ** 19n) / 10n ** 20n; const s = r.toString().padStart(11, '0'); return `${neg ? '-' : ''}${s.slice(0, -10)}.${s.slice(-10)}`; };
  const steps = [`y = ${dec(y)}`, `y² = ${dec(y2)}`];
  for (let k = 0n; ; k += 1n) { const term = p / (2n * k + 1n); if ((term < 0n ? -term : term) < S / 10n ** 12n) break; sum += term; steps.push(`term ${2n * k + 1n}: ${dec(term)}`); p = (p * y2) / S; }
  steps.push(`ln ${x} = ${dec(2n * sum)}`); return { steps, value: Number(2n * sum) / 1e30 };
}

// ---- dive 7: intuition and the goddess of numbers -------------------------------------------------------------------
/**
 * The flood of valid conclusions from one premise R ("you were reading"): at each depth every conclusion so far is weakened
 * by "or" with one of three other sentences (E: you have eyes, O: one eye at least, T: then) and doubly negated. All follow
 * from R; nearly none is worth saying. Returns the distinct conclusions by depth.
 */
export function flood(depth, atoms = ['E', 'O', 'T']) {
  const seen = new Set(['R']); const levels = [['R']];
  for (let d = 1; d <= depth; d += 1) {
    const lvl = [];
    for (const f of levels[d - 1]) for (const g of [...atoms.map((a) => `(${f})∨${a}`), `~~(${f})`]) if (!seen.has(g)) { seen.add(g); lvl.push(g); }
    levels.push(lvl);
  }
  return levels;
}

/** A fallible compass for primality: odd, and not divisible by 3, 5 or 7 (or one of 2, 3, 5, 7 itself). */
export const compass = (n) => n === 2 || n === 3 || n === 5 || n === 7 || (n > 1 && n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0 && n % 7 !== 0);

/** Ramanujan's nested radical √(1 + n√(1 + (n+1)√(1 + ...))), cut off after `depth` roots; it tends to n + 1. */
export function nestedRadical(n, depth = 60) { let v = 1; for (let k = n + depth; k >= n; k -= 1) v = Math.sqrt(1 + k * v); return v; }
/** The first digit (after the point, counting from 1) at which two numbers differ in their decimal expansions, or 0. */
export function firstDifferentDigit(a, b, places = 14) { const A = a.toFixed(places); const B = b.toFixed(places); for (let i = 0; i < A.length; i += 1) if (A[i] !== B[i]) return i - A.indexOf('.'); return 0; }

/** The street puzzle: house x in a street of n houses whose lower numbers sum to the numbers above it. */
export function houses(limit) { const out = []; for (let n = 1; n <= limit; n += 1) { const s = (n * (n + 1)) / 2; const x = Math.round(Math.sqrt(s)); if (x * x === s) out.push([x, n]); } return out; }
/** The convergents p/q of the continued fraction of √2 = 1 + 1/(2 + 1/(2 + ...)): 1/1, 3/2, 7/5, 17/12, ... */
export function sqrt2Convergents(k) { const out = [[1, 1]]; for (let i = 1; i < k; i += 1) { const [p, q] = out[i - 1]; out.push([p + 2 * q, p + q]); } return out; }
/** The street solutions from the convergents: house x = p·q, street n = p² when 2q² = p² + 1, else 2q² (taking consecutive pairs). */
export const housesFromFraction = (k) => sqrt2Convergents(k).slice(1).map(([p, q]) => { const x = p * q; const n = Math.min(p * p, 2 * q * q); return [x, n]; });

// ---- dive 8: Church's and Tarski's proofs ---------------------------------------------------------------------------
/**
 * Church's argument as constraints on what TNT proves about G (G says "G is not a theorem"). With theoremhood represented:
 * Thm(G) gives Thm(~G), and not Thm(G) gives Thm(G). Consistency forbids Thm(G) and Thm(~G) together. Returns the
 * assignments of (Thm(G), Thm(~G)) that survive: none with the assumption; without it, G undecidable is one of them.
 */
export function churchWorlds({ represented = true } = {}) {
  const out = [];
  for (const g of [true, false]) for (const ng of [true, false]) {
    const ifThm = !represented || !g || ng;
    const ifNot = !represented || g;
    const consistent = !(g && ng);
    if (ifThm && ifNot && consistent) out.push(Object.freeze({ g, ng }));
  }
  return out;
}
export const gWithoutRepresentation = () => churchWorlds({ represented: false }).some((w) => !w.g && !w.ng);

/** A search that halts only when it finds a whole square root of n: a partial function (it may run forever). */
export function rootSearch(n, cap = 1000) { for (let r = 0; r <= cap; r += 1) if (r * r === n) return { halts: true, steps: r + 1, root: r }; return { halts: false, steps: cap + 1 }; }

// A toy Gödel coding: every symbol a three-digit code; a numeral is written as its digits in brackets.
const SYMBOLS = ['a', 'b', '~', '∃', ':', '<', '∧', '>', '=', '(', ')', '+', '·', 'S', '0', 'T', 'Q', '[', ']', '1', '2', '3', '4', '5', '6', '7', '8', '9', '{', '}', ','];
const CODE = Object.fromEntries(SYMBOLS.map((c, i) => [c, String(101 + i * 7)]));
/** The toy Gödel number of a string (as BigInt). */
export const tcode = (s) => BigInt([...s].map((c) => { const k = CODE[c]; if (!k) throw new RangeError(`no code for ${c}`); return k; }).join(''));
/** Arithmoquining a formula: its free a replaced by the numeral of its own number. */
export const arithmoquine = (f) => f.replaceAll('a', `[${tcode(f)}]`);
/** The same done to numbers alone: read the digits in threes, and put the code of [n] wherever the code of a stands. */
export function AQ(n) {
  const s = String(n); const num = [...`[${s}]`].map((c) => CODE[c]).join(''); let out = '';
  for (let i = 0; i < s.length; i += 3) { const g = s.slice(i, i + 3); out += g === CODE.a ? num : g; }
  return BigInt(out);
}
/** The uncle in our shorthand (T for TRUE, Q for ARITHMOQUINE): no b is both true and the arithmoquine of a. */
export const UNCLE = '~∃b:<T{b}∧Q{a,b}>';
/** Tarski's T, read at the top level, against each truth value: does what it says agree with the value? */
export const tarskiWorlds = () => [true, false].filter((v) => v === !v);
