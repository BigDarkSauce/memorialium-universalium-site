// Shaders and material factories. No post pass, no shadow maps. Flat three-band (toon) shading, ink outlines by inverted hull,
// realism blended by a screen-door dither (complementary patterns, so the two layers never overlap and nothing needs sorting),
// one shared clip plane (the section sweep) with a hatched, tinted cut face.
import * as THREE from 'three';

// Flat token colours go to the screen as written (no linear conversion), exactly like the 2D proof.
THREE.ColorManagement.enabled = false;

export const shared = {
  uPlane: { value: new THREE.Vector4(0, 1, 0, 1e6) }, // world plane: a point p is cut away when dot(p, n) - w > 0
  uPlaneView: { value: new THREE.Vector4(0, 1, 0, -1e6) }, // the same plane in view space: dist = dot(n, p) + c
  uSection: { value: 0 },
  uPxK: { value: 0.001 }, // nm per unit depth per pixel of outline
  uInk: { value: new THREE.Color('#1d1a26') },
  uCap: { value: new THREE.Color('#b5482f') },
  uHiColor: { value: new THREE.Color('#d1432b') },
  uLipid: { value: new THREE.Color('#e0d5bb') },
  uMemReal: { value: 0 },
  uNight: { value: 0 },
  uSkinA: { value: 0.22 },
  uDith: { value: new THREE.Vector2(0, 0) }, // opacity of the faint real skin drawn over the diagram
};

const COMMON = /* glsl */`
uniform vec2 uDith; // progressive refinement: shifts the dither thresholds, 16 shifts average to an exact crossfade
const float B4[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
float bayer(vec2 p){ p += uDith; int x = int(mod(p.x, 4.)); int y = int(mod(p.y, 4.)); return (B4[y*4+x] + 0.5) / 16.; }
float ign(vec2 p){ p += uDith * vec2(5.0, 3.0); return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float hatchLine(vec2 p){ return step(0.55, fract((p.x + p.y) / 6.)); }
const vec3 LIGHT = vec3(-0.42, 0.62, 0.66);
float band(float d){ return d > 0.35 ? 1.0 : (d > -0.15 ? 0.9 : 0.78); }
// The diagram is a flat fill, as the 2D proof fills its shapes: one faint step only, so a body still reads as solid.
float flatBand(float d){ return d > -0.05 ? 1.0 : 0.93; }
`;

// ---- diagram bodies, tubes, marks -------------------------------------------------------------------------------------
const bodyVert = /* glsl */`
varying vec3 vN; varying vec3 vWorld; varying vec3 vVC; varying vec2 vUv;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz; vVC = color; vUv = uv;
  vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const bodyFrag = /* glsl */`
${COMMON}
uniform vec3 uColor; uniform float uUseVC; uniform float uShade; uniform float uStripe; uniform float uReal; uniform float uGhost; uniform float uHi;
uniform vec4 uPlane; uniform float uSection; uniform vec3 uCap; uniform vec3 uHiColor; uniform float uNight;
varying vec3 vN; varying vec3 vWorld; varying vec3 vVC; varying vec2 vUv;
void main(){
  if (bayer(gl_FragCoord.xy) < uReal) discard;
  if (uGhost < 0.999 && ign(gl_FragCoord.xy) > uGhost) discard;
  vec3 base = mix(uColor, vVC, uUseVC);
  if (uShade > 0.5) base = mix(uColor * vVC.x, vec3(1.0), vVC.y);
  if (uSection > 0.5 && dot(vWorld, uPlane.xyz) - uPlane.w > 0.0) discard;
  if (!gl_FrontFacing) {
    vec3 cc = mix(base, uCap, 0.3) * mix(1.05, 0.82, hatchLine(gl_FragCoord.xy));
    gl_FragColor = vec4(cc, 1.0); return;
  }
  if (uStripe > 0.5 && vUv.y > -0.5) { // caps carry uv.y = -1: no pitch stripes on the end faces
    float ph = fract(vUv.x / 0.54 + vUv.y / 6.2831853);
    base = mix(base, vec3(1.0), 0.5 * step(ph, 0.2));
  }
  base = mix(base, uHiColor, 0.3 * uHi);
  vec3 n = normalize(vN);
  float b = flatBand(dot(n, normalize(LIGHT)));
  gl_FragColor = vec4(base * b * mix(1.0, 0.92, uNight), 1.0);
}`;
const hullVert = /* glsl */`
uniform float uPxK; uniform float uWidth; uniform float uHullMax;
varying vec3 vWorld;
void main(){
  vec4 mv0 = modelViewMatrix * vec4(position, 1.0);
  float w = min(uPxK * (-mv0.z) * uWidth, uHullMax);
  vec3 p = position + normal * w;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const hullFrag = /* glsl */`
${COMMON}
uniform float uReal; uniform float uGhost; uniform vec3 uInkColor; uniform vec4 uPlane; uniform float uSection;
varying vec3 vWorld;
void main(){
  if (bayer(gl_FragCoord.xy) < uReal) discard;
  if (uGhost < 0.999 && ign(gl_FragCoord.xy) > uGhost) discard;
  if (uSection > 0.5 && dot(vWorld, uPlane.xyz) - uPlane.w > 0.0) discard;
  gl_FragColor = vec4(uInkColor, 1.0);
}`;

/** Per-subunit material set; the uniform objects in `u` are shared by every material of that subunit. */
export function bodyMaterial(u, color, { stripe = 0, vc = 0, shade = 0, ghostOverride = null, depthFunc = null } = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: bodyVert, fragmentShader: bodyFrag, vertexColors: true, side: THREE.FrontSide,
    uniforms: { uDith: shared.uDith, uColor: { value: new THREE.Color(color) }, uUseVC: { value: vc }, uShade: { value: shade }, uStripe: { value: stripe }, uReal: u.real, uGhost: ghostOverride ?? u.ghost, uHi: u.hi,
      uPlane: shared.uPlane, uSection: shared.uSection, uCap: shared.uCap, uHiColor: shared.uHiColor, uNight: shared.uNight },
  });
  if (depthFunc !== null) { m.depthFunc = depthFunc; m.depthWrite = false; }
  return m;
}
export function hullMaterial(u, { width = 1.8, scaled = false, hullMax = 0.1 } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: hullVert, fragmentShader: hullFrag, side: THREE.BackSide,
    uniforms: { uDith: shared.uDith, uPxK: shared.uPxK, uWidth: { value: scaled ? 0 : width }, uHullMax: { value: hullMax }, uReal: u.real, uGhost: u.ghost, uInkColor: u.ink, uPlane: shared.uPlane, uSection: shared.uSection },
  });
}

// ---- membrane slab (assumed): translucent, denser towards the head-group faces ----------------------------------------
const slabVert = /* glsl */`varying vec3 vWorld; varying vec3 vLocal; void main(){ vLocal = position; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const slabFrag = /* glsl */`
uniform vec3 uColor; uniform float uOpacity; uniform vec4 uPlane; uniform float uSection; uniform float uHalf;
varying vec3 vWorld; varying vec3 vLocal;
void main(){
  if (uSection > 0.5 && dot(vWorld, uPlane.xyz) - uPlane.w > 0.0) discard;
  float edge = smoothstep(uHalf - 0.45, uHalf, abs(vLocal.y));
  float a = uOpacity * (0.45 + 0.9 * edge);
  gl_FragColor = vec4(uColor, a);
}`;
export function slabMaterial(color, half) {
  const m = new THREE.ShaderMaterial({ vertexShader: slabVert, fragmentShader: slabFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0.3 }, uPlane: shared.uPlane, uSection: shared.uSection, uHalf: { value: half } } });
  return m;
}

// ---- atoms: sphere impostors on instanced quads --------------------------------------------------------------------------
/** The default sphere radius per element slot (nm); another subject may pass its own eight (atomMaterial `radii`). */
export const ATOM_RADII = Object.freeze([0.17, 0.155, 0.152, 0.18, 0.18, 0.17, 0.175, 0.17]);
const atomVertOf = (rad) => /* glsl */`
attribute vec3 aPos; attribute vec2 aMeta;
uniform sampler2D uSub; uniform float uMemReal; uniform float uLipidOn; uniform float uHetOn; uniform float uSkin; uniform float uSkinA;
varying vec3 vCenter; varying float vRad; varying vec3 vPos; varying vec3 vCol; varying float vReal; varying float vGhost; varying float vHi; varying float vLip; varying float vHet;
const float RAD[8] = float[8](${rad.join(', ')});
void main(){
  int s = int(aMeta.x + 0.5); int fl = int(aMeta.y + 0.5); int b = s * 6;
  bool het = (fl & 8) != 0; bool lip = (fl & 16) != 0;
  vec4 c4 = texelFetch(uSub, ivec2(b + 4, 0), 0); vec4 st = texelFetch(uSub, ivec2(b + 5, 0), 0);
  float real = lip ? uMemReal : c4.a;
  if (uSkin > 0.5) real = ((fl & 32) != 0 && !het) ? (1.0 - c4.a) * uSkinA : 0.0; // skin: the real C-alpha trace as beads, over the diagram only
  if (real < 0.004 || st.x < 0.02 || (lip && uLipidOn < 0.5) || (het && !lip && uHetOn < 0.5)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  mat4 M = mat4(texelFetch(uSub, ivec2(b, 0), 0), texelFetch(uSub, ivec2(b + 1, 0), 0), texelFetch(uSub, ivec2(b + 2, 0), 0), texelFetch(uSub, ivec2(b + 3, 0), 0));
  vec3 p = (M * vec4(aPos * 0.001, 1.0)).xyz;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float rad = uSkin > 0.5 ? 0.44 : RAD[fl & 7];
  vec4 cc = projectionMatrix * vec4(mv.xyz, 1.0);
  float m = rad * projectionMatrix[1][1] * 1.4 / max(cc.w, 0.001);
  if (cc.w < 0.02 || abs(cc.x / cc.w) > 1.0 + m || abs(cc.y / cc.w) > 1.0 + m) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 pq = mv.xyz + vec3(position.xy * rad * 1.3, 0.0);
  vCenter = mv.xyz; vRad = rad; vPos = pq; vReal = real; vGhost = st.x; vHi = st.y; vLip = lip ? 1.0 : 0.0; vHet = het ? 1.0 : 0.0; vCol = c4.rgb;
  gl_Position = projectionMatrix * vec4(pq, 1.0);
}`;
const atomVert = atomVertOf(ATOM_RADII);
const atomFrag = /* glsl */`
${COMMON}
uniform mat4 projectionMatrix; uniform vec4 uPlaneView; uniform float uSection; uniform float uSkin; uniform vec3 uCap; uniform vec3 uHiColor; uniform vec3 uLipid; uniform float uNight;
varying vec3 vCenter; varying float vRad; varying vec3 vPos; varying vec3 vCol; varying float vReal; varying float vGhost; varying float vHi; varying float vLip; varying float vHet;
void main(){
  if (uSkin < 0.5 && bayer(gl_FragCoord.xy) >= vReal) discard;
  if (vGhost < 0.999 && ign(gl_FragCoord.xy) > vGhost) discard;
  vec3 d = normalize(vPos);
  float b = dot(d, vCenter); float disc = b * b - (dot(vCenter, vCenter) - vRad * vRad);
  if (disc < 0.0) discard;
  float sq = sqrt(disc); float t0 = b - sq; float t1 = b + sq;
  vec3 P = d * t0; vec3 N = (P - vCenter) / vRad; bool cap = false;
  if (uSection > 0.5) {
    float d0 = dot(uPlaneView.xyz, P) + uPlaneView.w;
    if (d0 > 0.0) {
      float d1 = dot(uPlaneView.xyz, d * t1) + uPlaneView.w;
      if (d1 > 0.0 || uSkin > 0.5) discard;
      float tc = -uPlaneView.w / dot(uPlaneView.xyz, d);
      P = d * tc; N = uPlaneView.xyz; cap = true;
    }
  }
  vec3 col = vCol;
  if (vLip > 0.5) col = uLipid; else if (vHet > 0.5) col = mix(col, vec3(1.0), 0.42);
  col = mix(col, uHiColor, 0.35 * vHi);
  float sh = band(dot(N, normalize(LIGHT)));
  float rim = smoothstep(0.0, 0.32, N.z);
  col *= sh * mix(0.6, 1.0, rim) * mix(1.0, 0.92, uNight);
  if (cap) col = mix(col, uCap, 0.28) * mix(1.06, 0.86, hatchLine(gl_FragCoord.xy));
  gl_FragColor = vec4(col, 1.0);
  if (uSkin > 0.5) gl_FragColor = vec4(mix(vCol, vec3(1.0), 0.3) * mix(1.0, 0.92, uNight), vReal);
  vec4 clip = projectionMatrix * vec4(P, 1.0);
  gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
}`;
/** skin: 0 the real atoms; 1 the skin depth pass; 2 the skin colour pass (front-most bead surface only, blended once).
 *  radii (optional): eight sphere radii in nm, one per element slot; without it the default table (ATOM_RADII). */
export function atomMaterial(subTexture, memReal, skin = 0, radii = null) {
  const m = new THREE.ShaderMaterial({
    vertexShader: radii ? atomVertOf(radii) : atomVert, fragmentShader: atomFrag, side: THREE.DoubleSide,
    uniforms: { uDith: shared.uDith, uSub: { value: subTexture }, uMemReal: memReal, uLipidOn: { value: 1 }, uHetOn: { value: 1 }, uSkin: { value: skin ? 1 : 0 }, uSkinA: shared.uSkinA, uPlaneView: shared.uPlaneView, uSection: shared.uSection, uCap: shared.uCap, uHiColor: shared.uHiColor, uLipid: shared.uLipid, uNight: shared.uNight },
  });
  if (skin === 1) m.colorWrite = false;
  if (skin === 2) { m.transparent = true; m.depthWrite = false; m.depthFunc = THREE.EqualDepth; }
  return m;
}

// ---- progressive refinement of part-way blends (only while the view is at rest) -----------------------------------------
const quadVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export function makeProgressive() {
  const geo = new THREE.PlaneGeometry(2, 2); const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const acc = new THREE.ShaderMaterial({ vertexShader: quadVert, fragmentShader: 'uniform sampler2D tSrc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, uW); }',
    uniforms: { tSrc: { value: null }, uW: { value: 1 } }, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor });
  const show = new THREE.ShaderMaterial({ vertexShader: quadVert, fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, 1.0); }',
    uniforms: { tSrc: { value: null } }, depthTest: false, depthWrite: false });
  const accScene = new THREE.Scene(); accScene.add(new THREE.Mesh(geo, acc));
  const showScene = new THREE.Scene(); showScene.add(new THREE.Mesh(geo, show));
  return { k: 0, n: 16, rt: null, acc: null, w: 0, h: 0, cam, accMat: acc, showMat: show, accScene, showScene };
}
/** One refinement frame: render with the k-th dither shift, fold it into the running mean, show the mean. Returns true while more frames remain. */
export function progressiveStep(P, renderer, scene, camera, samples) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!P.rt || P.w !== size.x || P.h !== size.y) {
    P.rt?.dispose(); P.acc?.dispose(); P.w = size.x; P.h = size.y;
    P.rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples });
    P.acc = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, depthBuffer: false });
  }
  const k = P.k; shared.uDith.value.set(k % 4, Math.floor(k / 4) % 4);
  renderer.setRenderTarget(P.rt); renderer.render(scene, camera);
  P.accMat.uniforms.tSrc.value = P.rt.texture; P.accMat.uniforms.uW.value = 1 / (k + 1);
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(P.acc); renderer.render(P.accScene, P.cam);
  renderer.setRenderTarget(null); P.showMat.uniforms.tSrc.value = P.acc.texture; renderer.render(P.showScene, P.cam); renderer.autoClear = ac;
  shared.uDith.value.set(0, 0); P.k += 1; return P.k < P.n;
}
