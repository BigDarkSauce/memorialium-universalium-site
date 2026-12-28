/**
 * Episode 11, deep dive 7: "FlooP, the stopping test and GlooP" (plan s4.dv20; answers in docs/rebuild/geb-study/phase3/
 * ch13.md, "FlooP: free loops and nonanswers" to "GlooP, the Church-Turing thesis"). It branches from the holes.
 *   mu          a whirlpool with a drain marked 1: drops of 27 and every start to 1,000 reach it; under 3n - 1 the drop of 5
 *               circles 5, 14, 7, 20, 10 (NO); a doubling drop climbs for ever, and the sealed NO it carries is never read.
 *   centrifuge  glass tubes on a brass rotor: all 20,736 two-state machines spun, 9,784 settle (halt on a blank tape);
 *               a root dowsing rod over TORTOISE?: what a tester would settle, as conditionals.
 *   code        the first Blue Program carved in stone beside its number stamped in gold (codons 900 + place), fed in.
 *   red         green rows with holes go through a sieve and come out red; the red diagonal plus one is in no red row.
 *   rivers      the same 20 functions by bounded loops and by free searches agree; three tide marks for three theses;
 *               primitive recursive inside general inside partial.
 * Values from js/core/geb/floop-cinema.js (and bluecat-cinema.js, bloopi-cinema.js, loops.js).
 */
import { makeDive, P, part, indexOf, fail, textWidth } from '../dive-kit.js';
import { wondrousTest, machines2, FIRST_CODE, greenCatalogue, redCatalogue, runGreen, haltsEverywhere, greendiag, FUNCS } from '../../core/geb/floop-cinema.js';
import { FIRST_BLUE } from '../../core/geb/bluecat-cinema.js';
import { ackermann } from '../../core/geb/loops.js';
import { set, plate, tile, words, floor, cloud, trail, every, at, lab, win, ease } from './ep11-parts.js';
import { stood, holdUp, rodsAt, legsAt, rod, bounds, phonedPlay } from './ep11-stand-i.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROD = 'a bent brass rod loops over';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const W27 = wondrousTest(27); const W5 = wondrousTest(5, '3n-1'); const UP1000 = Array.from({ length: 1000 }, (_, i) => wondrousTest(i + 1));
const MACH = machines2(100); const HALT = MACH.filter((m) => m.halts); const HALT_MAX = Math.max(...HALT.map((m) => m.steps));
const GREEN8 = greenCatalogue(8); const RED6 = redCatalogue(6); const RED30 = redCatalogue(30);
const REDDIAG = RED30.map((p, k) => runGreen(p, k) + 1);
const fmt = (b) => b.toLocaleString('en');

// ---- scene 1: the whirlpool --------------------------------------------------------------------------------------------
const POOL_Y = -1.2; const R0 = 1.7;
function spiral(l, phase, inward, y = POOL_Y + 0.12) { const r = R0 * Math.max(0.08, 1 - inward); const a = l * 1.4 + phase; return [r * Math.cos(a), y, r * Math.sin(a) * 0.8]; }
function mu(l) {
  const sink = ease((l - 4.6) / 7); // the drop of 27 spirals into the drain
  return [
    { kind: 'water', material: 'water', channel: 1, pos: [0, POOL_Y, 0], radius: 2.0, ripple: [0, 0, 0, 0.6], g: 300 },
    { kind: 'disc', material: 'iron', channel: 2, pos: [0, POOL_Y + 0.02, 0], rot: [Math.PI / 2, 0, 0], radius: 0.24, thick: 0.04, g: 40 },
    words('1', [0, POOL_Y + 0.45, 0.2], { h: 0.34, font: 'mono', ink: 'gold' }),
    { kind: 'spheres', material: 'glass', channel: 2, points: [spiral(l, 0, sink)], radius: 0.13, g: 40 },
    words('27', [...spiral(l, 0, sink, POOL_Y + 0.5)], { h: 0.2, font: 'mono', ink: 'chalk', live: true, alpha: 1 - ease((l - 11) / 1) }),
    { kind: 'spheres', material: 'glass', channel: 2, points: [spiral(l, 2.1, 0.45)], radius: 0.12, g: 40, from: 1 },
    words('5', [...spiral(l, 2.1, 0.45, POOL_Y + 0.5)], { h: 0.2, font: 'mono', ink: 'chalk', live: true, from: 1 }),
    { kind: 'slab', material: 'chalk', channel: 2, pos: [...spiral(l, 4.2, -0.1 - 0.05 * Math.max(0, l - 16), POOL_Y + 0.2 + 0.06 * Math.max(0, l - 16))], size: [0.42, 0.28, 0.04], g: 40, from: 2 },
    words('NO', [...spiral(l, 4.2, -0.1 - 0.05 * Math.max(0, l - 16), POOL_Y + 0.62 + 0.06 * Math.max(0, l - 16))], { h: 0.2, font: 'mono', ink: 'gold', live: true, from: 2 }),
    ...plate([0, 1.75, 0], ['MU-LOOP: try 0, 1, 2 …', 'no ceiling'], { h: 0.2, pad: 0.34, g: 110, mat: 'stone', live: true }),
  ];
}

// ---- scene 2: the centrifuge -----------------------------------------------------------------------------------------------
const TUBES = 8;
function centrifuge(l) {
  const spin = l * 2.4 * (1 - ease((l - 10) / 2)); const out = [
    { kind: 'disc', material: 'brass', channel: 2, pos: [0, -1.1, 0], rot: [Math.PI / 2, 0, spin], radius: 1.35, thick: 0.1, g: 140, to: 2 },
    { kind: 'bar', material: 'brass', channel: 2, a: [0, -1.8, 0], b: [0, -1.1, 0], thick: 0.08, g: 30, to: 2 },
  ];
  for (let k = 0; k < TUBES; k += 1) {
    const a = (k / TUBES) * Math.PI * 2 + spin; const c = [Math.cos(a) * 1.05, -1.0, Math.sin(a) * 1.05]; const halts = k % 2 === 0;
    out.push({ kind: 'bar', material: 'glass', channel: 2, a: c, b: [c[0], c[1] + 0.85, c[2]], thick: 0.1, g: 30, to: 2 });
    if (halts) out.push(cloud('sand', [c[0], c[1] + 0.12, c[2]], [0.1, 0.18, 0.1], { g: 40, to: 2, seed: k }));
    else out.push(cloud('light', [c[0], c[1] + 0.45, c[2]], [0.1, 0.7, 0.1], { g: 40, to: 2, seed: k }));
  }
  out.push(...plate([0, 1.5, 0], ['2-state machines, blank tape', `${fmt(MACH.length)} spun: ${fmt(HALT.length)} halt`], { h: 0.18, pad: 0.3, g: 110, mat: 'stone', live: true, to: 2 }));
  // the dowsing rod over TORTOISE?
  out.push({ kind: 'tubes', material: 'root', channel: 2, paths: [[[-0.9, 0.3, 0], [0, -0.35 - 0.12 * Math.sin(l * 2.2), 0.1]], [[0.9, 0.3, 0], [0, -0.35 - 0.12 * Math.sin(l * 2.2), 0.1]], [[0, -0.35 - 0.12 * Math.sin(l * 2.2), 0.1], [0, -0.95 - 0.12 * Math.sin(l * 2.2), 0.2]]], thick: 0.05, g: 160, from: 2 });
  out.push(...plate([0, -1.55, 0], ['TORTOISE?'], { h: 0.22, pad: 0.3, g: 80, from: 2 }));
  out.push(...plate([0, 1.45, 0], ['if a tester existed:', 'halts on every even N: all Tortoise', 'Goldbach, Collatz: settled'], { h: 0.15, pad: 0.3, g: 120, mat: 'stone', ink: 'chalk', live: true, from: 2, inks: ['gold', 'chalk', 'chalk'] }));
  return out;
}

// ---- scene 3: the program and its number ------------------------------------------------------------------------------------
const CODE_LINES = [FIRST_CODE.slice(0, 6).join(' '), FIRST_CODE.slice(6, 12).join(' '), '…', FIRST_CODE.slice(-6).join(' ')];
function code(l) {
  const feed = 0;
  return [
    ...plate([0, 1.55, 0], FIRST_BLUE, { h: 0.17, mat: 'stone', ink: 'chalk', pad: 0.3, g: 140 }),
    ...plate([0, 0.1 - feed * 0.3, 0.1], CODE_LINES, { h: 0.17, mat: 'iron', ink: 'gold', pad: 0.3, g: 140, from: 1 }),
    { kind: 'bar', material: 'brass', channel: 2, a: [0, -0.75, 0.1], b: [0, -1.05, 0.1], thick: 0.05, g: 20, from: 2 },
    ...plate([0, -1.45, 0], ['TERMINATOR?'], { h: 0.22, mat: 'iron', ink: 'gold', pad: 0.36, g: 90, from: 2 }),
  ];
}

// ---- scene 4: green to red ----------------------------------------------------------------------------------------------------
const SIEVE_Y = -1.3;
const C = 0.36; const CX = (n) => -1.1 + n * (C + 0.04); const CY = (k, y0) => y0 - k * (C + 0.04);
function red(l) {
  const out = [];
  GREEN8.forEach((p, k) => {
    out.push(words(p, [CX(0) - 0.45, CY(k, 1.9), 0.1], { h: 0.14, font: 'mono', ink: 'leaf', to: 1 }));
    for (let n = 0; n < 8; n += 1) {
      const v = runGreen(p, n); const isD = n === k;
      out.push(...tile([CX(n), CY(k, 1.9), 0], v === null ? ' ' : String(v), { size: C, ink: isD ? 'gold' : 'leaf', mat: v === null ? 'glass' : 'stone', g: 10, to: 1, alpha: v === null ? 0.35 : 1 }));
    }
  });
  out.push({ kind: 'grid', material: 'brass', channel: 2, pos: [0.3, SIEVE_Y, 0], rot: [-Math.PI / 2 + 0.6, 0, 0], z: 0, xs: Array.from({ length: 11 }, (_, k) => -1.4 + k * 0.28), ys: Array.from({ length: 4 }, (_, k) => -0.42 + k * 0.28), thick: 0.025, g: 160, to: 2 });
  RED6.forEach((p, k) => {
    out.push(words(p, [CX(0) - 0.45, CY(k, 1.6), 0.1], { h: 0.15, font: 'mono', ink: 'rust', from: 1 }));
    for (let n = 0; n < 6; n += 1) {
      const v = runGreen(p, n); const isD = n === k;
      out.push(...tile([CX(n), CY(k, 1.6), 0], String(v), { size: C, ink: isD ? 'gold' : 'rust', g: 10, from: 1 }));
    }
  });
  out.push(words('new', [CX(0) - 0.45, CY(6.4, 1.6), 0.1], { h: 0.15, ink: 'gold', from: 2 }));
  REDDIAG.slice(0, 6).forEach((v, n) => out.push(...tile([CX(n), CY(6.4, 1.6), 0.08], String(v), { size: C, mat: 'brass', ink: 'gold', from: 2, g: 10 })));
  out.push({ kind: 'tubes', material: 'thread', channel: 2, paths: [[[CX(0) - 0.2, CY(0, 1.6) + 0.2, -0.1], [CX(7.5), CY(7.5, 1.6), -0.1]]], thick: 0.025, g: 80, from: 2 });
  return out;
}

// ---- scene 5: rivers to one sea ------------------------------------------------------------------------------------------------
const PEAKS = [[-1.6, 1.6], [0.1, 1.95], [1.7, 1.5]];
function rivers(l) {
  const out = [
    { kind: 'water', material: 'water', channel: 1, pos: [0, -1.55, 0.3], radius: 2.2, ripple: [0, 0, 0, 0.3], g: 260 },
  ];
  PEAKS.forEach(([x, y], i) => {
    out.push({ kind: 'slab', material: 'stone', channel: 1, pos: [x, y - 0.25, -0.6], size: [0.9, 0.5, 0.5], rot: [0, 0, 0.785], g: 60, to: 3 });
    out.push(trail('water', [[x, y - 0.1, -0.4], [x * 0.8, 0.4, -0.1], [x * 0.4, -0.7, 0.1], [x * 0.2, -1.5, 0.3]], { g: 180, k: 0.9, to: 3 }));
  });
  out.push({ kind: 'tubes', smooth: SMOOTH_ROD, material: 'brass', channel: 2, paths: [[[1.9, -1.45, 0.3], [2.1, 0.1, 0.1], [1.6, 0.4, 0.1], [1.2, -0.3, 0.2], [0.8, -1.45, 0.3]]], thick: 0.04, g: 80, from: 1 });
  // three tide marks on a pillar
  out.push({ id: 'rivers-pillar-post', kind: 'bar', material: 'stone', channel: 1, a: [-2.0, -1.55, 0.6], b: [-2.0, 0.3, 0.6], thick: 0.12, g: 50, from: 2 });
  [['1', -1.2], ['2', -0.75], ['3', -0.3]].forEach(([n, y]) => {
    out.push({ id: `rivers-pillar-mark${n}`, kind: 'bar', material: 'chalk', channel: 2, a: [-2.18, y, 0.62], b: [-1.82, y, 0.62], thick: 0.02, g: 12, from: 2 });
    out.push(words(n, [-1.7, y, 0.7], { h: 0.16, font: 'mono', ink: 'chalk', from: 2 }));
  });
  out.push(...plate([0.2, 1.3, 0.2], ['primitive recursive  n + 1', `general  A(2, 2) = ${ackermann(2, 2)}`, 'partial  TORTOISE?'], { h: 0.15, pad: 0.3, g: 110, mat: 'stone', ink: 'chalk', live: true, from: 3, inks: ['gold', 'chalk', 'chalk'] }));
  return out;
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  mu: [[0, [0, 0.2, 0], 4.8]],
  centrifuge: [[0, [0, 0.2, 0], 4.8]],
  code: [[0, [0, 0.2, 0], 4.6]],
  red: [[0, [0, 0.4, 0], 4.6]],
  rivers: [[0, [0, 0.3, 0], 5.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d7',
  title: 'FlooP, the stopping test and GlooP',
  scenes: [
    {
      id: 'mu', dur: 28, title: 'The whirlpool',
      beats: [
        { at: 0.4, say: 'Take BlooP and free its loops: FlooP, with MU-LOOPs that have no ceiling.' },
        { at: 4.6, say: `Test wondrousness: the drop of 27 reaches 1 after ${W27.steps} steps: YES.` },
        { at: 9.0, say: 'A path that falls into a cycle missing 1 would mean NO.' },
        { at: 13.2, say: `Under 3n − 1, 5 circles: ${W5.cycle.join(', ')}. NO.` },
        { at: 17.4, say: 'A path that climbs for ever: OUTPUT holds NO, sealed, and never read.' },
        { at: 21.8, say: 'No real number is known to climb or circle: every start to 1,000 drains.' },
      ],
      camera: [at(1, [0, 1.0, 7.6], [0, 0.0, 0], 4.8), at(28, [0.3, 1.3, 7.4], [0, -0.1, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 13.0, dur: 1.0, lift: 0.2 }, { at: 17.2, dur: 1.0, lift: 0.2 }],
    },
    {
      id: 'centrifuge', dur: 26, title: 'Terminators and nonterminators',
      beats: [
        { at: 0.4, say: 'A terminator halts on every input; a nonterminator runs for ever on some.' },
        { at: 4.6, say: `Spin every two-state machine on a blank tape: ${fmt(HALT.length)} of ${fmt(MACH.length)} settle.` },
        { at: 8.8, say: `None halts after step ${HALT_MAX}; the rest never will. Small machines can be sorted.` },
        { at: 13.0, say: 'A tester for all FlooP programs would be a dowsing rod for number theory.' },
        { at: 17.2, say: 'Hand it TORTOISE?, never run: halts for all means every even number qualifies.' },
        { at: 21.4, say: 'A tool that settles Goldbach and Collatz at once should make us suspicious.' },
      ],
      camera: [at(1, [0, 0.9, 7.6], [0, 0.0, 0], 4.8), at(26, [0.3, 0.6, 7.4], [0, 0.0, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 4.6, dur: 1.0, lift: 0.2 }, { at: 12.8, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'code', dur: 22, title: 'A program as a number',
      beats: [
        { at: 0.4, say: 'A tester takes numbers; programs become numbers by Gödel numbering.' },
        { at: 4.6, say: 'Each character is 900 plus its place: D 904, E 905, period 955.' },
        { at: 8.8, say: 'TERMINATOR? would answer YES when its input codes a program that always halts.' },
        { at: 13.0, say: 'Feed a program its own number: a finite number, no endless quotes.' },
        { at: 17.2, say: 'Turing did it rigorously; the book completes the trick in Chapter XIV.' },
      ],
      camera: [at(1, [0, 0.4, 7.4], [0, 0.1, 0], 4.6), at(22, [0.2, 0.3, 7.2], [0, 0.0, 0], 4.6)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 4.4, dur: 1.4, lift: 0.3 }, { at: 8.6, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'red', dur: 28, title: 'Green, then red',
      beats: [
        { at: 0.4, say: 'Catalogue the FlooP programs as before: the Green Programs.' },
        { at: 4.6, say: 'Some never halt on some inputs: their rows have holes.' },
        { at: 8.8, say: 'At a hole on the diagonal, Greendiag has no value: no contradiction.' },
        { at: 13.0, say: 'Assume a termination tester, and sieve out every program with a hole.' },
        { at: 17.2, say: 'The survivors are Red Programs; Reddiag, one plus the diagonal, is in no row.' },
        { at: 21.6, say: 'So Reddiag is computable by us, yet by no FlooP program at all.' },
      ],
      camera: [at(1, [0, 0.7, 7.6], [0, 0.4, 0], 4.6), at(28, [0.2, 0.5, 7.4], [0, 0.3, 0], 4.6)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 12.8, dur: 1.8, lift: 0.4 }, { at: 17.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'rivers', dur: 28, title: 'Rivers to one sea',
      beats: [
        { at: 0.4, say: 'GlooP, FlooP unchained? No stronger language has ever been found.' },
        { at: 4.6, say: 'Languages from different designs prove equal in power, like rivers reaching one sea.' },
        { at: 8.8, say: 'So the shaky pillar falls: no termination tester exists.' },
        { at: 13.0, say: 'Church–Turing thesis: what a human can compute, FlooP can. A belief, not a theorem.' },
        { at: 17.4, say: 'Turing\'s own proof needs no thesis: a tester in FlooP would compute Reddiag.' },
        { at: 21.8, say: 'Primitive recursive, inside general recursive, inside partial recursive.' },
      ],
      camera: [at(1, [0, 0.8, 7.8], [0, 0.0, 0], 5.0), at(28, [0.3, 0.6, 7.6], [0, 0.0, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 1.0, lift: 0.2 }, { at: 12.8, dur: 1.2, lift: 0.2 }, { at: 21.6, dur: 1.2, lift: 0.3 }],
    },
  ],
}, PHONE));

const SETS = {
  mu: set('mu', mu, (l) => [
    lab('brk', 'no real number is known to circle or climb for ever', [0, 2.6, 0.2], { tone: 'dim', alpha: win(l, 22, 22.8) }),
    lab('rec', 'Collatz: checked to about 2.95 × 10²⁰ (Wikipedia)', [0, -2.35, 0.8], { tone: 'light', alpha: win(l, 23, 23.8) }),
  ]),
  centrifuge: set('centrifuge', centrifuge, (l) => [
    lab('bb', `two states: the longest run that halts is ${HALT_MAX} steps (Busy beaver, Wikipedia)`, [0, 2.45, 0.2], { tone: 'light', alpha: win(l, 9.2, 10, 12.4, 12.8) }),
    lab('brk', 'the machine that spins them is the assumption under attack', [0, 2.45, 0.2], { tone: 'dim', alpha: win(l, 21.6, 22.4) }),
  ]),
  code: set('code', code, (l) => [
    lab('len', `${FIRST_CODE.length} characters: a number of ${FIRST_CODE.length * 3} digits`, [0, 2.4, 0.2], { tone: 'gold', alpha: win(l, 5, 5.8, 12.6, 13) }),
    lab('brk', 'the self-input trick is completed only in Chapter XIV', [0, 2.4, 0.2], { tone: 'dim', alpha: win(l, 17.4, 18.2) }),
  ]),
  red: set('red', red, (l) => [
    lab('model', 'a toy: N, S, D and W, a loop that never ends on an odd value', [0, 2.45, 0.2], { tone: 'light', alpha: win(l, 4.8, 5.6, 12.4, 12.8) }),
    lab('brk', 'GlooP is ruled out under the Church–Turing thesis, not by the picture', [0, 2.45, 0.2], { tone: 'dim', alpha: win(l, 21.8, 22.6) }),
    lab('toy', 'in this toy halting is decidable; in FlooP it is not', [0, -2.4, 0.6], { tone: 'gold', alpha: win(l, 13.2, 14, 20.8, 21.4) }),
  ]),
  rivers: set('rivers', rivers, (l) => [
    lab('same', `20 functions, bounded loops against free searches, inputs 0 to 30: all agree`, [0, 2.55, 0.2], { tone: 'gold', alpha: win(l, 5, 5.8, 12.4, 12.8) }),
    lab('tides', '1 human → machine · 2 machine → FlooP · 3 human → FlooP', [0, 2.55, 0.2], { tone: 'light', alpha: win(l, 13.4, 14.2, 21.2, 21.6) }),
    lab('brk', 'sea level is a belief; Turing\'s argument needs no such belief', [0, 2.55, 0.2], { tone: 'dim', alpha: win(l, 22, 22.8) }),
  ]),
};

// What holds it all up (ep11-stand-i.js): thin iron rods behind the plates, under the drain, the sieve, the peaks, the pillar and
// the brass loop, and two wires that hang the dowsing rod from the plate above it, on the channel of what they hold.
// a peak is a 0.9 x 0.5 slab turned 45 degrees: its lowest corner lies 0.14 left of its middle
const PEAK_LOW = -0.707 * (0.45 - 0.25);
const RIDES = 'a drop riding the whirlpool: the water carries it (the scene check leaves liquids out)';
const TABLE = 'a cell of the catalogue\'s table of outputs: a diagram of values, not a built thing';
const STOOD = {
  mu: stood(SETS.mu, (ps) => holdUp(ps, {
    mu1: (p) => legsAt('mu-drain', p, [[0, 0]]),
    mu3: () => RIDES, mu5: () => RIDES,
    mu7: () => 'the sealed NO a climbing path carries: it rides the water, then rises with the climb, a picture of it',
    mu9: (p) => rodsAt('mu-plate', p, [-1.2, 1.2]),
  })),
  centrifuge: stood(SETS.centrifuge, (ps) => {
    const hang = ps.find((p) => p.id === 'centrifuge24'); const top = hang ? bounds(hang).lo[1] : 1.03;
    return holdUp(ps, {
      centrifuge18: (p) => rodsAt('centrifuge-plate', p, [-1.45, 1.45]),
      centrifuge24: (p) => rodsAt('centrifuge-tester', p, [-1.45, 1.45]),
      centrifuge21: (p) => [-0.9, 0.9].map((x, k) => rod(`centrifuge-dowse-wire${k}`, [x, top, 0], p, { floorY: 0.3, thick: 0.012 })),
    });
  }),
  code: stood(SETS.code, (ps) => holdUp(ps, {
    code0: (p) => rodsAt('code-blue', p, [-1.25, 1.25]),
    code4: (p) => rodsAt('code-number', p, [-1.06, 1.06]),
    code9: () => 'the feed: a brass arrow from the number into the tester, a diagram of the input',
    code10: (p) => rodsAt('code-tester', p, [-0.62, 0.62]),
  })),
  red: stood(SETS.red, (ps) => ps.map((p) => (p.kind === 'slab' ? { ...p, float: TABLE } : p.kind === 'tubes' ? { ...p, float: 'the red diagonal of the table, drawn as a thread' } : p))
    .concat(ps.filter((p) => p.kind === 'grid').flatMap((p) => [-0.9, 1.5].map((x, k) => rod(`red-sieve-leg${k}`, [x, SIEVE_Y, 0], p))))),
  rivers: stood(SETS.rivers, (ps) => holdUp(ps, {
    rivers1: (p) => legsAt('rivers-peak0', p, [[PEAKS[0][0] + PEAK_LOW, -0.6]]),
    rivers3: (p) => legsAt('rivers-peak1', p, [[PEAKS[1][0] + PEAK_LOW, -0.6]]),
    rivers5: (p) => legsAt('rivers-peak2', p, [[PEAKS[2][0] + PEAK_LOW, -0.6]]),
    rivers7: (p) => legsAt('rivers-loop', p, [[1.9, 0.3], [0.8, 0.3]]),
    'rivers-pillar-post': (p) => legsAt('rivers-pillar-base', p, [[-2.0, 0.6]], { thick: 0.05 }),
    rivers15: (p) => rodsAt('rivers-plate', p, [-0.59, 0.99]),
  })),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Spinning and draining', anchors: Object.freeze([
  Object.freeze({ noun: 'eddy', shares: 'a turning current that may or may not let a drop go' }),
  Object.freeze({ noun: 'seal', shares: 'a number pressed in gold that names a whole text' }),
  Object.freeze({ noun: 'sieve', shares: 'a mesh that keeps rows without holes and drops the rest' }),
  Object.freeze({ noun: 'river', shares: 'water from different mountains reaching one sea' }),
]) });

export const PROOFS = Object.freeze({
  'floop.mu': P('the MU-LOOP test with a record of values: every start 1 to 1,000 says YES under 3n + 1 (27 after 111 steps; others up to 30 within 23); under 3n - 1, 5 says NO on its cycle; doubling gives no answer within 500 steps', () => {
    const r = every(UP1000, (x) => x.out === 'YES' || 'not wondrous');
    if (!r.ok) return r;
    const others = Array.from({ length: 30 }, (_, i) => i + 1).filter((n) => n !== 27).every((n) => wondrousTest(n).steps <= 23);
    return W27.steps === 111 && others && W5.out === 'NO' && W5.cycle.join() === '5,14,7,20,10' && wondrousTest(3, 'double', 500).out === 'RUNNING' ? r : fail(r.cases, 'branches');
  }, { cases: 1000, domain: 'starts 1 to 1,000' }),
  'floop.machines': P('all 20,736 two-state, two-symbol machines on a blank tape: those that halt do so within 6 steps, and none halts between step 7 and step 100', () => {
    const ok = MACH.length === 12 ** 4 && HALT.every((m) => m.steps <= 6) && MACH.filter((m) => !m.halts).every((m) => m.steps === 100);
    return ok ? { ok: true, cases: MACH.length } : fail(MACH.length, 'a late halt');
  }, { cases: 20736, domain: 'every 2-state, 2-symbol machine' }),
  'floop.code': P('the codons of the first Blue Program: 900 plus each character\'s place in the 56-letter alphabet; it begins 904 905 906 909 914 905 and ends 905 914 904 955, 54 codons in all', () => {
    const ok = FIRST_CODE.length === 54 && FIRST_CODE.slice(0, 6).join(' ') === '904 905 906 909 914 905' && FIRST_CODE.slice(-4).join(' ') === '905 914 904 955' && FIRST_CODE.every((c) => c >= 901 && c <= 956);
    return ok ? { ok: true, cases: 54 } : fail(54, 'codons');
  }, { cases: 54, domain: 'the 54 characters of the first Blue Program' }),
  'floop.red': P('in the toy: the tester agrees with running every green program of up to 4 letters on inputs 0 to 15; Greendiag has a hole at 7; Reddiag over the first 30 red programs differs from each at its own index', () => {
    const progs = greenCatalogue(340);
    const r = every(progs, (p) => haltsEverywhere(p) === Array.from({ length: 16 }, (_, n) => runGreen(p, n) !== null).every(Boolean) || p);
    if (!r.ok) return r;
    if (greendiag(GREEN8, 7) !== null) return fail(r.cases, 'no hole at 7');
    const d = every(RED30.map((p, k) => [p, k]), ([p, k]) => REDDIAG[k] !== runGreen(p, k) || k);
    return d.ok ? { ok: true, cases: r.cases + d.cases } : d;
  }),
  'floop.rivers': P('20 functions (MINUS and REMAINDER by 1 to 10) computed by bounded BlooP loops and by free MU-searches agree on every input 0 to 30', () => {
    const cases = []; FUNCS.forEach((f, i) => { for (let n = 0; n <= 30; n += 1) cases.push([i, n]); });
    return every(cases, ([i, n]) => FUNCS[i].bounded(n) === FUNCS[i].free(n) || FUNCS[i].name);
  }, { cases: 620, domain: '20 functions on inputs 0 to 30' }),
});

export const CAST = Object.freeze([
  part('an unbounded loop', 'whirlpool', 'water', 'mu', 'a MU-LOOP with no ceiling', 'drops circling a drain marked 1', 'floop.mu',
    'real whirlpools subside; no real number is known to circle or climb for ever'),
  part('a termination tester', 'flywheel', 'glass', 'centrifuge', 'sorting programs into terminators and nonterminators', 'glass tubes spun on a brass flywheel; terminators settle', 'floop.machines',
    'the machine that spins them is the assumption under attack; small machines can be sorted, all FlooP programs cannot'),
  part('a program as a number', 'seal', 'gold', 'code', 'codons give each program one number', 'the program carved in stone beside its number in gold', 'floop.code',
    'the self-input trick is completed only in Chapter XIV'),
  part('the fourth filter', 'sieve', 'brass', 'red', 'keep only programs that halt on every input', 'a brass sieve green rows with holes fall through', 'floop.red',
    'in the toy the sieve can be built; for FlooP it cannot, and GlooP is ruled out only under the thesis'),
  part('the Church–Turing thesis', 'river', 'stone', 'rivers', 'languages from different designs reach the same power', 'rivers from different mountains reaching one sea', 'floop.rivers',
    'sea level is a belief; Turing\'s argument needs no such belief'),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Collatz conjecture; Busy beaver; Halting problem; Church–Turing thesis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Halting_problem',
  note: 'A deep dive of episode 11. Captions are original; paths, machines, codons and the green toy are computed (js/core/geb/floop-cinema.js); the green language is our own toy, in which halting happens to be decidable; the Collatz bound is stated from Wikipedia.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX });
