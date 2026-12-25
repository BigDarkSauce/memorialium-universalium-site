/**
 * A structure part in the owner-approved design (2026-11-17, docs/rebuild/look/probe-real): two looks of one body,
 * blended by its realism. The diagram has two modes (look.mode):
 *   textbook  the default: authored shapes placed and sized from the structure (rounded bodies, the stalk and arm as tubes
 *             along their longest helix, transmembrane helices on their measured axes, schematic half-channels).
 *   fold      each chain's own fold (helices as tubes on their measured axes, strands as arrows, loops as threads that
 *             wait for the lit object), at true scale.
 *   Both are tinted per subunit and inked in the flat pose.
 *   real     every heavy atom of the deposited model (atoms.js). Nothing smoothed, no envelope.
 * Used for a part whose assets/parts/<id>.fold.json and <id>.atoms.bin exist (written by
 * docs/rebuild/look/probe-real/3d/build.mjs); other compiled parts keep build.js. The body offers the stage the same
 * things build.js does: paths, features, the slice with helix cut faces and site marks on the face, a turning rotor.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { mesh } from '../_prim/index.js';
import { cartoonArrays, drawingArrays, channelArrays as channelGeometry } from '../../core/fold/geometry.js';
import { createSectionFaces } from './section.js';
import { colourOf } from './subunit-geometry.js';
import { createLayers } from '../looks/layers.js';
import { sourceLine } from '../../core/look/realism.js';
import { atomMaterial, atomMesh } from './atoms.js';

const DEFAULT_TURNS_PER_S = 0.2;
const OUTLINE_PX = 1.2;
const FLAT_INK = 0.86;
/** The 2D proof strokes each shape in its own colour darkened by half: px of that line in the lesson. */
const BOOK_LINE_PX = 2.2;
const FOOTPRINT_BAND_NM = 1.9;
const FOOTPRINT_STRIDE = 6;
/** Water for the schematic half-channels (ATP synthase subunit a), deepened so it reads on paper. */
const CHANNEL_COLOUR = 0x9cc4c8;

/** Non-indexed triangles of several parts, one `color` attribute (linear RGB, as mergeTinted writes it). */
function tinted(parts) {
  const total = parts.reduce((n, x) => n + x.p.length, 0);
  if (!total) return null;
  const position = new Float32Array(total); const normal = new Float32Array(total); const colour = new Float32Array(total);
  const c = new THREE.Color();
  let at = 0;
  for (const x of parts) {
    position.set(x.p, at); normal.set(x.n, at); c.setHex(x.colour);
    for (let i = at; i < at + x.p.length; i += 3) { colour[i] = c.r; colour[i + 1] = c.g; colour[i + 2] = c.b; }
    at += x.p.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  g.computeBoundingSphere();
  return g;
}

/** Non-indexed triangles with their own per-vertex colours (sRGB 0..1, the drawing's fills) into one geometry. */
function coloured(parts) {
  const list = parts.filter((x) => x && x.p.length);
  const total = list.reduce((n, x) => n + x.p.length, 0);
  if (!total) return null;
  const position = new Float32Array(total); const normal = new Float32Array(total); const colour = new Float32Array(total);
  const c = new THREE.Color(); let at = 0;
  for (const x of list) {
    position.set(x.p, at); normal.set(x.n, at);
    for (let i = 0; i < x.c.length; i += 3) { c.setRGB(x.c[i], x.c[i + 1], x.c[i + 2], THREE.SRGBColorSpace); colour[at + i] = c.r; colour[at + i + 1] = c.g; colour[at + i + 2] = c.b; }
    at += x.p.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); g.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  g.computeBoundingSphere();
  return g;
}

/** Chain id -> { colour, rotor } from the part's groups (the lesson's own grouping of the chains). */
function chainsOf(meta) {
  const out = new Map();
  for (const g of meta.groups) for (const ch of g.chains ?? []) out.set(ch, { colour: colourOf(g), rotor: g.role === 'rotor', group: g.id });
  return out;
}

/** Two groups that show and hide as one (a look has a fixed part and a part that turns with the rotor). */
function pair(a, b) {
  return {
    get visible() { return a.visible; },
    set visible(v) { a.visible = v; b.visible = v; },
    traverse(fn) { a.traverse(fn); b.traverse(fn); },
  };
}

function flatOf(arrays) { return { p: arrays.p, n: arrays.n }; }

/** The schematic half-channels as plain triangle arrays, in their water colour. */
function channelArrays(channels) { return { ...channelGeometry(channels), colour: CHANNEL_COLOUR }; }

/**
 * @param {object} ctx the stage's context (mat, release, line, scene, bodyId)
 * @param {{ meta: object, fold: { json: object, atoms: ArrayBuffer }, addSites: Function, faceMarks: Function }} data
 */
export function buildFold(ctx, data) {
  const { meta, fold, addSites, faceMarks } = data;
  const owner = ctx.bodyId ?? meta.id;
  const group = new THREE.Group();
  const rotor = new THREE.Group();
  rotor.name = 'rotor';
  group.add(rotor);
  const parents = { fixed: group, rotor };
  const slice = new THREE.Plane(new THREE.Vector3(0, 0, -1), ctx.line.open);
  const back = new THREE.Plane(new THREE.Vector3(0, 0, -1), ctx.line.open);
  const chains = chainsOf(meta);
  const owned = [];

  // ---- diagram: textbook and fold, each one tinted mesh (and one line) per parent; fold loops wait for the lit object
  const diagram = { fixed: new THREE.Group(), rotor: new THREE.Group() };
  diagram.fixed.name = 'diagram'; diagram.rotor.name = 'diagram';
  group.add(diagram.fixed); rotor.add(diagram.rotor);
  const modeGroups = { textbook: [], fold: [] };
  const holder = (where, mode) => { const g = new THREE.Group(); g.name = mode; diagram[where].add(g); modeGroups[mode].push(g); return g; };
  const holders = { textbook: { fixed: holder('fixed', 'textbook'), rotor: holder('rotor', 'textbook') }, fold: { fixed: holder('fixed', 'fold'), rotor: holder('rotor', 'fold') } };
  const solids = { fixed: [], rotor: [] }; const loops = { fixed: [], rotor: [] }; const books = { fixed: [], rotor: [] }; const lines = { fixed: [], rotor: [] };
  const drawn = drawingArrays(fold.json.drawing ?? { shapes: [] }, fold.json.depth ?? {}, fold.json.layouts ?? [{}]);
  const ringChain = (fold.json.drawing?.shapes ?? []).find((q) => q.k === 'column')?.chain ?? null;
  const axes = [];
  // the 2D proof's colour of each subunit (written by the build), used by every look so the lesson draws as the references do
  const fillHex = (sub, info) => (typeof sub.fill === 'string' ? parseInt(sub.fill.slice(1), 16) : info.colour);
  for (const sub of fold.json.subunits) {
    const base = chains.get(sub.chain);
    if (!base) continue;
    const info = { ...base, colour: fillHex(sub, base) };
    const where = info.rotor ? 'rotor' : 'fixed';
    const { solid, loops: thread } = cartoonArrays(sub);
    solids[where].push({ ...flatOf(solid), colour: info.colour });
    loops[where].push({ ...flatOf(thread), colour: info.colour });
    // the textbook is the approved 2D drawing of this chain, extruded (diagram.js drawingOf, js/core/fold drawingArrays)
    const mine = drawn.byChain.get(sub.chain);
    if (mine) { books[where].push(mine.body); lines[where].push(mine.lines); }
    if (sub.chain === ringChain) { books[where].push(drawn.still.body); lines[where].push(drawn.still.lines); }
    for (const g of sub.cartoon) if (g.k === 'H' && g.p.length >= 2) axes.push({ colour: info.colour, rotor: info.rotor, points: g.p });
  }
  if (fold.json.channels) solids.fixed.push(channelArrays(fold.json.channels)); // the textbook has the drawing's own channels
  const foldMaterial = ctx.mat('protein', { colour: 0xffffff, owner, tint: true });
  ctx.line.fill(foldMaterial, FLAT_INK); // the diagram's fill: each subunit's colour, a little darker so the fold reads on paper
  owned.push(foldMaterial);
  const pickables = [];
  // the textbook stays the 2D proof's drawing in every pose: flat fill, its own darker line, squiggles; never lit
  const bookMaterial = ctx.mat('protein', { colour: 0xffffff, owner, flat: true });
  owned.push(bookMaterial);
  // the 2D drawing is an uncut side view: the stage's section does not cut it (a body's own slice still does, in setClip)
  bookMaterial.userData.unclipped = true;
  // the squiggles stay on the bodies' faces where the stage's section cuts the diagram, as the 2D proof draws them on every body
  const squiggleMaterial = ctx.mat('protein', { colour: 0xffffff, owner: `${owner}:squiggles`, flat: true });
  squiggleMaterial.userData.unclipped = true;
  for (const where of ['fixed', 'rotor']) {
    const fg = tinted(solids[where]);
    if (fg) {
      const m = mesh(fg, foldMaterial, { cast: true, receive: true });
      m.name = 'fold'; holders.fold[where].add(m); ctx.line.outlineTinted(holders.fold[where], fg, OUTLINE_PX); pickables.push(m);
    }
    const bg = coloured(books[where]);
    if (bg) {
      const m = mesh(bg, bookMaterial, { cast: false, receive: false });
      m.name = 'textbook'; holders.textbook[where].add(m); ctx.line.outlineTinted(holders.textbook[where], bg, BOOK_LINE_PX, { always: true }); pickables.push(m);
    }
    const sg = coloured(lines[where]);
    if (sg) { const m = mesh(sg, squiggleMaterial, { cast: false, receive: false }); m.name = 'squiggles'; holders.textbook[where].add(m); }
    const lg = tinted(loops[where]);
    if (lg) {
      const m = mesh(lg, foldMaterial, { cast: false, receive: false });
      m.name = 'loops';
      ctx.line.onlyWhenLit(m);
      holders.fold[where].add(m);
    }
  }
  let mode = 'textbook';
  const setMode = (m) => { mode = m === 'fold' ? 'fold' : 'textbook'; for (const [k, gs] of Object.entries(modeGroups)) for (const g of gs) g.visible = k === mode; };
  setMode(mode);

  // ---- real: every heavy atom, split into what stands and what turns
  const n = fold.json.atoms;
  const pos16 = new Int16Array(fold.atoms, 0, n * 3);
  const flags8 = new Uint8Array(fold.atoms, n * 7, n);
  const subOfAtom = new Uint8Array(fold.atoms, n * 6, n);
  const keep = { fixed: [], rotor: [] };
  const colourBySub = fold.json.subunits.map((s) => { const b = chains.get(s.chain); return b ? { ...b, colour: fillHex(s, b) } : null; });
  for (let i = 0; i < n; i += 1) {
    const info = colourBySub[subOfAtom[i]];
    if (!info) continue;
    keep[info.rotor ? 'rotor' : 'fixed'].push(i);
  }
  const real = { fixed: new THREE.Group(), rotor: new THREE.Group() };
  real.fixed.name = 'real'; real.rotor.name = 'real';
  group.add(real.fixed); rotor.add(real.rotor);
  const atomMaterials = [];
  const c = new THREE.Color();
  for (const where of ['fixed', 'rotor']) {
    const idx = keep[where];
    if (!idx.length) continue;
    const positions = new Float32Array(idx.length * 3); const colours = new Float32Array(idx.length * 3); const flags = new Float32Array(idx.length);
    idx.forEach((a, k) => {
      for (let j = 0; j < 3; j += 1) positions[k * 3 + j] = pos16[a * 3 + j] * 0.001;
      c.setHex(colourBySub[subOfAtom[a]].colour);
      colours[k * 3] = c.r; colours[k * 3 + 1] = c.g; colours[k * 3 + 2] = c.b;
      flags[k] = flags8[a];
    });
    const material = atomMaterial();
    atomMaterials.push(material);
    real[where].add(atomMesh(positions, colours, flags, material));
  }

  // ---- what both looks share: helix cut faces on the slice, site markers, the look itself
  const sectionFaces = createSectionFaces(axes);
  group.add(sectionFaces.group);
  const sites = addSites(ctx, parents, meta);
  const features = sites.features;
  owned.push(...sites.materials);
  const marks = faceMarks(group, features, slice);
  const layers = createLayers({ real: pair(real.fixed, real.rotor), realMaterials: atomMaterials, diagram: { group: pair(diagram.fixed, diagram.rotor), materials: [foldMaterial, bookMaterial, squiggleMaterial] }, hasReal: true, markers: [...features.values()] });
  const line = sourceLine({ source: `${meta.source.database} ${meta.source.entry}`, licence: meta.source.licence, state: meta.source.state }, owner);
  const source = line ? { ...line, entry: meta.source.entry, database: meta.source.database } : null;
  const ringCount = meta.groups.filter((g) => g.role === 'rotor' && /^c\.\d+$/.test(g.id)).length || null;

  const toLocal = new THREE.Matrix4();
  let cutNow = false;
  function faceTheCut() {
    if (!cutNow) { sectionFaces.hide(); return; }
    group.updateWorldMatrix(true, false);
    rotor.updateMatrix();
    sectionFaces.show(slice.clone().applyMatrix4(toLocal.copy(group.matrixWorld).invert()), rotor.matrix);
  }
  const spin = { rate: 0, angle: 0 };
  const footprint = [];
  for (let i = 0; i < n; i += FOOTPRINT_STRIDE) {
    if (!colourBySub[subOfAtom[i]]) continue;
    const y = pos16[i * 3 + 1] * 0.001;
    if (Math.abs(y) < FOOTPRINT_BAND_NM) footprint.push([pos16[i * 3] * 0.001, pos16[i * 3 + 2] * 0.001]);
  }
  for (const m of atomMaterials) m.clippingPlanes = [ctx.line.section, slice, back];

  return {
    group,
    dispose() { for (const m of [...owned, squiggleMaterial]) ctx.release?.(m); for (const m of atomMaterials) m.dispose(); marks.dispose(); sectionFaces.dispose(); },
    look: {
      realism: layers.get,
      effective: layers.effective,
      set(r) { return layers.set(r); },
      /** The diagram's mode: 'textbook' (default) or 'fold'. */
      mode(m) { setMode(m); },
      info: () => ({ real: true, diagram: true, basis: 'structure', atoms: true, modes: ['textbook', 'fold'], mode, source, ringCount, realism: layers.get(), effective: layers.effective() }),
    },
    anchor: [0, meta.extent[1] + 0.6, 0],
    footprint,
    sheet: { id: meta.id, fidelity: meta.fidelity, source: `${meta.source.database} ${meta.source.entry}`, licence: meta.source.licence, state: meta.source.state, unverified: meta.unverified ?? [], rotation: meta.rotation ?? null, section: meta.section ?? null },
    paths: meta.paths ?? {},
    features: [...features.keys()],
    setFeatures(names) { for (const [name, m] of features) m.visible = names === null || names.has(name); },
    siteAt(name) {
      const marker = (meta.sites?.markers ?? []).find((x) => x.site === name);
      return marker ? [...marker.p] : null;
    },
    setClip(plane) {
      if (plane) { slice.normal.set(...plane.normal); slice.constant = plane.constant; } else slice.constant = ctx.line.open;
      if (plane?.slab) { back.normal.set(...plane.slab.normal); back.constant = plane.slab.constant; } else { back.normal.set(0, 0, -1); back.constant = ctx.line.open; }
      const cutting = Boolean(plane && plane.cutting);
      for (const m of owned) {
        const planes = [...(m.userData.basePlanes ?? []), slice, back];
        if (m.clippingPlanes?.length !== planes.length) m.needsUpdate = true;
        m.clippingPlanes = planes;
      }
      marks.mark(cutting);
      layers.force(cutting); // a cut is of the real model: the diagram has no inside
      cutNow = cutting;
      faceTheCut();
    },
    sectionFaces: () => sectionFaces.count(),
    sectionPoints: () => sectionFaces.centres(),
    set(next = {}) {
      if (next.turning === undefined || !meta.rotation) return;
      spin.rate = next.turning === true ? DEFAULT_TURNS_PER_S : Number(next.turning) || 0;
    },
    changing: () => false,
    update(dt) {
      if (!spin.rate) return false;
      spin.angle += Math.max(0, dt) * spin.rate * Math.PI * 2;
      rotor.rotation.y = -spin.angle; // synthesis turns towards increasing atan2(z, x): a negative turn about +y
      if (cutNow) faceTheCut();
      return true;
    },
    /** For tests and the shot tool: what each look is made of. */
    probe: () => ({ atoms: keep.fixed.length + keep.rotor.length, pickables: pickables.length }),
  };
}
