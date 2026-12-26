/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c15 "Seeing in depth" (Chapter 11, ch11.B): depth-selective surface
 * capture as glass trays catching ink, computed for lesson u15 with the filling-in law of filling.js.
 *
 *   depthTrays({ rims, ink, D, n, from, to, seen })
 *     one line of n filling-in cells per depth tray; the same feature-contour ink X_i = ink falls on cells [from, to) of
 *     every tray (one stream for every depth); a tray's rim is its boundary, a wall of the law (permeability 0):
 *       'closed'  aligned with the ink and sealed: walls on both sides of [from, to)
 *       'broken'  aligned but with a gap: no wall holds, the ink spreads along the whole line
 *       'offset'  sealed, but around [to, to + (to - from)), beside the ink: nothing falls inside it
 *     The steady state of dS_i/dt = -D S_i + sum_j P_ij (S_j - S_i) + X_i (filling.js steady, delta 1) gives the level held
 *     inside each rim (its mean). A sealed compartment holds exactly ink/D (filling.js compartmentMean); a surface is seen
 *     where the level reaches the fraction `seen` of that full level [ours].
 *
 * Every parameter is ours: n = 30, ink on cells 10..19, ink = D = 0.01 (full level 1), seen = 0.5. Pure: no DOM, no clock,
 * no randomness.
 */
import { permeability, steady } from './filling.js';

/**
 * @param {{ rims: ('closed'|'broken'|'offset')[], ink?: number, D?: number, n?: number, from?: number, to?: number, seen?: number }} p
 * @returns {{ full: number, trays: { rim: string, received: number, level: number, min: number, max: number, seen: boolean }[] }}
 *   rims closed, broken, offset (ours): levels 1.000, 0.426, 0.000; only the closed tray is seen.
 */
export function depthTrays({ rims, ink = 0.01, D = 0.01, n = 30, from = 10, to = 20, seen = 0.5 }) {
  if (!(D > 0) || !(ink > 0)) throw new RangeError('depthTrays: ink and D must be positive');
  const width = to - from;
  if (!(Number.isInteger(from) && Number.isInteger(to) && from >= 1 && width >= 2 && to + width <= n)) throw new RangeError('depthTrays: the ink and the offset rim must fit on the line');
  const full = ink / D;
  const X = Array.from({ length: n }, (_, i) => (i >= from && i < to ? ink : 0));
  const zero = new Array(n).fill(0);
  const trays = rims.map((rim) => {
    let walls; let cells;
    if (rim === 'closed') { walls = [from - 1, to - 1]; cells = [from, to]; }
    else if (rim === 'broken') { walls = []; cells = [from, to]; }
    else if (rim === 'offset') { walls = [to - 1, to + width - 1].filter((w) => w < n - 1); cells = [to, to + width]; }
    else throw new RangeError(`depthTrays: unknown rim ${rim}`);
    const S = steady(X, permeability(zero, { delta: 1, epsilon: 0, walls }), D);
    const part = Array.from(S.subarray(cells[0], cells[1]));
    const level = part.reduce((a, b) => a + b, 0) / part.length;
    const received = X.slice(cells[0], cells[1]).reduce((a, b) => a + b, 0);
    return { rim, received, level, min: Math.min(...part), max: Math.max(...part), seen: level >= seen * full };
  });
  return { full, trays };
}
