/**
 * Station gf22 (book gebf): every count, table and list its films show, computed once from js/core/gebf/groups.js,
 * gf22-cinema.js and js/core/geb/canon.js. Only inputs are typed here (which group, which theme, which colours); each shown
 * value is computed from the object its scene draws.
 */
import * as G from '../../../../core/gebf/groups.js';
import * as C from '../../../../core/gebf/gf22-cinema.js';
import { transpose, invert, retrograde, augment, crab, isCrabPalindrome, totalBeats } from '../../../../core/geb/canon.js';

export { G, C };
const k = (p) => p.join('');
export const name = C.nameOf;
export const R = G.GENERATORS.r; export const S = G.GENERATORS.s;
export const MOVES = Object.freeze(C.NAMES.map((n) => n.perm));

// ---- socket ------------------------------------------------------------------------------------------------------------------
/** Of the 24 reshufflings of the four corners, those that keep every distance. */
export const ALL_PERMS = G.symmetricGroup(4).length;
export const ISOMETRIES = G.isometriesOf(G.squareDistances()).length;
export const BAD = Object.freeze([0, 2, 1, 3]);
/** The bad reshuffling sends the side 0-1 onto the diagonal 0-2: its length goes from 1 to √2. */
export const BAD_STRETCH = (() => { const d = G.squareDistances(); return { from: d[0][1], to: d[BAD[0]][BAD[1]] }; })();
export const D4_ORDER = G.D4.length;
export const RS = name(G.compose(R, S)); export const SR = name(G.compose(S, R));
export const RS_PERM = k(G.compose(R, S)); export const SR_PERM = k(G.compose(S, R));
export const TABLE = C.cayleyNames(MOVES);
export const LATIN = G.isLatin(G.cayley(MOVES));
export const PAIRS4 = G.commutingPairs(G.D4); export const PAIRS3 = G.commutingPairs(G.D3);
export const RECT = Object.freeze(G.isometriesOf(G.rectangleDistances()).map(name));

// ---- undo ------------------------------------------------------------------------------------------------------------------
export const SUB = C.subtract;
/** (s∘r)⁻¹ against r⁻¹∘s⁻¹ (right) and s⁻¹∘r⁻¹ (wrong). */
export const SOCKS = Object.freeze({ inv: name(G.inverse(G.compose(S, R))), right: name(G.compose(G.inverse(R), G.inverse(S))), wrong: name(G.compose(G.inverse(S), G.inverse(R))), rInv: name(G.inverse(R)), sInv: name(G.inverse(S)) });

// ---- trays -------------------------------------------------------------------------------------------------------------------
export const SUBS = G.subgroups(G.D4);
export const SUB_ORDERS = Object.freeze(SUBS.map((h) => h.length).sort((a, b) => a - b));
export const ORDERS = Object.freeze(MOVES.map((p) => G.order(p)));
export const ORDER_COUNT = Object.freeze([1, 2, 4].map((o) => ORDERS.filter((x) => x === o).length));
export const REFLECTIONS = Object.freeze(MOVES.filter((p) => C.poseOf(p).flip));
export const REFL_CLOSED = G.isSubgroup(G.D4, REFLECTIONS);
/** Two reflections whose composite lies outside the tray: the first pair found, and what it lands on. */
export const SPILL = (() => { for (const a of REFLECTIONS) for (const b of REFLECTIONS) { const c = G.compose(a, b); if (G.order(c) === 4) return { a: name(a), b: name(b), c: name(c) }; } return null; })();
export const H2 = Object.freeze([G.identity(4), [...S]]);
export const COSETS2 = Object.freeze(G.cosets(MOVES, H2).map((c) => c.map(name)));
export const ROT = Object.freeze(MOVES.slice(0, 4));
export const COSETS4 = Object.freeze(G.cosets(MOVES, ROT).map((c) => c.map(name)));
export const LAG = G.lagrange(G.D4, H2);
export const A4 = G.alternatingGroup(4);
export const A4_SUBS = G.subgroups(A4);
export const A4_ORDERS = Object.freeze([...new Set(A4_SUBS.map((h) => h.length))].sort((a, b) => a - b));
export const A4_SIX = A4_SUBS.filter((h) => h.length === 6).length;
export const LAG_SWEEP = C.lagrangeSweep();
export const LAG_BY = Object.freeze(['D4', 'D3', 'ℤ12', 'D6'].map((g) => LAG_SWEEP.filter((x) => x.group === g).length));
export const LAG_OK = LAG_SWEEP.filter((x) => x.divides && x.equalSizes && x.disjoint && x.covers && x.index * x.sub === x.order).length;

// ---- clock -------------------------------------------------------------------------------------------------------------------
export const GENS12 = Object.freeze(G.generatorsZn(12));
/** The hours reached from 0 by jumps of j. */
export const reached = (j) => { const out = []; let x = 0; do { out.push(x); x = (x + j) % 12; } while (x !== 0); return out; };
export const Z12 = G.cyclicGroup(12);
export const Z12_SUBS = G.subgroups(Z12);
export const Z12_ORDERS = Object.freeze(Z12_SUBS.map((h) => h.length).sort((a, b) => a - b));
export const Z12_CYCLIC = Z12_SUBS.filter((h) => G.isCyclic(h)).length;
export const D4_CYCLIC = G.isCyclic(G.D4);
export const D4_MAX_ORDER = Math.max(...ORDERS);

// ---- actions: the cube -------------------------------------------------------------------------------------------------------
export const CUBE = G.cubeRotations();
export const CUBE_ORBIT = G.orbit(CUBE, 0).length; export const CUBE_STAB = G.stabiliser(CUBE, 0).length;
export const CORNER = C.cubeCorners();
export const CORNER_ORBIT = G.orbit(CORNER, 0).length; export const CORNER_STAB = G.stabiliser(CORNER, 0).length;
export const CUBE_FULL = G.cubeSymmetries();
export const FULL_ORBIT = G.orbit(CUBE_FULL, 0).length; export const FULL_STAB = G.stabiliser(CUBE_FULL, 0).length;

// ---- dive 1: necklaces ---------------------------------------------------------------------------------------------------
export const C4 = G.cyclicGroup(4);
export const FIX2 = Object.freeze(G.fixedCounts(C4, 2)); export const FIX3 = Object.freeze(G.fixedCounts(C4, 3));
export const NECK2 = G.burnside(C4, 2); export const NECK3 = G.burnside(C4, 3);
export const BRACE2 = G.burnside(G.D4, 2); export const BRACE3 = G.burnside(G.D4, 3);
export const SQUARE4 = G.burnside(G.D4, 4);
export const COLOURINGS = 2 ** 4; export const NAIVE = COLOURINGS / C4.length;
export const CUBE_CLASSES = C.cubeFixedClasses(2);
export const CUBE2 = G.cubeFaceColourings(2); export const CUBE3 = G.cubeFaceColourings(3);
export const SWEEP = C.burnsideSweep();
export const SWEEP_OK = SWEEP.filter((x) => x.burnside === x.brute).length;
/** The 16 colourings of four beads (bead i is colour (m >> i) & 1), grouped into their orbits under the quarter turn. */
export const NECKLACES = (() => {
  const seen = new Set(); const out = [];
  for (let m = 0; m < 16; m += 1) {
    if (seen.has(m)) continue;
    const orbit = []; let x = m;
    for (let t = 0; t < 4; t += 1) { if (!orbit.includes(x)) orbit.push(x); x = ((x << 1) | (x >> 3)) & 15; }
    orbit.forEach((y) => seen.add(y)); out.push(Object.freeze(orbit));
  }
  return Object.freeze(out);
})();
export const beadsOf = (m) => [0, 1, 2, 3].map((i) => (m >> i) & 1);
/** The colourings each turn of the table leaves unchanged. */
export const FIXED_BY = Object.freeze(C4.map((p) => [...Array(16).keys()].filter((m) => { const b = beadsOf(m); return p.every((v, i) => b[v] === b[i]); })));

// ---- dive 2: the roll -------------------------------------------------------------------------------------------------------
export const THEME = Object.freeze([60, 62, 64, 65, 67]);
export const KLEIN = G.klein([...THEME]);
const line = (t) => t.map((midi) => ({ midi, beats: 1 }));
const pitches = (l) => l.map((n) => n.midi);
export const T5I = Object.freeze(pitches(transpose(invert(line(THEME), 60), 5)));
export const IT5 = Object.freeze(pitches(invert(transpose(line(THEME), 5), 60)));
export const T5T9 = (() => { const a = pitches(transpose(transpose(line(THEME), 5), 9)); return { pitches: a, mod: a.map((p, i) => ((p - THEME[i]) % 12 + 12) % 12) }; })();
export const AUG = Object.freeze([0, 1, 2, 3].map((n) => { let l = line(THEME); for (let i = 0; i < n; i += 1) l = augment(l, 2); return totalBeats(l); }));
/** The crab canon of the theme: canon.js checks that its lower voice is the upper read backwards; a pair that is not, fails. */
export const CRAB = (() => { const c = crab(line(THEME)); return { upper: pitches(c.upper), lower: pitches(c.lower), isCrab: isCrabPalindrome(c), notCrab: isCrabPalindrome({ upper: c.upper, lower: transpose(c.upper, 7) }) }; })();
/** A theme equal to its own retrograde makes a degenerate crab: both voices the same. */
export const PAL = Object.freeze([60, 64, 67, 64, 60]);
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const THEME_IS_PAL = same(THEME, pitches(retrograde(line(THEME))));
export const PAL_IS_PAL = same(PAL, pitches(retrograde(line(PAL))));
export const SEEDED = G.seededThemes(20, 22);
export const SEEDED_COMMUTE = SEEDED.filter((t) => G.klein(t).commute).length;
export const NOTE = (p) => ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][p % 12];
export const RETRO = Object.freeze(pitches(retrograde(line(THEME))));
