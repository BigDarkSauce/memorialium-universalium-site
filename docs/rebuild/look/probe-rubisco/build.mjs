// BUILD (authoring time, Node): reads parts-src/rubisco/8RUC.pdb as data (never executed), builds the L8S8 hexadecamer from
// its BIOMT operators (rubisco.mjs), and writes the page's data in the format the shared 3D model reads (probe-real/3d/model.js):
//   data/rubisco.bin   int16 positions (x1000 nm, 3 per atom), uint8 subunit index, uint8 flags (element 0-7, 8 hetero, 32 C-alpha);
//                      every heavy atom of both halves, water left out, sorted by subunit
//   data/rubisco.json  per subunit: centroid, principal axes, fold (HELIX and SHEET records on the C-alpha trace), the textbook
//                      recipe's measurements (book), explode vector, pulled-apart offset; the eight active sites; extents
//   data/measured.json the facts the notes quote (dimensions, axis checks, site distances, domain split, barrel, overlap checks)
//   node docs/rebuild/look/probe-rubisco/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { measureRubisco, LARGE } from './rubisco.mjs';
import { mean, sub, scale, dot, cross, normalize, length } from '../../../../tools/parts/geom.mjs';
import { cartoonOf } from '../../../../tools/parts/secondary.mjs';
import { rubiscoArrays } from './textbook.js';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const SRC = fileURLToPath(new URL('../../../../parts-src/rubisco/', import.meta.url));
const OUT = `${HERE}data/`;
mkdirSync(OUT, { recursive: true });
const source = JSON.parse(readFileSync(`${SRC}source.json`, 'utf8'));
const text = readFileSync(`${SRC}${source.file}`, 'utf8');
const m = measureRubisco(text);
const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const v2 = (p) => p.map(r2);
const EL = { C: 0, N: 1, O: 2, S: 3, P: 4, MG: 5 };
const pct = (sorted, f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(f * (sorted.length - 1))))];
const PROTEIN_HET = new Set(['KCX']);

// ---- tokens: inks only from css/tokens.css (day values; the page lightens them a little at night) ---------------------------
const TOKENS = readFileSync(fileURLToPath(new URL('../../../../css/tokens.css', import.meta.url)), 'utf8');
const token = (name) => { const mm = new RegExp(`--mu-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(TOKENS); if (!mm) throw new Error(`token --mu-${name} not found`); return mm[1].toLowerCase(); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => { const x = hex(a); const y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const INK = { verdigris: token('b'), indigo: token('d'), ochre: token('c'), paperLit: token('paper-lit') };

// ---- eigen (symmetric 3x3, Jacobi), principal axes --------------------------------------------------------------------------
function eigen3(mat) {
  const a = mat.map((r) => r.slice()); const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 50; it += 1) {
    let p = 0; let q = 1; let big = Math.abs(a[0][1]);
    if (Math.abs(a[0][2]) > big) { p = 0; q = 2; big = Math.abs(a[0][2]); }
    if (Math.abs(a[1][2]) > big) { p = 1; q = 2; big = Math.abs(a[1][2]); }
    if (big < 1e-12) break;
    const th = (a[q][q] - a[p][p]) / (2 * a[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
    const c = 1 / Math.sqrt(t * t + 1); const s = t * c;
    for (let k = 0; k < 3; k += 1) { const akp = a[k][p]; const akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
    for (let k = 0; k < 3; k += 1) { const apk = a[p][k]; const aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
    for (let k = 0; k < 3; k += 1) { const vkp = v[k][p]; const vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; }
  }
  const idx = [0, 1, 2].sort((i, j) => a[j][j] - a[i][i]);
  return idx.map((i) => normalize([v[0][i], v[1][i], v[2][i]]));
}
function axesOf(points) {
  const c = mean(points); const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of points) { const d = sub(p, c); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) cov[i][j] += d[i] * d[j]; }
  const [x, y] = eigen3(cov); return [x, y, normalize(cross(x, y))];
}
/** Oriented box of a point set on its principal axes: centre and half extent from the lo-hi percentile range on each axis. */
function obbOf(points, lo = 0.1, hi = 0.9) {
  const ax = axesOf(points); const c = [0, 0, 0]; const h = [];
  ax.forEach((a, k) => { const s = points.map((p) => dot(p, a)).sort((x, y) => x - y); const l = pct(s, lo); const u = pct(s, hi); h[k] = (u - l) / 2; for (let i = 0; i < 3; i += 1) c[i] += a[i] * (l + u) / 2; });
  return { c, ax, h };
}

// ---- subunits: L2 dimers in ring order, then the small chains ------------------------------------------------------------------
const largeIds = m.chains.filter((c) => c.group === 'large').map((c) => c.chain);
const smallIds = m.chains.filter((c) => c.group === 'small').map((c) => c.chain);
const atomsOf = (c) => m.atoms.filter((a) => a.chain === c);
const proteinOf = (c) => atomsOf(c).filter((a) => !a.het || PROTEIN_HET.has(a.res));
const dimers = [];
for (const c of largeIds) if (!dimers.some((d) => d.includes(c))) dimers.push([c, m.partnerOf[c]].sort((x, y) => (x.endsWith("'") ? 1 : 0) - (y.endsWith("'") ? 1 : 0)));
const dimerCentre = (d) => mean(d.flatMap((c) => proteinOf(c).map((a) => a.p)));
const angleOf = (p) => Math.atan2(p[2], p[0]);
dimers.sort((a, b) => ((angleOf(dimerCentre(a)) + 2 * Math.PI + 1e-6) % (2 * Math.PI)) - ((angleOf(dimerCentre(b)) + 2 * Math.PI + 1e-6) % (2 * Math.PI)));
const order = [...dimers.flat(), ...smallIds];
const dimerIndex = new Map(dimers.flatMap((d, k) => d.map((c) => [c, k])));
const prime = (c) => c.replace("'", '′');
const colourOf = (c) => {
  if (!dimerIndex.has(c)) return mix(INK.ochre, INK.paperLit, 0.3);
  const k = dimerIndex.get(c); const base = k % 2 ? INK.indigo : INK.verdigris;
  return dimers[k][0] === c ? base : mix(base, '#ffffff', 0.3); // the two chains of one dimer: one ink, two tones
};

// ---- the N-terminal / C-terminal domain split: fewest C-alpha contacts across it, never inside a HELIX or SHEET record ----------
function domainSplit(chain) {
  const ca = m.chains.find((x) => x.chain === chain).ca;
  const recs = [...m.helices, ...m.sheets].filter((r) => r.chain === chain);
  let best = null;
  for (let k = 120; k <= 180; k += 1) {
    if (recs.some((r) => k > r.from && k <= r.to)) continue;
    let n = 0; for (const a of ca) if (a.seq < k) for (const b of ca) if (b.seq >= k && length(sub(a.p, b.p)) < 0.8) n += 1;
    if (!best || n < best.n) best = { k, n };
  }
  return best;
}
const splitA = domainSplit('A');
const splits = Object.fromEntries(largeIds.map((c) => [c, domainSplit(c).k]));
const SPLIT = splitA.k;

// ---- the (beta/alpha)8 barrel of one large chain, from its own SHEET and HELIX records -----------------------------------------
function barrelOf(chain) {
  const ca = new Map(m.chains.find((x) => x.chain === chain).ca.map((a) => [a.seq, a.p]));
  const run = (r) => { const pts = []; for (let s = r.from; s <= r.to; s += 1) if (ca.has(s)) pts.push(ca.get(s)); return pts; };
  const ends = (pts) => { const k = Math.min(2, Math.floor(pts.length / 2)) || 1; return [mean(pts.slice(0, k)), mean(pts.slice(-k))]; };
  const strandsAll = m.sheets.filter((r) => r.chain === chain && r.from >= SPLIT).map((r) => { const pts = run(r); const [a, b] = ends(pts); return { ...r, pts, a, b, mid: mean(pts), dir: normalize(sub(b, a)) }; }).filter((s) => s.pts.length >= 2);
  // the barrel strands run parallel: their mean direction is the barrel axis, pointing to their C-terminal ends (the catalytic face)
  let axis = normalize(mean(strandsAll.map((s) => s.dir)));
  let c = mean(strandsAll.map((s) => s.mid));
  const radial = (p) => { const d = sub(p, c); return sub(d, scale(axis, dot(d, axis))); };
  let strands = strandsAll.filter((s) => dot(s.dir, axis) > 0.5).sort((x, y) => length(radial(x.mid)) - length(radial(y.mid))).slice(0, 8);
  axis = normalize(mean(strands.map((s) => s.dir))); c = mean(strands.map((s) => s.mid));
  strands.sort((x, y) => x.from - y.from);
  const u = normalize(radial(strands[0].mid)); const w = cross(axis, u);
  const polar = (p) => { const d = sub(p, c); return { t: dot(d, axis), r: Math.hypot(dot(d, u), dot(d, w)), ang: Math.atan2(dot(d, w), dot(d, u)) }; };
  // the helix of each beta-alpha unit: the longest HELIX record between strand i and strand i+1 (in sequence) that lies on the outside of the barrel
  const helixRecs = m.helices.filter((r) => r.chain === chain && r.from >= SPLIT);
  const helices = [];
  strands.forEach((s, i) => {
    const next = strands[i + 1]?.from ?? Infinity;
    const cands = helixRecs.filter((h) => h.from > s.to && h.to < next).map((h) => { const pts = run(h); const [a, b] = ends(pts); return { ...h, pts, a, b, mid: mean(pts) }; })
      .filter((h) => h.pts.length >= 7).map((h) => ({ ...h, pol: polar(h.mid), cos: Math.abs(dot(normalize(sub(h.b, h.a)), axis)) }))
      .filter((h) => h.pol.r > 1.0 && h.pol.r < 2.8 && h.cos > 0.35);
    const pick = cands.sort((x, y) => y.pts.length - x.pts.length)[0];
    if (pick) helices.push(pick);
  });
  const sPol = strands.map((s) => ({ s, a: polar(s.a), b: polar(s.b), m: polar(s.mid) }));
  const hPol = helices.map((h) => ({ h, a: polar(h.a), b: polar(h.b), m: polar(h.mid) }));
  const Rs = mean(sPol.map((q) => [q.m.r, 0, 0]))[0]; const Rh = mean(hPol.map((q) => [q.m.r, 0, 0]))[0];
  return {
    c: v2(c), axis: axis.map(r3), u: u.map(r3), Rs: r2(Rs), Rh: r2(Rh),
    strands: sPol.map((q) => ({ seq: [q.s.from, q.s.to], ang: r3(q.m.ang), a0: r2(q.a.t), a1: r2(q.b.t) })),
    helices: hPol.map((q) => ({ seq: [q.h.from, q.h.to], ang: r3(q.m.ang), a0: r2(q.a.t), a1: r2(q.b.t) })),
    radii: { strands: sPol.map((q) => r2(q.m.r)), helices: hPol.map((q) => r2(q.m.r)) },
  };
}

// ---- atoms, subunits -------------------------------------------------------------------------------------------------------------
const subOf = new Map(order.map((c, i) => [c, i]));
const atoms = m.atoms.map((a) => ({ ...a, s: subOf.get(a.chain) })).sort((a, b) => a.s - b.s);
const n = atoms.length; const buf = Buffer.alloc(n * 8);
atoms.forEach((a, i) => {
  for (let k = 0; k < 3; k += 1) { const q = Math.round(a.p[k] * 1000); if (Math.abs(q) > 32767) throw new Error('int16 range'); buf.writeInt16LE(q, i * 6 + k * 2); }
  const ca = a.name === 'CA' && (!a.het || PROTEIN_HET.has(a.res)) ? 1 : 0;
  buf[n * 6 + i] = a.s; buf[n * 7 + i] = (EL[a.el] ?? 7) | ((a.het ? 1 : 0) << 3) | (ca << 5);
});
writeFileSync(`${OUT}rubisco.bin`, buf);

const subs = order.map((chain, i) => {
  const mine = atoms.filter((a) => a.s === i); const prot = mine.filter((a) => !a.het || PROTEIN_HET.has(a.res)); const pts = prot.map((a) => a.p);
  const group = largeIds.includes(chain) ? 'large' : 'small';
  const seqs = prot.map((a) => a.seq);
  const { segments } = cartoonOf(prot, m.helices, m.sheets, chain, (p) => p);
  const rawCa = prot.filter((a) => a.name === 'CA').map((a) => a.p);
  const cartoon = segments.map((g) => {
    const out = { k: g.kind, p: g.points.map(v2) };
    if (g.kind === 'E') { // the sheet normal from the C-alpha pleat, as probe-real/3d/build.mjs does
      let prev = null;
      out.nrm = g.points.map((q) => {
        let best = null; let bd = 1e9; for (const r of rawCa) { const d = (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 + (r[2] - q[2]) ** 2; if (d < bd) { bd = d; best = r; } }
        let nv = sub(best, q); if (length(nv) < 1e-4) nv = prev ?? [0, 1, 0];
        nv = normalize(nv); if (prev && dot(nv, prev) < 0) nv = scale(nv, -1); prev = nv; return nv;
      });
      out.nrm = out.nrm.map((_, k, arr) => v2(normalize(mean(arr.slice(Math.max(0, k - 1), k + 2)))));
    }
    return out;
  }).filter((g) => g.p.length >= 2);
  let book;
  if (group === 'large') {
    const nd = obbOf(prot.filter((a) => a.seq < SPLIT).map((a) => a.p));
    book = { ndom: { c: v2(nd.c), ax: nd.ax.map((a) => a.map(r3)), h: v2(nd.h), r: 0.6 }, barrel: barrelOf(chain), split: SPLIT };
  } else {
    const bd = obbOf(pts); book = { body: { c: v2(bd.c), ax: bd.ax.map((a) => a.map(r3)), h: v2(bd.h) } };
  }
  const k = dimerIndex.get(chain);
  return {
    i, chain, group, label: `${group} ${prime(chain)}`, molecule: group === 'large' ? 'Rubisco large subunit (RbcL)' : 'Rubisco small subunit (RbcS)',
    copy: chain.endsWith("'") ? 2 : 1, dimer: k ?? null, partner: m.partnerOf[chain] ?? null, fill: colourOf(chain),
    atoms: mine.length, proteinAtoms: prot.length, residues: new Set(seqs).size, seqRange: [Math.min(...seqs), Math.max(...seqs)],
    centroid: v2(mean(pts)), axes: axesOf(pts).map((a) => a.map(r3)), helices: [], lobes: [], cartoon, book, pts,
  };
});

// ---- the active sites (marks and tags) ---------------------------------------------------------------------------------------------
const siteAtoms = m.sites.map((s) => ({ ...s, s: subOf.get(s.chain), ps: subOf.get(s.partner) }));
const sites = {}; const marks = [];
for (const s of siteAtoms) {
  const key = prime(s.chain);
  sites[`mg-${key}`] = { label: 'Mg²⁺', p: v2(s.mg), s: s.s, kind: 'mg', site: key };
  sites[`kcx-${key}`] = { label: 'Lys201 (carbamylated)', p: v2(s.kcx), s: s.s, kind: 'kcx', site: key };
  sites[`cap-${key}`] = { label: '2-CABP (bound analogue)', p: v2(s.cap), s: s.s, kind: 'cap', site: key };
  const byName = (list, nm) => list.find((a) => a.name === nm)?.p;
  marks.push({ k: 'mg', s: s.s, p: v2(s.mg) });
  marks.push({ k: 'kcx', s: s.s, path: ['CA', 'CB', 'CG', 'CD', 'CE', 'NZ', 'CX'].map((nm) => byName(s.kcxAtoms, nm)).filter(Boolean).map(v2), o: ['OQ1', 'OQ2'].map((nm) => byName(s.kcxAtoms, nm)).filter(Boolean).map(v2) });
  marks.push({ k: 'cap', s: s.s, path: ['C1', 'C2', 'C3', 'C4', 'C5'].map((nm) => byName(s.capAtoms, nm)).filter(Boolean).map(v2), p1: v2(byName(s.capAtoms, 'P1')), p2: v2(byName(s.capAtoms, 'P2')), carboxyl: v2(byName(s.capAtoms, 'C')) });
}
// residues of the partner chain within 0.45 nm of the bound CABP (the lid the other half of the L2 dimer puts over the site)
const contacts = (chain, partner) => {
  const cap = m.sites.find((x) => x.chain === chain).capAtoms; const out = new Map();
  for (const a of m.atoms) if (a.chain === partner && !a.het) for (const b of cap) if (length(sub(a.p, b.p)) < 0.45) { out.set(a.seq, a.res); break; }
  return [...out.entries()].sort((x, y) => x[0] - y[0]).map(([q, r]) => `${r}${q}`);
};
const ownContacts = (chain) => {
  const cap = m.sites.find((x) => x.chain === chain).capAtoms; const out = new Map();
  for (const a of m.atoms) if (a.chain === chain && a.res !== 'CAP' && a.res !== 'MG') for (const b of cap) if (length(sub(a.p, b.p)) < 0.4) { out.set(a.seq, a.res); break; }
  return [...out.entries()].sort((x, y) => x[0] - y[0]).map(([q, r]) => `${r}${q}`);
};
// Mg coordination as the file's LINK records give it (chain A), with the distances measured here
const linkLines = text.split(/\r?\n/).filter((l) => l.startsWith('LINK') && /MG/.test(l.slice(12, 30) + l.slice(42, 60)) && l[21] === 'A');

// ---- explode: radial from the complex centre, with a floor (as probe-real) ------------------------------------------------------------
const PHI = Math.PI * (3 - Math.sqrt(5));
for (const s of subs) {
  let v = s.centroid.slice(); let len = length(v);
  if (len < 0.4) { const a = s.i * PHI; v = [Math.cos(a), 0.3, Math.sin(a)]; len = length(v); }
  s.explode = v2(scale(v, Math.max(len * 0.9, 2.4) / len));
}

// ---- pulled apart: L2 dimers pushed out from the axis, small subunits ride with their dimer and lift along the axis --------------------
// Overlap is tested on 0.6 nm voxels of each unit's heavy atoms (see meets). Steps of 0.2 nm.
const CELL = 0.6;
const voxels = (pts, off) => { const set = new Set(); for (const p of pts) set.add(`${Math.floor((p[0] + off[0]) / CELL)},${Math.floor((p[1] + off[1]) / CELL)},${Math.floor((p[2] + off[2]) / CELL)}`); return set; };
// two units meet when one has an atom in the other's voxel or a neighbouring one: so a gap of at least one cell (0.6 nm) is left
const meets = (a, b) => { const [x, y] = a.size < b.size ? [a, b] : [b, a]; for (const k of x) { const [i, j, l] = k.split(',').map(Number); for (let u = -1; u <= 1; u += 1) for (let v = -1; v <= 1; v += 1) for (let w = -1; w <= 1; w += 1) if (y.has(`${i + u},${j + v},${l + w}`)) return true; } return false; };
const unitPts = new Map(subs.map((s) => [s.chain, atoms.filter((a) => a.s === s.i).map((a) => a.p)]));
const dimerDir = dimers.map((d) => { const c = dimerCentre(d); return normalize([c[0], 0, c[2]]); });
let push = 0; let dimerVox;
for (; push < 12; push += 0.2) {
  dimerVox = dimers.map((d, k) => voxels(d.flatMap((c) => unitPts.get(c)), scale(dimerDir[k], push)));
  let clash = false; for (let a = 0; a < 4 && !clash; a += 1) for (let b = a + 1; b < 4; b += 1) if (meets(dimerVox[a], dimerVox[b])) { clash = true; break; }
  if (!clash) break;
}
const smallHome = new Map(smallIds.map((c) => { const p = mean(unitPts.get(c)); const k = dimers.map((d, i) => ({ i, d: length(sub([p[0], 0, p[2]], scale(dimerDir[i], length([p[0], 0, p[2]])))) })).sort((x, y) => x.d - y.d)[0].i; return [c, k]; }));
let lift = 0;
for (; lift < 12; lift += 0.2) {
  const sv = smallIds.map((c) => { const p = mean(unitPts.get(c)); return voxels(unitPts.get(c), [dimerDir[smallHome.get(c)][0] * push, Math.sign(p[1]) * lift, dimerDir[smallHome.get(c)][2] * push]); });
  let clash = false;
  for (let a = 0; a < sv.length && !clash; a += 1) { for (const dv of dimerVox) if (meets(sv[a], dv)) { clash = true; break; } for (let b = a + 1; b < sv.length && !clash; b += 1) if (meets(sv[a], sv[b])) clash = true; }
  if (!clash) break;
}
for (const s of subs) {
  if (s.group === 'large') { const d = dimerDir[dimerIndex.get(s.chain)]; s.pulled = v2(scale(d, push)); } else { const d = dimerDir[smallHome.get(s.chain)]; s.pulled = v2([d[0] * push, Math.sign(s.centroid[1]) * lift, d[2] * push]); }
}

// ---- extents ---------------------------------------------------------------------------------------------------------------------------------
const extentOf = (off) => { const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9]; for (const a of atoms) { const o = off(a.s); for (let k = 0; k < 3; k += 1) { const v = a.p[k] + o[k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } } return { lo: v2(lo), hi: v2(hi) }; };
const extent = { exact: extentOf(() => [0, 0, 0]), pulled: extentOf((s) => subs[s].pulled), exploded: extentOf((s) => subs[s].explode) };

// ---- checks: does every drawn shape sit on its own chain's atoms? ---------------------------------------------------------------------------------
// For every vertex of the textbook shapes, the distance to the nearest heavy atom of the same chain (a 0.4 nm grid hash).
function onAtoms(s) {
  const G = 0.4; const grid = new Map(); for (const p of unitPts.get(s.chain)) { const k = `${Math.floor(p[0] / G)},${Math.floor(p[1] / G)},${Math.floor(p[2] / G)}`; (grid.get(k) ?? grid.set(k, []).get(k)).push(p); }
  const near = (q) => { const i = Math.floor(q[0] / G); const j = Math.floor(q[1] / G); const k = Math.floor(q[2] / G); let best = 9; for (let a = -2; a <= 2; a += 1) for (let b = -2; b <= 2; b += 1) for (let c = -2; c <= 2; c += 1) for (const p of grid.get(`${i + a},${j + b},${k + c}`) ?? []) best = Math.min(best, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); return best; };
  const { body } = rubiscoArrays(s.book, s.fill, undefined, true); const by = [[], [], []];
  for (let v = 0; v < body.p.length / 3; v += 7) by[body.tag[v]].push(near([body.p[v * 3], body.p[v * 3 + 1], body.p[v * 3 + 2]]));
  const within = (list, d) => (list.length ? r3(list.filter((x) => x <= d).length / list.length) : null);
  return { body: within(by[0], 0.6), strands: within(by[1], 0.6), helices: within(by[2], 0.6), all: within(by.flat(), 0.6) };
}
const sitsOn = Object.fromEntries(subs.map((s) => [s.chain, onAtoms(s)]));

// ---- out ----------------------------------------------------------------------------------------------------------------------------------------------
const dims = { x: r2(extent.exact.hi[0] - extent.exact.lo[0]), y: r2(extent.exact.hi[1] - extent.exact.lo[1]), z: r2(extent.exact.hi[2] - extent.exact.lo[2]) };
const maxRadius = r2(Math.max(...atoms.map((a) => Math.hypot(a.p[0], a.p[2]))));
const dist = (a, b) => r3(length(sub(a, b)));
const out = {
  id: 'rubisco', entry: source.entry, name: source.name, licence: source.licence, url: source.url, organism: source.organism, atoms: n, water: m.struct.hetero.filter((a) => a.res === 'HOH').length,
  frame: 'y = fourfold axis of the L8S8 (from a superposition of each large chain on its quarter-turn neighbour), origin = centre of the large chains, x towards the L2 dimer of chain A, nm',
  centre: [0, 0, 0], extent, dims, maxRadius, split: SPLIT, dimers: dimers.map((d) => d.map(prime)),
  subunits: subs.map(({ pts, ...s }) => s), sites, marks, chls: [], pairMarks: [], oec: null, paths: {},
  pulledRule: { dimerPushNm: r2(push), smallLiftNm: r2(lift), cellNm: CELL },
};
writeFileSync(`${OUT}rubisco.json`, JSON.stringify(out));
const bA = subs.find((s) => s.chain === 'A').book.barrel;
const measured = {
  generated: 'build.mjs', entry: source.entry, atoms: n, atomsPerHalf: n / 2, waterLeftOut: out.water,
  dimsNm: dims, diameterAcrossAxisNm: r2(2 * maxRadius), lengthAlongAxisNm: dims.y,
  fourfold: m.fourfold.map((f) => ({ chain: prime(f.chain), onto: prime(f.onto), rmsNm: r3(f.rmsNm) })),
  biomtTwofoldAngleToFourfoldDeg: r2((Math.acos(Math.abs(m.twofoldInFrame[1])) * 180) / Math.PI),
  dimers: out.dimers,
  domainSplit: { residue: SPLIT, contactsAcross: splitA.n, perChain: Object.fromEntries(Object.entries(splits).map(([c, k]) => [prime(c), k])), rule: 'fewest C-alpha pairs under 0.8 nm across the cut, residues 120 to 180, never inside a HELIX or SHEET record' },
  barrelA: { strands: bA.strands.map((s) => s.seq.join('-')), helices: bA.helices.map((h) => h.seq.join('-')), Rs: bA.Rs, Rh: bA.Rh, radii: bA.radii },
  barrelCounts: Object.fromEntries(subs.filter((s) => s.group === 'large').map((s) => [prime(s.chain), [s.book.barrel.strands.length, s.book.barrel.helices.length]])),
  sites: m.sites.map((s) => ({ chain: prime(s.chain), partner: prime(s.partner), mgToKcxCarbamateC: dist(s.mg, s.kcx), mgToCapCentroid: dist(s.mg, s.cap), kcxToCap: dist(s.kcx, s.cap), mgRadiusFromAxis: r2(Math.hypot(s.mg[0], s.mg[2])), mgHeight: r2(s.mg[1]),
    mgAlongBarrelAxis: s.chain === 'A' ? r2(dot(sub(s.mg, bA.c), bA.axis)) : undefined })),
  siteSpacing: (() => { const ps = m.sites.map((s) => s.mg); let lo = 1e9; for (let i = 0; i < ps.length; i += 1) for (let j = i + 1; j < ps.length; j += 1) lo = Math.min(lo, length(sub(ps[i], ps[j]))); return { closestMgMgNm: r2(lo) }; })(),
  mgLinksChainA: linkLines.map((l) => `${l.slice(12, 27).trim()} - ${l.slice(42, 57).trim()} ${l.slice(73, 78).trim()} A`),
  capContactsChainA: { ownChainWithin04nm: ownContacts('A'), partnerWithin045nm: contacts('A', m.partnerOf.A), partner: prime(m.partnerOf.A) },
  pulled: out.pulledRule, sitsOnAtoms: Object.fromEntries(Object.entries(sitsOn).map(([c, v]) => [prime(c), v])),
};
writeFileSync(`${OUT}measured.json`, JSON.stringify(measured, null, 1));
console.log('rubisco', n, 'atoms', subs.length, 'subunits; dims', JSON.stringify(dims), 'split', SPLIT, 'push', r2(push), 'lift', r2(lift));
console.log('barrel A', JSON.stringify(measured.barrelA), 'counts', JSON.stringify(measured.barrelCounts));
console.log('sites', JSON.stringify(measured.sites.slice(0, 2)), 'sits on atoms', JSON.stringify(measured.sitsOnAtoms.A), JSON.stringify(measured.sitsOnAtoms.I));
void LARGE;
