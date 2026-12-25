/**
 * Moving-coil ammeter in a round case on a base with two binding posts. The dial faces up and back, a needle
 * stands on it; set({ reading: 0..1 }) swings the needle across the scale (0 is the left stop), and
 * set({ needle: false }) takes the needle away while the reading is not to be shown.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, cyl, bindingPost, mesh, merge } from '../_prim/index.js';
import { POST_S } from './ports.js';

const CASE_R = 1.9;
const CASE_Y = 2.15;
const SWEEP = 1.6;           // radians the needle crosses from stop to stop
const SWING_RATE = 6;

export function build(ctx) {
  const group = new THREE.Group();
  const { mat } = ctx;
  group.add(mesh(rbox(7.0, 0.9, 2.6, 0.14), mat('woodDark'), { pos: [0, 0.45, 0] }));
  for (const s of [-1, 1]) group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * 2.7, 0.9, 0] }));
  // The case: a short drum standing on its edge, tilted back so the dial reads from above.
  const tilt = new THREE.Group();
  tilt.position.set(0, CASE_Y, 0);
  // The dial faces +z (the side the stage's key view looks from), tipped up towards the eye.
  tilt.rotation.x = -0.55;
  group.add(tilt);
  // cyl() stands on its base at y = 0; turned about x the base is at z = 0, so the drum is set back by half its depth.
  const drum = mesh(cyl(CASE_R, 0.9, { bevel: 0.08, segments: 40 }), mat('slate'), { pos: [0, 0, -0.45], rot: [Math.PI / 2, 0, 0] });
  tilt.add(drum);
  ctx.line.outline(drum, 0x2a2e31);
  const bezel = mesh(lathe([[CASE_R - 0.25, 0], [CASE_R + 0.02, 0], [CASE_R + 0.02, 0.12], [CASE_R - 0.25, 0.12]], { fillet: 0.03, segments: 40 }), mat('brass'), { pos: [0, 0, 0.45], rot: [Math.PI / 2, 0, 0] });
  tilt.add(bezel);
  const face = mesh(cyl(CASE_R - 0.22, 0.04, { bevel: 0.01, segments: 40 }), mat('porcelain'), { pos: [0, 0, 0.47], rot: [Math.PI / 2, 0, 0] });
  tilt.add(face);
  // The scale: short ticks along the upper arc, as one mesh (one draw call).
  const ticks = [];
  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI / 2 + SWEEP / 2 - (SWEEP * i) / 10;
    const r = CASE_R - 0.55;
    const g = rbox(0.05, i % 5 ? 0.18 : 0.32, 0.02, 0.01);
    g.rotateZ(a - Math.PI / 2);
    g.translate(r * Math.cos(a), r * Math.sin(a) - 0.35, 0.5);
    ticks.push(g);
  }
  tilt.add(mesh(merge(ticks), mat('rubber'), { cast: false }));
  for (const g of ticks) g.dispose();
  const pivot = new THREE.Group();
  pivot.position.set(0, -0.35, 0.52);
  tilt.add(pivot);
  pivot.add(mesh(rbox(0.07, 1.45, 0.03, 0.01), mat('copper'), { pos: [0, 0.72, 0] }));
  pivot.add(mesh(cyl(0.14, 0.06, { bevel: 0.01, segments: 16 }), mat('brass'), { rot: [Math.PI / 2, 0, 0] }));
  // Leads from the posts into the case.
  for (const s of [-1, 1]) group.add(mesh(rbox(1.1, 0.08, 0.4, 0.03), mat('brass'), { pos: [s * 2.1, 0.94, 0] }));

  const state = { reading: 0, angle: SWEEP / 2 };
  const target = () => SWEEP / 2 - SWEEP * state.reading;
  return {
    group,
    anchor: [0, CASE_Y + CASE_R + 0.6, 0],
    set(params) {
      if (Number.isFinite(params.reading)) state.reading = Math.max(0, Math.min(1, params.reading));
      // Until its reading is shown the needle is not drawn: a needle at rest would say "no current".
      if (typeof params.needle === 'boolean') pivot.visible = params.needle;
      if (params.instant) { state.angle = target(); pivot.rotation.z = state.angle; }
    },
    update(dt) {
      const goal = target();
      state.angle += (goal - state.angle) * Math.min(1, Math.max(0, dt) * SWING_RATE);
      if (Math.abs(goal - state.angle) < 1e-3) state.angle = goal;
      pivot.rotation.z = state.angle;
      return state.angle !== goal;
    },
  };
}
