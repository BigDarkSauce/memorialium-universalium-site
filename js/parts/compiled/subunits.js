/**
 * The subunits of a compiled part (build.js draws the part; this file draws what it is made of; the geometry
 * comes from subunit-geometry.js and the shading helpers from subunit-shade.js).
 *
 * Each subunit is drawn twice, linked: its secondary structure (helix tubes on fitted axes, thin loops and
 * strands) inside its true low-resolution envelope. Subunits that share a role, an identity colour and a
 * style form one set.
 *
 * In the diagram pose a folded subunit reads as a textbook schematic, not a filled shape: its envelope is a
 * pale tint inside its own outline and its helices stand inside it as flat-inked cylinders, cut where the
 * stage's section cuts the body. Only a solid subunit (a globular head) keeps a filled cut face.
 *
 * Draw calls are the scarce thing here (four complexes share 120): the translucent shells of a body are one
 * mesh tinted per vertex, and all its outlines are one line mesh tinted per vertex. Only what must differ
 * per set is drawn per set: the stencil cut face, which is one flat colour.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { merge, mesh } from '../_prim/index.js';
import { setsOf } from './subunit-geometry.js';
import { shadedSolids, mergeTinted } from './subunit-shade.js';

export { mergeTinted };

const OUTLINE_PX = 1.3;
/**
 * Opacity of a ghost set's envelope: `flat` in the diagram pose, `lifted` once lit. In the diagram the
 * envelope is opaque (a dozen overlapping translucent shells stack into a dark mass) but pale: its glow is
 * lifted `PALE` of the way to white, a light card of its own colour that the cut-away helices stand on.
 */
const SHELL = Object.freeze({ fold: { flat: 1, lifted: 0.2 }, window: { flat: 1, lifted: 0.1 } });
const PALE = 0.8;
/**
 * In the diagram a helix is inked a little darker than its own colour (unlit), so the fold reads against the
 * pale card it stands on. Once lit, shading gives the contrast instead.
 */
const HELIX_INK = 0.8;
/** A stator's ghost shell lies across what it holds: keep it fainter than the rest. */
const FAINT_ROLES = Object.freeze({ stator: 0.1 });

/** Add a set's fold meshes (helices always; loops and strands only once lit) under `holder`. */
function addFold(ctx, set, holder, owner, sink) {
  if (set.tinted && set.tints.length) {
    const material = ctx.mat('protein', { colour: 0xffffff, owner, shade: true });
    sink.owned.push(material);
    // The cap's fold is its shape (PsbO's barrel): drawn in both poses.
    holder.add(mesh(mergeTinted(set.tints), material));
  }
  if (!set.folds.length && !set.loops.length) return;
  const material = ctx.mat('protein', { colour: set.colour, owner });
  sink.owned.push(material);
  ctx.line.fill(material, HELIX_INK); // the later registration sets the diagram's ink for this body's fold
  // Where the body's own plane cuts a helix, the helix shows one filled round face (section.js). The tube
  // itself is hollow, so it gets no stencil cap of its own: that would be a second, hollow ring.
  if (set.folds.length) {
    // Helices are drawn in the diagram pose too: they are what the schematic is made of.
    const fold = mesh(merge(set.folds), material);
    holder.add(fold);
    if (set.role === 'rotor') sink.rotorHelices.push(fold);
  }
  if (set.loops.length) {
    // Thin loops would only scribble over the diagram: they wait for the lit object.
    const loops = mesh(merge(set.loops), material);
    ctx.line.onlyWhenLit(loops);
    holder.add(loops);
    sink.loopMeshes.push(loops);
  }
}

/**
 * Draw the subunits under `parents` ({ fixed, rotor }). Materials are the body's own, so the body can be cut
 * by its own plane.
 * @returns {{ owned: THREE.Material[], asideWhenCut: THREE.Object3D[], axes: object[], loopMeshes: THREE.Mesh[], rotorHelices: THREE.Mesh[] }}
 *   `asideWhenCut`: what steps aside while the body is cut (the translucent shells, their lines and cut faces)
 */
export function addSubunits(ctx, parents, meta, buffer, slice) {
  const { sets, axes } = setsOf(meta, buffer);
  const shade = shadedSolids(sets, meta.section);
  const owner = ctx.bodyId ?? meta.id;
  const sink = { owned: [], loopMeshes: [], rotorHelices: [] };
  const asideWhenCut = [];
  // Per parent (what turns, what stands): the ghost shells and the solid shells, to be drawn as few meshes.
  const ghostParts = new Map();   // `${rotor|fixed}:${lifted}` -> { parent, lifted, flat, parts: [{ geometry, colour }] }
  const lineParts = { rotor: { ghost: [], solid: [] }, fixed: { ghost: [], solid: [] } };

  for (const set of sets.values()) {
    const where = set.role === 'rotor' ? 'rotor' : 'fixed';
    const parent = parents[where];
    const holder = new THREE.Group();
    holder.name = set.key;
    parent.add(holder);
    addFold(ctx, set, holder, owner, sink);
    const solid = set.style === 'solid';
    const geometry = merge(set.shells);
    let shell;
    if (solid) {
      const material = ctx.mat('protein', { colour: set.colour, owner, shade: true });
      sink.owned.push(material);
      shell = mesh(geometry, material, { cast: true, receive: true });
      shell.geometry.setAttribute('color', new THREE.BufferAttribute(shade.get(set), 3));
      holder.add(shell);
      lineParts[where].solid.push({ geometry, colour: set.colour });
    } else {
      // The shell of a ghost set is drawn as part of its parent's one tinted mesh (below). This carrier is
      // never drawn itself (no layer): it holds the set's geometry for the set's own stencil cut face.
      shell = new THREE.Mesh(geometry, undefined);
      shell.layers.disableAll();
      shell.raycast = () => {};
      const ghostHolder = new THREE.Group();
      ghostHolder.add(shell);
      holder.add(ghostHolder);
      asideWhenCut.push(ghostHolder);
      const lifted = FAINT_ROLES[set.role] ?? SHELL[set.style].lifted;
      const key = `${where}:${lifted}`;
      if (!ghostParts.has(key)) ghostParts.set(key, { parent, lifted, flat: SHELL[set.style].flat, parts: [] });
      // A folded cap is read from its cartoon (PsbO's barrel, the cytochromes' helices): it gets no veil, which
      // would only blur the strands. Its carrier above still gives the stencil cut face of the body's slice.
      if (!set.tinted) {
        ghostParts.get(key).parts.push({ geometry, colour: set.colour });
        lineParts[where].ghost.push({ geometry, colour: set.colour });
      }
    }
    // Where the stage's section cuts the diagram, only a solid subunit shows a filled cut face: a folded one
    // shows its cut helices inside its pale envelope, as a cut-away schematic does. The body's own slice
    // keeps a cut face for every set.
    if (solid) ctx.line.cap(shell, set.colour, ctx.scene, ctx.line.section, [slice]);
    ctx.line.cap(shell, set.colour, ctx.scene, slice, [ctx.line.section]);
  }

  // One translucent mesh per parent and opacity, tinted per vertex with each subunit's colour.
  for (const g of ghostParts.values()) {
    const geometry = mergeTinted(g.parts);
    if (!geometry) continue;
    const material = ctx.mat('envelope', { tinted: true, flat: g.flat, lifted: g.lifted, pale: PALE });
    sink.owned.push(material);
    const shells = mesh(geometry, material, { cast: false, receive: false });
    shells.renderOrder = 1;
    const aside = new THREE.Group();
    aside.add(shells);
    g.parent.add(aside);
    asideWhenCut.push(aside);
  }
  // One line mesh per parent for the ghosts (it steps aside with them) and one for the solids: every
  // subunit keeps its own outline in its own darkened colour.
  for (const where of ['rotor', 'fixed']) {
    for (const kind of ['ghost', 'solid']) {
      const geometry = mergeTinted(lineParts[where][kind]);
      if (!geometry) continue;
      const aside = new THREE.Group();
      parents[where].add(aside);
      ctx.line.outlineTinted(aside, geometry, OUTLINE_PX);
      if (kind === 'ghost') asideWhenCut.push(aside);
    }
  }
  return { owned: [...new Set(sink.owned)], asideWhenCut, axes, loopMeshes: sink.loopMeshes, rotorHelices: sink.rotorHelices };
}
