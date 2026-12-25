/**
 * The Memorialium's architecture as solid bodies (docs/rebuild/library/00-DESIGN.md): the round stage of pale worked
 * stone with its inlaid heptagram, the seven tiers of stone with their brass-framed niches, Ole Worm's table, the dome's brass cage round the
 * oculus of yellow glass, and the shaft of starlight it lets fall. Surfaces are the cinema's procedural ones
 * (js/cinema/surfaces.js); the recesses, the oculus's glow and the shaft are three small shaders of this room.
 * Nothing here keeps time: update(frame) places and fades everything from the frame alone.
 *
 *   createRoom(THREE, parent, { style, name }) -> { group, update({ time, entry, shaft, glows: Map(key -> { colour, k }) }), dispose() }
 * Wings (docs/rebuild/library/00-DESIGN.md): the room is one wing, built in its own frame (the stage at the origin) inside
 * `group`, which the stage places round the rotunda; its stone, metal, lamps, table, inlay and escutcheon follow the
 * wing's style (js/core/library/wings.js). The floor beyond the stage belongs to the rotunda (rotunda.js).
 */
import { surface } from '../cinema/surfaces.js';
import { GEO, TIERS, AISLES, NICHES, TABLE, DOME, OCULUS, radiusOf, ledgeY, angleOf } from '../core/library/theatre.js';
import { tierGeometry, archGeometry, archPanel, ribs, cofferCentres, merge } from './geom.js';
import { createArchitecture } from './architecture.js';
import { createLamps } from './lamps.js';
import { inlayTexture, escutcheon } from './inlay.js';
import { createTable } from './tables.js';

const RECESS_V = `
attribute vec4 aGlow; varying vec2 vUv; varying vec4 vGlow; varying float vSeed;
void main() { vUv = uv; vGlow = aGlow; vSeed = float(gl_InstanceID) * 7.31 + modelMatrix[3][1] * 3.17; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const RECESS_F = `
uniform float uOpacity, uTime; varying vec2 vUv; varying vec4 vGlow; varying float vSeed;
void main() {
  // the dark of the recess, deeper towards its crown, and the light of what stands in it rising from its foot
  vec2 c = vUv - vec2(0.5, 0.18);
  float pool = exp(-dot(c * vec2(2.2, 1.6), c * vec2(2.2, 1.6)) * 3.0);
  float halo = exp(-dot(c * vec2(1.4, 0.9), c * vec2(1.4, 0.9)) * 2.2);
  float breathe = 0.9 + 0.1 * sin(uTime * 0.7 + vGlow.a * 9.0);
  vec3 col = mix(vec3(0.016, 0.018, 0.034), vec3(0.006, 0.007, 0.016), vUv.y) + vGlow.rgb * (pool * 0.9 + halo * 0.35) * vGlow.a * breathe;
  // each empty niche is a small window onto the palace's night: a few stars, twinkling
  vec2 cell = floor(vUv * vec2(9.0, 11.0)); vec2 f = fract(vUv * vec2(9.0, 11.0)) - 0.5;
  float hs = fract(sin(dot(cell + vSeed, vec2(127.1, 311.7))) * 43758.5453);
  float star = step(0.86, hs) * smoothstep(0.09, 0.0, length(f)) * (0.55 + 0.45 * sin(uTime * (1.0 + hs * 3.0) + hs * 40.0));
  col += vec3(0.85, 0.88, 1.0) * star * 0.55 * (1.0 - min(1.0, vGlow.a * 2.0)) * smoothstep(0.1, 0.5, vUv.y);
  float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
  col += vec3(0.05, 0.04, 0.03) * (1.0 - edge);
  gl_FragColor = vec4(col, uOpacity);
}`;
const GLOW_V = `varying vec2 vUv; varying vec3 vW; varying vec3 vN;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
// The shaft is stretched along y by its length, so its normal is taken from the horizontal part only.
const SHAFT_V = `varying vec2 vUv; varying vec3 vW; varying vec3 vN;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * w; }`;
// The oculus: primrose glass with leading, lit from the sky behind it.
const OCULUS_F = `uniform float uOpacity, uTime; varying vec2 vUv;
void main() {
  vec2 c = vUv - 0.5; float r = length(c) * 2.0; float a = atan(c.y, c.x);
  float lead = smoothstep(0.035, 0.0, abs(sin(a * 6.0)) * r) + smoothstep(0.03, 0.0, abs(r - 0.55)) + smoothstep(0.04, 0.0, abs(r - 0.96));
  vec3 glass = mix(vec3(1.0, 0.93, 0.62), vec3(0.98, 0.78, 0.3), r) * (1.25 - 0.35 * r) * (0.92 + 0.08 * sin(uTime * 0.4 + r * 7.0));
  vec3 col = mix(glass, vec3(0.25, 0.17, 0.06), clamp(lead, 0.0, 1.0));
  gl_FragColor = vec4(col * uOpacity, 1.0) * step(r, 1.0);
}`;
// The shaft: a column of light, brightest under the oculus, fading towards the floor, with slow streaks of dust in it.
const SHAFT_F = `uniform float uOpacity, uTime; uniform vec3 uFoot; varying vec2 vUv; varying vec3 vW; varying vec3 vN;
float h(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x); float f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
void main() {
  vec3 v = normalize(cameraPosition - vW);
  float side = pow(abs(dot(normalize(vN), v)), 2.2);
  float streak = 0.65 + 0.35 * n1(vUv.x * 23.0 + uTime * 0.05) * n1(vUv.x * 7.0 - uTime * 0.03 + vUv.y * 2.0);
  float along = mix(0.35, 1.0, vUv.y);
  float a = side * streak * along * 0.26 * uOpacity * smoothstep(0.0, 0.08, vUv.y);
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.62) * a, 1.0);
}`;
// The pool of light where the shaft meets the stage.
const POOL_F = `uniform float uOpacity; varying vec2 vUv;
void main() { float r = length(vUv - 0.5) * 2.0; float a = exp(-r * r * 3.0) * 0.55 * uOpacity * smoothstep(1.0, 0.7, r); gl_FragColor = vec4(vec3(1.0, 0.88, 0.58) * a, 1.0); }`;

function plain(THREE, v, f, extra = {}) {
  return new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: { uOpacity: { value: 1 }, uTime: { value: 0 }, ...extra }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
}

export function createRoom(THREE, parent, { style, name }) {
  const group = new THREE.Group(); parent.add(group);
  const fades = []; // [{ mat, key: 'floor'|'table'|'dome'|tier index }]
  const S = style.stones; const M = style.metal;
  // brass and gold are the first wing's metals: in another wing they are that wing's own (silver, copper, quicksilver...)
  const metalOf = (material, tint) => (tint ? [material, tint] : material === 'brass' ? [M.frame, M.frameTint] : material === 'gold' ? [M.gilt, M.giltTint] : [material, null]);
  const own = (material0, key, tint0) => {
    const [material, tint] = metalOf(material0, tint0);
    const m = surface(THREE, material).clone();
    if (tint) { const c = new THREE.Color(tint); m.uniforms.uTint.value.set(c.r, c.g, c.b); }
    fades.push({ mat: m, key }); return m;
  };
  const add = (geo, mat, cfg = {}) => { const o = new THREE.Mesh(geo, mat); Object.assign(o, cfg); group.add(o); return o; };
  const dummy = new THREE.Object3D();
  const instanced = (geo, mat, poses) => {
    const im = new THREE.InstancedMesh(geo, mat, poses.length);
    poses.forEach((p, i) => { dummy.position.set(...p.pos); dummy.rotation.set(0, p.yaw ?? 0, 0); dummy.scale.set(...(p.scale ?? [1, 1, 1])); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.frustumCulled = false; group.add(im); return im;
  };

  // ---- the floor, the stage and its inlay ------------------------------------------------------------------------
  // the stage: a drum of pale worked stone, the dark granite of the pit round it
  const stage = new THREE.CylinderGeometry(GEO.stageR, GEO.stageR + 0.08, 0.3, 96, 1); stage.translate(0, -0.15, 0);
  add(stage, own('chalk', 'floor', S.stage));
  const rim = new THREE.TorusGeometry(GEO.stageR + 0.02, 0.045, 6, 128); rim.rotateX(Math.PI / 2);
  const rim2 = new THREE.TorusGeometry(GEO.stageR * 0.86, 0.022, 6, 128); rim2.rotateX(Math.PI / 2); rim2.translate(0, 0.004, 0);
  add(merge(THREE, [rim, rim2]), own('brass', 'floor'));
  // the inlay: a seven-pointed star for the seven planets, their names cut round it (js/library/inlay.js)
  const inlayR = GEO.stageR * 0.84;
  const { texture: inlayTex } = inlayTexture(THREE, inlayR, style.id === 'sol' ? { metal: M } : { metal: M, names: style.aisles, signs: false, centre: style.sign });
  const inlayMat = new THREE.MeshBasicMaterial({ map: inlayTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, color: new THREE.Color(1.15, 1.08, 0.95) });
  const inlayGeo = new THREE.CircleGeometry(inlayR, 96); inlayGeo.rotateX(-Math.PI / 2); inlayGeo.translate(0, 0.003, 0);
  const inlayMesh = add(inlayGeo, inlayMat); inlayMesh.renderOrder = 1;

  // ---- the seven tiers --------------------------------------------------------------------------------------------
  const recessGeo = archPanel(THREE, GEO.nicheW, GEO.nicheH);
  const frameGeo = archGeometry(THREE, GEO.nicheW + 0.06, GEO.nicheH + 0.03);
  const daisGeo = new THREE.CylinderGeometry(0.3, 0.33, 0.06, 28); daisGeo.translate(0, 0.03, 0);
  const pilGeo = new THREE.BoxGeometry(0.16, GEO.nicheH + 0.12, 0.12); pilGeo.translate(0, (GEO.nicheH + 0.12) / 2, 0);
  const capGeo = new THREE.BoxGeometry(0.24, 0.06, 0.18); capGeo.translate(0, GEO.nicheH + 0.15, 0);
  const tiers = [];
  for (let t = 0; t < TIERS; t += 1) {
    const r = radiusOf(t); const y = ledgeY(t);
    // dark granite risers under ledges of pale worked stone
    add(tierGeometry(THREE, t, 'dark'), own('stone', t, t % 2 ? S.dark2 : S.dark));
    add(tierGeometry(THREE, t, 'pale'), own('chalk', t, S.pale));
    const row = NICHES.filter((n) => n.tier === t);
    const wallPose = (n, d = 0) => { const rr = r + GEO.back + d; return { pos: [rr * Math.sin(n.angle), y, -rr * Math.cos(n.angle)], yaw: n.yaw }; };
    const recessMat = new THREE.ShaderMaterial({ vertexShader: RECESS_V, fragmentShader: RECESS_F, uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } }, transparent: true });
    fades.push({ mat: recessMat, key: t });
    const rg = recessGeo.clone(); const glow = new THREE.InstancedBufferAttribute(new Float32Array(AISLES * 4), 4); rg.setAttribute('aGlow', glow);
    const recess = instanced(rg, recessMat, row.map((n) => wallPose(n, -0.025)));
    instanced(frameGeo, own('brass', t), row.map((n) => wallPose(n, -0.05)));
    instanced(daisGeo, own('chalk', t, S.dais), row.map((n) => ({ pos: n.pos, yaw: n.yaw })));
    // pilasters between the niches (and at both ends), gilded capitals on them
    const piers = Array.from({ length: AISLES + 1 }, (_, k) => { const a = (angleOf(0) - (angleOf(1) - angleOf(0)) / 2) + k * (angleOf(1) - angleOf(0)); const rr = r + GEO.back - 0.07; return { pos: [rr * Math.sin(a), y, -rr * Math.cos(a)], yaw: -a }; });
    instanced(pilGeo, own('chalk', t, S.pilaster), piers);
    instanced(capGeo, own('gold', t), piers);
    tiers.push({ recess, glow });
  }

  // ---- Ole Worm's table --------------------------------------------------------------------------------------------
  // each wing has its own (js/library/tables.js): Ole Worm's in the first
  const table = createTable(THREE, style.table, { own, add, style });

  // ---- the dome: brass cage, gilt bosses, the oculus, the shaft -----------------------------------------------------
  add(ribs(THREE, DOME, OCULUS.radius), own('brass', 'dome'));
  const boss = new THREE.SphereGeometry(0.16, 10, 8);
  instanced(boss, own('gold', 'dome'), cofferCentres(DOME, OCULUS.radius).map((p) => ({ pos: p })));
  const oculusMat = plain(THREE, GLOW_V, OCULUS_F); oculusMat.blending = THREE.NormalBlending; oculusMat.transparent = false; oculusMat.depthWrite = true;
  fades.push({ mat: oculusMat, key: 'floor' }); // the oculus is lit first: the visitor looks up into it
  const oc = new THREE.CircleGeometry(OCULUS.radius, 64); oc.rotateX(Math.PI / 2); oc.translate(...OCULUS.pos);
  add(oc, oculusMat);
  const shaftMat = plain(THREE, SHAFT_V, SHAFT_F, { uFoot: { value: new THREE.Vector3() } });
  const shaftGeo = new THREE.CylinderGeometry(OCULUS.radius * 0.9, 1.5, 1, 48, 1, true); shaftGeo.translate(0, -0.5, 0);
  // uv.y must run 0 at the floor to 1 at the oculus
  const suv = shaftGeo.attributes.uv; for (let i = 0; i < suv.count; i += 1) suv.setY(i, suv.getY(i));
  const shaft = add(shaftGeo, shaftMat); shaft.renderOrder = 5;
  const poolMat = plain(THREE, GLOW_V, POOL_F);
  const poolGeo = new THREE.CircleGeometry(2.0, 48); poolGeo.rotateX(-Math.PI / 2);
  const pool = add(poolGeo, poolMat); pool.renderOrder = 4;
  const up = new THREE.Vector3(0, 1, 0); const dir = new THREE.Vector3();

  // ---- the ends, the balustrades, the proscenium and the lamps ------------------------------------------------------
  const { frieze } = createArchitecture(THREE, own, add, { style, name });
  const lamps = createLamps(THREE, group, { surface, style });

  // ---- the escutcheon: the wing's sign, numeral and name on the parapet over the middle aisle ----------------------
  const { texture: escTex, aspect: escAspect } = escutcheon(THREE, { hue: style.hue, metal: M, sign: style.sign, numeral: style.numeral, name });
  const escMat = new THREE.MeshBasicMaterial({ map: escTex, transparent: true, depthWrite: false });
  const escH = 4.4; const escGeo = new THREE.PlaneGeometry(escH * escAspect, escH);
  const rTop = radiusOf(TIERS - 1) + GEO.back; const yTop = ledgeY(TIERS - 1) + 1.75;
  escGeo.translate(0, yTop + escH * 0.5 + 0.55, -(rTop - 0.4));
  const esc = add(escGeo, escMat); esc.renderOrder = 2;

  function update({ time = 0, entry, shaft: sh, glows = new Map() }) {
    const level = (key) => (key === 'floor' ? entry.floor : key === 'table' ? entry.table : key === 'dome' ? entry.dome : entry.tiers[key]);
    for (const { mat, key } of fades) {
      const s = level(key); mat.uniforms.uOpacity.value = s; mat.uniforms.uTime.value = time;
      if (mat.userData.family && mat.userData.family !== 'glass') mat.depthWrite = s > 0.6;
    }
    for (const [t, row] of tiers.entries()) {
      row.recess.visible = entry.tiers[t] > 0.005;
      for (let a = 0; a < AISLES; a += 1) {
        const g = glows.get(`t${t}a${a}`);
        const c = g?.colour ?? [0, 0, 0];
        row.glow.setXYZW(a, c[0], c[1], c[2], (g?.k ?? 0) * entry.tiers[t]);
      }
      row.glow.needsUpdate = true;
    }
    group.traverse((o) => { if (o.material?.uniforms?.uOpacity && o !== shaft && o !== pool) o.visible = o.material.uniforms.uOpacity.value > 0.005; });
    inlayMat.opacity = entry.floor; inlayMesh.visible = entry.floor > 0.005;
    frieze.material.opacity = entry.tiers[0]; frieze.visible = entry.tiers[0] > 0.005;
    escMat.opacity = entry.tiers[TIERS - 1]; esc.visible = entry.tiers[TIERS - 1] > 0.005;
    for (const m of table.basics) m.opacity = entry.table;
    table.update(time);
    lamps.update({ time, entry });
    for (const m of table.basics) m.visible = entry.table > 0.005;
    // the shaft: from the oculus down to its wandering foot
    const top = OCULUS.pos; const foot = sh.foot;
    dir.set(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]); const len = dir.length();
    shaft.position.set(...top); shaft.quaternion.setFromUnitVectors(up, dir.normalize()); shaft.scale.set(1, len, 1);
    const light = entry.dome * sh.glow;
    shaftMat.uniforms.uOpacity.value = light; shaftMat.uniforms.uTime.value = time; shaft.visible = light > 0.01;
    pool.position.set(foot[0], 0.012, foot[2]); poolMat.uniforms.uOpacity.value = light; pool.visible = light > 0.01;
  }

  return {
    group, update,
    dispose() { group.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose?.(); }); parent.remove(group); },
  };
}
