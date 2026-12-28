/**
 * The particle cloud: one THREE.Points whose grains morph from a "from" formation to a "to" formation in the vertex
 * shader (docs/rebuild/cinema/00-DESIGN.md). Each grain starts a little later than the last by its seed, flies on an arc
 * (`lift`), and shimmers by a deterministic function of the episode's time, so any moment can be drawn again exactly.
 * No per-frame CPU work: a formation is uploaded once, then only uniforms change.
 * Each grain is made of a material (js/core/cinema/materials.js) whose motion the shader acts out from time alone: water
 * and smoke swirl (flow), ash and snow drizzle down and fade (fall), fire rises and flickers (heat), stone, iron and glass
 * move as one body with no arc and no shimmer (rigid), and glass, ice and metal catch a rare glint.
 *
 *   createCloud(THREE, n, { pixelRatio }) -> { points, setForms(from, to), set({ mix, lift, jitter, time, size, glow }) }
 *   from / to: { pos: Float32Array(n*3), col: Float32Array(n*3), mat?: Float32Array(n*4), glint?: Float32Array(n) }
 *   (a black grain adds no light: it is hidden; a form without mat is sand)
 */
const VERT = `
uniform float uMix, uTime, uLift, uJitter, uSize, uPR, uStagger;
uniform vec3 uSolid;
attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 aCFrom; attribute vec3 aCTo; attribute float aSeed;
attribute vec4 aMFrom; attribute vec4 aMTo; attribute float aGFrom; attribute float aGTo;
attribute float aSFrom; attribute float aSTo; attribute float aBody; attribute float aWhole;
varying vec3 vCol; varying float vShape; varying float vSeed;
void main() {
  vec4 m0 = mix(aMFrom, aMTo, uMix);
  float rigid = m0.w;
  float stg = uStagger * (1.0 - 0.9 * rigid);
  float s = clamp((uMix - aSeed * stg) / max(1.0 - stg, 0.001), 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  vec4 m = mix(aMFrom, aMTo, s);
  float g = mix(aGFrom, aGTo, s);
  vec3 p = mix(aFrom, aTo, s);
  p.y += sin(3.14159265 * s) * uLift * (0.35 + aSeed) * (1.0 - 0.8 * m.w);
  float ph = aSeed * 6.2831853;
  p += uJitter * 0.035 * (1.0 - 0.85 * m.w) * vec3(sin(uTime * 1.3 + ph * 3.0), cos(uTime * 1.07 + ph * 5.0), sin(uTime * 0.91 + ph * 7.0));
  p += m.x * 0.2 * vec3(sin(uTime * 0.55 + p.y * 1.3 + ph * 2.0), 0.5 * sin(uTime * 0.42 + p.x * 1.1 + ph * 3.0), cos(uTime * 0.5 + p.x * 0.9 + ph));
  float fl = fract(uTime * 0.09 * (0.5 + aSeed) + aSeed * 7.0);
  p.y -= m.y * fl * 0.7;
  float rise = fract(uTime * 0.35 * (0.6 + aSeed) + aSeed * 3.0);
  p.y += m.z * rise * 0.5; p.x += m.z * 0.05 * sin(uTime * 7.0 + ph * 9.0);
  float lum = (1.0 - m.y * fl * 0.75) * (1.0 + m.z * (0.45 * sin(uTime * 11.0 + ph * 17.0) - rise * 0.7));
  lum *= 1.0 + g * 3.0 * pow(max(0.0, sin(uTime * 1.7 + ph * 37.0)), 60.0);
  float sol = aBody < 0.5 ? 0.0 : aBody < 1.5 ? uSolid.x : aBody < 2.5 ? uSolid.y : uSolid.z;
  lum *= 1.0 - mix(0.985, 1.0, aWhole) * sol;   // a text's own grains (aWhole) go fully once its letters are solid
  vCol = mix(aCFrom, aCTo, s) * max(lum, 0.0);
  vShape = s < 0.5 ? aSFrom : aSTo; vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * uPR * (0.55 + aSeed * 0.9) * (12.0 / max(-mv.z, 0.5));
  gl_Position = projectionMatrix * mv;
}`;
// Grain sprites by material (js/core/cinema/materials.js SHAPES): 0 grain, 1 flake, 2 shard, 3 drop, 4 spark, 5 mote, 6 chip, 7 splinter, 8 clod.
const FRAG = `
uniform float uGlow;
varying vec3 vCol; varying float vShape; varying float vSeed;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
  vec2 c = gl_PointCoord - 0.5; float a;
  int k = int(vShape + 0.5);
  vec2 q = rot(vSeed * 37.0) * c;
  if (k == 1) {            // flake: a thin irregular plate
    float d = abs(q.x) * 2.6 + abs(q.y) * 1.2 + 0.08 * sin(atan(q.y, q.x) * 5.0 + vSeed * 20.0);
    a = smoothstep(0.62, 0.2, d) * 0.85;
  } else if (k == 2) {     // shard: a hard-edged sliver with a bright edge
    float d = abs(q.x) * 1.1 + abs(q.y) * 2.4;
    a = smoothstep(0.52, 0.42, d) * (0.55 + 0.9 * smoothstep(0.3, 0.48, d));
  } else if (k == 3) {     // drop: a round bead of liquid with a highlight up and to the left
    float d = length(c);
    a = smoothstep(0.5, 0.38, d) * (0.45 + 0.55 * smoothstep(0.5, 0.2, d)) + 1.2 * smoothstep(0.13, 0.0, length(c - vec2(-0.13, -0.14)));
  } else if (k == 4) {     // spark: a hot core with a soft glow
    float d = length(c);
    a = smoothstep(0.5, 0.0, d); a = a * a * 0.8 + smoothstep(0.12, 0.0, d) * 0.9;
  } else if (k == 5) {     // mote: wide, faint, smoky
    float d = length(c);
    a = smoothstep(0.5, 0.05, d) * 0.45;
  } else if (k == 6) {     // chip: a small solid square-ish fleck
    vec2 b = abs(q) * vec2(2.0, 2.4);
    a = smoothstep(0.55, 0.45, max(b.x, b.y));
  } else if (k == 7) {     // splinter: a long thin sliver of timber with grain lines along it
    vec2 b = abs(q) * vec2(4.2, 1.15);
    a = smoothstep(0.55, 0.42, max(b.x, b.y)) * (0.72 + 0.28 * sin(q.x * 46.0 + vSeed * 9.0));
  } else if (k == 8) {     // clod: a lumpy crumb of earth, lit a little from the upper left
    float t = atan(q.y, q.x);
    float d = length(c) * (1.0 + 0.2 * sin(t * 3.0 + vSeed * 13.0) + 0.1 * sin(t * 7.0 + vSeed * 5.0));
    a = smoothstep(0.5, 0.36, d) * (0.62 + 0.38 * smoothstep(0.42, 0.05, length(c - vec2(-0.1, -0.12))));
  } else {                 // grain: a soft round grain
    float d = length(c);
    float core = smoothstep(0.5, 0.0, d); a = core * core;
  }
  if (a < 0.01) discard;
  a *= uGlow;
  gl_FragColor = vec4(vCol * a, a);
}`;

export function createCloud(THREE, n, { pixelRatio = 1 } = {}) {
  const geo = new THREE.BufferGeometry();
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i += 1) seed[i] = ((i * 2654435761) % 4294967296) / 4294967296; // golden-ratio hash: even and fixed
  const zero = () => new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute('position', zero());
  for (const name of ['aFrom', 'aTo', 'aCFrom', 'aCTo']) geo.setAttribute(name, zero());
  for (const name of ['aMFrom', 'aMTo']) geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  for (const name of ['aGFrom', 'aGTo', 'aSFrom', 'aSTo', 'aBody', 'aWhole']) geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n), 1));
  const zeros4 = new Float32Array(n * 4); const zeros = new Float32Array(n);
  const upload = (form, p, c, m, g, sh) => {
    const a = geo.attributes;
    a[p].array.set(form.pos); a[c].array.set(form.col); a[m].array.set(form.mat ?? zeros4); a[g].array.set(form.glint ?? zeros); a[sh].array.set(form.shape ?? zeros);
    for (const k of [p, c, m, g, sh]) a[k].needsUpdate = true;
    if (sh === 'aSTo') { a.aBody.array.set(form.body ?? zeros); a.aWhole.array.set(form.whole ?? zeros); a.aBody.needsUpdate = true; a.aWhole.needsUpdate = true; }
  };
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  const uniforms = { uMix: { value: 0 }, uTime: { value: 0 }, uLift: { value: 0 }, uJitter: { value: 1 }, uSize: { value: 2.2 }, uPR: { value: pixelRatio }, uStagger: { value: 0.35 }, uGlow: { value: 1 }, uSolid: { value: new THREE.Vector3() } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  let keys = [null, null];
  return {
    points,
    /** Upload two formations; `fromKey`/`toKey` skip the upload when they did not change. */
    setForms(from, to, fromKey = null, toKey = null) {
      if (fromKey === null || fromKey !== keys[0]) upload(from, 'aFrom', 'aCFrom', 'aMFrom', 'aGFrom', 'aSFrom');
      if (toKey === null || toKey !== keys[1]) upload(to, 'aTo', 'aCTo', 'aMTo', 'aGTo', 'aSTo');
      keys = [fromKey, toKey];
    },
    set({ mix = 1, lift = 0, jitter = 1, time = 0, size, glow, stagger, solid = [0, 0, 0] } = {}) {
      uniforms.uSolid.value.set(solid[0] ?? 0, solid[1] ?? 0, solid[2] ?? 0);
      uniforms.uMix.value = mix; uniforms.uLift.value = lift; uniforms.uJitter.value = jitter; uniforms.uTime.value = time;
      if (size !== undefined) uniforms.uSize.value = size;
      if (glow !== undefined) uniforms.uGlow.value = glow;
      if (stagger !== undefined) uniforms.uStagger.value = stagger;
    },
    dispose() { geo.dispose(); mat.dispose(); },
  };
}
