/**
 * Two eyes: binocular geometry (CMRB foundations, station rf24 `stereo`). Pure: no DOM, no random source, no clock.
 * Target values: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md rf24 "Core" and phase3/ch24.md. The eyes sit at (-I/2, 0) and
 * (+I/2, 0) and look along +y; distances in metres. js/core/cmrb/stereo.js (read-only) supplies disparity, depthThreshold,
 * candidates, venetianBlind, filterNetwork, fusionLimit, sizeDisparity, davinci and rivalryRun.
 *
 *   vergence(I, Z)                     2 atan(I/(2Z)) degrees: I = 0.065, Z = 1 -> 3.72
 *   vergenceSensitivity(I, Z, dZ)      change of vergence for a depth step, arcmin: small-angle derivative I dZ/Z^2 (8.94 at
 *                                      0.5 m) and the exact difference of the two angles (8.73)
 *   horopter(I, Z)                     the Vieth-Muller circle through both eyes and the fixation point: centre (0, 0.49947),
 *                                      radius 0.50053 for I = 0.065, Z = 1
 *   disparityAt(I, fixation, point)    signed disparity in arcmin: the point's subtended angle minus the vergence on fixation
 *                                      (positive crossed, nearer; 0 on the horopter)
 *   monocularStrip(I, Z, Zb)           width I (Zb - Z)/Z of the wall strip seen by one eye past an edge at Z: 0.065 m
 */

const DEG = Math.PI / 180;
const ARCMIN = DEG / 60;

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** @param {number | [number, number]} p a midline distance or a point (x, y) @returns {[number, number]} */
function asPoint(p) {
  if (typeof p === 'number') return [0, p];
  if (Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) return [p[0], p[1]];
  throw new RangeError('a point is a midline distance or an [x, y] pair');
}

/** Angle (radians) between the lines of sight from the two eyes to the point (x, y). */
function subtended(I, [x, y]) {
  if (!(y > 0)) throw new RangeError(`the point must lie in front of the eyes (y > 0), got ${y}`);
  return Math.atan2(x + I / 2, y) - Math.atan2(x - I / 2, y);
}

/**
 * Vergence angle on a midline target. @param {number} I interocular distance @param {number} Z target distance
 * @returns {number} degrees. I = 0.065: 14.81 (0.25 m), 7.44 (0.5), 3.72 (1), 1.86 (2), 0.62 (6)
 */
export function vergence(I, Z) {
  positive('I', I); positive('Z', Z);
  return (2 * Math.atan(I / (2 * Z))) / DEG;
}

/**
 * How much the vergence changes for a depth step dZ behind a midline target at Z.
 * @param {number} I @param {number} Z @param {number} [dZ] step (default 1 cm)
 * @returns {{ derivative: number, exact: number }} arcmin. Z = 0.5: derivative I dZ/Z^2 = 8.94, exact difference 8.73;
 *   Z = 6: 0.062 both
 */
export function vergenceSensitivity(I, Z, dZ = 0.01) {
  positive('I', I); positive('Z', Z);
  if (!(Z + dZ > 0)) throw new RangeError('Z + dZ must be positive');
  const derivative = (I * dZ) / (Z * Z) / ARCMIN;
  const exact = ((vergence(I, Z) - vergence(I, Z + dZ)) * 60);
  return { derivative, exact };
}

/**
 * The Vieth-Muller circle: centre on the midline at (0, c) with c = (Z^2 - (I/2)^2)/(2Z), radius Z - c.
 * @param {number} I @param {number} Z fixation distance on the midline
 * @returns {{ centre: [number, number], radius: number }} I = 0.065, Z = 1: centre (0, 0.49947), radius 0.50053
 */
export function horopter(I, Z) {
  positive('I', I); positive('Z', Z);
  if (!(Z > I / 2)) throw new RangeError('the fixation point must lie farther than half the interocular distance');
  const c = (Z * Z - (I * I) / 4) / (2 * Z);
  return { centre: [0, c], radius: Z - c };
}

/**
 * Signed disparity of a point relative to fixation: its subtended angle minus the vergence on the fixation point.
 * @param {number} I @param {number | [number, number]} fixation midline distance or (x, y)
 * @param {number | [number, number]} point midline distance or (x, y)
 * @returns {number} arcmin; fixation 1 m: 0.9 m on the midline +24.80 (crossed), 1.1 m -20.29 (uncrossed), 0 on the horopter
 */
export function disparityAt(I, fixation, point) {
  positive('I', I);
  return (subtended(I, asPoint(point)) - subtended(I, asPoint(fixation))) / ARCMIN;
}

/**
 * Width of the strip of a background wall at Zb that one eye sees past an occluding edge at Z: I (Zb - Z)/Z (each strip lies on
 * the side of the eye that sees it).
 * @param {number} I @param {number} Z edge distance @param {number} Zb wall distance (>= Z) @returns {number} 0.065 for 0.5 m before 1 m
 */
export function monocularStrip(I, Z, Zb) {
  positive('I', I); positive('Z', Z);
  if (!(Zb >= Z)) throw new RangeError(`the wall must lie behind the edge (Zb ${Zb} < Z ${Z})`);
  return (I * (Zb - Z)) / Z;
}
