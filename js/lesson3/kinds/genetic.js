/**
 * Set for plates of kind `genetic` (js/arche/c1-plates/kinds/genetic.js), in the matter of episode 14 (self-replication):
 *   a gene: the DNA double strand as two rows of wax tiles, one per base, tinted by base and lettered crisp, threaded on
 *     their backbones and paired by glass bonds; a glass polymerase slides along the template and the mRNA tiles drop
 *     into place behind it as it passes; brass and iron brackets mark the codons, read in threes from the start (gold) to
 *     the stop (rust); a glass ribosome walks codon by codon and each codon's amino acid joins a brass chain on a thread,
 *     until the stop lets it go. Each step plays what it adds as a pure function of the time since it began.
 *   the replicator: a thread tape of description, the machinery (a glass ribosome and a brass gear) reading along it, the
 *     copy as a glass cell holding both, and a gold ribbon with one half turn tying the description to the machinery it
 *     describes, a bead running round it: the strange loop.
 * Every base, codon and amino acid comes from js/core/geb/genetic.js; an open act's answer is never on the stage.
 */
import { genetic } from '../../core/geb/index.js';
import { craft } from './machine.js';

const BW = 0.43; const TILE = [0.36, 0.36, 0.1]; const LH = 0.29;
const Y = Object.freeze({ cod: 1.75, tem: 1.05, rna: -0.2, pro: -1.5 });
const TINT = Object.freeze({ A: '#a87a18', T: '#9c3d24', U: '#8a3f80', G: '#457d3c', C: '#2a6f92' });
const isStrand = (p) => p?.coding !== undefined;
const geneOf = (p) => { const template = genetic.complement(p.coding); const mrna = genetic.transcribe(template); return { template, mrna, ...genetic.translate(mrna) }; };
const LEVELS = Object.freeze({ description: { x: -2.7, y: 1.1, sub: 'DNA, a coded text' }, machinery: { x: 2.7, y: 1.1, sub: 'proteins that read it' }, copy: { x: 0, y: -1.55, sub: 'a new cell with both' } });
const MINI = 'AUG GCU GAA';
const LOOP = Object.freeze({ a: 4.45, b: 1.55, y: 1.15 });

export default function make(kit) {
  const { fresh, put, TONE, GATHER, grain, solidity, settle, span } = kit;
  const C = craft(kit);
  const T0 = GATHER + 0.6;

  // ---- a gene -----------------------------------------------------------------------------------------------------
  /** How many layers the stage shows (DNA, mRNA, codons, protein) and what is asked. */
  function view(plate, step, hide) {
    const g = geneOf(plate); const n = plate.coding.length; const what = hide?.what;
    let layers = Math.min(step, 3);
    if (what === 'dogma') layers = 0;
    if (what === 'codons') layers = Math.min(layers, 1);
    if (what === 'aminos') layers = Math.min(layers, 2);
    if (what === 'stop') layers = 3;
    const X = (i) => (i - (n - 1) / 2) * BW; const inFrame = (i) => i >= g.start && i < g.start + 3 * g.codons.length;
    const codonX = (c) => X(g.start + 3 * c + 1);
    return { g, n, what, layers, X, inFrame, codonX, acts: layers === step && !hide };
  }
  // the polymerase passes base i at this time; the ribosome reaches codon c at this time
  const passAt = (v, i) => T0 + 0.4 + (3.6 * i) / v.n;
  const readAt = (c) => T0 + 0.5 + 0.85 * c;
  function strandForm(plate, step, hide) {
    const v = view(plate, step, hide); const { g, n, X } = v; const f = fresh(); let at = 0; let s0 = at;
    const tiles = (seq, y, k) => { [...seq].forEach((b, i) => { at = C.box(f, at, 34, [X(i), y, -0.03], TILE, TONE.wax, k, 'wax'); }); };
    tiles(plate.coding, Y.cod, 0.6); tiles(g.template, Y.tem, 0.6);
    if (v.layers >= 1) tiles(g.mrna, Y.rna, 0.6);
    at = C.mark(f, s0, at, 2); s0 = at;
    at = C.path(f, at, 260, Array.from({ length: n }, (_, i) => [X(i), Y.cod + 0.25, 0.1 * Math.sin(i * 0.7)]), TONE.thread, 0.9, 'thread', 0.03);
    at = C.path(f, at, 260, Array.from({ length: n }, (_, i) => [X(i), Y.tem - 0.25, -0.1 * Math.sin(i * 0.7)]), TONE.thread, 0.9, 'thread', 0.03);
    at = C.mark(f, s0, at, 1); s0 = at;
    const letters = (seq, y) => [...seq].forEach((b, i) => { at = C.text(f, at, b, [X(i), y, 0.12], 0.3, { per: 60, tone: TONE.chalk, k: 1.2 }); });
    letters(plate.coding, Y.cod); letters(g.template, Y.tem);
    if (v.layers >= 1) letters(g.mrna, Y.rna);
    if (v.layers >= 3) g.aminos.forEach((a, c) => { at = C.text(f, at, a, [v.codonX(c), Y.pro - 0.4, 0.2], 0.22, { per: 30, tone: TONE.chalk }); });
    at = C.mark(f, s0, at, 3);
    // free nucleotides drifting near the strand: what the copies are made from (they stay grains)
    for (let j = 0; j < 900 && at < kit.n; j += 1, at += 1) put(f, at, [(grain(at, 51) - 0.5) * n * BW * 1.1, Y.rna - 0.5 + (grain(at, 52) - 0.5) * 1.6, -0.7 + (grain(at, 53) - 0.5) * 1.2], [TONE.gold, TONE.leaf, TONE.water, TONE.rust][j % 4], 0.35, 'pollen');
    return f;
  }
  function strandBodies(plate, step, local, hide) {
    const v = view(plate, step, hide); const { g, n, X } = v; const out = [];
    const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.4); const s1 = solidity(local, GATHER + 0.25);
    const dim = (i) => (v.layers >= 2 && !v.inFrame(i) ? 0.45 : 1);
    const tile = (id, b, pos, solid) => [{ id, kind: 'slab', material: 'wax', channel: 2, solid, tint: TINT[b], pos, size: TILE }, C.T(`${id}l`, b, [pos[0], pos[1], pos[2] + 0.13], 0.3, 'chalk', Math.min(solid, s3))];
    [...plate.coding].forEach((b, i) => out.push(...tile(`g-c${i}`, b, [X(i), Y.cod, -0.03], s2)));
    [...g.template].forEach((b, i) => out.push(...tile(`g-t${i}`, b, [X(i), Y.tem, -0.03], s2)));
    out.push({ id: 'g-bb', kind: 'tubes', material: 'thread', channel: 1, solid: s1, thick: 0.03, paths: [Array.from({ length: n }, (_, i) => [X(i), Y.cod + 0.25, 0.1 * Math.sin(i * 0.7)]), Array.from({ length: n }, (_, i) => [X(i), Y.tem - 0.25, -0.1 * Math.sin(i * 0.7)])] });
    out.push({ id: 'g-pairs', kind: 'tubes', material: 'chalk', channel: 1, solid: s1 * 0.8, thick: 0.012, straight: true, paths: Array.from({ length: n }, (_, i) => [[X(i), Y.cod - 0.19, 0], [X(i), Y.tem + 0.19, 0]]) });
    if (v.layers >= 1) {
      const live = v.acts && v.layers === 1;
      [...g.mrna].forEach((b, i) => {
        // transcribed as the polymerase passes: each tile drops from the template into the mRNA row
        const s = live ? span(local, passAt(v, i), passAt(v, i) + 0.35) : s2; const drop = live ? settle(Y.tem - 0.5, Y.rna, local - passAt(v, i), 6) : Y.rna;
        if (s > 0) out.push(...tile(`g-r${i}`, b, [X(i), drop, -0.03 - (1 - dim(i)) * 0.15], s * dim(i)));
      });
      if (live) { const x = X(0) - 0.5 + (X(n - 1) - X(0) + 1) * Math.min(1, Math.max(0, (local - T0 - 0.4) / 3.6)); const on = span(local, T0, T0 + 0.4) * (1 - span(local, T0 + 4.2, T0 + 4.8)); out.push({ id: 'g-pol', kind: 'lens', material: 'glass', channel: 2, solid: on * 0.8, pos: [x, (Y.tem + Y.rna) / 2, 0.15], radius: 0.42, thick: 0.34 }); }
    }
    if (v.layers >= 2) g.codons.forEach((_, c) => {
      const live = v.acts && v.layers === 2; const s = live ? span(local, T0 + 0.35 * c, T0 + 0.35 * c + 0.4) : s2;
      const isStop = c === g.codons.length - 1 && v.what !== 'stop'; const mat = c === 0 ? 'gold' : isStop ? 'rust' : 'iron';
      const x1 = X(g.start + 3 * c) - 0.15; const x2 = X(g.start + 3 * c + 2) + 0.15; const y = Y.rna - 0.3; const z = 0.1;
      out.push({ id: `g-k${c}a`, kind: 'bar', material: mat, channel: 2, solid: s, a: [x1, y + 0.1, z], b: [x1, y - 0.06, z], thick: 0.02 });
      out.push({ id: `g-k${c}b`, kind: 'bar', material: mat, channel: 2, solid: s, a: [x1, y - 0.06, z], b: [x2, y - 0.06, z], thick: 0.02 });
      out.push({ id: `g-k${c}c`, kind: 'bar', material: mat, channel: 2, solid: s, a: [x2, y - 0.06, z], b: [x2, y + 0.1, z], thick: 0.02 });
    });
    if (v.layers >= 3) {
      const live = v.acts && v.layers === 3; const last = g.codons.length - 1;
      const reached = live ? g.codons.filter((_, c) => local >= readAt(c)).length - 1 : last;
      const shownAminos = Math.min(g.aminos.length, reached + 1);
      const pts = g.aminos.slice(0, shownAminos).map((_, c) => [v.codonX(c), Y.pro + (live ? 0.6 * (1 - settle(0, 1, local - readAt(c), 5)) : 0), 0.1]);
      if (pts.length) out.push({ id: `g-aa${pts.length}`, kind: 'spheres', material: 'brass', channel: 2, solid: s2, radius: 0.17, points: pts });
      if (pts.length > 1) out.push({ id: `g-chain${pts.length}`, kind: 'tubes', material: 'thread', channel: 1, solid: s1, thick: 0.025, straight: true, paths: [pts.map((p) => [p[0], p[1], p[2] - 0.05])] });
      g.aminos.slice(0, shownAminos).forEach((a, c) => out.push(C.T(`g-an${c}`, a, [v.codonX(c), Y.pro - 0.4, 0.2], 0.22, 'chalk', s3 * (live ? span(local, readAt(c) + 0.2, readAt(c) + 0.6) : 1))));
      if (v.what === 'stop') out.push(C.T('g-q', '?', [v.codonX(last), Y.pro, 0.2], 0.4, 'gold', s3));
      // the ribosome: two glass subunits clamped on the mRNA, stepping codon by codon, let go at the stop
      const c = Math.max(0, reached); const prevX = v.codonX(Math.max(0, c - 1)); const x = live ? prevX + (v.codonX(c) - prevX) * settle(0, 1, local - readAt(c), 6) : v.codonX(last);
      const gone = live ? span(local, readAt(last) + 0.7, readAt(last) + 1.6) : 1; const on = live ? span(local, T0, T0 + 0.5) * (1 - gone) : 0;
      if (on > 0) out.push({ id: 'g-ribo', kind: 'spheres', material: 'glass', channel: 2, solid: on * 0.7, radius: 0.36, points: [[x, Y.rna - 0.5, 0.25]] }, { id: 'g-ribo2', kind: 'spheres', material: 'glass', channel: 2, solid: on * 0.7, radius: 0.24, points: [[x, Y.rna + 0.32, 0.3]] });
    }
    return out;
  }
  function strandLabels(plate, step, local, lang, hide) {
    const v = view(plate, step, hide); const { g, n, X } = v; const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    const L = (id, text, at, tone = 'dim', size = 'xs', o = {}) => out.push({ id, text, at, tone, size, alpha: a, ...o });
    L('g-lc', 'DNA, coding strand 5′ → 3′', [X(0) + 1.6, Y.cod + 0.55, 0]);
    L('g-lt', 'template strand 3′ → 5′', [X(0) + 1.5, Y.tem - 0.55, 0]);
    if (v.layers >= 1) L('g-lr', 'mRNA, paired to the template', [X(n - 1) - 1.7, Y.rna + 0.42, 0], 'thread');
    if (v.layers >= 2) {
      L('g-start', 'start', [v.codonX(0), Y.rna - 0.62, 0.2], 'gold', 'sm');
      if (v.what !== 'stop') L('g-stop', 'stop', [v.codonX(g.codons.length - 1), Y.rna - 0.62, 0.2], 'ember', 'sm');
    }
    if (v.layers >= 3) L('g-lp', 'amino acids, joined in order', [0, Y.pro - 0.82, 0], 'light', 'xs');
    if (v.what === 'aminos') L('g-q', 'amino acids before the stop: ?', [0, Y.pro, 0.3], 'ember', 'sm');
    if (v.what === 'dogma') L('g-q', 'from gene to protein: in what order?', [0, Y.rna, 0.3], 'ember', 'sm');
    if (v.what === 'codons') L('g-q', 'codons read, start to stop: ?', [0, Y.rna - 0.75, 0.3], 'ember', 'sm');
    return out;
  }

  // ---- the replicator's loop ----------------------------------------------------------------------------------------
  const bandPath = (c, w, k = 9) => Array.from({ length: k }, (_, j) => [c[0] - w / 2 + (w * j) / (k - 1), c[1] + 0.06 * Math.sin(j * 1.3), 0.05 * Math.cos(j * 1.1)]);
  const loopPath = (k = 24) => Array.from({ length: k }, (_, j) => { const a = (j / k) * Math.PI * 2; return [LOOP.a * Math.cos(a), LOOP.y + LOOP.b * Math.sin(a), 0.5 * Math.sin(a) - 0.2]; });
  function loopForm(plate, step) {
    const f = fresh(); let at = 0; let s0 = at; const d = LEVELS.description; const m = LEVELS.machinery; const cp = LEVELS.copy;
    at = C.path(f, at, 500, bandPath([d.x, d.y], 2.8), TONE.thread, 0.9, 'thread', 0.12);
    if (step >= 1) { at = C.ball(f, at, 300, [m.x - 0.25, m.y - 0.05, 0], 0.42, TONE.glass, 0.8, 'glass'); at = C.ring(f, at, 260, [m.x + 0.6, m.y + 0.35, 0], 0.34, TONE.brass, 1, 'brass', 0.08); }
    if (step >= 2) at = C.ball(f, at, 700, [cp.x, cp.y, 0], 1.05, TONE.glass, 0.5, 'glass');
    at = C.mark(f, s0, at, 2); s0 = at;
    at = C.text(f, at, MINI, [d.x, d.y, 0.12], 0.3, { per: 40, tone: TONE.gold, mat: 'gold' });
    at = C.mark(f, s0, at, 3);
    if (step >= 3) { s0 = at; at = C.path(f, at, 900, [...loopPath(), loopPath()[0]], TONE.gold, 1.2, 'gold', 0.1); at = C.mark(f, s0, at, 1); }
    return f;
  }
  function loopBodies(plate, step, local, hide) {
    const out = []; const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.4); const masked = hide?.what === 'levels';
    const d = LEVELS.description; const m = LEVELS.machinery; const cp = LEVELS.copy;
    const title = (id, k, c) => C.T(id, masked ? '?' : k, [c.x, c.y + 0.7, 0.1], 0.36, masked ? 'gold' : 'chalk', s3, { font: masked ? 'mono' : 'serif' });
    out.push({ id: 'r-tape', kind: 'band', material: 'thread', channel: 2, solid: s2, path: bandPath([d.x, d.y], 2.8), width: 0.42, twist: 0 });
    out.push(C.T('r-dna', MINI, [d.x, d.y, 0.16], 0.3, 'gold', s3));
    out.push(title('r-td', 'description', d));
    if (step >= 1) {
      // the machinery reads along the tape and back, as a function of time
      const live = step === 1 && !hide; const u = live ? 0.5 - 0.5 * Math.cos(Math.max(0, local - T0) * 0.9) : 0;
      const rx = live ? d.x - 1.2 + 2.4 * u : m.x - 0.25; const ry = live ? d.y : m.y - 0.05;
      out.push({ id: 'r-ribo', kind: 'spheres', material: 'glass', channel: 2, solid: s2 * 0.75, radius: 0.42, points: [[rx, ry - (live ? 0.45 : 0), 0.2]] });
      out.push({ id: 'r-ribo2', kind: 'spheres', material: 'glass', channel: 2, solid: s2 * 0.75, radius: 0.27, points: [[rx, ry + (live ? 0.42 : 0.4), 0.25]] });
      out.push({ id: 'r-gear', kind: 'gear', material: 'brass', channel: 2, solid: s2, pos: [m.x + 0.6, m.y + 0.35, 0], radius: 0.34, teeth: 9, thick: 0.12, angle: 0.6 * Math.max(0, local - T0) });
      out.push(title('r-tm', 'machinery', m));
      out.push({ id: 'r-a1', kind: 'bar', material: 'brass', channel: 2, solid: s3, a: [m.x - 1.0, m.y + 0.05, 0], b: [d.x + 1.55, d.y + 0.05, 0], thick: 0.025 });
      out.push({ id: 'r-a1h', kind: 'spheres', material: 'brass', channel: 2, solid: s3, radius: 0.07, points: [[d.x + 1.55, d.y + 0.05, 0]] });
    }
    if (step >= 2) {
      const grow = step === 2 && !hide ? span(local, T0, T0 + 1.6) : 1;
      out.push({ id: 'r-cell', kind: 'spheres', material: 'glass', channel: 2, solid: s2 * 0.45 * grow, radius: 1.05, points: [[cp.x, cp.y, -0.2]] });
      const fly = (from, to, k) => { const u = step === 2 && !hide ? settle(0, 1, local - T0 - 0.6 - 0.4 * k, 3) : 1; return from.map((x, j) => x + (to[j] - x) * u); };
      out.push({ id: 'r-cdna', kind: 'band', material: 'thread', channel: 2, solid: s2 * grow, path: bandPath(fly([d.x, d.y], [cp.x - 0.1, cp.y + 0.15], 0), 1.3, 7), width: 0.22, twist: 0 });
      out.push({ id: 'r-cribo', kind: 'spheres', material: 'glass', channel: 2, solid: s2 * 0.8 * grow, radius: 0.2, points: [fly([m.x, m.y, 0], [cp.x + 0.35, cp.y - 0.4, 0.3], 1)] });
      out.push(title('r-tc', 'copy', { x: cp.x, y: cp.y + 0.55 }));
      out.push({ id: 'r-a2', kind: 'bar', material: 'iron', channel: 2, solid: s3, a: [d.x + 0.4, d.y - 0.45, 0], b: [cp.x - 0.95, cp.y + 0.45, 0], thick: 0.022 });
      out.push({ id: 'r-a3', kind: 'bar', material: 'iron', channel: 2, solid: s3, a: [m.x - 0.4, m.y - 0.6, 0], b: [cp.x + 0.95, cp.y + 0.45, 0], thick: 0.022 });
    }
    if (step >= 3) {
      const s = solidity(local, GATHER + 0.5);
      out.push({ id: 'r-loop', kind: 'band', material: 'gold', channel: 1, solid: s * 0.85, path: loopPath(), width: 0.16, twist: 1, closed: true });
      const a = (Math.max(0, local - T0) * 0.7) % (Math.PI * 2); out.push({ id: 'r-bead', kind: 'spheres', material: 'gold', channel: 1, solid: s, radius: 0.11, points: [[LOOP.a * Math.cos(a), LOOP.y + LOOP.b * Math.sin(a), 0.5 * Math.sin(a) - 0.2]] });
    }
    return out;
  }
  function loopLabels(plate, step, local, lang, hide) {
    const out = []; const a = span(local, GATHER + 0.4, GATHER + 1.2); const masked = hide?.what === 'levels';
    const L = (id, text, at, tone = 'dim', size = 'xs', al = a) => out.push({ id, text, at, tone, size, alpha: al });
    const d = LEVELS.description; const m = LEVELS.machinery; const cp = LEVELS.copy;
    if (!masked) L('r-sd', d.sub, [d.x, d.y - 0.5, 0.2]);
    if (step >= 1) { if (!masked) L('r-sm', m.sub, [m.x, m.y - 0.75, 0.2]); L('r-reads', 'reads and copies', [0, m.y + 0.35, 0.2], 'thread', 'sm'); }
    if (step >= 2) { if (!masked) L('r-sc', cp.sub, [cp.x, cp.y - 1.25, 0.3]); L('r-builds', 'builds', [m.x - 0.6, (m.y + cp.y) / 2, 0.2], 'dim', 'sm'); }
    if (step >= 3) {
      L('r-enc', 'encodes, via the genetic code', [0, LOOP.y + LOOP.b + 0.32, 0.2], 'gold', 'sm', span(local, T0, T0 + 0.8));
      if (!masked) L('r-cap', 'the description describes the machinery that reads it', [0, -3.3, 0.3], 'light', 'sm', span(local, T0 + 0.8, T0 + 1.6));
    }
    return out;
  }

  function cameraOf(plate) {
      if (isStrand(plate)) return { pos: [0.2, 0.3, 10.5], look: [0, 0.1, 0], span: plate.coding.length * BW + 1.6 };
      return { pos: [0.2, 0.2, 10.4], look: [0, -0.1, 0], span: 9.8 };
  }
  return {
    form: (plate, step, hide) => (isStrand(plate) ? strandForm(plate, step, hide) : loopForm(plate, step, hide)),
    bodies: (plate, step, local, hide) => (isStrand(plate) ? strandBodies(plate, step, local, hide) : loopBodies(plate, step, local, hide)),
    labels: (plate, step, local, lang, hide) => (isStrand(plate) ? strandLabels(plate, step, local, lang, hide) : loopLabels(plate, step, local, lang, hide)),
    camera: (plate) => C.roomy(cameraOf(plate)),
    /** The camera on what a step adds: the double strand, the mRNA under it, the codons, the protein chain; a level. */
    focus(plate, step, hide) {
      if (!isStrand(plate)) {
        const k = Math.min(step, 3); const at = [[LEVELS.description.x + 1.2, 1.0, 3.6], [0, 1.0, 7.2], [0, -0.4, 6.4], [0, 0, 8.6]][k];
        return { pos: [at[0] + 0.1, at[1] + 0.2, 8.4], look: [at[0], at[1], 0], span: at[2] };
      }
      const v = view(plate, step, hide); const w = v.n * BW + 0.4;
      const y = [(Y.cod + Y.tem) / 2, (Y.tem + Y.rna) / 2, Y.rna - 0.1, (Y.rna + Y.pro) / 2][v.layers];
      if (v.layers >= 2) { const x0 = v.X(v.g.start) - 0.3; const x1 = v.X(v.g.start + 3 * v.g.codons.length - 1) + 0.3; return { pos: [(x0 + x1) / 2 + 0.1, y + 0.2, 6.4], look: [(x0 + x1) / 2, y, 0], span: x1 - x0 + 0.6 }; }
      return { pos: [0.1, y + 0.2, 7.4], look: [0, y, 0], span: w };
    },
    cue(plate, step, hide, ask) {
      if (!isStrand(plate)) { if (hide?.what === 'levels') return '3 levels to order'; return ['the description', 'machinery reads it', 'it builds a copy', 'the loop: it describes its reader'][Math.min(step, 3)]; }
      const v = view(plate, step, hide); const { g } = v;
      if (v.what === 'aminos') return `${g.codons.length} codons: ? amino acids`;
      if (v.what === 'codons') return 'codons, start to stop: ?';
      if (v.what === 'stop') return 'which codon ends it? ?';
      if (v.what === 'dogma') return `${genetic.STAGES.length} molecules to order`;
      if (ask?.what === 'stop') return `${g.stop} ends it`;
      return [`${plate.coding.length} base pairs`, `mRNA ${g.mrna.slice(g.start, g.start + 6)}…`, `${g.codons.length} codons, ${g.codons[0]} to ${g.stop}`, g.aminos.join('-')][v.layers];
    },
  };
}
