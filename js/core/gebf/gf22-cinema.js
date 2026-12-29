/**
 * Station gf22 of the GEB foundations (symmetry and groups): the few computations its films need beyond groups.js. Pure: no DOM,
 * no clock, no randomness.
 *
 *   NAMES, nameOf(p)          the eight moves of the square named r^k s^f (k quarter turns after f reflections in the diagonal
 *                             through corner 0): e, r, r², r³, s, rs, r²s, r³s; the name is read as composition, right first.
 *   poseOf(p)                 { turns, flip }: the tile's pose that puts corner i at place p[i] (turns quarter turns in the plane,
 *                             then, if flip, a half turn about the vertical line through the centre)
 *   cayleyNames(G)            the Cayley table written with names, row a, column b holding a∘b
 *   cubeCorners()             the 24 rotations of the cube acting on its 8 corners (a corner is the set of its three faces)
 *   cubeFixedClasses(k)       the 24 rotations grouped by kind, with the k-colourings of the faces each fixes
 *   burnsideSweep()           Burnside against brute-force orbit counting for 1..6 beads, 2 and 3 colours, Cn and Dn: 24 cases
 *   lagrangeSweep()           Lagrange's three facts on every subgroup of D4, D3, ℤ12 and D6 found by the subset search
 *   subtract                  the non-example: (5 − 3) − 1 and 5 − (3 − 1)
 */
import * as G from './groups.js';

const keyOf = (p) => p.join(',');
const pow = (p, k) => { let q = G.identity(p.length); for (let i = 0; i < k; i += 1) q = G.compose(p, q); return q; };
const SUP = ['', '', '²', '³'];
/** r^k s^f, read right to left: s first (if f), then k quarter turns. */
export const moveOf = (k, f) => G.compose(pow(G.GENERATORS.r, k), f ? [...G.GENERATORS.s] : G.identity(4));
export const NAMES = Object.freeze([0, 1].flatMap((f) => [0, 1, 2, 3].map((k) => ({ k, f, name: f ? `${k ? `r${SUP[k]}` : ''}s` : k ? `r${SUP[k]}` : 'e', perm: moveOf(k, f) }))));
export function nameOf(p) { const n = NAMES.find((x) => keyOf(x.perm) === keyOf(p)); if (!n) throw new RangeError(`not a move of the square: ${p}`); return n.name; }
export const permOf = (name) => { const n = NAMES.find((x) => x.name === name); if (!n) throw new RangeError(`no move named ${name}`); return [...n.perm]; };

// The places of the corners, anticlockwise from the lower left, as the socket stands facing the viewer.
const PLACES = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const placeOf = ([x, y]) => PLACES.findIndex(([a, b]) => a === x && b === y);
/** Where the pose (turns, flip) sends each corner's place. */
export function permOfPose(turns, flip) {
  return PLACES.map(([x, y]) => {
    let [u, v] = [x, y]; for (let i = 0; i < turns; i += 1) [u, v] = [-v, u];
    if (flip) u = -u;
    return placeOf([u, v]);
  });
}
/** The tile's pose for a move: the in-plane quarter turns, then a flip about the vertical line. */
export function poseOf(p) {
  for (const flip of [false, true]) for (let turns = 0; turns < 4; turns += 1) if (keyOf(permOfPose(turns, flip)) === keyOf(p)) return { turns, flip };
  throw new RangeError(`no pose for ${p}`);
}
export const PLACE_XY = PLACES;

/** The table with names: rows a, columns b, a∘b in each cell. */
export const cayleyNames = (Gr) => Gr.map((a) => Gr.map((b) => nameOf(G.compose(a, b))));

// ---- the cube ------------------------------------------------------------------------------------------------------------
// Faces: 0 up, 1 down, 2 front, 3 back, 4 left, 5 right (groups.js). A corner is one face of each opposite pair.
export const CORNERS = Object.freeze([0, 1].flatMap((a) => [2, 3].flatMap((b) => [4, 5].map((c) => Object.freeze([a, b, c])))));
const cornerIndex = (faces) => CORNERS.findIndex((c) => c.every((f) => faces.includes(f)));
/** The 24 rotations acting on the 8 corners: corner i goes to the corner of its three faces' images. */
export const cubeCorners = () => G.cubeRotations().map((p) => CORNERS.map((c) => cornerIndex(c.map((f) => p[f]))));

/** The kinds of rotation of the cube, each with how many there are and the k-colourings of the faces each one fixes. */
export function cubeFixedClasses(k) {
  const R = G.cubeRotations(); const by = new Map();
  for (const p of R) {
    const fixed = p.filter((v, i) => v === i).length; const o = G.order(p);
    const kind = o === 1 ? 'identity' : o === 4 ? 'quarter turn about a face axis' : o === 3 ? 'third turn about a corner axis' : fixed === 2 ? 'half turn about a face axis' : 'half turn about an edge axis';
    const e = by.get(kind) ?? { kind, count: 0, fixes: k ** G.cycles(p) };
    e.count += 1; by.set(kind, e);
  }
  const order = ['identity', 'quarter turn about a face axis', 'half turn about a face axis', 'third turn about a corner axis', 'half turn about an edge axis'];
  return order.map((x) => by.get(x));
}

/** Burnside's average against orbits counted one by one: n = 1..6 beads, k = 2, 3 colours, under rotations and the dihedral group. */
export function burnsideSweep() {
  const out = [];
  for (let n = 1; n <= 6; n += 1) for (const k of [2, 3]) for (const kind of ['C', 'D']) {
    const Gr = kind === 'C' ? G.cyclicGroup(n) : G.dihedralGroup(n);
    out.push({ n, k, kind, order: Gr.length, burnside: G.burnside(Gr, k), brute: G.orbitsBrute(Gr, k) });
  }
  return out;
}

/** Lagrange on every subgroup the subset search finds in D4, D3, ℤ12 and D6. */
export function lagrangeSweep() {
  const groups = [['D4', G.D4], ['D3', G.D3], ['ℤ12', G.cyclicGroup(12)], ['D6', G.dihedralGroup(6)]];
  return groups.flatMap(([name, Gr]) => G.subgroups(Gr).map((H) => ({ group: name, order: Gr.length, sub: H.length, divides: Gr.length % H.length === 0, ...G.lagrange(Gr, H) })));
}

/** Subtraction regrouped: closed on the integers, not associative. */
export const subtract = Object.freeze({ left: (5 - 3) - 1, right: 5 - (3 - 1) });
