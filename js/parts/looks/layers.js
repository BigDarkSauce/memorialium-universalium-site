/**
 * Two layers of one body: the real shape (computed from a fitted model) and the author's diagram. One number,
 * the body's realism, sets both: the diagram's opacity is 1 - r and the real layer's r (core/look/realism.js).
 * Outlines of the diagram stay opaque while it shows; the real layer's own lines fade with it. A layer that
 * is fully faded is not drawn at all, so only a blended body pays for two.
 *
 *   createLayers({ real, realMaterials, diagram, hasReal }) -> { set(r), get(), effective(), force(on) }
 *     real          the Object3D holding everything the real layer draws
 *     realMaterials the real layer's own materials (a translucent envelope is faded by the line state itself)
 *     diagram       { group, materials } or null
 */
import { clampRealism, snapRealism } from '../../core/look/realism.js';

const FADED_BELOW = 0.999;

function setAlpha(material, alpha) {
  if (material.userData.fadeBy === 'line') { material.userData.fade = alpha; return; }
  // Atoms (compiled/atoms.js) stay opaque and fade by a screen-door dither: thousands of spheres are never sorted.
  if (material.userData.fadeBy === 'dither') { material.uniforms.uAlpha.value = alpha; return; }
  const transparent = alpha < FADED_BELOW;
  if (material.transparent !== transparent || material.userData.fadeWas !== transparent) {
    material.userData.fadeWas = transparent;
    material.needsUpdate = true;
  }
  material.transparent = transparent || material.userData.baseTransparent === true;
  material.opacity = alpha;
  material.depthWrite = !transparent;
}

/** Site markers stand over the diagram's shapes (they mark coordinates the shapes would hide), and as they were over the real one. */
function standOver(markers, over) {
  for (const root of markers) {
    root.traverse((o) => {
      if (!o.material || Array.isArray(o.material)) return;
      o.userData.markWas ??= { order: o.renderOrder, test: o.material.depthTest };
      o.renderOrder = over ? 20 : o.userData.markWas.order;
      o.material.depthTest = over ? false : o.userData.markWas.test;
    });
  }
}

export function createLayers({ real, realMaterials, diagram, hasReal, markers = [] }) {
  for (const m of realMaterials) {
    if (m.name === 'envelope') m.userData.fadeBy = 'line';
    else m.userData.baseTransparent = m.transparent === true;
  }
  const hulls = [];
  real.traverse((o) => { if (o.userData.line && o.material?.uniforms) { o.material.uniforms.uAlpha ??= { value: 1 }; hulls.push(o); } });
  let wanted = hasReal ? 0 : 0;
  let forced = false;

  function apply() {
    const r = hasReal ? (forced ? 1 : snapRealism(wanted)) : 0;
    real.visible = hasReal && r > 0;
    if (diagram) diagram.group.visible = r < 1;
    for (const m of realMaterials) setAlpha(m, r);
    for (const h of hulls) { h.material.uniforms.uAlpha.value = r; h.material.transparent = r < FADED_BELOW; }
    if (diagram) for (const m of diagram.materials) setAlpha(m, 1 - r);
    standOver(markers, Boolean(diagram) && r < 1);
    return r;
  }
  apply();
  return {
    set(r) { wanted = hasReal ? clampRealism(r) : 0; return apply(); },
    get: () => wanted,
    /** What is drawn: the wanted value, snapped; 1 while a cut is shown (a cut is of the real model). */
    effective: () => (hasReal ? (forced ? 1 : snapRealism(wanted)) : 0),
    force(on) { if (forced !== Boolean(on)) { forced = Boolean(on); apply(); } },
    apply,
  };
}
