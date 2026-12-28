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
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span, textWidth } from './ep06-dives.js';
import { rod, legs } from './ep05-legs.js';
import { phoneKeys } from './ep06-stand-c.js'; // a phone frame on every camera key the scene already has
import { pairings, KNIGHT_THEME, knightLegal, chessFugue, ROUND, PRONOUNS, roundLines, roundSquare, reversed, contracts, abbreviates, ORIGINAL, TITLES, SENSES, titleInitials, run, DULL, PI, PI_SHOWN } from '../../core/geb/ricercar-cinema.js';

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
    out.push({ kind: 'slab', material: 'brass', channel: 2, pos: [l < ENTER(v) ? -4.45 : sx, LY(v) + 0.3, 0.2], size: [0.36, 0.1, 0.14], tint: VOICE[v], g: 30, float: 'a marker: the shuttle shows how far its voice has entered' });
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
  lab('brk', 'the dialogue speaks one voice at a time; the cloth translates turns into threads side by side', [0, 2.75, 0.3], { tone: 'dim', alpha: end(31.4) }),
];

// ---- scene 2: three voices (the round and the chess fugue) ---------------------------------------------------------
const RC = [0, 0.15, 0]; const RR = 2.2;
const RANG = (k) => Math.PI / 2 + (k * 2 * Math.PI) / 3;
const RPOS = (k, r = RR) => [RC[0] + r * Math.cos(RANG(k)) * 1.25, RC[1] + r * Math.sin(RANG(k)) * 0.82, 0];
const LINES = roundLines(); const SQUARE = roundSquare();
const LINE_AT = (k) => 4.4 + k * 1.3;
const FUGUE = chessFugue(); const BOARD = { inner: [-2.45, -0.15], outer: [2.45, -0.15] }; const CELL = 0.34;
const HOST_SQ = [6, 1]; const BEAT0 = 17.0; const BEAT = 1.05;
const sqPos = (board, s, z = 0.18) => [BOARD[board][0] - 4 * CELL + (s[0] + 0.5) * CELL, BOARD[board][1] - 4 * CELL + (s[1] + 0.5) * CELL, z];
function knightAt(v, l) {
  const bt = (l - BEAT0) / BEAT; const i = Math.floor(bt) - v.entry; const last = v.squares.length - 1;
  if (i < 0) return sqPos(v.board, v.squares[0]);
  if (i >= last) return sqPos(v.board, v.squares[last]);
  const u = Math.min(1, (bt - Math.floor(bt)) / 0.6); const e = u * u * (3 - 2 * u);
  const a = v.squares[i]; const b = v.squares[i + 1]; const p = sqPos(v.board, a); const c = sqPos(v.board, corner(a, b)); const q = sqPos(v.board, b);
  const lift = 0.18 + 0.3 * Math.sin(Math.PI * e);
  return e < 0.5 ? [p[0] + (c[0] - p[0]) * e * 2, p[1] + (c[1] - p[1]) * e * 2, lift] : [c[0] + (q[0] - c[0]) * (e * 2 - 1), c[1] + (q[1] - c[1]) * (e * 2 - 1), lift];
}
/** A knight's hop drawn as its L: along the long leg first, then the short one. */
const corner = (a, b) => (Math.abs(b[0] - a[0]) === 2 ? [b[0], a[1]] : [a[0], b[1]]);
const trail = (v, l) => { const n = Math.max(0, Math.min(v.squares.length - 1, Math.floor((l - BEAT0) / BEAT) - v.entry)); return v.squares.slice(0, n + 1).flatMap((s, i) => (i ? [sqPos(v.board, corner(v.squares[i - 1], s), 0.04), sqPos(v.board, s, 0.04)] : [sqPos(v.board, s, 0.04)])); };
const FCOL = { first: VOICE[0], second: VOICE[1], third: VOICE[2] };
const STONE_Z = 0.25;
const ROUND_FLOAT = 'a diagram: the round drawn as a ring, its three speakers on it and the line passing round';
const BOARD_SPEC = (b) => ({ pos: [BOARD[b][0], BOARD[b][1], -0.08], size: [8 * CELL + 0.2, 8 * CELL + 0.2, 0.12] });
function three(l) {
  const ring = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [RC[0] + RR * Math.cos(a) * 1.25, RC[1] + RR * Math.sin(a) * 0.82, -0.05]; });
  const ba = Math.PI / 2 + ((l - 2) / 4.2) * Math.PI * 2;
  const out = [
    { kind: 'band', material: 'brass', channel: 1, path: ring, closed: true, width: 0.1, g: 300, to: 1, float: ROUND_FLOAT },
    // each speaker's stone sits just in front of the ring, its back on the brass
    ...[0, 1, 2].map((k) => ({ kind: 'slab', material: 'stone', channel: 1, pos: [RPOS(k)[0], RPOS(k)[1], STONE_Z], size: [0.9, 0.5, 0.4], g: 120, to: 1, float: ROUND_FLOAT })),
    { kind: 'spheres', material: 'gold', channel: 2, points: [[RC[0] + RR * Math.cos(ba) * 1.25, RC[1] + RR * Math.sin(ba) * 0.82, 0.12]], radius: 0.12, g: 60, to: 1, float: ROUND_FLOAT },
    ...[0, 1, 2].map((k) => ({ kind: 'text', text: ROUND.speakers[k], pos: [RPOS(k)[0], RPOS(k)[1] - 0.06, STONE_Z + 0.34], height: 0.24, font: 'serif', material: 'chalk', channel: 3, to: 1 })),
  ];
  for (const b of ['inner', 'outer']) {
    const [cx, cy] = BOARD[b]; const xs = Array.from({ length: 9 }, (_, i) => cx - 4 * CELL + i * CELL); const ys = Array.from({ length: 9 }, (_, i) => cy - 4 * CELL + i * CELL);
    out.push({ kind: 'slab', material: 'stone', channel: 1, pos: [cx, cy, -0.08], size: [8 * CELL + 0.2, 8 * CELL + 0.2, 0.12], g: 260, k: 0.35, from: 1 });
    out.push({ kind: 'grid', material: 'brass', channel: 1, xs, ys, z: 0.0, thick: 0.03, g: 260, from: 1 });
    for (let f = 0; f < 8; f += 1) for (let r = (f % 2); r < 8; r += 2) out.push({ kind: 'slab', material: 'iron', channel: 1, pos: sqPos(b, [f, r], -0.005), size: [CELL * 0.96, CELL * 0.96, 0.02], g: 4, k: 0.3, grains: false, from: 1 });
  }
  out.push({ kind: 'spheres', material: 'stone', channel: 2, points: [sqPos('outer', HOST_SQ)], radius: 0.13, g: 50, from: 1 });
  for (const v of FUGUE) {
    out.push({ kind: 'spheres', material: 'gold', channel: 2, tint: FCOL[v.id], points: [knightAt(v, l)], radius: 0.12, g: 50, from: 1, float: 'a knight hopping its L over the upright board' });
    const tr = trail(v, l); if (tr.length > 1) out.push({ kind: 'tubes', material: 'thread', channel: 2, tint: FCOL[v.id], paths: [tr], straight: true, thick: 0.02, g: 120, grains: false, from: 1 });
  }
  // each upright board stands on two thin rods behind it
  out.push(...['inner', 'outer'].flatMap((b) => legs(`three-board${b}`, BOARD_SPEC(b), { back: true, from: 1 })));
  return out;
}
const PAIRS = pairings(['first', 'second', 'third', 'host']);
const threeLabels = (l, end) => [
  lab('aside', 'the Author shows the host his book; the other three are silent', [0, 2.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 4.0) }),
  ...LINES.map((r, k) => lab(`line${k}`, r.text, [RPOS(k)[0] * (k === 0 ? 1 : 0.92), RPOS(k)[1] + [0.55, -0.55, -1.0][k], 0.3], { tone: 'gold', size: 'xs', alpha: win(l, LINE_AT(k), 15.0) })),
  lab('square', `who is named\n${SQUARE.map((r) => `${r[0]}: doer ${r[1]}, knower ${r[2]}`).join('\n')}`, [0, 0.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.6, 15.0) }),
  lab('inner', 'inner: two subprograms', [BOARD.inner[0], 1.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 16.6, 31.2) }),
  lab('outer', 'outer: one against the host', [BOARD.outer[0], 1.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 16.6, 31.2) }),
  lab('pairs', `four players pair up ${PAIRS.length} ways;\neach has ${PAIRS.filter((m) => m.filter((g) => !g.includes('host')).length === 1).length === PAIRS.length ? 'one inner game and one against the host' : '?'}`, [0, -2.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.6, 25.0) }),
  lab('canon', `one theme of ${KNIGHT_THEME.length - 1} knight hops, entries at beats ${FUGUE.map((v) => v.entry).join(', ')}\nall ${FUGUE.length * (KNIGHT_THEME.length - 1)} hops legal`, [0, -2.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 25.4, 31.2) }),
];

// ---- scene 4: names set backwards, and two retitlings -------------------------------------------------------------
const NAME = 'MADSTOP'; const BX = (i) => -2.1 + i * 0.7; const NY = 1.45;
const slideAt = (l) => { const u = span(l, 3.2, 6.4); return u * u * (3 - 2 * u); };
// while the type is set backwards each sort takes its own depth, so no two pass through each other
const laneZ = (i, s) => (i - 3) * 0.34 * Math.min(1, 5 * Math.sin(Math.PI * s));
const SORTS_FLOAT = 'type sorts lifted and set backwards by hand';
const TY2 = { orig: 1.35, letters: 0.15, meaning: -1.35 }; const WX = (i) => -4.12 + i * 1.65;
function names(l) {
  const out = [];
  const s = slideAt(l);
  [...NAME].forEach((ch, i) => {
    const x = BX(i) + (BX(NAME.length - 1 - i) - BX(i)) * s; const y = NY + 0.45 * Math.sin(Math.PI * s) * (i % 2 ? 1 : -1);
    const z = laneZ(i, s);
    out.push({ kind: 'slab', material: 'iron', channel: 2, pos: [x, y, z], size: [0.6, 0.66, 0.3], g: 60, to: 1, float: SORTS_FLOAT });
    out.push({ kind: 'text', text: ch, pos: [x, y - 0.17, z + 0.28], height: 0.5, font: 'serif', material: 'gold', channel: 3, to: 1 });
  });
  const abbr = board([-2.2, -0.6, 0], ['Ba. Ch.'], { h: 0.42, mat: 'iron', ink: 'gold', to: 1 }); out.push(...abbr);
  out.push({ kind: 'text', text: 'Bach', pos: [1.6, -0.15, 0.1], height: 0.4, font: 'serif', material: 'chalk', channel: 3, to: 1, alpha: span(l, 9.6, 10.4) });
  out.push({ kind: 'text', text: 'Babbage, Charles', pos: [1.6, -1.05, 0.1], height: 0.4, font: 'serif', material: 'chalk', channel: 3, to: 1, alpha: span(l, 10.6, 11.4) });
  out.push({ kind: 'tubes', material: 'thread', channel: 2, paths: [[[-1.0, -0.5, 0.1], [0.5, -0.05, 0.1]], [[-1.0, -0.7, 0.1], [0.0, -0.95, 0.1]]], thick: 0.02, g: 80, to: 1, alpha: span(l, 9.6, 10.4), float: 'a diagram: threads from the abbreviation to its two readings' });
  const H = 0.27; const EM = H * 0.6;
  const word = (w, i, y, ink, first, alpha) => { const x0 = WX(i) - ([...w].length * EM) / 2;
    out.push({ kind: 'text', text: w[0], pos: [x0 + EM / 2, y, 0.1], height: H, font: 'mono', material: first, channel: 3, from: 1, alpha });
    out.push({ kind: 'text', text: w.slice(1), pos: [x0 + EM + ([...w].length - 1) * EM / 2, y, 0.1], height: H, font: 'mono', material: ink, channel: 3, from: 1, alpha }); };
  ORIGINAL.forEach((w, i) => word(w, i, TY2.orig, 'gold', 'gold', 1));
  TITLES.letters.forEach((w, i) => word(w, i, TY2.letters, 'chalk', 'gold', span(l, 19.4, 20.2)));
  TITLES.meaning.forEach((w, i) => word(w, i, TY2.meaning, 'chalk', 'rust', span(l, 24.0, 24.8)));
  out.push({ kind: 'tubes', material: 'thread', channel: 2, tint: '#ffd36b', paths: ORIGINAL.map((_, i) => [[WX(i) - 0.7, TY2.meaning + 0.32, -0.2], [WX(i) - 0.85, TY2.letters, -0.25], [WX(i) - 0.7, TY2.orig - 0.1, -0.2]]), thick: 0.012, g: 200, from: 1, alpha: span(l, 25.0, 26.0), float: 'a diagram: threads joining each word to its two retitlings' });
  // the board stands on two thin rods behind it
  out.push(...legs('names-board', abbr[0], { back: true, to: 1 }));
  return out;
}
const namesLabels = (l, end) => [
  lab('rev', `${NAME} set backwards: ${reversed(NAME)}`, [0, NY - 0.75, 0.3], { tone: 'gold', alpha: win(l, 6.6, 15.0) }),
  lab('abbr', `"Ba. Ch." contracts "Bach" (${contracts('Ba. Ch.', 'Bach')}) and abbreviates "Babbage, Charles" (${abbreviates('Ba. Ch.', ['Babbage', 'Charles'])})`, [0, -2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 15.0) }),
  lab('ini', `initials kept: ${titleInitials(TITLES.letters)} = ${titleInitials(ORIGINAL)}; the sense lost`, [0, TY2.letters - 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 28.6) }),
  lab('sense', `sense kept: ${SENSES.map((p) => p.s).join(', ')}; initials ${titleInitials(TITLES.meaning)}`, [0, TY2.meaning - 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 25.4, 28.6) }),
  lab('brk', 'a code on symbols and a mapping of senses: two kinds of isomorphism', [0, -2.7, 0.3], { tone: 'dim', alpha: end(27.0) }),
];

// ---- scene 6: one machine, two decks -------------------------------------------------------------------------------
const DULL_OUT = run(DULL, 24).digits; const PI_OUT = run(PI, 24).digits;
const MX = [0, 0.7, 0]; const DIGX = (i) => -4.3 + i * 0.37;
const feed = (l, a, b, n) => Math.max(0, Math.min(n, Math.floor(((l - a) / (b - a)) * n)));
function machine(l) {
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, pos: MX, size: [3.0, 1.9, 1.0], g: 400, k: 0.45 },
    ...[[-0.7, 0.9], [0.1, 1.05], [0.85, 0.85]].map(([x, y], i) => ({ kind: 'gear', material: 'brass', channel: 2, pos: [MX[0] + x, MX[1] + y - 0.5, 0.645], radius: 0.36 - i * 0.04, teeth: 10 + i * 2, angle: (i % 2 ? -1 : 1) * l * (l > 13 ? 1.6 : 0.8), g: 120 })),
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, -0.1], size: [9.4, 0.7, 0.08], g: 200, k: 0.3 },
  ];
  const deck = (cards, x0, a, b) => { const fed = feed(l, a, b, cards.length); const shown = Math.min(cards.length, 10);
    for (let c = 0; c < shown; c += 1) {
      const gone = c < fed * (shown / cards.length); const y = 0.1 + c * 0.13;
      out.push({ kind: 'slab', material: 'wax', channel: 2, grains: c < 4, pos: gone ? [MX[0] + Math.sign(x0) * 1.2, MX[1] + 0.95, 0] : [x0, y, 0.0], size: [1.4, 0.06, 0.8], g: 40, alpha: gone ? 0 : 1 });
    }
    // the punch marks lie on the top card and go with it
    const topGone = shown - 1 < fed * (shown / cards.length);
    out.push({ kind: 'spheres', material: 'stone', channel: 2, alpha: topGone ? 0 : 1, points: cards.slice(0, 8).flatMap((card, i) => [[x0 - 0.5 + i * 0.14, 0.1 + Math.min(9, shown - 1) * 0.13 + 0.05, 0.25 + (String(card[0]).length % 3) * 0.08]]), radius: 0.035, g: 40 });
  };
  deck(DULL, -3.4, 2.0, 9.0); deck(PI, 3.4, 13.0, 18.0);
  DULL_OUT.slice(0, 12).forEach((d, i) => out.push({ kind: 'text', text: String(d), pos: [DIGX(i), -2.1, 0.1], height: 0.36, font: 'mono', material: 'chalk', channel: 3, grains: false, alpha: span(l, 4.4 + i * 0.3, 4.8 + i * 0.3) * (1 - span(l, 12.0, 12.8)) }));
  PI_OUT.forEach((d, i) => out.push({ kind: 'text', text: i === 0 ? '3.' : String(d), pos: [DIGX(i), -2.1, 0.12], height: 0.36, font: 'mono', material: 'gold', channel: 3, grains: false, alpha: span(l, 16.6 + i * 0.4, 17.0 + i * 0.4) }));
  // the machine stands on two thin legs; each deck sits between two thin guide rods, as cards in a hopper
  out.push(...legs('machine-body', { pos: MX, size: [3.0, 1.9, 1.0] }));
  out.push(...[-3.4, 3.4].flatMap((x0, d) => [-1, 1].map((s, i) => rod(`machine-deck${d}-guide${'LR'[i]}`, [x0 + s * 0.72, 0.1 + 9 * 0.13 + 0.08, 0], { thick: 0.02 }))));
  return out;
}
const machineLabels = (l, end) => [
  lab('dull', `dull deck: ${DULL.length} cards → ${DULL_OUT.slice(0, 8).join(' ')} …`, [-3.2, -0.85, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 12.4) }),
  lab('pi', `clever deck: ${PI.length} cards → 24 digits in ${run(PI, 24).steps} steps`, [3.2, -0.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 26.2) }),
  lab('same', 'one machine, the same 8 kinds of card for both decks', [0, -1.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 12.6) }),
  lab('check', `digits printed = digits on the dialogue's screen: ${PI_OUT.join('') === PI_SHOWN ? 'all 24 agree' : 'they differ'}`, [0, -1.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 26.6, 31.2) }),
];

// ---- scene 3: the type tray --------------------------------------------------------------------------------------------
const SHOWN = [0, 2, 3];
const TY = (i) => 1.75 - i * 1.15;
const STAFF = (k) => -1.95 + k * 0.16; const NOTEY = (pc) => STAFF(0) + (pc <= 11 ? pc : pc) * 0.055;
const THEME_PCS = lettersToNotes('CEGAB', [1, 3]);
const KING5 = THEME.filter((n) => !n.rest).slice(0, 5).map((n) => n.midi % 12);
const TRAY = Object.freeze({ pos: [0, 0.55, -0.2], size: [9.8, 3.8, 0.2] });
const STAFF_FLOAT = 'a diagram: a staff and its notes drawn in front of the tray';
function tray(l) {
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, ...TRAY, g: 300, k: 0.4 },
  ];
  SHOWN.forEach((k, i) => {
    const a = ACROSTICS[k];
    out.push({ kind: 'text', text: a.s, pos: [-4.5, TY(i), -0.02], height: 0.26, font: 'serif', material: 'chalk', channel: 3, align: 'left' });
    out.push({ kind: 'text', text: [...wordInitials(a.s)].join(' '), pos: [-4.5, TY(i) - 0.45, 0.0], height: 0.34, font: 'mono', material: 'gold', channel: 3, align: 'left', alpha: span(l, [5.6, 10.8, 16.0][i], [6.4, 11.6, 16.8][i]) });
  });
  out.push(...[0, 1, 2, 3, 4].map((k) => ({ kind: 'bar', material: 'iron', channel: 2, a: [0.6, STAFF(k), 0.1], b: [4.6, STAFF(k), 0.1], thick: 0.012, g: 30, from: 0, float: STAFF_FLOAT })));
  const drop = span(l, 21.2, 22.4);
  out.push({ kind: 'spheres', material: 'gold', channel: 2, points: THEME_PCS.map((pc, i) => [1.0 + i * 0.5, NOTEY(pc) + (1 - drop) * 1.2, 0.15]), radius: 0.08, g: 120, alpha: span(l, 21.2, 21.6), float: STAFF_FLOAT });
  out.push({ kind: 'spheres', material: 'brass', channel: 2, points: lettersToNotes('BAB').map((pc, i) => [3.7 + i * 0.28, NOTEY(pc) + (1 - drop) * 1.2, 0.15]), radius: 0.06, g: 60, alpha: span(l, 21.6, 22.0), float: STAFF_FLOAT });
  // the tray stands on two thin rods behind it
  out.push(...legs('type-tray', TRAY, { back: true }));
  return out;
}
const NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const trayLabels = (l, end) => [
  lab('fwd', `initials: ${wordInitials(ACROSTICS[0].s)}`, [3.4, TY(0) - 0.45, 0.3], { tone: 'gold', alpha: win(l, 6.4, 15.6) }),
  lab('bwd', `${wordInitials(ACROSTICS[2].s)}: RICERCAR backwards`, [3.4, TY(1) - 0.45, 0.3], { tone: 'gold', alpha: win(l, 11.6, 20.6) }),
  lab('notes', `with two flats: ${THEME_PCS.map((p) => NN[p]).join(' ')} = the king's first five (${KING5.map((p) => NN[p]).join(' ')})`, [2.6, -1.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 33.4) }),
  lab('mord', 'B, A, B: a mordent', [3.9, -1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 33.4) }),
  lab('brk', 'in German names (B = B flat, H = B natural) the letters miss the theme; the pun is English', [0, -2.55, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 5: two tapestries on one warp -------------------------------------------------------------------------------
const WY = (i) => 1.75 - i * 0.5;
const LIT = (i) => 5.6 + i * 2.6;
function tapestry(l) {
  const out = [
    ...[-4.4, -0.4, 0.4, 4.4].map((x) => ({ kind: 'bar', material: 'root', channel: 1, a: [x, -2.2, 0], b: [x, 2.3, 0], thick: 0.06, g: 40 })),
    // the weft runs from post to post: each line is tied at the face of every post it meets
    { kind: 'tubes', material: 'thread', channel: 1, paths: EVENINGS.flatMap((_, i) => [[-4.4, -0.4], [-0.4, 0.4], [0.4, 4.4]].map(([a, b]) => [[a + 0.06, WY(i), 0.02], [b - 0.06, WY(i), 0.02]])), thick: 0.012, g: 300, tint: '#bfae8c' },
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
      camera: phoneKeys([at(0, [-3.4, 1.8, 6.0], [-3.2, 1.4, 0], 5.6), at(10, [0, 0.4, 10.6], [0, 0.2, 0]), at(24, [0.4, 1.4, 9.8], [0.2, 0.4, 0]), at(34, [0.2, 0.6, 10.6], [0, 0.2, 0])],
        [[0, [-3.0, 1.4, 0], 5.6], [10, [0, 0.3, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'three', dur: 32, title: 'Three voices: a round and a chess fugue', model: 'our model: our sentence, our knights',
      beats: [
        { at: 0.5, say: 'For a while three voices speak: the Author shows his book to the host.' },
        { at: 4.4, say: 'Three speakers pass one sentence round, turning its pronouns one place each time.' },
        { at: 8.4, say: 'He, I, you: every role names each speaker once, as in a round.' },
        { at: 12.2, say: 'The thinning is described inside the thinning: self-reference the reader must notice.' },
        { at: 16.0, say: 'The guest\'s chess program can play three opponents at once.' },
        { at: 20.0, say: 'Only the host will play, so two subprograms play each other.' },
        { at: 24.0, say: 'Every way to pair four players leaves one inner game, one outer.' },
        { at: 28.0, say: 'Three knights enter one theme of moves in turn: a three-part chess fugue.' },
      ],
      camera: phoneKeys([at(2.5, [0, 0.6, 10.4], [0, 0.2, 0], 7.6), at(14, [0, 0.4, 9.6], [0, 0.1, 0], 7.6), at(18, [0, 0.4, 10.6], [0, -0.1, 0], 9.6), at(32, [0.3, 0.8, 10.4], [0, -0.1, 0], 9.6)],
        [[0, [0, 0.15, 0], 6.6], [18, [0, -0.15, 0], 8.6]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 15.6, dur: 1.6, lift: 0.4, stagger: 0.3 }],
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
      camera: phoneKeys([at(2.5, [-1.6, 1.4, 7.6], [-1.4, 1.0, 0], 7), at(16, [0.4, 0.2, 10.2], [0.4, 0.2, 0]), at(22, [2.4, -0.6, 7.2], [2.6, -1.4, 0], 5.4), at(32, [0.4, 0.2, 11.0], [0.2, 0.0, 0])],
        [[0, [0, 0.5, 0], 10.2]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'names', dur: 30, title: 'Names backwards, titles twice', model: 'our retitlings',
      beats: [
        { at: 0.5, say: 'The host lives at Madstop. Set its type backwards and it reads Potsdam.' },
        { at: 4.8, say: 'A crab, who walks backwards, lives in a reversed palace.' },
        { at: 9.0, say: 'The guest is announced as old Ba. Ch.: Bach, or Babbage, Charles.' },
        { at: 13.0, say: 'His honours then run on in full, mocking a dedication\'s courtly excess.' },
        { at: 17.4, say: 'Two book titles in the dialogue translate this book\'s own. Ours, the same way:' },
        { at: 21.4, say: 'Granite, Ebony, Basalt keeps the initials, G E B, and loses the sense.' },
        { at: 25.4, say: 'Logician, Printmaker, Organist keeps the sense and changes every initial.' },
      ],
      camera: phoneKeys([at(2.5, [0, 1.0, 9.6], [0, 0.6, 0], 7.6), at(15, [0, 0.4, 9.8], [0, 0.0, 0], 8), at(18, [0, 0.4, 10.8], [0, 0.0, 0], 9.8), at(30, [0.2, 0.6, 10.8], [0, 0.0, 0], 9.8)],
        [[0, [0, 0.3, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.4 }, { at: 16.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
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
      camera: phoneKeys([at(2.5, [0, 0.6, 10.4], [0, 0.2, 0]), at(14, [-1.6, 0.6, 8.6], [-0.8, 0.3, 0], 8), at(26, [1.6, 0.4, 8.6], [1.0, -0.6, 0], 8), at(31, [0.2, 0.4, 10.4], [0, 0.0, 0])],
        [[0, [0, 0.2, 0], 9.6]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'machine', dur: 32, title: 'Smart or stupid: the same machine', model: 'our toy machine; the spigot is Gibbons\' (2006)',
      beats: [
        { at: 0.5, say: 'A smart-stupid: one small machine, smart or stupid by its instructions.' },
        { at: 4.5, say: 'A dull deck of four cards: it prints three, three, three, forever.' },
        { at: 8.5, say: 'Same gears, same kinds of card. Only the deck differs.' },
        { at: 12.5, say: 'A clever deck of forty cards: Gibbons\' spigot for the digits of pi.' },
        { at: 16.5, say: 'Out come the digits the guest\'s screen shows, every one correct.' },
        { at: 20.5, say: 'So intelligence lies in the instructions, not the hardware: Chapter XVIII.' },
        { at: 24.5, say: 'The guest credits the machine alone: he only saw what it could do.' },
        { at: 28.5, say: 'Few cared for such machines then; within a decade they were everywhere.' },
      ],
      camera: phoneKeys([at(2.5, [-1.2, 0.8, 9.0], [-1.0, 0.3, 0], 7.6), at(12, [0, 0.4, 10.4], [0, 0.0, 0], 9.6), at(16, [1.0, 0.6, 9.4], [0.6, -0.2, 0], 8.6), at(32, [0, 0.4, 10.6], [0, -0.2, 0], 9.8)],
        [[0, [0, 0.0, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
  ],
});

const SETS = {
  braid: set('braid', braid, braidLabels),
  three: set('three', three, threeLabels),
  type: set('type', tray, trayLabels),
  names: set('names', names, namesLabels),
  tapestry: set('tapestry', tapestry, tapLabels),
  machine: set('machine', machine, machineLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The printer and the weaver', anchors: Object.freeze([
  Object.freeze({ noun: 'movable type', shares: 'letters set one by one, so initials can be read down a column' }),
  Object.freeze({ noun: 'tapestry', shares: 'two pictures woven on one continuous warp' }),
  Object.freeze({ noun: 'chess pieces', shares: 'moves made by turns on a board, a line of play that can be imitated' }),
  Object.freeze({ noun: 'bead', shares: 'a small thing passed hand to hand round a circle' }),
  Object.freeze({ noun: 'punched card', shares: 'instructions as holes, fed to a machine that does what they say' }),
]) });
const STRETTO = part('a stretto of one word', 'loom', 'thread', 'braid', 'one word entering five voices before the last meaning settles', 'beads laid by five shuttles in quick overlap', 'canons.entries',
  'five meanings of one word are told one after another; a stretto sounds its entries together');
const CAST_MORE = [];
const CAST_BASE = Object.freeze([
  STRETTO,
  part('six voices entering one subject', 'braid', 'thread', 'braid', 'six speakers enter with one sentence whose key word means six things', 'six coloured threads each laying the same figure into one cloth', 'canons.entries',
    'the dialogue speaks one voice at a time; the cloth translates turns into threads side by side'),
  part('acrostics and the host\'s theme', 'movable type', 'iron', 'type', 'initials of our lines spell RICERCAR, RACRECIR and the king\'s first notes', 'type in an iron tray whose first letters read down', 'canons.acrostics',
    'type is set letter first; the dialogue is written to be read for sense, and its acrostics are found, not felt'),
  part('two evenings, one structure', 'tapestry', 'brass', 'tapestry', 'each part of the evening at Madstop mapped to one at Potsdam, 1747', 'two tapestries on one warp, threads lit in pairs', 'canons.evenings',
    'one thread has no partner: the retelling adds as well as maps'),
]);
const HOPS = FUGUE.flatMap((v) => v.squares.slice(1).map((q, i) => ({ v: v.id, a: v.squares[i], b: q })));
const NAME_CASES = [
  ...[...NAME].map((ch, i) => () => reversed(NAME)[NAME.length - 1 - i] === ch && reversed(NAME).toLowerCase() === 'potsdam'),
  () => contracts('Ba. Ch.', 'Bach'), () => abbreviates('Ba. Ch.', ['Babbage', 'Charles']),
  ...ORIGINAL.map((w, i) => () => titleInitials([TITLES.letters[i]]) === titleInitials([w]) && titleInitials([TITLES.meaning[i]]) !== titleInitials([w])),
  ...SENSES.map((p, i) => () => p.w === ORIGINAL[i] && p.s.toLowerCase().endsWith(TITLES.meaning[i].toLowerCase())),
];
CAST_MORE.push(
  part('a three-part chess fugue', 'chess pieces', 'gold', 'three', 'two subprograms play each other while the third plays the host, all on one theme', 'three knights entering one line of hops in turn on two boards', 'ricercar.chess',
    'our knights trace a theme; the dialogue\'s program plays real games, and their moves are not given'),
  part('a round of pronouns', 'bead', 'brass', 'three', 'one sentence passed among three speakers, its pronouns turned one place each time', 'a gold bead passed round a brass ring past three stones', 'ricercar.round',
    'a bead is the same at every stone; the sentence changes its pronouns as it travels'),
  part('names set backwards and retitled', 'movable type', 'iron', 'names', 'Madstop reversed is Potsdam; a title kept by letters or by sense', 'iron type blocks sliding into reversed order; rows of type linked by threads', 'ricercar.names',
    'type has no sense to keep; the meaning-keeping row depends on our table of senses'),
  part('one machine, two decks', 'punched card', 'wax', 'machine', 'a smart-stupid is smart or stupid by its instructions', 'one machine fed a dull deck and a clever deck of cards', 'ricercar.machine',
    'real cards are holes in paper; ours are a list of steps the machine reads'),
);
export const CAST = Object.freeze([...CAST_BASE, ...CAST_MORE]);
export const PROOFS = Object.freeze({
  'ricercar.chess': P(`every one of the ${HOPS.length} hops of the three voices is a legal knight move on the board, the voices enter in turn, and each of the 3 ways to pair four players has one inner game and one against the host`,
    () => { const r = every(HOPS, (h) => (knightLegal(h.a, h.b) && [h.a, h.b].every((s) => s[0] >= 0 && s[0] < 8 && s[1] >= 0 && s[1] < 8)) || 'not a knight hop'); const ps = pairings(['first', 'second', 'third', 'host']);
      const ok = ps.length === 3 && ps.every((m) => m.filter((g) => !g.includes('host')).length === 1) && FUGUE.every((v, i) => i === 0 || v.entry > FUGUE[i - 1].entry); return r.ok && ok ? r : { ...r, ok: false, fault: r.fault ?? 'pairings or entries' }; }),
  'ricercar.round': P('in the 3 lines of the round, each line is our sentence with its pronouns turned one place, and every column of the 3 by 3 table of who is named holds each speaker once',
    () => { const cells = SQUARE.flatMap((row, k) => row.map((who, c) => ({ k, c, who }))); return every(cells, ({ k, c }) => (LINES[k].text === ROUND.frame(PRONOUNS[k], PRONOUNS[(k + 1) % 3]) && new Set(SQUARE.map((r) => r[c])).size === 3 && new Set(SQUARE[k].slice(1)).size === 2) || 'not a round'); },
    { cases: 9, domain: 'the 3 lines by 3 roles of the round' }),
  'ricercar.names': P(`${NAME_CASES.length} checks: MADSTOP reversed letter by letter is POTSDAM; Ba. Ch. fits Bach and Babbage, Charles; each word of the letter-keeping title shares its initial with the original word and the sense-keeping word does not; each sense is paired with its word`,
    () => { const r = every(NAME_CASES.map((f, i) => ({ i, f })), (c) => c.f() || `check ${c.i}`); return r; }),
  'ricercar.machine': P('the same machine prints the first 24 digits of pi from the clever deck, equal to the dialogue\'s screen, and only threes from the dull deck',
    () => { const r = every([...PI_SHOWN].map((d, i) => ({ i, d })), ({ i, d }) => (PI_OUT[i] === Number(d) && DULL_OUT[i] === 3) || `digit ${i}`); return r; }),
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
