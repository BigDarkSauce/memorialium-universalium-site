/**
 * The computed core of the Zen deep dives hosted on episode 12 (A Mu Offering and the Zen half of Chapter IX; plans s3.dv7
 * to s3.dv10 in docs/rebuild/geb-study/coverage/s3.json). Pure: no DOM, no clock, no Math.random.
 *
 *   dream    complement (A-T, C-G), LOOP and cycleFrom (DNA -> RNA -> protein -> DNA)
 *   question QUESTIONS (yes / no / unask, each computed), classify
 *   orchard  orchardTrees(R), hiddenFrom(trees, eye): from a lattice mound the trees fall into avenues
 *   reduce   ioTest (the I-count test of the MIU-system), bySearch (a bounded search), REDUCE_STRINGS
 *   code     codon(i) / indexOf(triple), fold(triple), translate(messenger), backTranslate(folds), cordPath, readCord
 *   cradle   CRADLE (5 holds, 3 moves and the law of two knots), cradleClosure(depth), knots(s)
 *   signet   SIGNET (the three-column correspondence: present, open or none)
 *   fork     response(stringHz, forkHz), sounding(strings, forkHz)
 *   levels   levelOf(sentence) (a sentence mentioning a quoted sentence of level k is of level k + 1)
 *   words    THINGS (30 things, five two-way words), classesUnder(words)
 *   lamps    sconceRow(n), darkFeet(lamps)
 *   tiles    birdTiles(rows, cols), mirrorOf
 *   dew      images(drops, bounces), groupings(n), VERBUM, atnCalls(fan, depth)
 *   gate     miuStrings(depth), oneEye(s)
 */
import { successors, layers, countI } from './miu.js';

// ---- the dream: base pairs and the loop -----------------------------------------------------------------------------------
export const PAIR = Object.freeze({ A: 'T', T: 'A', C: 'G', G: 'C' });
export const complement = (s) => [...s].map((b) => { if (!PAIR[b]) throw new RangeError(`no base ${b}`); return PAIR[b]; }).join('');
export const LOOP = Object.freeze({
  DNA: Object.freeze([{ to: 'RNA', by: 'transcribed' }]),
  RNA: Object.freeze([{ to: 'protein', by: 'translated' }]),
  protein: Object.freeze([{ to: 'DNA', by: 'copies, cuts, repairs' }]),
});
/** The first cycle back to start found by a depth-first search, as a list of nodes, or null. */
export function cycleFrom(graph, start) {
  const path = [start]; const on = new Set([start]);
  function go(n) {
    for (const { to } of graph[n] ?? []) {
      if (to === start) return [...path, start];
      if (on.has(to)) continue;
      path.push(to); on.add(to); const r = go(to); if (r) return r; path.pop(); on.delete(to);
    }
    return null;
  }
  return go(start);
}

// ---- the question: answer, or unask --------------------------------------------------------------------------------------
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
const derivable = (s) => /^M[IU]*$/.test(s) && countI(s) % 3 !== 0;
const Q = (q, ask, presupposes = null) => Object.freeze({ q, ask, presupposes });
/** Twenty questions: each is answered by computation, or its presupposition is computed false and it is unasked. */
export const QUESTIONS = Object.freeze([
  Q('Is 7 prime?', () => isPrime(7)),
  Q('Is 91 prime?', () => isPrime(91)),
  Q('Is MU a theorem of MIU?', () => derivable('MU')),
  Q('Is MIU a theorem of MIU?', () => derivable('MIU')),
  Q('Does A pair with T?', () => PAIR.A === 'T'),
  Q('Does C pair with A?', () => PAIR.C === 'A'),
  Q('Is MUIIU a theorem?', () => derivable('MUIIU')),
  Q('Is 2 to the 10th 1024?', () => 2 ** 10 === 1024),
  Q('Is MUUII a theorem?', () => derivable('MUUII')),
  Q('Is 1001 divisible by 7?', () => 1001 % 7 === 0),
  Q('Which prime lies between 24 and 28?', () => false, () => [25, 26, 27].some(isPrime)),
  Q('Which even prime exceeds 2?', () => false, () => Array.from({ length: 98 }, (_, k) => k + 3).some((n) => n % 2 === 0 && isPrime(n))),
  Q('Is the largest prime odd?', () => false, () => false), // there is no largest prime (Euclid): presupposition false
  Q('Which rule of MIU removes an M?', () => false, () => ['MI', 'MII', 'MIU', 'MUI'].some((s) => successors(s).some((m) => !m.result.startsWith('M')))),
  Q('Is the last digit of 1/3 a 3?', () => false, () => false), // 0.333... has no last digit
  Q('Is MIIII a theorem?', () => derivable('MIIII')),
  Q('Is MIII a theorem?', () => derivable('MIII')),
  Q('Is 9 a square?', () => Number.isInteger(Math.sqrt(9))),
  Q('Which step of MIU reaches MU?', () => false, () => layers('MI', 7).flat().includes('MU')),
  Q('Does G pair with C?', () => PAIR.G === 'C'),
]);
export function classify(x) {
  if (x.presupposes && !x.presupposes()) return 'unask';
  return x.ask() ? 'yes' : 'no';
}

// ---- the orchard: trees on a lattice, seen from a mound or from the road --------------------------------------------------
export function orchardTrees(R) {
  const out = []; for (let i = -R; i <= R; i += 1) for (let j = 1; j <= R; j += 1) out.push([i, j]); return out;
}
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
/** Trees hidden from an eye: a nearer tree stands on the same sight line (exact for lattice eyes, tolerance 1e-9). */
export function hiddenFrom(trees, eye) {
  const rel = trees.map(([x, y]) => [x - eye[0], y - eye[1]]);
  return trees.filter((_, k) => rel.some((q, m) => m !== k && Math.abs(cross(q, rel[k])) < 1e-9 && q[0] * rel[k][0] + q[1] * rel[k][1] > 0 && Math.hypot(...q) < Math.hypot(...rel[k])));
}
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

// ---- reducing one question to another -----------------------------------------------------------------------------------
export const ioTest = derivable;
/** Breadth-first search to a depth: 'yes' when found, 'not found' otherwise (never 'no'). */
export function bySearch(s, depth = 7) { return layers('MI', depth + 1).flat().includes(s) ? 'yes' : 'not found'; }
export const REDUCE_STRINGS = Object.freeze(['MI', 'MU', 'MII', 'MIU', 'MIIII', 'MIII', 'MUI', 'MIIU', 'MUU', 'MIIIII', 'MUIU', 'MIUIU', 'MUII', 'MIIIIU', 'MUIIU', 'MIIIU', 'MUUU', 'MIUU', 'MUUI', 'MIIIIII']);

// ---- the Geometric Code: 64 triplets, each a fold of one inch --------------------------------------------------------------
export const SIGNS = 'AGCU';
export const codon = (i) => SIGNS[(i >> 4) & 3] + SIGNS[(i >> 2) & 3] + SIGNS[i & 3];
export function indexOf(t) {
  if (t.length !== 3) throw new RangeError(`a triplet has three signs: ${t}`);
  return [...t].reduce((a, c) => { const k = SIGNS.indexOf(c); if (k < 0) throw new RangeError(`no sign ${c}`); return a * 4 + k; }, 0);
}
export const DIRS = Object.freeze(['left', 'right', 'up', 'down']);
export const BENDS = Object.freeze([15, 30, 45, 60]);
export const TWISTS = Object.freeze([0, 90, 180, 270]);
/** The book of the code: triplet -> the fold of one inch (direction, bend in degrees, twist in degrees). */
export function fold(t) { const i = indexOf(t); return Object.freeze({ dir: DIRS[i >> 4], bend: BENDS[(i >> 2) & 3], twist: TWISTS[i & 3] }); }
export function unfold(f) {
  const a = DIRS.indexOf(f.dir); const b = BENDS.indexOf(f.bend); const c = TWISTS.indexOf(f.twist);
  if (a < 0 || b < 0 || c < 0) return null; return codon(a * 16 + b * 4 + c);
}
export function translate(m) {
  if (m.length % 3) throw new RangeError('a messenger is whole triplets');
  return Array.from({ length: m.length / 3 }, (_, k) => fold(m.slice(3 * k, 3 * k + 3)));
}
/** Going against the second arrow: read each inch back; null at the first inch the book does not list. */
export function backTranslate(folds) { let m = ''; for (const f of folds) { const t = unfold(f); if (!t) return null; m += t; } return m; }
/** A messenger is a well-formed koan here when it starts with AUG, ends with UAA and has no UAA before the end. */
export const wellFormed = (m) => m.length >= 9 && m.startsWith('AUG') && m.endsWith('UAA') && ![...Array(m.length / 3 - 1).keys()].some((k) => m.slice(3 * k, 3 * k + 3) === 'UAA');
/** Read a cord back: 'unreadable' (an inch outside the book), 'ungrammatical', or 'well-formed'. */
export function readCord(folds) { const m = backTranslate(folds); return m === null ? 'unreadable' : wellFormed(m) ? 'well-formed' : 'ungrammatical'; }
/** Points of the folded cord: each inch turns the heading by its bend in the plane its direction names. */
export function cordPath(folds, inch = 0.5, start = [0, 0, 0]) {
  const pts = [start]; let h = 0; let v = 0;
  for (const f of folds) {
    const a = (f.bend * Math.PI) / 180;
    if (f.dir === 'left') h += a; else if (f.dir === 'right') h -= a; else if (f.dir === 'up') v += a * 0.5; else v -= a * 0.5;
    v = Math.max(-0.9, Math.min(0.9, v));
    const p = pts.at(-1); pts.push([p[0] + inch * Math.cos(v) * Math.cos(h), p[1] + inch * Math.sin(v), p[2] + inch * Math.cos(v) * Math.sin(h) * 0.5]);
  }
  return pts;
}
export const sortedLetters = (s) => [...s.toUpperCase()].sort().join('');

// ---- the Art of Zen Strings: five holds, three moves, and the law of two knots -------------------------------------------
export const CRADLE = Object.freeze({
  holds: Object.freeze(['LR', 'RL', 'LXR', 'RXL', 'XX']),
  moves: Object.freeze(['reach: add LR at the end', 'twist: mirror the figure (L and R swap, read backward)', 'pull: take out the first LR']),
  baso: 'XLRX',
});
export const knots = (s) => /^~*/.exec(s)[0].length;
const body = (s) => s.slice(knots(s));
function cradleMoves(s) {
  const k = '~'.repeat(knots(s)); const b = body(s); const out = new Set();
  out.add(k + b + 'LR');
  out.add(k + [...b].reverse().map((c) => (c === 'L' ? 'R' : c === 'R' ? 'L' : c)).join(''));
  const at = b.indexOf('LR'); if (at >= 0 && b.length > 2) out.add(k + b.slice(0, at) + b.slice(at + 2));
  out.add('~~' + s); // the law of double nodulation, read forward
  if (knots(s) >= 2) out.add(s.slice(2)); // and backward
  return [...out];
}
/** Breadth-first closure of the holds under the moves, to a depth and a length cap: [[depth 0], [depth 1], ...]. */
export function cradleClosure(depth, maxLen = 8) {
  const seen = new Set(CRADLE.holds); const out = [[...CRADLE.holds]];
  for (let d = 0; d < depth; d += 1) {
    const next = [];
    for (const s of out.at(-1)) for (const t of cradleMoves(s)) if (t.length <= maxLen && !seen.has(t)) { seen.add(t); next.push(t); }
    out.push(next);
  }
  return out;
}

// ---- the signet: one structure pressed into three materials ----------------------------------------------------------------
const R3 = (koan, tnt, life, chapter) => Object.freeze({ koan, tnt, life, chapter });
/** [term, state] cells; state is present, open or none. Chapters: where the book formalises the row. */
export const SIGNET = Object.freeze([
  R3(['koan', 'present'], ['a statement', 'present'], ['a gene', 'present'], 'VIII'),
  R3(['messenger', 'present'], ['its Gödel number, roughly', 'present'], ['messenger RNA', 'present'], 'IX'),
  R3(['folded string', 'present'], ['the statement read in N', 'present'], ['folded protein', 'present'], 'IX'),
  R3(['five holds', 'present'], ['five axioms', 'present'], ['no axioms', 'none'], 'VIII'),
  R3(['moves of the hands', 'present'], ['rules of inference', 'present'], ['no rules', 'none'], 'VIII'),
  R3(['a knot at one end', 'present'], ['a tilde in front', 'present'], ['no counterpart', 'none'], 'VII'),
  R3(['the book of the code', 'present'], ['the Gödel code', 'present'], ['the genetic code', 'present'], 'XVI'),
  R3(['ribo', 'present'], ['no counterpart', 'none'], ['the ribosome', 'present'], 'XVI'),
  R3(['Buddha-nature', 'present'], ['theoremhood or truth', 'open'], ['working function', 'open'], 'IX'),
]);

// ---- the tuning fork: resonance, a trigger and its receiver ------------------------------------------------------------
/** Steady response of a string (partials 1 to 4 of its pitch, quality 200) to a fork: the largest of its partials' responses, 0..1. */
export function response(stringHz, forkHz, q = 200) {
  let best = 0;
  for (let n = 1; n <= 4; n += 1) { const f0 = n * stringHz; const r = forkHz / f0; const a = 1 / Math.sqrt((1 - r * r) ** 2 + (r / q) ** 2) / q; best = Math.max(best, a / n); }
  return Math.min(1, best);
}
export const HARP = Object.freeze(Array.from({ length: 20 }, (_, k) => Math.round(220 * 2 ** (k / 12) * 100) / 100));
export const sounding = (strings, forkHz, at = 0.25) => strings.filter((s) => response(s, forkHz) >= at);

// ---- levels of quotation -----------------------------------------------------------------------------------------------------
/** A sentence quotes with « »; a sentence mentioning a quoted sentence of level k is of level k + 1 (an exact parser). */
export function levelOf(s) {
  let depth = 0; let best = 0; let open = 0;
  for (const c of s) {
    if (c === '«') { depth += 1; open += 1; best = Math.max(best, depth); } else if (c === '»') { if (depth === 0) throw new SyntaxError(`unbalanced: ${s}`); depth -= 1; }
  }
  if (depth) throw new SyntaxError(`unbalanced: ${s}`);
  return open ? best : 0;
}

// ---- words against the world ------------------------------------------------------------------------------------------------
export const WORDS = Object.freeze(['hard', 'long', 'wet', 'alive', 'bright']);
/** Thirty things, each a distinct pattern of the five words (bit k says word k fits). */
export const THINGS = Object.freeze(Array.from({ length: 32 }, (_, k) => k).filter((k) => k !== 0 && k !== 31));
/** The classes thirty things fall into under a vocabulary of some of the words: a map from pattern to things. */
export function classesUnder(wordIdx) {
  const m = new Map();
  for (const t of THINGS) { const key = wordIdx.map((w) => (t >> w) & 1).join(''); m.set(key, [...(m.get(key) ?? []), t]); }
  return m;
}

// ---- lamps that shine one way --------------------------------------------------------------------------------------------
/** n sconces in a row, each shining leftward over [x - reach, x - foot): no lamp lights the floor under its own base. */
export function sconceRow(n, { gap = 1, reach = 1.6, foot = 0.25 } = {}) { return Array.from({ length: n }, (_, k) => Object.freeze({ x: k * gap, reach, foot })); }
const lights = (l, x) => x >= l.x - l.reach && x < l.x - l.foot;
/** Indices of lamps whose own foot (the floor under the base centre) no lamp lights. */
export const darkFeet = (lamps) => lamps.map((l, k) => (lamps.some((m) => lights(m, l.x)) ? -1 : k)).filter((k) => k >= 0);

// ---- figure and ground --------------------------------------------------------------------------------------------------
/** A rows × cols field: tile (i, j) is dark when i + j is even; the mirror shifts by one column round a cylinder. */
export function birdTiles(rows, cols) {
  const out = []; for (let i = 0; i < rows; i += 1) for (let j = 0; j < cols; j += 1) out.push(Object.freeze({ i, j, dark: (i + j) % 2 === 0 })); return out;
}
export const mirrorOf = (t, cols) => ({ i: t.i, j: (t.j + 1) % cols });

// ---- dew on a web ------------------------------------------------------------------------------------------------------------
/** Images one drop holds after exactly b bounces, with d drops each mirroring all the others. */
export const images = (d, b) => (b < 1 ? 0 : (d - 1) ** b);
/** Ways to group n equal beats into equal groups of more than one beat and fewer than n. */
export const groupings = (n) => Array.from({ length: n - 2 }, (_, k) => k + 2).filter((g) => n % g === 0).map((g) => Object.freeze({ groups: n / g, of: g }));
export const VERBUM = Object.freeze([['black', 'birds'], ['white', 'birds'], ['black', 'fish'], ['white', 'fish'], ['black', 'frogs'], ['white', 'frogs']]);
/** Calls made by a network in which each call spawns `fan` more until the depth runs out (the call that started it counts). */
export const atnCalls = (fan, depth) => Array.from({ length: depth + 1 }, (_, k) => fan ** k).reduce((a, b) => a + b, 0);

// ---- the gate -------------------------------------------------------------------------------------------------------------------
export const miuStrings = (depth) => layers('MI', depth + 1).flat();
export const oneEye = (s) => countI(s) % 3;
