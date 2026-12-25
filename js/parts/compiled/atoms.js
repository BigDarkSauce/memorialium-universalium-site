/**
 * The real look of a structure part: every heavy atom of the deposited model as a sphere impostor (a camera-facing
 * quad per atom; the fragment shader intersects the sphere and writes its depth), one draw call per mesh. Nothing
 * is fitted or smoothed. Flat three-band shading with a darkened rim, as in the approved 3D proof
 * (docs/rebuild/look/probe-real/NOTES-3D.md). The stage's section and the body's own slice cut the spheres
 * themselves; where a sphere is cut, its face on the plane is drawn hatched, in the atom's colour.
 *
 * Realism blends by a screen-door dither (uAlpha): the atoms stay opaque, so 25,000 overlapping spheres never
 * need sorting. layers.js sets uAlpha through userData.fadeBy = 'dither'.
 */
import * as THREE from '../../../vendor/three/three.module.js';

/** Radius by element class (flags & 7): C N O S P metal Cl other. nm, a little under van der Waals so the fold reads. */
const RADII = [0.17, 0.155, 0.152, 0.18, 0.18, 0.17, 0.175, 0.17];
const HET_LIFT = 0.42;

const VERT = /* glsl */`
attribute vec3 aPos; attribute vec3 aCol; attribute float aFlag;
varying vec3 vCenter; varying float vRad; varying vec3 vPos; varying vec3 vCol;
#include <clipping_planes_pars_vertex>
const float RAD[8] = float[8](${RADII.map((r) => r.toFixed(3)).join(', ')});
void main(){
  int fl = int(aFlag + 0.5);
  vec4 mv = modelViewMatrix * vec4(aPos, 1.0);
  float rad = RAD[fl & 7];
  vec3 pq = mv.xyz + vec3(position.xy * rad * 1.3, 0.0);
  vCenter = mv.xyz; vRad = rad; vPos = pq;
  vCol = ((fl & 8) != 0) ? mix(aCol, vec3(1.0), ${HET_LIFT.toFixed(2)}) : aCol;
  vec4 mvPosition = vec4(pq, 1.0);
  #include <clipping_planes_vertex>
  gl_Position = projectionMatrix * mvPosition;
}`;

const FRAG = /* glsl */`
uniform float uAlpha; uniform mat4 projectionMatrix;
varying vec3 vCenter; varying float vRad; varying vec3 vPos; varying vec3 vCol;
#include <clipping_planes_pars_fragment>
const float B4[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
float bayer(vec2 p){ int x = int(mod(p.x, 4.)); int y = int(mod(p.y, 4.)); return (B4[y*4+x] + 0.5) / 16.; }
const vec3 LIGHT = vec3(-0.42, 0.62, 0.66);
/** How far past the clipping planes a view-space point lies (> 0: removed). Same convention as three's chunk. */
float cutBy(vec3 P){
  float d = -1e9;
  #if NUM_CLIPPING_PLANES > 0
  for (int i = 0; i < UNION_CLIPPING_PLANES; i++) { vec4 pl = clippingPlanes[i]; d = max(d, dot(-P, pl.xyz) - pl.w); }
  #endif
  return d;
}
void main(){
  if (bayer(gl_FragCoord.xy) >= uAlpha) discard;
  vec3 d = normalize(vPos);
  float b = dot(d, vCenter); float disc = b * b - (dot(vCenter, vCenter) - vRad * vRad);
  if (disc < 0.0) discard;
  float sq = sqrt(disc); float t0 = b - sq; float t1 = b + sq;
  vec3 P = d * t0; vec3 N = (P - vCenter) / vRad; bool cap = false;
  #if NUM_CLIPPING_PLANES > 0
  if (cutBy(P) > 0.0) {
    if (cutBy(d * t1) > 0.0) discard;
    float best = -1.0;
    for (int i = 0; i < UNION_CLIPPING_PLANES; i++) {
      vec4 pl = clippingPlanes[i]; float den = dot(-d, pl.xyz);
      if (abs(den) < 1e-6) continue;
      float tc = pl.w / den;
      if (tc > t0 && tc < t1 && cutBy(d * tc) <= 1e-5 && tc > best) { best = tc; N = pl.xyz; }
    }
    if (best < 0.0) discard;
    P = d * best; cap = true;
  }
  #endif
  float lit = dot(N, normalize(LIGHT));
  float band = lit > 0.35 ? 1.0 : (lit > -0.15 ? 0.9 : 0.78);
  vec3 col = vCol * band * mix(0.62, 1.0, smoothstep(0.0, 0.32, N.z));
  if (cap) col = vCol * mix(1.0, 0.8, step(0.55, fract((gl_FragCoord.x + gl_FragCoord.y) / 6.0)));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  vec4 clip = projectionMatrix * vec4(P, 1.0);
  gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
}`;

/** One impostor material; the body sets its clipping planes. */
export function atomMaterial() {
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uAlpha: { value: 1 } }, clipping: true, side: THREE.DoubleSide });
  m.name = 'atoms';
  m.userData.fadeBy = 'dither';
  return m;
}

/**
 * A mesh of atoms. `positions` nm (3 per atom), `colours` linear RGB (3 per atom), `flags` (1 per atom).
 * @returns {THREE.Mesh}
 */
export function atomMesh(positions, colours, flags, material) {
  const n = flags.length;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(positions, 3));
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(colours, 3));
  g.setAttribute('aFlag', new THREE.InstancedBufferAttribute(flags, 1));
  g.instanceCount = n;
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) box.expandByPoint(v.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]));
  g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  g.boundingSphere.radius += 0.3;
  g.boundingBox = box;
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'atoms';
  mesh.raycast = () => {};
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
