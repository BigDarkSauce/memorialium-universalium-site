/**
 * Shading helpers for a compiled part's subunits: contact shade baked into the solid surfaces, and several
 * shells merged into one mesh tinted per vertex (one draw call instead of one per subunit).
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { contactShade } from './contact.js';

const CONTACT = Object.freeze({ reach: 0.85, floor: 0.42 });
/** A cut face is drawn a little lighter than the skin, as a section is in a textbook plate. */
const CUT_LIGHTEN = 1.3;
const CUT_NEAR_NM = 0.07;

/** Is this point on one of the two flat faces of a part's compiled-in wedge cut (meta.section)? */
function onCutFace(section, x, z) {
  if (section?.kind !== 'wedge') return false;
  const turn = section.to > section.from ? 1 : -1;
  const into = (angle, sign) => sign * (-(x - section.axis[0]) * Math.sin(angle) + (z - section.axis[1]) * Math.cos(angle));
  const a = into(section.from, turn);
  const b = into(section.to, -turn);
  return (Math.abs(a) < CUT_NEAR_NM && b > -CUT_NEAR_NM) || (Math.abs(b) < CUT_NEAR_NM && a > -CUT_NEAR_NM);
}

/**
 * Contact shade for the solid surfaces: each is darkened where another subunit of the body stands close.
 * Returns, per set, the vertex colours of its shells in merge order (the shells are made non-indexed here,
 * which is the order `merge` keeps).
 * @returns {Map<object, Float32Array>}
 */
export function shadedSolids(sets, section) {
  const solids = [...sets.values()].filter((s) => s.style === 'solid');
  for (const set of solids) set.shells = set.shells.map((g) => { const flat = g.toNonIndexed(); g.dispose(); return flat; });
  const positionsOf = (g) => g.attributes.position.array;
  const colours = new Map();
  for (const set of solids) {
    const parts = set.shells.map((geometry, i) => {
      const others = solids.flatMap((o) => o.shells.filter((g, j) => !(o === set && j === i))).map(positionsOf);
      const shade = contactShade(positionsOf(geometry), others, CONTACT);
      const at = positionsOf(geometry);
      // The seam between subunits is dark; the cut face, which is nearest of all to its neighbour, is light.
      if (section) for (let v = 0; v < shade.length; v += 1) if (onCutFace(section, at[v * 3], at[v * 3 + 2])) shade[v] = CUT_LIGHTEN;
      return shade;
    });
    const all = new Float32Array(parts.reduce((n, part) => n + part.length, 0) * 3);
    let at = 0;
    for (const part of parts) for (const k of part) { all[at] = k; all[at + 1] = k; all[at + 2] = k; at += 3; }
    colours.set(set, all);
  }
  return colours;
}

/**
 * Several non-indexed geometries as one, each tinted with its own colour (attribute `color`, linear RGB).
 * The inputs are left as they are: each still carries its set's stencil cut face.
 * @param {{ geometry: THREE.BufferGeometry, colour: number }[]} parts
 * @returns {THREE.BufferGeometry|null}
 */
export function mergeTinted(parts) {
  const total = parts.reduce((n, p) => n + p.geometry.attributes.position.count, 0);
  if (!total) return null;
  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  const colour = new Float32Array(total * 3);
  const c = new THREE.Color();
  let at = 0;
  for (const p of parts) {
    const count = p.geometry.attributes.position.count;
    position.set(p.geometry.attributes.position.array, at * 3);
    normal.set(p.geometry.attributes.normal.array, at * 3);
    c.setHex(p.colour);
    for (let i = at; i < at + count; i += 1) { colour[i * 3] = c.r; colour[i * 3 + 1] = c.g; colour[i * 3 + 2] = c.b; }
    at += count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  return out;
}
