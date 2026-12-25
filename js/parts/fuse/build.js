/**
 * Glass cartridge fuse: a glass tube with brass end caps held in two spring clips, a thin wire link inside.
 * set({ open: true }) shows the link melted through: two stubs with a gap and a dark smudge on the glass.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, tube, bindingPost, mesh } from '../_prim/index.js';
import { POST_S } from './ports.js';

const LEN = 3.4;
const CY = 2.2;
const TUBE_R = 0.42;
const CAP_LEN = 0.55;

export function build(ctx) {
  const group = new THREE.Group();
  const { mat } = ctx;
  group.add(mesh(rbox(7.0, 0.9, 2.4, 0.14), mat('woodDark'), { pos: [0, 0.45, 0] }));
  for (const s of [-1, 1]) {
    group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * 2.7, 0.9, 0] }));
    // a spring clip: two upright leaves either side of the cap
    for (const z of [-0.36, 0.36]) group.add(mesh(rbox(0.5, 1.5, 0.08, 0.03), mat('brass'), { pos: [s * 1.55, 1.6, z] }));
    group.add(mesh(rbox(1.2, 0.08, 0.45, 0.03), mat('brass'), { pos: [s * 2.05, 0.94, 0] }));
  }
  const glass = mesh(lathe([[0, 0], [TUBE_R, 0], [TUBE_R, LEN - 2 * CAP_LEN], [0, LEN - 2 * CAP_LEN]], { filletAll: false, segments: 36 }), mat('glass'), { cast: false, receive: false, pos: [-(LEN / 2 - CAP_LEN), CY, 0], rot: [0, 0, -Math.PI / 2] });
  glass.renderOrder = 2;
  group.add(glass);
  for (const s of [-1, 1]) {
    const cap = mesh(lathe([[0, 0], [TUBE_R + 0.06, 0], [TUBE_R + 0.06, CAP_LEN], [0, CAP_LEN]], { fillet: 0.04, segments: 36 }), mat('brass'), { pos: [s * (LEN / 2) - (s > 0 ? CAP_LEN : 0), CY, 0], rot: [0, 0, -Math.PI / 2] });
    group.add(cap);
  }
  const inner = LEN / 2 - CAP_LEN;
  const whole = mesh(tube([[-inner, CY, 0], [inner, CY, 0]], 0.035, { tubular: 8, radial: 6 }), mat('tin'), { cast: false });
  const stubs = [-1, 1].map((s) => mesh(tube([[s * inner, CY, 0], [s * 0.3, CY - 0.05, 0]], 0.035, { tubular: 6, radial: 6 }), mat('tin'), { cast: false }));
  const smudge = mesh(lathe([[0, 0], [TUBE_R + 0.01, 0], [TUBE_R + 0.01, 0.7], [0, 0.7]], { filletAll: false, segments: 24 }), mat('rubber'), { cast: false, pos: [-0.35, CY, 0], rot: [0, 0, -Math.PI / 2] });
  smudge.material = smudge.material.clone();
  smudge.material.transparent = true;
  smudge.material.opacity = 0.35;
  group.add(whole, ...stubs, smudge);

  const show = (open) => { whole.visible = !open; for (const m of stubs) m.visible = open; smudge.visible = open; };
  show(false);
  return {
    group,
    anchor: [0, CY + 1.4, 0],
    set(params) { if (typeof params.open === 'boolean') show(params.open); },
    conducts: () => whole.visible,
    dispose() { smudge.material.dispose(); },
  };
}
