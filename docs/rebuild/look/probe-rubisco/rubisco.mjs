// MEASURE (pure, Node and tests): Rubisco 8RUC as data. Reads the PDB text, builds the L8S8 hexadecamer from the
// REMARK 350 BIOMT operators, finds the fourfold axis, and puts every atom in the probe's frame:
//   y = the fourfold axis of the D4 complex (+y towards the small subunits of the file's own half),
//   origin = the centre of the eight large chains' C-alpha atoms, x towards the centre of the L2 dimer holding chain A.
// Lengths out are nanometres. Nothing here draws; build.mjs turns this into the page's data.
import { parsePdb } from '../../../../tools/parts/pdb.mjs';
import { mean, sub, add, scale, dot, cross, normalize, length, frameFrom } from '../../../../tools/parts/geom.mjs';

export const LARGE = ['A', 'C', 'E', 'G'];
export const SMALL = ['I', 'J', 'K', 'L'];
const COPY = "'"; // the BIOMT copy of chain X is named X' (the file has no such chain)

// ---- BIOMT -----------------------------------------------------------------------------------------------------
/** REMARK 350 BIOMT operators of biomolecule 1: [{ R: 3x3, t: [x, y, z] (ångström) }], in file order. */
export function parseBiomt(text) {
  const rows = new Map();
  for (const line of text.split(/\r?\n/)) {
    const m = /^REMARK 350\s+BIOMT([123])\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)/.exec(line);
    if (!m) continue;
    const k = Number(m[2]); const r = Number(m[1]) - 1; const v = m.slice(3, 7).map(Number);
    if (v.some((x) => !Number.isFinite(x))) throw new Error(`bad BIOMT row: ${line}`);
    if (!rows.has(k)) rows.set(k, { R: [null, null, null], t: [0, 0, 0] });
    const op = rows.get(k); op.R[r] = v.slice(0, 3); op.t[r] = v[3];
  }
  const ops = [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, op]) => op);
  if (!ops.length || ops.some((op) => op.R.some((r) => !r))) throw new Error('REMARK 350 BIOMT operators missing or incomplete');
  return ops;
}
const applyOp = (op, p) => [0, 1, 2].map((i) => dot(op.R[i], p) + op.t[i]);

// ---- rotations -----------------------------------------------------------------------------------------------------
/** Rodrigues: p turned by `angle` about the line through `origin` along unit `axis`. */
export function rotateAbout(p, origin, axis, angle) {
  const v = sub(p, origin); const c = Math.cos(angle); const s = Math.sin(angle);
  return add(origin, add(add(scale(v, c), scale(cross(axis, v), s)), scale(axis, dot(axis, v) * (1 - c))));
}
/** RMS distance between two C-alpha sets matched by residue number (nm when given nm). */
export function rmsMatched(a, b) {
  const bySeq = new Map(b.map((x) => [x.seq, x.p])); let s = 0; let n = 0;
  for (const x of a) { const q = bySeq.get(x.seq); if (!q) continue; const d = sub(x.p, q); s += dot(d, d); n += 1; }
  return n ? Math.sqrt(s / n) : Infinity;
}
/** Eigen decomposition of a symmetric n x n matrix (cyclic Jacobi); vectors as columns of `vecs`, values unsorted. */
function jacobi(M) {
  const n = M.length; const a = M.map((r) => r.slice()); const v = M.map((_, i) => M.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep += 1) {
    let off = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += a[i][j] ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
      if (Math.abs(a[p][q]) < 1e-30) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1); const s = t * c;
      for (let k = 0; k < n; k += 1) { const akp = a[k][p]; const akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k += 1) { const apk = a[p][k]; const aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k += 1) { const vkp = v[k][p]; const vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; }
    }
  }
  return { vals: a.map((r, i) => r[i]), vecs: v };
}
/** Horn's quaternion superposition of matched point sets (x onto y): the rotation as a unit quaternion [w, x, y, z]. */
function superpose(xs, ys) {
  const cx = mean(xs); const cy = mean(ys); const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let k = 0; k < xs.length; k += 1) { const a = sub(xs[k], cx); const b = sub(ys[k], cy); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) S[i][j] += a[i] * b[j]; }
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S;
  const N = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
  const { vals, vecs } = jacobi(N); let best = 0; for (let i = 1; i < 4; i += 1) if (vals[i] > vals[best]) best = i;
  return [0, 1, 2, 3].map((r) => vecs[r][best]);
}

// ---- assembly ----------------------------------------------------------------------------------------------------------
const PROTEIN_HET = new Set(['KCX']); // a modified residue of the chain: part of its trace and its fold

/**
 * Every atom of the hexadecamer, the chains, the sites and the frame. Coordinates out: nm in the probe's frame.
 * @param {string} text the PDB file (data; parsed, never executed)
 */
export function measureRubisco(text) {
  const struct = parsePdb(text);
  const ops = parseBiomt(text);
  if (ops.length !== 2) throw new Error(`expected 2 BIOMT operators, found ${ops.length}`);
  const name = (chain, k) => (k === 0 ? chain : chain + COPY);
  const raw = [];
  ops.forEach((op, k) => {
    for (const a of struct.atoms) raw.push({ ...a, chain: name(a.chain, k), src: a.chain, het: false, p: applyOp(op, a.p) });
    for (const a of struct.hetero) if (a.res !== 'HOH') raw.push({ ...a, chain: name(a.chain, k), src: a.chain, het: true, p: applyOp(op, a.p) });
  });
  const helices = ops.flatMap((_, k) => struct.helices.map((h) => ({ ...h, chain: name(h.chain, k) })));
  const sheets = ops.flatMap((_, k) => struct.sheets.map((h) => ({ ...h, chain: name(h.chain, k) })));
  const chainIds = ops.flatMap((_, k) => [...LARGE, ...SMALL].map((c) => name(c, k)));
  const groupOf = (c) => (LARGE.includes(c[0]) ? 'large' : 'small');
  const caOf = (c) => raw.filter((a) => a.chain === c && a.name === 'CA' && (!a.het || PROTEIN_HET.has(a.res)));

  // ---- the fourfold axis (ångström, file frame) ----------------------------------------------------------------------
  const largeIds = chainIds.filter((c) => groupOf(c) === 'large');
  const centre = mean(largeIds.flatMap((c) => caOf(c).map((a) => a.p)));
  const smallCentre = mean(SMALL.flatMap((c) => caOf(c).map((a) => a.p))); // the small chains of the file's own half
  let axis = normalize(sub(smallCentre, centre));
  // refine: superpose each large chain on the chain a quarter turn about the first guess carries it to; the rotation axes,
  // sign-aligned and averaged, are the fourfold axis
  const caSets = new Map(largeIds.map((c) => [c, caOf(c).map((a) => ({ seq: a.seq, p: a.p }))]));
  const quarterPartner = (c, ax) => {
    const turned = caSets.get(c).map((a) => ({ seq: a.seq, p: rotateAbout(a.p, centre, ax, Math.PI / 2) }));
    return largeIds.filter((o) => o !== c).map((o) => ({ o, rms: rmsMatched(turned, caSets.get(o)) })).sort((x, y) => x.rms - y.rms)[0];
  };
  for (let pass = 0; pass < 2; pass += 1) {
    const axes = [];
    for (const c of largeIds) {
      const { o } = quarterPartner(c, axis);
      const mine = new Map(caSets.get(c).map((a) => [a.seq, a.p])); const xs = []; const ys = [];
      for (const b of caSets.get(o)) if (mine.has(b.seq)) { xs.push(mine.get(b.seq)); ys.push(b.p); }
      const q = superpose(xs, ys); let ax = normalize([q[1], q[2], q[3]]); if (dot(ax, axis) < 0) ax = scale(ax, -1);
      axes.push(ax);
    }
    axis = normalize(mean(axes));
  }

  // ---- L2 dimers: the partner of a large chain is the other large chain closest to its bound CABP ----------------------
  const capAtoms = (c) => raw.filter((a) => a.chain === c && a.res === 'CAP');
  const partnerOf = new Map();
  for (const c of largeIds) {
    const cap = capAtoms(c); let best = null;
    for (const o of largeIds) {
      if (o === c) continue;
      let n = 0; for (const a of raw) if (a.chain === o && !a.het) for (const b of cap) if (length(sub(a.p, b.p)) < 8) { n += 1; break; }
      if (!best || n > best.n) best = { o, n };
    }
    partnerOf.set(c, best.o);
  }
  for (const [c, o] of partnerOf) if (partnerOf.get(o) !== c) throw new Error(`L2 dimer pairing is not mutual: ${c} -> ${o} -> ${partnerOf.get(o)}`);
  const dimerOfA = ['A', partnerOf.get('A')];
  const toward = mean(dimerOfA.flatMap((c) => caOf(c).map((a) => a.p)));
  const toFrame = frameFrom(centre, axis, toward);

  // ---- every atom in the frame ------------------------------------------------------------------------------------------------
  const atoms = raw.map((a) => ({ name: a.name, res: a.res, chain: a.chain, src: a.src, seq: a.seq, el: a.el.toUpperCase(), het: a.het, p: toFrame(a.p) }));
  const chains = chainIds.map((c) => ({ chain: c, src: c[0], copy: c.endsWith(COPY) ? 2 : 1, group: groupOf(c), ca: atoms.filter((a) => a.chain === c && a.name === 'CA' && (!a.het || PROTEIN_HET.has(a.res))).map((a) => ({ seq: a.seq, p: a.p })) }));

  // ---- active sites -------------------------------------------------------------------------------------------------------------
  const sites = largeIds.map((c) => {
    const mine = atoms.filter((a) => a.chain === c);
    const mgA = mine.find((a) => a.res === 'MG'); const kcxA = mine.filter((a) => a.res === 'KCX'); const capA = mine.filter((a) => a.res === 'CAP');
    const cx = kcxA.find((a) => a.name === 'CX');
    return { chain: c, partner: partnerOf.get(c), mg: mgA?.p ?? null, kcx: cx?.p ?? null, kcxSeq: kcxA[0]?.seq ?? null, cap: capA.length ? mean(capA.map((a) => a.p)) : null,
      kcxAtoms: kcxA.map((a) => ({ name: a.name, p: a.p })), capAtoms: capA.map((a) => ({ name: a.name, el: a.el, p: a.p })) };
  });

  // the fourfold check in the frame (the test repeats it): every large chain onto another by a quarter turn about y
  const fourfold = largeIds.map((c) => {
    const ch = chains.find((x) => x.chain === c);
    const turned = ch.ca.map((a) => ({ seq: a.seq, p: rotateAbout(a.p, [0, 0, 0], [0, 1, 0], Math.PI / 2) }));
    const best = largeIds.filter((o) => o !== c).map((o) => ({ o, rms: rmsMatched(turned, chains.find((x) => x.chain === o).ca) })).sort((x, y) => x.rms - y.rms)[0];
    return { chain: c, onto: best.o, rmsNm: best.rms };
  });
  // the BIOMT twofold, in the frame: it should lie perpendicular to the fourfold
  const twofold = normalize(sub(toFrame(add(centre, [0, 10, 0])), toFrame(centre)));

  return { struct, ops, atoms, chains, sites, helices, sheets, partnerOf: Object.fromEntries(partnerOf), fourfold, axisFile: axis, centreFile: centre, twofoldInFrame: twofold, toFrame };
}
