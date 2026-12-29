/**
 * Station gf24 (book gebf): every value its films show, computed once from js/core/gebf/life.js and gf24-cinema.js (and, read-only,
 * js/core/geb/minds-cinema.js). Only inputs are typed here (which rules, which rows, which seeds); each shown value is computed from
 * the object its scene draws. Shown decimals round half up (js/core/cmrb/round.js).
 */
import * as L from '../../../../core/gebf/life.js';
import * as C from '../../../../core/gebf/gf24-cinema.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { colony, shortShare, PARAMS as ANT } from '../../../../core/geb/minds-cinema.js';
import { live } from '../../../../core/geb/automaton.js';

export { L, C, fmt, ANT };
const rd = (x, d = 3) => fmt(x, d);

// ---- lanterns: windows, rule numbers, rule 90 -------------------------------------------------------------------------------------
export const RULES = L.RULE_COUNT;
export const WINDOWS = C.WINDOWS.map(C.windowText);
export const OUT90 = C.outputs(90);
export const BITS90 = L.ruleBits(90); export const BITS30 = L.ruleBits(30); export const BITS184 = L.ruleBits(184); export const BITS110 = L.ruleBits(110);
/** The place values of rule 90's ones, highest first (64 + 16 + 8 + 2). */
export const SUM90 = Object.freeze(OUT90.map((b, i) => b * 2 ** (7 - i)).filter(Boolean));
export const XOR90 = L.isXorOfNeighbours(90);
export const CLASSES = L.equivalenceClasses();
export const CLASS_COUNT = CLASSES.length;
export const CLASS_SIZES = Object.freeze([1, 2, 4].map((k) => CLASSES.filter((c) => c.length === k).length));
export const MIRROR110 = L.mirrorRule(110); export const COMPL110 = L.complementRule(110);
/** The three rails of the lantern scene: rows 0..2 of rule 90 on nine lanterns. */
export const RAIL_ROWS = Object.freeze(C.rows(90, 2, 9).map((r) => Object.freeze(r)));

// ---- the tapestry: rule 90 rows 0..16 ----------------------------------------------------------------------------------------------
export const STEPS = 16; export const WIDTH = 2 * STEPS + 3;
export const R90 = Object.freeze(C.rows(90, STEPS).map((r) => Object.freeze(r)));
export const COUNTS = Object.freeze(R90.map(live));
export const COUNTS64 = Object.freeze(L.rule90Counts(64));
export const POW_OK = COUNTS64.filter((c, n) => c === 2 ** L.popcount(n)).length;
export const PASCAL_OK = L.rule90IsPascalMod2(64);
export const ROW4 = Object.freeze(C.binomialRow(4));

// ---- rule 30 and rule 184 -----------------------------------------------------------------------------------------------------------
export const R30 = Object.freeze(C.rows(30, STEPS).map((r) => Object.freeze(r)));
export const CENTRE30 = L.centreColumn(30, 17).join('');
export const ONES1000 = L.centreColumn(30, 1000).filter((b) => b === 1).length;
/** Our road: a ring of 35 cells seeded by a fixed list (every third and fifth cell a car), run 16 steps by rule 184. */
export const ROAD0 = Object.freeze(Array.from({ length: WIDTH }, (_, i) => (i % 3 === 0 || i % 5 === 1 ? 1 : 0)));
export const R184 = Object.freeze((() => { const out = [ROAD0]; for (let t = 0; t < STEPS; t += 1) out.push(Object.freeze(L.ringStep(out[t], 184))); return out; })());
export const CARS = Object.freeze(R184.map(live));
export const TRAFFIC = Object.freeze(L.trafficRuns(3));

// ---- the garden ----------------------------------------------------------------------------------------------------------------------
export const LIFE = Object.freeze({ birth: [3], survive: [2, 3] });
export const B2 = Object.freeze({ birth: [2, 3], survive: [2, 3] });
export const S3 = Object.freeze({ birth: [3], survive: [3] });
export const HIGH = Object.freeze({ birth: [3, 6], survive: [2, 3] });
export const BLOCK_STILL = L.isOscillator(L.BLOCK);
export const BLINK_PERIOD = L.isOscillator(L.BLINKER);
export const B2_RUN = C.lifeRun(L.GLIDER, 4, B2);
export const B2_AT4 = B2_RUN[4].length;
export const S3_DEAD = C.extinctAt(L.GLIDER, S3, 20);
export const GLIDER_RUN = C.lifeRun(L.GLIDER, 4);
export const SHIP = L.isSpaceship(L.GLIDER, 8);
export const POPS = Object.freeze(GLIDER_RUN.map((g) => g.length));
export const HIGH_SHIP = L.isSpaceship(L.GLIDER, 8, HIGH);
export const cellsText = (cells) => cells.map(([x, y]) => `(${x},${y})`).join(' ');

// ---- levels ---------------------------------------------------------------------------------------------------------------------------
export const COARSE_ROWS = 32;
export const COARSE_OK = C.coarseMatches(COARSE_ROWS, 90).filter(Boolean).length;
export const COARSE30_OK = C.coarseMatches(COARSE_ROWS, 30).filter(Boolean).length;
export const ERR90 = rd(L.coarseError(90), 3); export const ERR30 = rd(L.coarseError(30), 3); export const ERR110 = rd(L.coarseError(110), 3);
/** On rule 30's kept cells (the same seeded ring), the best of all 256 rules as the coarse law: its number and error. */
export const BEST30 = Object.freeze(C.bestCoarseRule(C.coarseSamples(30)));
export const BEST30_ERR = rd(BEST30.error, 3);

// ---- dive 1: gates, rule 110, rings, the loom ------------------------------------------------------------------------------------------
export const GATE_ROWS = Object.freeze([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => Object.freeze({ a, b, and: C.and(a, b), or: C.or(a, b), nb: C.not(b) })));
/** The input stream (left to right in time) and the steady clock; what survives each crossing. */
export const STREAM = Object.freeze([1, 0, 1, 1, 0, 1]);
export const NOTS = Object.freeze(STREAM.map(C.not));
/** The AND run: a in the stream groove, NOT b in the clock groove; a's survivor is a AND b. */
export const AND_A = Object.freeze([1, 0, 1, 1]); export const AND_B = Object.freeze([1, 0, 0, 1]);
export const AND_NB = Object.freeze(AND_B.map(C.not)); export const AND_OUT = Object.freeze(AND_A.map((a, i) => C.and(a, AND_B[i])));
export const R110 = Object.freeze(C.rows(110, STEPS).map((r) => Object.freeze(r)));
/** Our search for a background of rule 110: rows of a ring of 14 that come back, in place, after 7 steps. */
export const ETHER = Object.freeze((() => {
  const n = 14; const out = [];
  for (let s = 1; s < 2 ** n; s += 1) {
    const r = Array.from({ length: n }, (_, i) => (s >> i) & 1); let x = r;
    for (let t = 0; t < 7; t += 1) x = L.ringStep(x, 110);
    if (x.join('') === r.join('')) out.push(r.join(''));
  }
  return out;
})());
export const ETHER_ROW = ETHER.find((r) => r.startsWith('0001')) ?? ETHER[0];
export const ETHER_ORBITS = new Set(ETHER.map((r) => { let best = r; for (let k = 1; k < r.length; k += 1) { const q = r.slice(k) + r.slice(0, k); if (q < best) best = q; } return best; })).size;
export const RING_NS = Object.freeze([5, 6, 7, 8, 9, 10, 11, 12]);
export const RING = Object.freeze(RING_NS.map((n) => Object.freeze({ n, ...L.ringCycle(90, n), longest: L.longestRingCycle(90, n) })));
export const RING8_DARK = C.ringGoesDark(8);
/** The ring of 11 lanterns from one lit, step by step (its cycle of 31 after one step). */
export const RING11 = Object.freeze((() => { const out = [Array.from({ length: 11 }, (_, i) => (i === 0 ? 1 : 0))]; for (let t = 0; t < 33; t += 1) out.push(L.ringStep(out[t], 90)); return out; })());
export const RING8 = Object.freeze((() => { const out = [[1, 1, 0, 1, 0, 0, 1, 0]]; for (let t = 0; t < 8; t += 1) out.push(L.ringStep(out[t], 90)); return out; })());
export const RING8_DARK_AT = RING8.findIndex((r) => live(r) === 0);

// ---- dive 2: the ants -------------------------------------------------------------------------------------------------------------------
export const ANTS = Object.freeze([1, 2, 3].map((seed) => { const s = L.antShares(seed); return Object.freeze({ seed, early: rd(s.early, 3), late: rd(s.late, 3) }); }));
export const RUN1 = colony({ seed: 1 });
export const TRIPS_EARLY = C.antTrips(1, 0, 100); export const TRIPS_LATE = C.antTrips(1, 300, 420);
export const CLOSED = rd(shortShare(colony({ seed: 1, closed: true }), 0, 420), 3);
export const shareSoFar = (tick) => (tick < 1 ? null : shortShare(RUN1, 0, Math.min(420, tick)));
/** Our model over seeds 1..20: which seeds end (ticks 300-420) on the short bridge and which lock onto the long one. */
export const SEEDS20 = Object.freeze(Array.from({ length: 20 }, (_, i) => { const s = L.antShares(i + 1); return Object.freeze({ seed: i + 1, late: s.late }); }));
export const SHORT_WINS = SEEDS20.filter((x) => x.late > 0.5).length;
export const LONG_LOCKS = Object.freeze(SEEDS20.filter((x) => x.late <= 0.5).map((x) => x.seed));
