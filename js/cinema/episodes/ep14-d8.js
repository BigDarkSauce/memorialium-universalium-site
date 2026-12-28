/**
 * Episode 14, deep dive 8: "Levels, the Dogmap and the first candle" (plan s5.dv12; chapter XVI, sections R, S, V and W;
 * docs/rebuild/geb-study/phase3/ch16.md). It branches from the Dogmap scene:
 *   lenses       a brass tube of lenses over a strand: bases, codons and amino acids, the folded chain, then fog; each
 *                level has its own decoder (decoded for 20 strands); the cat joke as the only "shortcut".
 *   plate        the Central Dogmap as a two-column plate of pegs; our Gödel Code sends all 64 codons onto the twenty
 *                austere TNT symbols (every symbol gets a codon); the last peg, Gödel's theorem, fills with a strand whose
 *                proteins destroy it.
 *   sluices      a river of mills: repression, inhibition and induction as an operon model, all 16 states computed; the
 *                same seed stone grows different buildings (differentiation).
 *   loudness     two radios: one turned down whenever it is too loud (the knob's trail computed; it is the same for any words
 *                of that loudness: mention), one whose broadcast names the parts of another radio, built as named (use).
 *   radio        the differentiating self-rep
 *                whose cells sum 1 − 1/3 + 1/5 − … toward π/4 (500 cells to stay within 0.0005); the roles of DNA,
 *                proteins, ribosomes and tRNA.
 *   firstcandle  a table of candles each lit from another, and one unlit at the head: in the graph of code, tRNA,
 *                synthetase and ribosome every node has a prerequisite, so there is no start node.
 */
import { genetic } from '../../core/geb/index.js';
import { godelCode, AUSTERE, operon, leibniz, firstWithin, cycleIn, knobTrail, buildFrom } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, beads, rowX, fadeIn, retimed, retimeShots, between, spaced } from './ep14-parts.js';
import { bounds, rod, under, stood, strut, phonedPlay, gapX, foot, bracket, endPost } from './ep14-stand-e.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a thread arcs between two nodes';
const SMOOTH_WIRE = 'a wire sags between its posts';

export const ANCHORS = Object.freeze({
  domain: 'Lenses, rivers and candles',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lens', shares: 'each one brings a different scale into focus' }),
    Object.freeze({ noun: 'ladder', shares: 'two rails paired rung by rung' }),
    Object.freeze({ noun: 'gate', shares: 'lowered into its slot it stops the flow downstream' }),
    Object.freeze({ noun: 'candle', shares: 'each one lit from another before it' }),
    Object.freeze({ noun: 'telephone', shares: 'carries a voice loud or soft, whatever its words' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const CODING = 'ATGGCTAAATGGCTGGAA';
const STRANDS20 = Array.from({ length: 20 }, (_, k) => { let x = 41 + k * 613; let s = 'ATG'; for (let i = 0; i < 15; i += 1) { x = (x * 1103515245 + 12345) % 2147483648; s += 'ACGT'[(x >>> 16) % 4]; } return s; });
const levelsOf = (dna) => { const m = genetic.mrnaOf(dna); const t = genetic.translate(m); return { mrna: m, codons: t.codons, aminos: t.aminos }; };
const L = levelsOf(CODING);
const GC = godelCode();
const PER_SYMBOL = Object.fromEntries(AUSTERE.map((s) => [s, Object.entries(GC).filter(([, v]) => v === s).map(([c]) => c)]));
const STATES = Array.from({ length: 16 }, (_, m) => ({ inducer: !!(m & 1), repressor: !!(m & 2), product: !!(m & 4), inhibitor: !!(m & 8) }));
const N500 = firstWithin(0.0005);
const SUMS = Array.from({ length: 24 }, (_, k) => leibniz(k + 1));
export const ROLES = Object.freeze({
  DNA: ['program', 'data', 'language (holds the tRNA templates)'],
  protein: ['processor', 'data', 'interpreter'],
  ribosome: ['interpreter', 'processor'],
  tRNA: ['language', 'interpreter'],
});
const ROLE_NAMES = ['language', 'program', 'data', 'interpreter', 'processor'];
export const ORIGIN = Object.freeze({
  'genetic code': ['tRNA', 'synthetase'],
  tRNA: ['RNA polymerase'],
  synthetase: ['ribosome', 'genetic code'],
  'RNA polymerase': ['ribosome', 'genetic code'],
  ribosome: ['ribosomal proteins', 'rRNA'],
  'ribosomal proteins': ['ribosome', 'genetic code'],
  rRNA: ['RNA polymerase'],
});
const STARTS = Object.keys(ORIGIN).filter((v) => !ORIGIN[v].length);
/** The two radios: a level and a broadcast. The knob's trail depends on the level alone; what is built, on the words. */
const LEVEL = 0.8; const TRAIL = knobTrail(LEVEL);
const BROADCAST = 'coil, crystal, wire, earphone';
const PARTS = buildFrom(BROADCAST);
const MESSAGES = Array.from({ length: 20 }, (_, k) => ['coil, crystal, wire, earphone', 'valve, coil, wire', 'crystal, wire', 'coil, valve, horn, wire'][k % 4] + (k >= 4 ? `, dial ${k}` : ''));

// ---- scene 1: lenses ------------------------------------------------------------------------------------------------------
const SX = rowX(CODING.length, 7.4);
const LEVEL_Y = [-0.8, 0.3, 1.4, 2.5];
const lensSet = stood({
  layout: (local) => [
    ...beads('dna', [...CODING], SX, -1.9, { radius: 0.15 }),
    { id: 'tube', kind: 'bar', material: 'brass', channel: 2, a: [-4.4, -1.5, -0.4], b: [-4.4, 2.9, -0.4], thick: 0.32, g: 200 },
    ...LEVEL_Y.map((y, k) => ({ id: `lens${k}`, kind: 'lens', material: 'glass', channel: 1, pos: [-4.4, y, 0.1], radius: 0.42, thick: 0.12, g: 120 })),
    ...plate('l1', L.mrna.match(/.../g).join(' '), [0.6, LEVEL_Y[0], 0], { height: 0.24, pad: 0.12 }),
    ...plate('l2', L.aminos.join(' '), [0.6, LEVEL_Y[1], 0], { height: 0.24, pad: 0.12, alpha: fadeIn(local, 6.0, 6.8) }),
    { id: 'fold', kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, g: 120, alpha: fadeIn(local, 11.0, 11.8), points: Array.from({ length: L.aminos.length }, (_, k) => { const t = (k / L.aminos.length) * Math.PI * 2; return [0.6 + 0.5 * Math.sin(t) + 0.25 * Math.sin(2 * t), LEVEL_Y[2] + 0.35 * Math.cos(t), 0.3 * Math.sin(3 * t)]; }) },
    { id: 'fog', kind: 'cloud', material: 'smoke', body: false, g: 700, points: (j, count) => [0.6 + ((j * 0.618) % 1 - 0.5) * 6, LEVEL_Y[3] + ((j * 0.414) % 1 - 0.5) * 0.7, ((j * 0.27) % 1 - 0.5)] },
    ...plate('cat', 'CATCATCATCAT', [0.6, LEVEL_Y[3], 0.3], { height: 0.3, pad: 0.14, slab: 'stone', alpha: fadeIn(local, 22.0, 22.6) * (1 - fadeIn(local, 25.6, 26.2)) }),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'd1', text: 'transcription', at: [-2.8, LEVEL_Y[0], 0.3], tone: 'light', alpha: end(2.0) },
      { id: 'd2', text: 'translation', at: [-2.8, LEVEL_Y[1], 0.3], tone: 'light', alpha: end(6.4) },
      { id: 'd3', text: 'gene expression', at: [-2.8, LEVEL_Y[2], 0.3], tone: 'light', alpha: end(11.4) },
      { id: 'd4', text: 'level N: traits', at: [-2.8, LEVEL_Y[3], 0.3], tone: 'dim', alpha: end(16.0) },
      { id: 'n20', text: 'three levels decoded for 20 strands, each by its own decoder', at: [0.6, -1.38, 0.3], tone: 'gold', alpha: live(12.0, 21.6) },
      { id: 'q', text: 'Quine sentence: one half used, one mentioned · DNA copying: both strands are templates', at: [0.6, -2.5, 0.3], tone: 'light', alpha: live(16.4, 21.6) },
      { id: 'cat', text: 'the only shortcut: a pun, cat read straight off its genes', at: [0.6, 3.1, 0.3], tone: 'ember', alpha: live(22.0, 26.4) },
    ];
  },
}, (ps) => {
  // the tube on a post; each plate on two rods (the lowest between the beads of the strand), the folded chain on a stem, the
  // cat plate on a bracket standing on the amino-acid plate
  const by = new Map(ps.map((p) => [p.id, p])); const l1 = by.get('l1-plate'); const l2 = by.get('l2-plate'); const cat = by.get('cat-plate');
  const b1 = bounds(l1); const b2 = bounds(l2); const w = Math.min(b1.hi[0] - b1.lo[0], b2.hi[0] - b2.lo[0]) * 0.34;
  const xs = [-1, 1].map((s) => gapX(0.6 + s * w, SX, CODING.length));
  return [...ps,
    endPost('lenses-tube-post', by.get('tube'), { thick: 0.03 }),
    ...xs.map((x, k) => rod(`lenses-l1-leg${k}`, [x, b1.lo[1] + 0.004, 0], l1)),
    ...xs.map((x, k) => rod(`lenses-l2-leg${k}`, [x, b2.lo[1] + 0.004, 0], l2, { floorY: b1.hi[1] })),
    foot('lenses-fold', by.get('fold'), { floorY: b2.hi[1] }),
    ...[-1, 1].flatMap((s, k) => bracket(`lenses-cat${k}`, cat, 0.6 + s * 0.98, b2.hi[1], 0)),
  ];
});

// ---- scene 2: the Dogmap plate -------------------------------------------------------------------------------------------
const ROWS = Object.freeze([
  ['strands of DNA', 'strings of TNT'],
  ['proteins', 'statements of meta-TNT'],
  ['proteins on proteins', 'statements on statements'],
  ['translation', 'arithmetization'],
  ['the Genetic Code', 'the Gödel Code'],
  ['Crick', 'Gödel'],
  ['a strand that kills its cell', "Gödel's theorem"],
]);
const plateSet = stood({
  layout: (local) => [
    { id: 'board', kind: 'slab', material: 'brass', channel: 1, pos: [0, 0.8, -0.25], size: [8.8, 4.6, 0.2], g: 400, to: 1 },
    ...ROWS.flatMap(([l, r], k) => {
      const y = 2.65 - k * 0.62; const last = k === ROWS.length - 1; const fill = last ? fadeIn(local, 12.0, 13.0) : 1;
      return [
        ...plate(`L${k}`, l, [-2.3, y, 0], { height: 0.2, pad: 0.1, to: 1, alpha: fill }),
        ...plate(`R${k}`, r, [2.3, y, 0], { height: 0.2, pad: 0.1, to: 1, slab: 'stone' }),
        { id: `peg${k}`, kind: 'bar', material: 'gold', channel: 3, a: [-0.5, y, -0.11], b: [0.5, y, -0.11], thick: 0.04, g: 30, to: 1, alpha: last ? fill : 1 },
      ];
    }),
    ...AUSTERE.flatMap((s, k) => plate(`g${k}`, `${s} ${PER_SYMBOL[s].length}`, [-4.0 + (k % 10) * 0.88, 1.2 - Math.floor(k / 10) * 0.8, 0], { height: 0.28, pad: 0.1, from: 1 })),
    ...plate('stop', `punctuation ${Object.values(GC).filter((v) => v === 'punctuation').length}`, [0, -0.6, 0], { height: 0.26, pad: 0.12, slab: 'stone', from: 1 }),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'q', text: 'what does Gödel\'s theorem map onto?', at: [0, -1.75, 0.3], tone: 'ember', size: 'md', alpha: live(6.4, 12.4) },
      { id: 'kin', text: 'the columns drift apart: kinship, not identity', at: [0, 3.05, 0.3], tone: 'dim', alpha: live(14.0, 18.6) },
      { id: 'gc', text: 'our Gödel Code: 64 codons onto the 20 austere symbols (number of codons each)', at: [0, 2.3, 0.3], tone: 'gold', size: 'md', alpha: end(19.6) },
      { id: 'pair', text: 'digits 1, 2, 3, 6 paired with A, C, G, U (our pairing: the book\'s table is a figure)', at: [0, -1.5, 0.3], tone: 'light', alpha: end(22.6) },
      { id: 'all', text: `every symbol has a codon: ${AUSTERE.every((s) => PER_SYMBOL[s].length) ? 'yes' : 'no'}`, at: [0, -2.0, 0.3], tone: 'gold', alpha: end(24.6) },
    ];
  },
}, (ps) => {
  // the board on two legs behind it; the code's plates in columns, each on a rod to the plate below, the floor or the
  // punctuation plate; that plate on two legs
  const by = new Map(ps.map((p) => [p.id, p])); const stop = bounds(by.get('stop-plate'));
  const cols = AUSTERE.map((s, k) => by.get(`g${k}-plate`));
  return [...ps,
    ...under('plate-board', by.get('board'), { back: true }),
    ...cols.map((p, k) => {
      const b = bounds(p); const x = b.c[0]; const below = cols[k + 10];
      const to = below ? bounds(below).hi[1] : (x > stop.lo[0] && x < stop.hi[0] ? stop.hi[1] : undefined);
      return rod(`plate-g${k}-post`, [x, b.lo[1] + 0.004, 0], p, to === undefined ? {} : { floorY: to });
    }),
    ...under('plate-stop', by.get('stop-plate')),
  ];
});

// ---- scene 3: sluices -------------------------------------------------------------------------------------------------------
const stateAt = (local) => (local < 6 ? { inducer: false, repressor: false, product: false, inhibitor: false } : local < 12 ? { inducer: false, repressor: true, product: true, inhibitor: false } : local < 18 ? { inducer: false, repressor: false, product: false, inhibitor: true } : { inducer: true, repressor: true, product: true, inhibitor: false });
const sluiceSet = stood({
  layout: (local) => {
    const st = stateAt(local); const o = operon(st);
    const gateY = o.bound ? -0.6 : 0.9; const turn = o.made ? local * 1.6 : 0;
    return [
      { id: 'river', kind: 'water', material: 'water', channel: 1, pos: [0, -1.1, 0], radius: 5.0, ripples: o.made ? 3 : 1, g: 400, to: 1 },
      { id: 'slotL', kind: 'bar', material: 'stone', channel: 2, a: [-2.65, -1.1, 0.4], b: [-2.65, 1.6, 0.4], thick: 0.1, g: 60, to: 1 },
      { id: 'slotR', kind: 'bar', material: 'stone', channel: 2, a: [-1.55, -1.1, 0.4], b: [-1.55, 1.6, 0.4], thick: 0.1, g: 60, to: 1 },
      { id: 'gate', kind: 'slab', material: 'stone', channel: 2, pos: [-2.1, gateY, 0.4], size: [0.9, 1.0, 0.15], g: 160, to: 1 },
      ...[0, 1, 2].map((k) => ({ id: `mill${k}`, kind: 'gear', material: 'rust', channel: 2, pos: [0.2 + k * 1.6, -0.3, 0.4], radius: 0.55, teeth: 8, angle: k === 0 && st.inhibitor ? 0 : turn, thick: 0.14, g: 140, to: 1 })),
      { id: 'stick', kind: 'bar', material: 'root', channel: 3, a: [-0.3, -0.9, 0.56], b: [0.7, 0.3, 0.56], thick: 0.05, g: 40, to: 1, alpha: st.inhibitor ? 1 : 0 },
      { id: 'float', kind: 'spheres', material: 'glass', channel: 3, radius: 0.2, g: 40, to: 1, points: [[-2.1, gateY + 0.75, 0.4]], alpha: st.product && st.repressor ? 1 : 0 },
      { id: 'hook', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, g: 40, to: 1, points: [[-2.1, 1.9, 0.4]], alpha: st.inducer ? 1 : 0 },
      // the same seed stone grows different buildings
      { id: 'seed', kind: 'spheres', material: 'stone', channel: 3, radius: 0.3, g: 80, from: 1, points: [[0, -1.3, 0]] },
      ...[[-3.0, 1.0, 1.6], [0, 0.6, 3.0], [3.0, 1.4, 0.8]].map(([x, w, h], k) => ({ id: `bld${k}`, kind: 'slab', material: k === 1 ? 'chalk' : 'stone', channel: 2, pos: [x, -1.1 + h / 2, -0.4], size: [w, h, 0.8], g: 160, from: 1 })),
    ];
  },
  labels: (local, end) => {
    const st = stateAt(local); const o = operon(st); const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const on = (b) => (b ? 'yes' : 'no');
    const madeCount = STATES.filter((s) => operon(s).made).length;
    return [
      { id: 'st', text: `inducer ${on(st.inducer)} · repressor ${on(st.repressor)} · end product ${on(st.product)} · inhibitor ${on(st.inhibitor)} → made: ${on(o.made)}`, at: [0, 2.45, 0.3], tone: o.made ? 'gold' : 'ember', size: 'md', alpha: live(0.8, 22.6) },
      { id: 'n', text: `all 16 states computed: the product is made in ${madeCount}`, at: [0, 2.0, 0.3], tone: 'light', alpha: live(18.6, 22.6) },
      { id: 'mdl', text: 'our model: repressor with its corepressor (trp style) and an inducer (lac style)', at: [0, -2.1, 0.3], tone: 'dim', alpha: live(3.0, 22.6) },
      { id: 'diff', text: 'same genome, different genes repressed: kidney, marrow, brain', at: [0, 2.45, 0.3], tone: 'light', size: 'md', alpha: end(23.6) },
      { id: 'brk', text: 'a gate measures quantity only: it says nothing of how a kidney gets its shape', at: [0, -2.1, 0.3], tone: 'dim', alpha: end(27.0) },
    ];
  },
}, (ps) => {
  // the gate's slots on rods under the water, each mill on an axle post behind it, the inducer resting on the raised gate,
  // the seed and the buildings on rods to the floor
  const by = new Map(ps.map((p) => [p.id, p])); const gate = by.get('gate');
  return [...ps,
    ...['slotL', 'slotR'].map((id) => endPost(`sluices-${id}-post`, by.get(id))),
    ...[0, 1, 2].map((k) => { const p = by.get(`mill${k}`); return rod(`sluices-mill${k}-post`, [p.pos[0], p.pos[1], p.pos[2] - 0.07 - 0.024], p); }),
    rod('sluices-hook-stem', [-2.1, 1.9 - 0.15, 0.4], by.get('hook'), { floorY: gate.pos[1] + gate.size[1] / 2 }),
    foot('sluices-seed', by.get('seed')),
    ...[0, 1, 2].flatMap((k) => under(`sluices-bld${k}`, by.get(`bld${k}`))),
  ];
});

// ---- scene 4: the series and the roles ----------------------------------------------------------------------------------
const PIY = (v) => -1.0 + (v - 0.6) * 6.5; const PX = (k) => -4.2 + k * 0.36;
const radioSet = stood({
  layout: (local) => [
    { id: 'line', kind: 'bar', material: 'gold', channel: 3, a: [PX(0) - 0.2, PIY(Math.PI / 4), -0.1], b: [PX(SUMS.length - 1) + 0.3, PIY(Math.PI / 4), -0.1], thick: 0.025, g: 60, to: 1 },
    ...SUMS.map((s, k) => ({ id: `cd${k}`, kind: 'bar', material: 'wax', channel: 2, a: [PX(k), -2.0, 0], b: [PX(k), PIY(s), 0], thick: 0.07, g: 22, to: 1, alpha: fadeIn(local, 3.0 + k * 0.3, 3.4 + k * 0.3) })),
    { id: 'flames', kind: 'cloud', material: 'fire', body: false, g: 300, to: 1, points: (j) => { const k = j % SUMS.length; return [PX(k) + ((j * 0.37) % 1 - 0.5) * 0.08, PIY(SUMS[k]) + 0.1 + ((j * 0.53) % 1) * 0.18, 0]; } },
    ...ROLE_NAMES.flatMap((r, c) => plate(`h${c}`, r, [-2.4 + c * 1.75, 2.3, 0], { height: 0.2, pad: 0.08, slab: 'stone', from: 1 })),
    ...Object.entries(ROLES).flatMap(([who, roles], r) => [
      ...plate(`w${r}`, who, [-4.4, 1.55 - r * 0.7, 0], { height: 0.22, pad: 0.08, from: 1 }),
      ...ROLE_NAMES.map((rn, c) => ({ id: `cell${r}-${c}`, kind: 'spheres', material: roles.some((x) => x.startsWith(rn)) ? 'gold' : 'glass', channel: 3, radius: roles.some((x) => x.startsWith(rn)) ? 0.16 : 0.07, g: 18, from: 1, points: [[-2.4 + c * 1.75, 1.55 - r * 0.7, 0]] })),
    ]),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'pi', text: `π/4 = ${(Math.PI / 4).toFixed(6)}`, at: [PX(SUMS.length - 1) + 1.0, PIY(Math.PI / 4), 0.2], tone: 'gold', size: 'md', alpha: live(7.0, 17.6) },
      { id: 'sums', text: `cell n adds (−1)^n/(2n+1): ${SUMS.slice(0, 4).map((s) => s.toFixed(4)).join(', ')} …`, at: [0, 2.6, 0.3], tone: 'light', alpha: live(7.4, 17.6) },
      { id: 'n', text: `within 0.0005 of π/4 for good after ${N500} cells`, at: [0, 2.15, 0.3], tone: 'gold', size: 'md', alpha: live(11.6, 17.6) },
      { id: 'cells', text: 'real cells differ by which genes are on, not by a counter', at: [0, -2.4, 0.3], tone: 'dim', alpha: live(13.0, 17.6) },
      { id: 'tbl', text: 'DNA alone is program, data and the definition of its own language', at: [0, -1.6, 0.3], tone: 'gold', alpha: end(19.4) },
      { id: 'alt', text: 'on another reading ribosomes are processors and tRNAs interpreters', at: [0, -2.4, 0.3], tone: 'dim', alpha: end(23.4) },
    ];
  },
}, (ps) => {
  // the gold line on a post at each end, behind the candles; each role's plate on a rod down its column (the cells sit on it
  // like beads on an abacus wire); each name plate on a rod to the one below, the last to the floor
  const by = new Map(ps.map((p) => [p.id, p])); const line = by.get('line'); const names = Object.keys(ROLES).map((w, r) => by.get(`w${r}-plate`));
  return [...ps,
    ...[line.a, line.b].map((a, k) => rod(`radio-line-post${k}`, a, line)),
    ...ROLE_NAMES.map((r, c) => { const p = by.get(`h${c}-plate`); const b = bounds(p); return rod(`radio-h${c}-post`, [b.c[0], b.lo[1] + 0.004, 0], p); }),
    ...names.map((p, r) => { const b = bounds(p); const below = names[r + 1]; return rod(`radio-w${r}-post`, [b.c[0], b.lo[1] + 0.004, 0], p, below ? { floorY: bounds(below).hi[1] } : {}); }),
  ];
});

// ---- scene 5: the first candle -----------------------------------------------------------------------------------------------
const NODES = Object.keys(ORIGIN);
const CX = (k) => -3.4 + k * 1.05;
const candleSet = stood({
  layout: () => [
    { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, 0], size: [9.4, 0.2, 2.0], g: 300 },
    ...NODES.map((v, k) => ({ id: `c${k}`, kind: 'bar', material: 'wax', channel: 2, a: [CX(k), -1.45, 0], b: [CX(k), -0.4, 0], thick: 0.14, g: 60 })),
    { id: 'flames', kind: 'cloud', material: 'fire', body: false, g: 300, points: (j) => { const k = j % NODES.length; return [CX(k) + ((j * 0.37) % 1 - 0.5) * 0.12, -0.25 + ((j * 0.53) % 1) * 0.3, 0]; } },
    { id: 'head', kind: 'bar', material: 'wax', channel: 2, a: [-4.5, -1.45, 0], b: [-4.5, -0.3, 0], thick: 0.16, g: 60 },
    { id: 'doorL', kind: 'bar', material: 'stone', channel: 1, a: [-5.14, -1.55, -1.2], b: [-5.14, 1.6, -1.2], thick: 0.14, g: 80 },
    { id: 'door', kind: 'slab', material: 'iron', channel: 1, pos: [-4.4, 0.05, -1.25], size: [1.2, 3.1, 0.1], g: 200 },
    { id: 'threads', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 3, paths: NODES.flatMap((v, k) => ORIGIN[v].filter((w) => NODES.includes(w)).map((w) => { const j = NODES.indexOf(w); const mid = (CX(k) + CX(j)) / 2; return [[CX(k), -0.4, 0], [mid, 0.4 + 0.25 * Math.abs(k - j), 0.2], [CX(j), -0.4, 0]]; })), thick: 0.015, g: 300 },
  ],
  labels: (local, end) => [
    // two rows a phone can tell apart (0.5 apart); the two longest names of the lower row a little apart sideways
    ...NODES.map((v, k) => ({ id: `n${k}`, text: v, at: [CX(k) + (k === 3 ? -0.3 : k === 5 ? 0.5 : 0), -0.75 - (k % 2) * 0.5, 0.5], tone: 'gold', alpha: end(1.4 + k * 0.3) })),
    { id: 'u', text: 'unlit: the first one', at: [-4.5, 0.15, 0.3], tone: 'dim', alpha: end(4.0) },
    { id: 'none', text: `nodes with no prerequisite: ${STARTS.length} of ${NODES.length} · a cycle: ${(cycleIn(ORIGIN) ?? []).join(' → ')}`, at: [0, 2.8, 0.3], tone: 'ember', size: 'md', alpha: end(8.0) },
    { id: 'open', text: 'what needs what today, not how it began: the origin stays open (RNA world: a later proposal)', at: [0, 1.85, 0.3], tone: 'dim', alpha: end(14.0) },
  ],
}, (ps) => {
  // the table on four legs, the door's stone post on a rod to the floor
  const by = new Map(ps.map((p) => [p.id, p])); const t = by.get('table'); const post = by.get('doorL');
  return [...ps, ...under('firstcandle-tableF', t, { z: 0.8 }), ...under('firstcandle-tableB', t, { z: -0.8 }), endPost('firstcandle-doorL-post', post)];
});

// ---- scene 4: two radios ---------------------------------------------------------------------------------------------------
const STEP = 0.9; const knobAt = (local) => { const u = Math.max(0, (local - 2.6) / STEP); const i = Math.min(TRAIL.length - 1, Math.floor(u)); const j = Math.min(TRAIL.length - 1, i + 1); const w = Math.min(1, u - Math.floor(u)); return TRAIL[i] + (TRAIL[j] - TRAIL[i]) * w; };
const PART_PIECE = {
  coil: (x) => ({ id: 'p-coil', kind: 'tubes', material: 'brass', channel: 2, thick: 0.03, g: 120, paths: [Array.from({ length: 40 }, (_, j) => { const a = j * 0.9; return [x - 0.3 + j * 0.015, -1.45 + 0.2 * Math.sin(a), 0.2 * Math.cos(a)]; })] }),
  crystal: (x) => ({ id: 'p-crystal', kind: 'slab', material: 'glass', channel: 2, pos: [x, -1.45, 0], size: [0.32, 0.42, 0.32], rot: [0.4, 0.6, 0], g: 80 }),
  wire: (x) => ({ id: 'p-wire', kind: 'tubes', smooth: SMOOTH_WIRE, material: 'thread', channel: 2, thick: 0.02, g: 80, paths: [[[x - 0.35, -1.6, 0], [x, -1.25, 0.1], [x + 0.35, -1.6, 0]]] }),
  earphone: (x) => ({ id: 'p-ear', kind: 'disc', material: 'iron', channel: 2, pos: [x, -1.45, 0], radius: 0.24, thick: 0.1, g: 80 }),
};
const loudSet = stood({
  layout: (local) => {
    const v = knobAt(local);
    return [
      { id: 'boxA', kind: 'slab', material: 'brass', channel: 2, pos: [-2.6, 0.2, -0.2], size: [2.0, 1.3, 0.7], g: 300 },
      { id: 'spkA', kind: 'disc', material: 'iron', channel: 3, pos: [-3.05, 0.2, 0.2], radius: 0.42, thick: 0.08, g: 120 },
      { id: 'knobA', kind: 'gear', material: 'brass', channel: 3, pos: [-2.0, 0.45, 0.22], radius: 0.22, teeth: 10, angle: -3 * v, thick: 0.1, g: 80 },
      { id: 'meter', kind: 'bar', material: 'gold', channel: 3, a: [-1.3, -0.45, 0.1], b: [-1.3, -0.45 + 1.3 * v * LEVEL, 0.1], thick: 0.07, g: 40, grains: false },
      { id: 'loopA', kind: 'tubes', material: 'thread', channel: 2, thick: 0.02, g: 160, paths: [Array.from({ length: 20 }, (_, j) => { const a = Math.PI * (j / 19); return [-2.5 - 0.55 * Math.cos(a), 0.95 + 0.8 * Math.sin(a), 0.2]; })] },
      { id: 'boxB', kind: 'slab', material: 'brass', channel: 2, pos: [2.4, 0.2, -0.2], size: [2.0, 1.3, 0.7], g: 300 },
      { id: 'spkB', kind: 'disc', material: 'iron', channel: 3, pos: [1.95, 0.2, 0.2], radius: 0.42, thick: 0.08, g: 120 },
      ...plate('msg', BROADCAST, [2.4, 1.55, 0.1], { height: 0.2, pad: 0.1, slab: 'stone' }),
      ...PARTS.map((p, k) => ({ ...PART_PIECE[p](1.3 + k * 0.75), from: 1 })),
    ];
  },
  labels: (local, end) => [
    { id: 'tl', text: `knob: ${TRAIL.slice(0, 3).map((x) => x.toFixed(2)).join(' → ')} … ${TRAIL.at(-1).toFixed(2)}`, at: [-1.7, -1.0, 0.3], tone: 'gold', alpha: between(local, 3.0, 18) },
    { id: 'same', text: 'the same for any words this loud', at: [-1.7, -1.45, 0.3], tone: 'light', alpha: end(7.6) },
    { id: 'men', text: 'mentioned: level only', at: [-1.9, 2.1, 0.3], tone: 'dim', alpha: end(8.2) },
    { id: 'use', text: `used: ${PARTS.length} named parts, built`, at: [1.9, 2.1, 0.3], tone: 'gold', alpha: end(10.6) },
    { id: 'lvl', text: 'feedback in a cell: a product slowing its own making, a level only', at: [0, -2.35, 0.3], tone: 'light', alpha: between(local, 1.0, 9.8) },
    { id: 'cross', text: 'a loop that crosses levels: the signal is decoded into structure', at: [0, -2.35, 0.3], tone: 'light', alpha: end(12.6) },
  ],
}, (ps) => {
  // each radio on two legs behind it, the meter on a post, the aerial's ends on short feet into the box, the broadcast
  // plate on two rods on its radio, the parts built from the broadcast each on a short rod
  const by = new Map(ps.map((p) => [p.id, p])); const loop = by.get('loopA').paths[0]; const top = 0.2 + 1.3 / 2;
  return [...ps,
    ...under('loudness-boxA', by.get('boxA'), { back: true }), ...under('loudness-boxB', by.get('boxB'), { back: true }),
    rod('loudness-meter-post', by.get('meter').a, by.get('meter')),
    ...[loop[0], loop.at(-1)].map((q, k) => strut(`loudness-loopA-foot${k}`, q, [q[0], top + 0.002, 0.12], by.get('loopA'))),
    ...under('loudness-msg', by.get('msg-plate'), { floorY: top, spread: 0.2 }),
    ...PARTS.map((p) => by.get(PART_PIECE[p](0).id)).filter(Boolean).map((p) => foot(`loudness-${p.id}`, p)),
  ];
});

const LENS_K = [[0, 0], [7.6, 6], [17.4, 16.4], [27, 21.6], [32.4, 22], [40, 30]];
const PLATE_K = [[0, 0], [12.4, 12], [24.4, 14], [26.8, 15.8], [40, 30]];
const SLUICE_K = [[0, 0], [2.8, 6], [10.1, 12], [12.5, 18], [24.6, 23.2], [37.4, 32]];
const RADIO_K = [[0, 0], [7.6, 7.4], [12.6, 11.6], [14.8, 18.2], [42, 30]];
const CANDLE_K = [[0, 0], [16, 24]];
const sluiceExtra = (local) => [
  { id: 'logic', text: 'as logic: expressed = (no repressor) or inducer (in our model, with its corepressor)', at: [0, -1.6, 0.3], tone: 'gold', alpha: between(local, 22.0, 24.6) },
];
const SETS = {
  lenses: retimed(lensSet, LENS_K), plate: retimed(plateSet, PLATE_K), sluices: retimed(sluiceSet, SLUICE_K, sluiceExtra),
  loudness: loudSet, radio: retimed(radioSet, RADIO_K), firstcandle: retimed(candleSet, CANDLE_K),
};
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
const B = (says) => spaced(0.4, 2.45, says);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  lenses: [[0, [-0.37, 1.67, -0.03], 9.6], [6.1, [-0.6, 0.37, -0.02], 8.6]],
  plate: [[0, [0.03, 1.86, 0], 9.4], [6.1, [0.12, 0.57, -0.01], 8], [15.9, [-0.12, 0.57, -0.03], 8.5], [25.7, [0, 1.72, 0.03], 8.5], [28.15, [0.09, 1.93, 0.03], 9.56], [30.6, [-0.05, -0.2, 0], 9.12]],
  sluices: [[0, [-0.04, 1.24, -0.18], 9.6], [3.65, [-0.04, -1.07, 0.2], 9.6], [23.25, [0.02, -0.66, 0.07], 9.6], [25.7, [-0.01, 1.37, -0.19], 9.6], [28.75, [-0.04, -0.02, 0], 9.6]],
  loudness: [[0, [0.04, 1.23, -0.04], 9.4], [3.65, [0.1, -0.1, 0], 8.4]],
  radio: [[0, [-0.05, 1.43, 0], 9.6], [3.65, [-0.05, 0.43, 0], 9.6], [6.7, [-0.05, -0.36, 0], 9.6], [15.9, [0.05, 1.62, -0.05], 9.6], [20.8, [-1.45, 0.5, 0], 7.1], [28.15, [1.13, 0.5, 0], 8.6]],
  firstcandle: [[0, [-0.47, 1.25, -0.07], 9.8], [3.65, [-0.51, -0.14, 0.03], 9.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d8',
  title: 'Levels, the Dogmap and the first candle',
  scenes: [
    {
      id: 'lenses', dur: 40, title: 'Levels of meaning',
      beats: B([
        'To copying enzymes DNA means nothing: they shunt symbols like MIU rules.',
        'They even copy the genes that coded for them, unconcerned.',
        'Lowest level: each strand codes an RNA, read by transcription.',
        'Chunked in threes and read by the genetic decoder: amino acids.',
        'Then proteins pulled out of genes: gene expression, the highest level understood.',
        'Above lie unknown levels, up to nose shape or musical talent.',
        'Each rung has its own decoder and its own unit of sense.',
        'Like the Quine sentence: one information twice, as instruction and template.',
        'One strand codes the copying enzymes, acting as program; one is template.',
        'But in copying both strands serve as templates: the parallel is rough.',
        'DNA copied is mentioned; DNA dictating enzymes is used.',
        'Could traits be read straight off DNA? Simulate every cell and protein.',
        'That pseudo-epigenesis copies growth isomorphically; it is no shortcut.',
        'A shortcut decoder, skipping the process, is an extremely faint hope.',
        'Except the cat: CATCATCAT, phenotype read straight off genotype. A pun.',
        'Which processes can be skimmed is Chapter XVII\'s question.',
      ]),
      camera: [VIEW(0, [0, 0.4, 10.6], [-0.4, 0.4, 0], 9.6), VIEW(40, [0.4, 0.8, 10.2], [-0.4, 0.4, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }], LENS_K),
    },
    {
      id: 'plate', dur: 40, title: 'The Central Dogmap',
      beats: B([
        'Two dogmas side by side: Crick\'s for cells, and logic\'s behind Gödel.',
        'Strands of DNA match strings of TNT; proteins, statements about strings.',
        'Translation pairs with arithmetization: A with T, as in DNA.',
        'Gödel pairs with Crick, G with C: logic gets the purines.',
        'An analogy of two Tangled Hierarchies: some rungs exact, some poetic.',
        'At the top, proteins act on proteins; statements speak of statements.',
        'Loops sealed off from lower levels, like Chapter V\'s heterarchies.',
        'And Gödel\'s theorem? It maps onto a strand that destroys its own cell.',
        'Formal systems, cells, record players: the Contracrostipunctus map, now threefold.',
        'A suicidal virus, Epimenides in molecules, makes no evolutionary sense.',
        'The map proves no identity, but shows a deep kinship.',
        'Now the Gödel Code: pair four digits with four bases, codon for codon.',
        'Each symbol takes every codon of its amino acid: one or several.',
        'Twenty austere symbols for twenty amino acids: why austere TNT existed.',
        'The new table contains Chapter IX\'s old numbering inside it.',
        'With nineteen or twenty-one symbols only the one-to-one match is lost.',
      ]),
      camera: [VIEW(0, [0, 0.6, 10.4], [0, 0.6, 0], 9.4), VIEW(40, [0.4, 0.6, 10.2], [0, 0.6, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 15.8, dur: 2.4, lift: 0.5, stagger: 0.4 }], PLATE_K),
    },
    {
      id: 'sluices', dur: 37.4, title: 'Gates on the river',
      beats: B([
        'Feedback answers the end product\'s amount; feedforward, a precursor\'s.',
        'Repression: a repressor drops onto the operator, and no message is made.',
        'An operator governs the genes after it: its operon, often several genes.',
        'Repress the operon and a whole set of related enzymes is never made.',
        'Inhibition: a molecule clogs the first enzyme\'s active site; the line halts.',
        'To switch on: unclog the enzyme, or lift the repression.',
        'An inducer binds the repressor, which then cannot bind the operator.',
        'The book lets an end product induce; real inducers are mostly substrates.',
        'Repression of repression: a double negation, which nature seems to love.',
        'As logic: expressed exactly when there is no repressor, or an inducer.',
        'Cells with one genome become kidney, marrow and brain cells.',
        'Perhaps different cells repress different segments of the genome.',
        'Morphogenesis is a second problem: local signals building faces and organs.',
        'Homing and hunting instincts show DNA steering whole behaviour.',
        'Both seem to rest on finely tuned feedback and feedforward between cells.',
      ]),
      camera: [VIEW(0, [0, 1.6, 10.2], [0, 0.0, 0], 9.6), VIEW(37.4, [0.4, 1.2, 10.4], [0, 0.2, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 23.2, dur: 2.2, lift: 0.5, stagger: 0.4 }], SLUICE_K),
    },
    {
      id: 'loudness', dur: 18, title: 'Too loud, or a set of plans',
      beats: B([
        'Ordinary feedback is shallow: a product slowing its own making.',
        'It tells the enzymes more or less, never how to build itself.',
        'Like a radio so loud the listener turns it down: mere loudness.',
        'The words could be noise: the signal is mentioned, not used.',
        'A broadcast telling you how to build a radio is read: used.',
        'That loop crosses levels; its symbols matter as symbols.',
        'Put a code between signal and effect, and loops grow strange: Chapter XX.',
      ]),
      camera: [VIEW(0, [0, 0.4, 10.0], [0, 0.0, 0], 9.4), VIEW(18, [0.4, 0.4, 10.0], [0.2, 0.0, 0], 9.4)],
      shots: [{ at: 0.4, dur: 2.2, lift: 0.8, stagger: 0.5 }, { at: 9.8, dur: 1.6, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'radio', dur: 42.4, title: 'Candles that compute',
      beats: B([
        'A chain letter, each sender adding a touch: letters end very different.',
        'Up-mode: a program copies itself next door, its N one higher.',
        'Down-mode: each cell adds (−1)^N over 2N+1 to a running total.',
        `First sums: ${SUMS.slice(0, 5).map((x) => x.toFixed(3)).join(', ')}, circling π/4.`,
        'The error shrinks only like one over 4n: convergence is slow.',
        `Within 0.0005 for good after ${N500} cells; the phenotype is a constant.`,
        'So too DNA: a program, translated into the machine language of proteins.',
        'Also data: a passive molecule that enzymes copy and cut.',
        'And it holds the tRNA templates: the definition of its own language.',
        'Program and data echo ENIUQ; defining its own language has no ENIUQ match.',
        'Boundaries between levels can be drawn; the crossings matter as much.',
        'Proteins run the cell: programs in its machine language, or processors.',
        'Acted on by other proteins, they are data too.',
        'If DNA is the program, enzymes carry it out: interpreters.',
        'Ribosomes interpret, tRNAs define; or ribosomes process and tRNAs interpret.',
        'A cell copies language, program, data, interpreter and processor at once.',
        'AI research mixes these levels too: Lisp treats programs as data.',
      ]),
      camera: [VIEW(0, [0, 0.4, 10.4], [0, 0.2, 0], 9.6), VIEW(42.4, [0.4, 0.6, 10.4], [0, 0.4, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 18.4, dur: 2.2, lift: 0.5, stagger: 0.4 }], RADIO_K),
    },
    {
      id: 'firstcandle', dur: 16, title: 'The first candle',
      beats: B([
        'Each candle was lit from another. Who lit the first?',
        'A bootstrap from simple molecules to cells is almost beyond imagining.',
        'Languages bootstrap too, but from a working computer and a programmer.',
        'The central question: where did ribosomes and tRNAs, the translators, come from?',
        'They are products of translation: the ribosome-protein circle again.',
        'The book ends in wonder: an honest marker of a problem still open.',
      ]),
      camera: [VIEW(0, [0.6, 0.8, 10.0], [-0.4, 0.0, 0], 9.8), VIEW(16, [-0.6, 0.6, 9.6], [-0.6, 0.2, 0], 9.8)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }], CANDLE_K),
    },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('levels of meaning', 'lens', 'glass', 'lenses', 'each level has its own decoder and unit of sense', 'a tube of lenses, each bringing a different scale into focus', 'replication.levels',
    'the upper lenses stay fogged: those levels are unknown, and the shortcut is only a pun'),
  part('the Central Dogmap', 'ladder', 'brass', 'plate', 'DNA pairs with TNT strings, the Genetic Code with the Gödel Code', 'a brass plate of pegs pairing two columns rung by rung', 'replication.godelcode',
    'the columns drift apart: the map shows kinship, not identity'),
  part('regulation', 'gate', 'stone', 'sluices', 'repressors block operators, inhibitors clog enzymes, inducers lift repressors', 'a gate in a slot and a stick in a mill wheel', 'replication.operon',
    'a gate measures quantity only; it explains nothing about the shapes of organs'),
  part('the first cell', 'candle', 'wax', 'firstcandle', 'every part of the translation machinery needs another part first', 'candles each lit from another, and one unlit', 'replication.origin',
    'the graph says what needs what today, not how life began'),
  part('feedback against a level loop', 'telephone', 'brass', 'loudness', 'a product regulating its own rate, against a signal decoded into structure', 'a radio turned down when too loud beside one whose broadcast is a set of plans', 'replication.radio',
    'a listener is no enzyme: in the cell the turning-down is chemistry, and the line between loudness and symbol is not sharp'),
  part('a differentiating self-rep', 'candle', 'wax', 'radio', 'cells with numbers summing a series toward π/4', 'candles whose heights settle toward a gold line', 'replication.series',
    'real cells do not compute a constant; they differ by which genes are switched on'),
]);

export const PROOFS = Object.freeze({
  'replication.levels': P('for 20 strands, transcription, codons and amino acids are each read by their own decoder: the mRNA is the strand with U for T, the codons are its threes from AUG, and each amino acid is its codon\'s', () => {
    let cases = 0;
    for (const s of STRANDS20) {
      cases += 1; const l = levelsOf(s);
      if (l.mrna !== s.replace(/T/g, 'U') || l.codons.some((c, i) => c !== l.mrna.slice(3 * i, 3 * i + 3)) || l.aminos.some((a, i) => genetic.CODE[l.codons[i]] !== a)) return fail(cases, s);
    }
    return { ok: true, cases };
  }),
  'replication.godelcode': P('our Gödel Code sends each of the 64 codons to one austere symbol or to punctuation; all twenty symbols receive at least one codon, and the three stops are the punctuation', () => {
    let cases = 0;
    for (const c of Object.keys(GC)) { cases += 1; if (!(AUSTERE.includes(GC[c]) || (GC[c] === 'punctuation' && genetic.CODE[c] === 'Stop'))) return fail(cases, c); }
    return AUSTERE.length === 20 && AUSTERE.every((s) => PER_SYMBOL[s].length >= 1) ? { ok: true, cases } : fail(cases, 'a symbol without a codon');
  }, { cases: 64, domain: 'the 64 codons' }),
  'replication.operon': P('over all 16 states of inducer, repressor, end product and inhibitor: the genes are silent exactly when the repressor sits with its corepressor and no inducer, and the product is made exactly when they are expressed and nothing clogs the line', () => {
    let cases = 0;
    for (const s of STATES) { cases += 1; const o = operon(s); if (o.bound !== (s.repressor && s.product && !s.inducer) || o.made !== (!o.bound && !s.inhibitor)) return fail(cases, JSON.stringify(s)); }
    return { ok: true, cases };
  }, { cases: 16, domain: 'every combination of inducer, repressor, end product and inhibitor' }),
  'replication.origin': P('in the dependency graph of code, tRNA, synthetase, polymerase and ribosome, every node has a prerequisite and a cycle exists, so no node can come first', () => {
    let cases = 0;
    for (const v of NODES) { cases += 1; if (!ORIGIN[v].length) return fail(cases, v); }
    return cycleIn(ORIGIN) ? { ok: true, cases } : fail(cases, 'no cycle');
  }, { cases: 7, domain: 'the seven nodes of the graph' }),
  'replication.radio': P('for twenty broadcasts at the same loudness the knob follows one trail, whatever the words, and settles near comfort over loudness; while what is built follows the words, so the twenty builds are not all the same', () => {
    let cases = 0; const ref = knobTrail(LEVEL).join();
    for (const m of MESSAGES) { cases += 1; if (knobTrail(LEVEL).join() !== ref || buildFrom(m).join(', ') !== m.split(/,\s*/).join(', ')) return fail(cases, m); }
    cases += 1; if (new Set(MESSAGES.map((m) => buildFrom(m).join())).size < 2 || Math.abs(TRAIL.at(-1) - 0.35 / LEVEL) > 0.01) return fail(cases, 'builds or settling');
    return { ok: true, cases };
  }),
  'replication.series': P('the partial sums of 1 − 1/3 + 1/5 − … alternate around π/4 with shrinking error for the first 500 cells, and stay within 0.0005 from cell 500 on', () => {
    let cases = 0; let prev = Infinity;
    for (let n = 1; n <= 500; n += 1) { cases += 1; const e = leibniz(n) - Math.PI / 4; if ((n % 2 ? e <= 0 : e >= 0) || Math.abs(e) >= prev) return fail(cases, `n ${n}`); prev = Math.abs(e); }
    return N500 === 500 ? { ok: true, cases } : fail(cases, `first ${N500}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Central dogma of molecular biology, Operon, Leibniz formula for π and Abiogenesis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Central_dogma_of_molecular_biology',
  note: 'A deep dive of episode 14. Captions are original; levels, the Gödel Code (our own assignment), the operon model, the series and the dependency graph are computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
