/**
 * Episode 11, deep dive 5: "BlooP, line by line" (plan s4.dv17; answers in docs/rebuild/geb-study/phase3/ch13.md, "BlooP:
 * primordial steps" and "BlooP control"). It branches from the hourglass of 3 × 4.
 *   cells    a candle cut to seven notches burns one notch a pass while OUTPUT counts; CELL(0), CELL(1) and OUTPUT start at 0;
 *            the block brackets of the program stand in stone.
 *   tower    TWO-TO-THE-THREE-TO-THE[2]: a candle of 2 notches triples CELL(0) to 9; a second candle cut to 9 doubles CELL(1)
 *            to 512; the values for N = 0 to 4, exact.
 *   mills    MINUS[7, 3]: a mill wheel tries 0 to 4 and stops (ABORT); MINUS[2, 5] quits at once; QUIT against ABORT on
 *            one loop of five passes.
 *   chunks   mills down a hill: MINUS drives REMAINDER drives PRIME?; a call is one step.
 *   primes   a sluice of divisor gates: 9 is stopped at 3, 7 runs through; PRIME?[1] is YES as printed; call-less stamps.
 * Every value comes from the interpreter in js/core/geb/bloopi-cinema.js.
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail, textWidth } from '../dive-kit.js';
import { call, truth, towerBig, primeExit, quitOrAbort, ceilingRun } from '../../core/geb/bloopi-cinema.js';
import { set, plate, tile, words, floor, cloud, trail, flame, every, at, lab, win, ease } from './ep11-parts.js';
import { stood, holdUp, under, rod, pin, bounds, strut, named, phonedPlay } from './ep11-stand-h.js';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const TOWER2 = call('TWO-TO-THE-THREE-TO-THE', [2]);
const TOWER = [0, 1, 2, 3, 4].map((n) => towerBig(n));
const M73 = call('MINUS', [7, 3]); const M25 = call('MINUS', [2, 5]);
const QUIT = quitOrAbort('quit'); const ABORT = quitOrAbort('abort');
const P9 = call('PRIME?', [9]); const P7 = call('PRIME?', [7]); const P1 = call('PRIME?', [1]);
const CEIL7 = call('MINUS', [7, 2]).out;
const fmt = (b) => b.toLocaleString('en');

/** Program lines, left-aligned on an iron plate, with stone brackets for the blocks they open. */
function program(pos, lines, { h = 0.16, gap = 1.5, brackets = [], from, to, inks = [] } = {}) {
  const w = Math.max(...lines.map((t) => textWidth(t, h))) + 0.5; const hh = lines.length * h * gap + 0.3;
  const x0 = pos[0] - w / 2 + 0.3; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { kind: 'slab', material: 'iron', channel: 1, pos, size: [w, hh, 0.12], g: 200, ...sh },
    ...lines.map((t, i) => ({ kind: 'text', text: t, pos: [x0, top - i * h * gap, pos[2] + 0.2], height: h, font: 'mono', align: 'left', material: inks[i] ?? 'gold', channel: 3, grains: false, ...sh })),
    ...brackets.map(([a, b, depth]) => ({ kind: 'bar', material: 'stone', channel: 2, a: [x0 - 0.12 + depth * 0.22, top - a * h * gap + 0.08, pos[2] + 0.12], b: [x0 - 0.12 + depth * 0.22, top - b * h * gap - 0.08, pos[2] + 0.12], thick: 0.025, g: 30, ...sh })),
  ];
}

/** A register: its name in chalk above a stone tile whose value is live. */
const register = (pos, name, value, o = {}) => [
  words(name, [pos[0], pos[1] + 0.42, pos[2]], { h: 0.15, font: 'mono', ink: 'chalk', ...o }),
  ...tile(pos, String(value), { size: 0.56, ink: 'gold', live: true, g: 30, ...o }),
];

/** A candle of `notches` notches, `burnt` of them gone. */
function candle(x, base, notches, burnt, { unit = 0.22, from, to } = {}) {
  const top = base + 0.12 + (notches - burnt) * unit; const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { kind: 'bar', material: 'wax', channel: 1, a: [x, base, 0], b: [x, top, 0], thick: 0.12, g: 60, ...sh },
    ...Array.from({ length: notches }, (_, k) => ({ kind: 'bar', material: 'chalk', channel: 2, a: [x - 0.14, base + 0.12 + k * unit, 0.06], b: [x + 0.14, base + 0.12 + k * unit, 0.06], thick: 0.012, g: 8, ...sh, alpha: k < notches - burnt ? 1 : 0.0001 })),
  ];
}

// ---- scene 1: cells, a candle, and blocks -----------------------------------------------------------------------------------
const CELLS_PASS = (k) => 8.8 + k * 1.15;
const passesAt = (l, at, n) => Math.max(0, Math.min(n, Math.floor((l - at(0)) / (at(1) - at(0))) + 1));
function cells(l) {
  const done = passesAt(l, CELLS_PASS, 7); const top = -1.75 + 0.12 + (7 - done) * 0.22;
  return [
    floor(5, 2.2, -1.95),
    ...program([0, 1.55, 0], ['BLOCK 0: BEGIN', '  LOOP AT MOST 7 TIMES:', '  BLOCK 1: BEGIN', '    OUTPUT ⇐ OUTPUT + 1;', '  BLOCK 1: END;', 'BLOCK 0: END.'], { brackets: [[0, 5, 0], [2, 4, 1]] }),
    ...candle(-1.2, -1.75, 7, done),
    flame([-1.2, top + 0.02, 0], { g: 160, h: 0.38, w: 0.09 }),
    ...register([0.15, -0.3, 0], 'CELL(0)', 0), ...register([0.85, -0.3, 0], 'CELL(1)', 0), ...register([1.55, -0.3, 0], 'OUTPUT', done),
  ];
}

// ---- scene 2: the tower ------------------------------------------------------------------------------------------------------
const T1 = (k) => 5.0 + k * 1.4; const T2 = (k) => 12.6 + k * 0.82;
function tower(l) {
  const a = passesAt(l, T1, 2); const b = passesAt(l, T2, 9);
  const c0 = 3 ** a; const c1 = 2 ** b;
  return [
    floor(5, 2.2, -1.95),
    ...candle(-1.55, -1.75, 2, a, { unit: 0.3 }),
    flame([-1.55, -1.75 + 0.12 + (2 - a) * 0.3 + 0.02, 0], { g: 120, h: 0.3, w: 0.08, to: 3 }),
    cloud('ash', [-1.55, -1.72, 0.25], [0.5, 0.06, 0.3], { g: 120, from: 3, k: 0.5 }),
    ...candle(-0.85, -1.75, 9, b, { unit: 0.2, from: 3 }),
    flame([-0.85, -1.75 + 0.12 + (9 - b) * 0.2 + 0.02, 0], { g: 120, h: 0.3, w: 0.08, from: 3 }),
    ...register([0.25, -0.9, 0], 'N', 2), ...register([0.95, -0.9, 0], 'CELL(0)', c0), ...register([1.65, -0.9, 0], 'CELL(1)', c1),
    ...plate([0.2, 1.35, 0], [`N  ${'2 to the 3 to the N'.padStart(25)}`, ...TOWER.map((v, n) => `${n}  ${fmt(v).padStart(25)}`)], { h: 0.15, gap: 1.45, pad: 0.3, mat: 'stone', ink: 'chalk', from: 13, inks: ['chalk', 'gold', 'gold', 'gold', 'gold', 'gold'] }),
  ];
}

// ---- scene 3: the mill of MINUS ------------------------------------------------------------------------------------------------
const TRY = (k) => 4.8 + k * 0.85;
function mills(l) {
  const tried = passesAt(l, TRY, 5); const spin = l < TRY(4) + 0.4 ? l * 2.2 : (TRY(4) + 0.4) * 2.2;
  const out = [
    { kind: 'gear', material: 'brass', channel: 2, pos: [-1.3, 0.55, 0], radius: 0.75, teeth: 12, angle: -spin, thick: 0.22, g: 260, to: 4 },
    trail('water', [[-2.3, 1.6, 0.1], [-1.55, 1.25, 0.2], [-1.0, 0.0, 0.25], [-0.9, -0.5, 0.2]], { g: 220, to: 4, k: 0.9 }),
    ...plate([0.9, 1.45, 0], ['MINUS[7, 3]', 'try + 3 = 7 ?'], { h: 0.18, pad: 0.3, g: 110, to: 3 }),
    ...plate([0.9, 1.45, 0], ['MINUS[2, 5]', '2 < 5: QUIT block 0', `answer ${M25.out}`], { h: 0.17, pad: 0.3, g: 110, from: 3, to: 4 }),
  ];
  for (let k = 0; k < 5; k += 1) out.push(...tile([-0.05 + k * 0.5, 0.45, 0], String(k), { size: 0.44, mat: k === 4 ? 'brass' : 'stone', ink: k === 4 ? 'gold' : 'chalk', from: 1, to: 4, alpha: k < tried ? 1 : 0.0001, g: 20 }));
  out.push(words(`${M73.loops[0].passes} passes of ${M73.loops[0].ceiling}: ABORT`, [0.95, -0.15, 0], { h: 0.17, font: 'mono', ink: 'gold', from: 2, to: 4 }));
  // QUIT against ABORT: one loop of five passes, exit on pass 3
  const row = (y, name, r) => [
    words(`${name}: OUTPUT ${r.out}`, [0, y + 0.42, 0], { h: 0.19, font: 'mono', ink: 'chalk', from: 4 }),
    ...Array.from({ length: 5 }, (_, k) => tile([-0.98 + k * 0.49, y, 0], String(k + 1), { size: 0.43, mat: k < r.loops[0].passes ? 'brass' : 'stone', ink: k < r.loops[0].passes ? 'gold' : 'chalk', from: 4, g: 18 })).flat(),
  ];
  out.push(...row(0.1, 'QUIT', QUIT), ...row(-1.0, 'ABORT', ABORT));
  return out;
}

// ---- scene 4: chunks, mills down the hill ----------------------------------------------------------------------------------------
const MILLS = [['MINUS', -1.25, 1.7, 0.5], ['REMAINDER', 0, 0.6, 0.55], ['PRIME?', 1.2, -0.55, 0.6]];
function chunks(l) {
  const out = [{ kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.2, -0.45], size: [4.4, 4.0, 0.3], rot: [0, 0, 0], g: 300 }];
  MILLS.forEach(([name, x, y, r], i) => {
    out.push({ kind: 'gear', material: i === 2 ? 'iron' : 'brass', channel: 2, pos: [x, y, 0], radius: r, teeth: 10 + i * 2, angle: (i % 2 ? 1 : -1) * l * (1.6 - i * 0.3), thick: 0.2, g: 200 });
    out.push(...plate([x + (i === 2 ? -1.05 : 0.15), y - (i === 2 ? 0.2 : r + 0.22), 0.25], [name], { h: 0.17, pad: 0.24, g: 70 }));
  });
  out.push(trail('water', [[-2.1, 2.45, 0.2], [-1.25, 1.7, 0.25], [0, 0.6, 0.25], [1.2, -0.55, 0.25], [2.0, -1.3, 0.2]], { g: 300, k: 0.9 }));
  out.push(...plate([-1.0, -1.15, 0.25], ['a call = one step'], { h: 0.16, pad: 0.24, mat: 'stone', ink: 'chalk', g: 70, from: 1 }));
  return out;
}

// ---- scene 5: the sluice of PRIME? ------------------------------------------------------------------------------------------------
const GX = (d) => -1.45 + (d - 2) * 0.48; const CH_Y = 0.35;
function primes(l) {
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, pos: [0.0, CH_Y - 0.22, 0], size: [4.2, 0.12, 0.7], g: 140, to: 3 },
    { kind: 'slab', material: 'iron', channel: 1, pos: [0.0, CH_Y - 0.0, -0.36], size: [4.2, 0.45, 0.06], g: 80, to: 3 },
  ];
  // N = 9: gates 2..8, closed at 3
  for (let d = 2; d <= 8; d += 1) {
    const shut = d === primeExit(9);
    out.push({ kind: 'slab', material: shut ? 'brass' : 'iron', channel: 2, pos: [GX(d), CH_Y + (shut ? 0.05 : 0.5), 0], size: [0.07, 0.5, 0.72], g: 26, to: 1 });
    out.push(words(String(d), [GX(d), CH_Y + 1.05, 0], { h: 0.18, font: 'mono', ink: shut ? 'gold' : 'chalk', to: 1 }));
  }
  // N = 7: gates 2..6, none closed
  for (let d = 2; d <= 6; d += 1) {
    out.push({ kind: 'slab', material: 'iron', channel: 2, pos: [GX(d), CH_Y + 0.5, 0], size: [0.07, 0.5, 0.72], g: 26, from: 1, to: 3 });
    out.push(words(String(d), [GX(d), CH_Y + 1.05, 0], { h: 0.18, font: 'mono', ink: 'chalk', from: 1, to: 3 }));
  }
  out.push({ kind: 'cloud', material: 'water', body: false, g: 300, k: 0.9, to: 1, points: (j) => [-2.0 + ((j * 0.618) % 1) * (GX(3) + 1.9), CH_Y - 0.08 + ((j * 0.7548) % 1) * 0.12, ((j * 0.5698) % 1 - 0.5) * 0.5] });
  out.push({ kind: 'cloud', material: 'water', body: false, g: 420, k: 0.9, from: 1, to: 3, points: (j) => [-2.0 + ((j * 0.618) % 1) * 4.0, CH_Y - 0.08 + ((j * 0.7548) % 1) * 0.12, ((j * 0.5698) % 1 - 0.5) * 0.5] });
  out.push(...plate([0, -0.75, 0.1], ['PRIME?[9]', `QUIT at ${primeExit(9)}: ${P9.out}`], { h: 0.2, pad: 0.3, g: 100, to: 1 }));
  out.push(...plate([0, -0.75, 0.1], ['PRIME?[7]', `${P7.loops[0].passes} passes of ${P7.loops[0].ceiling}: ${P7.out}`], { h: 0.2, pad: 0.3, g: 100, from: 1, to: 2 }));
  out.push(...plate([0, -0.75, 0.1], ['PRIME?[1]', `no divisor tried: ${P1.out}`], { h: 0.2, pad: 0.3, g: 100, from: 2, to: 3, inks: ['gold', 'chalk'] }));
  // call-less stamps
  ['MINUS', 'REMAINDER', 'PRIME?'].forEach((name, i) => {
    out.push({ kind: 'slab', material: 'iron', channel: 1, pos: [-1.3 + i * 1.3, 0.7, 0], size: [1.15, 0.7, 0.4], g: 80, from: 3 });
    out.push(words(name, [-1.3 + i * 1.3, 0.7, 0.34], { h: 0.16, font: 'mono', ink: 'gold', from: 3 }));
  });
  out.push({ kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.25, 0], size: [4.2, 0.18, 0.8], g: 90, from: 3 });
  out.push(...plate([0, -0.8, 0.1], ['PRIME?[7]', P7.out], { h: 0.2, pad: 0.3, mat: 'stone', ink: 'gold', g: 80, from: 4 }));
  return out;
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  cells: [[0, [0.03, 0.68, -0.07], 5], [5.2, [0.04, 0.13, -0.03], 5]],
  tower: [[0, [0.02, 0.35, -0.01], 5], [5.4, [0.07, -1.12, 0.08], 5], [21.8, [-0.07, -0.09, -0.02], 5]],
  mills: [[0, [0.02, 0.81, -0.05], 5], [6.5, [0.03, -0.12, -0.01], 5], [18, [-0.04, -0.48, 0.05], 5]],
  chunks: [[0, [-0.04, 0.87, -0.01], 5], [5.4, [-0.01, 0.25, 0.01], 5]],
  primes: [[0, [-0.02, 0.84, -0.06], 5], [5.2, [-0.08, -0.17, 0.01], 5], [22.2, [0.07, 0.31, 0.01], 5], [26.4, [0.02, -0.43, 0.04], 5]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d5',
  title: 'BlooP, line by line',
  scenes: [
    {
      id: 'cells', dur: 29, title: 'Cells and a candle',
      beats: [
        { at: 0.4, say: 'Primordial steps: add, multiply, compare two numbers.' },
        { at: 4.4, say: 'Control is the trick: no jumping back, no repeating without limit.' },
        { at: 8.6, say: 'LOOP AT MOST 7 TIMES: a candle cut to seven notches before lighting.' },
        { at: 12.8, say: 'It may burn zero passes, or seven, but never eight.' },
        { at: 17.0, say: 'Cells hold any whole number; OUTPUT starts at 0, so an answer always exists.' },
        { at: 21.2, say: 'BEGIN opens a block, END closes it; a loop governs the block beneath it.' },
        { at: 25.4, say: 'So every BlooP procedure halts: finitely many passes, finitely nested.' },
      ],
      camera: [at(1, [0, 0.5, 8.0], [0, 0.0, 0], 5.0), at(29, [0.2, 0.3, 7.6], [0, -0.1, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, ...Array.from({ length: 7 }, (_, k) => ({ at: CELLS_PASS(k), dur: 0.5, lift: 0.05 }))],
    },
    {
      id: 'tower', dur: 28, title: 'A ceiling cut from ash',
      beats: [
        { at: 0.4, say: 'TWO-TO-THE-THREE-TO-THE[2]: the first loop runs N times, tripling CELL(0).' },
        { at: 4.6, say: `${3 ** 0}, ${3 ** 1}, ${3 ** 2}. The first candle is spent.` },
        { at: 8.4, say: 'Its result, 9, is the ceiling of the second loop.' },
        { at: 12.6, say: `Doubling nine times: 2, 4, 8 … ${TOWER2.out}.` },
        { at: 17.0, say: 'A ceiling may be computed, but it is fixed once the loop starts.' },
        { at: 21.0, say: `Bounded loops still grow past printing: N = 4 gives ${String(TOWER[4]).length} digits.` },
        { at: 24.8, say: 'Yet every program\'s running time has a bound fixed in advance.' },
      ],
      camera: [at(1, [0, 0.2, 8.0], [0, -0.3, 0], 5.0), at(28, [0.2, 0.3, 7.8], [0, 0.0, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, ...Array.from({ length: 2 }, (_, k) => ({ at: T1(k), dur: 0.6, lift: 0.05 })), { at: 8.4, dur: 1.4, lift: 0.3 },
        ...Array.from({ length: 9 }, (_, k) => ({ at: T2(k), dur: 0.4, lift: 0.03 })), { at: 21.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'mills', dur: 26, title: 'The mill of MINUS',
      beats: [
        { at: 0.4, say: 'MINUS with only addition: try 0, 1, 2… until try plus N is M.' },
        { at: 4.6, say: `MINUS[7, 3]: tries 0 to 3 fail; 4 + 3 = 7. ABORT.` },
        { at: 8.8, say: 'The ceiling is M + 1: the answer can be as large as M.' },
        { at: 13.0, say: 'MINUS[2, 5]: M is smaller, so QUIT block 0; the default 0 stands.' },
        { at: 17.2, say: 'QUIT jumps to a block\'s last line: the loop takes its next pass.' },
        { at: 21.4, say: 'ABORT leaves the loop at once: no more passes.' },
      ],
      camera: [at(1, [0, 0.5, 7.8], [0, 0.2, 0], 5.0), at(26, [0.2, 0.3, 7.6], [0, 0.0, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, ...Array.from({ length: 2 }, (_, k) => ({ at: TRY(k === 0 ? 0 : 4) - 0.2, dur: 0.6, lift: 0.05 })), { at: 12.8, dur: 1.2, lift: 0.2 }, { at: 17.0, dur: 1.6, lift: 0.3 }],
    },
    {
      id: 'chunks', dur: 22, title: 'Mills down the hill',
      beats: [
        { at: 0.4, say: 'Once defined, a procedure is one step for every later procedure.' },
        { at: 4.6, say: 'MINUS drives REMAINDER; REMAINDER drives PRIME?, like mills down a hill.' },
        { at: 8.8, say: 'A skater builds new moves from mastered ones: by loops and bounds.' },
        { at: 13.0, say: 'A call could be replaced by its bounded body: convenience, not power.' },
        { at: 17.2, say: 'Each calls only those above it, so nothing calls itself.' },
      ],
      camera: [at(1, [0, 0.5, 7.6], [0, 0.2, 0], 5.0), at(22, [0.3, 0.3, 7.4], [0, 0.1, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 12.8, dur: 1.2, lift: 0.2 }],
    },
    {
      id: 'primes', dur: 30, title: 'The sluice of PRIME?',
      beats: [
        { at: 0.4, say: 'A test answers YES or NO; its OUTPUT starts at NO.' },
        { at: 4.4, say: 'PRIME?[9]: try divisors from 2. At 3 the remainder is 0: QUIT, NO.' },
        { at: 8.8, say: `PRIME?[7]: the ceiling is MINUS[7, 2] = ${CEIL7}; divisors 2 to 6 all fail.` },
        { at: 13.0, say: 'The loop runs out, and OUTPUT becomes YES.' },
        { at: 17.2, say: `As printed, PRIME?[1] tries no divisor and says ${P1.out}: a slip.` },
        { at: 21.4, say: 'Definitions with no call are grinders waiting for meat: nothing runs.' },
        { at: 25.6, say: 'These call-less programs are what will be numbered and listed.' },
      ],
      camera: [at(1, [0, 0.6, 7.8], [0, 0.2, 0], 5.0), at(30, [0.2, 0.4, 7.6], [0, 0.0, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 1.6, lift: 0.3 }, { at: 17.0, dur: 1.0, lift: 0.2 }, { at: 21.2, dur: 1.8, lift: 0.4 }, { at: 24.4, dur: 1.0, lift: 0.2 }],
    },
  ],
}, PHONE));

const CEIL_CASES = []; for (let c = 0; c <= 30; c += 1) for (let k = 0; k <= 30; k += 1) CEIL_CASES.push([c, k]);
const SETS = {
  cells: set('cells', cells, (l) => [
    lab('c', `ceilings 0 to 30, exits anywhere: ${CEIL_CASES.length} runs, never a pass above the ceiling`, [0, 2.55, 0.2], { tone: 'gold', alpha: win(l, 13.2, 14, 16.6, 17.2) }),
    lab('brk', 'a candle cannot show leaving early; a loop can', [0, 0.72, 0.2], { tone: 'dim', alpha: win(l, 25.6, 26.4) }),
  ]),
  tower: set('tower', tower, (l) => [
    lab('brk', 'bounded loops still grow past any printing', [0, 2.6, 0.2], { tone: 'dim', alpha: win(l, 21.4, 22.2) }),
  ]),
  mills: set('mills', mills, (l) => [
    lab('q', `QUIT: ${QUIT.loops[0].passes} passes, OUTPUT ${QUIT.out} · ABORT: ${ABORT.loops[0].passes} passes, OUTPUT ${ABORT.out}`, [0, 2.3, 0.2], { tone: 'gold', alpha: win(l, 17.6, 18.4) }),
  ]),
  chunks: set('chunks', chunks, (l) => [
    lab('brk', 'one channel hides that a procedure may be called by many', [0, 2.55, 0.2], { tone: 'dim', alpha: win(l, 13.4, 14.2) }),
  ]),
  primes: set('primes', primes, (l) => [
    lab('all', 'PRIME? for N = 0 to 200 agrees with primality except at N = 1', [0, 2.3, 0.2], { tone: 'gold', alpha: win(l, 17.6, 18.4, 21, 21.4) }),
    lab('brk', 'the ceiling is generous; a sharper one exists and is not needed', [0, 2.3, 0.2], { tone: 'dim', alpha: win(l, 13.2, 14, 16.8, 17.2) }),
  ]),
};

// What holds it all up (ep11-stand-h.js): thin iron rods under the plates and registers, two shelves of rail and post under the
// tiles of the mill, axle pins from the hill's stone into each mill wheel and plate, legs under the sluice and its shelf, all on
// the channel and timing of what they hold. A candle's notches and a sluice's gates are parts of one object and share a name.
const renamed = (ps, names) => ps.map((p) => (names[p.id] ? named(p, names[p.id]) : p));
const FLOOR_TOP = -1.95 + 0.15 - 0.01;
const back = (p) => bounds(p).lo[2] - 0.026;
const plateRods = (id, p, xs) => xs.map((x, k) => rod(`${id}-leg${k}`, [x, bounds(p).lo[1] + 0.3, back(p)], p, { floorY: FLOOR_TOP }));
const tilePins = (scene, ps, ids) => Object.fromEntries(ids.map((id) => [id, (p) => pin(`${scene}-reg-${id}`, p, { floorY: FLOOR_TOP })]));
const candleNames = (scene, wax, notches) => Object.fromEntries([[`${scene}${wax}`, `${scene}-candle${wax}-wax`], ...notches.map((k) => [`${scene}${k}`, `${scene}-candle${wax}-notch${k}`])]);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
/** A shelf: a rail just under a row of tiles and a post at each end, down to the floor. */
const shelf = (id, y, x0, x1, p, floorY = -1.9) => [
  strut(`${id}-rail`, [x0 + 0.024, y, 0], [x1 - 0.024, y, 0], p),
  strut(`${id}-postL`, [x0, y + 0.022, 0], [x0, floorY, 0], p), strut(`${id}-postR`, [x1, y + 0.022, 0], [x1, floorY, 0], p),
];
const axle = (id, p, x, y, z0, z1, thick = 0.022) => strut(id, [x, y, z0], [x, y, z1], p, { thick });
const STOOD = {
  cells: stood(SETS.cells, (ps) => holdUp(renamed(ps, candleNames('cells', 10, range(11, 17))), {
    cells1: (p) => plateRods('cells-program', p, [-0.8, 1.2]),
    ...tilePins('cells', ps, ['cells20', 'cells23', 'cells26']),
  })),
  tower: stood(SETS.tower, (ps) => holdUp(renamed(ps, { ...candleNames('tower', 1, [2, 3]), ...candleNames('tower', 6, range(7, 15)) }), {
    tower26: (p) => plateRods('tower-table', p, [-0.45, 1.3]),
    ...tilePins('tower', ps, ['tower18', 'tower21', 'tower24']),
  })),
  mills: stood(SETS.mills, (ps) => {
    const out = holdUp(ps, {
      mills0: (p) => [axle('mills-wheel-axle', p, p.pos[0], p.pos[1], -0.11, -0.16), rod('mills-wheel-post', [p.pos[0], p.pos[1], -0.16 - 0.022], p)],
      mills2: (p) => under('mills-try', p, { back: true }),
      mills5: (p) => under('mills-quit', p, { back: true }),
    });
    const tries = { from: 1, to: 4, channel: 1 }; const rows = { from: 4, channel: 1 };
    return [...out, ...shelf('mills-tryshelf', 0.23 - 0.023, -0.35, 2.25, tries),
      ...shelf('mills-rowrack', -0.11 - 0.023, -1.27, 1.27, rows), strut('mills-rowrack-rail2', [-1.246, -1.22 - 0.023, 0], [1.246, -1.22 - 0.023, 0], rows)];
  }),
  chunks: stood(SETS.chunks, (ps) => {
    const WALL = -0.3; const pinned = (p) => [bounds(p).c[0], bounds(p).c[1]];
    return holdUp(ps, {
      ...Object.fromEntries(['chunks1', 'chunks4', 'chunks7'].map((id) => [id, (p) => [axle(`chunks-${id}-axle`, p, p.pos[0], p.pos[1], 0.1, WALL, 0.04)]])),
      ...Object.fromEntries(['chunks2', 'chunks5', 'chunks8', 'chunks11'].map((id) => [id, (p) => [axle(`chunks-${id}-pin`, p, ...pinned(p), bounds(p).lo[2], WALL)]])),
    });
  }),
  primes: stood(SETS.primes, (ps) => holdUp(renamed(ps, {
    primes0: 'primes-sluice-floor', primes1: 'primes-sluice-wall',
    ...Object.fromEntries([...range(0, 6).map((k) => [`primes${2 + 2 * k}`, `primes-sluice-gate9d${k + 2}`]), ...range(0, 4).map((k) => [`primes${16 + 2 * k}`, `primes-sluice-gate7d${k + 2}`])]),
  }), {
    'primes-sluice-floor': (p) => under('primes-sluice', p),
    ...Object.fromEntries(['primes28', 'primes31', 'primes34', 'primes44'].map((id) => [id, (p) => under(`primes-${id}`, p)])),
    primes43: (p) => under('primes-shelf', p, { spread: 0.38 }),
  })),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The workshop of loops', anchors: Object.freeze([
  Object.freeze({ noun: 'mill wheel', shares: 'a wheel that turns once per try and stops when the try fits' }),
  Object.freeze({ noun: 'water wheel', shares: 'wheels down a hill, each driven by the one above' }),
  Object.freeze({ noun: 'filter', shares: 'gates that close on a divisor and stop the flow' }),
  Object.freeze({ noun: 'stamp', shares: 'a definition that prints nothing until it is pressed' }),
]) });

export const PROOFS = Object.freeze({
  'bloop.ceiling': P('LOOP AT MOST c TIMES with an exit at pass k, for every c and k from 0 to 30: passes = min(c, k) (c when k = 0), never above c; OUTPUT starts at 0', () => every(CEIL_CASES, ([c, k]) => {
    const r = ceilingRun(c, k); const want = k === 0 ? c : Math.min(c, k);
    return (r.loops[0].passes === want && r.loops[0].passes <= c && r.out === want) || `passes ${r.loops[0].passes}`;
  }), { cases: 961, domain: 'ceilings 0 to 30 with exits at 0 to 30' }),
  'bloop.tower': P('TWO-TO-THE-THREE-TO-THE[N] for N = 0 to 4 equals 2 to the 3 to the N; for N = 2 the first loop runs 2 passes and the second 9, value 512', () => {
    const r = every([0, 1, 2, 3], (n) => BigInt(call('TWO-TO-THE-THREE-TO-THE', [n]).out) === towerBig(n) || n);
    const ok = r.ok && TOWER2.out === 512 && TOWER2.loops[0].passes === 2 && TOWER2.loops[1].ceiling === 9 && TOWER2.loops[1].passes === 9 && String(towerBig(4)) === '2417851639229258349412352';
    return ok ? { ok: true, cases: 5 } : fail(5, 'tower');
  }, { cases: 5, domain: 'N = 0 to 4 (N = 4 exact by BigInt)' }),
  'bloop.minus': P('MINUS[m, n] for every m, n from 0 to 20 equals max(0, m - n); when m >= n it aborts after m - n + 1 passes of m + 1, else it quits at once; QUIT keeps 5 passes, ABORT stops at 3', () => {
    const cases = []; for (let m = 0; m <= 20; m += 1) for (let n = 0; n <= 20; n += 1) cases.push([m, n]);
    const r = every(cases, ([m, n]) => { const x = call('MINUS', [m, n]);
      if (x.out !== truth.minus(m, n)) return 'value';
      return (m < n ? x.exit === 'quit 0' && x.loops.length === 0 : x.loops[0].ceiling === m + 1 && x.loops[0].passes === m - n + 1) || 'passes'; });
    return r.ok && QUIT.loops[0].passes === 5 && ABORT.loops[0].passes === 3 ? r : fail(r.cases, r.fault ?? 'quit or abort');
  }, { cases: 441, domain: 'all m, n from 0 to 20' }),
  'bloop.chunks': P('REMAINDER[m, n], built on MINUS, equals m mod n for m from 0 to 30 and n from 1 to 10; REMAINDER[24, 7] = 3; a later procedure may call only earlier ones', () => {
    const cases = []; for (let m = 0; m <= 30; m += 1) for (let n = 1; n <= 10; n += 1) cases.push([m, n]);
    const r = every(cases, ([m, n]) => call('REMAINDER', [m, n]).out === truth.rem(m, n) || 'rem');
    return r.ok && call('REMAINDER', [24, 7]).out === 3 ? r : fail(r.cases, 'rem');
  }, { cases: 310, domain: 'm from 0 to 30, n from 1 to 10' }),
  'bloop.prime': P('PRIME?[N] for N = 0 to 200 agrees with primality except at N = 1, where the printed test says YES; composites stop at their least divisor; the ceiling is N - 2', () => every(Array.from({ length: 201 }, (_, n) => n), (n) => {
    const r = call('PRIME?', [n]); const yes = r.out === 'YES';
    if (n === 1) return yes || 'PRIME?[1]';
    if (yes !== truth.prime(n)) return 'value';
    if (n >= 2 && r.loops[0].ceiling !== n - 2) return 'ceiling';
    const d = primeExit(n); return (d && n >= 2 ? r.loops[0].passes === d - 1 : true) || 'exit';
  }), { cases: 201, domain: 'N = 0 to 200' }),
});

export const CAST = Object.freeze([
  part('a bounded loop', 'candle', 'wax', 'cells', 'a loop whose ceiling is fixed before it starts', 'a candle cut to seven notches, one burnt per pass', 'bloop.ceiling',
    'a candle cannot show leaving early; a loop can'),
  part('a computed ceiling', 'wick', 'wax', 'tower', 'a loop\'s ceiling may be the result of an earlier loop', 'a second candle cut to the count the first one left', 'bloop.tower',
    'bounded loops still grow past any printing'),
  part('MINUS by trial', 'mill wheel', 'brass', 'mills', 'try 0, 1, 2… and stop when try plus N is M', 'a mill wheel turning once per try, stopping at the fit', 'bloop.minus',
    'a wheel shows the passes, not the difference between leaving a pass and leaving the loop'),
  part('chunking', 'water wheel', 'brass', 'chunks', 'a defined procedure is one step for later ones', 'wheels down a hill, each driven by the one above', 'bloop.chunks',
    'one channel cannot show a procedure reused by many'),
  part('a test', 'filter', 'iron', 'primes', 'trial divisors, stopped at the first that divides', 'a sluice whose gate at a divisor closes', 'bloop.prime',
    'the ceiling is generous; a sharper one exists and is not needed'),
  part('a call-less program', 'stamp', 'iron', 'primes', 'definitions with no call compute nothing yet', 'stamps on a shelf that print only when pressed', 'bloop.prime',
    'a stamp prints one fixed mark; a procedure answers each input differently'),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'BlooP and FlooP; LOOP (programming language), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BlooP_and_FlooP',
  note: 'A deep dive of episode 11. Captions are original; the procedures are transcribed in their logic, not the book\'s text, and run by js/core/geb/bloopi-cinema.js; REMAINDER is our own bounded version of the chapter\'s exercise.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  cells: { text: "run on our BlooP interpreter", up: 0.86 },
  tower: { text: "run on our BlooP interpreter", up: 0.86 },
  mills: { text: "run on our BlooP interpreter", up: 0.86 },
  chunks: { text: "run on our BlooP interpreter", up: 0.86 },
  primes: { text: "run on our BlooP interpreter", up: 0.86 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
