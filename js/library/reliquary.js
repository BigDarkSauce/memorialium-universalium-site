/**
 * A memento as a solid thing (docs/rebuild/library/00-DESIGN.md): a bell jar of glass on a pale plinth banded in brass,
 * its emblem inside (for Gödel, Escher, Bach a loop braided from three strands of gold and brass; for every later book a small
 * model of its own palace, js/core/library/emblems.js), and a brass plaque
 * with the name the owner gave it. When it is opened on the table the jar lifts away, the emblem rises and turns, and five
 * doors unfold round it. Everything is placed from a spec each frame; only geometry is cached.
 *
 *   createReliquaries(THREE, scene) -> { update(specs, time), doorAnchors(): [[x,y,z]...], dispose() }
 *   spec: { id, memento, pose: { pos, yaw, scale }, solid, plaque: { pos, yaw } | null, lit, open: { lift, fade, rise, doors } | null }
 */
import { surface } from '../cinema/surfaces.js';
import { strand, jarProfile, PLINTH, JAR, EMBLEM_Y } from '../core/library/emblem.js';
import { emblemParts } from '../core/library/emblems.js';
import { archPanel, archGeometry, merge } from './geom.js';
import { giltText } from './inlay.js';

export const DOORS = Object.freeze([
  { id: 'palace', title: 'Memory palace', lintel: 'Memory\npalace', glow: [1.0, 0.83, 0.42] },
  { id: 'lessons', title: 'Lessons', lintel: 'Lessons', glow: [0.75, 0.89, 1.0] },
  { id: 'films', title: 'Films', lintel: 'Films', glow: [1.0, 0.55, 0.3] },
  { id: 'index', title: 'Concept index', lintel: 'Concept\nindex', glow: [0.5, 0.88, 0.81] },
  { id: 'study', title: 'Study', lintel: 'Study', glow: [0.95, 0.9, 0.8] },
]);

// An empty jar is not broken, only waiting: a faint mist lives in it, rising and turning slowly (a pure function of time).
const MIST_V = `varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main() { vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const MIST_F = `uniform float uOpacity, uTime, uFloor, uTop; varying vec3 vP; varying vec3 vN; varying vec3 vW;
float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  float y = clamp((vP.y - uFloor) / (uTop - uFloor), 0.0, 1.0);
  float a = atan(vP.z, vP.x) + uTime * 0.18 + y * 1.4;
  vec3 q = vec3(cos(a) * 2.2, vP.y * 9.0 - uTime * 0.32, sin(a) * 2.2);
  float wisp = n3(q * 1.3) * 0.6 + n3(q * 2.9 + 4.0) * 0.4;
  wisp = smoothstep(0.42, 0.85, wisp);
  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 1.5);
  float k = wisp * (0.35 + 0.65 * fres) * (1.0 - y * 0.75) * smoothstep(0.0, 0.12, y) * (0.85 + 0.15 * sin(uTime * 0.9));
  gl_FragColor = vec4(vec3(0.62, 0.76, 1.0) * k * 0.55 * uOpacity, 1.0);
}`;

const DOOR_V = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DOOR_F = `uniform float uOpacity, uTime; uniform vec3 uGlow; varying vec2 vUv;
void main() {
  vec2 c = vUv - vec2(0.5, 0.0);
  float spill = exp(-c.x * c.x * 9.0) * (0.55 + 0.45 * vUv.y);
  float rays = 0.85 + 0.15 * sin(vUv.x * 40.0 + uTime * 0.6) * sin(vUv.y * 9.0 - uTime * 0.4);
  vec3 col = uGlow * (0.18 + 0.8 * spill * rays);
  gl_FragColor = vec4(col * uOpacity, uOpacity);
}`;

function plaqueTexture(THREE, text) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--mu-font-serif').trim() || 'serif';
  const px = 64; const font = `600 ${px}px ${fam}`; g.font = font;
  const w = Math.min(1400, Math.ceil(g.measureText(text).width) + px); c.width = w; c.height = Math.ceil(px * 1.5);
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  // letters cut into brass: a dark groove under a bright edge
  g.fillStyle = 'rgba(40,24,6,0.9)'; g.fillText(text, w / 2 + 2, c.height / 2 + 3);
  g.fillStyle = '#ffe7b0'; g.fillText(text, w / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return { tex, aspect: w / c.height };
}

/** One geometry for a part of an emblem (js/core/library/emblems.js). */
function partGeometry(THREE, p) {
  const V = (a) => new THREE.Vector3(...a);
  if (p.shape === 'tube') return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.points.map(V), Boolean(p.closed)), p.points.length * 4, p.r, 6, Boolean(p.closed));
  if (p.shape === 'ball') { const g = new THREE.SphereGeometry(p.r, 10, 7); g.translate(...p.at); return g; }
  if (p.shape === 'box') { const g = new THREE.BoxGeometry(...p.size); g.rotateY(p.yaw); g.translate(...p.at); return g; }
  if (p.shape === 'lathe') return new THREE.LatheGeometry(p.profile.map(([r, y]) => new THREE.Vector2(r, y)), 36);
  if (p.shape === 'skin') { const N = 22; return new THREE.LatheGeometry(Array.from({ length: N + 1 }, (_, i) => new THREE.Vector2(Math.max(1e-4, p.r * (1 - i / N)), p.y + p.height(1 - i / N, 0))), 40); }
  const a = V(p.a); const d = V(p.b).sub(a); const len = d.length();
  const g = new THREE.CylinderGeometry(p.r1, p.r0, len, 7, 1); g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...p.a); return g;
}

/** An emblem's parts merged by material and tint, so a jar costs a handful of draws: [{ material, tint, geometry }]. */
function emblemGeometry(THREE, kind) {
  const by = new Map();
  for (const p of emblemParts(kind)) { const k = `${p.material}:${p.tint ?? ''}`; if (!by.has(k)) by.set(k, { material: p.material, tint: p.tint, list: [] }); by.get(k).list.push(partGeometry(THREE, p)); }
  return [...by.values()].map(({ material, tint, list }) => ({ material, tint, geometry: merge(THREE, list) }));
}

export function createReliquaries(THREE, scene) {
  const live = new Map(); const emblemGeo = new Map();
  const jarGeo = new THREE.LatheGeometry(jarProfile(24).map(([r, y]) => new THREE.Vector2(r, PLINTH.h + y)), 40);
  const plinthGeo = new THREE.CylinderGeometry(PLINTH.r * 0.92, PLINTH.r, PLINTH.h, 36); plinthGeo.translate(0, PLINTH.h / 2, 0);
  const bandGeo = new THREE.TorusGeometry(PLINTH.r * 0.95, 0.012, 6, 40); bandGeo.rotateX(Math.PI / 2);
  const capGeo = new THREE.TorusGeometry(JAR.r * 1.04, 0.009, 6, 40); capGeo.rotateX(Math.PI / 2); capGeo.translate(0, PLINTH.h + 0.006, 0);
  const strandGeo = new Map();
  const doorPanel = archPanel(THREE, 0.42, 0.78); const doorFrame = archGeometry(THREE, 0.46, 0.8, 0.018);
  // each door's name in gilt on its lintel (drawn once, shared by every memento)
  const lintels = DOORS.map((d) => { const { texture, aspect } = giltText(THREE, d.lintel, { px: 88, track: 0.14 }); const w = 0.46; const h = w / aspect; const g = new THREE.PlaneGeometry(w, h); g.translate(0, 0.9 + h / 2, 0.012); return { texture, geo: g }; });
  const mistGeo = new THREE.LatheGeometry(jarProfile(16).map(([r, y]) => new THREE.Vector2(r * 0.93, PLINTH.h + Math.max(0.004, y * 0.96))), 32);

  function build(m) {
    const g = new THREE.Group(); const mats = [];
    const mk = (geo, material, tint) => {
      const mat = surface(THREE, material).clone(); if (tint) { const c = new THREE.Color(tint); mat.uniforms.uTint.value.set(c.r, c.g, c.b); }
      mats.push(mat); const o = new THREE.Mesh(geo, mat); g.add(o); return o;
    };
    mk(plinthGeo, 'chalk', '#e8e0d0');
    const b1 = mk(bandGeo, 'brass'); b1.position.y = 0.02; const b2 = mk(bandGeo, 'brass'); b2.position.y = PLINTH.h - 0.02;
    mk(capGeo, 'brass');
    const emblem = new THREE.Group(); g.add(emblem);
    if (m.emblem.kind === 'braid') {
      m.emblem.strands.forEach((material, s) => {
        const key = `${s}`;
        if (!strandGeo.has(key)) strandGeo.set(key, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strand(m.emblem, s, 240).map((p) => new THREE.Vector3(p[0], p[1] - EMBLEM_Y, p[2])), true), 600, 0.0056, 6, true));
        const mat = surface(THREE, material).clone(); if (s === 2) mat.uniforms.uTint.value.set(1.0, 0.92, 0.66);
        mats.push(mat); emblem.add(new THREE.Mesh(strandGeo.get(key), mat));
      });
    }
    else if (m.emblem.kind !== 'empty') {
      if (!emblemGeo.has(m.emblem.kind)) emblemGeo.set(m.emblem.kind, emblemGeometry(THREE, m.emblem.kind));
      for (const { material, tint, geometry } of emblemGeo.get(m.emblem.kind)) {
        const mat = surface(THREE, material).clone(); if (tint) { const c = new THREE.Color(tint); mat.uniforms.uTint.value.set(c.r, c.g, c.b); }
        mats.push(mat); emblem.add(new THREE.Mesh(geometry, mat));
      }
    }
    emblem.position.y = EMBLEM_Y;
    const jarMat = surface(THREE, 'glass').clone(); const jar = new THREE.Mesh(jarGeo, jarMat); jar.renderOrder = 3; g.add(jar);
    let mist = null;
    if (m.emblem.kind === 'empty') {
      mist = new THREE.ShaderMaterial({ vertexShader: MIST_V, fragmentShader: MIST_F, uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uFloor: { value: PLINTH.h }, uTop: { value: PLINTH.h + JAR.h } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const o = new THREE.Mesh(mistGeo, mist); o.renderOrder = 2; jar.add(o);
    }
    // the plaque, set on the ledge's lip in front of the niche (or on the table's edge)
    const { tex, aspect } = plaqueTexture(THREE, m.name);
    const plaque = new THREE.Group();
    const plateMat = new THREE.MeshBasicMaterial({ color: '#2e2110', transparent: true }); const h = 0.1; const w = Math.min(0.92, h * aspect * 0.8 + 0.08);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, 0.016), plateMat); plaque.add(plate);
    const textMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const text = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 0.04, h * aspect * 0.8), h * 0.8 * 1.5 * 0.66), textMat); text.position.z = 0.0095; plaque.add(text);
    // a gilt fillet round the plate
    const rimMat = new THREE.MeshBasicMaterial({ color: '#c9973e', transparent: true });
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.014, 0.164, 0.012), rimMat); rim.position.z = -0.004; plaque.add(rim);
    plaque.rotation.x = -0.35; scene.add(plaque);
    // doors, for the table
    const doors = DOORS.map((d) => {
      const dg = new THREE.Group();
      const pm = new THREE.ShaderMaterial({ vertexShader: DOOR_V, fragmentShader: DOOR_F, uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uGlow: { value: new THREE.Vector3(...d.glow) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      dg.add(new THREE.Mesh(doorPanel, pm));
      const fm = surface(THREE, 'gold').clone(); dg.add(new THREE.Mesh(doorFrame, fm));
      const lm = new THREE.MeshBasicMaterial({ map: lintels[DOORS.indexOf(d)].texture, transparent: true, depthWrite: false, opacity: 0 });
      const lintel = new THREE.Mesh(lintels[DOORS.indexOf(d)].geo, lm); lintel.renderOrder = 6; dg.add(lintel);
      g.add(dg); return { dg, pm, fm, lm };
    });
    scene.add(g);
    return { g, mats, jar, jarMat, emblem, plaque, plateMat, textMat, rimMat, mist, name: m.name, doors };
  }

  const anchors = [];
  const v = new THREE.Vector3();

  function update(specs, time = 0) {
    const seen = new Set(); anchors.length = 0;
    for (const s of specs) {
      seen.add(s.id);
      let e = live.get(s.id);
      if (e && (e.name !== s.memento.name || e.kind !== s.memento.emblem.kind)) { dispose(e); live.delete(s.id); e = null; }
      if (!e) { e = build(s.memento); e.kind = s.memento.emblem.kind; live.set(s.id, e); }
      const vis = s.solid > 0.005; e.g.visible = vis;
      e.g.position.set(...s.pose.pos); e.g.rotation.set(0, s.pose.yaw, 0); e.g.scale.setScalar(s.pose.scale);
      const o = s.open ?? { lift: 0, fade: 1, rise: 0, doors: 0 };
      for (const m of e.mats) { m.uniforms.uOpacity.value = s.solid; m.uniforms.uTime.value = time; if (m.userData.family !== 'glass') m.depthWrite = s.solid > 0.6; }
      e.jarMat.uniforms.uOpacity.value = s.solid * o.fade; e.jarMat.uniforms.uTime.value = time;
      e.jar.position.y = o.lift * 0.55; e.jar.visible = o.fade > 0.01;
      if (e.mist) { e.mist.uniforms.uOpacity.value = s.solid * o.fade; e.mist.uniforms.uTime.value = time; }
      // the emblem turns slowly in its jar (a pure function of time), and rises when the jar is lifted off
      e.emblem.rotation.y = time * 0.35; e.emblem.position.y = EMBLEM_Y + o.rise * 0.05; e.emblem.scale.setScalar(1 + o.rise * 0.2 + (s.lit ? 0.04 * Math.sin(time * 3) : 0));
      // the plaque
      e.plaque.visible = Boolean(s.plaque) && vis;
      if (s.plaque) {
        e.plaque.position.set(...s.plaque.pos); e.plaque.rotation.set(s.plaque.tilt ?? -0.8, s.plaque.yaw, 0, 'YXZ'); e.plaque.scale.setScalar(s.plaque.scale ?? 1);
        // a dark bronze plate, so the gilt letters read; it warms when a search lights it
        e.plateMat.opacity = s.solid; e.plateMat.color.set(s.lit ? '#6b4a14' : '#2e2110');
        e.textMat.opacity = s.solid; e.rimMat.opacity = s.solid; e.rimMat.color.set(s.lit ? '#ffd36b' : '#c9973e');
      }
      // doors unfold in a half ring behind the emblem
      e.doors.forEach((d, k) => {
        const u = Math.max(0, Math.min(1, o.doors * 1.6 - k * 0.15));
        d.dg.visible = u > 0.01;
        const a = (-1.12 + (2.24 * k) / (e.doors.length - 1)); const R = 0.72;
        d.dg.position.set(Math.sin(a) * R, PLINTH.h * 0.2, -Math.cos(a) * R * 0.6 - 0.05);
        d.dg.rotation.set(-(1 - u) * Math.PI / 2, -a * 0.8, 0, 'YXZ'); d.dg.scale.setScalar(0.62);
        d.pm.uniforms.uOpacity.value = u * s.solid; d.pm.uniforms.uTime.value = time;
        d.fm.uniforms.uOpacity.value = u * s.solid; d.fm.uniforms.uTime.value = time; d.lm.opacity = u * s.solid;
        if (u > 0.5) { e.g.updateMatrixWorld(); v.set(0, 0.32, 0); d.dg.localToWorld(v); anchors.push({ id: DOORS[k].id, memento: s.id, at: [v.x, v.y, v.z] }); }
      });
    }
    for (const [id, e] of live) if (!seen.has(id)) { e.g.visible = false; e.plaque.visible = false; }
  }

  function dispose(e) { scene.remove(e.g); scene.remove(e.plaque); e.textMat.map.dispose(); e.textMat.dispose(); e.mist?.dispose(); for (const d of e.doors) d.lm.dispose(); }

  return { update, doorAnchors: () => anchors.map((a) => ({ ...a })), dispose() { for (const e of live.values()) dispose(e); live.clear(); } };
}
