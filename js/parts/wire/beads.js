/**
 * Current drawn as beads moving along a chain of wires: one instanced mesh. A glyph (fidelity F0):
 * conventional current, not electrons, and not to scale.
 *
 * The beads follow each wire's `path`, so they run on the schematic's straight runs in the diagram and on
 * the real wire once it has risen.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball } from '../_prim/index.js';
import { strokeScale } from '../../stage2/fit.js';

const SPACING = 0.95;
const SPEED = 1.8;
const RISE = 0.26;
const EASE_RATE = 9;
const COLOUR = 0xffd36a;
const BEAD_NM = 0.26;
/** A bead is never drawn smaller than this many CSS px across. */
const MIN_BEAD_PX = 4;

export const FIDELITY = Object.freeze({ fidelity: 'F0', enlarged: { factor: 1e9, trueSize: 'no size: a marker for charge flow' } });

/** @param paths [{ length, pointAt(t, target) }] one per wire, in the order the current passes them */
export function buildBeads(ctx, paths) {
  if (!paths.length || paths.some((p) => !p || typeof p.pointAt !== 'function' || !(p.length > 0))) {
    throw new Error('current needs at least one wire to run along');
  }
  const lengths = paths.map((p) => p.length);
  const total = lengths.reduce((a, b) => a + b, 0);
  const count = Math.max(1, Math.round(total / SPACING));
  const beads = new THREE.InstancedMesh(ball(0.13), ctx.mat('marker', { colour: COLOUR }), count);
  beads.castShadow = false;
  beads.frustumCulled = false;
  beads.raycast = () => {};
  const dummy = new THREE.Object3D();
  const point = new THREE.Vector3();
  const state = { on: false, flow: 0, phase: 0, rise: 1, widen: 1 };

  function place() {
    for (let i = 0; i < count; i += 1) {
      let s = ((((i / count) * total + state.phase) % total) + total) % total;
      let k = 0;
      while (k < paths.length - 1 && s > lengths[k]) { s -= lengths[k]; k += 1; }
      paths[k].pointAt(s / lengths[k], point);
      dummy.position.set(point.x, point.y + RISE * state.rise, point.z);
      dummy.scale.setScalar(Math.max(0.001, state.flow * state.widen));
      dummy.updateMatrix();
      beads.setMatrixAt(i, dummy.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
    beads.visible = state.flow > 0.01;
  }
  place();

  return {
    group: beads,
    set(params) {
      const running = params.running ?? params.on;
      if (typeof running === 'boolean') state.on = running;
      if (params.instant) { state.flow = state.on ? 1 : 0; place(); }
    },
    setPixelScale(pxPerUnit) { state.widen = strokeScale(BEAD_NM, pxPerUnit, MIN_BEAD_PX); place(); },
    /** The wires have moved between their two pictures: follow them. */
    setLift(phases) { state.rise = phases.rise; place(); },
    /** True while the current is switching on or off; a steady flow is not a transition. */
    changing: () => state.flow !== (state.on ? 1 : 0),
    /** Advances while current flows. Returns true while anything is still moving. `dt` is never negative. */
    update(dt) {
      const step = Math.max(0, dt);
      const target = state.on ? 1 : 0;
      state.flow += (target - state.flow) * Math.min(1, step * EASE_RATE);
      if (Math.abs(target - state.flow) < 1e-3) state.flow = target;
      state.phase += step * SPEED * state.flow;
      place();
      return state.on || state.flow !== target;
    },
  };
}
