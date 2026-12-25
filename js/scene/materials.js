// What a thing is made of (research note 18, B.3): sixteen named presets on the house toon ramp.
//
// A preset is a ramp (how hard the four steps fall, and whether a crisp highlight sits on them),
// a hatch (the angle token of the lines drawn into its shadow) and a rim (how much lit edge it
// catches). Colours come only from css/tokens.css: a preset names its own token, and a part's
// `tone` ("a".."e", "ink", "paper", "accent") replaces it with that pigment in the preset's grade;
// a full grade name ("b-wash", "e-ink") picks that token outright.
//
// The conventions of js/stage are kept: vertex colours, a welded hull normal `hn`, an inverted
// hull at a constant pixel width, no lights to recompile, no shadow maps, no post pass. What is
// new is that the preset travels per vertex (`mt`, `fx`), so every solid of every prop in a scene
// draws with ONE program whatever it is made of, and glass is a clear shell (its near faces are
// not drawn but for their turning edge and highlight), not a blended pass and not a dot screen.
//
//   MATERIALS, MATERIAL_NAMES            the presets
//   tokensFromCss(text)                  -> SceneTokens, pure (tests, tools)
//   readSceneTokens(root?)               -> SceneTokens from the live document
//   painter(tokens)                      -> paint(material, tone) -> { color, mt, fx }
//   createSceneMaterials(tokens)         -> { toon, hull, stroke, setView(w, h, dpr), retint(tokens), dispose() }
//
// Vertex attributes written by js/scene/props/model.js:
//   color vec3   pigment (linear)          hn vec3   welded normal for the hull
//   mt    vec4   ramp contrast, highlight, hatch angle in radians (-1 none), coverage (1 opaque, less: a clear shell)
//   ol    float  how much thinner than the scene's outline this part's is (0 full width, 1 none)
//   fx    vec3   rim, glow (0 shaded .. 1 self-lit), hatch strength

import * as THREE from 'three';

const preset = (own, grade, k, spec, hatch, hatchStrength, rim, alpha = 1, glow = 0) => Object.freeze({ own, grade, k, spec, hatch, hatchStrength, rim, alpha, glow });

/** The sixteen presets. `own` is a token name; `grade` is how a tone is taken: "solid" | "wash" | "ink". */
export const MATERIALS = Object.freeze({
  paper: preset('paper-lit', 'wash', 0.45, 0, 'ink', 0.1, 0),
  card: preset('paper-2', 'wash', 0.6, 0, 'c', 0.16, 0),
  wood: preset('c-ink', 'ink', 0.8, 0, 'c', 0.3, 0.1),
  brass: preset('c', 'solid', 0.9, 0.75, 'e', 0.22, 0.4),
  steel: preset('d-wash-2', 'wash', 1, 0.9, 'd', 0.2, 0.55),
  iron: preset('ink-3', 'ink', 1, 0.3, 'b', 0.34, 0.2),
  glass: preset('b-wash', 'wash', 0.3, 0.9, null, 0, 0.9, 0.4),
  water: preset('b', 'solid', 0.35, 0.5, null, 0, 0.5),
  stone: preset('paper-4', 'wash', 0.9, 0, 'ink', 0.3, 0),
  clay: preset('a-wash-2', 'wash', 0.7, 0, 'a', 0.22, 0.05),
  leaf: preset('e', 'solid', 0.7, 0, 'e', 0.2, 0.2),
  skin: preset('a-wash', 'wash', 0.5, 0, 'accent', 0.1, 0.15),
  cloth: preset('d', 'solid', 0.65, 0, 'b', 0.26, 0),
  wax: preset('c-wash', 'wash', 0.4, 0.35, null, 0, 0.45),
  ember: preset('accent', 'solid', 0.25, 0, null, 0, 0.3, 1, 0.75),
  ink: preset('ink', 'solid', 0.6, 0, null, 0, 0.25),
});
export const MATERIAL_NAMES = Object.freeze(Object.keys(MATERIALS));

const TONES = ['a', 'b', 'c', 'd', 'e', 'accent'];
/** The fixed illustration light, world space (z up): from the upper left, in front. */
export const LIGHT = Object.freeze([-0.5, -0.45, 0.74]);
/** Outline width in CSS pixels: one thick, even silhouette line on every prop (a part may thin its own: part.outline). */
export const HULL_PX = 2;

/**
 * @typedef {object} SceneTokens
 * @property {Record<string, string>} hex colour tokens by name without the --mu- prefix
 * @property {Record<string, number>} hatch hatch angles in degrees by tone name
 * @property {number} gap distance between hatch lines, CSS pixels
 */

/**
 * The tokens of the day theme read out of the text of css/tokens.css (no DOM).
 * @param {string} css @returns {SceneTokens}
 */
export function tokensFromCss(css) {
  const hex = {};
  const hatch = {};
  let gap = 5;
  for (const [, name, value] of css.matchAll(/--mu-([a-z0-9-]+):\s*([^;]+);/g)) {
    const v = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(v) && !(name in hex)) hex[name] = v;
    else if (/^hatch-(?!gap|line)/.test(name) && /deg$/.test(v) && !(name.slice(6) in hatch)) hatch[name.slice(6)] = parseFloat(v);
    else if (name === 'hatch-gap') gap = parseFloat(v) || gap;
  }
  return Object.freeze({ hex: Object.freeze(hex), hatch: Object.freeze(hatch), gap });
}

/**
 * The tokens as the browser resolves them now (day or night).
 * @param {Element} [root] @returns {SceneTokens}
 */
export function readSceneTokens(root = document.documentElement) {
  const style = getComputedStyle(root);
  const get = (name) => style.getPropertyValue(`--mu-${name}`).trim();
  const hex = {};
  for (const name of ['paper', 'paper-lit', 'paper-2', 'paper-3', 'paper-4', 'ink', 'ink-2', 'ink-3', 'ink-4', 'rule', 'rule-soft']) hex[name] = get(name);
  for (const t of TONES) for (const suffix of ['', '-ink', '-wash', '-wash-2']) hex[`${t}${suffix}`] = get(`${t}${suffix}`);
  const missing = Object.entries(hex).filter(([, v]) => !/^#[0-9a-f]{6}$/i.test(v)).map(([k]) => `--mu-${k}`);
  if (missing.length > 0) throw new Error(`scene: design tokens are not loaded (${missing.slice(0, 3).join(', ')}); link css/tokens.css first`);
  const hatch = {};
  for (const t of [...TONES, 'ink']) hatch[t] = parseFloat(get(`hatch-${t}`)) || 0;
  return Object.freeze({ hex: Object.freeze(hex), hatch: Object.freeze(hatch), gap: parseFloat(get('hatch-gap')) || 5 });
}

function tokenFor(material, tone) {
  const m = MATERIALS[material];
  if (!tone) return m.own;
  if (/^[a-e]-(wash|wash-2|ink)$/.test(tone)) return tone; // a pigment in a named grade, whatever the material's own (places use the palest wash)
  if (tone === 'ink') return m.grade === 'wash' ? 'ink-3' : 'ink';
  if (tone === 'paper') return m.grade === 'ink' ? 'paper-3' : 'paper-lit';
  const t = TONES.includes(tone) ? tone : 'a';
  return m.grade === 'wash' ? `${t}-wash-2` : m.grade === 'ink' ? `${t}-ink` : t;
}

/**
 * The colour and shading parameters of a material in a tone.
 * @param {SceneTokens} tokens
 * @returns {(material: string, tone?: string|null) => { token: string, color: THREE.Color, mt: number[], fx: number[] }}
 * @throws {RangeError} for a material that is not a preset
 */
export function painter(tokens) {
  const cache = new Map();
  return (material, tone = null) => {
    const m = MATERIALS[material];
    if (!m) throw new RangeError(`materials: unknown material ${JSON.stringify(material)}`);
    const key = `${material}/${tone ?? ''}`;
    if (!cache.has(key)) {
      const token = tokenFor(material, tone);
      const hexValue = tokens.hex[token];
      if (!hexValue) throw new RangeError(`materials: token --mu-${token} is not loaded`);
      const angle = m.hatch === null ? -1 : (((tokens.hatch[m.hatch] ?? 45) % 180) * Math.PI) / 180;
      cache.set(key, Object.freeze({ token, color: new THREE.Color(hexValue), mt: [m.k, m.spec, angle, m.alpha], fx: [m.rim, m.glow, m.hatchStrength] }));
    }
    return cache.get(key);
  };
}

const COMMON_VERT = /* glsl */`
attribute vec3 color;
attribute vec4 mt;
attribute vec3 fx;
attribute vec3 hn;
attribute float ol;
#ifdef USE_INSTANCING
  #define MODEL (modelMatrix * instanceMatrix)
#else
  #define MODEL modelMatrix
#endif`;

const TOON_VERT = /* glsl */`
${COMMON_VERT}
varying vec3 vColor;
varying vec4 vMt;
varying vec3 vFx;
varying vec3 vN;
varying vec3 vNv;
varying vec3 vView;
void main() {
  mat4 mm = MODEL;
  vec4 vp = viewMatrix * mm * vec4(position, 1.0);
  vN = normalize(mat3(mm) * normal);
  vNv = normalize(mat3(viewMatrix) * vN);
  vView = vp.xyz;
  vColor = color;
  #ifdef USE_INSTANCING_COLOR
    vColor *= instanceColor;
  #endif
  vMt = mt;
  vFx = fx;
  gl_Position = projectionMatrix * vp;
}`;

// The look of a surface (critic round 2, item 8): three flat bands (core shadow, half tone, light),
// a painted paler step where the form faces the light, a crisp highlight on what shines, and no
// screen of dots anywhere. A thin material (glass, a flame's outer tongue) is clear on the faces
// turned to the viewer, where only its turning edge and its highlight are painted; its far wall
// stays whole, so a vessel shows what it holds against its own back. A body that is fading or
// ghosted (`fade` below 1) thins to its turning edges through a fine grain, never a dot screen.
// A body the step is not about (`pale` above 0) keeps its whole form and is washed towards the paper.
const TOON_FRAG = /* glsl */`
uniform vec3 rimColor;
uniform vec3 inkColor;
uniform vec3 lightDir;
uniform float gapPx;
uniform float fade;
uniform float pale;
varying vec3 vColor;
varying vec4 vMt;
varying vec3 vFx;
varying vec3 vN;
varying vec3 vNv;
varying vec3 vView;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec3 n = normalize(vN);
  vec3 nv = normalize(vNv);
  if (!gl_FrontFacing) { n = -n; nv = -nv; }
  vec3 v = normalize(-vView);
  vec3 lv = normalize(mat3(viewMatrix) * lightDir);
  float turned = 1.0 - max(dot(nv, v), 0.0);
  float edge = step(0.68, turned);
  float spec = step(0.955, dot(nv, normalize(lv + v))) * vMt.y;
  bool thin = vMt.w < 0.999;
  bool clear = thin && gl_FrontFacing;
  if (clear && edge < 0.5 && spec < 0.5) discard;
  if (fade < 0.999) {
    if (!gl_FrontFacing && !thin) discard;
    float keep = edge > 0.5 && gl_FrontFacing ? fade / 0.2 : (fade - 0.3) / 0.7;
    if (grain(gl_FragCoord.xy) >= keep) discard;
  }
  float lit = dot(n, lightDir) * 0.5 + 0.5;
  float s = lit < 0.36 ? 0.56 : lit < 0.6 ? 0.8 : 1.0;
  vec3 col = vColor * mix(1.0, s, vMt.x);
  col = mix(col, rimColor, step(0.87, lit) * 0.2 * vMt.x);
  if (vMt.z >= 0.0 && s < 0.6) {
    vec2 across = vec2(-sin(vMt.z), cos(vMt.z));
    float line = step(fract(dot(gl_FragCoord.xy, across) / gapPx), 0.3);
    col = mix(col, inkColor, line * vFx.z * 0.7);
  }
  if (clear) col = vColor * 0.74;
  else col = mix(col, rimColor, step(0.74, turned) * step(0.5, lit) * vFx.x);
  col = mix(col, rimColor, spec);
  col = mix(col, vColor + rimColor * 0.12, clamp(vFx.y, 0.0, 1.0));
  if (fade < 0.3) col = mix(col, rimColor, 0.35);
  col = mix(col, rimColor, pale);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const HULL_VERT = /* glsl */`
${COMMON_VERT}
uniform float px;
uniform vec2 res;
varying float vCover;
void main() {
  mat4 mv = viewMatrix * MODEL;
  vec4 p = projectionMatrix * mv * vec4(position, 1.0);
  vec4 n = projectionMatrix * vec4(normalize(mat3(mv) * hn), 0.0);
  float l = length(n.xy);
  p.xy += (l > 1e-6 ? n.xy / l : vec2(0.0)) * px * (1.0 - ol) * 2.0 / res * p.w;
  vCover = ol > 0.99 ? 0.0 : mt.w;
  gl_Position = p;
}`;

const HULL_FRAG = /* glsl */`
uniform vec3 inkColor;
uniform vec3 rimColor;
uniform float fade;
uniform float pale;
varying float vCover;
void main() {
  if (vCover < 0.35 || fade < 0.5) discard;
  gl_FragColor = vec4(mix(inkColor, rimColor, pale * 0.8), 1.0);
  #include <colorspace_fragment>
}`;

const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** How dark a contact shadow is at its heart (it is the ink token, blended). */
export const SHADOW_OPACITY = 0.2;

/**
 * The materials every prop in a scene shares (one program each): `toon` and `hull` for bodies,
 * `stroke` for ink lines, `faint` for the quiet lines of a place, `setLine` for a setting's, `shadow` for contact-shadow
 * decals (js/scene/places contactShadows: vertex alpha, blended, no depth write).
 * @param {SceneTokens} tokens
 */
export function createSceneMaterials(tokens) {
  const uniforms = {
    rimColor: { value: new THREE.Color() }, inkColor: { value: new THREE.Color() }, lightDir: { value: new THREE.Vector3(...LIGHT).normalize() },
    gapPx: { value: tokens.gap }, fade: { value: 1 }, pale: { value: 0 }, px: { value: HULL_PX }, res: { value: new THREE.Vector2(1, 1) },
  };
  const toon = new THREE.ShaderMaterial({ vertexShader: TOON_VERT, fragmentShader: TOON_FRAG, uniforms, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const hull = new THREE.ShaderMaterial({ vertexShader: HULL_VERT, fragmentShader: HULL_FRAG, uniforms, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }); // behind the back of an open sheet, which the toon pass draws too
  const stroke = new THREE.LineBasicMaterial();
  const faint = new THREE.LineBasicMaterial();
  const setLine = new THREE.LineBasicMaterial(); // the lines of a setting: quieter than ink, firmer than a place's faint pattern
  const shadow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: SHADOW_OPACITY, depthWrite: false });
  const mats = {
    toon, hull, stroke, faint, setLine, shadow, uniforms,
    /** Call before drawing a view: the outline is a constant width in pixels. */
    setView(w, h, dpr = 1) { uniforms.res.value.set(w, h); uniforms.px.value = HULL_PX * dpr; uniforms.gapPx.value = tokens.gap * dpr; },
    retint(next) {
      tokens = next;
      const [ink, lit] = [new THREE.Color(next.hex.ink), new THREE.Color(next.hex['paper-lit'])];
      uniforms.inkColor.value.copy(ink);
      uniforms.rimColor.value.copy(lum(ink) > lum(lit) ? ink : lit); // by night the ink is the light value
      stroke.color.copy(ink);
      faint.color.set(next.hex['paper-4'] ?? next.hex.rule ?? next.hex.ink);
      setLine.color.set(next.hex.rule ?? next.hex['ink-4'] ?? next.hex.ink);
      shadow.color.copy(lum(ink) > lum(lit) ? lit : ink);
    },
    dispose() { toon.dispose(); hull.dispose(); stroke.dispose(); faint.dispose(); setLine.dispose(); shadow.dispose(); },
  };
  mats.retint(tokens);
  return mats;
}
