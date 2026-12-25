/**
 * The board in a schematic is the sheet the circuit is drawn on: a thin frame, no fill. It becomes the
 * wooden board only as the object rises. Pure data.
 */
import { SIZE } from './ports.js';

const X = SIZE.w / 2;
const Z = SIZE.d / 2;

export const SYMBOL = Object.freeze({
  terminals: {},
  pad: [-X, -Z, X, Z],
  strokes: [{ pts: [[-X, -Z], [X, -Z], [X, Z], [-X, Z]], closed: true, colour: 0x8a7a66, w: 0.07 }],
});
