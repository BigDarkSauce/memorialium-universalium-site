// MEASURE: reads the four PDB files in parts-src/ as data and writes measured.json.
// Frame = the frame the compiled parts use (tools/parts/recipes/*): y = membrane normal, +y lumen, y = 0 at the
// membrane mid-plane, x as the recipe defines it, z towards the viewer. Distances in nm.
//   node measure.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mean, sub, add, scale, dot, normalize, length } from '../../../../tools/parts/geom.mjs';
import { ROOT, IDS, sources, framed, caOf, molecules } from './common.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const HALF_SLAB = 1.55; // nm: half of the 3.1 nm hydrophobic thickness published for 6FKF (OPM); used for all four so the row is consistent
const TM_MAX_TILT_DEG = Number(process.env.TILT ?? 50);
const TM_MIN_RESIDUES = 15;

function compnd(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.startsWith('COMPND'));
  const mols = []; let cur = null;
  for (const l of lines) {
    const body = l.slice(10).trim();
    const m = body.match(/^(MOL_ID|MOLECULE|CHAIN|SYNONYM|EC): ?(.*?);?$/);
    if (!m) { if (cur && cur.last === 'MOLECULE') cur.molecule += ` ${body.replace(/;$/, '')}`; continue; }
    if (m[1] === 'MOL_ID') { cur = { molecule: '', chains: [], last: 'MOL_ID' }; mols.push(cur); } else if (cur) {
      cur.last = m[1];
      if (m[1] === 'MOLECULE') cur.molecule = m[2];
      if (m[1] === 'CHAIN') cur.chains = m[2].split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  const out = {};
  for (const m of mols) for (const c of m.chains) out[c] = m.molecule;
  return out;
}


// ---- subunit naming from the file's own COMPND records -------------------------------------------------------
const NAMERS = {
  psii: [
    [/Q\(B\) PROTEIN/, 'D1'], [/CP47/, 'CP47'], [/44 KDA REACTION CENTER/, 'CP43'], [/D2 PROTEIN/, 'D2'],
    [/CYTOCHROME B559/, 'cyt b559'], [/MANGANESE-STABILIZING/, 'PsbO'], [/12 KDA EXTRINSIC/, 'PsbU'], [/CYTOCHROME C-550/, 'PsbV'],
    [/REACTION CENTER PROTEIN [HIJKLMTXYZ]|YCF12/, 'small'],
  ],
  cytb6f: [
    [/CYTOCHROME B6;?$/, 'cyt b6'], [/SUBUNIT 4/, 'subunit IV'], [/CYTOCHROME F/, 'cyt f'], [/IRON-SULFUR/, 'Rieske ISP'], [/SUBUNIT [5678]/, 'small'],
  ],
  psi: [
    [/PHOTOSYSTEM I P700 CHLOROPHYLL A APOPROTEIN A1/, 'PsaA'], [/APOPROTEIN A2/, 'PsaB'], [/IRON-SULFUR CENTER/, 'PsaC'], [/^PSAD$/, 'PsaD'],
    [/LHCA1|CHLOROPHYLL A-B BINDING PROTEIN/, 'Lhca'],
  ],
};
const NAME_NOTE = {
  psi: {
    E: 'COMPND says "putative uncharacterized protein": it is not named by the file. Grouped with the stromal ridge (PsaC/D/E) as in parts-src/psi/source.json; measured below to check it sits on the stromal side.',
    F: 'COMPND: "reaction center subunit III": the name PsaF is the conventional one, not in the file', G: 'COMPND: PSAG', H: 'COMPND: subunit VI (conventionally PsaH)',
    I: 'COMPND: subunit VIII (conventionally PsaI)', J: 'COMPND: subunit IX (conventionally PsaJ)', K: 'COMPND: PSAK',
    L: 'COMPND says "putative uncharacterized protein": not named by the file',
  },
};
function groupOf(id, chain, name, source) {
  if (id === 'atp-synthase') {
    const c = source.chains;
    for (const [k, chains] of Object.entries(c)) if (chains.includes(chain)) return k === 'c' ? 'c-ring' : k === 'b' ? "b/b'" : k;
    return null;
  }
  if (id === 'psi') {
    if (/^[1-4]$/.test(chain)) return 'Lhca';
    if ('CDE'.includes(chain)) return chain === 'C' ? 'PsaC' : chain === 'D' ? 'PsaD' : 'PsaE?';
    if ('FGHIJKL'.includes(chain)) return `Psa${chain}?`;
  }
  for (const [re, g] of NAMERS[id]) if (re.test(name)) return g;
  return null;
}

// ---- measuring -----------------------------------------------------------------------------------------------
const q = (v) => Math.round(v * 100) / 100;
function bbox(pts) {
  if (!pts.length) return null;
  const xs = pts.map((p) => p[0]).sort((a, b) => a - b); const ys = pts.map((p) => p[1]).sort((a, b) => a - b);
  const pc = (arr, f) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(f * (arr.length - 1))))];
  return {
    n: pts.length, x: [q(xs[0]), q(xs[xs.length - 1])], y: [q(ys[0]), q(ys[ys.length - 1])],
    x5_95: [q(pc(xs, 0.05)), q(pc(xs, 0.95))], y5_95: [q(pc(ys, 0.05)), q(pc(ys, 0.95))],
    x10_90: [q(pc(xs, 0.1)), q(pc(xs, 0.9))], y10_90: [q(pc(ys, 0.1)), q(pc(ys, 0.9))],
    x25_75: [q(pc(xs, 0.25)), q(pc(xs, 0.75))], y25_75: [q(pc(ys, 0.25)), q(pc(ys, 0.75))],
    centroid: [q(xs.reduce((a, b) => a + b, 0) / xs.length), q(ys.reduce((a, b) => a + b, 0) / ys.length)],
  };
}
/** Side-view centre line of a chain: for each 0.5 nm of height, the mean x and the x range of its atoms (5th to 95th percentile). */
function spineOf(pts) {
  const bins = new Map();
  for (const p of pts) { const k = Math.floor(p[1] / 0.5); (bins.get(k) ?? bins.set(k, []).get(k)).push(p[0]); }
  return [...bins].filter(([, v]) => v.length >= 6).sort((a, b) => a[0] - b[0]).map(([k, v]) => {
    const s = v.sort((a, b) => a - b);
    return { y: q(k * 0.5 + 0.25), x: q(s.reduce((a, b) => a + b, 0) / s.length), x0: q(s[Math.floor(0.05 * (s.length - 1))]), x1: q(s[Math.ceil(0.95 * (s.length - 1))]), n: s.length };
  });
}
const region = (pts, lo, hi) => bbox(pts.filter((p) => p[1] >= lo && p[1] < hi));

/** Transmembrane helices as the file annotates them. HELIX records are merged only when they follow each other within
 * 2 residues and point the same way (a kinked helix split in two); a helical hairpin (antiparallel) is never merged.
 * Kept when 15 residues or more, within TM_MAX_TILT_DEG degrees of the membrane normal, and reaching both sides of the mid-plane. */
function tmHelices(struct, toFrame, chain) {
  const mine = struct.helices.filter((h) => h.chain === chain).sort((a, b) => a.from - b.from);
  const caRun = (h) => caOf(struct.atoms, chain).filter((a) => a.seq >= h.from && a.seq <= h.to).sort((a, b) => a.seq - b.seq).map((a) => toFrame(a.p));
  const axisOf = (ca) => (ca.length < 8 ? null : normalize(sub(mean(ca.slice(-4)), mean(ca.slice(0, 4)))));
  const merged = [];
  for (const h of mine) {
    const last = merged[merged.length - 1];
    const ax = axisOf(caRun(h)); const lax = last && axisOf(caRun(last));
    if (last && h.from - last.to <= 2 && ax && lax && dot(ax, lax) > 0.8) last.to = Math.max(last.to, h.to); else merged.push({ ...h });
  }
  const out = [];
  for (const h of merged) {
    const ca = caRun(h);
    if (ca.length < 15) continue;
    const ax = axisOf(ca);
    const ys = ca.map((p) => p[1]);
    const y0 = Math.min(...ys); const y1 = Math.max(...ys);
    const mid = mean(ca);
    if (Math.abs(mid[1]) > 1.6) continue; // helix is not in the membrane band
    const up = ax[1] > 0; const a = mean(ca.slice(0, 4)); const b = mean(ca.slice(-4));
    const hi = up ? b : a; const lo = up ? a : b;
    const tilt = Math.acos(Math.min(1, Math.abs(ax[1]))) * 180 / Math.PI;
    const strict = tilt <= TM_MAX_TILT_DEG && y0 < -0.4 && y1 > 0.4;
    out.push({ from: h.from, to: h.to, residues: ca.length, strict, tiltDeg: Math.round(tilt), hi: [q(hi[0]), q(hi[1])], lo: [q(lo[0]), q(lo[1])], x: q(mid[0]), z: q(mid[2]), yRange: [q(y0), q(y1)] });
  }
  return out;
}

function hetMolecules(struct, toFrame, chainFilter) {
  return molecules(struct.hetero.filter((a) => a.res !== 'HOH' && chainFilter(a.chain))).map((m) => ({ res: m.res, chain: m.chain, seq: m.seq, n: m.atoms.length, atoms: m.atoms.map((a) => ({ name: a.name, el: a.el, p: toFrame(a.p) })) }));
}
const centreOf = (m, names) => {
  const a = names ? m.atoms.filter((x) => names.includes(x.name)) : m.atoms;
  return mean((a.length ? a : m.atoms).map((x) => x.p));
};

const result = { generated: 'measure.mjs', units: 'nm', frame: 'y = membrane normal, +y lumen (stroma at -y), y = 0 membrane mid-plane, x as stated per complex, z towards viewer', halfSlabNm: HALF_SLAB, complexes: {} };

for (const id of IDS) {
  const { source, struct, toFrame, chains, frameNote } = framed(id);
  const names = compnd(struct.text);
  const all = struct.atoms.filter((a) => chains.has(a.chain));
  const heavyHet = struct.hetero.filter((a) => a.res !== 'HOH' && chains.has(a.chain));
  // chain table
  const chainTable = {};
  for (const c of [...chains]) {
    const name = names[c] ?? '(not in COMPND)';
    chainTable[c] = { molecule: name, group: groupOf(id, c, name, source), atoms: all.filter((a) => a.chain === c).length, note: NAME_NOTE[id]?.[c] ?? null };
  }
  const unidentified = Object.entries(chainTable).filter(([, v]) => !v.group).map(([c, v]) => `${c}: ${v.molecule}`);
  // groups
  const groups = {};
  for (const [c, v] of Object.entries(chainTable)) if (v.group) (groups[v.group] ??= { chains: [] }).chains.push(c);
  for (const [g, rec] of Object.entries(groups)) {
    const atoms = all.filter((a) => rec.chains.includes(a.chain));
    const pts = atoms.map((a) => toFrame(a.p));
    rec.atoms = atoms.length;
    rec.all = bbox(pts);
    rec.depthZ = [q(Math.min(...pts.map((p) => p[2]))), q(Math.max(...pts.map((p) => p[2])))];
    rec.lumen = region(pts, HALF_SLAB, 99);
    rec.membrane = region(pts, -HALF_SLAB, HALF_SLAB);
    rec.stroma = region(pts, -99, -HALF_SLAB);
    rec.perChain = Object.fromEntries(rec.chains.map((c) => {
      const p = all.filter((a) => a.chain === c).map((a) => toFrame(a.p));
      return [c, { ...bbox(p), z: q(mean(p)[2]), lumen: region(p, HALF_SLAB, 99), membrane: region(p, -HALF_SLAB, HALF_SLAB), stroma: region(p, -99, -HALF_SLAB), spine: spineOf(p) }];
    }));
    rec.z = q(mean(atoms.map((a) => toFrame(a.p)))[2]);
    rec.tm = Object.fromEntries(rec.chains.map((c) => [c, tmHelices(struct, toFrame, c)]));
    rec.tmCount = Object.values(rec.tm).reduce((s, l) => s + l.filter((h) => h.strict).length, 0);
    rec.inBandCount = Object.values(rec.tm).reduce((s, l) => s + l.length, 0);
  }
  // cofactors
  const mols = hetMolecules(struct, toFrame, (c) => chains.has(c));
  const counts = {};
  for (const m of mols) counts[m.res] = (counts[m.res] ?? 0) + 1;
  const cof = {};
  const pushAll = (key, res, names) => { cof[key] = mols.filter((m) => m.res === res).map((m) => { const p = centreOf(m, names); return { chain: m.chain, seq: m.seq, p: p.map(q) }; }); };
  if (id === 'psii') {
    pushAll('CLA', 'CLA', ['MG']); pushAll('PHO', 'PHO'); pushAll('PL9', 'PL9'); pushAll('HEM', 'HEM', ['FE']); pushAll('FE2', 'FE2'); pushAll('MN', 'OEX');
    const oex = mols.find((m) => m.res === 'OEX' && m.chain === 'A');
    cof.OEXatoms = oex ? oex.atoms.map((a) => ({ el: a.el, p: a.p.map(q) })) : [];
    // P680 pair = closest MG pair across chains A and D, as tools/parts does
    const mg = (ch) => mols.filter((m) => m.res === 'CLA' && m.chain === ch).map((m) => ({ m, p: m.atoms.find((a) => a.name === 'MG').p }));
    let best = null; for (const a of mg('A')) for (const b of mg('D')) { const d = length(sub(a.p, b.p)); if (!best || d < best.d) best = { d, a, b }; }
    cof.P680 = { chains: ['A', 'D'], mgDistance: q(best.d), p: mean([best.a.p, best.b.p]).map(q), members: [best.a, best.b].map((x) => ({ chain: x.m.chain, seq: x.m.seq, p: x.p.map(q) })) };
  } else if (id === 'cytb6f') {
    pushAll('HEM', 'HEM', ['FE']); pushAll('HEC', 'HEC', ['FE']); pushAll('FES', 'FES'); pushAll('CLA', 'CLA', ['MG']); pushAll('PL9', 'PL9'); pushAll('BCR', 'BCR');
  } else if (id === 'psi') {
    pushAll('CL0', 'CL0', ['MG']); pushAll('SF4', 'SF4'); pushAll('PQN', 'PQN'); pushAll('CLA', 'CLA', ['MG']); pushAll('CHL', 'CHL', ['MG']); pushAll('BCR', 'BCR'); pushAll('LUT', 'LUT');
    // P700 = the CL0 chlorophyll of chain A and the chlorophyll of chain B whose magnesium lies nearest to it (a pair by position; the file does not say "P700")
    const mgOf = (m) => m.atoms.find((a) => a.name === 'MG').p;
    const cl0 = mols.find((m) => m.res === 'CL0'); let near = null;
    for (const m of mols.filter((x) => x.res === 'CLA' && x.chain === 'B')) { const d = length(sub(mgOf(m), mgOf(cl0))); if (!near || d < near.d) near = { d, m }; }
    cof.P700 = { mgDistance: q(near.d), p: mean([mgOf(cl0), mgOf(near.m)]).map(q), members: [cl0, near.m].map((m) => ({ chain: m.chain, seq: m.seq, p: mgOf(m).map(q) })) };
  } else {
    pushAll('ATP', 'ATP'); pushAll('ADP', 'ADP'); pushAll('MG', 'MG');
  }
  // overall extents
  const allPts = [...all, ...heavyHet].map((a) => toFrame(a.p));
  result.complexes[id] = {
    entry: source.entry, name: source.name, licence: source.licence, url: source.url, state: source.state, frame: frameNote,
    atomsDrawnInReal: allPts.length, waterExcluded: struct.hetero.filter((a) => a.res === 'HOH' && chains.has(a.chain)).length,
    chainsIncluded: [...chains].join(' '),
    extent: { x: [q(Math.min(...allPts.map((p) => p[0]))), q(Math.max(...allPts.map((p) => p[0])))], y: [q(Math.min(...allPts.map((p) => p[1]))), q(Math.max(...allPts.map((p) => p[1])))], z: [q(Math.min(...allPts.map((p) => p[2]))), q(Math.max(...allPts.map((p) => p[2])))] },
    heteroCounts: counts, unidentified, chainTable, groups, cofactors: cof,
  };
}

// ---- sanity check against the compiled parts (same frame?) --------------------------------------------------
const checks = [];
for (const id of IDS) {
  const j = JSON.parse(readFileSync(`${ROOT}assets/parts/${id}.json`, 'utf8'));
  const mine = result.complexes[id];
  const ext = j.extent;
  checks.push(`${id}: compiled frame y-extent (CA/atoms of groups) ${JSON.stringify(ext)}; measured y-extent of all atoms incl. cofactors ${JSON.stringify(mine.extent.y)}`);
  if (id === 'psii') checks.push(`psii: compiled sites.oec ${JSON.stringify(j.sites.named.oec)} vs measured OEX centroid ${JSON.stringify(mine.cofactors.MN.map((m) => m.p)[0])}; compiled p680 ${JSON.stringify(j.sites.named.p680)} vs measured ${JSON.stringify(mine.cofactors.P680.p)}`);
  if (id === 'psi') checks.push(`psi: compiled p700 ${JSON.stringify(j.sites.named.p700)} vs measured CL0 ${JSON.stringify(mine.cofactors.CL0.map((m) => m.p))}`);
}
result.frameChecks = checks;
writeFileSync(`${HERE}measured.json`, JSON.stringify(result, null, 1));
for (const c of checks) console.log(c);
for (const [id, c] of Object.entries(result.complexes)) {
  console.log(`\n== ${id} (${c.entry}): ${c.atomsDrawnInReal} atoms, extent x ${c.extent.x} y ${c.extent.y} z ${c.extent.z}; unidentified: ${c.unidentified.join(' | ') || 'none'}`);
  for (const [g, r] of Object.entries(c.groups)) console.log(`  ${g.padEnd(11)} chains ${r.chains.join('')} tm=${r.tmCount}/${r.inBandCount} centroid ${r.all.centroid} x ${r.all.x} y ${r.all.y}`);
}
