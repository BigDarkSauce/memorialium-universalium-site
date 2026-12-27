/**
 * Episode 10, deep dive 18: "The pond and its bottom" (plan s6.dv9; Chapter XIX, "Creativity, randomness and chords",
 * "What programs still miss", "Ten questions and speculations"; docs/rebuild/geb-study/phase3/ch19.md). From "whole".
 *   keyboard  a keyboard of stone keys over water: E, F, G crowded and rough; G, E, B spread and calm (just ratios for all
 *             12 steps, Tenney height as roughness, all 66 pairs); a ninth wide yet rough; digits of π/4 computed, not typed.
 *   bolts     an iron bolt jams, a wax bolt squeezes into the same nut; an adding machine prints 4, 4, 4 fifty times while a
 *             reader with memory says "again?"; an iceberg whose tip is a story and whose bulk is its unspoken inferences.
 *   pond      ten lanterns on a dark pond, one per speculation; under the surface brass loops turn; knock out any one of 24
 *             cells of a thermostat toy and it still keeps the room warm; Deep Blue answers the chess guess.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { legs, strut, hoist, stood, floated, phonedPlay, FLOOR } from './ep10-stand-f.js';

export const ANCHORS = Object.freeze({
  domain: 'Keys, bolts and lanterns',
  anchors: Object.freeze([
    Object.freeze({ noun: 'tuning fork', shares: 'a pitch whose ratio to another sounds calm or rough' }),
    Object.freeze({ noun: 'bolt', shares: 'a rigid part that fits one nut or jams' }),
    Object.freeze({ noun: 'iceberg', shares: 'a small visible tip on a large hidden bulk' }),
    Object.freeze({ noun: 'lantern', shares: 'a small light floating over dark water' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
export const JUST = Object.freeze([[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8], [2, 1]]);
export const roughness = (semis) => { const [p, q] = JUST[semis]; return Math.log2(p * q); }; // Tenney height
const PAIRS66 = []; for (let i = 0; i < 12; i += 1) for (let j = i + 1; j < 12; j += 1) PAIRS66.push([i, j]);
const chordRough = (notes) => { let s = 0; for (let a = 0; a < notes.length; a += 1) for (let b = a + 1; b < notes.length; b += 1) { const d = Math.abs(notes[b] - notes[a]) % 12; s += roughness(d); } return s; };
const CLUSTER = [4, 5, 7]; const TRIAD = [4, 7, 11]; const NINTH = [0, 4, 7, 10, 14];
/** π/4 to n digits with BigInt arctangent series: Machin (4 arctan 1/5 − arctan 1/239) or Euler (arctan 1/2 + arctan 1/3). */
function arctanInv(x, scale) { let sum = 0n; let term = scale / BigInt(x); const x2 = BigInt(x * x); let k = 0n; while (term !== 0n) { sum += (k % 2n === 0n ? 1n : -1n) * (term / (2n * k + 1n)); term /= x2; k += 1n; } return sum; }
export function quarterPi(n, how = 'machin') {
  const scale = 10n ** BigInt(n + 10);
  const v = how === 'machin' ? 4n * arctanInv(5, scale) - arctanInv(239, scale) : arctanInv(2, scale) + arctanInv(3, scale);
  return (v / 10n ** 10n).toString().padStart(n, '0'); // digits after the point (π/4 = 0.785...)
}
const DIGITS = quarterPi(40); const DIGITS_E = quarterPi(40, 'euler');
// A reader with no memory of repeats against one that keeps a count.
const COMMANDS = Array.from({ length: 50 }, () => 'add 2 and 2');
const plain = (cmds) => cmds.map(() => '4');
const wary = (cmds) => cmds.map((c, k) => (k >= 3 && cmds.slice(k - 3, k).every((x) => x === c) ? 'again?' : '4'));
// Margie's balloon: the story's tip and what it needs underneath (the chapter's list, in our words).
export const INFERENCES = Object.freeze(['Margie is a small child', 'the balloon is a toy on a string', 'she is outdoors', 'the wind pulled it; she let go', 'branches are sharp', 'a burst balloon is gone for good', 'children love their balloons', 'she saw it burst']);
const cried = (have) => INFERENCES.every((x) => have.has(x));
// The ten speculations, one lantern each, all speculation.
export const TEN = Object.freeze(['beautiful music: yes, not soon', 'emotions: not programmed directly', 'a thinker may add slowly', 'chess: only by a general mind (wrong)', 'no knob for smarter', 'not tunable to be you', 'a heart in a murky pond', 'superintelligence: unclear', 'more alien than people', 'understanding ourselves: sort of']);
// A thermostat toy: 24 cells each vote heat-on below their own setpoint; the heater follows the majority.
const SET = Array.from({ length: 24 }, (_, k) => 20.05 + 0.4 * ((k * 7) % 24) / 23);
const heater = (temp, out = -1) => SET.filter((s, k) => k !== out && temp < s).length > (out < 0 ? 12 : 11.5);
const TEMPS = Array.from({ length: 21 }, (_, k) => 15 + k * 0.5);

// ---- scene 1: the keyboard -------------------------------------------------------------------------------------------------
const WHITE = [0, 2, 4, 5, 7, 9, 11, 12, 14]; const BLACK = [1, 3, 6, 8, 10, 13];
const KX = (s) => { const w = WHITE.indexOf(s); if (w >= 0) return -2.8 + w * 0.7; const b = WHITE.filter((x) => x < s).length; return -2.8 + (b - 0.5) * 0.7; };
const chordAt = (local) => (local < 7 ? [] : local < 12.5 ? CLUSTER : local < 18 ? TRIAD : local < 23 ? NINTH : []);
const keysSet = {
  layout: (local) => {
    const ch = chordAt(local);
    return [
      { id: 'frame', kind: 'slab', material: 'brass', channel: 1, pos: [0, -0.545, -0.1], size: [6.8, 0.2, 1.8], g: 260, to: 2 },
      { id: 'trough', kind: 'water', material: 'water', channel: 1, pos: [0, -1.3, 1.6], radius: 2.6, g: 260, to: 2 },
      ...WHITE.map((s) => ({ id: `w${s}`, kind: 'slab', material: ch.includes(s) ? 'gold' : 'stone', tint: ch.includes(s) ? undefined : '#d8d0c0', channel: 2, pos: [KX(s), -0.3 - (ch.includes(s) ? 0.06 : 0), 0.05], size: [0.64, 0.16, 1.4], grains: false, to: 2 })),
      ...BLACK.map((s) => ({ id: `b${s}`, kind: 'slab', material: ch.includes(s) ? 'gold' : 'iron', channel: 2, pos: [KX(s), -0.065 - (ch.includes(s) ? 0.06 : 0), -0.25], size: [0.38, 0.18, 0.8], grains: false, to: 2 })),
      { id: 'ripples', kind: 'cloud', material: 'light', body: false, g: 500, from: 1, to: 2, points: (j, n) => { const a = j * 2.399; const r = 0.3 + 2.0 * ((j * 0.37) % 1); const c = j % 2 ? -1.2 : 1.0; return [c + r * Math.cos(a) * 0.6, -1.28, 1.6 + r * Math.sin(a) * 0.4]; } },
      ...plate('pi', `π/4 = 0.${DIGITS.slice(0, 20)}`, [0, 1.44, 0], { height: 0.26, from: 2 }),
      ...plate('pi2', `${DIGITS.slice(20, 40)}…`, [0, 0.85, 0], { height: 0.26, slab: 'stone', from: 2 }),
      { id: 'heap', kind: 'cloud', material: 'sand', body: false, g: 1200, from: 2, points: (j, n) => { const a = j * 2.399; const r = 1.4 * Math.sqrt(j / n); return [r * Math.cos(a), -1.3 + 0.7 * (1 - r / 1.4) * ((j * 0.29) % 1), 0.3 + 0.6 * r * Math.sin(a)]; } },
    ];
  },
  labels: (local, end) => {
    const L = live(local); const r = (c) => chordRough(c).toFixed(1);
    return [
      { id: 'c', text: `E F G, three neighbours: roughness ${r(CLUSTER)} (sum of log₂ p·q over the just ratios)`, at: [0, 1.6, 0], tone: 'ember', alpha: L(7.4, 12.4) },
      { id: 't', text: `G E B, spread out (E minor): roughness ${r(TRIAD)}`, at: [0, 1.6, 0], tone: 'gold', alpha: L(12.8, 17.8) },
      { id: 'n', text: `a ninth chord, wider still: ${r(NINTH)}: wide is not enough. The author grades this analogy a ninth`, at: [0, 1.6, 0], tone: 'light', alpha: L(18.2, 22.8) },
      { id: 'k', text: 'concepts have more than one dimension; a keyboard has one', at: [0, 2.05, 0], tone: 'dim', alpha: L(19.0, 22.8) },
      { id: 'd', text: 'computed twice (Machin, Euler): the digits agree; not random, yet random enough', at: [0, 2.0, 0], tone: 'gold', alpha: end(23.6) },
    ];
  },
};

// ---- scene 2: bolts, an adding machine, an iceberg ---------------------------------------------------------------------------
/** The top of a nut's teeth (gear radius 0.36 at y -0.75): the wax bolt is pushed down to it, its end hidden in the nut as before. */
const NUT_TOP = -0.75 + 0.36 + 0.6 * 0.072;
const boltsSet = {
  layout: (local) => {
    const ironTurn = Math.min(1.2, local * 0.4); const wax = ease((local - 5.0) / 2.0);
    const printed = Math.max(0, Math.min(6, Math.floor((local - 11.0) / 0.6)));
    return [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.31, 0], size: [7.2, 0.3, 1.8], g: 260, to: 2 },
      { id: 'nutA', kind: 'gear', material: 'iron', channel: 2, pos: [-2.2, -0.75, 0], radius: 0.36, teeth: 6, angle: 0, thick: 0.25, g: 120, to: 2 },
      { id: 'boltA', kind: 'bar', material: 'iron', channel: 2, a: [-2.2, -0.75 + 0.9 - 0.25 * ironTurn, 0], b: [-2.2, -0.75 + 2.0 - 0.25 * ironTurn, 0], thick: 0.12, grains: false, to: 2 },
      { id: 'nutB', kind: 'gear', material: 'iron', channel: 2, pos: [-0.6, -0.75, 0], radius: 0.36, teeth: 6, angle: 0, thick: 0.25, g: 120, to: 2 },
      { id: 'boltB', kind: 'bar', material: 'wax', tint: '#d8b070', channel: 2, a: [-0.6, Math.max(-0.75 + 1.1 * (1 - wax), NUT_TOP + 0.005), 0], b: [-0.6, -0.75 + 1.1 * (1 - wax) + 1.1, 0], thick: 0.16 - 0.06 * wax, grains: false, to: 2 },
      { id: 'machine', kind: 'slab', material: 'brass', channel: 2, pos: [1.9, -0.7, 0], size: [1.4, 0.8, 0.9], g: 200, to: 2 },
      ...Array.from({ length: printed }, (_, k) => ({ id: `p${k}`, kind: 'text', text: k >= 3 ? '4   again?' : '4', pos: [1.9, 1.35 - k * 0.3, 0.3], height: 0.24, font: 'mono', material: k >= 3 ? 'gold' : 'chalk', channel: 3, grains: false, to: 2 })),
      { id: 'sea', kind: 'water', material: 'ink', channel: 1, pos: [0, 0.2, 0], radius: 4.5, g: 300, from: 2 },
      { id: 'tip', kind: 'slab', material: 'ice', channel: 2, pos: [0, 0.6, 0], size: [1.6, 0.8, 1.0], g: 160, from: 2 },
      { id: 'bulk', kind: 'slab', material: 'ice', channel: 2, pos: [0, -1.3, -0.4], size: [4.8, 2.9, 1.6], g: 300, from: 2, alpha: 0.55 },
      { id: 'story', kind: 'text', text: 'balloon burst; she cried', pos: [0, 1.25, 0.2], height: 0.24, font: 'mono', material: 'gold', channel: 3, from: 2 },
      ...INFERENCES.map((t, k) => ({ id: `inf${k}`, kind: 'text', text: t, pos: [0, -0.1 - k * 0.27, 0.5], height: 0.2, font: 'mono', material: 'chalk', channel: 3, from: 2 })),
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'b', text: 'a program treats words like machined bolts; people, like wax', at: [0, 1.6, 0], tone: 'light', alpha: L(1.0, 9.6) },
      { id: 'w', text: 'soft language is not shapeless: frames steer what fits', at: [0, 2.05, 0], tone: 'dim', alpha: L(6.0, 9.6) },
      { id: 'a', text: `the same command 50 times: the plain reader answers 4 all ${plain(COMMANDS).filter((x) => x === '4').length} times; one with memory says "again?" from the 4th`, at: [0, 1.88, 0], tone: 'gold', alpha: L(10.6, 17.6) },
      { id: 'i', text: `the tip is one sentence; below it ${INFERENCES.length} unspoken facts; drop any one and the tears are unexplained`, at: [0, 2.2, 0], tone: 'gold', alpha: end(19.0) },
      { id: 'z', text: 'Weizenbaum: no grasp of grief without having cried; the author: premature', at: [0, 2.75, 0], tone: 'dim', alpha: end(23.4) },
    ];
  },
};

// ---- scene 3: the pond ---------------------------------------------------------------------------------------------------
const LANT = (k) => { const a = (k / 10) * Math.PI * 2; return [2.4 * Math.cos(a), 0.02, 1.4 * Math.sin(a)]; };
const lit = (local) => Math.max(0, Math.min(10, Math.floor((local - 3.0) / 1.6)));
const pondSet = {
  layout: (local) => {
    const n = lit(local);
    return [
      { id: 'pond', kind: 'water', material: 'water', channel: 1, pos: [0, 0, 0], radius: 3.6, g: 360 },
      { id: 'on', kind: 'spheres', material: 'glass', tint: '#ffc860', channel: 3, radius: 0.16, points: Array.from({ length: Math.max(1, n) }, (_, k) => LANT(k)).map((p) => [p[0], 0.12, p[2]]), grains: false, alpha: n ? 1 : 0 },
      { id: 'off', kind: 'spheres', material: 'glass', channel: 3, radius: 0.16, points: Array.from({ length: 10 }, (_, k) => LANT(k)).map((p) => [p[0], 0.1, p[2]]), g: 160, alpha: 0.5 },
      { id: 'glow', kind: 'cloud', material: 'light', body: false, g: 900, points: (j, m) => { const a = j * 2.399; const r = 0.9 * Math.sqrt(j / m); return [r * Math.cos(a), -3.2 + 0.8 * ((j * 0.31) % 1), r * Math.sin(a)]; } },
      ...[0, 1, 2].map((k) => ({ id: `loop${k}`, kind: 'tubes', material: 'brass', channel: 2, thick: 0.03, grains: false, from: 1, paths: [Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [-1.2 + k * 1.2 + 0.4 * Math.cos(a), -3.6 + 0.4 * Math.sin(a) * Math.cos(local * 0.8 + k), 0.4 * Math.sin(a) * Math.sin(local * 0.8 + k)]; })] })),
      { id: 'sparks', kind: 'cloud', material: 'ember', body: false, g: 400, from: 1, points: (j) => { const k = j % 3; const a = j * 0.7; return [-1.2 + k * 1.2 + 0.42 * Math.cos(a), -3.6 + 0.42 * Math.sin(a), 0.05 * Math.sin(j)]; } },
      ...Array.from({ length: 24 }, (_, k) => ({ id: `c${k}`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.07, points: [[-2.3 + (k % 12) * 0.42, -4.4 - Math.floor(k / 12) * 0.3, 0]], g: 10, from: 1 })),
    ];
  },
  labels: (local, end) => {
    const L = live(local); const n = lit(local);
    return [
      { id: 'q', text: n ? `${n}. ${TEN[n - 1]} (speculation)` : 'ten guesses about a truly intelligent program', at: [0, 1.4, 0], tone: n === 4 ? 'ember' : 'gold', size: 'md', alpha: L(0.8, 18.8) },
      { id: 'db', text: 'guess 4 was wrong: Deep Blue, a chess machine and nothing more, beat Kasparov in 1997', at: [0, 0.95, 0], tone: 'ember', alpha: L(8.0, 18.8) },
      { id: 'k', text: `under the surface, loops; knock out any one of 24 cells and the toy still heats below ${SET.slice().sort((a, b) => a - b)[11].toFixed(1)} °C: no cell holds the behaviour`, at: [0, -2.3, 0], tone: 'gold', alpha: L(20.0, 30) },
      { id: 'b', text: 'still the surface and the glow stays: the heart is real organisation, not a reflection', at: [0, 1.4, 0], tone: 'light', alpha: end(23.6) },
    ];
  },
};

// What holds it all up (ep10-stand-f.js): thin iron legs, posts under the black keys, a hoist behind the bench for each bolt.
const byId = (ps) => Object.fromEntries(ps.map((p) => [p.id, p]));
const FRAME_TOP = -0.545 + 0.1;
const keysStood = stood(keysSet, (ps) => { const q = byId(ps); return [
  ...ps, ...legs('keyboard-frame', q.frame),
  ...BLACK.map((s) => strut(`keyboard-b${s}-post`, [KX(s), q[`b${s}`].pos[1] - 0.09, -0.6], [KX(s), FRAME_TOP, -0.6], q[`b${s}`])),
  ...(q['pi-plate'] ? [...legs('keyboard-pi', q['pi-plate'], { back: true }), ...legs('keyboard-pi2', q['pi2-plate'], { back: true })] : []),
]; });
const boltsStood = stood(boltsSet, (ps) => { const q = byId(ps); const lift = (id, p) => hoist(id, [p.a[0], -0.95], FLOOR, 1.5, [p.a[0], p.b[1] - 0.05, -p.thick], p);
  return [...ps, ...legs('bolts-bench', q.bench), ...lift('bolts-iron-hoist', q.boltA), ...lift('bolts-wax-hoist', q.boltB)]; });
const pondStood = stood(pondSet, (ps) => ps.map((p) => (p.id === 'on' || p.id === 'off' ? floated(p, 'lanterns floating on the surface of the pond') : p)));
const SETS = { keyboard: keysStood, bolts: boltsStood, pond: pondStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  keyboard: [[0, [0, 0, 0.3], 7.2], [25.0, [0, 1.0, 0], 5.6]],
  bolts: [[0, [0, 0.1, 0], 7.4], [19.6, [0, 0.2, 0], 6.0]],
  pond: [[0, [0, 0, 0], 6.8], [21.0, [0, -3.9, 0], 5.9], [25.4, [0, -2.9, 0], 6.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d18',
  title: 'The pond and its bottom',
  scenes: [
    { id: 'keyboard', dur: 30, title: 'Analogies are chords',
      beats: [
        { at: 0.4, say: 'Is randomness the secret of creativity? Dice are not needed.' },
        { at: 5.0, say: 'Analogies are like chords: neighbours often clash.' },
        { at: 10.4, say: 'Spread notes, deeply related, ring together.' },
        { at: 15.4, say: 'Reaching wide is not enough: a ninth is wide, and rough.' },
        { at: 20.6, say: 'Much randomness is order seen through a skew filter.' },
        { at: 25.0, say: 'The digits of pi over four: random enough, and computed.' },
      ],
      camera: [VIEW(0, [0, 1.6, 7.4], [0, -0.2, 0.3], 7.4), VIEW(30, [0.3, 1.2, 7.4], [0, 0.2, 0], 7.4)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 7.0, dur: 0.8, lift: 0.2, stagger: 0.2 }, { at: 23.0, dur: 2.0, lift: 0.5, stagger: 0.4 }] },
    { id: 'bolts', dur: 30, title: 'Bolts, sums and an iceberg',
      beats: [
        { at: 0.4, say: 'A program reads words like metal parts; a wrong bolt jams.' },
        { at: 5.0, say: 'People squeeze words like wax, and the sense still holds.' },
        { at: 10.4, say: 'Type the same request fifty times: the machine never notices.' },
        { at: 15.6, say: 'A person would grow suspicious, and step outside the loop.' },
        { at: 19.6, say: 'A child\'s story rests on an iceberg of unspoken facts.' },
        { at: 24.6, say: 'Must a reader have cried to understand the crying?' },
      ],
      camera: [VIEW(0, [0.3, 1.2, 7.4], [0, 0.0, 0], 7.4), VIEW(18, [0, 1.0, 7.6], [0, 0.0, 0], 7.4), VIEW(30, [0, 0.0, 8.2], [0, -0.85, 0], 7.0)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 10.4, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 18.6, dur: 2.0, lift: 0.6, stagger: 0.4 }] },
    { id: 'pond', dur: 30, title: 'Ten lanterns on a pond',
      beats: [
        { at: 0.4, say: 'Ten guesses about a truly intelligent program, ten lanterns.' },
        { at: 5.4, say: 'Music needs a lived life; emotions come from organisation.' },
        { at: 10.6, say: 'Chess: he guessed only a general mind would win. It did not.' },
        { at: 15.6, say: 'From above the pond is murky; a heart seems to glow.' },
        { at: 20.6, say: 'Down at the bottom: only loops, turning.' },
        { at: 25.4, say: 'Yet no single loop or cell holds the behaviour.' },
      ],
      camera: [VIEW(0, [0, 0.1, 8.1], [0, -0.7, 0], 7.1), VIEW(4, [0, 3.6, 6.4], [0, -0.2, 0], 7.6), VIEW(17, [0, 2.8, 6.8], [0, -0.6, 0], 7.6), VIEW(23, [0, -2.0, 6.2], [0, -3.6, 0], 6.6), VIEW(30, [0, -1.4, 6.6], [0, -2.8, 0], 6.8)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 18.6, dur: 1.6, lift: 0.4, stagger: 0.3 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('analogies as chords', 'tuning fork', 'stone', 'keyboard', 'how deeply related ideas lie far apart and resonate', 'stone keys pressed as cluster, triad and ninth', 'pond.chords',
    'a keyboard is one-dimensional and consonance has a physical measure; depth between ideas has neither'),
  part('rigid against soft language', 'bolt', 'iron', 'bolts', 'words treated as fixed parts against words used loosely', 'an iron bolt that jams beside a wax bolt that squeezes in', 'pond.repeat',
    'soft language is not shapeless: frames steer the fit, which wax alone does not show'),
  part('what a story leaves unsaid', 'iceberg', 'ice', 'bolts', 'the inferences under a short story', 'an iceberg whose tip is the story and whose bulk is its unspoken facts', 'pond.iceberg',
    'the list is a fraction of what lies beneath; real understanding is not a checklist'),
  part('the ten speculations', 'lantern', 'brass', 'pond', 'guesses about future intelligent programs, and the depth below them', 'ten lanterns on a murky pond with brass loops turning far below', 'pond.cells',
    'the pond suggests the glow is a reflection; the chapter treats the heart as real organisation'),
]);

export const PROOFS = Object.freeze({
  'pond.chords': P('over all 66 pairs of 12 notes, every pair a semitone apart (just ratio 16:15) is rougher than every pair a fifth apart (3:2); the triad G E B is smoother than the cluster E F G; and π/4 computed by Machin and by Euler agrees in 40 digits', () => {
    let cases = 0; const fifths = Math.min(...PAIRS66.filter(([i, j]) => j - i === 7).map(([i, j]) => roughness(j - i)));
    for (const [i, j] of PAIRS66) { cases += 1; if (j - i === 1 && !(roughness(1) > fifths)) return fail(cases, `${i}-${j}`); }
    return DIGITS === DIGITS_E && DIGITS.startsWith('7853981633') && chordRough(TRIAD) < chordRough(CLUSTER) ? { ok: true, cases } : fail(cases, 'digits or chords');
  }, { cases: 66, domain: 'every pair of the 12 notes' }),
  'pond.repeat': P('given the same command 50 times, the plain reader answers 4 every time while the reader that remembers says "again?" from the fourth on', () => {
    const a = plain(COMMANDS); const b = wary(COMMANDS); let cases = 0;
    for (let k = 0; k < 50; k += 1) { cases += 1; if (a[k] !== '4' || b[k] !== (k >= 3 ? 'again?' : '4')) return fail(cases, `${k}`); }
    return { ok: true, cases };
  }),
  'pond.iceberg': P('the story\'s ending follows from all 8 inferences, and fails when any one of them is removed', () => {
    let cases = 0; if (!cried(new Set(INFERENCES))) return fail(0, 'all');
    for (const x of INFERENCES) { cases += 1; if (cried(new Set(INFERENCES.filter((y) => y !== x)))) return fail(cases, x); }
    return { ok: true, cases };
  }, { cases: 8, domain: 'each of the 8 listed inferences removed in turn' }),
  'pond.cells': P('for each of 24 cells knocked out, the thermostat toy switches the heater exactly as before at all 21 test temperatures', () => {
    let cases = 0; for (let k = 0; k < 24; k += 1) { cases += 1; for (const t of TEMPS) if (heater(t, k) !== heater(t)) return fail(cases, `${k} at ${t}`); }
    return TEN.length === 10 ? { ok: true, cases } : fail(cases, 'ten');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Just intonation, Machin-like formula and Deep Blue versus Garry Kasparov, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Just_intonation',
  note: 'Captions are original. Roughness is the Tenney height of the just ratios; π/4 is computed twice with BigInt arctangent series; the repeat reader, the inference list and the thermostat toy are our models; the ten lanterns are the chapter\'s own speculations, labelled as such, and the chess guess is corrected by the 1997 match.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
