/**
 * Episode 6, deep dive 5: "The fortune, the jukebox and the stretched theme" (plan s2.dv12; the dialogue Canon by
 * Intervallic Augmentation, in our words). It branches from augmentation and stretches the other axis: a brass comb slides
 * over fifteen glass letter beads and finds two readings and one nonsense; one card fed to three music boxes plays B-A-C-H,
 * C-A-G-E and B-C-A-H; a brass pantograph on a stone stave multiplies every step by 10/3 and rounds, and shrinks it back
 * without loss; a blank card in a noisy room. Every reading, step, note and count is computed (js/core/geb/canons-cinema.js).
 */
import { SLIP, frame, allWords, readings, stretches, stretch, shrink, tune, spell, factorSearch, PLAYERS, CARDS, tuneOf } from '../../core/geb/canons-cinema.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';
import { rod, legs, backLegs, withIds, phonedAt, opened } from './ep06-stand-b.js';

const sgn = (xs) => xs.map((x) => (x > 0 ? `+${x}` : `${x}`)).join(', ');
const CHAIN = stretches(6);
const FACTORS = factorSearch();
const lerp = (a, b, u) => a + (b - a) * u;

// ---- scene 1: the comb ------------------------------------------------------------------------------------------------
const BX = (i) => -4.2 + i * 0.6;
// how many cuts of the slip read as whole words: computed once (2^14 cuts), not on every frame
const READINGS = readings().length;
const shiftAt = (l) => span(l, 10.8, 12.2) + span(l, 16.0, 17.4) - span(l, 21.2, 22.6);
function comb(l) {
  const s = shiftAt(l);
  const teeth = []; for (let k = 0; k < 6; k += 1) { const c = 3 * k + s; if (c > 0.05 && c < 14.95) teeth.push([c, k]); }
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.35, -0.2], size: [9.8, 1.5, 0.3], g: 300, k: 0.45 },
    { kind: 'spheres', material: 'glass', channel: 2, points: [...SLIP].map((_, i) => [BX(i), -0.35, 0.1]), radius: 0.24, g: 600 },
    ...[...SLIP].map((ch, i) => ({ kind: 'text', text: ch, pos: [BX(i), -0.35, 0.42], height: 0.36, font: 'serif', material: 'gold', channel: 3 })),
    // the comb is one object, its back and the teeth set in it (each tooth keeps its own id as the comb slides)
    { id: 'comb-comb-back', kind: 'bar', material: 'brass', channel: 2, a: [-4.7, 0.95, 0.15], b: [4.7, 0.95, 0.15], thick: 0.07, g: 160 },
    ...teeth.map(([c, k]) => ({ id: `comb-comb-tooth${k}`, kind: 'bar', material: 'brass', channel: 2, a: [BX(c - 0.5), 0.95, 0.15], b: [BX(c - 0.5), -0.75, 0.15], thick: 0.035, g: 40 })),
    ...withIds('comb-note', board([0, -2.05, 0], ['5 of 17 syllables survive'], { h: 0.28, ink: 'chalk', mat: 'stone', pad: 0.5, from: 0 })),
    ...backLegs('comb-stone', { pos: [0, -0.35, -0.2], size: [9.8, 1.5, 0.3] }),
  ];
}
const combLabels = (l, end) => {
  const s = Math.round(shiftAt(l)); const pieces = frame(SLIP, s); const ok = allWords(pieces);
  const out = []; let at0 = 0;
  pieces.forEach((w, i) => { const mid = at0 + (w.length - 1) / 2; out.push(lab(`w${i}`, w, [BX(mid), 1.45, 0.3], { tone: ok ? 'gold' : 'ember', size: 'md', alpha: win(l, 5.6, 33.4) })); at0 += w.length; });
  for (let i = pieces.length; i < 6; i += 1) out.push(lab(`w${i}`, '', [0, 0, 0], { alpha: 0 }));
  out.push(lab('all', `all ${2 ** (SLIP.length - 1)} ways to cut the slip: ${READINGS} read as whole words`, [0, 2.2, 0.3], { tone: 'light', alpha: win(l, 17.4, 25.8) }));
  out.push(lab('gene', 'mRNA is read in triplets: one base added or lost shifts every codon after it', [0, 2.2, 0.3], { tone: 'light', alpha: win(l, 26.6, 30.6) }));
  out.push(lab('brk', 'the frame chooses among readings; it cannot create one the letters do not allow', [0, -2.85, 0.3], { tone: 'dim', alpha: end(31.2) }));
  return out;
};

// ---- scene 2: three music boxes ----------------------------------------------------------------------------------
const BOXX = [-3.1, 0, 3.1];
const TUNES = PLAYERS.map((p) => tuneOf(p, CARDS[0]));
const ny = (p) => 0.55 + p * 0.062;
// fed, the card stands in the box's slot against its front face
const cardAt = (l) => { const k = l < 10.8 ? -1 : l < 16 ? 0 : l < 21.2 ? 1 : 2; return k < 0 ? [-4.6, -0.9, 0.5] : [BOXX[k], -0.5, 0.75]; };
const playing = (l) => (l < 10.8 ? -1 : l < 16 ? 0 : l < 21.2 ? 1 : l < 26.4 ? 2 : -1);
function boxes(l) {
  const pl = playing(l);
  return [
    { id: 'boxes-rail-bar', kind: 'bar', material: 'iron', channel: 2, a: [-4.8, -1.25, 0.3], b: [4.8, -1.25, 0.3], thick: 0.05, g: 120 },
    ...BOXX.flatMap((x, k) => [
      { id: `boxes-box${k}-case`, kind: 'slab', material: 'brass', channel: 2, pos: [x, -0.75, 0], size: [1.7, 0.85, 0.9], g: 200 },
      { id: `boxes-box${k}-crank`, kind: 'gear', material: 'brass', channel: 2, pos: [x + 0.95, -0.7, 0], radius: 0.3, teeth: 10, rot: [0, Math.PI / 2, 0], angle: pl === k ? l * 4 : 0, g: 80 },
      { kind: 'text', text: PLAYERS[k].id, pos: [x, -0.75, 0.48], height: 0.3, font: 'mono', material: 'chalk', channel: 3 },
      { kind: 'spheres', material: 'gold', channel: 2, points: TUNES[k].map((p, i) => [x - 0.6 + i * 0.4, ny(p), 0]), radius: 0.09, g: 120, float: TUNE_AIR },
      { kind: 'tubes', material: 'chalk', channel: 1, paths: [TUNES[k].map((p, i) => [x - 0.6 + i * 0.4, ny(p), -0.02])], thick: 0.018, straight: true, g: 120, float: TUNE_AIR },
      ...spell(TUNES[k]).map((n, i) => ({ kind: 'text', text: n, pos: [x - 0.6 + i * 0.4, ny(TUNES[k][i]) + (i % 2 ? -0.32 : 0.3), 0.05], height: 0.24, font: 'serif', material: 'gold', channel: 3 })),
    ]),
    { id: 'boxes-card', kind: 'slab', material: 'wax', channel: 1, pos: cardAt(l), size: [0.9, 0.12, 0.6], g: 80, ...(l < 10.8 ? { float: 'the card held out, before it is fed to a box' } : {}) },
    ...[-4.6, 4.6].map((x, i) => rod(`boxes-rail-leg${'LR'[i]}`, [x, -1.3, 0.3], { thick: 0.02 })),
  ];
}
const TUNE_AIR = 'a diagram: the tune the box plays, each note drawn at the height of its pitch';
const boxLabels = (l, end) => [
  ...BOXX.map((x, k) => lab(`st${k}`, `steps ${sgn(stretches(3)[k])}`, [x, k === 2 ? -0.2 : 0.1, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 10.8 + k * 5.2, 33.4) })),
  lab('misprint', `the text once calls this third player\nB-1 again: a misprint;\nthe button pressed was ${PLAYERS[2].id}`, [0, 3.1, 0.3], { tone: 'ember', alpha: win(l, 21.6, 26.0) }),
  lab('shape', 'one shape each time: down, up, down; the middle step about three times the others', [0, 3.4, 0.3], { tone: 'gold', alpha: win(l, 26.8, 30.6) }),
  lab('brk', 'is the song in the card or the box? the dialogue leaves it open', [0, -2.3, 0.3], { tone: 'dim', alpha: end(31.2) }),
];

// ---- scene 3: the pantograph -----------------------------------------------------------------------------------------
const ZX = [-3.4, -0.5, 2.6]; const PY = (p) => -2.05 + p * 0.115;
const ZT = [tune(10, CHAIN[0]), tune(12, CHAIN[1]), tune(10, CHAIN[2])];
const zpts = (k) => ZT[k].map((p, i) => [ZX[k] + i * 0.55, PY(p), 0.12]);
function pantograph(l) {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.2, -0.2], size: [9.6, 5.3, 0.2], g: 300, k: 0.4 },
    { kind: 'spheres', material: 'stone', channel: 1, points: Array.from({ length: 35 }, (_, p) => [-4.5, PY(p), 0]), radius: 0.035, g: 120 },
    { kind: 'gear', material: 'brass', channel: 2, pos: [-3.95, 1.75, 0.1], radius: 0.24, teeth: 12, angle: -l * 1.0, g: 100 },
    { kind: 'gear', material: 'brass', channel: 2, pos: [-2.87, 1.75, 0.1], radius: 0.8, teeth: 40, angle: l * 0.3 + 0.08, g: 200 },
    ...[0, 12, 24].map((p) => ({ kind: 'text', text: ['C', 'C\'', 'C\'\''][p / 12], pos: [-4.15, PY(p), 0.12], height: 0.22, font: 'serif', material: 'chalk', channel: 3 })),
    ...ZT.flatMap((ps, k) => [
      { kind: 'tubes', material: 'chalk', channel: 1, paths: [zpts(k)], thick: 0.028, straight: true, g: 160, from: k },
      { kind: 'spheres', material: 'gold', channel: 2, points: zpts(k), radius: 0.075, g: 100, from: k },
      { kind: 'text', text: spell(ps).join(' - '), pos: [ZX[k] + 0.82, k === 2 ? 2.35 : PY(Math.max(...ps)) + 0.45, 0.15], height: 0.3, font: 'serif', material: 'gold', channel: 3, from: k },
    ]),
  ];
}
const pantoLabels = (l, end) => [
  ...[0, 1, 2].map((k) => lab(`s${k}`, sgn(CHAIN[k]), [ZX[k] + 0.82, -2.35, 0.3], { tone: 'light', alpha: win(l, [1.0, 6.6, 11.6][k], 33.4) })),
  lab('x', '× 10/3, rounded: 12 teeth drive 40', [-2.9, 2.85, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 6.0, 15.6) }),
  lab('undo', `shrink by 3/10 and round: all 73 steps from −36 to +36 come back exact`, [0, 2.75, 0.3], { tone: 'gold', alpha: win(l, 21.6, 25.8) }),
  lab('oct', `an octave, +12, becomes ${stretch([12])[0]}: not a whole number of octaves`, [0, 2.75, 0.3], { tone: 'ember', alpha: win(l, 26.8, 30.6) }),
  lab('more', `then ${CHAIN.slice(3).map((c, i) => spell(tune(10, c)).join('-')).join(' · ')}: no return`, [0, 2.75, 0.3], { tone: 'light', size: 'xs', alpha: end(31.2) }),
];

// ---- scene 4: the silent card ------------------------------------------------------------------------------------
const PAIRS = PLAYERS.flatMap((p) => CARDS.map((c) => ({ p: p.id, c: c.join(), t: tuneOf(p, c).join() })));
function silent(l) {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, 0], size: [9.4, 0.25, 3.0], g: 300, k: 0.4 },
    ...[-1.7, 1.7].flatMap((x, k) => [
      { id: `silent-box${k}-case`, kind: 'slab', material: 'brass', channel: 2, pos: [x, -0.95, 0], size: [1.8, 0.95, 1.0], g: 200 },
      { id: `silent-box${k}-crank`, kind: 'gear', material: 'brass', channel: 2, pos: [x + 1.0, -0.9, 0], radius: 0.3, teeth: 10, rot: [0, Math.PI / 2, 0], angle: l * 3, g: 80 },
      { kind: 'slab', material: 'wax', channel: 1, pos: [x, -0.4, 0.1], size: [1.2, 0.06, 0.8], g: 80 },
    ]),
    { kind: 'spheres', material: 'brass', channel: 2, points: [[-1.95, -0.33, -0.1], [-1.65, -0.33, 0.25], [-1.35, -0.33, -0.15], [-1.85, -0.33, 0.35]], radius: 0.05, g: 60 },
    // the bowls sit on the table top (their rims 0.22 above it)
    ...[[-3.9, -1.2, 0.7], [3.8, -1.2, -0.6], [-3.6, -1.2, -0.9], [3.6, -1.2, 0.9]].flatMap((c, i) => [
      { kind: 'bowl', material: 'brass', channel: 2, pos: c, radius: 0.32, depth: 0.22, g: 60 },
      { kind: 'bar', material: 'iron', channel: 2, a: [c[0] + 0.25, -1.38, c[2] + 0.3], b: [c[0] + 0.75, -1.38, c[2] + 0.1 * (i - 1.5)], thick: 0.025, g: 20 },
    ]),
    { kind: 'cloud', material: 'light', body: false, g: 700, k: 0.9, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1; return [1.7 + (u - 0.5) * 2.6 * (0.4 + v), -0.4 + v * 2.6, (q - 0.5) * 1.4 * (0.4 + v)]; } },
    ...[-1.1, 1.1].flatMap((z, i) => legs(`silent-table${'FB'[i]}`, { pos: [0, -1.55, z], size: [9.4, 0.25, 0.1] }, { spread: 0.46 })),
  ];
}
const silentLabels = (l, end) => [
  lab('punched', 'punched card: B-A-C-H', [-1.7, 0.35, 0.4], { tone: 'gold', alpha: win(l, 1.0, 33.4) }),
  lab('blank', 'blank card', [1.7, 0.35, 0.4], { tone: 'light', alpha: win(l, 1.0, 33.4) }),
  lab('bits', `${PAIRS.length} box-card pairs, ${new Set(PAIRS.map((x) => x.t)).size} tunes · a choice of 3 = ${Math.log2(3).toFixed(2)} bits`, [0, 2.6, 0.3], { tone: 'gold', alpha: win(l, 6.0, 10.4) }),
  lab('who', 'one card: the box carries the choice · one box: the card does', [0, 2.6, 0.3], { tone: 'gold', alpha: win(l, 11.0, 15.6) }),
  lab('cage', 'Cage, 4′33″ (1952): the players play nothing; the room is the music', [0, 2.6, 0.3], { tone: 'light', alpha: win(l, 16.4, 25.8) }),
  lab('brk', '"which holds more?" needs a measure: Chapter VI asks how much a mechanism adds', [0, 2.6, 0.3], { tone: 'dim', alpha: end(26.8) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep06d5',
  title: 'The fortune, the jukebox and the stretched theme',
  scenes: [
    {
      id: 'comb', dur: 34, title: 'One slip, two readings',
      beats: [
        { at: 0.5, say: 'A fortune slip, its spaces eaten: fifteen letters in one run.' },
        { at: 5.6, say: 'Cut after every third letter: ONE WAR TWO EAR EWE.' },
        { at: 10.8, say: 'Move every cut one letter on: O NEW ART WOE ARE WE.' },
        { at: 16.0, say: 'Move once more, and the groups are nonsense. The letters allow two.', concept: 'reading frame' },
        { at: 21.2, say: 'The letters fix what can be read; the reader supplies the frame.' },
        { at: 26.4, say: 'Genes are read in triplets too, and a one-letter slip garbles all.' },
        { at: 31.0, say: 'One friend counts its syllables; the other only reads its sense.' },
      ],
      camera: phonedAt([at(0, [-2.6, 0.4, 5.6], [-2.6, 0.0, 0], 5), at(9, [0, 0.4, 10.2], [0, 0.0, 0]), at(34, [0.4, 0.6, 10.2], [0, 0.0, 0])], [[0, [0, -0.2, 0], 9.4]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'boxes', dur: 34, title: 'One card, three boxes',
      beats: [
        { at: 0.5, say: 'A jukebox with one fixed record and many moving players.' },
        { at: 5.6, say: 'Here, one punched card, fed to three music boxes in turn.' },
        { at: 10.8, say: 'Box B-1 plays B-A-C-H: down one, up three, down one.' },
        { at: 16.0, say: 'Box C-3 plays C-A-G-E: down three, up ten, down three.' },
        { at: 21.2, say: 'Box B-10 plays B-C-A-H, in leaps of ten and thirty-three.' },
        { at: 26.4, say: 'Same shape each time: is the song in the card, or the box?' },
        { at: 31.0, say: 'The dialogue leaves it open; Chapter VI asks what each adds.' },
      ],
      camera: phonedAt([at(2.5, [-3.0, 0.6, 6.4], [-2.6, 0.3, 0], 6), at(10, [0, 0.8, 10.4], [0, 0.6, 0]), at(34, [0.4, 1.0, 10.4], [0, 0.6, 0])], [[0, [0, 0.2, 0], 9.4]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'pantograph', dur: 34, title: 'Stretching the steps',
      beats: [
        { at: 0.5, say: 'In semitones, B-A-C-H steps minus one, plus three, minus one.' },
        { at: 5.6, say: 'Multiply each by ten thirds and round: minus three, ten, minus three.' },
        { at: 10.8, say: 'From C that spells C-A-G-E. Again: minus ten, thirty-three, minus ten.' },
        { at: 16.0, say: 'From B flat, that lands on C, then A, then H: B-C-A-H.' },
        { at: 21.2, say: 'Shrink by three tenths and round: every step comes back. Nothing lost.' },
        { at: 26.4, say: 'Yet an octave becomes forty semitones: keys and chords are not kept.' },
        { at: 31.0, say: 'Stretch on, and the name never returns. It came back once, by luck.' },
      ],
      camera: phonedAt([at(2.5, [-2.6, -0.6, 6.2], [-2.6, -0.9, 0], 5.6), at(12, [0, 0.2, 10.4], [0, 0.0, 0]), at(34, [0.4, 0.4, 10.2], [0, 0.1, 0])], [[0, [-2.6, -0.4, 0], 4.6], [6.4, [0.05, 0.1, 0], 8.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 5.8, dur: 1.4, lift: 0.3, stagger: 0.2 }, { at: 11.0, dur: 1.4, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'silent', dur: 32, title: 'Record or player?',
      beats: [
        { at: 0.5, say: 'Which holds more: the record, or the machine that plays it?' },
        { at: 5.6, say: 'Three boxes, one card: the button picks one tune of three.' },
        { at: 10.8, say: 'One box, three cards: now the card picks. The choice moves.' },
        { at: 16.0, say: 'A blank card in a loud café: what you hear is the room.' },
        { at: 21.2, say: 'That is Cage\'s silent piece: the hall\'s own sound, nothing played.' },
        { at: 26.4, say: 'The dialogue never decides; Chapter VI measures what a mechanism adds.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.8, 10.2], [0, 0.0, 0]), at(16, [1.4, 0.9, 7.6], [1.4, -0.2, 0], 6), at(26, [0.4, 1.0, 10.2], [0, 0.2, 0]), at(32, [0, 0.8, 10.4], [0, 0.2, 0])], [[0, [0, -0.3, 0], 8.6]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
  ],
}));

const SETS = {
  comb: set('comb', comb, combLabels),
  boxes: set('boxes', boxes, boxLabels),
  pantograph: set('pantograph', pantograph, pantoLabels),
  silent: set('silent', silent, silentLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Letters and machines', anchors: Object.freeze([
  Object.freeze({ noun: 'bead', shares: 'beads on a string can be grouped in different ways' }),
  Object.freeze({ noun: 'gramophone', shares: 'a machine that turns a groove into a song' }),
]) });
export const CAST = Object.freeze([
  part('a reading frame', 'bead', 'glass', 'comb', 'the same letters cut into groups three ways', 'a comb whose teeth fall between different beads', 'canons.frames',
    'a comb only groups; whether a group is a word depends on a language'),
  part('one record, many players', 'music box', 'brass', 'boxes', 'one step pattern played by three players stretching it by powers of 10/3', 'one card fed to three music boxes', 'canons.jukebox',
    'in the dialogue the record stays still and the players move'),
  part('intervallic augmentation', 'gear', 'brass', 'pantograph', 'every step multiplied by 10/3 and rounded, and undone exactly', 'a pantograph that copies a small drawing large', 'canons.undo',
    'a pantograph scales evenly; rounding to semitones is what the music adds'),
  part('the stretched contour', 'piano roll', 'chalk', 'pantograph', 'the shape down, up, down kept while the sizes grow', 'chalk zigzags on a pegged stave, each taller than the last', 'canons.factors',
    'two factors near 10/3 give the same three tunes; the music cannot tell them apart'),
  part('the silent record', 'gramophone', 'brass', 'silent', 'which part holds the choice of tune: the player or the card', 'a box with a blank card in a noisy room', 'canons.jukebox',
    'a blank card carries nothing; the room it plays in is not the card\'s message'),
]);
export const PROOFS = Object.freeze({
  'canons.frames': P('of all 16384 ways to cut ONEWARTWOEAREWE, exactly two are whole words, and they are the period-3 frames starting at 0 and at 1; the frame starting at 2 is not',
    () => { const r = readings(); const ok = r.length === 2 && r[0].join() === frame(SLIP, 0).join() && r[1].join() === frame(SLIP, 1).join() && !allWords(frame(SLIP, 2)); return { ok, cases: 2 ** (SLIP.length - 1), ...(ok ? {} : { fault: 'readings' }) }; },
    { cases: 16384, domain: 'the 2^14 cuttings of the 15 letters' }),
  'canons.factors': P('of 24 candidate factors n/12 from 2.5 to 4.42, exactly 3 1/4 and 3 1/3 send B-A-C-H\'s steps to C-A-G-E\'s and C-A-G-E\'s to B-C-A-H\'s',
    () => every(FACTORS, (x) => x.ok === (x.n === 39 || x.n === 40) || 'factor')),
  'canons.undo': P('for every step x from -36 to +36, stretching by 10/3 and shrinking back gives x; and the chain from B-A-C-H spells C-A-G-E from C and B-C-A-H from B flat, never B-A-C-H again in six stretches', () => {
    const r = every(Array.from({ length: 73 }, (_, i) => i - 36), (x) => shrink(stretch([x]))[0] === x || 'lost');
    const names = CHAIN.map((c) => spell(tune(10, c)).join(''));
    const ok = r.ok && spell(tune(12, CHAIN[1])).join('') === 'CAGE' && names[2] === 'BCAH' && names.filter((n) => n === 'BACH').length === 1;
    return ok ? r : { ...r, ok: false, fault: r.fault ?? 'chain' };
  }, { cases: 73, domain: 'steps from -36 to +36 semitones' }),
  'canons.jukebox': P('over the 9 pairs of three players and three cards, all 9 tunes differ, and every player keeps each card\'s up-and-down shape', () => {
    const tunes = new Set(PAIRS.map((x) => x.t)); if (tunes.size !== 9) return { ok: false, cases: 9, fault: 'tunes repeat' };
    return every(PLAYERS.flatMap((p) => CARDS.map((c) => [p, c])), ([p, c]) => { const t = tuneOf(p, c); return t.slice(1).every((x, i) => Math.sign(x - t[i]) === Math.sign(c[i])) || 'shape'; });
  }, { cases: 9, domain: 'the 9 pairs of player and card' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'BACH motif; Reading frame; 4′33″, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Reading_frame',
  note: 'A deep dive of episode 6 (the dialogue Canon by Intervallic Augmentation, told in our own words). Every reading, stretch, note name and count is computed (js/core/geb/canons-cinema.js).',
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
