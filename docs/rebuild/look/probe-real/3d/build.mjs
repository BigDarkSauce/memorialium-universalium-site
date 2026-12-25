// BUILD (authoring time, Node): reads the four PDB files in parts-src/ as data, in the frame of ../common.mjs
// (y = membrane normal, +y lumen, y = 0 membrane mid-plane, z towards the viewer, nm), and writes compact data for 3d.html:
//   data/<id>.bin   int16 positions (x1000, 3 per atom), uint8 subunit index, uint8 flags (element 0-7, 8 hetero, 16 lipid, 32 C-alpha) - every heavy atom, water left out
//   data/<id>.json  per subunit: centroid, principal axes, TM helix axes (HELIX records), body lobes, cofactor sites,
//                   explode vector, pulled-apart offset; electron-path sites; extents
//   node 3d/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { framed, IDS, caOf, molecules } from '../common.mjs';
import { mean, sub, scale, dot, normalize, length } from '../../../../../tools/parts/geom.mjs';
import { cartoonOf } from '../../../../../tools/parts/secondary.mjs';
import { fillOf, mix } from '../palette.mjs';
import { drawingOf } from '../diagram.js';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = `${HERE}data/`;
const ASSETS = fileURLToPath(new URL('../../../../../assets/parts/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const measured = JSON.parse(readFileSync(`${HERE}../measured.json`, 'utf8'));
const HALF = measured.halfSlabNm; // 1.55 nm: half of the 3.1 nm OPM value for 6FKF, applied to all four as an ASSUMPTION
const r2 = (v) => Math.round(v * 100) / 100;
const v2 = (p) => p.map(r2);
const LIPIDS = new Set(['LMG', 'LHG', 'DGD', 'SQD', 'LMT', 'HTG', '6PL', 'PGV', 'GOL', 'UNL', 'BCT', 'BCR', 'LUT', 'XAT', 'ZEX', 'RRX', 'FME', 'HSK']);
const EL = { C: 0, N: 1, O: 2, S: 3, P: 4, MG: 5, FE: 5, MN: 5, CA: 5, ZN: 5, CU: 5, NA: 5, K: 5, CL: 6 };
const MIN_LOBE_ATOMS = 150;
const PHI = Math.PI * (3 - Math.sqrt(5));

// ---- small linear algebra ------------------------------------------------------------------------------------
function eigen3(m) { // Jacobi for a symmetric 3x3: returns { vals, vecs } sorted by value descending, vecs as unit rows
  const a = m.map((r) => r.slice()); const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 40; it += 1) {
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
  return { vals: idx.map((i) => a[i][i]), vecs: idx.map((i) => normalize([v[0][i], v[1][i], v[2][i]])) };
}
function pca(points) {
  const m = mean(points); const c = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of points) { const d = sub(p, m); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) c[i][j] += d[i] * d[j]; }
  const e = eigen3(c.map((r) => r.map((x) => x / points.length)));
  const [x, y] = e.vecs; let z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; z = normalize(z);
  return { centre: m, axes: [x, y, z], vals: e.vals };
}
const pct = (sorted, f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(f * (sorted.length - 1))))];
/** Oriented lobe from points: axes given, half extent = half of the 15th to 85th percentile range along each axis, centre at the range midpoints. */
function lobeIn(points, axes, kind, lo = 0.15, hi = 0.85, minHalf = 0.3) {
  const c = [0, 0, 0]; const h = [0, 0, 0];
  axes.forEach((ax, k) => {
    const s = points.map((p) => dot(p, ax)).sort((a, b) => a - b);
    const a = pct(s, lo); const b = pct(s, hi); const mid = (a + b) / 2;
    h[k] = Math.max(minHalf, (b - a) / 2);
    for (let i = 0; i < 3; i += 1) c[i] += ax[i] * mid;
  });
  return { kind, c: v2(c), ax: axes.map(v2), h: v2(h), n: points.length };
}
const yawAxes = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];

// ---- helices (the rule of ../measure.mjs, but with full 3D axes) -----------------------------------------------
function tmHelices(struct, toFrame, chain) {
  const mine = struct.helices.filter((h) => h.chain === chain).sort((a, b) => a.from - b.from);
  const cas = caOf(struct.atoms, chain);
  const caRun = (h) => cas.filter((a) => a.seq >= h.from && a.seq <= h.to).sort((a, b) => a.seq - b.seq).map((a) => toFrame(a.p));
  const axisOf = (ca) => (ca.length < 8 ? null : normalize(sub(mean(ca.slice(-4)), mean(ca.slice(0, 4)))));
  const merged = [];
  for (const h of mine) {
    const last = merged[merged.length - 1]; const ax = axisOf(caRun(h)); const lax = last && axisOf(caRun(last));
    if (last && h.from - last.to <= 2 && ax && lax && dot(ax, lax) > 0.8) last.to = Math.max(last.to, h.to); else merged.push({ ...h });
  }
  const out = [];
  for (const h of merged) {
    const ca = caRun(h); if (ca.length < 15) continue;
    const ax = axisOf(ca); const ys = ca.map((p) => p[1]); const y0 = Math.min(...ys); const y1 = Math.max(...ys); const mid = mean(ca);
    if (Math.abs(mid[1]) > HALF) continue;
    const tilt = (Math.acos(Math.min(1, Math.abs(ax[1]))) * 180) / Math.PI;
    if (!(tilt <= 50 && y0 < -0.4 && y1 > 0.4)) continue; // the strict rule: crosses the mid-plane, within 50 degrees of the normal
    const a = mean(ca.slice(0, 4)); const b = mean(ca.slice(-4));
    out.push({ from: h.from, to: h.to, res: ca.length, tilt: Math.round(tilt), a: v2(a), b: v2(b) });
  }
  return out;
}

// ---- cofactors -----------------------------------------------------------------------------------------------
const RING = new Set(['NA', 'NB', 'NC', 'ND', 'MG', 'FE', 'C1A', 'C2A', 'C3A', 'C4A', 'C1B', 'C2B', 'C3B', 'C4B', 'C1C', 'C2C', 'C3C', 'C4C', 'C1D', 'C2D', 'C3D', 'C4D', 'CHA', 'CHB', 'CHC', 'CHD']);
const KIND = { CLA: 'chl', CHL: 'chl', CL0: 'chl', PHO: 'pheo', PL9: 'quinone', PQN: 'quinone', HEM: 'heme', HEC: 'heme', FES: 'fes', SF4: 'fes' };
function cofactorOf(m, toFrame) {
  const k = KIND[m.res]; if (!k) return null;
  let atoms = m.atoms.map((a) => ({ name: a.name, el: a.el.toUpperCase(), p: toFrame(a.p) }));
  let ring = atoms;
  if (k === 'chl' || k === 'pheo' || k === 'heme') ring = atoms.filter((a) => RING.has(a.name));
  if (k === 'quinone') ring = atoms.slice(0, 8);
  if (!ring.length) ring = atoms;
  const pts = ring.map((a) => a.p);
  let c = mean(pts); const centreAtom = ring.find((a) => a.name === 'MG' || a.name === 'FE'); if (centreAtom) c = centreAtom.p;
  const n = pts.length >= 4 ? pca(pts).axes[2] : [0, 1, 0];
  return { k, res: m.res, chain: m.chain, seq: m.seq, p: v2(c), n: v2(n) };
}

// ---- one complex ----------------------------------------------------------------------------------------------
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε' };
const title = (s) => s.toLowerCase().replace(/(^|[ (-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bAtp\b/, 'ATP').replace(/\bCp(\d+)/, 'CP$1').replace(/\bPsi\b/, 'PSI');
const index = { generated: 'build.mjs', halfSlabNm: HALF, complexes: {} };

for (const id of IDS) {
  const f = framed(id); const table = measured.complexes[id].chainTable; const meta = measured.complexes[id];
  const chainOrder = Object.keys(table); const subOf = new Map(chainOrder.map((c, i) => [c, i]));
  const atoms = [];
  for (const a of f.struct.atoms) if (f.chains.has(a.chain) && subOf.has(a.chain)) atoms.push({ p: f.toFrame(a.p), el: a.el.toUpperCase(), s: subOf.get(a.chain), het: 0, lip: 0, seq: a.seq, ca: a.name === 'CA' ? 1 : 0 });
  const hetMols = [];
  for (const a of f.struct.hetero) {
    if (!f.chains.has(a.chain) || a.res === 'HOH' || !subOf.has(a.chain)) continue;
    atoms.push({ p: f.toFrame(a.p), el: a.el.toUpperCase(), s: subOf.get(a.chain), het: 1, lip: LIPIDS.has(a.res) ? 1 : 0, seq: a.seq });
  }
  if (atoms.length !== meta.atomsDrawnInReal) throw new Error(`${id}: ${atoms.length} atoms, measured.json says ${meta.atomsDrawnInReal}`);
  atoms.sort((a, b) => a.s - b.s);
  const n = atoms.length; const buf = Buffer.alloc(n * 8);
  atoms.forEach((a, i) => {
    for (let k = 0; k < 3; k += 1) { const q = Math.round(a.p[k] * 1000); if (Math.abs(q) > 32767) throw new Error('int16 range'); buf.writeInt16LE(q, i * 6 + k * 2); }
    buf[n * 6 + i] = a.s; buf[n * 7 + i] = (EL[a.el] ?? 7) | (a.het << 3) | (a.lip << 4) | ((a.ca ?? 0) << 5);
  });
  writeFileSync(`${OUT}${id}.bin`, buf);

  // ---- subunits
  const subs = chainOrder.map((chain, i) => {
    const mine = atoms.filter((a) => a.s === i); const protein = mine.filter((a) => !a.het); const pts = mine.map((a) => a.p);
    const body = protein.length ? protein.map((a) => a.p) : pts;
    const centroid = mean(body); const seqs = protein.map((a) => a.seq);
    const group = table[chain].group; const g = GREEK[group] ?? group;
    const many = chainOrder.filter((c) => table[c].group === group).length > 1;
    const helices = tmHelices(f.struct, f.toFrame, chain);
    const above = body.filter((p) => p[1] > HALF).length / body.length; const below = body.filter((p) => p[1] < -HALF).length / body.length;
    const p = pca(body);
    return { i, chain, group, label: /\?$/.test(g) ? `chain ${chain}` : many ? `${g} (${chain})` : g, molecule: title(table[chain].molecule), atoms: mine.length, proteinAtoms: protein.length,
      residues: new Set(seqs).size, seqRange: seqs.length ? [Math.min(...seqs), Math.max(...seqs)] : null, centroid: v2(centroid), axes: p.axes.map(v2),
      extent: v2([3, 4, 5].map(() => 0)), lumenFrac: r2(above), stromaFrac: r2(below), helices, lobes: [], pts: body };
  });
  // cartoon: every HELIX and SHEET record of the chain, as drawn segments on the C-alpha trace (tools/parts/secondary.mjs).
  // Strands also carry the sheet normal at each point: the pleat (raw C-alpha minus its smoothed point) alternates above and
  // below the sheet, so its sign-aligned running mean is the normal. Nothing is smoothed beyond the four-atom helix axis.
  const chainAtoms = new Map(); for (const a of f.struct.atoms) { if (!chainAtoms.has(a.chain)) chainAtoms.set(a.chain, []); chainAtoms.get(a.chain).push(a); }
  for (const s of subs) {
    const own = chainAtoms.get(s.chain) ?? [];
    const { segments } = cartoonOf(own, f.struct.helices, f.struct.sheets, s.chain, f.toFrame);
    const rawCa = own.filter((a) => a.name === 'CA').map((a) => f.toFrame(a.p));
    s.cartoon = segments.map((g) => {
      const out = { k: g.kind, p: g.points.map(v2) };
      if (g.kind === 'E') {
        let prev = null;
        out.nrm = g.points.map((q) => {
          let best = null; let bd = 1e9; for (const r of rawCa) { const d = (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 + (r[2] - q[2]) ** 2; if (d < bd) { bd = d; best = r; } }
          let nv = sub(best, q); if (length(nv) < 1e-4) nv = prev ?? [0, 1, 0];
          nv = normalize(nv); if (prev && dot(nv, prev) < 0) nv = scale(nv, -1); prev = nv; return nv;
        });
        // running mean of three, then re-normalise
        out.nrm = out.nrm.map((_, i, a) => v2(normalize(mean(a.slice(Math.max(0, i - 1), i + 2)))));
      }
      return out;
    }).filter((g) => g.p.length >= 2);
  }
  // lobes
  for (const s of subs) {
    const lobes = [];
    if (s.helices.length >= 1) {
      const xz = s.helices.map((h) => [(h.a[0] + h.b[0]) / 2, (h.a[2] + h.b[2]) / 2]);
      let yaw = 0;
      if (xz.length >= 2) {
        const mx = xz.reduce((a, b) => a + b[0], 0) / xz.length; const mz = xz.reduce((a, b) => a + b[1], 0) / xz.length;
        let sxx = 0; let szz = 0; let sxz = 0; for (const [x, z] of xz) { sxx += (x - mx) ** 2; szz += (z - mz) ** 2; sxz += (x - mx) * (z - mz); }
        yaw = 0.5 * Math.atan2(2 * sxz, sxx - szz);
      }
      const axes = yawAxes(yaw);
      if (xz.length >= 2) {
        const us = xz.map(([x, z]) => x * axes[0][0] + z * axes[0][2]); const vs = xz.map(([x, z]) => x * axes[2][0] + z * axes[2][2]);
        const u0 = Math.min(...us); const u1 = Math.max(...us); const v0 = Math.min(...vs); const v1 = Math.max(...vs);
        const cu = (u0 + u1) / 2; const cv = (v0 + v1) / 2;
        const c = [axes[0][0] * cu + axes[2][0] * cv, 0, axes[0][2] * cu + axes[2][2] * cv];
        lobes.push({ kind: 'tm', c: v2(c), ax: axes.map(v2), h: v2([(u1 - u0) / 2 + 0.12, HALF + 0.12, (v1 - v0) / 2 + 0.04]), n: 0 });
      }
      for (const [kind, sel] of [['lumen', (p) => p[1] >= HALF], ['stroma', (p) => p[1] <= -HALF]]) {
        const part = s.pts.filter(sel); if (part.length < MIN_LOBE_ATOMS) continue;
        const l = lobeIn(part, axes, kind, 0.12, 0.88);
        if (kind === 'lumen') { const lo = HALF - 0.4; const top = l.c[1] + l.h[1]; const bot = Math.max(l.c[1] - l.h[1], lo); l.c[1] = r2((top + bot) / 2); l.h[1] = r2((top - bot) / 2); } else { const hiY = -(HALF - 0.4); const bot = l.c[1] - l.h[1]; const top = Math.min(l.c[1] + l.h[1], hiY); l.c[1] = r2((top + bot) / 2); l.h[1] = r2((top - bot) / 2); }
        if (l.h[1] > 0.2) lobes.push(l);
      }
    }
    if (!lobes.length && s.pts.length >= 40 && !(s.helices.length >= 1 && s.atoms < 1200)) {
      // upright, turned only about the membrane normal: the drawing's rounded shapes stand as the 2D proof draws them
      const xs = s.pts.map((p) => [p[0], p[2]]); const mx = xs.reduce((a, b) => a + b[0], 0) / xs.length; const mz = xs.reduce((a, b) => a + b[1], 0) / xs.length;
      let sxx = 0; let szz = 0; let sxz = 0; for (const [x, z] of xs) { sxx += (x - mx) ** 2; szz += (z - mz) ** 2; sxz += (x - mx) * (z - mz); }
      const whole = lobeIn(s.pts, yawAxes(0.5 * Math.atan2(2 * sxz, sxx - szz)), 'whole', 0.12, 0.88, 0.32);
      // the 3-axis oriented box of the atoms: its centre is the centre of the percentile ranges, not the centroid
      lobes.push(whole);
    }
    // An elongated subunit (the central stalk, the peripheral arm) is drawn as the textbook draws it: a round tube along
    // its spine, which is the axis of its longest helix (four-C-alpha running mean, tools/parts/secondary.mjs), sized to hold
    // three quarters of its atoms. Atoms well outside that tube, if many, get a lobe of their own.
    const whole = lobes.length === 1 && lobes[0].kind === 'whole' ? lobes[0] : null;
    const longest = (s.cartoon ?? []).filter((g) => g.k === 'H').sort((x, y) => y.p.length - x.p.length)[0];
    // elongated: the true (principal-axis) shape is at least 2.1 times as long as it is wide
    const shape = whole ? [...lobeIn(s.pts, s.axes, 'whole', 0.12, 0.88, 0.32).h].sort((x, y) => y - x) : null;
    // ...and its longest helix is half again as long as its body (a coiled coil or an arm; an alpha or beta subunit is long but its helices are short)
    const helixLength = longest ? longest.p.slice(1).reduce((acc, q, i) => acc + length(sub(q, longest.p[i])), 0) : 0;
    if (whole && longest && shape[0] >= 2.1 * shape[1] && (helixLength >= 1.5 * 2 * shape[0] || shape[0] >= 4 * shape[1])) { // or so thin it is an arm whatever its helices
      const spine = longest.p;
      const distTo = (q) => { let best = 1e9; for (let i = 0; i + 1 < spine.length; i += 1) { const A = spine[i]; const B = spine[i + 1]; const u = sub(B, A); const L2 = dot(u, u) || 1e-9; const t = Math.max(0, Math.min(1, dot(sub(q, A), u) / L2)); best = Math.min(best, length(sub(q, [A[0] + u[0] * t, A[1] + u[1] * t, A[2] + u[2] * t]))); } return best; };
      const ds = s.pts.map(distTo); const sorted = [...ds].sort((x, y) => x - y);
      const r = Math.min(0.9, Math.max(0.35, pct(sorted, 0.75)));
      // one smooth tube, as the 2D proof draws the stalk and the arm (no second lobe for the atoms outside it)
      const out = [{ kind: 'spine', p: spine, r: r2(r), n: s.pts.length }];
      s.lobes = out;
    } else {
      // a membrane body holding one or two helices is at least a helix wide
      for (const l of lobes) if (l.kind === 'tm') l.h[2] = Math.max(l.h[2], 0.45);
      s.lobes = lobes;
    }
  }

  // ---- textbook shapes: the 2D proof's rules (diagram.js chainShapes), carried into depth with the same percentiles ----------
  // extrinsic lobe: 1.3 x the 25th-75th percentile extent about its centre, corner 0.6 nm, a lumenal lobe starts at HALF - 0.4;
  // TM body: across the slab, as wide as its helices plus 0.4 nm each side and at least n x 0.62 + 0.4; corner 0.4 nm; helices
  // drawn as even squiggles inside it. A subunit with neither: 10th-90th percentile box, corner 0.8. Small subunits: TM body only.
  // The stalk and the arm keep their spine tube. Every number below is measured; only the vocabulary is authored.
  const SMALL = (g) => g === 'small' || g === 'cyt b559' || (g.endsWith('?') && g !== 'PsaE?');
  const range = (vals, lo, hi) => { const v = [...vals].sort((a, b) => a - b); return [pct(v, lo), pct(v, hi)]; };
  const grow = ([a, b], k) => { const c = (a + b) / 2; return [c - (c - a) * k, c + (b - c) * k]; };
  const rbox = (xr, yr, zr, r) => ({ c: v2([(xr[0] + xr[1]) / 2, (yr[0] + yr[1]) / 2, (zr[0] + zr[1]) / 2]), h: v2([(xr[1] - xr[0]) / 2, (yr[1] - yr[0]) / 2, (zr[1] - zr[0]) / 2]), r });
  for (const s of subs) {
    const boxes = []; let rows = null; const small = SMALL(s.group);
    if (s.lobes.some((l) => l.kind === 'spine')) { s.book = { boxes, rows, spine: s.lobes.find((l) => l.kind === 'spine') }; continue; }
    if (!small) {
      for (const side of ['lumen', 'stroma']) {
        const part = s.pts.filter(side === 'lumen' ? (p) => p[1] >= HALF : (p) => p[1] <= -HALF); if (part.length < MIN_LOBE_ATOMS) continue;
        const xr = grow(range(part.map((p) => p[0]), 0.25, 0.75), 1.3); const zr = grow(range(part.map((p) => p[2]), 0.25, 0.75), 1.3); let yr = grow(range(part.map((p) => p[1]), 0.25, 0.75), 1.3);
        const lo = HALF - 0.4; yr = side === 'lumen' ? [Math.max(yr[0], lo), yr[1]] : [yr[0], Math.min(yr[1], -lo)];
        if (xr[1] - xr[0] < 0.5 || yr[1] - yr[0] < 0.4) continue;
        boxes.push(rbox(xr, yr, zr, 0.6));
      }
    }
    if (s.helices.length) {
      const xs = s.helices.flatMap((h) => [h.a[0], h.b[0]]); const zs = s.helices.flatMap((h) => [h.a[2], h.b[2]]); const ys = s.helices.flatMap((h) => [h.a[1], h.b[1]]);
      const pad = small ? 0.3 : 0.4; const n = s.helices.length;
      const mid = (Math.min(...xs) + Math.max(...xs)) / 2; const w = Math.max(Math.max(...xs) - Math.min(...xs) + 2 * pad, n * 0.62 + 0.4);
      const zmid = (Math.min(...zs) + Math.max(...zs)) / 2; const d = Math.max(Math.max(...zs) - Math.min(...zs) + 2 * pad, 0.9);
      const y0 = Math.min(-HALF, Math.min(...ys) - 0.15); const y1 = Math.max(HALF, Math.max(...ys) + 0.15);
      let body = rbox([mid - w / 2, mid + w / 2], [y0, y1], [zmid - d / 2, zmid + d / 2], 0.4);
      if (s.group === 'c-ring') {
        // a column of the ring, as the 2D proof draws each one: turned to face out from the ring axis (y), 0.9 nm across the
        // ring's tangent, as deep as its two helices are apart radially plus 0.3 nm each side
        const cxz = [s.helices.reduce((a, h) => a + (h.a[0] + h.b[0]) / 2, 0) / n, s.helices.reduce((a, h) => a + (h.a[2] + h.b[2]) / 2, 0) / n];
        const rad = Math.hypot(cxz[0], cxz[1]) || 1; const er = [cxz[0] / rad, 0, cxz[1] / rad]; const et = [-er[2], 0, er[0]];
        const radial = s.helices.map((h) => ((h.a[0] + h.b[0]) / 2) * er[0] + ((h.a[2] + h.b[2]) / 2) * er[2]);
        const depth = (Math.max(...radial) - Math.min(...radial)) / 2 + 0.3; const rm = (Math.max(...radial) + Math.min(...radial)) / 2;
        body = { c: v2([er[0] * rm, (y0 + y1) / 2, er[2] * rm]), h: v2([0.45, (y1 - y0) / 2, depth]), r: 0.3, ax: [et, [0, 1, 0], er].map(v2) };
      }
      boxes.push(body); rows = { box: boxes.length - 1, n, squiggle: s.group !== 'c-ring' };
    } else if (!boxes.length && s.pts.length >= 40) {
      boxes.push(rbox(range(s.pts.map((p) => p[0]), 0.1, 0.9), range(s.pts.map((p) => p[1]), 0.1, 0.9), range(s.pts.map((p) => p[2]), 0.1, 0.9), 0.8));
    }
    s.book = { boxes, rows, spine: null };
  }

  // ---- the approved 2D drawing as data (diagram.js), and the depth each chain's shapes are given in 3D: the centre and half
  // of its 10th-90th percentile z range, and its centroid (where a ring column stands)
  const drawing = drawingOf(id, measured);
  const depth = {};
  for (const s of subs) {
    const zs = s.pts.map((p) => p[2]).sort((a, b) => a - b); const z0 = pct(zs, 0.1); const z1 = pct(zs, 0.9);
    // centred on the chain's mean depth (the 2D drawing stacks its shapes in that order) and at most 0.9 nm deep each way, so a
    // deep subunit drawn behind another in 2D never pushes its face in front of it in 3D
    depth[s.chain] = { zc: r2(s.centroid[2]), zh: r2(Math.min(0.9, (z1 - z0) / 2)), cx: r2(s.centroid[0]), cz: r2(s.centroid[2]) };
  }
  // the 2D proof paints its small subunits first, behind every other body (diagram.js paint): in the textbook they sit just
  // behind the nearest-to-back big body, thin, so seen from the front they are where the drawing has them. Fold and real keep true depth.
  const bigZ = subs.filter((s) => !SMALL(s.group)).map((s) => depth[s.chain].zc);
  if (bigZ.length) for (const s of subs) if (SMALL(s.group)) depth[s.chain] = { ...depth[s.chain], zc: r2(Math.min(...bigZ) - 0.5), zh: 0.4, behind: true };

  // ---- complex centre, extents, explode vectors ----------------------------------------------------------------
  const ctr = mean(atoms.filter((a) => !a.het).map((a) => a.p));
  const unitOf = (s) => (id === 'atp-synthase' && s.group === 'c-ring' ? 'c' : s.i);
  // explode: classic radial push from the complex centre, with a floor so central subunits still leave the centre
  const clusters = new Map(); for (const s of subs) { const k = unitOf(s); (clusters.get(k) ?? clusters.set(k, []).get(k)).push(s); }
  const unitCentre = (members) => mean(members.map((s) => s.centroid));
  [...clusters.values()].forEach((members, ci) => {
    const uc = unitCentre(members); let v = sub(uc, ctr); let len = length(v);
    if (len < 0.4) { const a = ci * PHI; v = [Math.cos(a), 0.3, Math.sin(a)]; len = length(v); }
    const dir = scale(v, 1 / len); const mag = Math.max(len * 0.9, 2.4);
    for (const s of members) s.explode = v2(scale(dir, mag));
  });

  // ---- pulled apart: extrinsic parts lifted along the membrane normal, then every unit separated in the membrane plane --------
  // unit disc radius: half the 5th to 95th percentile size of its atoms in x and z. Gap 0.3 nm. 400 fixed relaxation sweeps.
  const units = [...clusters.entries()].map(([k, members]) => {
    const pts = members.flatMap((s) => s.pts); const xs = pts.map((p) => p[0]).sort((a, b) => a - b); const zs = pts.map((p) => p[2]).sort((a, b) => a - b);
    const c = unitCentre(members); const above = members.reduce((a, s) => a + s.lumenFrac * s.atoms, 0) / members.reduce((a, s) => a + s.atoms, 0);
    const below = members.reduce((a, s) => a + s.stromaFrac * s.atoms, 0) / members.reduce((a, s) => a + s.atoms, 0);
    const cls = above > 0.7 ? 'lumen' : below > 0.7 ? 'stroma' : 'tm';
    const cx = (pct(xs, 0.5)); const cz = pct(zs, 0.5);
    const r = Math.max(0.8, Math.min(Math.hypot((pct(xs, 0.95) - pct(xs, 0.05)) / 2, (pct(zs, 0.95) - pct(zs, 0.05)) / 2) * 0.72, 5));
    return { k, members, cls, x: cx, z: cz, x0: cx, z0: cz, y: c[1], r, dy: 0 };
  });
  for (const u of units) { if (u.cls === 'lumen') u.dy = 1.6 + 0.35 * (u.y - HALF); else if (u.cls === 'stroma') u.dy = -(1.6 + 0.35 * (-u.y - HALF)); }
  for (const cls of ['lumen', 'tm', 'stroma']) {
    const grp = units.filter((u) => u.cls === cls);
    for (let it = 0; it < 400; it += 1) {
      let moved = 0;
      for (let a = 0; a < grp.length; a += 1) for (let b = a + 1; b < grp.length; b += 1) {
        const A = grp[a]; const B = grp[b]; let dx = B.x - A.x; let dz = B.z - A.z; let d = Math.hypot(dx, dz);
        const need = A.r + B.r + 0.3; if (d >= need) continue;
        if (d < 1e-6) { const ang = (a * 7 + b) * PHI; dx = Math.cos(ang); dz = Math.sin(ang); d = 1; }
        const push = (need - d) / 2 * 0.5; const ux = dx / d; const uz = dz / d;
        A.x -= ux * push; A.z -= uz * push; B.x += ux * push; B.z += uz * push; moved += push;
      }
      if (moved < 1e-4) break;
    }
  }
  for (const u of units) for (const s of u.members) s.pulled = v2([u.x - u.x0, u.dy, u.z - u.z0]);

  // ---- cofactors and sites -------------------------------------------------------------------------------------
  const mols = molecules(f.struct.hetero.filter((a) => a.res !== 'HOH' && f.chains.has(a.chain)));
  const cof = []; let oec = null;
  for (const m of mols) {
    if (!subOf.has(m.chain)) continue;
    if (m.res === 'OEX') { oec = { s: subOf.get(m.chain), atoms: m.atoms.map((a) => ({ el: a.el.toUpperCase(), name: a.name, p: v2(f.toFrame(a.p)) })) }; continue; }
    const c = cofactorOf(m, f.toFrame); if (c) cof.push({ ...c, s: subOf.get(m.chain) });
  }
  const nearest = (list, p) => list.reduce((b, c) => (!b || length(sub(c.p, p)) < length(sub(b.p, p)) ? c : b), null);
  const sites = {}; const paths = {}; const cofOf = (res, chain) => cof.filter((c) => c.res === res && (!chain || [].concat(chain).includes(c.chain)));
  const site = (name, label, p, s, kind, assumed = false) => { sites[name] = { label, p: v2(p), s, kind, assumed }; };
  const mc = meta.cofactors;
  if (id === 'psii') {
    const oc = mean(oec.atoms.map((a) => a.p)); site('oec', 'OEC (Mn4CaO5)', oc, oec.s, 'oec');
    site('p680', 'P680', mc.P680.p, subOf.get('A'), 'pair');
    const qa = cofOf('PL9', 'D')[0]; const qb = cofOf('PL9', 'A')[0]; const pheo = nearest(cofOf('PHO', 'A'), qa.p);
    site('pheo', 'Pheo', pheo.p, pheo.s, 'pheo'); site('qa', 'QA', qa.p, qa.s, 'quinone'); site('qb', 'QB', qb.p, qb.s, 'quinone');
    paths.electron = { label: 'electron path: OEC to P680 to Pheo to QA to QB', points: ['oec', 'p680', 'pheo', 'qa', 'qb'], note: 'each node is a cofactor position in 3WU2; the tyrosine between OEC and P680 is not drawn' };
  } else if (id === 'cytb6f') {
    const hems = cofOf('HEM', 'A'); const hemeL = hems.reduce((b, c) => (c.p[1] > b.p[1] ? c : b)); const hemeH = hems.reduce((b, c) => (c.p[1] < b.p[1] ? c : b));
    const hemeN = cofOf('HEC', 'A')[0]; const fes = nearest(cofOf('FES'), hemeL.p); const hemeF = nearest(cofOf('HEC', ['C', 'K']), fes.p);
    site('hemeL', 'heme bL', hemeL.p, hemeL.s, 'heme'); site('hemeH', 'heme bH', hemeH.p, hemeH.s, 'heme'); site('hemeN', 'heme ci', hemeN.p, hemeN.s, 'heme');
    site('fes', 'Fe-S (Rieske)', fes.p, fes.s, 'fes'); site('hemeF', 'heme f', hemeF.p, hemeF.s, 'heme');
    const mid = (a, b) => scale([a.p[0] + b.p[0], a.p[1] + b.p[1], a.p[2] + b.p[2]], 0.5);
    site('qo', 'Qo (midpoint, assumed)', mid(hemeL, fes), hemeL.s, 'quinone', true); site('qi', 'Qi (midpoint, assumed)', mid(hemeN, hemeH), hemeN.s, 'quinone', true);
    paths.low = { label: 'electron path, low-potential branch: Qo to heme bL to heme bH to Qi', points: ['qo', 'hemeL', 'hemeH', 'qi'], note: 'cofactor positions in 6RQF; the Qo and Qi marks are midpoints between measured cofactors, an assumption of source.json' };
    paths.high = { label: 'electron path, high-potential branch: Qo to Fe-S to heme f', points: ['qo', 'fes', 'hemeF'], note: 'in life the Rieske head swings between the two positions; one model shows only one' };
  } else if (id === 'psi') {
    site('p700', 'P700', mc.P700.p, subOf.get('A'), 'pair');
    const fx = cofOf('SF4', 'A')[0]; const fbs = cofOf('SF4', 'C').sort((a, b) => a.p[1] - b.p[1]); const fb = fbs[0];
    site('fx', 'Fx', fx.p, fx.s, 'fes'); site('fb', 'Fe-S (PsaC)', fb.p, fb.s, 'fes');
    paths.electron = { label: 'electron path: P700 to Fx to the PsaC Fe-S cluster', points: ['p700', 'fx', 'fb'], note: 'cofactor positions in 5L8R; the chlorophyll and phylloquinone steps between P700 and Fx are not drawn' };
  }
  // chlorophyll sample (at most 4 per subunit, spread along x), excluding the pair members
  const skip = new Set(); if (id === 'psii') for (const m of mc.P680.members) skip.add(`${m.chain}${m.seq}`); if (id === 'psi') for (const m of mc.P700.members) skip.add(`${m.chain}${m.seq}`);
  const chls = []; const chlCounts = {};
  for (const s of subs) {
    if (s.group === 'small' || s.helices.length < 2) continue;
    const mine = cof.filter((c) => c.k === 'chl' && c.s === s.i && !skip.has(`${c.chain}${c.seq}`)).sort((a, b) => a.p[0] - b.p[0]);
    if (!mine.length) continue;
    const pick = mine.length <= 4 ? mine : Array.from({ length: 4 }, (_, i) => mine[Math.round((i * (mine.length - 1)) / 3)]);
    chls.push(...pick); chlCounts[s.chain] = { drawn: pick.length, inFile: mine.length };
  }
  const marks = cof.filter((c) => c.k !== 'chl');
  // ATP synthase half-channels: SCHEMATIC. Not resolved in 6FKF; drawn as in the 2D proof, inside subunit a at its ring-facing
  // edge. The frame puts the ring axis on y (x = z = 0) and x towards a, so the interface is at x = ring radius (95th percentile
  // of the ring's protein atoms from the axis). One opens to the lumen (+y), one to the stroma (-y); they are offset along the
  // ring's tangent (z) because the two half-channels do not line up. Which way they are offset is not claimed: either sign draws the same idea.
  let channels = null;
  if (id === 'atp-synthase') {
    const ringI = new Set(subs.filter((x) => x.group === 'c-ring').map((x) => x.i));
    const rr = atoms.filter((a) => ringI.has(a.s) && !a.het).map((a) => Math.hypot(a.p[0], a.p[2])).sort((a, b) => a - b);
    const R = pct(rr, 0.95); const xi = R + 0.15; const deep = xi + 0.75; const dz = 0.55; const sA = subOf.get('a');
    channels = { s: sA, ringRadius: r2(R), note: 'half-channels are schematic: not resolved in the coordinates of 6FKF; placed at the ring-facing edge of subunit a',
      paths: [
        { side: 'lumen', p: [[deep, HALF + 0.35, dz], [deep, 0.3, dz], [xi, 0.3, dz]].map(v2) },
        { side: 'stroma', p: [[xi, -0.3, -dz], [deep, -0.3, -dz], [deep, -(HALF + 0.35), -dz]].map(v2) },
      ] };
    site('halfch', 'half-channels (schematic)', [deep, 0.9, dz], sA, 'channel', true);
  }
  const pairMarks = id === 'psii' ? [{ k: 'pair', p: mc.P680.p, s: subOf.get('A') }] : id === 'psi' ? [{ k: 'pair', p: mc.P700.p, s: subOf.get('A') }] : [];

  // ---- extents (exact, pulled, exploded at 1) ----------------------------------------------------------------------
  const extentOf = (off) => { const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9]; for (const a of atoms) { const o = off(a.s); for (let k = 0; k < 3; k += 1) { const v = a.p[k] + o[k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } } return { lo: v2(lo), hi: v2(hi) }; };
  const extent = { exact: extentOf(() => [0, 0, 0]), pulled: extentOf((s) => subs[s].pulled), exploded: extentOf((s) => subs[s].explode) };
  // every layout the viewer offers, as offsets per chain: exact, pulled apart, exploded at the default 0.65 and at 1. The textbook's
  // placement keeps bodies from passing through each other in all of them (js/core/fold/geometry.js placement)
  const layouts = [{}, Object.fromEntries(subs.map((s) => [s.chain, s.pulled])), ...[0.65, 1].map((k) => Object.fromEntries(subs.map((s) => [s.chain, s.explode.map((v) => r2(v * k))])))];
  const out = {
    id, entry: meta.entry, name: meta.name, state: meta.state, licence: meta.licence, url: meta.url, atoms: n, water: meta.waterExcluded, frame: meta.frame, halfSlab: HALF,
    centre: v2(ctr), extent, drawing, depth, layouts, helixCount: subs.reduce((a, s) => a + s.helices.length, 0), chlorophyll: chlCounts,
    subunits: subs.map(({ pts, ...s }) => s), sites, paths, marks, pairMarks, chls, oec, channels,
    counts: { chlInFile: cof.filter((c) => c.k === 'chl').length, hetero: meta.heteroCounts },
  };
  writeFileSync(`${OUT}${id}.json`, JSON.stringify(out));
  // The lesson stage's copy (js/parts/compiled/fold-part.js): every heavy atom (the same bytes) and each chain's fold.
  writeFileSync(`${ASSETS}${id}.atoms.bin`, buf);
  writeFileSync(`${ASSETS}${id}.fold.json`, JSON.stringify({ format: 'mu-fold/1', id, entry: meta.entry, licence: meta.licence, atoms: n,
    note: 'written by docs/rebuild/look/probe-real/3d/build.mjs from parts-src; frame of the compiled part; atoms sorted by subunit, flags: element 0-7, 8 hetero, 16 lipid, 32 C-alpha',
    // fill: the 2D proof's colour for the subunit (palette.mjs), as the 3D probe tints it (model.js subColor, day theme)
    drawing, depth, layouts, subunits: out.subunits.map((x) => ({ chain: x.chain, group: x.group, atoms: x.atoms, fill: x.group === 'c-ring' ? (x.i % 2 ? '#6a76a6' : '#7a86b4') : x.group === 'small' ? mix(fillOf(id, x.group), x.i % 2 ? '#ffffff' : '#1d1a26', 0.09) : fillOf(id, x.group), cartoon: x.cartoon, lobes: x.lobes, helices: x.helices, book: x.book })), halfSlab: HALF, channels: out.channels }));
  index.complexes[id] = { entry: meta.entry, atoms: n, subunits: subs.length, bytes: buf.length };
  console.log(id, n, 'atoms', subs.length, 'subunits', 'helices', out.helixCount, 'lobes', subs.reduce((a, s) => a + s.lobes.length, 0), 'ext', JSON.stringify(extent.exact), 'pulled', JSON.stringify(extent.pulled));
}
writeFileSync(`${OUT}index.json`, JSON.stringify(index));
