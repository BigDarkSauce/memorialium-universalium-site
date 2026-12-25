// Case C: a four-stroke cylinder in permanent mid-plane section, exact kinematics (units: cm).
//   slider-crank: pin height y = r cos(th) + sqrt(l^2 - r^2 sin^2(th)), th from firing top dead centre, 0..720 deg per cycle
//   valves: knife-edge followers on cams turning at half crank speed; the lift IS the cam profile at the contact angle
// By drawing convention the block, head, liner and piston are sectioned; shafts, rod, pins and valves are not.
import * as THREE from './vendor/three/three.module.js';
import { mergeGeometries } from './vendor/three/addons/BufferGeometryUtils.js';
import { liftKit, liftCamera } from './struct.js';

const R = 4.3, ROD = 14.3, BORE = 4.3, Y0 = 22.3, YC = 23.6, YT = 28.3, X = 6.5, DEPTH = 5.3;
const LMAX = 0.9, RB = 1.2, W = Math.PI / 3; // cam: base radius, half-width 60 cam degrees
const VX = 2.1, STEM = 7.2, TAPPET_TOP = YC - 0.25 + STEM + 0.3, CAM_Y = TAPPET_TOP + RB;
const rad = (d) => (d * Math.PI) / 180;
const OPEN = { intake: [350, 590], exhaust: [130, 370] }; // crank degrees

const camR = (alpha) => { let a = Math.atan2(Math.sin(alpha + Math.PI / 2), Math.cos(alpha + Math.PI / 2)); return Math.abs(a) < W ? RB + LMAX * Math.sin((Math.PI * (a + W)) / (2 * W)) ** 2 : RB; }; // lobe peak at -90 deg in the cam frame
export const pinY = (th) => R * Math.cos(th) + Math.sqrt(ROD * ROD - (R * Math.sin(th)) ** 2);
/** cam rotation (rad) for a crank angle, and the lift that the profile gives at the follower */
export function cam(kind, thDeg) { const [a, b] = OPEN[kind]; const phi = rad((((thDeg % 720) + 720) % 720) / 2), phic = rad((a + b) / 4); const rot = -(phi - phic); return { rot, lift: camR(-Math.PI / 2 - rot) - RB }; }

const extrude = (shape, depth, bevel = 0.1) => { const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 28 }); g.translate(0, 0, -(depth - 2 * bevel) / 2); return g; };
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), seg);
const zCyl = (r, len, seg = 28) => { const g = new THREE.CylinderGeometry(r, r, len, seg); g.rotateX(Math.PI / 2); return g; };

export async function buildE(L, scene, q) {
  const root = new THREE.Group(); scene.add(root);
  const kit = liftKit(L, scene);
  const bodies = [];
  const add = (id, beat, ...objs) => { const g = new THREE.Group(); g.userData = { id, beat }; objs.forEach((o) => g.add(o)); root.add(g); bodies.push(g); return g; };
  const cut = (geo, color, o) => { const m = new THREE.Mesh(geo, kit.solid(color, o)); m.material.side = THREE.DoubleSide; m.castShadow = true; m.receiveShadow = true; kit.line(m, color, 1.3); kit.cap(m, color); return m; };
  const whole = (geo, color, o) => { const m = new THREE.Mesh(geo, kit.solid(color, { ...o, clip: false })); m.castShadow = true; m.receiveShadow = true; kit.line(m, color, 1.2, false); return m; };

  // ---- fixed structure (sectioned)
  const yi = Math.sqrt(7.6 * 7.6 - BORE * BORE);
  const caseShape = new THREE.Shape(); caseShape.moveTo(-9, -9); caseShape.lineTo(9, -9); caseShape.lineTo(9, 8); caseShape.lineTo(BORE, 8); caseShape.lineTo(BORE, yi);
  caseShape.absarc(0, 0, 7.6, Math.atan2(yi, BORE), Math.atan2(yi, -BORE) - Math.PI * 2, true); caseShape.lineTo(-BORE, 8); caseShape.lineTo(-9, 8); caseShape.closePath();
  const headGeo = mergeGeometries([
    extrude(poly([[-X, Y0], [-BORE, Y0], [-BORE, YC], [-3.2, YC], [-5.0, 25.0], [-X, 25.0]]), DEPTH * 2),
    extrude(poly([[X, Y0], [X, 25.0], [5.0, 25.0], [3.2, YC], [BORE, YC], [BORE, Y0]]), DEPTH * 2),
    extrude(poly([[-X, 27], [-4.4, 27], [-1.0, YC], [1.0, YC], [4.4, 27], [X, 27], [X, YT], [-X, YT]]), DEPTH * 2),
  ]);
  add('block', 1, cut(extrude(caseShape, DEPTH * 2), 0x9aa3ab, { metal: 0.55, rough: 0.5 }), cut(lathe([[BORE, 8], [5.3, 8], [5.3, Y0], [BORE, Y0], [BORE, 8]]), 0x6f777f, { metal: 0.7, rough: 0.45 }), cut(headGeo, 0xaab2b8, { metal: 0.55, rough: 0.5 }));

  // ---- crankshaft: pin at radius R, two webs with counterweights, main journals (not sectioned; the front web lies ahead of the cut)
  const web = new THREE.Shape(); web.absarc(0, 0, 6.8, rad(200), rad(340), false); web.lineTo(2.6, R); web.absarc(0, R, 2.6, 0, Math.PI, false); web.closePath();
  const webGeo = extrude(web, 1.2);
  const crank = new THREE.Group();
  const steel = 0x5d6670;
  const pinMesh = whole(zCyl(1.9, 2.6).translate(0, R, 0), 0x8f98a2, { metal: 0.85, rough: 0.3 });
  const backWeb = whole(webGeo.clone().translate(0, 0, -1.85), steel, { metal: 0.8, rough: 0.4 }), frontWeb = new THREE.Mesh(webGeo.clone().translate(0, 0, 1.85), kit.solid(steel, { metal: 0.8, rough: 0.4 }));
  const journal = whole(zCyl(2.2, 3.0).translate(0, 0, -3.9), 0x8f98a2, { metal: 0.85, rough: 0.3 }), journalF = new THREE.Mesh(zCyl(2.2, 3.0).translate(0, 0, 3.9), kit.solid(0x8f98a2, { metal: 0.85, rough: 0.3 }));
  crank.add(pinMesh, backWeb, frontWeb, journal, journalF); add('crankshaft', 2, crank);

  // ---- connecting rod
  const rodS = new THREE.Shape(); const t1 = Math.acos(1.0 / 2.6);
  rodS.absarc(0, 0, 2.6, t1, Math.PI - t1, true); rodS.lineTo(-0.75, ROD - 1.3); rodS.absarc(0, ROD, 1.5, Math.atan2(-1.3, -0.75), Math.atan2(-1.3, 0.75), true); rodS.closePath();
  const h1 = new THREE.Path(); h1.absarc(0, 0, 1.9, 0, Math.PI * 2, true); const h2 = new THREE.Path(); h2.absarc(0, ROD, 0.95, 0, Math.PI * 2, true); rodS.holes.push(h1, h2);
  const rod = whole(extrude(rodS, 2.0, 0.15), 0x7d8791, { metal: 0.75, rough: 0.4 }); add('connecting-rod', 3, rod);

  // ---- piston (sectioned) and wrist pin
  const piston = cut(lathe([[0, 3.5], [4.24, 3.5], [4.24, -3.0], [3.7, -3.0], [3.7, 2.6], [0, 2.6]]), 0xcfd3d6, { metal: 0.6, rough: 0.35 });
  const rings = whole(mergeGeometries([2.9, 2.3, 1.7].map((y) => { const g = new THREE.TorusGeometry(4.24, 0.09, 6, 40); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; })), 0x3a3f44, { metal: 0.8, rough: 0.4 });
  rings.material.clippingPlanes = piston.material.clippingPlanes;
  const wrist = whole(zCyl(0.95, 7.0), 0x8f98a2, { metal: 0.85, rough: 0.3 });
  const pistonG = add('piston', 4, piston, rings, wrist);

  // ---- valves, springs, cams
  const valveGeo = lathe([[0, 0], [1.15, 0], [1.15, 0.15], [0.45, 0.75], [0.33, 1.2], [0.33, STEM], [0, STEM]], 28);
  const tapGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.3, 24).translate(0, STEM + 0.15, 0);
  const springPts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; springPts.push(new THREE.Vector3(0.62 * Math.cos(u * Math.PI * 12), u, 0.62 * Math.sin(u * Math.PI * 12))); }
  const springGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 160, 0.09, 5, false);
  const camShape = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2, r = camR(a); if (i) camShape.lineTo(r * Math.cos(a), r * Math.sin(a)); else camShape.moveTo(r * Math.cos(a), r * Math.sin(a)); }
  const camGeo = mergeGeometries([extrude(camShape, 2.0, 0.08), zCyl(0.6, 9.0).toNonIndexed()].map((g) => { const n = g.index ? g.toNonIndexed() : g; return n; }));
  const valves = {};
  for (const [kind, x, color] of [['intake', -VX, 0x3f78c8], ['exhaust', VX, 0xc8573a]]) {
    const v = new THREE.Group(); v.position.x = x; v.add(whole(valveGeo, color, { metal: 0.7, rough: 0.35 }), whole(tapGeo, 0x8f98a2, { metal: 0.85, rough: 0.3 }));
    const spring = whole(springGeo, 0x5d6670, { metal: 0.8, rough: 0.4 }); spring.position.set(x, YT, 0);
    const lobe = whole(camGeo, color, { metal: 0.6, rough: 0.4 }); lobe.position.set(x, CAM_Y, 0);
    valves[kind] = { v, spring, lobe };
  }
  add('valves', 5, valves.intake.v, valves.exhaust.v, valves.intake.spring, valves.exhaust.spring);
  add('camshafts', 6, valves.intake.lobe, valves.exhaust.lobe);
  // ---- spark plug and the charge above the piston
  const plug = whole(lathe([[0, -0.35], [0.12, -0.35], [0.12, 0], [0.5, 0], [0.5, 4.2], [0.8, 4.2], [0.8, 5.6], [0.42, 5.8], [0.42, 7.4], [0, 7.4]], 20), 0xe9e4d8, { rough: 0.35 }); plug.position.set(0, YC, 0);
  const gasMat = kit.ghost(0x7fb6e8, { flat: 0.55, lifted: 0.42 });
  const gas = new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.03, BORE - 0.03, 1, 40).translate(0, 0.5, 0), gasMat); gas.renderOrder = 5;
  add('charge', 7, plug, gas);

  const state = { running: true, th: Number(q.get('angle') ?? 60) };
  const STROKE = [[0xf0a03c, 'power'], [0x8d8f92, 'exhaust'], [0x8cc3ee, 'intake'], [0x3f86d2, 'compression']];
  function pose(thDeg) {
    const th = rad(thDeg), yp = pinY(th), cx = R * Math.sin(th), cy = R * Math.cos(th);
    crank.rotation.z = -th;
    rod.position.set(cx, cy, 0); rod.rotation.z = Math.atan2(cx, yp - cy);
    pistonG.position.y = yp;
    for (const kind of ['intake', 'exhaust']) {
      const { rot, lift } = cam(kind, thDeg), o = valves[kind];
      o.lobe.rotation.z = rot; o.v.position.y = YC - 0.25 - lift; o.spring.scale.y = YC - 0.25 + STEM - lift - YT;
    }
    const top = yp + 3.5; gas.position.y = top; gas.scale.y = Math.max(0.02, YC - top);
    const s = STROKE[Math.floor((((thDeg % 720) + 720) % 720) / 180)]; gasMat.color.set(s[0]); gasMat.emissive.set(s[0]);
    state.stroke = s[1]; state.pin = yp; state.lift = { intake: cam('intake', thDeg).lift, exhaust: cam('exhaust', thDeg).lift };
  }
  pose(state.th);
  const camOpt = { target: [0, 12.2, 0], height: 47, objDir: [0.55, 0.28, 1], fov: 28 };
  function setBeat(n) { for (const b of bodies) b.visible = n >= b.userData.beat; }
  const anchor = (x, y) => { const o = new THREE.Object3D(); o.position.set(x, y, 1); root.add(o); return o; };
  return {
    root, state, bodies, lastBeat: 7, kin: { pinY, cam },
    shadow: { pos: [-22, 48, 34], target: [0, 10, 0], half: 30, far: 130 },
    update(dt) { if (!state.running) return false; state.th += dt * 120; pose(state.th); return true; },
    toggle() { state.running = !state.running; },
    setBeat, setLift(l) { kit.setLift(l, true); frontWeb.visible = false; journalF.visible = false; },
    camera(cam3, lift) { liftCamera(cam3, lift, camOpt); },
    labels: [['Cylinder head', anchor(-8.6, 27), 1], ['Crankshaft', anchor(-6.5, -3), 2], ['Connecting rod', anchor(3.6, 9), 3], ['Piston', anchor(-5.6, 18), 4],
      ['Intake valve', anchor(-5.2, 30.6), 5], ['Exhaust valve', anchor(5.2, 30.6), 5], ['Cams, half speed', anchor(0, 34.6), 6], ['Spark plug', anchor(0, 31.6), 7]],
  };
}
