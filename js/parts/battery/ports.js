/** Battery in its cradle. Origin at the centre of the cradle's underside; + terminal on +x. Pure data. */
export const POST_S = 1.1;
export const POST_H = 1.05 * POST_S;
const UP = [0, 1, 0];
export const PORTS = Object.freeze({
  base: { p: [0, 0, 0], d: [0, -1, 0], u: [1, 0, 0] },
  plus: { p: [4.4, 0.6 + POST_H, 0], d: UP },
  minus: { p: [-4.4, 0.6 + POST_H, 0], d: UP },
});
