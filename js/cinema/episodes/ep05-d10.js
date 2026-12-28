/**
 * Episode 5, deep dive 10: "Where knowledge lives" (plan s6.dv4, chapter XVIII; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the scene "network", because every part of it is a network that calls or a thread that leads back. A beaded
 * thread is read by a brass bead into a wax chain that folds, beside an iron calculator wiring that holds know-how at no
 * address; a new axiom, like a scent, reaches theorems ring by ring and a broom must sweep exactly those that used it;
 * brass chutes sort sand into words of a grammar with semantic classes, and no gate can test truth; a thread runs through
 * five stone chambers of goals and rewinds at dead ends until a red cube that holds a pyramid is found. Three scenes added for the
 * audit's gaps (ch18.J.1, K, L): three programs about numbers (a printer of sums, primes singled out by their divisors,
 * pebbles), stored is not known; a little Turing test of twelve numbered tiles and our own toy koan chain with a node
 * printed by its inner name; SHRDLU's name on twelve keys, the word "the" searching our table, counting only to ten. Every count, sentence
 * and trace on screen is computed here, with our own words and our own toy table (no sentence from the book).
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { rng } from '../../core/geb/recursion-cinema.js';
import { rod, legs, opened } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

// ---- a toy theorem system: where an axiom's effect reaches -----------------------------------------------------------
const MAXLEN = 6;
/** Theorems from axioms by two rules: add a letter a to the end; join two theorems. Strings up to MAXLEN. With depth of first
 *  derivation. */
export function theorems(axioms) {
  const depth = new Map(axioms.map((a) => [a, 0])); let frontier = [...axioms]; let d = 0;
  while (frontier.length) {
    d += 1; const known = [...depth.keys()]; const next = [];
    const add = (s) => { if (s.length <= MAXLEN && !depth.has(s)) { depth.set(s, d); next.push(s); } };
    for (const x of known) { add(`${x}a`); for (const y of known) add(x + y); }
    frontier = next;
  }
  return depth;
}
const BASE = theorems(['a']); const WITH = theorems(['a', 'b']);
/** Theorems that need the new axiom b: derivable with it, not without. */
export const needB = [...WITH.keys()].filter((s) => !BASE.has(s));
const RINGS = Array.from({ length: Math.max(...WITH.values()) + 1 }, (_, d) => [...WITH.entries()].filter(([, v]) => v === d).map(([s]) => s));

// ---- a grammar with semantic classes ------------------------------------------------------------------------------------
const NOUNS = Object.freeze({ potter: 'person', weaver: 'person', heron: 'animal', otter: 'animal', loaf: 'food', pear: 'food', lantern: 'thing', ladder: 'thing' });
const ADJS = Object.freeze({ patient: ['person', 'animal'], hungry: ['person', 'animal'], ripe: ['food'], warm: ['food', 'thing'], rusty: ['thing'], wise: ['person'] });
const VERBS = Object.freeze({ eats: [['person', 'animal'], ['food']], carries: [['person'], ['food', 'thing']], watches: [['person', 'animal'], ['person', 'animal', 'thing']], mends: [['person'], ['thing']] });
const okNP = (adj, n) => ADJS[adj].includes(NOUNS[n]);
const okS = (a1, n1, v, a2, n2) => okNP(a1, n1) && okNP(a2, n2) && VERBS[v][0].includes(NOUNS[n1]) && VERBS[v][1].includes(NOUNS[n2]);
/** Every sentence "the ADJ NOUN VERB the ADJ NOUN" the class rules allow, counted exactly. */
export const sentenceSpace = () => { let n = 0; for (const a1 of Object.keys(ADJS)) for (const n1 of Object.keys(NOUNS)) for (const v of Object.keys(VERBS)) for (const a2 of Object.keys(ADJS)) for (const n2 of Object.keys(NOUNS)) if (okS(a1, n1, v, a2, n2)) n += 1; return n; };
const ALL = Object.keys(ADJS).length ** 2 * Object.keys(NOUNS).length ** 2 * Object.keys(VERBS).length;
/** Generates a sentence top down: a verb first, then nouns of the classes it asks, then adjectives that fit those nouns. */
export function generate(r) {
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  const v = pick(Object.keys(VERBS)); const [subj, obj] = VERBS[v];
  const n1 = pick(Object.keys(NOUNS).filter((n) => subj.includes(NOUNS[n]))); const n2 = pick(Object.keys(NOUNS).filter((n) => obj.includes(NOUNS[n])));
  const a1 = pick(Object.keys(ADJS).filter((a) => okNP(a, n1))); const a2 = pick(Object.keys(ADJS).filter((a) => okNP(a, n2)));
  return { a1, n1, v, a2, n2, text: `the ${a1} ${n1} ${v} the ${a2} ${n2}` };
}
const SAMPLES = Array.from({ length: 1000 }, (_, i) => generate(rng(31000 + i)));

// ---- goals with backtracking ------------------------------------------------------------------------------------------------
/** The five goals of "a red cube which holds a pyramid": X1 is a block, red, a cube; X2 is a pyramid; X1 supports X2. */
export const GOALS = Object.freeze(['X1 is a block', 'X1 is red', 'X1 is a cube', 'X2 is a pyramid', 'X1 holds X2']);
/** Solves the goals by depth-first search with backtracking on a table, logging every step: { goal, x1, x2, ok }. */
export function solveGoals(table) {
  const log = [];
  for (const b of table.objects) {
    log.push({ goal: 0, x1: b.id, ok: b.kind === 'block' }); if (b.kind !== 'block') continue;
    log.push({ goal: 1, x1: b.id, ok: b.color === 'red' }); if (b.color !== 'red') continue;
    log.push({ goal: 2, x1: b.id, ok: b.cube }); if (!b.cube) continue;
    for (const p of table.objects) {
      log.push({ goal: 3, x1: b.id, x2: p.id, ok: p.kind === 'pyramid' }); if (p.kind !== 'pyramid') continue;
      const ok = p.on === b.id; log.push({ goal: 4, x1: b.id, x2: p.id, ok }); if (ok) return { found: [b.id, p.id], log };
    }
  }
  return { found: null, log };
}
const brute = (t) => { for (const b of t.objects) for (const p of t.objects) if (b.kind === 'block' && b.color === 'red' && b.cube && p.kind === 'pyramid' && p.on === b.id) return true; return false; };
export const TABLE = Object.freeze({ objects: Object.freeze([
  { id: 'B1', kind: 'block', color: 'red', cube: true, x: -3.6 }, { id: 'B2', kind: 'block', color: 'green', cube: true, x: -1.6 },
  { id: 'P1', kind: 'pyramid', color: 'blue', on: null, x: 0.2 }, { id: 'B3', kind: 'block', color: 'red', cube: true, x: 2.0 },
  { id: 'P2', kind: 'pyramid', color: 'green', on: 'B3', x: 2.0 },
].map(Object.freeze)) });
const SOLVE = solveGoals(TABLE);
const randomTable = (r) => { const objs = []; const nb = 2 + Math.floor(r() * 3); for (let i = 0; i < nb; i += 1) objs.push({ id: `B${i}`, kind: 'block', color: r() < 0.5 ? 'red' : 'green', cube: r() < 0.6 }); const np = 1 + Math.floor(r() * 2); for (let i = 0; i < np; i += 1) objs.push({ id: `P${i}`, kind: 'pyramid', on: r() < 0.6 ? `B${Math.floor(r() * nb)}` : null }); return { objects: objs }; };

// ---- scenery ---------------------------------------------------------------------------------------------------------------
const LOOM = Object.freeze([[-4.6, 0.2], [-0.2, 0.2]].map(([x, y], i) => Object.freeze({ id: `loom${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, i ? -1.35 : -1.9, -0.1] /* the left post to the floor, the right one on the bench's end */, b: [x, y + 1.3, -0.1], thick: 0.05 })));
const DNA = Object.freeze({ id: 'dna', kind: 'band', material: 'thread', channel: 2, path: Array.from({ length: 24 }, (_, i) => [-4.6 + i * 0.19, 0.6 + 0.08 * Math.sin(i * 0.9), 0]), width: 0.1, twist: 2 });
const BASES = Object.freeze({ id: 'bases', kind: 'spheres', material: 'glass', channel: 2, radius: 0.07, points: Array.from({ length: 22 }, (_, i) => [-4.45 + i * 0.19, 0.6 + 0.08 * Math.sin(i * 0.9 + 0.5) + 0.12, 0]) });
const READER = (x) => ({ id: 'reader', kind: 'spheres', material: 'brass', channel: 3, radius: 0.2, points: [[x, 0.6, 0.12]] });
const readerX = (local) => -4.4 + Math.max(0, Math.min(1, (local - 4.6) / 8)) * 4.0;
/** The chain the reader lets out folds into a clamp: a fixed fold, shown link by link as the reader advances. */
const FOLD = [[0.4, 0.2], [0.9, 0.6], [1.5, 0.5], [1.7, -0.1], [1.3, -0.5], [0.8, -0.4], [0.9, 0.0], [1.4, 0.1]].map(([x, y]) => [x, y, 0.1]);
// the links share one id per chain (thread-link-k), so the joints where they meet are not collisions
const CHAIN_FLOAT = 'a diagram: the chain the reader lets out, drawn as it folds';
const chain = (k) => FOLD.slice(0, k + 1).map((p, i) => (i ? { id: `thread-link-${i}`, kind: 'bar', material: 'wax', channel: 3, a: FOLD[i - 1], b: p, thick: 0.07, float: CHAIN_FLOAT } : null)).filter(Boolean);
const BENCH = Object.freeze({ id: 'bench', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4640', pos: [1.6, -1.45, -0.2], size: [3.6, 0.2, 1.2] });
const BENCH_LEGS = legs('bench', BENCH, { spread: 0.42 });
// a folded shape rests on one corner on the bench: its centre sits half a diagonal above the bench top
const PROT = (i, dx) => ({ id: `prot${i}`, kind: 'slab', material: 'wax', channel: 1, tint: i ? '#d8b07a' : '#c88f5a', pos: [1.25 + i * 0.7 + dx, -1.35 + 0.3 * (Math.cos(0.7) + Math.sin(0.7)) + 0.004, 0], size: [0.6, 0.6, 0.4], rot: [0, 0, 0.7 * (i ? -1 : 1)] });
const WIRES = Object.freeze({ id: 'wires', kind: 'grid', material: 'iron', channel: 1, xs: [3.6, 3.9, 4.2, 4.5, 4.8], ys: [-1.4, -1.0, -0.6, -0.2, 0.2, 0.6], z: 0, thick: 0.02 });
const WIRE_LEGS = Object.freeze([3.6, 4.8].map((x, i) => rod(`wires-leg${'LR'[i]}`, [x, -1.4, 0])));

const FLOOR = Object.freeze({ id: 'floor', kind: 'slab', material: 'stone', channel: 1, tint: '#3e3a36', pos: [0, -1.6, -0.6], size: [10.4, 0.16, 4.0] });
const BOTTLE = Object.freeze({ id: 'bottle', kind: 'spheres', material: 'glass', channel: 2, radius: 0.32, points: [[0, -1.2, 0]] });
const TOKEN_AT = (s, i, d) => { const ring = RINGS[d]; const a = (i / ring.length) * Math.PI * 2 + d * 0.4; const r = 0.6 + d * 0.62; return [r * Math.cos(a) * 1.25, -1.45, r * Math.sin(a) * 0.55]; };
const TOKENS = Object.freeze(RINGS.flatMap((ring, d) => ring.map((s, i) => ({ s, d, p: TOKEN_AT(s, i, d), b: !BASE.has(s) }))));
const tokenBody = (id, pts, material, ch) => ({ id, kind: 'spheres', material, channel: ch, radius: 0.06, points: pts.length ? pts : [[0, -9, 0]] });
const FLOOR_LEGS = legs('floor', FLOOR, { spread: 0.42 }); // the room's floor is a raised board on two rods
const BROOM = (x) => ({ id: 'broom', kind: 'bar', material: 'root', channel: 3, a: [x, -1.45, 1.2], b: [x - 0.6, 0.4, 1.6], thick: 0.05 });
const broomX = (local) => -5.5 + Math.max(0, Math.min(1, (local - 17.5) / 3.5)) * 11;

// the posts end under the lintel, which rests on them
const FRAME = Object.freeze([Object.freeze({ id: 'postL', kind: 'slab', material: 'stone', channel: 1, pos: [-2.6, 0.35, -0.3], size: [0.3, 4.5, 0.4] }), Object.freeze({ id: 'postR', kind: 'slab', material: 'stone', channel: 1, pos: [1.6, 0.35, -0.3], size: [0.3, 4.5, 0.4] }), Object.freeze({ id: 'top', kind: 'slab', material: 'stone', channel: 1, pos: [-0.5, 2.75, -0.3], size: [4.5, 0.3, 0.4] })]);
const HOPPER = Object.freeze({ id: 'hopper', kind: 'bowl', material: 'brass', channel: 2, pos: [-0.5, 2.55, 0], radius: 0.6, depth: 0.4 }); // hung just under the lintel
const CHUTE_PATH = [[[-0.5, 2.1], [-1.9, 1.4]], [[-0.5, 2.1], [0.9, 1.4]], [[-1.9, 1.3], [-0.5, 0.5]], [[0.9, 1.3], [-0.5, 0.5]], [[-0.5, 0.4], [-1.9, -0.4]], [[-0.5, 0.4], [0.9, -0.4]], [[-1.9, -0.5], [-0.5, -1.2]], [[0.9, -0.5], [-0.5, -1.2]]];
const CHUTES = Object.freeze(CHUTE_PATH.map(([a, b], i) => Object.freeze({ id: `chute${i}`, kind: 'bar', material: 'brass', channel: 2, a: [a[0], a[1], 0], b: [b[0], b[1], 0], thick: 0.06 })));
const STRIP = Object.freeze({ id: 'strip', kind: 'slab', material: 'chalk', channel: 3, tint: '#2e2a26', pos: [-0.5, -1.75, 0.1], size: [6.4, 0.5, 0.06] });
const SHOWN = [0, 1, 2, 3, 4, 5].map((i) => SAMPLES[i * 37]);
const PRINT = (k) => ({ id: `print${k}`, kind: 'text', text: SHOWN[k].text, pos: [-0.5, -1.75, 0.16], height: 0.26, font: 'serif', material: 'chalk', channel: 3 });
const sandAlong = (count) => Array.from({ length: count }, (_, j) => { const c = CHUTE_PATH[Math.floor(grain(j, 181) * CHUTE_PATH.length)]; const u = grain(j, 182); return [c[0][0] + (c[1][0] - c[0][0]) * u, c[0][1] + (c[1][1] - c[0][1]) * u + 0.08, (grain(j, 183) - 0.5) * 0.2]; });
/** Each sample sentence as a point: across by its subject's class and verb, up by its object's class and adjectives. */
const CLS = ['person', 'animal', 'food', 'thing'];
const spacePoint = (s, j) => [3.2 + CLS.indexOf(NOUNS[s.n1]) * 0.45 + Object.keys(VERBS).indexOf(s.v) * 0.1 + (grain(j, 184) - 0.5) * 0.08, -0.9 + CLS.indexOf(NOUNS[s.n2]) * 0.55 + Object.keys(ADJS).indexOf(s.a2) * 0.07 + (grain(j, 185) - 0.5) * 0.08, 0];
const HULL = (() => { const pts = SAMPLES.map(spacePoint); const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs) - 0.15, Math.max(...xs) + 0.15, Math.min(...ys) - 0.15, Math.max(...ys) + 0.15]; return Object.freeze({ id: 'hull', kind: 'tubes', material: 'chalk', channel: 1, paths: [[[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [x0, y0, 0]]], thick: 0.02, straight: true, float: 'a diagram: the outline of the sentences the rules allow' }); })();

const CH_X = (g) => -3.6 + g * 1.8; const CH_Y = 1.9;
const CHAMBERS = Object.freeze(GOALS.map((_, g) => Object.freeze({ id: `ch${g}`, kind: 'slab', material: 'stone', channel: 1, tint: '#57524a', pos: [CH_X(g), CH_Y, -0.3], size: [1.4, 1.1, 0.3] })));
const TABLETOP = Object.freeze({ id: 'tabletop', kind: 'slab', material: 'chalk', channel: 2, tint: '#7a8a7a', pos: [-0.6, -1.7, -0.2], size: [8.8, 0.14, 2.0] });
// each chamber stands on two rods behind it, down to the table top; the table top on two rods to the floor
const CHAMBER_LEGS = Object.freeze(CHAMBERS.flatMap((c) => legs(c.id, c, { back: true, floorY: -1.63 })));
const TABLE_LEGS = legs('tabletop', TABLETOP, { spread: 0.45 });
const MARKER = 'a diagram: the marker over the object being tried';
const TINT = { red: '#c0453a', green: '#4a9a5a', blue: '#4a6ac0' };
const OBJ = (o) => { const base = -1.63; if (o.kind === 'block') return { id: o.id, kind: 'slab', material: 'wax', channel: 3, tint: TINT[o.color], pos: [o.x, base + 0.35, 0], size: [0.7, 0.7, 0.7] }; const onB = o.on ? 0.7 : 0; return { id: o.id, kind: 'slab', material: 'wax', channel: 3, tint: TINT[o.color], pos: [o.x, base + 0.27 + onB, 0], size: [0.38, 0.38, 0.38], rot: [0, 0, Math.PI / 4] }; };
const ST_T0 = 3.8; const ST_DT = 0.75;
const stepAt = (local) => Math.max(-1, Math.min(SOLVE.log.length - 1, Math.floor((local - ST_T0) / ST_DT)));
const threadTo = (g) => [[CH_X(0) - 1.0, CH_Y - 0.65, 0.2], ...Array.from({ length: g + 1 }, (_, k) => [CH_X(k), CH_Y - 0.65 + 0.06 * Math.sin(k * 2), 0.2])];
const LENS = (x) => ({ id: 'lens', kind: 'lens', material: 'glass', channel: 1, pos: [x, 0.0, 0.8], radius: 0.6, thick: 0.15 });
const LENS_STAND = (x) => rod('lens-stand', [x, -0.6, 0.85]); // the lens is carried on a thin rod in front of the table

// ---- forms ------------------------------------------------------------------------------------------------------------------
// ---- three programs about numbers (J.1) ---------------------------------------------------------------------------------------
/** The first theorems a printer of unary sums emits, in its fixed order: by total, then by the first summand. */
export const sumLines = (count) => { const out = []; for (let t = 2; out.length < count; t += 1) for (let n = 1; n < t && out.length < count; n += 1) out.push({ n, m: t - n, text: `${'S'.repeat(n)}0+${'S'.repeat(t - n)}0=${'S'.repeat(t)}0` }); return out; };
const divisors = (k) => { let c = 0; for (let d = 1; d <= k; d += 1) if (k % d === 0) c += 1; return c; };
const isPrime = (k) => { if (k < 2) return false; for (let d = 2; d * d <= k; d += 1) if (k % d === 0) return false; return true; };
const NUMS = Array.from({ length: 30 }, (_, i) => i + 1);
const numAt = (k) => [-0.75 + ((k - 1) % 6) * 0.3, 0.55 - Math.floor((k - 1) / 6) * 0.3, 0.3];
const PED = (x) => ({ id: `ped${x}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a544c', pos: [x, -1.45, 0], size: [2.6, 0.5, 1.2] });
const PEDS = Object.freeze([-3.4, 0, 3.4].map(PED));
const SLATE = Object.freeze({ id: 'slate', kind: 'slab', material: 'stone', channel: 1, tint: '#2c2a28', pos: [-3.4, 0.2, 0], size: [2.6, 2.0, 0.1] });
// each pedestal on two short rods to the floor; the slate on two rods down to its pedestal
const PROGRAM_LEGS = Object.freeze([...PEDS.flatMap((p) => legs(p.id, p, { spread: 0.4 })), ...legs('slate', SLATE, { floorY: -1.2 })]);
const LATTICE = 'a diagram: the numbers 1 to 30 laid out in rows';
const SUMS = sumLines(4).map((x, i) => Object.freeze({ id: `sum${i}`, kind: 'text', text: x.text, pos: [-3.4, 0.85 - i * 0.42, 0.1], height: 0.24, font: 'mono', material: 'chalk', channel: 3 }));
const PRIMES = Object.freeze({ id: 'primes', kind: 'spheres', material: 'gold', channel: 2, radius: 0.1, points: NUMS.filter((k) => divisors(k) === 2).map(numAt) });
const OTHERS = Object.freeze({ id: 'others', kind: 'spheres', material: 'stone', channel: 2, radius: 0.08, points: NUMS.filter((k) => divisors(k) !== 2).map(numAt) });
const heap = (c, k) => Array.from({ length: k }, (_, i) => [c[0] + (i % 3) * 0.22 - 0.22, c[1] + Math.floor(i / 3) * 0.2, c[2] + (i % 2) * 0.1]);
const pebbles = (u) => [...heap([3.4 - 0.6 * (1 - u), -1.08, 0.1], 2), ...heap([3.4 + 0.6 * (1 - u), -1.08, -0.1], 3).map((p) => (u > 0.5 ? [p[0], p[1] + (u - 0.5) * 0.4, p[2]] : p))];
const PEBBLES = (u) => ({ id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, tint: '#b8ad9a', radius: 0.1, points: pebbles(u) });
const MEMORY = 'a diagram: stored cards and the pointers that reach them';
const CARDS = Object.freeze(Array.from({ length: 8 }, (_, i) => Object.freeze({ id: `card${i}`, kind: 'slab', material: 'chalk', channel: 3, tint: [2, 6].includes(i) ? '#5a5448' : '#d8d0c0', pos: [-2.1 + i * 0.6, 1.9, 0.4], size: [0.45, 0.6, 0.04], float: MEMORY })));
/** Which stored cards some procedure can reach: our toy memory, where cards 2 and 6 have lost their pointer. */
export const REACHABLE = Object.freeze([true, true, false, true, true, true, false, true]);
const POINTERS = Object.freeze({ id: 'pointers', kind: 'tubes', material: 'thread', channel: 2, paths: CARDS.filter((_, i) => REACHABLE[i]).map((c) => [[0, 3.1, 0.4], [c.pos[0], c.pos[1] + 0.32, 0.4]]), thick: 0.015, float: MEMORY });

// ---- the little Turing test and the koan bug (K.2, K.3) ---------------------------------------------------------------------
const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i += 1) c = (c * (n - i)) / (i + 1); return Math.round(c); };
/** All ways to pick 3 of the 12 sentences, and how many humans each pick holds (sentences 1 to 3 are the human ones). */
export const PICKS = (() => { const out = []; for (let a = 1; a <= 12; a += 1) for (let b = a + 1; b <= 12; b += 1) for (let c = b + 1; c <= 12; c += 1) out.push([a, b, c].filter((x) => x <= 3).length); return out; })();
const tileAt = (k) => [-2.7 + ((k - 1) % 4) * 1.8, 1.7 - Math.floor((k - 1) / 4) * 0.95, 0];
const KIND_TINT = (k) => (k <= 3 ? '#c08a4a' : k <= 6 ? '#6a6070' : k <= 9 ? '#6a7a70' : '#7a8aa0');
const TILE = (k, shown) => ({ id: `tile${k}`, kind: 'slab', material: 'stone', channel: 1, tint: shown ? KIND_TINT(k) : '#5a544c', pos: tileAt(k), size: [1.5, 0.7, 0.12] });
const TNUM = (k) => Object.freeze({ id: `tnum${k}`, kind: 'text', text: String(k), pos: [tileAt(k)[0], tileAt(k)[1], 0.1], height: 0.32, font: 'serif', material: 'chalk', channel: 3 });
/** Our toy CASCADE: nodes chained by one recursive procedure; a node with no English word prints its inner atom name. */
export const NODES = Object.freeze([['G0021', 'potter'], ['G0022', 'bowl'], ['G0023', 'mountain'], ['G0024', 'hut'], ['G0025', null]]);
const VERBS3 = ['drops', 'wakes', 'hides', 'holds'];
export const cascade = (nodes, i = 0) => (i + 1 >= nodes.length ? [] : [`the ${nodes[i][1] ?? nodes[i][0]} ${VERBS3[i % 4]} the ${nodes[i + 1][1] ?? nodes[i + 1][0]}`, ...cascade(nodes, i + 1)]);
const KOAN = cascade(NODES);
const KLINE = (i) => Object.freeze({ id: `koan${i}`, kind: 'text', text: KOAN[i], pos: [-0.2, 1.3 - i * 0.55, 0.2], height: 0.24, font: 'serif', material: i === KOAN.length - 1 ? 'rust' : 'chalk', channel: 3 });
const SCROLL = Object.freeze({ id: 'scroll', kind: 'slab', material: 'chalk', channel: 1, tint: '#3a3632', pos: [-0.2, 0.45, 0], size: [5.4, 2.6, 0.08] });
const SCROLL_LEGS = legs('scroll', SCROLL, { back: true });
/** Each column of tiles hangs on one rod just behind it, down to the floor. */
const TILE_RODS = Object.freeze([1, 2, 3, 4].map((k) => rod(`tiles-rod${k}`, [tileAt(k)[0], tileAt(k)[1] + 0.25, -0.06 - 0.02 - 0.006])));

// ---- SHRDLU: its name, "the", counting (L.1, L.3, L.4) ----------------------------------------------------------------------
export const LINO = 'ETAOINSHRDLU'; export const MODERN = 'ETAOINSRHLDC';
const KEYS = [...LINO].map((ch, i) => ({ ch, pos: [-3.9 + Math.floor(i / 6) * 0.62, 1.75 - (i % 6) * 0.5, 0] }));
const KEYB = KEYS.map((k, i) => Object.freeze({ id: `key${i}`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3a40', pos: k.pos, size: [0.48, 0.4, 0.12] }));
const KEYT = KEYS.map((k, i) => Object.freeze({ id: `keyt${i}`, kind: 'text', text: k.ch, pos: [k.pos[0], k.pos[1], 0.15], height: 0.26, font: 'mono', material: 'chalk', channel: 3 }));
const FIT = { red: (o) => o.kind === 'block' && o.color === 'red', green: (o) => o.kind === 'block' && o.color === 'green', bluePyrOnBlock: (o) => o.kind === 'pyramid' && o.color === 'blue' && Boolean(o.on) };
/** The definite article as a procedure: find the one object that fits; none or several means the phrase must be read again. */
export const refer = (table, fit) => { const c = table.objects.filter(fit); return { count: c.length, ids: c.map((o) => o.id), unique: c.length === 1 }; };
const NUMWORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** Our toy of SHRDLU's counting: number words to ten are understood; numerals and larger numbers are not. */
export const countWord = (w) => { const i = NUMWORDS.indexOf(w); return i >= 0 ? i + 1 : null; };
const SHX = 1.2; // the blocks of the "the" demo are the chambers' table, moved right
const OBJ2 = (o) => ({ ...OBJ(o), id: `s${o.id}`, pos: [OBJ(o).pos[0] * 0.55 + SHX, OBJ(o).pos[1], OBJ(o).pos[2]] });
const TABLE2 = Object.freeze({ id: 'table2', kind: 'slab', material: 'chalk', channel: 2, tint: '#7a8a7a', pos: [SHX, -1.7, -0.2], size: [5.0, 0.14, 1.6] });
const TABLE2_LEGS = legs('table2', TABLE2, { spread: 0.42 });
/** Each column of keys hangs on one rod just behind it, down to the floor. */
const KEY_RODS = Object.freeze([0, 6].map((i) => rod(`keys-rod${i ? 'R' : 'L'}`, [KEYS[i].pos[0], KEYS[i].pos[1] + 0.12, -0.06 - 0.02 - 0.006])));

// ---- forms ------------------------------------------------------------------------------------------------------------------
const SETS = {
  programs: (b) => { for (const p of PEDS) b.prop(p, 300, { k: 0.5 }); b.prop(SLATE, 300, { k: 0.4 }); for (const t of SUMS) b.prop(t, 700); b.prop(PRIMES, 300, { k: 1 }); b.prop(OTHERS, 300, { k: 0.6 }); b.prop(PEBBLES(0), 200, { k: 0.9 }); },
  'programs:cards': (b) => { SETS.programs(b); for (const c of CARDS) b.prop(c, 80, { k: 0.8 }); b.prop(POINTERS, 300, { k: 0.9 }); },
  windows: (b) => { for (let k = 1; k <= 12; k += 1) { b.prop(TILE(k, false), 120, { k: 0.5 }); b.prop(TNUM(k), 140); } },
  'windows:koan': (b) => { b.prop(SCROLL, 600, { k: 0.4 }); KOAN.forEach((_, i) => b.prop(KLINE(i), KOAN[i].length * 70)); },
  shrdlu: (b) => { KEYB.forEach((k) => b.prop(k, 60, { k: 0.5 })); KEYT.forEach((k) => b.prop(k, 120)); b.prop(TABLE2, 500, { k: 0.5 }); for (const o of TABLE.objects) b.prop(OBJ2(o), 120, { k: 0.8 }); },
  dna: (b) => { for (const l of LOOM) b.prop(l, 150); b.prop(DNA, 600); b.prop(BASES, 300, { k: 0.9 }); b.prop(READER(-4.4), 150); for (const l of chain(FOLD.length - 1)) b.prop(l, 60); b.prop(BENCH, 400, { k: 0.5 }); b.prop(PROT(0, 0), 150); b.prop(PROT(1, 0), 150); b.prop(WIRES, 300, { k: 0.8 }); },
  room: (b) => {
    b.prop(FLOOR, 1000, { k: 0.4 }); b.prop(BOTTLE, 300, { k: 0.5 });
    b.prop(tokenBody('dark', TOKENS.map((t) => t.p), 'stone', 1), 600, { k: 0.5 }); b.prop(tokenBody('lit', TOKENS.filter((t) => t.b).map((t) => t.p), 'gold', 2), 600, { k: 0.9 }); b.prop(BROOM(-5.5), 150);
    b.grains(Array.from({ length: 2200 }, (_, j) => { const a = grain(j, 186) * Math.PI * 2; const r = 0.4 + 3.6 * Math.sqrt(grain(j, 187)); return [r * Math.cos(a) * 1.25, -1.3 + grain(j, 188) * 1.2, r * Math.sin(a) * 0.55]; }), 'smoke', { k: 0.7 });
  },
  chutes: (b) => { for (const f of FRAME) b.prop(f, 300, { k: 0.5 }); b.prop(HOPPER, 300); for (const c of CHUTES) b.prop(c, 120); b.prop(STRIP, 400, { k: 0.5 }); b.grains(sandAlong(3000), 'sand', { k: 1.1 }); b.prop(HULL, 300, { k: 0.8 }); },
  'chutes:space': (b) => { SETS.chutes(b); b.grains(SAMPLES.map(spacePoint), 'sand', { k: 1.3 }); },
  goals: (b) => { for (const c of CHAMBERS) b.prop(c, 250, { k: 0.5 }); b.prop(TABLETOP, 700, { k: 0.5 }); for (const o of TABLE.objects) b.prop(OBJ(o), 150, { k: 0.8 }); b.prop({ id: 'thread', kind: 'tubes', material: 'thread', channel: 2, paths: [threadTo(4)], thick: 0.025 }, 600, { k: 0.9 }); b.prop(LENS(-3.6), 200, { k: 0.4 }); },
};

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep05d10',
  title: 'Where knowledge lives',
  scenes: [
    {
      id: 'programs', dur: 26, title: 'Three programs, one subject',
      beats: [
        { at: 0.4, say: 'Three programs about numbers: how much does each understand?' },
        { at: 4.4, say: 'One prints theorems of arithmetic in a fixed order, and understands nothing.' },
        { at: 8.6, say: 'Lenat\'s keeps layers of concepts: counting divisors, it singled out the primes.' },
        { at: 12.8, say: 'A third would tie numbers to heaps of pebbles: closest to understanding.' },
        { at: 17.0, say: 'Early AI stored knowledge as passive packets, like a chess board as a table.' },
        { at: 21.4, say: 'Figure: computers never forget? Ground: storing is not knowing, without a path.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(0, 0.4, 10.4, 0, 0.0, 9.6) }, { at: 17, ...cam(0, 1.0, 10.6, 0, 0.6, 9.8) }, { at: 26, ...cam(-0.5, 0.7, 10.6, -0.4, 0.0, 10.0) }],
        [[0, [0, 0.4, 0], 10.0]]),
      shots: [{ at: 0.4, key: 'programs', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 17.2, key: 'programs:cards', dur: 2.0, stagger: 0.3 }],
    },
    {
      id: 'thread', dur: 28, title: 'Data, and what acts',
      beats: [
        { at: 0.4, say: 'Is knowledge stored as passive facts, or does it act?' },
        { at: 4.6, say: 'In a cell, a thread of data is read into a chain that acts.' },
        { at: 9.4, say: 'The chain folds into a clamp that grips one kind of molecule.' },
        { at: 14.0, say: 'Two folded shapes cannot copy each other; a thread is easy to copy.' },
        { at: 18.8, say: 'Why not one molecule for both jobs? Crick left it open.' },
        { at: 23.4, say: 'A calculator knows how to add, at no address: only in wiring.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(-0.6, 0.6, 10.6, -0.4, 0.0, 10.0) }, { at: 28, ...cam(0.2, 0.8, 10.2, 0, 0.0, 10.0) }],
        [[0, [0, 0.3, 0], 10.0]]),
      shots: [{ at: 0.4, key: 'dna', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'scent', dur: 26, title: 'An axiom, like a scent',
      beats: [
        { at: 0.4, say: 'A theorem machine: one axiom, two rules, theorems up to six letters.' },
        { at: 5.0, say: 'Insert a second axiom: a moment\'s work.' },
        { at: 8.6, say: 'Its effect spreads like a scent, ring by ring of derivation.' },
        { at: 13.0, say: 'To replace it by its negation, every theorem that used it must go.' },
        { at: 17.6, say: 'A broom sweeps exactly those, and the old six remain.' },
        { at: 22.0, say: 'Store a memory under many handles: we never know the angle we need.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 2.6, 9.6, 0, -1.2, 10.6) }, { at: 26, ...cam(0.4, 2.8, 9.2, 0, -1.2, 10.6) }],
        [[0, [0, -0.6, 0], 10.6]]),
      shots: [{ at: 0.4, key: 'room', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'chutes', dur: 28, title: 'Chutes that sort sand into words',
      beats: [
        { at: 0.4, say: 'A grammar as chutes: sand falls, gates choose, words print at the foot.' },
        { at: 5.0, say: 'Choose the sentence\'s shape first; decisions trickle down to the words.', concept: 'recursive transition network' },
        { at: 9.8, say: 'With classes that must agree, a hungry otter eats, a ladder does not.' },
        { at: 14.4, say: 'Print a thousand, and the edges of the space are sensed: boredom.' },
        { at: 19.0, say: 'No gate can test truth: a grammar of true sentences would decide truth.' },
        { at: 23.8, say: 'The meaning is supplied by the reader, not by the chutes.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0.4, 0.6, 11.0, 0.6, 0.4, 10.2) }, { at: 28, ...cam(0.8, 0.8, 10.6, 0.8, 0.4, 10.2) }],
        [[0, [0.9, 0.7, 0], 9.6]]),
      shots: [{ at: 0.4, key: 'chutes', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 14.6, key: 'chutes:space', dur: 2.6, stagger: 0.4 }],
    },
    {
      id: 'chambers', dur: 30, title: 'Goals, and the thread rewinds',
      beats: [
        { at: 0.4, say: 'A red cube which holds a pyramid: five goals in a row of chambers.' },
        { at: 4.6, say: 'The thread runs on while goals hold, and rewinds at a dead end.', concept: 'push and pop' },
        { at: 7.6, say: 'B1 is a red cube, but holds no pyramid: back up, try again.' },
        { at: 11.4, say: 'B2 is green: it fails in the second chamber.' },
        { at: 15.0, say: 'B3 holds P2: the thread runs through all five and stays.' },
        { at: 21.4, say: 'Parsing leans on the world: a phrase with no referent is regrouped.' },
        { at: 26.0, say: 'Where the work happens is still the hardest open question.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(-0.4, 0.6, 11.6, -0.2, 0.2, 10.4) }, { at: 30, ...cam(0.0, 0.8, 11.2, 0, 0.2, 10.4) }],
        [[0, [-0.3, 0.6, 0], 9.0]]),
      shots: [{ at: 0.4, key: 'goals', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'windows', dur: 28, title: 'A window onto a lower level',
      beats: [
        { at: 0.4, say: 'A little Turing test: twelve sentences, three of them written by people.' },
        { at: 4.6, say: 'The human three came from an art journal: dense, abstract, with scant images.' },
        { at: 9.0, say: 'The machine\'s best are lucid, yet no one meant them: no picture behind them.' },
        { at: 13.4, say: 'A koan program chained masters, bowls and huts by one recursive procedure.' },
        { at: 17.8, say: 'A bug printed a node\'s inner name, G0025, in place of a word.' },
        { at: 22.4, say: 'A window onto a lower level; our neurons never print their labels.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(0, 0.8, 11.0, 0, 0.6, 9.2) }, { at: 28, ...cam(0.3, 0.7, 10.6, 0, 0.6, 9.2) }],
        [[0, [0, 0.8, 0], 9.0]]),
      shots: [{ at: 0.4, key: 'windows', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 13.6, key: 'windows:koan', dur: 2.6, stagger: 0.4 }],
    },
    {
      id: 'shrdlu', dur: 26, title: 'The name, the word "the", and ten',
      beats: [
        { at: 0.4, say: 'SHRDLU\'s name: twelve keys a typesetter ran down to fill a botched line.' },
        { at: 4.8, say: 'They were taken for the commonest letters; modern counts reorder the tail.' },
        { at: 9.2, say: 'The word "the" sends a search for one object: two red blocks fit.' },
        { at: 13.6, say: 'Nothing fits "the blue pyramid on a block": the parse is split another way.' },
        { at: 18.0, say: 'SHRDLU takes no numerals and counts to ten, on arithmetic hardware.' },
        { at: 22.0, say: 'Handle the, of, and, a, to fully, and AI is solved, the author guesses.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(-0.6, 0.6, 10.6, -0.4, 0.2, 9.6) }, { at: 26, ...cam(0.0, 0.7, 10.6, 0, 0.2, 9.6) }],
        [[0, [-0.4, 0.4, 0], 8.8]]),
      shots: [{ at: 0.4, key: 'shrdlu', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Knowledge representation and reasoning, Central dogma of molecular biology, Backtracking, SHRDLU, Planner (programming language), Automated Mathematician, Etaoin shrdlu and Letter frequency, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/SHRDLU',
  note: 'A deep dive of episode 5 for chapter XVIII. Captions, the grammar, the theorem machine and the blocks table are our own; every count, sentence and trace is computed. No sentence of the book, of its little Turing test, of the koan program or of Winograd\'s dialogue is shown; the twelve tiles carry numbers only, the koan chain and the memory cards are our own toys.',
});

// ---- the cast and its proofs -------------------------------------------------------------------------------------------------
const SPACE = sentenceSpace();
const TABLES = Array.from({ length: 24 }, (_, i) => randomTable(rng(4400 + i)));
const PROOFS2 = {
  'recursion.layers': P('the printer\'s first 30 lines are all true sums in its fixed order; among 1 to 30 the numbers with exactly two divisors are exactly the primes; two heaps of 2 and 3 pebbles make 5', () => {
    const lines = sumLines(30); const r = every(lines, (x) => (x.text === `${'S'.repeat(x.n)}0+${'S'.repeat(x.m)}0=${'S'.repeat(x.n + x.m)}0`) || x.text);
    if (!r.ok) return r; const q = every(NUMS, (k) => (divisors(k) === 2) === isPrime(k) || `k ${k}`);
    return q.ok && pebbles(1).length === 5 ? { ok: true, cases: 60 } : { ok: false, cases: 60, fault: q.fault ?? 'pebbles' };
  }),
  'recursion.window': P('of all 220 ways to pick three of twelve sentences exactly one picks the three human ones; our cascade prints a word for every node that has one and the atom name for the one that does not', () => {
    if (PICKS.length !== choose(12, 3) || PICKS.filter((h) => h === 3).length !== 1) return { ok: false, cases: PICKS.length, fault: 'picks' };
    const lines = cascade(NODES); return lines.length === 4 && lines.at(-1).endsWith('G0025') && lines.slice(0, 3).every((x) => !/G00/.test(x)) ? { ok: true, cases: PICKS.length } : { ok: false, cases: PICKS.length, fault: 'cascade' };
  }, { cases: 220, domain: 'all 220 three-sentence picks of the little Turing test' }),
  'recursion.the': P('on our table and 24 random ones, "the" finds a referent exactly when one object fits, for three descriptions; number words one to ten count and 14 numerals or larger words do not', () => {
    const r = every([TABLE, ...TABLES], (t) => Object.values(FIT).every((fit) => refer(t, fit).unique === (t.objects.filter(fit).length === 1)) || 'disagrees');
    if (!r.ok) return r; const bad = ['11', '12', '0', '3', '7', '10', 'eleven', 'twelve', 'zero', 'dozen', 'hundred', 'twenty', 'thirty', 'million'];
    const ok = NUMWORDS.every((w, i) => countWord(w) === i + 1) && bad.every((w) => countWord(w) === null);
    return ok ? { ok: true, cases: r.cases * 3 + 24 } : { ok: false, cases: 24, fault: 'counting' };
  }),
};
export const PROOFS = Object.freeze({
  ...PROOFS2,
  'recursion.axiom': P('in the toy theorem machine, with one axiom 6 theorems hold; adding a second gives every string of a and b up to six letters, and exactly the rest need it', () => {
    const all = []; for (let L = 1; L <= MAXLEN; L += 1) for (let k = 0; k < 2 ** L; k += 1) all.push([...Array(L)].map((_, i) => ((k >> i) & 1 ? 'b' : 'a')).join(''));
    return every(all, (s) => (WITH.has(s) && (BASE.has(s) === !s.includes('b')) && (needB.includes(s) === s.includes('b'))) || s);
  }, { cases: 126, domain: 'all 126 strings of a and b of length 1 to 6' }),
  'recursion.grammar': P(`1000 generated sentences all agree in class, and the class rules allow exactly ${SPACE} of all ${ALL} sentences of the form`, () => {
    const r = every(SAMPLES, (s) => okS(s.a1, s.n1, s.v, s.a2, s.n2) || s.text); return r.ok && SPACE > 0 && SPACE < ALL ? r : { ok: false, cases: r.cases, fault: r.fault ?? 'space' };
  }),
  'recursion.backtrack': P('backtracking through the five goals finds a red cube holding a pyramid exactly when brute force over all pairs does, on our table and on 24 random tables', () => every([TABLE, ...TABLES], (t) => (Boolean(solveGoals(t).found) === brute(t)) || 'disagrees')),
  'recursion.cell': P('the folded chain is let out one link per step of the reader along the thread, and at the end the clamp is whole', () => every(Array.from({ length: 24 }, (_, i) => 4 + i * 0.4), (t) => { const k = Math.round(Math.max(0, Math.min(1, (t - 4.6) / 8)) * (FOLD.length - 1)); return (chain(k).length === k && chain(FOLD.length - 1).length === FOLD.length - 1) || `t ${t}`; })),
});
export const CAST = Object.freeze([
  part('layers of knowledge', 'onion', 'gold', 'programs', 'one subject held with more and more layers of concepts and experience', 'layer under layer around the same core',
    'recursion.layers', 'an onion\'s layers are alike; each layer of knowledge is a different kind of thing about the numbers'),
  part('data read into action', 'thread', 'thread', 'thread', 'a passive string of data is read, step by step, into a part that acts', 'a thread followed bead by bead',
    'recursion.cell', 'a thread only leads; DNA\'s reading builds the very machines that read it'),
  part('an axiom\'s reach', 'echo', 'smoke', 'scent', 'a new axiom reaches further theorems ring by ring of derivation', 'an echo spreading outwards from a call, fainter with distance',
    'recursion.axiom', 'an echo fades with distance; a derived theorem is as true at ring six as at ring one'),
  part('a grammar of gates', 'labyrinth', 'brass', 'chutes', 'a sentence is chosen top down through branching networks', 'paths that branch and branch again inside a maze',
    'recursion.grammar', 'a maze has walls; the grammar has class rules, and still no gate for truth'),
  part('backtracking', 'thread', 'thread', 'chambers', 'a search lays down its choices and takes back the latest one at a dead end', 'a thread unwound into a maze and wound back to the last turning',
    'recursion.backtrack', 'a thread is wound back by hand; the program rebuilds its rooms from the data at every choice'),
  part('the chambers of goals', 'labyrinth', 'stone', 'chambers', 'each goal is a room the search must pass through, in order', 'rooms of a labyrinth entered one after another',
    'recursion.backtrack', 'these rooms exist only while a choice is live; the program is the whole knot, not one strand'),
]);

// ---- labels and bodies ---------------------------------------------------------------------------------------------------------
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'programs') {
    L('p1', 'prints in a fixed order', [-3.4, 1.55, 0], { alpha: fade(local, 1.6, 2.4, 16.8, 17.2) });
    L('p2', 'Lenat\'s AM: layers of concepts', [0, 2.05, 0], { alpha: fade(local, 2.0, 2.8, 16.8, 17.2) });
    L('p3', 'numbers tied to things', [3.4, 1.55, 0], { alpha: fade(local, 2.4, 3.2, 16.8, 17.2) });
    L('none', 'no notion of what a sum is', [-3.4, -0.95, 0.7], { tone: 'dim', alpha: fade(local, 5.4, 6.2, 8.4, 8.8) }); // each program's verdict gives way to the next's
    L('prime', `${PRIMES.points.length} of 30 have exactly two divisors: the primes`, [0, -0.95, 0.7], { tone: 'gold', alpha: fade(local, 9.4, 10.2, 12.8, 13.4) });
    L('peb', '2 pebbles and 3 pebbles: one heap of 5', [3.4, -0.95, 0.7], { alpha: fade(local, 13.6, 14.4, 16.6, 17.0) });
    L('chess', 'a board stored as an 8 by 8 table of entries: passive data', [0, 2.75, 0.4], { tone: 'dim', alpha: fade(local, 17.6, 18.4, 21.0, 21.4) });
    L('reach', `${REACHABLE.filter(Boolean).length} of ${REACHABLE.length} cards reachable: ${REACHABLE.filter((x) => !x).length} stored, forgotten`, [0, 1.35, 0.4], { tone: 'ember', alpha: end(21.8, 22.6) });
  }
  if (scene.id === 'thread') {
    L('dna', 'data: a thread of bases', [-2.4, 1.75, 0], { alpha: end(1.6, 2.4) }); L('clamp', 'action: a folded chain', [1.1, 1.0, 0], { alpha: end(10.0, 10.8) });
    L('two', 'easy to copy, compact, recombined · acts in three dimensions', [-1.0, 2.4, 0], { tone: 'dim', alpha: fade(local, 14.4, 15.2, 22.6, 23.0) });
    L('calc', 'know-how in wiring, at no memory address', [4.2, 1.5, 0], { tone: 'ember', alpha: end(23.8, 24.6) });
  }
  if (scene.id === 'scent') {
    const ring = Math.max(0, Math.min(RINGS.length - 1, Math.floor((local - 8.6) / 1.0)));
    L('base', `one axiom: ${BASE.size} theorems`, [-3.8, -0.2, 0], { alpha: end(1.0, 1.8) });
    L('with', local < 8.6 ? 'second axiom inserted' : `ring ${ring}: ${RINGS.slice(0, ring + 1).flat().filter((s) => !BASE.has(s)).length} of ${needB.length} reached`, [0, 1.3, 0], { tone: 'gold', size: 'sm', alpha: end(5.2, 6.0) });
    L('sweep', `negate it: sweep exactly ${needB.length}, keep ${BASE.size}`, [0, 0.6, 0], { tone: 'ember', alpha: end(13.4, 14.2) });
    L('pointer', 'forgetting may be losing a high-level pointer, not the low-level trace', [0, 2.0, 0], { tone: 'dim', alpha: end(22.4, 23.2) });
  }
  if (scene.id === 'chutes') {
    L('space', `the class rules allow ${SPACE} of ${ALL} sentences`, [-0.5, 3.5, 0], { tone: 'gold', alpha: fade(local, 10.0, 10.8, 18.8, 19.2) });
    L('k1000', `1000 printed: all agree in class`, [-0.5, 3.0, 0], { alpha: fade(local, 15.0, 15.8, 18.8, 19.2) });
    L('truth', 'a gate for "true": none can be built (Church, Tarski)', [-0.5, 3.5, 0], { tone: 'ember', alpha: end(19.4, 20.2) });
    L('com', 'Comenius, 1633: false sentences would be ungrammatical', [-0.5, 3.0, 0], { tone: 'dim', alpha: fade(local, 20.4, 21.2, 23.6, 24.0) });
    L('music', 'notes by a grammar alone would need a grammar of the listener\'s mind', [-0.5, 3.0, 0], { tone: 'dim', alpha: end(24.2, 25.0) });
  }
  if (scene.id === 'windows') {
    const shown = local > 5.0 && local < 13.4;
    if (local < 13.6) for (const [k, t] of [[2, 'human, from an art journal'], [5, 'machine: past meaning'], [8, 'machine: typical'], [11, 'machine: lucid']]) L(`k${k}`, t, [tileAt(k)[0], tileAt(k)[1] - 0.5, 0.2], { tone: k <= 3 ? 'gold' : 'light', alpha: fade(local, 5.4 + k * 0.1, 6.2 + k * 0.1, 12.8, 13.2) });
    L('odds', `guess three at random: 1 chance in ${PICKS.length} to find all three; ${(PICKS.reduce((a, h) => a + h, 0) / PICKS.length).toFixed(2)} humans found on average`, [0, 2.55, 0.2], { tone: 'gold', alpha: fade(local, 1.6, 2.4, shown ? 99 : 4.8, shown ? 99 : 5.2) });
    L('empty', 'its words were as empty as p and q', [0, 3.0, 0.2], { tone: 'dim', alpha: fade(local, 10.0, 10.8, 13.0, 13.4) });
    L('chain', 'our toy chain by one recursive procedure, not the program\'s output', [-0.2, 2.15, 0.2], { tone: 'dim', alpha: fade(local, 15.4, 16.2, 22.0, 22.4) });
    L('atom', 'G0025: a node\'s inner name, printed by mistake', [-0.2, 1.3 - (KOAN.length - 1) * 0.55 - 0.45, 0.3], { tone: 'ember', alpha: end(18.4, 19.2) });
  }
  if (scene.id === 'shrdlu') {
    const same = [...LINO].filter((c, i) => MODERN[i] === c).length;
    L('lino', 'a typesetting machine\'s first two columns', [-3.6, 2.35, 0], { alpha: fade(local, 1.4, 2.2, 8.8, 9.2) });
    L('mod', `one modern count: ${[...MODERN].join(' ')} · same place: ${same} of 12`, [-3.6, -1.55, 0.3], { tone: 'gold', alpha: fade(local, 5.4, 6.2, 17.4, 17.8) });
    const red = refer(TABLE, FIT.red); const blue = refer(TABLE, FIT.bluePyrOnBlock);
    L('the1', `"the red block": ${red.count} fit (${red.ids.join(', ')}), not unique`, [SHX, 1.3, 0], { tone: 'ember', alpha: fade(local, 9.8, 10.6, 13.4, 13.8) });
    L('the2', `"the blue pyramid on a block": ${blue.count} fit, so regroup the phrase`, ([SHX, 1.3, 0]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'ember', alpha: fade(local, 14.0, 14.8, 17.6, 18.0) });
    L('count', `understood: ${NUMWORDS.map((w) => countWord(w)).join(' ')} · "12": ${countWord('12') ?? 'not understood'}`, ([SHX, 1.3, 0]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'gold', alpha: fade(local, 18.4, 19.2, 21.6, 22.0) });
    L('five', 'commonest nouns, by the book\'s source (unchecked): time, people, way, water, words', ([SHX, 1.3, 0]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'light', alpha: end(22.6, 23.4) });
  }
  if (scene.id === 'chambers') {
    GOALS.forEach((g, i) => L(`g${i}`, g, [CH_X(i), CH_Y + 0.75 + (i % 2) * 0.45, 0], { tone: 'light', alpha: end(1.0 + i * 0.3, 1.8 + i * 0.3) }));
    const k = stepAt(local); const e = k >= 0 ? SOLVE.log[k] : null;
    if (e) L('step', `${GOALS[e.goal]} with X1 = ${e.x1}${e.x2 ? `, X2 = ${e.x2}` : ''}: ${e.ok ? 'holds' : 'fails, back up'}`, [-0.6, 0.6, 0], { tone: e.ok ? 'gold' : 'ember', size: 'sm', alpha: end(0, 0.4) });
    for (const o of TABLE.objects) L(`o${o.id}`, o.id, [o.x + (o.kind === 'pyramid' && !o.on ? 0 : 0.55), -0.6 + (o.on ? 0.7 : 0), 0.4], { tone: 'dim', alpha: end(2.0, 2.8), lang: 'zxx' });
    L('found', SOLVE.found ? `found: ${SOLVE.found.join(' holds ')} · ${SOLVE.log.length} steps` : 'none', [-0.6, 0.1, 0], { tone: 'gold', alpha: end(ST_T0 + SOLVE.log.length * ST_DT, ST_T0 + SOLVE.log.length * ST_DT + 0.8) });
    L('parse', 'a phrase that names nothing on the table is split another way', [-0.6, -2.4, 0.6], { tone: 'dim', alpha: end(22.0, 22.8) });
  }
  return out;
}
function bodiesAt(scene, local) {
  if (scene.id === 'programs') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const u = Math.max(0, Math.min(1, (local - 13.2) / 2.4)); const c = solidity(local, 19.4, scene.dur + 0.05);
    return [...PEDS.map((p) => on(p, s)), on(SLATE, s), ...PROGRAM_LEGS.map((x) => on(x, s)), ...SUMS.map((t) => on(t, s)), on(PRIMES, s, { float: LATTICE }), on(OTHERS, s, { float: LATTICE }), on(PEBBLES(u), s), ...CARDS.map((x) => on(x, c)), on(POINTERS, c)];
  }
  if (scene.id === 'windows') {
    const s = solidity(local, 2.8, 13.65); const k = solidity(local, 16.4, scene.dur + 0.05); const shown = local > 5.0;
    return [...Array.from({ length: 12 }, (_, i) => on(TILE(i + 1, shown), s)), ...TILE_RODS.map((x) => on(x, s)), ...SCROLL_LEGS.map((x) => on(x, k)), ...Array.from({ length: 12 }, (_, i) => on(TNUM(i + 1), s)), on(SCROLL, k), ...KOAN.map((_, i) => on(KLINE(i), k))];
  }
  if (scene.id === 'shrdlu') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const red = local > 9.6 && local < 13.8; const blue = local > 13.8 && local < 18;
    const mark = red ? refer(TABLE, FIT.red).ids : blue ? TABLE.objects.filter((o) => o.kind === 'pyramid').map((o) => o.id) : [];
    return [...KEYB.map((k) => on(k, s)), ...KEY_RODS.map((k) => on(k, s)), ...KEYT.map((k) => on(k, s)), on(TABLE2, s), ...TABLE2_LEGS.map((x) => on(x, s)), ...TABLE.objects.map((o) => on(OBJ2(o), s)),
      on({ id: 'refmark', kind: 'spheres', material: 'gold', channel: 2, radius: 0.09, points: mark.length ? mark.map((id) => { const o = OBJ2(TABLE.objects.find((x) => x.id === id)); return [o.pos[0], o.pos[1] + 0.6, 0.3]; }) : [[0, -9, 0]], float: MARKER }, mark.length ? s : 0)];
  }
  if (scene.id === 'thread') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const k = Math.round(Math.max(0, Math.min(1, (local - 4.6) / 8)) * (FOLD.length - 1)); const apart = local > 14.4 ? settle(0, 0.5, local - 14.4, 1.6) : 0;
    return [...LOOM.map((l) => on(l, s)), on(DNA, s), on(BASES, s), on(READER(readerX(local)), s), ...chain(FOLD.length - 1).map((l, i) => on(l, i < k ? s : 0)), on(BENCH, s), ...BENCH_LEGS.map((x) => on(x, s)), on(PROT(0, -apart), s), on(PROT(1, apart), s), on(WIRES, solidity(local, 23.4, scene.dur + 0.05)), ...WIRE_LEGS.map((x) => on(x, solidity(local, 23.4, scene.dur + 0.05)))];
  }
  if (scene.id === 'scent') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const ring = local < 8.6 ? -1 : Math.floor((local - 8.6) / 1.0); const sx = broomX(local);
    const swept = (t) => t.b && local > 17.5 && t.p[0] < sx; const isLit = (t) => t.b && t.d <= ring && !swept(t); const lit = TOKENS.filter(isLit);
    return [on(FLOOR, s), ...FLOOR_LEGS.map((x) => on(x, s)), on(BOTTLE, s), on(tokenBody('dark', TOKENS.filter((t) => !isLit(t) && !swept(t)).map((t) => t.p), 'stone', 1), s), on(tokenBody('lit', lit.map((t) => t.p), 'gold', 2), lit.length ? s : 0), on(BROOM(sx), local > 17.3 && local < 21.4 ? 1 : 0, Math.abs(sx) > 5.1 ? { float: 'the broom carried in from beside the floor' } : {})];
  }
  if (scene.id === 'chutes') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const k = Math.max(0, Math.min(5, Math.floor((local - 4.0) / 2.6)));
    return [...FRAME.map((f) => on(f, s)), on(HOPPER, s), ...CHUTES.map((c) => on(c, s)), on(STRIP, s), on(PRINT(k), local > 4.0 ? s : 0), on(HULL, solidity(local, 16.0, scene.dur + 0.05))];
  }
  if (scene.id === 'chambers') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const k = stepAt(local); const e = k >= 0 ? SOLVE.log[k] : null;
    const reach = !e ? -1 : e.ok ? e.goal : e.goal - 1; const done = k === SOLVE.log.length - 1 && e.ok;
    const sweep = local > 21.6 ? -3.6 + Math.min(1, (local - 21.6) / 3.0) * 6.0 : -3.6;
    const lens = local > 21.6 ? solidity(local, 21.6, scene.dur + 0.05) : 0;
    const out = [...CHAMBERS.map((c, i) => on(c, s, i <= reach ? { tint: done ? '#8a7a4a' : '#6a6457' } : {})), ...CHAMBER_LEGS.map((x) => on(x, s)), on(TABLETOP, s), ...TABLE_LEGS.map((x) => on(x, s)), ...TABLE.objects.map((o) => on(OBJ(o), s)), on(LENS(sweep), lens), on(LENS_STAND(sweep), lens)];
    const THREAD = 'a diagram: the thread through the goals met so far';
    if (reach >= 0) out.push(on({ id: `thread${reach}`, kind: 'tubes', material: 'thread', channel: 2, paths: [threadTo(reach)], thick: 0.025, float: THREAD }, s));
    else out.push(on({ id: 'thread0', kind: 'tubes', material: 'thread', channel: 2, paths: [threadTo(0)], thick: 0.025, float: THREAD }, 0));
    if (e) { const b = TABLE.objects.find((o) => o.id === e.x1); out.push(on({ id: 'mark1', kind: 'spheres', material: 'gold', channel: 2, radius: 0.1, points: [[b.x, -0.7, 0.5]], float: MARKER }, s)); }
    return out;
  }
  return [];
}

const filmOf = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  programs: { text: "our toy memory cards", up: 0.86 },
  windows: { text: "our toy koan chain", up: 0.86 },
  shrdlu: { text: "our toy blocks table", up: 0.86 },
  scent: { text: "our toy theorem machine", up: 0.86 },
  chutes: { text: "our toy grammar", up: 0.86 },
  chambers: "our toy blocks table",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
