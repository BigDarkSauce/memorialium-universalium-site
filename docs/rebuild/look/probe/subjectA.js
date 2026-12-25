// Subject A: battery, knife switch, resistor and lamp on a wooden board, joined by sagging wires; current beads stop when the switch opens.
import * as THREE from './vendor/three/three.module.js';
import * as P from './parts.js';
import * as T from './tex.js';

const port = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
const POST_S = 1.1, POST_H = 1.05 * POST_S;

function battery(L) {
  const g = new THREE.Group();
  const R = 1.6, len = 6.0, cy = 2.3;
  g.add(P.mesh(P.rbox(9.8, 0.6, 3.2, 0.12), L.mat('woodDark'), { pos: [0, 0.3, 0] }));
  for (const x of [-2.2, 2.2]) g.add(P.mesh(P.rbox(0.9, 0.9, 2.8, 0.1), L.mat('wood'), { pos: [x, 1.05, 0] }));
  const label = new THREE.CylinderGeometry(R, R, len, 72, 1, true);
  const body = P.mesh(label, L.mat('label', { id: 'bat', map: T.batteryLabel(L.painted ? 1 : L.plate ? 0.5 : 0) }), { pos: [0, cy, 0], rot: [0, 0, -Math.PI / 2] });
  g.add(body); L.outline(body, 0x1d1c1b);
  // + end: shoulder and nub; - end: flat disc. Lathe axes are y; rotate to x.
  const plus = P.lathe([[0, 0], [R, 0], [R * 0.98, 0.12], [R * 0.62, 0.2], [0.58, 0.22], [0.58, 0.55], [0, 0.58]], { fillet: 0.05 });
  g.add(P.mesh(plus, L.mat('tin'), { pos: [len / 2, cy, 0], rot: [0, 0, -Math.PI / 2] }));
  const minus = P.lathe([[0, 0], [R, 0], [R * 0.99, 0.1], [0, 0.12]], { fillet: 0.05 });
  g.add(P.mesh(minus, L.mat('tin'), { pos: [-len / 2, cy, 0], rot: [0, 0, Math.PI / 2] }));
  // brass end clips and straps to the posts
  for (const s of [-1, 1]) {
    const px = s > 0 ? len / 2 + 0.66 : -(len / 2 + 0.2);
    g.add(P.mesh(P.rbox(0.16, 2.9, 2.0, 0.06), L.mat('brass'), { pos: [px, 1.95, 0] }));
    g.add(P.mesh(P.rbox(Math.abs(4.4 - Math.abs(px)) + 0.3, 0.1, 0.6, 0.04), L.mat('brass'), { pos: [s * (Math.abs(px) + 4.4) / 2, 0.64, 0] }));
    g.add(P.mesh(P.bindingPost(POST_S), L.mat('brass'), { pos: [s * 4.4, 0.6, 0] }));
  }
  const ports = { plus: port(g, 4.4, 0.6 + POST_H, 0), minus: port(g, -4.4, 0.6 + POST_H, 0) };
  return { g, ports, anchor: port(g, 0, cy + R + 0.4, 0) };
}

function knifeSwitch(L) {
  const g = new THREE.Group();
  const base = P.mesh(P.rbox(7.4, 0.7, 2.8, 0.14), L.mat('slate'), { pos: [0, 0.35, 0] });
  g.add(base); L.outline(base, 0x3b4044);
  for (const s of [-1, 1]) {
    g.add(P.mesh(P.bindingPost(POST_S), L.mat('brass'), { pos: [s * 3.05, 0.7, 0] }));
    g.add(P.mesh(P.rbox(1.3, 0.08, 0.5, 0.03), L.mat('brass'), { pos: [s * 2.45, 0.74, 0] }));
  }
  for (const x of [-1.8, 1.9]) for (const z of [-0.2, 0.2]) g.add(P.mesh(P.rbox(0.62, 1.5, 0.14, 0.05), L.mat('brass'), { pos: [x, 1.45, z] }));
  g.add(P.mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 20), L.mat('brass'), { pos: [-1.8, 1.95, 0], rot: [Math.PI / 2, 0, 0] }));
  const pivot = new THREE.Group(); pivot.position.set(-1.8, 1.95, 0); g.add(pivot);
  const blade = P.mesh(P.rbox(4.3, 0.5, 0.22, 0.06), L.mat('copper'), { pos: [2.05, -0.12, 0] });
  pivot.add(blade);
  const handle = P.lathe([[0, 0], [0.16, 0], [0.16, 0.3], [0.24, 0.42], [0.34, 0.75], [0.34, 1.15], [0.24, 1.35], [0, 1.4]], { fillet: 0.08 });
  const hm = P.mesh(handle, L.mat('black'), { pos: [3.95, 0.1, 0] });
  pivot.add(hm); L.outline(hm, 0x1e1e20);
  pivot.add(P.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 20), L.mat('brass'), { pos: [3.95, 0.12, 0] }));
  const ports = { a: port(g, -3.05, 0.7 + POST_H, 0), b: port(g, 3.05, 0.7 + POST_H, 0) };
  return { g, ports, pivot, anchor: port(g, 0, 3.4, 0) };
}

function resistor(L) {
  const g = new THREE.Group();
  g.add(P.mesh(P.rbox(7.0, 0.9, 2.4, 0.14), L.mat('woodDark'), { pos: [0, 0.45, 0] }));
  for (const s of [-1, 1]) g.add(P.mesh(P.bindingPost(POST_S), L.mat('brass'), { pos: [s * 2.7, 0.9, 0] }));
  // dog-bone body sampled uniformly along its length so texture v is linear in length
  const len = 3.6, n = 64, prof = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); const e = Math.min(t, 1 - t);
    const cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 0.07 - e) / 0.07, 2)));
    const bulge = 0.5 + 0.13 * Math.exp(-Math.pow((e - 0.13) / 0.07, 2));
    prof.push([bulge * cap, t * len]);
  }
  const body = P.lathe(prof, { filletAll: false, segments: 48 });
  const cy = 2.6;
  const bm = P.mesh(body, L.mat('label', { id: 'res', map: T.resistorBands(L.painted ? 1 : L.plate ? 0.5 : 0) }), { pos: [-len / 2, cy, 0], rot: [0, 0, -Math.PI / 2] });
  g.add(bm); L.outline(bm, 0x6b5434);
  for (const s of [-1, 1]) {
    const pts = [[s * len / 2, cy, 0], [s * 2.25, cy, 0], [s * 2.62, cy - 0.3, 0], [s * 2.7, cy - 0.8, 0], [s * 2.7, 1.25, 0]];
    g.add(P.mesh(P.tube(pts, 0.065, { tubular: 40, radial: 8 }), L.mat('tin')));
  }
  const ports = { a: port(g, -2.7, 0.9 + POST_H, 0), b: port(g, 2.7, 0.9 + POST_H, 0) };
  return { g, ports, anchor: port(g, 0, cy + 1.2, 0) };
}

function lamp(L) {
  const g = new THREE.Group();
  g.add(P.mesh(P.rbox(5.6, 0.7, 3.4, 0.14), L.mat('woodDark'), { pos: [0, 0.35, 0] }));
  for (const s of [-1, 1]) {
    g.add(P.mesh(P.bindingPost(POST_S), L.mat('brass'), { pos: [s * 2.25, 0.7, 0] }));
    g.add(P.mesh(P.rbox(0.9, 0.08, 0.4, 0.03), L.mat('brass'), { pos: [s * 1.75, 0.74, 0] }));
  }
  const porc = P.lathe([[0, 0], [1.55, 0], [1.55, 0.35], [1.15, 0.6], [1.0, 0.72], [1.0, 1.85], [0.88, 1.95], [0, 1.95]], { fillet: 0.1, segments: 56 });
  const pm = P.mesh(porc, L.mat('porcelain'), { pos: [0, 0.7, 0] }); g.add(pm); L.outline(pm, 0xb8b0a0);
  const thread = []; for (let i = 0; i <= 48; i++) { const y = i / 48; thread.push([0.8 + 0.05 * Math.sin(y * Math.PI * 2 * 5), 2.65 + y * 1.0]); }
  thread.unshift([0.86, 2.62]); thread.push([0.84, 3.68]);
  g.add(P.mesh(P.lathe(thread, { filletAll: false, segments: 48 }), L.mat('brass')));
  const bulbPts = [[0.8, 3.65], [0.82, 4.1], [0.95, 4.5], [1.3, 4.9], [1.75, 5.35]];
  for (let a = -55; a <= 90; a += 7) { const r = (a * Math.PI) / 180; bulbPts.push([Math.max(0.001, 2.05 * Math.cos(r)), 6.2 + 2.05 * Math.sin(r)]); }
  const bulb = P.mesh(P.lathe(bulbPts, { filletAll: false, segments: 56 }), L.mat('glass'), { cast: false, receive: false });
  bulb.renderOrder = 2;
  // stem, supports, coiled filament
  g.add(P.mesh(P.lathe([[0, 3.7], [0.35, 3.7], [0.3, 4.2], [0.12, 4.6], [0.12, 5.0], [0, 5.05]], { fillet: 0.05 }), L.mat('glass'), { cast: false }));
  for (const s of [-1, 1]) g.add(P.mesh(P.tube([[s * 0.08, 4.8, 0], [s * 0.3, 5.4, 0], [s * 0.62, 6.1, 0]], 0.025, { tubular: 16, radial: 6 }), L.mat('tin'), { cast: false }));
  const coil = []; for (let i = 0; i <= 160; i++) { const t = i / 160; const a = t * Math.PI * 2 * 16; coil.push([-0.62 + 1.24 * t, 6.1 + 0.07 * Math.sin(a) - 0.12 * Math.sin(t * Math.PI), 0.07 * Math.cos(a)]); }
  const fil = P.mesh(P.tube(coil, 0.018, { tubular: 320, radial: 5 }), L.mat('filament'), { cast: false });
  g.add(fil, bulb);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.radial(0, 1, 128), color: 0xffc36b, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.position.set(0, 6.05, 0); glow.scale.setScalar(3.4); glow.renderOrder = 3; g.add(glow);
  const light = new THREE.PointLight(0xffb45e, 0, 0, 2); light.position.set(0, 6.0, 0); g.add(light);
  const ports = { a: port(g, -2.25, 0.7 + POST_H, 0), b: port(g, 2.25, 0.7 + POST_H, 0) };
  return { g, ports, fil, glow, light, anchor: port(g, 0, 8.6, 0) };
}

export function buildA(L, scene) {
  const root = new THREE.Group(); scene.add(root);
  const board = P.mesh(P.rbox(28, 1.2, 17, 0.35, 4), L.mat('wood'), { pos: [0, -0.6, 0] });
  root.add(board); L.outline(board, 0x8a5a30);
  const bat = battery(L); bat.g.position.set(-6.8, 0, -4.0); bat.g.rotation.y = Math.PI; // + end on the left
  const sw = knifeSwitch(L); sw.g.position.set(-6.8, 0, 4.2);
  const res = resistor(L); res.g.position.set(6.8, 0, -4.0);
  const lp = lamp(L); lp.g.position.set(6.8, 0, 4.2);
  root.add(bat.g, sw.g, res.g, lp.g);
  root.updateMatrixWorld(true);
  const W = (o) => o.getWorldPosition(new THREE.Vector3()).toArray();
  const wires = [
    [W(bat.ports.plus), W(sw.ports.a), 0xb8322a, [-1.4, 0, 0]],
    [W(sw.ports.b), W(lp.ports.a), 0xb8322a, [0, 0, 1.6]],
    [W(lp.ports.b), W(res.ports.b), 0x222326, [1.5, 0, 0]],
    [W(res.ports.a), W(bat.ports.minus), 0x222326, [0, 0, -1.6]],
  ];
  const curves = [];
  for (const [a, b, col, bulge] of wires) {
    const geo = P.tube(P.sagWire(a, b, 0, { lift: 0.7, rest: 0.22, bulge }), 0.21, { tubular: 120, radial: 12 });
    const m = P.mesh(geo, L.mat('plastic', { color: col, rough: 0.34 })); root.add(m); L.outline(m, col);
    curves.push(geo.userData.curve);
    for (const p of [a, b]) root.add(P.mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 14), L.mat('copper'), { pos: [p[0], p[1] + 0.05, p[2]] }));
  }
  // current beads, one instanced draw: spaced along the four wires in the direction of conventional current
  const lens = curves.map((c) => c.getLength()); const total = lens.reduce((a, b) => a + b, 0);
  const COUNT = Math.round(total / 0.95);
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 8), L.mat('emissive', { color: 0xffd36a, k: 0.9 }), COUNT);
  beads.castShadow = false; root.add(beads);
  const dummy = new THREE.Object3D();
  function placeBeads(phase) {
    for (let i = 0; i < COUNT; i++) {
      let s = (((i / COUNT) * total + phase) % total + total) % total; if (!Number.isFinite(s)) s = 0; let k = 0; while (k < 3 && s > lens[k]) { s -= lens[k]; k++; }
      const p = curves[k].getPointAt(Math.max(0, Math.min(1, s / lens[k]))); dummy.position.set(p.x, p.y + 0.26, p.z); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
  }
  // contact blobs (plate look) under each assembly
  if (L.plate) for (const [x, z, w, d] of [[-6.8, -4, 9.5, 4.2], [-6.8, 4.2, 8.4, 3.8], [6.8, -4, 8, 3.4], [6.8, 4.2, 6.6, 4.4]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, d), L.mat('blob')); b.rotation.x = -Math.PI / 2; b.position.set(x, 0.012, z); root.add(b);
  }
  const state = { closed: true, current: 1, angle: 0, phase: 0 };
  placeBeads(0);
  function apply() {
    sw.pivot.rotation.z = state.angle;
    lp.fil.material.emissiveIntensity = 3.2 * state.current;
    lp.glow.material.opacity = 0.6 * state.current;
    lp.light.intensity = 9 * state.current;
    beads.visible = true;
  }
  function update(dt) {
    const targetA = state.closed ? 0 : 0.95; const targetI = state.closed ? 1 : 0;
    state.angle += (targetA - state.angle) * Math.min(1, dt * 7);
    // current stops when the blade leaves the jaw (physics), the eye sees it ease over ~0.3 s
    const conducting = state.closed && state.angle < 0.05;
    state.current += ((conducting ? targetI : 0) - state.current) * Math.min(1, dt * 9);
    state.phase += dt * 1.8 * state.current; placeBeads(state.phase); apply();
    return Math.abs(targetA - state.angle) > 1e-3 || state.current > 1e-3 && state.current < 0.999 || state.current > 0.5; // still moving?
  }
  apply();
  return {
    root, update, state,
    toggle() { state.closed = !state.closed; },
    labels: [['Battery', bat.anchor], ['Switch', sw.anchor], ['Resistor', res.anchor], ['Lamp', lp.anchor]],
    camera: { pos: [17, 21, 27], target: [0, 1.6, 0.6], fov: 30 },
  };
}
