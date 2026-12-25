// One drawing, two projections (SPEC section 6): the stage extrudes the same Glyph shapes the
// plate inks. A glyph lives in a 100 x 100 box, y down; here it becomes solids in a z-up frame
// (x right, y up the page, z out of it), centred on the box centre, resting on z = 0.
//
//   circle -> sphere    ellipse -> ellipsoid    rect -> box       blob -> lumpy sphere
//   path, line -> tube  ring -> torus           dots -> small spheres (instanced or merged)
//
// Every solid carries vertex colours (so one toon material draws them all) and a second normal,
// `hn`, welded smooth for the ink hull. A glyph is merged into a single geometry: one object is
// two draw calls (solid and hull), whatever it is made of.

import * as THREE from 'three';
import { stream } from '../core/util/rng.js';

/** Draw calls a scene may spend (SPEC section 9). */
export const DRAW_BUDGET = 150;

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const pair = (v, d) => (Array.isArray(v) && v.length >= 2 ? [num(v[0], d[0]), num(v[1], d[1])] : d);
const key = (x, y, z) => `${Math.round(x * 64)},${Math.round(y * 64)},${Math.round(z * 64)}`;

/** Normals averaged over every vertex that shares a position: closes the hull at hard edges. */
function weldedNormals(geo) {
  const pos = geo.getAttribute('position');
  const nor = geo.getAttribute('normal');
  const sum = new Map();
  for (let i = 0; i < pos.count; i += 1) {
    const k = key(pos.getX(i), pos.getY(i), pos.getZ(i));
    const acc = sum.get(k) ?? [0, 0, 0];
    acc[0] += nor.getX(i); acc[1] += nor.getY(i); acc[2] += nor.getZ(i);
    sum.set(k, acc);
  }
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) {
    const [x, y, z] = sum.get(key(pos.getX(i), pos.getY(i), pos.getZ(i)));
    const l = Math.hypot(x, y, z) || 1;
    out.set([x / l, y / l, z / l], i * 3);
  }
  return out;
}

/**
 * Finish a primitive: flat triangles, hull normals, one colour.
 * @param {THREE.BufferGeometry} geo @param {string} hex @param {boolean} smooth shade with the welded normals too
 */
export function finishSolid(geo, hex, smooth) {
  const flat = geo.index ? geo.toNonIndexed() : geo;
  if (flat !== geo) geo.dispose();
  flat.deleteAttribute('uv');
  if (!flat.getAttribute('normal')) flat.computeVertexNormals();
  const hn = weldedNormals(flat);
  flat.setAttribute('hn', new THREE.BufferAttribute(hn, 3));
  if (smooth) flat.setAttribute('normal', new THREE.BufferAttribute(hn.slice(), 3));
  const c = new THREE.Color(hex);
  const n = flat.getAttribute('position').count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) colors.set([c.r, c.g, c.b], i * 3);
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return flat;
}

/** Concatenate finished primitives into one geometry and dispose the pieces. */
export function mergeSolids(pieces) {
  const out = new THREE.BufferGeometry();
  const total = pieces.reduce((n, g) => n + g.getAttribute('position').count, 0);
  for (const name of ['position', 'normal', 'hn', 'color']) {
    const data = new Float32Array(total * 3);
    let at = 0;
    for (const g of pieces) { data.set(g.getAttribute(name).array, at); at += g.getAttribute(name).array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  for (const g of pieces) g.dispose();
  out.computeBoundingSphere();
  out.computeBoundingBox();
  return out;
}

const ellipsoid = (rx, ry, rz, hex, seg = 18) => {
  const g = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.66)));
  g.rotateX(Math.PI / 2);
  g.scale(rx, ry, rz);
  g.computeVertexNormals();
  return finishSolid(g, hex, true);
};

/** A box standing on z = 0, optionally with its top face in a second colour. */
export function boxSolid(w, d, h, hex, topHex = null) {
  const g = finishSolid(new THREE.BoxGeometry(w, d, h).translate(0, 0, h / 2), hex, false);
  if (topHex) {
    const c = new THREE.Color(topHex);
    const [pos, nor, col] = ['position', 'normal', 'color'].map((n) => g.getAttribute(n));
    for (let i = 0; i < pos.count; i += 1) if (nor.getZ(i) > 0.9) col.setXYZ(i, c.r, c.g, c.b);
  }
  return g;
}

function lumpySolid(rx, ry, rz, hex, rand) {
  const g = new THREE.SphereGeometry(1, 20, 14);
  g.rotateX(Math.PI / 2);
  // three seeded lobes: a function of direction only, so the seam and the poles stay closed
  const lobes = [0, 1, 2].map(() => ({ d: new THREE.Vector3(rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)).normalize(), f: rand.range(1.6, 3.1), a: rand.range(0.07, 0.15), ph: rand.range(0, 6.28) }));
  const pos = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i).normalize();
    let r = 1;
    for (const l of lobes) r += l.a * Math.sin(l.f * v.dot(l.d) * 2 + l.ph);
    pos.setXYZ(i, v.x * r * rx, v.y * r * ry, v.z * r * rz);
  }
  g.computeVertexNormals();
  return finishSolid(g, hex, true);
}

/** A round tube through points [x, y, z], with rounded ends. */
export function tubeSolid(points, radius, hex, opts = {}) {
  const pts = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = pts.length === 2 ? new THREE.LineCurve3(pts[0], pts[1]) : new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const segs = opts.segments ?? (pts.length === 2 ? 1 : Math.min(48, pts.length * 6));
  const tube = finishSolid(new THREE.TubeGeometry(curve, segs, radius, opts.radial ?? 7, false), hex, true);
  if (opts.caps === false) return tube;
  const caps = [pts[0], pts[pts.length - 1]].map((p) => ellipsoid(radius, radius, radius, hex, 8).translate(p.x, p.y, p.z));
  return mergeSolids([tube, ...caps]);
}

const torus = (R, r, hex) => finishSolid(new THREE.TorusGeometry(R, r, 8, 28), hex, true);

function frameSolid(w, d, h, hex) {
  const t = Math.max(1.5, Math.min(w, d) * 0.08);
  const bars = [[w, t, 0, d / 2 - t / 2], [w, t, 0, -d / 2 + t / 2], [t, d - 2 * t, w / 2 - t / 2, 0], [t, d - 2 * t, -w / 2 + t / 2, 0]];
  return mergeSolids(bars.map(([bw, bd, x, y]) => boxSolid(bw, bd, h, hex).translate(x, y, 0)));
}

/** Glyph box coordinates (y down) to the local frame (y up), centred. */
const local = ([x, y]) => [x - 50, 50 - y];

/** Thickness of a drawn line once it is a rod, glyph units. */
const STROKE = 6;

const cleanPts = (shape) => (Array.isArray(shape.pts) ? shape.pts : []).filter((p) => Array.isArray(p) && p.length >= 2);

/** A path the plate would fill: it has a fill and at least three points. */
function isClosedPath(shape) {
  return shape.t === 'path' && shape.fill !== undefined && shape.fill !== 'none' && cleanPts(shape).length >= 3;
}

/**
 * The part of the glyph box a shape covers as something another shape can rest on, or null when it
 * is hollow or a mere line. Glyph units, y down.
 * @returns {{ x0: number, y0: number, x1: number, y1: number } | null}
 */
function footprint(shape) {
  if (shape.fill === 'none') return null;
  const pts = cleanPts(shape);
  if (isClosedPath(shape)) {
    const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  }
  if (!['rect', 'blob', 'circle', 'ellipse'].includes(shape.t)) return null;
  const [x, y] = pair(shape.at, [50, 50]);
  const [w, d] = pair(shape.size, [30, 30]);
  const depth = shape.t === 'circle' ? w : d;
  return { x0: x - w / 2, y0: y - depth / 2, x1: x + w / 2, y1: y + depth / 2 };
}

/** Where a shape is, for deciding what it rests on: the middle of its points, or its `at`. */
function centreOf(shape) {
  const pts = cleanPts(shape);
  if ((shape.t === 'path' || shape.t === 'line' || shape.t === 'dots') && pts.length > 0) {
    return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  }
  return pair(shape.at, [50, 50]);
}

/**
 * How high a shape stands when its author gave no `z`. On the plate a later shape is inked over an
 * earlier one; in the round it rests on top of it. Without this a flame drawn on a firebox was
 * buried inside the box and every part came out as the dark lump of its largest shape.
 * @param {object} shape
 * @param {{ x0: number, y0: number, x1: number, y1: number, top: number }[]} below footprints and tops of the shapes before it
 * @returns {number}
 */
export function restingHeight(shape, below) {
  if (typeof shape.z === 'number' && Number.isFinite(shape.z)) return shape.z;
  const [x, y] = centreOf(shape);
  let z = 0;
  for (const b of below) if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) z = Math.max(z, b.top);
  return z;
}

function shapeSolid(shape, hex, rand, mergeDots) {
  const [w, d] = pair(shape.size, [30, 30]);
  const z = num(shape.z, 0);
  const none = shape.fill === 'none';
  const pts = (Array.isArray(shape.pts) ? shape.pts : []).filter((p) => Array.isArray(p) && p.length >= 2).map(local);
  let g = null;
  let centred = true; // false when the points already carry absolute positions
  switch (shape.t) {
    case 'circle': case 'ellipse': {
      const depth = shape.t === 'circle' ? w : d;
      const h = num(shape.h, Math.min(w, depth));
      g = none ? torus(w / 2 - 1.5, 1.5, hex).scale(1, depth / w, 1).translate(0, 0, 1.5) : ellipsoid(w / 2, depth / 2, h / 2, hex).translate(0, 0, h / 2);
      break;
    }
    case 'rect': {
      const h = num(shape.h, Math.max(4, Math.min(w, d) * 0.5));
      g = none ? frameSolid(w, d, Math.min(h, 4), hex) : boxSolid(w, d, h, hex);
      break;
    }
    case 'blob': {
      const h = num(shape.h, Math.min(w, d) * 0.8);
      g = lumpySolid(w / 2, d / 2, h / 2, hex, rand);
      g.computeBoundingBox();
      g.translate(0, 0, -g.boundingBox.min.z); // a lump may bulge below its centre line: rest it on the page
      break;
    }
    case 'ring': {
      const r = num(shape.h, Math.max(3, w * 0.14)) / 2;
      g = torus(Math.max(r, w / 2 - r), r, hex).scale(1, d / w, 1).translate(0, 0, r);
      break;
    }
    case 'path': case 'line': {
      // the same reading as the plate (js/plate/glyph.js): a path with a fill and three points is a
      // closed figure, anything else is a drawn line. A line's `size` is the box it spans, never its
      // thickness: taking it for the thickness turned a 28-unit rod into a 28-unit sausage.
      const line = pts.length >= 2 ? pts : [[-w / 2, 0], [w / 2, 0]];
      centred = pts.length < 2;
      if (isClosedPath(shape)) {
        const h = num(shape.h, Math.max(4, Math.min(w, d) * 0.4));
        const outline = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
        g = finishSolid(new THREE.ExtrudeGeometry(outline, { depth: h, bevelEnabled: false }), hex, false);
      } else {
        const r = num(shape.h, STROKE) / 2;
        g = tubeSolid(line.map(([x, y]) => [x, y, r]), r, hex);
      }
      break;
    }
    case 'dots': {
      if (!mergeDots) return null;
      const r = Math.max(1.5, pair(shape.size, [6, 6])[0] / 2);
      const at = pts.length > 0 ? pts : [[0, 0]];
      centred = pts.length === 0;
      g = mergeSolids(at.map(([x, y]) => ellipsoid(r, r, num(shape.h, r * 2) / 2, hex, 10).translate(x, y, num(shape.h, r * 2) / 2)));
      break;
    }
    default: throw new RangeError(`glyph: unknown shape type ${JSON.stringify(shape.t)}`);
  }
  if (centred) {
    const [x, y] = local(pair(shape.at, [50, 50]));
    g.rotateZ((-num(shape.rot, 0) * Math.PI) / 180).translate(x, y, 0);
  }
  // scale and rotation moved the shading normals but not the hull's: weld them again
  g.setAttribute('hn', new THREE.BufferAttribute(weldedNormals(g), 3));
  return g.translate(0, 0, z);
}

/**
 * A glyph as solids.
 * @param {{ shapes: object[] }} glyph
 * @param {import('./tokens.js').Tokens} tokens
 * @param {{ seed?: string, mergeDots?: boolean, pieces?: boolean }} [opts]
 *   seed: identity for the blob's lumps; mergeDots: false leaves dots out and returns them for
 *   instancing; pieces: keep one geometry per shape (the inspector's exploded view)
 * @returns {{ geometry: THREE.BufferGeometry|null, pieces: THREE.BufferGeometry[], dots: { at: [number, number, number], r: number, hex: string }[], height: number }}
 */
export function glyphSolids(glyph, tokens, opts = {}) {
  const shapes = Array.isArray(glyph?.shapes) ? glyph.shapes : [];
  const rand = stream(opts.seed ?? 'glyph');
  const mergeDots = opts.mergeDots !== false;
  const solids = [];
  const dots = [];
  const below = [];
  shapes.forEach((given, i) => {
    const shape = { ...given, z: restingHeight(given, below) };
    const hex = tokens.tone(shape.tone ?? 'ink', shape.fill ?? 'solid');
    if (shape.t === 'dots' && !mergeDots) {
      const r = Math.max(1.5, pair(shape.size, [6, 6])[0] / 2);
      for (const p of Array.isArray(shape.pts) ? shape.pts : []) { const [x, y] = local(p); dots.push({ at: [x, y, shape.z + r], r, hex }); }
      return;
    }
    const g = shapeSolid(shape, hex, rand.fork(`s${i}`), true);
    if (!g) return;
    solids.push(g);
    const base = footprint(shape);
    if (base) { g.computeBoundingBox(); below.push({ ...base, top: g.boundingBox.max.z }); }
  });
  let height = 0;
  for (const g of solids) { g.computeBoundingBox(); height = Math.max(height, g.boundingBox.max.z); }
  for (const dot of dots) height = Math.max(height, dot.at[2] + dot.r);
  if (opts.pieces) return { geometry: null, pieces: solids, dots, height };
  return { geometry: solids.length > 0 ? mergeSolids(solids) : null, pieces: [], dots, height };
}

/**
 * How many objects may keep their dots as instances before the scene would pass the draw budget.
 * Each object costs two calls (solid, hull); instanced dots cost two more for that object.
 * @param {number} objects @param {number} withDots objects whose glyph has dots
 * @param {number} [fixed] calls the scene spends elsewhere (shadows, ground, effects)
 * @returns {{ instanced: boolean, calls: number }}
 */
export function planDots(objects, withDots, fixed = 0) {
  const merged = objects * 2 + fixed;
  const instanced = merged + withDots * 2;
  return instanced <= DRAW_BUDGET ? { instanced: true, calls: instanced } : { instanced: false, calls: merged };
}

/**
 * A scene object from a glyph: a solid with its ink hull, plus instanced dots when asked.
 * @param {{ shapes: object[] }} glyph
 * @param {ReturnType<import('./look.js').acquireLook>} look
 * @param {{ seed?: string, instanceDots?: boolean, scale?: number }} [opts]
 * @returns {THREE.Group & { userData: { height: number } }}
 */
export function glyphObject(glyph, look, opts = {}) {
  const { geometry, dots, height } = glyphSolids(glyph, look.tokens, { seed: opts.seed, mergeDots: !opts.instanceDots });
  const group = new THREE.Group();
  if (geometry) group.add(solidWithHull(geometry, look));
  if (dots.length > 0) {
    const unit = glyphSolids({ shapes: [{ t: 'circle', at: [50, 50], size: [2, 2], tone: 'paper' }] }, look.tokens).geometry.translate(0, 0, -1);
    const colors = unit.getAttribute('color');
    for (let i = 0; i < colors.count; i += 1) colors.setXYZ(i, 1, 1, 1);
    const mesh = new THREE.InstancedMesh(unit, look.materials.toon, dots.length);
    const hull = new THREE.InstancedMesh(unit, look.materials.hull, dots.length);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    dots.forEach((dot, i) => {
      m.makeScale(dot.r, dot.r, dot.r).setPosition(dot.at[0], dot.at[1], dot.at[2]);
      mesh.setMatrixAt(i, m);
      hull.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(dot.hex));
    });
    hull.raycast = () => {};
    hull.userData.hull = true;
    group.add(mesh, hull);
  }
  const s = opts.scale ?? 1;
  group.scale.set(s, s, s);
  group.userData.height = height * s;
  return group;
}

/** A mesh and its inverted hull sharing one geometry. */
export function solidWithHull(geometry, look, material = look.materials.toon, hullMaterial = look.materials.hull) {
  const mesh = new THREE.Mesh(geometry, material);
  const hull = new THREE.Mesh(geometry, hullMaterial);
  hull.raycast = () => {};
  hull.userData.hull = true;
  mesh.add(hull);
  return mesh;
}

/** The stand-in glyph for a part that brings none: one plain form per role. */
export function defaultGlyph(role) {
  switch (role) {
    case 'foundational': return { shapes: [{ t: 'rect', at: [50, 50], size: [70, 46], h: 16, tone: 'd', fill: 'wash' }, { t: 'rect', at: [50, 50], size: [52, 30], z: 16, h: 8, tone: 'd' }] };
    case 'relational': return { shapes: [{ t: 'ring', at: [50, 50], size: [56, 56], h: 9, tone: 'b' }, { t: 'line', pts: [[14, 50], [86, 50]], h: 6, tone: 'b', fill: 'hatch' }] };
    case 'material': return { shapes: [{ t: 'blob', at: [50, 50], size: [58, 50], h: 40, tone: 'c' }] };
    default: return { shapes: [{ t: 'rect', at: [50, 50], size: [14, 14], h: 26, tone: 'ink', fill: 'wash' }, { t: 'circle', at: [50, 50], size: [38, 38], z: 22, tone: 'a' }] };
  }
}
