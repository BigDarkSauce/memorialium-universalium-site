/**
 * A wire in a schematic: a straight run, or two runs at a right angle. Pure.
 *
 *   orthogonalRoute(a, b, centre) -> [[x, z], ...]   plan points from end a to end b
 *
 * Where a bend is needed there are two possible corners; the one farther from `centre` (the middle of
 * the circuit) is taken, so wires run round the outside of the loop and never across its parts.
 */
const ALIGNED = 1e-6;

export function orthogonalRoute(a, b, centre = [0, 0]) {
  for (const p of [a, b, centre]) {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)) throw new TypeError('a route needs finite plan points [x, z]');
  }
  if (Math.abs(a[0] - b[0]) < ALIGNED || Math.abs(a[1] - b[1]) < ALIGNED) return [[...a], [...b]];
  const corners = [[a[0], b[1]], [b[0], a[1]]];
  const far = (c) => Math.hypot(c[0] - centre[0], c[1] - centre[1]);
  const corner = far(corners[0]) >= far(corners[1]) ? corners[0] : corners[1];
  return [[...a], corner, [...b]];
}
