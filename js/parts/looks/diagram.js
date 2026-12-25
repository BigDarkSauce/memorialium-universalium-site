/**
 * The diagram look of a compiled part. A part with a glyph (core/look/glyphs.js) is drawn as its schematic: each
 * unit's outline extruded to the depth it has in the part, rounded at the edge, filled in its role's colour from the
 * page's tokens (lifted to 3:1 against the page) and outlined in its own darkened colour. Flat in the diagram
 * pose, toon-lit once the object rises: the same shapes carried across the lift, no shadow maps. A part without a
 * glyph keeps the block schematic (block-diagram.js). Units: nanometres, the part's frame.
 *
 * Draw calls are scarce (four bodies share the stage's budget): all the units of a body are one tinted mesh and
 * one line mesh, and what turns (the ring, the stalk) is a second pair under the rotor group.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { QUANTUM_NM, unpackGroup } from '../compiled/format.js';
import { glyphOf } from '../../core/look/glyphs.js';
import { buildBlockDiagram } from './block-diagram.js';
import { fillOf, themeKey } from './palette.js';
import { HEAD_Y } from '../bilayer/ports.js';

const OUTLINE_PX = 1.5;
/** How far the extrusion's edge is rounded (nm): the least of this and a fifth of the unit's depth. */
const BEVEL_NM = 0.14;

function groupsOf(meta, buffer) {
  return meta.groups.map((g) => {
    const { positions } = unpackGroup(g, buffer);
    const points = new Float64Array(positions.length);
    for (let i = 0; i < positions.length; i += 1) points[i] = positions[i] * QUANTUM_NM;
    return { id: g.id, role: g.role || 'subunit', points };
  });
}

/** One unit as a bevelled prism: its outline extruded across its depth, turned by its yaw, put at its place. */
function prismOf(u) {
  const shape = new THREE.Shape(u.outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const b = Math.min(BEVEL_NM, u.depth / 5);
  const solid = Math.max(0.01, u.depth - 2 * b);
  let g = new THREE.ExtrudeGeometry(shape, { depth: solid, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 1, steps: 1 });
  if (g.index) g = g.toNonIndexed();
  g.translate(0, 0, -solid / 2);
  g.rotateY(u.yaw);
  g.translate(u.at[0], u.at[1], u.at[2]);
  return g;
}

/** One non-indexed geometry for some units, with a `color` attribute and the vertex range of each unit. */
function merged(units) {
  const parts = units.map(prismOf);
  const total = parts.reduce((n, g) => n + g.attributes.position.count, 0);
  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  const ranges = [];
  let at = 0;
  for (const g of parts) {
    const n = g.attributes.position.count;
    position.set(g.attributes.position.array, at * 3);
    normal.set(g.attributes.normal.array, at * 3);
    ranges.push([at, at + n]);
    at += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
  return { geometry: out, ranges };
}

function buildGlyph(ctx, glyph) {
  const group = new THREE.Group();
  group.name = 'diagram';
  const rotor = new THREE.Group();
  rotor.name = 'diagram-rotor';
  group.add(rotor);
  const sets = [[group, glyph.units.filter((u) => !u.spin)], [rotor, glyph.units.filter((u) => u.spin)]]
    .filter(([, list]) => list.length)
    .map(([parent, list]) => ({ parent, list, ...merged(list) }));
  const materials = [];
  for (const set of sets) {
    // The 'envelope' substance carries a per-vertex tint in the flat state too; the line state drives its opacity (and
    // the realism fade); it stays solid in the lit state (userData.solid) so the units keep their depth.
    const material = ctx.mat('envelope', { tinted: true, flat: 1, lifted: 1, pale: 0 });
    material.userData.fadeBy = 'line';
    material.userData.solid = true;
    material.userData.unclipped = true;   // a drawing: the stage's section does not cut it
    materials.push(material);
    const mesh = new THREE.Mesh(set.geometry, material);
    mesh.renderOrder = 3;
    mesh.raycast = () => {};
    set.parent.add(mesh);
    const aside = new THREE.Group();
    set.parent.add(aside);
    ctx.line.outlineTinted(aside, set.geometry, OUTLINE_PX);
  }
  let theme = null;
  const paint = () => {
    theme = themeKey();
    const c = new THREE.Color();
    for (const set of sets) {
      const attr = set.geometry.attributes.color;
      set.list.forEach((u, i) => {
        c.setHex(fillOf(u.role, u.tone));
        for (let v = set.ranges[i][0]; v < set.ranges[i][1]; v += 1) attr.setXYZ(v, c.r, c.g, c.b);
      });
      attr.needsUpdate = true;
    }
  };
  paint();
  return {
    group, rotor, blocks: glyph.units, materials, glyph,
    /** Read the colours again when the page's theme has changed since they were read. */
    retheme() { if (themeKey() !== theme) paint(); },
  };
}

/**
 * @param {object} ctx the stage's context ({ mat, line })
 * @returns {{ group: THREE.Group, rotor: THREE.Group, materials: THREE.Material[], retheme: () => void, blocks: object[] }}
 */
export function buildDiagram(ctx, meta, buffer) {
  const groups = groupsOf(meta, buffer);
  const glyph = glyphOf(meta.id, groups, meta.sites, HEAD_Y);
  return glyph ? buildGlyph(ctx, glyph) : buildBlockDiagram(ctx, groups);
}
