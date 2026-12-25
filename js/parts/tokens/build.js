/**
 * Tokens: countable things that move through the bodies (protons, electrons, photons, ATP, plastoquinone).
 * Every token is a GLYPH (fidelity F0): drawn far larger or smaller than the thing, and marked so in
 * sheet.json. One instanced mesh per token id.
 *
 *   buildStream(ctx, kind, route)         tokens moving along a route (js/parts/tokens/route.js)
 *   buildCrowd(ctx, kind, region, max)    tokens standing in a region, as many as set({ count })
 *
 * Both return { group, kind, set, update, changing, points(), setBend(fn | null), setPixelScale(px) }.
 * points() gives where each drawn token is, BEFORE any bend, so sides of the membrane can be counted.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball, merge, tube, rbox, disc } from '../_prim/index.js';
import { CLOSED_FROM } from '../../stage2/lifts/close.js';
import { rng } from '../../look/noise.js';
import { stationsOf } from './route.js';
import { strokeScale } from '../../stage2/fit.js';

const wave = () => tube(Array.from({ length: 13 }, (_, i) => [-0.9 + i * 0.15, Math.sin(i * 1.05) * 0.2, 0]), 0.05, { tubular: 36, radial: 5 });
const atp = () => merge([ball(0.26, 10, 8), ...[0.36, 0.58, 0.8].map((x) => ball(0.12, 8, 6).translate(x, 0.05, 0))]);
const quinone = () => merge([ball(0.2, 10, 8), tube([[0.15, 0, 0], [0.5, -0.1, 0], [0.85, 0.05, 0]], 0.05, { tubular: 8, radial: 5 })]);

/** kind -> glyph. `size` is the glyph's width in nm (for the minimum pixel size); `spacing` nm between tokens. */
export const GLYPHS = Object.freeze({
  // A proton or electron glyph is a few pixels wide and there are hundreds: eight sides and five bands read
  // as round at that size and cost under half the triangles of a ten by eight ball.
  proton: { make: () => ball(0.15, 8, 5), colour: 0xe0452f, size: 0.3, spacing: 0.9, speed: 2.2 },
  electron: { make: () => ball(0.11, 8, 5), colour: 0x8fe6ff, size: 0.22, spacing: 1.3, speed: 3.2 },
  photon: { make: wave, colour: 0xffd84a, size: 0.44, spacing: 4.5, speed: 6, aimed: true },
  atp: { make: atp, colour: 0xf2b23a, size: 0.5, spacing: 3, speed: 1.6 },
  plastoquinone: { make: quinone, colour: 0x6b7a3a, size: 0.4, spacing: 3.4, speed: 1.4, aimed: true },
});

const MIN_GLYPH_PX = 6;
const EASE_RATE = 9;
const X = new THREE.Vector3(1, 0, 0);

function glyphMesh(ctx, kind, count) {
  const glyph = GLYPHS[kind];
  if (!glyph) throw new RangeError(`unknown token kind "${kind}"; known: ${Object.keys(GLYPHS).join(', ')}`);
  const mesh = new THREE.InstancedMesh(glyph.make(), ctx.mat('marker', { colour: glyph.colour }), count);
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  return { glyph, mesh };
}

/** Shared placing: put instance i at strip-space point p (bent if a bend is set), scaled, aimed along `ahead`. */
function placer(mesh, glyph) {
  const dummy = new THREE.Object3D();
  const dir = new THREE.Vector3();
  const state = { bend: null, px: 1 };
  return {
    state,
    put(i, p, scale, ahead) {
      const at = state.bend ? state.bend(p) : p;
      dummy.position.set(at[0], at[1], at[2]);
      dummy.quaternion.identity();
      if (glyph.aimed && ahead) {
        const to = state.bend ? state.bend(ahead) : ahead;
        dir.set(to[0] - at[0], to[1] - at[1], to[2] - at[2]);
        if (dir.lengthSq() > 1e-10) dummy.quaternion.setFromUnitVectors(X, dir.normalize());
      }
      dummy.scale.setScalar(Math.max(1e-4, scale * state.px));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    },
    setPixelScale(pxPerUnit) { state.px = strokeScale(glyph.size, pxPerUnit, MIN_GLYPH_PX); },
  };
}

export function buildStream(ctx, kind, route) {
  const count = Math.max(1, Math.round(route.length / (GLYPHS[kind]?.spacing ?? 1)));
  const { glyph, mesh } = glyphMesh(ctx, kind, count);
  const place = placer(mesh, glyph);
  const state = { on: false, flow: 0, phase: 0, rate: 1 };
  let stations = stationsOf(route.length, count, 0);

  function draw() {
    stations = stationsOf(route.length, count, state.phase);
    stations.forEach((s, i) => place.put(i, route.pointAt(s), state.flow, glyph.aimed ? route.pointAt(Math.min(route.length, s + 0.2)) : null));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = state.flow > 0.01;
  }
  draw();

  return {
    group: mesh,
    kind,
    set(params = {}) {
      const running = params.running ?? params.on;
      if (typeof running === 'boolean') state.on = running;
      if (Number.isFinite(params.rate) && params.rate >= 0) state.rate = params.rate;
      if (params.instant) { state.flow = state.on ? 1 : 0; draw(); }
    },
    changing: () => state.flow !== (state.on ? 1 : 0),
    update(dt) {
      const step = Math.max(0, dt);
      const target = state.on ? 1 : 0;
      state.flow += (target - state.flow) * Math.min(1, step * EASE_RATE);
      if (Math.abs(target - state.flow) < 1e-3) state.flow = target;
      state.phase = (state.phase + step * glyph.speed * state.rate * state.flow) % route.length;
      draw();
      return state.on || state.flow !== target;
    },
    points: () => (state.flow > 0.01 ? stations.map((s) => route.pointAt(s)) : []),
    setBend(fn) { place.state.bend = fn; draw(); },
    setPixelScale(px) { place.setPixelScale(px); draw(); },
  };
}

export const MAX_CROWD = 400;
const DRIFT_NM = 0.22;
const SLAB_FLAT = 0.13;      // the space's tint in the diagram pose
const SLAB_LIFTED = 0.08;    // and in the object pose

/** region { min:[x,y,z], max:[x,y,z] } in the common frame. Positions are seeded, so a count always looks the same. */
export function buildCrowd(ctx, kind, region, { max = 60, seed = 7, bounded = false } = {}) {
  if (!Number.isInteger(max) || max < 1 || max > MAX_CROWD) throw new RangeError(`a crowd holds 1 to ${MAX_CROWD} tokens, got ${max}`);
  for (const k of [0, 1, 2]) {
    if (!(Number.isFinite(region?.min?.[k]) && Number.isFinite(region?.max?.[k]) && region.max[k] > region.min[k])) throw new RangeError('a crowd needs a region with max above min on every axis');
  }
  const { glyph, mesh } = glyphMesh(ctx, kind, max);
  const place = placer(mesh, glyph);
  const next = rng(seed);
  const home = Array.from({ length: max }, () => ({ p: [0, 1, 2].map((k) => region.min[k] + next() * (region.max[k] - region.min[k])), phase: next() * 6.283, speed: 0.6 + next() * 0.8 }));
  const state = { count: 0, shown: 0, time: 0 };
  let at = home.map((h) => h.p);
  // A bounded crowd shows the space it stands in as a faint slab, so a small space packed with tokens
  // reads as crowded beside a large one holding more of them thinly. The slab is the region itself.
  const size = [0, 1, 2].map((k) => region.max[k] - region.min[k]);
  const slab = bounded ? new THREE.Mesh(rbox(size[0], size[1], size[2], Math.min(0.2, size[1] / 4)), ctx.mat('envelope', { colour: glyph.colour, flat: SLAB_FLAT, lifted: SLAB_LIFTED, solidWhenFlat: false })) : null;
  const group = new THREE.Group();
  group.add(mesh);
  if (slab) {
    slab.position.set(...[0, 1, 2].map((k) => (region.min[k] + region.max[k]) / 2));
    slab.castShadow = false;
    slab.receiveShadow = false;
    slab.raycast = () => {};
    slab.renderOrder = -1;
    group.add(slab);
  }

  // The same space once the strip has closed into a sac: for the crowd on the side that ends up inside,
  // the whole inside of the ring, as one tinted disc. (The outside has no edge to draw.)
  const inside = slab ? new THREE.Mesh(disc(1, 64), ctx.mat('envelope', { colour: glyph.colour, flat: SLAB_FLAT, lifted: SLAB_LIFTED, solidWhenFlat: false })) : null;
  if (inside) {
    inside.visible = false;
    inside.castShadow = false;
    inside.receiveShadow = false;
    inside.raycast = () => {};
    inside.renderOrder = -1;
    group.add(inside);
  }
  let sac = null;     // the bend, while it is closed enough and this crowd stands on its inner side

  function draw() {
    at = home.map((h) => [h.p[0] + Math.sin(state.time * h.speed + h.phase) * DRIFT_NM, h.p[1] + Math.cos(state.time * h.speed * 0.8 + h.phase) * DRIFT_NM, h.p[2]]);
    for (let i = 0; i < max; i += 1) place.put(i, at[i], Math.max(0, Math.min(1, state.shown - i)), null);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = state.shown > 0.01;
    // A bent strip has no flat slab to show; once it has closed, the ring bounds the inside and the disc fills it.
    if (slab) slab.visible = mesh.visible && !place.state.bend;
    if (inside) {
      inside.visible = mesh.visible && Boolean(sac);
      if (sac) {
        inside.position.set(sac.xc, sac.y0 + sac.radius, (region.min[2] + region.max[2]) / 2);
        inside.scale.setScalar(Math.max(1e-3, sac.radius - (region.min[1] - sac.y0)));
      }
    }
  }
  draw();

  return {
    group,
    kind,
    bounded: Boolean(slab),
    dispose() { slab?.material.dispose(); inside?.material.dispose(); },
    /** Tokens per nm of the band's depth as drawn now: what the eye reads as crowding (for tests). */
    drawnDensity: () => Math.round(state.shown) / size[1],
    set(params = {}) {
      if (Number.isFinite(params.count)) state.count = Math.max(0, Math.min(max, Math.round(params.count)));
      if (params.instant) { state.shown = state.count; draw(); }
    },
    changing: () => state.shown !== state.count,
    update(dt) {
      const step = Math.max(0, dt);
      state.time += step;
      const gap = state.count - state.shown;
      state.shown = Math.abs(gap) < 0.02 ? state.count : state.shown + gap * Math.min(1, step * EASE_RATE);
      draw();
      // A standing crowd drifts a little, but that is not worth a frame loop of its own: it moves only while it changes.
      return state.shown !== state.count;
    },
    points: () => at.slice(0, Math.round(state.shown)),
    /** @param {Function|null} fn bends a point @param {object|null} [shape] the bend itself (lifts/close.js bendOf) */
    setBend(fn, shape = null) {
      place.state.bend = fn;
      sac = fn && shape && shape.u >= CLOSED_FROM && Number.isFinite(shape.radius) && region.min[1] >= shape.y0 ? shape : null;
      draw();
    },
    /** Is the inside of the closed sac drawn as one filled space now? (for tests) */
    insideShown: () => Boolean(inside?.visible),
    setPixelScale(px) { place.setPixelScale(px); draw(); },
  };
}
