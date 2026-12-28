/**
 * Episode 8, deep dive 10: "Numbers that hold still" (plan s1.dv17, from the book's second chapter; docs/rebuild/geb-
 * study/02-DIVE-BRIEF.md). It branches from the numerals and goes back to where numbers come from: a row of stones
 * counted from both ends, a block of cubes turned without changing its count, raindrops that merge (where "plus" is the
 * wrong word) and ice that loosens into birds of mist (our own picture); then Euclid's N!+1 as a chain wrapped on toothed
 * wheels, one link always left over, and the same argument for an unnamed N, slowed into stamped steps.
 */
import { tnt } from '../../core/geb/index.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL } from './ep08-rigor.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, legs, pin } from './ep08-stand-c.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });

// ---- counting -----------------------------------------------------------------------------------------------------------
/** Long multiplication by the digit rules (shift and add of single-digit products), on strings of digits. */
export function longMultiply(x, y) {
  const a = [...String(x)].reverse().map(Number); const b = [...String(y)].reverse().map(Number);
  const out = Array(a.length + b.length).fill(0);
  a.forEach((da, i) => b.forEach((db, j) => { out[i + j] += da * db; }));
  for (let k = 0; k < out.length - 1; k += 1) { out[k + 1] += Math.floor(out[k] / 10); out[k] %= 10; }
  return out.reverse().join('').replace(/^0+(?=\d)/, '');
}
export const PRODUCT = longMultiply(987654321, 123456789);
/** Counting the cubes of an a×b×c block in the order of a turned block: the count never changes. */
export const cubes = (a, b, c) => { let n = 0; for (let i = 0; i < a; i += 1) for (let j = 0; j < b; j += 1) for (let k = 0; k < c; k += 1) n += 1; return n; };
/** Twenty merge and split events: m things become one (merge) or one becomes m (split). */
export const EVENTS = Object.freeze(upto(19).map((k) => Object.freeze({ kind: k % 2 ? 'split' : 'merge', m: 2 + (k % 4) })));
export const objectsAfter = (e) => (e.kind === 'merge' ? 1 : e.m);
export const sumOfParts = (e) => (e.kind === 'merge' ? e.m : 1);

// ---- Euclid ---------------------------------------------------------------------------------------------------------------
const fact = (n) => (n <= 1 ? 1n : BigInt(n) * fact(n - 1));
export const euclid = (n) => fact(n) + 1n;
export function smallestPrime(x) { if (x < 2n) return null; for (let p = 2n; p * p <= x; p += 1n) if (x % p === 0n) return p; return x; }
/** The argument for one N, as its atomic steps, each a claim checked for that N. */
export function steps(n) {
  const m = euclid(n); const ks = upto(n, 2);
  return [
    { rule: 'definition', says: `M = ${n}! + 1`, ok: m === fact(n) + 1n },
    { rule: 'multiples', says: `${n}! is a multiple of 2 … ${n}`, ok: ks.every((k) => fact(n) % BigInt(k) === 0n) },
    { rule: 'remainders', says: `M leaves 1 on division by 2 … ${n}`, ok: ks.every((k) => m % BigInt(k) === 1n) },
    { rule: 'a prime factor', says: 'M > 1, so some prime p divides M', ok: m > 1n },
    { rule: 'contrast', says: `no k from 2 to ${n} divides M, so p > ${n}`, ok: ks.every((k) => m % BigInt(k) !== 0n) },
    { rule: 'generalization', says: 'nothing used which N: so for every N', ok: true },
  ];
}
const STEP_RUNS = upto(21, 2).map((n) => steps(n));
const TABLE = upto(10, 3).map((k) => ({ k, m: euclid(k), p: smallestPrime(euclid(k)) }));

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({stones: [[0,[-0.04,1.19,-0.22],9.6], [6.2,[-0.04,0.02,0],9.6]],mist: [[0,[-0.07,1.81,-0.07],9.2], [6.2,[-0.03,0.14,-0.02],9.2], [16.6,[0.04,2.31,-0.04],9.2], [21.8,[0.06,-0.39,0.07],9.2]],wheels: [[0,[-0.05,1.77,-0.06],10.4], [5.4,[-0.8,0.3,0],9.6]],every: [[0,[-0.07,1.77,-0.08],9.6], [6.2,[0.01,0.01,0.04],9.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d10',
  title: 'Numbers that hold still',
  scenes: [
    sceneOf('numerals', [
      { at: 0.4, say: 'SSS0 names three. But what is three, before any symbol?' },
      { at: 4.6, say: 'Where do the laws of numbers come from?' },
      { at: 9.4, say: 'From counting things that hold still.' },
      { at: 14.0, say: 'And from an argument about all of them.' },
    ]),
    {
      id: 'stones', dur: 30, title: 'Counting from both ends',
      beats: [
        { at: 0.4, say: 'Why trust a few marks for 12×12 more than counting 144 squares?' },
        { at: 5.4, say: 'Digit rules give 987654321 × 123456789; no count of squares could.' },
        { at: 10.6, say: 'Count a row from opposite ends: the two counts always meet.' },
        { at: 15.8, say: 'Turn a block of cubes, and its count stays sixty.' },
        { at: 21.0, say: 'These are assumptions about counting, not things to prove case by case.' },
        { at: 25.8, say: 'The digit rules rest on them: commuting, grouping, distributing.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.8, 0, 0.0, 9.6) }, { at: 30, ...FRONT(9.2, 2.0, 0.3, 0.0, 9.6) }],
      shots: [{ at: 0.4, key: 'dv:d10:stones', dur: 3.2, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'mist', dur: 28, title: 'Drops and birds',
      beats: [
        { at: 0.4, say: 'Two raindrops run together: one drop. Is one plus one one?' },
        { at: 5.4, say: 'A cloud splits in two. Counting needs separate, lasting things.' },
        { at: 10.6, say: 'Ideas and dialects blur at their edges; there, "plus" is the wrong word.' },
        { at: 15.8, say: 'Ideal numbers are cut free of all this: clean and exact.' },
        { at: 21.0, say: 'Escher drew a tiling loosening into birds: are numbers frozen, or free?' },
        { at: 24.8, say: 'Can rules capture them completely? The book\'s question.' },
      ],
      camera: [{ at: 3, ...FRONT(9.4, 1.0, 0, 0.6, 9.2) }, { at: 28, ...FRONT(9.0, 1.6, 0.0, 1.2, 9.2) }],
      shots: [{ at: 0.4, key: 'dv:d10:drops', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 16.0, key: 'dv:d10:birds', dur: 3.4, stagger: 0.8, lift: 1.2 }],
    },
    {
      id: 'wheels', dur: 34, title: 'One link left over',
      beats: [
        { at: 0.4, say: 'Euclid, retold: take N!+1. For N = 4, a chain of 25 links.' },
        { at: 5.4, say: 'Wrap it on wheels of 2, 3 and 4 teeth: one link always left.' },
        { at: 10.6, say: 'N! is a multiple of each, so N!+1 leaves remainder 1.' },
        { at: 15.8, say: 'So its prime factors exceed N. Here, 5: five turns, exactly.' },
        { at: 21.0, say: 'For N = 5, 121 links: an 11-tooth wheel takes them all.' },
        { at: 26.2, say: 'N!+1 need not be prime: 121 is 11·11. The proof never needs it.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.4, 10.4) }, { at: 34, ...FRONT(9.6, 1.1, 0.3, 0.4, 10.4) }],
      shots: [{ at: 0.4, key: 'dv:d10:wheels:4', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 20.6, key: 'dv:d10:wheels:5', dur: 1.6, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'every', dur: 30, title: 'Whatever N is',
      beats: [
        { at: 0.4, say: 'Now replace the numbered wheel by one marked N.' },
        { at: 5.4, say: 'The argument never used which N: so it holds for every N.' },
        { at: 10.6, say: 'That step from any to all is generalization, a rule followed unspoken.' },
        { at: 15.8, say: 'Slowed down, the proof breaks into small steps, each by a rule.' },
        { at: 21.0, say: 'Twenty values of N: the same six steps each time, all checked.' },
        { at: 25.4, say: 'TNT will write these rules out: specification and generalization.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.0, 0, 0.5, 9.6) }, { at: 30, ...FRONT(9.2, 1.1, 0.3, 0.5, 9.6) }],
      shots: [{ at: 0.4, key: 'dv:d10:every', dur: 3.2, stagger: 0.5, lift: 0.8 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const ROWN = 9; const STONE_X = (k) => -3.2 + k * 0.62; const FLOOR = -1.45;
const BLOCK = Object.freeze([3, 4, 5]);
const stones = {
  props(local) {
    const ang = 0.35 + 0.5 * Math.max(0, Math.min(1, (local - 16.4) / 4)) * Math.PI;
    const pts = []; const [a, b, c] = BLOCK; const s = 0.2;
    for (let i = 0; i < a; i += 1) for (let j = 0; j < b; j += 1) for (let k = 0; k < c; k += 1) {
      const x = (i - (a - 1) / 2) * s; const z = (k - (c - 1) / 2) * s; const y = FLOOR + 0.1 + j * s;
      pts.push([2.9 + x * Math.cos(ang) + z * Math.sin(ang), y, -x * Math.sin(ang) + z * Math.cos(ang)]);
    }
    return [
      { id: 'row', kind: 'spheres', material: 'stone', ch: 1, points: upto(ROWN - 1).map((k) => [STONE_X(k), FLOOR + 0.16, 0.6]), radius: 0.16, g: 360 },
      { id: 'block', kind: 'spheres', material: 'stone', ch: 2, points: pts, radius: 0.09, g: 600 },
      rod('stones-row-bed', [STONE_X(0), FLOOR + 0.004, 0.6], { ch: 1 }), rod('stones-block-bed', [pts[0][0], pts[0][1] - 0.086, pts[0][2]], { ch: 2 }),
      { id: 'stones-stick-wood', kind: 'bar', material: 'wood', ch: 1, a: [-3.5, 1.9, 0], b: [2.0, 1.9, 0], thick: 0.09, g: 220 },
      ...legs('stones-stick', { kind: 'bar', ch: 1, a: [-3.5, 1.9, 0], b: [2.0, 1.9, 0], thick: 0.09 }, { spread: 0.42, back: true, z: -0.135 }),
      { id: 'stones-stick-notches', kind: 'tubes', material: 'iron', ch: 1, paths: upto(ROWN - 1).map((k) => [[STONE_X(k), 1.72, 0.06], [STONE_X(k), 2.08, 0.06]]), thick: 0.02, g: 180 },
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('prod', `987654321 × 123456789 = ${PRODUCT}`, [0, 2.75, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 6.0, 6.6, 10.2, 10.6) });
    for (let k = 0; k < ROWN; k += 1) {
      L(`l${k}`, String(k + 1), [STONE_X(k), FLOOR + 0.62, 0.6], { size: 'xs', tone: 'gold', alpha: fade(local, 11.0 + k * 0.35, 11.3 + k * 0.35, 15.4, 15.8) });
      L(`r${k}`, String(ROWN - k), [STONE_X(k), FLOOR - 0.2, 0.6], { size: 'xs', tone: 'light', alpha: fade(local, 11.0 + (ROWN - 1 - k) * 0.35, 11.3 + (ROWN - 1 - k) * 0.35, 15.4, 15.8) });
    }
    L('cubes', `${BLOCK.join(' × ')} = ${cubes(...BLOCK)}, turned: ${cubes(BLOCK[2], BLOCK[1], BLOCK[0])}`, [2.9, 0.1, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 16.4, 17.0, end, scene.dur) });
    L('laws', 'commutativity · associativity · distributivity', [0, 2.75, 0], { size: 'xs', tone: 'light', alpha: fade(local, 26.0, 26.6, end, scene.dur) });
  },
};

const MERGE = [12.0, 15.0];
const birdPath = (cx, cy, s) => [[cx - s, cy + s * 0.45, 0], [cx - s * 0.4, cy + s * 0.1, 0], [cx, cy, 0], [cx + s * 0.4, cy + s * 0.1, 0], [cx + s, cy + s * 0.45, 0]];
const mist = {
  props(local, key) {
    if (key.endsWith(':drops')) {
      const u = Math.min(1, Math.max(0, (local - 2) / 4)); const ease = u * u * (3 - 2 * u);
      return [
        { id: 'pane', kind: 'slab', material: 'glass', ch: 1, pos: [-0.6, 1.5, -0.8], size: [4.0, 1.6, 0.06], g: 400 },
        { id: 'drops', kind: 'spheres', material: 'water', ch: 2, points: [[-2.0 + 0.5 * ease, 2.0 - 0.5 * ease, -0.7], [-1.0 - 0.5 * ease, 2.0 - 0.5 * ease, -0.7], [0.6, 1.9, -0.7]], radius: 0.24, g: 240 },
        ...legs('mist-pane', { kind: 'slab', ch: 1, pos: [-0.6, 1.5, -0.8], size: [4.0, 1.6, 0.06] }, { back: true, spread: 0.4 }),
        { id: 'tiles', kind: 'spheres', material: 'ice', ch: 2, points: upto(9).map((k) => [-3.6 + k * 0.8, -0.6, 0.2]), radius: 0.18, g: 300 },
        // the ice tiles rest on a thin iron rail on two rods
        { id: 'mist-rail-bar', kind: 'bar', material: 'iron', tint: '#4a4440', ch: 2, g: 0, a: [-3.8, -0.8, 0.2], b: [3.8, -0.8, 0.2], thick: 0.02 },
        rod('mist-rail-legL', [-3.75, -0.82, 0.2], { ch: 2 }), rod('mist-rail-legR', [3.75, -0.82, 0.2], { ch: 2 }),
        { id: 'cloud', kind: 'cloud', material: 'smoke', pos: [1.6, 1.9, -0.5], size: [1.6, 0.6, 0.4], g: 500 },
      ];
    }
    const out = [];
    upto(9).forEach((k) => { const lift = Math.min(1, Math.max(0, (local - 17 - k * 0.2) / 6)); out.push({ id: `bird${k}`, kind: 'dust', material: 'light', paths: [birdPath(-3.6 + k * 0.8 + lift * Math.sin(k) * 0.8, -0.6 + lift * (2.2 + (k % 3) * 0.7), 0.3 + 0.25 * lift)], thick: 0.05, g: 160 }); });
    out.push({ id: 'shore', kind: 'bar', material: 'stone', ch: 1, a: [-4.2, FLOOR + 0.05, 1.4], b: [4.2, FLOOR + 0.05, 1.4], thick: 0.08, g: 300 });
    out.push(rod('mist-shore-bedL', [-3.8, FLOOR - 0.026, 1.4], { ch: 1 }), rod('mist-shore-bedR', [3.8, FLOOR - 0.026, 1.4], { ch: 1 }));
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('m', `merge: ${objectsAfter(EVENTS[0])} drop, though 1 + 1 = 2`, [-1.4, 0.6, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 6.0, 6.6, 15.4, 15.8) });
    const off = EVENTS.filter((e) => objectsAfter(e) !== sumOfParts(e)).length;
    L('ev', `in ${off} of ${EVENTS.length} merges and splits, the count of things is not the sum`, [0, -0.35, 0], { size: 'xs', tone: 'light', alpha: fade(local, 11.0, 11.6, 15.4, 15.8) });
    L('ideal', 'ideal numbers: 1 + 1 = 2, always', [0, 2.9, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 16.2, 16.8, end, scene.dur) });
    L('own', 'our own birds, not Escher\'s print', [0, -1.25, 0.6], { size: 'xs', tone: 'dim', alpha: fade(local, 21.2, 21.8, end, scene.dur) });
  },
};

const WHEEL_X = Object.freeze({ 2: -3.9, 3: -1.9, 4: 0.1, 5: 2.2, 11: 0.0 });
const wheelR = (k) => 0.35 + 0.08 * k;
/** The links of a chain of m links wrapped on a wheel of k teeth: link j sits on tooth j mod k, a turn further out. */
const wrap = (k, m, cx, cy) => upto(m - 1).map((j) => { const turn = Math.floor(j / k); const a = Math.PI / 2 - ((j % k) / k) * 2 * Math.PI; const r = wheelR(k) + 0.12 + turn * 0.075; return [cx + r * Math.cos(a), cy + r * Math.sin(a), 0.12]; });
const linkAround = (p) => upto(8).map((j) => { const a = (j / 8) * 6.2832; return [p[0] + 0.05 * Math.cos(a), p[1] + 0.05 * Math.sin(a), p[2]]; });
const wheels = {
  props(local, key) {
    const n = Number(key.split(':').at(-1)); const m = Number(euclid(n)); const out = [];
    const ks = n === 4 ? [2, 3, 4, 5] : [11]; const cy = 0.5;
    ks.forEach((k) => {
      const cx = WHEEL_X[k]; const links = wrap(k, m, cx, cy); const left = m % k;
      out.push({ id: `w${n}-${k}`, kind: 'gear', material: 'brass', ch: 1, pos: [cx, cy, 0], radius: wheelR(k), teeth: k, thick: 0.2, angle: 0, g: 200 });
      out.push(rod(`wheels-axle-w${n}k${k}`, [cx, cy, -0.132], { ch: 1 }));
      out.push({ id: `c${n}-${k}`, kind: 'tubes', material: 'iron', ch: 2, paths: links.slice(0, m - left).map(linkAround), thick: 0.012, g: Math.min(700, 18 * (m - left)) });
      if (left) out.push({ id: `x${n}-${k}`, kind: 'tubes', material: 'brass', ch: 2, paths: links.slice(m - left).map(linkAround), thick: 0.02, g: 40 });
    });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8; const n = local < 20.6 ? 4 : 5; const m = euclid(n);
    const ks = n === 4 ? [2, 3, 4, 5] : [11];
    ks.forEach((k) => L(`k${n}${k}`, `${k} teeth: ${m} = ${m / BigInt(k)}·${k} + ${m % BigInt(k)}`, [WHEEL_X[k], k === 3 || k === 5 ? -1.55 : -1.05, 0], { size: 'xs', tone: m % BigInt(k) === 1n ? 'ember' : 'gold', alpha: fade(local, n === 4 ? 5.6 + (k - 2) * 0.6 : 21.4, n === 4 ? 6.2 + (k - 2) * 0.6 : 22.0, n === 4 ? 20.2 : end, n === 4 ? 20.6 : scene.dur) }));
    L('m', `${n}! + 1 = ${m}`, [0, 2.3, 0], { size: 'md', tone: 'light', alpha: n === 4 ? fade(local, 1.0, 1.6, 20.2, 20.6) : fade(local, 21.2, 21.8, end, scene.dur) });
    const table = TABLE.map(({ k, m: x, p }) => `${k}!+1 = ${x}, least prime ${p}`);
    L('tab', table.slice(0, 4).join('   '), [0, -1.55, 0.5], { size: 'xs', tone: 'dim', alpha: fade(local, 26.6, 27.2, end, scene.dur) });
  },
};

const every_ = {
  props(local) {
    const out = [
      { id: 'wN', kind: 'gear', material: 'brass', ch: 1, pos: [-3.4, 0.9, 0], radius: 1.0, teeth: 16, thick: 0.25, angle: -0.08 * local, g: 600 },
      { id: 'wNt', kind: 'text', text: 'N', pos: [-3.4, 0.9, 0.2], height: 0.8, material: 'iron', ch: 3 },
      rod('every-axle-wN', [-3.4, 0.9, -0.157], { ch: 1 }),
    ];
    steps(4).forEach((_, j) => { out.push({ id: `st${j}`, kind: 'disc', material: 'brass', ch: 2, pos: [-1.6 + j * 1.15, -0.5, 0.1], radius: 0.36, thick: 0.2, on: 16.0 + j * 0.6, g: 80 }); out.push(pin(`every-step${j}`, out.at(-1))); });
    steps(4).forEach((_, j) => out.push({ id: `sn${j}`, kind: 'text', text: String(j + 1), pos: [-1.6 + j * 1.15, -0.5, 0.25], height: 0.36, material: 'iron', ch: 3 }));
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    steps(4).forEach((s, j) => L(`r${j}`, s.rule, [-1.6 + j * 1.15, j === 5 ? 0.6 : j % 2 ? -1.55 : -1.1, 0.2], { size: 'xs', tone: 'light', alpha: fade(local, 16.4 + j * 0.6, 17.0 + j * 0.6, end, scene.dur) }));
    const runs = STEP_RUNS; const same = runs.every((r) => r.length === runs[0].length && r.every((s) => s.ok));
    L('runs', same ? `N = 2 … 21: ${runs[0].length} steps each time, every one true` : 'a step failed', [1.2, 1.9, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 21.4, 22.0, end, scene.dur) });
    L('gen', 'any N  ⟶  every N', [1.2, 1.2, 0], { size: 'md', tone: 'gold', alpha: fade(local, 11.0, 11.6, 15.4, 15.8) });
    L('readers', 'two readers, the same stamps: agreement without counting', [1.2, 0.25, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 22.6, 23.2, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Euclid\'s theorem, Natural number and Multiplication algorithm, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Euclid%27s_theorem',
  note: 'A deep dive of episode 8, on the book\'s second chapter. Captions are original; the product, the counts, N!+1 and its factors are computed; the birds of mist are our own picture, not Escher\'s print.',
});
export const CAST = Object.freeze([
  ...castOf('numerals'),
  C('counting, the ground of the laws', 'tally stick', 'wood', 'stones', 'counting the same things in any order gives one number; the laws of + and · rest on that', 'one notch per stone, the same nine whether read from left or right', 'tnt.count',
    'stones that merge or split break the picture; ideal numbers never do'),
  C('N!+1 against each number up to N', 'chain', 'iron', 'wheels', 'N!+1 leaves remainder 1 on division by every k from 2 to N', 'a chain of N!+1 links wrapped on a k-tooth wheel leaves one link over', 'tnt.euclid',
    'this is one N at a time; "whatever N is" needs an argument, not a row of wheels'),
  C('a divisor larger than N', 'odometer', 'brass', 'wheels', 'the least prime factor of N!+1 exceeds N', 'a larger wheel the chain fits exactly, every link on a tooth', 'tnt.euclid',
    'a wheel is chosen by looking; the proof never finds the prime, only shows it is above N'),
  C('a proof slowed into steps', 'rubber stamp', 'brass', 'every', 'each step of the argument is licensed by a rule, the last of them generalization', 'stamps pressed one by one, each a named mark', 'tnt.steps',
    'stamps are pressed in order by hand; a step of reasoning can be checked by anyone, in any order'),
]);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.count': P('the digit rules give 987654321 × 123456789 = 121932631112635269; a block\'s count is the same in every turned order for all triples 1..6; a row counted from both ends meets', () => {
    if (PRODUCT !== (987654321n * 123456789n).toString()) return { ok: false, cases: 1, fault: 'product' };
    const triples = upto(6, 1).flatMap((a) => upto(6, 1).flatMap((b) => upto(6, 1).map((c) => [a, b, c])));
    const r = every(triples, ([a, b, c]) => [cubes(a, b, c), cubes(b, a, c), cubes(c, b, a), cubes(a, c, b)].every((x) => x === a * b * c) || 'turned count differs');
    return r.ok && upto(ROWN - 1).every((k) => (k + 1) + (ROWN - k) === ROWN + 1) ? { ok: true, cases: r.cases + 1 + ROWN } : r;
  }),
  'tnt.euclid': P('for N = 3..10, N!+1 leaves remainder 1 on division by every k from 2 to N, and its least prime factor exceeds N', () => every(TABLE.flatMap(({ k: n, m, p }) => upto(n, 2).map((k) => ({ n, k, m, p }))), ({ n, k, m, p }) => (m % BigInt(k) === 1n && p > BigInt(n)) || 'fails')),
  'tnt.steps': P('the argument for N, as six atomic steps, is re-run for N = 2..21: the same six steps each time, every claim true', () => every(upto(21, 2), (n) => { const s = steps(n); return (s.length === 6 && s.every((x) => x.ok)) || `N = ${n}`; })),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { stones, mist, wheels, every: every_ } });
