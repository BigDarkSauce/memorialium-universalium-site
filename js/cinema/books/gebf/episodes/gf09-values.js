/**
 * Station gf09 (book gebf): every number, verdict and line its films show, computed once from js/core/gebf/models.js,
 * js/core/gebf/gf09-cinema.js, js/core/gebf/sets.js, js/core/gebf/fol.js and js/core/geb/geometry.js. Only the inputs are
 * typed here (which triangle, which points, which axioms); each shown value is computed from the object its scene draws.
 * Shown decimals round half up on the decimal value (js/core/cmrb/round.js fmt).
 */
import * as M from '../../../../core/gebf/models.js';
import * as F from '../../../../core/gebf/fol.js';
import * as C from '../../../../core/gebf/gf09-cinema.js';
import * as S from '../../../../core/gebf/sets.js';
import * as geo from '../../../../core/geb/geometry.js';
import { checkDerivation } from '../../../../core/geb/logic.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { M, F, C, geo, fmt };
const range = (n) => Array.from({ length: n }, (_, k) => k);
export const deg = (x, d = 3) => `${fmt(x, d)}°`;

// ---- the first proposition: where the circles would meet -----------------------------------------------------------------
export const MEET = C.meetHeight(1);
export const MEET_H = fmt(MEET.h, 3);
export const MEET_H2 = fmt(MEET.h2, 2);
/** A flat triangle on the board (our example): its angles by geometry.flatAngles, and their sum. */
export const FLAT_PTS = Object.freeze([[0, 0], [2.2, 0], [0.7, 1.3]]);
export const FLAT = geo.flatAngles(FLAT_PTS);
export const FLAT_SUM = geo.angleSum(FLAT);

// ---- the key: a model of three axioms about R ----------------------------------------------------------------------------
export const KEY_AXIOMS = Object.freeze(['∀x ¬R(x, x)', '∀x ∀y ∀z ((R(x, y) ∧ R(y, z)) → R(x, z))', '∃x ∃y R(x, y)']);
export const KEY_NAMES = Object.freeze(['irreflexive', 'transitive', 'not empty']);
const LESS = F.structure({ domain: [0, 1, 2], predicates: { R: (a, b) => a < b } });
export const KEY_LAMPS = Object.freeze(M.checkAxioms(KEY_AXIOMS, LESS).map((x) => x.holds));
/** The same three locks tried with a wrong key: R = "equal" on {0, 1, 2} (our example). */
const EQUAL = F.structure({ domain: [0, 1, 2], predicates: { R: (a, b) => a === b } });
export const WRONG_LAMPS = Object.freeze(M.checkAxioms(KEY_AXIOMS, EQUAL).map((x) => x.holds));

// ---- groups found by search ---------------------------------------------------------------------------------------------------
export const G2 = M.findModels(M.GROUP_AXIOMS, 2, M.GROUP_SIGNATURE);
export const G3 = M.findModels(M.GROUP_AXIOMS, 3, M.GROUP_SIGNATURE);
export const SEARCH = Object.freeze({ n2: G2.searched, m2: G2.models.length, c2: G2.classes.length, n3: G3.searched, m3: G3.models.length, c3: G3.classes.length });
export const TABLES = Object.freeze([2, 3, 4, 5].map((n) => String(C.tableCount(n))));
export const TABLES5 = C.sci(C.tableCount(5));
/** All 16 tables on {0, 1} in the order fol.structures lists them, each as [a·a, a·b, b·a, b·b] (0 or 1) and whether it is a group. */
export const TABLES2 = Object.freeze([...F.structures(M.GROUP_SIGNATURE, 2)].map((S2) => Object.freeze({
  cells: Object.freeze([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => S2.functions['·'](a, b))),
  group: M.GROUP_AXIOMS.every((ax) => F.evaluate(ax, S2)),
})));

// ---- the four-point geometry ---------------------------------------------------------------------------------------------------
export const FOUR = M.fourPoint();
export const FOUR_PAIRS_OK = FOUR.pairChecks.every((c) => c.lines === 1);
export const FOUR_PARALLEL = FOUR.parallelChecks.every((c) => c.parallels === 1);
/** The worked check: line {1, 2} and point 3 (points shown 1..4 are the core's 0..3). */
export const FOUR_EXAMPLE = (() => {
  const l = [0, 1]; const p = 2; const through = FOUR.lines.filter((m) => m.includes(p));
  return { through, misses: through.filter((m) => !m.some((q) => l.includes(q))) };
})();
export const name4 = (line) => `{${line.map((k) => k + 1).join(', ')}}`;

// ---- meaning: models of different size, the pq-system read as addition --------------------------------------------------------
export const PQ = S.pqReading(5);

// ---- the globe ----------------------------------------------------------------------------------------------------------------
export const OCTANT = Object.freeze([[90, 0], [0, 0], [0, 90]]);
export const OCT = geo.sphericalAngles(OCTANT);
export const OCT_SUM = geo.angleSum(OCT);
export const OCT_AREA = geo.sphereArea(OCT, 1);
export const SMALL = Object.freeze([[30, 0], [0, 0], [0, 40]]);
export const SM = geo.sphericalAngles(SMALL);
export const SM_SUM = geo.angleSum(SM);
export const SM_AREA = geo.sphereArea(SM, 1);
/** The equator and the meridian of 0° and 180° (poles [90, 0] and [0, 90]) cross at these two points. */
/** Great circles through the two poles: endlessly many (the dimension of normals ⊥ both is 2), counted as a word. */
export const POLE_LINES = C.greatCirclesThrough([90, 0], [-90, 0]).count === Infinity ? 'endlessly many' : String(C.greatCirclesThrough([90, 0], [-90, 0]).count);
export const CROSS = Object.freeze(C.crossings([90, 0], [0, 90]).map((p) => p.map((x) => Math.round(x * 1000) / 1000 + 0)));

// ---- the disk -------------------------------------------------------------------------------------------------------------------
export const RS = Object.freeze([0.1, 0.5, 0.9]);
export const TRI = (r) => [[0, 0], [r, 0], [r * Math.cos(Math.PI / 3), r * Math.sin(Math.PI / 3)]];
export const DISK = Object.freeze(RS.map((r) => Object.freeze({ r, ...M.diskTriangle(...TRI(r)) })));
export const SIDES_05 = DISK[1].sides;
/** Twelve lines through P = (0, 0.5) in directions 15° apart: those that miss the horizontal diameter. */
export const FAN_P = Object.freeze([0, 0.5]);
export const FAN = C.fanMisses(FAN_P, 12);
export const DIST = Object.freeze([0.5, 0.9, 0.99].map((r) => Object.freeze({ r, d: M.diskDistance([0, 0], [r, 0]) })));
/** Two points and their line, found by reflecting one in the rim (our example). */
export const TWO = Object.freeze([[0.3, 0.1], [-0.2, 0.4]]);
export const TWO_LINE = M.diskLine(...TWO);
export const TWO_REFLECT = [TWO[0][0] / (TWO[0][0] ** 2 + TWO[0][1] ** 2), TWO[0][1] / (TWO[0][0] ** 2 + TWO[0][1] ** 2)];
export const TWO_GAP = C.orthogonalGap(...TWO);
/** The rim scene's pair (our example): z, w, z reflected in the rim (z/|z|²), the line through them and its gap from orthogonal. */
export const REFL = Object.freeze([[0.55, 0.25], [-0.1, 0.55]]);
const n2 = REFL[0][0] ** 2 + REFL[0][1] ** 2;
export const REFL_OUT = Object.freeze([REFL[0][0] / n2, REFL[0][1] / n2]);
export const REFL_LINE = M.diskLine(...REFL);
/** The reflected point lies on the same circle: its distance from the centre minus the radius (0 up to rounding). */
export const REFL_ON = Math.hypot(REFL_OUT[0] - REFL_LINE.center[0], REFL_OUT[1] - REFL_LINE.center[1]) - REFL_LINE.radius;
export const REFL_GAP = C.orthogonalGap(...REFL);

// ---- the hold --------------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ r: 0.3, lat: 60 });
export const HOLD_GOAL = C.HOLD_GOAL;
export const HOLD_BEST = C.holdSums({ r: 0.9, lat: 0 });

// ---- dive 1: bridges -------------------------------------------------------------------------------------------------------------
/** The disk line through TWO read as a Euclidean circle x² + y² − 2cₓx − 2c_yy + k = 0 with k = |c|² − R². */
export const CIRCLE = Object.freeze({ a: 2 * TWO_LINE.center[0], b: 2 * TWO_LINE.center[1], k: TWO_LINE.center[0] ** 2 + TWO_LINE.center[1] ** 2 - TWO_LINE.radius ** 2 });
export const EXPLODE = C.explosionDerivation('p', 'q');
export const EXPLODE_FAULTS = checkDerivation(EXPLODE);

// ---- dive 2: gears ----------------------------------------------------------------------------------------------------------------
export const Z3 = M.commutingPairs(M.cyclicGroup(3));
export const S3G = M.symmetricGroup(3);
export const S3 = M.commutingPairs(S3G);
/** Swap the first two, then the last two (composition applies the right-hand one first), and the other order. */
export const SWAP_A = '102'; export const SWAP_B = '021';
export const AB = S3G.op(SWAP_B, SWAP_A); export const BA = S3G.op(SWAP_A, SWAP_B);
export const COMM = '∀x ∀y (x · y) = (y · x)';
export const COMM_Z3 = F.evaluate(COMM, M.asStructure(M.cyclicGroup(3)));
export const COMM_S3 = F.evaluate(COMM, M.asStructure(S3G));
export const GROUP_Z3 = M.checkAxioms(M.GROUP_AXIOMS, M.asStructure(M.cyclicGroup(3))).every((x) => x.holds);
export const GROUP_S3 = M.checkAxioms(M.GROUP_AXIOMS, M.asStructure(S3G)).every((x) => x.holds);
export const DYAD = C.dyadics(40);
export const RATS = C.rationals(80);
export const BF = Object.freeze(C.backAndForth(DYAD, RATS, 6));

export { range };
