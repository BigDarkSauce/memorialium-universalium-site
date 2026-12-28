/**
 * Episode 6, deep dive 3: "The king gives a theme" (plan s1.dv1; the Introduction's first three sections, in our words).
 * It branches from the single voice and goes back to Potsdam, 1747: a loom weaves the king's chromatic theme into six
 * voices while the selvage's knots read RICERCAR; a brass stamp presses the theme into wax delayed, raised, flipped,
 * stretched and reversed, and seats back in every hollow except the flattened one; three wax strips of a round try every
 * entry offset; a brass screw shows the endlessly rising canon as a loop from above and a climb from the side. Every
 * number is computed (js/core/geb/canons-cinema.js); the theme is Bach's (public domain), the round traditional.
 */
import {
  INSCRIPTION, initials, offeringPieces, OFFERING, WTC_VOICES, voiceCount, pitchClasses, mapsFor, lengthOf, commuteTable,
  commutingPairs, flatten, sameNotes, FRERE, FRERE_LEN, roundPitch, roundSearch, rolesOf, perTonos, recurrence, likeness, fragments,
} from '../../core/geb/canons-cinema.js';
import { THEME } from './ep06-rigor.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, noteBars, helix, span } from './ep06-dives.js';
import { rod, backLegs, boardLegs, phonedAt, opened } from './ep06-stand-b.js';

// ---- the theme and its numbers -----------------------------------------------------------------------------------
const KING = Object.freeze(THEME.filter((n) => !n.rest).map((n) => Object.freeze({ at: n.at, beats: n.beats, midi: n.midi })));
const FRAG = Object.freeze(KING.filter((n) => n.at < 17));
const MAPS = mapsFor(lengthOf(FRAG));
const PAIRS = commutingPairs(FRAG);
const STRONG = roundSearch(2); const ALL = roundSearch(1);
const BEST = ALL.rows.reduce((a, r) => (r.share > a.share ? r : a));
const SRC = Object.freeze(KING.slice(0, 6).map((n) => n.midi));
const FRAGS = fragments(SRC);
const NAMES = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'A♭', 'A', 'B♭', 'B'];
const INTERVAL = { 0: 'unison', 3: 'minor third', 4: 'major third', 5: 'fourth', 7: 'fifth', 8: 'minor sixth', 9: 'major sixth' };
const pc = (x) => Math.round(100 * x);

// ---- scene 1: the loom ------------------------------------------------------------------------------------------
const VOICE = ['#ffd36b', '#7fe0cf', '#ff9a4a', '#8fc8ff', '#e58fd0', '#b8e07a'];
const WARP = Array.from({ length: 14 }, (_, i) => -3.4 + i * 0.3);
const themeWire = KING.map((n) => [-1.45 + (n.midi - 63) * 0.06, 2.6 - n.at * 0.12, 0.06]);
const ROWS = 22; const rowY = (r) => 2.35 - r * 0.17;
const shuttleAt = (i, l) => {
  const enter = 3.6 + i * 1.7; if (l < enter) return [1.35, 2.2 - i * 0.36, 0.17];
  const u = l - enter; const hesitate = i === 5 && l > 30.4; const x = hesitate ? -1.6 + 0.12 * Math.sin(l * 9) : -1.45 + 2.05 * Math.cos(u * 1.1);
  return [x, rowY(Math.min(ROWS - 1, 2 + i * 3 + Math.floor(u / 2.9) % 3)), 0.17]; // its back runs on the warp
};
const LETTERS = [...initials(INSCRIPTION)];
function loom(l) {
  const out = [
    // the frame is one object: two posts and two beams jointed through them
    ...[-3.8, 0.9].map((x, i) => ({ id: `loom-frame-post${'LR'[i]}`, kind: 'bar', material: 'root', channel: 1, a: [x, -2.0, 0], b: [x, 3.0, 0], thick: 0.11, g: 120 })),
    { id: 'loom-frame-beamT', kind: 'bar', material: 'brass', channel: 2, a: [-3.95, 2.75, 0], b: [1.05, 2.75, 0], thick: 0.08, g: 120 },
    { id: 'loom-frame-beamB', kind: 'bar', material: 'brass', channel: 2, a: [-3.95, -1.75, 0], b: [1.05, -1.75, 0], thick: 0.08, g: 120 },
    { kind: 'tubes', material: 'thread', channel: 1, paths: WARP.map((x) => [[x, 2.7, 0], [x, -1.7, 0]]), thick: 0.012, g: 500, tint: '#d8cbb0' },
    { kind: 'tubes', material: 'brass', channel: 2, paths: [themeWire], thick: 0.03, g: 260 },
    ...Array.from({ length: ROWS }, (_, r) => ({ kind: 'band', material: 'thread', channel: 1, path: [[-3.5, rowY(r), 0.03], [0.55, rowY(r), 0.03]], width: 0.13, tint: VOICE[r % 6], g: 60, alpha: span(l, 4.0 + r * 0.55, 4.6 + r * 0.55) })),
    ...VOICE.map((c, i) => ({ id: `loom-shuttle${i}`, kind: 'slab', material: 'brass', channel: 2, pos: shuttleAt(i, l), size: [0.42, 0.12, 0.16], tint: c, g: 40 })),
    { kind: 'spheres', material: 'glass', channel: 2, points: LETTERS.map((_, j) => [-4.05, 2.25 - j * 0.42, 0.1]), radius: 0.09, g: 160, from: 1 },
    ...LETTERS.map((ch, j) => ({ kind: 'text', text: ch, pos: [-4.42, 2.25 - j * 0.42, 0.12], height: 0.34, font: 'serif', material: 'gold', channel: 3, from: 1 })),
    { kind: 'slab', material: 'stone', channel: 1, pos: [3.05, 0.55, 0], size: [3.0, 3.9, 0.14], g: 240, k: 0.5, from: 1 },
    ...INSCRIPTION.flatMap((w, j) => [
      { kind: 'text', text: w[0], pos: [1.85, 2.15 - j * 0.45, 0.2], height: 0.34, font: 'serif', material: 'gold', channel: 3, align: 'left', from: 1 },
      { kind: 'text', text: w.slice(1), pos: [1.85 + 0.2, 2.15 - j * 0.45, 0.2], height: 0.34, font: 'serif', material: 'chalk', channel: 3, align: 'left', from: 1 },
    ]),
  ];
  // what holds things up, appended so every piece keeps its id: a thin rack rod behind the waiting shuttles, rods behind the stone
  out.push(rod('loom-rack-rod', [1.35, 2.3, 0.064], { thick: 0.02 }), ...backLegs('loom-board', out.find((p) => p.kind === 'slab' && p.material === 'stone')));
  return out;
}
const loomLabels = (l, end) => [
  lab('theme', `the king's theme: ${KING.length} notes, ${pitchClasses(KING).size} of the 12 pitch classes`, [-1.45, 3.05, 0.2], { tone: 'gold', alpha: win(l, 1.2, 9.6) }),
  lab('voices', 'six shuttles: six voices', [1.4, 2.65, 0.3], { alpha: win(l, 5.8, 10.4) }),
  lab('parts', `${OFFERING.map((p) => `${p.count} ${p.count > 1 ? p.name : p.name.replace(/s$/, '')}`).join(' · ')} = ${offeringPieces()} pieces`, [-1.45, -2.25, 0.3], { tone: 'light', alpha: win(l, 11.4, 15.8) }),
  lab('ric', `initials: ${initials(INSCRIPTION)}`, [3.05, -1.75, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 17.0, 21.0) }),
  lab('roles', 'king → theme → axiom · Bach → craft → rules · court → judgement → interpreter', [0, 3.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 26.0) }),
  lab('wtc', `the 48 fugues of the Well-Tempered Clavier: ${voiceCount(5)} in five voices, ${voiceCount(6)} in six`, [0, -2.65, 0.3], { tone: 'gold', alpha: win(l, 26.8, 30.4) }),
  lab('tell', 'Forkel: six voices, on Bach\'s own subject · van Swieten: four, five, then eight', [0, 3.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 26.8, 30.4) }),
  lab('brk', 'a loom never chooses; an improviser chooses among legal moves at every step', [0, -2.65, 0.3], { tone: 'dim', alpha: end(31.0) }),
];

// ---- scene 2: the stamp -----------------------------------------------------------------------------------------
const SROW = (r) => 2.45 - r * 0.72;
const PRESS = [0.5, 5.6, 8.2, 10.8, 12.6, 14.4, 26.4];
const COPIES = [FRAG, FRAG.map(MAPS.delay.go), FRAG.map(MAPS.transpose.go), FRAG.map(MAPS.invert.go), FRAG.map(MAPS.augment.go), FRAG.map(MAPS.retrograde.go), flatten(FRAG, 63)];
const ROWNAME = ['the theme', 'D: two beats later', 'T: a fifth higher', 'I: flipped about E♭', 'A: twice as long', 'R: backwards', 'flattened: all one pitch'];
const SX0 = -4.3; const SDX = 0.255;
function stampAt(l) {
  let r = 0; for (let i = 0; i < PRESS.length; i += 1) if (l >= PRESS[i] - 0.4) r = i;
  if (l > 16 && l < 26.0) r = Math.min(5, Math.floor((l - 16) / 1.6));
  const t0 = l > 16 && l < 26.0 ? 16 + r * 1.6 : PRESS[r]; const bump = Math.max(0, 1 - Math.abs(l - t0 - 0.6) / 0.6);
  const first = COPIES[r][0]; const x = SX0 + first.at * SDX + 0.4;
  return { r, pos: [x, SROW(r) + 0.62 - 0.36 * bump, 0.3] };
}
function stamp(l) {
  const s = stampAt(l);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.3, -0.25], size: [9.9, 5.6, 0.2], g: 300, k: 0.4 },
    ...COPIES.map((_, r) => ({ kind: 'slab', material: 'wax', channel: 1, pos: [0, SROW(r), -0.1], size: [9.4, 0.58, 0.1], g: 160, alpha: r === 0 ? 1 : 0.35 + 0.65 * span(l, PRESS[r], PRESS[r] + 0.8) })),
    ...COPIES.flatMap((ns, r) => noteBars(ns, { x0: SX0, dx: SDX, y0: SROW(r), m0: 65, dy: 0.032, z: 0.0, mat: r === 6 ? 'iron' : 'brass', thick: 0.05, g: 26, alpha: span(l, PRESS[r] + 0.5, PRESS[r] + 1.1) })),
    { id: 'stamp-die-head', kind: 'slab', material: 'brass', channel: 2, pos: s.pos, size: [0.75, 0.3, 0.4], g: 120, float: 'the stamp in the hand: lifted to press, then pressed down' },
    { id: 'stamp-die-handle', kind: 'bar', material: 'brass', channel: 2, a: [s.pos[0], s.pos[1] + 0.15, 0.3], b: [s.pos[0], s.pos[1] + 0.8, 0.3], thick: 0.06, g: 50, float: 'the stamp in the hand: lifted to press, then pressed down' },
  ];
}
const stampLabels = (l, end) => [
  ...ROWNAME.map((t, r) => lab(`row${r}`, t, [-4.45, SROW(r) + 0.36, 0.2], { tone: r === 6 ? 'ember' : 'light', size: 'xs', alpha: win(l, PRESS[r] + 0.4, 33.4) })),
  lab('undo', `undone in turn: all ${commuteTable(FRAG).filter((x) => x.restored).length} of 25 ordered pairs restore every note`, [0.6, 3.0, 0.3], { tone: 'gold', alpha: win(l, 16.4, 20.6) }),
  lab('comm', `order does not matter: ${PAIRS.yes.join(' ')} · it does: ${PAIRS.no.join(' ')}`, [0.6, 3.0, 0.3], { tone: 'gold', alpha: win(l, 21.6, 25.8) }),
  lab('lossy', 'two different themes, flattened, give one copy: nothing to undo', [0.6, -2.55, 0.3], { tone: 'ember', alpha: end(27.2) }),
  lab('iso', 'a copy that keeps everything: an isomorphism', [0.6, 3.0, 0.3], { tone: 'gold', size: 'md', alpha: end(31.6) }),
];

// ---- scene 3: three voices, every entry ---------------------------------------------------------------------------
const WIN = 40; const RX0 = -4.5; const RDX = 9.0 / WIN;
const offsetAt = (l) => (l >= 10.8 && l < 20.6 ? Math.min(24, 1 + Math.floor((l - 10.8) / 0.4)) : 8);
const RY = [1.7, 0.45, -0.8];
function voiceNotes(entry) { const out = []; for (let s = entry; s < WIN; s += FRERE_LEN) for (const n of FRERE) if (s + n.at < WIN) out.push({ at: s + n.at, beats: Math.min(n.beats, WIN - s - n.at), midi: n.midi }); return out; }
const HIT = 20;
function roles(l) {
  const k = offsetAt(l);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.45, -0.3], size: [9.8, 4.4, 0.2], g: 260, k: 0.4 },
    ...RY.map((y) => ({ kind: 'slab', material: 'wax', channel: 1, pos: [0, y, -0.15], size: [9.3, 0.95, 0.1], g: 200 })),
    ...[0, k, 2 * k].flatMap((e, v) => noteBars(voiceNotes(e), { x0: RX0, dx: RDX, y0: RY[v], m0: 62, dy: 0.04, mat: 'brass', thick: 0.045, g: 14 })),
    { kind: 'spheres', material: 'brass', channel: 2, points: [[RX0 + k * RDX, RY[1] + 0.62, -0.05], [RX0 + 2 * k * RDX, RY[2] + 0.62, -0.05]], radius: 0.1, g: 80 },
    { kind: 'bar', material: 'gold', channel: 2, a: [RX0 + (HIT + 0.5) * RDX, RY[2] - 0.55, 0.12], b: [RX0 + (HIT + 0.5) * RDX, RY[0] + 0.55, 0.12], thick: 0.03, g: 60, alpha: win(l, 5.6, 10.2) },
    ...backLegs('roles-board', { pos: [0, 0.45, -0.3], size: [9.8, 4.4, 0.2] }),
  ];
}
const R8 = rolesOf(HIT, 8, 0); const P8 = [0, 8, 16].map((e) => roundPitch(HIT, e));
const rolesLabels = (l, end) => {
  const k = offsetAt(l);
  return [
    lab('note', `voice 1 sings ${NAMES[P8[0] % 12]}: a ${INTERVAL[R8[1]]} over voice 2's ${NAMES[P8[1] % 12]}, a ${INTERVAL[R8[2]]} over voice 3's ${NAMES[P8[2] % 12]}`, [0, 2.55, 0.3], { tone: 'gold', alpha: win(l, 6.0, 10.2) }),
    lab('k', `offset ${k} beat${k > 1 ? 's' : ''}: strong beats ${pc(STRONG.rows[k - 1].share)}% consonant · every beat ${pc(ALL.rows[k - 1].share)}%`, [0, 2.55, 0.3], { tone: 'light', alpha: win(l, 11.0, 20.4) }),
    lab('even', `strong beats clean for ${STRONG.solved.length} of 24 offsets: every even one`, [0, -1.75, 0.3], { tone: 'gold', alpha: win(l, 16.4, 25.6) }),
    lab('all', `every beat: clean for ${ALL.solved.length} of 24 · best ${pc(BEST.share)}% at ${BEST.k} beats`, [0, -1.75, 0.3], { tone: 'ember', alpha: win(l, 26.6, 30.6) }),
    lab('brk', 'a consonance count is one rule of a style; no count composes a fugue', [0, -2.35, 0.3], { tone: 'dim', alpha: end(31.2) }),
  ];
};

// ---- scene 4: the screw -----------------------------------------------------------------------------------------
const AX = [-1.7, 0, 0.2]; const HR = 0.75; const Y0 = -1.35; const RISE = 1.55;
const notchAt = (n) => { const a = (n / 6) * Math.PI * 2; return [AX[0] + HR * Math.cos(a), Y0 + (n / 6) * RISE, AX[2] + HR * Math.sin(a)]; };
const floorAt = (n) => { const a = (n / 6) * Math.PI * 2; return [AX[0] + 1.3 * Math.cos(a), -1.86, AX[2] + 1.3 * Math.sin(a)]; };
const passAt = (l) => Math.max(0, Math.min(12, (l - 3.0) / 2.0));
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
function screw(l) {
  const n = passAt(l); const i = Math.floor(n); const u = n - i;
  const bead = lerp3(notchAt(i), notchAt(Math.min(12, i + 1)), u); const shade = lerp3(floorAt(i), floorAt(i + 1), u);
  return [
    { kind: 'disc', material: 'stone', channel: 1, pos: [AX[0], -2.0, AX[2]], radius: 1.9, thick: 0.12, rot: [-Math.PI / 2, 0, 0], g: 400, k: 0.4 },
    { id: 'screw-shaft-axle', kind: 'bar', material: 'brass', channel: 2, a: [AX[0], -1.95, AX[2]], b: [AX[0], 2.0, AX[2]], thick: 0.34, g: 200 },
    { id: 'screw-shaft-thread', kind: 'tubes', material: 'brass', channel: 2, paths: [helix(AX, HR, Y0, RISE, 2.15, 30)], thick: 0.07, g: 500, covers: 'as the camera passes overhead the climbing thread hides the far key names for a few seconds; they read the rest of the scene' },
    { kind: 'spheres', material: 'brass', channel: 2, points: Array.from({ length: 13 }, (_, k) => notchAt(k)), radius: 0.07, g: 160 },
    { kind: 'spheres', material: 'glass', channel: 2, points: [bead], radius: 0.13, g: 60 },
    { kind: 'spheres', material: 'gold', channel: 2, points: [shade], radius: 0.11, g: 40 },
    // the key names, in gold, lean up from the floor half way to upright, so they read from the side and from above
    ...Array.from({ length: 6 }, (_, k) => ({ kind: 'text', overlaps: 'the note letters pass under the caption while the camera turns', text: perTonos(k).key, pos: lerp3(floorAt(k), [AX[0], -1.86, AX[2]], -0.3).map((x, d) => (d === 1 ? -1.92 + 0.16 * Math.SQRT1_2 : x)), rot: [-Math.PI * 0.25, 0, 0], height: 0.32, font: 'serif', material: 'gold', channel: 3 })),
    { kind: 'tubes', material: 'chalk', channel: 1, paths: [Array.from({ length: 7 }, (_, k) => floorAt(k).map((x, d) => (d === 1 ? -1.9 : x)))], thick: 0.025, g: 200 },
    { kind: 'cloud', material: 'light', body: false, g: 140, k: 1.1, points: (j) => [AX[0] + 1.6 + (((j * 0.618) % 1) - 0.5) * 0.18, 3.3 + (((j * 0.7548) % 1) - 0.5) * 0.12, AX[2] + (((j * 0.5698) % 1) - 0.5) * 0.18] },
    ...board([2.55, 0.6, 0], ['C D E F# G# A# C', 'each step +2', '6 × 2 = 12: an octave'], { h: 0.25, font: 'mono', ink: 'gold', pad: 0.5 }),
    ...SPOKES, ...boardLegs('screw-board', board([2.55, 0.6, 0], ['C D E F# G# A# C', 'each step +2', '6 × 2 = 12: an octave'], { h: 0.25, font: 'mono', ink: 'gold', pad: 0.5 })),
  ];
}
/** The thread is held to the shaft by thin brass spokes every half turn, part of the one screw. */
const SPOKES = Object.freeze([0, 15, 30, 45, 60].map((i) => { const p = helix(AX, HR, Y0, RISE, 2.15, 30)[i]; const d = [p[0] - AX[0], 0, p[2] - AX[2]].map((x) => x / HR);
  return Object.freeze({ id: `screw-shaft-spoke${i / 15}`, kind: 'bar', material: 'brass', channel: 2, a: [AX[0] + d[0] * 0.1, p[1], AX[2] + d[2] * 0.1], b: [p[0] - d[0] * 0.04, p[1], p[2] - d[2] * 0.04], thick: 0.022, g: 20 }); }));
const screwLabels = (l) => {
  const n = Math.floor(passAt(l)); const p = perTonos(n);
  return [
    lab('pass', `pass ${n}: ${p.key}${p.key === 'C' ? ' minor' : ''}, ${p.octave} octave${p.octave === 1 ? '' : 's'} up`, [AX[0], 2.5, 0.4], { tone: 'gold', size: 'md', alpha: win(l, 3.2, 26.0) }),
    lab('wish', 'Bach\'s margin: may the king\'s glory rise as the modulation rises', [0.6, 3.1, 0.3], { tone: 'light', alpha: win(l, 26.6, 30.6) }),
    lab('rec', `${FRAGS.length} fragments tested: ${FRAGS.filter((f) => recurrence(SRC, f.ps)).length} true copies (every note), ${FRAGS.filter((f) => !recurrence(SRC, f.ps)).length} likenesses (3 to 5 notes) rejected`, [0.6, -2.6, 0.3], { tone: 'gold', alpha: win(l, 31.2, 34.0) }),
    lab('brk', 'the loop lives in the key; the pitch ends an octave higher', [0.6, 3.1, 0.3], { tone: 'dim', alpha: win(l, 21.4, 25.8) }),
  ];
};

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep06d3',
  title: 'The king gives a theme',
  scenes: [
    {
      id: 'loom', dur: 35, title: 'A theme woven into six voices',
      beats: [
        { at: 0.5, say: 'Potsdam, 1747: the king hands old Bach a theme for a fugue.' },
        { at: 5.6, say: 'Bach improvises it in three voices; for six he takes his own subject.' },
        { at: 10.8, say: 'At home he weaves the king\'s theme into fugues, canons and a sonata.' },
        { at: 16.4, say: 'His Latin inscription hides a word: eight initials spell RICERCAR.', concept: 'acrostic' },
        { at: 21.4, say: 'King, Bach and court foreshadow axiom, rules and interpreter.' },
        { at: 26.6, say: 'Even six voices is rare: the tellers later swelled it to eight.' },
        { at: 31.0, say: 'A loom never chooses; an improviser chooses at every step.' },
      ],
      camera: phonedAt([at(0, [-1.4, 1.9, 4.6], [-1.45, 1.4, 0], 4.5), at(10, [-0.6, 0.6, 10.2], [-0.4, 0.4, 0]), at(17, [0.2, 0.4, 10.6], [0, 0.4, 0]), at(26, [-1.6, 0.8, 9.4], [-1.4, 0.4, 0]), at(35, [-0.4, 0.5, 10.6], [0, 0.4, 0])], [[0, [-1.45, 1.6, 0], 4.5], [6.2, [-1.2, 0.5, 0], 6.2], [17.0, [0.2, 0.5, 0], 9.6]]),
      shots: [{ at: 0.3, dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 15.6, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'stamp', dur: 34.5, title: 'The stamp and the wax',
      beats: [
        { at: 0.5, say: 'A brass stamp presses the theme into wax: the first imprint.' },
        { at: 5.6, say: 'Pressed later, a delay; pressed a step higher, a transposition.' },
        { at: 10.8, say: 'Flipped, inversion; rolled long, augmentation; pressed backwards, retrograde.' },
        { at: 16.0, say: 'Each move undone, the stamp seats back in its own hollow.' },
        { at: 21.2, say: 'Six pairs of moves commute; four pairs differ by their order.' },
        { at: 26.4, say: 'Flatten every pitch to one, and nothing can seat: a lossy copy.' },
        { at: 31.4, say: 'A copy that loses nothing, the book calls an isomorphism.', concept: 'isomorphism' },
      ],
      camera: phonedAt([at(2.5, [-2.6, 2.4, 6.0], [-2.6, 2.0, 0], 6), at(9, [0, 1.0, 10.4], [0, 0.6, 0]), at(24, [0.4, 0.6, 10.6], [0, 0.3, 0]), at(34.5, [0.8, -0.2, 9.8], [0.4, 0.0, 0])], [[0, [-2.6, 2.1, 0], 5.2], [6.2, [0, 0.6, 0], 9.6], [16.6, [-1.9, 0.6, 0], 8.2]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'roles', dur: 34, title: 'Three voices, every entry',
      beats: [
        { at: 0.5, say: 'A round: one tune, three voices, each entering after the last.' },
        { at: 5.6, say: 'Each note is melody, and harmony against two other parts at once.' },
        { at: 10.8, say: 'Slide the entry peg through every offset, one to twenty-four beats.' },
        { at: 16.0, say: 'On the strong beats every even offset fits: twelve of twenty-four.' },
        { at: 21.2, say: 'The tune sits on one chord, so any stretch fits any other.' },
        { at: 26.4, say: 'Count every beat, and passing notes always clash somewhere.' },
        { at: 31.0, say: 'A fugue is freer: after its entries no rule says what comes.' },
      ],
      camera: phonedAt([at(2.5, [-1.0, 1.4, 8.4], [-1.0, 0.8, 0], 8), at(10, [0, 0.6, 10.6], [0, 0.4, 0]), at(34, [0.6, 0.3, 10.4], [0.2, 0.2, 0])], [[0, [0, 0.4, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'screw', dur: 34, title: 'A canon that rises forever',
      beats: [
        { at: 0.5, say: 'One canon of the Offering climbs: each pass ends a tone higher.' },
        { at: 5.6, say: 'C minor, then D, E, F sharp, G sharp, A sharp.' },
        { at: 10.8, say: 'Six passes, twelve semitones: home in C, exactly an octave up.' },
        { at: 16.0, say: 'From the lamp, the bead\'s shadow walks a hexagon and comes home.' },
        { at: 21.2, say: 'From the side it has risen: the key loops, the pitch does not.' },
        { at: 26.4, say: 'Bach wished the king\'s glory to rise with the modulation.' },
        { at: 31.0, say: 'A true return matches every note; a likeness, only a few.' },
      ],
      camera: phonedAt([at(0, [0.2, 0.4, 10.4], [0, 0.2, 0]), at(12, [-0.6, 0.6, 9.6], [-0.8, 0.0, 0]), at(15, [-1.7, 7.4, 2.4], [-1.7, -1.8, 0.2], 6), at(20, [-1.7, 7.4, 2.4], [-1.7, -1.8, 0.2], 6), at(24, [0.4, 0.6, 10.4], [0, 0.2, 0]), at(34, [1.2, 1.6, 9.8], [0.3, 0.0, 0])], [[0, [-1.7, 0.6, 0.2], 4.4], [16.6, [-1.7, -1.8, 0.2], 4.4], [21.8, [-1.7, 0.6, 0.2], 4.4]]),
      shots: [{ at: 0.3, dur: 2.6, lift: 0.7, stagger: 0.4 }],
    },
  ],
}));

const SETS = {
  loom: set('loom', loom, loomLabels),
  stamp: set('stamp', stamp, stampLabels),
  roles: set('roles', roles, rolesLabels),
  screw: set('screw', screw, screwLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'stamp', shares: 'one die pressed again and again leaves the same relief' }),
  Object.freeze({ noun: 'screw', shares: 'a thread that circles round and rises at once' }),
  Object.freeze({ noun: 'bead', shares: 'a small bright point that travels along a thread' }),
]) });
export const CAST = Object.freeze([
  part('the king\'s theme woven with a hidden word', 'loom', 'thread', 'loom', 'eight Latin words whose initials spell the name of the form', 'knots on a selvage that read as letters when the cloth is folded', 'canons.ricercar',
    'a loom executes and never improvises, and its cloth is silent'),
  part('six voices at once', 'shuttle', 'brass', 'loom', 'six obligatory voices, a load Bach rarely carried even on paper', 'six shuttles crossing one warp in turn', 'canons.wtc',
    'shuttles take turns; voices sound together, each fitting all the others'),
  part('copies that can be undone', 'stamp', 'brass', 'stamp', 'delay, transposition, inversion, augmentation and retrograde each have an inverse', 'a stamp that seats back in each imprint once its move is undone', 'canons.copies',
    'wax distorts when rolled long, and a stamp cannot show harmony'),
  part('one note, several roles', 'tuning fork', 'brass', 'roles', 'a note is a step of the tune and an interval against each other voice', 'one fork set ringing against two others', 'canons.round',
    'a listener hears by context and taste; a consonance count is one rule of a style'),
  part('the endlessly rising canon', 'screw', 'brass', 'screw', 'six whole-tone passes return to the key, an octave higher', 'a thread seen end-on is a circle, seen side-on a climb', 'canons.pertonos',
    'a screw has no surprise in it, and no hierarchy of levels'),
  part('a true recurrence', 'bead', 'glass', 'screw', 'a theme that returns transformed matches every note', 'a bead that lands on the same notch a turn higher', 'canons.recurrence',
    'a bead is one point; a recurrence is tested note by note'),
]);
const NAMED = ['R', 'I', 'C', 'E', 'R', 'C', 'A', 'R'];
export const PROOFS = Object.freeze({
  'canons.ricercar': P('each of the eight words of Bach\'s inscription begins with the next letter of RICERCAR, and the Offering\'s parts add to 13 pieces',
    () => { const r = every(INSCRIPTION.map((w, i) => i), (i) => INSCRIPTION[i][0] === NAMED[i] || 'initial'); return r.ok && offeringPieces() === 13 ? r : { ...r, ok: false, fault: r.fault ?? 'pieces' }; },
    { cases: 8, domain: 'the eight words of the inscription' }),
  'canons.wtc': P('over all 48 fugues of the Well-Tempered Clavier, exactly two have five voices and none has six', () => {
    let five = 0; let six = 0; const r = every(WTC_VOICES, (v) => { if (v === 5) five += 1; if (v === 6) six += 1; return (v >= 2 && v <= 5) || 'voices'; });
    return r.ok && five === 2 && six === 0 ? r : { ...r, ok: false, fault: r.fault ?? `${five} five-voice, ${six} six-voice` };
  }, { cases: 48, domain: 'the 48 fugues of both books' }),
  'canons.copies': P('for all 25 ordered pairs of the five copies on the theme, undoing both restores every note; exactly DT, DI, IR, AT, AI, RT commute, and flattening sends two distinct themes to one copy', () => {
    const t = commuteTable(FRAG); const r = every(t, (x) => x.restored || 'not restored');
    const other = FRAG.map((n) => ({ ...n, midi: n.midi + 1 }));
    const ok = r.ok && PAIRS.yes.join() === 'DT,DI,IR,AT,AI,RT' && !sameNotes(FRAG, other) && sameNotes(flatten(FRAG), flatten(other));
    return ok ? r : { ...r, ok: false, fault: r.fault ?? 'commuting pairs or flattening' };
  }, { cases: 25, domain: 'the 25 ordered pairs of the five copies' }),
  'canons.round': P('for every entry offset 1 to 24 beats of the three-voice round, the strong beats are all consonant exactly when the offset is even, and some beat clashes at every offset',
    () => every(STRONG.rows.map((x) => x.k), (k) => ((STRONG.rows[k - 1].share === 1) === (k % 2 === 0) && ALL.rows[k - 1].share < 1) || 'offset'),
    { cases: 24, domain: 'entry offsets of 1 to 24 beats' }),
  'canons.pertonos': P('over 24 passes of the rising canon, pass n is in key 2n mod 12, every six passes return to C, and each return is one octave higher than the last',
    () => every(Array.from({ length: 24 }, (_, n) => n), (n) => { const p = perTonos(n); return (p.pc === (2 * n) % 12 && (n % 6 === 0) === (p.key === 'C') && p.octave === Math.floor(n / 6)) || 'pass'; })),
  'canons.recurrence': P('of 40 candidate fragments, the test finds a transform for exactly the 20 made as copies, and the 20 near misses share at most five of six notes',
    () => every(FRAGS, (f) => ((recurrence(SRC, f.ps) !== null) === (f.made !== null) && (f.made !== null || likeness(SRC, f.ps) <= 5)) || 'misjudged')),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Musical Offering; The Well-Tempered Clavier; Frère Jacques, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/The_Musical_Offering',
  note: 'A deep dive of episode 6 (the Introduction, in our own words). The theme is Bach\'s and the round traditional (public domain); every count, copy, offset and key on screen is computed (js/core/geb/canons-cinema.js).',
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
