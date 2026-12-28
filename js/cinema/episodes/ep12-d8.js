/**
 * Episode 12, deep dive 8: "A Mu Offering II: a formal system of string" (plan s3.dv8; docs/rebuild/geb-study/phase3/
 * dl-a-mu-offering.md, sections 4, 5 and 7). The plan was made for a Zen station that has no episode; it is hosted here,
 * branching from "MIU-numbers", because the Art of Zen Strings is a formal system whose products are its theorems.
 *   cord     a koan transcribed into four signs, then folded inch by inch, one triplet per inch, by a book of 64 folds
 *            (our own reversible toy code); going against the second arrow reads 40 random cords back and counts the
 *            unreadable, the ungrammatical and the well-formed; TUTOR and TORTUE differ by one letter.
 *   cradle   five holds, three moves of the hands and the law of two knots make a constellation of thread figures to four
 *            moves; no figure appears with its knotted twin (knots come in pairs); the Baso pair is never reached.
 *   signet   one stone signet pressed into wax, chalk and snow: the koan world, TNT and the cell row by row, each cell
 *            present, open or none, with the chapter where the book formalises it; Buddha-nature stays blurred.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's piece helpers.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { codon, indexOf as codonIndex, fold, unfold, translate, backTranslate, readCord, cordPath, wellFormed, DIRS, BENDS, TWISTS, sortedLetters, CRADLE, cradleClosure, knots, SIGNET } from '../../core/geb/zen-cinema.js';
import { at, lab, set, board, tiles, cloud, trail, win, every } from './ep01-parts.js';
import { stood, legs, pin, rod, bar, behind, byId, floated } from './ep12-stand-d.js';
import { phonedPlay } from './ep07-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CORD = 'a heavy cord sags';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const MESSENGER = 'AUGGCACUUAGCUAA'; const FOLDS = translate(MESSENGER); const TRIPS = MESSENGER.match(/.../g);
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const RANDOM_CORDS = (() => { const r = lcg(12); return Array.from({ length: 40 }, () => Array.from({ length: 5 }, () => ({ dir: DIRS[Math.floor(r() * 4)], bend: r() < 0.8 ? BENDS[Math.floor(r() * 4)] : 20 + Math.floor(r() * 40), twist: TWISTS[Math.floor(r() * 4)] }))); })();
const READS = RANDOM_CORDS.map(readCord);
const nRead = (v) => READS.filter((x) => x === v).length;
const LAYERS = cradleClosure(4); const ALL = LAYERS.flat(); const ALLSET = new Set(ALL);
const TWINS = ALL.filter((s) => ALLSET.has('~' + s)).length;
const BASO = CRADLE.baso;

// ---- scene 1: the cord ------------------------------------------------------------------------------------------------
const CORD0 = [-2.2, -0.9, 0];
const inchesAt = (l) => Math.max(0, Math.min(FOLDS.length, Math.floor((l - 6) / 1.6)));
function cord(l) {
  const k = inchesAt(l); const pts = cordPath(FOLDS.slice(0, Math.max(1, k)), 0.95, CORD0);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 240 },
    ...board([0, 1.75, 0], ['koan → messenger → string'], { h: 0.26, mat: 'iron', ink: 'gold', pad: 0.4, g: 140 }),
    ...TRIPS.flatMap((t, i) => tiles([-2.6 + i * 1.3, 0.85, 0], t, { size: 0.36, gapX: 0.03, mat: 'stone', ink: i < k ? 'gold' : 'chalk', g: 24, to: 1 })),
    { id: 'cord', kind: 'tubes', smooth: SMOOTH_CORD, material: 'thread', channel: 2, paths: [k ? pts : [CORD0, [CORD0[0] + 0.95, CORD0[1], 0]]], thick: 0.08, g: 200, to: 1 },
    { kind: 'spheres', material: 'brass', channel: 2, points: [[-2.6 + Math.min(k, 4) * 1.3, 0.35, 0.2]], radius: 0.1, g: 30, to: 1 },
    // against the arrow: tags over the master's name
    ...tiles([-2.2, -0.2, 0], 'TUTOR', { size: 0.5, mat: 'stone', ink: 'gold', g: 40, from: 1 }),
    ...tiles([2.0, -0.2, 0], 'TORTUE', { size: 0.5, mat: 'stone', ink: 'gold', g: 40, from: 1 }),
    ...board([-2.2, 0.75, 0], ['EYE'], { h: 0.3, mat: 'iron', ink: 'chalk', pad: 0.3, g: 80, from: 1 }),
    ...board([2.0, 0.75, 0], ['ME'], { h: 0.3, mat: 'iron', ink: 'chalk', pad: 0.3, g: 80, from: 1 }),
    { kind: 'tubes', material: 'brass', channel: 2, paths: [[[-0.6, -0.2, 0.1], [0.1, -0.2, 0.1]]], thick: 0.035, g: 40, from: 1 },
  ];
}

// ---- scene 2: the cradle ---------------------------------------------------------------------------------------------------
const turnPath = (s, c, step = 0.17) => {
  const b = s.slice(knots(s)); let p = [c[0], c[1], c[2]]; let h = Math.PI / 2; const out = [p];
  for (const ch of b) {
    if (ch === 'X') { for (let q = 1; q <= 6; q += 1) { const a = h + (q / 6) * Math.PI * 2; out.push([p[0] + 0.07 * Math.cos(a) - 0.07 * Math.cos(h), p[1] + 0.07 * Math.sin(a) - 0.07 * Math.sin(h), p[2]]); } p = out.at(-1); continue; }
    h += ch === 'L' ? Math.PI / 3 : -Math.PI / 3; p = [p[0] + step * Math.cos(h), p[1] + step * Math.sin(h), p[2]]; out.push(p);
  }
  return out;
};
const SHOWN = LAYERS.flatMap((layer, d) => layer.slice(0, [5, 8, 9, 9, 6][d]).map((s, i, a) => ({ s, d, i, n: a.length })));
const placeOf = ({ d, i, n }) => { if (!d) return [-1.6 + i * 0.8, -0.2, 0]; const r = 0.6 + d * 0.62; const a = Math.PI * (0.05 + 0.9 * (i + 0.5) / n); return [r * Math.cos(a) * 1.5, -0.75 + r * Math.sin(a) * 0.78, 0]; };
const KNOTTED = (live) => { const k = live.filter((f) => knots(f.s)).map((f) => { const p = placeOf(f); return [p[0], p[1] - 0.08, 0.05]; }); return k.length ? k : [[0, -0.2, 0]]; };
function cradle(l) {
  const grown = Math.min(4, Math.max(0, Math.floor((l - 7) / 2.6)));
  const live = SHOWN.filter((f) => f.d <= grown);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 220 },
    { kind: 'spheres', material: 'brass', channel: 2, points: CRADLE.holds.map((_, i) => [-1.6 + i * 0.8, -0.55, 0.1]), radius: 0.07, g: 60 },
    { id: 'figs', kind: 'tubes', straight: true, material: 'thread', channel: 2, paths: live.map((f) => turnPath(f.s, placeOf(f))), thick: 0.026, g: 700 },
    { id: 'knots', kind: 'spheres', material: 'gold', channel: 2, points: KNOTTED(live), alpha: live.some((f) => knots(f.s)) ? 1 : 0, radius: 0.045, g: 60 },
    // the Baso pair, outside the constellation: grains only, never reached
    { kind: 'cloud', material: 'light', body: false, g: 260, k: 0.7, from: 1, points: (j, n) => { const p = turnPath(BASO, [-3.3, 1.2, 0]); const q = turnPath(BASO, [3.0, 1.2, 0]); const all = [...p, ...q]; const f = (j / n) * (all.length - 1); const i = Math.floor(f); const a = all[i]; const b = all[Math.min(all.length - 1, i + 1)]; return a.map((x, d) => x + (b[d] - x) * (f - i)); } },
    { kind: 'text', text: BASO, pos: [-3.3, 0.75, 0.2], height: 0.24, material: 'chalk', channel: 3, from: 1 },
    { kind: 'text', text: '~' + BASO, pos: [3.0, 0.75, 0.2], height: 0.24, material: 'chalk', channel: 3, from: 1 },
  ];
}

// ---- scene 3: the signet ---------------------------------------------------------------------------------------------------
const PADS = [-2.6, 0, 2.6];
const pressOf = (l) => { const u = ((l - 2) / 3.2); const k = Math.max(0, Math.min(2, Math.floor(u))); const ph = Math.min(1, Math.max(0, u - k)); return { k, down: l < 2 ? 0 : u > 3 ? 0 : Math.sin(Math.PI * ph) }; };
const rowAt = (l) => Math.max(0, Math.min(SIGNET.length - 1, Math.floor((l - 11) / 2.4)));
function signet(l) {
  const { k, down } = pressOf(l); const x = PADS[k]; const y = 0.2 - 1.0 * down;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 220 },
    { id: 'seal', kind: 'disc', material: 'stone', channel: 2, pos: [x, y, 0.3], radius: 0.5, thick: 0.2, rot: [Math.PI / 2, 0, 0], g: 120 },
    { id: 'handle', kind: 'bar', material: 'stone', channel: 2, a: [x, y + 0.1, 0.3], b: [x, y + 1.0, 0.3], thick: 0.12, g: 60 },
    { kind: 'disc', material: 'wax', channel: 1, pos: [PADS[0], -1.0, 0.3], radius: 0.8, thick: 0.12, rot: [Math.PI / 2, 0, 0], tint: '#a33a2a', g: 140 },
    { kind: 'slab', material: 'chalk', channel: 1, pos: [PADS[1], -1.05, 0.3], size: [1.6, 0.12, 1.4], g: 140 },
    cloud('snow', [PADS[2], -1.05, 0.3], [1.6, 0.1, 1.4], { g: 600, k: 1.0 }),
    { kind: 'text', text: 'koan', pos: [PADS[0], -1.55, 1.2], height: 0.26, font: 'serif', material: 'wax', channel: 3 },
    { kind: 'text', text: 'TNT', pos: [PADS[1], -1.55, 1.2], height: 0.26, font: 'serif', material: 'chalk', channel: 3 },
    { kind: 'text', text: 'the cell', pos: [PADS[2], -1.55, 1.2], height: 0.26, font: 'serif', material: 'chalk', channel: 3 },
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({cord: [[0, [0.04, 1.17, -0.06], 8], [6.2, [0, -0.1, -0.02], 7.29]], cradle: [[0, [0.06, 1.02, -0.03], 7.62], [6.2, [0.01, -1.11, 0.06], 7.78], [11.4, [-0.01, -0.45, 0.01], 7.95], [16.6, [-0.2, 0.3, 0], 9.2]], signet: [[0, [0.05, 0.59, -0.12], 8.2], [6.4, [-0.04, -0.48, 0.03], 7.3]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d8',
  title: 'A Mu Offering II: a formal system of string',
  scenes: [
    {
      id: 'cord', dur: 34, title: 'The Geometric Code',
      beats: [
        { at: 0.5, say: 'Transcription: a koan is written in four signs. That is the messenger.' },
        { at: 5.4, say: 'Translation: each triplet of signs folds one inch of string, by the book.' },
        { at: 11.0, say: 'Four signs in triplets give 64 words; pairs would give only 16.' },
        { at: 16.0, say: 'Going backward breaks the Central Dogma of the strings. He does it anyway.' },
        { at: 21.6, say: `Forty random cords read back: ${nRead('unreadable')} unreadable, ${nRead('ungrammatical')} ungrammatical, ${nRead('well-formed')} well-formed.` },
        { at: 26.6, say: 'TUTOR or TORTUE: one letter apart. The slip names the author.' },
      ],
      camera: [at(1, [0, 0.4, 9.2], [0, 0.1, 0], 8.0), at(16, [0.3, 0.5, 9.0], [0.2, 0.1, 0], 8.0), at(34, [0, 0.6, 9.4], [0, 0.2, 0], 8.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 25.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'cradle', dur: 34, title: 'The Art of Zen Strings',
      beats: [
        { at: 0.5, say: 'Five legal holds of the loop: the axioms. All five have Buddha-nature.' },
        { at: 5.4, say: 'Reach, twist, pull: rules of inference. Some lengthen a figure, some shorten it.' },
        { at: 10.6, say: `Four moves make ${ALL.length} figures here; order and number are free, so no end.` },
        { at: 15.8, say: 'A knot at one end is the tilde: the figure denies its twin.' },
        { at: 20.6, say: 'Two knots cancel. Knots come in pairs, so no twin is ever made.' },
        { at: 25.6, say: 'Neither Baso figure appears. A bounded search proves nothing either way.' },
        { at: 30.0, say: 'Defined by the rules, or beyond them? That is the Theorem\'s question.' },
      ],
      camera: [at(1, [0, 0.4, 8.6], [0, 0.0, 0], 7.6), at(17, [0, 0.5, 8.8], [0, 0.2, 0], 8.0), at(34, [0, 0.6, 9.4], [0, 0.3, 0], 8.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 24.8, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'signet', dur: 34, title: 'One signet, three materials',
      beats: [
        { at: 0.5, say: 'One stone signet pressed three times: into wax, into chalk, into snow.' },
        { at: 5.6, say: 'Koan is a TNT statement and a gene; the messenger, a number and RNA.' },
        { at: 11.0, say: 'Holds and moves are axioms and rules; the cell has none of either.' },
        { at: 16.2, say: 'The knot is the tilde; ribo is the ribosome; the book is a code.' },
        { at: 21.4, say: 'Buddha-nature stays blurred: theoremhood or truth is left open.' },
        { at: 26.2, say: 'Chapter IX formalises the logic; the cell waits for Chapter XVI.' },
        { at: 30.4, say: 'Figure: a story holding a string. Ground: about making that string.' },
      ],
      camera: [at(1, [0, 0.6, 9.0], [0, -0.4, 0], 8.2), at(17, [0.2, 0.8, 9.0], [0, -0.3, 0], 8.2), at(34, [0, 0.9, 9.4], [0, -0.3, 0], 8.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- what holds it up (ep12-stand-d.js): rods behind the title board and the triplet tiles, a peg under the cord's first inch,
// a stem from the pointer to its tile, rods behind the two name boards (they also stand behind the tags), a pin under the
// arrow; pegs under the five holds (the constellation of figures is a diagram); legs under the wax and chalk pads, and a
// press post with an arm that carries the signet
const fixCord = (ps, l) => { const m = byId(ps); const out = [...ps];
  if (m.has('cord1')) out.push(...legs('cord-title', m.get('cord1'), { back: true, spread: 0.34 }));
  [3, 9, 15, 21, 27].forEach((t, i) => { const p = m.get(`cord${t + 2}`); if (p && i % 2 === 0) out.push(behind(`cord-trip${i}-rod`, p, [-2.6, -1.3, 0, 1.3, 2.6][i])); });
  if (m.has('cord')) out.push(rod('cord-peg', [CORD0[0], CORD0[1] - 0.085, 0], m.get('cord')));
  const nd = m.get('cord34'); if (nd) { const [x, y, z] = nd.points[0]; out.push(bar('cord-pointer-stem', [x, y + 0.09, z], [x, 0.64, 0.05], nd, { thick: 0.015 })); }
  for (const [k, n] of [['cord57', 'eye'], ['cord59', 'me']]) if (m.has(k)) out.push(...legs(`cord-name-${n}`, m.get(k), { back: true, spread: n === 'me' ? 0.29 : 0.34 }));
  if (m.has('cord61')) out.push(rod('cord-arrow-pin', [-0.25, -0.24, 0.1], m.get('cord61'), { thick: 0.018 }));
  return out; };
const DIAGRAM = 'the constellation of figures by number of moves: a diagram of the system\'s theorems, not a thing on the bench';
const fixCradle = (ps) => { const m = byId(ps); const out = ps.map((p) => (p.id === 'figs' || p.id === 'knots' ? floated(p, DIAGRAM) : p));
  const h = m.get('cradle1'); if (h) out.push(...h.points.map(([x, y, z], k) => rod(`cradle-hold${k}-peg`, [x, y - 0.068, z], h, { thick: 0.02 })));
  return out; };
const fixSignet = (ps) => { const m = byId(ps); const out = [...ps];
  if (m.has('signet3')) out.push(...legs('signet-wax', m.get('signet3'), { spread: 0.3, thick: 0.028 }));
  if (m.has('signet4')) out.push(...legs('signet-chalk', m.get('signet4'), { spread: 0.36, thick: 0.028 }));
  const hd = m.get('handle'); if (hd) { const [x, top, z] = hd.b; out.push(rod('signet-press-post', [x, 1.35, -0.62], hd, { thick: 0.025 }), bar('signet-press-arm', [x, top, z], [x, top, -0.62], hd, { thick: 0.02 })); }
  return out; };

const tone = (st) => (st === 'present' ? 'gold' : st === 'open' ? 'ember' : 'dim');
const SETS0 = {
  cord: set('cord', cord, (l, end) => {
    const k = inchesAt(l); const f = k ? FOLDS[k - 1] : null;
    return [
      lab('fold', f ? `inch ${k}: ${TRIPS[k - 1]} → ${f.dir} ${f.bend}°, twist ${f.twist}°` : 'the book: 64 triplets, 64 folds', [0, 0.35, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 2, 2.8, 25.2, 25.6) }),
      lab('64', `${'AGCU'.length}³ = ${4 ** 3} words · ${'AGCU'.length}² = ${4 ** 2}`, [0, -1.55, 1.0], { tone: 'light', size: 'sm', alpha: win(l, 11.2, 12.0, 25.2, 25.6) }),
      lab('back', `read back: ${MESSENGER} ${wellFormed(MESSENGER) ? 'is well-formed' : ''}`, [0, 2.3, 0], { tone: 'light', size: 'xs', alpha: win(l, 16.4, 17.2, 25.2, 25.6) }),
      lab('ana', `letters: ${sortedLetters('TORTUE')} = ${sortedLetters('TUTOR')} + E`, [0, -0.9, 0.4], { tone: 'gold', size: 'sm', alpha: end(27.0) }),
      lab('brk', 'real proteins fold themselves; the inch-by-inch hand is the joke', [0, -1.5, 1.2], { tone: 'dim', size: 'xs', alpha: end(29.0) }),
    ];
  }),
  cradle: set('cradle', cradle, (l, end) => [
    lab('holds', 'five holds', [0, -0.85, 0.3], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('n', `by moves: ${LAYERS.map((x) => x.length).join(' · ')} new figures (at most 8 signs)`, [0, 2.55, 0], { tone: 'light', size: 'sm', alpha: end(10.8) }),
    lab('tw', `figures made together with their knotted twin: ${TWINS}`, [0, -1.75, 1.0], { tone: 'gold', size: 'sm', alpha: end(20.8) }),
    lab('brk', 'not reached in four moves: not proved unreachable', [0, -2.3, 1.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
  ]),
  signet: set('signet', signet, (l, end) => {
    const r = SIGNET[rowAt(l)]; const a = win(l, 5.6, 6.2, 33, 34);
    return [
      lab('c0', r.koan[0], [PADS[0], -0.35, 0.9], { tone: tone(r.koan[1]), alpha: a }),
      lab('c1', r.tnt[0], [PADS[1], -0.35, 0.9], { tone: tone(r.tnt[1]), alpha: a }),
      lab('c2', r.life[0], [PADS[2], -0.35, 0.9], { tone: tone(r.life[1]), alpha: a }),
      lab('ch', `row ${rowAt(l) + 1} of ${SIGNET.length} · formalised in Chapter ${r.chapter}`, [0, 1.9, 0], { tone: 'light', size: 'sm', alpha: a }),
      lab('names', 'Tutor → Tortue · ribo → ribosome · Okanisama: invented', [0, 2.35, 0], { tone: 'dim', size: 'xs', alpha: win(l, 16.4, 17.2, 33, 34) }),
      lab('brk', 'three worlds found to share a pattern, not pressed from one seal', [0, -2.3, 1.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
    ];
  }),
};
const SETS = { cord: stood(SETS0.cord, fixCord), cradle: stood(SETS0.cradle, fixCradle), signet: stood(SETS0.signet, fixSignet) };

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The string workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'string', shares: 'a loop folded inch by inch into a shape' }),
  Object.freeze({ noun: 'needle', shares: 'points along a row of signs, three at a time' }),
  Object.freeze({ noun: 'twine', shares: 'figures made by hand moves from a few holds' }),
  Object.freeze({ noun: 'bead', shares: 'a small hard lump tied at one end of a figure' }),
  Object.freeze({ noun: 'signet ring', shares: 'one shape pressed into several materials' }),
  Object.freeze({ noun: 'snow', shares: 'takes an impression and keeps it softly' }),
]) });
export const CAST = Object.freeze([
  part('translation by the code', 'string', 'thread', 'cord', 'each triplet of the messenger fixes one fold, by a book of 64', 'a thread folded one inch per triplet', 'zen.code',
    'a codon names an amino acid, not a fold; real chains fold as a whole'),
  part('reading a koan', 'needle', 'brass', 'cord', 'transcription and translation, one triplet at a time', 'a brass pointer moving along the signs', 'zen.code',
    'the pointer reads; in a cell no one reads, molecules meet'),
  part('a formal system of string', 'twine', 'thread', 'cradle', 'axioms and rules make theorems without end', 'thread figures made from five holds by three moves', 'zen.cradle',
    'real string figures are few and undone; theorems once derived stay'),
  part('the tilde', 'bead', 'gold', 'cradle', 'a knot at one end denies the figure; two knots cancel', 'gold beads at the ends of knotted figures', 'zen.cradle',
    'a knot is a thing on a string; a tilde is a sign the rules read'),
  part('one structure in three worlds', 'signet ring', 'stone', 'signet', 'koan, TNT and the cell share a pattern row by row', 'one stone signet pressed into wax, chalk and snow', 'zen.signet',
    'the three worlds were not made from one seal; they were found to share a pattern'),
]);

const MESSENGERS = Array.from({ length: 30 }, (_, k) => 'AUG' + Array.from({ length: 1 + (k % 6) }, (_, i) => codon((k * 13 + i * 29 + 5) % 64)).filter((c) => c !== 'UAA').join('') + 'UAA');
export const PROOFS = Object.freeze({
  'zen.code': P('all 64 triplets fold to 64 different folds and read back to themselves; 30 messengers translate and back-translate to themselves; random cords with an angle outside the book are refused, and TORTUE is TUTOR with one E', () => {
    let cases = 0; const seen = new Set();
    for (let i = 0; i < 64; i += 1) { cases += 1; const t = codon(i); const f = fold(t); const key = `${f.dir}${f.bend}${f.twist}`; if (seen.has(key) || unfold(f) !== t || codonIndex(t) !== i) return fail(cases, t); seen.add(key); }
    for (const m of MESSENGERS) { cases += 1; if (backTranslate(translate(m)) !== m) return fail(cases, m); }
    for (const c of RANDOM_CORDS) { cases += 1; const odd = c.some((f) => !BENDS.includes(f.bend)); if (odd !== (readCord(c) === 'unreadable')) return fail(cases, 'cord'); }
    cases += 1; if (sortedLetters('TORTUE') !== sortedLetters('TUTORE')) return fail(cases, 'anagram');
    return { ok: true, cases };
  }),
  'zen.cradle': P('closing five holds under three moves and the law of two knots to four moves gives over 20 figures, every one with an even number of knots, none together with its knotted twin, and neither Baso figure', () => {
    let cases = 0;
    for (const s of ALL) { cases += 1; if (knots(s) % 2 || ALLSET.has('~' + s)) return fail(cases, s); }
    cases += 1; if (ALL.length < 20 || ALLSET.has(BASO) || ALLSET.has('~' + BASO)) return fail(cases, 'count or Baso');
    return { ok: true, cases };
  }),
  'zen.signet': P('the correspondence has nine rows, each with three cells marked present, open or none and a chapter; only Buddha-nature is open in both other worlds', () => {
    let cases = 0;
    for (const r of SIGNET) for (const c of [r.koan, r.tnt, r.life]) { cases += 1; if (!c[0] || !['present', 'open', 'none'].includes(c[1])) return fail(cases, c[0]); }
    cases += 1; if (SIGNET.filter((r) => r.tnt[1] === 'open' && r.life[1] === 'open').map((r) => r.koan[0]).join() !== 'Buddha-nature') return fail(cases, 'open row');
    return { ok: true, cases };
  }, { cases: 28, domain: 'the nine rows of the table, three cells each, and the open row' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Genetic code; Central dogma of molecular biology; String figure, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Genetic_code',
  note: 'A deep dive planned for a Zen station that has no episode, hosted on episode 12 and branching from "MIU-numbers". The 64-fold code and the string system are our own toys, labelled as models; every count, read and table cell is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
