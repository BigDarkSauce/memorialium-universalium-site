// REAL layer: every heavy atom of the PDB entry as a flat-shaded sphere, orthographic side view along z (viewer at +z),
// in the same frame and scale as the diagram. Z-buffer rasteriser, no smoothing, no envelopes, no fitted shapes.
//   node render-real.mjs [id ...]     writes real-<id>.png (RGBA, transparent background) and real-meta.json
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { framed, IDS } from './common.mjs';
import { fillOf, darken, lighten, rgb, LIPID, HETERO_LIGHT } from './palette.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
export const PX_PER_NM = 60;
const MARGIN = 0.9;
// van der Waals radii in nm (Bondi); metals are drawn at 0.17 so they are visible.
const RADIUS = { C: 0.17, N: 0.155, O: 0.152, S: 0.18, P: 0.18, MG: 0.173, FE: 0.17, MN: 0.17, CA: 0.231, CL: 0.175, ZN: 0.139, NA: 0.227, K: 0.275, CU: 0.14 };
const LIPIDS = new Set(['LMG', 'LHG', 'DGD', 'SQD', 'LMT', 'HTG', '6PL', 'PGV', 'GOL', 'UNL', 'BCT', 'BCR', 'LUT', 'XAT', 'ZEX', 'RRX', 'FME', 'HSK']);

function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y += 1) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body)); return Buffer.concat([len, body, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const isLipid = (a) => a.het && LIPIDS.has(a.res);

function atomsOf(f, measured) {
  const out = [];
  const table = measured.complexes[f.id].chainTable;
  for (const a of f.struct.atoms) {
    if (!f.chains.has(a.chain)) continue;
    out.push({ p: f.toFrame(a.p), el: a.el.toUpperCase(), chain: a.chain, group: table[a.chain]?.group, het: false, res: a.res });
  }
  for (const a of f.struct.hetero) {
    if (!f.chains.has(a.chain) || a.res === 'HOH') continue;
    out.push({ p: f.toFrame(a.p), el: a.el.toUpperCase(), chain: a.chain, group: table[a.chain]?.group, het: true, res: a.res });
  }
  return out;
}

export function rasterise(id, atoms) {
  const xs = atoms.map((a) => a.p[0]); const ys = atoms.map((a) => a.p[1]);
  const x0 = Math.min(...xs) - MARGIN, x1 = Math.max(...xs) + MARGIN, y0 = Math.min(...ys) - MARGIN, y1 = Math.max(...ys) + MARGIN;
  const S = PX_PER_NM; const W = Math.ceil((x1 - x0) * S), H = Math.ceil((y1 - y0) * S);
  const zb = new Float32Array(W * H).fill(-1e9); const ai = new Int32Array(W * H).fill(-1);
  const chainIndex = new Map(); const cid = new Int16Array(W * H).fill(-1);
  const zs = atoms.map((a) => a.p[2]); const zmin = Math.min(...zs), zmax = Math.max(...zs);
  const lipidPx = new Uint8Array(W * H);
  // Two passes: protein and cofactors first, depth-correct among themselves; lipid and detergent atoms second, only
  // where no protein atom is (layer order, not depth), so the belt of lipid never hides a subunit.
  const order = [...atoms.keys()].sort((p, q) => Number(isLipid(atoms[p])) - Number(isLipid(atoms[q])));
  order.forEach((k) => {
    const a = atoms[k]; const lip = isLipid(a);
    const r = RADIUS[a.el] ?? 0.17; const cx = (a.p[0] - x0) * S, cy = (y1 - a.p[1]) * S; const rp = r * S;
    if (!chainIndex.has(a.chain)) chainIndex.set(a.chain, chainIndex.size);
    const ci = chainIndex.get(a.chain);
    for (let py = Math.max(0, Math.floor(cy - rp)); py <= Math.min(H - 1, Math.ceil(cy + rp)); py += 1) {
      for (let px = Math.max(0, Math.floor(cx - rp)); px <= Math.min(W - 1, Math.ceil(cx + rp)); px += 1) {
        const dx = (px + 0.5 - cx) / S, dy = (py + 0.5 - cy) / S; const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const z = a.p[2] + Math.sqrt(r * r - d2); const i = py * W + px;
        if (lip ? (ai[i] < 0 || (lipidPx[i] && z > zb[i])) : (z > zb[i] || lipidPx[i])) { zb[i] = z; ai[i] = k; cid[i] = ci; lipidPx[i] = lip ? 1 : 0; }
      }
    }
  });
  // flat colour per atom: group tone, a little lighter or darker per chain, lighter again for hetero groups.
  const base = atoms.map((a) => {
    let c = a.group ? fillOf(id, a.group) : fillOf(id, 'small');
    if (a.het) c = LIPIDS.has(a.res) ? LIPID : lighten(c, HETERO_LIGHT);
    return rgb(c);
  });
  const out = Buffer.alloc(W * H * 4);
  const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = y * W + x; if (ai[i] < 0) continue;
      let strength = 0;
      for (const [dx, dy] of nb) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || ai[ny * W + nx] < 0) { strength = Math.max(strength, 3); continue; }
        const j = ny * W + nx; const dz = zb[j] - zb[i]; // neighbour nearer than me by dz: I am the far side of an edge
        if (dz > 0.6) strength = Math.max(strength, 2);
        else if (dz > 0.1 && cid[j] !== cid[i]) strength = Math.max(strength, 2);
        else if (dz > 0.1) strength = Math.max(strength, 1);
      }
      const depth = (zb[i] - zmin) / (zmax - zmin + 1e-9);
      const cue = 0.86 + 0.26 * Math.min(1, Math.max(0, depth));
      let c = base[ai[i]].map((v) => v * cue);
      if (strength >= 2) c = rgb(darken(`#${c.map((v) => Math.round(Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`, 0.72));
      else if (strength === 1) c = c.map((v) => v * 0.62);
      out[i * 4] = Math.min(255, c[0]); out[i * 4 + 1] = Math.min(255, c[1]); out[i * 4 + 2] = Math.min(255, c[2]); out[i * 4 + 3] = 255;
    }
  }
  return { W, H, x0, y1, S, buf: png(W, H, out) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const measured = JSON.parse(readFileSync(`${HERE}measured.json`, 'utf8'));
  const want = process.argv.slice(2).length ? process.argv.slice(2) : IDS;
  const metaPath = `${HERE}real-meta.json`;
  const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {};
  for (const id of want) {
    const f = framed(id); const atoms = atomsOf(f, measured);
    const t0 = Date.now(); const r = rasterise(id, atoms);
    writeFileSync(`${HERE}real-${id}.png`, r.buf);
    meta[id] = { file: `real-${id}.png`, pxPerNm: r.S, widthPx: r.W, heightPx: r.H, x0: r.x0, yTop: r.y1, atoms: atoms.length, entry: f.source.entry };
    console.log(id, `${atoms.length} atoms`, `${r.W}x${r.H}`, `${Date.now() - t0} ms`, `${(r.buf.length / 1024).toFixed(0)} KB`);
  }
  writeFileSync(metaPath, JSON.stringify(meta, null, 1));
}
