/**
 * Formations of episode 14, "Self-reference and self-replication" (pure given a glyph sampler; built once, cached by
 * key), made with the grain kit of episode 12 (ep12-forms.js makeKit).
 *   seed: a seed, roots below, a shoot bearing seeds        press:0|1: a brass press; its chalk sheet slides out printed
 *   helix: two threads round each other, base pairs between  rna: a gene's DNA, its messenger RNA forming under it
 *   gene: the messenger RNA in codons over its gold protein   fold: the protein folded into a clamp round the strand
 *   typo:strand: a typogenetic strand of glass beads          typo:fold: its enzyme, folded, over it
 *   run:k: the enzyme (a brass gear) after k steps, the partner bases written upside down above
 *   part: the two strands parted, the upper one turned the right way up     split:g: strands after g rounds
 *   dogmap: two ladders, molecular and logical, side by side  mirror: the strand before the glass, its partner behind
 *   hold:<enzyme>: the hold's strand, with what the learner's enzyme writes
 *
 * Grain map: [0, 2400) marks · [2400, 6400) beads (40 grains each, one hundred) · [6400, 9400) the apparatus · the rest:
 *   the night. Body channels: 2 roots, the press, the threads, the gear, the ladders; 3 glass beads, gold amino acids,
 *   the chalk sheet, the mirror, the strands of the generations.
 */
import { markBody } from '../../core/cinema/materials.js';
import { genetic } from '../../core/geb/index.js';
import { translate, fold, run, PAIR } from '../../core/geb/typogenetics-cinema.js';
import { makeKit, TONE } from './ep12-forms.js';
import { grain } from './ep01-forms.js';

const LET = 0; const BEADS = 2400; const BEAD_N = 40; const BEAD_MAX = 100; const APP = 6400; const APP_N = 3000;
/** The film's self-replicating strand (found by search under our code; tests/cinema-ep14.test.mjs checks it). */
export const STRAND = 'ACTCTCTATAGAGAGT';
export const ENZYME = Object.freeze(translate(STRAND)[0]);
export const TRACE = Object.freeze(run(ENZYME, STRAND).trace);
/** The gene the film transcribes and translates (ten amino acids, then a stop codon). */
export const GENE = 'ATGGCTAAATGGCTGGAATTCGGTCATAGCTGA';
export const HOLD_STRAND = 'ACGT';
export const HELIX = 'ACGATGCATTGCAG';
export const BASE_TONE = Object.freeze({ A: 'gold', T: 'ember', C: 'water', G: 'leaf', U: 'pollen' });

export function createForms({ glyph, n = 12000 }) {
  if (n < APP + APP_N + 200) throw new RangeError('episode 14 needs at least 9600 grains');
  const K = makeKit({ glyph, n }); const { put, fresh, ball, segment, box, letter } = K;
  const cache = new Map();
  const bead = (f, k, c, r, tone, kk = 1.15, mat = 'glass', body = 3) => {
    if (k >= BEAD_MAX) throw new RangeError('too many beads');
    const at = BEADS + k * BEAD_N;
    for (let j = 0; j < BEAD_N; j += 1) put(f, at + j, ball(at + j, c, r), tone, kk, mat);
    if (body) markBody(f, at, BEAD_N, body);
  };
  const along = (f, at, count, path, tone, k, mat, thick) => { const per = Math.floor(count / (path.length - 1)); for (let s = 0; s + 1 < path.length; s += 1) at = segment(f, at, per, path[s], path[s + 1], tone, k, mat, thick); return at; };
  const tone = (b) => TONE[BASE_TONE[b]];

  // ---- the seed -------------------------------------------------------------------------------------------------
  const SEED = [0, -0.2, 0];
  const curve = (a, b, bend, steps = 8) => Array.from({ length: steps + 1 }, (_, i) => { const u = i / steps; return [a[0] + (b[0] - a[0]) * u + bend * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; });
  const ROOTS = [[-1.6, -2.0, 0.2, 0.3], [-0.7, -2.3, -0.2, -0.25], [0.2, -2.4, 0.1, 0.2], [1.0, -2.2, -0.1, -0.3], [1.8, -1.9, 0.2, 0.25]].map(([x, y, z, b]) => curve([SEED[0], SEED[1] - 0.2, 0], [x, y, z], b));
  const SHOOT = curve([SEED[0], SEED[1] + 0.25, 0], [0.15, 1.7, 0], 0.25);
  const PODS = [[0.15, 1.95, 0], [-0.45, 1.55, 0.1], [0.75, 1.45, -0.1]];
  const BRANCHES = [curve(SHOOT[6], PODS[1], -0.1, 3), curve(SHOOT[6], PODS[2], 0.1, 3)];
  function seed() {
    const f = fresh(); let at = APP;
    for (const r of ROOTS) at = along(f, at, 360, r, TONE.root, 0.85, 'root', 0.07);
    at = along(f, at, 480, SHOOT, TONE.root, 0.9, 'root', 0.06);
    for (const b of BRANCHES) at = along(f, at, 150, b, TONE.root, 0.9, 'root', 0.05);
    markBody(f, APP, at - APP, 2);
    for (let j = 0; j < 400; j += 1) put(f, LET + j, ball(LET + j, SEED, 0.38).map((x, d) => (d === 1 ? SEED[1] + (x - SEED[1]) * 0.7 : x)), TONE.root, 1.1, 'root');
    PODS.forEach((p, k) => { for (let j = 0; j < 160; j += 1) put(f, LET + 400 + k * 160 + j, ball(LET + 400 + k * 160 + j, p, 0.17), TONE.pollen, 1.2, 'pollen'); });
    for (let j = 0; j < 300; j += 1) { const g = LET + 900 + j; const side = j % 2 ? 1 : -1; const u = grain(g, 61); put(f, g, [SHOOT[4][0] + side * (0.1 + 0.5 * u), SHOOT[4][1] + 0.25 * Math.sin(Math.PI * u) * (grain(g, 62) - 0.2), (grain(g, 63) - 0.5) * 0.1], TONE.leaf, 0.9, 'leaf'); }
    return f;
  }

  // ---- the press: frame, screw, platen, bed; the printed chalk sheet slides out at the right ------------------------
  const PRESS = { left: -2.6, right: 0.4, mid: -1.1, top: 1.9, bed: -1.0, platen: 0.5 };
  const SHEET = [2.0, 0.0, 0.2]; const SHEET_S = [3.0, 1.9];
  function pressForm(printed) {
    const f = fresh(); let at = APP;
    at = segment(f, at, 420, [PRESS.left, -1.8, 0], [PRESS.left, PRESS.top, 0], TONE.brass, 0.8, 'brass', 0.12);
    at = segment(f, at, 420, [PRESS.right, -1.8, 0], [PRESS.right, PRESS.top, 0], TONE.brass, 0.8, 'brass', 0.12);
    at = segment(f, at, 400, [PRESS.left, PRESS.top, 0], [PRESS.right, PRESS.top, 0], TONE.brass, 0.85, 'brass', 0.12);
    at = segment(f, at, 260, [PRESS.mid, PRESS.top, 0], [PRESS.mid, PRESS.platen + 0.12, 0], TONE.brass, 0.8, 'brass', 0.06);
    at = segment(f, at, 420, [PRESS.left + 0.2, PRESS.platen, 0], [PRESS.right - 0.2, PRESS.platen, 0], TONE.brass, 0.9, 'brass', 0.2);
    at = segment(f, at, 420, [PRESS.left, PRESS.bed, 0], [PRESS.right, PRESS.bed, 0], TONE.brass, 0.8, 'brass', 0.16);
    markBody(f, APP, at - APP, 2);
    const c = printed ? SHEET : [PRESS.mid, PRESS.bed + 0.12, 0];
    box(f, LET, 900, c, printed ? [SHEET_S[0], SHEET_S[1], 0.04] : [SHEET_S[0] * 0.8, 0.04, 0.5], TONE.chalk, 0.5, 'chalk');
    markBody(f, LET, 900, 3);
    return f;
  }

  // ---- the braid: two threads round each other, base pairs between them -------------------------------------------
  const HX = (i, len, step = 0.46) => (i - (len - 1) / 2) * step;
  const HR = 0.62; const TWIST = (Math.PI * 2) / (10 * 0.46); // ten base pairs to a turn
  const helixPoint = (x, phase) => [x, 0.4 + HR * Math.cos(TWIST * x + phase), HR * Math.sin(TWIST * x + phase)];
  const helixPaths = () => { const x0 = HX(0, HELIX.length) - 0.3; const x1 = HX(HELIX.length - 1, HELIX.length) + 0.3; return [0, Math.PI].map((ph) => Array.from({ length: 41 }, (_, i) => helixPoint(x0 + ((x1 - x0) * i) / 40, ph))); };
  function helix() {
    const f = fresh(); let at = APP;
    for (const path of helixPaths()) at = along(f, at, 1400, path, TONE.thread, 0.9, 'thread', 0.05);
    markBody(f, APP, at - APP, 2);
    const pairs = [...HELIX].map((b) => PAIR[b]);
    [...HELIX].forEach((b, i) => {
      const x = HX(i, HELIX.length); const top = helixPoint(x, 0); const bot = helixPoint(x, Math.PI); const mid = top.map((v, d) => (v + bot[d]) / 2);
      for (let j = 0; j < BEAD_N; j += 1) { const g = BEADS + i * BEAD_N + j; const u = j / BEAD_N; const a = j < BEAD_N / 2 ? top : mid; const c = j < BEAD_N / 2 ? mid : bot; const v = (u * 2) % 1; put(f, g, [a[0] + (c[0] - a[0]) * v, a[1] + (c[1] - a[1]) * v, a[2] + (c[2] - a[2]) * v], tone(j < BEAD_N / 2 ? b : pairs[i]), 1.2, 'light'); }
    });
    return f;
  }

  // ---- a gene: DNA, its messenger RNA, codons, the protein; then the protein folded ------------------------------
  const tr = genetic.translate(genetic.mrnaOf(GENE));
  const CODON_W = 0.62; const codonX = (k) => (k - (GENE.length / 3 - 1) / 2) * CODON_W;
  const GX = (i) => codonX(Math.floor(i / 3)) + ((i % 3) - 1) * 0.17;
  const DNA_Y = 1.1; const RNA_Y = 0.2; const PROT_Y = -1.1;
  const aminoAt = (k) => [codonX(k), PROT_Y, 0];
  /** The folded protein: the chain curled into a clamp that wraps the strand (a C seen end-on, then drawn out along it). */
  const clampAt = (k, count) => { const u = k / (count - 1); const a = Math.PI * 2 * 1.4 * u + 0.6; return [-0.7 + 1.4 * u, DNA_Y + 0.5 * Math.sin(a), 0.5 * Math.cos(a)]; };
  function rna(stage) {
    const f = fresh(); const m = genetic.mrnaOf(GENE);
    [...GENE].forEach((b, i) => bead(f, i, [GX(i), DNA_Y, 0], 0.075, tone(b), 1.2, 'light', 0));
    [...m].forEach((b, i) => bead(f, 33 + i, stage === 'rna' ? [GX(i), RNA_Y, 0] : [GX(i), stage === 'fold' ? DNA_Y : RNA_Y, 0], 0.075, tone(b), stage === 'fold' ? 0 : 1.2, 'light', stage === 'gene' ? 2 : 0));
    if (stage !== 'rna') tr.aminos.forEach((_, k) => bead(f, 70 + k, stage === 'fold' ? clampAt(k, tr.aminos.length) : aminoAt(k), 0.17, TONE.gold, 1.1, 'gold', 3));
    let at = APP;
    if (stage === 'rna') at = segment(f, at, 600, [GX(0) - 0.3, RNA_Y + 0.35, 0], [GX(GENE.length - 1) + 0.3, RNA_Y + 0.35, 0], TONE.thread, 0.4, 'thread', 0.02);
    if (stage === 'rna') markBody(f, APP, 600, 2);
    return f;
  }

  // ---- typogenetics: the strand, its enzyme folded, the gear walking, the strands parting ---------------------------
  const TX = (i, len = STRAND.length, step = 0.4) => (i - (len - 1) / 2) * step; const LOW_Y = -0.8; const UP_Y = 0.25; const GEAR_Y = 1.25; const GEAR_R = 0.34;
  const FOLD_S = 0.62; const foldAt = (k) => { const p = fold(ENZYME).path[k]; return [(p[0] - 1.5) * FOLD_S, 0.7 + p[1] * FOLD_S, 0]; };
  function typo(stage) {
    const f = fresh();
    [...STRAND].forEach((b, i) => bead(f, i, [TX(i), stage === 'fold' ? -1.4 : LOW_Y, 0], 0.15, tone(b), 1.15, 'glass', 3));
    if (stage === 'fold') ENZYME.forEach((_, k) => bead(f, 40 + k, foldAt(k), 0.17, TONE.gold, 1.1, 'gold', 3));
    return f;
  }
  const gearAt = (k) => [TX(TRACE[Math.min(k, TRACE.length - 1)].at), GEAR_Y, 0];
  function runForm(k) {
    const f = fresh(); const st = TRACE[Math.min(k, TRACE.length - 1)];
    [...STRAND].forEach((b, i) => bead(f, i, [TX(i), LOW_Y, 0], 0.15, tone(b), 1.15, 'glass', 3));
    st.rows[1].forEach((b, i) => bead(f, 20 + i, b ? [TX(i), UP_Y, 0] : gearAt(k), b ? 0.15 : 0.04, b ? tone(b) : TONE.brass, b ? 1.15 : 0, 'glass', b ? 3 : 0));
    let at = APP; const g = gearAt(k);
    for (let j = 0; j < 700; j += 1) { const a = ((j + grain(at + j, 71)) / 700) * Math.PI * 2; const tooth = Math.max(0, Math.cos(12 * a)) ** 0.35; const r = GEAR_R - 0.06 + 0.12 * tooth; put(f, at + j, [g[0] + r * Math.cos(a), g[1] + r * Math.sin(a), 0], TONE.brass, 1.0, 'brass'); }
    markBody(f, at, 700, 2);
    return f;
  }
  /** After parting: the lower strand stays; the upper one turns over and reads left to right. */
  const PART_UP_Y = 1.2;
  function partForm() {
    const f = fresh(); const up = TRACE.at(-1).rows[1];
    [...STRAND].forEach((b, i) => bead(f, i, [TX(i), LOW_Y, 0], 0.15, tone(b), 1.15, 'glass', 3));
    up.forEach((b, i) => bead(f, 20 + i, [TX(STRAND.length - 1 - i), PART_UP_Y, 0], 0.15, tone(b), 1.15, 'glass', 3));
    return f;
  }

  // ---- generations: strands as glass rods coloured by base, one, two, four, eight ---------------------------------
  const GEN_Y = (r) => 1.7 - r * 1.05; const ROD = 1.25; const GAP = 0.32;
  const rodX = (r, s) => { const count = 2 ** r; return (s - (count - 1) / 2) * (ROD + GAP) * (r === 3 ? 0.62 : 1); };
  const rodLen = (r) => ROD * (r === 3 ? 0.62 : 1);
  function split(g) {
    const f = fresh(); let at = APP; let L0 = LET;
    for (let r = 0; r <= g; r += 1) for (let s = 0; s < 2 ** r; s += 1) {
      const x = rodX(r, s); const w = rodLen(r); const y = GEN_Y(r);
      [...STRAND].forEach((b, i) => { const xi = x - w / 2 + (w * (i + 0.5)) / STRAND.length; for (let j = 0; j < 6; j += 1) put(f, at + j, [xi + (grain(at + j, 81) - 0.5) * 0.05, y + (grain(at + j, 82) - 0.5) * 0.08, 0], tone(b), 1.0, 'glass'); at += 6; });
      if (r > 0) L0 = segment(f, L0, 40, [rodX(r - 1, Math.floor(s / 2)), GEN_Y(r - 1) - 0.12, 0], [x, y + 0.12, 0], TONE.thread, 0.5, 'thread', 0.02);
    }
    markBody(f, APP, at - APP, 3);
    return f;
  }

  // ---- the Central Dogmap: two ladders side by side ---------------------------------------------------------------
  const DOG_X = [-1.9, 1.9]; const DOG_Y = [1.4, 0.1, -1.2];
  function dogmap() {
    const f = fresh(); let at = APP;
    for (const x of DOG_X) for (let k = 0; k + 1 < DOG_Y.length; k += 1) at = segment(f, at, 300, [x, DOG_Y[k] - 0.2, 0], [x, DOG_Y[k + 1] + 0.2, 0], TONE.thread, 0.8, 'thread', 0.04);
    for (let k = 0; k < DOG_Y.length; k += 1) at = segment(f, at, 200, [DOG_X[0] + 0.25, DOG_Y[k], 0], [DOG_X[1] - 0.25, DOG_Y[k], 0], TONE.thread, 0.35, 'thread', 0.02);
    markBody(f, APP, at - APP, 2);
    let k0 = 0;
    for (const [side, x] of DOG_X.entries()) DOG_Y.forEach((y) => { bead(f, k0, [x, y, 0], 0.2, side ? TONE.light : TONE.gold, 1.2, 'light', 0); k0 += 1; });
    return f;
  }

  // ---- the mirror ------------------------------------------------------------------------------------------------
  const MIRROR = [0, 0.3, -0.7]; const MIRROR_S = [4.6, 2.6, 0.1]; const MX = (i) => TX(i, 4, 0.95); const MS = 'ACGA';
  function mirror() {
    const f = fresh();
    box(f, APP, 2200, MIRROR, MIRROR_S, TONE.glass, 0.3, 'glass'); markBody(f, APP, 2200, 3);
    [...MS].forEach((b, i) => bead(f, i, [MX(i), 0.3, 0.5], 0.26, tone(b), 1.15, 'glass', 3));
    [...MS].map((b) => PAIR[b]).forEach((b, i) => bead(f, 4 + i, [MX(i), 0.3, 2 * MIRROR[2] - 0.5], 0.26, tone(b), 1.0, 'glass', 3));
    return f;
  }

  // ---- the hold: the strand ACGT, and what the learner's enzyme has written above it ------------------------------
  const holdRun = (enzyme) => (enzyme.length ? run(enzyme, HOLD_STRAND) : { bound: false, strands: [HOLD_STRAND], trace: [] });
  const HX4 = (i) => TX(i, 4, 0.9);
  function holdForm(enzyme) {
    const f = fresh(); const r = holdRun(enzyme); const up = r.trace.at(-1)?.rows[1] ?? [null, null, null, null];
    [...HOLD_STRAND].forEach((b, i) => bead(f, i, [HX4(i), -0.6, 0], 0.26, tone(b), 1.15, 'glass', 3));
    up.slice(0, 4).forEach((b, i) => bead(f, 4 + i, b ? [HX4(i), 0.7, 0] : [HX4(i), 0.7, -2], 0.26, b ? tone(b) : TONE.ash, b ? 1.15 : 0, 'glass', b ? 3 : 0));
    enzyme.forEach((_, k) => { const p = fold(enzyme).path[k]; bead(f, 10 + k, [-2.6 + p[0] * 0.45, 1.9 + p[1] * 0.45, 0], 0.12, TONE.gold, 1.1, 'gold', 3); });
    return f;
  }

  // ---- any enzyme on any short strand, step by step (the deep dive's commands at work) -----------------------------
  /** A run shown as columns: the working strand below, the partner above, cuts as upright lines, the gear on its unit. */
  const CX = (i, cols) => (i - (cols - 1) / 2) * 0.62; const W_Y = -0.5; const P_Y = 0.65; const G_Y = 1.7;
  const traceOf = (enzyme, strand) => run(enzyme, strand).trace;
  function trunForm(enzyme, strand, k) {
    const f = fresh(); const tr = traceOf(enzyme, strand); const st = tr[Math.min(k, tr.length - 1)]; const cols = st.rows[0].length;
    st.rows[0].forEach((b, i) => bead(f, i, b ? [CX(i, cols), W_Y, 0] : [CX(i, cols), W_Y, -3], 0.22, b ? tone(b) : TONE.ash, b ? 1.15 : 0, 'glass', b ? 3 : 0));
    st.rows[1].forEach((b, i) => bead(f, 20 + i, b ? [CX(i, cols), P_Y, 0] : [CX(i, cols), P_Y, -3], 0.22, b ? tone(b) : TONE.ash, b ? 1.15 : 0, 'glass', b ? 3 : 0));
    let at = APP; const g = [CX(st.at, cols), G_Y, 0];
    for (let j = 0; j < 700; j += 1) { const a = ((j + grain(at + j, 71)) / 700) * Math.PI * 2; const tooth = Math.max(0, Math.cos(12 * a)) ** 0.35; const r = GEAR_R - 0.06 + 0.12 * tooth; put(f, at + j, [g[0] + r * Math.cos(a), g[1] + r * Math.sin(a), 0], TONE.brass, 1.0, 'brass'); }
    markBody(f, at, 700, 2); at += 700;
    at = segment(f, at, 500, [CX(0, cols) - 0.4, W_Y - 0.3, -0.1], [CX(cols - 1, cols) + 0.4, W_Y - 0.3, -0.1], TONE.thread, 0.8, 'thread', 0.03); markBody(f, at - 500, 500, 2);
    for (const c of st.cuts) at = segment(f, at, 160, [(CX(c - 1, cols) + CX(c, cols)) / 2, W_Y - 0.5, 0.2], [(CX(c - 1, cols) + CX(c, cols)) / 2, P_Y + 0.5, 0.2], TONE.ember, 1.4, 'ember', 0.03);
    return f;
  }

  function make(key) {
    if (key === 'dust') return fresh();
    if (key === 'seed') return seed();
    if (key === 'helix') return helix();
    if (key === 'rna' || key === 'gene' || key === 'fold') return rna(key);
    if (key === 'part') return partForm();
    if (key === 'dogmap') return dogmap();
    if (key === 'mirror') return mirror();
    let m = /^press:([01])$/.exec(key); if (m) return pressForm(m[1] === '1');
    m = /^typo:(strand|fold)$/.exec(key); if (m) return typo(m[1]);
    m = /^run:(\d+)$/.exec(key); if (m) return runForm(+m[1]);
    m = /^split:([0-3])$/.exec(key); if (m) return split(+m[1]);
    m = /^trun:([a-z,]+)\|([ACGT]+)\|(\d+)$/.exec(key); if (m) return trunForm(m[1].split(','), m[2], +m[3]);
    m = /^hold:(.*)$/.exec(key); if (m) return holdForm(m[1] ? m[1].split(',') : []);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    ROOTS, SHOOT, BRANCHES, PODS, PRESS, SHEET, SHEET_S, HX, helixPaths, helixPoint, GX, codonX, DNA_Y, RNA_Y, PROT_Y, aminoAt, clampAt, translation: tr,
    CX, W_Y, P_Y, G_Y, traceOf, TX, LOW_Y, UP_Y, GEAR_Y, GEAR_R, gearAt, foldAt, PART_UP_Y, GEN_Y, rodX, rodLen, DOG_X, DOG_Y, MIRROR, MIRROR_S, MX, MS, HX4, holdRun,
  };
}
