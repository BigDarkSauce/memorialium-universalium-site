/**
 * Recursion computed for the cinema's deep dives of episode 5 (GEB chapter V and the Little Harmonic Labyrinth). Pure: no
 * DOM, no clock, no randomness (seeded walks use their own generator).
 *
 * Copies inside copies (ep05-d3.js):
 *   cf(p, q) -> the even-length continued fraction digits of p/q in (0, 1) · ofCf(digits) -> [p, q]
 *   cfReal(x, k) -> the first k digits of x's continued fraction · mob(digits, t) -> [0; digits…, 1/t …] as a real
 *   intModel(p, q) -> our model of INT on a fraction: neighbouring digits swapped in pairs (an involution)
 *   intStage(x, level) -> the level-th nesting of the skeleton at x (level 0 is the diagonal; the limit is the model INT)
 *   skeleton(kmax) -> the boxes of level 1: { k, m, x: [lo, hi], y: [lo, hi] }
 *   harperTrace(E, p, q) -> trace of the q transfer matrices of Harper's equation (phase pi/2q) · bands(p, q, steps)
 *   catalan(n) · arcDiagrams(n) -> every non-crossing pairing of 2n vertex points (the toy grammar's diagrams)
 *   QED_A: published coefficients of the electron's anomaly in powers of alpha/pi · anomaly(k) -> partial sum of k orders
 *   treeCode(tree) -> a canonical code of an unordered rooted tree (equal exactly when the trees are isomorphic)
 */

// ---- continued fractions and the model INT --------------------------------------------------------------------------
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Digits [a1, a2, ...] with p/q = 1/(a1 + 1/(a2 + ...)), of even length (the two expansions of a fraction differ in parity). */
export function cf(p, q) {
  const out = []; let a = p; let b = q;
  while (a) { out.push(Math.floor(b / a)); [a, b] = [b % a, a]; }
  if (out.length % 2) { const last = out.pop(); if (last > 1) out.push(last - 1, 1); else out[out.length - 1] += 1; }
  return out;
}
/** The fraction a list of digits stands for, in lowest terms. */
export function ofCf(d) {
  let p = 0; let q = 1;
  for (let i = d.length - 1; i >= 0; i -= 1) { const np = q; const nq = d[i] * q + p; p = np; q = nq; }
  const g = gcd(p, q); return [p / g, q / g];
}
/** Our model of INT on a fraction: its even-length digits swapped in neighbouring pairs, a1 <-> a2, a3 <-> a4, ... */
export function intModel(p, q) { const d = cf(p, q); const s = []; for (let i = 0; i < d.length; i += 2) s.push(d[i + 1], d[i]); return ofCf(s); }
/** The first k continued fraction digits of a real x in (0, 1), and the tail left after them (a real in [0, 1)). */
export function cfReal(x, k) {
  const d = []; let t = x;
  for (let i = 0; i < k && t > 1e-12; i += 1) { const a = Math.floor(1 / t); d.push(a); t = 1 / t - a; }
  return { digits: d, tail: t };
}
/** [0; d1, d2, ..., dk + t]: the digits read as a continued fraction whose last term carries a tail t in [0, 1). */
export function mob(d, t) { let v = t; for (let i = d.length - 1; i >= 0; i -= 1) v = 1 / (d[i] + v); return v; }
/** The level-th nesting of the skeleton at x: the first `level` pairs of digits swapped, the rest kept as it was. Level 0 is
 *  the diagonal; each level puts a curved copy of the last picture into every box; the limit is the model INT. */
export function intStage(x, level) {
  const { digits, tail } = cfReal(x, 2 * level);
  if (digits.length < 2 * level) { const s = []; for (let i = 0; i + 1 < digits.length; i += 2) s.push(digits[i + 1], digits[i]); if (digits.length % 2) s.push(digits.at(-1)); return mob(s, tail); }
  const s = []; for (let i = 0; i < digits.length; i += 2) s.push(digits[i + 1], digits[i]);
  return mob(s, tail);
}
/** The interval of x whose first two digits are k, m: between [0; k, m] and [0; k, m + 1]. */
const cyl = (k, m) => { const a = mob([k, m], 0); const b = mob([k, m + 1], 0); return [Math.min(a, b), Math.max(a, b)]; };
/** The boxes of the skeleton: x has first digits (k, m), so the model INT sends it into the strip with first digits (m, k). */
export const skeleton = (kmax) => { const out = []; for (let k = 1; k <= kmax; k += 1) for (let m = 1; m <= kmax; m += 1) out.push({ k, m, x: cyl(k, m), y: cyl(m, k) }); return out; };

// ---- Gplot: Harper's equation ----------------------------------------------------------------------------------------
/** Trace of the product of the q transfer matrices of g(n+1) + g(n-1) + 2 cos(2 pi n p/q + nu) g(n) = E g(n), nu = pi / 2q.
 *  By Chambers' relation the allowed energies at alpha = p/q are exactly where |trace| <= 4. */
export function harperTrace(E, p, q) {
  let a = 1; let b = 0; let c = 0; let d = 1; const nu = Math.PI / (2 * q);
  for (let k = 1; k <= q; k += 1) { const v = E - 2 * Math.cos((2 * Math.PI * p * k) / q + nu); const na = v * a - c; const nb = v * b - d; c = a; d = b; a = na; b = nb; }
  return a + d;
}
/** The allowed bands at alpha = p/q, scanning E across [-4, 4]: [[lo, hi], ...] (touching bands merge on the grid). */
export function bands(p, q, steps = 16000) {
  const out = []; let open = null;
  for (let i = 0; i <= steps; i += 1) {
    const E = -4 + (8 * i) / steps; const inside = Math.abs(harperTrace(E, p, q)) <= 4;
    if (inside && open === null) open = E; if (!inside && open !== null) { out.push([open, E]); open = null; }
  }
  if (open !== null) out.push([open, 4]);
  return out;
}
/** Every reduced fraction p/q in [0, 1] with q up to qmax. */
export const fractions = (qmax) => { const out = []; for (let q = 1; q <= qmax; q += 1) for (let p = 0; p <= q; p += 1) if (gcd(p, q) === 1) out.push([p, q]); return out; };

// ---- the toy grammar of diagrams -------------------------------------------------------------------------------------
export const catalan = (n) => { let c = 1; for (let k = 0; k < n; k += 1) c = (c * 2 * (2 * k + 1)) / (k + 2); return Math.round(c); };
/** Every way to join 2n points on a line in pairs by arcs that do not cross: each arc is a photon emitted and taken back. */
export function arcDiagrams(n) {
  if (n === 0) return [[]];
  const out = [];
  for (let k = 0; k < n; k += 1) for (const inner of arcDiagrams(k)) for (const outer of arcDiagrams(n - 1 - k)) out.push([[0, 2 * k + 1], ...inner.map(([a, b]) => [a + 1, b + 1]), ...outer.map(([a, b]) => [a + 2 * k + 2, b + 2 * k + 2])]);
  return out;
}
/** The electron's anomaly a = sum C_k (alpha/pi)^k: C1 = 1/2 (Schwinger, 1948), C2 to C4 known analytically or to many digits,
 *  C5 computed numerically (Aoyama, Kinoshita, Nio). The hadronic and weak parts add about 1.7e-12. */
export const QED_A = Object.freeze({ alphaInv: 137.035999084, C: Object.freeze([0.5, -0.328478965579, 1.181241456587, -1.912245764, 6.737]), rest: 1.7e-12, measured: 0.00115965218059 });
export const anomaly = (k) => { const x = 1 / QED_A.alphaInv / Math.PI; let s = 0; for (let i = 0; i < k; i += 1) s += QED_A.C[i] * x ** (i + 1); return s + (k === QED_A.C.length ? QED_A.rest : 0); };

// ---- sameness of vein trees ------------------------------------------------------------------------------------------
/** A canonical code of an unordered rooted tree { kids: [...] }: children's codes sorted, so the code ignores order, size,
 *  angle and mirror image, and equal codes mean isomorphic trees. */
export const treeCode = (t) => `(${(t.kids ?? []).map(treeCode).sort().join('')})`;
/** A seeded generator (mulberry32), for walks and random trees that tests can repeat. */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** A random vein tree of `size` nodes (each new vein grows from a random earlier one). */
export function randomTree(size, r) { const nodes = [{ kids: [] }]; for (let i = 1; i < size; i += 1) { const c = { kids: [] }; nodes[Math.floor(r() * nodes.length)].kids.push(c); nodes.push(c); } return nodes[0]; }

// ---- the Little Harmonic Labyrinth as a stack (ep05-d4.js) ---------------------------------------------------------------
/** The levels of the dialogue, from the frame down, and how each is left, as a word of pushes and pops (the climb out of
 *  the print is counted as a pop here; STORY below keeps it apart). Our summary of the book's plot, not its text; the count
 *  follows the study (phase3/dl-little-harmonic-labyrinth.md A.2): the groove is level 4. */
export const LABYRINTH = Object.freeze([
  Object.freeze({ op: 'push', by: 'reading', to: 'a book about themselves' }),
  Object.freeze({ op: 'push', by: 'pushing-potion', to: 'an Escher print' }),
  Object.freeze({ op: 'push', by: 'reading', to: 'a story read inside the print' }),
  Object.freeze({ op: 'push', by: 'a shrinking drink', to: 'a record\'s groove' }),
  Object.freeze({ op: 'pop', by: 'popcorn' }),
  Object.freeze({ op: 'pop', by: 'the reading ends' }),
  Object.freeze({ op: 'pop', by: 'climbing out of the plane' }),
]);
/** The same dialogue as a stack of places (ep05-d11.js): a push adds a place, a pop removes the top, the crash swaps the top
 *  for another place (a sideways move), and the climb out of the print leaves two places for a different one below (it
 *  goes up a level without the stored return point, so it lands in the wrong house). `reads`: the two characters read a
 *  book in which they themselves appear. */
export const FRAME_PLACE = 'the kidnapper\'s study';
export const STORY = Object.freeze([
  Object.freeze({ op: 'push', by: 'reading', place: 'Djinn and Tonic: Achilles\' house', reads: true }),
  Object.freeze({ op: 'push', by: 'pushing-potion', place: 'inside Convex and Concave' }),
  Object.freeze({ op: 'side', by: 'the crash', place: 'inside Reptiles' }),
  Object.freeze({ op: 'push', by: 'reading', place: 'a story read in Reptiles', reads: true }),
  Object.freeze({ op: 'push', by: 'a shrinking drink', place: 'the groove of a record' }),
  Object.freeze({ op: 'pop', by: 'popcorn' }),
  Object.freeze({ op: 'pop', by: 'the reading ends' }),
  Object.freeze({ op: 'climb', by: 'climbing out of the print', place: 'the Tortoise\'s house' }),
]);
/** Replays events on a stack of places that starts with the frame: after each, the stack (bottom first), the depth and the
 *  counts. The frame is never removed: a pop or climb that would remove it is refused and counted in `refused`. */
export function storyStack(events, base = FRAME_PLACE) {
  let stack = [base]; let pushes = 0; let pops = 0; let climbs = 0; let sides = 0; let refused = 0;
  return events.map((e) => {
    if (e.op === 'push') { stack = [...stack, e.place]; pushes += 1; }
    else if (e.op === 'side') { if (stack.length > 1) { stack = [...stack.slice(0, -1), e.place]; sides += 1; } else refused += 1; }
    else if (e.op === 'pop') { if (stack.length > 1) { stack = stack.slice(0, -1); pops += 1; } else refused += 1; }
    else if (e.op === 'climb') { if (stack.length > 2) { stack = [...stack.slice(0, -2), e.place]; climbs += 1; } else refused += 1; }
    return Object.freeze({ stack: Object.freeze(stack), depth: stack.length - 1, pushes, pops, climbs, sides, refused });
  });
}
/** Every word of length 1..n over the four story moves (place names made up from the position). */
export const storyWords = (n) => { const ops = ['push', 'pop', 'side', 'climb']; const out = []; for (let L = 1; L <= n; L += 1) for (let k = 0; k < 4 ** L; k += 1) out.push(Array.from({ length: L }, (_, i) => ({ op: ops[Math.floor(k / 4 ** i) % 4], place: `p${i}` }))); return out; };
/** The crash restore: what the System held before, what it gave back. Kept, lost and changed are read off the two. */
export const BEFORE_CRASH = Object.freeze({ picture: 'Convex and Concave', guards: 'lizards', tonic: 'the popping-tonic', lamp: 'the lamp', genie: 'the Genie', espresso: 'the espresso', wishes: 'the wishes left' });
export const AFTER_CRASH = Object.freeze({ picture: 'Reptiles', guards: 'lizards', tonic: 'the popping-tonic' });
export function restoreDiff(before = BEFORE_CRASH, after = AFTER_CRASH) {
  const keys = Object.keys(before);
  return Object.freeze({ kept: keys.filter((k) => after[k] === before[k]), changed: keys.filter((k) => k in after && after[k] !== before[k]), lost: keys.filter((k) => !(k in after)) });
}
/** The typeless wish as a machine trying to settle: from g, the wish's content forces not g. The orbit of a start. */
export const flips = (g, n) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? g : !g));
/** Doubt about doubt: agnostic, meta-agnostic, meta-meta-agnostic, ... */
export const metaWord = (k, word = 'agnostic') => `${'meta-'.repeat(k)}${word}`;
/** The gauntlet as our model: stroke n of the tower above a djinn has strength 1/2^n; the first N add up to 1 - 1/2^N. */
export const gauntlet = (N) => { let s = 0; for (let n = 1; n <= N; n += 1) s += 0.5 ** n; return s; };
/** B-A-C-H in German note names (B is B flat, H is B natural), as pitch classes. */
export const BACH = Object.freeze([10, 9, 0, 11]);
/** The wall of the groove at arc length s: ripples of three sizes added (our model of a recorded wave). */
export const wallWave = (s) => 0.5 * Math.sin(s * 1.3) + 0.3 * Math.sin(s * 4.1 + 0.7) + 0.2 * Math.sin(s * 11.7 + 1.9);
/** Replays a word of pushes and pops: after each, the depth, the pushes and pops so far, and whether a pop found nothing
 *  to pop (the Weasel's case: the depth then stays where it was and the move is marked). */
export function replay(ops) {
  let depth = 0; let pushes = 0; let pops = 0; let empty = false;
  return ops.map((o) => {
    const op = typeof o === 'string' ? o : o.op;
    if (op === 'push') { depth += 1; pushes += 1; }
    else if (depth === 0) empty = true; else { depth -= 1; pops += 1; }
    return { depth, pushes, pops, empty };
  });
}
/** Every word of pushes and pops of length 1..n. */
export const words = (n) => { const out = []; for (let L = 1; L <= n; L += 1) for (let k = 0; k < (1 << L); k += 1) out.push(Array.from({ length: L }, (_, b) => ((k >> b) & 1 ? 'pop' : 'push'))); return out; };

// ---- djinns, the typeless wish and the false cadence (ep05-d5.js) ---------------------------------------------------------
/** The tower of djinns in time. The Genie's whole errand takes one moment and each djinn above acts twice as fast, so djinn n's
 *  errand lasts 1/2^n of a moment: half of it is its own fetching (up) and folding (down), the other half its superior's
 *  errand. Djinn n fetches during [1/2 - 1/2^(n+1), 1/2 - 1/2^(n+2)] and folds back during the mirror image about 1/2. */
export const fetchOf = (n) => [0.5 - 0.5 ** (n + 1), 0.5 - 0.5 ** (n + 2)];
export const foldOf = (n) => [0.5 + 0.5 ** (n + 2), 0.5 + 0.5 ** (n + 1)];
/** Who acts at moment m in [0, 1): { djinn, phase: 'up' | 'down' } (the instant 1/2 is the limit of the tower). */
export function djinnAt(m) {
  if (m < 0.5) { const n = Math.floor(-Math.log2(0.5 - m)) - 1; return { djinn: Math.max(0, n), phase: 'up' }; }
  if (m > 0.5) { const n = Math.floor(-Math.log2(m - 0.5)) - 1; return { djinn: Math.max(0, n), phase: 'down' }; }
  return { djinn: Infinity, phase: 'top' };
}
/** The time spent by djinns 0..N-1 going up (and, equally, coming down): 1/2 - 1/2^(N+1). */
export const upTime = (N) => { let s = 0; for (let n = 0; n < N; n += 1) s += fetchOf(n)[1] - fetchOf(n)[0]; return s; };
/** GOD expanded k times: "GOD Over Djinn", then the leading GOD expanded again; it always still begins with GOD. */
export const expandGod = (k) => `GOD${', Over Djinn'.repeat(k)}`.replace('GOD, ', 'GOD ');
/** The chance that no djinn among n garbles, each independently with chance p. */
export const noGarble = (p, n) => (1 - p) ** n;
/** A typed wish may mention only wishes of a lower type, so its grant is decided from the bottom up. Toy: 24 wishes in three
 *  types; wish j of type t > 0 asks that wish refOf(j) (of type t - 1) be not granted; type 0 asks for a plain thing. */
export const TYPED = Object.freeze(Array.from({ length: 24 }, (_, j) => Object.freeze({ j, type: Math.floor(j / 8), ref: j >= 8 ? j - 8 : null })));
export function grantTyped(j, base = (i) => i % 2 === 0, seen = new Set()) {
  const w = TYPED[j]; if (seen.has(j)) return undefined; seen.add(j);
  if (w.type === 0) return base(j);
  if (TYPED[w.ref].type >= w.type) return undefined;
  const r = grantTyped(w.ref, base, seen); return r === undefined ? undefined : !r;
}
/** The typeless wish "that this wish not be granted": the values g with g = not g (none). */
export const typelessFixed = () => [true, false].filter((g) => g === !g);
// Pitch classes: a key's tonic t, its dominant t + 7. A V-I cadence in key k ends on k; heard against a home key h, it ends
// at rest only when k = h.
export const NOTE = Object.freeze(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']);
/** The chords of a V-I cadence in key k, in a voicing (0: root position, 1: first inversion): pitch classes, bass first. */
export const cadence = (k, voicing = 0) => { const V = [k + 7, k + 11, k + 14].map((x) => x % 12); const I = [k, k + 4, k + 7].map((x) => x % 12); return voicing ? [[V[1], V[2], V[0]], I] : [V, I]; };
/** Does a cadence end at rest for a listener whose home key is h? Only if its final chord is h's tonic triad. */
export const restsAt = (k, h) => { const [, I] = cadence(k); return I[0] === h; };
