/**
 * Station c07 (book cmrb): every number its film, its four deep dives and their captions show, computed once from
 * js/core/cmrb (boundary, gauss through boundary, filling through c07-boundary). Nothing here is typed by hand except the
 * inputs (the parameters): the synthesis's illustrative values (phase3/ch04.md) or ours, as each comment says. Shared by the
 * screenplays (captions), the sets (labels and the motion of the bodies) and the rigor file, so the films draw with exactly
 * what the proofs check.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as K from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';

/** A number as the screen prints it: rounded half up by js/core/cmrb/round.js, with a true minus sign. */
export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');
export const f0 = (x) => fmt(x, 0).replace('-', '−');

// ---- the double filter (ch04.I: Gamma = 0.1, an edge of contrast 0.5; the synthesis's numbers) ----------------------------
export const GAMMA = 0.1;
export const EDGE = 0.5;
export const SIMPLE = Object.freeze({ dark: K.simple(EDGE, GAMMA), reversed: K.simple(-EDGE, GAMMA), uniform: K.simple(0, GAMMA) });
export const COMPLEX = Object.freeze({ dark: K.complex(EDGE, GAMMA), reversed: K.complex(-EDGE, GAMMA), faint: K.complex(0.05, GAMMA) });
/** The edge sweeping past the valves: s(t) in model units, a slow sine between -0.6 and 0.6. */
export const sweep = (u) => 0.6 * Math.sin(u);

// ---- the orientation field over a line end (ch04.K; our lobes L = 3, W = 0.5, Gamma = 0.2, 8 orientations) ----------------
export const FIELD = Object.freeze({ L: 3, W: 0.5, Gamma: 0.2 });
const lattice = (a, b, s) => { const o = []; for (let x = a; x <= b + 1e-9; x += s) o.push(Math.round(x * 1000) / 1000); return o; };
export const FX = lattice(-2.375, 2.375, 0.25);
export const FY = lattice(-1.5, 3, 0.25);
export const THIN = 0.5;
export const THICK = 4;
export const thinField = () => C.orientationField({ width: THIN, xs: FX, ys: FY, ...FIELD });
export const thickField = () => C.orientationField({ width: THICK, xs: FX, ys: FY, ...FIELD });
export const END_THIN = C.endResponse(THIN, FIELD);
export const END_THICK = C.endResponse(THICK, FIELD);
export const GAP_WIDTH = C.gapWidth(FIELD);
/** Largest response of near-horizontal cells (0, 22.5 and 157.5 deg) across the end of a line of width w. */
export function endHorizontal(f, w) {
  let m = 0;
  for (const c of f.cells) if ((c.k === 0 || c.k === 1 || c.k === 7) && Math.abs(c.y) <= 0.5 && Math.abs(c.x) <= w / 2 + 0.25) m = Math.max(m, c.c);
  return m;
}

// ---- end cuts: two short-range competitive stages (ch04.L; the synthesis's toy and the core's line) -----------------------
export const CUT = K.endCut({ tonic: 1, inhibition: 0.8 });
export const CUT_REST = K.endCut({ tonic: 1, inhibition: 0 });
export const CUT_LINE_P = Object.freeze({ n: 10, from: 0, to: 5 });
export const CUT_LINE = K.endCutLine(CUT_LINE_P);

// ---- neon: the Type 2 end gap (ch04.M; J_red = 0.4, J_black = 1, k = 0.5) -------------------------------------------------
export const NEON = Object.freeze({ Jred: 0.4, Jblack: 1, k: 0.5 });
export const NEON_GAP = K.typeTwoGap(NEON);
export const NEON_LOW = K.typeTwoGap({ ...NEON, Jblack: 0.6 });

// ---- bipoles (ch04.N; jitter ±10 deg, band ±5 deg; poles capped at 1, threshold 1.5; one pool: w = v = 1, a = 0.1) --------
export const ALIGN = Object.freeze({ one: K.alignment({ jitter: 10, band: 5, inducers: 1 }), two: K.alignment({ jitter: 10, band: 5, inducers: 2 }), sharp: K.alignment({ jitter: 10, band: 0, inducers: 1 }) });
export const AND_ONE = K.bipoleAnd(1, 0);
export const AND_STRONG_ONE = K.bipoleAnd(5, 0);
export const AND_TWO = K.bipoleAnd(0.8, 0.8);
export const POOL = Object.freeze({ w: 1, v: 1, a: 0.1 });
export const POOL_ONE = K.bipole(1, 0, POOL);
export const POOL_TWO = K.bipole(1, 1, POOL);

// ---- the CC loop and Bayes (ch04.O; shares 0.40, 0.35, 0.25 under the square law; the synthesis's Bayes example) -----------
export const SHARES = Object.freeze([0.4, 0.35, 0.25]);
export const LOOP = K.ccLoop(SHARES, 3);
export const BAYES = C.posterior({ prior: 0.01, hit: 0.9, false: 0.1 });

// ---- dive 1: Glass patterns, textures, impenetrability ------------------------------------------------------------------
export const GLASS = Object.freeze({ same: K.simple(1 + 1, GAMMA), opposite: K.simple(1 + -1, GAMMA), sameSum: 1 + 1, oppSum: 1 + -1 });
/** Our toy quilts (not Figure 4.34): a grid of elements, rows 0..2 above the border at y = 2.5, rows 3..5 below. */
const quilt = (top, bottom) => { const els = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) els.push(...(y < 3 ? top : bottom)(x, y)); return Object.freeze(els.map(Object.freeze)); };
/** (g): vertical strokes in every column on both sides; below the border each carries a small horizontal foot. */
export const QUILT_G = quilt((x, y) => [{ x, y, theta: 90 }], (x, y) => [{ x, y, theta: 90 }, { x: x + 0.3, y: y + 0.32, theta: 0 }]);
/** (i): horizontal strokes in rows above the border, vertical strokes in columns below. */
export const QUILT_I = quilt((x, y) => [{ x, y, theta: 0 }], (x, y) => [{ x, y, theta: 90 }]);
export const LINK_P = Object.freeze({ range: 1.2, band: 10 });
const across = (els, links) => links.filter(([i, j]) => (els[i].y < 2.5) !== (els[j].y < 2.5)).length;
const along = (els, links) => links.filter(([i, j]) => els[i].y === 2 && els[j].y === 2).length;
export const LINKS_G = C.groupLinks(QUILT_G, LINK_P);
export const LINKS_I = C.groupLinks(QUILT_I, LINK_P);
export const TEXTURE = Object.freeze({ gAcross: across(QUILT_G, LINKS_G), iAcross: across(QUILT_I, LINKS_I), iSeam: along(QUILT_I, LINKS_I), gSeam: along(QUILT_G, LINKS_G) });
export const ROPE = Object.freeze({ free: C.impenetrable({ L: 0.8, R: 0.8 }), fenced: C.impenetrable({ L: 0.8, R: 0.8, X: 1 }), collinear: C.impenetrable({ L: 1, R: 1, X: 0 }) });

// ---- dive 2: hyperacuity and the Inverted U ------------------------------------------------------------------------------
export const HYPER = Object.freeze({ far: K.hyperacuity({ amp: -0.3, at: 2 }), same: K.hyperacuity({ amp: 0.3, at: 0.8 }), opposite: K.hyperacuity({ amp: -0.3, at: 0.8 }) });
export const IU_CURVE = K.invertedU.curve(2, 20);
export const IU_PEAK = IU_CURVE.reduce((a, b) => (b.total > a.total ? b : a));
export const ANALOG = Object.freeze({ weak: K.analogLevel(0.5), strong: K.analogLevel(2) });

// ---- dive 3: T-junctions, closure, DaVinci, pruning ---------------------------------------------------------------------
export const TJ = Object.freeze({ horizontal: K.bipoleAnd(0.8, 0.8), vertical: K.bipoleAnd(0.8, 0), gap: K.typeTwoGap({ Jred: 0.4, Jblack: 1, k: 0.5 }) });
export const TISSUE = K.endCut({ tonic: 1, inhibition: 0.8 });
export const CLOSED = C.closure({ closed: true });
export const OPEN = C.closure({ closed: false });
export const FUSE = C.fuse(1.0, 0.6);
export const PRUNE = Object.freeze({ dim: K.pruneRange({ S: 2, theta: 1, lambda: 1 }), bright: K.pruneRange({ S: 4, theta: 1, lambda: 1 }) });

// ---- dive 4: V2 and V4, transparency --------------------------------------------------------------------------------------
export const DAVINCI = Object.freeze({ enriched: C.daVinci({ enriched: true }), plain: C.daVinci({ enriched: false }) });
export const XJ = Object.freeze({
  unique: C.xJunction({ vPreserves: true, hPreserves: false }),
  bistable: C.xJunction({ vPreserves: true, hPreserves: true }),
  attendV: C.xJunction({ vPreserves: true, hPreserves: true, attend: 'v' }),
  attendH: C.xJunction({ vPreserves: true, hPreserves: true, attend: 'h' }),
  opaque: C.xJunction({ vPreserves: false, hPreserves: false }),
  opaqueAttend: C.xJunction({ vPreserves: false, hPreserves: false, attend: 'v' }),
});

export { K, C };
