/**
 * Procedural surfaces for solid bodies (docs/rebuild/cinema/02-MATTER.md): each material family is drawn as its stuff looks,
 * with no texture files and no post pass (weak GPU first: one key light, an environment of the night stage with a warm
 * lantern band for metal and glass to catch, value noise for grain).
 *   metal  brass, iron, gold, rust   brushed, mirror-like, a hot highlight, rust in tarnished patches
 *   stone  stone                     speckled granite, matte, slightly rough
 *   glass  glass, ice                clear: mostly reflection at grazing angles (Fresnel), a sharp glint, a faint tint
 *   water  water, mercury, honey, ink a moving surface: waves and expanding ripples, Fresnel reflection, sun glints, depth colour
 *   wax    wax                       soft light that wraps round the edge, a little translucent
 *   bark   root                      bark with grooves and grain
 *   wood   wood                      sawn timber: wavy grain lines along the piece (uAxis, per body), a tone of its own per board, matte
 *   earth  earth                     soil and mud: clumps, crumbs, a few pebbles, damp darker patches, matte
 *   fibre  thread, leaf              a satin sheen along the strand
 *   (chalk, paper too, is drawn with the wax family: soft, matte light in chalk's own pale colour)
 *
 *   surface(THREE, material) -> ShaderMaterial (cached per material) with uniforms uTime, uOpacity, uTint, uRipple (water),
 *     uAxis (wood: the piece's long axis in its own frame, set per body by js/cinema/bodies.js)
 *   familyOf(material) -> family name
 */
import { MATERIALS } from '../core/cinema/materials.js';

const FAMILY = { brass: 'metal', iron: 'metal', gold: 'metal', rust: 'metal', stone: 'stone', glass: 'glass', ice: 'glass', water: 'water', mercury: 'water', honey: 'water', ink: 'water', wax: 'wax', root: 'bark', wood: 'wood', earth: 'earth', thread: 'fibre', chalk: 'wax', leaf: 'fibre' };
export const familyOf = (m) => FAMILY[m] ?? null;

const VERT = `
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec3 vO; varying vec3 vOrg;
void main() {
  #ifdef USE_INSTANCING
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vO = (instanceMatrix * vec4(position, 1.0)).xyz;
  #else
    vec4 w = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    // The body's own frame in world units (a beam is a unit rod stretched along y): its grain follows the piece.
    vO = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
  #endif
  vOrg = modelMatrix[3].xyz;
  vW = w.xyz; vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const COMMON = `
uniform float uTime, uOpacity; uniform vec3 uTint; uniform vec4 uRipple; uniform vec3 uAxis;
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec3 vO; varying vec3 vOrg;
const vec3 L = vec3(-0.4364, 0.7758, 0.4364);
const vec3 WARM = vec3(1.0, 0.9, 0.74);
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { return 0.5 * noise(p) + 0.25 * noise(p * 2.03) + 0.125 * noise(p * 4.01); }
// The night stage as seen in a mirror: dark ground, a dim horizon, a warm lantern band, a cool sky.
vec3 env(vec3 r) {
  vec3 ground = vec3(0.02, 0.02, 0.035); vec3 horizon = vec3(0.10, 0.10, 0.15); vec3 sky = vec3(0.05, 0.07, 0.13);
  vec3 c = mix(ground, horizon, smoothstep(-0.25, 0.05, r.y));
  c = mix(c, sky, smoothstep(0.15, 0.8, r.y));
  c += WARM * 1.1 * exp(-pow((r.y - 0.32) * 5.0, 2.0)) * (0.6 + 0.4 * smoothstep(-0.6, 0.6, -r.x));
  return c;
}
`;

const FRAG = {
  metal: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  n = normalize(n + 0.05 * vec3(noise(vW * vec3(60.0, 3.0, 60.0)) - 0.5, 0.0, noise(vW * vec3(3.0, 60.0, 3.0)) - 0.5));
  vec3 r = reflect(-v, n);
  float tarnish = TARNISH * smoothstep(0.45, 0.75, fbm(vW * 2.2));
  vec3 base = mix(uTint, uTint * vec3(0.55, 0.3, 0.18), tarnish);
  float lam = max(dot(n, L), 0.0);
  float spec = pow(max(dot(r, L), 0.0), 48.0);
  // A metal is mostly what it reflects, tinted by itself; a fill from the front keeps faces turned to us from going black.
  float fill = 0.35 + 0.65 * max(dot(n, v), 0.0);
  vec3 col = base * (0.18 + 0.55 * lam) * fill + base * (env(r) * 2.2 + 0.12) * (1.3 - tarnish) + WARM * spec * (1.8 - tarnish) + base * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.6;
  col *= 0.85 + 0.3 * fbm(vW * 9.0);
  gl_FragColor = vec4(col, uOpacity);
}`,
  stone: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  float g = fbm(vW * 3.0); float speck = smoothstep(0.74, 0.86, noise(vW * 22.0)); float dark = smoothstep(0.78, 0.9, noise(vW * 17.0 + 3.1));
  vec3 alb = uTint * (0.7 + 0.4 * g) + vec3(0.12) * speck - uTint * 0.3 * dark;
  n = normalize(n + 0.25 * (vec3(noise(vW * 14.0), noise(vW * 14.0 + 7.0), noise(vW * 14.0 + 3.0)) - 0.5));
  float lam = max(dot(n, L) * 0.7 + 0.3, 0.0);
  vec3 col = alb * (0.07 + 0.75 * lam * WARM) + 0.04 * env(reflect(-v, n));
  gl_FragColor = vec4(col, uOpacity);
}`,
  glass: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float f = 0.06 + 0.94 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 r = reflect(-v, n);
  float spec = pow(max(dot(r, L), 0.0), 160.0) * 3.0;
  float rim = pow(1.0 - abs(dot(n, v)), 2.0);
  // Light passing through: the key light seen through the glass makes a warm caustic on the far side, the body glows faintly.
  float through = pow(max(dot(-n, L), 0.0), 3.0) * 0.9 + 0.25 * pow(max(dot(n, v), 0.0), 2.0);
  vec3 col = (env(r) * 2.4 + 0.05) * f + uTint * (0.45 + through) + WARM * spec + uTint * 0.8 * rim + WARM * 0.6 * pow(max(dot(n, L), 0.0), 6.0);
  gl_FragColor = vec4(col, uOpacity * clamp(0.32 + f * 0.9 + spec + rim * 0.4, 0.0, 1.0));
}`,
  water: `
float h(vec2 p) {
  float t = uTime;
  // Long swells, a cross-sea and wind ripples that wander: no regular grid.
  vec2 q = p + 0.6 * vec2(fbm(vec3(p * 0.25, t * 0.05)), fbm(vec3(p * 0.25 + 4.0, t * 0.05)));
  float w = 0.03 * sin(dot(q, vec2(0.8, 0.6)) * 1.3 + t * 0.8) + 0.018 * sin(dot(q, vec2(-0.45, 0.9)) * 2.9 + t * 1.3)
          + 0.03 * (fbm(vec3(q * 1.6, t * 0.3)) - 0.5) + 0.012 * (noise(vec3(q * 5.5, t * 0.9)) - 0.5);
  float age = t - uRipple.z;
  if (uRipple.w > 0.0 && age > 0.0) {
    float d = length(p - uRipple.xy);
    w += uRipple.w * 0.08 * sin(14.0 * (d - 0.9 * age)) * exp(-1.4 * d) * exp(-0.35 * age) * smoothstep(0.9 * age + 0.3, 0.9 * age - 0.2, d);
  }
  return w;
}
void main() {
  vec3 v = normalize(cameraPosition - vW);
  vec2 p = vW.xz; float e = 0.03;
  vec3 n = normalize(vec3(-(h(p + vec2(e, 0.0)) - h(p - vec2(e, 0.0))) / (2.0 * e), 1.0, -(h(p + vec2(0.0, e)) - h(p - vec2(0.0, e))) / (2.0 * e)));
  float f = REFLECT + (1.0 - REFLECT) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 r = reflect(-v, n);
  float glint = pow(max(dot(r, L), 0.0), 220.0) * 4.0 + pow(max(dot(r, vec3(0.3, 0.35, 0.9) / 1.0124), 0.0), 300.0) * 2.0;
  // Deep colour, lifted a little so water never reads as a black hole from afar; plus a faint sky sheen on every crest.
  vec3 deep = uTint * (0.2 + 0.12 * fbm(vec3(p * 0.7, uTime * 0.1))) + vec3(0.03, 0.04, 0.06);
  vec3 col = mix(deep, env(r) * 1.5, f) + WARM * glint;
  float edge = smoothstep(0.5, 0.3, length(vUv - 0.5)) * smoothstep(80.0, 30.0, length(vW - cameraPosition));
  gl_FragColor = vec4(col, uOpacity * edge * clamp(0.6 + 0.4 * f + glint, 0.0, 1.0));
}`,
  wax: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  n = normalize(n + 0.12 * (vec3(fbm(vW * 6.0), fbm(vW * 6.0 + 5.0), fbm(vW * 6.0 + 9.0)) - 0.5));
  float wrap = pow(clamp((dot(n, L) + 0.6) / 1.6, 0.0, 1.0), 1.4);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  vec3 col = uTint * (0.12 + 0.8 * wrap * WARM) + uTint * vec3(1.0, 0.6, 0.35) * rim * 0.35 + WARM * 0.12 * pow(max(dot(reflect(-v, n), L), 0.0), 14.0);
  gl_FragColor = vec4(col, uOpacity);
}`,
  bark: `
void main() {
  vec3 n = normalize(vN);
  float grain = sin((vW.y * 9.0 + vW.x * 2.0 + fbm(vW * 2.5) * 7.0)) * 0.5 + 0.5;
  float groove = smoothstep(0.55, 0.85, noise(vW * vec3(3.0, 22.0, 3.0)));
  vec3 alb = uTint * (0.55 + 0.4 * grain) * (1.0 - 0.45 * groove);
  float lam = max(dot(n, L) * 0.75 + 0.25, 0.0);
  gl_FragColor = vec4(alb * (0.16 + 1.25 * lam * WARM), uOpacity);
}`,
  wood: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  vec3 A = normalize(uAxis); float along = dot(vO, A); vec3 perp = vO - A * along;
  vec3 B1 = normalize(cross(A, vec3(0.31, 0.83, 0.47))); vec3 B2 = cross(A, B1);
  float seed = hash(floor(vOrg * 5.0) + 0.37);
  // Grain lines run along the piece: stripes across it, bent by a slow warp along it (flat-sawn figure), plus fine pores.
  float warp = fbm(vec3(along * 1.4, dot(perp, B1) * 2.5, seed * 11.0));
  float ring = fract(dot(perp, B1) * 24.0 + dot(perp, B2) * 13.0 + warp * 4.5 + seed * 7.0);
  float late = smoothstep(0.55, 0.75, ring) * smoothstep(1.0, 0.82, ring);
  float pore = noise(vec3(along * 34.0, dot(perp, B1) * 140.0, dot(perp, B2) * 140.0));
  float knot = smoothstep(0.86, 0.93, noise(vec3(along * 2.2, seed * 17.0, dot(perp, B1) * 3.0)));
  vec3 alb = uTint * (0.82 + 0.3 * (seed - 0.5)) * (1.0 - 0.32 * late - 0.4 * knot) * (0.9 + 0.14 * pore);
  float lam = max(dot(n, L) * 0.72 + 0.28, 0.0);
  float sheen = pow(max(dot(reflect(-v, n), L), 0.0), 18.0) * 0.06;
  gl_FragColor = vec4(alb * (0.14 + 1.15 * lam * WARM) + WARM * sheen, uOpacity);
}`,
  earth: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  float clump = fbm(vW * 4.0); float crumb = noise(vW * 28.0); float pebble = smoothstep(0.8, 0.9, noise(vW * 11.0 + 5.3));
  float damp = smoothstep(0.35, 0.7, fbm(vW * 1.3 + 2.0));
  vec3 alb = uTint * (0.6 + 0.55 * clump) * (0.85 + 0.25 * crumb);
  alb = mix(alb, alb * 0.62, damp * 0.6) + vec3(0.07, 0.06, 0.05) * pebble;
  n = normalize(n + 0.4 * (vec3(noise(vW * 18.0), noise(vW * 18.0 + 4.0), noise(vW * 18.0 + 8.0)) - 0.5));
  float lam = max(dot(n, L) * 0.7 + 0.3, 0.0);
  float wet = damp * 0.08 * pow(max(dot(reflect(-v, n), L), 0.0), 20.0);
  gl_FragColor = vec4(alb * (0.08 + 0.85 * lam * WARM) + WARM * wet, uOpacity);
}`,
  fibre: `
void main() {
  vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(vN);
  float lam = max(dot(n, L) * 0.6 + 0.4, 0.0);
  float sheen = pow(1.0 - abs(dot(n, v)), 3.0);
  gl_FragColor = vec4(uTint * (0.15 + 0.7 * lam) + uTint * sheen * 0.5, uOpacity);
}`,
};

const cache = new Map();

export function surface(THREE, material) {
  if (cache.has(material)) return cache.get(material);
  const fam = familyOf(material);
  if (!fam) throw new RangeError(`no surface for ${material}`);
  const tint = new THREE.Color(MATERIALS[material].color);
  const defines = { TARNISH: material === 'rust' ? '0.9' : material === 'iron' ? '0.25' : '0.08', REFLECT: material === 'mercury' ? '0.7' : material === 'honey' ? '0.04' : '0.03' };
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: COMMON + FRAG[fam], defines,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uTint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) }, uRipple: { value: new THREE.Vector4(0, 0, 0, 0) }, uAxis: { value: new THREE.Vector3(0, 1, 0) } },
    transparent: true, side: fam === 'glass' || fam === 'water' ? THREE.DoubleSide : THREE.FrontSide,
    depthWrite: !(fam === 'glass' || fam === 'water'),
  });
  m.userData.family = fam;
  cache.set(material, m);
  return m;
}
