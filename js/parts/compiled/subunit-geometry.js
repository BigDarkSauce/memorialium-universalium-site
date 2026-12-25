/**
 * The geometry of a compiled part's subunits: each subunit's fold (helix tubes, loops, strand arrows) and its
 * true low-resolution envelope, gathered into sets that share a role, an identity colour and a style.
 * subunits.js draws these sets; this file only builds them.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball, merge } from '../_prim/index.js';
import { QUANTUM_NM, unpackGroup, segmentsOf } from './format.js';
import { strandGeometry } from './strand-mesh.js';

const RADIUS = Object.freeze({ H: 0.24, E: 0.12, C: 0.065 });
const RADIAL = Object.freeze({ H: 6, E: 3, C: 3 });
const STEP_NM = Object.freeze({ H: 0.7, E: 0.55, C: 0.55 });

/** Identity colours by role and position; at most six hues per part. */
const PALETTE = Object.freeze({
  subunit: [0x2f8f9d, 0x3a7ca5, 0x2f8f9d, 0x3a7ca5],
  rotor: [0x8a63b8, 0x7a55aa],
  gamma: 0x4a78c2, epsilon: 0x5b8fd0,
  stator: 0x4f8f6a, a: 0x2f9d8a, b: 0x5a8f4a, delta: 0x8a9a4a,
  head: [0xe0a23c, 0xd8683a],
});

export function colourOf(group) {
  if (group.colour !== undefined) {
    const colour = Number(group.colour);
    if (!Number.isInteger(colour)) throw new TypeError(`group "${group.id}" has a bad colour ${JSON.stringify(group.colour)}`);
    return colour;
  }
  if (PALETTE[group.id] !== undefined) return PALETTE[group.id];
  const entry = PALETTE[group.role] ?? PALETTE.stator;
  if (!Array.isArray(entry)) return entry;
  if (group.role === 'head') return entry[group.id.startsWith('alpha') ? 0 : 1];
  return entry[(group.n ?? 0) % entry.length];
}

/**
 * The fold of one subunit as two geometries: its helices (tubes with round ends) and everything else (loops
 * and strands). They are drawn apart so that a cut can put the thin loops aside: seen end-on past a section
 * they are shards, not structure.
 */
function cartoonGeometry(group, buffer) {
  const helices = [];
  const loops = [];
  for (const segment of segmentsOf(group, buffer)) {
    if (segment.points.length < 2) continue;
    // A strand is drawn as the textbook's flat arrow, N to C, not as a thin tube.
    if (segment.kind === 'E') { const arrow = strandGeometry(segment.points); if (arrow) loops.push(arrow); continue; }
    const curve = new THREE.CatmullRomCurve3(segment.points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const tubular = Math.max(2, Math.round(curve.getLength() / STEP_NM[segment.kind]));
    const tubeGeometry = new THREE.TubeGeometry(curve, tubular, RADIUS[segment.kind], RADIAL[segment.kind], false);
    if (segment.kind !== 'H') { loops.push(tubeGeometry); continue; }
    helices.push(tubeGeometry);
    for (const end of [segment.points[0], segment.points[segment.points.length - 1]]) {
      // Five segments round, as the tube's six-sided section reads the same at stage distance: this keeps the
      // folded caps (which used to be one smooth shell) inside the 300,000-triangle frame budget.
      helices.push(ball(RADIUS.H, 5, 3).translate(...end));
    }
  }
  return { helices: helices.length ? merge(helices) : null, loops: loops.length ? merge(loops) : null };
}

function envelopeGeometry(group, buffer) {
  const { positions, indices } = unpackGroup(group, buffer);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(positions, (v) => v * QUANTUM_NM), 3));
  geometry.setIndex(new THREE.BufferAttribute(indices.slice(), 1));
  geometry.computeVertexNormals();
  return geometry;
}

/** Plan direction [x, z] from the part towards the viewer of the object pose of a sectioned membrane view. */
const TOWARDS_VIEWER = [0.38, 0.92];

/** How far towards the viewer of the object pose a group's surface stands, on average. */
function frontness(group, buffer) {
  const { positions } = unpackGroup(group, buffer);
  let sum = 0;
  for (let i = 0; i < positions.length; i += 3) sum += positions[i] * TOWARDS_VIEWER[0] + positions[i + 2] * TOWARDS_VIEWER[1];
  return positions.length ? sum / (positions.length / 3) : 0;
}

const STYLES = Object.freeze(['fold', 'solid', 'window']);

/**
 * How each subunit is drawn once lit.
 *   fold   its secondary structure inside a faint true-shape shell: right where helices carry the meaning
 *          (a channel's pore-lining helices, a rotor ring, a stalk).
 *   solid  a smooth opaque true-shape surface: right for a large globular domain, whose fold drawn in full
 *          is a tangle.
 *   window the same surface as a ghost.
 * A part compiled with styles says so per group; an older part gets the rule it was built for.
 */
function stylesOf(meta, buffer) {
  if (meta.groups.every((g) => g.style !== undefined)) {
    for (const g of meta.groups) if (!STYLES.includes(g.style)) throw new RangeError(`group "${g.id}" has unknown style "${g.style}"`);
    return new Map(meta.groups.map((g) => [g.id, g.style]));
  }
  const styles = new Map(meta.groups.map((g) => [g.id, g.role === 'head' ? 'solid' : 'fold']));
  for (const kind of ['alpha', 'beta']) {
    const front = meta.groups.filter((g) => g.role === 'head' && g.id.startsWith(kind))
      .map((g) => ({ id: g.id, z: frontness(g, buffer) })).sort((x, y) => y.z - x.z)[0];
    if (front) styles.set(front.id, 'window');
  }
  return styles;
}

/**
 * The sets of a part: subunits that share a role, a colour and a style, with their geometries.
 * @returns {{ sets: Map<string, object>, axes: object[] }}
 */
export function setsOf(meta, buffer) {
  const styles = stylesOf(meta, buffer);
  const sets = new Map();
  const axes = [];
  for (const group of meta.groups) {
    const colour = colourOf(group);
    const style = styles.get(group.id);
    // The subunits of a folded cap (PsbO, PsbU, PsbV) are one set drawn as one mesh tinted per vertex: each keeps
    // its identity colour and the cap stays one draw call. Their strands and loops stay with their helices (a
    // beta barrel's strands are its shape).
    const tinted = group.role === 'cap' && style === 'fold';
    const key = tinted ? 'cap:tinted:fold' : `${group.role}:${colour}:${style}`;
    const set = sets.get(key) ?? { key, role: group.role, colour, style, tinted, folds: [], loops: [], shells: [], tints: [] };
    const fold = style === 'fold' ? cartoonGeometry(group, buffer) : null;
    if (tinted) {
      for (const g of [fold?.helices, fold?.loops]) if (g) set.tints.push({ geometry: g, colour });
    } else {
      if (fold?.helices) set.folds.push(fold.helices);
      if (fold?.loops) set.loops.push(fold.loops);
    }
    // The axis of every helix that is drawn as a fold: where the body's slice crosses one, a clean round face stands.
    if (fold) for (const segment of segmentsOf(group, buffer)) if (segment.kind === 'H' && segment.points.length >= 2) axes.push({ colour, rotor: group.role === 'rotor', points: segment.points });
    set.shells.push(envelopeGeometry(group, buffer));
    sets.set(key, set);
  }
  return { sets, axes };
}
