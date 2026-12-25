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
 *   radio        feedback that only turns the volume down against a signal read as symbols; the differentiating self-rep
 *                whose cells sum 1 − 1/3 + 1/5 − … toward π/4 (500 cells to stay within 0.0005); the roles of DNA,
 *                proteins, ribosomes and tRNA.
 *   firstcandle  a table of candles each lit from another, and one unlit at the head: in the graph of code, tRNA,
 *                synthetase and ribosome every node has a prerequisite, so there is no start node.
 */
import { genetic } from '../../core/geb/index.js';
import { godelCode, AUSTERE, operon, leibniz, firstWithin, cycleIn } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, beads, rowX, fadeIn } from './ep14-parts.js';

export const ANCHORS = Object.freeze({
  domain: 'Lenses, rivers and candles',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lens', shares: 'each one brings a different scale into focus' }),
    Object.freeze({ noun: 'ladder', shares: 'two rails paired rung by rung' }),
    Object.freeze({ noun: 'gate', shares: 'lowered into its slot it stops the flow downstream' }),
    Object.freeze({ noun: 'candle', shares: 'each one lit from another before it' }),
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

// ---- scene 1: lenses ------------------------------------------------------------------------------------------------------
const SX = rowX(CODING.length, 7.4);
const LEVEL_Y = [-0.8, 0.3, 1.4, 2.5];
const lensSet = {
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
      { id: 'd1', text: 'transcription', at: [-3.4, LEVEL_Y[0], 0.3], tone: 'light', alpha: end(2.0) },
      { id: 'd2', text: 'translation', at: [-3.4, LEVEL_Y[1], 0.3], tone: 'light', alpha: end(6.4) },
      { id: 'd3', text: 'gene expression', at: [-3.4, LEVEL_Y[2], 0.3], tone: 'light', alpha: end(11.4) },
      { id: 'd4', text: 'level N: traits', at: [-3.4, LEVEL_Y[3], 0.3], tone: 'dim', alpha: end(16.0) },
      { id: 'n20', text: 'three levels decoded for 20 strands, each by its own decoder', at: [0.6, -2.5, 0.3], tone: 'gold', alpha: live(12.0, 21.6) },
      { id: 'q', text: 'Quine sentence: one half used, one mentioned · DNA copying: both strands are templates', at: [0.6, -2.5, 0.3], tone: 'light', alpha: live(16.4, 21.6) },
      { id: 'cat', text: 'the only shortcut: a pun, cat read straight off its genes', at: [0.6, 3.1, 0.3], tone: 'ember', alpha: live(22.0, 26.4) },
    ];
  },
};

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
const plateSet = {
  layout: (local) => [
    { id: 'board', kind: 'slab', material: 'brass', channel: 1, pos: [0, 0.8, -0.25], size: [8.8, 4.6, 0.2], g: 400, to: 1 },
    ...ROWS.flatMap(([l, r], k) => {
      const y = 2.65 - k * 0.62; const last = k === ROWS.length - 1; const fill = last ? fadeIn(local, 12.0, 13.0) : 1;
      return [
        ...plate(`L${k}`, l, [-2.3, y, 0], { height: 0.2, pad: 0.1, to: 1, alpha: fill }),
        ...plate(`R${k}`, r, [2.3, y, 0], { height: 0.2, pad: 0.1, to: 1, slab: 'stone' }),
        { id: `peg${k}`, kind: 'bar', material: 'gold', channel: 3, a: [-0.5, y, 0.05], b: [0.5, y, 0.05], thick: 0.04, g: 30, to: 1, alpha: last ? fill : 1 },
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
};

// ---- scene 3: sluices -------------------------------------------------------------------------------------------------------
const stateAt = (local) => (local < 6 ? { inducer: false, repressor: false, product: false, inhibitor: false } : local < 12 ? { inducer: false, repressor: true, product: true, inhibitor: false } : local < 18 ? { inducer: false, repressor: false, product: false, inhibitor: true } : { inducer: true, repressor: true, product: true, inhibitor: false });
const sluiceSet = {
  layout: (local) => {
    const st = stateAt(local); const o = operon(st);
    const gateY = o.bound ? -0.6 : 0.9; const turn = o.made ? local * 1.6 : 0;
    return [
      { id: 'river', kind: 'water', material: 'water', channel: 1, pos: [0, -1.1, 0], radius: 5.0, ripples: o.made ? 3 : 1, g: 400, to: 1 },
      { id: 'slotL', kind: 'bar', material: 'stone', channel: 2, a: [-2.6, -1.1, 0.4], b: [-2.6, 1.6, 0.4], thick: 0.1, g: 60, to: 1 },
      { id: 'slotR', kind: 'bar', material: 'stone', channel: 2, a: [-1.6, -1.1, 0.4], b: [-1.6, 1.6, 0.4], thick: 0.1, g: 60, to: 1 },
      { id: 'gate', kind: 'slab', material: 'stone', channel: 2, pos: [-2.1, gateY, 0.4], size: [0.9, 1.0, 0.15], g: 160, to: 1 },
      ...[0, 1, 2].map((k) => ({ id: `mill${k}`, kind: 'gear', material: 'rust', channel: 2, pos: [0.2 + k * 1.6, -0.3, 0.4], radius: 0.55, teeth: 8, angle: k === 0 && st.inhibitor ? 0 : turn, thick: 0.14, g: 140, to: 1 })),
      { id: 'stick', kind: 'bar', material: 'root', channel: 3, a: [-0.3, -0.9, 0.6], b: [0.7, 0.3, 0.6], thick: 0.05, g: 40, to: 1, alpha: st.inhibitor ? 1 : 0 },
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
};

// ---- scene 4: the series and the roles ----------------------------------------------------------------------------------
const PIY = (v) => -1.0 + (v - 0.6) * 6.5; const PX = (k) => -4.2 + k * 0.36;
const radioSet = {
  layout: (local) => [
    { id: 'line', kind: 'bar', material: 'gold', channel: 3, a: [PX(0) - 0.2, PIY(Math.PI / 4), 0], b: [PX(SUMS.length - 1) + 0.3, PIY(Math.PI / 4), 0], thick: 0.025, g: 60, to: 1 },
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
      { id: 'radio', text: 'feedback is a radio turned down when too loud: the sound means nothing', at: [0, 2.75, 0.3], tone: 'light', alpha: live(0.8, 6.4) },
      { id: 'plans', text: 'a level loop is a broadcast with plans for a radio: the signal is read', at: [0, 2.35, 0.3], tone: 'gold', alpha: live(2.6, 6.4) },
      { id: 'pi', text: `π/4 = ${(Math.PI / 4).toFixed(6)}`, at: [PX(SUMS.length - 1) + 1.0, PIY(Math.PI / 4), 0.2], tone: 'gold', size: 'md', alpha: live(7.0, 17.6) },
      { id: 'sums', text: `cell n adds (−1)^n/(2n+1): ${SUMS.slice(0, 4).map((s) => s.toFixed(4)).join(', ')} …`, at: [0, 2.6, 0.3], tone: 'light', alpha: live(7.4, 17.6) },
      { id: 'n', text: `within 0.0005 of π/4 for good after ${N500} cells`, at: [0, 2.15, 0.3], tone: 'gold', size: 'md', alpha: live(11.6, 17.6) },
      { id: 'cells', text: 'real cells differ by which genes are on, not by a counter', at: [0, -2.4, 0.3], tone: 'dim', alpha: live(13.0, 17.6) },
      { id: 'tbl', text: 'DNA alone is program, data and the definition of its own language', at: [0, -1.6, 0.3], tone: 'gold', alpha: end(19.4) },
      { id: 'alt', text: 'on another reading ribosomes are processors and tRNAs interpreters', at: [0, -2.1, 0.3], tone: 'dim', alpha: end(23.4) },
    ];
  },
};

// ---- scene 5: the first candle -----------------------------------------------------------------------------------------------
const NODES = Object.keys(ORIGIN);
const CX = (k) => -3.4 + k * 1.05;
const candleSet = {
  layout: () => [
    { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, 0], size: [9.4, 0.2, 2.0], g: 300 },
    ...NODES.map((v, k) => ({ id: `c${k}`, kind: 'bar', material: 'wax', channel: 2, a: [CX(k), -1.45, 0], b: [CX(k), -0.4, 0], thick: 0.14, g: 60 })),
    { id: 'flames', kind: 'cloud', material: 'fire', body: false, g: 300, points: (j) => { const k = j % NODES.length; return [CX(k) + ((j * 0.37) % 1 - 0.5) * 0.12, -0.25 + ((j * 0.53) % 1) * 0.3, 0]; } },
    { id: 'head', kind: 'bar', material: 'wax', channel: 2, a: [-4.5, -1.45, 0], b: [-4.5, -0.3, 0], thick: 0.16, g: 60 },
    { id: 'doorL', kind: 'bar', material: 'stone', channel: 1, a: [-5.0, -1.55, -1.2], b: [-5.0, 1.6, -1.2], thick: 0.14, g: 80 },
    { id: 'door', kind: 'slab', material: 'iron', channel: 1, pos: [-4.4, 0.05, -1.25], size: [1.2, 3.1, 0.1], g: 200 },
    { id: 'threads', kind: 'tubes', material: 'thread', channel: 3, paths: NODES.flatMap((v, k) => ORIGIN[v].filter((w) => NODES.includes(w)).map((w) => { const j = NODES.indexOf(w); const mid = (CX(k) + CX(j)) / 2; return [[CX(k), -0.4, 0], [mid, 0.4 + 0.25 * Math.abs(k - j), 0.2], [CX(j), -0.4, 0]]; })), thick: 0.015, g: 300 },
  ],
  labels: (local, end) => [
    ...NODES.map((v, k) => ({ id: `n${k}`, text: v, at: [CX(k), -0.75 - (k % 2) * 0.4, 0.5], tone: 'gold', alpha: end(1.4 + k * 0.3) })),
    { id: 'u', text: 'unlit: the first one', at: [-4.5, 0.15, 0.3], tone: 'dim', alpha: end(4.0) },
    { id: 'none', text: `nodes with no prerequisite: ${STARTS.length} of ${NODES.length} · a cycle: ${(cycleIn(ORIGIN) ?? []).join(' → ')}`, at: [0, 2.3, 0.3], tone: 'ember', size: 'md', alpha: end(8.0) },
    { id: 'open', text: 'what needs what today, not how it began: the origin stays open (RNA world: a later proposal)', at: [0, 1.85, 0.3], tone: 'dim', alpha: end(14.0) },
  ],
};

const SETS = { lenses: lensSet, plate: plateSet, sluices: sluiceSet, radio: radioSet, firstcandle: candleSet };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
export const PLAY = Object.freeze({
  id: 'ep14d8',
  title: 'Levels, the Dogmap and the first candle',
  scenes: [
    {
      id: 'lenses', dur: 30, title: 'Levels of meaning',
      beats: [
        { at: 0.4, say: 'To the copying enzymes DNA is a meaningless template: they shunt symbols.' },
        { at: 5.6, say: 'Read with other lenses, the same strand means more: codons, amino acids.' },
        { at: 10.8, say: 'Then a folded protein, a cluster of proteins, and higher levels unknown.' },
        { at: 16.0, say: 'In copying, both strands serve as templates, unlike the Quine sentence\'s halves.' },
        { at: 21.4, say: 'Could traits be read straight off DNA? Only by simulating the whole growth.' },
        { at: 26.0, say: 'Except the cat: CATCATCAT, a joke.' },
      ],
      camera: [VIEW(0, [0, 0.4, 10.6], [-0.4, 0.4, 0], 9.6), VIEW(30, [0.4, 0.8, 10.2], [-0.4, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'plate', dur: 30, title: 'The Central Dogmap',
      beats: [
        { at: 0.4, say: 'Two dogmas side by side: DNA and its proteins, TNT and its statements.' },
        { at: 5.6, say: 'Translation pairs with arithmetization; the Genetic Code with the Gödel Code.' },
        { at: 11.0, say: 'Gödel\'s theorem maps onto a strand whose proteins destroy its cell.' },
        { at: 16.0, say: 'Number the codons like the genetic code: each TNT symbol gets codons.' },
        { at: 21.6, say: 'Twenty symbols for twenty amino acids: that is why austere TNT existed.' },
      ],
      camera: [VIEW(0, [0, 0.6, 10.4], [0, 0.6, 0], 9.4), VIEW(30, [0.4, 0.6, 10.2], [0, 0.6, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 15.8, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'sluices', dur: 32, title: 'Gates on the river',
      beats: [
        { at: 0.4, say: 'A gene\'s products are made on an assembly line, like mills on a river.' },
        { at: 6.0, say: 'Repression: a repressor drops into the operator\'s slot; no message is made.' },
        { at: 12.0, say: 'Inhibition: a molecule jams the first wheel, and the line stops.' },
        { at: 18.0, say: 'An inducer lifts the repressor off: a double negation, and the mills run.' },
        { at: 23.4, say: 'Cells with one genome differ by which genes they repress.' },
        { at: 28.4, say: 'That is differentiation; the birth of form is a second question.' },
      ],
      camera: [VIEW(0, [0, 1.6, 10.2], [0, 0.0, 0], 9.6), VIEW(32, [0.4, 1.2, 10.4], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 23.2, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'radio', dur: 30, title: 'Candles that compute',
      beats: [
        { at: 0.4, say: 'A product slowing its own making is like turning a loud radio down.' },
        { at: 5.6, say: 'A program copies itself into cells, each with a number one higher.' },
        { at: 10.8, say: 'Switched over, the cells add up a series that creeps toward π/4.' },
        { at: 16.0, say: 'In a cell, DNA, proteins, ribosomes and tRNAs each play several roles.' },
        { at: 21.6, say: 'Language, program, data, interpreter, processor: all copied together.' },
      ],
      camera: [VIEW(0, [0, 0.4, 10.4], [0, 0.2, 0], 9.6), VIEW(30, [0.4, 0.6, 10.4], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 18.4, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'firstcandle', dur: 24, title: 'The first candle',
      beats: [
        { at: 0.4, say: 'Each candle was lit from another. Who lit the first?' },
        { at: 5.6, say: 'The code needs tRNAs and synthetases; they are made by the code.' },
        { at: 11.6, say: 'Every node needs another: the graph has no starting point.' },
        { at: 17.0, say: 'The book ends here with wonder, not an answer. It is still open.' },
      ],
      camera: [VIEW(0, [0.6, 0.8, 10.0], [-0.4, 0.0, 0], 9.8), VIEW(24, [-0.6, 0.6, 9.6], [-0.6, 0.2, 0], 9.8)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }],
    },
  ],
});

export const CAST = Object.freeze([
  part('levels of meaning', 'lens', 'glass', 'lenses', 'each level has its own decoder and unit of sense', 'a tube of lenses, each bringing a different scale into focus', 'replication.levels',
    'the upper lenses stay fogged: those levels are unknown, and the shortcut is only a pun'),
  part('the Central Dogmap', 'ladder', 'brass', 'plate', 'DNA pairs with TNT strings, the Genetic Code with the Gödel Code', 'a brass plate of pegs pairing two columns rung by rung', 'replication.godelcode',
    'the columns drift apart: the map shows kinship, not identity'),
  part('regulation', 'gate', 'stone', 'sluices', 'repressors block operators, inhibitors clog enzymes, inducers lift repressors', 'a gate in a slot and a stick in a mill wheel', 'replication.operon',
    'a gate measures quantity only; it explains nothing about the shapes of organs'),
  part('the first cell', 'candle', 'wax', 'firstcandle', 'every part of the translation machinery needs another part first', 'candles each lit from another, and one unlit', 'replication.origin',
    'the graph says what needs what today, not how life began'),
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
