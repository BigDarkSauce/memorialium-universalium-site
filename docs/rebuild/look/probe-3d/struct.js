// Runtime side of structural parts: cartoon (helix tubes on fitted axes, thin loop tubes) and the low-resolution
// envelope surface, built from the JSON that author/pdb2part.mjs emits. Plus the bilayer and the lift registry.
import * as THREE from './vendor/three/three.module.js';
import { mergeGeometries } from './vendor/three/addons/BufferGeometryUtils.js';
import { rng } from './tex.js';

const R = { H: 0.24, E: 0.12, C: 0.065 };
const RADIAL = { H: 8, E: 5, C: 5 };

/** One merged geometry for all segments of the given groups. */
export function cartoonGeometry(groups, { coil = true } = {}) {
  const parts = [];
  for (const g of groups) for (const ch of g.chains) for (const s of ch.segs) {
    const pts = []; for (let i = 0; i < s.p.length; i += 3) pts.push(new THREE.Vector3(s.p[i], s.p[i + 1], s.p[i + 2]));
    if (pts.length < 2 || (!coil && s.t !== 'H')) continue;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const lenNm = curve.getLength();
    const tub = Math.max(2, Math.round(lenNm / (s.t === 'H' ? 0.3 : 0.28)));
    parts.push(new THREE.TubeGeometry(curve, tub, R[s.t], RADIAL[s.t], false));
    if (s.t === 'H') for (const p of [pts[0], pts[pts.length - 1]]) { const c = new THREE.SphereGeometry(R.H, 8, 4); c.translate(p.x, p.y, p.z); parts.push(c); }
  }
  return mergeGeometries(parts, false);
}

export function surfaceGeometry(groups) {
  const parts = groups.map((g) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(g.surf.v, (x) => x / 100), 3));
    geo.setIndex(g.surf.i); geo.computeVertexNormals(); return geo;
  });
  return parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
}

/**
 * Lift registry. Every material registers its base colour; setLift(l) blends flat fill (l = 0: emissive only,
 * lights off, thin tinted line on) to shaded object (l = 1: lit, no line).
 */
export function liftKit(L, scene) {
  const mats = [], hulls = [], ghosts = [], caps = []; let capOrder = -40;
  const section = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); // keeps z <= constant: the cut face of the diagram pose
  const base = { hemi: L.hemi.intensity, key: L.key.intensity, rim: L.rim.intensity, env: scene.environmentIntensity };
  function solid(color, { rough = 0.62, metal = 0, flatK = 0.92, clip = true } = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: 0, clippingPlanes: clip ? [section] : null });
    mats.push([m, flatK]); return m;
  }
  /** translucent envelope: nearly opaque flat silhouette in the diagram pose, a faint shell around the structure when lifted */
  function ghost(color, { flat = 1, lifted = 0.16, xray = false, clip = true } = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, emissive: color, emissiveIntensity: 0, transparent: true, opacity: lifted, depthWrite: false, depthTest: !xray, side: THREE.DoubleSide, forceSinglePass: true, clippingPlanes: xray || !clip ? null : [section] });
    m.userData.xray = xray;
    mats.push([m, 0.95]); ghosts.push([m, flat, lifted]); return m;
  }
  function line(mesh, color, px = 1.3, clip = true) {
    const c = new THREE.Color(color).multiplyScalar(0.3);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: c }, uPx: { value: px }, uRes: L.res }, side: THREE.BackSide, clipping: clip, clippingPlanes: clip ? [section] : null,
      vertexShader: `uniform float uPx; uniform vec2 uRes;
        #include <clipping_planes_pars_vertex>
        void main() {
          vec4 p = vec4( position, 1.0 ); vec3 n = normal;
          #ifdef USE_INSTANCING
            p = instanceMatrix * p; n = mat3( instanceMatrix ) * n;
          #endif
          vec4 mvPosition = modelViewMatrix * p;
          #include <clipping_planes_vertex>
          vec4 clip = projectionMatrix * mvPosition;
          vec3 vn = normalize( mat3( modelViewMatrix ) * n );
          vec2 d = ( projectionMatrix * vec4( vn, 0.0 ) ).xy; float l = length( d ); d = l > 1e-5 ? d / l : vec2( 0.0 );
          clip.xy += d * uPx * 2.0 / uRes * clip.w; clip.z += 0.0004 * clip.w; gl_Position = clip;
        }`,
      fragmentShader: `uniform vec3 uCol;
#include <clipping_planes_pars_fragment>
void main() {
  #include <clipping_planes_fragment>
  gl_FragColor = vec4( uCol, 1.0 );
  #include <colorspace_fragment>
}`,
    });
    const h = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, mat, mesh.count) : new THREE.Mesh(mesh.geometry, mat);
    if (mesh.isInstancedMesh) h.instanceMatrix = mesh.instanceMatrix;
    h.userData.px = px; mesh.add(h); hulls.push(h); return h;
  }
  /** opaque envelope (true low-resolution shape), for bodies drawn without their inner structure at this scale */
  function hide(color, { rough = 0.7 } = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, emissive: color, emissiveIntensity: 0, side: THREE.DoubleSide, clippingPlanes: [section] });
    mats.push([m, 0.95]); return m;
  }
  /** Solid cut face for a closed envelope where the section plane passes through it (stencil count of back minus front faces). */
  function cap(shell, color) {
    const mk = (side, op) => new THREE.MeshBasicMaterial({ side, colorWrite: false, depthWrite: false, depthTest: false, clippingPlanes: [section], stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
    const order = capOrder; capOrder += 1;
    const b = new THREE.Mesh(shell.geometry, mk(THREE.BackSide, THREE.IncrementWrapStencilOp)), f = new THREE.Mesh(shell.geometry, mk(THREE.FrontSide, THREE.DecrementWrapStencilOp));
    b.renderOrder = order; f.renderOrder = order; shell.add(b, f);
    const c = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.16);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ color: c, toneMapped: false, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }));
    plane.renderOrder = order + 0.5; plane.onAfterRender = (renderer) => renderer.clearStencil();
    scene.add(plane); caps.push({ plane, parts: [b, f], shell });
  }
  function setLift(l, keepSection = false) {
    const flat = 1 - l;
    for (const [m, k] of mats) m.emissiveIntensity = flat * k;
    for (const [m, a, b] of ghosts) { m.opacity = a + (b - a) * l; m.depthWrite = l < 0.5 && !m.userData.xray; }
    const e = l * l * (3 - 2 * l); section.constant = keepSection ? 0 : l > 0.999 ? 1e4 : e * 14;
    for (const c of caps) { let on = keepSection || flat > 0.001; for (let o = c.shell; o; o = o.parent) if (!o.visible) on = false; c.plane.visible = on; c.parts.forEach((p) => { p.visible = on; }); c.plane.position.set(0, 0, section.constant - 0.002); }
    for (const h of hulls) { h.visible = flat > 0.03; h.material.uniforms.uPx.value = h.userData.px * flat; }
    L.hemi.intensity = base.hemi * l; L.key.intensity = base.key * l; L.rim.intensity = base.rim * l; scene.environmentIntensity = base.env * l;
    L.key.castShadow = l > 0.5;
  }
  return { solid, ghost, hide, line, cap, setLift };
}

/**
 * Lipid bilayer patch, true proportions in nm: phosphate planes at y = +-1.95, hydrophobic core 3.0 thick,
 * one lipid per 0.8 x 0.8. Lipids under a body's footprint are hidden only while that body is present.
 * excluders: [{ beat, slab: [x, z, ...] }]
 */
export function bilayer(kit, root, { x0, x1, z0, z1, excluders = [], seed = 42, cutFaces = true }) {
  const SP = 0.8, HEAD_Y = 1.95, r = rng(seed);
  const spots = [];
  for (const side of [1, -1]) for (let x = x0 + SP / 2; x < x1; x += SP) for (let z = z0 + SP / 2; z < z1; z += SP) {
    const jx = x + (r() - 0.5) * 0.16, jz = z + (r() - 0.5) * 0.16;
    let ex = Infinity;
    for (const e of excluders) { if (e.beat >= ex) continue; for (let i = 0; i < e.slab.length; i += 2) if (Math.hypot(jx - e.slab[i], jz - e.slab[i + 1]) < 0.62) { ex = e.beat; break; } }
    spots.push({ x: jx, y: side * (HEAD_Y + (r() - 0.5) * 0.14), z: jz, side, ex, rot: r() * 6.28, face: z > z1 - SP * 1.05 || x > x1 - SP * 1.05 || x < x0 + SP * 1.05 });
  }
  for (const a of spots) { if (a.ex !== Infinity) continue; a.hole = spots.some((b) => b.ex !== Infinity && b.side === a.side && Math.hypot(a.x - b.x, a.z - b.z) < SP * 1.5); }
  const headMat = kit.solid(0xe2b184, { rough: 0.6, clip: false });
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 9, 6), headMat, spots.length);
  const tailGeo = mergeGeometries([[-0.13, 0.06], [0.13, -0.05]].map(([dx, k]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(dx, -0.3, 0), new THREE.Vector3(dx * 1.2, -0.75, k), new THREE.Vector3(dx * 0.7, -1.25, -k), new THREE.Vector3(dx * 1.1, -1.82, k * 0.5)]), 5, 0.075, 5, false)));
  const tails = new THREE.InstancedMesh(tailGeo, kit.solid(0xd8b46e, { rough: 0.7, clip: false }), spots.length);
  heads.castShadow = false; heads.receiveShadow = true; tails.receiveShadow = true;
  root.add(heads, tails); kit.line(heads, 0xe2b184, 1.1, false);
  const d = new THREE.Object3D();
  function setBeat(beat) {
    spots.forEach((s, i) => {
      const on = beat < s.ex;
      d.position.set(s.x, s.y, s.z); d.rotation.set(0, 0, 0); d.scale.setScalar(on ? 1 : 0); d.updateMatrix(); heads.setMatrixAt(i, d.matrix);
      d.rotation.set(s.side > 0 ? 0 : Math.PI, s.rot, 0); d.scale.setScalar(on && (s.face || s.hole) ? 1 : 0); d.updateMatrix(); tails.setMatrixAt(i, d.matrix);
    });
    heads.instanceMatrix.needsUpdate = true; tails.instanceMatrix.needsUpdate = true;
  }
  return { heads, tails, setBeat, HEAD_Y, count: spots.length };
}

/** Camera for a lift value: 0 = straight-on, near-orthographic (long lens far away); 1 = perspective three-quarter view. */
export function liftCamera(cam, lift, { target, height, flatDir = [0, 0, 1], objDir, fov = 30, flatFov = 3 }) {
  const e = lift * lift * (3 - 2 * lift);
  const f = flatFov + (fov - flatFov) * e;
  const a = new THREE.Vector3(...flatDir).normalize(), b = new THREE.Vector3(...objDir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(a, b); const dir = a.clone().applyQuaternion(new THREE.Quaternion().slerp(q, e));
  const dist = height / (2 * Math.tan(THREE.MathUtils.degToRad(f) / 2));
  const t = new THREE.Vector3(...target);
  cam.fov = f; cam.near = Math.max(0.5, dist - 60); cam.far = dist + 120; cam.position.copy(t).addScaledVector(dir, dist); cam.lookAt(t); cam.updateProjectionMatrix();
}
