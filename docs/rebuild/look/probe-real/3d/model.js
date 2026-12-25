// A complex as scene objects: the real layer (every heavy atom as a sphere impostor, one draw call), the diagram layer
// (per subunit: rounded bodies, helix tubes, cofactor marks, inked by inverted hull), the assumed membrane slab, and the
// per-subunit state (user move, realism, ghost, highlight). Geometry is in the frame of the data files (nm, y = membrane normal).
import * as THREE from 'three';
import { Builder, superellipsoid, octahedron, prism, torus, box, basis, frameFromY, spline, tube, ribbon } from './geo.js';
import { bodyMaterial, hullMaterial, slabMaterial, atomMaterial, shared } from './gl.js';
import { fillOf, mix } from '../palette.mjs';
import { drawingArrays } from '../../../../../js/core/fold/geometry.js';

const HULL_SCALE = 1.18;
const MADDER = '#b5482f'; const CHL_RING = '#e9f0c4'; const QUINONE = '#cfd6ea'; const HEME = '#f7f2e7'; const FES = '#e9d9a8'; const DIAMOND = '#c99a2e';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export function subColor(id, s, night) {
  let c = fillOf(id, s.group);
  if (s.group === 'c-ring') c = s.i % 2 ? '#6a76a6' : '#7a86b4'; // the 2D proof's ring colour, alternating so the 14 columns stay countable
  else if (s.group === 'small') { const k = s.i % 2; c = mix(c, k ? '#ffffff' : '#1d1a26', 0.09); }
  return night ? mix(c, '#ffffff', 0.1) : c;
}

function partMatrix(c, ax, k = 1) { return basis(c, ax[0].map((v) => v * k), ax[1].map((v) => v * k), ax[2].map((v) => v * k)); }
const scaleM = (m, k) => m.map((v, i) => (i < 12 ? v * k : v));

// The diagram body of a subunit is its own secondary structure, drawn the textbook way: every helix a striped cylinder on its
// measured axis (pitch stripes 0.54 nm apart), every strand a flat arrow, every loop a thin tube on the C-alpha trace. Nothing is
// smoothed into an envelope; the shape is the chain's own. Vertex colour = (shade, lift to white, 0) applied to the subunit colour.
export const CARTOON = { helixR: 0.3, coilR: 0.07, strandW: 0.44, strandT: 0.11, headW: 0.78, headLen: 0.42 };
function addCartoon(hb, ob, s, lb) {
  for (const g of s.cartoon ?? []) {
    if (g.k === 'H') {
      const { pts } = spline(g.p, 3);
      hb.add(tube(pts, CARTOON.helixR, 10), identityM, [1, 0.16, 0]);
    } else if (g.k === 'E') {
      const { pts, vecs } = spline(g.p, 4, g.nrm);
      let L = 0; for (let i = 1; i < pts.length; i += 1) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      const head = Math.min(CARTOON.headLen, L * 0.45); const t0 = 1 - head / Math.max(L, 1e-6);
      const w = (t) => (t < t0 ? CARTOON.strandW : CARTOON.headW * (1 - (t - t0) / Math.max(1 - t0, 1e-6)) + 0.02);
      ob.add(ribbon(pts, w, CARTOON.strandT, vecs), identityM, [1.04, 0.05, 0]);
    } else {
      const { pts } = spline(g.p, 3);
      lb.add(tube(pts, CARTOON.coilR, 6), identityM, [0.92, 0.3, 0]);
    }
  }
}
const identityM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
/** A non-indexed part from js/core/fold (no uv) in the Builder's shape. */
const flatPart = (a) => ({ p: a.p, n: a.n, uv: new Float32Array((a.p.length / 3) * 2), i: Uint32Array.from({ length: a.p.length / 3 }, (_, k) => k) });
export const CHANNEL = '#9cc4c8'; // water, deepened so it reads on paper
/** Schematic half-channels (ATP synthase subunit a): a water tube along each path, an arrowhead where protons leave it. */
function addChannels(b, ch) {
  for (const c of ch.paths) {
    const { pts } = spline(c.p, 8);
    b.add(tube(pts, 0.16, 12), identityM, [1, 0, 0]);
    const e = c.p[c.p.length - 1]; const f = c.p[c.p.length - 2]; const L = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]) || 1;
    const u = [(e[0] - f[0]) / L, (e[1] - f[1]) / L, (e[2] - f[2]) / L]; const at = (k) => [e[0] + u[0] * k, e[1] + u[1] * k, e[2] + u[2] * k];
    b.add(tube([at(-0.02), at(0.12), at(0.26), at(0.4)], (t) => 0.3 * (1 - t) + 0.01, 12), identityM, [1, 0, 0]);
  }
}

/** Cofactor marks of one subunit, as { solid, hull } builders. ms scales every mark (1 = the drawn size, not the atoms' size). */
function addMarks(sb, hb, data, s, ms) {
  const put = (part, m, col) => { sb.add(part, m, rgb(col)); hb.add(part, scaleM(m, HULL_SCALE), [0, 0, 0]); };
  const at = (p, f = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], k = 1) => basis(p, f[0].map((v) => v * k), f[1].map((v) => v * k), f[2].map((v) => v * k));
  for (const c of data.marks) {
    if (c.s !== s.i) continue;
    const f = frameFromY(c.n);
    if (c.k === 'quinone') put(prism(6, 0.34 * ms, 0.1 * ms, 0.3), at(c.p, f), QUINONE);
    // heme as the 2D proof draws it: a madder square, a pale ring, the iron as a madder dot
    else if (c.k === 'heme') { put(prism(4, 0.42 * ms, 0.08 * ms, Math.PI / 4), at(c.p, f), MADDER); put(torus(0.17 * ms, 0.045 * ms), at(c.p, f), HEME); put(superellipsoid(0.08 * ms, 0.08 * ms, 0.08 * ms, 1, 1, 12, 8), at(c.p), MADDER); }
    else if (c.k === 'fes') put(box(0.17 * ms, 0.17 * ms, 0.17 * ms), at(c.p, frameFromY([0.3, 1, 0.5]), 1), FES);
    else if (c.k === 'pheo') put(torus(0.3 * ms, 0.055 * ms), at(c.p, f), QUINONE);
  }
  for (const c of data.chls) if (c.s === s.i) put(torus(0.14 * ms, 0.04 * ms), at(c.p, frameFromY(c.n)), CHL_RING); // 2D: r 3.4 px at 20 px per nm
  for (const c of data.pairMarks) if (c.s === s.i) put(octahedron(0.34 * ms, 0.46 * ms, 0.34 * ms), at(c.p), DIAMOND);
  if (data.oec && data.oec.s === s.i) {
    const R = { MN: [0.095, '#8a5a1c'], CA: [0.125, '#efd78f'], O: [0.075, '#b5482f'] };
    for (const a of data.oec.atoms) { const [r, col] = R[a.el] ?? [0.08, '#999999']; put(superellipsoid(r * ms, r * ms, r * ms, 1, 1, 12, 8), at(a.p), col); }
  }
}

/** A geometry from non-indexed arrays with per-vertex colour (js/core/fold drawingArrays). */
function coloured(a) {
  if (!a.p.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(a.n, 3));
  g.setAttribute('color', new THREE.BufferAttribute(a.c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((a.p.length / 3) * 2), 2));
  g.computeBoundingSphere(); return g;
}
function geometryOf(b) {
  const a = b.arrays(); const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(a.n, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(a.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(a.c, 3));
  g.setIndex(new THREE.BufferAttribute(a.i, 1)); g.computeBoundingSphere(); return g;
}

function disposeMeshes(list) { for (const m of list) { m.parent?.remove(m); } list.length = 0; }

/** (Re)build the diagram marks of a subunit. */
export function buildMarks(cx, sub, ms) {
  disposeMeshes(sub.markMeshes);
  const sb = new Builder(); const hb = new Builder();
  // another subject brings its own marks (opts.marks: [{ part, m, color }] in the subunit's frame); the four complexes keep addMarks
  if (cx.opts?.marks) for (const { part, m, color } of cx.opts.marks(cx.data, sub.meta, ms)) { sb.add(part, m, rgb(color)); hb.add(part, scaleM(m, HULL_SCALE), [0, 0, 0]); }
  else addMarks(sb, hb, cx.data, sub.meta, ms);
  if (sb.empty) return;
  const g = geometryOf(sb); const hg = geometryOf(hb);
  const solid = new THREE.Mesh(g, bodyMaterial(sub.u, '#ffffff', { vc: 1 }));
  const hull = new THREE.Mesh(hg, hullMaterial(sub.u, { scaled: true })); hull.userData.hull = true;
  const xray = new THREE.Mesh(g, bodyMaterial(sub.u, '#ffffff', { vc: 1, depthFunc: THREE.GreaterDepth })); // crisp, as the 2D proof draws marks over the bodies
  xray.renderOrder = 5; xray.userData.xray = true;
  for (const m of [solid, hull, xray]) { m.frustumCulled = false; m.userData.mark = true; sub.group.add(m); sub.markMeshes.push(m); }
  cx.markDirty = true;
}

// The diagram's membrane, drawn as the 2D proof draws it: lipids with a round head on each face and two tails reaching to the
// middle, flat filled, the head outlined in its own darker colour. A lattice 0.82 nm apart along the strip, left open wherever
// protein atoms stand in the membrane band, in the exact or in the pulled-apart layout. The thickness is the assumed slab.
const GHOST_PAPER = [0xf1 / 255, 0xe7 / 255, 0xd3 / 255]; // TOKEN.paper: what a dashed shape of the 2D proof shows inside
const LIPID_HEAD = '#e3b877'; const LIPID_TAIL = '#b98f4a'; const LIPID_RIM = '#8f6c1c'; // TOKEN.lipid, TOKEN.tail, the 2D head stroke
const LIPID_STEP = 0.9; const LIPID_CLEAR = 0.55; const LIPID_HEAD_R = 0.37; // the 2D proof: 18 px pitch, 7.4 px heads at 20 px per nm
// The membrane is drawn as the 2D proof draws it: a cut-away strip through the complex (two rows of lipids each side of its
// mid-plane in z), never a sheet in front of the protein. LIPID_DEPTH is that half-depth.
const LIPID_DEPTH = 0.2; // one row, as the 2D proof draws its single row of lipids
/** How far the strip runs past the slab's ends, nm: the 2D proof draws the bilayer on well beyond the protein. */
const LIPID_REACH = 3;
function buildBilayer(cx, data) {
  const half = data.halfSlab; const cell = 0.3; const occ = new Set(); const key = (x, z) => `${Math.round(x / cell)},${Math.round(z / cell)}`;
  const flags = []; let k = 0; const offs = [];
  for (const s of data.subunits) { for (let i = 0; i < s.atoms; i += 1) offs[k + i] = s.pulled; k += s.atoms; }
  void flags;
  for (let i = 0; i < cx.n; i += 1) {
    const y = cx.pos[i * 3 + 1]; if (Math.abs(y) > half) continue;
    const x = cx.pos[i * 3]; const z = cx.pos[i * 3 + 2]; const o = offs[i] ?? [0, 0, 0];
    for (const [px, pz] of [[x, z], [x + o[0], z + o[2]]]) {
      const R = Math.ceil(LIPID_CLEAR / cell);
      for (let a = -R; a <= R; a += 1) for (let b = -R; b <= R; b += 1) occ.add(key(px + a * cell, pz + b * cell));
    }
  }
  const sites = []; const bx = cx.slabBox; const zc = data.centre[2];
  // one row through the complex centre, heads touching, as the 2D proof draws it (a gap wherever protein stands)
  for (let x = bx.x[0] - LIPID_REACH; x <= bx.x[1] + LIPID_REACH; x += LIPID_STEP) if (!occ.has(key(x, zc))) sites.push([x, zc]);
  const g = new THREE.Group(); g.name = `${cx.id}-bilayer`;
  const headGeo = new THREE.SphereGeometry(LIPID_HEAD_R, 16, 10); const wave = []; for (let i = 0; i <= 24; i += 1) { const u = i / 24; wave.push([Math.sin(u * 2.5 * Math.PI) * 0.07, u - 0.5, 0]); }
  const tw = tube(wave, 0.035, 5); const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tw.p, 3)); tailGeo.setAttribute('normal', new THREE.BufferAttribute(tw.n, 3)); tailGeo.setIndex(new THREE.BufferAttribute(tw.i, 1));
  const heads = new THREE.InstancedMesh(headGeo, new THREE.MeshBasicMaterial({ color: LIPID_HEAD }), sites.length * 2);
  const rims = new THREE.InstancedMesh(headGeo, new THREE.MeshBasicMaterial({ color: LIPID_RIM, side: THREE.BackSide }), sites.length * 2);
  const tails = new THREE.InstancedMesh(tailGeo, new THREE.MeshBasicMaterial({ color: LIPID_TAIL }), sites.length * 4);
  const m = new THREE.Matrix4(); const yHead = half + 0.3; const tailLen = half - 0.1; // heads sit on the slab faces, tails reach the middle
  sites.forEach(([x, z], i) => {
    [1, -1].forEach((side, j) => {
      m.makeTranslation(x, side * yHead, z); heads.setMatrixAt(i * 2 + j, m);
      m.makeScale(1.1, 1.1, 1.1).setPosition(x, side * yHead, z); rims.setMatrixAt(i * 2 + j, m);
      [-0.13, 0.13].forEach((dx, t) => { m.makeScale(1, tailLen, 1).setPosition(x + dx, side * (yHead - LIPID_HEAD_R - tailLen / 2), z); tails.setMatrixAt(i * 4 + j * 2 + t, m); });
    });
  });
  for (const me of [heads, rims, tails]) { me.frustumCulled = false; me.raycast = () => {}; g.add(me); }
  g.userData.lipids = sites.length * 2;
  return g;
}

/**
 * opts (all optional; without them the four membrane complexes are built exactly as before):
 *   membrane: false   no slab and no drawn lipids (a soluble complex)
 *   textbook(meta)    the subunit's textbook diagram as { body, lines?, ghost? } ({ p, n, c } each) instead of the extruded 2D drawing
 *   colorOf(meta, night)  the subunit's colour instead of palette.mjs
 *   marks(data, meta, scale)  the subunit's marks as [{ part, m, color }] instead of the cofactor marks
 *   radii             eight sphere radii (nm), one per element slot of the atom flags, instead of gl.js ATOM_RADII
 */
export function buildComplex(id, data, bin, theme, opts = {}) {
  const n = data.atoms; const half = data.halfSlab;
  const group = new THREE.Group(); group.name = id;
  const cx = { id, data, group, subs: [], n, half, theme, opts, memReal: { value: 0 }, markScale: 1.5, markDirty: true, texDirty: true, matDirty: true, labelGroups: [] };

  // --- real layer
  const pos = new Int16Array(bin, 0, n * 3); const subIdx = new Uint8Array(bin, n * 6, n); const flags = new Uint8Array(bin, n * 7, n);
  cx.pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i += 1) cx.pos[i] = pos[i] * 0.001;
  const meta = new Uint8Array(n * 2); for (let i = 0; i < n; i += 1) { meta[i * 2] = subIdx[i]; meta[i * 2 + 1] = flags[i]; }
  cx.lipidAtoms = 0; for (let i = 0; i < n; i += 1) if (flags[i] & 16) cx.lipidAtoms += 1;
  const nSub = data.subunits.length;
  cx.texData = new Float32Array(nSub * 6 * 4);
  cx.tex = new THREE.DataTexture(cx.texData, nSub * 6, 1, THREE.RGBAFormat, THREE.FloatType);
  cx.tex.minFilter = THREE.NearestFilter; cx.tex.magFilter = THREE.NearestFilter; cx.tex.generateMipmaps = false; cx.tex.needsUpdate = true;
  const ag = new THREE.InstancedBufferGeometry();
  ag.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); ag.setIndex([0, 1, 2, 0, 2, 3]);
  ag.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3)); ag.setAttribute('aMeta', new THREE.InstancedBufferAttribute(meta, 2));
  ag.instanceCount = n; ag.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60);
  cx.atomMat = atomMaterial(cx.tex, cx.memReal, 0, opts.radii ?? null);
  cx.atoms = new THREE.Mesh(ag, cx.atomMat); cx.atoms.frustumCulled = false; cx.atoms.name = `${id}-atoms`; group.add(cx.atoms);
  // skin: the same instances drawn twice more (depth, then one blended colour layer); only C-alpha atoms, only where the diagram shows
  cx.skinMats = [atomMaterial(cx.tex, cx.memReal, 1, opts.radii ?? null), atomMaterial(cx.tex, cx.memReal, 2, opts.radii ?? null)];
  cx.skins = cx.skinMats.map((m, k) => { const me = new THREE.Mesh(ag, m); me.frustumCulled = false; me.renderOrder = 6 + k; me.name = `${id}-skin${k}`; group.add(me); return me; });

  // --- subunits
  const drawn = opts.textbook ? { byChain: new Map(), still: null } : drawingArrays(data.drawing ?? { shapes: [] }, data.depth ?? {}, data.layouts ?? [{}]);
  // shapes of no chain (the ring's collar) ride with the ring: its first column's chain
  const ringChain = (data.drawing?.shapes ?? []).find((q) => q.k === 'column')?.chain ?? null;
  let ringHost = null;
  let start = 0;
  for (const s of data.subunits) {
    const end = start + s.atoms;
    const sub = {
      i: s.i, id, meta: s, cx, start, end, group: new THREE.Group(), centroid: V3(s.centroid), color: opts.colorOf ? opts.colorOf(s, theme.night) : subColor(id, s, theme.night),
      real: { value: 0 }, ghost: { value: 1 }, hi: { value: 0 }, ink: { value: new THREE.Color(shared.uInk.value) },
      user: new THREE.Vector3(), quat: new THREE.Quaternion(), base: new THREE.Vector3(), M: new THREE.Matrix4(), Minv: new THREE.Matrix4(),
      markMeshes: [], bodyMeshes: [], boundR: 0,
    };
    sub.u = { real: sub.real, ghost: sub.ghost, hi: sub.hi, ink: sub.ink };
    if (s.chain === ringChain) ringHost = sub;
    for (let k = start; k < end; k += 1) { const dx = cx.pos[k * 3] - sub.centroid.x; const dy = cx.pos[k * 3 + 1] - sub.centroid.y; const dz = cx.pos[k * 3 + 2] - sub.centroid.z; sub.boundR = Math.max(sub.boundR, Math.hypot(dx, dy, dz)); }
    sub.group.matrixAutoUpdate = false; sub.group.name = `${id}-${s.chain}`;
    const hb = new Builder(); const ob = new Builder(); const lb = new Builder();
    addCartoon(hb, ob, s, lb);
    for (const [b, stripe, width, loop] of [[ob, 0, 1.3, false], [hb, 1, 1.6, false], [lb, 0, 0.9, true]]) {
      if (b.empty) continue;
      const g = geometryOf(b);
      const body = new THREE.Mesh(g, bodyMaterial(sub.u, sub.color, { stripe, shade: 1 })); const hull = new THREE.Mesh(g, hullMaterial(sub.u, { width })); hull.userData.hull = true;
      for (const m of [body, hull]) { m.frustumCulled = false; m.userData.loop = loop; m.userData.mode = 'fold'; sub.group.add(m); sub.bodyMeshes.push(m); }
    }
    // textbook: the approved 2D drawing of this chain, extruded (js/core/fold drawingArrays); its own fills per vertex
    const mine = opts.textbook ? opts.textbook(s) : drawn.byChain.get(s.chain) ?? null;
    const extra = sub === ringHost ? drawn.still : null;
    const merge2 = (a, b) => (!b || !b.p.length ? a : { p: Float32Array.from([...a.p, ...b.p]), n: Float32Array.from([...a.n, ...b.n]), c: Float32Array.from([...a.c, ...b.c]) });
    const bodyA = mine ? merge2(mine.body, extra?.body) : extra?.body; const lineA = mine?.lines;
    for (const [a, kind] of [[bodyA, 'body'], [lineA, 'helix'], [mine?.ghost, 'ghost']]) {
      const g = a ? coloured(a) : null;
      if (!g) continue;
      // as the 2D proof: the body flat in its fill with a heavy stroke of its own darker colour; squiggles in the fill lightened 55 %, no stroke
      // a ghost (dashed in the drawing): an outline on paper, its fill only a faint tint of its colour
      if (kind === 'ghost') { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) for (let k = 0; k < 3; k += 1) c[i + k] = c[i + k] * 0.15 + GHOST_PAPER[k] * 0.85; }
      const body = new THREE.Mesh(g, bodyMaterial(sub.u, '#ffffff', { vc: 1 }));
      const hull = new THREE.Mesh(g, hullMaterial(sub.u, { width: 2.6, hullMax: 0.14 })); hull.userData.hull = true;
      for (const m of kind === 'helix' ? [body] : [body, hull]) { m.frustumCulled = false; m.userData.mode = 'textbook'; m.userData.tone = kind; m.userData.fixedColor = true; sub.group.add(m); sub.bodyMeshes.push(m); }
    }
    if (data.channels && data.channels.s === s.i) {
      const cb = new Builder(); addChannels(cb, data.channels); const g = geometryOf(cb);
      const body = new THREE.Mesh(g, bodyMaterial(sub.u, CHANNEL, { shade: 1 })); const hull = new THREE.Mesh(g, hullMaterial(sub.u, { width: 1.6 })); hull.userData.hull = true;
      const xray = new THREE.Mesh(g, bodyMaterial(sub.u, CHANNEL, { shade: 1, ghostOverride: { value: 0.45 }, depthFunc: THREE.GreaterDepth })); xray.renderOrder = 5; xray.userData.xray = true;
      // the 3D channel arrows belong to the fold mode: the textbook has the drawing's own channels
      for (const me of [body, hull, xray]) { me.frustumCulled = false; me.userData.fixedColor = true; me.userData.channel = true; me.userData.mode = 'fold'; sub.group.add(me); sub.bodyMeshes.push(me); }
    }
    group.add(sub.group); cx.subs.push(sub); buildMarks(cx, sub, cx.markScale); start = end;
  }
  cx.subByChain = new Map(cx.subs.map((s) => [s.meta.chain, s]));
  if (opts.membrane === false) return cx; // a soluble complex: no slab, no lipids

  // --- membrane slab (assumed): covers the exact and pulled-apart footprint
  const ex = data.extent; const lo = [Math.min(ex.exact.lo[0], ex.pulled.lo[0]), Math.min(ex.exact.lo[2], ex.pulled.lo[2])]; const hi = [Math.max(ex.exact.hi[0], ex.pulled.hi[0]), Math.max(ex.exact.hi[2], ex.pulled.hi[2])];
  const pad = 1.4; cx.slabBox = { x: [lo[0] - pad, hi[0] + pad], z: [lo[1] - pad, hi[1] + pad] };
  // the pale core band of the 2D proof: as long as the lipid strip, a little deeper than it, through the complex centre
  const band = { x: [cx.slabBox.x[0] - 3, cx.slabBox.x[1] + 3], z: [data.centre[2] - 0.5, data.centre[2] + 0.5] };
  cx.slabMat = slabMaterial(theme.slab, half);
  cx.slab = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), cx.slabMat);
  cx.slabFull = { scale: [cx.slabBox.x[1] - cx.slabBox.x[0], half * 2, cx.slabBox.z[1] - cx.slabBox.z[0]], pos: [(cx.slabBox.x[0] + cx.slabBox.x[1]) / 2, 0, (cx.slabBox.z[0] + cx.slabBox.z[1]) / 2] };
  cx.slabBand = { scale: [band.x[1] - band.x[0], half * 2, band.z[1] - band.z[0]], pos: [(band.x[0] + band.x[1]) / 2, 0, (band.z[0] + band.z[1]) / 2] };
  cx.slab.scale.set(...cx.slabFull.scale); cx.slab.position.set(...cx.slabFull.pos);
  cx.slab.renderOrder = 8; cx.slab.frustumCulled = false; cx.slab.name = `${id}-slab`; group.add(cx.slab);
  cx.slabEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: theme.ink3 }));
  cx.slabEdges.position.copy(cx.slab.position); cx.slabEdges.scale.copy(cx.slab.scale); cx.slabEdges.frustumCulled = false; group.add(cx.slabEdges);
  cx.bilayer = buildBilayer(cx, data); group.add(cx.bilayer);
  return cx;
}

/** Recompute each subunit's matrix from its base offset (layout) and its user move, and write the subunit texture. */
export function applyTransforms(cx) {
  const tmp = new THREE.Matrix4(); const neg = new THREE.Matrix4(); const p = new THREE.Vector3();
  for (const s of cx.subs) {
    p.copy(s.centroid).add(s.base).add(s.user);
    s.M.compose(p, s.quat, new THREE.Vector3(1, 1, 1)); tmp.copy(s.M); neg.makeTranslation(-s.centroid.x, -s.centroid.y, -s.centroid.z);
    s.M.copy(tmp.multiply(neg)); s.Minv.copy(s.M).invert();
    s.group.matrix.copy(s.M); s.group.matrixWorldNeedsUpdate = true;
    const o = s.i * 6 * 4; const e = s.M.elements; for (let k = 0; k < 16; k += 1) cx.texData[o + k] = e[k];
  }
  cx.texDirty = true;
}
export function syncTexture(cx, night) {
  for (const s of cx.subs) {
    const o = s.i * 6 * 4 + 16; const c = new THREE.Color(s.color);
    cx.texData[o] = c.r; cx.texData[o + 1] = c.g; cx.texData[o + 2] = c.b; cx.texData[o + 3] = s.real.value;
    cx.texData[o + 4] = s.ghost.value; cx.texData[o + 5] = s.hi.value; cx.texData[o + 6] = 0; cx.texData[o + 7] = 0;
  }
  cx.tex.needsUpdate = true; cx.texDirty = false;
}
/** Current centre of a subunit in complex-local coordinates. */
export const centreOf = (s) => s.centroid.clone().add(s.base).add(s.user);

/** CPU pick: the nearest subunit whose atoms the ray (complex-local) hits. Rigid inverse brings the ray into the subunit's own frame. */
export function pickComplex(cx, o, d) {
  let best = null; const lo = new THREE.Vector3(); const ld = new THREE.Vector3(); const ray = new THREE.Ray();
  for (const s of cx.subs) {
    if (s.ghost.value < 0.02) continue;
    ray.origin.copy(o).applyMatrix4(s.Minv); ray.direction.copy(d).transformDirection(s.Minv);
    lo.copy(ray.origin).sub(s.centroid); const tca = -lo.dot(ray.direction); const d2 = lo.lengthSq() - tca * tca;
    if (d2 > (s.boundR + 0.3) ** 2) continue;
    const ox = ray.origin.x; const oy = ray.origin.y; const oz = ray.origin.z; const dx = ray.direction.x; const dy = ray.direction.y; const dz = ray.direction.z;
    for (let k = s.start; k < s.end; k += 1) {
      const px = cx.pos[k * 3] - ox; const py = cx.pos[k * 3 + 1] - oy; const pz = cx.pos[k * 3 + 2] - oz;
      const t = px * dx + py * dy + pz * dz; if (t < 0) continue;
      const cxx = px - dx * t; const cyy = py - dy * t; const czz = pz - dz * t; const r = 0.2;
      if (cxx * cxx + cyy * cyy + czz * czz < r * r && (!best || t < best.t)) best = { sub: s, t, local: new THREE.Vector3(cx.pos[k * 3], cx.pos[k * 3 + 1], cx.pos[k * 3 + 2]) };
    }
  }
  void ld; return best;
}
