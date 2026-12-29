/**
 * Station gf23 (book gebf): every value its films show, computed once from js/core/gebf/wallpaper.js, gf23-cinema.js and
 * js/core/geb/tiling.js. Only inputs are typed here (which mirrors, which lattices, which signatures to price); each shown value
 * is computed from the object its scene draws. Shown decimals round half up (js/core/cmrb/round.js).
 */
import * as W from '../../../../core/gebf/wallpaper.js';
import * as C from '../../../../core/gebf/gf23-cinema.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { interlock, area } from '../../../../core/geb/tiling.js';

export { W, C, fmt };
const rd = (x, d = 3) => fmt(x, d);

// ---- mirrors: the two pairs the scene stands on the sand (plane units) -----------------------------------------------------
/** Mirror lines: [angle (radians), signed distance from the origin]. Parallel pair (upright lines u = −1.9 and u = −0.4) 1.5 apart. */
export const PAR = Object.freeze({ a: [Math.PI / 2, 1.9], b: [Math.PI / 2, 0.4] });
/** The crossing pair meets at CX: one line upright (v direction), the other turned 30° from it. */
export const CX = Object.freeze([-1.5, 0.6]);
const through = (th, [u, v]) => [th, -Math.sin(th) * u + Math.cos(th) * v];
export const CROSS = Object.freeze({ a: through(Math.PI / 2, CX), b: through(Math.PI / 2 + Math.PI / 6, CX) });
export const PAR_GAP = Math.abs(PAR.b[1] - PAR.a[1]);
export const SLIDE = W.compose(W.reflection(...PAR.b), W.reflection(...PAR.a));
export const SLIDE_V = Object.freeze(SLIDE.v.map((x) => Number(rd(x, 3))));
export const TURN = W.compose(W.reflection(...CROSS.b), W.reflection(...CROSS.a));
export const TURN_DEG = Number(rd(W.rotationAngle(TURN), 1));
export const CROSS_DEG = Number(rd(((CROSS.b[0] - CROSS.a[0]) * 180) / Math.PI, 1));
export const SLIDE_KIND = W.kindOf(SLIDE); export const TURN_KIND = W.kindOf(TURN);
/** The seeded run: 40 products, alternately of two and three random mirrors. */
export const RUN = W.seededMirrorProducts(40, 7);
export const TALLY = W.tallyKinds(RUN);
/** A glide along the walking line: reflect in y = 0, slide by ½ (a step); its square is the translation by a stride. */
export const STEP = 0.7;
export const GLIDE = W.isometry([[1, 0], [0, -1]], [STEP, 0]);
export const GLIDE2 = W.compose(GLIDE, GLIDE);
export const GLIDE_KIND = W.kindOf(GLIDE);
/** Three mirrors through one point make a reflection; three parallel ones too: the two ways three mirrors give no glide. */
export const THREE_MEET = W.kindOf(W.compose(W.reflection(Math.PI / 3, 0), W.compose(W.reflection(Math.PI / 5, 0), W.reflection(0, 0))));
export const THREE_PAR = W.kindOf(W.compose(W.reflection(0, 1.1), W.compose(W.reflection(0, 0.4), W.reflection(0, 0))));

// ---- matrix: two half turns ---------------------------------------------------------------------------------------------------
export const P_PEG = Object.freeze([0, 0]); export const Q_PEG = Object.freeze([1, 0]);
export const HALF_P = W.halfTurn(P_PEG);
export const HALF2 = W.halfTurns(P_PEG, Q_PEG);
export const HALF2_V = Object.freeze(HALF2.v.map((x) => Number(rd(x, 3))));
export const HALF2_KIND = W.kindOf(HALF2);
export const DET_TURN = Number(rd(W.det(TURN), 3)); export const DET_GLIDE = Number(rd(W.det(GLIDE), 3));
/** 90° about (0, 0) then 90° about (1, 0): a half turn; 90° then −90°: a translation. */
export const R90R90 = W.compose(W.rotation(90, [1, 0]), W.rotation(90, [0, 0]));
export const R90RM90 = W.compose(W.rotation(-90, [1, 0]), W.rotation(90, [0, 0]));
export const R90R90_DEG = Number(rd(W.rotationAngle(R90R90), 1)); export const R90RM90_V = Object.freeze(R90RM90.v.map((x) => Number(rd(x, 3))));

// ---- pins --------------------------------------------------------------------------------------------------------------------
export const SQUARE = W.LATTICES.square; export const HEX = W.LATTICES.hexagonal;
export const NS = Object.freeze(Array.from({ length: 12 }, (_, i) => i + 1));
export const TRACES = Object.freeze(NS.map((n) => W.traceOf(n)));
export const TRACE_TEXT = Object.freeze(NS.map((n) => rd(W.traceOf(n), 3)));
export const ALLOWED = Object.freeze(W.crystallographic(12));
export const FITS = Object.freeze(NS.map((n) => ({ n, square: W.preservesLattice(n, SQUARE), hex: W.preservesLattice(n, HEX) })));
export const fitsSome = (n) => W.preservesLattice(n, SQUARE) || W.preservesLattice(n, HEX);
export const TRACE8 = rd(W.traceOf(8), 3);
/** The turn by a quarter written in the square basis: an integer matrix. */
export const M4 = Object.freeze(W.matrixInBasis(4, SQUARE).map((r) => r.map((x) => Math.round(x) + 0)));
export const M3H = Object.freeze(W.matrixInBasis(3, HEX).map((r) => r.map((x) => Math.round(x) + 0)));
export const PIN_R = 1.6;
export const LAND = (n, basis) => C.landing(n, basis, PIN_R);

// ---- shortest vector, pentagons ---------------------------------------------------------------------------------------------------
export const SHRINK5 = rd(C.shrink(5), 3); export const SHRINK7 = rd(C.shrink(7), 3); export const SHRINK8 = rd(C.shrink(8), 3);
export const PENT_ANGLE = (3 * 180) / 5; export const PENT_GAP = W.pentagonGap(); export const PENT3 = 3 * PENT_ANGLE;
export const POLY_FIT = Object.freeze([3, 4, 5, 6, 7, 8, 9, 10, 12].filter((n) => 360 % (((n - 2) * 180) / n) === 0));

// ---- orbifold costs and the seventeen -----------------------------------------------------------------------------------------------
export const SIGS = W.signatures(); export const SEARCHED = W.searchedCount();
export const COST = (s) => C.costText(s);
export const SPHERE = Object.freeze({ sig: '*532', cost: C.costText('*532'), order: W.sphereOrder('*532'), geo: W.geometryOf('*532') });
export const HYPER = Object.freeze({ sig: '6322', cost: C.costText('6322'), geo: W.geometryOf('6322') });
export const SPHERES = Object.freeze(['*432', '*332'].map((s) => ({ sig: s, order: W.sphereOrder(s) })));
export const THREE_GYR = Object.freeze(C.gyrationSolutions(3).map((x) => [...x].sort((a, b) => b - a)));
export const FOUR_GYR = Object.freeze(C.gyrationSolutions(4));
export const TWO_GYR = C.gyrationSolutions(2).length; export const FIVE_GYR = C.gyrationSolutions(5).length;
export const ORDERS_FOUND = Object.freeze([...new Set([...THREE_GYR, ...FOUR_GYR].flat())].sort((a, b) => a - b));
/** The ledger rows: each feature's price, in order (the signature is read feature by feature). */
export function features(sig) {
  const out = []; let star = false; let i = 0;
  while (i < sig.length) {
    const ch = sig[i];
    if (ch === '*') { out.push({ f: '*', c: 1 }); star = true; } else if (ch === 'x') out.push({ f: 'x', c: 1 });
    else if (ch === 'o') out.push({ f: 'o', c: 2 });
    else { const n = Number(ch); out.push({ f: ch, c: star ? (n - 1) / (2 * n) : (n - 1) / n }); }
    i += 1;
  }
  return out;
}
export const BRICK = W.identify(W.PATTERNS.brick); export const CHESS = W.identify(W.PATTERNS.chessboard); export const HONEY = W.identify(W.PATTERNS.honeycomb);
export const BRICK_COST = C.costText(BRICK);

// ---- dive 1: wax tiles, figure and ground, Wang tiles ----------------------------------------------------------------------------------
export const BUMPS = Object.freeze([[0.25, 0.18], [0.5, -0.12], [0.75, 0.14]].map((b) => Object.freeze(b)));
export const bumped = (u) => BUMPS.map(([x, y]) => [x, y * u]);
export const TILE = (u) => W.deformTile(bumped(u));
export const TILE_AREA = rd(area(TILE(1)), 3); export const SQUARE_AREA = rd(area([[0, 0], [1, 0], [1, 1], [0, 1]]), 3);
export const NO_COPY_AREA = rd(area(W.deformTile(bumped(1), { copy: false })), 3);
export const DEFORM20 = W.seededDeformations(20, 7);
export const DEFORM20_OK = DEFORM20.filter((a) => Math.abs(a - 1) < 1e-9).length;
export const FG = W.colourReversing({ seed: 0, cell: 1, bump: 0.28 });
export const FG_SHAPES = interlock({ cell: 1, bump: 0.28, seed: 0 });
export const FG_HALF = rd(FG.figureArea / FG.cellArea, 3);
export const WANG_PATCH = Object.freeze([[0, 1, 0, 1], [2, 3, 2, 3], [0, 1, 0, 1], [2, 3, 2, 3]]);
export const WANG_OK = C.wangFits(WANG_PATCH);

// ---- dive 2: Penrose, friezes, crystals -------------------------------------------------------------------------------------------------
export const PEN = C.penroseTable(10);
export const PEN10 = PEN[10]; export const PEN_RATIO = rd(PEN10.ratio, 3); export const PHI3 = rd(C.PHI, 3);
export const SUN_SUM = 5 * 72; export const STAR_SUM = 5 * 72;
export const FRIEZES = W.friezes();
export const FRIEZE_COSTS = Object.freeze(FRIEZES.map((s) => C.costText(s)));
export const SPACE3 = Object.freeze(C.crystallographic3(12));
