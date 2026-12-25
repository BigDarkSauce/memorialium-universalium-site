// The rhodium probe's measurements, pure (no DOM, no three.js): reads the COD CIF of [Rh((R,R)-DIPAMP)(MAC)]BF4 as data
// (never executed), turns fractional coordinates into Cartesian ones, assigns bonds from covalent radii, finds the molecules,
// splits the cation into rhodium, DIPAMP and the enamide substrate MAC, builds the coordination-plane frame, and computes the
// facts the page and the notes quote (Rh distances, bite angle, plane angle, CIP faces of the bound C=C, P configurations).
// Lengths in Angstrom here; the page works in nm (build.mjs converts).

/** Covalent radii, Angstrom: B. Cordero et al., Dalton Trans. 2008, 2832 (C sp3 value). */
export const COVALENT = Object.freeze({ H: 0.31, B: 0.84, C: 0.76, N: 0.71, O: 0.66, F: 0.57, P: 1.07, Rh: 1.42 });
/** A pair is bonded when its distance is under the sum of covalent radii plus this tolerance, Angstrom. */
export const BOND_TOL = 0.4;
/** Van der Waals radii, Angstrom: S. Alvarez, Dalton Trans. 2013, 42, 8617 (read from the mendeleev element database). */
export const VDW = Object.freeze({ H: 1.2, B: 1.91, C: 1.77, N: 1.66, O: 1.5, F: 1.46, P: 1.9, Rh: 2.44 });
export const Z = Object.freeze({ H: 1, B: 5, C: 6, N: 7, O: 8, F: 9, P: 15, Rh: 45 });

const num = (s) => Number(String(s).replace(/\(\d+\)$/, ''));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const k3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => k3(a, 1 / (len(a) || 1));
export const dist = (a, b) => len(sub(a, b));
const mean = (ps) => k3(ps.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / ps.length);
const deg = (r) => (r * 180) / Math.PI;
export const angle = (a, o, b) => deg(Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a, o)), unit(sub(b, o)))))));

/** Rows of a CIF loop whose header contains `first`: { names, rows } (rows split on whitespace, quotes kept together). */
function loopOf(lines, first) {
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim() !== 'loop_' || !lines[i + 1]?.trim().startsWith(first)) continue;
    const names = []; let j = i + 1;
    while (lines[j]?.trim().startsWith('_')) { names.push(lines[j].trim()); j += 1; }
    const rows = [];
    for (; j < lines.length; j += 1) {
      const t = lines[j].trim();
      if (!t || t === 'loop_' || t.startsWith('_') || t.startsWith('#')) break;
      rows.push(t.match(/'[^']*'|\S+/g).map((x) => x.replace(/^'|'$/g, '')));
    }
    return { names, rows };
  }
  return { names: [], rows: [] };
}
const item = (lines, key) => { const l = lines.find((x) => x.startsWith(`${key} `) || x.trim() === key); return l ? l.slice(key.length).trim().replace(/^'|'$/g, '') : null; };

/** Parse the CIF: cell, symmetry operators, atom_site rows, the file's own bond list. */
export function parseCif(text) {
  const lines = text.split(/\r?\n/);
  const cell = { a: num(item(lines, '_cell_length_a')), b: num(item(lines, '_cell_length_b')), c: num(item(lines, '_cell_length_c')),
    alpha: num(item(lines, '_cell_angle_alpha')), beta: num(item(lines, '_cell_angle_beta')), gamma: num(item(lines, '_cell_angle_gamma')) };
  const sym = loopOf(lines, '_symmetry_equiv_pos_as_xyz').rows.map((r) => r.join(' '));
  const site = loopOf(lines, '_atom_site_label'); const col = (n) => site.names.indexOf(n);
  const atoms = site.rows.map((r, i) => ({
    i, label: r[col('_atom_site_label')], el: r[col('_atom_site_type_symbol')],
    f: [num(r[col('_atom_site_fract_x')]), num(r[col('_atom_site_fract_y')]), num(r[col('_atom_site_fract_z')])],
    calc: r[col('_atom_site_calc_flag')] === 'calc', occ: num(r[col('_atom_site_occupancy')]),
  }));
  const gb = loopOf(lines, '_geom_bond_atom_site_label_1');
  const fileBonds = gb.rows.map((r) => ({ a: r[0], b: r[1], d: num(r[2]), sym: r[3] ?? '.' }));
  const meta = { formula: item(lines, '_chemical_formula_sum'), spaceGroup: item(lines, '_symmetry_space_group_name_H-M'), T: num(item(lines, '_diffrn_ambient_temperature')),
    R: num(item(lines, '_refine_ls_R_factor_gt')), flack: item(lines, '_refine_ls_abs_structure_Flack'), title: lines.slice(lines.findIndex((l) => l.startsWith('_publ_section_title')) + 1).join(' ').split(';')[1]?.replace(/\s+/g, ' ').trim() ?? null,
    doi: item(lines, '_journal_paper_doi'), hydrogens: item(lines, '_atom_sites_solution_hydrogens'), sourceFile: item(lines, '_cod_data_source_file') };
  return { cell, sym, atoms, fileBonds, meta, siteRows: site.rows.length };
}

/** Fractional to Cartesian (general triclinic form; a along x, b in the xy plane), Angstrom. */
export function toCartesian(cell, f) {
  const r = (d) => (d * Math.PI) / 180; const ca = Math.cos(r(cell.alpha)); const cb = Math.cos(r(cell.beta)); const cg = Math.cos(r(cell.gamma)); const sg = Math.sin(r(cell.gamma));
  const v = Math.sqrt(1 - ca * ca - cb * cb - cg * cg + 2 * ca * cb * cg);
  return [cell.a * f[0] + cell.b * cg * f[1] + cell.c * cb * f[2], cell.b * sg * f[1] + (cell.c * (ca - cb * cg) / sg) * f[2], (cell.c * v / sg) * f[2]];
}

/** A symmetry operator string ('-x+1/2, -y, z+1/2') as a function of a fractional point. */
export function symop(s) {
  const parts = s.split(',').map((t) => t.trim().toLowerCase());
  const terms = parts.map((p) => {
    const lin = { x: 0, y: 0, z: 0 }; let c = 0;
    for (const m of p.replace(/\s+/g, '').match(/[+-]?[^+-]+/g)) {
      const sg = m.startsWith('-') ? -1 : 1; const t = m.replace(/^[+-]/, '');
      if ('xyz'.includes(t)) lin[t] += sg; else { const [n, d] = t.split('/').map(Number); c += sg * (d ? n / d : n); }
    }
    return { lin, c };
  });
  return (f) => terms.map(({ lin, c }) => lin.x * f[0] + lin.y * f[1] + lin.z * f[2] + c);
}

/** Bonds by covalent radii: every pair closer than r1 + r2 + BOND_TOL (and further than 0.5 A). */
export function bondsOf(atoms) {
  const out = [];
  for (let i = 0; i < atoms.length; i += 1) for (let j = i + 1; j < atoms.length; j += 1) {
    const d = dist(atoms[i].p, atoms[j].p); const lim = COVALENT[atoms[i].el] + COVALENT[atoms[j].el] + BOND_TOL;
    if (d > 0.5 && d < lim) out.push({ a: i, b: j, d, lim });
  }
  return out;
}

/** Connected components of a bond graph over `n` atoms, skipping bonds `skip(bond)` returns true for. */
export function components(n, bonds, skip = () => false) {
  const adj = Array.from({ length: n }, () => []); for (const b of bonds) if (!skip(b)) { adj[b.a].push(b.b); adj[b.b].push(b.a); }
  const seen = new Array(n).fill(-1); const comps = [];
  for (let s = 0; s < n; s += 1) {
    if (seen[s] >= 0) continue; const c = []; const st = [s]; seen[s] = comps.length;
    while (st.length) { const v = st.pop(); c.push(v); for (const w of adj[v]) if (seen[w] < 0) { seen[w] = comps.length; st.push(w); } }
    comps.push(c.sort((a, b) => a - b));
  }
  return comps;
}
export const formulaOf = (atoms, idx, heavyOnly = false) => {
  const cnt = {}; for (const i of idx) { const e = atoms[i].el; if (heavyOnly && e === 'H') continue; cnt[e] = (cnt[e] ?? 0) + 1; }
  const order = ['C', 'H', ...Object.keys(cnt).filter((e) => e !== 'C' && e !== 'H').sort()];
  return order.filter((e) => cnt[e]).map((e) => `${e}${cnt[e] > 1 ? cnt[e] : ''}`).join(' ');
};

/**
 * CIP ranking of the substituents of `centre` (hierarchical digraph, breadth first, atomic numbers only). Duplicate atoms
 * for multiple bonds are not built; `decidedAt` says at which sphere the order fell, so a reader can check that duplicates could
 * not have changed it. `extra` adds a phantom neighbour (a lone pair: Z = 0) for a free-ligand descriptor. Throws on a tie.
 */
export function cipRank(atoms, adj, centre, neighbours, maxSphere = 6) {
  const branch = (first) => {
    // spheres: list of sorted-descending Z sets, one per sphere, explored outward from `first` without returning to the centre
    const spheres = [[Z[atoms[first].el] ?? 0]]; let front = [{ v: first, from: centre }]; const used = new Set([centre, first]);
    for (let s = 1; s < maxSphere; s += 1) {
      const next = [];
      for (const { v, from } of front) for (const w of adj[v]) if (w !== from && !used.has(w)) { next.push({ v: w, from: v }); }
      for (const x of next) used.add(x.v);
      spheres.push(next.map((x) => Z[atoms[x.v].el]).sort((a, b) => b - a)); front = next;
    }
    return spheres;
  };
  const cmp = (A, B) => {
    for (let s = 0; s < A.length; s += 1) { const a = A[s]; const b = B[s]; for (let k = 0; k < Math.max(a.length, b.length); k += 1) { const x = a[k] ?? -1; const y = b[k] ?? -1; if (x !== y) return { c: y - x, s }; } }
    return { c: 0, s: -1 };
  };
  const br = neighbours.map((n) => ({ n, sp: branch(n) }));
  let decidedAt = 0;
  br.sort((p, q) => { const r = cmp(p.sp, q.sp); if (r.c === 0) throw new Error(`CIP tie at atom ${atoms[centre].label}`); decidedAt = Math.max(decidedAt, r.s); return r.c; });
  return { order: br.map((b) => b.n), decidedAt };
}

/** Face of a trigonal centre seen from `viewer`: priorities a > b > c clockwise is re, anticlockwise si. */
export function faceSeenFrom(c, a, b, cc, viewer) {
  const n = add(add(cross(sub(a, c), sub(b, c)), cross(sub(b, c), sub(cc, c))), cross(sub(cc, c), sub(a, c)));
  return dot(n, sub(viewer, c)) > 0 ? 'si' : 're';
}
/** R or S of a tetrahedral centre with priorities a > b > c > d (d may be a phantom point, e.g. where a lone pair points). */
export function rOrS(a, b, c, d) { return dot(sub(a, d), cross(sub(b, d), sub(c, d))) < 0 ? 'R' : 'S'; }

/** Least-squares plane through `origin` and the points: its unit normal (smallest principal axis about the origin). */
function planeNormal(origin, pts) {
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of pts) { const d = sub(p, origin); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) M[i][j] += d[i] * d[j]; }
  // power iteration on (tr I - M) finds the smallest eigenvector of M
  const t = M[0][0] + M[1][1] + M[2][2]; let v = [0.3, 0.9, 0.2];
  for (let it = 0; it < 200; it += 1) { const w = [0, 1, 2].map((i) => (t * v[i]) - (M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2])); v = unit(w); }
  return v;
}
const planeAngle = (n1, n2) => { const a = deg(Math.acos(Math.min(1, Math.abs(dot(unit(n1), unit(n2)))))); return a; };

/** Everything the probe needs from the CIF text. */
export function measureRh(text) {
  const cif = parseCif(text);
  const atoms = cif.atoms.map((a) => ({ ...a, p: toCartesian(cif.cell, a.f) }));
  const bonds = bondsOf(atoms);
  const comps = components(atoms.length, bonds);
  const rh = atoms.findIndex((a) => a.el === 'Rh');
  const cation = comps.find((c) => c.includes(rh));
  // the other molecules: the symmetry copy (operator and lattice translation) closest to the cation, so they stand beside it
  const ops = cif.sym.map(symop); const others = [];
  for (const c of comps) {
    if (c === cation) continue;
    let best = null;
    for (let o = 0; o < ops.length; o += 1) for (let tx = -1; tx <= 1; tx += 1) for (let ty = -1; ty <= 1; ty += 1) for (let tz = -1; tz <= 1; tz += 1) {
      const pts = c.map((i) => toCartesian(cif.cell, add(ops[o](atoms[i].f), [tx, ty, tz])));
      let m = Infinity; for (const p of pts) for (const j of cation) m = Math.min(m, dist(p, atoms[j].p));
      if (!best || m < best.m) best = { m, o, t: [tx, ty, tz], pts };
    }
    others.push({ idx: c, op: cif.sym[best.o], t: best.t, closest: best.m });
    c.forEach((i, k) => { atoms[i].p = best.pts[k]; });
  }
  // inside the cation: the bonds to Rh are the coordination bonds; without them the cation falls into DIPAMP (holds P) and MAC
  const isRhBond = (b) => b.a === rh || b.b === rh;
  const parts = components(atoms.length, bonds, isRhBond).filter((c) => cation.includes(c[0]) && !c.includes(rh));
  const dipamp = parts.find((c) => c.some((i) => atoms[i].el === 'P'));
  const mac = parts.find((c) => c !== dipamp);
  const adj = Array.from({ length: atoms.length }, () => []); for (const b of bonds) { adj[b.a].push(b.b); adj[b.b].push(b.a); }
  const covAdj = Array.from({ length: atoms.length }, () => []); for (const b of bonds) if (!isRhBond(b)) { covAdj[b.a].push(b.b); covAdj[b.b].push(b.a); }
  const byLabel = new Map(atoms.map((a, i) => [a.label, i]));

  // the four ligating atoms, from the geometry: Rh's nearest non-H neighbours
  const ligands = adj[rh].filter((i) => atoms[i].el !== 'H').sort((a, b) => dist(atoms[a].p, atoms[rh].p) - dist(atoms[b].p, atoms[rh].p));
  const P = ligands.filter((i) => atoms[i].el === 'P').sort((a, b) => atoms[a].label.localeCompare(atoms[b].label));
  const O = ligands.find((i) => atoms[i].el === 'O');
  const CC = ligands.filter((i) => atoms[i].el === 'C').sort((a, b) => atoms[a].label.localeCompare(atoms[b].label, 'en', { numeric: true }));
  const R = atoms[rh].p; const M = mean(CC.map((i) => atoms[i].p));

  // frame: Rh at the origin; y the normal of the least-squares coordination plane (through Rh, P1, P2, O3, the C=C midpoint);
  // x the in-plane bisector of the two Rh-P bonds (towards the phosphines); z = x cross y in-plane, from P2 towards P1 side
  const planePts = [atoms[P[0]].p, atoms[P[1]].p, atoms[O].p, M];
  let y = planeNormal(R, planePts);
  const inPlane = (v) => unit(sub(v, k3(y, dot(v, y))));
  const x = inPlane(add(unit(sub(atoms[P[0]].p, R)), unit(sub(atoms[P[1]].p, R))));
  let z = cross(x, y);
  if (dot(z, sub(atoms[P[0]].p, atoms[P[1]].p)) < 0) { y = k3(y, -1); z = cross(x, y); }
  const toFrame = (p) => { const d = sub(p, R); return [dot(d, x), dot(d, y), dot(d, z)]; };
  for (const a of atoms) a.q = toFrame(a.p);

  // CIP faces of the bound alkene carbons, seen from Rh, and P configurations (in the complex, and of the free ligand with a lone pair)
  const faces = CC.map((c) => {
    const nb = covAdj[c]; const rk = cipRank(atoms, covAdj, c, nb);
    const [a, b, cc] = rk.order.map((i) => atoms[i].p);
    return { atom: atoms[c].label, priorities: rk.order.map((i) => atoms[i].label), decidedAtSphere: rk.decidedAt, faceTowardRh: faceSeenFrom(atoms[c].p, a, b, cc, R) };
  });
  const pConfig = P.map((p) => {
    const nb = covAdj[p]; const rk = cipRank(atoms, covAdj, p, nb); // the three carbons, ranked
    const [a, b, c] = rk.order.map((i) => atoms[i].p);
    // free ligand: the lone pair is lowest and points where Rh is; in the complex Rh is highest
    const free = rOrS(a, b, c, R);
    const inComplex = rOrS(R, a, b, c);
    return { atom: atoms[p].label, priorities: rk.order.map((i) => atoms[i].label), decidedAtSphere: rk.decidedAt, freeLigand: free, inComplex };
  });
  // hydrogenation adds both H atoms from the metal, to the face bound to Rh: the new H on the alpha carbon points to the Rh side
  const alpha = CC.find((c) => covAdj[c].some((i) => atoms[i].el === 'N'));
  const alphaFace = faces.find((f) => f.atom === atoms[alpha].label);
  // priorities of the product centre: N > CO2Me > CH2Ph > H, the same order as the trigonal carbon's (N > ester C > alkene C);
  // seen from the H side a clockwise 1-2-3 means S
  const productIfCisFromRhFace = alphaFace.faceTowardRh === 're' ? 'S' : 'R';

  const plane1 = cross(sub(atoms[P[0]].p, R), sub(atoms[P[1]].p, R)); // P1 Rh P2
  const plane2 = cross(sub(M, R), sub(atoms[O].p, R)); // C=C midpoint, Rh, O
  const rhd = (i) => dist(atoms[i].p, R);
  return {
    cif, atoms, bonds, comps, cation, others, rh, dipamp, mac, byLabel, adj, covAdj, ligands, P, O, CC, M, frame: { x, y, z, origin: R },
    distances: { P1: rhd(P[0]), P2: rhd(P[1]), O: rhd(O), C1: rhd(CC[0]), C2: rhd(CC[1]), CCmid: dist(M, R), CC: dist(atoms[CC[0]].p, atoms[CC[1]].p) },
    angles: { bite: angle(atoms[P[0]].p, R, atoms[P[1]].p), planeTwist: planeAngle(plane1, plane2), P1RhO: angle(atoms[P[0]].p, R, atoms[O].p), P2RhMid: angle(atoms[P[1]].p, R, M), OrhMid: angle(atoms[O].p, R, M) },
    planeDeviation: Object.fromEntries([['P1', atoms[P[0]].q], ['P2', atoms[P[1]].q], ['O', atoms[O].q], ['CCmid', toFrame(M)]].map(([k, q]) => [k, q[1]])),
    faces, pConfig, alpha: atoms[alpha].label, productIfCisFromRhFace,
  };
}
