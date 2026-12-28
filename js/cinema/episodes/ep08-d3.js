/**
 * Episode 8, deep dive 3: "Reading and growing a formula" (plan s3.dv3; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the net of quantifiers and goes inside a formula: six formulas grown from one atom are read from the core
 * outward like the rings of a log (each ~ or quantifier one ring; four come out true, two false, computed); "power of two"
 * is spelled with divisors along a brass ruler, and the same trick fails for ten; type blocks are set by the formation
 * rules and refused where a quantifier would clash or bind nothing; and five brass stamps, the axioms, stand where
 * "every truth" cannot. Every verdict on screen is computed by js/core/geb/tnt-cinema.js.
 */
import { tnt } from '../../core/geb/index.js';
import { holds, wellFormed, POW2, NAIVE10, atB, powerOf, axiomSteps } from '../../core/geb/tnt-cinema.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, AXIOMS } from './ep08-rigor.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import { stand, legs, rail, floated, byId, bounds } from './ep08-stand-b.js';

// ---- the six formulas, read from the inside out ---------------------------------------------------------------------
export const ATOM = '(SS0·b)=c';
export const SIX = Object.freeze(['~∀c:∃b:', '∀c:~∃b:', '∀c:∃b:~', '~∃b:∀c:', '∃b:~∀c:', '∃b:∀c:~'].map((p) => p + ATOM));
export const READING = Object.freeze(['not every c is even', 'no c is even', 'each c misses some 2b', 'no 2b is every c', 'some 2b misses some c', 'some 2b is no c']);
/** The prefixes of a formula, outermost first (each ~, ∀v: or ∃v: in front of the atom). */
export function layers(f) {
  const out = []; let x = tnt.parse(f);
  while (x.f === 'not' || x.f === 'all' || x.f === 'some') { out.push(x.f === 'not' ? '~' : `${x.f === 'all' ? '∀' : '∃'}${x.v}:`); x = x.a; }
  return { prefixes: out, core: tnt.show(x) };
}
/** Truth of each of the six, with inner quantifiers given room to reach 2b (nested ranges, tnt-cinema.holds). */
let VERDICTS = null;
export const verdicts = () => (VERDICTS ??= Object.freeze(SIX.map((f) => holds(f))));

// ---- the ruler of powers ------------------------------------------------------------------------------------------
export const RULER = Object.freeze({ x0: -4.4, step: 0.27, y: -0.55 });
const tickX = (n) => RULER.x0 + (n - 1) * RULER.step;
const tickX10 = (n) => -4.2 + (n / 10 - 1) * 0.92;
// The predicates cost about b^2 (power of two) and b^3 (naive ten) steps per number, and the scene asks for the same
// ranges every frame, so each range is computed once and kept (frozen): a pure function of m, remembered.
const remember = (fn) => { const memo = new Map(); return (m) => { if (!memo.has(m)) memo.set(m, Object.freeze(fn(m))); return memo.get(m); }; };
export const pow2Upto = remember((m) => upto(m, 1).filter(atB(POW2)));
export const naive10Upto = remember((m) => upto(m, 1).filter(atB(NAIVE10)));

// ---- type set by the formation rules ----------------------------------------------------------------------------------
export const STAGES = Object.freeze([
  Object.freeze({ s: 'S0', rule: 'numeral' }), Object.freeze({ s: '(S0+b)', rule: 'term' }), Object.freeze({ s: '(S0+b)=c', rule: 'atom' }),
  Object.freeze({ s: '~(S0+b)=c', rule: 'negation' }), Object.freeze({ s: '∃b:~(S0+b)=c', rule: 'quantification' }),
]);
export const REFUSED = Object.freeze(['∀b:∃b:~(S0+b)=c', '∀d:∃b:~(S0+b)=c', '<b=b∧∃b:b=S0>']);
export const EXAMPLES = Object.freeze(['~c=c', 'b=b', '~∀d:d=0', '∃c:<∀b:b=b∧~c=c>']);
const BLOCK = 0.46; const RIGHT = 3.2; const STICK_Y = -0.62;
const blockX = (len, j) => RIGHT - (len - 1 - j) * BLOCK; // right-aligned: a prefix added on the left leaves the rest in place

// ---- the stamps ---------------------------------------------------------------------------------------------------
const NAMES = ['zero is no successor', 'adding 0', 'adding a successor', 'times 0', 'times a successor'];
export const instanceOf = (k, n = 2, m = 3) => { let x = tnt.parse(AXIOMS[k]); const subs = [n, m]; let j = 0; while (x.f === 'all') { x = tnt.substitute(x.a, x.v, tnt.numeral(subs[j])); j += 1; } return tnt.show(x); };
export const PEANO = Object.freeze([
  Object.freeze(['zero is a number', 'the symbol 0']), Object.freeze(['each number has a successor', 'the symbol S']),
  Object.freeze(['zero follows no number', 'axiom 1']), Object.freeze(['different numbers, different successors', 'a theorem, derived']),
  Object.freeze(['induction', 'a rule of inference']),
]);

const FRONT = (z, y, x, look, span) => ({ pos: [x, y, z], look: [x * 0.4, look, 0], span });

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay); the scene
// borrowed from the episode takes the episode's own frames (ep08-play.js FRAMES)
const PHONE = Object.freeze({rings: [[0,[-0.04,1.74,-0.02],9.4], [5.8,[0.05,0.3,0.02],8.6], [20.8,[0.05,0.3,0.02],8.6], [30.8,[1.37,0.32,-0.02],6]],powers: [[0,[-0.28,1.66,-0.06],8.2], [6.2,[-0.33,-0.26,0.02],8.2], [16.8,[-0.15,-0.02,0.05],9.6]],type: [[0,[-0.04,0.77,0],9], [8,[0.07,-0.85,0.07],9], [16.6,[0.1,0.31,-0.02],9], [27.6,[0.04,-0.08,0.02],9]],stamps: [[0,[0.02,1.43,-0.18],11], [5.8,[0.06,0.91,0],9.94], [12.3,[-3.6,-1.45,0.04],8.75], [16.4,[2.69,-0.2,0.02],7], [21.6,[2.83,0.55,0.01],7.25], [26.8,[0.18,0.3,0.01],9]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d3',
  title: 'Reading and growing a formula',
  scenes: [
    sceneOf('quantifier', [
      { at: 0.4, say: 'A net of ∀ or ∃ is thrown over every number.' },
      { at: 5.6, say: 'Stack nets and tildes, and the meaning turns with each one.' },
      { at: 11.2, say: 'How do we read such a stack, and how is it built?' },
      { at: 15.4, say: 'Go inside a formula, layer by layer.' },
    ]),
    {
      id: 'rings', dur: 38, title: 'Rings of a formula',
      beats: [
        { at: 0.4, say: 'Six formulas grow from one atom, (SS0·b)=c: twice b is c.' },
        { at: 5.0, say: 'Read from the atom outward, ring by ring: leftward in the string.' },
        { at: 10.0, say: '∃b: makes it say c is even; ~∀c: outside says not all are.' },
        { at: 15.0, say: 'Swap the ~ and ∀c: and it says no number is even.' },
        { at: 20.0, say: '∃b:∀c: would need one b whose double is every number.' },
        { at: 25.0, say: 'A tilde moved past a quantifier turns ∀ into ∃.' },
        { at: 30.0, say: 'Checked by machine, not by trust: four true, two false.' },
        { at: 34.2, say: 'Built from the inside out, so read from the inside out.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 0.9, 0, 0.55, 9.4) }, { at: 38, ...FRONT(9.8, 1.0, 0.3, 0.55, 9.4) }],
      shots: [{ at: 0.4, key: 'dv:d3:ring:0', dur: 3.2, stagger: 0.5, lift: 0.8 }, ...[1, 2, 3, 4, 5].map((k) => ({ at: 3.6 + 5 * k - 0.4, key: `dv:d3:ring:${k}`, dur: 0.4, stagger: 0.2, lift: 0.3 }))],
    },
    {
      id: 'powers', dur: 26, title: 'Powers without exponents',
      beats: [
        { at: 0.4, say: 'TNT has S, + and ·, and no symbol for raising to a power.' },
        { at: 5.4, say: 'Power of two, said with divisors: every divisor above 1 is even.' },
        { at: 10.6, say: 'Checked for b from 1 to 200: it picks exactly the powers.' },
        { at: 15.6, say: 'Try the same for ten: 20, 40, 50 and 80 slip through.' },
        { at: 20.8, say: 'A true power-of-ten formula needs real number theory.' },
      ],
      camera: [{ at: 3, ...FRONT(9.0, 0.8, 0, 0.45, 9.6) }, { at: 26, ...FRONT(8.7, 0.9, -0.3, 0.45, 9.6) }],
      shots: [{ at: 0.4, key: 'dv:d3:pow:2', dur: 3.4, stagger: 0.5, lift: 0.8 }, { at: 14.6, key: 'dv:d3:pow:10', dur: 1.6, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'type', dur: 36, title: 'Set by the rules',
      beats: [
        { at: 0.4, say: 'Numerals, variables and terms are names: none says anything yet.' },
        { at: 5.6, say: 'An atom joins two terms with =, and now something is claimed.' },
        { at: 10.6, say: 'A tilde makes a negation; ∃b: makes a quantification.', concept: 'formation rules' },
        { at: 15.8, say: '∀b: on top is refused: b is already quantified inside.' },
        { at: 20.6, say: '∀d: is refused: no free d to bind. Mixed b in a compound, too.' },
        { at: 25.8, say: 'A free letter left over makes it open; none, closed.' },
        { at: 31.0, say: 'Grammar only: ∃c:<∀b:b=b∧~c=c> is well formed, and false.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.0, 0, 0.5, 9.0) }, { at: 36, ...FRONT(9.2, 1.1, 0.3, 0.5, 9.0) }],
      shots: [
        ...STAGES.map((st, k) => ({ at: k === 0 ? 0.4 : [0, 3.4, 6.4, 10.6, 12.8][k], key: `dv:d3:type:${k}`, dur: k === 0 ? 2.4 : 0.9, stagger: 0.3, lift: 0.4 })),
        { at: 15.4, key: 'dv:d3:type:refused', dur: 1.2, stagger: 0.3, lift: 0.5 },
        { at: 25.4, key: 'dv:d3:type:examples', dur: 1.6, stagger: 0.4, lift: 0.6 },
      ],
    },
    {
      id: 'stamps', dur: 36, title: 'Five stamps',
      beats: [
        { at: 0.4, say: 'Why not make every true statement an axiom, and skip the rules?' },
        { at: 5.0, say: '"Every truth" is not a list of shapes: nobody could check it.' },
        { at: 10.4, say: 'TNT takes five stamps: one about 0, two for +, two for ·.' },
        { at: 15.6, say: 'Each pair defines its operation step by step, from 0 up.' },
        { at: 20.8, say: 'Pressed alone, they turn 2·3 into SSSSSS0 in thirteen steps.' },
        { at: 26.0, say: 'Peano\'s five postulates: 0, S, axiom 1, a theorem, induction.' },
        { at: 31.2, say: 'Back to the net: every quantifier rides on these five.' },
      ],
      camera: [{ at: 3, ...FRONT(11.5, 1.6, 0, 0.0, 11) }, { at: 9.5, ...FRONT(10.6, 1.2, 0, 0.6, 9.8) }, { at: 36, ...FRONT(10.0, 1.2, 0.3, 0.6, 9.8) }],
      shots: [{ at: 0.4, key: 'dv:d3:stamps:all', dur: 3.2, stagger: 0.6, lift: 0.8 }, { at: 9.6, key: 'dv:d3:stamps:five', dur: 2.0, stagger: 0.4, lift: 0.6 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- scenes as props ----------------------------------------------------------------------------------------------
const LOG = Object.freeze([-2.4, 0.55, 0]); const RADII = Object.freeze([1.15, 1.45, 1.75]);
const circle = (c, r, n = 56) => Array.from({ length: n + 1 }, (_, k) => [c[0] + r * Math.cos((k / n) * 6.2832), c[1] + r * Math.sin((k / n) * 6.2832), c[2]]);
const ringAt = (key) => Number(key.split(':').at(-1));
const RING_T = (k) => 3.6 + 5 * k;

const rings = {
  props(local, key) {
    const k = ringAt(key); const { prefixes } = layers(SIX[k]); const inward = [...prefixes].reverse();
    return [
      { id: 'growth', kind: 'tubes', material: 'root', ch: 1, paths: [0.35, 0.6, 0.85].map((r) => circle(LOG, r, 40)), thick: 0.02, g: 300 },
      { id: 'layers', kind: 'tubes', material: 'root', ch: 1, paths: RADII.map((r) => circle(LOG, r)), thick: 0.075, g: 900 },
      { id: 'bark', kind: 'tubes', material: 'root', ch: 1, paths: [circle(LOG, 2.02, 64)], thick: 0.13, g: 500 },
      { id: 'atom', kind: 'text', text: ATOM, pos: [LOG[0], LOG[1], 0.1], height: 0.27, material: 'chalk', ch: 3 },
      ...inward.map((p, j) => ({ id: `l${k}-${j}-${p}`, kind: 'text', text: p, pos: [LOG[0], LOG[1] + RADII[j] - 0.15, 0.12], height: 0.25, material: 'gold', ch: 2 })),
      { id: `f${k}`, kind: 'text', text: SIX[k], pos: [2.55, 2.25, 0.05], height: 0.34, material: 'chalk', ch: 2 },
    ];
  },
  labels(local, L, scene) {
    const v = verdicts();
    const now = Math.max(0, Math.min(5, Math.floor((local - 3.6) / 5)));
    SIX.forEach((f, k) => {
      const a = fade(local, RING_T(k) + 0.6, RING_T(k) + 1.2, scene.dur - 0.8, scene.dur);
      L(`r${k}`, `${v[k] ? '✓' : '✗'}  ${f}`, [2.55, 1.2 - k * 0.42, 0], { lang: 'zxx', size: 'xs', tone: v[k] ? 'gold' : 'ember', alpha: a * (k === now ? 1 : 0.55) });
    });
    L('m', READING[now], [2.55, 1.78, 0], { size: 'sm', tone: v[now] ? 'gold' : 'ember', alpha: fade(local, RING_T(now) + 0.6, RING_T(now) + 1.2, RING_T(now) + 4.4, RING_T(now) + 4.8) });
    L('tally', `${v.filter(Boolean).length} true · ${v.filter((x) => !x).length} false`, [2.55, -1.5, 0], { tone: 'gold', size: 'md', alpha: fade(local, 30.4, 31.2, scene.dur - 0.8, scene.dur) });
    L('in', 'read outward →', [LOG[0] + 2.0, LOG[1] + 1.9, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 5.4, 6.2, scene.dur - 0.8, scene.dur) });
  },
};

const powers = {
  props(local, key) {
    const ten = key.endsWith(':10');
    const bar = { id: 'ruler', kind: 'bar', material: 'brass', ch: 1, a: [-4.65, RULER.y, 0], b: [4.65, RULER.y, 0], thick: 0.13, g: 600 };
    if (!ten) {
      const p2 = pow2Upto(32);
      return [bar,
        { id: 'ticks2', kind: 'tubes', material: 'brass', ch: 1, paths: upto(32, 1).map((n) => [[tickX(n), RULER.y + 0.14, 0.03], [tickX(n), RULER.y + (p2.includes(n) ? 0.34 : 0.18), 0.03]]), thick: 0.018, g: 500 },
        { id: 'gold2', kind: 'spheres', material: 'gold', ch: 2, points: p2.map((n) => [tickX(n), RULER.y + 0.55, 0]), radius: 0.13, g: 360 },
        { id: 'pow2', kind: 'text', text: POW2, pos: [0, 1.35, 0.05], height: 0.25, material: 'chalk', ch: 3 }];
    }
    const real = upto(100, 1).filter((n) => n % 10 === 0 && powerOf(n, 10)); const fake = naive10Upto(100).filter((n) => !powerOf(n, 10));
    return [bar,
      { id: 'ticks10', kind: 'tubes', material: 'brass', ch: 1, paths: upto(10, 1).map((j) => [[tickX10(10 * j), RULER.y + 0.14, 0.03], [tickX10(10 * j), RULER.y + 0.3, 0.03]]), thick: 0.025, g: 300 },
      { id: 'gold10', kind: 'spheres', material: 'gold', ch: 2, points: real.map((n) => [tickX10(n), RULER.y + 0.55, 0]), radius: 0.2, g: 160 },
      { id: 'rust10', kind: 'spheres', material: 'stone', ch: 2, points: fake.map((n) => [tickX10(n), RULER.y + 0.55, 0]), radius: 0.2, g: 320 },
      { id: 'naive', kind: 'text', text: '10 divides b, and every divisor', pos: [0, 1.75, 0.05], height: 0.38, material: 'chalk', ch: 3, font: 'serif' },
      { id: 'naive2', kind: 'text', text: 'above 1 is even or a multiple of 5', pos: [0, 1.25, 0.05], height: 0.38, material: 'chalk', ch: 3, font: 'serif' }];
  },
  labels(local, L, scene) {
    const a = fade(local, 4.0, 4.6, 14.2, 14.8);
    pow2Upto(32).forEach((n) => L(`n${n}`, String(n), [tickX(n), RULER.y - (n === 1 ? 0.77 : 0.32), 0], { size: 'xs', tone: 'gold', alpha: a }));
    L('one', '1 = 2⁰', [tickX(1), RULER.y + 0.85, 0], { size: 'xs', tone: 'dim', alpha: a });
    L('count', `${pow2Upto(200).length} of 200 pass: 1, 2, 4 … 128`, [0, 0.75, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 10.8, 11.6, 14.2, 14.8) });
    const b = fade(local, 16.4, 17.0, scene.dur - 0.8, scene.dur);
    upto(10, 1).forEach((j) => L(`t${j}`, String(10 * j), [tickX10(10 * j), RULER.y - 0.32, 0], { size: 'xs', tone: [20, 40, 50, 80].includes(10 * j) ? 'ember' : powerOf(10 * j, 10) ? 'gold' : 'dim', alpha: b }));
    L('slip', 'passes, but is no power of ten', [0, 0.6, 0], { size: 'sm', tone: 'ember', alpha: fade(local, 17.0, 17.8, scene.dur - 0.8, scene.dur) });
  },
};

const typeProps = {
  props(local, key) {
    const stick = { id: 'stick', kind: 'bar', material: 'brass', ch: 1, a: [-3.4, STICK_Y, 0], b: [RIGHT + 0.45, STICK_Y, 0], thick: 0.08, g: 420 };
    const blocks = (s, y = STICK_Y + 0.33, idp = 'b', dx = 0, mat = 'iron', ch = 1, lift = 0) => {
      const cs = [...s]; return cs.flatMap((c, j) => {
        const x = blockX(cs.length, j) + dx; const id = `${idp}${cs.length - 1 - j}${c}`;
        return [{ id, kind: 'slab', material: mat, ch, pos: [x, y + lift, 0], size: [BLOCK * 0.92, 0.5, 0.3], g: 70 },
          { id: `${id}t`, kind: 'text', text: c, pos: [x, y + lift, 0.27], height: 0.34, material: 'gold', ch: 3, g: 60 }];
      });
    };
    const stage = /type:(\d)$/.exec(key);
    if (stage) return [stick, ...blocks(STAGES[+stage[1]].s)];
    if (key.endsWith('refused')) {
      const top = STAGES.at(-1).s;
      const bob = (k) => 0.35 + 0.25 * Math.abs(Math.sin((local - 16 - k) * 2.2)) * Math.exp(-Math.max(0, local - 16 - 5 * k) * 0.4);
      return [stick, ...blocks(top),
        ...blocks('∀b:', STICK_Y + 0.9, 'r1', -[...top].length * BLOCK, 'glass', 2, bob(0)),
        ...blocks('∀d:', STICK_Y + 1.7, 'r2', -[...top].length * BLOCK, 'glass', 2, bob(1)),
        { id: 'cmp', kind: 'text', text: REFUSED[2], pos: [-1.2, 2.45, 0.05], height: 0.3, material: 'glass', ch: 2 }];
    }
    return EXAMPLES.map((e, j) => ({ id: `ex${j}`, kind: 'text', text: e, pos: [-2.6 + (j % 2) * 4.6, 1.55 - Math.floor(j / 2) * 1.5, 0.05], height: j === 3 ? 0.3 : 0.38, material: 'chalk', ch: 3 }))
      .concat([{ ...stick, id: 'shelf', a: [-4.2, -0.95, 0], b: [4.2, -0.95, 0] }]);
  },
  labels(local, L, scene) {
    const k = Math.max(0, [0.4, 3.4, 6.4, 10.6, 12.8, 99].findIndex((t) => t > local) - 1);
    if (local < 15.4) { const st = STAGES[k]; const w = wellFormed(st.s); L('rule', `${st.rule} · ${w.ok ? 'a formula' : 'a name, not a formula'}`, [1.0, -1.25, 0], { size: 'sm', tone: w.ok ? 'gold' : 'dim', alpha: fade(local, 2.8, 3.4, 15.0, 15.4) }); }
    const r = REFUSED.map((s) => wellFormed(s));
    L('x1', `✗ ${r[0].why}`, [-0.4, 0.15, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 16.8, 17.4, 25.0, 25.4) });
    L('x2', `✗ ${r[1].why}`, [-0.4, 3.05, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 21.0, 21.6, 25.0, 25.4) });
    L('x3', `✗ ${r[2].why}`, [-1.2, 2.95, 0], { fixed: true, size: 'xs', tone: 'ember', alpha: fade(local, 22.6, 23.2, 25.0, 25.4) });
    EXAMPLES.forEach((e, j) => {
      const w = wellFormed(e); const truth = w.free.length ? '' : holds(e) ? ' · true' : ' · false';
      L(`c${j}`, w.free.length ? `open: ${w.free.join(', ')} free` : `closed${truth}`, [-2.6 + (j % 2) * 4.6, 1.0 - Math.floor(j / 2) * 1.5, 0], { size: 'xs', tone: w.free.length ? 'light' : 'gold', alpha: fade(local, 27.0 + j * 0.5, 27.6 + j * 0.5, scene.dur - 0.8, scene.dur) });
    });
  },
};

const ROWY = (k) => 2.15 - k * 0.72;
// the axiom names sit under their slabs, toward the stamp end, so a phone framing the wax still holds them
const NM_X = -1.45;
const pressAt = (k) => 12.0 + k * 1.6;
const stamps = {
  props(local, key) {
    if (key.endsWith(':all')) {
      return [...upto(23).map((j) => ({ id: `far${j}`, kind: 'slab', material: 'stone', ch: 1, pos: [-3.6 + j * 0.55, -0.6 + j * 0.02, 1.0 - j * 2.2], size: [1.0, 1.4, 0.3], g: 70 })),
        { id: 'q', kind: 'text', text: 'every true statement?', pos: [0, 1.4, 0.4], height: 0.42, material: 'stone', ch: 3, font: 'serif' }];
    }
    const out = [{ id: 'wax', kind: 'slab', material: 'iron', ch: 2, pos: [2.75, 0.75, -0.1], size: [3.4, 3.7, 0.25], g: 700 }];
    AXIOMS.forEach((ax, k) => {
      const u = (local - pressAt(k)) / 1.2; const push = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
      out.push({ id: `slab${k}`, kind: 'slab', material: 'stone', ch: 1, pos: [-2.5, ROWY(k), -0.05], size: [3.3, 0.56, 0.2], g: 120 });
      out.push({ id: `ax${k}`, kind: 'text', text: ax, pos: [-2.5, ROWY(k), 0.16], height: 0.21, material: 'chalk', ch: 3, g: 150 });
      out.push({ id: `st${k}`, kind: 'disc', material: 'brass', ch: 1, pos: [0.15 + 0.35 * push, ROWY(k), 0.2], radius: 0.24, thick: 0.3, g: 90 });
      out.push({ id: `in${k}`, kind: 'text', text: instanceOf(k), pos: [2.75, ROWY(k), 0.13], height: 0.19, material: 'wax', ch: 3, on: pressAt(k) + 0.6, off: 25.6, g: 150 });
    });
    return out;
  },
  labels(local, L, scene) {
    AXIOMS.forEach((_, k) => L(`nm${k}`, NAMES[k], [NM_X, ROWY(k) - 0.42, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 11.4, 12.0, 25.4, 26.0) }));
    const add = axiomSteps('(SSS0+SS0)'); const mul = axiomSteps('(SS0·SSS0)');
    L('add', `(SSS0+SS0) ⟶ ${add.at(-1)} in ${add.length - 1} steps`, [2.75, -1.5, 0], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 20.6, 21.2, 25.4, 26.0) });
    L('mul', `(SS0·SSS0) ⟶ ${mul.at(-1)} in ${mul.length - 1} steps`, [2.75, -1.92, 0], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 21.2, 21.8, 25.4, 26.0) });
    PEANO.forEach(([p, t], k) => L(`pe${k}`, `${p}  →  ${t}`, [2.75, ROWY(k) + ({ 1: 0.3, 3: -1.2 }[k] ?? 0), 0.3], { size: 'xs', tone: k === 2 ? 'gold' : 'light', alpha: fade(local, 26.4 + k * 0.4, 27.0 + k * 0.4, scene.dur - 0.8, scene.dur) }));
    L('nolist', 'no one can list them, so no one can check a proof', [0, -1.2, 0.4], { size: 'sm', tone: 'ember', alpha: fade(local, 5.4, 6.2, 9.0, 9.6) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory and Peano axioms, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions are original. Each verdict is computed: quantifiers over stated finite ranges (inner ones reaching further), the formation rules by a parser, the axioms by rewriting. The six puzzle formulas and the stamp layout are ours.',
});
export const CAST = Object.freeze([
  ...castOf('quantifier'),
  C('a formula read from the inside out', 'tree rings', 'root', 'rings', 'each ~ or quantifier wraps the formula inside it, and is read after it', 'each ring of a log grows around the rings inside it; the core is oldest', 'tnt.rings',
    'every ring of a log says one more year; here swapping two rings changes the whole claim'),
  C('a predicate spelled with divisors', 'ruler', 'brass', 'powers', 'b is a power of two exactly when every divisor of b above 1 is even', 'a gold bead stands at a tick exactly where the test passes', 'tnt.powers',
    'a ruler ends at its last tick; the predicate is meant for every number, and is checked here to 200'),
  C('the formation rules', 'movable type', 'gold', 'type', 'a string is a formula only if each block was set by a rule, in order', 'type set block by block in a composing stick, a clashing block refused', 'tnt.formation',
    'type can be set by hand anywhere; a refused string is simply not a formula, nothing jams'),
  C('an axiom schema', 'rubber stamp', 'brass', 'stamps', 'five axioms, each pressed with numerals, give every instance the system starts from', 'five stamps, each leaving its mark in wax wherever it is pressed', 'tnt.axioms',
    'a stamp prints one fixed picture; a specified axiom changes with the numerals put in'),
]);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.rings': P('each of the six peels into its rings around the same atom; ∃b:(SS0·b)=c holds exactly for even c; four of the six are true', () => {
    const v = verdicts(); if (v.filter(Boolean).length !== 4) return { ok: false, cases: 6, fault: 'not four true' };
    for (const f of SIX) { const { prefixes, core } = layers(f); if (core !== ATOM || prefixes.join('') + core !== f) return { ok: false, cases: 6, fault: `${f} does not peel` }; }
    const r = every(upto(60), (c) => (holds('∃b:(SS0·b)=c', { c }, { base: 60 }) === (c % 2 === 0)) || 'not evenness');
    return r.ok ? { ok: true, cases: r.cases + SIX.length } : r;
  }),
  'tnt.powers': P('the divisor spelling of "power of two" holds for exactly the powers of two among 1..200; the naive ten spelling admits 20, 40, 50, 80', () => {
    const f = atB(POW2); const r = every(upto(200, 1), (b) => f(b) === powerOf(b, 2) || 'mismatch');
    if (!r.ok) return r;
    const fake = naive10Upto(100).filter((n) => !powerOf(n, 10));
    return fake.join() === '20,40,50,80' ? { ok: true, cases: r.cases + 100 } : { ok: false, cases: r.cases, fault: `naive ten admits ${fake}` };
  }),
  'tnt.formation': P('the parser refuses exactly the strings the formation rules refuse, with the clause, and names the free letters', () => {
    const cases = [
      ...STAGES.map((s) => [s.s, s.rule === 'numeral' || s.rule === 'term' ? false : true]), ...REFUSED.map((s) => [s, false]), ...EXAMPLES.map((s) => [s, true]),
      ['0=0', true], ['a', false], ['S0', false], ['(a+b)', false], ['a=b', true], ['∀a:a=a', true], ['∀a:∀a:a=a', false], ['∃a:b=b', false], ['<a=a⊃∀b:b=b>', true],
      ['<b=0∨∃b:b=S0>', false], ['~~0=0', true], ['∀a:<a=a∧∃b:b=a>', true], ['=0', false], ['(0+0=0', false], ['S=0', false], ['∀:a=a', false], ['<0=0>', false],
      ['∃b:∀c:~(SS0·b)=c', true], ['(S0·S0)=S0', true], ['∀c:∃b:(SS0·b)=c', true], ['∃c:~c=c', true], ['∀d:<d=d∨~d=d>', true], ['∃e:∃e:e=e', false], ['<a=0∧b=0>', true],
    ];
    return every(cases, ([s, ok]) => {
      const w = wellFormed(s); if (w.ok !== ok) return `expected ${ok}`; if (!ok && !w.why) return 'no reason';
      if (ok && w.free.join() !== tnt.freeVars(s).join()) return 'free letters disagree';
      return true;
    });
  }),
  'tnt.axioms': P('each axiom holds for every numeral put in (0..30), and the axioms alone rewrite every sum and product of 0..6 to the right numeral', () => {
    const inst = AXIOMS.flatMap((ax, k) => upto(30).map((n) => ({ k, n })));
    const r1 = every(inst, ({ k, n }) => { let x = tnt.parse(AXIOMS[k]); x = tnt.substitute(x.a, x.v, tnt.numeral(n)); return tnt.evaluate(x, {}, [0, 30]) || 'fails'; });
    if (!r1.ok) return r1;
    const pairs = upto(6).flatMap((a) => upto(6).map((b) => ({ a, b })));
    const r2 = every(pairs, ({ a, b }) => (tnt.numberOf(axiomSteps(`(${tnt.numeral(a)}+${tnt.numeral(b)})`).at(-1)) === a + b && tnt.numberOf(axiomSteps(`(${tnt.numeral(a)}·${tnt.numeral(b)})`).at(-1)) === a * b) || 'wrong value');
    return r2.ok ? { ok: true, cases: r1.cases + r2.cases } : r2;
  }),
});
// ---- what holds them up (ep08-stand-b.js): thin iron legs, rods behind boards, guide rails for the stamps ----------------
const RING_WHY = 'growth rings drawn on the cut face of the log, inside its bark: one end-on section';
const BOB_WHY = 'a refused block bobbing above the stick: the rules do not let it be set';
// the log's section stands on two short legs from its bark, each starting where the bark's lowest ring passes over it
const barkLegs = (ps) => legs('rings-bark', byId(ps).get('bark'), { spread: 0.18, z: 0 }).map((r) => ({ ...r, a: [r.a[0], LOG[1] - Math.sqrt(2.02 ** 2 - (r.a[0] - LOG[0]) ** 2) + 0.02, 0] }));
const ringsStood = { ...rings, props: (local, key) => stand(rings, barkLegs).props(local, key).map((p) => (p.id === 'growth' || p.id === 'layers' ? floated(p, RING_WHY) : p)) };
const powersStood = stand(powers, (ps) => legs('powers-ruler', byId(ps).get('ruler'), { spread: 0.4 }));
const typeStood = { ...typeProps, props: (local, key) => stand(typeProps, (ps) => { const m = byId(ps); const s = m.get('stick') ?? m.get('shelf'); return legs(`type-${s.id}`, s, { spread: 0.4 }); })
  .props(local, key).map((p) => (/^r[12]/.test(p.id) && p.kind === 'slab' ? floated(p, BOB_WHY) : p)) };
const stampsStood = stand(stamps, (ps, local, key) => {
  const m = byId(ps); if (key.endsWith(':all')) return ps.filter((p) => /^far\d/.test(p.id)).flatMap((p) => legs(`stamps-${p.id}`, p, { spread: 0.3 }));
  const out = [...legs('stamps-wax', m.get('wax'), { back: true, spread: 0.36 }), ...legs('stamps-slabs', m.get('slab0'), { back: true, spread: 0.36, up: 0.25 })];
  // each stamp slides on a guide from its axiom's slab to the wax, just behind its face
  AXIOMS.forEach((_, k) => { const s = bounds(m.get(`slab${k}`)); const w = bounds(m.get('wax')); out.push(rail(`stamps-st${k}-guide`, [s.hi[0] - 0.01, ROWY(k), 0.028], [w.lo[0] + 0.01, ROWY(k), 0.028], m.get(`st${k}`))); });
  return out;
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { rings: ringsStood, powers: powersStood, type: typeStood, stamps: stampsStood } });
export const INDEX = indexOf(PLAY);
