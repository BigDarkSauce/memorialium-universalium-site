/** Schematic symbol of a lamp: a circle with a cross. The disc inside warms as the lamp glows. Pure data. */
import { PORTS } from './ports.js';
import { circle } from '../_prim/stroke-math.js';

const INK = 0x1d1a26;
const A = [PORTS.a.p[0], PORTS.a.p[2]];
const B = [PORTS.b.p[0], PORTS.b.p[2]];
const R = 1.25;
const K = R * Math.SQRT1_2;
const towards = (end) => (end[0] < 0 ? -R : R);

export const SYMBOL = Object.freeze({
  terminals: { a: A, b: B },
  pad: [-2.5, -1.4, 2.5, 1.4],
  strokes: [
    { pts: [A, [towards(A), 0]], colour: INK },
    { pts: [B, [towards(B), 0]], colour: INK },
    { pts: circle([0, 0], R), closed: true, colour: INK },
    { pts: [[-K, -K], [K, K]], colour: INK },
    { pts: [[-K, K], [K, -K]], colour: INK },
  ],
  glow: { centre: [0, 0], radius: R - 0.07, colour: 0xf2b84a },
  dots: [A, B],
});
