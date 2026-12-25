/** Schematic symbol of a resistor: a zigzag between its two leads. Pure data. */
import { PORTS } from './ports.js';

const INK = 0x1d1a26;
const A = [PORTS.a.p[0], PORTS.a.p[2]];
const B = [PORTS.b.p[0], PORTS.b.p[2]];
const HALF = 1.5;
const PEAK = 0.62;
const TEETH = 6;

/** From -HALF to +HALF along x: half a tooth, TEETH - 1 full teeth, half a tooth. */
function zigzag() {
  const step = (HALF * 2) / TEETH;
  const pts = [[-HALF, 0]];
  for (let i = 0; i < TEETH; i += 1) pts.push([-HALF + step * (i + 0.5), i % 2 ? PEAK : -PEAK]);
  pts.push([HALF, 0]);
  return pts;
}

const towards = (end) => (end[0] < 0 ? -HALF : HALF);

export const SYMBOL = Object.freeze({
  terminals: { a: A, b: B },
  pad: [-2.9, -0.9, 2.9, 0.9],
  strokes: [
    { pts: [A, [towards(A), 0]], colour: INK },
    { pts: [B, [towards(B), 0]], colour: INK },
    { pts: zigzag(), colour: 0x6b5434, w: 0.15 },
  ],
  dots: [A, B],
});
