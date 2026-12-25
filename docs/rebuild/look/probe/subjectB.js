// Subject B: a cut block of lipid bilayer with four embedded protein machines (one a rotary ATP synthase);
// protons are pumped upward and pile up above, and return down through the synthase, turning its rotor.
import * as THREE from './vendor/three/three.module.js';
import * as P from './parts.js';
import { rng } from './tex.js';

const X0 = -10, X1 = 10, Z0 = -3.6, Z1 = 3.0, SP = 0.6, HEAD_Y = 1.35;

export function buildB(L, scene) {
  const root = new THREE.Group(); scene.add(root);
  const r = rng(42);
  const holes = [[4.6, 1.7, 1.9], [-4.6, 1.2, 2.3], [-0.6, 1.4, 1.6], [1.9, -1.4, 1.0]]; // x, z, radius
  const free = (x, z) => holes.every(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) > hr);

  // core of the bilayer (hydrophobic), so the cut faces read as solid
  const core = P.mesh(P.rbox(X1 - X0 - 1.6, 1.7, Z1 - Z0 - 1.6, 0.2), L.mat('organic', { color: 0xd9bf86 }), { pos: [-0.75, 0, (Z0 + Z1) / 2 - 0.75] });
  root.add(core);

  // heads: instanced, one draw for both leaflets, per-instance colour jitter
  const headGeo = new THREE.SphereGeometry(0.33, 14, 10);
  const spots = [];
  for (const side of [1, -1]) for (let x = X0 + SP / 2; x < X1; x += SP) for (let z = Z0 + SP / 2; z < Z1; z += SP) {
    const jx = x + (r() - 0.5) * 0.12, jz = z + (r() - 0.5) * 0.12; if (!free(jx, jz)) continue;
    spots.push([jx, side * (HEAD_Y + (r() - 0.5) * 0.08), jz, side]);
  }
  const heads = new THREE.InstancedMesh(headGeo, L.mat('organic', { color: 0xffffff, vc: true }), spots.length);
  const d = new THREE.Object3D(); const c = new THREE.Color();
  spots.forEach(([x, y, z], i) => { d.position.set(x, y, z); d.scale.setScalar(1); d.updateMatrix(); heads.setMatrixAt(i, d.matrix); c.setHex(0xe7b98a).offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.06); heads.setColorAt(i, c); });
  heads.castShadow = true; heads.receiveShadow = true; root.add(heads);

  // tails on the cut faces only (front row and right column): two kinked tubes per lipid, instanced
  const tailGeo = P.mergeGeometries([
    P.tube([[-0.09, -0.05, 0], [-0.1, -0.45, 0.02], [-0.06, -0.8, 0], [-0.12, -1.15, 0.02]], 0.065, { tubular: 14, radial: 6 }),
    P.tube([[0.09, -0.05, 0], [0.1, -0.4, 0], [0.2, -0.65, 0.02], [0.14, -1.1, 0]], 0.065, { tubular: 14, radial: 6 }),
  ]);
  const edge = spots.filter(([x, , z]) => z > Z1 - SP || x > X1 - SP);
  const tails = new THREE.InstancedMesh(tailGeo, L.mat('organic', { color: 0xd9b26a }), edge.length);
  edge.forEach(([x, y, z, side], i) => { d.position.set(x, y - side * 0.2, z + 0.02); d.rotation.set(side > 0 ? 0 : Math.PI, r() * 0.6, 0); d.updateMatrix(); tails.setMatrixAt(i, d.matrix); });
  tails.receiveShadow = true; root.add(tails);

  // ---- ATP synthase at hole 0: c-ring rotor in the membrane, central stalk, F1 head below (matrix side), stator arm
  const syn = new THREE.Group(); syn.position.set(4.6, 0, 1.7); root.add(syn);
  const rotor = new THREE.Group(); syn.add(rotor);
  const cGeo = new THREE.CapsuleGeometry(0.27, 2.0, 6, 14);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const m = P.mesh(cGeo, L.mat('organic', { color: 0x8a6fb0 }), { pos: [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95] }); rotor.add(m); L.outline(m, 0x8a6fb0); }
  const stalk = P.mesh(P.tube([[0, 0.3, 0], [0.05, -1.5, 0.03], [0, -3.0, 0], [0.06, -3.9, 0]], 0.3, { tubular: 24, radial: 12 }), L.mat('organic', { color: 0x5f7fb8 }));
  rotor.add(stalk);
  const head = new THREE.Group(); head.position.y = -4.4; syn.add(head);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const col = i % 2 ? 0xd0623f : 0xe2b062; const m = P.mesh(P.blob([0.95, 1.15, 0.95], { amp: 0.12, seed: 10 + i, detail: 3 }), L.mat('organic', { color: col }), { pos: [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0] }); head.add(m); L.outline(m, col); }
  head.add(P.mesh(P.blob([0.6, 0.45, 0.6], { amp: 0.1, seed: 30, detail: 3 }), L.mat('organic', { color: 0xc98f48 }), { pos: [0, -1.25, 0] }));
  const aSub = P.mesh(P.blob([0.85, 1.25, 0.8], { amp: 0.14, seed: 31, detail: 3 }), L.mat('organic', { color: 0x4f9a8c }), { pos: [1.65, 0, 0.2] });
  syn.add(aSub); L.outline(aSub, 0x4f9a8c);
  syn.add(P.mesh(P.tube([[1.7, -0.8, 0.3], [1.95, -2.2, 0.35], [1.85, -3.8, 0.2], [1.3, -5.3, 0.1], [0.4, -5.75, 0]], 0.17, { tubular: 40, radial: 10 }), L.mat('organic', { color: 0x4f9a8c })));

  // ---- proton pump (complex-I-like L): membrane arm + peripheral arm hanging into the matrix
  const pump = new THREE.Group(); pump.position.set(-4.6, 0.75, 1.2); root.add(pump);
  const arm = P.mesh(P.blob([2.0, 1.75, 1.05], { amp: 0.16, seed: 3 }), L.mat('organic', { color: 0x3f8f9a }), { rot: [0, 0.15, 0] });
  const per = P.mesh(P.blob([0.95, 1.9, 0.95], { amp: 0.18, seed: 4 }), L.mat('organic', { color: 0x61a8a0 }), { pos: [1.3, -2.4, 0.1], rot: [0, 0, 0.35] });
  pump.add(arm, per); L.outline(arm, 0x3f8f9a); L.outline(per, 0x61a8a0);
  // ---- second pump, compact dimer
  const p2 = new THREE.Group(); p2.position.set(-0.6, 0.55, 1.4); root.add(p2);
  const p2a = P.mesh(P.blob([1.0, 2.0, 0.95], { amp: 0.15, seed: 6 }), L.mat('organic', { color: 0xc58b3c }), { pos: [-0.45, 0.15, 0] });
  const p2b = P.mesh(P.blob([0.85, 1.8, 0.9], { amp: 0.15, seed: 7 }), L.mat('organic', { color: 0xb07432 }), { pos: [0.6, 0.05, 0.1] });
  p2.add(p2a, p2b); L.outline(p2a, 0xc58b3c); L.outline(p2b, 0xb07432);
  // ---- channel: barrel of tilted helices round a pore
  const ch = new THREE.Group(); ch.position.set(1.9, 0.2, -1.4); root.add(ch);
  const hGeo = new THREE.CapsuleGeometry(0.22, 2.9, 6, 12);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const m = P.mesh(hGeo, L.mat('organic', { color: 0x6c8fb3 }), { pos: [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] }); ch.add(m); }

  // ---- protons: a crowd piled above (density falls with height), a few below, streams through pumps and synthase
  const N_UP = 300, N_DOWN = 26, N_PUMP = 10, N_SYN = 10, N = N_UP + N_DOWN + N_PUMP + N_SYN;
  const prot = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 12, 8), L.mat('emissive', { color: 0xe0503a, k: 0.35 }), N);
  prot.castShadow = true; root.add(prot);
  const base = [];
  for (let i = 0; i < N_UP; i++) { const h = -Math.log(1 - r() * 0.97) * 0.45; base.push([X0 + 0.6 + r() * (X1 - X0 - 1.2), HEAD_Y + 0.55 + h, Z0 + 0.5 + r() * (Z1 - Z0 - 1), r() * 6.28]); }
  for (let i = 0; i < N_DOWN; i++) base.push([X0 + 1 + r() * (X1 - X0 - 2), -HEAD_Y - 0.8 - r() * 2.5, Z0 + 0.5 + r() * (Z1 - Z0 - 1), r() * 6.28]);
  const pumpPath = [[-4.2, -3.6, 2.0], [-4.3, -1.2, 2.3], [-4.6, 0, 2.45], [-4.4, 1.6, 2.4], [-4.0, 3.2, 2.6]];
  const p2Path = [[-0.2, -3.0, 2.6], [-0.5, -1.0, 2.55], [-0.6, 0.0, 2.6], [-0.5, 1.8, 2.6], [-0.1, 3.2, 2.9]];
  const synPath = [[5.9, 3.0, 2.9], [5.7, 1.6, 2.6], [5.55, 0.2, 2.45], [5.3, -1.2, 2.5], [5.9, -2.8, 3.0]];
  const curves = [pumpPath, p2Path, synPath].map((pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))));
  const state = { running: true, t: 0, rate: 1 };
  function place(t) {
    let k = 0;
    for (const [x, y, z, ph] of base) { d.position.set(x + 0.08 * Math.sin(t * 1.3 + ph), y + 0.08 * Math.sin(t * 1.7 + ph * 2), z + 0.08 * Math.cos(t * 1.1 + ph)); d.rotation.set(0, 0, 0); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    for (let i = 0; i < N_PUMP; i++) { const cv = curves[i % 2]; const u = (t * 0.12 + i / N_PUMP) % 1; d.position.copy(cv.getPointAt(u)); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    for (let i = 0; i < N_SYN; i++) { const u = (t * 0.1 + i / N_SYN) % 1; d.position.copy(curves[2].getPointAt(u)); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    prot.instanceMatrix.needsUpdate = true;
    rotor.rotation.y = -t * 1.4;
  }
  place(0);
  return {
    root, state,
    update(dt) { if (!state.running) return false; state.t += dt; place(state.t); return true; },
    toggle() { state.running = !state.running; },
    labels: [['ATP synthase', (() => { const o = new THREE.Object3D(); o.position.set(4.6, -6.4, 1.7); root.add(o); return o; })()], ['Proton pump', (() => { const o = new THREE.Object3D(); o.position.set(-4.6, 2.9, 1.2); root.add(o); return o; })()]],
    camera: { pos: [13, 6.5, 24], target: [0.3, -1.2, 0], fov: 30 },
  };
}
