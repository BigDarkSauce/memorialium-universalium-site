/**
 * The Memorialium's warm lights (docs/rebuild/library/00-DESIGN.md, polish): an oil lamp on every newel of the cheek walls
 * and two candles on Ole Worm's table. No light is computed: each flame is a small billboard, each glow a soft additive
 * halo, and the light it throws on the stone nearby is a pool painted on the very surfaces it falls on (the ledge end, the
 * wall behind it, the cheek's coping, the table top), fading with distance from the flame. One draw call for the flames
 * and halos, one for the pools, two small instanced meshes for the bowls and candles; no shadow maps, no post pass.
 * Every flame gutters by flicker(t, seed) (js/core/library/motion.js), uploaded once a frame.
 *
 *   createLamps(THREE, group, { surface, style }) -> { update({ time, entry }) }
 * Wings: every wing's lamps burn with its own salt (style.flame: sodium gold in the first, strontium crimson, boron green,
 * copper teal, potassium lilac...), the colour of its flames, halos and pools; positions are in the wing's own frame.
 */
import { lamps as lampList, cheekSteps, GEO, ledgeY, radiusOf, TABLE, TABLES, TIERS } from '../core/library/theatre.js';
import { flicker } from '../core/library/motion.js';

const BB_V = `
attribute vec3 iPos; attribute vec2 iSize; attribute float iKind; attribute float iLight;
varying vec2 vUv; varying float vKind; varying float vLight;
void main() {
  vUv = uv; vKind = iKind; vLight = iLight;
  vec4 mv = viewMatrix * modelMatrix * vec4(iPos, 1.0);
  // a flame stands on its wick: its quad grows upward from the point; a halo is centred on it
  vec2 off = iKind < 0.5 ? vec2(position.x, position.y + 0.32) * iSize : position.xy * iSize;
  mv.xy += off;
  gl_Position = projectionMatrix * mv;
}`;
const BB_F = `
uniform float uTime; uniform vec3 uEdge, uBody, uHeart, uPool; varying vec2 vUv; varying float vKind; varying float vLight;
void main() {
  if (vLight < 0.004) discard;
  vec2 c = vUv - vec2(0.5, 0.5);
  vec3 col; float a;
  if (vKind < 0.5) {
    // a teardrop flame: round at the foot, drawn to a point, white at the heart, orange at the edge, blue at the root
    vec2 q = vec2(c.x / (0.62 - 0.5 * (vUv.y)), (vUv.y - 0.28) * 1.15);
    float d = length(vec2(q.x * 2.0, q.y < 0.0 ? q.y * 3.2 : q.y * 1.05));
    float body = smoothstep(0.62, 0.18, d);
    float heart = smoothstep(0.32, 0.0, length(vec2(c.x * 3.4, (vUv.y - 0.3) * 2.2)));
    col = mix(uEdge, uBody, body) + uHeart * heart * 1.4;
    col += vec3(0.2, 0.35, 1.0) * smoothstep(0.12, 0.0, abs(vUv.y - 0.14)) * smoothstep(0.2, 0.0, abs(c.x)) * 0.5;
    a = body;
  } else {
    // a halo: the glow round a flame in a dark room, warm and wide, a little brighter at the core
    float r = length(c) * 2.0;
    a = (exp(-r * r * 5.0) * 0.55 + exp(-r * 2.6) * 0.35) * smoothstep(1.0, 0.82, r);
    col = mix(uPool, mix(uBody, uHeart, 0.3), exp(-r * 4.0));
  }
  gl_FragColor = vec4(col * a * vLight, 1.0);
}`;
// Pools: the light a flame throws on the surfaces round it, fading as the square of the distance, warmest close by.
const POOL_V = `
attribute vec3 aCentre; attribute float aReach; attribute float aLamp;
varying vec3 vW; varying vec3 vC; varying float vReach; varying float vLamp;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = position; vC = aCentre; vReach = aReach; vLamp = aLamp; gl_Position = projectionMatrix * viewMatrix * w; }`;
const POOL_F = `
uniform float uLight[LAMPS]; uniform vec3 uPool; varying vec3 vW; varying vec3 vC; varying float vReach; varying float vLamp;
void main() {
  float k = 0.0; int id = int(vLamp + 0.5);
  for (int i = 0; i < LAMPS; i++) if (i == id) k = uLight[i];
  float d = length(vW - vC) / vReach;
  float a = k * (1.0 / (1.0 + 9.0 * d * d) - 0.1) / 0.9 * smoothstep(1.0, 0.6, d);
  if (a <= 0.002) discard;
  gl_FragColor = vec4(uPool * a * 0.42, 1.0);
}`;

/** A patch of a surface as a grid: fn(u, v) -> [x, y, z], u and v in 0..1. */
function patch(fn, nu, nv) {
  const pos = []; const idx = [];
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) pos.push(...fn(i / nu, j / nv));
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * (nu + 1) + i; idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  const out = []; for (const k of idx) out.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
  return out;
}
const at = (r, a, y) => [r * Math.sin(a), y, -r * Math.cos(a)];

export function createLamps(THREE, group, { surface, style }) {
  const list = lampList(style.table); const N = list.length;
  const F = style.flame; const col = (h) => new THREE.Vector3(...[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255));
  // the first wing's pool was a warm (1, 0.6, 0.27): every wing's pool is its own salt's colour at that strength
  const flame = { uEdge: { value: col(F.edge) }, uBody: { value: col(F.body) }, uHeart: { value: col(F.heart) }, uPool: { value: col(F.pool) } };

  // ---- flames and halos: one instanced quad, two instances per lamp -----------------------------------------------
  const quad = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry(); geo.index = quad.index;
  geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
  const iPos = new Float32Array(N * 2 * 3); const iSize = new Float32Array(N * 2 * 2); const iKind = new Float32Array(N * 2); const iLight = new Float32Array(N * 2);
  list.forEach((l, k) => {
    const candle = l.kind === 'candle';
    for (const [j, kind] of [[0, 0], [1, 1]]) {
      const i = k * 2 + j; iPos.set(l.pos, i * 3); iKind[i] = kind;
      iSize.set(kind === 0 ? (candle ? [0.06, 0.14] : [0.09, 0.2]) : (candle ? [1.4, 1.4] : [2.6, 2.6]), i * 2);
    }
  });
  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos, 3));
  geo.setAttribute('iSize', new THREE.InstancedBufferAttribute(iSize, 2));
  geo.setAttribute('iKind', new THREE.InstancedBufferAttribute(iKind, 1));
  const light = new THREE.InstancedBufferAttribute(iLight, 1); geo.setAttribute('iLight', light);
  geo.instanceCount = N * 2;
  const bbMat = new THREE.ShaderMaterial({ vertexShader: BB_V, fragmentShader: BB_F, uniforms: { uTime: { value: 0 }, ...flame }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const bb = new THREE.Mesh(geo, bbMat); bb.frustumCulled = false; bb.renderOrder = 7; group.add(bb);

  // ---- pools on the stone near each flame --------------------------------------------------------------------------
  const pos = []; const centre = []; const reach = []; const lampIx = [];
  const push = (tri, c, r, k) => { for (let i = 0; i < tri.length; i += 3) { pos.push(tri[i], tri[i + 1], tri[i + 2]); centre.push(...c); reach.push(r); lampIx.push(k); } };
  const steps = cheekSteps();
  list.forEach((l, k) => {
    if (l.kind === 'candle') {
      // the table top round the candle
      const y = TABLE.pos[1] + TABLE.size[1] / 2 + 0.003; const [sx, , sz] = TABLE.size;
      const t = TABLES[style.table] ?? TABLES.worm;
      if (t.shape === 'round') push(patch((u, v) => [TABLE.pos[0] + Math.sin(u * 2 * Math.PI) * t.r * v, y + 0.002, TABLE.pos[2] - Math.cos(u * 2 * Math.PI) * t.r * v], 32, 3), l.pos, 1.6, k);
      else push(patch((u, v) => [TABLE.pos[0] + (u - 0.5) * sx, y, TABLE.pos[2] + (v - 0.5) * (style.table === 'map' ? 1.55 : sz)], 12, 4), l.pos, 1.6, k);
      return;
    }
    const t = Number(l.id.slice(2)); const side = l.id[1] === 'L' ? -1 : 1;
    const r = radiusOf(t); const y = ledgeY(t); const E = GEO.edge;
    const a0 = side * (E - 0.42); const a1 = side * E;
    const span = (u) => a0 + (a1 - a0) * u;
    // the ledge's end, its lip, and the wall behind it (the riser of the tier above, or the parapet)
    push(patch((u, v) => at(r - GEO.front + (GEO.front + GEO.back) * v, span(u), y + 0.004), 10, 3), l.pos, 1.7, k);
    push(patch((u, v) => at(r - GEO.front - 0.045, span(u), y - 0.09 + 0.09 * v), 10, 1), l.pos, 1.7, k);
    const wallTop = t === TIERS - 1 ? y + 1.75 : ledgeY(t + 1);
    push(patch((u, v) => at(r + GEO.back - 0.012, span(u), y + (wallTop - y) * v), 10, 6), l.pos, 1.9, k);
    // the riser below the lip, falling to the tier beneath
    const below = t === 0 ? -0.3 : ledgeY(t - 1);
    push(patch((u, v) => at(r - GEO.front - 0.012, span(u), below + (y - below) * v), 10, 4), l.pos, 1.7, k);
    // the cheek's inner face beside the lamp and the coping it stands on
    const s = steps[t]; const ac = side * (E + 0.002);
    push(patch((u, v) => at(s.from + (s.to - s.from) * u, ac, below + (s.top - below) * v), 6, 6), l.pos, 1.8, k);
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  pg.setAttribute('aCentre', new THREE.Float32BufferAttribute(centre, 3));
  pg.setAttribute('aReach', new THREE.Float32BufferAttribute(reach, 1));
  pg.setAttribute('aLamp', new THREE.Float32BufferAttribute(lampIx, 1));
  const lightArr = new Array(N).fill(0);
  const poolMat = new THREE.ShaderMaterial({ vertexShader: POOL_V, fragmentShader: POOL_F, defines: { LAMPS: N }, uniforms: { uLight: { value: lightArr }, uPool: flame.uPool }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const pools = new THREE.Mesh(pg, poolMat); pools.frustumCulled = false; pools.renderOrder = 3; group.add(pools);

  // ---- the bodies: brass oil lamps on the newels, wax candles in brass sticks on the table --------------------------
  const fades = [];
  const own = (material0, tint0) => { const [material, tint] = material0 === 'brass' && !tint0 ? [style.metal.frame, style.metal.frameTint] : [material0, tint0]; const m = surface(THREE, material).clone(); if (tint) { const c = new THREE.Color(tint); m.uniforms.uTint.value.set(c.r, c.g, c.b); } fades.push(m); return m; };
  const dummy = new THREE.Object3D();
  const oil = list.filter((l) => l.kind === 'oil'); const candles = list.filter((l) => l.kind === 'candle');
  // a shallow bowl with a spout and a ring foot, on a short stem
  const bowl = new THREE.LatheGeometry([[0.001, -0.2], [0.05, -0.2], [0.035, -0.17], [0.02, -0.12], [0.03, -0.07], [0.085, -0.045], [0.07, -0.005], [0.05, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
  const oilMesh = new THREE.InstancedMesh(bowl, own('brass'), oil.length);
  oil.forEach((l, i) => { dummy.position.set(l.pos[0], l.pos[1] - 0.005, l.pos[2]); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); oilMesh.setMatrixAt(i, dummy.matrix); });
  oilMesh.frustumCulled = false; group.add(oilMesh);
  const wax = new THREE.CylinderGeometry(0.028, 0.03, 0.3, 12); wax.translate(0, -0.15, 0);
  const stick = new THREE.LatheGeometry([[0.001, -0.42], [0.09, -0.42], [0.085, -0.39], [0.025, -0.36], [0.018, -0.33], [0.03, -0.3], [0.05, -0.29], [0.045, -0.27]].map(([r, y]) => new THREE.Vector2(r, y)), 16);
  const waxMesh = new THREE.InstancedMesh(wax, own('wax'), candles.length); const stickMesh = new THREE.InstancedMesh(stick, own('brass'), candles.length);
  candles.forEach((l, i) => { dummy.position.set(...l.pos); dummy.updateMatrix(); waxMesh.setMatrixAt(i, dummy.matrix); stickMesh.setMatrixAt(i, dummy.matrix); });
  for (const m of [waxMesh, stickMesh]) { m.frustumCulled = false; group.add(m); }

  function update({ time = 0, entry }) {
    list.forEach((l, k) => {
      const on = l.kind === 'candle' ? entry.table : entry.tiers[Number(l.id.slice(2))];
      const f = flicker(time, l.seed) * on * on;
      iLight[k * 2] = f * 1.2; iLight[k * 2 + 1] = f * (l.kind === 'candle' ? 0.7 : 0.95);
      lightArr[k] = f;
    });
    light.needsUpdate = true; bbMat.uniforms.uTime.value = time;
    const tiersOn = entry.tiers[TIERS - 1];
    for (const m of fades) { m.uniforms.uOpacity.value = Math.min(entry.table, entry.tiers[0]); m.uniforms.uTime.value = time; m.depthWrite = m.uniforms.uOpacity.value > 0.6; }
    oilMesh.visible = entry.tiers[0] > 0.01; waxMesh.visible = stickMesh.visible = entry.table > 0.01;
    pools.visible = tiersOn > 0.005 || entry.table > 0.005;
  }
  return { update };
}
