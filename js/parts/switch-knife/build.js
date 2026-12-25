/** Knife switch: a copper blade hinged in one jaw that drops into the other. set({ closed }) moves it. */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, cyl, bindingPost, mesh } from '../_prim/index.js';
import { POST_S } from './ports.js';

const OPEN_ANGLE = 0.95;
const CONDUCTS_BELOW = 0.05;
const SWING_RATE = 7;

export function build(ctx) {
  const group = new THREE.Group();
  const { mat } = ctx;
  const base = mesh(rbox(7.4, 0.7, 2.8, 0.14), mat('slate'), { pos: [0, 0.35, 0] });
  group.add(base);
  ctx.line.outline(base, 0x3b4044);
  for (const s of [-1, 1]) {
    group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * 3.05, 0.7, 0] }));
    group.add(mesh(rbox(1.3, 0.08, 0.5, 0.03), mat('brass'), { pos: [s * 2.45, 0.74, 0] }));
  }
  for (const x of [-1.8, 1.9]) for (const z of [-0.2, 0.2]) group.add(mesh(rbox(0.62, 1.5, 0.14, 0.05), mat('brass'), { pos: [x, 1.45, z] }));
  group.add(mesh(cyl(0.11, 0.62, { bevel: 0.02, segments: 20 }), mat('brass'), { pos: [-1.8, 1.95, -0.31], rot: [Math.PI / 2, 0, 0] }));
  const pivot = new THREE.Group();
  pivot.position.set(-1.8, 1.95, 0);
  group.add(pivot);
  pivot.add(mesh(rbox(4.3, 0.5, 0.22, 0.06), mat('copper'), { pos: [2.05, -0.12, 0] }));
  const handle = lathe([[0, 0], [0.16, 0], [0.16, 0.3], [0.24, 0.42], [0.34, 0.75], [0.34, 1.15], [0.24, 1.35], [0, 1.4]], { fillet: 0.08 });
  const grip = mesh(handle, mat('rubber'), { pos: [3.95, 0.1, 0] });
  pivot.add(grip);
  ctx.line.outline(grip, 0x1e1e20);
  pivot.add(mesh(cyl(0.2, 0.22, { bevel: 0.03, segments: 20 }), mat('brass'), { pos: [3.95, 0.01, 0] }));

  const state = { closed: true, angle: 0 };
  return {
    group,
    anchor: [0, 3.4, 0],
    set(params) {
      if (typeof params.closed === 'boolean') state.closed = params.closed;
      if (params.instant) { state.angle = state.closed ? 0 : OPEN_ANGLE; pivot.rotation.z = state.angle; }
    },
    /** True while the blade is in the jaw: only then may current flow. */
    conducts: () => state.closed && state.angle < CONDUCTS_BELOW,
    /** How the body stands now, for its other picture (the schematic symbol). */
    pose: () => ({ open: state.angle / OPEN_ANGLE }),
    update(dt) {
      const target = state.closed ? 0 : OPEN_ANGLE;
      state.angle += (target - state.angle) * Math.min(1, Math.max(0, dt) * SWING_RATE);
      if (Math.abs(target - state.angle) < 1e-3) state.angle = target;
      pivot.rotation.z = state.angle;
      return state.angle !== target;
    },
  };
}
