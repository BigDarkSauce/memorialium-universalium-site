/**
 * Episode 6, deep dive 6: "The crab dialogue: words, genes and glass" (plan s2.dv23; the dialogue Crab Canon, in our
 * words). The dialogue is under copyright, so this dive builds its own: twelve speeches of Figure and Ground, a passer-by's
 * centre, and the twelve returned in reverse order with the speakers swapped, three of them bent to keep sense. A rope of
 * glass beads folds at its knot; a shell walks a ring of sand whose marks pair up; a guitar with frets and a violin
 * without them carry the puns, a comma carries a meaning; a ladder of two strands turns end over end and lands on itself;
 * three glass panes need three different turns. Every pairing, count and turn is computed (js/core/geb/canons-cinema.js).
 */
import {
  EXCHANGE, foldExchange, isLetterPalindrome, CENTRE, mirrors, centres, COMMA, sameWords, LATIN, STRAND, complement,
  reverseComplement, isRevCompPalindrome, revCompCount,
} from '../../core/geb/canons-cinema.js';
import { chordAt } from './ep06-rigor.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';
import { rod, legs, boardLegs, phonedAt, opened } from './ep06-stand-b.js';

const TINT = { F: '#ffd36b', G: '#7fe0cf', P: '#f4efe6' };
const FOLD = foldExchange();
const BENTN = FOLD.filter((x) => !x.same).map((x) => x.n);
const RC6 = revCompCount(6); const RC5 = revCompCount(5);

// ---- scene 1: the bead rope folds ------------------------------------------------------------------------------------
const M = 12; const KNOT = [0, 0.2, 0];
const base = (i) => { const u = (i - M) / M; return [KNOT[0] + 4.3 * u, KNOT[1] - 1.2 * u * u + 0.6, 0]; };
const foldAt = (l) => span(l, 10.8, 14.0);
function beadAt(i, l) {
  const p = base(i); if (i >= M) return p;
  const f = foldAt(l); const a = Math.PI * f; const x = p[0] - KNOT[0];
  return [KNOT[0] + x * Math.cos(a), p[1], -x * Math.sin(a) + 0.32 * f];
}
function beads(l) {
  const ps = EXCHANGE.map((_, i) => beadAt(i, l));
  const by = (w) => ps.filter((_, i) => EXCHANGE[i].who === w);
  return [
    { kind: 'tubes', material: 'thread', channel: 1, paths: [ps], thick: 0.018, g: 260, tint: '#c8b99a' },
    ...['F', 'G'].map((w) => ({ kind: 'spheres', material: 'glass', channel: 2, points: by(w), radius: 0.2, tint: TINT[w], g: 360 })),
    { kind: 'spheres', material: 'stone', channel: 1, points: [ps[M]], radius: 0.34, g: 120 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, -0.6], size: [10, 0.2, 2.6], g: 220, k: 0.35 },
    // the rope hangs over a thin iron post under its knot; the table stands on rods
    rod('beads-knot-post', [KNOT[0], base(M)[1] - 0.33, 0], { floorY: -1.45, thick: 0.022 }),
    ...[-1.6, 0.4].flatMap((z, i) => legs(`beads-table${'BF'[i]}`, { pos: [0, -1.55, z], size: [10, 0.2, 0.1] }, { spread: 0.46 })),
  ];
}
const pairText = (n) => { const a = EXCHANGE.find((e) => e.n === n); const b = EXCHANGE.find((e) => e.n === -n); return `${n}  ${a.who}: ${a.say}  ↔  ${b.who}: ${b.say}`; };
const beadsLabels = (l, end) => [
  lab('who', 'gold: Figure · teal: Ground · stone: a passer-by', [0, 2.3, 0.3], { tone: 'light', alpha: win(l, 1.0, 9.8) }),
  lab('pairs', `folded: ${FOLD.filter((x) => x.same).length} of 12 pairs word for word, all 12 with speakers swapped`, [0, 2.3, 0.3], { tone: 'gold', alpha: win(l, 14.4, 20.6) }),
  ...BENTN.map((n, k) => lab(`bent${n}`, pairText(n), [0, -2.05 - k * 0.34, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 16.4 + k * 0.6, 25.8) })),
  lab('let', `as letters, the whole exchange is ${isLetterPalindrome(EXCHANGE.map((e) => e.say).join(' ')) ? '' : 'not '}a palindrome: the unit reversed is the speech`, [0, 2.3, 0.3], { tone: 'light', alpha: win(l, 21.6, 25.8) }),
  lab('brk', 'a conversation cannot mirror perfectly and still make sense: the amber pairs bend', [0, -2.75, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 2: the centre --------------------------------------------------------------------------------------------
const RING = 2.0; const mark = (k) => { const a = Math.PI / 2 - (k / 6) * Math.PI * 2; return [RING * Math.cos(a), -1.45, RING * Math.sin(a) * 0.9]; };
const walkAt = (l) => { const u = span(l, 5.6, 12.0) * 6 - span(l, 16.0, 22.0) * 6; return Math.max(0, u); };
function centre(l) {
  const w = walkAt(l); const a = Math.PI / 2 - (w / 6) * Math.PI * 2;
  const c = [RING * 0.8 * Math.cos(a), -1.3, RING * 0.8 * Math.sin(a) * 0.9];
  return [
    { kind: 'disc', material: 'stone', channel: 1, pos: [0, -1.7, 0], radius: 3.0, thick: 0.12, rot: [-Math.PI / 2, 0, 0], g: 400, k: 0.3 },
    { kind: 'cloud', material: 'sand', body: false, g: 1400, k: 0.8, points: (j) => { const t = ((j * 0.618034) % 1) * Math.PI * 2; const r = RING + (((j * 0.7548777) % 1) - 0.5) * 0.35; return [r * Math.cos(t), -1.6 + ((j * 0.5698) % 1) * 0.06, r * Math.sin(t) * 0.9]; } },
    { kind: 'spheres', material: 'stone', channel: 1, points: [0, 1, 2, 3, 4, 5].map(mark), radius: 0.13, g: 120 },
    { kind: 'disc', material: 'stone', channel: 2, pos: c, radius: 0.42, thick: 0.22, rot: [-Math.PI / 2, 0, 0], g: 160 },
    ...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => ({ kind: 'bar', material: 'stone', channel: 2, a: [c[0] + s * 0.25, -1.32, c[2] - 0.2 + k * 0.2], b: [c[0] + s * 0.65, -1.62, c[2] - 0.3 + k * 0.3], thick: 0.04, g: 20 }))),
    { kind: 'text', text: 'lute', pos: [-3.4, 0.6, 0], height: 0.5, font: 'serif', material: 'chalk', channel: 3, from: 1 },
    { kind: 'text', text: 'Pole', pos: [3.4, 0.6, 0], height: 0.5, font: 'serif', material: 'chalk', channel: 3, from: 1 },
    ...[0, 1, 2].map((k) => { const a = Math.PI / 2 + (k * 2 * Math.PI) / 3; return rod(`centre-ring-leg${k}`, [2.6 * Math.cos(a), -1.76, 2.6 * Math.sin(a)], { thick: 0.03 }); }),
  ];
}
const centreLabels = (l, end) => [
  ...CENTRE.map((s, k) => lab(`c${k}`, s, [mark(k)[0] * 1.15, 1.6 - k * 0.38, 0.3], { tone: k < 3 ? 'light' : 'gold', size: 'xs', alpha: win(l, 5.6 + k * 1.0, 15.6) })),
  lab('pairs', `pairs 1↔6, 2↔5, 3↔4 mirror word for word, trading first/last, forwards/backwards, hello/goodbye`, [0, 2.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 12.0, 15.6) }),
  lab('pun', 'a joke about a tall man with a lute: the line returns as a pole', [0, 2.4, 0.3], { tone: 'light', alpha: win(l, 16.4, 20.8) }),
  lab('odd', `canons of 2 to 25 lines: every odd count has one fixed centre, every even count none`, [0, 2.4, 0.3], { tone: 'gold', alpha: win(l, 21.6, 25.8) }),
  lab('brk', 'the speech has a start and an end: its symmetry is of pairs inside it, not an endless ring', [0, -2.55, 0.3], { tone: 'dim', alpha: end(26.4) }),
];

// ---- scene 3: frets, a fiddle and a comma -------------------------------------------------------------------------
function instrument(x, frets, scale = 1) {
  const neck = [x, 0.2, 0]; const id = `frets-${frets ? 'guitar' : 'fiddle'}`;
  return [
    { id: `${id}-body`, kind: 'disc', material: 'wax', channel: 1, pos: [x, -1.0, 0], radius: 0.85 * scale, thick: 0.3, g: 200 },
    { id: `${id}-upper`, kind: 'disc', material: 'wax', channel: 1, pos: [x, -0.15, 0], radius: 0.62 * scale, thick: 0.3, g: 140 },
    { id: `${id}-neck`, kind: 'slab', material: 'wax', channel: 1, pos: [neck[0], 1.0, 0.05], size: [0.26, 1.9, 0.12], g: 100 },
    ...(frets ? Array.from({ length: 9 }, (_, k) => ({ id: `${id}-fret${k}`, kind: 'bar', material: 'brass', channel: 2, a: [x - 0.16, 1.85 - k * 0.19, 0.15], b: [x + 0.16, 1.85 - k * 0.19, 0.15], thick: 0.03, g: 12 })) : []),
    { id: `${id}-strings`, kind: 'tubes', material: 'thread', channel: 2, paths: [-0.07, 0, 0.07].map((d) => [[x + d, 1.95, 0.16], [x + d * 1.6, -1.2, 0.18]]), thick: 0.006, g: 90, tint: '#efe6d2' },
  ];
}
function frets(l) {
  return [
    ...instrument(-2.6, true), ...instrument(2.6, false, 0.8),
    ...board([0, 2.3, 0], [COMMA[0], COMMA[1]], { h: 0.3, ink: 'chalk', pad: 0.5, from: 0 }),
    // the lower stone stands just behind the instruments (its letters where they were), so the bodies do not run into it
    ...board([0, -2.15, 0], [LATIN.join(' '), [...LATIN].reverse().join(' ')], { h: 0.26, ink: 'gold', pad: 0.5 }).map((p) => (p.kind === 'slab' ? { ...p, pos: [p.pos[0], p.pos[1], -0.25] } : { ...p, overlaps: 'the Latin lines wait below until the camera moves down to them' })),
    ...boardLegs('frets-comma', board([0, 2.3, 0], [COMMA[0], COMMA[1]], { h: 0.3, ink: 'chalk', pad: 0.5, from: 0 })),
    ...legs('frets-fiddle-stand', { pos: [2.6, -1.0, 0], size: [1.36, 1.36, 0.3] }, { spread: 0.08 }),
  ];
}
const fretsLabels = (l, end) => [
  lab('fret', 'frets: worries, and the ridges on a guitar', [-2.6, 0.9, 0.5], { tone: 'gold', alpha: win(l, 5.6, 15.6) }),
  lab('fid', 'fiddle: a curse, and a violin, which has no frets', [2.6, 0.5, 0.5], { tone: 'gold', alpha: win(l, 10.8, 15.6) }),
  lab('comma', `same ${sameWords(COMMA[0], COMMA[1]) ? 'words' : '?'}; with the comma he is the joker, without it someone else is`, [0, 1.55, 0.4], { tone: 'light', alpha: win(l, 16.4, 20.6) }),
  lab('latin', 'no disputing taste: Latin keeps its sense with its five words reversed', [0, -1.4, 0.4], { tone: 'light', alpha: win(l, 21.6, 25.8) }),
  lab('brk', 'the instruments only carry the puns; the shift of sense rides on marks no object acts out', [0, -2.85, 0.3], { tone: 'dim', alpha: end(26.4) }),
];

// ---- scene 4: a ladder of two strands -------------------------------------------------------------------------------
const BASECOL = { A: '#e9a23b', T: '#5fb0d8', C: '#d86a5f', G: '#8fcf6a' };
const LX = (i) => -4.3 + i * 0.45;
const GENE_AIR = 'a diagram: the two strands of a gene drawn as a ladder, turned end over end in the air';
function ladder(l) {
  const c = Math.PI * span(l, 10.8, 14.0); const top = STRAND; const bot = complement(STRAND);
  const R = ([x, y, z]) => [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c), z];
  const pt = (i, s) => R([LX(i), s ? -0.55 : 0.55, 0]);
  const knots = (b) => [...top].flatMap((ch, i) => [[ch, pt(i, 0)], [bot[i], pt(i, 1)]]).filter(([ch]) => ch === b).map(([, p]) => p);
  return [
    { kind: 'tubes', material: 'thread', channel: 1, paths: [[...top].map((_, i) => pt(i, 0)), [...bot].map((_, i) => pt(i, 1))], thick: 0.035, g: 360, tint: '#d8cbb0', straight: true, float: GENE_AIR },
    { kind: 'bar', material: 'chalk', channel: 1, a: pt(0, 0), b: pt(0, 1), thick: 0.02, g: 20, float: GENE_AIR },
    ...[...top].map((_, i) => ({ kind: 'bar', material: 'chalk', channel: 1, a: pt(i, 0), b: pt(i, 1), thick: 0.018, g: 14, float: GENE_AIR })),
    ...'ATCG'.split('').map((b) => ({ kind: 'spheres', material: 'glass', channel: 2, points: knots(b), radius: 0.15, tint: BASECOL[b], g: 120, float: GENE_AIR, behindGlass: 'clear glass knots sit on the strands beside their letters' })),
    ...[...top].map((ch, i) => ({ kind: 'text', text: ch, pos: [LX(i), 1.05, 0.1], height: 0.3, font: 'mono', material: 'gold', channel: 3, to: 1 })),
    ...[...bot].map((ch, i) => ({ kind: 'text', text: ch, pos: [LX(i), -1.05, 0.1], height: 0.3, font: 'mono', material: 'gold', channel: 3, to: 1 })),
    ...board([0, -2.0, 0], ['G A A T T C', 'C T T A A G'], { h: 0.3, font: 'mono', ink: 'gold', pad: 0.5, from: 1 }),
  ];
}
// The partner strand as our copy prints it: eight A and ten T (phase3/dl-crab-canon.md, D.1; book or scan, we cannot tell).
const PRINTED = `${'A'.repeat(8)}GC${'T'.repeat(10)}`;
const runOf = (s, b) => [...s].filter((x) => x === b).length;
const MISMATCH = [...PRINTED].filter((b, i) => b !== complement(STRAND)[i]).length;
const ladderLabels = (l, end) => [
  lab('pair', 'A pairs with T, C with G', [0, 1.6, 0.3], { tone: 'light', alpha: win(l, 1.0, 9.8) }),
  lab('print', `printed partner: ${runOf(PRINTED, 'A')} A, G, C, ${runOf(PRINTED, 'T')} T (book or our copy):\noff by one, ${MISMATCH} rungs mismatched\nthe true partner: ${runOf(complement(STRAND), 'A')} A, G, C, ${runOf(complement(STRAND), 'T')} T, as drawn`, [0, 2.35, 0.3], { tone: 'ember', alpha: win(l, 5.8, 10.4) }),
  lab('turn', `turned end over end: ${isRevCompPalindrome(STRAND) ? 'it lands on itself' : 'it does not'}; one strand backwards is the other`, [0, 1.6, 0.3], { tone: 'gold', alpha: win(l, 14.2, 20.6) }),
  lab('count', `all 4096 six-base strings: ${RC6} equal their reverse complement · all 1024 five-base strings: ${RC5}`, [0, 1.6, 0.3], { tone: 'gold', alpha: win(l, 21.6, 25.8) }),
  lab('eco', 'GAATTC, where the enzyme EcoRI cuts: an outside example, ours', [0, -2.75, 0.3], { tone: 'light', alpha: win(l, 22.0, 33.4) }),
  lab('brk', 'such sites have chemical jobs; a gene that spells a dialogue\'s shape is the author\'s game', [0, 2.3, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 5: three panes ---------------------------------------------------------------------------------------------
const PX = [-3.2, 0, 3.2];
const STAVE = Object.freeze(Array.from({ length: 24 }, (_, k) => chordAt(0.125 + (k * 71.75) / 23)));
const TILE = Object.freeze(Array.from({ length: 36 }, (_, k) => { const i = Math.floor(k / 6); const j = k % 6; const a = (i * 7 + j * 3) % 5 < 2; const b = ((5 - i) * 7 + (5 - j) * 3) % 5 < 2; return a || b ? 'x' : 'o'; }));
const turnAt = (l, k) => Math.PI * span(l, 8.0 + k * 5.2, 10.2 + k * 5.2);
function panes(l) {
  const out = [];
  PX.forEach((x, k) => {
    const a = turnAt(l, k);
    const R = k === 1 ? ([px, py, pz]) => [x + px * Math.cos(a) - py * Math.sin(a), 0.4 + px * Math.sin(a) + py * Math.cos(a), pz] : ([px, py, pz]) => [x + px * Math.cos(a) + pz * Math.sin(a), 0.4 + py, -px * Math.sin(a) + pz * Math.cos(a)];
    out.push({ id: `panes-easel${k}-pane`, kind: 'slab', material: 'glass', channel: 1, pos: [x, 0.4, 0], size: [2.7, 2.0, 0.05], rot: k === 1 ? [0, 0, a] : [0, a, 0], g: 200 });
    out.push({ id: `panes-easel${k}-legL`, kind: 'bar', material: 'iron', channel: 2, a: [x - 0.9, -2.0, -0.7], b: [x, 1.6, -0.35], thick: 0.04, g: 30 }, { id: `panes-easel${k}-legR`, kind: 'bar', material: 'iron', channel: 2, a: [x + 0.9, -2.0, -0.7], b: [x, 1.6, -0.35], thick: 0.04, g: 30 });
    if (k === 0) out.push({ kind: 'spheres', material: 'gold', channel: 2, points: STAVE.map((c, i) => R([-1.15 + i * 0.1, -0.8 + (c ?? 0) * 0.13, 0.06])), radius: 0.045, g: 120 });
    if (k === 1) out.push({ kind: 'spheres', material: 'gold', channel: 2, points: TILE.map((c, i) => (c === 'x' ? R([-0.75 + (i % 6) * 0.3, 0.75 - Math.floor(i / 6) * 0.3, 0.06]) : null)).filter(Boolean), radius: 0.09, g: 160 });
    if (k === 2) {
      const swapped = a > Math.PI / 2;
      for (const w of ['F', 'G', 'P']) out.push({ kind: 'spheres', material: 'glass', channel: 2, points: EXCHANGE.map((e, i) => (e.who === w ? R([-1.2 + i * 0.1, 0, 0.06]) : null)).filter(Boolean), radius: 0.045, tint: TINT[w === 'P' ? 'P' : swapped ? (w === 'F' ? 'G' : 'F') : w], g: 40 });
    }
  });
  // each pane turns on its own axis, held by the easel: the two upright panes hang from the apex on a thin hook down to the
  // middle of their top edge (their turning axis, through a hole in the glass); the middle pane turns on a pin from a crossbar into its centre
  PX.forEach((x, k) => out.push(...(k === 1
    ? [{ id: `panes-easel${k}-bar`, kind: 'bar', material: 'iron', channel: 2, a: [x - 0.3, 0.4, -0.467], b: [x + 0.3, 0.4, -0.467], thick: 0.022, g: 12 },
      { id: `panes-easel${k}-pin`, kind: 'bar', material: 'iron', channel: 2, a: [x, 0.4, -0.467], b: [x, 0.4, -0.026], thick: 0.022, g: 12 }]
    : [{ id: `panes-easel${k}-arm`, kind: 'bar', material: 'iron', channel: 2, a: [x, 1.6, -0.35], b: [x, 1.6, 0], thick: 0.02, g: 12 },
      { id: `panes-easel${k}-hook`, kind: 'bar', material: 'iron', channel: 2, a: [x, 1.6, 0], b: [x, 1.36, 0], thick: 0.02, g: 8 }])));
  return out;
}
const SAMPLES = Object.freeze(Array.from({ length: 24 }, (_, s) => Array.from({ length: 6 + (s % 5) }, (_, i) => 'ACGTFG'[(s * 7 + i * 5 + (i * i) % 3) % 6]).join('')));
const T_REV = (xs) => [...xs].reverse();
const T_SWAP = (xs) => T_REV(xs).map((x) => ({ F: 'G', G: 'F' }[x] ?? x));
const T_COMP = (xs) => T_REV(xs).map((x) => ({ A: 'T', T: 'A', C: 'G', G: 'C' }[x] ?? x));
const TURNS = { reverse: T_REV, 'reverse and swap voices': T_SWAP, 'reverse and complement': T_COMP };
const DIALOGUE = EXCHANGE.map((e) => e.who);
const OBJECTS = { stave: STAVE.map(String), tile: TILE, dialogue: DIALOGUE, strand: [...STRAND] };
const fixes = (t, o) => TURNS[t](OBJECTS[o]).join() === OBJECTS[o].join();
const panesLabels = (l, end) => [
  lab('p0', 'chords backwards: same', [PX[0], -1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 33.4) }),
  lab('p1', 'half turn: same', [PX[1], -1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 15.6, 33.4) }),
  lab('p2', 'reversed, voices swapped: same', [PX[2], -1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 20.8, 33.4) }),
  lab('none', `no single turn fixes all four (with the strand): ${Object.keys(TURNS).map((t) => `${t} ${Object.keys(OBJECTS).filter((o) => fixes(t, o)).length}/4`).join(' · ')}`, [0, 2.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 23.6, 33.4) }),
  lab('brk', 'three crab canons share a spirit, not one identical transformation', [0, -2.6, 0.3], { tone: 'dim', alpha: end(27.0) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep06d6',
  title: 'The crab dialogue: words, genes and glass',
  scenes: [
    {
      id: 'beads', dur: 31, title: 'A conversation folded',
      beats: [
        { at: 0.5, say: 'A crab canon in words: our own, between Figure and Ground.' },
        { at: 5.6, say: 'Twelve speeches; a passer-by in the middle; then the twelve reversed.' },
        { at: 10.8, say: 'Fold the rope at its knot: each speech meets its partner.' },
        { at: 16.0, say: 'Nine return word for word. Three must bend to keep their sense.' },
        { at: 21.2, say: 'The unit reversed is the speech, not the letter, as in music.' },
        { at: 26.4, say: 'Who speaks swaps too: what one voice opened, the other closes.' },
      ],
      camera: phonedAt([at(0, [0, 1.2, 10.4], [0, 0.4, 0]), at(12, [2.4, 2.2, 8.6], [0.6, 0.2, 0]), at(20, [1.6, 3.6, 7.6], [1.6, 0.3, 0]), at(31, [1.4, 3.4, 8.0], [1.4, 0.2, 0])], [[0, [0, 0.3, 0], 9.0], [16.6, [2.0, 0.0, 0], 5.8]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'centre', dur: 31, title: 'The voice on the axis',
      beats: [
        { at: 0.5, say: 'The middle speech has no partner: it sits on the mirror line.' },
        { at: 5.6, say: 'It is a small crab canon itself: hello first, goodbye last.' },
        { at: 10.8, say: 'Which came first, egg or gene? Which came last, gene or egg?' },
        { at: 16.0, say: 'A lute pun leaves on one side; a pole returns on the other.' },
        { at: 21.2, say: 'Only a canon with an odd number of lines has such a centre.' },
        { at: 26.4, say: 'A third voice, free, placed exactly where the two turn round.' },
      ],
      camera: phonedAt([at(2.5, [0, 3.6, 7.4], [0, -1.2, 0]), at(16, [0, 1.8, 9.8], [0, -0.2, 0]), at(31, [0.6, 2.4, 9.0], [0, -0.6, 0])], [[0, [0, -0.6, 0], 7.0], [16.6, [0, -0.4, 0], 8.4]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 15.8, dur: 1.4, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'frets', dur: 31, title: 'Same words, new sense',
      beats: [
        { at: 0.5, say: 'Fixed words leave only commas, capitals and context to carry change.' },
        { at: 5.6, say: 'No frets at your age, says one: no worries, and no ridges.' },
        { at: 10.8, say: 'Fiddle! says the other: an oath, and a violin, which has none.' },
        { at: 16.0, say: 'One comma decides who the joker is. The words stay the same.' },
        { at: 21.2, say: 'The Latin proverb on taste survives its words reversed.' },
        { at: 26.4, say: 'Read both ways, a text keeps its form but not its message.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.4, 10.6], [0, 0.2, 0]), at(8, [-2.2, 0.6, 6.4], [-2.4, 0.6, 0], 6), at(12.5, [2.2, 0.6, 6.4], [2.4, 0.6, 0], 6), at(17, [0, 1.6, 8.6], [0, 1.6, 0], 8), at(23, [0, -1.2, 8.6], [0, -1.6, 0], 8), at(31, [0, 0.4, 10.6], [0, 0.2, 0])], [[0, [0, 0.2, 0], 7.4]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'ladder', dur: 31, title: 'A gene that turns round',
      beats: [
        { at: 0.5, say: 'Two strands: A pairs with T, C with G, knot by knot.' },
        { at: 5.6, say: 'One strand: nine T, then CG, then nine A. Its partner pairs each.' },
        { at: 10.8, say: 'Turn the ladder end over end: it lands exactly on itself.' },
        { at: 16.0, say: 'One strand read backwards is the other: a crab canon in molecules.' },
        { at: 21.2, say: 'Among six-letter strands, one in sixty-four does this; among five, none.' },
        { at: 26.4, say: 'Real cells use such sites; this gene\'s message is the author\'s joke.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.4, 10.4], [0, 0.0, 0]), at(12, [0.4, 1.8, 9.6], [0, 0.0, 0]), at(31, [0.2, 0.2, 10.4], [0, -0.3, 0])], [[0, [0, 0, 0], 9.2]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 20.8, dur: 1.4, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'panes', dur: 34, title: 'Three panes, three turns',
      beats: [
        { at: 0.5, say: 'Three panes: the crab canon, a tile, and the dialogue\'s voices.' },
        { at: 5.6, say: 'Each is turned round and laid over itself. Watch what each needs.' },
        { at: 10.8, say: 'The music: reversed in time, chord for chord the same.' },
        { at: 16.0, say: 'The tile: turned half round in its own plane, the same.' },
        { at: 21.2, say: 'The dialogue: reversed, and the two voices swapped, the same.' },
        { at: 26.4, say: 'And the strand: reversed and complemented. Four forms, four turns.' },
        { at: 31.0, say: 'One abstract shape: a sequence that meshes with its own reversal.' },
      ],
      camera: phonedAt([at(2.5, [0, 0.6, 10.6], [0, 0.2, 0]), at(10, [-2.0, 0.6, 7.6], [-2.6, 0.3, 0], 6.4), at(16, [0, 0.6, 7.6], [0, 0.3, 0], 6.4), at(21, [2.0, 0.6, 7.6], [2.6, 0.3, 0], 6.4), at(27, [0, 0.8, 10.6], [0, 0.2, 0]), at(34, [0.4, 1.0, 10.4], [0, 0.2, 0])], [[0, [0, 0.4, 0], 9.4], [11.4, [-1.6, 0.4, 0], 6.0], [16.6, [-0.9, 0.4, 0], 6.0], [21.8, [0.6, 0.4, 0], 8.0]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
  ],
}));

const SETS = {
  beads: set('beads', beads, beadsLabels),
  centre: set('centre', centre, centreLabels),
  frets: set('frets', frets, fretsLabels),
  ladder: set('ladder', ladder, ladderLabels),
  panes: set('panes', panes, panesLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Things that turn round', anchors: Object.freeze([
  Object.freeze({ noun: 'bead', shares: 'a rope of beads folds so that each meets its partner' }),
  Object.freeze({ noun: 'shell', shares: 'a creature in a shell said to walk backwards' }),
  Object.freeze({ noun: 'violin', shares: 'an instrument with no frets on its neck' }),
  Object.freeze({ noun: 'ladder', shares: 'two rails joined by rungs that looks the same turned end over end' }),
  Object.freeze({ noun: 'pane', shares: 'a sheet of glass that can be turned round and laid back' }),
]) });
export const CAST = Object.freeze([
  part('a dialogue reversed by speeches', 'bead', 'glass', 'beads', 'speech k returns as the k-th from the end, the other voice speaking it', 'a bead rope folded at its knot, each bead on its partner', 'canons.fold',
    'beads are identical when they meet; three speeches must change their words to make sense'),
  part('the free voice on the axis', 'shell', 'stone', 'centre', 'the one unpaired speech, itself mirrored inside', 'a shell walking a ring and back over its own marks', 'canons.centre',
    'a ring has no start; the speech begins and ends, so its symmetry is of pairs inside it'),
  part('puns that work both ways', 'violin', 'thread', 'frets', 'the same words read with a new sense by context and marks', 'a guitar with frets beside a violin without them', 'canons.mirrorwords',
    'the instruments show the puns; commas and capitals carry the shift, and no object acts that out'),
  part('a gene that is its own crab', 'ladder', 'thread', 'ladder', 'a strand equal to its own reverse complement', 'a ladder that lands on itself turned end over end', 'canons.revcomp',
    'in cells such sites have chemical roles; a gene that codes a dialogue is the author\'s game'),
  part('one form, several turns', 'pane', 'glass', 'panes', 'music, picture and dialogue each mesh with their own reversal', 'three panes each turned round in its own way', 'canons.turns',
    'each needs a different turn: time reversal, a half rotation, a reversal with voices swapped'),
]);
export const PROOFS = Object.freeze({
  'canons.fold': P('for all 12 pairs of the folded exchange the speakers are swapped, and the words agree except at the three bent pairs 1, 9 and 10; read as letters the whole is not a palindrome', () => {
    const r = every(FOLD, (x) => (x.swapped && x.same === !BENTN.includes(x.n)) || 'pair');
    return r.ok && BENTN.join() === '1,9,10' && !isLetterPalindrome(EXCHANGE.map((e) => e.say).join(' ')) ? r : { ...r, ok: false, fault: r.fault ?? 'bends' };
  }, { cases: 12, domain: 'the 12 pairs of the exchange' }),
  'canons.centre': P('a line-reversed canon of n lines, for every n from 2 to 25, has exactly one fixed centre line when n is odd and none when n is even; and the three pairs of the centre speech mirror each other',
    () => { const r = every(Array.from({ length: 24 }, (_, i) => i + 2), (n) => centres(n) === n % 2 || 'centre'); return r.ok && [0, 1, 2].every((k) => mirrors(CENTRE[k], CENTRE[5 - k])) ? r : { ...r, ok: false, fault: r.fault ?? 'mirror' }; },
    { cases: 24, domain: 'canons of 2 to 25 lines' }),
  'canons.mirrorwords': P('for all 12 pairs, partners have the same words exactly when the pair is not bent; the comma pair has the same words and differs only in a mark; the proverb reversed has the same five words',
    () => { const r = every(FOLD, (x) => { const a = EXCHANGE.find((e) => e.n === x.n).say; const b = EXCHANGE.find((e) => e.n === -x.n).say; return sameWords(a, b) === !BENTN.includes(x.n) || 'words'; }); return r.ok && sameWords(COMMA[0], COMMA[1]) && COMMA[0] !== COMMA[1] && [...LATIN].reverse().sort().join() === [...LATIN].sort().join() ? r : { ...r, ok: false, fault: r.fault ?? 'comma' }; },
    { cases: 12, domain: 'the 12 pairs of the exchange' }),
  'canons.revcomp': P('over all 4096 six-base strings exactly 64 equal their own reverse complement, and over all 1024 five-base strings none; the strand and GAATTC do',
    () => { const ok = revCompCount(6) === 64 && revCompCount(5) === 0 && isRevCompPalindrome(STRAND) && isRevCompPalindrome('GAATTC') && reverseComplement(STRAND) === STRAND; return { ok, cases: 4096 + 1024, ...(ok ? {} : { fault: 'counts' }) }; },
    { cases: 5120, domain: 'all six-base and five-base strings' }),
  'canons.turns': P('each of the three turns done twice gives back every one of 24 sample strings; reversal fixes the stave and the tile, reverse-and-swap fixes the dialogue, reverse-and-complement fixes the strand, and no turn fixes all four', () => {
    const r = every(SAMPLES, (s) => Object.values(TURNS).every((t) => t(t([...s])).join('') === s) || 'not an involution');
    const ok = fixes('reverse', 'stave') && fixes('reverse', 'tile') && fixes('reverse and swap voices', 'dialogue') && fixes('reverse and complement', 'strand') && Object.keys(TURNS).every((t) => !Object.keys(OBJECTS).every((o) => fixes(t, o)));
    return r.ok && ok ? r : { ...r, ok: false, fault: r.fault ?? 'fixes' };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Crab canon; Palindromic sequence; Restriction enzyme, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Palindromic_sequence',
  note: 'A deep dive of episode 6 (the dialogue Crab Canon). The book\'s dialogue is not quoted: the exchange, the centre speech and the comma pair are our own; the crab canon\'s chords are Bach\'s (public domain); every pairing, count and turn is computed.',
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
