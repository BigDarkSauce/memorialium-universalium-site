/** Schematic symbol of a fuse: a rectangle with the line running through it (IEC 60617). Pure data. */
import { PORTS } from './ports.js';

const INK = 0x1d1a26;
const A = [PORTS.a.p[0], PORTS.a.p[2]];
const B = [PORTS.b.p[0], PORTS.b.p[2]];
const HALF = 1.5;
const H = 0.55;
const towards = (end) => (end[0] < 0 ? -HALF : HALF);

export const SYMBOL = Object.freeze({
  terminals: { a: A, b: B },
  pad: [-2.9, -0.9, 2.9, 0.9],
  strokes: [
    { pts: [A, [towards(A), 0]], colour: INK },
    { pts: [B, [towards(B), 0]], colour: INK },
    { pts: [[-HALF, -H], [HALF, -H], [HALF, H], [-HALF, H]], closed: true, colour: INK },
    { pts: [[-HALF, 0], [HALF, 0]], colour: INK },
  ],
  dots: [A, B],
});
