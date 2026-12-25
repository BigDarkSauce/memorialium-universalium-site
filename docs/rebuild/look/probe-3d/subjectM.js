// Membrane machines from real coordinates (nm, y = membrane normal).
//   S: spinach chloroplast ATP synthase (PDB 6FKF) in a thylakoid bilayer; lumen above, stroma below.
//   K: KcsA potassium channel (PDB 1BL8, closed gate) in a bilayer, front subunit removed to open the pore.
// Bodies carry ids and a beat; setBeat(n) shows only what has been introduced, in every pose.
import * as THREE from './vendor/three/three.module.js';
import { cartoonGeometry, surfaceGeometry, liftKit, bilayer, liftCamera } from './struct.js';
import { rng } from './tex.js';

const part = async (name) => (await fetch(`./parts/${name}.json`)).json();
const anchor = (root, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); root.add(o); return o; };

function body(kit, root, groups, color, { ghostOpt, line = true, beat, id, parent = root, coil = true, opaque = false } = {}) {
  const g = new THREE.Group(); g.userData = { id, beat }; parent.add(g);
  const colors = Array.isArray(color) ? color : [color];
  if (opaque) { const shell = new THREE.Mesh(surfaceGeometry(groups), kit.hide(colors[0])); shell.castShadow = true; shell.receiveShadow = true; g.add(shell); kit.line(shell, colors[0], 1.4); kit.cap(shell, colors[0]); return g; }
  colors.forEach((c, k) => {
    const sel = groups.filter((_, i) => i % colors.length === k); if (!sel.length) return;
    const m = new THREE.Mesh(cartoonGeometry(sel, { coil }), kit.solid(c)); m.castShadow = true; m.receiveShadow = true; m.renderOrder = 1; g.add(m);
  });
  const shell = new THREE.Mesh(surfaceGeometry(groups), kit.ghost(colors[0], ghostOpt)); shell.renderOrder = 2; g.add(shell);
  if (line) kit.line(shell, colors[0], 1.4);
  kit.cap(shell, colors[0]);
  g.userData.shell = shell;
  return g;
}

// ------------------------------------------------------------------------------------------------ ATP synthase
export async function buildS(L, scene, q) {
  const P = await part('atpsyn');
  const root = new THREE.Group(); scene.add(root);
  const kit = liftKit(L, scene);
  const G = (re) => P.groups.filter((g) => re.test(g.id));
  const bodies = [];
  const X0 = -11, X1 = 11, Z0 = -6.4, Z1 = 0.5;
  const beatOf = { c: 2, a: 3, stalk: 4, head: 5, peripheral: 6 };
  const ex = (re, beat) => G(re).map((g) => ({ beat, slab: g.slab }));
  const mem = bilayer(kit, root, { x0: X0, x1: X1, z0: Z0, z1: Z1, excluders: [...ex(/^c\./, 2), ...ex(/^a$/, 3), ...ex(/^(gamma|epsilon)$/, 4), ...ex(/^b$/, 6)] });

  const rotor = new THREE.Group(); root.add(rotor);
  bodies.push(body(kit, root, G(/^c\./), [0x8c6fc0, 0x6f58a6], { beat: 2, id: 'c-ring', parent: rotor, ghostOpt: { lifted: 0.1 } }));
  bodies.push(body(kit, root, G(/^a$/), 0x2f8f86, { beat: 3, id: 'subunit-a' }));
  bodies.push(body(kit, root, G(/^(gamma|epsilon)$/), [0x4f78c4, 0x7aa2dc], { beat: 4, id: 'central-stalk', parent: rotor }));
  // catalytic head: opaque true-shape envelopes at this scale; the subunit nearest the viewer is left out so the stalk inside shows
  const headGroups = [...G(/^alpha/), ...G(/^beta/)]; const zOf = (g) => { let s = 0; for (let i = 2; i < g.surf.v.length; i += 3) s += g.surf.v[i]; return s / (g.surf.v.length / 3); };
  const frontHead = q.get('cut') === '0' ? null : headGroups.reduce((a, b) => (zOf(a) > zOf(b) ? a : b));
  bodies.push(body(kit, root, G(/^alpha/).filter((g) => g !== frontHead), 0xe0a94a, { beat: 5, id: 'alpha3', opaque: true }));
  bodies.push(body(kit, root, G(/^beta/).filter((g) => g !== frontHead), 0xd2603c, { beat: 5, id: 'beta3', opaque: true }));
  bodies.push(body(kit, root, G(/^(b|delta)$/), [0x7d9a5a, 0xa7b86a], { beat: 6, id: 'peripheral-stalk' }));

  // half channels in subunit a: lumen -> Glu site just ahead of the Arg; Glu site just behind it -> stroma.
  // Site height and ring radius are measured (Glu61 C-alpha); the path through subunit a is schematic.
  const TH = 0.3, rr = P.ringR + 0.15, gy = P.gluY, HY = mem.HEAD_Y;
  const site = (a) => new THREE.Vector3(Math.cos(a) * rr, gy, Math.sin(a) * rr);
  const inPath = new THREE.CatmullRomCurve3([new THREE.Vector3(rr + 1.2, HY + 0.9, 1.5), new THREE.Vector3(rr + 0.95, HY - 0.5, 1.25), new THREE.Vector3(rr + 0.5, gy + 0.55, 0.95), site(TH)]);
  const outPath = new THREE.CatmullRomCurve3([site(-TH), new THREE.Vector3(rr + 0.45, gy - 0.6, -0.95), new THREE.Vector3(rr + 0.85, -HY + 0.5, -1.2), new THREE.Vector3(rr + 1.1, -HY - 0.9, -1.45)]);
  const chan = new THREE.Group(); chan.userData = { id: 'half-channels', beat: 3 }; root.add(chan); bodies.push(chan);
  for (const cv of [inPath, outPath]) { const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.2, 10, false), kit.ghost(0x2aa3ee, { flat: 1, lifted: 0.7, xray: true })); m.renderOrder = 6; chan.add(m); }

  // protons: crowd in the lumen (above), few in the stroma, beads through the two half channels, bound on Glu sites
  const r = rng(7); const N_UP = 230, N_DN = 16, N_IN = 5, N_OUT = 5, N_SITE = P.glu.length, N = N_UP + N_DN + N_IN + N_OUT + N_SITE;
  const prot = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 5), kit.solid(0xe2452f, { rough: 0.45, flatK: 1, clip: false }), N);
  prot.userData = { id: 'protons', beat: 7 }; prot.castShadow = true; prot.frustumCulled = false; root.add(prot); bodies.push(prot); kit.line(prot, 0xe2452f, 1.0, false);
  const free = [];
  for (let i = 0; i < N_UP; i++) free.push([X0 + 0.5 + r() * (X1 - X0 - 1), HY + 0.75 - Math.log(1 - r() * 0.96) * 0.55, Z0 + 0.4 + r() * (Z1 - Z0 - 0.6), r() * 6.28]);
  for (let i = 0; i < N_DN; i++) free.push([X0 + 0.5 + r() * (X1 - X0 - 1), -HY - 0.8 - r() * 2.2, Z0 + 0.4 + r() * (Z1 - Z0 - 0.6), r() * 6.28]);
  const gluA = P.glu.map((g) => Math.atan2(g[2], g[0]));
  const d = new THREE.Object3D(); const state = { running: true, t: 0 }; const W = 0.5; // rad/s of sim time
  function place(t) {
    let k = 0;
    for (const [x, y, z, ph] of free) { d.position.set(x + 0.1 * Math.sin(t * 1.3 + ph), y + 0.1 * Math.sin(t * 1.7 + ph * 2), z + 0.08 * Math.cos(t * 1.1 + ph)); d.scale.setScalar(1); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    const step = (Math.PI * 2) / N_SITE, phase = ((t * W) / step) % 1; // one proton per ring step
    for (let i = 0; i < N_IN; i++) { d.position.copy(inPath.getPointAt(Math.min(1, (i + phase) / N_IN))); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    for (let i = 0; i < N_OUT; i++) { d.position.copy(outPath.getPointAt(Math.min(1, (i + phase) / N_OUT))); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix); }
    for (let i = 0; i < N_SITE; i++) {
      const a = ((gluA[i] + t * W) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const bound = a > TH && a < Math.PI * 2 - TH;
      d.position.set(Math.cos(a) * rr, gy, Math.sin(a) * rr); d.scale.setScalar(bound ? 1 : 0); d.updateMatrix(); prot.setMatrixAt(k++, d.matrix);
    }
    d.scale.setScalar(1); prot.instanceMatrix.needsUpdate = true;
    rotor.rotation.y = -t * W;
  }
  place(0);
  const membraneBody = new THREE.Group(); membraneBody.userData = { id: 'thylakoid-membrane', beat: 1 }; root.add(membraneBody); membraneBody.add(mem.heads, mem.tails); bodies.unshift(membraneBody);
  function setBeat(n) { for (const b of bodies) b.visible = n >= b.userData.beat; mem.setBeat(n); }
  const camOpt = { target: [0.4, -6.5, 0], height: 26.5, objDir: [0.36, 0.2, 1], fov: 28 };
  return {
    root, state, bodies, lastBeat: 7, fog: [70, 140, 0xdfe5e2],
    update(dt) { if (!state.running) return false; state.t += dt; place(state.t); return true; },
    toggle() { state.running = !state.running; },
    setBeat, setLift: kit.setLift, camera(cam, lift) { liftCamera(cam, lift, camOpt); },
    labels: [['Lumen', anchor(root, -9, 3.9, 0.5), 1], ['Stroma', anchor(root, -9, -3.2, 0.5), 1], ['c-ring (rotor)', anchor(root, -2.9, 1.2, 0.5), 2], ['Subunit a', anchor(root, 5.4, 1.6, 0.5), 3],
      ['Central stalk', anchor(root, -1.6, -5.0, 0.5), 4], ['Catalytic head', anchor(root, -5.6, -11.5, 0.5), 5], ['Peripheral stalk', anchor(root, 5.6, -8.5, 0.5), 6], ['Protons', anchor(root, 4.5, 5.3, 0.5), 7]],
  };
}

// ------------------------------------------------------------------------------------------------ KcsA channel
export async function buildK(L, scene, q) {
  const P = await part('kcsa');
  const root = new THREE.Group(); scene.add(root);
  const kit = liftKit(L, scene);
  const cut = q.get('cut') !== '0';
  const cz = (g) => { let s = 0; for (let i = 2; i < g.surf.v.length; i += 3) s += g.surf.v[i]; return s / (g.surf.v.length / 3); };
  const cx = (g) => { let s = 0; for (let i = 0; i < g.surf.v.length; i += 3) s += g.surf.v[i]; return Math.abs(s / (g.surf.v.length / 3)); };
  const byZ = [...P.groups].sort((a, b) => cz(a) - cz(b)); const back = byZ[0], front = byZ[3], sides = [byZ[1], byZ[2]];
  const bodies = [];
  const mem = bilayer(kit, root, { x0: -7.2, x1: 7.2, z0: -5.0, z1: 0.35, seed: 5, excluders: [...sides.map((g) => ({ beat: 2, slab: g.slab })), { beat: 3, slab: back.slab }, ...(cut ? [] : [{ beat: 3, slab: front.slab }])] });
  const membraneBody = new THREE.Group(); membraneBody.userData = { id: 'membrane', beat: 1 }; root.add(membraneBody); membraneBody.add(mem.heads, mem.tails); bodies.push(membraneBody);
  bodies.push(body(kit, root, sides, [0x3d8fa8, 0x3d8fa8], { beat: 2, id: 'subunits-side', ghostOpt: { flat: 1, lifted: 0.07 } }));
  bodies.push(body(kit, root, [back], 0x2c6f8f, { beat: 3, id: 'subunit-back', ghostOpt: { flat: 1, lifted: 0.07 } }));
  if (!cut) bodies.push(body(kit, root, [front], 0x5aa7bd, { beat: 3, id: 'subunit-front', ghostOpt: { flat: 0.5, lifted: 0.14 } }));
  // pore lumen: lathe of the measured radius profile (water-accessible volume on the axis)
  const prof = []; for (let i = 0; i < P.pore.length; i += 2) if (P.pore[i] > P.extent[0] + 0.25 && P.pore[i] < P.extent[1] - 0.35) prof.push(new THREE.Vector2(P.pore[i + 1], P.pore[i]));
  const lumen = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), kit.ghost(0x2aa3ee, { flat: 0.5, lifted: 0.5, clip: false })); lumen.renderOrder = 4; lumen.userData = { id: 'pore', beat: 4 }; root.add(lumen); bodies.push(lumen); kit.line(lumen, 0x58b7e8, 1.2, false);
  // selectivity filter: backbone carbonyl oxygens of the three visible subunits, and the ions and water seen in the crystal
  const ox = []; P.groups.forEach((g, n) => { if (cut && g === front) return; const a = P.filterO[n]; for (let i = 0; i < a.length; i += 3) ox.push([a[i], a[i + 1], a[i + 2]]); });
  const dm = new THREE.Object3D();
  const inst = (pts, radius, color, id, beat, o = {}) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 14, 10), kit.solid(color, { ...o, clip: false }), pts.length); pts.forEach((p, i) => { dm.position.set(...p); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); }); m.userData = { id, beat }; m.castShadow = true; root.add(m); bodies.push(m); kit.line(m, color, 1.0, false); return m; };
  inst(ox, 0.1, 0xd8453a, 'filter-oxygens', 5, { rough: 0.4 });
  const ions = inst(P.ions, 0.133, 0x8d5bd0, 'potassium', 5, { rough: 0.3, flatK: 1 });
  inst(P.water, 0.12, 0x7cc4ee, 'cavity-water', 5);
  const state = { running: true, t: 0 };
  function setBeat(n) { for (const b of bodies) b.visible = n >= b.userData.beat; mem.setBeat(n); }
  const camOpt = { target: [0, -0.35, 0], height: 9.6, objDir: [0.3, 0.26, 1], fov: 28 };
  return {
    root, state, bodies, lastBeat: 5, fog: [40, 90, 0xdfe5e2],
    update(dt) { if (!state.running) return false; state.t += dt; P.ions.forEach((p, i) => { dm.position.set(p[0], p[1] + 0.03 * Math.sin(state.t * 3 + i * 2), p[2]); dm.updateMatrix(); ions.setMatrixAt(i, dm.matrix); }); ions.instanceMatrix.needsUpdate = true; return true; },
    toggle() { state.running = !state.running; },
    setBeat, setLift: kit.setLift, camera(cam, lift) { liftCamera(cam, lift, camOpt); },
    labels: [['Outside', anchor(root, -5.6, 3.1, 0.4), 1], ['Inside', anchor(root, -5.6, -2.9, 0.4), 1], ['Subunit', anchor(root, -2.6, 0.2, 0.4), 2], ['Cavity', anchor(root, 0.5, -0.25, 0.4), 4],
      ['Gate (closed)', anchor(root, 0.3, -1.7, 0.4), 4], ['Selectivity filter', anchor(root, 0.35, 1.05, 0.4), 5], ['K+', anchor(root, 0, 1.6, 0.4), 5]],
  };
}
