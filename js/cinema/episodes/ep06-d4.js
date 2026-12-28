/**
 * Episode 6, deep dive 4: "B-A-C-H and the hidden weave" (plan s1.dv23; the dialogue Contracrostipunctus, in our words).
 * It branches from the crab canon: the second half of the dialogue as a goblet that breaks on its maker's name, with the
 * roles of the two halves swapped; four glass bells B flat, A, C, B natural on a brass frame that turns backwards (no
 * match), upside down (no match) and both at once (every bell lands on a bell); a cloth of our own whose first beads spell
 * a sentence and, read from the end, J S BACH; and a gauge of how long a word chance spells down a shuffled margin. Every
 * count is computed (js/core/geb/canons-cinema.js); the rows are our own words.
 */
import { withModels } from '../dive-kit.js';
import { BACH_PITCHES, bachOrders, stepsOf, retrogradeOf, inversionOf, ROWS, SENTENCE, rowInitials, chanceWords } from '../../core/geb/canons-cinema.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';
import { legs, boardLegs, phonedAt, opened } from './ep06-stand-b.js';

const NOTE = { 9: 'A', 10: 'B♭ (B)', 11: 'B♮ (H)', 12: 'C' };
const sgn = (xs) => xs.map((x) => (x > 0 ? `+${x}` : `${x}`)).join(', ');
const ORDERS = bachOrders();
const CHANCE = chanceWords();
const CMAX = Math.max(...CHANCE);
const hist = (k) => CHANCE.filter((x) => x === k).length;

// ---- scene 1: the goblet and the swapped roles --------------------------------------------------------------------
const HALVES = Object.freeze([
  Object.freeze({ name: 'first half', bringer: 'the challenger', owner: 'the collector', doomed: 'a phonograph', fatal: 'a record of its own design' }),
  Object.freeze({ name: 'second half', bringer: 'a friend', owner: 'the challenger', doomed: 'a goblet', fatal: 'its maker\'s name' }),
]);
const SLOTS = ['bringer', 'owner', 'doomed', 'fatal'];
const GOB = [2.55, -0.55, 0.2];
const BURST = 24.0;
function goblet(l) {
  const whole = 1 - span(l, BURST, BURST + 0.15);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [GOB[0], -1.55, 0.1], size: [2.6, 0.22, 1.2], g: 220, k: 0.5 },
    { kind: 'spheres', material: 'glass', channel: 2, points: [[GOB[0], GOB[1] + 0.62, GOB[2]]], radius: 0.5, g: 200, alpha: whole * 0.85, to: 1 },
    { kind: 'bar', material: 'glass', channel: 2, a: [GOB[0], -1.42, GOB[2]], b: [GOB[0], GOB[1] + 0.2, GOB[2]], thick: 0.07, g: 60, alpha: whole, to: 1 },
    { kind: 'lens', material: 'glass', channel: 2, pos: [GOB[0], -1.4, GOB[2]], radius: 0.42, thick: 0.05, rot: [Math.PI / 2, 0, 0], g: 80, alpha: whole, to: 1 },
    { kind: 'text', text: 'B-A-C-H', pos: [GOB[0], GOB[1] + 0.62, GOB[2] + 0.56], height: 0.24, font: 'serif', material: 'gold', channel: 3, alpha: whole, to: 1 },
    { kind: 'cloud', material: 'glass', body: false, g: 700, k: 1.2, from: 1, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1; return [GOB[0] + (u - 0.5) * 2.2, GOB[1] + 0.4 + (v - 0.5) * 1.8 - 0.6 * q, GOB[2] + (q - 0.5) * 1.2]; } },
    ...HALVES.flatMap((h, i) => board([-2.45, 1.35 - i * 2.05, 0], [h.name, ...SLOTS.map((s) => `${s}: ${h[s]}`)], { h: 0.22, gap: 1.45, font: 'serif', ink: i ? 'gold' : 'chalk', pad: 0.5, w: 4.4 })),
    // what holds things up, appended so every piece keeps its id: two rods under the plinth, two behind each board (no grains of
    // their own, so the goblet and the boards keep all theirs)
    ...legs('gift-plinth', { pos: [GOB[0], -1.55, 0.1], size: [2.6, 0.22, 1.2] }, { grains: false }),
    ...HALVES.flatMap((h, i) => boardLegs(`gift-board${i}`, board([-2.45, 1.35 - i * 2.05, 0], [h.name, ...SLOTS.map((s) => `${s}: ${h[s]}`)], { h: 0.22, gap: 1.45, font: 'serif', ink: i ? 'gold' : 'chalk', pad: 0.5, w: 4.4 }), { grains: false })),
  ];
}
const giftLabels = (l, end) => [
  lab('swap', 'the challenger brings the doom in one half and owns the doomed thing in the other', [-2.45, 2.75, 0.3], { tone: 'gold', alpha: win(l, 11.2, 15.8) }),
  lab('inside', 'the fatal sound is written into the object itself', [GOB[0], 1.1, 0.4], { tone: 'light', alpha: win(l, 16.4, 20.8) }),
  ...['B', 'A', 'C', 'H'].map((c, i) => lab(`n${i}`, c, [GOB[0] - 0.9 + i * 0.6, 1.0, 0.4], { tone: 'gold', size: 'md', alpha: win(l, 21.4 + i * 0.6, 25.6) })),
  lab('legend', 'the son\'s note on Bach\'s last fugue; historians doubt it', [0, -2.45, 0.3], { tone: 'light', alpha: win(l, 26.8, 30.8) }),
  lab('brk', 'real glass breaks at its own pitch, not at a name: the name is the self-reference', [0, -2.45, 0.3], { tone: 'dim', alpha: end(31.4) }),
];

// ---- scene 2: four bells turned ------------------------------------------------------------------------------------
const BX = [-1.5, -0.5, 0.5, 1.5]; const MID = 10.5; const DY = 0.75; const BC = [-1.0, 0.55, 0];
const ang = (l) => ({
  a: Math.PI * (span(l, 10.8, 12.6) - span(l, 15.0, 15.8)),
  b: Math.PI * (span(l, 16.0, 17.8) - span(l, 20.2, 21.0)),
  c: Math.PI * span(l, 21.4, 23.6),
});
function bellPos(i, l) {
  const { a, b, c } = ang(l); let x = BX[i]; let y = (BACH_PITCHES[i] - MID) * DY; let z = 0;
  [x, z] = [x * Math.cos(a), x * Math.sin(a)]; [y, z] = [y * Math.cos(b), z + y * Math.sin(b)];
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  return [BC[0] + x, BC[1] + y, BC[2] + z];
}
function bells(l) {
  const ps = BX.map((_, i) => bellPos(i, l));
  const frame = [[-2.1, -1.5], [2.1, -1.5], [2.1, 1.5], [-2.1, 1.5], [-2.1, -1.5]];
  const { a, b, c } = ang(l);
  const rot = (x, y) => { let X = x; let Y = y; let Z = 0; [X, Z] = [X * Math.cos(a), X * Math.sin(a)]; [Y, Z] = [Y * Math.cos(b), Z + Y * Math.sin(b)]; [X, Y] = [X * Math.cos(c) - Y * Math.sin(c), X * Math.sin(c) + Y * Math.cos(c)]; return [BC[0] + X, BC[1] + Y, BC[2] + Z]; };
  const AIR = 'a diagram: the four pitches as bells on a frame, height for pitch, turned in the air to show the two turns';
  return [
    ...frame.slice(0, 4).map(([x, y], i) => ({ id: `bells-frame-bar${i}`, kind: 'bar', material: 'brass', channel: 2, a: rot(x, y), b: rot(...frame[i + 1]), thick: 0.06, g: 80, float: AIR })),
    { id: 'bells-frame-cords', kind: 'tubes', material: 'brass', channel: 2, paths: BX.map((x, i) => [rot(x, 1.5), ps[i]]), thick: 0.02, g: 120, float: AIR },
    { kind: 'spheres', material: 'ice', channel: 1, points: BX.map((x, i) => [BC[0] + x, BC[1] + (BACH_PITCHES[i] - MID) * DY, 0]), radius: 0.12, g: 100, alpha: 0.5, float: 'a diagram: where the bells hung before the turn' },
    { kind: 'spheres', material: 'glass', channel: 2, points: ps, radius: 0.26, g: 320, float: AIR },
    ...BX.map((x, i) => ({ kind: 'text', text: ['B', 'A', 'C', 'H'][i], pos: [BC[0] + x, -1.45, 0.3], height: 0.42, font: 'serif', material: 'gold', channel: 3 })),
    ...board([3.15, 0.55, 0], ['B-A-C-H  -1 +3 -1', 'backwards  +1 -3 +1', 'upside down  +1 -3 +1', 'both  -1 +3 -1'], { h: 0.22, font: 'mono', ink: 'gold', pad: 0.4 }),
    ...boardLegs('bells-board', board([3.15, 0.55, 0], ['B-A-C-H  -1 +3 -1', 'backwards  +1 -3 +1', 'upside down  +1 -3 +1', 'both  -1 +3 -1'], { h: 0.22, font: 'mono', ink: 'gold', pad: 0.4 })),
  ];
}
const bellsLabels = (l, end) => {
  const { a, b, c } = ang(l);
  const state = c > 3.0 ? 'every bell lands on a bell' : a > 3.0 ? 'backwards: no bell lands on a bell' : b > 3.0 ? 'upside down: no bell lands on a bell' : null;
  return [
    lab('names', BACH_PITCHES.map((p) => NOTE[p]).join(' · '), [BC[0], 2.35, 0.3], { tone: 'light', alpha: win(l, 1.0, 9.8) }),
    lab('steps', `steps ${sgn(stepsOf(BACH_PITCHES))}`, [BC[0], -2.1, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 6.0, 10.4) }),
    lab('state', state ?? '', [BC[0], 2.35, 0.3], { tone: c > 3 ? 'gold' : 'ember', size: 'md', alpha: state ? win(l, 12.6, 25.8) : 0 }),
    lab('exact', `even the pitches return: each p becomes 21 − p, backwards: ${inversionOf(retrogradeOf(BACH_PITCHES)).join(', ')}`, [BC[0], -2.1, 0.3], { tone: 'light', alpha: win(l, 23.8, 26.0) }),
    lab('all', `of all ${ORDERS.length} orders of these four notes, ${ORDERS.filter((o) => o.both).length} survive both turns; none survives one alone`, [0.6, -2.55, 0.3], { tone: 'gold', alpha: end(26.6) }),
  ];
};

// ---- scene 3: the selvage -----------------------------------------------------------------------------------------
const RY = (r) => 2.55 - r * 0.205; const LETTERS = [...rowInitials()];
function cloth(l, faint = 0) {
  return [
    { kind: 'tubes', material: 'thread', channel: 1, paths: Array.from({ length: 16 }, (_, i) => [[-3.3 + i * 0.5, 2.7, -0.05], [-3.3 + i * 0.5, -2.35, -0.05]]), thick: 0.01, g: 300, tint: '#bfae8c' },
    ...ROWS.map((_, r) => ({ kind: 'band', material: 'thread', channel: 1, path: [[-3.45, RY(r), 0.0], [4.3, RY(r), 0.0]], width: 0.17, tint: r % 2 ? '#3a4a6a' : '#5a3d2a', g: 50 })),
    { kind: 'spheres', material: 'glass', channel: 2, points: ROWS.map((_, r) => [-3.7, RY(r), 0.08]), radius: 0.075, g: 260 },
    ...LETTERS.map((ch, r) => ({ kind: 'text', text: ch, pos: [-4.05, RY(r), 0.12], height: 0.19, font: 'serif', material: 'gold', channel: 3 })),
    ...ROWS.map((t, r) => ({ kind: 'text', text: t.slice(1), pos: [-3.38, RY(r), 0.12], height: 0.15, font: 'serif', material: 'chalk', channel: 3, align: 'left', g: 12 * t.length })),
    ...(faint ? [{ kind: 'tubes', straight: true, material: 'brass', channel: 2, paths: [[23, 22, 21, 20, 19, 18].map((r, i) => [-3.7 + (i % 2 ? 0.22 : -0.22), RY(r), 0.16])], thick: 0.03, g: 200, alpha: faint }] : []),
  ];
}
const selvageLabels = (l, end) => [
  lab('fwd', `down the beads: ${SENTENCE}`, [-0.4, -2.75, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 11.2, 15.8) }),
  lab('back', `from the end: ${[...rowInitials()].reverse().join('').slice(0, 6).replace(/^(.)(.)(.*)$/, '$1 $2 $3')} …`, [-0.4, -2.75, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 16.4, 20.8) }),
  lab('dlg', 'the dialogue: the first letters of its speeches spell a sentence naming its author', [0, -2.75, 0.3], { tone: 'light', alpha: win(l, 21.6, 25.8) }),
  lab('dd', 'that sentence\'s word initials, read back from J, spell J S BACH: a double-decker', [0, -2.75, 0.3], { tone: 'gold', alpha: end(26.6) }),
];

// ---- scene 4: hidden, and chance ------------------------------------------------------------------------------------
const GAUGE = { a: [-3.6, -2.3, 0.35], b: [3.6, -2.3, 0.35] };
const gx = (k) => GAUGE.a[0] + (GAUGE.b[0] - GAUGE.a[0]) * (k / 24);
function hidden(l) {
  const found = span(l, 10.8, 13.0);
  return [
    ...cloth(l, 0.15 + 0.85 * found).map((p) => (p.kind === 'text' && p.font === 'serif' && p.height < 0.17 ? { ...p, to: 1, height: 0.16 } : p)), // rows a little taller here, to read on a phone
    { kind: 'text', text: 'ACROSTIC', pos: [-1.6 + 1.0 * span(l, 1.0, 4.0), 3.4, 0.3], height: 0.42, font: 'serif', material: 'gold', channel: 3, to: 1 },
    { kind: 'text', text: 'CONTRAPUNCTUS', overlaps: 'the title passes under the badge as the camera drops to the gauge', pos: [1.6 - 1.0 * span(l, 1.0, 4.0), 2.95, 0.3], height: 0.42, font: 'serif', material: 'gold', channel: 3, to: 1 },
    { kind: 'text', text: 'CONTRACROSTIPUNCTUS', pos: [0, 3.2, 0.3], height: 0.46, font: 'serif', material: 'gold', channel: 3, from: 1 },
    { id: 'hidden-gauge-bar', kind: 'bar', material: 'brass', channel: 2, a: GAUGE.a, b: GAUGE.b, thick: 0.05, g: 160, from: 1 },
    ...[0, 6, 12, 18, 24].map((k) => ({ id: `hidden-gauge-tick${k}`, kind: 'bar', material: 'brass', channel: 2, a: [gx(k), -2.42, 0.35], b: [gx(k), -2.18, 0.35], thick: 0.025, g: 20, from: 1 })),
    { kind: 'spheres', material: 'gold', channel: 2, points: [[gx(24), -2.3, 0.4]], radius: 0.15, g: 50, from: 1 },
    { kind: 'spheres', material: 'stone', channel: 1, points: [[gx(CMAX * span(l, 21.4, 23.4)), -2.3, 0.4]], radius: 0.14, g: 50, from: 1 },
  ];
}
const hiddenLabels = (l, end) => [
  lab('voices', 'two voices: the record half and the goblet half, one subject', [0.4, 4.2, 0.3], { tone: 'light', alpha: win(l, 6.0, 10.4) }),
  lab('found', 'an unmarked thread through J, S, B, A, C, H: there only for the one who looks', [-0.6, -2.5, 0.4], { tone: 'gold', alpha: win(l, 12.0, 16.0) }),
  lab('hist', `1000 shuffles of these rows · longest word chance spells: 1 letter ${hist(1)}, 2 ${hist(2)}, 3 ${hist(3)}, 4 ${hist(4)}, 5 ${hist(5)}`, [0.4, -1.85, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 22.0, 31.4) }),
  lab('cmax', `chance: at most ${CMAX}`, [gx(CMAX), -2.72, 0.4], { tone: 'ember', alpha: win(l, 23.4, 31.4) }),
  lab('plant', 'planted: 24', [gx(24) - 0.4, -2.72, 0.4], { tone: 'gold', alpha: win(l, 23.4, 31.4) }),
  lab('brk', 'a long, apt pattern is evidence of design; the count alone does not prove intent', [0, -3.3, 0.3], { tone: 'dim', alpha: end(27.0) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep06d4',
  title: 'B-A-C-H and the hidden weave',
  scenes: [
    {
      id: 'gift', dur: 34, title: 'A goblet etched with a name',
      beats: [
        { at: 0.5, say: 'In the dialogue\'s second half, a friend brings a glass goblet.' },
        { at: 5.6, say: 'Its maker, the story claims, was Bach; his name is etched inside.' },
        { at: 10.8, say: 'The roles have swapped: the challenger now owns what will break.' },
        { at: 16.0, say: 'This time the fatal sound lies in the object: its maker\'s name.' },
        { at: 21.2, say: 'B, A, C, and as H sounds, the goblet bursts. Then silence.' },
        { at: 26.4, say: 'Bach\'s last fugue breaks off where his name enters, says the legend.' },
        { at: 31.4, say: 'Glass breaks at its own pitch; the name is the self-reference.' },
      ],
      camera: phonedAt([at(0, [-2.4, 0.6, 8.6], [-2.4, 0.4, 0], 6.4), at(9, [0, 0.4, 10.4], [0, 0.0, 0]), at(16, [2.8, 0.1, 5.6], [2.8, -0.3, 0], 5.4), at(26, [0.6, 0.4, 9.6], [0.6, 0.0, 0]), at(34, [0, 0.4, 10.4], [0, 0.0, 0])], [[0, [-2.45, 0.4, 0], 5.0], [6.2, [2.55, -0.2, 0.2], 3.4], [11.4, [-2.45, 0.3, 0], 5.0], [16.6, [2.55, 0.0, 0.2], 3.6], [27.0, [-0.8, 0.0, 0], 8.4]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }, { at: BURST - 0.2, dur: 0.8, lift: 0.4, stagger: 0.1 }],
    },
    {
      id: 'bells', dur: 32, title: 'Four bells turned over',
      beats: [
        { at: 0.5, say: 'German names: B is our B flat, and H our B natural.' },
        { at: 5.6, say: 'So B-A-C-H is a tune: down one, up three, down one.' },
        { at: 10.8, say: 'Turned backwards: up one, down three, up one. No bell matches.' },
        { at: 16.0, say: 'Turned upside down: the same failure. Neither turn keeps the name.' },
        { at: 21.2, say: 'Backwards and upside down together: every bell lands on a bell.' },
        { at: 26.6, say: 'Of the 24 orders of these notes, just eight have this symmetry.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.6, 10.2], [0.2, 0.4, 0]), at(14, [-0.4, 1.6, 9.4], [-0.4, 0.5, 0]), at(32, [0.4, 0.4, 10.2], [0.2, 0.3, 0])], [[0, [-1.0, 0.5, 0], 5.0], [6.2, [0.8, 0.4, 0], 8.4]]),
      shots: [{ at: 0.3, dur: 2.8, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'selvage', dur: 32, title: 'The selvage',
      beats: [
        { at: 0.5, say: 'Poets hide a word in the first letters of lines: an acrostic.' },
        { at: 5.6, say: 'Each row of this cloth is a line; each begins with a bead.' },
        { at: 10.8, say: 'Down the selvage, the beads say that the first beads spell HCABSJ.' },
        { at: 16.0, say: 'Read them from the end: J, S, then B, A, C, H.', concept: 'contracrostic' },
        { at: 21.2, say: 'The dialogue does it too: its speeches\' first letters make a sentence.' },
        { at: 26.4, say: 'Read that sentence backwards by word initials, and Bach appears.' },
      ],
      camera: phonedAt([at(2.5, [-1.0, 1.8, 6.4], [-0.8, 1.6, 0], 6), at(9, [0.2, 0.2, 10.4], [0.2, 0.2, 0]), at(14, [-6.25, 0.05, 10.4], [-2.6, -0.16, 0], 8.4), at(20, [-6.25, 0.05, 10.4], [-2.6, -0.16, 0], 8.4), at(26, [0.2, -0.25, 11.2], [0.2, -0.25, 0]), at(32, [0.4, -0.45, 11.2], [0.2, -0.25, 0])], [[0, [-2.0, 0.6, 0], 5.8]]),
      shots: [{ at: 0.3, dur: 3.4, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'hidden', dur: 32, title: 'Found, or put there?',
      beats: [
        { at: 0.5, say: 'The title crosses acrostic with contrapunctus, Bach\'s name for his fugues.' },
        { at: 5.6, say: 'Its two halves, record and goblet, are two voices on one subject.' },
        { at: 10.8, say: 'Bach never pointed out his name; those who seek it find it.' },
        { at: 16.0, say: 'But seek long enough, and chance spells words down any margin.' },
        { at: 21.2, say: 'Shuffle these rows a thousand times: chance spells five letters at most.' },
        { at: 26.4, say: 'Twenty-four apt letters are far beyond chance; one short word is not.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.35, 12.9], [0, 0.35, 0], 8.6), at(10, [0.4, 0.35, 12.9], [0.2, 0.35, 0]), at(20, [0.2, -0.6, 9.6], [0, -1.2, 0]), at(32, [0, 0.35, 12.9], [0, 0.35, 0])], [[0, [-0.9, 1.3, 0], 7.6], [6.2, [-0.95, 1.3, 0], 7.2], [11.4, [-0.95, 1.3, 0], 6.8], [16.6, [-0.2, 0.9, 0], 8.1]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 16.0, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
  ],
}));

const SETS = {
  gift: set('gift', goblet, giftLabels),
  bells: set('bells', bells, bellsLabels),
  selvage: set('selvage', (l) => cloth(l), selvageLabels),
  hidden: set('hidden', hidden, hiddenLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Glass and needlework', anchors: Object.freeze([
  Object.freeze({ noun: 'goblet', shares: 'a glass that rings at a pitch of its own' }),
  Object.freeze({ noun: 'bead', shares: 'one bead at the start of each row lines up down the edge' }),
  Object.freeze({ noun: 'needle', shares: 'a fine point that picks one thread out of many' }),
]) });
export const CAST = Object.freeze([
  part('a structure undone by its own name', 'goblet', 'glass', 'gift', 'the second half repeats the first with every role moved', 'a goblet that bursts when its maker\'s name is played', 'canons.roles',
    'glass shatters at its own resonance; the name is the story\'s device for self-reference'),
  part('B-A-C-H backwards and upside down', 'bell', 'glass', 'bells', 'the four notes are their own retrograde inversion, and neither turn alone keeps them', 'four bells that land on bells only after a half turn in their own plane', 'canons.bach',
    'bells are spaced evenly by semitone; real pitch is logarithmic, but only the steps matter'),
  part('an acrostic in a cloth', 'bead', 'glass', 'selvage', 'first letters of lines read as a second text, and backwards as a third', 'beads at the start of each weft row line up into a sentence', 'canons.acrostic',
    'a bead is just placed; a writer must make each line sound natural too'),
  part('a woven text', 'loom', 'thread', 'selvage', 'lines read along, and a message read down', 'weft rows read across, a selvage read down', 'canons.acrostic',
    'cloth carries no words; the rows here are our own lines'),
  part('the solver\'s eye', 'needle', 'brass', 'hidden', 'a pattern found by looking, judged against chance', 'a gauge that sets the planted message against what chance spells', 'canons.chance',
    'improbability shows design is likely; it does not show what the designer meant'),
]);
export const PROOFS = Object.freeze({
  'canons.roles': P('in each of the four role slots the two halves differ, and the bringer of the first half\'s doom owns the second half\'s doomed thing',
    () => { const r = every(SLOTS, (s) => HALVES[0][s] !== HALVES[1][s] || 'same'); return r.ok && HALVES[0].bringer === HALVES[1].owner ? r : { ...r, ok: false, fault: r.fault ?? 'swap' }; },
    { cases: 4, domain: 'the four role slots of the two halves' }),
  'canons.bach': P('of the 24 orders of B flat, A, C, B natural, exactly the eight with first + last = middle pair = 21 are their own retrograde inversion, B-A-C-H among them, and none is its own retrograde or inversion alone',
    () => { const r = every(ORDERS, (o) => (o.both === (o.order[0] + o.order[3] === 21 && o.order[1] + o.order[2] === 21) && !o.retro && !o.inv) || 'symmetry'); return r.ok && ORDERS.filter((o) => o.both).length === 8 && ORDERS.find((o) => o.order.join() === BACH_PITCHES.join()).both ? r : { ...r, ok: false, fault: r.fault ?? 'count' }; },
    { cases: 24, domain: 'the 24 orders of the four notes' }),
  'canons.acrostic': P('each of the 24 rows begins with the next letter of THE FIRST BEADS SPELL HCABSJ, and the initials read from the end begin J S BACH',
    () => { const s = SENTENCE.replaceAll(' ', ''); const r = every(ROWS.map((_, i) => i), (i) => ROWS[i][0] === s[i] || 'initial'); return r.ok && [...rowInitials()].reverse().join('').startsWith('JSBACH') ? r : { ...r, ok: false, fault: r.fault ?? 'backwards' }; }),
  'canons.chance': P('in 1000 fixed shuffles of the 24 rows, the longest word the initials spell is never longer than five letters, far short of the 24 planted',
    () => every(CHANCE, (k) => (k <= 5 && k < 24) || `${k} letters`)),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'BACH motif; Acrostic; The Art of Fugue, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BACH_motif',
  note: 'A deep dive of episode 6 (the dialogue Contracrostipunctus, told in our own words). The cloth\'s 24 rows are our own; every order, turn, initial and chance count is computed (js/core/geb/canons-cinema.js).',
});
const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  selvage: "our 24 rows of cloth spelling the acrostic",
  hidden: "our 24 rows of cloth",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
