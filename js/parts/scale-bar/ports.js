/**
 * A scale bar seats in a membrane slot like a seated part (y the membrane normal). Its bar stands below the
 * slab, on the stroma side, so it never crosses what it measures. Pure data, nanometres.
 */
export const BAR = Object.freeze({ y: -5.8, height: 0.12, depth: 0.12, tick: 0.55 });

export const PORTS = Object.freeze({
  mid: { p: [0, 0, 0], d: [0, -1, 0], u: [1, 0, 0] },
});
