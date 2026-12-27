/**
 * Episode 8, deep dive 6: "Seven punches for all of arithmetic" (plan s3.dv2; docs/rebuild/geb-study/02-DIVE-BRIEF.md).
 * It branches from the translation scene: a case of brass punches strikes six sentences of number theory into a gold
 * plate (prime, square, cube and "infinitely many" have no punch of their own), "greater than" is spelled by an iron
 * ratchet that must turn at least one tooth; numerals are poured into the hollow of an open formula and a net of thread
 * closes the row; and keys cut as different strings open the same meaning. Every verdict is computed (tnt-cinema.js).
 */
import { tnt } from '../../core/geb/index.js';
import { compile, holds, wellFormed } from '../../core/geb/tnt-cinema.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { sceneOf } from './ep08-play.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import { stand, legs, pin, rod, rail, floated, byId } from './ep08-stand-b.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
const N1729 = tnt.numeral(1729);
const isPrime = (n) => n > 1 && upto(Math.floor(Math.sqrt(n)), 2).every((d) => d < 2 || n % d !== 0);
/** Truth of a closed formula with each quantifier depth given its own top (all the same when one number is given). */
export const truth = (f, tops, env = {}) => compile(f)(env, (d) => (Array.isArray(tops) ? tops[Math.min(d, tops.length - 1)] : tops));

// ---- the six sentences --------------------------------------------------------------------------------------------
export const SIX = Object.freeze([
  Object.freeze({ en: '5 is prime', tnt: '~∃a:∃b:(SSa·SSb)=SSSSS0', tops: 6 }),
  Object.freeze({ en: '2 is not a square', tnt: '~∃b:(b·b)=SS0', tops: 6 }),
  Object.freeze({ en: '1729 is a sum of two cubes', tnt: `∃b:∃c:${N1729}=(((b·b)·b)+((c·c)·c))`, show: '∃b:∃c:S…S0=(((b·b)·b)+((c·c)·c))', tops: 12 }),
  Object.freeze({ en: 'no sum of two positive cubes is a cube', tnt: '∀a:~∃b:∃c:((a·a)·a)=(((Sb·Sb)·Sb)+((Sc·Sc)·Sc))', tops: 16 }),
  Object.freeze({ en: 'there are infinitely many primes', tnt: '∀d:∃c:<∃e:(d+Se)=c∧~∃a:∃b:(SSa·SSb)=c>', tops: [24, 60] }),
  Object.freeze({ en: '6 is even', tnt: '∃e:(SS0·e)=SSSSSS0', tops: 6 }),
]);
export const PUNCHES = Object.freeze(['∀', '∃', '=', '+', '·', 'S', '0', '~', '∧', '∨', '⊃']);
export const GREATER = '∃c:<~c=0∧a=(b+c)>'; export const SLOPPY = '∃c:a=(b+c)';
const SENT_AT = (k) => (k === 0 ? 0.4 : 3.4 + 4.2 * k);
export const RATCHET = Object.freeze({ c: Object.freeze([0, -0.62, 0]), r: 0.62, teeth: 12, turn: [29.4, 31.4], c0: 3 });

// ---- pouring numerals ------------------------------------------------------------------------------------------------
export const OPEN = '(b+S0)=SS0';
export const moldX = (b) => -3.85 + 1.1 * b;
export const COMM_B = '∀c:(b+c)=(c+b)';

// ---- keys ------------------------------------------------------------------------------------------------------------
export const EVEN = Object.freeze(['∃e:(SS0·e)=SSSSSS0', '∃e:(e·SS0)=SSSSSS0', '∃e:SSSSSS0=(SS0·e)']);
export const NOSQ = Object.freeze(['~∃b:(b·b)=SS0', '∀b:~(b·b)=SS0']);
export const cubePairs = (n, top = 12) => upto(top, 1).flatMap((b) => upto(top, b).filter((c) => b ** 3 + c ** 3 === n).map((c) => [b, c]));
export const LAYERS = Object.freeze(['(SSa·SSb)=c', '~∃a:∃b:(SSa·SSb)=c', '<∃e:(d+Se)=c∧~∃a:∃b:(SSa·SSb)=c>', '∃c:<∃e:(d+Se)=c∧~∃a:∃b:(SSa·SSb)=c>', '∀d:∃c:<∃e:(d+Se)=c∧~∃a:∃b:(SSa·SSb)=c>']);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay); the scene
// borrowed from the episode takes the episode's own frames (ep08-play.js FRAMES)
const PHONE = Object.freeze({punches: [[0,[-0.04,1.91,-0.04],9.55], [4.8,[-0.04,0.55,0.03],9.6], [13,[-0.04,0.55,0.03],7.4], [17.2,[-0.04,0.55,0.03],9.6], [38.6,[-0.04,0.55,0.03],6.2]],pour: [[0,[0.03,1.41,-0.11],8], [6.2,[0.06,2.14,0.01],6.6], [11.4,[0.06,0.14,0.01],7.2], [16.4,[0.06,1.64,0.01],6.5], [21.4,[0.06,1.44,0.01],6.5], [26.6,[0.06,0.14,0.01],9.6]],keys: [[0,[0.02,1.79,-0.07],9.4], [6.2,[-0.31,0.32,-0.02],8.77], [11.2,[-0.31,0.32,-0.02],8.2], [16.6,[-0.03,-0.94,0.07],9.4], [27.4,[0,-0.44,0.08],8.78], [31,[0,0.64,0.03],8.77]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d6',
  title: 'Seven punches for all of arithmetic',
  scenes: [
    sceneOf('translate', [
      { at: 0.4, say: '"Square" is no symbol of TNT; it is said with · and ∃.' },
      { at: 5.8, say: 'How far can a handful of symbols reach?' },
      { at: 10.6, say: 'Take six sentences of number theory and strike them all.' },
      { at: 15.4, say: 'Then pour numbers in, and cut keys.' },
    ]),
    {
      id: 'punches', dur: 42, title: 'Striking the plates',
      beats: [
        { at: 0.4, say: 'Eleven punches, ∀ to ⊃, plus letters and brackets: nothing more.' },
        { at: 4.0, say: '"Prime" has no punch: no two numbers above 1 multiply to 5.' },
        { at: 8.0, say: '"Square" and "cube" are struck with · and a quantifier.' },
        { at: 12.2, say: '1729 is a sum of two cubes; its numeral has 1729 S.' },
        { at: 16.4, say: 'No cube is a sum of two positive cubes: Sb keeps each positive.' },
        { at: 20.6, say: 'Infinitely many primes: above every d there is one. No infinity needed.' },
        { at: 24.8, say: '6 is even: some e doubles to six.' },
        { at: 28.8, say: '"Greater than" goes too: a>b means a=b+c, with c not 0.' },
        { at: 33.6, say: 'Drop ~c=0, and it fails exactly where a equals b.' },
        { at: 37.8, say: 'Six plates do not show every sentence can be said, or proved.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.1, 0, 0.75, 9.6) }, { at: 42, ...FRONT(9.6, 1.2, 0.3, 0.75, 9.6) }],
      shots: [...SIX.map((_, k) => ({ at: SENT_AT(k), key: `dv:d6:plate:${k}`, dur: k ? 0.5 : 3.0, stagger: k ? 0.2 : 0.5, lift: k ? 0.3 : 0.8 })), { at: 28.4, key: 'dv:d6:plate:gt', dur: 0.8, stagger: 0.3, lift: 0.5 }],
    },
    {
      id: 'pour', dur: 36, title: 'Pouring numbers',
      beats: [
        { at: 0.4, say: '(b+S0)=SS0 has a hollow, b: pour in a numeral to test it.' },
        { at: 5.4, say: 'Only S0 casts true: the formula picks out one number, a property.' },
        { at: 10.6, say: '∃b: seals the row: some pour works, so the sentence is true.' },
        { at: 15.6, say: '∀b: claims every pour works: false, already at 0.' },
        { at: 20.6, say: 'Rename b to c: the same truths, pour for pour.' },
        { at: 25.8, say: '∀c:(b+c)=(c+b) still has b open: a property every b has.' },
        { at: 31.0, say: 'Truth belongs to closed formulas; open ones only describe.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.0, 0, 0.2, 9.6) }, { at: 36, ...FRONT(9.2, 1.1, 0.3, 0.2, 9.6) }],
      shots: [{ at: 0.4, key: 'dv:d6:pour:b', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 20.2, key: 'dv:d6:pour:c', dur: 0.8, stagger: 0.3, lift: 0.4 }, { at: 25.4, key: 'dv:d6:pour:comm', dur: 1.0, stagger: 0.3, lift: 0.5 }],
    },
    {
      id: 'keys', dur: 38, title: 'Different keys, one meaning',
      beats: [
        { at: 0.4, say: 'Three strings say 6 is even: different shapes, one meaning.' },
        { at: 5.4, say: 'The rules see only shapes; that they agree is our reading.' },
        { at: 10.4, say: 'Only derivations will connect them: equivalence must be earned.' },
        { at: 15.0, say: '1729: a search over all pairs finds 10³+9³ and 12³+1³.' },
        { at: 20.0, say: 'Writing Sb for b keeps a cube positive, since numbers start at 0.' },
        { at: 25.0, say: 'Euclid\'s primes, layer by layer: first an atom, then ~∃a:∃b:.' },
        { at: 30.2, say: '(d+Se) is always above d; ∃c: and ∀d: close the sentence.' },
        { at: 34.6, say: 'Built from the inside out, as every long formula is.' },
      ],
      camera: [{ at: 3, ...FRONT(9.8, 1.0, 0, 0.6, 9.4) }, { at: 38, ...FRONT(9.4, 1.1, 0.3, 0.6, 9.4) }],
      shots: [{ at: 0.4, key: 'dv:d6:keys:even', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 14.6, key: 'dv:d6:keys:cubes', dur: 1.4, stagger: 0.4, lift: 0.6 }, { at: 24.6, key: 'dv:d6:keys:prime', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const PLATE_Y = 0.75;
const punchX = (j) => -4.0 + j * 0.8;
const sentenceOf = (key) => (key.endsWith(':gt') ? 'gt' : Number(key.split(':').at(-1)));
// The punches' verdicts do not depend on time either: each sentence's truth and the sloppy definition's misses, once.
let PUNCH_DONE = null;
const punchDone = () => (PUNCH_DONE ??= Object.freeze({
  truths: Object.freeze(SIX.map((x) => truth(x.tnt, x.tops))),
  fails: Object.freeze(upto(20).flatMap((a) => upto(20).map((b) => ({ a, b }))).filter(({ a, b }) => truth(SLOPPY, 40, { a, b }) !== a > b)),
}));
const punches = {
  props(local, key) {
    const k = sentenceOf(key);
    const str = k === 'gt' ? GREATER : SIX[k].show ?? SIX[k].tnt;
    const out = [];
    PUNCHES.forEach((p, j) => {
      const used = str.includes(p); const strike = used ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (local - (k === 'gt' ? 28.4 : SENT_AT(k)) - 0.6 - 0.05 * j) / 0.5)))) : 0;
      out.push({ id: `pu${j}`, kind: 'disc', material: 'brass', ch: 1, pos: [punchX(j), 2.55 - 0.25 * strike, 0], radius: 0.27, thick: 0.3, g: 60 });
      out.push({ id: `pt${j}`, kind: 'text', text: p, pos: [punchX(j), 2.55 - 0.25 * strike, 0.26], height: 0.32, material: 'iron', ch: 3, g: 40 });
    });
    out.push({ id: 'plate', kind: 'slab', material: 'iron', ch: 2, pos: [0, PLATE_Y, -0.1], size: [7.8, 0.95, 0.12], g: 500 });
    out.push({ id: `pl-${k}`, kind: 'text', text: str, pos: [0, PLATE_Y, 0.06], height: str.length > 40 ? 0.25 : 0.3, material: 'gold', ch: 3 });
    if (k === 'gt') {
      const u = Math.min(1, Math.max(0, (local - RATCHET.turn[0]) / (RATCHET.turn[1] - RATCHET.turn[0]))); const ease = u * u * (3 - 2 * u);
      out.push({ id: 'gear', kind: 'gear', material: 'iron', ch: 1, pos: RATCHET.c, radius: RATCHET.r, teeth: RATCHET.teeth, thick: 0.22, angle: -ease * RATCHET.c0 * (2 * Math.PI / RATCHET.teeth), g: 500 });
      out.push({ id: 'pawl', kind: 'bar', material: 'iron', ch: 1, a: [RATCHET.c[0] + RATCHET.r + 0.55, RATCHET.c[1] + 0.55, 0.1], b: [RATCHET.c[0] + RATCHET.r + 0.05, RATCHET.c[1] + 0.12, 0.1], thick: 0.04, g: 80 });
    }
    return out;
  },
  labels(local, L, scene) {
    const kk = local >= 28.4 ? 'gt' : Math.min(5, Math.max(0, [0, 7.6, 11.8, 16.0, 20.2, 24.4, 99].findIndex((t) => t > local) - 1));
    if (kk !== 'gt') {
      const s = SIX[kk]; const t = punchDone().truths[kk];
      L('en', s.en, [0, 1.6, 0], { size: 'md', tone: 'light', alpha: fade(local, SENT_AT(kk) + 0.6, SENT_AT(kk) + 1.1, (kk === 5 ? 28.4 : SENT_AT(kk + 1)) - 0.3, kk === 5 ? 28.4 : SENT_AT(kk + 1)) });
      L('tv', `${t ? 'true' : 'false'}, checked ${Array.isArray(s.tops) ? `d ≤ ${s.tops[0]}, c ≤ ${s.tops[1]}` : `to ${s.tops}`}`, [0, -0.05, 0], { size: 'xs', tone: t ? 'gold' : 'ember', alpha: fade(local, SENT_AT(kk) + 1.0, SENT_AT(kk) + 1.5, (kk === 5 ? 28.4 : SENT_AT(kk + 1)) - 0.3, kk === 5 ? 28.4 : SENT_AT(kk + 1)) });
      if (kk === 2) L('abbr', 'S…S0: the numeral 1729, written in full', [0, -0.45, 0], { size: 'xs', tone: 'dim', alpha: fade(local, SENT_AT(2) + 1.2, SENT_AT(2) + 1.8, SENT_AT(3) - 0.3, SENT_AT(3)) });
    } else {
      L('gt', 'a > b', [0, 1.6, 0], { size: 'md', tone: 'light', alpha: fade(local, 29.0, 29.6, scene.dur - 0.8, scene.dur) });
      L('teeth', `b → a: ${RATCHET.c0} teeth, c = ${RATCHET.c0}`, [RATCHET.c[0] - 2.1, RATCHET.c[1], 0], { size: 'xs', tone: 'gold', alpha: fade(local, 31.4, 32.0, 33.4, 33.8) });
      const { fails } = punchDone();
      L('sloppy', `${SLOPPY}: wrong on ${fails.length} pairs, every one with a = b`, [RATCHET.c[0] - 2.4, RATCHET.c[1] + 0.05, 0], { lang: 'zxx', size: 'xs', tone: 'ember', alpha: fade(local, 34.0, 34.6, scene.dur - 0.8, scene.dur) });
      L('half', 'b is a power of 10: still half struck', [2.6, -0.9, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 38.0, 38.6, scene.dur - 0.8, scene.dur) });
    }
  },
};

const NET_AT = [6.0, 8.0];
const netPaths = (lift) => {
  const xs = upto(8).map((j) => -4.45 + j * 1.1); const zs = [-0.55, 0, 0.55]; const y = (x, z) => -0.15 + lift - 0.12 * (z / 0.55) ** 2;
  return [...zs.map((z) => xs.map((x) => [x, y(x, z), z])), ...xs.map((x) => zs.map((z) => [x, y(x, z), z]))];
};
const pour = {
  props(local, key) {
    const v = key.split(':').at(-1);
    const out = [];
    for (let b = 0; b < 8; b += 1) {
      out.push({ id: `m${b}`, kind: 'slab', material: 'wax', ch: 1, pos: [moldX(b), -1.1, 0], size: [0.9, 0.55, 0.5], g: 80 });
      const ok = v === 'comm' ? true : tnt.evaluate(tnt.substitute(OPEN, 'b', tnt.numeral(b)), {}, [0, 1]);
      out.push({ id: `cast${b}-${v === 'comm' ? 'c' : 'o'}`, kind: 'spheres', material: ok ? 'gold' : 'stone', ch: 2, points: [[moldX(b), ok ? -0.62 : -0.7, 0.05]], radius: ok ? 0.2 : 0.12, on: (v === 'b' ? 4.0 + b * 0.25 : 0), g: 30 });
    }
    const text = v === 'b' ? OPEN : v === 'c' ? '(c+S0)=SS0' : COMM_B;
    out.push({ id: `f-${v}`, kind: 'text', text, pos: [0, 2.2, 0], height: 0.5, material: 'chalk', ch: 3 });
    const lift = 2.6 * (1 - Math.min(1, Math.max(0, (local - NET_AT[0]) / (NET_AT[1] - NET_AT[0]))));
    if (v !== 'comm') out.push({ id: 'net', kind: 'tubes', material: 'thread', ch: 2, paths: netPaths(v === 'b' ? lift : 0), thick: 0.018, g: 500 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    for (let b = 0; b < 8; b += 1) L(`n${b}`, tnt.numeral(b), [moldX(b), b % 2 ? -1.97 : -1.55, 0.3], { lang: 'zxx', size: 'xs', alpha: fade(local, 3.8 + b * 0.2, 4.3 + b * 0.2, 25.0, 25.4) });
    const ex = holds(`∃b:${OPEN}`, {}, { base: 30 }); const all = holds(`∀b:${OPEN}`, {}, { base: 30 });
    L('ex', `∃b:${OPEN}  ${ex ? 'true' : 'false'}`, [-2.2, 1.35, 0], { lang: 'zxx', size: 'sm', tone: ex ? 'gold' : 'ember', alpha: fade(local, 10.8, 11.6, 25.0, 25.4) });
    L('all', `∀b:${OPEN}  ${all ? 'true' : 'false'}`, [2.2, 1.35, 0], { lang: 'zxx', size: 'sm', tone: all ? 'gold' : 'ember', alpha: fade(local, 15.8, 16.6, 25.0, 25.4) });
    const same = upto(30).every((n) => holds(tnt.show(tnt.substitute('(c+S0)=SS0', 'c', tnt.numeral(n)))) === holds(tnt.show(tnt.substitute(OPEN, 'b', tnt.numeral(n)))));
    L('same', same ? 'same truth for every pour, 0 to 30' : 'differs', [0, 0.65, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 21.4, 22.0, 25.0, 25.4) });
    const every30 = upto(30).every((b) => holds(COMM_B, { b }, { base: 30 }));
    L('open', every30 ? `open in b; true for each b from 0 to 30` : 'fails', [0, 0.65, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 26.6, 27.2, end, scene.dur) });
    L('free', 'b: free', [0, 1.6, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 26.2, 26.8, end, scene.dur) });
  },
};

const B = 0.34;
const typeRow = (s, y, id) => { const cs = [...s]; return cs.flatMap((c, j) => { const x = (j - (cs.length - 1) / 2) * B - 0.6; return [
  { id: `${id}${j}`, kind: 'slab', material: 'iron', ch: 1, pos: [x, y, 0], size: [B * 0.92, 0.42, 0.22], g: 40 },
  { id: `${id}${j}t`, kind: 'text', text: c, pos: [x, y, 0.23], height: 0.27, material: 'gold', ch: 3, g: 36 }]; }); };
// The keys' verdicts do not depend on time: computed once, on first use, then read every frame.
let KEYS_DONE = null;
const keysDone = () => (KEYS_DONE ??= Object.freeze({
  even: Object.freeze(EVEN.map((s) => truth(s, 6))),
  pairs: cubePairs(1729),
  prime: upto(30).every((d) => truth(LAYERS[3], [60, 60], { d })),
}));
const keys = {
  props(local, key) {
    const v = key.split(':').at(-1);
    if (v === 'even') return EVEN.flatMap((s, k) => typeRow(s, 2.0 - k * 0.85, `e${k}-`));
    if (v === 'cubes') {
      const block = (id, e, x, y0) => ({ id, kind: 'slab', material: 'stone', ch: 1, pos: [x, y0 + e / 2, 0], size: [e, e, e], g: Math.round(80 + e * 220) });
      const s = 0.11; // ten units to 1.1
      return [block('c10', 10 * s, -3.3, -1.45), block('c9', 9 * s, -2.0, -1.45), block('c12', 12 * s, 1.6, -1.45), block('c1', 1 * s, 2.75, -1.45)];
    }
    return LAYERS.map((s, k) => ({ id: `ly${k}`, kind: 'text', text: s, pos: [0, -0.8 + k * 0.72, 0.05], height: 0.27, material: k === LAYERS.length - 1 ? 'gold' : 'chalk', ch: 3, on: 25.6 + k * 1.2 }));
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    const done = keysDone();
    EVEN.forEach((s, k) => L(`ev${k}`, done.even[k] ? 'true' : 'false', [3.6, 2.0 - k * 0.85, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 4.0 + 0.3 * k, 4.5 + 0.3 * k, 14.2, 14.6) }));
    L('diff', `${new Set(EVEN).size} different strings`, [-0.6, -0.6, 0], { size: 'sm', tone: 'ember', alpha: fade(local, 5.8, 6.4, 14.2, 14.6) });
    L('sq', `also: ${NOSQ[0]}  vs  ${NOSQ[1]}`, [-0.6, -1.05, 0], { lang: 'zxx', size: 'xs', tone: 'dim', alpha: fade(local, 10.8, 11.4, 14.2, 14.6) });
    const { pairs } = done;
    L('p1', `${pairs[1][1]}³ + ${pairs[1][0]}³ = ${pairs[1][1] ** 3 + pairs[1][0] ** 3}`, [-2.65, 0.75, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 16.0, 16.6, 24.2, 24.6) });
    L('p2', `${pairs[0][1]}³ + ${pairs[0][0]}³ = ${pairs[0][1] ** 3 + pairs[0][0] ** 3}`, [2.15, 0.75, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 16.6, 17.2, 24.2, 24.6) });
    L('all', `all pairs to 12 searched: exactly ${pairs.length}`, [0, 1.5, 0], { size: 'xs', tone: 'light', alpha: fade(local, 17.4, 18.0, 24.2, 24.6) });
    L('pos', 'Sb ≥ 1 for every b: positive cubes only', [0, -0.25, 0.6], { size: 'xs', tone: 'dim', alpha: fade(local, 20.4, 21.0, 24.2, 24.6) });
    const ok = done.prime;
    L('chk', ok ? 'a prime above every d from 0 to 30, found' : 'fails', [0, 3.05, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 31.0, 31.6, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Taxicab number and Euclid\'s theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions are original and the TNT spellings are ours, each checked against direct arithmetic over the stated finite ranges; the cube pairs of 1729 are found by an exhaustive search; the 1729 numeral is shown abbreviated.',
});
export const CAST = Object.freeze([
  C('the symbols of TNT', 'rubber stamp', 'brass', 'punches', 'eleven logical and arithmetic symbols, with letters and brackets, spell every sentence struck here', 'a case of punches, each one mark, struck in sequence into a plate', 'tnt.punches',
    'a punch case is finite and these plates are six; whether every sentence can be struck is not shown'),
  C('"greater than", eliminated', 'ratchet', 'iron', 'punches', 'a>b exactly when a = b+c for some c that is not 0', 'a ratchet reaches a from b only by turning forward one tooth or more', 'tnt.greater',
    'a ratchet stops at its last tooth; c can be any number, and the formula never turns'),
  C('a quantifier closing an open formula', 'net', 'thread', 'pour', '∃b: is true when some numeral put for b gives a truth; ∀b: when every one does', 'one net thrown over the whole row of castings at once', 'tnt.pour',
    'the row ends at eight castings; ∃ and ∀ speak of every number, checked here to 30'),
  C('different strings, one meaning', 'movable type', 'gold', 'keys', 'three strings say 6 is even; the rules see three shapes, our reading sees one claim', 'three settings of type, block for block different, read as the same words', 'tnt.keys',
    'type read aloud is plainly the same claim; that these strings are interderivable must still be proved'),
]);
export const PROOFS = Object.freeze({
  'tnt.punches': P('each spelling agrees with direct arithmetic: primality, squares and evenness for n = 2..30, the 1729 cubes, cubes to 16, and a prime above each d to 24', () => {
    const fams = [
      [(N) => `~∃a:∃b:(SSa·SSb)=${N}`, isPrime], [(N) => `~∃b:(b·b)=${N}`, (n) => !Number.isInteger(Math.sqrt(n))], [(N) => `∃e:(SS0·e)=${N}`, (n) => n % 2 === 0],
    ];
    const cases = fams.flatMap(([f, want]) => upto(30, 2).map((n) => ({ f: f(tnt.numeral(n)), want: want(n) })));
    const r = every(cases, ({ f, want }) => truth(f, 30) === want || 'disagrees');
    if (!r.ok) return r;
    const six = every(SIX, (s) => truth(s.tnt, s.tops) || `${s.en} is false in range`);
    return six.ok ? { ok: true, cases: r.cases + six.cases } : six;
  }),
  'tnt.greater': P('∃c:<~c=0∧a=(b+c)> holds exactly when a > b, for all pairs 0..20; without ~c=0 it is wrong exactly on the 21 pairs with a = b', () => {
    const pairs = upto(20).flatMap((a) => upto(20).map((b) => ({ a, b })));
    const r = every(pairs, ({ a, b }) => truth(GREATER, 40, { a, b }) === a > b || 'not greater');
    if (!r.ok) return r;
    const wrong = pairs.filter(({ a, b }) => truth(SLOPPY, 40, { a, b }) !== a > b);
    return wrong.length === 21 && wrong.every(({ a, b }) => a === b) ? { ok: true, cases: r.cases * 2 } : { ok: false, cases: r.cases, fault: `${wrong.length} wrong` };
  }),
  'tnt.pour': P('(b+S0)=SS0 holds for b = 1 only (0..30), so ∃ is true and ∀ false; renaming b to c changes no truth; ∀c:(b+c)=(c+b) holds for every b to 30', () => {
    const r = every(upto(30), (b) => (tnt.evaluate(tnt.substitute(OPEN, 'b', tnt.numeral(b)), {}, [0, 1]) === (b === 1) && holds(COMM_B, { b }, { base: 30 })) || 'pour');
    if (!r.ok) return r;
    const pairs = [[`∃b:${OPEN}`, '∃c:(c+S0)=SS0'], [`∀b:${OPEN}`, '∀c:(c+S0)=SS0'], ['~∃b:(b·b)=SS0', '~∃c:(c·c)=SS0']];
    const r2 = every(pairs, ([x, y]) => holds(x, {}, { base: 30 }) === holds(y, {}, { base: 30 }) || 'renaming changed a truth');
    return r2.ok && holds(`∃b:${OPEN}`) && !holds(`∀b:${OPEN}`) ? { ok: true, cases: r.cases + r2.cases } : { ok: false, cases: r.cases, fault: 'quantifiers' };
  }),
  'tnt.keys': P('the three spellings of evenness, and the two of "not a square", agree for every numeral 0..30 though no two strings are equal; 1729 has exactly two cube pairs; each layer of the prime sentence is well formed', () => {
    const fam = (fs) => upto(30).map((n) => fs.map((f) => truth(f.replaceAll('SSSSSS0', tnt.numeral(n)).replaceAll('=SS0', `=${tnt.numeral(n)}`), 40)));
    const r = every([...fam(EVEN), ...fam(NOSQ)], (row) => row.every((x) => x === row[0]) || 'spellings disagree');
    if (!r.ok) return r;
    if (new Set(EVEN).size !== 3 || NOSQ[0] === NOSQ[1]) return { ok: false, cases: r.cases, fault: 'strings repeat' };
    const pairs = cubePairs(1729); if (JSON.stringify(pairs) !== '[[1,12],[9,10]]') return { ok: false, cases: r.cases, fault: `pairs ${JSON.stringify(pairs)}` };
    const r2 = every(LAYERS, (s) => wellFormed(s).ok || 'ill formed');
    return r2.ok ? { ok: true, cases: r.cases + 1 + r2.cases } : r2;
  }),
});
export const INDEX = indexOf(PLAY);
// ---- what holds them up (ep08-stand-b.js): a rack behind the punches, rods behind the plate and the type, an axle post ---
const BACK = 0.026; // a rod's axis this far behind the back face of what it holds
const punchesStood = stand(punches, (ps) => { const m = byId(ps); const pu = m.get('pu0'); const z = -0.15 - BACK; const x0 = punchX(0) - 0.35; const x1 = punchX(PUNCHES.length - 1) + 0.35;
  // the punches slide on one rack rod behind their heads; the rack stands on two rods beyond the plate's ends
  const out = [rail('punches-rack-rail', [x0, 2.55, z], [x1, 2.55, z], pu), rod('punches-rack-rodL', [x0 + 0.03, 2.55 - 0.02, z], pu), rod('punches-rack-rodR', [x1 - 0.03, 2.55 - 0.02, z], pu),
    ...legs('punches-plate', m.get('plate'), { back: true, spread: 0.36 })];
  const gear = m.get('gear'); const pawl = m.get('pawl');
  if (gear) out.push(rod('punches-gear-post', [gear.pos[0], gear.pos[1], gear.pos[2] - gear.thick / 2 - BACK], gear));
  if (pawl) out.push(rod('punches-pawl-post', [pawl.a[0], pawl.a[1] - pawl.thick + 0.004, pawl.a[2]], pawl));
  return out; });
const NET_WHY = 'the net in its throw over the row: the quantifier ranging over every casting at once';
const pourStood = { ...pour, props: (local, key) => stand(pour, (ps) => ps.filter((p) => /^m\d$/.test(p.id)).map((p) => pin(`pour-${p.id}`, p)))
  .props(local, key).map((p) => (p.id === 'net' ? floated(p, NET_WHY) : p)) };
const keysStood = stand(keys, (ps, local, key) => { const m = byId(ps); const v = key.split(':').at(-1);
  if (v === 'even') { const top = m.get('e0-0'); return [-2.1, 0.9].map((x, i) => rod(`keys-type-rod${'LR'[i]}`, [x, top.pos[1] - 0.1, -0.11 - BACK], top)); }
  if (v === 'cubes') return ['c10', 'c9', 'c12', 'c1'].map((id) => pin(`keys-${id}`, m.get(id)));
  return []; });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { punches: punchesStood, pour: pourStood, keys: keysStood } });
