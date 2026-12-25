/** Board: the ground every other part is seated on. Origin at the centre of the top face. Pure data. */
const UP = [0, 1, 0];
export const SIZE = Object.freeze({ w: 28, h: 1.2, d: 17 });
export const PORTS = Object.freeze({
  nw: { p: [-6.8, 0, -4.0], d: UP, u: [-1, 0, 0] },
  sw: { p: [-6.8, 0, 4.2], d: UP, u: [1, 0, 0] },
  ne: { p: [6.8, 0, -4.0], d: UP, u: [1, 0, 0] },
  se: { p: [6.8, 0, 4.2], d: UP, u: [1, 0, 0] },
  // Two boards stand side by side, a hand's gap apart: one board's east edge meets the next one's west edge.
  east: { p: [SIZE.w / 2 + 3, -SIZE.h / 2, 0], d: [1, 0, 0], u: [0, 1, 0] },
  west: { p: [-SIZE.w / 2 - 3, -SIZE.h / 2, 0], d: [-1, 0, 0], u: [0, 1, 0] },
});
