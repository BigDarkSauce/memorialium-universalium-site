/**
 * Episode 4, deep dive 4: "Where the meaning hides: the glass, the chart and the record" (plan s2.dv1,
 * docs/rebuild/geb-study/coverage/s2.json; Chapter IV, sections 1 to 4, in our words). It branches from the goblet. A bell
 * rings in a jar until the air is pumped out, as a word means only through its mapping; a record's grooves become sound
 * (Level One) and the sound shakes whatever stands in the room (Level Two); the goblet adds links, letters to notes to
 * sounds, and B-A-C-H breaks the glass tuned to B on its last letter; the chart of the dialogue onto Gödel's theorem lights
 * row by row while a retuned glass is broken again and stands up again, for nothing breaks in the theorem; and a map of the
 * room on a drafting table, whose truths outrun its theorems by the reading chosen. Every number is computed
 * (js/core/geb/consistency-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { strings, READ, pqTheorem, pqString, axiomsOnly, swing, breaks, LIMIT, bach, PLAYERS, verdictOf, recordFor, play } from '../../core/geb/consistency-cinema.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at, board } from './ep01-parts.js';
import { phonograph, goblet, table, ripples, shards, SEAT } from './ep04-parts.js';
import { up as onRods, withRods } from './ep01-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a drawn thread curves to the bell';

const up = (l, a, b) => span(l, a, b);

// ---- computed ---------------------------------------------------------------------------------------------------------
const S27 = strings(3);
const TRUE27 = S27.filter((s) => READ.equals(...s)).length;
const RECORDS = Object.freeze(Array.from({ length: 24 }, (_, i) => 400 + 20 * i));
const GLASS = 600; const OTHER = 440;
const BACH = bach(); const B_NAT = BACH[3].hz;
export const CHART = Object.freeze([
  ['player', 'formal system'], ['blueprint', 'axioms and rules'], ['record', 'string'], ['playable', 'theorem'],
  ['unplayable', 'nontheorem'], ['sound', 'true statement'], ['title', 'meaning of G'],
]);
const unproved = (r) => S27.filter((s) => READ[r](...s) && !axiomsOnly(...s));

// ---- scene 1: the bell jar ---------------------------------------------------------------------------------------------
const JAR = [-1.3, -0.35, 0];

// ---- scene 2 ---------------------------------------------------------------------------------------------------------------
const sweepAt = (l) => RECORDS[Math.min(9, Math.max(0, Math.floor((l - 11.6) / 0.08)))];
const noteAt = (l) => Math.min(3, Math.max(0, Math.floor((l - 23.2) / 1.25)));

export const PLAY = Object.freeze({
  id: 'ep04d4',
  title: 'Where the meaning hides',
  scenes: [
    {
      id: 'belljar', dur: 34, title: 'A bell in a jar',
      beats: [
        { at: 0.4, say: 'Meaning lives in a mapping from marks to things, not in the marks.' },
        { at: 5.8, say: 'A pq string needs one short link: p is plus, q is equals.' },
        { at: 11.4, say: 'Pump the air out: the clapper still strikes, the ringing fades.' },
        { at: 17.0, say: 'A collision is silent without its medium; a word, without its mapping.' },
        { at: 22.6, say: 'Explicit: the mapping is so short or familiar we look through it.' },
        { at: 28.2, say: 'Language is a looser isomorphism: many senses, context, a brain.' },
      ],
      camera: phonedAt([at(3, [0, 0.8, 9.0], [0, 0.0, 0], 6.8), at(14, [-0.9, 0.4, 7.0], [-1.1, -0.2, 0], 5.2), at(24, [0.6, 0.8, 8.4], [0.4, 0.0, 0], 6.4), at(34, [0, 0.9, 9.0], [0, 0.0, 0], 6.8)], [[0, [-0.3, 0, 0], 6.6], [6.2, [1.6, 0.4, 0], 3.2], [11.8, [-0.3, 0, 0], 6.6], [23.0, [0.3, -0.3, 0.2], 5.0], [28.6, [-0.3, 0, 0], 6.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.0, dur: 1.6, lift: 0.4 }, { at: 20.2, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'levels', dur: 34, title: 'Two levels, then three links',
      beats: [
        { at: 0.4, say: 'Level One: the pin turns groove shapes into sound in the air.' },
        { at: 5.8, say: 'Level Two: that sound shakes whatever stands in the room.' },
        { at: 11.4, say: 'Twenty-four records sweep past a 600 hertz glass: only 600 breaks it.' },
        { at: 17.0, say: 'The goblet adds links: letters to notes, notes to sounds.' },
        { at: 22.6, say: 'In German, B is B flat and H is B natural.' },
        { at: 28.2, say: 'B flat, A, C, B: the glass tuned to B breaks on H.' },
      ],
      camera: phonedAt([at(3, [0, 0.9, 9.2], [0, -0.1, 0], 6.8), at(12, [1.0, 0.5, 7.6], [0.9, -0.3, 0], 5.6), at(22, [0.2, 0.8, 8.6], [0.4, -0.1, 0], 6.4), at(34, [0.8, 0.5, 7.6], [0.8, -0.3, 0], 5.6)], [[0, [-2.0, -0.2, 0], 3.6], [6.2, [0.3, -0.1, 0], 5.0], [17.6, [-0.6, -0.3, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.4, dur: 0.8, lift: 0.4 }, { at: 17.2, dur: 2.4, stagger: 0.4, lift: 0.6 }, { at: 27.4, dur: 0.8, lift: 0.4 }],
    },
    {
      id: 'chart', dur: 34, title: 'The chart',
      beats: [
        { at: 0.4, say: 'Each half of the dialogue charts onto Gödel\'s theorem, row by row.' },
        { at: 5.8, say: 'A player is a system; a record a string; playable, a theorem.' },
        { at: 11.4, say: 'A sound is a true statement; the fatal title, the meaning of G.' },
        { at: 17.0, say: 'Retune the glass: a record cut for its new note breaks it too.' },
        { at: 22.6, say: 'Low fidelity is safe but incomplete; a perfect player is impossible.' },
        { at: 28.2, say: 'In Gödel nothing breaks: a truth simply goes unproved.' },
      ],
      camera: phonedAt([at(3, [0, 1.2, 9.4], [-0.3, 0.2, 0], 7.0), at(14, [-0.6, 0.9, 8.2], [-0.5, 0.3, 0], 6.6), at(24, [0.6, 0.6, 8.4], [0.4, -0.3, 0], 6.2), at(34, [0, 1.0, 9.4], [-0.3, 0.0, 0], 7.0)], [[0, [-0.6, 0.5, -0.2], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 0.8, lift: 0.4 }, { at: 14.6, dur: 1.6, lift: 0.5 }, { at: 20.6, dur: 0.8, lift: 0.4 }, { at: 28.4, dur: 2.0, lift: 0.6 }],
    },
    {
      id: 'expect', dur: 34, title: 'What was expected',
      beats: [
        { at: 0.4, say: 'Mathematicians expected every truth to be a theorem. In 1931, no.' },
        { at: 5.8, say: 'Truth outruns theoremhood: a defect only if we expected the impossible.' },
        { at: 11.4, say: 'A map of the room lies on the table, a smaller map on it.' },
        { at: 17.0, say: 'Which truths go unproved depends on the reading we choose.' },
        { at: 22.6, say: 'The romantic reading: the drawing hand stands outside every map.' },
        { at: 28.2, say: 'Yet a machine\'s arm can map the hand too. Minds stay an open question.' },
      ],
      camera: phonedAt([at(3, [0, 2.8, 7.6], [0, -0.8, 0], 6.4), at(14, [0.6, 3.6, 5.0], [0.4, -0.9, 0], 4.6), at(24, [-1.2, 2.4, 7.2], [-0.4, -0.6, 0], 6.4), at(34, [0.6, 2.8, 7.8], [0.0, -0.6, 0], 6.8)], [[0, [0, -0.7, 0], 5.0], [11.8, [0.8, -0.7, 0.3], 3.0], [17.4, [0, -0.7, 0], 5.0], [23.0, [-1.9, -0.6, 0.4], 3.8], [28.6, [-2.0, -0.3, -0.3], 4.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 11.6, dur: 2.0, stagger: 0.4, lift: 0.5 }, { at: 27.8, dur: 1.6, lift: 0.5 }],
    },
  ],
});

// the room's map, drawn on the table: an outline and smaller copies of it toward the table's place
const ROOM = (c, w, h) => [[c[0] - w, c[1], c[2] - h], [c[0] + w, c[1], c[2] - h], [c[0] + w, c[1], c[2] + h], [c[0] - w, c[1], c[2] + h], [c[0] - w, c[1], c[2] - h]];
const edges = (pts, o) => pts.slice(1).map((b, i) => ({ kind: 'bar', material: 'chalk', channel: 3, a: pts[i], b, thick: o.thick, g: o.g, ...(o.from !== undefined ? { from: o.from } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) }));
const nest = (k) => { let c = [0, -0.66, 0]; let w = 1.9; let h = 1.1; for (let i = 0; i < k; i += 1) { c = [c[0] + w * 0.35, c[1] + 0.002, c[2] + h * 0.2]; w *= 0.42; h *= 0.42; } return ROOM(c, w, h); };

const SETS = {
  belljar: set('bj', (l) => {
    const swingA = 0.35 * Math.sin(l * 6.2); const air = 1 - up(l, 12.2, 14.0) + up(l, 20.4, 22.0);
    const cl = [JAR[0] + 0.32 * Math.sin(swingA), JAR[1] + 0.05 - 0.32 * Math.cos(swingA), JAR[2]];
    return [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#4a4440', pos: [JAR[0], -1.35, 0], size: [2.2, 1.0, 1.4], g: 220 },
      { kind: 'spheres', material: 'glass', channel: 2, points: [[JAR[0], JAR[1] + 0.1, JAR[2]]], radius: 0.95, g: 260 },
      { id: 'bj-bell-dome', kind: 'bowl', material: 'brass', channel: 2, pos: [JAR[0], JAR[1] + 0.55, JAR[2]], radius: 0.42, depth: 0.5, rot: [Math.PI, 0, 0], g: 120 },
      // the bell hangs from the jar's crown on a thin brass hook; the clapper swings from the hook's foot
      { id: 'bj-bell-hook', kind: 'bar', material: 'brass', channel: 2, a: [JAR[0], JAR[1] + 1.0, JAR[2]], b: [JAR[0], JAR[1] + 0.5, JAR[2]], thick: 0.015, g: 16 },
      { id: 'bj-bell-clapper', kind: 'bar', material: 'brass', channel: 2, a: [JAR[0], JAR[1] + 0.5, JAR[2]], b: cl, thick: 0.02, g: 30 },
      { id: 'bj-bell-ball', kind: 'spheres', material: 'brass', channel: 2, points: [cl], radius: 0.07, g: 30 },
      { id: 'bj-pump-pipe', kind: 'bar', material: 'iron', channel: 2, a: [JAR[0] - 1.13, -0.85, 0.2], b: [JAR[0] - 1.6, -0.85, 0.2], thick: 0.05, g: 40 },
      { id: 'bj-pump-body', kind: 'slab', material: 'iron', channel: 2, pos: [JAR[0] - 1.75, -0.35, 0.2], size: [0.3, 1.0, 0.3], g: 80 },
      ...[-1, 1].map((k) => ({ id: `bj-pump-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 2, a: [JAR[0] - 1.75 + k * 0.11, -0.85, 0.2], b: [JAR[0] - 1.75 + k * 0.16, -1.9, 0.2], thick: 0.022, g: 16 })),
      { id: 'bj-pump-rod', kind: 'bar', material: 'iron', channel: 2, a: [JAR[0] - 1.75, 0.15, 0.2], b: [JAR[0] - 1.75, 0.55 + 0.25 * Math.sin(l * 3) * up(l, 11.6, 12.2) * (1 - up(l, 19.6, 20.2)), 0.2], thick: 0.04, g: 30 },
      { kind: 'cloud', material: 'smoke', body: false, g: 300, k: 0.35, to: 1, points: (j) => { const a = j * 2.39996; const r = 0.8 * Math.cbrt((j * 0.618) % 1); const z = ((j * 0.7548) % 1) * 2 - 1; const q = Math.sqrt(1 - z * z); return [JAR[0] + r * q * Math.cos(a), JAR[1] + 0.1 + r * z, r * q * Math.sin(a)]; } },
      { kind: 'cloud', material: 'smoke', body: false, g: 300, k: 0.35, from: 2, points: (j) => { const a = j * 2.39996; const r = 0.8 * Math.cbrt((j * 0.618) % 1); const z = ((j * 0.7548) % 1) * 2 - 1; const q = Math.sqrt(1 - z * z); return [JAR[0] + r * q * Math.cos(a), JAR[1] + 0.1 + r * z, r * q * Math.sin(a)]; } },
      ripples([JAR[0], JAR[1] + 0.3, 0.4], { rings: 3, r0: 1.05, dr: 0.25, g: 280, arc: Math.PI * 0.8, dir: Math.PI / 2, to: 1 }),
      ripples([JAR[0], JAR[1] + 0.3, 0.4], { rings: 3, r0: 1.05, dr: 0.25, g: 280, arc: Math.PI * 0.8, dir: Math.PI / 2, from: 2 }),
      ...withRods('bj', [...onRods(board([1.6, 0.95, 0], ['--p---q-----'], { h: 0.26, ink: 'chalk', mat: 'stone' }), { spread: 0.4 }),
        { kind: 'tubes', material: 'thread', channel: 3, paths: [[[1.6, 0.62, 0.1], [1.6, 0.0, 0.1]]], thick: 0.02, g: 60 },
        ...onRods(board([1.6, -0.3, 0], ['2 + 3 = 5'], { h: 0.26, ink: 'gold', mat: 'iron' }), { spread: 0.3 })]),
      { kind: 'text', text: 'bell', font: 'serif', height: 0.34, material: 'chalk', channel: 3, pos: [1.6, -1.1, 0.4], g: 300 },
      { kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 3, paths: [[[1.2, -1.05, 0.4], [0.9, -1.2, 0.5], [0.6, -0.95, 0.6], [0.3, -0.7, 0.6], [-0.35, -0.3, 0.6]]], thick: 0.02, alpha: Math.max(0.15, air), float: 'a diagram: a thread drawn from the word to the bell it names', g: 90 },
    ];
  }, (l, end) => [
    lab('one', `one link · ${S27.length} strings, ${TRUE27} true, theorems the same ${S27.filter((s) => pqTheorem(...s)).length}`, [1.6, 1.6, 0], { tone: 'gold', size: 'xs', alpha: up(l, 6.2, 6.8) * (1 - up(l, 22.4, 23.0)) }),
    lab('air', 'air pumped out: struck, silent', [JAR[0], 1.0, 0], { tone: 'light', size: 'xs', alpha: up(l, 14.0, 14.6) * (1 - up(l, 20.2, 20.8)) }),
    lab('chain', 'ink → letters → words → senses → thing', [0.6, -1.55, 0.5], { tone: 'light', size: 'xs', alpha: up(l, 22.8, 23.4) * end(0) }),
    lab('loose', 'many senses · context · varies by reader', [0.2, 1.6, 0], { tone: 'gold', size: 'xs', alpha: up(l, 28.4, 29.0) * end(0) }),
  ]),
  levels: set('lv', (l) => {
    const shake = 0.04 * Math.sin(l * 50) * up(l, 11.4, 12.4); const tremble = 0.02 * Math.sin(l * 37) * up(l, 11.4, 12.4);
    const hNote = noteAt(l); const hShake = 0.05 * Math.sin(l * 50) * (hNote === 3 ? up(l, 27.0, 27.4) : 0);
    return [
      ...table(-1.0, { w: 6.4 }),
      ...phonograph([-2.1, -1.0, 0], { s: 0.95, to: 2, id: 'lv-player' }),
      ...goblet([0.6 + shake, -1.0 + SEAT, 0], { s: 1.0, to: 1, id: 'lv-glass600' }),
      shards([0.6, -0.98, 0.1], { from: 1, to: 2, g: 280 }),
      ...goblet([2.0 + tremble, -1.0 + SEAT, 0], { s: 1.15, to: 2, id: 'lv-glass440' }),
      ripples([-1.2, 0.3, 0], { rings: 4, g: 300, dir: 0, arc: Math.PI * 0.5, to: 2 }),
      // the goblet of B-A-C-H: letters on a brass plate, a bow, the glass tuned to B
      ...goblet([0.9 + hShake, -1.0 + SEAT, 0], { s: 1.2, wide: 1.1, from: 2, to: 3, id: 'lv-glassB' }),
      shards([0.9, -0.98, 0.1], { from: 3, g: 300 }),
      ...['B', 'A', 'C', 'H'].flatMap((ch, i) => [
        { kind: 'slab', material: 'stone', channel: 1, tint: '#2a2624', pos: [-2.4 + i * 0.6, -0.75, 0.3], size: [0.5, 0.5, 0.12], from: 2, g: 40 },
        { kind: 'text', text: ch, font: 'serif', height: 0.34, material: 'gold', channel: 3, pos: [-2.4 + i * 0.6, -0.78, 0.48], from: 2, g: 260 },
      ]),
      ripples([-0.6, -0.3, 0.3], { rings: 3, g: 240, dir: 0, arc: Math.PI * 0.5, from: 2 }),
    ];
  }, (l, end) => {
    const f = sweepAt(l); const n = noteAt(l); const note = BACH[n];
    return [
      lab('l1', 'Level One: groove → sound', [-2.0, 1.1, 0], { tone: 'gold', size: 'xs', alpha: up(l, 0.8, 1.4) * (1 - up(l, 16.8, 17.4)) }),
      lab('l2', 'Level Two: sound → shaking', [1.2, 1.1, 0], { tone: 'gold', size: 'xs', alpha: up(l, 6.2, 6.8) * (1 - up(l, 16.8, 17.4)) }),
      lab('sweep', `${f} Hz · swing ${swing(f, GLASS).toFixed(1)} (limit ${LIMIT})`, [0.6, 0.6, 0], { tone: 'light', size: 'xs', alpha: up(l, 11.6, 12.0) * (1 - up(l, 12.4, 12.6)) }),
      lab('only', `of ${RECORDS.length} records, breaks at ${RECORDS.filter((r) => breaks(r, GLASS)).join(', ')} only`, [0.6, 0.6, 0], { tone: 'ember', size: 'xs', alpha: up(l, 12.8, 13.4) * (1 - up(l, 16.8, 17.4)) }),
      lab('other', `the ${OTHER} Hz glass only trembles`, [2.0, -1.45, 0.5], { tone: 'light', size: 'xs', alpha: up(l, 13.4, 14.0) * (1 - up(l, 16.8, 17.4)) }),
      lab('german', 'B = B♭ · H = B natural', [-1.5, 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: up(l, 22.8, 23.4) * end(0) }),
      lab('note', `${note.letter} → ${note.name} ${note.hz} Hz · swing ${swing(note.hz, B_NAT).toFixed(1)}`, [0.9, 0.85, 0], { tone: n === 3 ? 'ember' : 'light', size: 'xs', alpha: up(l, 23.2, 23.6) * (1 - up(l, 31.4, 32.0)) }),
      lab('links', 'letters → notes → sounds → shaking', [0, 1.3, 0], { tone: 'light', size: 'xs', alpha: up(l, 17.8, 18.4) * end(0) }),
    ];
  }),
  chart: set('ch', (l) => {
    const lit = (i) => up(l, 5.8 + i * 1.6, 6.4 + i * 1.6);
    const out = [
      // the chart stands behind the table on two thin iron rods; the table on two stone legs
      { id: 'ch-chart-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3634', pos: [-1.55, 0.75, -0.55], size: [3.1, 2.5, 0.14], g: 260 },
      ...[-1, 1].map((k) => ({ id: `ch-chart-rod${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [-1.55 + k * 1.1, 0.0, -0.648], b: [-1.55 + k * 1.1, -1.9, -0.648], thick: 0.022, g: 18 })),
      { id: 'ch-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3a30', pos: [0.9, -1.15, 0], size: [5.6, 0.16, 1.2], g: 200 },
      ...[-1, 1].map((k) => ({ id: `ch-table-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#4a3a30', a: [0.9 + k * 2.5, -1.23, 0.3], b: [0.9 + k * 2.5, -1.9, 0.3], thick: 0.09, g: 40 })),
      shards([1.3, -1.05, 0.1], { from: 1, to: 2, g: 240 }),
      shards([1.3, -1.05, 0.1], { from: 3, to: 4, g: 240 }),
      ...goblet([1.3, -1.07 + SEAT, 0], { s: 0.95, to: 1, id: 'ch-glass3' }),
      ...goblet([1.3, -1.07 + SEAT, 0], { s: 1.05, wide: 1.2, tall: 0.8, from: 2, to: 3, id: 'ch-retuned' }),
      ...goblet([1.3, -1.07 + SEAT, 0], { s: 1.05, wide: 1.2, tall: 0.8, from: 4, id: 'ch-retuned2' }),
      ...goblet([0.3, -1.07 + SEAT, 0], { s: 1.15, id: 'ch-glass1' }), ...goblet([2.3, -1.07 + SEAT, 0], { s: 0.8, id: 'ch-glass5' }),
      ...phonograph([-1.4, -1.07, 0.3], { s: 0.6, horn: false, id: 'ch-player' }),
    ];
    CHART.forEach(([a, b], i) => {
      const y = 1.7 - i * 0.32;
      out.push({ kind: 'text', text: `${a.padEnd(11)}${b}`, font: 'mono', height: 0.17, align: 'left', material: lit(i) > 0.5 ? 'gold' : 'chalk', channel: 3, pos: [-2.95, y, -0.4], alpha: 0.35 + 0.65 * lit(i), g: 300, grains: false });
    });
    return out;
  }, (l, end) => [
    lab('cut', 'record cut at the third glass\'s note', [1.3, 2.35, 0], { tone: 'light', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 11.0, 11.6)) }),
    lab('again', 'retuned: a new record breaks it too', [1.3, 2.35, 0], { tone: 'ember', size: 'xs', alpha: up(l, 17.2, 17.8) * (1 - up(l, 22.4, 23.0)) }),
    lab('three', `${PLAYERS.filter((p) => verdictOf(p).own === 'broken').length} strong players break · ${PLAYERS.filter((p) => play(p, recordFor(p)) === 'missed').length} weak ones miss · 0 perfect`, [0.6, 2.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 22.8, 23.4) * (1 - up(l, 28.0, 28.6)) }),
    lab('stand', 'still standing: true, but not derivable here', [0.6, 2.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 30.4, 31.0) * end(0) }),
    lab('fugue', 'Art of the Fugue stops as B-A-C-H enters: a question', [-0.4, -2.05, 0.6], { tone: 'light', size: 'xs', alpha: up(l, 29.0, 29.6) * end(0) }),
  ]),
  expect: set('ex', (l) => {
    const draw = up(l, 11.6, 16.0);
    const out = [
      { id: 'ex-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4636', pos: [0, -0.8, 0], size: [4.6, 0.2, 2.8], g: 300 },
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => ({ id: `ex-table-leg${i < 0 ? 'L' : 'R'}${k < 0 ? 'B' : 'F'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#5a4636', a: [i * 2.0, -0.9, k * 1.1], b: [i * 2.0, -1.9, k * 1.1], thick: 0.07, g: 30 })),
      { kind: 'text', text: 'ROOM', font: 'serif', height: 0.3, material: 'chalk', channel: 3, pos: [-1.3, -0.64, -0.6], rot: [-Math.PI / 2, 0, 0], g: 300 },
      ...edges(nest(0), { thick: 0.03, g: 50 }),
      ...[1, 2, 3].flatMap((k) => edges(nest(k), { thick: 0.028 / (k + 0.4), g: 30, from: 1, alpha: up(l, 11.6 + k, 12.4 + k) })),
      ...edges(nest(4), { thick: 0.006, g: 20, from: 1, alpha: up(l, 15.6, 16.4) }),
      { kind: 'cloud', material: 'ash', body: false, g: 420, k: 1.3, points: (j) => { const a = j * 2.39996; const r = 0.35 * Math.sqrt((j * 0.618) % 1); return [-2.6 + r * Math.cos(a), -0.55 + 0.1 * ((j * 0.7548) % 1), 1.0 + r * Math.sin(a)]; } },
      // the machine's arm stands on a thin brass post beside the table
      { id: 'ex-arm-post', kind: 'bar', material: 'brass', channel: 2, a: [-2.9, -0.7, -1.4], b: [-2.9, -1.9, -1.4], thick: 0.035, from: 2, g: 20 },
      { id: 'ex-arm-upper', kind: 'bar', material: 'brass', channel: 2, a: [-2.9, -0.7, -1.4], b: [-2.6, 0.4, -1.0], thick: 0.05, from: 2, g: 40 },
      { id: 'ex-arm-fore', kind: 'bar', material: 'brass', channel: 2, a: [-2.6, 0.4, -1.0], b: [-2.55, -0.45, 0.6], thick: 0.04, from: 2, g: 40 },
      { id: 'ex-arm-gear', kind: 'gear', material: 'brass', channel: 2, pos: [-2.6, 0.4, -1.0], radius: 0.18, teeth: 8, angle: l * 0.8, thick: 0.08, from: 2, g: 60 },
    ];
    return out;
  }, (l, end) => [
    lab('truth', 'truth: the whole room', [0, 0.2, -1.4], { tone: 'gold', size: 'xs', alpha: up(l, 6.2, 6.8) * (1 - up(l, 16.8, 17.4)) }),
    lab('theorem', 'theorem: what the map holds', [0.9, -0.35, 0.4], { tone: 'light', size: 'xs', alpha: up(l, 6.8, 7.4) * (1 - up(l, 16.8, 17.4)) }),
    ...['equals', 'atLeast', 'equalsOrOne'].map((r, i) => lab(`r${r}`, `q read as ${['=', '≥', '= or one less'][i]}: ${unproved(r).length} true but unproved`, [0, 1.3 - i * 0.32, -1.0], { tone: i === 0 ? 'gold' : 'light', size: 'xs', alpha: up(l, 17.4 + i * 0.6, 18.0 + i * 0.6) * (1 - up(l, 22.4, 23.0)) })),
    lab('hand', 'the hand: a reading, not a theorem', [-2.6, 0.0, 1.0], { tone: 'light', size: 'xs', alpha: up(l, 23.0, 23.6) * (1 - up(l, 27.8, 28.4)) }),
    lab('arm', 'mapped too · minds: an open question', [-2.6, 0.9, -0.6], { tone: 'gold', size: 'xs', alpha: up(l, 29.6, 30.2) * end(0) }),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Resonance; B-A-C-H motif; The Art of Fugue, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BACH_motif',
  note: 'A deep dive of episode 4, told in our own words. Glasses are computed damped oscillators (our model); notes are equal temperament from A = 440 Hz. The Art of the Fugue was begun in the early 1740s, has fourteen fugues and four canons, and the B-A-C-H subject enters in the final, unfinished fugue; the deathbed story is partly legend.',
});

export const PROOFS = Object.freeze({
  'meaning.pq': P('every pq string x p y q z with x, y, z in 1..3 maps through one link to a sum, and is a theorem exactly when the sum is true', () => {
    let cases = 0;
    for (const s of S27) { cases += 1; if (pqTheorem(...s) !== READ.equals(...s)) return fail(cases, pqString(...s)); }
    return { ok: true, cases };
  }, { cases: 27, domain: 'the 27 strings x p y q z with x, y, z in 1..3' }),
  'meaning.levels': P('among 24 records from 400 to 860 Hz only 600 swings the 600 Hz glass past its limit, and none breaks the 440 Hz glass except 440; B-A-C-H breaks the glass tuned to B natural on H alone', () => {
    let cases = 0;
    for (const f of RECORDS) { cases += 1; if (breaks(f, GLASS) !== (f === GLASS) || breaks(f, OTHER) !== (f === OTHER)) return fail(cases, `${f}`); }
    for (const n of BACH) { cases += 1; if (breaks(n.hz, B_NAT) !== (n.letter === 'H')) return fail(cases, n.letter); }
    if (BACH.map((n) => n.name).join(' ') !== 'B♭ A C B') return fail(cases, 'names');
    return { ok: true, cases };
  }),
  'meaning.chart': P('the chart maps seven parts of the story one-to-one onto seven parts of the theorem; each of 24 players, strong or weak, falls to one horn', () => {
    let cases = 0;
    const a = new Set(CHART.map((r) => r[0])); const b = new Set(CHART.map((r) => r[1]));
    cases += CHART.length; if (a.size !== CHART.length || b.size !== CHART.length) return fail(cases, 'not one-to-one');
    for (const p of PLAYERS) { cases += 1; const v = verdictOf(p); if (v.perfect) return fail(cases, `player ${p.id}`); }
    return { ok: true, cases };
  }),
  'meaning.reading': P('a toy system with only Schema I axioms, over the 27 strings with x, y, z in 1..3: under q as = it proves only truths and leaves 1 true string unproved; under ≥ and under = or one less, other counts', () => {
    let cases = 0;
    for (const s of S27) { cases += 1; if (axiomsOnly(...s) && !READ.equals(...s)) return fail(cases, pqString(...s)); }
    if (unproved('equals').length !== 1 || unproved('equals')[0].join() !== '1,2,3') return fail(cases, 'equals');
    if (unproved('atLeast').length === unproved('equalsOrOne').length) return fail(cases, 'readings');
    return { ok: true, cases };
  }, { cases: 27, domain: 'the 27 strings x p y q z with x, y, z in 1..3' }),
});

export const ANCHORS = Object.freeze({ domain: 'Parlour and workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'bell jar', shares: 'a bell struck inside it rings only while the air remains' }),
  Object.freeze({ noun: 'phonograph', shares: 'a pin turns groove shapes into sound in the air' }),
  Object.freeze({ noun: 'goblet', shares: 'thin glass that rings at one note of its own' }),
  Object.freeze({ noun: 'slate', shares: 'a board on which rows are written and lit one by one' }),
  Object.freeze({ noun: 'map', shares: 'a drawing that holds a room, but not the hand that draws it' }),
]) });

export const CAST = Object.freeze([
  part('the mapping that carries meaning', 'bell jar', 'glass', 'belljar', 'a word means only through a mapping and a reader', 'a bell rings only through the air in its jar', 'meaning.pq',
    'air is simply there or not; a mapping can be partial, clear to one reader and dark to another'),
  part('two levels of meaning', 'phonograph', 'brass', 'levels', 'a statement about numbers that also, through a second mapping, speaks of its own system', 'a record that plays music and, through the air, shakes its own player', 'meaning.levels',
    'real resonance needs a matched frequency found by trial; Gödel\'s string is built from the system\'s own description'),
  part('the goblet\'s longer chain', 'goblet', 'glass', 'levels', 'more links between marks and meaning make the danger harder to foresee', 'letters become notes, notes become sounds, and sounds break the glass', 'meaning.levels',
    'a glass is physically destroyed; a formal system loses nothing, a truth just goes unproved'),
  part('the dialogue charted onto the theorem', 'slate', 'stone', 'chart', 'each part of the story corresponds to one part of Gödel\'s argument', 'a slate whose rows light one by one as each is acted out', 'meaning.chart',
    'the shattering has no counterpart: in the theorem the system survives and a truth is left unproved'),
  part('truth outrunning theoremhood', 'map', 'chalk', 'expect', 'the theorems are what the system holds; the truths are the whole domain', 'a map of the room on the table, holding smaller maps, never the room', 'meaning.reading',
    'which truths are missed depends on the reading chosen; a map\'s omissions do not'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  belljar: "our model: glasses as damped oscillators",
  levels: "our model: glasses as damped oscillators",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
