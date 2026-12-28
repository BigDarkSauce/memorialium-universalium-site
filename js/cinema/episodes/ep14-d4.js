/**
 * Episode 14, deep dive 4: "Ladder, tape and keys" (plan s5.dv10; chapter XVI, sections L, M and O; docs/rebuild/geb-study/
 * phase3/ch16.md). It branches from the genetic-code scene and goes down into the real cell:
 *   rope       the double helix as a twisted rope ladder: every rung a computed pair with its two or three brass clasps
 *              (all 16 ordered pairs checked), 36° a pair and 100 turns per 1000 pairs at the book's ten a turn (about 95 at
 *              the measured 10.5); a nucleotide opened into phosphate, sugar and base (the sugar is deoxyribose: the book's
 *              prose says ribose); what the game keeps (pairing) and drops.
 *   messenger  transcription of the book's template, base by base; the mRNA printed in our copy does not pair (computed,
 *              said); the messenger leaves through a doorway to a music box, and proteins as girders and cogs.
 *   musicbox   the ribosome reads codons three at a time and the chain folds; the 64 codons grouped (61 sense, 3 stops);
 *              300 amino acids need 903 bases; CUAGAU in threes and in twos.
 *   tagkeys    tRNA keys tagged with their amino acids fit codons by anticodon (all 64 checked); one strand read in two
 *              frames gives two proteins; the stops are UAA, UAG, UGA (our copy's CAG is a slip; CAG is Gln); the bottle.
 */
import { genetic } from '../../core/geb/index.js';
import { bondsOf, twist, pairRna, readFrame, degeneracy, overlapping, anticodon, RNA_PAIR, PAIR } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { beads, plate, rowText, tag, rowX, fadeIn, ease, lerp3, tintOf } from './ep14-parts.js';
import { GENE } from './ep14-forms.js';
import { stood, holdBy, rod, pin, under, railUnder, strut, bounds, phonedPlay } from './ep14-stand-c.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CHAIN = 'a chain of links hangs in a curve';

export const ANCHORS = Object.freeze({
  domain: 'Tapes, keys and bottles',
  anchors: Object.freeze([
    Object.freeze({ noun: 'music box', shares: 'a strip of holes read in order becomes a tune' }),
    Object.freeze({ noun: 'punched card', shares: 'holes in fixed groups name what to do next' }),
    Object.freeze({ noun: 'key', shares: 'its cut fits one lock and no other' }),
    Object.freeze({ noun: 'bottle', shares: 'carries a note across water to an unknown reader' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const LADDER = 'ACGATGCATTGC';
const TEMPLATE = 'GGTAAATCAAGTCA';
const PRINTED = 'GGCAUUUAGUCAGU';
const MRNA = pairRna(TEMPLATE);
const DIFFS = [...MRNA].filter((b, i) => b !== PRINTED[i]).length;
const strandsOf = (len, abc = 'ACGT') => { let out = ['']; for (let k = 0; k < len; k += 1) out = out.flatMap((s) => [...abc].map((b) => s + b)); return out; };
/** Twenty further templates: deterministic strands of 12 letters. */
const TEMPLATES = Array.from({ length: 20 }, (_, k) => { let x = 97 + k * 7919; let s = ''; for (let i = 0; i < 12; i += 1) { x = (x * 1103515245 + 12345) % 2147483648; s += 'ACGT'[(x >>> 16) % 4]; } return s; });
const DEG = degeneracy();
const RNA = genetic.mrnaOf(GENE); const TR = genetic.translate(RNA);
const TWO = overlapping(7); const F0 = readFrame(TWO, 0); const F1 = readFrame(TWO, 1);
const MEASURED = 10.5;
const turnsMeasured = Math.round(1000 / MEASURED);

// ---- scene 1: the rope ladder ------------------------------------------------------------------------------------------
const RUNG_X = rowX(LADDER.length, 8.6); const RAD = 0.95;
const railAt = (u, side) => { const th = (u * 36 * Math.PI) / 180 + (side ? Math.PI : 0); return [RUNG_X(0) + u * (RUNG_X(1) - RUNG_X(0)), 0.4 + RAD * Math.cos(th), RAD * Math.sin(th)]; };
const rail = (side) => Array.from({ length: (LADDER.length - 1) * 6 + 1 }, (_, i) => railAt(i / 6, side));
const ropeSet = {
  layout: (local) => {
    const out = [{ id: 'rails', kind: 'tubes', material: 'thread', channel: 1, paths: [rail(0), rail(1)], thick: 0.06, g: 700, to: 1 }];
    [...LADDER].forEach((b, k) => {
      const a = railAt(k, 0); const c = railAt(k, 1); const m = lerp3(a, c, 0.5); const p = PAIR[b];
      // each half-rung ends at the rope's surface, not its middle (the rope is 0.06 thick, the rung 1.9 long)
      const ta = lerp3(a, c, 0.065 / (2 * RAD)); const tc = lerp3(c, a, 0.065 / (2 * RAD));
      out.push({ id: `r${k}a`, kind: 'bar', material: 'glass', channel: 2, tint: tintOf(b), tone: 'glass', a: ta, b: m, thick: 0.08, g: 40, to: 1 });
      out.push({ id: `r${k}b`, kind: 'bar', material: 'glass', channel: 2, tint: tintOf(p), tone: 'glass', a: m, b: tc, thick: 0.08, g: 40, to: 1 });
      const n = bondsOf(b, p); const dir = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      out.push({ id: `cl${k}`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.055, g: 30, to: 1, points: Array.from({ length: n }, (_, j) => [m[0] + dir[0] * (j - (n - 1) / 2) * 0.07, m[1] + dir[1] * (j - (n - 1) / 2) * 0.07, m[2] + dir[2] * (j - (n - 1) / 2) * 0.07]) });
    });
    out.push(rowText('lad', [...LADDER], [0, 1.95, 0.2], { height: 0.32, ink: 'gold', to: 1 }));
    out.push(rowText('ladp', [...LADDER].map((b) => PAIR[b]), [0, -1.2, 0.2], { height: 0.32, ink: 'chalk', to: 1 }));
    // the nucleotide opened: phosphate, sugar ring, base
    const ring = Array.from({ length: 6 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; return [0.1 + 0.55 * Math.cos(a), 0.4 + 0.55 * Math.sin(a), 0]; });
    out.push(
      { id: 'phos', kind: 'spheres', material: 'gold', channel: 3, points: [[-2.6, 0.4, 0]], radius: 0.5, g: 200, from: 1, to: 2 },
      { id: 'link1', kind: 'bar', material: 'brass', channel: 2, a: [-2.1, 0.4, 0], b: [-0.45, 0.4, 0], thick: 0.06, g: 60, from: 1, to: 2 },
      { id: 'sugar', kind: 'tubes', straight: true, material: 'brass', channel: 2, paths: [ring], thick: 0.07, g: 220, from: 1, to: 2 },
      { id: 'link2', kind: 'bar', material: 'brass', channel: 2, a: [0.65, 0.4, 0], b: [1.7, 0.4, 0], thick: 0.06, g: 60, from: 1, to: 2 },
      { id: 'base', kind: 'slab', material: 'glass', tint: tintOf('A'), channel: 2, pos: [2.5, 0.4, 0], size: [1.4, 0.9, 0.3], g: 260, from: 1, to: 2 },
      { id: 'baset', kind: 'text', text: 'A', pos: [2.5, 0.28, 0.32], height: 0.55, font: 'mono', material: 'gold', channel: 3, from: 1, to: 2 },
    );
    // the game's version: two rows of beads, nothing else
    const gx = rowX(LADDER.length, 8.0);
    out.push(...tag([...beads('gl', [...LADDER], gx, -0.2), ...beads('gu', [...LADDER].map((b) => PAIR[b]), gx, 0.75), rowText('glt', [...LADDER], [0, -0.85, 0.1], { height: 0.3 }), rowText('gut', [...LADDER].map((b) => PAIR[b]), [0, 1.4, 0.1], { height: 0.3, ink: 'gold' })], 2, Infinity));
    return out;
  },
  labels: (local, end) => {
    const t = twist(1000); const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'b2', text: 'A·T: two bonds', at: [-3.4, 2.5, 0.3], tone: 'gold', size: 'md', alpha: live(5.8, 11.0) },
      { id: 'b3', text: 'C·G: three bonds', at: [3.4, 2.5, 0.3], tone: 'water', size: 'md', alpha: live(6.4, 11.0) },
      { id: 'tw', text: `${t.degrees}° a pair · 1000 pairs = ${t.turns} turns`, at: [0, 2.55, 0.3], tone: 'light', size: 'md', alpha: live(11.0, 11.9) },
      { id: 'p', text: 'phosphate', at: [-2.6, -0.4, 0.3], tone: 'gold', size: 'md', alpha: live(13.4, 20.8) },
      { id: 's', text: 'deoxyribose: a sugar one oxygen short of ribose', at: [0.1, -0.85, 0.3], tone: 'light', size: 'md', alpha: live(14.4, 20.8) },
      { id: 'bs', text: 'base', at: [2.5, -0.4, 0.3], tone: 'gold', size: 'md', alpha: live(13.8, 20.8) },
      { id: 'err', text: 'the book\'s prose says ribose: DNA\'s sugar is deoxyribose', at: [0, 1.75, 0.3], tone: 'ember', alpha: live(16.0, 20.8) },
      { id: 'meas', text: `measured: about ${MEASURED} pairs a turn, so about ${turnsMeasured} turns`, at: [0, 2.55, 0.3], tone: 'dim', alpha: live(16.6, 20.8) },
      { id: 'keep', text: 'kept: the pairing · dropped: sugar, phosphate, bonds, twist', at: [0, -1.65, 0.3], tone: 'light', size: 'md', alpha: end(21.4) },
      { id: 'brk', text: 'rungs drawn flat here; real bases stack face to face', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(26.0) },
    ];
  },
};

// ---- scene 2: the messenger --------------------------------------------------------------------------------------------
const TX = rowX(TEMPLATE.length, 7.2);
const ARCH = { x: -0.6, w: 1.5, h: 2.6 };
const messengerSet = {
  layout: (local) => {
    const out = [
      ...tag([...beads('tp', [...TEMPLATE], TX, -0.4), rowText('tpt', [...TEMPLATE], [0, -1.05, 0.1], { height: 0.32 })], 0),
      ...[...MRNA].map((bse, i) => ({ id: `rn${i}`, kind: 'spheres', material: 'glass', tone: 'pollen', tint: bse === 'U' ? '#d9c46a' : tintOf(bse), channel: 3, radius: 0.17, g: 26, from: 0, to: 1, points: [[TX(i), 0.55, 0]], alpha: fadeIn(local, 5.4 + i * 0.35, 5.8 + i * 0.35) })),
      { id: 'rnat', kind: 'text', text: MRNA, pos: [0, 1.2, 0.1], height: 0.32, font: 'mono', material: 'gold', channel: 3, from: 0, to: 1, alpha: fadeIn(local, 9.6, 10.4) },
      ...tag([
        ...plate('cmpT', `template  ${TEMPLATE}`, [0, 2.1, 0], { height: 0.3 }),
        ...plate('cmpC', `computed  ${MRNA}`, [0, 1.05, 0], { height: 0.3 }),
        ...plate('cmpP', `printed   ${PRINTED}`, [0, 0.0, 0], { height: 0.3, slab: 'stone' }),
      ], 1),
      // the workshop: the doorway, the messenger passing through, the music box, a girder and a cog
      { id: 'jambL', kind: 'bar', material: 'stone', channel: 1, a: [ARCH.x - ARCH.w / 2, -1.9, -0.3], b: [ARCH.x - ARCH.w / 2, ARCH.h - 1.7 - 0.18, -0.3], thick: 0.16, g: 120, from: 2 },
      { id: 'jambR', kind: 'bar', material: 'stone', channel: 1, a: [ARCH.x + ARCH.w / 2, -1.9, -0.3], b: [ARCH.x + ARCH.w / 2, ARCH.h - 1.7 - 0.18, -0.3], thick: 0.16, g: 120, from: 2 },
      { id: 'lintel', kind: 'bar', material: 'stone', channel: 1, a: [ARCH.x - ARCH.w / 2 - 0.2, ARCH.h - 1.7, -0.3], b: [ARCH.x + ARCH.w / 2 + 0.2, ARCH.h - 1.7, -0.3], thick: 0.18, g: 100, from: 2 },
      { id: 'tape', kind: 'band', material: 'wax', channel: 2, width: 0.32, twist: 0, g: 400, from: 2, path: [[-4.6, -0.2, 0.2], [-2.6, -0.1, 0.1], [ARCH.x, -0.4, -0.2], [1.2, -0.7, 0.2], [2.3, -0.6, 0.3]] },
      { id: 'drum', kind: 'disc', material: 'brass', channel: 2, pos: [2.9, -0.55, 0.3], radius: 0.6, thick: 0.9, rot: [0, Math.PI / 2, 0], g: 300, from: 2 },
      { id: 'pins', kind: 'spheres', material: 'brass', channel: 3, radius: 0.05, g: 80, from: 2, points: Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + local * 0.8; return [2.6 + (i % 4) * 0.2, -0.55 + 0.62 * Math.cos(a), 0.3 + 0.62 * Math.sin(a)]; }) },
      { id: 'drops', kind: 'spheres', material: 'gold', channel: 3, radius: 0.11, g: 80, from: 2, points: [0, 1, 2, 3].map((k) => [3.7 + k * 0.28, -1.1 - 0.12 * Math.sin(local + k), 0.3]) },
      { id: 'girder', kind: 'bar', material: 'iron', channel: 2, a: [1.4, 1.5, -0.4], b: [4.4, 1.5, -0.4], thick: 0.12, g: 120, from: 2 },
      { id: 'cog', kind: 'gear', material: 'iron', channel: 2, pos: [-3.2, 1.4, -0.2], radius: 0.55, teeth: 12, angle: local * 0.6, thick: 0.2, g: 260, from: 2 },
    ];
    return out;
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'tl', text: 'DNA template', at: [-4.4, -0.4, 0.2], tone: 'light', size: 'md', alpha: live(1.0, 10.6) },
      { id: 'rl', text: 'mRNA: U where T would be', at: [-3.8, 1.2, 0.2], tone: 'gold', size: 'md', alpha: live(6.0, 10.6) },
      { id: 'df', text: `printed and computed differ in ${DIFFS} of ${MRNA.length} places: as printed they do not pair`, at: [0, -0.85, 0.2], tone: 'ember', size: 'md', alpha: live(12.0, 19.8) },
      { id: 'tw', text: `20 further templates: every base pairs (${TEMPLATES.length} of 20)`, at: [0, -1.3, 0.2], tone: 'dim', alpha: live(16.4, 19.8) },
      { id: 'nuc', text: 'nucleus', at: [-3.0, -1.4, 0.2], tone: 'light', size: 'md', alpha: end(21.0) },
      { id: 'cyt', text: 'cytoplasm: ribosomes', at: [2.9, 0.35, 0.3], tone: 'light', size: 'md', alpha: end(21.6) },
      { id: 'g', text: 'structural protein', at: [2.9, 1.95, 0], tone: 'gold', alpha: end(25.8) },
      { id: 'c', text: 'enzyme', at: [-3.2, 2.2, 0], tone: 'gold', alpha: end(26.2) },
      { id: 'brk', text: 'a tape does not say who holds the code', at: [0, -2.2, 0.2], tone: 'dim', alpha: end(28.6) },
    ];
  },
};

// ---- scene 3: the music box --------------------------------------------------------------------------------------------
const CODONS = TR.codons; const CX = rowX(CODONS.length, 8.6);
function knotPoint(k, n) { // a trefoil, shrunk, where the chain settles
  const t = (k / n) * Math.PI * 2; return [1.6 + 0.42 * (Math.sin(t) + 2 * Math.sin(2 * t)), 1.25 + 0.42 * (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.6, -0.42 * Math.sin(3 * t)];
}
const musicSet = {
  layout: (local) => {
    const read = Math.max(0, Math.min(TR.aminos.length, Math.floor((local - 3.8) / 0.9)));
    const head = [CX(Math.min(read, CODONS.length - 1)), -1.05, 0.25];
    const chain = TR.aminos.slice(0, Math.max(1, read)).map((_, k) => { const fresh = [CX(Math.min(read, CODONS.length - 1)), -0.25 + 0.0 * k, 0.2]; const settled = knotPoint(k, TR.aminos.length); const age = read - k; return lerp3(fresh, settled, ease(age / 3)); });
    return [
      ...tag(CODONS.flatMap((c, k) => plate(`cd${k}`, c, [CX(k), -0.5, 0], { height: 0.3, pad: 0.12, slab: c === TR.stop ? 'stone' : 'iron' })), 0),
      { id: 'head', kind: 'gear', material: 'brass', channel: 2, pos: head, radius: 0.32, teeth: 12, angle: -local, thick: 0.14, g: 220, from: 0, to: 1 },
      ...(chain.length > 1 ? [{ id: 'links', kind: 'tubes', smooth: SMOOTH_CHAIN, material: 'brass', channel: 3, grains: false, paths: [chain], thick: 0.035, from: 0, to: 1 }] : []),
      { id: 'chain', kind: 'spheres', material: 'gold', channel: 3, radius: 0.15, g: 300, from: 0, to: 1, points: chain },
      ...tag([
        ...[[6, 'six'], [4, 'four'], [3, 'three'], [2, 'two'], [1, 'one']].flatMap(([n, w], r) => plate(`dg${n}`, `${n} codon${n > 1 ? "s" : ""} · ${DEG.sizes[n].join(' ')}`, [0, 2.3 - r * 0.62, 0], { height: 0.22, pad: 0.12 })),
        ...plate('dgs', `stop · ${DEG.groups.Stop.join(' ')}`, [0, 2.3 - 5 * 0.62, 0], { height: 0.22, pad: 0.12, slab: 'stone' }),
      ], 1),
      ...tag([
        ...['CUA', 'GAU'].flatMap((c, k) => plate(`h3${k}`, c, [-1.05 + k * 2.1, 1.3, 0], { height: 0.5, pad: 0.2 })),
        ...['CU', 'AG', 'AU'].flatMap((c, k) => plate(`h2${k}`, c, [-1.4 + k * 1.4, -0.2, 0], { height: 0.5, pad: 0.2, slab: 'stone' })),
      ], 2),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const cnt = Object.entries(DEG.sizes).map(([n, as]) => Number(n) * as.length).reduce((a, b) => a + b, 0);
    return [
      ...(local < 12.6 ? TR.aminos.map((a, k) => ({ id: `am${k}`, text: a, at: [CX(k), 0.25, 0.3], tone: 'gold', lang: 'zxx', alpha: fadeIn(local, 4.4 + k * 0.9, 5.0 + k * 0.9) * (1 - fadeIn(local, 12.0, 12.6)) })) : []),
      { id: 'st', text: 'stop', at: [CX(CODONS.length - 1), -1.25, 0.3], tone: 'ember', size: 'md', alpha: live(10.8, 12.6) },
      { id: 'sum', text: `${cnt} sense codons + ${DEG.groups.Stop.length} stops = 64`, at: [0, 2.95, 0.2], tone: 'light', size: 'md', alpha: live(14.0, 23.8) },
      { id: 'n', text: `300 amino acids × 3 + 3 = ${300 * 3 + 3} bases`, at: [0, -1.4, 0.2], tone: 'gold', size: 'md', alpha: live(21.4, 23.8) },
      { id: 'h3', text: `threes: ${['CUA', 'GAU'].map((c) => genetic.CODE[c]).join(', ')}`, at: [0, 2.2, 0.2], tone: 'gold', size: 'md', alpha: end(25.4) },
      { id: 'h2', text: 'twos: three duplets against two triplets', at: [0, -1.05, 0.2], tone: 'light', size: 'md', alpha: end(26.0) },
      { id: 'q', text: 'sequence → fold: open when the book was written (since about 2020, largely predicted by machine learning)', at: [0, -1.7, 0.2], tone: 'dim', alpha: end(30.4) },
    ];
  },
};

// ---- scene 4: keys, frames, the bottle ---------------------------------------------------------------------------------
const KC = CODONS.slice(0, 4); const KX = rowX(4, 6.0);
const key = (id, x, y, codon) => [
  { id: `${id}bow`, kind: 'disc', material: 'brass', channel: 2, pos: [x, y + 1.25, 0], radius: 0.28, thick: 0.08, g: 90 },
  { id: `${id}shaft`, kind: 'bar', material: 'brass', channel: 2, a: [x, y + 0.97, 0], b: [x, y + 0.05, 0], thick: 0.05, g: 60 },
  ...plate(`${id}tag`, genetic.CODE[codon], [x + 0.55, y + 1.25, 0.1], { height: 0.22, pad: 0.08 }),
  ...plate(`${id}bit`, [...anticodon(codon)].reverse().join(''), [x, y - 0.2, 0], { height: 0.26, pad: 0.08, slab: 'stone' }),
];
const FX = (i) => -((TWO.length - 1) * 0.36) / 2 + i * 0.36;
const keysSet = {
  layout: (local) => [
    ...tag(KC.flatMap((c, k) => { const drop = 0.4 * (1 - ease((local - 5.4 - k * 0.9) / 0.8)); return key(`k${k}`, KX(k), -0.25 + drop, c); }), 0),
    ...tag(KC.flatMap((c, k) => plate(`kc${k}`, c, [KX(k), -1.2, 0], { height: 0.3, pad: 0.1 })), 0),
    { id: 'vault', kind: 'slab', material: 'iron', channel: 1, pos: [0, 0.4, -1.4], size: [8.0, 4.2, 0.2], g: 300, from: 0, to: 1, alpha: 0.6 },
    ...tag([
      { id: 'twoT', kind: 'text', text: TWO, pos: [0, 0.2, 0.1], height: 0.6, font: 'mono', material: 'gold', channel: 3 },
      ...F0.flatMap((a, k) => plate(`f0${k}`, a, [FX(3 * k + 1), 1.2, 0], { height: 0.26, pad: 0.1 })),
      ...F1.flatMap((a, k) => plate(`f1${k}`, a, [FX(3 * k + 2), -0.8, 0], { height: 0.26, pad: 0.1, slab: 'stone' })),
    ], 1),
    ...tag([
      { id: 'bottle', kind: 'spheres', material: 'glass', channel: 2, points: [[-1.8, 0.3, 0]], radius: 1.0, g: 400 },
      { id: 'neck', kind: 'bar', material: 'glass', channel: 2, a: [-0.9, 0.7, 0], b: [0.2, 1.15, 0], thick: 0.22, g: 120 },
      { id: 'note', kind: 'slab', material: 'chalk', channel: 1, pos: [-1.8, 0.3, 0], size: [0.9, 0.55, 0.02], rot: [0, 0, 0.2], g: 100 },
      ...['UAA', 'UAG', 'UGA'].flatMap((c, k) => plate(`stop${k}`, `${c} stop`, [2.4, 1.3 - k * 0.75, 0], { height: 0.28, pad: 0.12 })),
      ...plate('cag', `CAG ${genetic.CODE.CAG}`, [2.4, -1.05, 0], { height: 0.28, pad: 0.12, slab: 'stone' }),
    ], 2),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'tr', text: 'tRNA: anticodon below (read right to left), amino acid on its tag', at: [0, 2.35, 0.3], tone: 'light', size: 'md', alpha: live(1.4, 13.6) },
      { id: 'syn', text: 'the loading is done by enzymes (synthetases), which hold the code too', at: [0, -1.85, 0.3], tone: 'dim', alpha: live(7.0, 13.6) },
      { id: 'f0', text: 'frame 0', at: ([FX(0) - 0.9, 1.2, 0.2]).map((v, i) => v + [0, 0.3, 0][i]), tone: 'gold', size: 'md', alpha: live(14.6, 24.6) },
      { id: 'f1', text: 'frame 1', at: [FX(0) - 0.9, -0.8, 0.2], tone: 'light', size: 'md', alpha: live(15.2, 24.6) },
      { id: 'phi', text: 'phiX174: genes inside genes, frames one base apart (later count: 11 genes)', at: [0, -1.75, 0.3], tone: 'dim', alpha: live(20.0, 24.6) },
      { id: 'slip', text: 'our copy lists CAG as a stop: CAG codes Gln', at: [2.4, -1.65, 0.3], tone: 'ember', size: 'md', alpha: end(26.4) },
      { id: 'bt', text: 'the note names its own language, yet needs a reader who already has it', at: [-1.2, -1.7, 0.3], tone: 'light', alpha: end(31.0) },
      { id: 'brk', text: 'no locksmith: nobody knows the code, the fit does it', at: [0, -2.1, 0.3], tone: 'dim', alpha: end(32.0) },
    ];
  },
};

// ---- what holds the sets up (ep14-stand-c.js): thin iron rods, rails and an axle, on the channel and timing of what they hold
const BEADS = 'the template strand and its messenger drawn as rows of coloured beads: a diagram of base pairing';
const ropeStood = stood(ropeSet, (ps) => holdBy(ps, [
  [/^rails$/, (p) => [rod('rope-rails-postL', railAt(0, 1), p), rod('rope-rails-postR', railAt(LADDER.length - 1, 1), p)]],
  [/^phos$/, (p) => pin('rope-phos', p)],
  [/^base$/, (p) => under('rope-base', p)],
  [/^g[lu]-/, () => 'the game\'s version: its two rows of letters drawn as beads, a diagram of the rule'],
]));
const messengerStood = stood(messengerSet, (ps) => holdBy(ps, [
  [/^(tp-|rn\d)/, () => BEADS],
  [/^cmpT-plate$/, (p) => under('messenger-cmp', p, { back: true })],
  [/^tape$/, (p) => [rod('messenger-tape-postL', [-4.6, -0.22, 0.2], p), rod('messenger-tape-postR', [1.2, -0.72, 0.2], p)]],
  [/^drum$/, (p) => pin('messenger-drum', p)],
  [/^drops$/, () => 'beads of protein dropping from the music box as it plays'],
  [/^girder$/, (p) => [rod('messenger-girder-postL', [1.5, 1.5 - 0.12, -0.4], p), rod('messenger-girder-postR', [4.3, 1.5 - 0.12, -0.4], p)]],
  [/^cog$/, (p) => [rod('messenger-cog-post', [-3.2, 1.4, -0.33], p)]],
]));
const musicStood = stood(musicSet, (ps) => {
  const cards = ps.filter((p) => /^cd\d+-plate$/.test(p.id)); const rail = railUnder('musicbox-cards', cards, [-4.7, 4.7]); const y = rail[0].a[1];
  return [...holdBy(ps, [
    [/^head$/, (p) => [strut('musicbox-head-arm', [p.pos[0], y, 0], [p.pos[0], p.pos[1], p.pos[2] - 0.07], p)]],
    [/^(chain|links)$/, () => 'the amino-acid chain growing off the reader and folding as it comes: beads on a thread, in the air'],
    [/^dg6-plate$/, (p) => under('musicbox-dg', p, { back: true })],
    [/^h(3[01]|21)-plate$/, (p) => under(`musicbox-${p.id.replace('-plate', '')}`, p, { back: true })],
  ]), ...rail];
});
const keysStood = stood(keysSet, (ps) => {
  const f0 = ps.filter((p) => /^f0\d+-plate$/.test(p.id)); const f1 = ps.filter((p) => /^f1\d+-plate$/.test(p.id));
  // frame 0's rail and posts stand just behind the plates, its posts in frame 1's gaps; frame 1's rail on posts at its ends
  const rows = f0.length ? [...railUnder('tagkeys-f0', f0, [FX(1) - 0.2, FX(3 * (F0.length - 1) + 0.5)], { z: -0.08 }),
    ...railUnder('tagkeys-f1', f1, [bounds(f1[0]).lo[0] - 0.05, bounds(f1.at(-1)).hi[0] + 0.05])] : [];
  return [...holdBy(ps, [
    [/^k\dbit-plate$/, (p) => under(`tagkeys-${p.id.replace('-plate', '')}`, p, { back: true })],
    [/^bottle$/, (p) => pin('tagkeys-bottle', p)],
    [/^note$/, () => 'the note rolled up inside the glass bottle'],
    [/^stop0-plate$/, (p) => under('tagkeys-stop', p, { back: true })],
  ]), ...rows];
});
const SETS = { rope: ropeStood, messenger: messengerStood, musicbox: musicStood, tagkeys: keysStood };

// ---- screenplay ------------------------------------------------------------------------------------------------------
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  rope: [[0, [0, 0.5, 0], 9.6], [12.8, [0, 0.4, 0], 7.6], [21.8, [0, 0.3, 0], 9.0]],
  messenger: [[0, [0, 0.3, 0], 9.0], [21.6, [-0.08, 0.2, 0], 9.9]],
  musicbox: [[0, [0, 0.3, 0], 9.6], [13.8, [0, 0.8, 0], 7.2], [25.4, [0, 0.3, 0], 8.6]],
  tagkeys: [[0, [0, 0.5, 0], 9.0], [15.2, [0, 0.3, 0], 9.0], [25.8, [0.2, 0.1, 0], 7.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d4',
  title: 'Ladder, tape and keys',
  scenes: [
    {
      id: 'rope', dur: 30, title: 'The rope ladder',
      beats: [
        { at: 0.4, say: 'DNA: two strands twisted like a rope ladder; each rung, a pair of bases.' },
        { at: 5.6, say: 'A pairs with T by two weak bonds; C pairs with G by three.' },
        { at: 10.8, say: 'The book\'s ten pairs a turn: 36 degrees each, 100 turns per 1000 pairs.' },
        { at: 15.6, say: 'Each rail link: phosphate and sugar. The sugar is deoxyribose, not ribose.' },
        { at: 20.8, say: 'The game keeps the pairing and drops the rest: sugar, bonds, twist.' },
        { at: 25.6, say: 'It has no transcription either: the player reads strands directly.' },
      ],
      camera: [VIEW(0, [2.6, 2.4, 9.6], [0, 0.3, 0], 9.6), VIEW(11, [-1.6, 1.2, 9.8], [0, 0.4, 0], 9.6), VIEW(13, [0, 0.8, 8.6], [0, 0.4, 0], 7.4), VIEW(21, [0, 0.8, 9.6], [0, 0.3, 0], 9.0), VIEW(30, [0.6, 1.0, 9.8], [0, 0.3, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.4, lift: 1.0, stagger: 0.6 }, { at: 12.0, dur: 2.2, lift: 0.6, stagger: 0.4 }, { at: 21.0, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'messenger', dur: 32, title: 'The messenger',
      beats: [
        { at: 0.4, say: 'The ladder opens for a stretch; one strand serves as the template.' },
        { at: 5.6, say: 'RNA pairs with it base by base, with U wherever T would go.' },
        { at: 11.2, say: 'Our copy of the book prints GGCAUUUAGUCAGU. It does not pair.' },
        { at: 16.0, say: 'Computed: CCAUUUAGUUCAGU, and twenty further templates checked the same way.' },
        { at: 20.6, say: 'The messenger leaves the nucleus for the workshop of the ribosomes.' },
        { at: 25.4, say: 'Proteins: girders that hold the cell together, and enzymes, cogs that act.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.4], [0, 0.2, 0], 9.0), VIEW(19, [0, 0.6, 10.6], [0, 0.4, 0], 9.4), VIEW(32, [0.8, 1.2, 10.6], [0.2, 0.2, 0], 9.8)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.0, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 20.4, dur: 2.6, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'musicbox', dur: 36, title: 'Reading in threes',
      beats: [
        { at: 0.4, say: 'The ribosome clicks along the messenger one codon, three bases, at a time.' },
        { at: 5.6, say: 'Each click adds one amino acid; the chain grows and folds as it comes.' },
        { at: 10.8, say: '64 codons: 61 name the twenty amino acids, 3 say stop.' },
        { at: 16.0, say: 'So most amino acids have several codons: Leu, Ser and Arg have six.' },
        { at: 21.2, say: '300 amino acids need 900 bases, plus three for the stop: 903.' },
        { at: 25.0, say: 'CUAGAU in threes: Leu, Asp. In twos: CU AG AU. A hemiolia.' },
        { at: 30.2, say: 'From sequence to fold was an open problem when the book appeared.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.6], [0, 0.2, 0], 9.6), VIEW(12, [0.4, 0.6, 10.4], [0, 0.3, 0], 9.6), VIEW(24, [0, 0.6, 9.8], [0, 0.4, 0], 8.6), VIEW(36, [0.4, 0.8, 10.2], [0, 0.4, 0], 8.6)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 13.0, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 24.6, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'tagkeys', dur: 36, title: 'Keys, frames and a bottle',
      beats: [
        { at: 0.4, say: 'Where is the code kept? In keys: transfer RNAs, tagged with their amino acids.' },
        { at: 5.8, say: 'A key\'s anticodon fits its codon; the ribosome strips off the amino acid.' },
        { at: 11.2, say: 'The keys are cast from DNA itself: the message carries its own key.' },
        { at: 14.6, say: 'Read one strand in two frames, one letter apart: two proteins.' },
        { at: 19.8, say: 'So phiX174 packs genes inside genes, shifted by one base.' },
        { at: 25.2, say: 'Three codons stop the chain: UAA, UAG, UGA. Our copy prints CAG: a slip.' },
        { at: 30.6, say: 'Like a bottled note naming its language, the code cannot explain its first word.' },
      ],
      camera: [VIEW(2, [0, 0.8, 10.4], [0, 0.4, 0], 9.0), VIEW(14, [0, 0.6, 10.8], [0, 0.3, 0], 9.6), VIEW(36, [0.4, 0.8, 10.2], [0.2, 0.2, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 14.2, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 25.0, dur: 2.4, lift: 0.6, stagger: 0.4 }],
    },
  ],
}, FRAMES));

// ---- cast and proofs ---------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('the double helix', 'braid', 'thread', 'rope', 'two strands paired A with T by two bonds and C with G by three', 'a twisted rope ladder with two or three clasps on each rung', 'replication.rungs',
    'a ladder\'s rungs lie flat; real bases stack face to face, and the sugar is not shown in the game'),
  part('transcription and translation', 'music box', 'brass', 'messenger', 'the mRNA pairs with the template base by base, then is played into protein', 'a tape fed through a doorway into a music box that drops beads', 'replication.transcribe',
    'the music box chooses nothing, and the image hides who holds the code'),
  part('the genetic code', 'punched card', 'iron', 'musicbox', 'the ribosome reads three bases a click; 61 codons for twenty amino acids, 3 stops', 'iron cards read one group of holes at a time', 'replication.codons',
    'the toy chain settles into one knot; the real rule from sequence to fold is far harder'),
  part('transfer RNA', 'key', 'brass', 'tagkeys', 'a tRNA whose anticodon pairs with the codon carries its amino acid', 'a key cut to fit one lock, tagged with what it opens', 'replication.keys',
    'no locksmith: no one knows the code, the fit does it, and enzymes load the keys'),
  part('reading frames', 'bottle', 'glass', 'tagkeys', 'one strand read in frames one letter apart gives two proteins', 'one note in a bottle read two ways', 'replication.frames',
    'a note has one intended reading; overlapping genes have two, both used'),
]);

export const PROOFS = Object.freeze({
  'replication.rungs': P('of the 16 ordered pairs of bases exactly four pair, A–T and T–A with two bonds and C–G and G–C with three; at ten pairs a turn the twist is 36° and 1000 pairs make 100 turns', () => {
    let cases = 0; let paired = 0;
    for (const a of 'ACGT') for (const b of 'ACGT') { cases += 1; const n = bondsOf(a, b); if ((n > 0) !== (PAIR[a] === b)) return fail(cases, `${a}${b}`); if (n) { paired += 1; if (n !== ('AT'.includes(a) ? 2 : 3)) return fail(cases, `${a}${b} bonds`); } }
    const t = twist(1000);
    return paired === 4 && t.degrees === 36 && t.turns === 100 ? { ok: true, cases } : fail(cases, 'twist');
  }, { cases: 16, domain: 'every ordered pair of the four bases' }),
  'replication.transcribe': P('the book\'s template GGTAAATCAAGTCA pairs to CCAUUUAGUUCAGU, which differs from the printed mRNA; for twenty more templates the mRNA pairs base by base and has the same length', () => {
    if (MRNA !== 'CCAUUUAGUUCAGU' || PRINTED === MRNA || DIFFS === 0) return fail(1, MRNA);
    let cases = 1;
    for (const t of TEMPLATES) { cases += 1; const r = pairRna(t); if (r.length !== t.length || [...t].some((b, i) => RNA_PAIR[r[i]] !== (b === 'T' ? 'U' : b))) return fail(cases, t); }
    return { ok: true, cases };
  }),
  'replication.codons': P('the 64 codons: 61 code for twenty amino acids (three with six codons, five with four, one with three, nine with two, two with one), three stop (UAA, UAG, UGA), CAG is Gln; 300 amino acids need 903 bases; CUA GAU read Leu, Asp', () => {
    const cases = Object.keys(genetic.CODE).length; const s = DEG.sizes;
    const ok = s[6].length === 3 && s[4].length === 5 && s[3].length === 1 && s[2].length === 9 && s[1].length === 2
      && DEG.groups.Stop.join() === 'UAA,UAG,UGA' && genetic.CODE.CAG === 'Gln' && 300 * 3 + 3 === 903
      && genetic.CODE.CUA === 'Leu' && genetic.CODE.GAU === 'Asp' && Object.values(s).flat().length === 20;
    return ok ? { ok: true, cases } : fail(cases, JSON.stringify(s));
  }, { cases: 64, domain: 'the 64 codons of the standard code' }),
  'replication.keys': P('every one of the 64 codons has one anticodon pairing with it base by base, read the other way, and the key carries the codon\'s amino acid', () => {
    let cases = 0;
    for (const c of Object.keys(genetic.CODE)) { cases += 1; const a = anticodon(c); if (![...c].every((b, i) => RNA_PAIR[b] === a[2 - i]) || anticodon(a) !== c) return fail(cases, c); }
    return { ok: true, cases };
  }, { cases: 64, domain: 'the 64 codons of the standard code' }),
  'replication.frames': P('for the film\'s strand and twenty more, reading from the second letter is reading the strand shifted by one, and the two frames give different proteins', () => {
    const more = Array.from({ length: 20 }, (_, k) => overlapping(5, 11 + k));
    let cases = 0;
    for (const s of [TWO, ...more]) { cases += 1; if (!s) return fail(cases, 'no strand'); if (readFrame(s, 1).join() !== readFrame(s.slice(1), 0).join() || readFrame(s, 0).join() === readFrame(s, 1).join()) return fail(cases, s); }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'DNA, Transcription, Genetic code, Transfer RNA and Phi X 174, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Genetic_code',
  note: 'A deep dive of episode 14. Captions are original; pairs, transcripts, codons, anticodons and frames are computed from the standard genetic code; where our copy of the book has slips (ribose, the printed mRNA, CAG as a stop) the truth is computed and said.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
