// Shared by measure.mjs and render-real.mjs: reads a parts-src PDB as data and places it in the frame the compiled
// parts use (tools/parts/recipes/*): y = membrane normal, +y lumen, y = 0 membrane mid-plane, z towards the viewer. nm.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parsePdb } from '../../../../tools/parts/pdb.mjs';
import { mean, sub, add, scale, dot, cross, normalize, length, frameFrom, principalAxis, planeNormal, round3 } from '../../../../tools/parts/geom.mjs';
import { hydrophobicSlab } from '../../../../tools/parts/belt.mjs';
import { slabAgrees } from '../../../../tools/parts/recipes/kcsa.mjs';
export const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export const IDS = ['psii', 'cytb6f', 'psi', 'atp-synthase'];
const TM_MIN_RESIDUES = 18;
export const sources = {};
for (const id of IDS) sources[id] = JSON.parse(readFileSync(`${ROOT}parts-src/${id}/source.json`, 'utf8'));
export const read = (id) => {
  const text = readFileSync(`${ROOT}parts-src/${id}/${sources[id].file}`, 'utf8');
  return { text, ...parsePdb(text) };
};
export const caOf = (atoms, chain) => atoms.filter((a) => a.chain === chain && a.name === 'CA');
export function molecules(hetero) {
  const by = new Map();
  for (const a of hetero) {
    const key = `${a.res}|${a.chain}|${a.seq}`;
    if (!by.has(key)) by.set(key, { res: a.res, chain: a.chain, seq: a.seq, atoms: [] });
    by.get(key).atoms.push(a);
  }
  return [...by.values()].map((m) => ({ ...m, p: mean(m.atoms.map((a) => a.p)) }));
}
export function complexFrame(struct, source, chains) {
  const hel = [];
  for (const h of struct.helices) {
    if (!chains.has(h.chain)) continue;
    const ca = caOf(struct.atoms, h.chain).filter((a) => a.seq >= h.from && a.seq <= h.to).sort((a, b) => a.seq - b.seq);
    if (ca.length < TM_MIN_RESIDUES) continue;
    const first = mean(ca.slice(0, 4).map((a) => a.p)); const last = mean(ca.slice(-4).map((a) => a.p));
    hel.push({ axis: normalize(sub(last, first)), mid: mean([first, last]) });
  }
  const rough = principalAxis(hel.map((h) => h.axis));
  const crossing = hel.filter((h) => Math.abs(dot(h.axis, rough)) >= Math.cos((40 * Math.PI) / 180));
  const centre = mean(struct.atoms.filter((a) => a.name === 'CA' && chains.has(a.chain)).map((a) => a.p));
  const rule = source.frame.lumenSide;
  const lumenMols = molecules(struct.hetero).filter((m) => m.res === rule.het && (!rule.chain || m.chain === rule.chain));
  const lumenSite = mean(lumenMols.map((m) => m.p));
  const axis = dot(sub(lumenSite, centre), rough) < 0 ? scale(rough, -1) : rough;
  const midHeight = mean(crossing.map((h) => [dot(sub(h.mid, centre), axis), 0, 0]))[0];
  const origin = add(centre, scale(axis, midHeight));
  const toward = mean(caOf(struct.atoms, source.frame.xToward).map((a) => a.p));
  return { toFrame: frameFrom(origin, axis, toward), crossing: crossing.length, helices: hel.length };
}
export function atpFrame(struct, source) {
  const centroidOf = (chain) => mean(struct.atoms.filter((a) => a.chain === chain && a.name === 'CA').map((a) => a.p));
  const ring = source.chains.c.map(centroidOf);
  const origin = mean(ring); const raw = planeNormal(ring);
  const head = centroidOf(source.chains.alpha[0]);
  const axis = dot(sub(head, origin), raw) > 0 ? scale(raw, -1) : raw;
  const mchains = new Set([...source.chains.c, ...source.chains.a]);
  const residues = struct.atoms.filter((a) => a.name === 'CA' && mchains.has(a.chain)).map((a) => {
    const rel = sub(a.p, origin); const y = dot(rel, axis);
    return { y: y / 10, r: length(sub(rel, scale(axis, y))) / 10, res: a.res };
  });
  const slab = hydrophobicSlab(residues);
  const trusted = slabAgrees(slab, source);
  const mid = trusted ? slab.mid * 10 : 0;
  const shifted = add(origin, scale(axis, mid));
  return { toFrame: frameFrom(shifted, axis, centroidOf(source.chains.a[0])), slab, trusted };
}


/** { struct, toFrame, chains, frameNote } for one complex. */
export function framed(id) {
  const source = sources[id]; const struct = read(id);
  if (id === 'atp-synthase') {
    const f = atpFrame(struct, source);
    return { id, source, struct, toFrame: f.toFrame, chains: new Set(struct.atoms.map((a) => a.chain)), frameNote: `y = c-ring axis (F1 head at -y/stroma), y = 0 at ${f.trusted ? 'middle of estimated slab' : 'c-ring centroid'}; x towards subunit a. Slab estimate ${JSON.stringify({ mid: f.slab.mid, thickness: f.slab.thickness })}` };
  }
  const chains = new Set(source.groups.flatMap((g) => g.chains));
  const f = complexFrame(struct, source, chains);
  return { id, source, struct, toFrame: f.toFrame, chains, frameNote: `y = principal direction of ${f.helices} long helices, y = 0 at mean mid-height of the ${f.crossing} crossing helices; x towards chain ${source.frame.xToward}` };
}
