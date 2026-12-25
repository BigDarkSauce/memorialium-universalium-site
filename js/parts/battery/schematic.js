/**
 * Schematic symbol of a single cell: a long thin plate (positive) and a short thick plate (negative),
 * as in IEC 60617. Plan coordinates [x, z] in the part's own frame; the leads end on the two terminals.
 * Pure data.
 */
import { PORTS } from './ports.js';

const INK = 0x1d1a26;
const PLUS = [PORTS.plus.p[0], PORTS.plus.p[2]];
const MINUS = [PORTS.minus.p[0], PORTS.minus.p[2]];
const GAP = 0.38;

export const SYMBOL = Object.freeze({
  terminals: { plus: PLUS, minus: MINUS },
  pad: [-4.6, -1.9, 4.6, 1.9],
  strokes: [
    { pts: [PLUS, [GAP, 0]], colour: INK },
    { pts: [MINUS, [-GAP, 0]], colour: INK },
    { role: 'plate', pts: [[GAP, -1.5], [GAP, 1.5]], colour: INK, w: 0.14 },
    { role: 'plate', pts: [[-GAP, -0.8], [-GAP, 0.8]], colour: INK, w: 0.34 },
    // the plus sign beside the long plate; a cross reads the same whichever way the part is turned
    { pts: [[1.15, -1.3], [1.85, -1.3]], colour: 0xb5482f },
    { pts: [[1.5, -1.65], [1.5, -0.95]], colour: 0xb5482f },
  ],
  dots: [PLUS, MINUS],
});
