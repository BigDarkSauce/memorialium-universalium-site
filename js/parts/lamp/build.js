/** Incandescent lamp: porcelain socket, brass screw base, glass bulb, coiled filament. set({ glow: 0..1 }). */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, tube, bindingPost, mesh } from '../_prim/index.js';
import { radial } from '../../look/textures.js';
import { POST_S } from './ports.js';

const FILAMENT_PEAK = 3.2;
const HALO_PEAK = 0.6;
const LIGHT_PEAK = 9;
const GLOW_RATE = 9;

function bulbProfile() {
  const pts = [[0.8, 3.65], [0.82, 4.1], [0.95, 4.5], [1.3, 4.9], [1.75, 5.35]];
  for (let a = -55; a <= 90; a += 7) {
    const r = (a * Math.PI) / 180;
    pts.push([Math.max(0.001, 2.05 * Math.cos(r)), 6.2 + 2.05 * Math.sin(r)]);
  }
  return pts;
}

function threadProfile() {
  const pts = [[0.86, 2.62]];
  for (let i = 0; i <= 48; i += 1) pts.push([0.8 + 0.05 * Math.sin((i / 48) * Math.PI * 10), 2.65 + i / 48]);
  return [...pts, [0.84, 3.68]];
}

function coilPath() {
  const pts = [];
  for (let i = 0; i <= 160; i += 1) {
    const t = i / 160;
    const a = t * Math.PI * 32;
    pts.push([-0.62 + 1.24 * t, 6.1 + 0.07 * Math.sin(a) - 0.12 * Math.sin(t * Math.PI), 0.07 * Math.cos(a)]);
  }
  return pts;
}

function socket(ctx, group) {
  const { mat } = ctx;
  group.add(mesh(rbox(5.6, 0.7, 3.4, 0.14), mat('woodDark'), { pos: [0, 0.35, 0] }));
  for (const s of [-1, 1]) {
    group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * 2.25, 0.7, 0] }));
    group.add(mesh(rbox(0.9, 0.08, 0.4, 0.03), mat('brass'), { pos: [s * 1.75, 0.74, 0] }));
  }
  const profile = [[0, 0], [1.55, 0], [1.55, 0.35], [1.15, 0.6], [1.0, 0.72], [1.0, 1.85], [0.88, 1.95], [0, 1.95]];
  const body = mesh(lathe(profile, { fillet: 0.1, segments: 56 }), mat('porcelain'), { pos: [0, 0.7, 0] });
  group.add(body);
  ctx.line.outline(body, 0xb8b0a0);
  group.add(mesh(lathe(threadProfile(), { filletAll: false, segments: 48 }), mat('brass')));
}

function glassAndFilament(ctx, group) {
  const { mat } = ctx;
  group.add(mesh(lathe([[0, 3.7], [0.35, 3.7], [0.3, 4.2], [0.12, 4.6], [0.12, 5.0], [0, 5.05]], { fillet: 0.05 }), mat('glass'), { cast: false }));
  for (const s of [-1, 1]) {
    group.add(mesh(tube([[s * 0.08, 4.8, 0], [s * 0.3, 5.4, 0], [s * 0.62, 6.1, 0]], 0.025, { tubular: 16, radial: 6 }), mat('tin'), { cast: false }));
  }
  const filament = mesh(tube(coilPath(), 0.018, { tubular: 320, radial: 5 }), mat('filament').clone(), { cast: false });
  const bulb = mesh(lathe(bulbProfile(), { filletAll: false, segments: 56 }), mat('glass'), { cast: false, receive: false });
  bulb.renderOrder = 2;
  group.add(filament, bulb);
  return filament;
}

export function build(ctx) {
  const group = new THREE.Group();
  socket(ctx, group);
  const filament = glassAndFilament(ctx, group);
  const haloMap = radial(0, 1, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, color: 0xffc36b, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  halo.position.set(0, 6.05, 0);
  halo.scale.setScalar(3.4);
  halo.renderOrder = 3;
  halo.raycast = () => {};
  const lamp = ctx.rig.lampLight(0xffb45e);
  lamp.light.position.set(0, 6.0, 0);
  group.add(halo, lamp.light);

  const state = { target: 0, glow: 0 };
  const show = () => {
    filament.material.emissiveIntensity = FILAMENT_PEAK * state.glow;
    halo.material.opacity = HALO_PEAK * state.glow;
    lamp.set(LIGHT_PEAK * state.glow);
  };
  return {
    group,
    anchor: [0, 8.6, 0],
    set(params) {
      if (Number.isFinite(params.glow)) state.target = Math.max(0, Math.min(1, params.glow));
      if (params.instant) { state.glow = state.target; show(); }
    },
    /** How the body stands now, for its other picture (the schematic symbol). */
    pose: () => ({ glow: state.glow }),
    /** What this body owns beyond its geometry: the cloned filament material, the halo and its texture, the rig's light. */
    dispose() {
      filament.material.dispose();
      halo.material.dispose();
      haloMap.dispose();
      lamp.remove();
    },
    update(dt) {
      state.glow += (state.target - state.glow) * Math.min(1, Math.max(0, dt) * GLOW_RATE);
      if (Math.abs(state.target - state.glow) < 1e-3) state.glow = state.target;
      show();
      return state.glow !== state.target;
    },
  };
}
