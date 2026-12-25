/** Ammeter on two posts, as the resistor stands: origin at the centre of the base's underside. Pure data. */
export const POST_S = 1.1;
export const POST_H = 1.05 * POST_S;
const UP = [0, 1, 0];
export const PORTS = Object.freeze({
  base: { p: [0, 0, 0], d: [0, -1, 0], u: [1, 0, 0] },
  a: { p: [2.7, 0.9 + POST_H, 0], d: UP },
  b: { p: [-2.7, 0.9 + POST_H, 0], d: UP },
});
