/**
 * Lines are a state, not a style (note 20, note 26 section 4).
 *
 * A finished body carries no outline. In the diagram pose every body is a flat fill of its own colour
 * with a thin line in that colour darkened. This module owns that state:
 *
 *   createLineState() -> { resolution, section, fill(material, k), ghost(material, flat, lifted),
 *                          outline(mesh, colour, px, clip), cap(shell, colour, scene, plane?, others?),
 *                          onlyWhenLit(mesh), onlyWhenFlat(mesh),
 *                          useSection(on), apply(shade, lift), forget(object) }
 *
 * forget(object): the body that owned `object` is gone. Its outlines and cut faces are disposed and removed from
 * this state; shared materials (fill, ghost) belong to the substances and are left alone.
 *
 * apply(shade, lift): shade 0 = flat fill and line, 1 = lit and no line. `lift` 0..1 opens the section.
 */
import * as THREE from '../../vendor/three/three.module.js';

const LINE_DARKEN = 0.3;
const CAP_LIGHTEN = 0.16;
const SECTION_OPEN = 1e4;

const LINE_VERTEX = `uniform float uPx; uniform vec2 uRes;
#ifdef TINTED
  attribute vec3 color; varying vec3 vTint;
#endif
#include <clipping_planes_pars_vertex>
void main() {
  #ifdef TINTED
    vTint = color;
  #endif
  vec4 p = vec4( position, 1.0 ); vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3( instanceMatrix ) * n;
  #endif
  vec4 mvPosition = modelViewMatrix * p;
  #include <clipping_planes_vertex>
  vec4 clip = projectionMatrix * mvPosition;
  vec3 vn = normalize( mat3( modelViewMatrix ) * n );
  vec2 d = ( projectionMatrix * vec4( vn, 0.0 ) ).xy;
  float l = length( d ); d = l > 1e-5 ? d / l : vec2( 0.0 );
  clip.xy += d * uPx * 2.0 / uRes * clip.w;
  clip.z += 0.0004 * clip.w;
  gl_Position = clip;
}`;

const LINE_FRAGMENT = `uniform vec3 uCol; uniform float uAlpha;
#ifdef TINTED
  varying vec3 vTint;
#endif
#include <clipping_planes_pars_fragment>
void main() {
  #include <clipping_planes_fragment>
  gl_FragColor = vec4( uCol, uAlpha );
  #ifdef TINTED
    gl_FragColor.rgb *= vTint;
  #endif
  #include <colorspace_fragment>
}`;

function stencilMaterial(side, op, section) {
  return new THREE.MeshBasicMaterial({
    side, colorWrite: false, depthWrite: false, depthTest: false, clippingPlanes: [section],
    stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op,
  });
}

export function createLineState() {
  const resolution = { value: new THREE.Vector2(1280, 800) };
  /** Keeps what lies behind the plane (z <= constant in the frame the stage sets). */
  const section = new THREE.Plane(new THREE.Vector3(0, 0, -1), SECTION_OPEN);
  const fills = [];
  const ghosts = [];
  const lines = [];
  const caps = [];
  const litOnly = [];
  const flatOnly = [];
  let sectioned = false;
  let capOrder = -40;

  /** Register a lit material: in the flat state it shows its own colour times k, unlit. */
  function fill(material, k = 0.92) {
    fills.push({ material, k });
    return material;
  }

  /**
   * Register a translucent envelope: opacity `flat` in the diagram, `lifted` in the object pose. `pale` lifts
   * its diagram glow towards white (a material carrying `userData.pale`, a shader uniform); none once lit.
   */
  function ghost(material, flat = 1, lifted = 0.16, solidWhenFlat = true, pale = 0) {
    ghosts.push({ material, flat, lifted, solidWhenFlat, pale });
    return material;
  }

  /** A mesh that is drawn only once shading has begun (it would be hidden inside a flat shell). */
  function onlyWhenLit(mesh) {
    litOnly.push(mesh);
    return mesh;
  }

  /** A mesh that belongs to the diagram only: detail that would crowd the lit object. */
  function onlyWhenFlat(mesh) {
    flatOnly.push(mesh);
    return mesh;
  }

  /** Constant-pixel line round a mesh, in its own colour darkened. Visible only in the flat state. */
  function outline(mesh, colour, px = 1.1, clip = true) {
    const material = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(colour).multiplyScalar(LINE_DARKEN) }, uPx: { value: px }, uRes: resolution, uAlpha: { value: 1 } },
      side: THREE.BackSide, clipping: clip, clippingPlanes: clip ? [section] : null,
      vertexShader: LINE_VERTEX, fragmentShader: LINE_FRAGMENT,
    });
    const hull = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, material, mesh.count) : new THREE.Mesh(mesh.geometry, material);
    if (mesh.isInstancedMesh) hull.instanceMatrix = mesh.instanceMatrix;
    hull.userData.line = true;
    hull.raycast = () => {};
    mesh.add(hull);
    lines.push({ hull, px });
    return hull;
  }

  /**
   * One line mesh for several shells at once: `geometry` carries a `color` attribute (linear RGB) and each
   * shell's line is drawn in its own colour, darkened. Saves a draw call per shell. Added under `parent`.
   */
  function outlineTinted(parent, geometry, px = 1.1, { always = false } = {}) {
    const material = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(0xffffff).multiplyScalar(LINE_DARKEN) }, uPx: { value: px }, uRes: resolution, uAlpha: { value: 1 } },
      defines: { TINTED: '' },
      side: THREE.BackSide, clipping: true, clippingPlanes: [section],
      vertexShader: LINE_VERTEX, fragmentShader: LINE_FRAGMENT,
    });
    const hull = new THREE.Mesh(geometry, material);
    hull.userData.line = true;
    hull.raycast = () => {};
    parent.add(hull);
    // `always`: a drawing that is a diagram in every pose (a textbook part) keeps its line once lit too
    lines.push({ hull, px, always });
    return hull;
  }

  /**
   * Solid cut face where a plane passes through a closed shell (stencil: back faces minus front faces).
   * `plane` defaults to the stage's section; a body that can be sliced passes its own plane. `others` are
   * planes that also cut this shell: the face is clipped by them, so no face shows where another cut removed it.
   */
  function cap(shell, colour, scene, plane = section, others = []) {
    const order = capOrder;
    capOrder += 1;
    const back = new THREE.Mesh(shell.geometry, stencilMaterial(THREE.BackSide, THREE.IncrementWrapStencilOp, plane));
    const front = new THREE.Mesh(shell.geometry, stencilMaterial(THREE.FrontSide, THREE.DecrementWrapStencilOp, plane));
    for (const m of [back, front]) { m.renderOrder = order; m.raycast = () => {}; shell.add(m); }
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
      color: new THREE.Color(colour).lerp(new THREE.Color(0xffffff), CAP_LIGHTEN), toneMapped: false,
      clippingPlanes: others.length ? others : null,
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
      stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp,
    }));
    face.renderOrder = order + 0.5;
    face.raycast = () => {};
    face.onAfterRender = (renderer) => renderer.clearStencil();
    scene.add(face);
    caps.push({ face, parts: [back, front], shell, plane });
    return face;
  }

  const inScene = (object) => { for (let o = object; o; o = o.parent) if (!o.visible) return false; return Boolean(object.parent); };
  /** Can the section plane pass through this shell at all? (Its bounding sphere straddles the plane.) */
  const sphere = new THREE.Sphere();
  const crossed = (shell, plane) => {
    if (!shell.geometry.boundingSphere) shell.geometry.computeBoundingSphere();
    sphere.copy(shell.geometry.boundingSphere).applyMatrix4(shell.matrixWorld);
    return Math.abs(plane.distanceToPoint(sphere.center)) < sphere.radius;
  };
  const attached = (object) => { let o = object; while (o.parent) o = o.parent; return o.isScene === true; };

  /** Turn the cut on or off for this stage; `frame` places the plane: { normal:[x,y,z], at:[x,y,z], size }. */
  function useSection(on, frame = null) {
    sectioned = on;
    if (on && frame) {
      section.normal.set(...frame.normal).normalize();
      section.userData = { at: new THREE.Vector3(...frame.at), size: frame.size, travel: frame.travel ?? frame.size };
    }
  }

  const within = (object, root) => { for (let o = object; o; o = o.parent) if (o === root) return true; return false; };
  /** Remove (and free) every entry of `list` whose object lies inside `root`. */
  function drop(list, objectOf, root, free = () => {}) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (!within(objectOf(list[i]), root)) continue;
      free(list[i]);
      list.splice(i, 1);
    }
  }

  /** A material is about to be disposed by its owner: stop driving it. */
  function release(material) {
    for (const list of [fills, ghosts]) {
      for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].material === material) list.splice(i, 1);
    }
  }

  function forget(object) {
    drop(lines, (l) => l.hull, object, (l) => l.hull.material.dispose());
    drop(litOnly, (m) => m, object);
    drop(flatOnly, (m) => m, object);
    drop(caps, (c) => c.shell, object, (c) => {
      for (const p of c.parts) { p.removeFromParent(); p.material.dispose(); }
      c.face.removeFromParent();
      c.face.geometry.dispose();
      c.face.material.dispose();
    });
  }

  function apply(shade, lift) {
    const flat = 1 - shade;
    for (const { material, k } of fills) material.emissiveIntensity = flat * k;
    for (const { material, flat: a, lifted: b, solidWhenFlat, pale } of ghosts) {
      material.opacity = (a + (b - a) * shade) * (material.userData.fade ?? 1);
      material.depthWrite = (solidWhenFlat && shade < 0.5) || material.userData.solid === true;
      if (material.userData.pale) material.userData.pale.value = pale * flat;
    }
    for (const m of litOnly) m.visible = shade > 0.02;
    for (const m of flatOnly) m.visible = shade < 0.5;
    for (const { hull, px, always } of lines) {
      hull.visible = always || flat > 0.03;
      hull.material.uniforms.uPx.value = always ? px : px * flat;
    }
    const open = !sectioned || lift > 0.999;
    const { at, size, travel } = section.userData ?? {};
    if (!open && at) section.constant = -section.normal.dot(at) + lift * lift * (3 - 2 * lift) * travel;
    else section.constant = SECTION_OPEN;
    for (const c of caps) {
      // The stage's section is active while the lift has not opened it; a body's own plane while it is set.
      const active = c.plane === section ? !open && Boolean(at) : c.plane.constant < SECTION_OPEN / 2;
      const on = active && attached(c.shell) && inScene(c.shell) && crossed(c.shell, c.plane);
      c.face.visible = on;
      for (const p of c.parts) p.visible = on;
      if (!on) continue;
      // The face lies on the plane, centred under the shell and large enough to cover its whole section.
      c.face.scale.setScalar(sphere.radius * 2.4);
      c.face.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), c.plane.normal.clone().negate());
      c.face.position.copy(sphere.center).addScaledVector(c.plane.normal, -c.plane.distanceToPoint(sphere.center) + sphere.radius * 1e-4);
    }
  }

  return { open: SECTION_OPEN, resolution, section, fill, ghost, outline, outlineTinted, onlyWhenLit, onlyWhenFlat, cap, useSection, apply, forget, release };
}
