// Places (research note 18, B.5): the ten environments of the registry, kept quiet on purpose
// (critic round 2, item 9): a flat ground in a wash, a faint flat pattern drawn with the `faint`
// line material, a little clutter with no outline. Nothing here may out-contrast a prop.
//
// INTERFACE
//   placeNames                              the ten ENVS of js/core/scene/registry.js
//   buildPlace(name, opts, paint) -> Place  pure: runs under node
//     opts { seed?: string, radius?: number (default 3), clear?: [{ x, y, r }],   actors' footprints: no clutter inside
//            scale?: { unit: string, perUnit: number }, time?: "day" | "night",
//            stage?: { w, d, h } }   the page and the tallest actor: a setting is drawn round them (settings.js)
//   Place {
//     name, radius,
//     ground:   Model            one merged mesh (js/scene/props/model.js); drawn without a hull, its lines faint
//     scale:    Model | null     the scale rule, in ink (only when opts.scale is given)
//     backdrop: { from, to, angle }  token names for a CSS gradient behind the transparent canvas (zero GPU cost)
//     clutter:  { model: Model, matrices: THREE.Matrix4[] } | null   at most CLUTTER_MAX instances, one draw call
//     light:    [x, y, z]        direction the illustration light comes from
//     set:      Model | null     the setting on the floor round the page (one merged mesh, quiet lines)
//     wall:     Model | null     the setting's back wall and what stands on it; wallY: where it stands (place frame)
//     blobs(footprints) -> { geometry, triangles }   contactShadows of the footprints
//   }
//   contactShadows([{ x, y, w, d }]) -> THREE.BufferGeometry   one soft flat oval per footprint (vertex alpha;
//                                           draw with mats.shadow of js/scene/materials.js): no shadow map, no dots
//   placeObject(place, mats, footprints?) -> THREE.Group   ground, its faint lines, scale, instanced clutter, shadows
//
// Frame as everywhere: z up, the ground is z = 0, the viewer stands at -y.

import * as THREE from 'three';
import { stream } from '../../core/util/rng.js';
import { Solid, box, cylinder, sphere, shell, decal, extrude, ribbon, join, oval, scatter, textStrokes, TAU } from '../kit/index.js';
import { assemble } from '../props/model.js';
import { LIGHT } from '../materials.js';
import { buildSetting } from './settings.js';

export const placeNames = Object.freeze(['desk', 'lab', 'field', 'water', 'sky', 'cosmos', 'micro', 'board', 'chart', 'forum']);
/** Clutter instances a place may scatter. */
export const CLUTTER_MAX = 16;

const P = (id, material, tone, ...solids) => { const s = join(...solids); return { id, solid: s.geometry, strokes: s.strokes, silhouette: false, material, tone, outline: 0 }; };
const bare = (solid) => { solid.strokes = []; return solid; };
const strokesOnly = (id, lines) => ({ id, solid: decal(() => {}).geometry, strokes: lines, silhouette: false, material: 'ink', tone: null });
const Z = 0.002;
const flat = (pts) => pts.map(([x, y]) => [x, y, Z]);

function ruler(scale, R, paint) {
  if (!scale || !(scale.perUnit > 0)) return null;
  const step = 1 / scale.perUnit;
  const n = Math.max(1, Math.min(10, Math.floor((R * 1.2) / step)));
  const [x0, y] = [-(n * step) / 2, -R * 0.62];
  const lines = [[[x0, y, 0.004], [x0 + n * step, y, 0.004]]];
  for (let i = 0; i <= n; i += 1) lines.push([[x0 + i * step, y, 0.004], [x0 + i * step, y + 0.07, 0.004]]);
  for (const line of textStrokes(`${n} ${scale.unit}`, x0 + (n * step) / 2, y - 0.1, 0.07)) lines.push(line.map(([x, yy]) => [x, yy, 0.004]));
  return assemble('place/scale', { parts: [strokesOnly('scale', lines)] }, paint);
}

const slab = (R, t) => bare(box(R * 2, R * 1.4, t, { over: 0 }).at(0, 0, -t));
const disc = (R) => bare(extrude(oval(R, R, 48), 0.004, 0).at(0, 0, -0.004));
const gridLines = (R, step, half = 0.7) => {
  const out = [];
  for (let x = -R; x <= R + 1e-6; x += step) out.push(flat([[x, -R * half], [x, R * half]]));
  for (let y = -R * half; y <= R * half + 1e-6; y += step) out.push(flat([[-R, y], [R, y]]));
  return out;
};

const BUILDERS = {
  desk(R, rng) {
    const planks = [];
    for (let y = -R * 0.7 + 0.7; y < R * 0.7; y += 0.7) { planks.push(flat([[-R, y], [R, y]])); const x = rng.range(-R, R); planks.push(flat([[x, y], [x, y - 0.7]])); }
    const blotter = bare(extrude([[-R * 0.62, -R * 0.5], [R * 0.62, -R * 0.5], [R * 0.62, R * 0.42], [-R * 0.62, R * 0.42]], 0.008, 0));
    const chip = bare(extrude(oval(0.035, 0.022, 6), 0.004, 0));
    return { parts: [P('top', 'card', 'c', slab(R, 0.08)), strokesOnly('planks', planks), P('blotter', 'card', null, blotter)], backdrop: { from: 'paper-lit', to: 'paper-3', angle: 180 }, chip: P('chip', 'card', null, chip), ring: [R * 0.7, R * 0.95], spin: true, count: 8 };
  },
  lab(R) {
    const wall = bare(box(R * 2, 0.08, 1.5, { over: 0 }).at(0, R * 0.7 + 0.04, -0.1));
    const skirt = bare(box(R * 2, 0.05, 0.12, { over: 0 }).at(0, R * 0.7 - 0.025, 0));
    const seams = [];
    for (let x = -R; x <= R + 1e-6; x += 0.8) seams.push([[x, R * 0.7 - 0.002, 0.12], [x, R * 0.7 - 0.002, 1.4]]);
    const nut = bare(cylinder(0.02, 0.008, { seg: 6 }));
    return { parts: [P('slab', 'paper', null, slab(R, 0.1)), strokesOnly('tiles', [...gridLines(R, 0.8), ...seams]), P('wall', 'card', null, wall), P('skirt', 'stone', null, skirt)], backdrop: { from: 'paper-lit', to: 'paper-2', angle: 180 }, chip: P('chip', 'stone', null, nut), ring: [R * 0.7, R * 0.92], spin: true, count: 6 };
  },
  field(R, rng) {
    const bumps = [0, 1, 2, 3].map(() => [rng.range(0, 1), rng.range(0, 1), rng.range(0.1, 0.22), rng.range(0.03, 0.06)]);
    const land = shell((u, v) => bumps.reduce((z, [bu, bv, s, a]) => z + a * Math.exp(-((u - bu) ** 2 + (v - bv) ** 2) / (s * s)), 0) * Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 4) ** 2 - 0.004, { w: R * 2.3, d: R * 2.3, res: 14, round: true });
    land.strokes = land.strokes.slice(-1); // the border only: a meadow has no section lines
    const hills = [-0.6, 0.1, 0.75].map((x, i) => bare(shell((u, v) => (0.5 + 0.2 * i) * Math.max(0, 1 - ((u - 0.5) ** 2 + (v - 0.5) ** 2) * 4), { w: R * (0.9 + 0.2 * i), d: R * 0.5, res: 10, round: true }).at(x * R, R * 1.05, -0.02)));
    const tuft = bare(join(...[-0.5, 0.1, 0.55].map((lean, i) => ribbon([[0.01 * i, 0, 0], [lean * 0.03, 0, 0.06], [lean * 0.07, 0, 0.11 + 0.02 * i]], 0.018, { up: [0, 1, 0], taper: (t) => 1 - 0.85 * t }))));
    return { parts: [P('land', 'paper', 'e', land), P('hills', 'clay', 'e', ...hills)], backdrop: { from: 'd-wash', to: 'paper-lit', angle: 180 }, chip: P('chip', 'clay', 'e', tuft), ring: [R * 0.5, R * 1.0], spin: true, count: 14 };
  },
  water(R, rng) {
    const ripples = Array.from({ length: 9 }, () => { const [x, y, w] = [rng.range(-R * 0.9, R * 0.9), rng.range(-R * 0.6, R * 0.6), rng.range(0.3, 0.7)]; return flat(Array.from({ length: 7 }, (_, i) => [x + (w * i) / 6, y + 0.03 * Math.sin(i * 1.05)])); });
    const fleck = bare(extrude(oval(0.06, 0.012, 6), 0.003, 0));
    return { parts: [P('sea', 'paper', 'b-wash', slab(R, 0.05)), strokesOnly('ripples', ripples)], backdrop: { from: 'paper-lit', to: 'b-wash', angle: 180 }, chip: P('chip', 'paper', null, fleck), ring: [R * 0.6, R * 0.95], spin: false, count: 10 };
  },
  sky(R) {
    const puff = bare(join(sphere(0.2, { seg: 8, squash: [1.5, 1, 0.5], bare: true }), sphere(0.14, { seg: 8, squash: [1.4, 1, 0.55], bare: true }).at(0.22, 0.02, -0.02)));
    return { parts: [P('haze', 'paper', 'd-wash', disc(R * 1.15))], backdrop: { from: 'd-wash', to: 'paper-lit', angle: 180 }, chip: P('chip', 'paper', null, puff), ring: [R * 0.75, R * 1.05], float: [-0.3, 0.1], spin: false, count: 7 };
  },
  cosmos(R) {
    const orbits = [0.5, 0.8, 1.1].map((k) => flat([...oval(R * k, R * k * 0.7, 64), [R * k, 0]]));
    const star = bare(sphere(0.014, { seg: 5, rows: 4, bare: true }));
    return { parts: [P('void', 'stone', 'd', disc(R * 1.15)), strokesOnly('orbits', orbits)], backdrop: { from: 'd-wash', to: 'paper-3', angle: 180 }, chip: P('chip', 'paper', null, star), ring: [R * 0.3, R * 1.05], float: [0.05, 1.4], spin: false, count: 16 };
  },
  micro(R, rng) {
    // the field of a microscope: one pale disc, and the faint outlines of things out of focus
    const far = Array.from({ length: 5 }, (_, i) => { const a = (TAU * i) / 5 + rng.range(0, 1); const [r, w] = [R * rng.range(0.55, 0.85), rng.range(0.25, 0.45)]; return flat([...oval(w, w * 0.7, 18), [w, 0]].map(([x, y]) => [x + r * Math.cos(a), y + r * Math.sin(a)])); });
    const mote = bare(sphere(0.014, { seg: 5, rows: 4, bare: true }));
    return { parts: [P('pool', 'paper', 'b-wash', disc(R)), strokesOnly('far', far)], backdrop: { from: 'paper-lit', to: 'b-wash', angle: 160 }, chip: P('chip', 'paper', 'b-wash', mote), ring: [R * 0.4, R * 0.95], float: [0.1, 1.0], spin: false, count: 10 };
  },
  board(R) {
    // a pegboard for circuits: a pitch grid of holes, each a single faint tick
    const step = Math.max(0.36, R / 11);
    const holes = [];
    for (let x = -R + step; x < R - step / 2; x += step) for (let y = -R * 0.7 + step; y < R * 0.7 - step / 2; y += step) holes.push(flat([[x - 0.02, y], [x + 0.02, y]]));
    const edge = [-1, 1].map((s) => flat([[-R * 0.96, s * (R * 0.7 - step * 0.5)], [R * 0.96, s * (R * 0.7 - step * 0.5)]]));
    const screw = bare(cylinder(0.026, 0.008, { seg: 6 }));
    return { parts: [P('slab', 'paper', 'e-wash', slab(R, 0.07)), strokesOnly('holes', [...holes, ...edge])], backdrop: { from: 'paper-lit', to: 'e-wash', angle: 180 }, chip: P('chip', 'stone', null, screw), ring: [R * 0.72, R * 0.94], spin: true, count: 4 };
  },
  chart(R) {
    const axes = [flat([[-R * 0.9, -R * 0.6], [R * 0.9, -R * 0.6]]), flat([[-R * 0.9, -R * 0.6], [-R * 0.9, R * 0.62]])];
    const dot = bare(extrude(oval(0.02, 0.02, 6), 0.003, 0));
    return { parts: [P('sheet', 'paper', null, slab(R, 0.03)), strokesOnly('grid', [...gridLines(R, 0.5), ...axes])], backdrop: { from: 'paper-lit', to: 'paper-2', angle: 180 }, chip: P('chip', 'card', null, dot), ring: [R * 0.75, R * 0.95], spin: false, count: 4 };
  },
  forum(R, rng) {
    // the floor of a hall, in the tone the page takes (world/ground.js), so the page runs into it with no edge:
    // long boards and a butt joint now and then, no paving pattern (critic r5, 12)
    const boards = [];
    for (let y = -R * 0.7 + 0.84; y < R * 0.7; y += 0.84) { boards.push(flat([[-R, y], [R, y]])); const x = rng.range(-R, R); boards.push(flat([[x, y], [x, y - 0.84]])); }
    const scrap = bare(extrude([[-0.05, -0.035], [0.05, -0.035], [0.05, 0.035], [-0.05, 0.035]], 0.003, 0));
    return { parts: [P('floor', 'card', 'c-wash-2', slab(R, 0.08)), strokesOnly('boards', boards)], backdrop: { from: 'paper-lit', to: 'paper-3', angle: 180 }, chip: P('chip', 'paper', null, scrap), ring: [R * 0.72, R * 0.94], spin: true, count: 5 };
  },
};

/**
 * One soft flat oval per footprint, a touch larger than it and slid away from the light: full
 * at its heart, gone at its edge (the alpha is in the fourth colour component).
 * @param {{ x: number, y: number, w: number, d: number }[]} footprints @returns {THREE.BufferGeometry}
 */
export function contactShadows(footprints) {
  const SEG = 24;
  const RINGS = [[0, 1], [0.55, 1], [0.8, 0.45], [1, 0]];
  const [pos, col] = [[], []];
  for (const f of footprints) {
    const [rx, ry] = [Math.max(f.w, f.d * 0.6) * 0.62, Math.max(f.d, f.w * 0.5) * 0.62];
    const [cx, cy] = [f.x + rx * 0.14, f.y + ry * 0.16];
    const at = (k, j) => { const a = (TAU * j) / SEG; return [cx + rx * RINGS[k][0] * Math.cos(a), cy + ry * RINGS[k][0] * Math.sin(a), 0.003]; };
    for (let k = 0; k < RINGS.length - 1; k += 1) for (let j = 0; j < SEG; j += 1) {
      const quad = [[k, j], [k + 1, j], [k + 1, j + 1], [k, j], [k + 1, j + 1], [k, j + 1]];
      for (const [kk, jj] of (k === 0 ? quad.slice(0, 3) : quad)) { pos.push(...at(kk, jj)); col.push(1, 1, 1, RINGS[kk][1]); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 4));
  return g;
}

/**
 * @param {string} name @param {object} [opts] @param {Function} paint painter(tokens) of js/scene/materials.js
 * @throws {RangeError} for a name that is not a place
 */
export function buildPlace(name, opts = {}, paint) {
  const make = Object.hasOwn(BUILDERS, name) ? BUILDERS[name] : null;
  if (!make) throw new RangeError(`places: unknown place ${JSON.stringify(name)} (built: ${placeNames.join(', ')})`);
  const R = opts.radius ?? 3;
  const rng = stream(`place/${name}/${opts.seed ?? ''}`);
  const spec = make(R, rng);
  const ground = assemble(`place/${name}`, { parts: spec.parts, footprint: { w: R * 2, d: R * 2 } }, paint);
  const avoid = (opts.clear ?? []).map((c) => ({ x: c.x, y: c.y, r: c.r + 0.06 }));
  const count = Math.min(CLUTTER_MAX, spec.count ?? CLUTTER_MAX);
  const thrown = scatter(new Solid(spec.chip.solid.clone()), count, { ring: spec.ring, avoid }, rng.int(1, 1e9), { scale: [0.7, 1.4], spin: spec.spin, strokes: 0 });
  const matrices = thrown.matrices.map((m, i) => (spec.float ? m.clone().setPosition(m.elements[12], m.elements[13], spec.float[0] + ((i * 0.618) % 1) * (spec.float[1] - spec.float[0])) : m));
  thrown.geometry.dispose();
  const clutter = matrices.length > 0 ? { model: assemble(`place/${name}/clutter`, { parts: [spec.chip] }, paint), matrices } : null;
  const setting = opts.stage ? buildSetting(name, opts.stage, stream(`place/${name}/${opts.seed ?? ''}/set`)) : null;
  const set = setting?.floor?.length ? assemble(`place/${name}/set`, { parts: setting.floor }, paint) : null;
  const wall = setting?.wall?.length ? assemble(`place/${name}/wall`, { parts: setting.wall }, paint) : null;
  return {
    name, radius: R, ground, scale: ruler(opts.scale, R, paint), backdrop: spec.backdrop, clutter, light: [...LIGHT], set, wall, wallY: setting?.wallY ?? null,
    blobs(footprints) { const geometry = contactShadows(footprints); return { geometry, triangles: geometry.getAttribute('position').count / 3 }; },
  };
}

/**
 * A place as scene objects.
 * @param {ReturnType<typeof buildPlace>} place
 * @param {{ toon: THREE.Material, stroke: THREE.Material, faint?: THREE.Material, shadow?: THREE.Material }} mats
 * @param {{ x: number, y: number, w: number, d: number }[]} [footprints] actors to put contact shadows under
 */
export function placeObject(place, mats, footprints = []) {
  const group = new THREE.Group();
  group.name = `place/${place.name}`;
  const ground = new THREE.Mesh(place.ground.geometry, mats.toon);
  ground.renderOrder = -3;
  const lines = new THREE.LineSegments(place.ground.strokeGeometry, mats.faint ?? mats.stroke);
  lines.renderOrder = -2;
  group.add(ground, lines);
  if (place.scale) group.add(new THREE.LineSegments(place.scale.strokeGeometry, mats.stroke));
  if (place.clutter) {
    const { model, matrices } = place.clutter;
    const mesh = new THREE.InstancedMesh(model.geometry, mats.toon, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.userData.clutter = true;
    group.add(mesh);
  }
  // the setting: one mesh on the floor and one wall, no hull, lines quieter than ink
  for (const [model, key] of [[place.set, 'set'], [place.wall, 'wall']]) {
    if (!model) continue;
    const g = new THREE.Group();
    g.name = `place/${place.name}/${key}`;
    g.userData[key] = true;
    const body = new THREE.Mesh(model.geometry, mats.toon);
    body.renderOrder = -3;
    g.add(body, new THREE.LineSegments(model.strokeGeometry, mats.setLine ?? mats.faint ?? mats.stroke));
    for (const o of g.children) { o.frustumCulled = false; o.raycast = () => {}; }
    group.add(g);
  }
  if (footprints.length > 0 && mats.shadow) {
    const blobs = new THREE.Mesh(contactShadows(footprints), mats.shadow);
    blobs.renderOrder = -1;
    blobs.userData.blobs = true;
    group.add(blobs);
  }
  for (const o of group.children) { o.frustumCulled = false; o.raycast = () => {}; }
  return group;
}
