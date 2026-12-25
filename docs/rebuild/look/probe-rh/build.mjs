// BUILD (authoring time, Node): reads parts-src/rh-dipamp-mac/4069008.cif as data (never executed; rh.mjs parses it) and writes
// the page's data in the format the shared 3D model reads (probe-real/3d/model.js):
//   data/rh.bin       int16 positions (x1000 nm, 3 per atom), uint8 part index, uint8 flags (element slot 0-7, 8 = hydrogen);
//                     every atom of the file (the riding hydrogens too), sorted by part, in the coordination frame
//   data/rh.json      per part: centroid, the textbook book (atoms, sticks, rings, dashes), explode vector, pulled-apart offset;
//                     atom labels, extents, the frame, the radii table
//   data/measured.json the facts the notes and the readout quote
//   node docs/rebuild/look/probe-rh/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { measureRh, formulaOf, VDW, COVALENT, BOND_TOL, dist } from './rh.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const SRC = fileURLToPath(new URL('../../../../parts-src/rh-dipamp-mac/', import.meta.url));
const OUT = `${HERE}data/`;
mkdirSync(OUT, { recursive: true });
const source = JSON.parse(readFileSync(`${SRC}source.json`, 'utf8'));
const text = readFileSync(`${SRC}${source.file}`, 'utf8');
const m = measureRh(text);
const r3 = (v) => Math.round(v * 1000) / 1000;
const r2 = (v) => Math.round(v * 100) / 100;
const nm = (q) => q.map((v) => r3(v / 10));

// ---- tokens: inks only from css/tokens.css ------------------------------------------------------------------------------
const TOKENS = readFileSync(fileURLToPath(new URL('../../../../css/tokens.css', import.meta.url)), 'utf8');
const token = (name) => { const mm = new RegExp(`--mu-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(TOKENS); if (!mm) throw new Error(`token --mu-${name} not found`); return mm[1].toLowerCase(); };

// ---- parts ----------------------------------------------------------------------------------------------------------------
const anion = m.others.find((o) => o.idx.some((i) => m.atoms[i].el === 'B'));
const solvent = m.others.find((o) => o !== anion);
const PARTS = [
  { chain: 'Rh', group: 'metal', label: 'Rhodium(I)', idx: [m.rh], fill: token('ink-2') },
  { chain: 'DIPAMP', group: 'ligand', label: '(R,R)-DIPAMP', idx: m.dipamp, fill: token('b') },
  { chain: 'MAC', group: 'substrate', label: 'MAC, the enamide substrate', idx: m.mac, fill: token('c') },
  { chain: 'BF4', group: 'anion', label: 'BF₄⁻ counter-ion', idx: anion.idx, fill: token('ink-4'), packing: anion },
  { chain: 'iPrOH', group: 'solvent', label: '2-propanol (lattice solvent)', idx: solvent.idx, fill: token('rule'), packing: solvent },
];
const SLOT = { C: 0, N: 1, O: 2, H: 3, P: 4, Rh: 5, B: 6, F: 7 };
const RADII_NM = Object.entries(SLOT).sort((a, b) => a[1] - b[1]).map(([el]) => r3(VDW[el] / 10));

// ---- textbook books ----------------------------------------------------------------------------------------------------------
const cov = m.covAdj; const A = m.atoms;
const boundToRh = new Set(m.ligands);
/** Hydrogens drawn: the amide N-H and the vinyl C-H (on a carbon bound to Rh); every other H is left to the real layer. */
const keepH = (i) => { const h = cov[i][0]; return A[h].el === 'N' || boundToRh.has(h); };
/** Aromatic six-rings: cycles of six carbons, each with three neighbours. */
function ringsOf(idx) {
  const set = new Set(idx.filter((i) => A[i].el === 'C' && cov[i].length === 3)); const found = new Map();
  const walk = (start, path) => {
    const v = path[path.length - 1];
    for (const w of cov[v]) {
      if (!set.has(w)) continue;
      if (path.length === 6 && w === start) { const key = [...path].sort((a, b) => a - b).join(','); if (!found.has(key)) found.set(key, [...path]); continue; }
      if (path.length < 6 && !path.includes(w)) walk(start, [...path, w]);
    }
  };
  for (const s of set) walk(s, [s]);
  return [...found.values()];
}
const vsub = (a, b) => a.map((v, k) => v - b[k]); const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vunit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }; const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function bookOf(part) {
  const drawn = part.idx.filter((i) => A[i].el !== 'H' || keepH(i));
  const local = new Map(drawn.map((i, k) => [i, k]));
  const atoms = drawn.map((i) => ({ label: A[i].label, el: A[i].el, p: nm(A[i].q), letter: !['C', 'H'].includes(A[i].el) }));
  const sticks = [];
  for (const b of m.bonds) {
    if (!local.has(b.a) || !local.has(b.b) || b.a === m.rh || b.b === m.rh) continue;
    const [i, j] = [b.a, b.b]; let order = 1; let side = null;
    const els = [A[i].el, A[j].el].sort().join('');
    const carbonyl = els === 'CO' && cov[A[i].el === 'O' ? i : j].length === 1;
    const alkene = els === 'CC' && boundToRh.has(i) && boundToRh.has(j);
    if (carbonyl || alkene) {
      order = 2; const c = A[i].el === 'C' && (alkene || A[j].el === 'O') ? i : j; const o = c === i ? j : i;
      const other = cov[c].find((w) => w !== o); const bond = vunit(vsub(A[o].q, A[c].q)); const d = vsub(A[other].q, A[c].q);
      side = vunit(vsub(d, bond.map((v) => v * vdot(d, bond)))).map(r3);
    }
    sticks.push({ a: local.get(i), b: local.get(j), order, side });
  }
  const rings = ringsOf(part.idx).map((r) => {
    const pts = r.map((i) => nm(A[i].q)); const c = pts.reduce((s, p) => s.map((v, k) => v + p[k] / 6), [0, 0, 0]);
    const n = vunit(vcross(vsub(pts[0], c), vsub(pts[2], c))); const rad = pts.reduce((s, p) => s + Math.hypot(...vsub(p, c)), 0) / 6;
    return { atoms: r.map((i) => local.get(i)), c: c.map(r3), n: n.map(r3), r: r3(rad) };
  });
  const dashes = part.chain === 'Rh' ? [
    ...m.P.map((i) => ({ to: nm(A[i].q), toAtom: A[i].label })), { to: nm(A[m.O].q), toAtom: A[m.O].label },
    { to: nm([0, 1, 2].map((k) => (A[m.CC[0]].q[k] + A[m.CC[1]].q[k]) / 2)), toAtom: null, of: m.CC.map((i) => A[i].label) },
  ].map((d) => ({ from: [0, 0, 0], ...d })) : [];
  return { atoms, sticks, rings, dashes };
}

// ---- atoms in part order ----------------------------------------------------------------------------------------------------
const order = PARTS.flatMap((p, s) => p.idx.map((i) => ({ i, s })));
const n = order.length;
const buf = Buffer.alloc(n * 8); const pos = new Int16Array(buf.buffer, 0, n * 3); const subIdx = new Uint8Array(buf.buffer, n * 6, n); const flags = new Uint8Array(buf.buffer, n * 7, n);
order.forEach(({ i, s }, k) => { const q = A[i].q; for (let c = 0; c < 3; c += 1) pos[k * 3 + c] = Math.round(q[c] * 100); subIdx[k] = s; flags[k] = SLOT[A[i].el] | (A[i].el === 'H' ? 8 : 0); });
const atomPts = (p) => p.idx.map((i) => A[i].q.map((v) => v / 10));

// ---- pulled apart: DIPAMP along +x, MAC along -x, the others out along their own direction, until no two parts come within GAP ----
const GAP = 0.35; // nm, between any two atoms of different parts
const centroidOf = (p) => { const ps = atomPts(p); return ps.reduce((s, q) => s.map((v, k) => v + q[k] / ps.length), [0, 0, 0]); };
const dirOf = (p) => (p.chain === 'Rh' ? [0, 0, 0] : p.chain === 'DIPAMP' ? [1, 0, 0] : p.chain === 'MAC' ? [-1, 0, 0] : vunit(centroidOf(p)));
const minGap = (offs) => { let lo = Infinity; for (let a = 0; a < PARTS.length; a += 1) for (let b = a + 1; b < PARTS.length; b += 1) for (const p of atomPts(PARTS[a])) for (const q of atomPts(PARTS[b])) lo = Math.min(lo, Math.hypot(p[0] + offs[a][0] - q[0] - offs[b][0], p[1] + offs[a][1] - q[1] - offs[b][1], p[2] + offs[a][2] - q[2] - offs[b][2])); return lo; };
let push = 0; for (; push < 3; push += 0.05) { const offs = PARTS.map((p, s) => dirOf(p).map((v) => v * push * (s >= 3 ? 1.6 : 1))); if (minGap(offs) >= GAP) break; }
for (const [s, p] of PARTS.entries()) p.pulled = dirOf(p).map((v) => r2(v * push * (s >= 3 ? 1.6 : 1)));
// exploded: radial from Rh, at least 0.9 nm; Rh stays
for (const p of PARTS) { const c = centroidOf(p); const l = Math.hypot(...c); p.explode = p.chain === 'Rh' ? [0, 0, 0] : c.map((v) => r2((v / l) * Math.max(l * 1.5, 0.9))); }

// ---- extents (atom centres widened by their radius): the cation alone, and with the counter-ion and solvent ----------------------------
function extentOf(parts, key) { const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9]; for (const p of parts) { const o = key ? p[key] : [0, 0, 0]; for (const i of p.idx) for (let k = 0; k < 3; k += 1) { const v = A[i].q[k] / 10 + o[k]; lo[k] = Math.min(lo[k], v - 0.18); hi[k] = Math.max(hi[k], v + 0.18); } } return { lo: lo.map(r2), hi: hi.map(r2) }; }
const ext = (parts) => ({ exact: extentOf(parts), pulled: extentOf(parts, 'pulled'), exploded: extentOf(parts, 'explode') });

const subunits = PARTS.map((p, s) => ({
  i: s, chain: p.chain, group: p.group, label: p.label, fill: p.fill, atoms: p.idx.length, formula: formulaOf(A, p.idx),
  centroid: centroidOf(p).map(r3), pulled: p.pulled, explode: p.explode, cartoon: [], book: bookOf(p),
  packing: p.packing ? { op: p.packing.op, translation: p.packing.t, closestToCationNm: r3(p.packing.closest / 10) } : null,
}));
const roles = new Map([[m.P[0], 'binds Rh (phosphorus of DIPAMP)'], [m.P[1], 'binds Rh (phosphorus of DIPAMP)'], [m.O, 'binds Rh (amide oxygen of the enamide)'], [m.CC[0], 'binds Rh (C=C of the enamide, alpha carbon)'], [m.CC[1], 'binds Rh (C=C of the enamide, beta carbon)']]);
const atomInfo = order.map(({ i }) => [A[i].label, A[i].el, A[i].calc ? 1 : 0, roles.get(i) ? `${roles.get(i)}, ${(dist(A[i].p, A[m.rh].p)).toFixed(3)} Å` : '']);
const dA = m.distances;
const facts = {
  rhP1: r3(dA.P1), rhP2: r3(dA.P2), rhO: r3(dA.O), rhC1: r3(dA.C1), rhC2: r3(dA.C2), rhCCmid: r3(dA.CCmid), cc: r3(dA.CC),
  bite: r2(m.angles.bite), planeTwist: r2(m.angles.planeTwist), transP1: r2(m.angles.P1RhO), transP2: r2(m.angles.P2RhMid),
  labels: { P: m.P.map((i) => A[i].label), O: A[m.O].label, CC: m.CC.map((i) => A[i].label) },
  faces: m.faces, pConfig: m.pConfig, alpha: m.alpha, productIfCisFromRhFace: m.productIfCisFromRhFace,
  planeDeviationNm: Object.fromEntries(Object.entries(m.planeDeviation).map(([k, v]) => [k, r3(v / 10)])),
};
const out = {
  id: 'rh', entry: source.entry, name: source.name, licence: source.licence, url: source.url, article: source.article,
  frame: 'origin = Rh; y = normal of the least-squares plane through Rh, P1, P2, O3 and the C=C midpoint; x = in-plane bisector of the two Rh-P bonds (towards the phosphines); z = x cross y (P2 towards P1 side); nm',
  atoms: n, centre: [0, 0, 0], radiiNm: RADII_NM, radiiSource: 'S. Alvarez, Dalton Trans. 2013, 42, 8617 (van der Waals radii)', slots: SLOT,
  extent: ext(PARTS.slice(0, 3)), extentAll: ext(PARTS), subunits, atomInfo, facts,
  pulledRule: { pushNm: r2(push), gapNm: GAP }, marks: [], chls: [], pairMarks: [], oec: null, paths: {},
};
writeFileSync(`${OUT}rh.bin`, buf); writeFileSync(`${OUT}rh.json`, JSON.stringify(out));
const measured = {
  generated: 'build.mjs', entry: source.entry, cif: { rows: m.cif.siteRows, formula: m.cif.meta.formula, spaceGroup: m.cif.meta.spaceGroup, T: m.cif.meta.T, R: m.cif.meta.R, flack: m.cif.meta.flack, hydrogens: m.cif.meta.hydrogens, title: m.cif.meta.title, doi: m.cif.meta.doi },
  molecules: m.comps.map((c) => formulaOf(A, c)), cationHeavy: formulaOf(A, m.cation, true), parts: subunits.map((s) => ({ part: s.chain, formula: s.formula, atoms: s.atoms, packing: s.packing })),
  bonds: { assigned: m.bonds.length, rule: `d < r1 + r2 + ${BOND_TOL} A, Cordero 2008 covalent radii`, radii: COVALENT, equalsFileBondList: (() => { const key = (x, y) => [x, y].sort().join('-'); const mine = new Set(m.bonds.map((b) => key(A[b.a].label, A[b.b].label))); const file = new Set(m.cif.fileBonds.map((b) => key(b.a, b.b))); return mine.size === file.size && [...mine].every((k) => file.has(k)); })() },
  distancesA: { 'Rh-P1': facts.rhP1, 'Rh-P2': facts.rhP2, 'Rh-O3': facts.rhO, 'Rh-C1': facts.rhC1, 'Rh-C2': facts.rhC2, 'Rh-(C1=C2 midpoint)': facts.rhCCmid, 'C1=C2': facts.cc },
  anglesDeg: { 'P1-Rh-P2 (bite)': facts.bite, 'between the P1-Rh-P2 plane and the (C=C midpoint)-Rh-O3 plane': facts.planeTwist, 'P1-Rh-O3 (trans)': facts.transP1, 'P2-Rh-(C=C midpoint) (trans)': facts.transP2 },
  planeDeviationNm: facts.planeDeviationNm, faces: m.faces, pConfiguration: m.pConfig, productIfCisFromRhFace: m.productIfCisFromRhFace,
  majorOrMinor: 'not stated in the file', pulled: out.pulledRule, radiiNm: Object.fromEntries(Object.entries(SLOT).map(([el, k]) => [el, RADII_NM[k]])),
};
writeFileSync(`${OUT}measured.json`, JSON.stringify(measured, null, 1));
console.log('rh', n, 'atoms;', subunits.map((s) => `${s.chain} ${s.atoms} (${s.book.atoms.length} drawn, ${s.book.sticks.length} sticks, ${s.book.rings.length} rings)`).join('; '));
console.log('push', r2(push), 'facts', JSON.stringify({ ...facts, faces: undefined, pConfig: undefined }));
