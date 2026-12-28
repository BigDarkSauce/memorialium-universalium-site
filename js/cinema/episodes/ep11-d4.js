/**
 * Episode 11, deep dive 4: "Why strength is the trap, and the filter that finds order" (plan s4.dv16; answers in
 * docs/rebuild/geb-study/phase3/ch13.md, "Refrigerators and record players" and "Finding order with the right filter").
 * It branches from the door.
 *   fridge    an iron refrigerator with a record on top plays nothing; a brass phonograph plays its own record and shakes
 *             apart; the pq-system's theorems are exactly the true sums (all triples 1 to 10, derived by its rule).
 *   ax        a fork of brass rails: a ball rolls down the weak branch, then the strong one, into the same crack;
 *             Presburger's short path leaves the floor (addition only: complete, mute on primes).
 *   million   four iron boxes, TNT, Q, R and Presburger, by size: three carry the diagonal; the thief's million is TNT's.
 *   orchard   a grid of trees walked round until its rows align (6 by 6: 36 lanes from a stray angle, 11 on the diagonal).
 *   series    digits that look random and fractions that look orderly are one law; a brass needle swings onto pi / 4.
 * Built with the shared kit (js/cinema/dive-kit.js); values from js/core/geb/power-cinema.js.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { pqTheorems, pqString, pqTruth, SYSTEMS, orchardRows, leibniz, correctDecimals, hofstadterQ } from '../../core/geb/power-cinema.js';
import { set, plate, words, floor, cloud, trail, every, at, lab, win, ease } from './ep11-parts.js';
import { stood, holdUp, under, rod, bounds, strut, named, phonedPlay } from './ep11-stand-h.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_RAIL = 'the rails are bent smoothly';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const PQ = pqTheorems(40);
const TRIPLES = []; for (let x = 1; x <= 10; x += 1) for (let y = 1; y <= 10; y += 1) for (let z = 1; z <= 10; z += 1) TRIPLES.push([x, y, z]);
const N = 6; const STRAY = 0.4; const ROWS_STRAY = orchardRows(N, STRAY); const ROWS_DIAG = orchardRows(N, Math.PI / 4); const ROWS_AXIS = orchardRows(N, 0);
const SUMS = [1, 10, 100, 1000, 10000, 100000].map((n) => ({ n, s: leibniz(n), ok: correctDecimals(leibniz(n), Math.PI / 4) }));
const LAST = SUMS.at(-1);
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const Q12 = hofstadterQ(12);

// ---- scene 1: refrigerator and phonograph -------------------------------------------------------------------------------
const FX = -1.2; const PX = 1.2;
function fridge(l) {
  const shake = l < 13 ? 0 : Math.min(1, (l - 13) / 6); const jit = (k) => shake * 0.06 * Math.sin(l * (31 + k * 7));
  const fly = ease((l - 17.5) / 2.5);
  return [
    floor(5.2, 2.4),
    { kind: 'slab', material: 'iron', channel: 1, pos: [FX, -0.75, 0], size: [1.15, 2.3, 0.95], g: 300 },
    { kind: 'bar', material: 'brass', channel: 2, a: [FX + 0.42, -0.2, 0.52], b: [FX + 0.42, 0.25, 0.52], thick: 0.035, g: 30 },
    { kind: 'disc', material: 'iron', channel: 2, pos: [FX, 0.65, 0], rot: [Math.PI / 2 - 0.55, 0, 0], radius: 0.46, thick: 0.03, g: 90 },
    { kind: 'slab', material: 'brass', channel: 1, pos: [PX + jit(1), -1.7, 0], size: [1.4, 0.4, 1.0], g: 120 },
    { kind: 'disc', material: 'brass', channel: 2, pos: [PX + jit(2), -1.46 + fly * 0.3, jit(3)], rot: [Math.PI / 2 + fly * 0.6, 0, 0], radius: 0.55, thick: 0.05, g: 90 },
    { kind: 'disc', material: 'iron', channel: 2, pos: [PX + jit(4) - fly * 0.4, -1.41 + fly * 0.8, jit(5)], rot: [Math.PI / 2 - fly * 1.1, fly * 0.6, 0], radius: 0.48, thick: 0.03, g: 90 },
    { kind: 'bar', material: 'brass', channel: 2, a: [PX + 0.55 + jit(6), -1.45, -0.3], b: [PX + 0.75 + jit(7) + fly * 0.3, -0.75 + fly * 0.2, -0.3], thick: 0.05, g: 40 },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [PX + 0.75 + jit(8) + fly * 0.3, -0.35 + fly * 0.2, -0.2], rot: [0.3 + fly * 0.9, 0, -1.2 - fly * 0.8], radius: 0.6, depth: 0.7, g: 160 },
    cloud('light', [PX + 0.9, 0.2, 0.2], [1.4, 1.2, 0.6], { g: 260, from: 1, k: 0.9 }),
    cloud('ash', [PX, -1.5, 0.3], [1.8, 0.3, 1.0], { g: 200, from: 2, seed: 4, k: 0.5 }),
    ...plate([FX, 1.3, 0.2], ['pq-system', '2 + 3 = 5  yes', '2 × 3 = 6  ?'], { h: 0.17, pad: 0.24, g: 130, from: 2, inks: ['chalk', 'gold', 'gold'] }),
    ...plate([PX, 1.3, 0.2], ['TNT', 'every sum,', 'every product'], { h: 0.17, pad: 0.24, g: 130, from: 2, inks: ['chalk', 'gold', 'gold'] }),
  ];
}

// ---- scene 2: Ganto's ax --------------------------------------------------------------------------------------------------
const START = [0, -1.55, 0]; const CRACK = [0, 1.75, 0];
const LEFT = [START, [-1.0, -0.8, 0], [-1.25, 0.3, 0], [-0.7, 1.3, 0], CRACK];
const RIGHT = LEFT.map(([x, y, z]) => [-x, y, z]);
// The ball rolls on the rail as drawn: the renderer runs a centripetal Catmull-Rom curve through a tubes path (three.js
// CatmullRomCurve3, js/cinema/bodies.js), so the ball is placed on that same curve, at the same parameter u (0..1).
const along = (path, u) => {
  const n = path.length; const f = Math.min(0.9999, Math.max(0, u)) * (n - 1); const i = Math.floor(f); const w = f - i;
  const sub = (a, b) => a.map((x, d) => x - b[d]); const add = (a, b) => a.map((x, d) => x + b[d]);
  const p1 = path[i]; const p2 = path[i + 1];
  const p0 = i > 0 ? path[i - 1] : add(sub(path[0], path[1]), path[0]); const p3 = i + 2 < n ? path[i + 2] : add(sub(path[n - 1], path[n - 2]), path[n - 1]);
  const dt = (a, b) => Math.pow(a.reduce((s, x, d) => s + (x - b[d]) ** 2, 0), 0.25);
  let d1 = dt(p1, p2); if (d1 < 1e-4) d1 = 1; const d0 = dt(p0, p1) < 1e-4 ? d1 : dt(p0, p1); const d2 = dt(p2, p3) < 1e-4 ? d1 : dt(p2, p3);
  return p1.map((x1, d) => {
    const x0 = p0[d]; const x2 = p2[d]; const x3 = p3[d];
    const t1 = ((x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1) * d1; const t2 = ((x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2) * d1;
    const c2 = -3 * x1 + 3 * x2 - 2 * t1 - t2; const c3 = 2 * x1 - 2 * x2 + t1 + t2;
    return x1 + t1 * w + c2 * w * w + c3 * w * w * w;
  });
};
function ax(l) {
  const ball = l < 9 ? along(LEFT, (l - 4.6) / 3.6) : along(RIGHT, (l - 9.2) / 3.6);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.1, -0.35], size: [3.8, 4.1, 0.3], g: 360 },
    { kind: 'tubes', smooth: SMOOTH_RAIL, material: 'brass', channel: 2, paths: [LEFT, RIGHT], thick: 0.05, g: 300 },
    { kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: [[[-0.35, 2.0, -0.15], [-0.1, 1.85, -0.15], [0.05, 1.95, -0.15], [0.12, 1.7, -0.15], [0.35, 1.6, -0.15]]], thick: 0.04, g: 80 },
    cloud('ash', [0, 1.9, 0], [0.7, 0.3, 0.2], { g: 160, k: 0.5 }),
    { kind: 'spheres', material: 'brass', channel: 2, points: [ball], radius: 0.13, g: 60 },
    { kind: 'tubes', material: 'chalk', channel: 2, paths: [[START, [0.5, -1.75, 0], [1.6, -1.85, 0]]], thick: 0.03, g: 60, from: 2 },
    ...plate([-1.1, -1.25, 0.15], ['too weak:', 'a truth missing'], { h: 0.15, pad: 0.2, g: 90 }),
    ...plate([1.1, -1.25, 0.15], ['strong:', 'Gödel\'s sentence'], { h: 0.15, pad: 0.2, g: 90 }),
    words('incomplete', [0, 2.38, 0], { h: 0.26, font: 'serif', ink: 'gold' }),
    ...plate([1.35, -2.25, 0.2], ['+ only: complete'], { h: 0.15, pad: 0.2, mat: 'stone', ink: 'chalk', g: 70, from: 2 }).map((p) => (p.kind === 'text' ? { ...p, overlaps: 'the line fades out as the next shot gathers' } : p)),
  ];
}

// ---- scene 3: the million ---------------------------------------------------------------------------------------------------
const BOX = [['TNT', 1.0, -1.45], ['Q', 0.8, -0.3], ['R', 0.66, 0.6], ['+ only', 0.52, 1.42]];
function million(l) {
  const out = [floor(5.2, 2.4)];
  BOX.forEach(([name, s, x], i) => {
    const sys = SYSTEMS[i]; const y = -1.9 + s / 2;
    out.push({ kind: 'slab', material: 'iron', channel: 1, pos: [x, y, 0], size: [s, s, s], g: 120 });
    out.push(words(name, [x, y + s * 0.18, s / 2 + 0.14], { h: Math.min(0.26, s * 0.3), font: 'mono', ink: 'gold' }));
    const coins = i === 0 ? 9 : i === 1 ? 4 : i === 2 ? 2 : 0;
    if (coins) out.push({ kind: 'spheres', material: 'gold', channel: 2, points: Array.from({ length: coins }, (_, k) => [x + ((k % 3) - 1) * 0.2, y + s / 2 + 0.09 + Math.floor(k / 3) * 0.17, 0]), radius: 0.085, g: 30, from: i === 0 ? 1 : 2 });
    if (sys.represents) out.push({ kind: 'disc', material: 'gold', channel: 2, pos: [x, y - s * 0.27, s / 2 + 0.05], radius: s * 0.13, thick: 0.04, g: 40, from: 3 });
    else out.push(words('complete', [x, y + s / 2 + 0.25, 0], { h: 0.17, ink: 'chalk', from: 3 }));
  });
  return out;
}

// ---- scene 4: the orchard -----------------------------------------------------------------------------------------------------
const SP = 0.62; const TREES = []; for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) TREES.push([(i - (N - 1) / 2) * SP, (j - (N - 1) / 2) * SP]);
function orchard() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, 0], size: [4.6, 0.2, 4.6], g: 260 },
    ...TREES.map(([x, z]) => ({ kind: 'bar', material: 'root', channel: 2, a: [x, -1.17, z], b: [x, -0.35, z], thick: 0.06, g: 22 })),
    { kind: 'cloud', material: 'leaf', body: false, g: 1500, k: 0.8,
      points: (j) => { const [x, z] = TREES[j % TREES.length]; const u = ((j * 0.618034) % 1) * Math.PI * 2; const v = (j * 0.7548777) % 1; const r = 0.2 * Math.sqrt(v); return [x + r * Math.cos(u), -0.25 + ((j * 0.5698403) % 1) * 0.3, z + r * Math.sin(u)]; } },
  ];
}
const orbit = (deg, r = 6.6, y = -0.35) => [r * Math.sin((deg * Math.PI) / 180), y, r * Math.cos((deg * Math.PI) / 180)];

// ---- scene 5: the needle --------------------------------------------------------------------------------------------------------
const PIVOT = [0, -1.75, 0.2]; const ARM = 1.35; const GAIN = 3.2;
const termsAt = (l) => Math.max(1, Math.min(100000, Math.round(10 ** ((l - 12.6) / 1.9))));
function series(l) {
  const n = termsAt(l); const err = Math.max(-0.45, Math.min(0.45, (leibniz(n) - Math.PI / 4) * GAIN));
  const tip = [PIVOT[0] + ARM * Math.sin(err), PIVOT[1] + ARM * Math.cos(err), PIVOT[2]];
  return [
    words('7853981633974483…', [0, 1.95, 0], { h: 0.24, font: 'mono', ink: 'chalk', to: 2 }),
    words('1 − 1/3 + 1/5 − 1/7 + …', [0, 1.35, 0], { h: 0.24, font: 'mono', ink: 'chalk', to: 2 }),
    words('= π / 4', [0, 0.8, 0], { h: 0.3, font: 'serif', ink: 'gold', from: 1, to: 2 }),
    ...plate([0, 1.25, -0.1], ['terms      sum', ...SUMS.map(({ n, s }) => `${n.toLocaleString('en').padEnd(9)} ${s.toFixed(6)}`), `π / 4     ${(Math.PI / 4).toFixed(6)}`],
      { h: 0.17, gap: 1.38, mat: 'stone', ink: 'chalk', pad: 0.3, from: 2, inks: [...Array(7).fill('chalk'), 'gold'] }),
    { kind: 'tubes', material: 'chalk', channel: 2, paths: [Array.from({ length: 17 }, (_, k) => { const a = -0.45 + (k / 16) * 0.9; return [PIVOT[0] + (ARM + 0.08) * Math.sin(a), PIVOT[1] + (ARM + 0.08) * Math.cos(a), PIVOT[2] - 0.05]; })], thick: 0.015, g: 60, from: 2 },
    { kind: 'bar', material: 'gold', channel: 2, a: [PIVOT[0], PIVOT[1] + ARM + 0.02, PIVOT[2] - 0.05], b: [PIVOT[0], PIVOT[1] + ARM + 0.22, PIVOT[2] - 0.05], thick: 0.025, g: 20, from: 2 },
    { kind: 'bar', material: 'brass', channel: 2, a: PIVOT, b: tip, thick: 0.03, g: 50, from: 2 },
    { kind: 'disc', material: 'brass', channel: 2, pos: PIVOT, radius: 0.1, thick: 0.06, g: 30, from: 2 },
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  fridge: [[0, [0.15, 0.51, -0.06], 5.2], [5.4, [0.15, -0.7, 0], 5.2], [18.2, [0.3, -0.21, 0], 5.6]],
  ax: [[0, [-0.03, 0.83, 0.02], 5], [5.2, [0.04, 0.28, 0.03], 5]],
  million: [[0, [-0.07, -0.34, -0.12], 4.8], [5.2, [-0.02, -1.59, 0.06], 4.8]],
  orchard: [[0, [-0.06, 0.07, -0.05], 5], [5.4, [-0.03, -1.03, 0.06], 5]],
  series: [[0, [0.01, 1.06, -0.04], 4.8], [5, [-0.03, 1.65, -0.06], 4.8], [13.2, [-0.02, 0.91, -0.02], 4.8], [17.2, [0.02, 0.15, 0.02], 4.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d4',
  title: 'Why strength is the trap, and the filter that finds order',
  scenes: [
    {
      id: 'fridge', dur: 26, title: 'Refrigerator and phonograph',
      beats: [
        { at: 0.4, say: 'Sufficiently powerful: what does that mean? Start with a refrigerator.' },
        { at: 4.6, say: 'Call it a perfect phonograph: lay a record on it, hear silence.' },
        { at: 8.8, say: 'It plays nothing, so it cannot play the record that breaks it.' },
        { at: 13.0, say: 'A real phonograph turns grooves into sound; its own record shakes it apart.' },
        { at: 17.4, say: 'The pq-system is a little better: its theorems are true sums, nothing more.' },
        { at: 21.6, say: 'Powerful means: every primitive recursive truth is a theorem. That is the entry fee.' },
      ],
      camera: [at(1, [0, 0.2, 8.2], [0, -0.2, 0], 5.2), at(26, [0.3, 0.3, 7.8], [0, 0.0, 0], 5.2)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 13.0, dur: 1.2, lift: 0.2 }, { at: 17.2, dur: 1.6, lift: 0.3 }],
    },
    {
      id: 'ax', dur: 24, title: 'Ganto\'s ax',
      beats: [
        { at: 0.4, say: 'Ganto\'s ax: whatever the monk does, the head comes off.' },
        { at: 4.4, say: 'Too weak? Some primitive recursive truth is missing: incomplete.' },
        { at: 8.8, say: 'Strong enough? Gödel\'s method applies, and it is incomplete again.' },
        { at: 13.0, say: 'The trap feeds on fidelity: only a faithful mirror reflects its own proofs.' },
        { at: 17.0, say: 'Presburger arithmetic, addition only, is complete, but cannot speak of primes.' },
        { at: 20.8, say: 'It escapes the ax by giving up multiplication.' },
      ],
      camera: [at(1, [0, 0.3, 8.0], [0, 0.2, 0], 5.0), at(24, [0.2, 0.1, 8.0], [0, 0.0, 0], 5.0)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.6, dur: 0.6, lift: 0.1 }, { at: 16.8, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'million', dur: 24, title: 'A thief\'s million',
      beats: [
        { at: 0.4, say: 'The bar is set far too high, and the author says so.' },
        { at: 4.4, say: 'Like a thief who robs no one carrying less than a million.' },
        { at: 8.6, say: 'TNT carries the million: it proves every primitive recursive truth.' },
        { at: 12.8, say: 'Far less suffices: Robinson\'s Q, seven axioms and no induction, is caught.' },
        { at: 17.0, say: 'Weaker still, R is caught; only dropping multiplication escapes.' },
        { at: 20.8, say: 'Where the line falls is a theorem we state, not prove.' },
      ],
      camera: [at(1, [0, 0.2, 7.6], [0, -0.9, 0], 4.8), at(24, [0.3, 0.4, 7.2], [0, -0.8, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.3 }, { at: 8.4, dur: 1.2, lift: 0.2 }, { at: 12.6, dur: 1.2, lift: 0.2 }, { at: 16.8, dur: 1.2, lift: 0.2 }],
    },
    {
      id: 'orchard', dur: 28, title: 'The orchard',
      beats: [
        { at: 0.4, say: 'Why should power bring chaos? Rules lengthen and shorten strings.' },
        { at: 4.6, say: 'Deciding a theorem may mean wandering through longer strings, with no bound.' },
        { at: 8.8, say: 'Gödel numbering turns each such hunt into a hunt among integers.' },
        { at: 13.0, say: 'Trees planted in a grid look scattered from most places.' },
        { at: 17.0, say: 'Walk to the right angle and they fall into rows.' },
        { at: 21.0, say: 'Has every problem such an angle? The chapter proves some have none.' },
        { at: 24.8, say: 'Hofstadter\'s Q-sequence still has no known closed formula.' },
      ],
      camera: [
        at(0, orbit(3, 7.2, 0.4), [0, -0.6, 0], 5.0), at(5, orbit(18, 7.0, 0.1), [0, -0.65, 0], 5.0), at(10, orbit(22, 6.8, -0.2), [0, -0.7, 0], 5.0),
        at(14, orbit(12, 7.6, -0.5), [0, -0.75, 0], 5.0), at(18.5, orbit(0, 8.6, -0.72), [0, -0.78, 0], 5.0), at(28, orbit(0, 8.4, -0.72), [0, -0.78, 0], 5.0),
      ],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.5, stagger: 0.3 }],
    },
    {
      id: 'series', dur: 26, title: 'The needle and π / 4',
      beats: [
        { at: 0.4, say: 'Digits 7853981633974483… look random.' },
        { at: 4.2, say: 'Fractions 1 − 1/3 + 1/5 − 1/7 … look orderly.' },
        { at: 8.2, say: 'One law: the fractions sum to π / 4, and those are its digits.' },
        { at: 12.4, say: 'The needle swings above, then below, ever closer.' },
        { at: 16.4, say: `After ${LAST.n.toLocaleString('en')} terms, ${WORDS[LAST.ok]} decimals are right: each digit costs ten times more.` },
        { at: 20.8, say: 'Randomness is how order looks before its filter is found.' },
      ],
      camera: [at(1, [0, 0.6, 7.8], [0, 0.4, 0], 4.8), at(26, [0.2, 0.3, 7.6], [0, 0.1, 0], 4.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 8.0, dur: 1.2, lift: 0.2 }, { at: 12.2, dur: 1.8, lift: 0.3 }],
    },
  ],
}, PHONE));

const SETS = {
  fridge: set('fridge', fridge, (l) => [
    lab('pq', 'pq: each of 1,000 sums up to 10 is a theorem exactly when true', [0, 1.95, 0.3], { tone: 'gold', alpha: win(l, 18, 18.8) }),
    lab('brk', 'a refrigerator is not safe: lacking power is already incompleteness', [0, 2.3, 0.3], { tone: 'dim', alpha: win(l, 22, 22.8) }),
  ]),
  ax: set('ax', ax, (l) => [
    lab('pres', 'Presburger arithmetic: complete and decidable (Wikipedia)', [0, -2.6, 0.3], { tone: 'light', alpha: win(l, 17.4, 18.2) }),
  ]),
  million: set('million', million, (l) => [
    lab('q', `Q: ${SYSTEMS[1].note} · R: weaker still`, [0, 0.9, 0.3], { tone: 'light', alpha: win(l, 13.2, 14, 23, 24) }),
    lab('brk', 'the line is stated from the sources, not proved here', [0, 1.35, 0.3], { tone: 'dim', alpha: win(l, 21, 21.8) }),
  ]),
  orchard: set('orchard', orchard, (l) => [
    lab('stray', `${N} × ${N} trees from a stray angle: ${ROWS_STRAY} separate lanes`, [0, 1.0, 0], { tone: 'light', alpha: win(l, 13.4, 14.2, 16.6, 17.2) }),
    lab('diag', `along an edge: ${ROWS_AXIS} rows · on the diagonal: ${ROWS_DIAG}`, [0, 1.0, 0], { tone: 'gold', alpha: win(l, 18.6, 19.4, 24.4, 25) }),
    lab('q', `Q: ${Q12.join(', ')}, …`, [0, 1.0, 0], { tone: 'gold', alpha: win(l, 25, 25.8) }),
    lab('brk', 'a real orchard always has its angle; some problems have none', [0, 1.45, 0], { tone: 'dim', alpha: win(l, 21.2, 22) }),
  ]),
  series: set('series', series, (l) => [
    lab('n', `${termsAt(l).toLocaleString('en')} terms`, [1.4, -1.6, 0.3], { tone: 'gold', alpha: win(l, 12.8, 13.6) }),
    lab('brk', 'knowing the law is not the same as reading digits from it', [0, 2.45, 0.2], { tone: 'dim', alpha: win(l, 21, 21.8) }),
  ]),
};

// What holds it all up (ep11-stand-h.js): thin iron rods under the plates and the orchard's ground, on the channel and timing
// of what they hold; the needle's dial arc and its gold mark are one object, so they share a name.
const renamed = (ps, names) => ps.map((p) => (names[p.id] ? named(p, names[p.id]) : p));
const FRIDGE_TOP = -0.75 + 2.3 / 2 + 0.004;
const STOOD = {
  fridge: stood(SETS.fridge, (ps) => holdUp(ps, {
    fridge11: (p) => under('fridge-pq', p, { back: true, floorY: FRIDGE_TOP }),
    fridge15: (p) => [rod('fridge-tnt-post', [bounds(p).lo[0] - 0.02, p.pos[1], bounds(p).lo[2] - 0.026], p)],
  })),
  ax: SETS.ax,
  million: SETS.million,
  orchard: stood(SETS.orchard, (ps) => holdUp(renamed(ps, Object.fromEntries([['orchard0', 'orchard-ground-slab'], ...TREES.map((_, k) => [`orchard${k + 1}`, `orchard-ground-tree${k}`])])), {
    'orchard-ground-slab': (p) => [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].map(([x, z], k) => rod(`orchard-ground-leg${k}`, [x, bounds(p).lo[1] + 0.004, z], p, { thick: 0.03 })),
  })),
  series: stood(SETS.series, (ps) => holdUp(renamed(ps, { series12: 'series-dial-arc', series13: 'series-dial-mark' }), {
    series3: (p) => under('series-table', p, { back: true }),
  })),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The trap and the angle', anchors: Object.freeze([
  Object.freeze({ noun: 'phonograph', shares: 'a faithful player that a record of its own can shake apart' }),
  Object.freeze({ noun: 'crossroads', shares: 'two roads that both end at the same crack' }),
  Object.freeze({ noun: 'lock', shares: 'an iron box that holds a sum or does not' }),
  Object.freeze({ noun: 'trunk', shares: 'trees in a grid that line up only from some angles' }),
  Object.freeze({ noun: 'needle', shares: 'a pointer that swings past its mark and settles on it' }),
]) });

const PRODUCTS = Array.from({ length: 50 }, (_, k) => [2 + (k % 7), 2 + Math.floor(k / 7)]);
export const PROOFS = Object.freeze({
  'power.pq': P('every string x p y q z with x, y, z from 1 to 10 is a pq theorem exactly when x + y = z; no pq string can state any of 50 true products, its alphabet has no times sign', () => {
    const r = every(TRIPLES, ([x, y, z]) => PQ.has(pqString(x, y, z)) === pqTruth(x, y, z) || 'mismatch');
    if (!r.ok) return r;
    const bad = PRODUCTS.find(([a, b]) => [...`${a}×${b}=${a * b}`].every((c) => 'pq-'.includes(c)));
    return bad ? fail(r.cases, String(bad)) : { ok: true, cases: r.cases + PRODUCTS.length };
  }, { cases: 1050, domain: 'all 1,000 triples from 1 to 10 and 50 sampled products' }),
  'power.ax': P('each of the four listed theories meets the ax: with multiplication it represents the recursive functions and is incomplete; without it, complete but mute on products', () => every(SYSTEMS, (s) => (s.times ? s.represents && !s.complete : !s.represents && s.complete) || s.id), { cases: 4, domain: 'TNT, Q, R and Presburger arithmetic as the sources state them' }),
  'power.orchard': P('a 6 by 6 orchard shows fewer than 36 lanes from 12 rational directions and exactly 36 from 12 stray ones', () => {
    const rational = [[1, 0], [0, 1], [1, 1], [1, -1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]].map(([p, q]) => Math.atan2(p, q));
    const stray = Array.from({ length: 12 }, (_, k) => 0.37 + k * 0.0731 + Math.SQRT2 * 1e-3);
    return every([...rational.map((a) => [a, true]), ...stray.map((a) => [a, false])], ([a, rat]) => (rat ? orchardRows(N, a) < N * N : orchardRows(N, a) === N * N) || a);
  }),
  'power.series': P('for n from 1 to 100,000, the partial sum lies above pi / 4 for odd n and below for even n, within 1 / (2n + 1); at 10^k terms, k decimals are right', () => {
    let s = 0;
    for (let k = 0; k < 100000; k += 1) {
      s += (k % 2 ? -1 : 1) / (2 * k + 1); const n = k + 1; const e = s - Math.PI / 4;
      if ((n % 2 === 1) !== (e > 0) || Math.abs(e) >= 1 / (2 * n + 1)) return fail(n, `n = ${n}`);
    }
    return SUMS.every(({ ok }, k) => ok === k) ? { ok: true, cases: 100000 } : fail(100000, 'decimals');
  }),
});

export const CAST = Object.freeze([
  part('a system that says too little', 'phonograph', 'brass', 'fridge', 'a faithful system is broken by a sentence about itself; a weak one says too little to be', 'an iron refrigerator that plays nothing, a brass phonograph shaken apart', 'power.pq',
    'the refrigerator looks safe; lacking power is already incompleteness'),
  part('Ganto\'s ax', 'crossroads', 'brass', 'ax', 'weak or strong, the system is incomplete', 'two brass rails that lead a ball to one crack', 'power.ax',
    'a system that never aims at multiplication walks off the floor, complete and mute'),
  part('how little power suffices', 'lock', 'iron', 'million', 'theories by strength, each caught or not', 'four iron boxes by size, three with a gold seal', 'power.ax',
    'which boxes are caught is stated from the sources, not proved here'),
  part('a filter that finds order', 'trunk', 'root', 'orchard', 'the right angle shows a hidden law', 'a grid of trees that falls into rows seen along an edge', 'power.orchard',
    'a real orchard always has its angle; the chapter proves some problems have none'),
  part('a law behind random-looking digits', 'needle', 'brass', 'series', 'partial sums of 1 − 1/3 + 1/5 … close on π / 4', 'a brass needle swinging onto its gold mark', 'power.series',
    'the needle settles fast to the eye; the sum gains one decimal per tenfold terms'),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Robinson arithmetic; Presburger arithmetic; Leibniz formula for π, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Robinson_arithmetic',
  note: 'A deep dive of episode 11. Captions are original; the refrigerator, rails, boxes, orchard and needle are our own pictures; sums, lanes and pq theorems are computed (js/core/geb/power-cinema.js); which theories are caught is stated from the sources.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX });
