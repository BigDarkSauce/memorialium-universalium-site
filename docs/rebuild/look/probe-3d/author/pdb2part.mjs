// Authoring-time: PDB coordinates -> compact structural part (JSON). Plain Node, no dependencies.
//   node author/pdb2part.mjs            -> parts/kcsa.json, parts/atpsyn.json (+ sizes on stdout)
// Output frame: nanometres, y = membrane normal (pore / rotor axis), y = 0 at the membrane mid-plane.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('../', import.meta.url));
const r3 = (n) => Math.round(n * 1000) / 1000;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const mean = (ps) => mul(ps.reduce(add, [0, 0, 0]), 1 / ps.length);

// ---------------------------------------------------------------- parse
function parse(file) {
  const atoms = [], helix = [], sheet = [], het = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const rec = line.slice(0, 6);
    if (rec === 'ENDMDL') break;
    if (rec === 'HELIX ') helix.push({ chain: line[19], a: +line.slice(21, 25), b: +line.slice(33, 37) });
    else if (rec === 'SHEET ') sheet.push({ chain: line[21], a: +line.slice(22, 26), b: +line.slice(33, 37) });
    else if (rec === 'ATOM  ' || rec === 'HETATM') {
      const alt = line[16]; if (alt !== ' ' && alt !== 'A') continue;
      const a = { name: line.slice(12, 16).trim(), res: line.slice(17, 20).trim(), chain: line[21], seq: +line.slice(22, 26),
        p: [+line.slice(30, 38), +line.slice(38, 46), +line.slice(46, 54)], el: (line.slice(76, 78).trim() || line.slice(12, 14).trim()) };
      if (a.el === 'H') continue;
      (rec === 'ATOM  ' ? atoms : het).push(a);
    }
  }
  return { atoms, helix, sheet, het };
}

// smallest-variance direction of a point set (power iteration on the inverse is overkill: deflate twice)
function planeNormal(ps) {
  const m = mean(ps); const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of ps) { const d = sub(p, m); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += d[i] * d[j]; }
  const mv = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
  const top = (M) => { let v = norm([0.31, 0.57, 0.76]); for (let i = 0; i < 200; i++) v = norm(mv(M, v)); return v; };
  const e1 = top(C); const l1 = dot(e1, mv(C, e1));
  const C2 = C.map((row, i) => row.map((x, j) => x - l1 * e1[i] * e1[j]));
  const e2 = top(C2);
  return norm(cross(e1, e2));
}

// ---------------------------------------------------------------- cartoon segments per chain
function cartoon(chainAtoms, helix, sheet, chainId, toFrame) {
  const ca = chainAtoms.filter((a) => a.name === 'CA').sort((a, b) => a.seq - b.seq);
  const ss = ca.map((a) => helix.some((h) => h.chain === chainId && a.seq >= h.a && a.seq <= h.b) ? 'H'
    : sheet.some((s) => s.chain === chainId && a.seq >= s.a && a.seq <= s.b) ? 'E' : 'C');
  // helices shorter than 4 residues are coil
  for (let i = 0; i < ca.length;) { let j = i; while (j < ca.length && ss[j] === ss[i]) j++; if (ss[i] === 'H' && j - i < 4) for (let k = i; k < j; k++) ss[k] = 'C'; i = j; }
  const P = ca.map((a) => toFrame(a.p));
  const segs = []; const endOf = new Map(); // residue index -> point where a neighbouring coil should attach
  // helix axes first
  for (let i = 0; i < ca.length;) {
    let j = i; while (j < ca.length && ss[j] === ss[i] && (j === i || len(sub(P[j], P[j - 1])) < 0.43)) j++;
    if (ss[i] === 'H' && j - i >= 4) {
      const ax = []; for (let k = i; k + 3 < j; k++) ax.push(mean([P[k], P[k + 1], P[k + 2], P[k + 3]]));
      const d0 = ax.length > 1 ? norm(sub(ax[0], ax[1])) : [0, 0, 0], d1 = ax.length > 1 ? norm(sub(ax[ax.length - 1], ax[ax.length - 2])) : [0, 0, 0];
      const first = add(ax[0], mul(d0, 0.22)), last = add(ax[ax.length - 1], mul(d1, 0.22));
      const pts = [first]; for (let k = 0; k < ax.length; k += 2) pts.push(ax[k]); if ((ax.length - 1) % 2) pts.push(ax[ax.length - 1]); pts.push(last);
      segs.push({ t: 'H', i, j, pts }); endOf.set(i, first); endOf.set(j - 1, last);
    }
    i = j;
  }
  // everything else: tubes through C-alpha, attached to helix ends
  for (let i = 0; i < ca.length;) {
    if (ss[i] === 'H') { i++; continue; }
    let j = i; while (j < ca.length && ss[j] === ss[i] && (j === i || len(sub(P[j], P[j - 1])) < 0.43)) j++;
    const pts = [];
    if (i > 0 && len(sub(P[i], P[i - 1])) < 0.43) pts.push(endOf.get(i - 1) ?? P[i - 1]);
    for (let k = i; k < j; k++) pts.push(ss[i] === 'E' && k > i && k < j - 1 ? mean([P[k - 1], P[k], P[k], P[k + 1]]) : P[k]);
    if (j < ca.length && len(sub(P[j], P[j - 1])) < 0.43) pts.push(endOf.get(j) ?? P[j]);
    if (pts.length >= 2) segs.push({ t: ss[i], i, j, pts });
    i = j;
  }
  return { segs: segs.map((s) => ({ t: s.t, p: s.pts.flat().map(r3) })), residues: ca.length };
}

// ---------------------------------------------------------------- gaussian density + surface nets
function surface(points, { cell = 0.3, sigma = 0.28, iso = 0.6, pad = 1.0, carve = null } = {}) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[a]); hi[a] = Math.max(hi[a], p[a]); }
  for (let a = 0; a < 3; a++) { lo[a] -= pad; hi[a] += pad; }
  const n = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / cell) + 1);
  const f = new Float32Array(n[0] * n[1] * n[2]); const id = (i, j, k) => i + n[0] * (j + n[1] * k);
  const R = Math.ceil((sigma * 3) / cell), inv = 1 / (2 * sigma * sigma);
  for (const p of points) {
    const c = [0, 1, 2].map((a) => Math.round((p[a] - lo[a]) / cell));
    for (let k = Math.max(0, c[2] - R); k <= Math.min(n[2] - 1, c[2] + R); k++) for (let j = Math.max(0, c[1] - R); j <= Math.min(n[1] - 1, c[1] + R); j++) for (let i = Math.max(0, c[0] - R); i <= Math.min(n[0] - 1, c[0] + R); i++) {
      const dx = lo[0] + i * cell - p[0], dy = lo[1] + j * cell - p[1], dz = lo[2] + k * cell - p[2];
      f[id(i, j, k)] += Math.exp(-(dx * dx + dy * dy + dz * dz) * inv);
    }
  }
  // the smoothed envelope closes pores narrower than the kernel: reopen the measured pore volume
  if (carve) for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) if (carve(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell)) f[id(i, j, k)] = 0;
  // surface nets
  const vIdx = new Int32Array(f.length).fill(-1); const verts = [], quads = [];
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const g = corner.map(([a, b, c]) => f[id(i + a, j + b, k + c)] - iso);
    let mask = 0; for (let c = 0; c < 8; c++) if (g[c] > 0) mask |= 1 << c;
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of edges) { if ((g[a] > 0) === (g[b] > 0)) continue; const t = g[a] / (g[a] - g[b]); sx += corner[a][0] + t * (corner[b][0] - corner[a][0]); sy += corner[a][1] + t * (corner[b][1] - corner[a][1]); sz += corner[a][2] + t * (corner[b][2] - corner[a][2]); m++; }
    vIdx[id(i, j, k)] = verts.length / 3;
    verts.push(lo[0] + (i + sx / m) * cell, lo[1] + (j + sy / m) * cell, lo[2] + (k + sz / m) * cell);
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const a = f[id(i, j, k)] > iso;
    const tryEdge = (b, q) => { if (a === b) return; const v = q.map(([x, y, z]) => vIdx[id(x, y, z)]); if (v.some((x) => x < 0)) return; quads.push(a ? v : [v[3], v[2], v[1], v[0]]); };
    tryEdge(f[id(i + 1, j, k)] > iso, [[i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]]);
    tryEdge(f[id(i, j + 1, k)] > iso, [[i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]]);
    tryEdge(f[id(i, j, k + 1)] > iso, [[i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]]);
  }
  const idx = []; for (const [a, b, c, d] of quads) idx.push(a, b, c, a, c, d);
  return { v: verts.map((x) => Math.round(x * 100)), i: idx }; // vertices in 0.01 nm integers
}

// ---------------------------------------------------------------- frames
function frameFrom(origin, axis, toward) { // y = axis; x = direction of `toward` from the axis (projected)
  const ey = norm(axis); let ex = sub(toward, origin); ex = norm(sub(ex, mul(ey, dot(ex, ey)))); const ez = cross(ex, ey);
  return (p) => { const d = sub(p, origin); return [dot(d, ex) / 10, dot(d, ey) / 10, dot(d, ez) / 10]; }; // Angstrom -> nm
}
const slabOf = (pts) => pts.filter((p, i) => i % 5 === 0 && Math.abs(p[1]) < 1.9).flatMap((p) => [r3(p[0]), r3(p[2])]);
const VDW = { C: 0.17, N: 0.155, O: 0.152, S: 0.18 };

function poreProfile(atomsF, y0, y1) { // straight-axis HOLE-like radius profile, nm
  const out = [];
  for (let y = y0; y <= y1 + 1e-6; y += 0.05) {
    let r = 1.2;
    for (const a of atomsF) { const dy = a.p[1] - y; if (Math.abs(dy) > 0.5) continue; const vd = VDW[a.el] ?? 0.17; const d = Math.hypot(Math.hypot(a.p[0], a.p[2]), dy) - vd; if (d < r) r = d; }
    out.push(r3(y), r3(Math.max(r, 0.02)));
  }
  return out;
}

mkdirSync(`${HERE}parts`, { recursive: true });
function emit(name, part) {
  const json = JSON.stringify(part); writeFileSync(`${HERE}parts/${name}.json`, json);
  const tri = part.groups.reduce((s, g) => s + (g.surf ? g.surf.i.length / 3 : 0), 0);
  const res = part.groups.reduce((s, g) => s + g.chains.reduce((t, c) => t + c.residues, 0), 0);
  console.log(`${name}: ${(json.length / 1024).toFixed(0)} KB, ${part.groups.length} groups, ${res} residues, surface tris ${tri}`);
}

// ---------------------------------------------------------------- 1BL8: KcsA potassium channel
{
  const { atoms, helix, sheet, het } = parse(`${HERE}data/1BL8.pdb`);
  const ids = ['A', 'B', 'C', 'D']; const by = (c) => atoms.filter((a) => a.chain === c);
  const cents = ids.map((c) => mean(by(c).filter((a) => a.name === 'CA').map((a) => a.p)));
  const origin0 = mean(cents); let axis = planeNormal(cents);
  const filt = mean(atoms.filter((a) => a.name === 'CA' && a.seq >= 75 && a.seq <= 79).map((a) => a.p));
  if (dot(sub(filt, origin0), axis) < 0) axis = mul(axis, -1); // selectivity filter faces the outside (+y)
  // membrane mid-plane: middle of the axial extent of the transmembrane helices (residues 27-51 and 86-112)
  const tm = atoms.filter((a) => a.name === 'CA' && ((a.seq >= 27 && a.seq <= 51) || (a.seq >= 86 && a.seq <= 112))).map((a) => dot(sub(a.p, origin0), axis)).sort((a, b) => a - b);
  const mid = (tm[Math.floor(tm.length * 0.03)] + tm[Math.floor(tm.length * 0.97)]) / 2;
  const origin = add(origin0, mul(axis, mid));
  // put chain A at +z... x toward the bisector of chains A and B so that one chain faces the camera (+z)
  const toF = frameFrom(origin, axis, cents[0]);
  const atomsF = atoms.map((a) => ({ el: a.el, p: toF(a.p) }));
  const ys = atomsF.map((a) => a.p[1]);
  const pore0 = poreProfile(atomsF, Math.min(...ys) - 0.2, Math.max(...ys) + 0.2);
  const poreR = (y) => { const k = Math.round((y - pore0[0]) / 0.05); return k < 0 || k * 2 + 1 >= pore0.length ? 9 : pore0[k * 2 + 1]; };
  const carve = (x, y, z) => Math.hypot(x, z) < Math.max(0.12, poreR(y)) + 0.04;
  const groups = ids.map((c, n) => { const pts = by(c).map((a) => toF(a.p)); return { id: `kcsa.${c}`, role: 'subunit', n, chains: [{ id: c, ...cartoon(by(c), helix, sheet, c, toF) }], surf: surface(pts, { cell: 0.2, sigma: 0.24, carve }), slab: slabOf(pts) }; });
  const ions = het.filter((a) => a.res === 'K').map((a) => toF(a.p).map(r3));
  const water = het.filter((a) => a.res === 'HOH').map((a) => toF(a.p)).filter((p) => Math.hypot(p[0], p[2]) < 0.3).map((p) => p.map(r3));
  const fca = atoms.filter((a) => a.name === 'CA' && a.seq >= 75 && a.seq <= 79).map((a) => toF(a.p)[1]);
  emit('kcsa', { id: 'kcsa', source: 'PDB 1BL8', unit: 'nm', frame: 'y = four-fold pore axis, +y outside; y = 0 mid-plane from TM helix extent (not OPM)',
    extent: [r3(Math.min(...ys)), r3(Math.max(...ys))], groups, pore: pore0, ions, water,
    filter: [r3(Math.min(...fca)), r3(Math.max(...fca))], filterO: ids.map((c) => by(c).filter((x) => (x.name === 'O' && x.seq >= 75 && x.seq <= 78) || (x.name === 'OG1' && x.seq === 75)).flatMap((x) => toF(x.p).map(r3))), slab: atomsF.filter((a, i) => i % 6 === 0 && Math.abs(a.p[1]) < 1.9).flatMap((a) => [r3(a.p[0]), r3(a.p[2])]) });
}

// ---------------------------------------------------------------- 6FKF: spinach chloroplast ATP synthase
{
  const { atoms, helix, sheet } = parse(`${HERE}data/6FKF.pdb`);
  const by = (c) => atoms.filter((a) => a.chain === c);
  const cIds = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
  const cents = cIds.map((c) => mean(by(c).filter((a) => a.name === 'CA').map((a) => a.p)));
  const origin = mean(cents); let axis = planeNormal(cents);
  const f1 = mean(by('A').filter((a) => a.name === 'CA').map((a) => a.p));
  if (dot(sub(f1, origin), axis) > 0) axis = mul(axis, -1); // F1 head hangs on the -y (stroma) side
  const aCent = mean(by('a').filter((a) => a.name === 'CA').map((a) => a.p));
  const toF = frameFrom(origin, axis, aCent); // subunit a sits at +x
  const G = (id, role, chains, opt) => { const pts = chains.flatMap((c) => by(c).map((a) => toF(a.p))); return { id, role, chains: chains.map((c) => ({ id: c, ...cartoon(by(c), helix, sheet, c, toF) })), surf: surface(pts, opt), slab: slabOf(pts) }; };
  // order the c subunits by angle so the ring can be addressed
  const ang = (c) => { const p = toF(mean(by(c).filter((a) => a.name === 'CA').map((a) => a.p))); return Math.atan2(p[2], p[0]); };
  const cSorted = [...cIds].sort((x, y) => ang(x) - ang(y));
  const groups = [
    ...cSorted.map((c, n) => ({ ...G(`c.${n}`, 'rotor', [c], { cell: 0.3 }), n })),
    G('gamma', 'rotor', ['g']), G('epsilon', 'rotor', ['e']),
    G('a', 'stator', ['a']), G('b', 'stator', ['b', 'p']), G('delta', 'stator', ['d']),
    ...['A', 'C', 'E'].map((c, n) => ({ ...G(`alpha.${n}`, 'stator', [c], { cell: 0.32, sigma: 0.27 }), n })),
    ...['B', 'D', 'F'].map((c, n) => ({ ...G(`beta.${n}`, 'stator', [c], { cell: 0.32, sigma: 0.27 }), n })),
  ];
  const glu = cSorted.map((c) => toF(by(c).find((a) => a.name === 'CA' && a.seq === 61 && a.res === 'GLU').p).map(r3));
  const args = by('a').filter((a) => a.name === 'CA' && a.res === 'ARG').map((a) => ({ seq: a.seq, p: toF(a.p) }));
  let best = null; for (const r of args) for (const g of glu) { const d = len(sub(r.p, g)); if (!best || d < best.d) best = { d, seq: r.seq, p: r.p.map(r3) }; }
  const atomsF = atoms.map((a) => ({ el: a.el, chain: a.chain, p: toF(a.p) }));
  const ys = atomsF.map((a) => a.p[1]);
  const ringR = glu.reduce((s, g) => s + Math.hypot(g[0], g[2]), 0) / glu.length;
  emit('atpsyn', { id: 'atpsyn', source: 'PDB 6FKF', unit: 'nm', frame: 'y = c-ring axis, F1 on -y (stroma); y = 0 at the c-ring centroid (not OPM); subunit a at +x',
    extent: [r3(Math.min(...ys)), r3(Math.max(...ys))], groups, glu, gluY: r3(glu.reduce((s, g) => s + g[1], 0) / glu.length), ringR: r3(ringR),
    arg: best, slab: atomsF.filter((a, i) => i % 6 === 0 && Math.abs(a.p[1]) < 1.9).flatMap((a) => [r3(a.p[0]), r3(a.p[2])]) });
  console.log('  c-ring Glu61 radius nm', ringR.toFixed(2), 'mean y', (glu.reduce((s, g) => s + g[1], 0) / glu.length).toFixed(2), '| a-subunit Arg nearest to a Glu: ARG', best.seq, 'at', best.d.toFixed(2), 'nm | extent y', Math.min(...ys).toFixed(1), Math.max(...ys).toFixed(1));
}
