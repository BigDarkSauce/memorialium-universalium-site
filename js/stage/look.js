// The house look and the one renderer every stage view shares (research note 09, C3).
//
//   materials  MeshToonMaterial over a four-step ramp, vertex colours (one program for every solid)
//   outlines   inverted hull drawn in clip space at a constant pixel width, ink colour
//   shadows    instanced blob quads, short and ink-tinted; no shadow maps
//   lights     one hemisphere and one directional light, the same in every scene, so the set of
//              shader programs never changes after the first frame
//   canvas     transparent over the paper; DPR capped at 1.5 with a measured step-down
//   frames     drawn on demand only: an idle stage requests no animation frames at all
//   recovery   after a lost context (or a theme change) every view rebuilds its scene from data
//
// One WebGL context serves any number of views: it renders into an OffscreenCanvas and hands each
// frame to the view's own <canvas> as a bitmap, so several stages never compete for contexts.

import * as THREE from 'three';
import { readTokens, luminance } from './tokens.js';
import { capDpr, governDpr, WINDOW } from './govern.js';

/** Outline widths in CSS pixels. */
export const HULL = Object.freeze({ fine: 1.25, bold: 2.4 });

const RAMP = [86, 142, 204, 255];
const HULL_VERT = /* glsl */`
attribute vec3 hn;
uniform float px;
uniform vec2 res;
void main() {
  #ifdef USE_INSTANCING
    mat4 mv = modelViewMatrix * instanceMatrix;
    vec3 n3 = normalMatrix * (mat3(instanceMatrix) * hn);
  #else
    mat4 mv = modelViewMatrix;
    vec3 n3 = normalMatrix * hn;
  #endif
  vec4 p = projectionMatrix * mv * vec4(position, 1.0);
  vec4 n = projectionMatrix * vec4(normalize(n3), 0.0);
  float l = length(n.xy);
  p.xy += (l > 1e-6 ? n.xy / l : vec2(0.0)) * px * 2.0 / res * p.w;
  gl_Position = p;
}`;
const HULL_FRAG = /* glsl */`
uniform vec3 ink;
uniform float alpha;
void main() {
  gl_FragColor = vec4(ink, alpha);
  #include <colorspace_fragment>
}`;

function rampTexture() {
  const tex = new THREE.DataTexture(new Uint8Array(RAMP), RAMP.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** A disc of alpha with a short soft rim: the hard-edged plate shadow, not a photographic one. */
function blobTexture() {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const r = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2;
      const u = Math.min(1, Math.max(0, (1 - r) / 0.3));
      data.set([255, 255, 255, Math.round(255 * u * u * (3 - 2 * u))], (y * n + x) * 4);
    }
  }
  const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function makeSurface() {
  if (typeof OffscreenCanvas === 'function' && typeof ImageBitmapRenderingContext === 'function') return { canvas: new OffscreenCanvas(2, 2), bitmap: true };
  return { canvas: document.createElement('canvas'), bitmap: false };
}

function buildMaterials(tokens, ramp, blob) {
  const hullOf = (hex, alpha) => new THREE.ShaderMaterial({
    vertexShader: HULL_VERT, fragmentShader: HULL_FRAG, side: THREE.BackSide, transparent: alpha < 1, depthWrite: alpha >= 1,
    uniforms: { px: { value: HULL.fine }, res: { value: new THREE.Vector2(1, 1) }, ink: { value: new THREE.Color(hex) }, alpha: { value: alpha } },
  });
  return {
    toon: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }),
    hull: hullOf(tokens.hex.ink, 1),
    hullAccent: hullOf(tokens.hex.accent, 1),
    hullGhost: hullOf(tokens.hex['ink-3'], 0.5),
    ghost: new THREE.MeshBasicMaterial({ color: tokens.hex['paper-3'], transparent: true, opacity: 0.55, depthWrite: false }),
    shadow: new THREE.MeshBasicMaterial({ color: tokens.shade, map: blob, transparent: true, opacity: 0.26, depthWrite: false }),
  };
}

let shared = null;

/**
 * What a view asks to be drawn as a dissolving ground (view.underlay = { objects, alpha }): null unless there is something
 * to dissolve and it is part way (at 0 it is not drawn, at 1 it is drawn as it is).
 * @param {{ underlay?: { objects?: object[], alpha?: number } | null }} view
 * @returns {{ objects: object[], alpha: number } | null}
 */
export function underlayOf(view) {
  const u = view?.underlay;
  if (!u || !Array.isArray(u.objects) || u.objects.length === 0) return null;
  const alpha = Number(u.alpha);
  return alpha > 0 && alpha < 1 ? { objects: u.objects, alpha } : null;
}

/**
 * Hide everything under `root` that is not in `keep` and holds nothing of it (lights stay). Returns what it hid, to be shown again.
 * @param {{ children: object[] }} root @param {Set<object>} keep
 * @returns {object[]}
 */
export function isolate(root, keep) {
  const holds = new Set();
  for (const o of keep) for (let p = o.parent; p && p !== root; p = p.parent) holds.add(p);
  const hidden = [];
  const walk = (node) => {
    for (const c of node.children) {
      if (keep.has(c) || c.isLight) continue;
      if (holds.has(c)) walk(c);
      else if (c.visible) { c.visible = false; hidden.push(c); }
    }
  };
  walk(root);
  return hidden;
}

/**
 * @typedef {object} View
 * @property {HTMLCanvasElement} canvas the element to place in the page
 * @property {THREE.Scene} scene
 * @property {THREE.Camera|null} camera set by the owner before the first frame
 * @property {(cssW: number, cssH: number) => void} resize
 * @property {() => void} invalidate ask for one frame
 * @property {(fn: (now: number) => boolean) => void} animate call fn every frame until it returns false
 * @property {(fn: () => void) => void} onRebuild called after a lost context returns or the theme changes
 * @property {() => void} drawNow render synchronously (tests and measurements)
 * @property {{ frames: number, calls: number, triangles: number, dpr: number, width: number, height: number, lost: number }} stats
 * @property {() => void} dispose
 */

function createLook(root) {
  let tokens = readTokens(root);
  const surface = makeSurface();
  const renderer = new THREE.WebGLRenderer({ canvas: surface.canvas, antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = false;
  const ramp = rampTexture();
  const blob = blobTexture();
  let materials = buildMaterials(tokens, ramp, blob);
  const views = new Set();
  const tints = new Map();
  let handle = null;
  let lost = false;
  let users = 0;
  let lastAnimated = null;
  const intervals = [];

  const look = {
    renderer,
    get tokens() { return tokens; },
    get materials() { return materials; },
    /** A toon material multiplied by a token colour (scorched, dimmed); same program as `toon`. */
    tint(name) {
      if (!tints.has(name)) tints.set(name, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, color: tokens.hex[name] }));
      return tints.get(name);
    },
    /** The fixed light rig: call once per scene. World is z-up; the key comes from the upper left. */
    light(scene) {
      // by day a bright room; by night the same sheet under one lamp: less fill, the same key
      const hemi = new THREE.HemisphereLight(tokens.key, tokens.hex['d-wash-2'], tokens.night ? 0.7 : 1.15);
      hemi.position.set(0, 0, 1);
      const key = new THREE.DirectionalLight(tokens.key, 2.15);
      // from the upper left and a little behind: tops are lit, fronts sit in the middle step and
      // right-hand faces in the darkest, so a plain block still shows three tones
      key.position.set(-0.75, 0.35, 0.9).multiplyScalar(1000);
      scene.add(hemi, key);
      return { hemi, key };
    },
    /** One draw call of blob shadows; set each instance matrix on the ground plane, then flag needsUpdate. */
    shadows(count) {
      const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), materials.shadow, Math.max(1, count));
      mesh.count = count;
      mesh.renderOrder = -1;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      return mesh;
    },
    createView,
    retheme,
    acquire() { users += 1; return look; },
    release() {
      users -= 1;
      if (users > 0) return;
      for (const v of [...views]) v.dispose();
      dispose();
    },
  };

  function request() {
    if (handle === null && !lost) handle = requestAnimationFrame(frame);
  }

  function present(view) {
    const { stats } = view;
    const w = Math.max(1, Math.round(stats.width * stats.dpr));
    const h = Math.max(1, Math.round(stats.height * stats.dpr));
    const size = renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h) renderer.setSize(w, h, false);
    for (const m of [materials.hull, materials.hullAccent, materials.hullGhost]) m.uniforms.res.value.set(w, h);
    materials.hull.uniforms.px.value = HULL.fine * stats.dpr;
    materials.hullAccent.uniforms.px.value = HULL.bold * stats.dpr;
    materials.hullGhost.uniforms.px.value = HULL.fine * stats.dpr;
    const under = underlayOf(view);
    if (under) drawUnderlaid(view, under); else renderer.render(view.scene, view.camera);
    stats.frames += 1;
    stats.calls = renderer.info.render.calls;
    stats.triangles = renderer.info.render.triangles;
    if (surface.bitmap) view.ctx.transferFromImageBitmap(surface.canvas.transferToImageBitmap());
    else {
      if (view.canvas.width !== w || view.canvas.height !== h) { view.canvas.width = w; view.canvas.height = h; }
      view.ctx.clearRect(0, 0, w, h);
      view.ctx.drawImage(surface.canvas, 0, 0);
    }
  }

  // the ground dissolving in under what stands (view.underlay): drawn alone, its whole frame scaled by alpha with one
  // full-screen triangle pair (only while a lift plays: a still scene never takes this path), then the rest over it
  let fader = null;
  function fadeQuad() {
    if (fader) return fader;
    const material = new THREE.ShaderMaterial({
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float alpha; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, alpha); }',
      uniforms: { alpha: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcAlphaFactor,
      blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    fader = { scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material, mesh };
    return fader;
  }

  function dropFader() { if (!fader) return; fader.material.dispose(); fader.mesh.geometry.dispose(); fader = null; }

  function drawUnderlaid(view, { objects, alpha }) {
    const keep = new Set(objects);
    const hidden = isolate(view.scene, keep);
    const auto = renderer.autoClear;
    try {
      renderer.render(view.scene, view.camera);
      for (const o of hidden) o.visible = true;
      hidden.length = 0;
      const f = fadeQuad();
      f.material.uniforms.alpha.value = alpha;
      renderer.autoClear = false;
      renderer.render(f.scene, f.camera);
      for (const o of objects) if (o.visible) { o.visible = false; hidden.push(o); }
      renderer.render(view.scene, view.camera); // depth of the ground is kept: what stands in front of it draws over it
    } finally {
      renderer.autoClear = auto;
      for (const o of hidden) o.visible = true;
    }
  }

  function govern(now, animating) {
    if (!animating) { lastAnimated = null; intervals.length = 0; return; }
    if (lastAnimated !== null) intervals.push(now - lastAnimated);
    lastAnimated = now;
    if (intervals.length < WINDOW) return;
    for (const v of views) {
      if (v.animators.size === 0) continue;
      const g = governDpr({ dpr: v.stats.dpr, cap: v.cap, intervals });
      v.stats.dpr = g.dpr;
    }
    intervals.length = 0;
  }

  function frame(now) {
    handle = null;
    if (lost) return;
    let animating = false;
    for (const v of views) {
      if (v.animators.size === 0) continue;
      for (const fn of [...v.animators]) if (fn(now) === false) v.animators.delete(fn);
      v.dirty = true;
      if (v.animators.size > 0) animating = true;
      else v.stats.dpr = v.cap; // come to rest: the last frame is drawn at the cap
    }
    govern(now, animating);
    for (const v of views) {
      if (!v.dirty || !v.camera || v.stats.width < 1 || v.stats.height < 1) continue;
      v.dirty = false;
      present(v);
    }
    if (animating) request();
  }

  function createView() {
    const canvas = document.createElement('canvas');
    canvas.className = 'mu-stage__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = surface.bitmap ? canvas.getContext('bitmaprenderer', { alpha: true }) : canvas.getContext('2d');
    const rebuilders = new Set();
    const view = {
      canvas, ctx, scene: new THREE.Scene(), camera: null, dirty: false, cap: 1, animators: new Set(), rebuilders,
      stats: { frames: 0, calls: 0, triangles: 0, dpr: 1, width: 0, height: 0, lost: 0 },
      resize(cssW, cssH) {
        view.stats.width = cssW;
        view.stats.height = cssH;
        view.cap = capDpr(cssW, cssH, globalThis.devicePixelRatio ?? 1);
        view.stats.dpr = view.cap;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        view.invalidate();
      },
      invalidate() { view.dirty = true; request(); },
      animate(fn) { view.animators.add(fn); request(); },
      onRebuild(fn) { rebuilders.add(fn); },
      drawNow() { if (!lost && view.camera && view.stats.width >= 1) { view.dirty = false; present(view); } },
      dispose() { views.delete(view); view.animators.clear(); rebuilders.clear(); canvas.remove(); },
    };
    views.add(view);
    return view;
  }

  function rebuildAll() {
    for (const v of views) { for (const fn of v.rebuilders) fn(); v.invalidate(); }
  }

  function dropMaterials() {
    for (const m of [...Object.values(materials), ...tints.values()]) m.dispose();
    tints.clear();
  }

  function retheme() {
    tokens = readTokens(root);
    dropMaterials();
    materials = buildMaterials(tokens, ramp, blob);
    rebuildAll();
  }

  const onLost = (e) => {
    e.preventDefault();
    lost = true;
    if (handle !== null) cancelAnimationFrame(handle);
    handle = null;
    // let go of everything that lived on the GPU now, while the dead context ignores the deletes;
    // after the restore those handles would belong to a context that no longer exists
    for (const v of views) { v.stats.lost += 1; disposeTree(v.scene); }
    dropMaterials();
    dropFader();
    ramp.dispose();
    blob.dispose();
  };
  const onRestored = () => {
    lost = false;
    ramp.needsUpdate = true;
    blob.needsUpdate = true;
    materials = buildMaterials(tokens, ramp, blob);
    rebuildAll(); // every scene is built again from its data
  };
  surface.canvas.addEventListener('webglcontextlost', onLost);
  surface.canvas.addEventListener('webglcontextrestored', onRestored);

  const themeWatch = new MutationObserver(retheme);
  themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const scheme = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  scheme?.addEventListener('change', retheme);

  function dispose() {
    if (handle !== null) cancelAnimationFrame(handle);
    themeWatch.disconnect();
    scheme?.removeEventListener('change', retheme);
    surface.canvas.removeEventListener('webglcontextlost', onLost);
    surface.canvas.removeEventListener('webglcontextrestored', onRestored);
    for (const m of [...Object.values(materials), ...tints.values()]) m.dispose();
    dropFader();
    ramp.dispose();
    blob.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    shared = null;
  }

  return look;
}

/**
 * The shared look. Every caller must release() what it acquires; the renderer is destroyed when
 * the last user lets go.
 * @param {Element} [root] the element the tokens are read from (default <html>)
 * @returns {ReturnType<typeof createLook>}
 * @throws {Error} when WebGL or the design tokens are unavailable
 */
export function acquireLook(root = document.documentElement) {
  if (!shared) shared = createLook(root);
  return shared.acquire();
}

/** Materials that are the place's own ground and sheets: by night they take the night paper, like the room around them. */
export const NIGHT_KEEPS = Object.freeze(['paper', 'card', 'stone']);

/**
 * The day colour tokens as css/tokens.css declares them on its plain :root rule, whatever theme is on now (the night rules
 * only override them). null when no such rule can be read.
 * @param {Document} [doc] @returns {Record<string, string> | null}
 */
export function dayHex(doc = globalThis.document) {
  for (const sheet of [...(doc?.styleSheets ?? [])]) {
    let rules = [];
    try { rules = [...sheet.cssRules]; } catch { continue; } // a sheet of another origin cannot be read
    for (const rule of rules) {
      if (rule.selectorText !== ':root' || !rule.style?.getPropertyValue('--mu-ink')) continue;
      const out = {};
      for (let i = 0; i < rule.style.length; i += 1) {
        const name = rule.style[i];
        const v = rule.style.getPropertyValue(name).trim();
        if (name.startsWith('--mu-') && /^#[0-9a-f]{6}$/i.test(v)) out[name.slice(5)] = v;
      }
      return out;
    }
  }
  return null;
}

/**
 * By night the roles of ink and paper swap, so a material whose token is an ink or a wash would swap its lightness too: faces
 * went near-black and caps white (platform r4, 6). A thing keeps its own colour under the lamp: every material but the
 * ground's (NIGHT_KEEPS) is painted from the day tokens.
 * @param {(material: string, tone?: string|null) => object} paint the night painter @param {Function|null} dayPaint the day painter
 * @param {boolean} night @returns {(material: string, tone?: string|null) => object}
 */
export function keepDayTones(paint, dayPaint, night) {
  if (!night || typeof dayPaint !== 'function') return paint;
  return (material, tone = null) => (NIGHT_KEEPS.includes(material) ? paint(material, tone) : dayPaint(material, tone));
}

/**
 * The painter a scene draws with: the materials module's own, kept to day tones by night (keepDayTones).
 * @param {{ painter: Function }} materials js/scene/materials.js @param {{ hex: Record<string, string> }} tokens the live scene tokens
 * @param {Document} [doc]
 */
export function scenePainter(materials, tokens, doc) {
  const paint = materials.painter(tokens);
  const night = luminance(tokens.hex.paper) < luminance(tokens.hex.ink);
  const day = night ? dayHex(doc) : null;
  return keepDayTones(paint, day ? materials.painter({ ...tokens, hex: Object.freeze({ ...tokens.hex, ...day }) }) : null, night);
}

/**
 * The painters of a scene (platform r5, C: by night the meter's dial went dark and the wooden beam light, outlined in white).
 * `paint` is for the place and the page: its paper, card and stone take the night paper (keepDayTones). `props` is for the
 * things that stand in it: every material in its day tone, dials and sheets included, so a thing under the lamp looks as it
 * does by day and only the room and its paper change. By day the two are one painter.
 * @param {{ painter: Function }} materials @param {{ hex: Record<string, string> }} tokens @param {Document} [doc]
 * @returns {{ paint: Function, props: Function, night: boolean }}
 */
export function scenePainters(materials, tokens, doc) {
  const paint = materials.painter(tokens);
  const night = luminance(tokens.hex.paper) < luminance(tokens.hex.ink);
  const day = night ? dayHex(doc) : null;
  if (!day) return { paint, props: paint, night };
  const dayPaint = materials.painter({ ...tokens, hex: Object.freeze({ ...tokens.hex, ...day }) });
  return { paint: keepDayTones(paint, dayPaint, night), props: dayPaint, night };
}

/**
 * The tokens a scene's shared materials are made from. By night their ink (outlines, hatching, ink lines) and their lit paper
 * (highlights, the wash of what a step points away from) are the day's, so a thing keeps its day outline; the room's own quiet
 * lines (paper-4, rule) keep the night's. By day: the tokens as they are.
 * @param {{ hex: Record<string, string> }} tokens @param {Document} [doc]
 */
export function materialTokens(tokens, doc) {
  const night = luminance(tokens.hex.paper) < luminance(tokens.hex.ink);
  const day = night ? dayHex(doc) : null;
  if (!day?.ink || !day['paper-lit']) return tokens;
  return Object.freeze({ ...tokens, hex: Object.freeze({ ...tokens.hex, ink: day.ink, 'paper-lit': day['paper-lit'] }) });
}

/**
 * A props library (js/scene/props makeProp) whose props are painted by `paint`, whatever painter the world hands it.
 * @param {{ makeProp?: Function }} lib @param {Function} paint
 */
export function withPainter(lib, paint) {
  if (!lib || typeof lib.makeProp !== 'function') return lib;
  return { ...lib, makeProp: (name, p, opts = {}) => lib.makeProp(name, p, { ...opts, paint }) };
}

/**
 * What a scene builds with (index.js construct): the tokens as read, its materials' tokens (materialTokens), the place's painter, and the props
 * library painting every prop in day tones (scenePainters, withPainter). By day: the tokens, the one painter and the library.
 * @param {{ materials: { painter: Function }, props?: object }} libs @param {{ hex: Record<string, string> }} tokens @param {Document} [doc]
 */
export function sceneSkin(libs, tokens, doc) {
  const painters = scenePainters(libs.materials, tokens, doc);
  const sheet = materialTokens(tokens, doc);
  // dress(world): a standing prop's ink lines (its ribbons, js/scene/lift/ribbons.js uInkStood) in the materials' ink
  const dress = (world) => { for (const a of world?.actors?.values?.() ?? []) a.ribbon?.material?.uniforms?.uInkStood?.value?.set?.(sheet.hex.ink); };
  return { tokens, sheet, paint: painters.paint, libs: painters.props === painters.paint ? libs : { ...libs, props: withPainter(libs.props, painters.props) }, dress };
}

/** Whether this browser can run the stage at all (the app also records it on <html data-webgl>). */
export function stageAvailable() {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.dataset.webgl === '0') return false;
  return typeof WebGL2RenderingContext === 'function';
}

/**
 * Dispose every geometry under an object (materials belong to the look and are left alone).
 * @param {THREE.Object3D} object
 */
export function disposeTree(object) {
  object.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  object.clear();
}
