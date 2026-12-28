/**
 * Episode 11, deep dive 3: "The blue catalogue and the diagonal" (plan s4.dv19; answers in docs/rebuild/geb-study/phase3/
 * ch13.md, "The pool of Blue Programs" to "Cantor's original diagonal"). It branches from the loom.
 *   sieves    the pool of all BlooP programs falls through three brass sieves (call-less, functions, one input) into a pan.
 *   library   a shelf of volumes by length: the early ones empty, Volume 56 holding the first Blue Program (54 characters by
 *             our count with single blanks; the book says 56); then a model catalogue over three letters, where 2n has
 *             two indices.
 *   bluediag  a loom of the model's first six rows; its diagonal plus one is a new row; supposed to be row 3, it tears at
 *             place 3. The book's illustrative values 25 and 125,000,000,001 are computed.
 *   steps     candles one per N, each a known height, each rising one past the collar of its own index.
 *   reals     a wall of chalk digit tiles (pi, 1/3, e, sqrt 2, 1/2); a brass walker crosses the diagonal; d = .02719...
 *   goldbox   the gold box of great mathematicians: Dboups, one letter back, Cantor; which belief gives way.
 *   again     the new row laid into the wall; the walker crosses again; one integer read as row and as place.
 * Built with the shared kit (js/cinema/dive-kit.js); every value comes from js/core/geb/bluecat-cinema.js.
 */
import { makeDive, P, part, indexOf, fail, textWidth } from '../dive-kit.js';
import {
  FIRST_BLUE, blueLength, ALPHABET56, miniProgram, miniIndex, runMini, miniDiag, volumeSize, miniCatalogue, firstSame,
  fracDigits, CANTOR_ROWS, diagonal, bookRule, safeRule, newRow, inRows, GREATS, diagonalLetters, shiftBack, sampleTable, insertRounds,
} from '../../core/geb/bluecat-cinema.js';
import { set, plate, tile, words, floor, cloud, trail, flame, every, at, lab, win, ease, lerp3 } from './ep11-parts.js';
import { pieceRod, pieceUnder, bounds, stood, floated, phonedPlay, FLOOR } from './ep11-stand.js';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const lin = (p) => { const b = runMini(p, 0).out; const a = runMini(p, 1).out - b; return a === 0 ? `${b}` : `${a === 1 ? '' : a}n${b ? `+${b}` : ''}`; };
const ROWS6 = Array.from({ length: 6 }, (_, k) => miniProgram(k));
const TABLE6 = ROWS6.map((p) => Array.from({ length: 6 }, (_, n) => runMini(p, n).out));
const NEW6 = Array.from({ length: 6 }, (_, k) => miniDiag(k));
const DIAG8 = Array.from({ length: 8 }, (_, k) => miniDiag(k));
const COLLAR8 = Array.from({ length: 8 }, (_, k) => runMini(miniProgram(k), k).out);
const BOOK12 = 1 + 2 * 12; const BOOK5000 = 1n + 5000n ** 3n;
const DIGITS = CANTOR_ROWS.map((n) => fracDigits(n, 7));
const D = newRow(DIGITS); // 0 2 7 1 9
const ROUNDS = insertRounds(DIGITS, 30, 4);
const NAMES_DIAG = diagonalLetters(GREATS); const CANTOR = shiftBack(NAMES_DIAG);
const fmt = (b) => b.toLocaleString('en');

// ---- scene 1: three sieves --------------------------------------------------------------------------------------------
const SIEVE_Y = [2.35, 1.2, 0.05];
const SIEVE_NAMES = ['1  calls nothing', '2  returns a number', '3  takes one input'];
const sieve = (y, i) => [
  { kind: 'grid', material: 'brass', channel: 2, pos: [0, y, 0], rot: [-Math.PI / 2 + 0.85, 0, 0], z: 0, xs: Array.from({ length: 11 }, (_, k) => -1.25 + k * 0.25), ys: Array.from({ length: 5 }, (_, k) => -0.5 + k * 0.25), thick: 0.035, g: 300 },
  { kind: 'bar', material: 'brass', channel: 2, a: [-1.3, y - 0.33, 0.38], b: [1.3, y - 0.33, 0.38], thick: 0.06, g: 60 },
  ...plate([0, y - 0.62, 0.55], [SIEVE_NAMES[i]], { h: 0.2, pad: 0.3, g: 120 }),
];
function sieves(l) {
  return [
    floor(5.2, 2.6),
    ...SIEVE_Y.flatMap(sieve),
    cloud('sand', [0, 3.05, 0], [2.6, 0.4, 1.0], { g: 1400, to: 1, k: 0.9 }),
    cloud('sand', [0, 1.7, 0], [2.2, 0.3, 0.8], { g: 1000, from: 1, to: 2, seed: 3, k: 0.9 }),
    cloud('ash', [-1.75, 1.3, 0.2], [0.3, 1.4, 0.3], { g: 300, from: 1, k: 0.5 }),
    cloud('sand', [0, 0.55, 0], [2.0, 0.25, 0.7], { g: 700, from: 2, to: 3, seed: 5, k: 0.9 }),
    cloud('ash', [1.75, 0.2, 0.2], [0.3, 1.2, 0.3], { g: 260, from: 2, seed: 9, k: 0.5 }),
    { kind: 'bowl', material: 'brass', channel: 2, pos: [0, -0.85, 0], radius: 1.1, depth: 0.3, g: 200, from: 3 },
    cloud('sand', [0, -0.92, 0], [1.4, 0.12, 0.8], { g: 600, from: 3, seed: 2, k: 1.0 }),
    words('every BlooP program', [0, 3.5, 0.3], { h: 0.24, ink: 'chalk', to: 1 }),
  ];
}

// ---- scene 2: the library of volumes ------------------------------------------------------------------------------------
const SPINES = [['1', 0.16], ['2', 0.16], ['3', 0.16], ['…', 0.16], ['54', 0.16], ['55', 0.16], ['56', 0.26], ['57', 0.5], ['58', 0.85]];
const SHELF_Y = -1.0;
function shelf(l) {
  let x = -2.25; const out = [{ kind: 'slab', material: 'stone', channel: 1, pos: [0, SHELF_Y - 0.1, 0], size: [5.0, 0.2, 1.2], g: 160 }];
  SPINES.forEach(([name, th], i) => {
    const cx = x + th / 2; x += th + 0.12;
    const pull = name === '56' ? ease((l - 9) / 2) * 0.5 : 0;
    if (name !== '…') out.push({ kind: 'slab', material: 'iron', channel: 1, pos: [cx, SHELF_Y + 0.55, pull], size: [th, 1.1, 0.95], g: 50 + Math.round(th * 120) });
    out.push(words(name, [cx, SHELF_Y - 0.36, 0.75], { h: name.length > 1 ? 0.17 : 0.2, font: 'mono', ink: name === '56' ? 'gold' : 'chalk' }));
  });
  return out;
}
const MINI7 = Array.from({ length: 7 }, (_, k) => `#${k}  ${miniProgram(k).padEnd(3)} ${lin(miniProgram(k))}`);
function library(l) {
  return [
    ...shelf(l),
    ...plate([0, 1.3, 0.3], FIRST_BLUE, { h: 0.19, mat: 'stone', ink: 'chalk', pad: 0.35, from: 1, to: 2 }),
    ...plate([0, 1.42, 0.3], MINI7, { h: 0.2, gap: 1.35, pad: 0.4, inks: MINI7.map((t, i) => (i === 3 || i === 5 ? 'gold' : 'chalk')), from: 2 }),
  ];
}

// ---- scene 3: the loom ----------------------------------------------------------------------------------------------------
const CELL = 0.52; const COL0 = -1.05; const ROW0 = 2.0;
const cx = (n) => COL0 + n * CELL; const ry = (k) => ROW0 - k * CELL;
function loom(l) {
  const up = ease((l - 20.5) / 2.2); const newY = ry(6.6) + (ry(4) - ry(6.6)) * up;
  const out = [
    { kind: 'tubes', material: 'thread', channel: 2, paths: Array.from({ length: 6 }, (_, k) => [[-2.3, ry(k), -0.12], [2.3, ry(k), -0.12]]), thick: 0.025, g: 300 }, // each row's tiles hang on its thread
    { kind: 'bar', material: 'brass', channel: 2, a: [-2.35, ROW0 + 0.45, -0.2], b: [-2.35, ry(7.3), -0.2], thick: 0.06, g: 70 },
    { kind: 'bar', material: 'brass', channel: 2, a: [2.35, ROW0 + 0.45, -0.2], b: [2.35, ry(7.3), -0.2], thick: 0.06, g: 70 },
    { kind: 'tubes', material: 'thread', channel: 2, paths: [[[cx(0) - 0.3, ry(0) + 0.3, -0.12], [cx(5) + 0.3, ry(5) - 0.3, -0.12]]], thick: 0.05, g: 160, from: 1 },
  ];
  for (let n = 0; n < 6; n += 1) out.push(words(String(n), [cx(n), ROW0 + 0.48, 0.1], { h: 0.2, font: 'mono', ink: 'chalk' }));
  TABLE6.forEach((row, k) => {
    const dim = k >= 4 ? 1 - 0.97 * up : 1;
    out.push(words(`#${k}`, [cx(0) - 0.62, ry(k), 0.1], { h: 0.2, font: 'mono', ink: 'chalk', alpha: dim }));
    row.forEach((v, n) => {
      const isD = n === k;
      out.push(...tile([cx(n), ry(k), 0], String(v), { size: 0.46, ink: 'chalk', to: isD ? 1 : undefined, alpha: dim, g: 24 }));
      if (isD) out.push(...tile([cx(n), ry(k), 0], String(v), { size: 0.46, mat: 'brass', ink: 'gold', from: 1, alpha: dim, g: 24 }));
    });
  });
  out.push(words('new', [cx(0) - 0.62, newY, 0.3], { h: 0.2, ink: 'gold', from: 2 }));
  NEW6.forEach((v, n) => out.push(...tile([cx(n), newY, 0.12], String(v), { size: 0.46, mat: 'iron', ink: 'gold', from: 2, g: 24 }).map((p) => floated(p, 'the new row, the diagonal plus one, shown under the loom and raised into it: a row of the argument, not hung on a thread'))));
  out.push(words('≠', [cx(3), (ry(3) + ry(4)) / 2, 0.45], { h: 0.32, ink: 'chalk', from: 3 }));
  return out;
}

// ---- scene 4: candles and collars -------------------------------------------------------------------------------------------
const CAND_X = (k) => -1.75 + k * 0.5; const BASE = -1.3; const UNIT = 0.26;
function candles(l) {
  const out = [floor(5, 2.4, -1.45)];
  DIAG8.forEach((v, k) => {
    const top = BASE + 0.2 + v * UNIT;
    out.push({ id: `steps-candle${k}-wax`, kind: 'bar', material: 'wax', channel: 1, a: [CAND_X(k), BASE, 0], b: [CAND_X(k), top, 0], thick: 0.11, g: 60 });
    out.push(flame([CAND_X(k), top + 0.02, 0], { g: 110, h: 0.32, w: 0.07, from: 1 }));
    out.push({ id: `steps-candle${k}-collar`, kind: 'disc', material: 'brass', channel: 2, pos: [CAND_X(k), BASE + 0.2 + COLLAR8[k] * UNIT, 0], rot: [Math.PI / 2, 0, 0], radius: 0.2, thick: 0.05, g: 60, from: 2 });
    out.push(words(String(v), [CAND_X(k), top + 0.55, 0], { h: 0.22, font: 'mono', ink: 'gold' }));
    out.push(words(String(k), [CAND_X(k), BASE + 0.1, 0.95], { h: 0.2, font: 'mono', ink: 'chalk' }));
  });
  return out;
}

// ---- scene 5: Cantor's wall ------------------------------------------------------------------------------------------------
const T = 0.46; const WX = (j) => -1.0 + j * (T + 0.05); const WY = (i) => 2.1 - i * (T + 0.06);
const ROW_NAMES = ['π − 3', '1/3', 'e − 2', '√2 − 1', '1/2'];
function wall(l, rows, { names = ROW_NAMES, diagFrom = 1, newFrom = 2, walkA = 9.5, walkB = 15, newAt = rows.length, newName = 'd', extra = [] } = {}) {
  const out = [];
  rows.forEach((row, i) => {
    out.push(words(names[i] ?? '', [WX(0) - 0.55, WY(i), 0.1], { h: 0.19, ink: 'chalk', align: 'right' }));
    out.push(words('.', [WX(0) - 0.33, WY(i) - 0.04, 0.1], { h: 0.3, font: 'mono', ink: 'chalk' }));
    row.slice(0, 7).forEach((d, j) => {
      const isD = i === j;
      out.push(...tile([WX(j), WY(i), 0], String(d), { size: T, to: isD ? diagFrom : undefined, g: 22 }));
      if (isD) out.push(...tile([WX(j), WY(i), 0], String(d), { size: T, ink: 'gold', from: diagFrom, g: 22 }));
    });
  });
  const u = Math.min(rows.length - 1, Math.max(0, (l - walkA) / (walkB - walkA) * (rows.length - 1)));
  const k = Math.floor(u); const f = u - k; const p = lerp3([WX(k), WY(k), 0.5], [WX(Math.min(k + 1, rows.length - 1)), WY(Math.min(k + 1, rows.length - 1)), 0.5], f);
  const off = ease((l - walkB - 0.3) / 1.2) * 0.62;
  // the walker rests at the lower right corner of the digit it reads (+0.25, −0.26), pointing at it without hiding it
  out.push({ kind: 'spheres', material: 'brass', channel: 2, points: [[p[0] + off + 0.25, p[1] - 0.26 + 0.12 * Math.abs(Math.sin(f * Math.PI)), p[2]]], radius: 0.13, g: 60, from: diagFrom,
    float: 'the walker: a brass pointer hopping in front of the digit being read', covers: 'the pointer crosses a digit only mid-hop, between the digits it reads' });
  const dy = WY(newAt) - 0.18;
  out.push(words(newName, [WX(0) - 0.55, dy, 0.1], { h: 0.24, ink: 'gold', align: 'right', from: newFrom }));
  out.push(words('.', [WX(0) - 0.33, dy - 0.04, 0.1], { h: 0.3, font: 'mono', ink: 'gold', from: newFrom }));
  newRow(rows).slice(0, 7).forEach((d, j) => { if (j < rows.length) out.push(...tile([WX(j), dy, 0.1], String(d), { size: T, mat: 'brass', ink: 'gold', from: newFrom, g: 22 })); });
  return [...out, ...extra];
}
const reals = (l) => wall(l, DIGITS);

// ---- scene 6: the gold box -------------------------------------------------------------------------------------------------
const NX = -1.5;
function goldbox(l) {
  const out = [
    { kind: 'slab', material: 'gold', channel: 1, pos: [0, 0.75, -0.2], size: [3.9, 3.1, 0.3], g: 300 },
    { kind: 'slab', material: 'iron', channel: 1, pos: [0, 0.75, 0.0], size: [3.5, 2.7, 0.1], g: 200 },
  ];
  GREATS.forEach((name, i) => {
    const y = 1.75 - i * 0.4; const at0 = [...name].findIndex((_, j) => name.slice(0, j + 1).replace(/\s/g, '').length === i + 1);
    out.push(words(name.slice(0, at0) + ' ' + name.slice(at0 + 1), [NX, y, 0.19], { h: 0.26, font: 'mono', ink: 'gold', align: 'left' }));
    out.push(words(' '.repeat(at0) + name[at0], [NX, y, 0.21], { h: 0.26, font: 'mono', ink: 'chalk', align: 'left', to: 1 }));
    out.push(words(' '.repeat(at0) + name[at0], [NX, y, 0.21], { h: 0.26, font: 'mono', ink: 'chalk', align: 'left', from: 1 }));
  });
  [...NAMES_DIAG].forEach((c, j) => out.push(...tile([-1.4 + j * 0.56, -1.2, 0.2], c, { size: 0.5, from: 1, to: 2, g: 26 })));
  [...CANTOR].forEach((c, j) => out.push(...tile([-1.4 + j * 0.56, -1.2, 0.2], c, { size: 0.5, mat: 'stone', ink: 'gold', from: 2, g: 26 })));
  return out;
}

// ---- scene 7: again ----------------------------------------------------------------------------------------------------------
const R1 = ROUNDS[1].table.slice(0, 6); // the table after d was laid in at ROUNDS[0].at
function again(l) {
  const names = R1.map((r, i) => (i === ROUNDS[0].at ? 'd' : `r${i < ROUNDS[0].at ? i + 1 : i}`));
  return wall(l, R1, { names, diagFrom: 1, newFrom: 3, walkA: 13, walkB: 16.2, newName: 'd′', extra: [
    words('3', [WX(2), WY(0) + 0.5, 0.1], { h: 0.24, font: 'mono', ink: 'gold', from: 1, to: 3 }),
    words('3', [WX(0) - 1.05, WY(2), 0.1], { h: 0.24, font: 'mono', ink: 'gold', from: 1, to: 3 }),
  ] });
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  sieves: [[0, [0.03, 1.68, -0.09], 5], [5.4, [0.04, 0.22, 0.05], 5]],
  library: [[0, [-0.03, 0.39, 0.01], 5.59], [5.6, [0.04, -0.82, 0.04], 5.51], [15.2, [0.02, -0.07, 0.01], 5.4]],
  bluediag: [[0, [0.02, 1.35, -0.06], 5.4], [5.4, [0.03, 0.4, 0], 5.4]],
  steps: [[0, [0.05, 1.14, -0.03], 5], [5.4, [0.05, 0.2, 0], 5]],
  reals: [[0, [0.21, 1.62, -0.03], 5.2], [5.4, [0.19, 0.33, 0.05], 5.18]],
  goldbox: [[0, [-0.02, 1.25, -0.05], 5], [5.4, [0.03, 0.19, -0.01], 5]],
  again: [[0, [0.08, 1.25, -0.01], 5.2], [6.3, [0.12, 0.4, 0.04], 5.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d3',
  title: 'The blue catalogue and the diagonal',
  scenes: [
    {
      id: 'sieves', dur: 26, title: 'Three sieves',
      beats: [
        { at: 0.4, say: 'Start with every BlooP program that can be written: an endless pool.' },
        { at: 4.6, say: 'First sieve: keep the call-less programs, complete in themselves.' },
        { at: 8.8, say: 'Second: keep functions, which return numbers; tests fall out.' },
        { at: 13.0, say: 'Third: keep functions of exactly one input.' },
        { at: 16.6, say: 'The last procedure in a chain decides; the others are helpers.' },
        { at: 20.8, say: 'Left: the Blue Programs, endless, holding every one-input primitive recursive function.', concept: 'Blue Programs' },
      ],
      camera: [at(1, [0, 1.9, 9.6], [0, 1.0, 0], 5.0), at(26, [0.3, 1.5, 9.6], [0, 0.85, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 4.8, dur: 1.6, lift: 0.2 }, { at: 9.0, dur: 1.6, lift: 0.2 }, { at: 13.2, dur: 1.8, lift: 0.2 }],
    },
    {
      id: 'library', dur: 32, title: 'Volumes by length',
      beats: [
        { at: 0.4, say: 'Number them: shortest first, ties broken alphabetically over 56 characters, blank last.' },
        { at: 4.8, say: 'Volume k holds every program k characters long.' },
        { at: 8.6, say: 'Early volumes are empty; the first Blue Program returns 0 for every input.' },
        { at: 13.0, say: 'The book puts it in Volume 56; single blanks give 54.' },
        { at: 17.4, say: 'Each volume is finite, so every program gets one definite index.' },
        { at: 21.6, say: 'No one could print the catalogue; it only has to be defined.' },
        { at: 25.6, say: 'In our three-letter model, 2n appears at #3 and again at #5.' },
        { at: 29.4, say: 'So one function has many indices.' },
      ],
      camera: [at(1, [0.2, 0.0, 8.2], [0, -0.3, 0], 5.6), at(14, [0, 0.25, 8.4], [0, 0.25, 0], 5.4), at(32, [-0.2, 0.4, 8.6], [0, 0.4, 0], 5.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 12.6, dur: 1.6, lift: 0.3 }, { at: 25.2, dur: 1.6, lift: 0.3 }],
    },
    {
      id: 'bluediag', dur: 32, title: 'Bluediag',
      beats: [
        { at: 0.4, say: 'A loom: row k lists Blue Program k on inputs 0, 1, 2…' },
        { at: 4.6, say: 'Bluediag[N]: take program N, feed it N, add one.' },
        { at: 8.8, say: 'One number used twice: once as a name, once as an input.' },
        { at: 13.0, say: 'If #12 doubled, Bluediag[12] = 25; if #5000 cubed, 125,000,000,001.' },
        { at: 17.2, say: 'Each value is calculable: find program N, run it, it halts, add one.' },
        { at: 21.4, say: 'Suppose Bluediag were some Blue Program X; here, try X = 3.' },
        { at: 25.4, say: 'At N = X it must equal its own value plus one.' },
        { at: 28.8, say: 'Impossible. The supposition goes; the catalogue was built, not assumed.' },
      ],
      camera: [at(1, [0, 1.12, 8.75], [0, 0.62, 0], 5.4), at(20, [0.2, 0.92, 8.55], [0, 0.42, 0], 5.4), at(32, [0, 0.82, 8.55], [0, 0.32, 0], 5.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 4.8, dur: 1.4, lift: 0.2 }, { at: 9.0, dur: 1.6, lift: 0.3 }, { at: 25.6, dur: 1.0, lift: 0.2 }],
    },
    {
      id: 'steps', dur: 25, title: 'No single mould',
      beats: [
        { at: 0.4, say: 'For each N the work is predictable: program N\'s ceilings are known.' },
        { at: 4.6, say: 'Each candle\'s height can be read before it is lit.' },
        { at: 8.6, say: 'But no one recipe bounds them all: it would be a BlooP Bluediag.' },
        { at: 12.8, say: 'Collar k is mould k at its own index; candle k rises one past.' },
        { at: 17.0, say: 'An infinite conspiracy: each fact checkable, no single bound behind them.' },
        { at: 21.2, say: 'So not every function runs in steps predictable in advance.' },
      ],
      camera: [at(1, [0, 0.65, 8.2], [0, 0.25, 0], 5.0), at(25, [0.3, 0.75, 7.8], [0, 0.35, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 4.8, dur: 1.2, lift: 0.2 }, { at: 12.6, dur: 1.4, lift: 0.2 }],
    },
    {
      id: 'reals', dur: 32, title: 'Cantor\'s wall',
      beats: [
        { at: 0.4, say: 'Cantor: suppose a list r(1), r(2), … held every real from 0 to 1.' },
        { at: 4.6, say: 'Its first rows: decimals of π, 1/3, e, √2 and one half.' },
        { at: 8.8, say: 'Walk the diagonal: digit 1 of row 1, digit 2 of row 2…' },
        { at: 12.8, say: 'It reads 1, 3, 8, 2, 0. Subtract one, 0 becoming 9.' },
        { at: 16.8, say: 'd = .02719… differs from row n at place n: in no row.' },
        { at: 21.0, say: 'No endless list holds them: two sizes of infinity, list and line.' },
        { at: 25.2, say: 'Care: .0999… equals .1000…; digits avoiding 0 and 9 keep d unique.' },
      ],
      camera: [at(1, [0, 1.3, 8.2], [0.2, 0.9, 0], 5.2), at(32, [0.2, 1.1, 7.8], [0.2, 0.8, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 1.0, lift: 0.2 }, { at: 16.6, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'goldbox', dur: 26, title: 'The gold box',
      beats: [
        { at: 0.4, say: 'Which belief gives way? In Cantor\'s proof, the list: integers are too few.' },
        { at: 4.6, say: 'With Bluediag the list surely exists, so its BlooP program must go.' },
        { at: 8.8, say: 'A gold box lists great mathematicians. Its diagonal spells Dboups.' },
        { at: 13.0, say: 'Step each letter back: Cantor, a name differing from every entry.' },
        { at: 17.2, say: 'Trust the list: Cantor is not great. Trust Cantor: the list is incomplete.' },
        { at: 21.6, say: 'Holding both unshakably brings woe: they cannot both stand.' },
      ],
      camera: [at(1, [0, 0.9, 7.8], [0, 0.6, 0], 5.0), at(26, [0, 0.7, 7.6], [0, 0.4, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 1.4, lift: 0.3 }, { at: 12.8, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'again', dur: 26, title: 'Again, and again',
      beats: [
        { at: 0.4, say: 'Lay d into the list at any row. The table is longer now.' },
        { at: 4.6, say: 'The essence: one integer used two ways, as row and as place.' },
        { at: 8.8, say: 'In Bluediag, N names the program, then is fed to it.' },
        { at: 13.0, say: 'Walk the new diagonal: a new missing number appears.' },
        { at: 17.2, say: 'We repeated it 30 times: each repair made its own counterexample.' },
        { at: 21.4, say: 'Like a record for each new phonograph. Gödel\'s proof is this trick too.' },
      ],
      camera: [at(1, [0, 1.1, 8.4], [0.1, 0.6, 0], 5.2), at(26, [0.2, 0.9, 8.2], [0.1, 0.5, 0], 5.2)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 4.4, dur: 1.0, lift: 0.1 }, { at: 12.8, dur: 1.0, lift: 0.2 }, { at: 16.6, dur: 1.4, lift: 0.3 }],
    },
  ],
}, PHONE));

// ---- what holds it all up (ep11-stand.js): thin iron rods on the channel and timing of what they hold ---------------------------
const kindOf = (ps, kind) => ps.filter((p) => p.kind === kind);
const sieveStand = (ps) => { const pan = kindOf(ps, 'bowl')[0];
  return [...ps, ...[-1, 1].map((s, i) => pieceRod(`sieves-stand-leg${'LR'[i]}`, [s * 1.29, SIEVE_Y[0] + 0.05, 0], { channel: 2 })), ...pieceUnder('sieves-pan', pan, { spread: 0.12 })]; };
const libraryStand = (ps) => { const slabs = kindOf(ps, 'slab'); const shelfP = slabs[0]; const plates = slabs.filter((p) => p.pos[1] > 0.3);
  const BOOK_TOP = SHELF_Y + 1.1 + 0.012; // the plates are propped on the tops of two volumes (x -0.77 and 0.85)
  return [...ps, ...pieceUnder('library-shelf', shelfP, { spread: 0.44 }),
    ...plates.flatMap((p, i) => { const b = bounds(p); return [-0.77, 0.85].map((x, k) => pieceRod(`library-plate${i}-leg${k}`, [x, b.lo[1] + 0.25, b.lo[2] - 0.026], p, { floorY: BOOK_TOP })); })]; };
const loomStand = (ps) => [...ps, ...kindOf(ps, 'bar').filter((p) => p.material === 'brass' && Math.abs(p.a[0]) > 2).map((p, i) => pieceRod(`bluediag-post${i}-foot`, [p.a[0], p.b[1] + 0.01, p.a[2]], p, { thick: 0.03 }))];
const candleStand = (ps) => [...pieceUnder('steps-floor', ps[0], { spread: 0.44 }), ...ps]; // the floor's two legs, then the floor and what stands on it
/** Two rods behind the wall's first and last columns; two more behind the new row, which hangs below the others. */
const wallStand = (name) => (ps) => { const tiles = kindOf(ps, 'slab'); const top = tiles.reduce((m, p) => Math.max(m, p.pos[1]), -9);
  const back = tiles.filter((p) => p.pos[2] > 0.05); const bot = back.reduce((m, p) => Math.min(m, p.pos[1]), 9);
  return [...ps, ...[WX(0), WX(6)].map((x, k) => pieceRod(`${name}-wall-leg${k}`, [x, top + 0.1, -0.07 - 0.026], { channel: 1 })),
    ...[back[0], back.at(-1)].map((p, k) => pieceRod(`${name}-newrow-leg${k}`, [p.pos[0], bot, p.pos[2] - 0.07 - 0.026], p))]; };
const boxStand = (ps) => { const [lid] = kindOf(ps, 'slab'); const xs = [-1.4, -1.4 + 5 * 0.56];
  return [...ps, ...pieceUnder('goldbox-lid', lid, { back: true, spread: 0.4 }), ...xs.map((x, k) => pieceRod(`goldbox-tiles-leg${k}`, [x, -1.2 - 0.25 + 0.004, 0.2], { channel: 1, from: 1 }))]; };

const BARE = {
  sieves: set('sieves', sieves, (l, end) => [
    lab('inf', 'Blue Programs, still infinite: for every k, one returning k', [0, 3.45, 0.4], { tone: 'gold', alpha: win(l, 21.2, 22, 25, 26) }),
  ]),
  library: set('library', library, (l, end) => [
    lab('vol', `Volume k: at most 56^k strings · in the model, ${volumeSize(1)}, ${volumeSize(2)}, ${volumeSize(3)}…`, [0, 2.7, 0.4], { alpha: win(l, 17.6, 18.4, 25, 25.6) }),
    lab('len', `${blueLength()} characters with single blanks; the book counts 56`, [0, 2.7, 0.4], { tone: 'gold', alpha: win(l, 13.4, 14.2, 17.2, 17.8) }),
    lab('ill', 'the book\'s #12 = 2N and #5000 = N³ are illustrative', [0, 2.7, 0.4], { tone: 'dim', alpha: win(l, 26.4, 27.2) }),
    lab('brk', 'the catalogue is defined, never printed', [0, 2.3, 0.4], { tone: 'dim', alpha: win(l, 21.8, 22.6, 24.6, 25.2) }),
  ]),
  bluediag: set('bluediag', loom, (l) => [
    lab('book', `#12 = 2N: 1 + 2×12 = ${BOOK12} · #5000 = N³: 1 + 5000³ = ${fmt(BOOK5000)}`, [0, 3.0, 0.3], { tone: 'gold', alpha: win(l, 13.2, 14, 20.6, 21.2) }),
    lab('tear', `as row 3, at place 3: ${TABLE6[3][3]} + 1 = ${NEW6[3]}, not ${TABLE6[3][3]}`, [0, 3.0, 0.3], { tone: 'gold', alpha: win(l, 25.8, 26.6, 28.6, 29) }),
    lab('brk', 'the torn row is the claim, not the catalogue', [0, 3.0, 0.3], { tone: 'dim', alpha: win(l, 29.2, 29.8) }),
  ]),
  steps: set('steps', candles, (l) => [
    lab('brk', 'eight candles show the pattern; the proof is the diagonal', [0, 3.25, 0.2], { tone: 'dim', alpha: win(l, 17.4, 18.2) }),
    lab('n', 'N', [-2.3, -1.3, 1.05], { tone: 'dim' }),
  ]),
  reals: set('reals', reals, (l) => [
    lab('rule', `safe rule (5, or 4 for a 5): d = .${newRow(DIGITS, safeRule).join('')}…`, [0.2, 3.0, 0.3], { tone: 'gold', alpha: win(l, 25.6, 26.4) }),
    lab('brk', 'which belief to give up, the walker cannot choose for you', [0.2, 3.0, 0.3], { tone: 'dim', alpha: win(l, 21.2, 22, 24.8, 25.4) }),
  ]),
  goldbox: set('goldbox', goldbox, (l) => [
    lab('two', 'list trusted: the Bluediag pattern · item trusted: Cantor\'s pattern', [0, 3.05, 0.3], { tone: 'gold', alpha: win(l, 17.4, 18.2) }),
  ]),
  again: set('again', again, (l) => [
    lab('n', `${ROUNDS.length} rounds of insert anywhere and diagonalize: ${ROUNDS.filter((r) => r.missing).length} new missing rows`, [0.2, 3.05, 0.3], { tone: 'gold', alpha: win(l, 17.4, 18.2, 21.0, 21.6) }),
    lab('brk', 'countably many rounds still miss rows', [0.2, 3.05, 0.3], { tone: 'dim', alpha: win(l, 21.8, 22.4) }),
  ]),
};
const FIX = { sieves: sieveStand, library: libraryStand, bluediag: loomStand, steps: candleStand, reals: wallStand('reals'), goldbox: boxStand, again: wallStand('again') };
const SETS = Object.fromEntries(Object.entries(BARE).map(([k, st]) => [k, stood(st, FIX[k])]));

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The catalogue', anchors: Object.freeze([
  Object.freeze({ noun: 'sieve', shares: 'a mesh that keeps some things and lets the rest fall' }),
  Object.freeze({ noun: 'parchment', shares: 'pages of written text that can be counted in order' }),
  Object.freeze({ noun: 'floor', shares: 'tiles laid in rows and columns that a walker crosses' }),
  Object.freeze({ noun: 'gold', shares: 'a lid engraved with names that a diagonal reads' }),
  Object.freeze({ noun: 'slate', shares: 'a surface where a new row can always be laid' }),
]) });

const CAT8 = miniCatalogue(8);
export const PROOFS = Object.freeze({
  'blue.sieves': P('the first Blue Program has 54 characters with single blanks, every one in the 56-letter alphabet; every one of the 3,280 model programs up to 7 letters takes one input and returns a number', () => {
    const chars = [...FIRST_BLUE.join(' ')];
    if (blueLength() !== 54 || ALPHABET56.length !== 56 || new Set(ALPHABET56).size !== 56) return fail(1, 'length or alphabet');
    const bad = chars.find((c) => !ALPHABET56.includes(c === '"' ? '´' : c));
    if (bad) return fail(1, `char ${bad}`);
    return every(miniCatalogue(7), (p) => Number.isInteger(runMini(p, 3).out) || p);
  }, { cases: 3280, domain: 'every model program of 1 to 7 letters' }),
  'blue.index': P('shortlex over the model, every program of 1 to 8 letters: its index is its place in the list, volume k holds 3^k, and 2n first appears at #3 and again at #5', () => {
    const r = every(CAT8.map((p, i) => [p, i]), ([p, i]) => miniIndex(p) === i || `${p} at ${i}`);
    if (!r.ok) return r;
    for (let k = 1; k <= 8; k += 1) if (CAT8.filter((p) => p.length === k).length !== volumeSize(k)) return fail(r.cases, `volume ${k}`);
    return lin(miniProgram(3)) === '2n' && lin(miniProgram(5)) === '2n' && firstSame('NN') === 3 ? r : fail(r.cases, '2n');
  }, { cases: 9840, domain: 'every model program of 1 to 8 letters' }),
  'blue.diag': P('for the first 40 model programs, the new row differs from row k at place k; the book\'s illustrative values are 25 and 125,000,000,001', () => {
    const r = every(Array.from({ length: 40 }, (_, k) => k), (k) => miniDiag(k) === runMini(miniProgram(k), k).out + 1 || k);
    return r.ok && BOOK12 === 25 && BOOK5000 === 125000000001n ? r : fail(r.cases, r.fault ?? 'book');
  }),
  'blue.moulds': P('candidate moulds: for each of the first 31 catalogue functions used as a bound, the diagonal beats it at its own index', () => every(Array.from({ length: 31 }, (_, k) => k), (k) => miniDiag(k) > runMini(miniProgram(k), k).out || k)),
  'cantor.wall': P('the five rows have diagonal 1, 3, 8, 2, 0 and give d = .02719; in each of 40 sampled tables the new row is in no row, under both rules; the safe rule never writes 0 or 9', () => {
    if (diagonal(DIGITS).join('') !== '13820' || D.join('') !== '02719' || inRows(DIGITS, D)) return fail(1, 'five rows');
    return every(Array.from({ length: 40 }, (_, s) => sampleTable(6 + (s % 5), s + 1)), (t) => (!inRows(t, newRow(t)) && !inRows(t, newRow(t, safeRule)) && newRow(t, safeRule).every((d) => d !== 0 && d !== 9)) || 'in a row');
  }),
  'cantor.box': P('the diagonal of the six names spells Dboups, and one letter back spells Cantor, which differs from every name', () => {
    const ok = NAMES_DIAG === 'Dboups' && CANTOR === 'Cantor' && GREATS.every((n, i) => n.replace(/\s/g, '')[i] !== CANTOR[i]);
    return ok ? { ok: true, cases: GREATS.length } : fail(GREATS.length, NAMES_DIAG);
  }, { cases: 6, domain: 'the six names on the box' }),
  'cantor.again': P('30 rounds of inserting the missing row at a random place and diagonalizing again: every round gives a row in no row', () => every(ROUNDS, (r) => r.missing || r.at)),
});

export const CAST = Object.freeze([
  part('the filters on the pool', 'sieve', 'brass', 'sieves', 'call-less, a function, one input: three tests on a program', 'three brass sieves the pool falls through', 'blue.sieves',
    'a sieve sorts by size; the filters read what a program does, by its last procedure'),
  part('the catalogue by length', 'parchment', 'iron', 'library', 'programs ordered by length, then alphabetically', 'volumes on a shelf, each holding the programs of one length', 'blue.index',
    'a shelf suggests the books exist; the catalogue is only defined, and the index numbers in the book are illustrative'),
  part('the diagonal argument', 'loom', 'thread', 'bluediag', 'row k is program k; the new row is the diagonal plus one', 'a loom of tiles with a diagonal thread and a brass row beneath', 'blue.diag',
    'a loom has finitely many rows; the catalogue has no last one'),
  part('a primitive recursive function', 'candle', 'wax', 'steps', 'each value has a bounded computation', 'a candle whose height is known before it is lit', 'blue.moulds',
    'eight candles show a pattern; only the diagonal proves no mould exists'),
  part('Cantor\'s list of reals', 'floor', 'stone', 'reals', 'row n of the list, digit n of the row', 'a wall of chalk digit tiles a brass walker crosses', 'cantor.wall',
    'the wall shows five rows and seven places; the list and the decimals are endless'),
  part('a list trusted or doubted', 'gold', 'gold', 'goldbox', 'the diagonal of a list gives a name not on it', 'a gold box engraved with six names', 'cantor.box',
    'which belief to give up, list or greatness, the box cannot choose'),
  part('repairing the list', 'slate', 'brass', 'again', 'insert the new row; diagonalize again', 'the new row laid into the wall and crossed again', 'cantor.again',
    'thirty rounds show the pattern; countably many rounds still miss rows'),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'BlooP and FlooP; Cantor\'s diagonal argument, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument',
  note: 'A deep dive of episode 11. Captions are original; the three-letter catalogue is our own model; every count, digit and value is computed (js/core/geb/bluecat-cinema.js).',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
