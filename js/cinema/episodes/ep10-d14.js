/**
 * Episode 10, deep dive 14: "Knowing how and knowing that" (plan s4.dv7; Chapter XI, "Procedural and declarative
 * knowledge" and "Visual imagery"; docs/rebuild/geb-study/phase3/ch11.md). Branches from the coda.
 *   almanac  a stone almanac you can read beside an iron card of six grammar rules that writes 24 English sentences,
 *            though no rule contains the words English, sentence or write.
 *   melody   a brass filament of notes, then the same tune rebuilt from its steps in all 12 keys: every key's pitches
 *            differ, the list of steps never does.
 *   chairs   Chicago's population is fetched in one step (and the book's five million corrected); chairs are counted one
 *            by one; that a car is smaller than a mountain is chained from small stored facts, not stored.
 *   faucet   the chapter's guess about imagery: commands to grasp an orange run down a copper pipe and a tap stops them;
 *            the further down the tap, the more vivid the image. Labelled as speculation, with what later work found.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { stood, legs, corners, floated, phonedPlay } from './ep10-stand-e.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';

export const ANCHORS = Object.freeze({
  domain: 'Shelves, wires and pipes',
  anchors: Object.freeze([
    Object.freeze({ noun: 'parchment', shares: 'a fact written once and read back' }),
    Object.freeze({ noun: 'wire', shares: 'a tune strung out note after note' }),
    Object.freeze({ noun: 'abacus', shares: 'an answer reached by counting, step by step' }),
    Object.freeze({ noun: 'gate', shares: 'stops a flow at a chosen point on the way' }),
    Object.freeze({ noun: 'boulder', shares: 'big beside small, a size we compare without a rule' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
export const RULES = Object.freeze(['S → NP VP', 'NP → the N', 'VP → V NP', 'VP → V', 'N → ant | wasp | bell', 'V → hears | sees']);
const N = ['ant', 'wasp', 'bell']; const V = ['hears', 'sees'];
export const SENTENCES = Object.freeze(N.flatMap((a) => V.flatMap((v) => [`the ${a} ${v}`, ...N.map((b) => `the ${a} ${v} the ${b}`)])));
const SELF_WORDS = ['english', 'sentence', 'write'];
const ruleWords = RULES.join(' ').toLowerCase().split(/[^a-z]+/).filter(Boolean);
const THEME = Object.freeze([60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67]); // Frère Jacques, opening (public domain)
const steps = (m) => m.slice(1).map((x, i) => x - m[i]);
const KEYS = Array.from({ length: 12 }, (_, k) => THEME.map((x) => x + k));
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const SIZES = Object.freeze(['grain of sand', 'ant', 'pebble', 'acorn', 'apple', 'cup', 'shoe', 'cat', 'chair', 'dog', 'door', 'bed', 'piano', 'car', 'bus', 'house', 'church', 'tower', 'hill', 'cliff', 'mountain']);
const STORED = SIZES.slice(1).map((b, i) => [SIZES[i], b]); // 20 facts: each thing is smaller than the next
const chain = (a, b) => { let i = SIZES.indexOf(a); const j = SIZES.indexOf(b); let n = 0; while (i < j) { const f = STORED.find(([x]) => x === SIZES[i]); if (!f) return null; i = SIZES.indexOf(f[1]); n += 1; } return i === j ? n : null; };
const CAR_MOUNTAIN = chain('car', 'mountain');

// ---- scene 1: the almanac and the card ---------------------------------------------------------------------------------
const SHOWN = [0, 4, 9, 13, 22].map((i) => SENTENCES[i]);
const almanacSet = {
  layout: (local) => {
    const written = Math.max(0, Math.min(SHOWN.length, Math.floor((local - 9.0) / 1.4)));
    return [
      { id: 'shelf', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.27, 0], size: [7.4, 0.24, 1.6], g: 300 },
      { id: 'book', kind: 'slab', material: 'wax', tint: '#4a2e1c', channel: 2, pos: [-2.4, -0.4, 0], size: [2.4, 1.5, 0.3], g: 300 },
      { id: 'spine', kind: 'bar', material: 'brass', channel: 2, a: [-3.5, -1.15, 0.21], b: [-3.5, 0.35, 0.21], thick: 0.06, g: 60 },
      ...['octopus', '8 tentacles', 'read it back'].map((t, k) => ({ id: `al${k}`, kind: 'text', text: t, pos: [-2.4, 0.0 - k * 0.38, 0.2], height: 0.24, font: 'mono', material: k === 2 ? 'chalk' : 'gold', channel: 3 })),
      ...plate('card', RULES.join('\n'), [1.6, 0.25, 0], { height: 0.2, pad: 0.18 }),
      ...SHOWN.slice(0, written).map((t, k) => ({ id: `s${k}`, kind: 'text', text: t, pos: [1.6, -0.85, 0.8], height: 0.22, font: 'mono', material: 'chalk', channel: 3, grains: false, alpha: k === written - 1 ? 1 : 0 })),
    ];
  },
  labels: (local, end) => {
    const L = live(local); const found = SELF_WORDS.filter((w) => ruleWords.includes(w));
    return [
      { id: 'd', text: 'declarative: stored so the system itself can read it, like an almanac', at: [-2.0, 1.95, 0], tone: 'light', alpha: L(1.0, 8.4) },
      { id: 'p', text: 'procedural: a program that does it, with no description of what it does', at: [1.6, 1.5, 0], tone: 'gold', alpha: L(4.4, 8.4) },
      { id: 'n', text: `six rules write all ${SENTENCES.length} of their sentences; words "English", "sentence", "write" in the rules: ${found.length}`, at: [0, 2.0, 0], tone: 'gold', alpha: L(9.0, 27.4) },
      { id: 'e', text: 'the knowledge lives in the working of the whole: an epiphenomenon', at: [0, 1.4, 0], fixed: true, tone: 'light', alpha: L(14.0, 27.4) },
      { id: 'b', text: 'real procedural knowledge shows no hands at work; skills and facts use partly separate brain systems', at: [0, 2.65, 0], tone: 'dim', alpha: end(20.0) },
    ];
  },
};

// ---- scene 2: the melody -------------------------------------------------------------------------------------------------
const NX = (i) => -3.0 + i * 0.6; const NY = (p, base) => base + (p - 60) * 0.105;
const keyAt = (local) => Math.max(0, Math.min(11, Math.floor((local - 12.0) / 1.2)));
const melodySet = {
  layout: (local) => {
    const k = keyAt(local); const lift = local > 12.0 ? k : 0; const base = -0.75;
    const notes = THEME.map((p, i) => [NX(i), NY(p + lift, base), 0]);
    const stretched = ease((local - 3.5) / 2.5);
    const wound = THEME.map((p, i) => { const a = i * 1.1; return [0.5 * Math.cos(a) - 0.2, -0.2 + 0.5 * Math.sin(a), 0.4 * Math.sin(a * 0.7)]; });
    const pts = local < 10.6 ? notes.map((n, i) => lerp3(wound[i], n, stretched)) : notes;
    return [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.35, 0], size: [7.4, 0.2, 1.4], g: 260 },
      { id: 'wire', kind: 'tubes', material: 'brass', channel: 2, thick: 0.02, paths: [pts], grains: false },
      { id: 'notes', kind: 'spheres', material: 'brass', channel: 3, radius: 0.13, points: pts, g: 300 },
      ...steps(THEME).map((d, i) => ({ id: `st${i}`, kind: 'text', text: d > 0 ? `+${d}` : `${d}`, pos: [(NX(i) + NX(i + 1)) / 2, -1.0, 0.75], height: 0.2, font: 'mono', material: 'gold', channel: 3, from: 1 })),
      { id: 'key', kind: 'text', text: `key of ${NAMES[k]}`, pos: [0, 1.55, 0], height: 0.32, font: 'mono', material: 'chalk', channel: 3, grains: false, from: 1, alpha: local > 12.0 ? 1 : 0 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    const allDiffer = KEYS.every((a, i) => KEYS.every((b, j) => i === j || a.join() !== b.join()));
    const sameSteps = KEYS.every((m) => steps(m).join() === steps(THEME).join());
    return [
      { id: 'f', text: 'stored like tape? a filament a surgeon could straighten, notes in order', at: [0, 1.9, 0], tone: 'light', alpha: L(1.0, 10.4) },
      { id: 'k', text: `transposed to 12 keys: pitches differ in every key (${allDiffer ? '12 of 12' : '?'}); the steps never change (${sameSteps ? '12 of 12' : '?'})`, at: [0, 2.25, 0], tone: 'gold', alpha: L(12.4, 29.4) },
      { id: 'h', text: 'people start Happy Birthday in any key: intervals, not pitches, are kept', at: [0, 2.95, 0], tone: 'light', alpha: L(14.6, 21.4) },
      { id: 'e', text: 'yet many sing a well-known recording close to its original key (Levitin 1994)', at: [0, 2.95, 0], tone: 'dim', alpha: end(22.0) },
    ];
  },
};

// ---- scene 3: Chicago, chairs, cars and mountains ------------------------------------------------------------------------
const CHAIRS = 7;
const chairAt = (k) => [0.4 + (k % 4) * 0.7, -1.0, -0.5 + Math.floor(k / 4) * 0.7];
const chairsSet = {
  layout: (local) => {
    const counted = Math.max(0, Math.min(CHAIRS, Math.floor((local - 7.2) / 0.8)));
    const hand = counted < CHAIRS ? chairAt(counted) : chairAt(CHAIRS - 1);
    return [
      { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.35, 0], size: [7.4, 0.2, 2.0], g: 260, to: 2 },
      ...plate('q1', 'Chicago?', [-2.3, 1.2, 0], { height: 0.3, to: 2 }),
      { id: 'book', kind: 'slab', material: 'wax', tint: '#4a2e1c', channel: 2, pos: [-2.3, -0.5, 0], size: [2.4, 1.2, 0.25], g: 240, to: 2 },
      ...['5 million? (book)', '1970: 3.37 M', '2020: 2.75 M'].map((t, k) => ({ id: `ch${k}`, kind: 'text', text: t, pos: [-2.3, -0.2 - k * 0.32, 0.16], height: 0.2, font: 'mono', material: k ? 'gold' : 'chalk', channel: 3, to: 2 })),
      ...plate('q2', 'chairs?', [1.5, 1.2, 0], { height: 0.3, to: 2 }),
      ...Array.from({ length: CHAIRS }, (_, k) => [
        { id: `seat${k}`, kind: 'slab', material: 'wax', tint: k < counted ? '#e0b060' : '#7a5a3a', channel: 2, pos: chairAt(k), size: [0.36, 0.08, 0.36], grains: false, to: 2 },
        { id: `back${k}`, kind: 'slab', material: 'wax', tint: k < counted ? '#e0b060' : '#7a5a3a', channel: 2, pos: [chairAt(k)[0], -0.72, chairAt(k)[2] - 0.16], size: [0.36, 0.5, 0.06], grains: false, to: 2 },
      ]).flat(),
      { id: 'hand', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[hand[0], -0.35, hand[2] + 0.1]], grains: false, to: 2, alpha: local > 7.0 ? 1 : 0 },
      { id: 'tally', kind: 'text', text: `${counted}`, pos: [3.2, 0.4, 0], height: 0.5, font: 'mono', material: 'chalk', channel: 3, grains: false, to: 2 },
      // the chain of sizes
      { id: 'rail', kind: 'bar', material: 'iron', channel: 2, a: [-3.5, -1.1, 0], b: [3.5, -1.1, 0], thick: 0.04, g: 100, from: 2 },
      ...SIZES.map((s, i) => ({ id: `z${i}`, kind: 'spheres', material: i === SIZES.indexOf('car') || i === SIZES.length - 1 ? 'gold' : 'stone', channel: 3, radius: 0.04 + 0.012 * i, points: [[-3.4 + i * 0.34, -1.1 + 0.04 + 0.012 * i, 0]], g: 20, from: 2 })),
      { id: 'mtn', kind: 'text', text: 'mountain', pos: [3.0, -0.35, 0.1], height: 0.24, font: 'mono', material: 'gold', channel: 3, from: 2 },
      { id: 'car', kind: 'text', text: 'car', pos: [-3.4 + 13 * 0.34, -0.55, 0.1], height: 0.24, font: 'mono', material: 'gold', channel: 3, from: 2 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'f', text: 'fetched in one step: no counting comes to mind', at: [-2.3, 1.85, 0], tone: 'gold', alpha: L(2.4, 15.4) },
      { id: 'c', text: `counted: ${CHAIRS} steps for ${CHAIRS} chairs (n steps for n, against 1 to fetch)`, at: [1.6, 2.3, 0], tone: 'light', alpha: L(9.0, 15.4) },
      { id: 'm', text: 'metaknowledge: we know which questions to fetch and which to work out', at: [0, 2.8, 0], tone: 'light', alpha: L(11.0, 15.4) },
      { id: 'z', text: `car < mountain was never stored: chained through ${CAR_MOUNTAIN} of 20 small facts`, at: [0, 1.6, 0], tone: 'gold', alpha: end(16.6) },
      { id: 'w', text: 'even what we can say is often assembled on demand by processes we cannot see', at: [0, 0.9, 0], tone: 'light', alpha: end(19.0) },
    ];
  },
};

// ---- scene 4: the faucet ------------------------------------------------------------------------------------------------
const PIPE = [[-3.2, 1.0, 0], [-1.6, 1.0, 0], [-0.6, 0.4, 0], [0.6, -0.2, 0], [1.8, -0.4, 0], [3.0, -0.4, 0]];
const along = (u) => { const i = Math.min(PIPE.length - 2, Math.floor(u * (PIPE.length - 1))); return lerp3(PIPE[i], PIPE[i + 1], u * (PIPE.length - 1) - i); };
/** Where along the pipe (0..1) the j-th of n drawn orders is, with the tap at tu: never past the tap. */
export const flowAt = (j, n, tu) => tu * ((j / n + 0.37 * j) % 1);
const tapU = (local) => (local < 11.0 ? 0.3 : 0.3 + 0.55 * ease((local - 11.0) / 3.0));
const faucetSet = {
  layout: (local) => {
    const tu = tapU(local); const tap = along(tu);
    return [
      { id: 'pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', tint: '#c87a4a', channel: 2, thick: 0.09, paths: [PIPE], g: 300 },
      { id: 'tap', kind: 'gear', material: 'brass', channel: 2, pos: [tap[0], tap[1] + 0.32, 0], radius: 0.24, teeth: 6, angle: local * 0.4, thick: 0.1, grains: false },
      { id: 'stem', kind: 'bar', material: 'brass', channel: 2, a: [tap[0], tap[1], -0.09], b: [tap[0], tap[1] + 0.32, -0.09], thick: 0.04, grains: false },
      { id: 'orange', kind: 'spheres', material: 'glass', tint: '#f08a24', channel: 3, radius: 0.32, points: [[3.0, -1.2, 0.3]], g: 120, alpha: 0.35 + 0.65 * tu },
      ...plate('cx', 'cortex', [-3.0, 1.6, 0], { height: 0.24, slab: 'stone' }),
      ...plate('hd', 'hand', [3.0, 0.2, 0], { height: 0.24, slab: 'stone' }),
      { id: 'flow', kind: 'cloud', material: 'ember', body: false, g: 500, points: (j, n) => along(flowAt(j, n, tu)).map((x, d) => x + (d === 1 ? 0.12 : 0) + 0.05 * Math.sin(j * (d + 1))) },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 's', text: 'the chapter\'s speculation, not a finding', at: [0, 2.75, 0], tone: 'ember', alpha: L(0.8, 21.4) },
      { id: 'c', text: 'imagine an orange: commands to grasp it set off down the usual channels', at: [0, 2.2, 0], tone: 'light', alpha: L(2.4, 10.6) },
      { id: 'v', text: 'the further down the tap, the more vivid the image (the orange firms up)', at: [0, 2.2, 0], tone: 'gold', alpha: L(11.4, 21.4) },
      { id: 'e', text: 'later: imagined actions do engage motor areas; visual images rely mostly on visual cortex; some people have none (aphantasia)', at: [0, -1.85, 0.6], tone: 'dim', alpha: end(15.4) },
    ];
  },
};

// What holds it all up (ep10-stand-e.js): thin iron legs on the channel and timing of what they hold.
const SHELF_TOP = -1.27 + 0.12; const FLOOR_TOP = -1.35 + 0.1;
const fix = (rules) => (ps) => { const out = []; const extra = [];
  for (const p of ps) { const r = rules[p.id]; if (!r) { out.push(p); continue; } const s = r(p); if (typeof s === 'string') out.push(floated(p, s)); else { out.push(p); extra.push(...s); } }
  return [...out, ...extra]; };
const almanacStood = stood(almanacSet, fix({
  shelf: (p) => legs('almanac-shelf', p, { spread: 0.42 }),
  'card-plate': (p) => legs('almanac-card', p, { back: true, spread: 0.36, floorY: SHELF_TOP }),
}));
const melodyStood = stood(melodySet, fix({
  bench: (p) => legs('melody-bench', p, { spread: 0.42 }),
  wire: () => 'a diagram: the tune drawn as a filament, each note as high as its pitch',
  notes: () => 'a diagram: the notes of the tune, each as high as its pitch',
}));
const chairsStood = stood(chairsSet, fix({
  floor: (p) => legs('chairs-floor', p, { spread: 0.42 }),
  'q1-plate': (p) => legs('chairs-q1', p, { back: true, spread: 0.34, floorY: -0.5 + 0.6 }),
  'q2-plate': (p) => legs('chairs-q2', p, { back: true, spread: 0.34, floorY: FLOOR_TOP }),
  book: (p) => legs('chairs-book', p, { back: true, spread: 0.4, floorY: FLOOR_TOP }),
  ...Object.fromEntries(Array.from({ length: CHAIRS }, (_, k) => [`seat${k}`, (p) => corners(`seat${k}`, p, { floorY: FLOOR_TOP })])),
  hand: () => 'the counting hand: a pointer moving from chair to chair',
  rail: (p) => legs('chairs-rail', p, { spread: 0.4 }),
}));
const faucetStood = stood(faucetSet, fix({
  pipe: () => [[-2.4, 1.0], [0.0, 0.1], [2.4, -0.4]].map(([x, y], k) => ({ id: `faucet-pipe-leg${k}`, kind: 'bar', material: 'iron', tint: '#4a4440', channel: 2, grains: false, a: [x, y - 0.06, -0.1], b: [x, -1.9, -0.1], thick: 0.022 })),
  orange: () => 'the imagined orange: an image that firms up as the tap moves down, not a thing',
  'cx-plate': (p) => legs('faucet-cx', p, { back: true, spread: 0.34, z: -0.13 }),
  'hd-plate': (p) => legs('faucet-hd', p, { back: true, spread: 0.34, z: -0.13 }),
}));
const SETS = { almanac: almanacStood, melody: melodyStood, chairs: chairsStood, faucet: faucetStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  almanac: [[0, [0, 0.3, 0], 7.6]],
  melody: [[0, [0, 0.4, 0], 7.6]],
  chairs: [[0, [0, 0.3, 0], 7.6]],
  faucet: [[0, [0, 0.2, 0], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d14',
  title: 'Knowing how and knowing that',
  scenes: [
    { id: 'almanac', dur: 28, title: 'An almanac and a card',
      beats: [
        { at: 0.4, say: 'Some knowledge sits written down, where the system itself can read it.' },
        { at: 4.6, say: 'Some is a program that does the job without saying how.' },
        { at: 9.0, say: 'Six rules write English, yet never mention English or sentences.' },
        { at: 14.0, say: 'That knowledge is nowhere in particular: it is the whole at work.' },
        { at: 19.0, say: 'Our grammar is mostly how; school rules about it, that.' },
        { at: 23.6, say: 'An octopus has eight tentacles: that one we look up.' },
      ],
      camera: [VIEW(0, [0, 0.8, 8.0], [0, 0.2, 0], 7.8), VIEW(28, [0.4, 0.6, 7.8], [0.2, 0.3, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }] },
    { id: 'melody', dur: 30, title: 'A tune on a wire',
      beats: [
        { at: 0.4, say: 'Is a remembered tune a filament of notes, like tape?' },
        { at: 5.4, say: 'Or many symbols for steps, colour and rhythm, waking in turn?' },
        { at: 10.6, say: 'Keep only the steps between notes, and build it anywhere.' },
        { at: 15.6, say: 'Twelve keys, twelve sets of pitches, one list of steps.' },
        { at: 20.6, say: 'Some tunes stick and others slip: familiar figures help.' },
        { at: 25.4, say: 'Probably both kinds of storage, mixed; the test stays open.' },
      ],
      camera: [VIEW(0, [0.4, 0.6, 7.8], [0.2, 0.3, 0], 7.6), VIEW(30, [0, 0.7, 7.8], [0, 0.4, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 10.6, dur: 1.4, lift: 0.3, stagger: 0.3 }] },
    { id: 'chairs', dur: 28, title: 'Fetch or count',
      beats: [
        { at: 0.4, say: 'How many people live in Chicago? A number simply comes.' },
        { at: 5.2, say: 'How many chairs in your living room? You go and count.' },
        { at: 10.6, say: 'Both ask how many; we know which kind each is.' },
        { at: 16.4, say: 'Is a car smaller than a mountain? Nobody stored that.' },
        { at: 21.4, say: 'It is assembled from other facts, out of sight.' },
      ],
      camera: [VIEW(0, [0, 0.7, 7.8], [0, 0.4, 0], 7.6), VIEW(14, [0.2, 1.4, 7.4], [0.2, 0.2, 0], 7.6), VIEW(28, [0, 1.0, 7.6], [0, 0.2, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 6.4, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 15.8, dur: 2.2, lift: 0.5, stagger: 0.4 }] },
    { id: 'faucet', dur: 22, title: 'A tap on the way to the hand',
      beats: [
        { at: 0.4, say: 'How do we picture an orange? Hardly anyone knows how.' },
        { at: 4.6, say: 'A guess: the orders to grasp it really are sent.' },
        { at: 9.2, say: 'A tap closes somewhere on the way to the hand.' },
        { at: 13.6, say: 'The later it closes, the more real the image feels.' },
        { at: 17.8, say: 'Anger: we almost throw the cup, and the tap holds.' },
      ],
      camera: [VIEW(0, [0, 1.0, 7.6], [0, 0.2, 0], 7.6), VIEW(22, [0.3, 0.9, 7.4], [0, 0.3, 0], 7.4)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 14.4, dur: 1.2, lift: 0.2, stagger: 0.2 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('declarative knowledge', 'parchment', 'chalk', 'almanac', 'a fact stored so the system itself can read it', 'an almanac on a stone shelf', 'know.grammar',
    'real procedural knowledge shows no hands or card; and memory for facts is itself rebuilt, not just read'),
  part('a melody as steps', 'wire', 'brass', 'melody', 'a tune stored as intervals that can start on any note', 'brass notes on a wire rebuilt in 12 keys', 'know.keys',
    'whether a tune is a stored filament or a set of habits is a test proposed, not settled'),
  part('fetching against counting', 'abacus', 'wax', 'chairs', 'a question answered by a procedure rather than a stored fact', 'chairs counted one by one beside a fetched population', 'know.count',
    'counting chairs in the mind\'s eye is not counting real chairs; the steps are a model of effort'),
  part('relative sizes, assembled', 'boulder', 'gold', 'chairs', 'a fact produced by chaining small facts, not stored', 'a row of things from a sand grain to a mountain, car and mountain in gold', 'know.chain',
    'real comparison uses images and many symbols at once, not a single ordered list'),
  part('the mental tap', 'gate', 'brass', 'faucet', 'imagery as action stopped short of the muscles', 'a copper pipe with a tap on the way to a hand', 'know.tap',
    'the tap is the chapter\'s speculation; visual images rely mostly on visual, not motor, systems'),
]);

export const PROOFS = Object.freeze({
  'know.tap': P('for 20 tap positions down the pipe, every one of the 500 drawn orders stops at or before the tap, the front reaches the tap, and a later tap leaves more of the pipe live', () => {
    let cases = 0; let prev = -1;
    for (let k = 1; k <= 20; k += 1) {
      cases += 1; const tu = k / 20; const ps = Array.from({ length: 500 }, (_, j) => flowAt(j, 500, tu));
      const far = Math.max(...ps); if (ps.some((x) => x > tu + 1e-12) || far < 0.97 * tu || !(far > prev)) return fail(cases, `${tu}`); prev = far;
    }
    return { ok: true, cases };
  }),
  'know.grammar': P('the six rules generate exactly 24 sentences (every expansion listed) and none of the words English, sentence or write occurs in them', () => {
    let cases = 0; const seen = new Set();
    for (const a of N) for (const v of V) for (const b of [null, ...N]) { cases += 1; seen.add(b ? `the ${a} ${v} the ${b}` : `the ${a} ${v}`); }
    const clean = SELF_WORDS.every((w) => !ruleWords.includes(w));
    return seen.size === 24 && SENTENCES.every((x) => seen.has(x)) && clean ? { ok: true, cases } : fail(cases, `${seen.size}`);
  }, { cases: 24, domain: 'every expansion of the six rules' }),
  'know.keys': P('the theme in each of 12 keys has its own pitches (all 66 pairs of keys differ) while all 12 keep the same list of steps', () => {
    let cases = 0;
    for (let i = 0; i < 12; i += 1) for (let j = i + 1; j < 12; j += 1) { cases += 1; if (KEYS[i].join() === KEYS[j].join()) return fail(cases, `${i}/${j}`); }
    return KEYS.every((m) => steps(m).join() === steps(THEME).join()) ? { ok: true, cases } : fail(cases, 'steps');
  }, { cases: 66, domain: 'every pair of the 12 keys' }),
  'know.count': P('for rooms of 1 to 20 chairs, counting takes as many steps as chairs while fetching a stored number takes one', () => {
    let cases = 0; for (let n = 1; n <= 20; n += 1) { cases += 1; let steps0 = 0; for (let k = 0; k < n; k += 1) steps0 += 1; if (steps0 !== n || n > 1 === (steps0 === 1)) return fail(cases, `${n}`); }
    return { ok: true, cases };
  }),
  'know.chain': P('from 20 stored facts (each thing smaller than the next), every one of the 210 ordered pairs of the 21 things is derived by chaining, in as many steps as they are apart', () => {
    let cases = 0;
    for (let i = 0; i < SIZES.length; i += 1) for (let j = i + 1; j < SIZES.length; j += 1) { cases += 1; if (chain(SIZES[i], SIZES[j]) !== j - i) return fail(cases, `${SIZES[i]} ${SIZES[j]}`); }
    return { ok: true, cases };
  }, { cases: 210, domain: 'every ordered pair of the 21 things' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Procedural memory, Chicago (census figures), Motor imagery and Aphantasia, Wikipedia, CC BY-SA 4.0; Frère Jacques (public domain)',
  href: 'https://en.wikipedia.org/wiki/Procedural_memory',
  note: 'Captions are original. The grammar, the keys, the chair counts and the size chain are computed; the tap is the chapter\'s own speculation and is labelled as one. Chicago: the book says five million; the census gives 3.37 million (1970) and 2.75 million (2020).',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
