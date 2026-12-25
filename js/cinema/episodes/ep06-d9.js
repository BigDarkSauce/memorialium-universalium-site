/**
 * Episode 6, deep dive 9: "Six voices at Madstop" (plan s6.dv16; the dialogue Six-Part Ricercar, in our words; its lines
 * are not quoted). It branches from the fugue: six threads enter a cloth each laying the same figure, the word "program"
 * meaning six things; a stretto of "grounds" through five voices; the texture thinning to three; the subject inverted at
 * the close. Then an iron tray of our own lines whose initials spell RICERCAR, backwards RACRECIR, and C E G A B B A B,
 * the king's first five notes with a mordent. Last, two tapestries on one warp, Potsdam 1747 and Madstop, threads lit
 * in pairs and one with no partner. Every check is computed (js/core/geb/canons-cinema.js).
 */
import { PROGRAM_SENSES, GROUNDS_SENSES, ACROSTICS, wordInitials, lettersToNotes, EVENINGS, recurrence } from '../../core/geb/canons-cinema.js';
import { SUBJECT, THEME } from './ep06-rigor.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';

const SUB = Object.freeze(SUBJECT.filter((n) => !n.rest));
const SUBP = SUB.map((n) => n.midi);
const VOICE = ['#ffd36b', '#7fe0cf', '#ff9a4a', '#8fc8ff', '#e58fd0', '#b8e07a'];
const ENTRIES = Object.freeze(Array.from({ length: 24 }, (_, k) => SUBP.map((p) => p + k - 12)));

// ---- scene 1: six threads ---------------------------------------------------------------------------------------------
const LY = (v) => 2.05 - v * 0.74; const EX = (v) => -4.3 + v * 0.95; const DX = 0.1; const DY = 0.032;
const ENTER = (v) => 5.6 + v * 0.9;
function lane(v) {
  const x0 = EX(v); const y0 = LY(v);
  const pts = []; SUB.forEach((n) => { const y = y0 + (n.midi - 63) * DY; pts.push([x0 + n.at * DX, y, 0.05], [x0 + (n.at + n.beats) * DX, y, 0.05]); });
  const end = x0 + 19 * DX;
  for (let i = 1; i <= 16; i += 1) { const x = end + ((4.4 - end) * i) / 16; pts.push([x, y0 + 0.12 * Math.sin(i * 1.3 + v), 0.05]); }
  return pts;
}
function braid(l) {
  const thin = span(l, 26.4, 27.2) * (1 - span(l, 30.4, 31.2));
  const out = [
    ...[-4.7, 4.75].map((x) => ({ kind: 'bar', material: 'root', channel: 1, a: [x, -2.1, -0.1], b: [x, 2.7, -0.1], thick: 0.09, g: 80 })),
    { kind: 'tubes', material: 'thread', channel: 1, paths: Array.from({ length: 30 }, (_, i) => [[-4.5 + i * 0.31, 2.55, -0.08], [-4.5 + i * 0.31, -2.0, -0.08]]), thick: 0.008, g: 300, tint: '#a89878' },
  ];
  for (let v = 0; v < 6; v += 1) {
    const dim = v % 2 === 1 ? 1 - 0.75 * thin : 1;
    out.push({ kind: 'tubes', material: 'thread', channel: 2, paths: [lane(v)], thick: 0.035, tint: VOICE[v], g: 260, alpha: span(l, ENTER(v), ENTER(v) + 0.8) * dim });
    const sx = Math.min(4.3, EX(v) + Math.max(0, l - ENTER(v)) * 0.6);
    out.push({ kind: 'slab', material: 'brass', channel: 2, pos: [l < ENTER(v) ? -4.45 : sx, LY(v) + 0.3, 0.2], size: [0.36, 0.1, 0.14], tint: VOICE[v], g: 30 });
  }
  out.push({ kind: 'spheres', material: 'gold', channel: 2, points: [0, 1, 2, 3, 4].flatMap((v) => [0, 1, 2].map((j) => [1.1 + v * 0.18 + j * 0.12, LY(v) + 0.18 + (j === 1 ? 0.08 : 0), 0.12])), radius: 0.05, g: 120, alpha: span(l, 16.0, 17.6) });
  out.push({ kind: 'tubes', material: 'brass', channel: 2, paths: [SUB.map((n) => [2.5 + n.at * DX, LY(5) - 0.38 - (n.midi - 63) * DY, 0.12])], thick: 0.03, g: 120, alpha: span(l, 31.0, 31.8) });
  return out;
}
const braidLabels = (l, end) => [
  ...PROGRAM_SENSES.map((s, v) => lab(`p${v}`, `"program": ${s}`, [EX(v) + 1.0, LY(v) + 0.42, 0.3], { tone: 'light', size: 'xs', alpha: win(l, ENTER(v) + 0.4, 15.6) })),
  lab('gr', `"grounds": ${GROUNDS_SENSES.join(' · ')}`, [1.6, 2.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 16.4, 25.8) }),
  lab('fug', `the subject checked in ${ENTRIES.length} transposed entries: ${ENTRIES.filter((e) => recurrence(SUBP, e) === 'transposed').length} state it exactly`, [0, -2.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 25.8) }),
  lab('three', 'three voices only, as Bach\'s ricercar thins to three', [0, -2.45, 0.3], { tone: 'light', alpha: win(l, 26.8, 30.6) }),
  lab('brk', 'the dialogue speaks one voice at a time; the cloth turns turns into threads side by side', [0, 2.75, 0.3], { tone: 'dim', alpha: end(31.4) }),
];

// ---- scene 2: the type tray --------------------------------------------------------------------------------------------
const SHOWN = [0, 2, 3];
const TY = (i) => 1.75 - i * 1.15;
const STAFF = (k) => -1.95 + k * 0.16; const NOTEY = (pc) => STAFF(0) + (pc <= 11 ? pc : pc) * 0.055;
const THEME_PCS = lettersToNotes('CEGAB', [1, 3]);
const KING5 = THEME.filter((n) => !n.rest).slice(0, 5).map((n) => n.midi % 12);
function tray(l) {
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, pos: [0, 0.55, -0.2], size: [9.8, 3.8, 0.2], g: 300, k: 0.4 },
  ];
  SHOWN.forEach((k, i) => {
    const a = ACROSTICS[k];
    out.push({ kind: 'text', text: a.s, pos: [-4.5, TY(i), -0.02], height: 0.26, font: 'serif', material: 'chalk', channel: 3, align: 'left' });
    out.push({ kind: 'text', text: [...wordInitials(a.s)].join(' '), pos: [-4.5, TY(i) - 0.45, 0.0], height: 0.34, font: 'mono', material: 'gold', channel: 3, align: 'left', alpha: span(l, [5.6, 10.8, 16.0][i], [6.4, 11.6, 16.8][i]) });
  });
  out.push(...[0, 1, 2, 3, 4].map((k) => ({ kind: 'bar', material: 'iron', channel: 2, a: [0.6, STAFF(k), 0.1], b: [4.6, STAFF(k), 0.1], thick: 0.012, g: 30, from: 0 })));
  const drop = span(l, 21.2, 22.4);
  out.push({ kind: 'spheres', material: 'gold', channel: 2, points: THEME_PCS.map((pc, i) => [1.0 + i * 0.5, NOTEY(pc) + (1 - drop) * 1.2, 0.15]), radius: 0.08, g: 120, alpha: span(l, 21.2, 21.6) });
  out.push({ kind: 'spheres', material: 'brass', channel: 2, points: lettersToNotes('BAB').map((pc, i) => [3.7 + i * 0.28, NOTEY(pc) + (1 - drop) * 1.2, 0.15]), radius: 0.06, g: 60, alpha: span(l, 21.6, 22.0) });
  return out;
}
const NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const trayLabels = (l, end) => [
  lab('fwd', `initials: ${wordInitials(ACROSTICS[0].s)}`, [3.4, TY(0) - 0.45, 0.3], { tone: 'gold', alpha: win(l, 6.4, 15.6) }),
  lab('bwd', `${wordInitials(ACROSTICS[2].s)}: RICERCAR backwards`, [3.4, TY(1) - 0.45, 0.3], { tone: 'gold', alpha: win(l, 11.6, 20.6) }),
  lab('notes', `with two flats: ${THEME_PCS.map((p) => NN[p]).join(' ')} = the king's first five (${KING5.map((p) => NN[p]).join(' ')})`, [2.6, -0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 33.4) }),
  lab('mord', 'B, A, B: a mordent', [3.9, -1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 33.4) }),
  lab('brk', 'in German names (B = B flat, H = B natural) the letters miss the theme; the pun is English', [0, -2.55, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 3: two tapestries on one warp -------------------------------------------------------------------------------
const WY = (i) => 1.75 - i * 0.5;
const LIT = (i) => 5.6 + i * 2.6;
function tapestry(l) {
  const out = [
    ...[-4.4, -0.4, 0.4, 4.4].map((x) => ({ kind: 'bar', material: 'root', channel: 1, a: [x, -2.2, 0], b: [x, 2.3, 0], thick: 0.06, g: 40 })),
    { kind: 'tubes', material: 'thread', channel: 1, paths: EVENINGS.map((_, i) => [[-4.4, WY(i), 0.02], [4.4, WY(i), 0.02]]), thick: 0.012, g: 300, tint: '#bfae8c' },
    ...[-1, 1].flatMap((s) => Array.from({ length: 13 }, (_, j) => ({ kind: 'band', material: 'thread', channel: 1, path: [[s * (0.6 + j * 0.29), 2.1, 0], [s * (0.6 + j * 0.29), -2.05, 0]], width: 0.22, tint: (j + (s > 0 ? 1 : 0)) % 2 ? '#a8743e' : '#5a7cb4', g: 30 }))),
    { kind: 'text', text: 'Potsdam, 1747', pos: [-2.4, 2.65, 0.1], height: 0.38, font: 'serif', material: 'gold', channel: 3 },
    { kind: 'text', text: 'Madstop', pos: [2.4, 2.65, 0.1], height: 0.38, font: 'serif', material: 'gold', channel: 3 },
  ];
  EVENINGS.forEach((e, i) => out.push({ kind: 'tubes', material: 'brass', channel: 2, paths: [[[e.a ? -4.35 : 0.45, WY(i), 0.1], [4.35, WY(i), 0.1]]], thick: 0.028, g: 60, alpha: span(l, LIT(i), LIT(i) + 0.6) }));
  return out;
}
const tapLabels = (l, end) => [
  lab('rev', '"Madstop" read backwards: "potsdaM"', [0, -2.55, 0.3], { tone: 'gold', alpha: win(l, 1.0, 5.2) }),
  ...EVENINGS.flatMap((e, i) => [
    e.a ? lab(`a${i}`, e.a, [-2.4, WY(i) + 0.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, LIT(i), 33.4) }) : null,
    lab(`b${i}`, e.b, [2.4, WY(i) + 0.2, 0.3], { tone: e.a ? 'light' : 'ember', size: 'xs', alpha: win(l, LIT(i), 33.4) }),
  ].filter(Boolean)),
  lab('brk', 'the retelling adds as well as maps: the Turing thread has no partner in 1747', [0, -2.55, 0.3], { tone: 'dim', alpha: end(LIT(7) + 0.8) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze({
  id: 'ep06d9',
  title: 'Six voices at Madstop',
  scenes: [
    {
      id: 'braid', dur: 34, title: 'Six entries of one sentence',
      beats: [
        { at: 0.5, say: 'A fugue in words: six speakers, each entering with the same sentence.' },
        { at: 5.6, say: 'Each says he can do without such a program, each meaning another thing.' },
        { at: 10.8, say: 'A broadcast, a schedule, programme music, a plan, a concert list, software.' },
        { at: 16.0, say: 'A second theme crowds in, a stretto: the grounds are excellent.' },
        { at: 21.2, say: 'Gardens, reasons, wiring, coffee, and an author\'s grounds for a line.' },
        { at: 26.4, say: 'For a while only three speak, as Bach\'s ricercar thins to three voices.' },
        { at: 31.0, say: 'At the close the first theme returns inverted: without becomes with.' },
      ],
      camera: [at(0, [-3.4, 1.8, 6.0], [-3.2, 1.4, 0], 5.6), at(10, [0, 0.4, 10.6], [0, 0.2, 0]), at(24, [0.4, 1.4, 9.8], [0.2, 0.4, 0]), at(34, [0.2, 0.6, 10.6], [0, 0.2, 0])],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'type', dur: 32, title: 'Initials in the type tray',
      beats: [
        { at: 0.5, say: 'Initials hide the title again and again, as Bach\'s own inscription did.' },
        { at: 5.6, say: 'Our own line here: its first letters spell RICERCAR.' },
        { at: 10.8, say: 'A crab-like line spells it backwards, RACRECIR, fit for a remark on reversal.' },
        { at: 16.0, say: 'The host\'s theme hides in initials too: C-E-G-A-B, then B-A-B.' },
        { at: 21.2, say: 'Flatten two: the king\'s first five notes. B-A-B is a mordent.' },
        { at: 26.4, say: 'The pun works only in English note names; in German it falls apart.' },
      ],
      camera: [at(2.5, [-1.6, 1.4, 7.6], [-1.4, 1.0, 0], 7), at(16, [0.4, 0.2, 10.2], [0.4, 0.2, 0]), at(22, [2.4, -0.6, 7.2], [2.6, -1.4, 0], 5.4), at(32, [0.4, 0.2, 11.0], [0.2, 0.0, 0])],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'tapestry', dur: 31, title: 'Two evenings on one warp',
      beats: [
        { at: 0.5, say: 'The evening at Madstop retells Potsdam; read Madstop backwards.' },
        { at: 5.6, say: 'The host plays the king: a flute, fifteen new instruments, a theme.' },
        { at: 10.8, say: 'Babbage plays Bach: travel-worn, led from machine to machine to improvise.' },
        { at: 16.0, say: 'Asked for a mind six times the host\'s, he offers his own, sixfold.' },
        { at: 21.2, say: 'He vows to work the theme out and offer it in the next century.' },
        { at: 26.4, say: 'One thread has no partner in 1747: a program that answers like a person.' },
      ],
      camera: [at(2.5, [0, 0.6, 10.4], [0, 0.2, 0]), at(14, [-1.6, 0.6, 8.6], [-0.8, 0.3, 0], 8), at(26, [1.6, 0.4, 8.6], [1.0, -0.6, 0], 8), at(31, [0.2, 0.4, 10.4], [0, 0.0, 0])],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
  ],
});

const SETS = {
  braid: set('braid', braid, braidLabels),
  type: set('type', tray, trayLabels),
  tapestry: set('tapestry', tapestry, tapLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The printer and the weaver', anchors: Object.freeze([
  Object.freeze({ noun: 'movable type', shares: 'letters set one by one, so initials can be read down a column' }),
  Object.freeze({ noun: 'tapestry', shares: 'two pictures woven on one continuous warp' }),
]) });
const STRETTO = part('a stretto of one word', 'loom', 'thread', 'braid', 'one word entering five voices before the last meaning settles', 'beads laid by five shuttles in quick overlap', 'canons.entries',
  'five meanings of one word are told one after another; a stretto sounds its entries together');
export const CAST = Object.freeze([
  STRETTO,
  part('six voices entering one subject', 'braid', 'thread', 'braid', 'six speakers enter with one sentence whose key word means six things', 'six coloured threads each laying the same figure into one cloth', 'canons.entries',
    'the dialogue speaks one voice at a time; the cloth translates turns into threads side by side'),
  part('acrostics and the host\'s theme', 'movable type', 'iron', 'type', 'initials of our lines spell RICERCAR, RACRECIR and the king\'s first notes', 'type in an iron tray whose first letters read down', 'canons.acrostics',
    'type is set letter first; the dialogue is written to be read for sense, and its acrostics are found, not felt'),
  part('two evenings, one structure', 'tapestry', 'brass', 'tapestry', 'each part of the evening at Madstop mapped to one at Potsdam, 1747', 'two tapestries on one warp, threads lit in pairs', 'canons.evenings',
    'one thread has no partner: the retelling adds as well as maps'),
]);
export const PROOFS = Object.freeze({
  'canons.entries': P('in all 24 transposed entries the subject is stated exactly, and the closing inversion is recognised as an inversion; the key word has six senses and the second theme five',
    () => { const r = every(ENTRIES, (e) => recurrence(SUBP, e) === 'transposed' || 'not the subject'); const inv = SUBP.map((p) => 126 - p); return r.ok && recurrence(SUBP, inv) === 'inverted' && PROGRAM_SENSES.length === 6 && GROUNDS_SENSES.length === 5 ? r : { ...r, ok: false, fault: r.fault ?? 'inversion' }; }),
  'canons.acrostics': P('each of our 6 lines spells its word in its initials, and C E G A B with the second and fourth letters flattened gives the pitch classes of the king\'s first five notes',
    () => { const r = every(ACROSTICS, (a) => wordInitials(a.s) === a.w || 'initials'); return r.ok && THEME_PCS.join() === KING5.join() ? r : { ...r, ok: false, fault: r.fault ?? `${THEME_PCS} vs ${KING5}` }; },
    { cases: 6, domain: 'our 6 acrostic lines' }),
  'canons.evenings': P('the correspondence of the two evenings is one-to-one over its 8 rows: every Potsdam part is distinct and paired, every Madstop part distinct, exactly one Madstop part (Turing) unpaired, and Madstop reversed reads Potsdam',
    () => { const r = every(EVENINGS, (e) => (e.b && EVENINGS.filter((x) => x.b === e.b).length === 1 && (!e.a || EVENINGS.filter((x) => x.a === e.a).length === 1)) || 'not one-to-one'); return r.ok && EVENINGS.filter((e) => !e.a).length === 1 && [...'Madstop'].reverse().join('').toLowerCase() === 'potsdam' ? r : { ...r, ok: false, fault: r.fault ?? 'unpaired' }; },
    { cases: 8, domain: 'the 8 rows of the correspondence' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Musical Offering; Charles Babbage, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/The_Musical_Offering',
  note: 'A deep dive of episode 6 (the dialogue Six-Part Ricercar, told in our own words; none of its acrostic lines is quoted). The acrostic lines are our own; the subject and the king\'s theme are Bach\'s (public domain); every entry, initial and pairing is computed.',
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
