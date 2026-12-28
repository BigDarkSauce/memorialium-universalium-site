/**
 * Episode 11, deep dive 6: "Which candles can be cut, and saying against proving" (plan s4.dv18; answers in
 * docs/rebuild/geb-study/phase3/ch13.md, "Primitive recursive functions, and the Goldbach test" and "Expressing and
 * representing"). It branches from the tests.
 *   goldbach  GOLDBACH?[10] as the chapter gives it: c = 2 (2 and 8: no), c = 3 (3 and 7: yes); NO for 1, 2, 11, 17, 23,
 *             27, 29 up to 30; the conjecture itself is open, checked to about 4 x 10^18.
 *   rack      candles cut at once (FACTORIAL, REMAINDER, FIBO, PRIME-BEYOND) and candles set aside (PERFECT[n], wondrous,
 *             TORTOISE?); FERMAT? moves across, since Wiles.
 *   seven     the seven meta-tests on a plate of iron, their candles lit only where a bound is known.
 *   gates     iron gates with signs; brass keys open the true sums and seal the false ones (pq, 1,000 triples both ways);
 *             one gate has a sign and no key.
 *   nokey     keys circling the gate of theorem-numbers for ever: proof-pair represented, theoremhood expressed only.
 * Values from js/core/geb/bloopi-cinema.js (the procedures), meta-cinema.js and power-cinema.js.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { call, truth } from '../../core/geb/bloopi-cinema.js';
import { tortoisePair, tortoise, miuDecode, miuWellFormed, miuProofPair, miuTheorem, tntDecode, closedTruth, perfect, isPrime } from '../../core/geb/meta-cinema.js';
import { pqTheorems, pqString, pqTruth } from '../../core/geb/power-cinema.js';
import { successors } from '../../core/geb/miu.js';
import { set, plate, tile, words, floor, cloud, flame, every, at, lab, win, ease } from './ep11-parts.js';
import { stood, holdUp, rodsAt, legsAt, phonedPlay } from './ep11-stand-i.js';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const G10 = call('GOLDBACH?', [10]);
const G_NO = Array.from({ length: 30 }, (_, k) => k + 1).filter((n) => call('GOLDBACH?', [n]).out === 'NO');
const RACK = [
  ['FACTORIAL[4]', call('FACTORIAL', [4]).out], ['REMAINDER[24,7]', call('REMAINDER', [24, 7]).out], ['FIBO[9]', call('FIBO', [9]).out], ['PRIME-BEYOND[33]', call('PRIME-BEYOND', [33]).out],
];
const ASIDE = [['PERFECT[2]', perfect(2)], ['WONDROUS?', '?'], ['TORTOISE?', '?']];
const PQ = pqTheorems(40);
const SEVEN = [
  ['TORTOISE-PAIR? 5,1742', tortoisePair(5, 1742) ? 'YES' : 'NO', true],
  ['TORTOISE? 1742', tortoise(1742).found ? 'YES' : 'NO', false],
  ['MIU-WELL-FORMED? 310', miuDecode(310), true],
  ['MIU-PROOF-PAIR? …301', miuProofPair('3131131111301', '301') ? 'YES' : 'NO', true],
  ['MIU-THEOREM? 311', miuDecode(311), false],
  ['TNT-THEOREM? 666111666', tntDecode(666111666), false],
  ['FALSE? 123666111666', tntDecode(123666111666), false],
];

// ---- scene 1: GOLDBACH?[10] --------------------------------------------------------------------------------------------------
const pair = (y, c, n, from) => {
  const a = c; const b = n - c; const ok = isPrime(a) && isPrime(b);
  return [
    words(`c = ${c}`, [-1.75, y, 0], { h: 0.2, font: 'mono', ink: 'chalk', from, align: 'left' }),
    ...tile([-0.35, y, 0], String(a), { size: 0.5, mat: isPrime(a) ? 'brass' : 'stone', ink: isPrime(a) ? 'gold' : 'chalk', from, g: 24 }),
    words('+', [0.15, y, 0.1], { h: 0.24, font: 'mono', ink: 'chalk', from }),
    ...tile([0.65, y, 0], String(b), { size: 0.5, mat: isPrime(b) ? 'brass' : 'stone', ink: isPrime(b) ? 'gold' : 'chalk', from, g: 24 }),
    words(ok ? 'YES' : 'no', [1.55, y, 0], { h: 0.24, font: 'mono', ink: ok ? 'gold' : 'chalk', from }),
  ];
};
function goldbach(l) {
  return [
    ...plate([0, 1.75, 0], ['GOLDBACH?[10]', `at most 10 passes`], { h: 0.2, pad: 0.36, g: 120, mat: 'stone', live: true }),
    ...pair(0.65, 2, 10, 1), ...pair(-0.15, 3, 10, 2),
    ...plate([0, -1.2, 0.1], [`${G10.loops[0].passes} passes: ${G10.out}, QUIT`], { h: 0.2, pad: 0.3, mat: 'stone', ink: 'gold', g: 90, from: 2 }),
  ];
}

// ---- scene 2: the rack --------------------------------------------------------------------------------------------------------
const RX = (i) => -1.65 + i * 1.1; const AX = (i) => -1.65 + i * 1.1; const UP = 0.75; const LO = -0.85;
const two = (name) => { const k = name.indexOf('['); return k < 0 ? [name, ''] : [name.slice(0, k), name.slice(k)]; };
function rack(l) {
  const move = ease((l - 21.6) / 2.2);
  const out = [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, UP, 0], size: [4.6, 0.18, 0.9], g: 120 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, LO, 0], size: [4.6, 0.18, 0.9], g: 120 },
  ];
  const label = (x, y, name, v, from, ink = 'gold') => { const [a1, a2] = two(name); const f = from !== undefined ? { from } : {}; return [
    words(a1, [x, y - 0.27, 0.5], { h: 0.12, font: 'mono', ink: 'chalk', ...f }),
    words(`${a2}${a2 ? ' ' : ''}= ${v}`, [x, y - 0.47, 0.5], { h: 0.14, font: 'mono', ink, ...f })]; };
  RACK.forEach(([name, v], i) => {
    const top = UP + 0.09 + 0.3 + 0.12 * Math.min(6, String(v).length * 2);
    out.push({ kind: 'bar', material: 'wax', channel: 2, a: [RX(i), UP + 0.09, 0], b: [RX(i), top, 0], thick: 0.09, g: 40 });
    out.push(flame([RX(i), top + 0.02, 0], { g: 70, h: 0.25, w: 0.06, from: 1 }));
    out.push(...label(RX(i), UP, name, v));
  });
  ASIDE.forEach(([name, v], i) => {
    out.push({ kind: 'bar', material: 'wax', channel: 2, a: [AX(i), LO + 0.09, 0], b: [AX(i), LO + 0.85, 0], thick: 0.09, g: 40, from: 2 });
    out.push(...label(AX(i), LO, name, v, 2, v === '?' ? 'chalk' : 'gold'));
  });
  out.push({ kind: 'bar', material: 'wax', channel: 2, a: [AX(3), LO + 0.09, 0], b: [AX(3), LO + 0.85 - 0.6 * move, 0], thick: 0.09, g: 40, from: 3 });
  out.push(flame([AX(3), LO + 0.85 - 0.6 * move + 0.02, 0], { g: 70, h: 0.25, w: 0.06, from: 4 }));
  out.push(words('FERMAT?', [AX(3), LO - 0.27, 0.5], { h: 0.12, font: 'mono', ink: 'chalk', from: 3 }));
  out.push(words('NO for N ≥ 3', [AX(3), LO - 0.47, 0.5], { h: 0.13, font: 'mono', ink: 'gold', from: 4 }));
  return out;
}

// ---- scene 3: the seven ------------------------------------------------------------------------------------------------------
const SX = (i) => -1.5 + i * 0.5;
function seven(l) {
  return [
    floor(4.6, 2.0, -1.55),
    ...plate([0, 1.35, -0.1], SEVEN.map(([q, a], i) => `${i + 1} ${q.padEnd(23)} ${a}`), { h: 0.15, gap: 1.5, pad: 0.35, g: 220, mat: 'stone', live: true, inks: SEVEN.map(([, , b]) => (b ? 'gold' : 'chalk')) }),
    ...SEVEN.flatMap(([, , bounded], i) => [
      { kind: 'bar', material: 'wax', channel: 2, a: [SX(i), -1.4, 0], b: [SX(i), -0.3 - (i === 6 ? 0.35 : 0), 0], thick: 0.085, g: 36 },
      ...(bounded ? [flame([SX(i), -0.28, 0], { g: 80, h: 0.28, w: 0.06 })] : []),
      words(String(i + 1), [SX(i), -1.55, 1.05], { h: 0.16, font: 'mono', ink: bounded ? 'gold' : 'chalk' }),
    ]),
  ];
}

// ---- scene 4: gates, signs and keys ---------------------------------------------------------------------------------------------
const SIGNS = [[2, 3, 5], [2, 3, 6], [4, 4, 8], [1, 5, 7]];
const GW = 0.8; const GXL = (i) => -1.85 + i * 0.95;
function gates(l) {
  const out = [floor(4.8, 2.2, -1.95)];
  SIGNS.forEach(([x, y, z], i) => {
    const thm = PQ.has(pqString(x, y, z)); const open = thm ? ease((l - 9.4 - i * 0.4) / 1.6) : 0;
    out.push({ kind: 'grid', material: 'iron', channel: 2, pos: [GXL(i), -0.85, 0], rot: [0, -1.25 * open, 0], z: 0, xs: Array.from({ length: 5 }, (_, k) => k * (GW / 4)), ys: Array.from({ length: 6 }, (_, k) => -0.9 + k * 0.36), thick: 0.025, g: 120 });
    out.push(...plate([GXL(i) + GW / 2, 0.6, 0], [`${x}+${y}=${z}`], { h: 0.17, pad: 0.16, w: 0.9, mat: 'stone', ink: 'chalk', g: 50 }));
    out.push(words(pqString(x, y, z), [GXL(i) + GW / 2, 0.98, 0], { h: 0.09, font: 'mono', ink: 'chalk', from: 2 }));
    if (thm) out.push({ kind: 'bar', material: 'brass', channel: 2, a: [GXL(i) + GW / 2, -0.75, 0.25], b: [GXL(i) + GW / 2 + 0.3, -0.75, 0.25], thick: 0.035, g: 20, from: 1 });
    else out.push({ kind: 'disc', material: 'gold', channel: 2, pos: [GXL(i) + GW / 2, -0.85, 0.12], radius: 0.16, thick: 0.05, g: 30, from: 1 });
  });
  // the gate with a sign and no key
  out.push({ kind: 'grid', material: 'iron', channel: 2, pos: [-0.4, 1.35, -0.8], z: 0, xs: Array.from({ length: 5 }, (_, k) => k * 0.2), ys: Array.from({ length: 4 }, (_, k) => -0.3 + k * 0.2), thick: 0.02, g: 70, from: 3 });
  out.push(...plate([1.2, 1.45, -0.8], ['b is a', 'Tortoise number'], { h: 0.14, pad: 0.2, mat: 'stone', ink: 'gold', g: 60, from: 3 }));
  return out;
}

// ---- scene 5: the ring of keys ------------------------------------------------------------------------------------------------------
const KEYS = 9;
const KEY_WHY = 'keys circling the gate for ever: the picture of a search with no bound, drawn in the air';
function nokey(l) {
  const out = [
    { kind: 'grid', material: 'iron', channel: 2, pos: [-0.5, -1.3, 0], z: 0, xs: Array.from({ length: 6 }, (_, k) => k * 0.2), ys: Array.from({ length: 8 }, (_, k) => k * 0.2), thick: 0.03, g: 140 },
    ...plate([0, 0.45, 0.1], ['is a theorem-number'], { h: 0.17, pad: 0.24, mat: 'stone', ink: 'gold', g: 70 }),
  ];
  for (let k = 0; k < KEYS; k += 1) {
    const a = (k / KEYS) * Math.PI * 2 + l * 0.35; const c = [Math.cos(a) * 1.45, -0.6 + Math.sin(a) * 0.35, Math.sin(a) * 1.1];
    out.push({ id: `nokey-key${k}-shaft`, float: KEY_WHY, kind: 'bar', material: 'brass', channel: 1, a: c, b: [c[0] + 0.4 * Math.cos(a + 1.5), c[1], c[2] + 0.4 * Math.sin(a + 1.5)], thick: 0.045, g: 16 });
    out.push({ id: `nokey-key${k}-bow`, float: KEY_WHY, kind: 'disc', material: 'brass', channel: 1, pos: c, radius: 0.09, thick: 0.03, g: 10 });
  }
  out.push(...plate([0, 1.55, 0], ['proof-pair: represented', 'theoremhood: expressed only'], { h: 0.17, pad: 0.3, g: 110, from: 1, inks: ['gold', 'chalk'] }));
  return out;
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  goldbach: [[0, [0, 0.3, 0], 4.8]],
  rack: [[0, [0, 0.2, 0], 5.0]],
  seven: [[0, [0, 0.3, 0], 4.8]],
  gates: [[0, [0, 0.2, 0], 5.0], [13.0, [0, 0.0, 0], 3.75]],
  nokey: [[0, [0, 0.2, 0], 4.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d6',
  title: 'Which candles can be cut, and saying against proving',
  scenes: [
    {
      id: 'goldbach', dur: 25, title: 'GOLDBACH?[10]',
      beats: [
        { at: 0.4, say: 'What BlooP computes is primitive recursive; what its tests decide, too.' },
        { at: 4.6, say: 'GOLDBACH?[10]: try c = 2: is 2 prime, and 8? No.' },
        { at: 8.8, say: 'c = 3: 3 and 7, both prime. YES, and QUIT.' },
        { at: 13.0, say: 'Every split of N is tried within N passes: the test is bounded.' },
        { at: 17.2, say: 'Bounding each instance says nothing about all even numbers at once.' },
        { at: 21.2, say: 'Goldbach\'s conjecture is still open; checked by computer to about 4×10^18.' },
      ],
      camera: [at(1, [0, 0.5, 7.6], [0, 0.2, 0], 4.8), at(25, [0.2, 0.3, 7.4], [0, 0.1, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 4.6, dur: 1.2, lift: 0.2 }, { at: 8.8, dur: 1.2, lift: 0.2 }],
    },
    {
      id: 'rack', dur: 26, title: 'The rack of candles',
      beats: [
        { at: 0.4, say: 'Which candles can be cut before lighting? Ask each for its ceiling.' },
        { at: 4.6, say: 'FACTORIAL[4] = 24: four multiplications. REMAINDER[24, 7] = 3: at most 24 subtractions.' },
        { at: 8.8, say: 'FIBO[9] = 34: nine additions. PRIME-BEYOND[33] = 37: a prime lies below 66.' },
        { at: 13.0, say: `PERFECT[2] = ${perfect(2)}; but the next perfect number has no known ceiling.` },
        { at: 17.2, say: 'Wondrousness and TORTOISE? wait on the shelf: no bound is known to us.' },
        { at: 21.4, say: 'FERMAT? could be cut at last: since Wiles, NO for every N from 3.' },
      ],
      camera: [at(1, [0, 0.3, 7.8], [0, -0.1, 0], 5.0), at(26, [0.2, 0.2, 7.6], [0, -0.2, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 4.4, dur: 1.2, lift: 0.2 }, { at: 12.8, dur: 1.4, lift: 0.3 }, { at: 17.0, dur: 1.2, lift: 0.2 }, { at: 22.2, dur: 0.6, lift: 0.1 }],
    },
    {
      id: 'seven', dur: 26, title: 'Seven tests about systems',
      beats: [
        { at: 0.4, say: 'Seven tests turn statements about formal systems into statements about numbers.' },
        { at: 4.6, say: 'TORTOISE-PAIR?[5, 1742]: 5 and 1747 are both prime. YES, bounded.' },
        { at: 8.8, say: 'MIU-WELL-FORMED?[310]: the digits read MIU. YES.' },
        { at: 13.0, say: 'MIU-PROOF-PAIR?: 3131131111301 reads MI, MII, MIIII, MUI; every step legal.' },
        { at: 17.2, say: 'A proof-pair is checked line by line; theoremhood asks whether any proof exists.' },
        { at: 21.4, say: '666111666 reads 0=0. FALSE? concerns truth, which no formula can even express.' },
      ],
      camera: [at(1, [0, 0.4, 7.6], [0, 0.0, 0], 4.8), at(26, [0.2, 0.3, 7.4], [0, -0.1, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 17.0, dur: 1.2, lift: 0.2 }],
    },
    {
      id: 'gates', dur: 26, title: 'Signs and keys',
      beats: [
        { at: 0.4, say: 'To express a predicate is to translate it: a sign over a gate.' },
        { at: 4.6, say: 'To represent it, every true instance is a theorem, and every false one not.' },
        { at: 8.8, say: 'A key opens each true gate; a seal closes each false one.' },
        { at: 13.0, say: 'The pq-system represents addition: each true sum a theorem, each false sum none.' },
        { at: 17.2, say: 'But pq cannot even say \'is prime\' or \'there exists\'.' },
        { at: 21.4, say: 'TNT can express almost anything; what it represents measures its power.' },
      ],
      camera: [at(1, [0, 0.4, 7.8], [0, -0.1, 0], 5.0), at(26, [0.2, 0.5, 7.6], [0, 0.1, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 0.8, lift: 0.1 }, { at: 12.8, dur: 1.0, lift: 0.2 }, { at: 21.2, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'nokey', dur: 25, title: 'A gate with no key',
      beats: [
        { at: 0.4, say: 'TNT represents every predicate a BlooP test decides.' },
        { at: 4.6, say: 'Whatever a bounded computation settles, TNT can settle too.' },
        { at: 8.8, say: 'The general recursive ones too, the chapter assumes; it does not prove it.' },
        { at: 13.0, say: 'Is a theorem-number: TNT expresses it, as some proof-pair partner exists.' },
        { at: 17.2, say: 'Keys circle that gate for ever: Gödel\'s sentence is never settled.' },
        { at: 21.2, say: 'Proof-pair: bounded, represented. Theoremhood: unbounded, expressed only.' },
      ],
      camera: [at(1, [0, 0.5, 7.6], [0, 0.0, 0], 4.8), at(25, [0.4, 0.8, 7.2], [0, 0.0, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 21.0, dur: 1.4, lift: 0.3 }],
    },
  ],
}, PHONE));

const SETS = {
  goldbach: set('goldbach', goldbach, (l) => [
    lab('no', `as printed, N = 1 to 30: NO only for ${G_NO.join(', ')}`, [0, 2.45, 0.2], { tone: 'gold', alpha: win(l, 13.2, 14, 20.6, 21.2) }),
    lab('slip', 'the printed PRIME? calls 1 prime: a counterexample N with N − 1 prime would slip past', [0, 2.45, 0.2], { tone: 'dim', alpha: win(l, 21.4, 22.2) }),
  ]),
  rack: set('rack', rack, (l) => [
    lab('cut', 'cut at once', [-1.6, 1.0, 0.5], { tone: 'gold', alpha: win(l, 4.6, 5.4) }),
    lab('aside', 'set aside', [-1.6, -0.6, 0.5], { tone: 'light', alpha: win(l, 13, 13.8) }),
    lab('brk', 'hesitation means no bound known to us, not no bound', [0, 2.35, 0.2], { tone: 'dim', alpha: win(l, 17.4, 18.2) }),
  ]),
  seven: set('seven', seven, (l) => [
    lab('lit', 'lit: a bound is known · unlit: a search with no bound', [0, -1.25, 0.6], { tone: 'gold', alpha: win(l, 4.8, 5.6, 16.8, 17.4) }),
    lab('brk', 'FALSE? is listed like the others; Tarski\'s theorem says no formula expresses truth', [0, 2.6, 0.2], { tone: 'dim', alpha: win(l, 21.6, 22.4) }),
  ]),
  gates: set('gates', gates, (l) => [
    lab('pq', 'pq: 1,000 sums up to 10, theorem exactly when true, both ways', [0, -2.45, 0.6], { tone: 'gold', alpha: win(l, 13.2, 14, 20.8, 21.4) }),
    lab('brk', 'a sign is expression; only a key that also seals is representation', [0, 2.35, 0.2], { tone: 'dim', alpha: win(l, 9, 9.8, 12.6, 13) }),
    lab('std', 'the textbook asks more: each false instance\'s negation is a theorem', [0, 2.35, 0.2], { tone: 'dim', alpha: win(l, 17.4, 18.2) }),
  ]),
  nokey: set('nokey', nokey, (l) => [
    lab('brk', 'that TNT represents all of them is assumed here, not proved', [0, 2.45, 0.2], { tone: 'dim', alpha: win(l, 9, 9.8, 16.6, 17.2) }),
  ]),
};

// What holds it all up (ep11-stand-i.js): thin iron rods behind the plates and tiles, under the shelves, the floor, the gates,
// their keys and seals, on the channel of what they hold. Gate i's posts stand at its hinge and its latch.
const FLOOR_TOP = { seven: -1.4, gates: -1.8 };
const STOOD = {
  goldbach: stood(SETS.goldbach, (ps) => holdUp(ps, {
    goldbach0: (p) => rodsAt('goldbach-top', p, [-1.05, 1.05]),
    goldbach4: (p) => rodsAt('goldbach-tile2', p, [-0.45]), goldbach7: (p) => rodsAt('goldbach-tile8', p, [0.55]),
    goldbach11: (p) => rodsAt('goldbach-tile3', p, [-0.25]), goldbach14: (p) => rodsAt('goldbach-tile7', p, [0.75]),
    goldbach17: (p) => rodsAt('goldbach-out', p, [-0.85, 0.85]),
  })),
  rack: stood(SETS.rack, (ps) => holdUp(ps, {
    rack0: (p) => rodsAt('rack-upper', p, [-2.15, 2.15]),
    rack1: (p) => rodsAt('rack-lower', p, [-1.9, 1.9]),
  })),
  seven: stood(SETS.seven, (ps) => holdUp(ps, {
    seven0: (p) => legsAt('seven-floor', p, [[-2.1, -0.85], [2.1, -0.85], [-2.1, 0.85], [2.1, 0.85]]),
    seven1: (p) => rodsAt('seven-plate', p, [-1.3, 1.3], { floorY: FLOOR_TOP.seven }),
  })),
  gates: stood(SETS.gates, (ps) => holdUp(ps, {
    ...Object.fromEntries(SIGNS.flatMap((_, i) => [
      [`gates${2 + 5 * i}`, (p) => rodsAt(`gates-sign${i}`, p, [GXL(i) + 0.02, GXL(i) + GW - 0.02], { floorY: FLOOR_TOP.gates })],
      [`gates${5 + 5 * i}`, (p) => (p.kind === 'bar' ? legsAt(`gates-key${i}`, p, [[GXL(i) + GW / 2 + 0.28, 0.25]], { floorY: FLOOR_TOP.gates })
        : legsAt(`gates-seal${i}`, p, [[GXL(i) + GW / 2, 0.12]], { floorY: FLOOR_TOP.gates }))],
    ])),
    gates21: (p) => legsAt('gates-nokey', p, [[-0.38, -0.8], [0.38, -0.8]], { floorY: FLOOR_TOP.gates }),
    gates22: (p) => rodsAt('gates-tortoise', p, [0.7, 1.7], { floorY: FLOOR_TOP.gates }),
  })),
  nokey: stood(SETS.nokey, (ps) => holdUp(ps, {
    nokey0: (p) => legsAt('nokey-gate', p, [[-0.48, 0], [0.48, 0]]),
    nokey1: (p) => rodsAt('nokey-sign', p, [-0.8, 0.8]),
    nokey21: (p) => rodsAt('nokey-plate', p, [-1.04, 1.04]),
  })),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Signs, keys and shelves', anchors: Object.freeze([
  Object.freeze({ noun: 'scale', shares: 'two weights tried together for a sum' }),
  Object.freeze({ noun: 'wax', shares: 'candles cut to a height before they are lit' }),
  Object.freeze({ noun: 'lantern', shares: 'a flame lit only where a limit is known' }),
  Object.freeze({ noun: 'gate', shares: 'a sign painted on bars that a key may open' }),
  Object.freeze({ noun: 'key', shares: 'a key that opens the true gates and leaves the false shut' }),
]) });

const G_EVEN = Array.from({ length: 98 }, (_, k) => 6 + 2 * k);
export const PROOFS = Object.freeze({
  'meta.goldbach': P('GOLDBACH? as the chapter gives it: for N = 1 to 30, NO exactly at 1, 2, 11, 17, 23, 27, 29; for every even N from 6 to 200, YES exactly when N is a sum of two odd primes, within N passes', () => {
    if (G_NO.join() !== '1,2,11,17,23,27,29') return fail(30, G_NO.join());
    const r = every(G_EVEN, (n) => { const x = call('GOLDBACH?', [n]); let odd = false; for (let p = 3; p <= n / 2; p += 2) if (isPrime(p) && isPrime(n - p)) odd = true;
      return ((x.out === 'YES') === odd && x.loops[0].passes <= n) || n; });
    return r.ok ? { ok: true, cases: 30 + r.cases } : r;
  }, { cases: 128, domain: 'N = 1 to 30 and even N from 6 to 200' }),
  'meta.rack': P('FACTORIAL n = 0 to 10, FIBO n = 0 to 20, PRIME-BEYOND n = 1 to 12 (the next prime, below 2n + 1) match plain arithmetic; the first four perfect numbers are 6, 28, 496, 8128', () => {
    const cases = [...Array.from({ length: 11 }, (_, n) => ['f', n]), ...Array.from({ length: 21 }, (_, n) => ['b', n]), ...Array.from({ length: 12 }, (_, n) => ['p', n + 1])];
    const r = every(cases, ([k, n]) => {
      if (k === 'f') return call('FACTORIAL', [n]).out === truth.fact(n) || 'fact';
      if (k === 'b') return call('FIBO', [n]).out === truth.fibo(n) || 'fibo';
      const q = call('PRIME-BEYOND', [n]).out; let want = n + 1; while (!isPrime(want)) want += 1; return (q === want && q <= 2 * n + 1) || 'beyond';
    });
    return r.ok && [1, 2, 3, 4].map(perfect).join() === '6,28,496,8128' ? { ok: true, cases: r.cases + 4 } : fail(r.cases, r.fault ?? 'perfect');
  }, { cases: 48, domain: 'the listed inputs and the first four perfect numbers' }),
  'meta.seven': P('the seven examples come out as printed, and the bounded meta-tests agree with plain checks: TORTOISE-PAIR? on 400 pairs, MIU-WELL-FORMED? on 0 to 999, MIU-PROOF-PAIR? on 20 derivations and 20 broken ones', () => {
    const ex = tortoisePair(5, 1742) && !tortoisePair(5, 100) && tortoise(1742).found && !tortoise(7, 2000).found && miuDecode(310) === 'MIU' && !miuWellFormed(415)
      && miuProofPair('3131131111301', '301') && !miuProofPair('311130', '30') && miuTheorem(311) && !miuTheorem(30) && !miuTheorem(701)
      && closedTruth(tntDecode(666111666)) === true && closedTruth(tntDecode(123666111666)) === false && tntDecode(7014) === null && closedTruth(tntDecode(223666111666)) === false;
    if (!ex) return fail(1, 'an example');
    const pairs = []; for (let m = 0; m < 20; m += 1) for (let n = 0; n < 20; n += 1) pairs.push([m, n]);
    let r = every(pairs, ([m, n]) => tortoisePair(m, n) === (isPrime(m) && isPrime(m + n)) || 'pair'); if (!r.ok) return r;
    r = every(Array.from({ length: 1000 }, (_, n) => n), (n) => miuWellFormed(n) === [...String(n)].every((c) => '310'.includes(c)) || 'wf'); if (!r.ok) return r;
    const enc = (x) => [...x].map((c) => ({ M: 3, I: 1, U: 0 })[c]).join('');
    const chains = []; let line = ['MI'];
    for (let k = 0; chains.length < 20; k += 1) {
      const next = successors(line.at(-1)).filter((x) => x.result.length <= 10);
      if (!next.length || line.length > 6) { line = ['MI']; continue; }
      line = [...line, next[k % next.length].result]; chains.push(line);
    }
    r = every(chains, (c) => miuProofPair(c.map(enc).join(''), enc(c.at(-1))) || c.join(' '));
    if (!r.ok) return r;
    const broken = chains.map((c) => ['MII', ...c.slice(1)]);
    const r2 = every(broken, (c) => !miuProofPair(c.map(enc).join(''), enc(c.at(-1))) || 'broken');
    return r2.ok ? { ok: true, cases: 1 + pairs.length + 1000 + chains.length + broken.length } : r2;
  }),
  'meta.gates': P('the pq-system represents addition: for all x, y, z from 1 to 10, x p y q z is a theorem exactly when x + y = z, and a nontheorem exactly when not', () => every(
    Array.from({ length: 1000 }, (_, k) => [1 + Math.floor(k / 100), 1 + (Math.floor(k / 10) % 10), 1 + (k % 10)]),
    ([x, y, z]) => (PQ.has(pqString(x, y, z)) === pqTruth(x, y, z)) || 'mismatch'), { cases: 1000, domain: 'all x, y, z from 1 to 10' }),
  'meta.nokey': P('every bounded test shown (PRIME?, GOLDBACH?, TORTOISE-PAIR?, MIU-WELL-FORMED?) halts with YES or NO on each input 0 to 19, as representation needs; the theorem-number gate is expressed only', () => {
    const tests = [(n) => call('PRIME?', [n]).out, (n) => call('GOLDBACH?', [n]).out, (n) => (tortoisePair(n, 2) ? 'YES' : 'NO'), (n) => (miuWellFormed(n) ? 'YES' : 'NO')];
    const cases = []; tests.forEach((t, i) => { for (let n = 0; n < 20; n += 1) cases.push([i, n]); });
    return every(cases, ([i, n]) => ['YES', 'NO'].includes(tests[i](n)) || `${i} ${n}`);
  }),
});

export const CAST = Object.freeze([
  part('a bounded test', 'scale', 'brass', 'goldbach', 'each split of N weighed for two primes', 'pairs of tiles, brass where a number is prime', 'meta.goldbach',
    'a weighing of one number says nothing of all even numbers at once'),
  part('a primitive recursive function', 'wax', 'wax', 'rack', 'a function whose loops have ceilings known in advance', 'candles cut to height on the upper shelf', 'meta.rack',
    'hesitation means no bound known to us, not no bound'),
  part('a bound known or not', 'lantern', 'wax', 'seven', 'a meta-test lit when its search is bounded', 'seven candles, lit only where a bound is known', 'meta.seven',
    'FALSE? is listed like the others; Tarski\'s result says it is not like them'),
  part('expressing a predicate', 'gate', 'iron', 'gates', 'a formula that means the predicate', 'an iron gate with a painted sign', 'meta.gates',
    'a sign is expression; only a key that also seals is representation'),
  part('representing a predicate', 'key', 'brass', 'gates', 'true instances theorems, false ones not', 'brass keys that open the true gates, gold seals on the false', 'meta.gates',
    'the book\'s second clause is weaker than the textbook\'s, which asks for refutations'),
  part('a predicate expressed only', 'gate', 'iron', 'nokey', 'theoremhood: an unbounded existential over proof-pairs', 'keys circling a gate for ever', 'meta.nokey',
    'that TNT represents every recursive predicate is assumed here, not proved'),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Goldbach\'s conjecture; Fermat\'s Last Theorem; Tarski\'s undefinability theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Goldbach%27s_conjecture',
  note: 'A deep dive of episode 11. Captions are original; GOLDBACH? and the rack run in js/core/geb/bloopi-cinema.js as the chapter gives them (with its PRIME?), the meta-tests in meta-cinema.js; the verification bound for Goldbach and the results of Wiles and Tarski are stated from Wikipedia.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX });
