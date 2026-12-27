/**
 * Episode 2, deep dive 2: "Stones, bottles and crystals" (plan s2.dv15, docs/rebuild/geb-study/coverage/s2.json; Chapter VI,
 * the decipherers, the three layers of a message and aperiodic crystals, in our words). It branches from the coda.
 * A dark stele carries one decree in three bands: invented signs with names framed in ovals, a cursive, and Greek. Two
 * teams decipher a toy script of twelve invented signs separately, one by counting, one by the framed names; their tracings
 * overlay and coincide, except on a text too short. A bottle on wet sand is the frame, its marks recognised as Japanese
 * are the outer message, the cry for help the inner one; a note saying "this is Japanese" in Japanese helps nobody, and a
 * header naming a cipher's shift in that cipher saves no trial. Salt repeats, a scroll does not, dunes and a sealed jar
 * of random sand are aperiodic too. Every key, count and length is computed (js/core/geb/location-cinema.js); the signs
 * are our own drawing, not Egyptian.
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { stele, byFrequency, byNames, disagreements, decode, KEY, LETTERS, scriptOf, caesar, message, headerTrials,
  periodic, prose, noise, lzPhrases, distinct, smallestPeriod, grooveMetres } from '../../core/geb/location-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';
import { signRow, signAt, oval, cursive, boxPoint } from './ep02-signs.js';
import { board } from '../../core/cinema/props.js';

const PAPER = '#f1e8d2'; const INK = '#24160c';
const V = (at, pos, look, s = 7.0, phone = null) => ({ at, pos, look, span: s, ...(phone ? { phone: { look: phone[0], span: phone[1] } } : {}) });
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));

// ---- the computed facts the film shows -------------------------------------------------------------------------------
const LONG = Array.from({ length: 24 }, (_, i) => stele(i + 1, 600));
const SHORT = stele(31, 24);
const KEY_A = byFrequency(LONG[0]); const KEY_B = byNames(LONG[0]);
const KEY_SHORT = byFrequency(SHORT); const MISSED = disagreements(KEY_SHORT, byNames(SHORT));
const MSG_K = 7; const MSG = message(MSG_K, 'SEND HELP');
const SCRIPTS = Object.freeze({
  latin: ['HELP', 'WATER', 'SHIP', 'LIGHT', 'SEA', 'SAND', 'WIND', 'MESSAGE'],
  greek: ['ΒΟΗΘΕΙΑ', 'ΝΕΡΟ', 'ΠΛΟΙΟ', 'ΦΩΣ', 'ΘΑΛΑΣΣΑ', 'ΑΜΜΟΣ', 'ΑΝΕΜΟΣ', 'ΜΗΝΥΜΑ'],
  japanese: ['たすけて', 'みず', 'ふね', 'ひかり', 'うみ', 'すな', 'かぜ', 'これは日本語です'],
});
const UNITS = ['GATTACA', 'ACGT', 'GGC', 'TACAGG', 'CATG', 'AGTCCA', 'TTAGC', 'GCA'];
const N = 600;
const CLASSES = Object.freeze({ periodic: UNITS.map((u) => periodic(u, N)), text: UNITS.map((_, i) => prose(i, N)), random: UNITS.map((_, i) => noise(i, N)) });
const range = (xs) => [Math.min(...xs), Math.max(...xs)];
const LZ = Object.fromEntries(Object.entries(CLASSES).map(([k, v]) => [k, range(v.map(lzPhrases))]));
const JARS = Array.from({ length: 20 }, (_, i) => noise(100 + i, N));

// ---- set pieces ------------------------------------------------------------------------------------------------------
const NAME = LONG[0].framed[2]; // ANTIOKOS, framed
const TOP = LONG[0].signs.slice(0, 9);
const cell = (cx, cy, i) => [cx - 0.84 + 0.56 * (i % 4), cy + 0.72 - 0.72 * Math.floor(i / 4)];
const lantern = (id, x, on, from = 0) => [
  { id: `${id}post`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR, 0.3], b: [x, -0.55, 0.3], thick: 0.05, from, g: 70 },
  { id: `${id}cap`, kind: 'slab', material: 'brass', channel: 1, pos: [x, -0.05, 0.3], size: [0.36, 0.08, 0.36], from, g: 50 },
  { id: `${id}bulb`, kind: 'spheres', material: 'glass', channel: 2, points: [[x, -0.33, 0.3]], radius: 0.2, from, g: 80 },
  ...(on === null ? [] : [{ id: `${id}glow`, kind: 'cloud', material: 'light', body: false, from: on, g: 420, k: 1.4, points: (j) => { const a = j * 2.39996; const r = 0.05 + 0.3 * ((j * 0.618) % 1); return [x + r * Math.cos(a), -0.33 + r * Math.sin(a) * 0.9, 0.3 + 0.1 * Math.sin(j)]; } }]),
];
const sand = (g = 1100) => ({ id: 'sand', kind: 'cloud', material: 'sand', body: false, g, k: 0.7, points: (j) => boxPoint(j, [-3.0, 3.0], [FLOOR + 0.01, FLOOR + 0.07], [-1.7, 1.6]) });
const slip = (id, y, text, font, height, from, to, w = 2.4) => [
  { id: `nb-${id}s`, kind: 'slab', material: 'chalk', tint: PAPER, channel: 1, pos: [0, y, 0], size: [w, 0.5, 0.04], from, to, g: 160 },
  { id: `nb-${id}t`, kind: 'text', text, font, height, material: 'root', tint: INK, channel: 3, pos: [0, y - 0.02, 0.15], from, to, g: 340 },
];

export const PLAY = Object.freeze({
  id: 'ep02d2',
  title: 'Stones, bottles and crystals',
  scenes: [
    {
      id: 'stele', dur: 34, title: 'One decree in three scripts',
      beats: [
        { at: 0.4, say: 'One decree of 196 BC, cut three times: hieroglyphs, demotic, Greek.' },
        { at: 5.6, say: 'The Greek could be read, so it became the bridge.', concept: 'decipherment' },
        { at: 10.8, say: 'Names found in the Greek are sought in the signs, framed in ovals.' },
        { at: 16.0, say: 'An oval\'s signs give sounds; the sounds unlock further words.' },
        { at: 21.2, say: 'Champollion announced it in 1822, after Thomas Young\'s partial work.' },
        { at: 26.2, say: 'The Greek\'s inner message is the key, the outer message, for the rest.' },
        { at: 30.4, say: 'The stone is granodiorite; the book calls it basalt.' },
      ],
      camera: phonedAt([V(3, [0, 0.6, 10.2], [0, 0.5, 0], 6.4), V(12, [0.3, 1.3, 8.4], [0, 1.2, 0], 5.6), V(22, [-0.2, 0.1, 8.6], [0, -0.2, 0], 5.8), V(34, [0, 0.6, 10.0], [0, 0.5, 0], 6.4)], [[0, [0, 0.5, 0], 4.6], [10.8, [0, 1.3, 0], 4.2], [21.2, [0, 0.5, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.6, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'teams', dur: 36, title: 'Two teams, one key',
      beats: [
        { at: 0.4, say: 'We feel an unread script means something, like a Chinese newspaper.' },
        { at: 5.6, say: 'A decoder adds no meaning; it only reveals what the input holds.' },
        { at: 10.8, say: 'One team counts signs; the other aligns the framed names with the Greek.' },
        { at: 16.0, say: 'Years of labour: do they put the meaning in? Inevitability says no.', concept: 'inevitability' },
        { at: 21.2, say: 'Laid over each other, the two tracings coincide, sign for sign.' },
        { at: 26.4, say: 'Meaning belongs to a text as far as it acts predictably on minds.' },
        { at: 31.4, say: 'On a text too short, the counters go wrong: the meaning blurs.' },
      ],
      camera: phonedAt([V(3, [0, 0.5, 10.4], [0, 0.3, 0], 6.6), V(19, [0, 0.6, 10.0], [0, 0.3, 0], 6.4), V(26, [0.4, 0.8, 8.0], [0, 0.4, 0], 4.8), V(36, [-0.3, 0.6, 8.4], [0, 0.3, 0], 5.0)], [[0, [0, 0.3, 0], 5.6], [21.2, [0, 0.3, 0.3], 3.9]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 20.6, dur: 1.4, lift: 0.3 }, { at: 30.6, dur: 1.0, lift: 0.2 }],
    },
    {
      id: 'bottle', dur: 32, title: 'Frame, outer, inner',
      beats: [
        { at: 0.4, say: 'A sealed bottle on the beach says, before any reading: a message inside.' },
        { at: 5.6, say: 'That is the frame message, carried by the bearer\'s gross shape.', concept: 'frame message' },
        { at: 10.8, say: 'Unrolled, the marks are recognised as Japanese, though not read.' },
        { at: 16.0, say: 'That is the outer message: how to decode, carried by patterns alone.' },
        { at: 21.2, say: 'A reader of Japanese takes in the inner message: a cry for help.' },
        { at: 26.4, say: 'A record and DNA show the same three layers.' },
      ],
      camera: phonedAt([V(3, [0.4, 0.2, 9.4], [0, -0.9, 0], 6.0), V(12, [0, 0.6, 10.2], [0, -0.1, 0], 6.6), V(32, [0.3, 0.7, 10.4], [0, -0.1, 0], 6.8)], [[0, [0.15, -1.2, 0.5], 3.6], [10.8, [-0.1, -0.2, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.2, dur: 1.6, lift: 0.4 }, { at: 20.8, dur: 1.2, lift: 0.2 }],
    },
    {
      id: 'note', dur: 37, title: 'A note in the same tongue',
      beats: [
        { at: 0.4, say: 'Add a note: "this is Japanese", written in Japanese.' },
        { at: 5.6, say: 'It helps nobody: only a reader of Japanese can read it.' },
        { at: 10.8, say: 'And that reader had already recognised the script without it.' },
        { at: 16.0, say: 'In many scripts it helps, yet each reader must recognise their own.' },
        { at: 21.2, say: 'A cipher\'s header naming the shift, in that cipher, saves no trial.' },
        { at: 26.4, say: 'So outer messages are triggers: static or speech, and which language?' },
        { at: 31.6, say: 'Decode fully and you grasp the sender\'s style; layers nest within layers.' },
      ],
      camera: phonedAt([V(3, [0, 0.6, 10.2], [0, 0.2, 0], 6.4), V(18, [0, 0.4, 10.2], [0, 0.1, 0], 6.4), V(26, [0.2, 0.2, 9.0], [0, -0.2, 0], 5.8), V(37, [0, 0.6, 10.4], [0, 0.1, 0], 6.6)], [[0, [0, 0, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.7 }, { at: 15.6, dur: 1.4, lift: 0.3 }, { at: 21.0, dur: 1.0, lift: 0.2 }],
    },
    {
      id: 'crystals', dur: 37, title: 'Aperiodic crystals',
      beats: [
        { at: 0.4, say: 'Why suspect a message in a record, not a meteorite? Package and sequence.' },
        { at: 5.6, say: 'Unwound, a record\'s groove is one line of tiny marks, hundreds of metres long.' },
        { at: 10.8, say: 'Salt repeats one cell: once the cell is known, nothing more is learned.' },
        { at: 16.0, say: 'Schrödinger, 1944: genes must be stored in an aperiodic crystal.', concept: 'aperiodic crystal' },
        { at: 21.2, say: 'Four letters over n places: two bits a base, growing with length.' },
        { at: 26.4, say: 'Dunes are aperiodic, and a jar of random sand most of all: no message.' },
        { at: 31.6, say: 'Aperiodic and packaged marks a frame; the author says it is not complete.' },
      ],
      camera: phonedAt([V(3, [0, -0.2, 9.0], [0, -0.8, 0], 5.6), V(14, [-1.0, -0.3, 7.0], [-1.0, -0.9, 0], 4.2), V(24, [0.4, -0.1, 8.4], [0.2, -0.8, 0], 5.2), V(37, [0.2, 0.0, 9.0], [0.1, -0.8, 0], 5.6)], [[0, [0.1, -0.8, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.8 }, { at: 25.8, dur: 1.4, lift: 0.3 }],
    },
  ],
});

const SETS = {
  stele: {
    layout: () => [
      { id: 'stone', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4c52', pos: [0, 0.5, -0.25], size: [3.5, 4.2, 0.4], g: 700 },
      { id: 'base', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3b40', pos: [0, -1.75, -0.25], size: [4.0, 0.3, 0.8], g: 200 },
      { id: 'signs', kind: 'tubes', material: 'chalk', channel: 2, straight: true, paths: signRow(TOP, -1.36, 2.12, 0.34, 0.26, 0), thick: 0.022, g: 520 },
      { id: 'named', kind: 'tubes', material: 'chalk', channel: 2, straight: true, paths: signRow(NAME, -1.19, 1.55, 0.34, 0.24, 0), thick: 0.022, g: 480 },
      { id: 'oval', kind: 'tubes', material: 'chalk', channel: 2, paths: [oval(0, 1.55, 1.45, 0.27, 0)], thick: 0.026, g: 200 },
      { id: 'cursive', kind: 'tubes', material: 'chalk', channel: 2, paths: [cursive(-1.45, 1.45, 0.95, 0, 1), cursive(-1.45, 1.3, 0.6, 0, 4), cursive(-1.45, 1.4, 0.25, 0, 9)], thick: 0.018, g: 420 },
      { id: 'greek1', kind: 'text', text: 'ΑΝΤΙΟΚΟΣ', font: 'serif', height: 0.34, material: 'gold', channel: 3, pos: [0, -0.3, 0.1], g: 420 },
      { id: 'greek2', kind: 'text', text: 'ΒΑΣΙΛΕΥΣ ΠΤΟΛΕΜΑΙΟΣ', font: 'serif', height: 0.24, material: 'gold', channel: 3, pos: [0, -0.8, 0.1], g: 700 },
      { id: 'beam', kind: 'cloud', material: 'light', body: false, from: 1, g: 500, k: 1.3, points: (j, c) => { const u = j / c; return [-1.0 + 2.0 * u, -0.52 + 0.03 * Math.sin(j), 0.14]; } },
      { id: 'halo', kind: 'cloud', material: 'light', body: false, from: 1, g: 500, k: 1.3, points: (j, c) => { const a = (j / c) * Math.PI * 2; return [1.5 * Math.cos(a), 1.55 + 0.31 * Math.sin(a), 0.04]; } },
    ],
    labels: (local, end) => [
      { id: 'b1', text: 'hieroglyphic', at: [-1.9, 2.5, 0.2], tone: 'dim', size: 'xs', alpha: lit(local, 1.2, 1.8, 10.4, 11.0) },
      { id: 'b2', text: 'demotic', at: [-1.9, 1.0, 0.2], tone: 'dim', size: 'xs', alpha: lit(local, 1.6, 2.2, 10.4, 11.0) },
      { id: 'b3', text: 'Greek', at: [-1.9, -0.3, 0.2], tone: 'dim', size: 'xs', alpha: lit(local, 2.0, 2.6, 10.4, 11.0) },
      { id: 'name', text: 'the oval holds the name read in the Greek', at: [0, 2.95, 0.2], tone: 'gold', size: 'xs', alpha: lit(local, 11.4, 12.0, 20.8, 21.4) },
      { id: 'ch', text: 'Champollion, letter to Dacier, 1822', at: [0, 2.95, 0.2], tone: 'light', size: 'xs', alpha: lit(local, 21.6, 22.2, 26.0, 26.6) },
      { id: 'key', text: 'inner message of one script = outer message of the others', at: [0, 2.95, 0.2], tone: 'gold', size: 'xs', alpha: lit(local, 26.6, 27.2, 30.2, 30.8) },
      { id: 'rock', text: 'granodiorite (the book: basalt)', at: [0, 2.95, 0.2], tone: 'ember', size: 'xs', alpha: end(30.6) },
    ],
  },
  teams: {
    layout: () => {
      const out = [];
      // Each sheet is pinned on an easel board; overlaid, the glass tracing hangs from the counters' board by two clips.
      const table = (who, cx, z, from, to, glass) => {
        const id = `${who}board${from}`; const hung = z > 0.1;
        if (!hung) out.push(...board(id, { pos: [cx, 0.3, z - 0.08], size: [2.5, 2.3], floorY: FLOOR, from, to }).pieces);
        else out.push(...[-0.9, 0.9].map((dx, k) => ({ id: `${id}-clip${k}`, kind: 'bar', material: 'brass', channel: 1, a: [cx + dx, 1.465, z - 0.03], b: [cx + dx, 1.465, -0.015], thick: 0.03, from, to, g: 20 })));
        out.push({ id: `${id}-sheet`, kind: 'slab', material: glass ? 'glass' : 'chalk', channel: 1, pos: [cx, 0.3, z - 0.03], size: [2.5, 2.3, 0.04], from, to, g: glass ? 260 : 400 });
        out.push({ id: `${id}-signs`, kind: 'tubes', material: glass ? 'brass' : 'iron', channel: 2, straight: true, paths: KEY.flatMap((_, j) => { const [x, y] = cell(cx, 0.3, j); return signAt(j, x, y + 0.12, 0.26, z + 0.01); }), thick: 0.02, from, to, g: 520 });
      };
      const letters = (who, cx, z, key, from, to, { wrong = [], dx = 0 } = {}) => key.forEach((l, j) => {
        const [x, y] = cell(cx, 0.3, j);
        out.push({ id: `${who}l${j}.${from}`, kind: 'text', text: l, font: 'mono', height: 0.24, material: wrong.includes(j) ? 'rust' : who === 'A' ? 'iron' : 'gold', channel: 3, pos: [x + dx, y - 0.22, z + 0.12], from, to, g: 90 });
      });
      table('A', -1.38, 0, 0, 1, false); table('B', 1.38, 0, 0, 1, true);
      letters('A', -1.38, 0, KEY_A, 0, 1); letters('B', 1.38, 0, KEY_B, 0, 1);
      table('A', 0, 0, 1, Infinity, false); table('B', 0, 0.3, 1, Infinity, true);
      // Overlaid, the tracing lies in front: its gold letters sit left of each sign, the counters' letters (carried onto it) right.
      letters('B', 0, 0.3, KEY_B, 1, Infinity, { dx: -0.12 });
      letters('A', 0, 0.3, KEY_A, 1, 2, { dx: 0.13 }); letters('A', 0, 0.3, KEY_SHORT, 2, Infinity, { wrong: MISSED, dx: 0.13 });
      return out;
    },
    labels: (local, end) => [
      { id: 'a', text: 'counting signs', at: [-1.38, 1.72, 0.2], tone: 'light', size: 'xs', alpha: lit(local, 11.0, 11.6, 20.2, 20.8) },
      { id: 'b', text: 'aligning the ovals', at: [1.38, 1.72, 0.2], tone: 'gold', size: 'xs', alpha: lit(local, 11.4, 12.0, 20.2, 20.8) },
      { id: 'same', text: `${LONG.length} texts of 600 signs: both keys agree on all 12`, at: [0, -1.25, 0.6], tone: 'gold', size: 'xs', alpha: lit(local, 22.4, 23.0, 30.4, 31.0) },
      { id: 'short', text: `a text of ${SHORT.signs.length} signs: the counters miss ${MISSED.length} of 12`, at: [0, -1.25, 0.6], tone: 'ember', size: 'xs', alpha: end(32.0) },
      { id: 'brk', text: 'inevitability is an intuition, not a proof', at: [0, 1.9, 0.6], tone: 'dim', size: 'xs', alpha: lit(local, 27.0, 27.6, 30.4, 31.0) },
    ],
  },
  bottle: {
    layout: (local) => [
      sand(),
      { id: 'sea', kind: 'water', material: 'water', channel: 1, pos: [0, FLOOR + 0.03, -3.0], radius: 2.8, ripple: [0.6, -2.4, 4.0, 0.5], g: 300 },
      // the bottle lies on the sand, the rolled message on its floor
      { id: 'bottle0', kind: 'lathe', material: 'glass', channel: 2, pos: [-0.9, -1.58, 0.5], rot: [0, 0, -Math.PI / 2], profile: [[0, 0], [0.3, 0], [0.3, 1.4], [0.22, 1.55], [0.11, 1.65], [0.11, 1.9], [0.09, 1.9], [0.09, 1.65], [0.2, 1.55], [0.28, 1.4], [0.28, 0.03], [0, 0.03]], to: 1, g: 350 },
      { id: 'cork0', kind: 'bar', material: 'wax', channel: 2, tint: '#9a7448', a: [1.0, -1.58, 0.5], b: [1.2, -1.58, 0.5], thick: 0.1, to: 1, g: 60 },
      { id: 'roll0', kind: 'bar', material: 'chalk', channel: 1, a: [-0.7, -1.73, 0.5], b: [0.3, -1.73, 0.5], thick: 0.12, to: 1, g: 120 },
      { id: 'bottle1', kind: 'lathe', material: 'glass', channel: 2, pos: [-2.1, FLOOR, 0.4], profile: [[0, 0], [0.15, 0], [0.15, 1.3], [0.12, 1.42], [0.055, 1.52], [0.055, 1.9], [0.04, 1.9], [0.04, 1.52], [0.105, 1.42], [0.135, 1.3], [0.135, 0.02], [0, 0.02]], from: 1, g: 300 },
      { id: 'cork1', kind: 'bar', material: 'wax', channel: 2, tint: '#9a7448', a: [-1.6, FLOOR + 0.06, 0.8], b: [-1.42, FLOOR + 0.06, 0.8], thick: 0.1, from: 1, g: 60 },
      ...board('paper', { pos: [0, 0.35, -0.08], size: [2.7, 1.3], floorY: FLOOR, from: 1 }).pieces,
      { id: 'paper-sheet', kind: 'slab', material: 'chalk', tint: PAPER, channel: 1, pos: [0, 0.35, 0], size: [2.7, 1.3, 0.04], from: 1, g: 300 },
      { id: 'paper-rollT', kind: 'bar', material: 'chalk', channel: 1, a: [-1.38, 1.02, 0.02], b: [1.38, 1.02, 0.02], thick: 0.07, from: 1, g: 50 },
      { id: 'help', kind: 'text', text: 'たすけて', font: 'serif', height: 0.6, material: 'root', tint: INK, channel: 3, pos: [0, 0.32, 0.15], from: 1, g: 900 },
      ...lantern('L', 1.95, 2, 1),
      { id: 'pour', kind: 'cloud', material: 'light', body: false, from: 2, g: 300, k: 1.0, points: (j, c) => { const u = j / c; return [1.05 + 0.9 * u, 0.3 - 0.6 * u * u, 0.1 + 0.05 * Math.sin(j * 1.3)]; }, alpha: lit(local, 20.8, 21.6) },
    ],
    labels: (local, end) => [
      { id: 'frame', text: 'frame: "a message is inside"', at: [0.1, -0.95, 0.6], tone: 'gold', size: 'xs', alpha: lit(local, 5.8, 6.4, 10.0, 10.6) },
      { id: 'outer', text: 'outer: the marks are Japanese, recognised, not read', at: [0, 1.4, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 13.0, 13.6, 20.6, 21.2) },
      { id: 'inner', text: 'inner: "help!"', at: [1.95, 0.3, 0.4], tone: 'gold', size: 'xs', alpha: lit(local, 22.0, 22.6, 26.0, 26.6) },
      { id: 'rec', text: 'record: the disc · groove = air pressure · music', at: [0, 1.65, 0.3], tone: 'light', size: 'xs', alpha: end(26.6) },
      { id: 'dna', text: 'DNA: a long aperiodic chain · triplet code and cell · organism', at: [0, 1.4, 0.3], tone: 'light', size: 'xs', alpha: end(27.4) },
    ],
  },
  note: {
    layout: (local) => {
      const s = Math.max(0, Math.min(MSG_K, Math.floor((local - 22.0) / 0.5)));
      return [
        sand(700),
        ...board('nb', { pos: [0, 0.05, -0.08], size: [2.7, 2.6], floorY: FLOOR }).pieces,
        ...slip('jp', 1.0, 'これは日本語です', 'serif', 0.32, 0, Infinity),
        ...lantern('R', -1.9, 0, 0),
        ...lantern('X', 1.9, null, 0),
        ...slip('en', 0.3, 'THIS IS JAPANESE', 'mono', 0.2, 1, 2),
        ...slip('fr', -0.3, 'C\'EST DU JAPONAIS', 'mono', 0.2, 1, 2),
        ...slip('el', -0.9, 'ΕΙΝΑΙ ΙΑΠΩΝΙΚΑ', 'serif', 0.26, 1, 2),
        { id: 'nb-plate', kind: 'slab', material: 'iron', channel: 1, pos: [0, -0.15, 0], size: [2.5, 1.1, 0.06], from: 2, g: 260 },
        { id: 'head', kind: 'text', text: MSG.header, font: 'mono', height: 0.28, material: 'chalk', channel: 3, pos: [0, 0.1, 0.16], from: 2, g: 500 },
        { id: 'try', kind: 'text', text: caesar(MSG.header, -s), font: 'mono', height: 0.28, material: s === MSG_K ? 'gold' : 'chalk', channel: 3, pos: [0, -0.4, 0.16], from: 2, grains: false },
        { id: 'wheel-gear', kind: 'gear', material: 'brass', channel: 2, pos: [0, -1.35, 0.1], radius: 0.36, teeth: 26, angle: (s * Math.PI * 2) / 26, thick: 0.1, from: 2, g: 200 },
        { id: 'wheel-axle', kind: 'bar', material: 'iron', channel: 2, a: [0, -1.35, -0.02], b: [0, -1.35, 0.19], thick: 0.05, from: 2, g: 20 },
        { id: 'wheel-post', kind: 'bar', material: 'iron', channel: 1, a: [0, FLOOR, 0.0], b: [0, -1.33, 0.0], thick: 0.05, from: 2, g: 40 },
      ];
    },
    labels: (local, end) => {
      const s = Math.max(0, Math.min(MSG_K, Math.floor((local - 22.0) / 0.5)));
      return [
        { id: 'r', text: 'reads Japanese', at: [-1.9, -1.55, 0.6], tone: 'gold', size: 'xs', alpha: lit(local, 2.0, 2.6, 15.2, 15.8) },
        { id: 'x', text: 'reads none', at: [1.9, -1.55, 0.6], tone: 'dim', size: 'xs', alpha: lit(local, 2.4, 3.0, 15.2, 15.8) },
        { id: 'many', text: 'each reader still recognises their own script first', at: [0, 1.65, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 17.4, 18.0, 20.6, 21.2) },
        { id: 'shift', text: `shift ${s}${s === MSG_K ? ': the header reads' : ''}`, at: [-0.9, -1.35, 0.4], tone: s === MSG_K ? 'gold' : 'dim', size: 'xs', alpha: lit(local, 22.0, 22.4, 31.2, 31.8) },
        { id: 'sum', text: '24 messages: same trials with the header as without', at: [0, 1.65, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 26.8, 27.4, 31.2, 31.8) },
        { id: 'nest', text: 'style = outer message = decoding technique', at: [0, 1.65, 0.3], tone: 'light', size: 'xs', alpha: end(32.0) },
      ];
    },
  },
  crystals: {
    layout: () => {
      const chain = prose(5, 26);
      return [
        { id: 'ledge', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.6, 0.3], size: [4.6, 0.5, 1.5], g: 400 },
        { id: 'salt', kind: 'cloud', material: 'salt', body: false, g: 1000, k: 1.1, points: (j) => { const c = j % 125; const q = 0.13; return [-1.75 + (c % 5) * q + 0.008 * Math.sin(j), -1.27 + Math.floor(c / 25) * q, 0.0 + (Math.floor(c / 5) % 5) * q]; } },
        // the scroll stands on its lower roller on the ledge; the record stands on its edge behind it
        { id: 'scroll-sheet', kind: 'slab', material: 'chalk', tint: PAPER, channel: 1, pos: [0.2, -0.8, 0.2], size: [2.0, 0.95, 0.04], g: 300 },
        { id: 'scroll-rollT', kind: 'bar', material: 'chalk', channel: 1, a: [-0.82, -0.3, 0.24], b: [1.22, -0.3, 0.24], thick: 0.07, g: 60 },
        { id: 'scroll-rollB', kind: 'bar', material: 'chalk', channel: 1, a: [-0.82, -1.28, 0.24], b: [1.22, -1.28, 0.24], thick: 0.07, g: 60 },
        { id: 'ch1', kind: 'text', text: chain.slice(0, 13), font: 'mono', height: 0.22, material: 'root', tint: INK, channel: 3, pos: [0.2, -0.63, 0.36], g: 500 },
        { id: 'ch2', kind: 'text', text: chain.slice(13, 26), font: 'mono', height: 0.22, material: 'root', tint: INK, channel: 3, pos: [0.2, -0.97, 0.36], g: 500 },
        { id: 'record-disc', kind: 'disc', material: 'wax', channel: 2, tint: '#3a332c', pos: [1.95, -0.72, -0.3], radius: 0.62, thick: 0.05, rot: [0, -0.5, 0], g: 260 },
        { id: 'record-label', kind: 'disc', material: 'wax', channel: 2, tint: '#8a3a2a', pos: [1.95 + 0.03 * Math.sin(0.5), -0.7, -0.3 + 0.03 * Math.cos(0.5)], radius: 0.18, thick: 0.06, rot: [0, -0.5, 0], g: 60 },
        { id: 'dunes', kind: 'cloud', material: 'sand', body: false, g: 1400, k: 0.7, points: (j) => { const [x, , z] = boxPoint(j, [-3.2, 3.2], [0, 1], [-2.8, -1.0]); return [x, FLOOR + 0.18 + 0.16 * Math.sin(1.3 * x + 0.7 * z) + 0.1 * Math.sin(3.1 * x - 1.9 * z + 1) + 0.05 * Math.sin(7.3 * x + z), z]; } },
        { id: 'jar-glass', kind: 'slab', material: 'glass', channel: 2, pos: [1.6, -1.03, 0.72], size: [0.62, 0.62, 0.62], from: 1, g: 200 },
        { id: 'jar-lid', kind: 'slab', material: 'iron', channel: 2, pos: [1.6, -0.69, 0.72], size: [0.66, 0.06, 0.66], from: 1, g: 60 },
        { id: 'jarsand', kind: 'cloud', material: 'sand', body: false, from: 1, g: 500, k: 0.8, points: (j) => boxPoint(j, [1.33, 1.87], [-1.32, -0.82], [0.45, 0.99]) },
      ];
    },
    labels: (local, end) => [
      { id: 'groove', text: `a side of 20 to 30 min: groove ≈ ${Math.round(grooveMetres(20))} to ${Math.round(grooveMetres(30))} m`, at: [1.0, 0.45, 0.3], tone: 'light', size: 'xs', alpha: lit(local, 6.0, 6.6, 10.4, 11.0) },
      { id: 'salt', text: 'salt: one cell, repeated', at: [-1.5, -0.35, 0.4], tone: 'light', size: 'xs', alpha: lit(local, 11.0, 11.6, 15.8, 16.4) },
      { id: 'sch', text: 'Schrödinger, What Is Life?, 1944', at: [0.2, 0.45, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 16.2, 16.8, 20.8, 21.4) },
      { id: 'bits', text: 'n bases: 4ⁿ chains, 2n bits', at: [0.2, 0.45, 0.3], tone: 'gold', size: 'xs', alpha: lit(local, 21.4, 22.0, 26.0, 26.6) },
      { id: 'lz', text: `phrases per ${N}: repeat ${LZ.periodic[0]}–${LZ.periodic[1]} · text ${LZ.text[0]}–${LZ.text[1]} · noise ${LZ.random[0]}–${LZ.random[1]}`, at: [0, 0.8, 0.3], tone: 'light', size: 'xs', alpha: end(22.0) },
      { id: 'tag', text: 'frame: likely message', at: [0.2, 0.15, 0.4], tone: 'gold', size: 'xs', alpha: end(12.0) },
      { id: 'jar', text: 'sealed jar of random sand: fits, says nothing', at: [0.4, 0.45, 0.3], tone: 'ember', size: 'xs', alpha: end(27.2) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Rosetta Stone; Decipherment of ancient Egyptian scripts; What Is Life?, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Rosetta_Stone',
  note: 'A deep dive of episode 2 (Chapter VI, in our words). The twelve-sign script is our own model, not Egyptian; its keys, the cipher trials, the compressor counts and the groove length are computed.',
});

export const PROOFS = Object.freeze({
  'loc.names': P('on 24 generated texts the framed names alone give all twelve signs, every repeated letter of a name falls on one sign, and the key read back gives the text', () => {
    let cases = 0;
    for (const t of LONG) {
      cases += 1; const k = byNames(t);
      if (!k || disagreements(k, KEY).length || decode(t.signs, k) !== t.body.join('')) return fail(cases, 'a name misread');
    }
    return { ok: true, cases };
  }),
  'loc.teams': P('on 24 texts of 600 signs counting and names reach the same key, the true one; on a text of 24 signs they disagree', () => {
    let cases = 0;
    for (const t of LONG) { cases += 1; const a = byFrequency(t); const b = byNames(t); if (disagreements(a, b).length || disagreements(a, KEY).length) return fail(cases, 'the teams differ'); }
    cases += 1; if (!MISSED.length) return fail(cases, 'the short text agreed');
    if (LETTERS.length !== 12) return fail(cases, 'twelve signs');
    return { ok: true, cases };
  }),
  'loc.script': P('24 messages in three scripts are each recognised by their characters alone, while a reader of English reads only the eight Latin ones', () => {
    let cases = 0; const known = new Set(SCRIPTS.latin);
    for (const [script, msgs] of Object.entries(SCRIPTS)) for (const m of msgs) {
      cases += 1; if (scriptOf(m) !== script || known.has(m) !== (script === 'latin')) return fail(cases, m);
    }
    return { ok: true, cases };
  }),
  'loc.header': P('for 24 shifted messages a header naming the shift, in the same cipher, reads only under that shift, so finding it takes exactly as many trials as reading the body', () => {
    let cases = 0;
    for (let k = 1; k <= 24; k += 1) {
      cases += 1; const plain = `SEND HELP ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[k]}`; const r = headerTrials(message(k, plain), plain);
      if (r.withHeader !== k + 1 || r.without !== k + 1 || r.readsAt.length !== 1 || r.readsAt[0] !== k) return fail(cases, `shift ${k}`);
    }
    return { ok: true, cases };
  }),
  'loc.crystal': P('24 four-letter chains of 600 bases: every repeating one needs fewer compressor phrases and distinct 4-letter words than every text, and every text fewer than every random one', () => {
    let cases = 0; const lz = (c) => CLASSES[c].map(lzPhrases); const d4 = (c) => CLASSES[c].map((s) => distinct(s, 4));
    for (const c of ['periodic', 'text', 'random']) for (const s of CLASSES[c]) { cases += 1; if (s.length !== N || !/^[ACGT]+$/.test(s)) return fail(cases, c); }
    if (!(Math.max(...lz('periodic')) < Math.min(...lz('text')) && Math.max(...lz('text')) < Math.min(...lz('random')))) return fail(cases, 'phrases out of order');
    if (!(Math.max(...d4('periodic')) < Math.min(...d4('text')) && Math.max(...d4('text')) < Math.min(...d4('random')))) return fail(cases, 'words out of order');
    return { ok: true, cases };
  }),
  'loc.jar': P('20 jars of random sand: each chain has no period up to half its length and needs more compressor phrases than any text, so it meets the mark of a frame and carries nothing', () => {
    let cases = 0; const most = LZ.text[1];
    for (const s of JARS) { cases += 1; if (smallestPeriod(s) <= s.length / 2 || lzPhrases(s) <= most) return fail(cases, s.slice(0, 12)); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Stones, bottles and crystals', anchors: Object.freeze([
  Object.freeze({ noun: 'stone', shares: 'one hard face that carries the same decree in three scripts' }),
  Object.freeze({ noun: 'parchment', shares: 'a tracing made apart that can be laid over another' }),
  Object.freeze({ noun: 'bottle', shares: 'its sealed shape alone says something is inside' }),
  Object.freeze({ noun: 'paper', shares: 'a slip whose words help only those who can already read them' }),
  Object.freeze({ noun: 'salt', shares: 'a crystal that repeats one small cell over and over' }),
  Object.freeze({ noun: 'jar', shares: 'a neat package that may hold nothing but random sand' }),
  Object.freeze({ noun: 'lantern', shares: 'lights only for a reader who can take the message in' }),
]) });

export const CAST = Object.freeze([
  part('a bilingual text', 'stone', 'stone', 'stele', 'a readable band whose names locate the same names in an unread script', 'a stele whose Greek names are found again inside framed ovals of signs', 'loc.names',
    'the real stone is broken and its scripts are not letter for letter; our script is a toy with one sign per letter'),
  part('two independent decipherers', 'parchment', 'chalk', 'teams', 'two methods reach the same reading, so the reading belongs to the text', 'two tracings made apart that coincide when laid over each other', 'loc.teams',
    'two real teams share libraries and habits; agreement is evidence of inevitability, not a proof of it'),
  part('the frame message', 'bottle', 'glass', 'bottle', 'the gross shape of a bearer announces that there is a message', 'a sealed bottle with dry paper inside, found on the sand', 'loc.script',
    'a bottle was made to carry messages; a frame in nature, like DNA, was never designed to announce one'),
  part('an explicit outer message', 'paper', 'chalk', 'note', 'a note about how to read, written in the code it explains', 'a slip saying "this is Japanese" in Japanese, dark for one who cannot read it', 'loc.header',
    'notes in many scripts do help in practice; in principle each reader still needs a trigger from outside'),
  part('a periodic crystal', 'salt', 'salt', 'crystals', 'a structure that repeats one unit and so says nothing new as it grows', 'a salt crystal repeating one cubic cell', 'loc.crystal',
    'a crystal\'s repetition is physics, not a failed message; and our compressor measures pattern, not meaning'),
  part('aperiodicity without a message', 'jar', 'sand', 'crystals', 'random noise is aperiodic yet means nothing', 'a sealed jar of random sand that fits the mark of a frame', 'loc.jar',
    'the author never claimed the mark was complete; the jar shows why it cannot be'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  stele: "our twelve-sign script, not Egyptian",
  teams: "our twelve-sign script and its keys",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
