/**
 * Runtime of a compiled, structure-faithful part (assets/parts/<id>.json + .bin, written by tools/parts).
 * Each subunit is drawn twice, linked: its secondary structure (helix tubes on fitted axes, thin loops and
 * strands) inside its true low-resolution envelope (subunits.js). A large globular domain therefore never
 * reads as a lump: the fold shows through the shell. Units: nanometres.
 *
 * What a body built here offers the stage:
 *   paths       named polylines through the part's own geometry (meta.paths), in the part's frame
 *   features    named site markers; setFeatures(names | null) draws only the named ones (null: all)
 *   setClip     a section plane of the body's own (the `slice` lift), with solid cut faces
 *   set({ turning })  parts with a rotor turn it about the membrane normal
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball, lathe, mesh } from '../_prim/index.js';
import { QUANTUM_NM, FORMAT, unpackGroup, segmentsOf } from './format.js';
import { createSectionFaces } from './section.js';
import { addSubunits } from './subunits.js';
import { siteDetail } from './site-detail.js';
import { attachLooks } from '../looks/compiled-looks.js';
import { buildFold } from './fold-part.js';

const FOOTPRINT_BAND_NM = 1.9;

const cache = new Map();

export const LOAD_TIMEOUT_MS = 15000;

/**
 * The fold and atoms of a part drawn in the approved design (fold-part.js), or null: a part without them keeps the
 * shells and glyphs of this file. A fold file that is there but malformed is an error, not a silent fallback.
 */
async function fetchFold(id, base, signal) {
  const [j, b] = await Promise.all([fetch(new URL(`${id}.fold.json`, base), { signal }), fetch(new URL(`${id}.atoms.bin`, base), { signal })]);
  if (!j.ok || !b.ok) return null;
  const json = await j.json();
  if (json.format !== 'mu-fold/1') throw new Error(`fold of "${id}" has format ${json.format}, expected mu-fold/1`);
  const atoms = await b.arrayBuffer();
  if (atoms.byteLength !== json.atoms * 8) throw new Error(`atoms of "${id}": ${atoms.byteLength} bytes for ${json.atoms} atoms`);
  return { json, atoms };
}

async function fetchPart(id, base, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`timed out after ${timeoutMs} ms`)), timeoutMs);
  try {
    const [metaResponse, binResponse] = await Promise.all([
      fetch(new URL(`${id}.json`, base), { signal: controller.signal }),
      fetch(new URL(`${id}.bin`, base), { signal: controller.signal }),
    ]);
    if (!metaResponse.ok || !binResponse.ok) throw new Error(`compiled part "${id}" could not be loaded`);
    const meta = await metaResponse.json();
    if (meta.format !== FORMAT) throw new Error(`compiled part "${id}" has format ${meta.format}, expected ${FORMAT}`);
    const buffer = await binResponse.arrayBuffer();
    return { meta, buffer, fold: await fetchFold(id, base, controller.signal) };
  } catch (error) {
    if (controller.signal.aborted) throw new Error(`compiled part "${id}" timed out after ${timeoutMs} ms`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch and validate a compiled part. Cached by id; a failed load is not remembered. */
export function loadCompiled(id, base = new URL('../../../assets/parts/', import.meta.url), { timeoutMs = LOAD_TIMEOUT_MS } = {}) {
  if (!/^[\w-]+$/.test(id)) return Promise.reject(new Error(`bad part id "${id}"`));
  if (!cache.has(id)) {
    const loading = fetchPart(id, base, timeoutMs);
    cache.set(id, loading);
    loading.catch(() => { if (cache.get(id) === loading) cache.delete(id); });
  }
  return cache.get(id);
}

/** Points of the part that lie in the membrane band, as [x, z] pairs: what the bilayer must make room for. */
function footprintOf(meta, buffer) {
  const out = [];
  for (const group of meta.groups) {
    const { positions } = unpackGroup(group, buffer);
    for (let i = 0; i < positions.length; i += 15) {
      if (Math.abs(positions[i + 1] * QUANTUM_NM) < FOOTPRINT_BAND_NM) out.push([positions[i] * QUANTUM_NM, positions[i + 2] * QUANTUM_NM]);
    }
    // The shell is hollow: the fold inside it (helices through the membrane) fills the middle of the footprint.
    for (const segment of segmentsOf(group, buffer)) {
      for (const p of segment.points) if (Math.abs(p[1]) < FOOTPRINT_BAND_NM) out.push([p[0], p[2]]);
    }
  }
  return out;
}

function poreTube(ctx, pore, extent) {
  const profile = pore.radius
    .map((r, i) => [Math.max(r, 0.02), pore.from[1] + i * pore.step])
    .filter(([r, y]) => r < 0.9 && y >= extent[0] && y <= extent[1]);
  const material = ctx.mat('envelope', { colour: 0x2f8fe0, flat: 0.55, lifted: 0.3 });
  const tubeMesh = mesh(lathe(profile, { filletAll: false, segments: 24 }), material, { cast: false, receive: false });
  tubeMesh.renderOrder = 2;
  tubeMesh.name = 'pore';
  return { tubeMesh, material };
}

const MARKERS = Object.freeze({ cluster: { radius: 0.3, colour: 0xb5482f }, pigment: { radius: 0.32, colour: 0x3fa85a }, quinone: { radius: 0.27, colour: 0xc99a2e } });

/** Site markers as named features: Map of name -> mesh. `rotor` takes the ones that turn with the rotor. */
export function addSites(ctx, parents, meta) {
  const features = new Map();
  // Markers are the body's own, so the body's slice plane cuts them with it: none floats in removed space.
  const owner = ctx.bodyId ?? meta.id;
  const materials = new Set();
  const own = (substance, colour) => { const m = ctx.mat(substance, { colour, owner }); materials.add(m); return m; };
  const dots = (points, radius, substance, colour, name, parent = parents.fixed) => {
    if (!points?.length) return undefined;
    const m = new THREE.InstancedMesh(ball(radius, 10, 8), own(substance, colour), points.length);
    const d = new THREE.Object3D();
    points.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.name = name;
    m.raycast = () => {};
    parent.add(m);
    features.set(name, m);
    return m;
  };
  const s = meta.sites ?? {};
  // K+ at its ionic radius (0.138 nm, Shannon 1976). The carbonyl oxygens that hold it are detail for the
  // cross-section: in the lit object they crowd the ions, so they are drawn in the diagram only.
  dots(s.ions, 0.138, 'ion', 0x8a4fd0, 'ions');
  const oxygens = dots(s.filterOxygens, 0.06, 'ion', 0xd0453a, 'filter-oxygens');
  if (oxygens) ctx.line.onlyWhenFlat(oxygens);
  dots(s.protonCarriers, 0.16, 'marker', 0xe0452f, 'proton-carriers', parents.rotor);
  dots(s.statorArginine ? [s.statorArginine.p] : [], 0.2, 'marker', 0x2f8fe0, 'stator-arginine');
  dots((s.nucleotides ?? []).map((n) => n.p), 0.42, 'marker', 0xf2d24a, 'nucleotide-sites');
  for (const marker of s.markers ?? []) {
    const look = MARKERS[marker.kind];
    if (!look) throw new RangeError(`unknown site marker kind "${marker.kind}"`);
    // A site the part carries atoms or ring planes for is drawn as those, not as a stand-in ball.
    const detail = siteDetail(marker, (colour) => own('marker', colour), look.colour);
    if (detail) { detail.name = marker.site; parents.fixed.add(detail); features.set(marker.site, detail); continue; }
    dots([marker.p], look.radius, 'marker', look.colour, marker.site);
  }
  return { features, materials: [...materials] };
}

const DEFAULT_TURNS_PER_S = 0.2;
const FACE_MARK_ORDER = 10000;   // after every cut face
const markMatrix = new THREE.Matrix4();
/** A cofactor drawn as atoms is set over the cut face when its centre lies this close to the plane (nm). */
const GROUP_FACE_REACH_NM = 1.0;

/**
 * Site marks that lie in the cut are drawn on the cut face (over it, unclipped), so that the sites of a
 * sectioned ring can be counted on the section; marks elsewhere stay the body's own and are cut with it.
 * @returns {{ mark: (cutting: boolean) => void, dispose: () => void }}
 */
export function faceMarks(group, features, slice) {
  const centre = new THREE.Vector3();
  const faceMaterials = [];
  const box = new THREE.Box3();
  function markGroup(g, cutting) {
    box.setFromObject(g).getCenter(centre);
    const onFace = cutting && Math.abs(slice.distanceToPoint(centre)) <= GROUP_FACE_REACH_NM;
    g.traverse((m) => {
      if (!m.isMesh) return;
      const base = m.userData.baseMaterial ?? (m.userData.baseMaterial = m.material);
      if (onFace && !m.userData.faceMaterial) {
        const over = base.clone();
        over.clippingPlanes = null;
        over.depthTest = false;
        m.userData.faceMaterial = over;
        faceMaterials.push(over);
      }
      m.material = onFace ? m.userData.faceMaterial : base;
      m.renderOrder = onFace ? FACE_MARK_ORDER : 0;
    });
  }
  function mark(cutting) {
    group.updateWorldMatrix(true, true);
    for (const m of features.values()) {
      // A site drawn as its own atoms or ring planes (site-detail.js) is a group. Within a nanometre of the cut
      // it is drawn whole over the cut face (a cofactor half removed by the plane would be unreadable).
      if (!m.isInstancedMesh) { markGroup(m, cutting); continue; }
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      const reach = m.geometry.boundingSphere.radius * 2;
      let onFace = cutting;
      for (let i = 0; onFace && i < m.count; i += 1) {
        m.getMatrixAt(i, markMatrix);
        centre.setFromMatrixPosition(markMatrix).applyMatrix4(m.matrixWorld);
        onFace = Math.abs(slice.distanceToPoint(centre)) <= reach;
      }
      const base = m.userData.baseMaterial ?? (m.userData.baseMaterial = m.material);
      if (onFace && !m.userData.faceMaterial) {
        const over = base.clone();
        over.clippingPlanes = null;
        over.depthTest = false;
        m.userData.faceMaterial = over;
        faceMaterials.push(over);
      }
      m.material = onFace ? m.userData.faceMaterial : base;
      m.renderOrder = onFace ? FACE_MARK_ORDER : 0;
    }
  }
  return { mark, dispose() { for (const m of faceMaterials) m.dispose(); } };
}

/** build(ctx, params, ends, data) with data = { meta, buffer } from loadCompiled. ctx.bodyId names the body. */
export function build(ctx, params, ends, data) {
  if (!data) throw new Error('a compiled part needs its data loaded first');
  const { meta, buffer } = data;
  if (data.fold) {
    const body = buildFold(ctx, { meta, fold: data.fold, addSites, faceMarks });
    return { ...body, footprint: body.footprint.length ? body.footprint : footprintOf(meta, buffer) };
  }
  const group = new THREE.Group();
  // What turns (a rotor) hangs from its own pivot on the membrane normal; everything else is fixed.
  const rotor = new THREE.Group();
  rotor.name = 'rotor';
  group.add(rotor);
  const parents = { fixed: group, rotor };
  // The body's own section plane (the `slice` lift). Open until the stage sets it.
  const slice = new THREE.Plane(new THREE.Vector3(0, 0, -1), ctx.line.open);
  const back = new THREE.Plane(new THREE.Vector3(0, 0, -1), ctx.line.open);
  const { owned, asideWhenCut, axes, loopMeshes, rotorHelices } = addSubunits(ctx, parents, meta, buffer, slice);
  const sectionFaces = createSectionFaces(axes);
  group.add(sectionFaces.group);
  const toLocal = new THREE.Matrix4();
  let cutNow = false;
  /** Stand the helices' cut faces on the slice as it is now (in the body's own frame, the rotor as it has turned). */
  function faceTheCut() {
    if (!cutNow) { sectionFaces.hide(); return; }
    group.updateWorldMatrix(true, false);
    rotor.updateMatrix();
    sectionFaces.show(slice.clone().applyMatrix4(toLocal.copy(group.matrixWorld).invert()), rotor.matrix);
  }
  if (meta.pore) {
    const pore = poreTube(ctx, meta.pore, meta.extent);
    group.add(pore.tubeMesh);
    owned.push(pore.material);
  }
  const sites = addSites(ctx, parents, meta);
  const features = sites.features;
  owned.push(...sites.materials);
  const marks = faceMarks(group, features, slice);
  const top = meta.extent[1];
  const spin = { rate: 0, angle: 0 };
  // Two looks: the real shape (all of the above) and the author's diagram, set by one realism value per body.
  const looks = attachLooks(ctx, { group, rotor, features, owned, siteMaterials: sites.materials, meta, buffer, owner: ctx.bodyId ?? meta.id });

  return {
    group,
    /** The materials are this body's own: give them back when it goes (they are not shared). */
    dispose() { for (const m of [...owned, ...looks.owned]) ctx.release?.(m); marks.dispose(); sectionFaces.dispose(); },
    /** The body's two looks: look.set(r) with r in 0..1 (0 the diagram, 1 the real shape), look.info(). */
    look: looks.api,
    anchor: [0, top + 0.6, 0],
    footprint: footprintOf(meta, buffer),
    sheet: { id: meta.id, fidelity: meta.fidelity, source: `${meta.source.database} ${meta.source.entry}`, licence: meta.source.licence, state: meta.source.state, unverified: meta.unverified ?? [], rotation: meta.rotation ?? null, section: meta.section ?? null },
    paths: meta.paths ?? {},
    features: [...features.keys()],
    /** Draw only the named site markers; null draws them all (a spec that declares no features). */
    setFeatures(names) { for (const [name, m] of features) m.visible = names === null || names.has(name); },
    /** Where a named site marker stands, in the part's own frame (nm), or null: a label is placed beside it. */
    siteAt(name) {
      const marker = (meta.sites?.markers ?? []).find((x) => x.site === name);
      return marker ? [...marker.p] : null;
    },
    /** Cut the body by a plane in world space ({ normal, constant }), or stop cutting it (null). */
    setClip(plane) {
      if (plane) { slice.normal.set(...plane.normal); slice.constant = plane.constant; } else slice.constant = ctx.line.open;
      // A slab: a second plane behind the cut face, so only a slice of the body stays (plane.slab), or open.
      if (plane?.slab) { back.normal.set(...plane.slab.normal); back.constant = plane.slab.constant; } else { back.normal.set(0, 0, -1); back.constant = ctx.line.open; }
      // A cut is made to see inside: the translucent shells would veil the cut fold, so they step aside while
      // the body is cut (the solid surfaces stay, with their cut faces; each cut helix shows its own round
      // face). Nothing is added.
      const cutting = Boolean(plane && plane.cutting);
      for (const o of asideWhenCut) o.visible = !cutting;
      // Thin loops seen past a section are shards: they step aside with the shells. In a slab read down the
      // rotor's axis each rotor helix IS its round face, so the tube stubs left in the slab step aside too.
      for (const loops of loopMeshes) loops.userData.cutAside = cutting;
      for (const fold of rotorHelices) fold.userData.cutAside = cutting && Boolean(plane.slab);
      for (const m of [...loopMeshes, ...rotorHelices]) m.layers[m.userData.cutAside ? 'disable' : 'enable'](0);
      for (const m of owned) {
        const planes = [...(m.userData.basePlanes ?? []), slice, back];
        if (m.clippingPlanes?.length !== planes.length) m.needsUpdate = true;
        m.clippingPlanes = planes;
      }
      marks.mark(cutting);
      looks.force(cutting);   // a cut is of the real model: the diagram has no inside
      cutNow = cutting;
      faceTheCut();
    },
    /** How many helix cut faces stand on the slice now (for tests and the shot tool). */
    sectionFaces: () => sectionFaces.count(),
    /** The middles of those faces, in the body's own frame: a view of the section is framed on them. */
    sectionPoints: () => sectionFaces.centres(),
    set(next = {}) {
      if (next.turning === undefined) return;
      if (!meta.rotation) return;
      spin.rate = next.turning === true ? DEFAULT_TURNS_PER_S : Number(next.turning) || 0;
    },
    /** A rotor that keeps turning is motion, not a transition. */
    changing: () => false,
    update(dt) {
      if (!spin.rate) return false;
      spin.angle += Math.max(0, dt) * spin.rate * Math.PI * 2;
      // Synthesis turns towards increasing atan2(z, x), which is a negative turn about +y.
      rotor.rotation.y = -spin.angle;
      looks.spin(-spin.angle);
      if (cutNow) faceTheCut();
      return true;
    },
  };
}
