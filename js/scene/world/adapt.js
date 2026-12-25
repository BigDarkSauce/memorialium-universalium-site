// The seams between the runtime and its four neighbours (props and places, kernels, layout,
// camera). Each neighbour is written against research note 18; this file is the only place that
// knows the exact names they export, and it normalises what they return to plain shapes:
//
//   point   [x, y, z]                              z is up, the reader stands at -y
//   Model   what js/scene/props/model.js assemble() returns: one geometry, strokes, channels
//
// Every library can be replaced through ctx.libs = { props, places, sim, layout, camera, materials, kit, model }
// (tests and lab pages do this); otherwise the modules are imported from their agreed paths.

import { hash, stream } from '../../core/util/rng.js';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** @returns {number[] | null} */
export function toPoint(p) {
  if (typeof p === 'function') return toPoint(p());
  if (Array.isArray(p) || ArrayBuffer.isView(p)) return p.length >= 3 ? [p[0], p[1], p[2]] : p.length === 2 ? [p[0], p[1], 0] : null;
  if (p && typeof p === 'object') {
    if (isNum(p.x) && isNum(p.y)) return [p.x, p.y, isNum(p.z) ? p.z : 0];
    if (p.at || p.pos || p.position || p.point) return toPoint(p.at ?? p.pos ?? p.position ?? p.point);
  }
  return null;
}

const isModel = (m) => Boolean(m && m.geometry?.isBufferGeometry && typeof m.strokeLines === 'function');

function builderOf(lib, name) {
  if (!lib) return null;
  const table = lib.PROPS ?? lib.props ?? lib.registry ?? lib.REGISTRY ?? lib.BUILDERS ?? lib.default;
  const entry = (typeof lib.getProp === 'function' && lib.getProp(name)) || (table instanceof Map ? table.get(name) : table?.[name]) || null;
  if (typeof entry === 'function') return entry;
  if (typeof entry?.build === 'function') return (p, rng) => entry.build(p, rng);
  return null;
}

/**
 * The drawable Model (js/scene/props/model.js) of one actor. The props module may hand back a
 * finished Model or the raw B.3 record { parts, anchors, ... }; a raw record is assembled here.
 * @param {object} libs @param {object} spec an Actor of mu-scene/1
 * @param {(material: string, tone?: string) => object} paint @param {string} seedId
 * @returns {object | null} null when no builder knows the prop
 */
export function modelFor(libs, spec, paint, seedId) {
  const lib = libs.props;
  const name = spec.prop;
  const p = { ...(spec.p ?? {}) };
  if (name === 'relief') { p.glyph = spec.glyph; p.name = spec.name; }
  if (spec.name && p.label === undefined) p.label = spec.name;
  const seed = hash(seedId);
  const rng = stream(seedId);
  let got = null;
  if (lib) {
    if (typeof lib.hasProp === 'function' && !lib.hasProp(name)) return null;
    // js/scene/props: makeProp(name, p, { seed, paint }) -> Model. Other shapes are for stand-in libraries.
    if (typeof lib.makeProp === 'function') got = lib.makeProp(name, p, { seed: seedId, paint });
    else {
      for (const fn of ['buildModel', 'createModel', 'makeModel']) {
        if (typeof lib[fn] !== 'function') continue;
        got = lib[fn](name, p, { paint, seed, rng, size: p.size ?? 1 });
        if (got) break;
      }
      if (!got && typeof lib.buildProp === 'function') got = lib.buildProp(name, p, seedId);
      if (!got) { const build = builderOf(lib, name); if (build) got = build(p, rng); }
    }
  }
  if (!got) return null;
  if (isModel(got)) return got;
  if (isModel(got.model)) return got.model;
  if (Array.isArray(got.parts)) return libs.model.assemble(name, got, paint, { size: p.size ?? 1 });
  return null;
}

/** Find a kernel by name in js/core/sim. */
export function kernelOf(lib, name) {
  if (!lib || !name) return null;
  const table = lib.KERNELS ?? lib.kernels ?? lib.registry ?? lib.default;
  return (typeof lib.kernelOf === 'function' && lib.kernelOf(name)) || (typeof lib.getKernel === 'function' && lib.getKernel(name))
    || (table instanceof Map ? table.get(name) : table?.[name]) || lib[name] || null;
}

async function tryImport(path) {
  try { return await import(path); } catch (err) { return { __missing: err instanceof Error ? err.message : String(err) }; }
}

/**
 * Load the neighbour libraries, each one optional. A missing library is reported in `missing`
 * and the runtime does without it where it can (own layout, no kernel); the camera director,
 * the materials, the kit and the model assembler are required (js/scene/index.js build()).
 * @param {object} [given] ctx.libs
 */
export async function loadLibs(given = {}) {
  const want = {
    props: '../props/index.js', places: '../places/index.js', materials: '../materials.js', kit: '../kit/index.js', model: '../props/model.js',
    sim: '../../core/sim/index.js', layout: '../../core/scene/places.js', camera: '../camera/index.js', input: '../camera/input.js',
  };
  const libs = {};
  const missing = {};
  await Promise.all(Object.entries(want).map(async ([name, path]) => {
    if (given[name] !== undefined) { libs[name] = given[name]; return; }
    const mod = await tryImport(new URL(path, import.meta.url).href);
    if (mod.__missing) { libs[name] = null; missing[name] = mod.__missing; } else libs[name] = mod;
  }));
  return { libs, missing };
}
