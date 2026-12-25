/**
 * The fallback diagram of a part that has no glyph (core/look/glyphs.js): one rounded block per subunit domain,
 * standing where the domain's own coordinates stand (core/look/schematic.js), filled with the colour of its role
 * from the page's tokens (lifted to 3:1 against the page) and outlined in its own darkened colour. Units: nm.
 *
 * Draw calls are scarce (four bodies share the stage's budget): all the blocks of a body are one tinted mesh
 * and one line mesh, and what turns (a rotor) is a second pair.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox } from '../_prim/index.js';
import { schematicOf } from '../../core/look/schematic.js';
import { fillOf, themeKey } from './palette.js';
import { HEAD_Y } from '../bilayer/ports.js';

const MAX_DEPTH_NM = 2.4;
const MIN_DEPTH_NM = 1.0;
const CORNER_SHARE = 0.3;
const MAX_CORNER_NM = 0.9;
const OUTLINE_PX = 1.5;

/** One non-indexed geometry for some blocks, with a `color` attribute and the vertex range of each block. */
function merged(blocks) {
  const parts = blocks.map((b) => {
    const w = b.x1 - b.x0;
    const h = b.y1 - b.y0;
    const d = Math.min(MAX_DEPTH_NM, Math.max(MIN_DEPTH_NM, b.z1 - b.z0));
    const g = rbox(w, h, d, Math.min(MAX_CORNER_NM, Math.min(w, h) * CORNER_SHARE), 2).toNonIndexed();
    g.translate((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    return g;
  });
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

/**
 * @param {object} ctx the stage's context ({ mat, line })
 * @returns {{ group: THREE.Group, rotor: THREE.Group, materials: THREE.Material[], retheme: () => void, blocks: object[] }}
 */
export function buildBlockDiagram(ctx, groups) {
  const blocks = schematicOf(groups, HEAD_Y);
  const group = new THREE.Group();
  group.name = 'diagram';
  const rotor = new THREE.Group();
  rotor.name = 'diagram-rotor';
  group.add(rotor);
  const tierCount = new Map();
  const toned = blocks.map((b) => {
    const nth = tierCount.get(b.tier) ?? 0;
    tierCount.set(b.tier, nth + 1);
    return { ...b, tone: nth % 2 };
  });
  const sets = [[group, toned.filter((b) => b.role !== 'rotor')], [rotor, toned.filter((b) => b.role === 'rotor')]]
    .filter(([, list]) => list.length)
    .map(([parent, list]) => ({ parent, list, ...merged(list) }));
  const materials = [];
  for (const set of sets) {
    // The substance 'envelope' carries a per-vertex tint in the flat state too; the line state drives its opacity (and
    // the realism fade); it stays solid in the lit state (userData.solid) so the blocks keep their depth.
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
      set.list.forEach((b, i) => {
        c.setHex(fillOf(b.role, b.tone));
        for (let v = set.ranges[i][0]; v < set.ranges[i][1]; v += 1) attr.setXYZ(v, c.r, c.g, c.b);
      });
      attr.needsUpdate = true;
    }
  };
  paint();
  return {
    group, rotor, blocks, materials,
    /** Read the colours again when the page's theme has changed since they were read. */
    retheme() { if (themeKey() !== theme) paint(); },
  };
}
