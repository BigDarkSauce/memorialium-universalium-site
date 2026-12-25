/** Schematic symbol of an ammeter: a circle with the letter A (IEC 60617 indicating instrument). Pure data. */
import { PORTS } from './ports.js';
import { circle } from '../_prim/stroke-math.js';

const INK = 0x1d1a26;
const A = [PORTS.a.p[0], PORTS.a.p[2]];
const B = [PORTS.b.p[0], PORTS.b.p[2]];
const R = 1.25;
const towards = (end) => (end[0] < 0 ? -R : R);

export const SYMBOL = Object.freeze({
  terminals: { a: A, b: B },
  pad: [-2.9, -1.4, 2.9, 1.4],
  strokes: [
    { pts: [A, [towards(A), 0]], colour: INK },
    { pts: [B, [towards(B), 0]], colour: INK },
    { pts: circle([0, 0], R), closed: true, colour: INK },
    // the letter A, upright on the page (-z is up)
    { pts: [[-0.5, 0.6], [0, -0.65], [0.5, 0.6]], colour: INK },
    { pts: [[-0.3, 0.1], [0.3, 0.1]], colour: INK },
  ],
  dots: [A, B],
});
