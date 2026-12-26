/**
 * Station gf05 (book gebf): every set, count and string its films show, computed once from js/core/gebf/sets.js,
 * js/core/gebf/gf05-cinema.js and js/core/geb/pq.js. Nothing here is typed by hand except the inputs (which sets, which
 * maps, which strings are shown).
 */
import * as S from '../../../../core/gebf/sets.js';
import * as C from '../../../../core/gebf/gf05-cinema.js';
import * as pq from '../../../../core/geb/pq.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { S, C, pq, fmt };

const sup = (n) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('');
export const SUP = sup;
/** A subset as the films write it: ∅ or its letters. */
export const show = (s) => (s.length ? s : '∅');

// ---- jars, rack, gray --------------------------------------------------------------------------------------------------
export const SIZES = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => S.powerSet([...'abcdef'.slice(0, n)]).length));
export const GRAY3 = Object.freeze(S.grayCode(3));
export const GRAY_BITS = Object.freeze(C.grayBits(3));
export const GRAY_ONE = C.changes(GRAY3).every((c) => c === 1);
export const SPLIT3 = C.split(3);
export const HOLD_A = C.holding(3, 'a');
export const SET_DEMO = Object.freeze({ list: 'a, b, a', set: [...new Set(['a', 'b', 'a'])].sort().join(', ') });

// ---- funnels and counting ----------------------------------------------------------------------------------------------
/** The three demonstration rigs: an injection 2 → 3, a surjection 3 → 2, a bijection 3 → 3. */
export const RIGS = Object.freeze([
  Object.freeze({ f: [0, 2], n: 3, name: 'injective' }),
  Object.freeze({ f: [0, 1, 1], n: 2, name: 'surjective' }),
  Object.freeze({ f: [1, 2, 0], n: 3, name: 'bijective' }),
].map((r) => Object.freeze({ ...r, inj: S.isInjective(r.f), surj: S.isSurjective(r.f, r.n), counts: C.cupCounts(r.f, r.n) })));
export const INV3 = (() => { const fs = S.allFunctions(3, 3); return Object.freeze({ maps: fs.length, bij: fs.filter((f) => S.isBijective(f, 3, 3)).length, inv: fs.filter((f) => S.inverse(f, 3)).length }); })();
export const COMPOSE = (() => { const f = [0]; const g = [0, 0]; return Object.freeze({ gf: S.compose(g, f), gfInj: S.isInjective(S.compose(g, f)), gInj: S.isInjective(g) }); })();
export const F32 = Object.freeze(S.allFunctions(3, 2));
export const F32_ONTO = F32.map((f) => S.isSurjective(f, 2));
export const COUNT = Object.freeze({
  f32: S.functions(3, 2), s32: S.surjections(3, 2), const32: F32.filter((f) => new Set(f).size === 1).length,
  f24: S.functions(2, 4), i24: S.injections(2, 4), f33: S.functions(3, 3), i33: S.injections(3, 3), s33: S.surjections(3, 3),
  f44: S.functions(4, 4), b44: S.bijections(4),
});

// ---- pigeonhole and the endless row -----------------------------------------------------------------------------------
export const I1312 = S.injections(13, 12);
export const I54 = S.injections(5, 4);
export const FIVE = C.FIVE;
export const FIVE_PAIR = C.sharedQuarter(C.FIVE);
export const TIGHT = C.closest(C.CORNERS).d;
export const TIGHT_SHOWN = fmt(TIGHT, 4);
export const DOUBLE = C.doubling(8);

// ---- seal, parity, readings -------------------------------------------------------------------------------------------
export const PQ = S.pqReading(5);
export const PQ_PER_X = Object.freeze([1, 2, 3, 4].map((x) => PQ.theorems.filter((s) => pq.parse(s).x === x).length));
export const DEMO = '--p---q-----';
export const DEMO_DER = Object.freeze(pq.derivation(DEMO));
export const sum = (s) => { const t = pq.parse(s); return `${t.x} + ${t.y} = ${t.z}`; };
export const minus = (s) => { const t = pq.parse(s); return `${t.z} − ${t.y} = ${t.x}`; };
export const times = (s) => { const t = pq.parse(s); return `${t.x} × ${t.y} = ${t.z}`; };
export const PARITY = C.parity(20);
const PAR = ['even', 'odd'];
/** Two different theorems with one parity print. */
export const TWO_RINGS = Object.freeze(['-p-q--', '---p-q----']);
export const parityPrint = (s) => { const t = pq.parse(s); return `${PAR[t.x % 2]} + ${PAR[t.y % 2]} = ${PAR[t.z % 2]}`; };
export const MINUS = C.readAs('plus');
export const TIMES = C.readAs('times');

// ---- the hold ----------------------------------------------------------------------------------------------------------
export const SEAT = (() => { const all = S.allFunctions(4, 4); return Object.freeze({ settings: all.length, bijections: all.filter((f) => C.seat(f).bijective).length }); })();

// ---- dive 1: relations ---------------------------------------------------------------------------------------------------
export const R3 = S.relationStats(3);
export const R4 = S.relationStats(4);
export const BELL = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => S.bell(n)));
export const PARTS3 = Object.freeze(S.partitions(3));
export const SHAPES3 = Object.freeze(C.orderShapeSizes(3));
export const CUBE = C.subsetOrder(3);
export const KPAIR = Object.freeze({ ab: C.pairSet('1', '2'), ba: C.pairSet('2', '1'), plain12: C.plainPair('1', '2'), plain21: C.plainPair('2', '1') });
/** Our model: three houses a mile apart in a row; "within a mile" as a relation (bitmask on 3 points). */
export const MILE = (() => { const pos = [0, 1, 2]; let r = 0; for (let a = 0; a < 3; a += 1) for (let b = 0; b < 3; b += 1) if (Math.abs(pos[a] - pos[b]) <= 1) r += 2 ** (a * 3 + b); return r; })();
export const MILE_INFO = Object.freeze({ refl: S.isReflexive(MILE, 3), sym: S.isSymmetric(MILE, 3), trans: S.isTransitive(MILE, 3), classes: C.reachClasses(MILE, 3) });
export const MOD3 = Object.freeze([0, 1, 2].map((r) => Object.freeze(Array.from({ length: 12 }, (_, i) => i).filter((n) => n % 3 === r))));

// ---- dive 2: structures ------------------------------------------------------------------------------------------------
export const ISO_ROT = Object.freeze(S.isomorphisms(S.Z4, S.ROTATIONS));
/** Every bijection Z4 → rotations in lexicographic order, with whether it keeps the operation. */
const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
export const WIRINGS = Object.freeze(perms([0, 1, 2, 3]).map((f) => Object.freeze({ f, holds: S.isHomomorphism(f, S.Z4, S.ROTATIONS), klein: S.isHomomorphism(f, S.Z4, S.KLEIN) })));
export const ISO_SIGN = Object.freeze(S.isomorphisms(S.XOR, S.SIGN));
export const ORD_Z4 = Object.freeze(S.elementOrders(S.Z4));
export const ORD_K = Object.freeze(S.elementOrders(S.KLEIN));
export const SELF_Z4 = S.selfInverse(S.Z4);
export const SELF_K = S.selfInverse(S.KLEIN);
export const TEN = S.bijections(10);
export const TURN = Object.freeze({ a: 1, b: 2, sum: S.Z4.op[1][2] });
/** The quarter turns of the rotation an isomorphism sends k to. */
export const turnsOf = (f, k) => S.ROTATIONS.turns[f[k]];
