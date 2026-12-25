/**
 * Give a compiled part its two looks (docs/research/44). The real layer is everything the part already drew
 * (subunit shells, folds, section faces) moved under one root; the diagram layer is built beside it
 * (diagram.js). Site markers stay where they were, on the part itself: they stand on both looks, at the
 * coordinates the sheet gives, and tell the diagram's shapes from the fitted model's.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { buildDiagram } from './diagram.js';
import { createLayers } from './layers.js';
import { sourceLine } from '../../core/look/realism.js';

/**
 * @param {object} ctx
 * @param {{ group: THREE.Group, rotor: THREE.Group, features: Map, owned: THREE.Material[], siteMaterials: THREE.Material[], meta: object, buffer: ArrayBuffer, owner: string }} p
 */
export function attachLooks(ctx, { group, rotor, features, owned, siteMaterials, meta, buffer, owner }) {
  const markers = new Set(features.values());
  const real = new THREE.Group();
  real.name = 'real';
  for (const child of [...group.children]) if (!markers.has(child)) real.add(child);
  group.add(real);
  const diagram = buildDiagram(ctx, meta, buffer);
  group.add(diagram.group);
  const sites = new Set(siteMaterials);
  const layers = createLayers({ real, realMaterials: owned.filter((m) => !sites.has(m)), diagram, hasReal: true, markers: [...markers] });
  const line = sourceLine({ source: `${meta.source.database} ${meta.source.entry}`, licence: meta.source.licence, state: meta.source.state }, owner);
  const source = line ? { ...line, entry: meta.source.entry, database: meta.source.database } : null;
  return {
    layers, diagram, owned: diagram.materials,
    api: {
      /** Realism wanted (0..1) and what is drawn (snapped; 1 while the body is cut). */
      realism: layers.get,
      effective: layers.effective,
      set(r) { diagram.retheme(); return layers.set(r); },
      info: () => ({ real: true, diagram: true, basis: 'structure', source, ringCount: diagram.glyph?.ringCount ?? null, realism: layers.get(), effective: layers.effective() }),
    },
    force: layers.force,
    /** The diagram's rotor turns with the real one. */
    spin(angle) { diagram.rotor.rotation.y = angle; },
  };
}
