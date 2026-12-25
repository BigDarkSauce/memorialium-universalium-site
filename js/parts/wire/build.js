/**
 * Insulated wire between two ports: a connector, so it is built from the world positions of its ends.
 * params { colour, bulge?, floor? }; ends { a: { p }, b: { p } } from the join solver.
 *
 * It has two pictures of the one wire. In the diagram it is a straight orthogonal run of ink; as the object
 * rises the run bends to the real wire's plan path and the insulated tube grows out of the paper.
 * `path` gives a point of whichever picture is showing, for whatever runs along the wire.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { tube, cyl, mesh, sagPath } from '../_prim/index.js';
import { buildRun } from '../_prim/symbol.js';
import { resample } from '../_prim/stroke-math.js';
import { orthogonalRoute } from './schematic.js';

const RADIUS = 0.21;
const DEFAULT_COLOUR = 0x222326;
const RUN_POINTS = 48;
const FLAT_Y = 0.03;
/** Named insulation colours a spec may ask for instead of a number. */
const TONES = Object.freeze({ red: 0xb8322a, black: 0x222326, blue: 0x2a5a9a, green: 0x3a7a4a, yellow: 0xc9a22a });

const mix = (a, b, t) => a + (b - a) * t;
/** The middle of the loop this wire belongs to: the spec may name it (several circuits on one stage), else the
 *  middle of every fixed part the stage holds. */
const centreOf = (params, ctx) => (Array.isArray(params.centre) && params.centre.length === 2 && params.centre.every(Number.isFinite) ? params.centre : ctx.centre ?? [0, 0]);

export function build(ctx, params = {}, ends = null) {
  if (!ends?.a || !ends?.b) throw new Error('a wire needs both ends joined');
  const colour = Number.isInteger(params.colour) ? params.colour : TONES[params.tone] ?? DEFAULT_COLOUR;
  const floor = params.floor ?? 0;
  const group = new THREE.Group();
  const solid = new THREE.Group();
  group.add(solid);
  const path = sagPath(ends.a.p, ends.b.p, floor, { bulge: params.bulge ?? [0, 0, 0] });
  const geometry = tube(path, RADIUS, { tubular: 120, radial: 12 });
  const body = mesh(geometry, ctx.mat('insulation', { colour }));
  solid.add(body);
  ctx.line.outline(body, colour);
  for (const end of [ends.a.p, ends.b.p]) {
    solid.add(mesh(cyl(0.17, 0.3, { bevel: 0.03, segments: 14 }), ctx.mat('copper'), { pos: [end[0], end[1] - 0.1, end[2]] }));
  }
  const curve = geometry.userData.curve;
  const mid = curve.getPointAt(0.5);

  // The same wire as ink: straight runs in the diagram, bending to the real plan path as the lift begins.
  const straight = resample(orthogonalRoute([ends.a.p[0], ends.a.p[2]], [ends.b.p[0], ends.b.p[2]], centreOf(params, ctx)), RUN_POINTS);
  const real = Array.from({ length: RUN_POINTS }, (_, i) => { const p = curve.getPointAt(i / (RUN_POINTS - 1)); return [p.x, p.z]; });
  const run = buildRun(RUN_POINTS, colour);
  run.mesh.position.y = floor;
  group.add(run.mesh);
  const state = { morph: 0, rise: 1, ink: 0 };
  let drawn = straight;

  function setLift(phases) {
    Object.assign(state, phases);
    drawn = straight.map((p, i) => [mix(p[0], real[i][0], state.morph), mix(p[1], real[i][1], state.morph)]);
    run.set(drawn);
    run.setInk(state.ink);
    solid.visible = state.rise > 0.01;
    solid.scale.y = Math.max(1e-3, state.rise);
  }
  setLift({ morph: 1, rise: 1, ink: 0 });

  const onCurve = new THREE.Vector3();
  return {
    group,
    curve,
    anchor: [mid.x, mid.y + 0.8, mid.z],
    setLift,
    path: {
      length: curve.getLength(),
      /** Point at t in 0..1 along the wire as it is drawn now, written into `target`. */
      pointAt(t, target) {
        const u = Math.max(0, Math.min(1, t));
        const at = u * (RUN_POINTS - 1);
        const i = Math.min(RUN_POINTS - 2, Math.floor(at));
        const f = at - i;
        curve.getPointAt(u, onCurve);
        const x = mix(drawn[i][0], drawn[i + 1][0], f);
        const z = mix(drawn[i][1], drawn[i + 1][1], f);
        return target.set(mix(x, onCurve.x, state.rise), mix(floor + FLAT_Y, onCurve.y * state.rise, state.rise), mix(z, onCurve.z, state.rise));
      },
    },
    setPixelScale(pxPerUnit) { run.setPixelScale(pxPerUnit); },
    dispose() { run.dispose(); },
  };
}
