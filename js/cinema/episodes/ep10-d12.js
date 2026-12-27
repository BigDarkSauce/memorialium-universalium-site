/**
 * Episode 10, deep dive 12: "How many symbols are in there?" (plan s4.dv5; Chapter XI, "The difficulty of disentangling
 * symbols from each other" and "Symbols: software or hardware?"; docs/rebuild/geb-study/phase3/ch11.md). From "wake".
 *   mercury     beads of mercury named dog, three, teacup, piano, sonata on a glass plate: three dogs in a teacup as
 *               several class symbols woken together; piano and sonata fused into one bead with a seam; ghosts of the
 *               combinations not yet made (of 20 symbols: 190 pairs, 1,140 triples, 4,845 quadruples).
 *   three-body  a sun, a planet and its moon, integrated for one year; treating planet and moon as one cluster is good
 *               while the moon stays close, and fails, then tears apart, as it moves out (30 distances computed).
 *   pond        lily pads on a pond: two pebbles' ripples cross and each is recovered by subtraction at every pad; with
 *               every pad in both symbols, which pads move cannot tell them apart, when they move can; neurons clip.
 */
import { timeline } from '../../core/cinema/index.js';
import { potential, threeBody, wave, level, clipped, firstRise } from '../../core/geb/count-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { stood, holdUp, corners, phonedPlay } from './ep10-stand-d.js';

export const ANCHORS = Object.freeze({
  domain: 'Drops, orbits and ponds',
  anchors: Object.freeze([
    Object.freeze({ noun: 'mercury', shares: 'beads that merge and split, so their count changes' }),
    Object.freeze({ noun: 'planet', shares: 'a body we group with its moon to make sums easy' }),
    Object.freeze({ noun: 'ripple', shares: 'patterns that cross on one water and pass through' }),
    Object.freeze({ noun: 'pebble', shares: 'starts a pattern where it drops' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const POT = potential(20);
const KINDS = ['1 one class symbol, in a mode or depth', '2 several class symbols together', '3 one instance symbol alone', '4 an instance with class symbols', '5 several instances with classes'];
const RATIOS = Array.from({ length: 30 }, (_, i) => 0.004 + i * 0.002);
const DEV = RATIOS.map((a) => threeBody(a).dev);
const SHOWN = 0.024; const ORBIT = threeBody(SHOWN, { frames: 480 }).frames;
const HILL = Math.cbrt(1e-3 / 3);
const PADS = []; for (let i = 0; i < 7; i += 1) for (let j = 0; j < 5; j += 1) PADS.push([-2.4 + i * 0.8, -1.2 + j * 0.6]);
const SRC = Object.freeze({ A: [-1.7, -0.7], B: [1.7, 0.7] });
const TS = Array.from({ length: 40 }, (_, k) => 0.25 + k * 0.25);
const RECOVERED = PADS.every((p) => TS.every((t) => Math.abs(level([SRC.A, SRC.B], p, t) - wave(SRC.A, p, t) - wave(SRC.B, p, t)) < 1e-12));
const CLIP_BAD = PADS.filter((p) => TS.some((t) => Math.abs(clipped([SRC.A, SRC.B], p, t) - clipped([SRC.A], p, t) - clipped([SRC.B], p, t)) > 0.05)).length;
const SET = (s) => PADS.filter((p) => TS.some((t) => Math.abs(wave(s, p, t)) > 0.02)).length;
const TIMING = PADS.filter((p) => Math.abs((firstRise(SRC.A, p, TS) ?? 99) - (firstRise(SRC.B, p, TS) ?? 99)) >= 0.5).length;
let START = null;
const startOf = (id) => { if (!START) START = Object.fromEntries(timeline.build(PLAY).scenes.map((s) => [s.id, s.start])); return START[id]; };

// ---- scene 1: mercury -------------------------------------------------------------------------------------------------
const WORDS = ['dog', 'three', 'teacup', 'piano', 'sonata'];
const HOME = (k) => [-2.8 + k * 1.4, -0.62, 0];
const SPOTS = [
  WORDS.map((_, k) => HOME(k)),
  [[-2.1, -0.62, 0.1], [-1.4, -0.62, -0.25], [-0.75, -0.62, 0.15], HOME(3), HOME(4)],
  [[-2.1, -0.62, 0.1], [-1.4, -0.62, -0.25], [-0.75, -0.62, 0.15], [1.85, -0.62, 0], [2.35, -0.62, 0]],
];
const beadAt = (k, local) => { const s = local < 7.0 ? 0 : local < 15.0 ? 1 : 2; const prev = Math.max(0, s - 1); const at = [0, 7.0, 15.0][s]; return lerp3(SPOTS[prev][k], SPOTS[s][k], ease((local - at - 0.3) / 2.0)); };
const mercurySet = {
  layout: (local) => {
    const fused = local >= 23.0;
    return [
      { id: 'plate', kind: 'slab', material: 'glass', channel: 1, pos: [0, -1.05, 0], size: [7.2, 0.12, 2.6], g: 320 },
      ...WORDS.map((w, k) => { const p = beadAt(k, local); return { id: `b${k}`, kind: 'spheres', material: 'mercury', channel: 3, radius: 0.33, points: [p], g: 120 }; }),
      ...WORDS.map((w, k) => { const p = beadAt(k, local); return { id: `w${k}`, kind: 'text', text: w, pos: [p[0], p[1] + 0.62 + (k === 1 || (k === 4 && local >= 15.0) ? 0.35 : 0), p[2]], height: 0.3, font: 'mono', material: 'gold', channel: 3, grains: false }; }),
      { id: 'seam', kind: 'band', material: 'gold', channel: 2, closed: true, width: 0.06, path: Array.from({ length: 16 }, (_, i) => [2.1, -0.62 + 0.3 * Math.cos((i / 16) * Math.PI * 2), 0.3 * Math.sin((i / 16) * Math.PI * 2)]), g: 60, from: 2 },
      { id: 'ghost', kind: 'cloud', material: 'starlight', body: false, g: 900, from: 2, points: (j, n) => { const c = [[-0.2, 0.9, -0.6], [1.2, 1.0, -0.8], [-2.6, 1.1, -0.7]][j % 3]; const a = j * 2.399; const r = 0.32 * Math.sqrt(((j / 3) % 97) / 97); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.9, c[2] + 0.2 * Math.sin(j)]; } },
      { id: 'parts', kind: 'spheres', material: 'mercury', channel: 3, radius: 0.2, points: [[1.6, -0.75, 0.9], [2.6, -0.75, 0.9]], g: 60, from: 3, alpha: fused ? 1 : 0 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      ...KINDS.map((k, i) => ({ id: `k${i}`, text: k, at: [-3.4, 2.3 - i * 0.36, 0], tone: i === 1 ? 'gold' : 'light', alpha: L(8.4 + i * 0.4, 14.8) })),
      { id: 'seam', text: 'piano sonata: two symbols that fire together become one unit', at: [0, 2.05, 0], tone: 'gold', alpha: L(16.6, 22.6) },
      { id: 'pot', text: `waiting in 20 symbols: ${POT.pairs} pairs · ${POT.triples.toLocaleString('en')} triples · ${POT.quads.toLocaleString('en')} quadruples`, at: [0, 1.5, 0], tone: 'light', alpha: L(18.6, 22.6) },
      { id: 'brk', text: 'merged mercury loses its parts; piano and sonata stay available apart', at: [0, 1.7, 0], tone: 'ember', alpha: end(23.6) },
    ];
  },
};

// ---- scene 2: three bodies --------------------------------------------------------------------------------------------
const R_ORB = 2.3; const MAG = 10; const Y = -0.6;
const sky = (f, local) => { const u = Math.min(1, Math.max(0, (local - 3.0) / 11.0)); const i = Math.min(ORBIT.length - 1, Math.floor(u * (ORBIT.length - 1))); return ORBIT[i]; };
const rodH = (d) => Math.max(0.06, 0.45 * (Math.log10(d) + 3));
const threeSet = {
  layout: (local) => {
    const f = sky(ORBIT, local); const [sun, pl, mo] = f;
    const P3 = (p) => [p[0] * R_ORB, Y, -p[1] * R_ORB];
    const plW = P3(pl); const moW = [plW[0] + (mo[0] - pl[0]) * R_ORB * MAG, Y, plW[2] - (mo[1] - pl[1]) * R_ORB * MAG];
    return [
      { id: 'sun', kind: 'spheres', material: 'gold', channel: 3, radius: 0.42, points: [P3(sun)], g: 220, to: 1 },
      { id: 'planet', kind: 'spheres', material: 'stone', channel: 3, radius: 0.18, points: [plW], g: 90, to: 1 },
      { id: 'moon', kind: 'spheres', material: 'ice', channel: 3, radius: 0.09, points: [moW], g: 50, to: 1 },
      { id: 'path', kind: 'tubes', material: 'chalk', channel: 2, thick: 0.012, paths: [Array.from({ length: 49 }, (_, i) => [R_ORB * Math.cos((i / 48) * Math.PI * 2), Y - 0.02, R_ORB * Math.sin((i / 48) * Math.PI * 2)])], g: 160, to: 1 },
      { id: 'cluster', kind: 'tubes', material: 'brass', channel: 2, thick: 0.015, grains: false, paths: [Array.from({ length: 25 }, (_, i) => [plW[0] + 0.8 * Math.cos((i / 24) * Math.PI * 2), Y, plW[2] + 0.8 * Math.sin((i / 24) * Math.PI * 2)])], to: 1, alpha: live(local)(5.0, 15.6) },
      { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.2, 0], size: [7.6, 0.2, 1.0], g: 260, from: 1 },
      ...RATIOS.map((a, i) => ({ id: `r${i}`, kind: 'bar', material: DEV[i] > 1 ? 'rust' : 'brass', channel: 2, a: [-3.5 + i * (7 / 29), -1.1, 0], b: [-3.5 + i * (7 / 29), -1.1 + rodH(DEV[i]), 0], thick: 0.07, g: 30, from: 1 })),
      { id: 'one', kind: 'bar', material: 'chalk', channel: 2, a: [-3.7, -1.1 + rodH(0.01), 0.1], b: [3.7, -1.1 + rodH(0.01), 0.1], thick: 0.012, g: 50, from: 1 },
      ...plate('ax', 'moon distance / planet distance: 0.004 → 0.062', [0, -1.75, 0.5], { height: 0.24, slab: 'stone', from: 1 }),
    ];
  },
  labels: (local, end) => {
    const L = live(local); const held = RATIOS.filter((a, i) => DEV[i] < 0.01).length; const torn = DEV.filter((d) => d > 1).length;
    return [
      { id: 'mag', text: `moon at ${SHOWN} of the planet's distance, drawn ${MAG}× farther out`, at: [0, 1.4, 0], tone: 'dim', alpha: L(1.0, 15.6) },
      { id: 'cl', text: 'the cluster: planet and moon treated as one body round the sun', at: [0, 1.85, 0], tone: 'gold', alpha: L(5.4, 15.6) },
      { id: 'pc', text: `largest error of the cluster's moon over one year: ${(100 * threeBody(SHOWN).dev).toFixed(1)}%`, at: [0, 1.0, 0], tone: 'light', alpha: L(9.0, 15.6) },
      { id: 'one', text: '1% line', at: [3.4, -1.1 + rodH(0.01) + 0.25, 0.1], tone: 'light', alpha: L(17.4, 30) },
      { id: 'held', text: `under 1% for the ${held} closest moons; ${torn} of 30 farther out are torn from the planet (rust)`, at: [0, 1.6, 0], tone: 'gold', alpha: L(18.0, 30) },
      { id: 'hill', text: `the pull of the planet rules only out to about ${HILL.toFixed(3)} (its Hill radius)`, at: [0, 1.15, 0], tone: 'light', alpha: L(20.0, 30) },
      { id: 'brk', text: 'we chose the cluster; for symbols there is no distance to measure', at: [0, 2.1, 0], tone: 'ember', alpha: end(23.6) },
    ];
  },
};

// ---- scene 3: the pond -----------------------------------------------------------------------------------------------
const DROP = Object.freeze({ A: 6.2, B: 8.4, A2: 19.4, B2: 19.4 });
const FULL = Object.freeze({ A: [-3.0, -1.6], B: [3.0, 1.6] });
const srcsAt = (local) => (local < 18.6 ? [[SRC.A, DROP.A], [SRC.B, DROP.B]] : [[FULL.A, DROP.A2], [FULL.B, DROP.B2]]);
const lev = (p, local) => srcsAt(local).reduce((s, [q, t0]) => s + (local > t0 ? wave(q, p, local - t0) : 0), 0);
const hexOf = (v) => { const u = Math.max(-1, Math.min(1, v)); const c = u >= 0 ? [0.35 + 0.6 * u, 0.6 + 0.35 * u, 0.25] : [0.2, 0.32 + 0.25 * u, 0.18]; return `#${c.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')).join('')}`; };
const pebble = (id, src, t0, local, from, to) => { const u = Math.min(1, Math.max(0, (local - (t0 - 1.0)) / 1.0)); return { id, kind: 'spheres', material: 'stone', channel: 3, radius: 0.16, points: [[src[0], 1.6 - 2.6 * u * u, src[1]]], grains: false, from, to, alpha: local < t0 ? 1 : 0 }; };
const pondSet = {
  layout: (local) => {
    const last = srcsAt(local).filter(([, t0]) => local > t0).at(-1);
    return [
      { id: 'pond', kind: 'water', material: 'water', channel: 1, pos: [0, -1.0, 0], radius: 3.6, g: 420, ...(last ? { ripple: [last[0][0], last[0][1], startOf('pond') + last[1], 0.7] } : {}) },
      ...PADS.map((p, k) => { const v = lev(p, local); return { id: `pad${k}`, kind: 'disc', material: 'wax', tint: hexOf(v), channel: 2, pos: [p[0], -0.97 + 0.12 * v, p[1]], radius: 0.2, thick: 0.04, rot: [Math.PI / 2, 0, 0], g: 14 }; }),
      pebble('pa', SRC.A, DROP.A, local, 1, 2), pebble('pb', SRC.B, DROP.B, local, 1, 2),
      pebble('fa', FULL.A, DROP.A2, local, 2), pebble('fb', FULL.B, DROP.B2, local, 2),
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'one', text: 'one water, many patterns: the hardware stays, the excitation differs', at: [0, 1.6, 0], tone: 'light', alpha: L(1.0, 6.0) },
      { id: 'sub', text: `ripples add: subtract A and B is left exactly, at all ${PADS.length} pads, ${TS.length} moments`, at: [0, 1.6, 0], tone: 'gold', alpha: L(10.6, 18.2) },
      { id: 'set', text: `every pad in both: by which pads move, A and B are the same (${SET(FULL.A)} = ${SET(FULL.B)} pads)`, at: [0, 2.0, 0], tone: 'light', alpha: L(20.8, 30) },
      { id: 'tim', text: `by when each pad first rises they differ at ${TIMING} of ${PADS.length} pads: timing tells them apart`, at: [0, 1.2, 0], tone: 'gold', alpha: L(22.6, 30) },
      { id: 'brk', text: `neurons do not add like water: with clipped levels subtraction fails at ${CLIP_BAD} of ${PADS.length} pads`, at: [0, 2.9, 0], tone: 'ember', alpha: end(26.0) },
    ];
  },
};

// What holds it all up (ep10-stand-d.js): thin iron rods under the glass plate and the stone base; the sky and the pond say why they float.
const SKY = 'a sun, a planet and its moon moving in open space: an orbit, held by nothing';
const mercuryStood = stood(mercurySet, (ps) => holdUp(ps, { plate: (p) => corners('mercury-plate', p) }));
const threeStood = stood(threeSet, (ps) => holdUp(ps, {
  sun: () => SKY, planet: () => SKY, moon: () => SKY,
  path: () => 'the planet\'s orbit drawn as a chalk line in space: a diagram',
  cluster: () => 'a brass ring drawn round planet and moon to mark the cluster: a diagram',
  base: (p) => corners('three-base', p),
}));
const pondStood = stood(pondSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(PADS.map((_, k) => [`pad${k}`, () => 'a lily pad floating on the pond\'s water'])),
  pa: () => 'a pebble falling into the pond', pb: () => 'a pebble falling into the pond',
  fa: () => 'a pebble falling into the pond', fb: () => 'a pebble falling into the pond',
}));
const SETS = { mercury: mercuryStood, 'three-body': threeStood, pond: pondStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  mercury: [[0, [0.07, 1.12, -0.22], 7.6], [7.2, [0.25, -0.78, 0.15], 7.6], [18.4, [0.1, -0.78, 0.15], 6.6]],
  'three-body': [[0, [0.06, 0.13, -0.58], 7.2], [6.2, [0.03, -0.6, 0.03], 7.35], [17, [-0.07, 0.31, -0.15], 7.8], [22.4, [-0.04, -0.48, 0.01], 7.8]],
  pond: [[0, [0.03, 0, -0.56], 7.6], [6.2, [0.07, -0.94, 0.09], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d12',
  title: 'How many symbols are in there?',
  scenes: [
    { id: 'mercury', dur: 32, title: 'Beads that merge',
      beats: [
        { at: 0.4, say: 'Picture three dogs sitting in a teacup. What wakes in you?' },
        { at: 6.4, say: 'Not three new dogs: three, dog and teacup, woken together.' },
        { at: 11.2, say: 'Five ways to mix classes and instances, from vague to particular.' },
        { at: 15.4, say: 'Piano and sonata, fired together often, act as one symbol.' },
        { at: 19.6, say: 'Was it dormant all along? Then count every possible combination.' },
        { at: 24.6, say: 'Fused mercury loses its parts; fused symbols keep theirs.' },
        { at: 28.6, say: 'A brain is not a fixed set of symbols.' },
      ],
      camera: [VIEW(0, [0, 1.6, 7.6], [0, 0.1, 0], 7.6), VIEW(16, [0.6, 1.3, 7.2], [0.3, 0.3, 0], 7.6), VIEW(32, [0.2, 1.4, 7.4], [0, 0.4, 0], 7.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 7.0, dur: 2.2, lift: 0.3, stagger: 0.3 }, { at: 15.0, dur: 2.2, lift: 0.3, stagger: 0.3 }, { at: 23.0, dur: 1.6, lift: 0.3, stagger: 0.3 }] },
    { id: 'three-body', dur: 30, title: 'Three bodies, one cluster',
      beats: [
        { at: 0.4, say: 'Sun, planet, moon: no general exact solution exists for three.' },
        { at: 5.4, say: 'Treat planet and moon as one cluster circling the sun.' },
        { at: 10.4, say: 'Then add their mutual pull as a small correction.' },
        { at: 16.2, say: 'Move the moon out: the cluster error grows, then it tears.' },
        { at: 21.6, say: 'Is the cluster real, or our carving of the sky?' },
        { at: 26.0, say: 'Counting symbols needs boundaries; activation alone gives degrees.' },
      ],
      camera: [VIEW(0, [0.2, 1.6, 7.4], [0, 0.2, 0], 7.6), VIEW(3.5, [0, 4.4, 5.8], [0, -0.6, 0], 7.2), VIEW(15, [0, 2.8, 6.8], [0, -0.4, 0], 7.6), VIEW(19, [0.2, 1.3, 7.6], [0, -0.3, 0], 7.8), VIEW(30, [0.3, 1.2, 7.6], [0, -0.2, 0], 7.8)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 16.0, dur: 2.4, lift: 0.6, stagger: 0.4 }] },
    { id: 'pond', dur: 30, title: 'Two pebbles, one pond',
      beats: [
        { at: 0.4, say: 'Could a brain fill up with symbols, like a lift?' },
        { at: 5.4, say: 'Only if symbols never shared neurons. Probably they share.' },
        { at: 10.4, say: 'Two pebbles: their ripples cross the same pads, both intact.' },
        { at: 15.0, say: 'If every pad served every symbol, what tells them apart?' },
        { at: 20.6, say: 'Not which neurons fire, but when and how often.' },
        { at: 26.0, say: 'Hardware plus a pattern of activity: partly software.' },
      ],
      camera: [VIEW(0, [0.3, 1.2, 7.6], [0, -0.2, 0], 7.8), VIEW(3.5, [0, 3.6, 6.4], [0, -0.8, 0], 7.6), VIEW(30, [0.3, 3.2, 6.8], [0, -0.6, 0], 7.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 3.6, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 17.6, dur: 0.8, lift: 0.2, stagger: 0.2 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('symbols that fuse and are counted', 'mercury', 'mercury', 'mercury', 'symbols woken together that may fuse into one', 'mercury beads on glass that merge with a seam', 'count.potential',
    'merged mercury loses its parts, whereas piano and sonata remain available separately after fusing'),
  part('a cluster carved out of a whole', 'planet', 'stone', 'three-body', 'a semi-autonomous cluster of symbols', 'a planet and its moon treated as one body round the sun', 'count.cluster',
    'we choose the cluster by distance and mass; for symbols there is no distance to measure'),
  part('symbols as modes of one medium', 'ripple', 'water', 'pond', 'two active symbols sharing neurons', 'two pebbles\' ripples crossing the same pads', 'count.superpose',
    'neurons threshold and interact; passing through unchanged is an idealization'),
  part('what starts a pattern', 'pebble', 'stone', 'pond', 'a trigger that starts a pattern in shared tissue', 'lily pads lifted by a pebble\'s ripples', 'count.timing',
    'the chapter proposes timing as the difference; it is a suggestion, later studied, not a finding'),
]);

export const PROOFS = Object.freeze({
  'count.potential': P('the ways to wake 2, 3 or 4 of 20 symbols together are C(20,k) = 190, 1,140, 4,845, checked by listing every subset of 20 (all 1,048,576)', () => {
    const c = [0, 0, 0, 0, 0]; for (let m = 0; m < 2 ** 20; m += 1) { let b = 0; for (let x = m; x; x &= x - 1) b += 1; if (b <= 4) c[b] += 1; }
    const ok = c[2] === POT.pairs && c[3] === POT.triples && c[4] === POT.quads && POT.all === 2 ** 20 - 21;
    return ok ? { ok: true, cases: 2 ** 20 } : fail(2 ** 20, c.join());
  }, { cases: 2 ** 20, domain: 'every subset of 20 symbols' }),
  'count.cluster': P('over 30 moon distances, the cluster approximation errs under 1% for the closest, its error grows steadily to 0.032, and every moon from 0.036 out is torn away (error over 100%)', () => {
    let cases = 0;
    for (let i = 0; i < RATIOS.length; i += 1) {
      cases += 1; const a = RATIOS[i];
      if (a <= 0.01 && DEV[i] >= 0.01) return fail(cases, `${a}`);
      if (a <= 0.032 && i > 0 && DEV[i] <= DEV[i - 1]) return fail(cases, `${a} not growing`);
      if (a >= 0.036 && DEV[i] <= 1) return fail(cases, `${a} held`);
    }
    return { ok: true, cases };
  }),
  'count.superpose': P('at all 35 pads and 40 moments the pond\'s level under two pebbles is the sum of each alone (so either is recovered by subtraction); clipped, neuron-like levels break that at some pads', () => {
    let cases = 0; for (const p of PADS) for (const t of TS) { cases += 1; if (Math.abs(level([SRC.A, SRC.B], p, t) - wave(SRC.A, p, t) - wave(SRC.B, p, t)) > 1e-12) return fail(cases, `${p}`); }
    return RECOVERED && CLIP_BAD > 0 ? { ok: true, cases } : fail(cases, `clip ${CLIP_BAD}`);
  }),
  'count.timing': P('with two pebbles reaching every pad, the sets of pads they move are identical (35 and 35) while the first-rise times differ by half a second or more at most pads', () => {
    let cases = 0; for (const p of PADS) { cases += 1; if (!TS.some((t) => Math.abs(wave(FULL.A, p, t)) > 0.02) || !TS.some((t) => Math.abs(wave(FULL.B, p, t)) > 0.02)) return fail(cases, `${p}`); }
    return TIMING > PADS.length / 2 ? { ok: true, cases } : fail(cases, `${TIMING}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Three-body problem and Hill sphere, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Three-body_problem',
  note: 'Captions are original. The orbits are integrated (velocity Verlet; sun 1, planet 1/1000, moon 1/1,000,000), the ripples and pads are a toy model; none of it measures a brain.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
