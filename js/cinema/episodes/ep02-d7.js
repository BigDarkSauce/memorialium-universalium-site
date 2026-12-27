/**
 * Episode 2, deep dive 7: "One poem on three looms" (plan s4.dv8, docs/rebuild/geb-study/coverage/s4.json; the English French
 * German Suite, in our words). It branches from the second reading. Three looms weave seven rows of four threads each,
 * stanza by stanza, in three colours, the first row woven again at the end. Three stone ponds: a pebble named for a coined
 * word sets lily pads bobbing, the English ones as the book lists them, the French and German ones as our proposals. A
 * figure cast in bronze, chalk and root: outlines overlay, hands differ. The pq gears mesh tooth for tooth beside three
 * cloths that match only in places. No line of either translation is shown; only counts and single coined words.
 */
import { span } from '../../core/cinema/timeline.js';
import { string, interpret, isTheorem, theorems, parse } from '../../core/geb/pq.js';
import { VERSIONS, printed, ASSOC, overlap, LEVELS, PAIRS, cells, COINAGES, uniformRule } from '../../core/geb/suite-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { boxPoint } from './ep02-signs.js';

// phone: what a 390 px phone shows at this key ({ look, span }, docs/MAKING-OBJECTS.md "On a phone"); desktop ignores it
const V = (at, pos, look, s = 6.0, phone = null) => ({ at, pos, look, span: s, ...(phone ? { phone } : {}) });
const PH = (look, span) => ({ look, span });
const PH_LOOMS = PH([0, 0.1, 0], 4.8); const PH_PONDS = PH([0, -1.5, 0], 4.2); const PH_CASTS = PH([0, -0.4, 0], 4.6); const PH_GEARS = PH([0, 0.1, 0], 4.0);
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));
const TAU = Math.PI * 2;

// ---- computed --------------------------------------------------------------------------------------------------------
const PR = printed();
const WORDS = Object.keys(ASSOC);
const OV = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => ({ a: WORDS[i], b: WORDS[j], ...overlap(ASSOC[WORDS[i]].pads, ASSOC[WORDS[j]].pads) }));
const CELLS = cells();
const T30 = theorems(8).slice(0, 30);
const COLORS = ['#3a6ab0', '#b03a3a', '#c8a030'];

// ---- looms -----------------------------------------------------------------------------------------------------------
const LX = [-1.55, 0, 1.55]; const LW = 1.25;
const rowY = (s, l) => 1.45 - s * 0.42 - l * 0.08;
function loom(k) {
  const x = LX[k];
  return [
    { id: `loom${k}-postA`, kind: 'bar', material: 'brass', channel: 1, a: [x - LW / 2 - 0.05, FLOOR, 0], b: [x - LW / 2 - 0.05, 1.75, 0], thick: 0.04, g: 60 },
    { id: `loom${k}-postB`, kind: 'bar', material: 'brass', channel: 1, a: [x + LW / 2 + 0.05, FLOOR, 0], b: [x + LW / 2 + 0.05, 1.75, 0], thick: 0.04, g: 60 },
    { id: `loom${k}-top`, kind: 'bar', material: 'brass', channel: 1, a: [x - LW / 2 - 0.1, 1.7, 0], b: [x + LW / 2 + 0.1, 1.7, 0], thick: 0.045, g: 50 },
    { id: `loom${k}-bottom`, kind: 'bar', material: 'brass', channel: 1, a: [x - LW / 2 - 0.1, -1.55, 0], b: [x + LW / 2 + 0.1, -1.55, 0], thick: 0.045, g: 50 },
    { id: `loom${k}-warp`, kind: 'grid', material: 'root', channel: 1, tint: '#5a4630', xs: Array.from({ length: 11 }, (_, i) => x - LW / 2 + (i * LW) / 10), ys: [-1.55, 1.7], z: -0.02, thick: 0.006, g: 120 },
  ];
}
const stanza = (k, s, from) => ({ id: `st${k}.${s}`, kind: 'tubes', material: 'thread', channel: 2, tint: s === 6 ? '#e8d8a0' : COLORS[k], straight: true, paths: [0, 1, 2, 3].map((l) => [[LX[k] - LW / 2, rowY(s, l), 0.02], [LX[k] + LW / 2, rowY(s, l), 0.02]]), thick: 0.028, from, g: 120 });

// ---- ponds -----------------------------------------------------------------------------------------------------------
const PX = [0, -1.0, 1.0]; const PZ = [0.95, -0.75, -0.75];
const PADS = (k) => { const own = ASSOC[WORDS[k]].pads; const other = ['stone', 'water', 'reed'].slice(0, 6 - own.length); return [...own, ...other].slice(0, 6); };
const padAt = (k, i) => { const a = (i / 6) * TAU + 0.3; return [PX[k] + 0.55 * Math.cos(a), FLOOR + 0.06, PZ[k] + 0.55 * Math.sin(a)]; };

// ---- casts -----------------------------------------------------------------------------------------------------------
const figure = (id, x, material, tint, arm, from, to, z = 0) => {
  const t = tint ? { tint } : {};
  return [
    { id: `${id}-body`, kind: 'bar', material, channel: 2, ...t, a: [x, -0.9, z], b: [x, 0.5, z], thick: 0.16, from, to, g: 120 },
    { id: `${id}-head`, kind: 'bar', material, channel: 2, ...t, a: [x, 0.52, z], b: [x, 0.95, z], thick: 0.15, from, to, g: 60 },
    { id: `${id}-legL`, kind: 'bar', material, channel: 2, ...t, a: [x - 0.08, -0.9, z], b: [x - 0.2, -1.75, z], thick: 0.07, from, to, g: 50 },
    { id: `${id}-legR`, kind: 'bar', material, channel: 2, ...t, a: [x + 0.08, -0.9, z], b: [x + 0.2, -1.75, z], thick: 0.07, from, to, g: 50 },
    { id: `${id}-armL`, kind: 'bar', material, channel: 3, ...t, a: [x - 0.12, 0.35, z], b: [x - 0.12 - 0.45 * Math.cos(arm), 0.35 + 0.45 * Math.sin(arm), z + 0.05], thick: 0.06, from, to, g: 40 },
    { id: `${id}-armR`, kind: 'bar', material, channel: 3, ...t, a: [x + 0.12, 0.35, z], b: [x + 0.12 + 0.45 * Math.cos(arm * 0.6), 0.35 - 0.45 * Math.sin(arm * 0.6), z + 0.05], thick: 0.06, from, to, g: 40 },
  ];
};
const CASTS = [['bronze', 'brass', '#9a6a3a', 0.4], ['chalk', 'chalk', null, -0.3], ['root', 'root', null, 1.0]];

export const PLAY = Object.freeze({
  id: 'ep02d7',
  title: 'One poem on three looms',
  scenes: [
    {
      id: 'looms', dur: 30, title: 'Three looms',
      beats: [
        { at: 0.4, say: 'A suite: one dance in three national styles. Here, one poem, three times.' },
        { at: 5.6, say: 'Carroll\'s Jabberwocky, stanza by stanza, beside a French and a German version.' },
        { at: 10.8, say: 'Seven quatrains each; the last repeats the first, as a dance returns.' },
        { at: 16.0, say: 'So twenty-one printed quatrains, in seven groups of three.' },
        { at: 21.2, say: 'Anyone can check form; only a speaker can judge effect.', concept: 'form and effect' },
        { at: 25.6, say: 'No characters speak: readers run the experiment on their own minds.' },
      ],
      camera: [V(3, [0, 0.2, 7.8], [0, 0.0, 0], 5.0, PH_LOOMS), V(18, [0.4, 0.4, 7.4], [0, 0.1, 0], 4.8, PH_LOOMS), V(30, [-0.3, 0.2, 7.8], [0, 0.0, 0], 5.0, PH_LOOMS)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 6.0, dur: 2.0, stagger: 0.4, lift: 0.4 }, { at: 10.8, dur: 2.0, stagger: 0.4, lift: 0.4 }, { at: 14.6, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'ponds', dur: 30, title: 'Pebbles in three ponds',
      beats: [
        { at: 0.4, say: 'A coined word has no dictionary entry; it wakes neighbouring words.' },
        { at: 5.6, say: 'Slithy stirs slimy, slither, slippery, lithe and sly.', concept: 'exciters' },
        { at: 10.8, say: 'Lubricilleux leans on Latin lubricity: learned, where slithy is earthy.' },
        { at: 16.0, say: 'Schlichten is a real German word, to smooth, echoing slithy\'s sound.' },
        { at: 21.2, say: 'Grammar and story survive whole; each word\'s flavour is recreated, not copied.' },
        { at: 26.0, say: 'The French and German ripples here are our own proposals.' },
      ],
      camera: [V(3, [0, 2.4, 4.6], [0, -1.5, 0], 3.8, PH_PONDS), V(14, [0.3, 2.2, 4.4], [0.1, -1.5, 0], 3.6, PH_PONDS), V(30, [0, 2.4, 4.6], [0, -1.5, 0], 3.8, PH_PONDS)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 6.0, dur: 1.2, lift: 0.3 }, { at: 11.0, dur: 1.2, lift: 0.3 }, { at: 16.2, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'casts', dur: 30, title: 'One figure, three casts',
      beats: [
        { at: 0.4, say: 'French turns the Tumtum tree into a tree of repeated té: why?' },
        { at: 5.6, say: 'Tum-tum sounds childish and drummed in English; a French doubling keeps that.' },
        { at: 10.8, say: 'German scrambles a verb\'s word order, echoing an inversion one line before.' },
        { at: 16.0, say: 'Unfaithful word for word, faithful to the kind of effect.' },
        { at: 21.2, say: 'Same plot and stanzas, rhyme close, metre approximate, words only roughly.' },
        { at: 26.0, say: 'Drop any level, and it is no longer the same poem.' },
      ],
      camera: [V(3, [0, 0.1, 7.0], [0, -0.3, 0], 4.6, PH_CASTS), V(18, [0.6, 0.2, 6.4], [0, -0.3, 0], 4.2, PH_CASTS), V(30, [0, 0.1, 7.0], [0, -0.3, 0], 4.6, PH_CASTS)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 15.8, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'gears', dur: 31, title: 'Exact gears, partial cloths',
      beats: [
        { at: 0.4, say: 'The pq gears mesh exactly: each symbol one counterpart, each theorem one sum.' },
        { at: 5.6, say: 'A translation is a bundle of partial matches at different levels.', concept: 'partial isomorphism' },
        { at: 10.8, say: 'Exact for stanza and story, close for grammar, loose for coinages.' },
        { at: 16.0, say: 'An exact translation would wake the same associations: impossible, networks differ.' },
        { at: 21.2, say: 'Yet readers\' networks share a rough shape, so rough equivalence works.' },
        { at: 26.0, say: 'The suite stages Chapter XII\'s question before the chapter answers it.' },
      ],
      camera: [V(3, [0, 0.2, 7.2], [0, 0.0, 0], 4.2, PH_GEARS), V(16, [0.5, 0.2, 6.8], [0.1, -0.2, 0], 4.0, PH_GEARS), V(31, [0, 0.2, 7.2], [0, 0.0, 0], 4.2, PH_GEARS)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.4, lift: 0.3 }],
    },
  ],
});

const SETS = {
  looms: {
    layout: () => [
      ...[0, 1, 2].flatMap(loom),
      ...[0, 1, 2].flatMap((k) => [0, 1, 2].map((s) => stanza(k, s, 1))),
      ...[0, 1, 2].flatMap((k) => [3, 4, 5].map((s) => stanza(k, s, 2))),
      ...[0, 1, 2].map((k) => stanza(k, 6, 3)),
      { id: 'echo', kind: 'cloud', material: 'light', body: false, from: 3, g: 300, k: 1.0, points: (j) => { const k = j % 3; const u = (j * 0.618) % 1; return [LX[k] - LW / 2 + LW * u, rowY(0, 1.5) - (rowY(0, 1.5) - rowY(6, 1.5)) * ((j * 0.7548) % 1), 0.15]; } },
    ],
    labels: (local, end) => [
      ...VERSIONS.map((v, k) => ({ id: `v${k}`, text: v.lang, at: [LX[k], 2.05, 0.1], tone: 'light', size: 'xs', alpha: end(1.2 + 0.4 * k) })),
      { id: 'cnt', text: `${PR.quatrains} quatrains, ${PR.lines} lines, ${PR.groups} groups of three`, at: [0, -1.95, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 16.4, 17.0, 29.0, 29.6) },
      { id: 'rep', text: 'stanza 7 = stanza 1', at: [0, -1.95, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 11.2, 11.8, 16.0, 16.4) },
    ],
  },
  ponds: {
    layout: (local) => {
      const out = [];
      [0, 1, 2].forEach((k) => {
        out.push({ id: `pond${k}`, kind: 'water', material: 'water', channel: 1, pos: [PX[k], FLOOR + 0.03, PZ[k]], radius: 0.72, ripple: [PX[k], PZ[k], 6.0 + 5.2 * k, 0.8], g: 200 });
        out.push({ id: `rim${k}`, kind: 'spheres', material: 'stone', channel: 1, points: Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * TAU; return [PX[k] + 0.82 * Math.cos(a), FLOOR + 0.05, PZ[k] + 0.82 * Math.sin(a)]; }), radius: 0.1, g: 200 });
        PADS(k).forEach((w, i) => {
          const p = padAt(k, i); const hit = i < ASSOC[WORDS[k]].pads.length; const bob = hit ? 0.05 * Math.sin(local * 5 + i) * lit(local, 6.0 + 5.2 * k, 6.8 + 5.2 * k) : 0;
          out.push({ id: `pad${k}.${i}`, kind: 'disc', material: 'wax', channel: 2, tint: hit ? '#5a9a40' : '#2a4a24', pos: [p[0], p[1] + bob, p[2]], radius: 0.12, thick: 0.02, rot: [Math.PI / 2, 0, 0], g: 30 });
        });
        out.push({ id: `pebble${k}`, kind: 'spheres', material: 'stone', channel: 3, tint: '#cfc6b8', points: [[PX[k], FLOOR + 0.12, PZ[k]]], radius: 0.09, from: k + 1, g: 40 });
        out.push({ id: `glow${k}`, kind: 'cloud', material: 'light', body: false, from: k + 1, g: 200, k: 1.0, points: (j) => { const i = j % ASSOC[WORDS[k]].pads.length; const p = padAt(k, i); const a = j * 2.4; const r = 0.12 * ((j * 0.618) % 1); return [p[0] + r * Math.cos(a), p[1] + 0.06, p[2] + r * Math.sin(a)]; } });
      });
      return out;
    },
    labels: (local, end) => [
      ...WORDS.map((w, k) => ({ id: `w${k}`, text: `${w}${k ? ' (proposed)' : ''}`, at: [PX[k], FLOOR + 1.0, PZ[k]], tone: k ? 'light' : 'gold', size: 'xs', alpha: end(6.0 + 5.2 * k) })),
      ...ASSOC.slithy.pads.map((p, i) => ({ id: `e${i}`, text: p, at: [padAt(0, i)[0], FLOOR + 0.35, padAt(0, i)[2]], tone: 'gold', size: 'xs', alpha: lit(local, 7.0 + 0.3 * i, 7.6 + 0.3 * i, 10.4, 11.0) })),
      { id: 'ov', text: OV.map((o) => `${o.a.slice(0, 5)}–${o.b.slice(0, 5)} ${Math.round(100 * o.share)}%`).join(' · '), at: [0, FLOOR + 2.05, -0.75], tone: 'light', size: 'xs', alpha: end(21.6) },
    ],
  },
  casts: {
    layout: () => [
      { id: 'plinth', kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR + 0.08, 0], size: [4.4, 0.16, 1.0], g: 200 },
      ...CASTS.flatMap(([n, m, tint, arm], i) => figure(`a${n}`, -1.4 + 1.4 * i, m, tint, arm, 0, 1)),
      ...CASTS.flatMap(([n, m, tint, arm], i) => figure(`b${n}`, 0.012 * (i - 1), m, tint, arm, 1, Infinity, 0.3 - 0.35 * i)),
    ],
    labels: (local, end) => [
      ...CASTS.map(([n], i) => ({ id: `c${i}`, text: n, at: [-1.4 + 1.4 * i, -1.95, 0.6], tone: 'light', size: 'xs', alpha: lit(local, 1.6, 2.2, 15.6, 16.2) })),
      { id: 'te', text: 'our guess: the doubling, not the letters', at: [0, 1.45, 0.3], tone: 'dim', size: 'xs', alpha: lit(local, 6.0, 6.6, 15.4, 16.0) },
      { id: 'over', text: 'outlines coincide; the hands differ', at: [0, 1.45, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 17.6, 18.2, 21.0, 21.6) },
      ...LEVELS.map((l, i) => ({ id: `lv${i}`, text: `${l.level}: ${PAIRS.map((p) => (CELLS.find((c) => c.level === l.level && c.pair === p.join('–')).match === 'same' ? '✓' : CELLS.find((c) => c.level === l.level && c.pair === p.join('–')).match === 'close' ? '≈' : '✗')).join(' ')}`, at: [1.55, 1.25 - 0.28 * i, 0.4], tone: l.of() === 'same' ? 'gold' : l.of() === 'close' ? 'light' : 'ember', size: 'xs', alpha: end(21.4 + 0.3 * i) })),
    ],
  },
  gears: {
    layout: (local) => {
      const a = 0.4 * local; const out = [
        { id: 'gL', kind: 'gear', material: 'brass', channel: 2, pos: [-0.62, 1.05, 0], radius: 0.6, teeth: 10, angle: a, thick: 0.16, g: 220 },
        { id: 'gR', kind: 'gear', material: 'brass', channel: 2, pos: [0.62, 1.05, 0], radius: 0.6, teeth: 10, angle: -a + Math.PI / 10, thick: 0.16, g: 220 },
        { id: 'gL-axle', kind: 'bar', material: 'iron', channel: 2, a: [-0.62, 1.05, -0.1], b: [-0.62, 1.05, 0.11], thick: 0.06, g: 20 },
        { id: 'gR-axle', kind: 'bar', material: 'iron', channel: 2, a: [0.62, 1.05, -0.1], b: [0.62, 1.05, 0.11], thick: 0.06, g: 20 },
        // a board standing on the floor: the gears turn on it, the plaque is fixed to it, the cloths hang against it
        { id: 'board', kind: 'slab', material: 'wood', channel: 1, tint: '#3a2a1c', pos: [0, (FLOOR + 1.8) / 2, -0.16], size: [2.8, 1.8 - FLOOR, 0.12], g: 300 },
        { id: 'plq', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.05, 0], size: [2.4, 0.4, 0.08], g: 150 },
      ];
      const k = Math.min(T30.length - 1, Math.floor(local / 1.0)); const s = T30[k];
      out.push({ id: 'pqT', kind: 'text', text: `${s}  ${parse(s).x}+${parse(s).y}=${parse(s).z}`, font: 'mono', height: 0.12, material: 'gold', channel: 3, pos: [0, 0.04, 0.16], grains: false });
      // three cloths, each a patch of threads: the patches that match glow on all three
      [0, 1, 2].forEach((c) => {
        const x0 = -1.15 + c * 0.8; const rows = 7;
        for (let r = 0; r < rows; r += 1) {
          const match = r < 3; const loose = r >= 5;
          out.push({ id: `cl${c}.${r}`, kind: 'tubes', material: 'thread', channel: 2, tint: match ? COLORS[c] : loose ? ['#6a5040', '#40506a', '#5a6a40'][(c + r) % 3] : '#8a7a60', paths: [Array.from({ length: 8 }, (_, i) => [x0 + (i / 7) * 0.7, -0.5 - r * 0.19 + (loose ? 0.05 * Math.sin(i * (c + 2) + r) : 0), 0.0])], thick: 0.035, g: 60 });
        }
      });
      out.push({ id: 'match', kind: 'cloud', material: 'light', body: false, from: 1, g: 300, k: 1.1, points: (j) => boxPoint(j, [-1.2, 1.2], [-0.95, -0.42], [0.06, 0.12]) });
      return out;
    },
    labels: (local, end) => [
      { id: 'ex', text: '30 theorems: one sum each, and back', at: [0, 1.95, 0.3], tone: 'gold', size: 'xs', alpha: end(1.6) },
      { id: 'mx', text: 'story, stanza: exact', at: [0, -0.3, 0.3], tone: 'gold', size: 'xs', alpha: end(11.2) },
      { id: 'lo', text: `${COINAGES.length} coinages: no single rule in ${['fr', 'de'].filter((l) => uniformRule(l) === null).length} of 2 languages`, at: [0, -1.95, 0.3], tone: 'ember', size: 'xs', alpha: end(12.0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Jabberwocky (Lewis Carroll, 1871, public domain); Jabberwocky, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Jabberwocky',
  note: 'A deep dive of episode 2 (the English French German Suite, in our words). No line of Warrin\'s French (1931) or Scott\'s German (1872) is shown; only counts and single coined words. The French and German associations are our proposals.',
});

export const PROOFS = Object.freeze({
  'jab.counts': P('three versions of seven quatrains each, interleaved, make 21 printed quatrains in 7 groups of three, 84 lines; in each the seventh stanza is the first again', () => {
    let cases = 0;
    for (const v of VERSIONS) { cases += 1; if (v.stanzas !== 7 || v.lines !== 4 || v.repeats[0] !== 0 || v.repeats[1] !== 6) return fail(cases, v.lang); }
    cases += 1; const p = printed(); if (p.quatrains !== 21 || p.groups !== 7 || p.lines !== 84) return fail(cases, 'counts');
    return { ok: true, cases };
  }, { cases: 4, domain: 'the three versions and their interleaving' }),
  'jab.ponds': P('the pad sets of slithy and the two proposals overlap pairwise, each pair sharing some pads and missing others; no two sets are equal', () => {
    let cases = 0;
    for (const o of OV) { cases += 1; if (!(o.share > 0 && o.share < 1) || overlap(ASSOC[o.b].pads, ASSOC[o.a].pads).share !== o.share) return fail(cases, `${o.a}/${o.b}`); }
    return { ok: true, cases };
  }, { cases: 3, domain: 'the three pairs of ponds' }),
  'jab.levels': P('the match table has 5 levels by 3 pairs: stanzas, lines and story order the same in all, rhyme and metre close, words differing in all', () => {
    let cases = 0;
    for (const c of CELLS) {
      cases += 1; const want = ['stanzas', 'lines', 'story order'].includes(c.level) ? 'same' : c.level === 'words' ? 'differs' : 'close';
      if (c.match !== want) return fail(cases, `${c.level} ${c.pair}`);
    }
    return { ok: true, cases };
  }, { cases: 15, domain: 'five levels by three pairs of versions' }),
  'jab.iso': P('30 pq theorems each read as one true sum and back, an exact map; the seven coined words follow no single rule in either translation', () => {
    let cases = 0;
    for (const s of T30) { cases += 1; const { x, y, z } = parse(s); if (!isTheorem(s) || x + y !== z || string(x, y, z) !== s || interpret(s) !== `${x} plus ${y} equals ${z}`) return fail(cases, s); }
    cases += 1; if (uniformRule('fr') !== null || uniformRule('de') !== null || COINAGES.length !== 7) return fail(cases, 'a single rule');
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Looms, ponds and casts', anchors: Object.freeze([
  Object.freeze({ noun: 'loom', shares: 'weaves the same pattern of rows in any colour of thread' }),
  Object.freeze({ noun: 'pebble', shares: 'a small drop that stirs whatever floats nearby' }),
  Object.freeze({ noun: 'bronze', shares: 'cast from a model, it keeps the outline and changes the surface' }),
]) });

export const CAST = Object.freeze([
  part('the poem\'s structure', 'loom', 'thread', 'looms', 'seven quatrains, the first repeated, in each version', 'three looms weaving seven rows of four threads, the first row again at the end', 'jab.counts',
    'the looms cannot read; the reader must supply the language'),
  part('a coined word as exciter', 'pebble', 'stone', 'ponds', 'a word with no entry that wakes neighbouring words', 'a pebble that sets certain lily pads bobbing', 'jab.ponds',
    'association is not distance on water, and the French and German pads are our proposals'),
  part('levels of sameness', 'bronze', 'brass', 'casts', 'versions matching in outline and story but not in surface words', 'one figure cast in bronze, chalk and root, outlines overlaying', 'jab.levels',
    'the translators copied no common model but the English, and a statue has no story'),
  part('exact against partial isomorphism', 'gear', 'brass', 'gears', 'pq\'s exact map against a bundle of partial word maps', 'meshed gears beside cloths that match only in places', 'jab.iso',
    'for the poems there are many partial maps, none exact; these data prove nothing by themselves'),
  part('the networks the words wake', 'ripple', 'water', 'ponds', 'the neighbourhood a word stirs in a speaker\'s mind', 'rings spreading over a pond from a dropped pebble', 'jab.ponds',
    'a pond has one surface; each reader carries their own network'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
