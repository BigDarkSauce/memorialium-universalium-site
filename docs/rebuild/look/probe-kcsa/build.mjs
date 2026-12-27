// BUILD (authoring time, Node): reads parts-src/kcsa/1BL8.pdb as data (never executed) and writes the page's data in the format the
// shared 3D model reads (probe-real/3d/model.js):
//   data/kcsa.bin       int16 positions (x1000 nm, 3 per atom), uint8 subunit index, uint8 flags (element 0-7, 8 hetero, 32 C-alpha);
//                       EVERY heavy atom of the file (protein, the three K+ ions and the one water), sorted by subunit
//   data/kcsa.json      per subunit: centroid, fold (HELIX records on the C-alpha trace), its textbook drawing (book), explode and
//                       pulled-apart offsets; the ions, the water and the filter oxygens as marks; the pore profile; extents
//   data/measured.json  every fact the notes quote, and the checks (atom count, quarter-turn symmetry, diagram on its atoms)
//   drawing.svg         the 2D proof: the drawing of two opposite subunits in the picture plane
//   node docs/rebuild/look/probe-kcsa/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parsePdb } from '../../../../tools/parts/pdb.mjs';
import { mean, sub, add, scale, dot, length, planeNormal, frameFrom } from '../../../../tools/parts/geom.mjs';
import { hydrophobicSlab } from '../../../../tools/parts/belt.mjs';
import { poreAlong } from '../../../../tools/parts/pore.mjs';
import { cartoonOf } from '../../../../tools/parts/secondary.mjs';
import { slabAgrees } from '../../../../tools/parts/recipes/kcsa.mjs';
import { bookOf, wallOf, svgOf, mix, RECIPE } from './kcsa.mjs';
import { kcsaArrays } from './textbook.js';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const SRC = fileURLToPath(new URL('../../../../parts-src/kcsa/', import.meta.url));
const OUT = `${HERE}data/`;
mkdirSync(OUT, { recursive: true });
const source = JSON.parse(readFileSync(`${SRC}source.json`, 'utf8'));
const text = readFileSync(`${SRC}${source.file}`, 'utf8');
const struct = parsePdb(text);
const CHAINS = ['A', 'B', 'C', 'D'];
const r2 = (v) => Math.round(v * 100) / 100; const r3 = (v) => Math.round(v * 1000) / 1000; const v2 = (p) => p.map(r2);
const deg = (a) => r2((a * 180) / Math.PI);
const pct = (sorted, f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(f * (sorted.length - 1))))];
const EL = { C: 0, N: 1, O: 2, S: 3, P: 4, K: 5 };

// ---- the file's own heavy-atom count, read independently of parsePdb (every ATOM and HETATM line whose element is not H) --------------
const fileHeavy = text.split(/\r?\n/).filter((l) => /^(ATOM {2}|HETATM)/.test(l) && (l.slice(76, 78).trim() || l.slice(12, 14).trim()) !== 'H' && (l[16] === ' ' || l[16] === 'A')).length;

// ---- tokens (inks only from css/tokens.css) ---------------------------------------------------------------------------------------------
const TOKENS = readFileSync(fileURLToPath(new URL('../../../../css/tokens.css', import.meta.url)), 'utf8');
const token = (name) => { const mm = new RegExp(`--mu-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(TOKENS); if (!mm) throw new Error(`token --mu-${name} not found`); return mm[1].toLowerCase(); };
const INDIGO = token('d'); const FILL = { A: INDIGO, C: INDIGO, B: mix(INDIGO, '#ffffff', 0.28), D: mix(INDIGO, '#ffffff', 0.28) };

// ---- frame: the recipe's (tools/parts/recipes/kcsa.mjs): y = normal of the four chain centroids' plane (the pore axis), +y towards the
// filter (extracellular), y = 0 at the middle of the estimated hydrophobic slab; then turned about y so x runs along chain A's drawing plane
const ca = struct.atoms.filter((a) => a.name === 'CA');
const cents = CHAINS.map((c) => mean(ca.filter((a) => a.chain === c).map((a) => a.p)));
const centre = mean(cents);
const [f0, f1] = source.pore.filterResidues;
const filterC = mean(ca.filter((a) => a.seq >= f0 && a.seq <= f1).map((a) => a.p));
const raw = planeNormal(cents); const axis = dot(sub(filterC, centre), raw) < 0 ? scale(raw, -1) : raw;
const slab = hydrophobicSlab(ca.map((a) => { const rel = sub(a.p, centre); const y = dot(rel, axis); return { y: y / 10, r: Math.hypot(...sub(rel, scale(axis, y))) / 10, res: a.res }; }));
const frame0 = frameFrom(add(centre, scale(axis, slab.mid * 10)), axis, cents[0]);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** A chain's drawing plane: the middle of its atoms' 10th-90th percentile azimuth about the axis (measured from its centroid's). */
function planeOf(pts) {
  const c = mean(pts); const c0 = Math.atan2(c[2], c[0]);
  const rel = pts.map((p) => wrap(Math.atan2(p[2], p[0]) - c0)).sort((a, b) => a - b);
  return { phi: wrap(c0 + (pct(rel, 0.1) + pct(rel, 0.9)) / 2), lo: pct(rel, 0.1), hi: pct(rel, 0.9), centroidAz: c0 };
}
const delta = planeOf(struct.atoms.filter((a) => a.chain === 'A').map((a) => frame0(a.p))).phi;
const toFrame = (p) => { const q = frame0(p); const c = Math.cos(delta); const s = Math.sin(delta); return [q[0] * c + q[2] * s, q[1], -q[0] * s + q[2] * c]; };

// ---- atoms: the four chains, then the ions and the water as a fifth unit (the file puts them in chains A and B; they stand on the axis) --
const unitOf = (a) => (a.res === 'K' || a.res === 'HOH' ? 4 : CHAINS.indexOf(a.chain));
const atoms = [...struct.atoms.map((a) => ({ ...a, het: 0 })), ...struct.hetero.map((a) => ({ ...a, het: 1 }))].map((a) => ({ ...a, f: toFrame(a.p), s: unitOf(a) }));
if (atoms.some((a) => a.s < 0)) throw new Error('an atom outside chains A to D');
if (atoms.length !== fileHeavy) throw new Error(`atom count ${atoms.length} differs from the file's heavy atoms ${fileHeavy}`);
atoms.sort((a, b) => a.s - b.s);
const n = atoms.length; const buf = Buffer.alloc(n * 8);
atoms.forEach((a, i) => {
  for (let k = 0; k < 3; k += 1) buf.writeInt16LE(Math.round(a.f[k] * 1000), i * 6 + k * 2);
  buf[n * 6 + i] = a.s; buf[n * 7 + i] = (EL[a.el.toUpperCase()] ?? 7) | (a.het << 3) | ((a.name === 'CA' && !a.het ? 1 : 0) << 5);
});
writeFileSync(`${OUT}kcsa.bin`, buf);

// ---- the pore: measured along the declared fourfold axis (protein atoms only: the ions and the water sit in it) ------------------------
const protein = atoms.filter((a) => !a.het).map((a) => ({ p: a.f, el: a.el.toUpperCase() }));
const Y0 = -3.2; const Y1 = 3.2;
const profile = poreAlong(protein, { from: [0, Y0, 0], to: [0, Y1, 0] }, { step: 0.05 }).map((q) => ({ y: r2(Y0 + q.s), radius: r3(q.radius) }));
// the ions' band: from the lowest to the highest K+ of the file, plus one ionic radius; there the wall is widened to the ionic radius and a
// hair, so the marks are not cut (the measured filter radius is narrower than an ion: its oxygens hold the ion directly)
const KY = struct.hetero.filter((a) => a.res === 'K').map((a) => toFrame(a.p)[1]);
const ionBand = { y0: Math.min(...KY) - 0.138, y1: Math.max(...KY) + 0.138, r: 0.138 + RECIPE.ionClear };
const wall = wallOf(profile, RECIPE.clear, ionBand);

// ---- per chain: plane, helices, filter, drawing (book), fold --------------------------------------------------------------------------
const tm = source.transmembrane;
const helixName = (h) => (h.from === tm[0][0] ? 'outer helix' : h.from === tm[1][0] ? 'inner helix' : h.to === f0 - 1 ? 'pore helix' : null);
/**
 * A subunit's measured width across its plane, as a table by r (the plane's radial coordinate, 0.05 nm steps): the 5th to 95th percentile
 * of t among the subunit's atoms within 0.25 nm of r (at least 12), smoothed over five steps, then kept inside the subunit's quarter:
 * |t| <= r tan 42 degrees, an 84 degree wedge about the axis centred on its drawing plane (which is the middle of its atoms' azimuths).
 * The four planes are 90 degrees apart, so the four wedges never overlap: neighbours come within 6 degrees and never meet. Never thinner
 * than 0.3 nm, or 80 % of the wedge near the axis (a sliver lets the ink of its far side show through).
 */
function depthBands(pts, phi) {
  const tw = Math.tan((RECIPE.wedgeDeg * Math.PI) / 180); const er = [Math.cos(phi), 0, Math.sin(phi)]; const et = [-Math.sin(phi), 0, Math.cos(phi)];
  const rt = pts.map((p) => [dot(p, er), dot(p, et)]); let raw = [];
  for (let r = 0.05; r <= 2.9 + 1e-9; r += 0.05) {
    const ts = rt.filter((q) => Math.abs(q[0] - r) <= 0.25).map((q) => q[1]).sort((a, b) => a - b);
    if (ts.length >= 12) raw.push({ r, lo: pct(ts, 0.05), hi: pct(ts, 0.95) });
  }
  raw = raw.map((q, i) => { const w = raw.slice(Math.max(0, i - 4), i + 5); return { r: q.r, lo: w.reduce((a, x) => a + x.lo, 0) / w.length, hi: w.reduce((a, x) => a + x.hi, 0) / w.length }; });
  return raw.map((q) => {
    const w = q.r * tw; let lo = Math.max(q.lo, -w); let hi = Math.min(q.hi, w); const need = Math.min(0.3, 0.8 * 2 * w);
    if (!(hi - lo >= need)) { const c = Math.max(-w + need / 2, Math.min(w - need / 2, (lo + hi) / 2)); lo = c - need / 2; hi = c + need / 2; }
    return { r: r2(q.r), lo, hi };
  });
}
const subs = CHAINS.map((chain, i) => {
  const mine = atoms.filter((a) => a.s === i); const pts = mine.map((a) => a.f);
  const pl = planeOf(pts); const er = [Math.cos(pl.phi), 0, Math.sin(pl.phi)]; const et = [-Math.sin(pl.phi), 0, Math.cos(pl.phi)];
  const ry = (p) => [dot(p, er), p[1]];
  const ts = pts.map((p) => dot(p, et)).sort((a, b) => a - b);
  const cas = mine.filter((a) => a.name === 'CA').sort((a, b) => a.seq - b.seq);
  const helices = struct.helices.filter((h) => h.chain === chain).map((h) => {
    const run = cas.filter((a) => a.seq >= h.from && a.seq <= h.to).map((a) => a.f);
    return { name: helixName(h), from: h.from, to: h.to, a: ry(mean(run.slice(0, 4))), b: ry(mean(run.slice(-4))), a3: mean(run.slice(0, 4)), b3: mean(run.slice(-4)) };
  });
  if (helices.some((h) => !h.name) || helices.length !== 3) throw new Error(`chain ${chain}: helices ${JSON.stringify(helices.map((h) => [h.from, h.to]))}`);
  const filter = cas.filter((a) => a.seq >= f0 && a.seq <= f1).map((a) => ry(a.f));
  const book = bookOf({ chain, phi: pl.phi, halfDepth: Math.min(RECIPE.maxHalfDepth, (pct(ts, 0.9) - pct(ts, 0.1)) / 2), tc: (pct(ts, 0.9) + pct(ts, 0.1)) / 2, depth: depthBands(pts, pl.phi), helices, filter, fill: FILL[chain] }, wall);
  const { segments } = cartoonOf(struct.atoms.filter((a) => a.chain === chain), struct.helices, struct.sheets, chain, toFrame);
  const seqs = mine.filter((a) => !a.het).map((a) => a.seq);
  return {
    i, chain, group: 'subunit', label: `subunit ${chain}`, molecule: 'Potassium channel protein KcsA', atoms: mine.length, residues: new Set(seqs).size, seqRange: [Math.min(...seqs), Math.max(...seqs)],
    centroid: v2(mean(pts)), fill: FILL[chain], book, cartoon: segments.map((g) => ({ k: g.kind, p: g.points.map(v2) })).filter((g) => g.p.length >= 2),
    plane: { phiDeg: deg(pl.phi), azimuth10to90Deg: [deg(pl.lo), deg(pl.hi)], centroidAzDeg: deg(pl.centroidAz), t10to90: [r2(pct(ts, 0.1)), r2(pct(ts, 0.9))] },
    helixAxes: helices.map((h) => ({ name: h.name, from: h.from, to: h.to, a: v2(h.a3), b: v2(h.b3), tiltDeg: r2((Math.acos(Math.abs(sub(h.b3, h.a3)[1]) / Math.hypot(...sub(h.b3, h.a3))) * 180) / Math.PI) })),
    er, pts,
  };
});
const ionAtoms = atoms.filter((a) => a.s === 4);
subs.push({ i: 4, chain: 'ions', group: 'ions', label: 'ions and water', molecule: `${ionAtoms.filter((a) => a.res === 'K').length} K+ ions and ${ionAtoms.filter((a) => a.res === 'HOH').length} water, as the file holds them`, atoms: ionAtoms.length, residues: ionAtoms.length,
  seqRange: [Math.min(...ionAtoms.map((a) => a.seq)), Math.max(...ionAtoms.map((a) => a.seq))], centroid: v2(mean(ionAtoms.map((a) => a.f))), fill: token('c'), book: null, cartoon: [], er: [0, 0, 0], pts: ionAtoms.map((a) => a.f) });

// ---- marks: the ions and the water at their file positions; the filter's carbonyl oxygens (O of 75-78) and the Thr75 side-chain oxygen ---
const marks = {
  ions: (() => {
    // Two K+ at a time in the filter, about 0.75 nm apart (Doyle et al. 1998): the outer ion is the highest; the inner one is the K+ whose
    // distance from it is nearest 0.75 nm; a K+ closer than 0.4 nm to the inner one is that ion's other position (two cations cannot sit
    // 0.33 nm apart). Every atom stays in the real layer; only the marks tell them apart.
    const ks = ionAtoms.filter((a) => a.res === 'K').sort((a, b) => b.f[1] - a.f[1]);
    const role = new Map(); const outer = ks[0]; role.set(outer, 'outer');
    const rest = ks.slice(1).sort((a, b) => Math.abs(length(sub(a.f, outer.f)) - 0.75) - Math.abs(length(sub(b.f, outer.f)) - 0.75));
    if (rest[0]) role.set(rest[0], 'inner');
    for (const a of rest.slice(1)) role.set(a, length(sub(a.f, rest[0].f)) < 0.4 ? 'alt' : 'other');
    return ionAtoms.map((a) => ({ k: a.res, s: 4, chain: a.chain, seq: a.seq, p: v2(a.f), role: a.res === 'K' ? role.get(a) : 'water' }));
  })(),
  oxygens: atoms.filter((a) => !a.het && a.seq >= f0 && a.seq <= f1 - 1 && (a.name === 'O' || (a.seq === f0 && a.name === 'OG1'))).map((a) => ({ s: a.s, chain: a.chain, seq: a.seq, res: a.res, name: a.name, p: v2(a.f) })),
};

// ---- layouts: pulled apart (each subunit straight out from the axis, the least push that leaves no two units in one 0.6 nm cell) and
// exploded (radial, at least 2.4 nm); the ions stay on the axis in both ---------------------------------------------------------------
const CELL = 0.6;
const cells = (pts, off) => new Set(pts.map((p) => `${Math.floor((p[0] + off[0]) / CELL)},${Math.floor((p[1] + off[1]) / CELL)},${Math.floor((p[2] + off[2]) / CELL)}`));
const meets = (a, b) => { for (const k of a) if (b.has(k)) return true; return false; };
let push = 0;
for (; push < 6; push += 0.1) {
  const v = subs.map((s) => cells(s.pts, scale(s.er, push)));
  let clash = false; for (let a = 0; a < v.length && !clash; a += 1) for (let b = a + 1; b < v.length; b += 1) if (meets(v[a], v[b])) { clash = true; break; }
  if (!clash) break;
}
for (const s of subs) { s.pulled = v2(scale(s.er, push)); s.explode = v2(scale(s.er, Math.max(Math.hypot(s.centroid[0], s.centroid[2]) * 0.9, 2.4))); }
const extentOf = (off) => { const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9]; for (const a of atoms) { const o = off(a.s); for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], a.f[k] + o[k]); hi[k] = Math.max(hi[k], a.f[k] + o[k]); } } return { lo: v2(lo), hi: v2(hi) }; };
const extent = { exact: extentOf(() => [0, 0, 0]), pulled: extentOf((s) => subs[s].pulled), exploded: extentOf((s) => subs[s].explode) };

// ---- checks: does every drawn body sit on its own chain's atoms? Every 3rd vertex of the textbook body: distance to the nearest heavy
// atom of the same chain (and of any chain). And is the four-fold real? Each chain turned a quarter about y onto its neighbour. ------------
function onAtoms(s) {
  const G = 0.4; const grid = new Map(); for (const p of s.pts) { const k = `${Math.floor(p[0] / G)},${Math.floor(p[1] / G)},${Math.floor(p[2] / G)}`; (grid.get(k) ?? grid.set(k, []).get(k)).push(p); }
  const near = (q) => { const i = Math.floor(q[0] / G); const j = Math.floor(q[1] / G); const k = Math.floor(q[2] / G); let best = 9; for (let a = -2; a <= 2; a += 1) for (let b = -2; b <= 2; b += 1) for (let c = -2; c <= 2; c += 1) for (const p of grid.get(`${i + a},${j + b},${k + c}`) ?? []) best = Math.min(best, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); return best; };
  const { body, lines } = kcsaArrays(s.book); const d = []; const dl = [];
  for (let v = 0; v < body.p.length / 3; v += 3) d.push(near([body.p[v * 3], body.p[v * 3 + 1], body.p[v * 3 + 2]]));
  for (let v = 0; v < lines.p.length / 3; v += 5) dl.push(near([lines.p[v * 3], lines.p[v * 3 + 1], lines.p[v * 3 + 2]]));
  const within = (list, x) => r3(list.filter((q) => q <= x).length / list.length);
  return { bodyVerticesWithin06nm: within(d, 0.6), bodyVerticesWithin04nm: within(d, 0.4), linesWithin06nm: within(dl, 0.6), sampled: d.length };
}
const quarter = (a, b, sgn) => {
  const A = new Map(atoms.filter((x) => x.s === CHAINS.indexOf(a) && x.name === 'CA').map((x) => [x.seq, x.f])); const B = new Map(atoms.filter((x) => x.s === CHAINS.indexOf(b) && x.name === 'CA').map((x) => [x.seq, x.f]));
  let ss = 0; let k = 0; for (const [seq, p] of A) { const q = B.get(seq); if (!q) continue; const th = (sgn * Math.PI) / 2; const r = [p[0] * Math.cos(th) - p[2] * Math.sin(th), p[1], p[0] * Math.sin(th) + p[2] * Math.cos(th)]; ss += (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 + (r[2] - q[2]) ** 2; k += 1; }
  return r3(Math.sqrt(ss / k));
};
// ---- check: the drawn lumen is the measured one. The drawn half-gap at a height is the body's inner edge there (every subunit's plane holds
// the axis, so in the cut-away the gap between A and C is twice it); compared with the measured radius at the gate and in the cavity.
const drawnHalfGap = (y) => { const rows = subs[0].book.rows; const q = rows.reduce((b, x) => (Math.abs(x.y - y) < Math.abs(b.y - y) ? x : b), rows[0]); return r3(q.r0); };
const radiusAt = (y) => profile.reduce((b, q) => (Math.abs(q.y - y) < Math.abs(b.y - y) ? q : b), profile[0]).radius;
const lumenCheck = Object.fromEntries([['gate', profile.filter((q) => q.y >= -2 && q.y <= -0.6).reduce((b, q) => (q.radius < b.radius ? q : b))], ['cavity', profile.filter((q) => q.y >= -0.6 && q.y <= 0.5).reduce((b, q) => (q.radius > b.radius ? q : b))]].map(([k, q]) => {
  const drawn = drawnHalfGap(q.y); const measured = radiusAt(q.y); const diff = r3(drawn - measured);
  if (Math.abs(diff) > 0.03) throw new Error(`the drawn ${k} (half-gap ${drawn} nm at y ${q.y}) differs from the measured radius ${measured} nm by more than 0.03 nm`);
  return [k, { y: q.y, measuredRadiusNm: measured, drawnHalfGapNm: drawn, differenceNm: diff }];
}));
lumenCheck.filter = { y: [r2(ionBand.y0), r2(ionBand.y1)], measuredNarrowestNm: profile.filter((q) => q.y >= ionBand.y0 && q.y <= ionBand.y1).reduce((b, q) => Math.min(b, q.radius), 9), drawnHalfGapNm: r3(ionBand.r), note: 'widened to the K+ ionic radius plus 0.02 nm so the ions show' };
const fourfold = CHAINS.map((c, i) => { const nb = CHAINS[(i + 1) % 4]; return { chain: c, onto: nb, rmsNm: Math.min(quarter(c, nb, 1), quarter(c, nb, -1)) }; });

// ---- out ------------------------------------------------------------------------------------------------------------------------------
const HALF = source.membrane.published.hydrophobicThickness / 2; // ASSUMED slab: the published OPM thickness, centred on our estimated mid-plane
const narrowestIn = (lo, hi) => profile.filter((q) => q.y >= lo && q.y <= hi).reduce((b, q) => (q.radius < b.radius ? q : b), { radius: 9 });
const widestIn = (lo, hi) => profile.filter((q) => q.y >= lo && q.y <= hi).reduce((b, q) => (q.radius > b.radius ? q : b), { radius: -1 });
const filterY = subs[0].book.filter.map((p) => p[1]);
const out = {
  id: 'kcsa', entry: source.entry, name: source.name, state: source.state, licence: source.licence, url: source.url, atoms: n, halfSlab: r3(HALF),
  frame: 'y = normal of the plane of the four chain centroids (the pore axis), +y extracellular (the filter side), y = 0 at the middle of the estimated hydrophobic slab (tools/parts/belt.mjs), x along chain A\'s drawing plane; nm',
  centre: [0, 0, 0], extent, subunits: subs.map(({ pts, er, ...s }) => s), marks, chls: [], pairMarks: [], oec: null, paths: {}, profile,
  filterY: [r2(Math.min(...filterY)), r2(Math.max(...filterY))], pulledRule: { pushNm: r2(push), cellNm: CELL },
};
writeFileSync(`${OUT}kcsa.json`, JSON.stringify(out));
const A = subs[0];
const measured = {
  generated: 'build.mjs', entry: source.entry, licence: source.licence, state: source.state,
  atoms: { drawn: n, fileHeavyAtoms: fileHeavy, equal: n === fileHeavy, protein: atoms.filter((a) => !a.het).length, ions: marks.ions.filter((q) => q.k === 'K').length, water: marks.ions.filter((q) => q.k === 'HOH').length, perChain: subs.slice(0, 4).map((s) => s.atoms) },
  residuesModelled: A.seqRange, helicesChainA: A.helixAxes,
  membrane: { assumedThicknessNm: source.membrane.published.hydrophobicThickness, assumedFrom: source.membrane.published.source, note: source.membrane.published.fetched, estimatedSlab: { thicknessNm: slab.thickness, midOffsetNm: slab.mid, plateau: slab.plateau, agreesWithPublished: slabAgrees(slab, source) } },
  fourfold,
  planes: Object.fromEntries(subs.slice(0, 4).map((s) => [s.chain, s.plane])), halfDepthNm: A.book.halfDepth, wedgeDeg: RECIPE.wedgeDeg,
  pore: { filterY: out.filterY, narrowestInFilter: narrowestIn(out.filterY[0], out.filterY[1]), cavityWidest: widestIn(-0.6, 0.5), narrowestBelowCavity: narrowestIn(-2, -0.6), note: 'radius of the largest axis-centred sphere touching no protein atom (van der Waals surface), tools/parts/pore.mjs' },
  ions: marks.ions.map((q) => ({ k: q.k, role: q.role, chain: q.chain, seq: q.seq, y: q.p[1], r: r2(Math.hypot(q.p[0], q.p[2])) })),
  ionSpacingNm: (() => { const k = marks.ions.filter((q) => q.k === 'K'); const out = {}; for (let i = 0; i < k.length; i += 1) for (let j = i + 1; j < k.length; j += 1) out[`${k[i].seq}-${k[j].seq}`] = r3(length(sub(k[i].p, k[j].p))); return out; })(),
  filterOxygensChainA: marks.oxygens.filter((q) => q.chain === 'A').map((q) => ({ atom: `${q.res}${q.seq} ${q.name}`, y: q.p[1], r: r2(Math.hypot(q.p[0], q.p[2])) })),
  lumenCheck, pulled: out.pulledRule, sitsOnAtoms: Object.fromEntries(subs.slice(0, 4).map((s) => [s.chain, onAtoms(s)])),
};
writeFileSync(`${OUT}measured.json`, JSON.stringify(measured, null, 1));
writeFileSync(`${HERE}drawing.svg`, svgOf({ books: subs.slice(0, 4).map((s) => s.book), half: HALF, ions: marks.ions, oxygens: marks.oxygens.map((q) => { const s = subs[q.s]; return { chain: q.chain, p: [Math.sign(Math.cos(s.book.phi)) * Math.hypot(q.p[0], q.p[2]), q.p[1]] }; }), tags: true }));
console.log('kcsa', n, 'atoms (file heavy atoms', fileHeavy, ')', 'push', r2(push), 'fourfold', JSON.stringify(fourfold));
console.log('lumen', JSON.stringify(lumenCheck)); console.log('pore', JSON.stringify(measured.pore), 'sits on atoms', JSON.stringify(measured.sitsOnAtoms.A));
console.log('planes', JSON.stringify(measured.planes.A), 'rows', A.book.rows.length, 'halfDepth', A.book.halfDepth, 'slab', JSON.stringify(measured.membrane.estimatedSlab));
