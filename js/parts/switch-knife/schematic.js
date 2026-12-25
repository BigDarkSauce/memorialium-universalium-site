/**
 * Schematic symbol of a single-pole switch: two contacts and a blade hinged on one of them.
 * The blade is drawn by the stage at the angle the real blade stands at. Pure data.
 */
import { PORTS } from './ports.js';

const INK = 0x1d1a26;
const A = [PORTS.a.p[0], PORTS.a.p[2]];
const B = [PORTS.b.p[0], PORTS.b.p[2]];
const HINGE = [-1.5, 0];
const TIP = [1.5, 0];

export const SYMBOL = Object.freeze({
  terminals: { a: A, b: B },
  pad: [-3.3, -2.0, 3.3, 1.0],
  strokes: [
    { pts: [A, HINGE], colour: INK },
    { pts: [TIP, B], colour: INK },
  ],
  /** Open, the blade swings up the page (towards -z) by `openAngle` radians about the hinge. */
  blade: { hinge: HINGE, tip: TIP, openAngle: 0.5, colour: 0x9a5230, w: 0.2 },
  dots: [A, B, HINGE, TIP],
});
