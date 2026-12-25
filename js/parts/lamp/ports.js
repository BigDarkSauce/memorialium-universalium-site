/** Incandescent lamp in a porcelain socket. Origin at the centre of the block's underside. Pure data. */
export const POST_S = 1.1;
export const POST_H = 1.05 * POST_S;
const UP = [0, 1, 0];
export const PORTS = Object.freeze({
  base: { p: [0, 0, 0], d: [0, -1, 0], u: [1, 0, 0] },
  a: { p: [-2.25, 0.7 + POST_H, 0], d: UP },
  b: { p: [2.25, 0.7 + POST_H, 0], d: UP },
});
