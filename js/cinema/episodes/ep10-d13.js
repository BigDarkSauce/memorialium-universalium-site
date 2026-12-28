/**
 * Episode 10, deep dive 13: "Lifting the pattern: arch, wasp and imagined road" (plan s4.dv6; Chapter XI, "Liftability of
 * intelligence" to "Class symbols and imaginary worlds"; docs/rebuild/geb-study/phase3/ch11.md). Branches from "whole".
 *   arch       termites pile pellets on two columns; past a height the scent of the other column bends both into an arch
 *              (30 of 30 colonies); without scent none meet (0 of 30). The same arch stands again in brass: liftable?
 *   bells      a tower of seven bells, none of which rings alone; each is told apart by its links alone (of 5,040
 *              relabellings only one keeps every link).
 *   wasp       Sphex sets her cricket at the burrow, goes in to inspect; nudged while she is inside, she starts again,
 *              forty times; a routine with a loop counter drags it in after three.
 *   sand-road  a road pressed into a sand table, wetted, a bank raised, a toy car skidding: parameters of road set in
 *              order, a chunked friction rule against the fine law it came from; two cars pass through each other.
 */
import { build as pile, COLS_X, SPIDER, automorphisms, sphex, skid, chunk, CHUNKS, MU } from '../../core/geb/lift-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { stood, holdUp, corners, under, rod, phonedPlay } from './ep10-stand-d.js';

export const ANCHORS = Object.freeze({
  domain: 'Builders and bells',
  anchors: Object.freeze([
    Object.freeze({ noun: 'termite mound', shares: 'a plan no single builder holds' }),
    Object.freeze({ noun: 'bell', shares: 'known by the peal it joins, never rung alone' }),
    Object.freeze({ noun: 'mould', shares: 'presses a general shape that is then filled in' }),
    Object.freeze({ noun: 'clay', shares: 'a burrow dug by a fixed routine' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const SEEDS = Array.from({ length: 30 }, (_, s) => s + 1);
const WITH = SEEDS.map((s) => pile(s)); const WITHOUT = SEEDS.map((s) => pile(s, { scent: false }));
const SHOWN = WITH[0]; const BARE = WITHOUT[0];
const AUTO = automorphisms(SPIDER.n, SPIDER.edges);
const RIGID = Array.from({ length: 40 }, (_, k) => sphex(k + 1)); const PATIENT = Array.from({ length: 40 }, (_, k) => sphex(k + 1, { patience: 3 }));
const SPEEDS = Array.from({ length: 100 }, (_, i) => 6 + i * 0.2);
const rate = (wet) => Object.fromEntries(CHUNKS.map((c) => { const v = SPEEDS.filter((x) => chunk(x) === c); return [c, v.filter((x) => skid(x, wet)).length / v.length]; }));
const WET = rate(true); const DRY = rate(false);
const FINE_WET = SPEEDS.filter((v) => skid(v, true)).length;
const VSTAR = Math.sqrt(MU.wet * 9.81 * 40);

// ---- scene 1: the arch ------------------------------------------------------------------------------------------------
const BASE_Y = -1.15; const EARTH = '#8a5a32';
const grown = (cols, local, a = 3.4, b = 15.0) => { const n = cols[0].length + cols[1].length; const k = Math.round(n * Math.min(1, Math.max(0, (local - a) / (b - a)))); return [cols[0].slice(0, Math.ceil(k / 2)), cols[1].slice(0, Math.floor(k / 2))].flat(); };
const at = (dx) => (p) => [p[0] + dx, BASE_Y + 0.08 + p[1], 0];
const archSet = {
  layout: (local) => {
    const left = grown(SHOWN.cols, local).map(at(-1.9)); const right = grown(BARE.cols, local).map(at(1.9));
    return [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, BASE_Y - 0.1, 0], size: [7.6, 0.2, 2.2], g: 320 },
      { id: 'scent', kind: 'cloud', material: 'pollen', body: false, g: 300, from: 1, to: 2, points: (j, n) => { const c = j % 2 ? -1.9 + COLS_X[1] : -1.9 + COLS_X[0]; const a = j * 2.399; const r = 0.5 * Math.sqrt(j / n); return [c + r * Math.cos(a), BASE_Y + 0.8 + 1.2 * ((j * 0.31) % 1), 0.3 * Math.sin(a)]; } },
      { id: 'earth', kind: 'spheres', material: 'stone', tint: EARTH, channel: 3, radius: 0.1, points: left.length ? left : [[-1.9, BASE_Y, 0]], grains: false, alpha: left.length ? 1 : 0 },
      { id: 'bare', kind: 'spheres', material: 'stone', tint: EARTH, channel: 3, radius: 0.1, points: right.length ? right : [[1.9, BASE_Y, 0]], grains: false, to: 2, alpha: right.length ? 1 : 0 },
      { id: 'brass', kind: 'spheres', material: 'brass', channel: 3, radius: 0.1, points: [...SHOWN.cols[0], ...SHOWN.cols[1]].map(at(1.9)), g: 300, from: 2 },
      ...plate('f1', 'liftable: AI\'s bet', [1.9, 2.15, -0.4], { height: 0.24, from: 2 }),
      ...plate('f2', 'brain-bound', [-1.9, 2.15, -0.4], { height: 0.24, slab: 'stone', from: 2 }),
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 's', text: 'with scent', at: [-1.9, -1.75, 0.6], tone: 'gold', alpha: L(4.0, 17.0) },
      { id: 'n', text: 'scent removed', at: [1.9, -1.75, 0.6], tone: 'light', alpha: L(4.0, 17.0) },
      { id: 'c', text: `30 colonies each: arches with scent ${WITH.filter((w) => w.met).length} · without ${WITHOUT.filter((w) => w.met).length}`, at: [0, 2.3, 0], tone: 'gold', alpha: L(11.0, 17.0) },
      { id: 'w', text: 'the plan lives in rules, bodies and the half-built work, not in a brain', at: [0, 1.9, 0], tone: 'light', alpha: L(12.4, 17.0) },
      { id: 'l', text: 'the same pattern in brass: if a theory of symbols needs no neurons, intelligence lifts out', at: [0, 2.7, 0], tone: 'light', alpha: end(18.0) },
      { id: 'b', text: 'a fork, not a result: still a bet (multiple realizability)', at: [0, 3.5, 0], tone: 'dim', alpha: end(22.0) },
    ];
  },
};

// ---- scene 2: the bells -----------------------------------------------------------------------------------------------
const BELL = [[0, 0.3], [-1.3, 1.2], [-1.2, -0.7], [-2.4, -1.3], [1.2, -0.5], [2.1, 0.6], [3.0, -0.3]].map(([x, y]) => [x, y, 0]);
const NAME = ['hub', 'one', 'two', 'two-far', 'three', 'three-mid', 'three-far'];
const sig = (i) => { const nb = SPIDER.edges.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0])); const deg = (k) => SPIDER.edges.filter((e) => e.includes(k)).length; return `${nb.length}:${nb.map(deg).sort().join('')}`; };
const bellsSet = {
  layout: () => [
    { id: 'lone', kind: 'spheres', material: 'brass', channel: 3, radius: 0.32, points: [[0, 0.3, 0]], g: 200, to: 1 },
    { id: 'beam', kind: 'bar', material: 'iron', channel: 2, a: [-3.4, 2.1, -0.4], b: [3.4, 2.1, -0.4], thick: 0.06, g: 120 },
    { id: 'bells', kind: 'spheres', material: 'brass', channel: 3, radius: 0.27, points: BELL, g: 400, from: 1 },
    { id: 'ropes', kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.02, paths: SPIDER.edges.map(([a, b]) => [BELL[a], BELL[b]]), g: 200, from: 1 },
    { id: 'hang', kind: 'tubes', material: 'iron', channel: 2, straight: true, thick: 0.008, paths: BELL.map((p) => [[p[0], 2.1 - 0.066, -0.4], [p[0], p[1] + 0.27, 0]]), g: 100, from: 1 },
    ...BELL.map((p, i) => ({ id: `sg${i}`, kind: 'text', text: sig(i), pos: [p[0], p[1] - 0.52, 0.1], height: 0.26, font: 'mono', material: 'gold', channel: 3, from: 1 })),
  ],
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'one', text: 'a bell that rings only with its neighbours', at: [0, 1.4, 0], tone: 'light', alpha: L(1.0, 5.6) },
      { id: 'k', text: 'under each bell: its links, and how many links each neighbour has', at: [0, 3.4, 0], tone: 'dim', alpha: L(7.6, 13.6) },
      { id: 'p', text: `of ${AUTO.tried.toLocaleString('en')} relabellings, ${AUTO.count} keeps every link: each bell is fixed by its connections`, at: [0, 2.6, 0], tone: 'gold', alpha: L(9.0, 22) },
      { id: 'atn', text: 'like F and M of Chapter V: defined through each other, each its own', at: [0, 3.4, 0], tone: 'light', alpha: end(14.2) },
    ];
  },
};

// ---- scene 3: the wasp ------------------------------------------------------------------------------------------------
const HOLE = [1.1, -0.98, 0]; const DOOR = [0.35, -0.88, 0.1]; const AWAY = [-1.3, -0.88, 0.5];
const T0 = 3.2; const T1 = 17.0; const N = 40;
const loopStart = (k) => T0 + (T1 - T0) * (k / N) ** 0.7;
function waspAt(local) {
  if (local < T0) return { k: 0, cricket: AWAY, wasp: [AWAY[0] - 0.5, -0.7, AWAY[2]] };
  if (local >= T1) { // the patient routine: three loops then straight in
    const u = ease((local - 20.5) / 2.5); return { k: N, cricket: lerp3(DOOR, HOLE, u), wasp: lerp3([DOOR[0] - 0.35, -0.75, DOOR[2]], [HOLE[0] - 0.3, -0.8, 0], u), patient: true };
  }
  let k = 0; while (k + 1 < N && loopStart(k + 1) <= local) k += 1;
  const u = (local - loopStart(k)) / (loopStart(k + 1) - loopStart(k));
  const from = k === 0 ? AWAY : lerp3(DOOR, AWAY, 0.55);
  const cricket = u < 0.3 ? lerp3(from, DOOR, ease(u / 0.3)) : u < 0.75 ? DOOR : lerp3(DOOR, lerp3(DOOR, AWAY, 0.55), ease((u - 0.75) / 0.25));
  const wasp = u < 0.3 ? lerp3([cricket[0] - 0.45, -0.75, cricket[2]], [DOOR[0] - 0.35, -0.75, DOOR[2]], ease(u / 0.3)) : u < 0.55 ? lerp3([DOOR[0] - 0.35, -0.75, DOOR[2]], [HOLE[0], -1.05, 0], ease((u - 0.3) / 0.25)) : u < 0.8 ? [HOLE[0], -1.05, 0] : lerp3([HOLE[0], -1.05, 0], [DOOR[0] - 0.2, -0.75, DOOR[2]], ease((u - 0.8) / 0.2));
  return { k: k + 1, cricket, wasp, nudge: u > 0.72 && u < 1 };
}
const waspSet = {
  layout: (local) => {
    const s = waspAt(local); const c = s.cricket; const w = s.wasp;
    return [
      { id: 'clay', kind: 'slab', material: 'stone', tint: '#9b6b45', channel: 1, pos: [0, -1.1, 0], size: [4.8, 0.2, 2.2], g: 320 },
      { id: 'hole', kind: 'disc', material: 'stone', tint: '#1b1510', channel: 2, pos: [HOLE[0], -0.99, HOLE[2]], radius: 0.32, thick: 0.02, rot: [Math.PI / 2, 0, 0], g: 80 },
      { id: 'rim', kind: 'tubes', material: 'root', channel: 2, thick: 0.05, paths: [Array.from({ length: 25 }, (_, i) => [HOLE[0] + 0.36 * Math.cos((i / 24) * 6.283), -0.945, HOLE[2] + 0.36 * Math.sin((i / 24) * 6.283)])], g: 100 },
      { id: 'cricket', kind: 'spheres', material: 'stone', tint: '#6f7a3a', channel: 3, radius: 0.15, points: [0, 1, 2].map((i) => [c[0] - 0.24 * i, c[1], c[2]]), grains: false },
      { id: 'wasp', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [w, [w[0] - 0.2, w[1] + 0.01, w[2]], [w[0] + 0.18, w[1] + 0.02, w[2]]], grains: false },
      { id: 'wings', kind: 'lens', material: 'glass', channel: 2, pos: [w[0] - 0.05, w[1] + 0.18, w[2]], radius: 0.24, thick: 0.02, rot: [Math.PI / 2, 0, 0.3], grains: false },
      { id: 'stick', kind: 'bar', material: 'chalk', channel: 2, a: [c[0] - 0.5, -0.2, c[2] + 0.2], b: [c[0] - 0.1, -0.86, c[2]], thick: 0.025, grains: false, alpha: s.nudge ? 1 : 0, to: 2 },
      { id: 'tally', kind: 'text', text: s.patient ? 'patient routine: 3 loops, then in' : `loops ${s.k}`, pos: [0, 0.5, 0], height: s.patient ? 0.26 : 0.4, font: 'mono', material: 'chalk', channel: 3, grains: false },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'r', text: 'threshold → inspect → come out → cricket moved? → threshold', at: [0, 1.45, 0], tone: 'light', alpha: L(3.6, 16.6) },
      { id: 'n', text: `nudged 1 to 40 times, the fixed routine always loops once more than the nudges (${RIGID[39].loops} at 40) and never shortcuts`, at: [0, 2.2, 0], tone: 'gold', alpha: L(10.0, 16.6) },
      { id: 'p', text: `with a loop counter it drags the cricket straight in after 3, however often nudged (${PATIENT.every((p) => p.loops <= 4) ? 'all 40 runs' : '?'})`, at: [0, 2.2, 0], tone: 'gold', alpha: L(17.6, 28) },
      { id: 'k', text: 'field studies since: many wasps do drag it in after a few tries; forty is the extreme case', at: [0, 1.45, 0], tone: 'light', alpha: L(19.4, 28) },
      { id: 'b', text: 'a state machine that looks purposeful, not a model of an insect brain', at: [0, 2.9, 0], tone: 'dim', alpha: end(23.0) },
    ];
  },
};

// ---- scene 4: the sand road -------------------------------------------------------------------------------------------
const ROAD = [[-3.2, -0.86, 0.9], [-1.6, -0.86, 0.6], [0, -0.86, 0], [1.2, -0.86, -0.6], [2.6, -0.86, -0.8]];
const along = (u) => { const i = Math.min(ROAD.length - 2, Math.floor(u * (ROAD.length - 1))); return lerp3(ROAD[i], ROAD[i + 1], u * (ROAD.length - 1) - i); };
const carPieces = (id, p, yaw, rest = {}) => [
  { id: `${id}b`, kind: 'slab', material: 'brass', channel: 2, pos: [p[0], p[1] + 0.1, p[2]], size: [0.42, 0.14, 0.24], rot: [0, yaw, 0], grains: false, ...rest },
  { id: `${id}c`, kind: 'slab', material: 'glass', channel: 2, pos: [p[0], p[1] + 0.22, p[2]], size: [0.22, 0.1, 0.2], rot: [0, yaw, 0], grains: false, ...rest },
];
const SLOTS = ['road (a class)', 'wet (a setting of road)', 'high bank (a symbol, and road\'s edge)', 'car, fast (an instance)'];
const roadSet = {
  layout: (local) => {
    const wet = local > 7.5; const bank = ease((local - 9.5) / 1.5); const press = ease((local - 3.4) / 1.4);
    const drive = local < 12 ? 0.1 : ease((local - 12) / 5.0) * 0.62 + 0.1; const p = along(drive); const slide = ease((local - 15.5) / 1.6);
    const car = [p[0] + 0.2 * slide, p[1], p[2] - 0.5 * slide]; // it skids up to the bank, not into it
    const cross = ease((local - 23.5) / 4.0);
    return [
      { id: 'frame', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.1, 0], size: [7.2, 0.3, 2.8], g: 280 },
      { id: 'sand', kind: 'cloud', material: 'sand', body: false, g: 1400, points: (j) => [-3.4 + 6.8 * ((j * 0.618) % 1), -0.92 + 0.03 * ((j * 0.37) % 1), -1.25 + 2.5 * ((j * 0.4142) % 1)] },
      { id: 'mould', kind: 'slab', material: 'brass', channel: 2, pos: [0, 0.6 - 1.4 * press + 1.4 * ease((local - 5.2) / 1.0), 0], size: [1.4, 0.18, 0.5], rot: [0, 0.45, 0], grains: false, to: 2 },
      { id: 'road', kind: 'band', material: 'wax', tint: wet ? '#3f3a33' : '#a8987a', channel: 2, path: ROAD, width: 0.5, flat: true, g: 260, from: 1, to: 3 },
      { id: 'bank', kind: 'slab', material: 'stone', channel: 2, pos: [0.4, -0.91 + 0.2 * bank, -1.0], size: [2.2, 0.08 + 0.4 * bank, 0.3], rot: [0, 0.45, 0], grains: false, from: 1, to: 3 },
      ...carPieces('car', car, -0.45 + 1.1 * slide, { from: 1, to: 3 }),
      ...carPieces('ca', [-2.4 + 4.6 * cross, -0.86, 0.1], 0, { from: 3 }),
      ...carPieces('cb', [2.2 - 4.6 * cross, -0.86, 0.1], Math.PI, { from: 3 }),
      ...SLOTS.map((t, k) => ({ id: `slot${k}`, kind: 'text', text: t, pos: [-3.3, 2.2 - k * 0.42, 0], align: 'left', height: 0.22, font: 'mono', material: 'gold', channel: 3, from: 2, to: 3 })),
    ];
  },
  labels: (local, end) => {
    const L = live(local); const pct = (x) => `${Math.round(100 * x)}%`;
    return [
      { id: 'm', text: 'a mould presses the general road; then its settings are filled in', at: [0, 1.6, 0], tone: 'light', alpha: L(3.0, 9.0) },
      { id: 'f', text: `fine law: skids when v² > μgR (wet μ ${MU.wet}, R 40 m: above ${VSTAR.toFixed(1)} m/s); ${FINE_WET} of 100 speeds skid`, at: [0, 0.45, 0], fixed: true, tone: 'light', alpha: L(18.4, 22.8) },
      { id: 'c', text: `chunked rule, wet: slow ${pct(WET.slow)} · brisk ${pct(WET.brisk)} · fast ${pct(WET.fast)} chance of a skid (dry brisk: ${pct(DRY.brisk)})`, at: [0, 0.35, 0], tone: 'gold', alpha: L(19.2, 22.8) },
      { id: 'x', text: 'switch the law off: the cars pass through each other', at: [0, 1.6, 0], tone: 'ember', alpha: end(23.6) },
      { id: 'b', text: 'moulds are rigid; symbols are set by parameters', at: [0, 2.0, 0], tone: 'dim', alpha: end(26.4) },
    ];
  },
};

// What holds it all up (ep10-stand-d.js): thin iron rods under each slab and plate, two posts for the bell beam, a thread for
// the lone bell; the wasp, her wings and the nudging stick say why they float.
const archStood = stood(archSet, (ps) => holdUp(ps, {
  ground: (p) => corners('arch-ground', p),
  'f1-plate': (p) => under('arch-f1', p, { back: true, floorY: BASE_Y }),
  'f2-plate': (p) => under('arch-f2', p, { back: true, floorY: BASE_Y }),
}));
const bellsStood = stood(bellsSet, (ps) => holdUp(ps, {
  beam: (p) => [rod('bells-beam-postL', [-3.25, 2.1 - 0.062, -0.4], p, { thick: 0.03 }), rod('bells-beam-postR', [3.25, 2.1 - 0.062, -0.4], p, { thick: 0.03 })],
  lone: (p) => [{ id: 'bells-lone-hang', kind: 'tubes', material: 'iron', channel: 2, straight: true, thick: 0.008, grains: false, paths: [[[0, 2.1 - 0.066, -0.4], [0, 0.3 + 0.32, 0]]], to: p.to }],
}));
const waspStood = stood(waspSet, (ps) => holdUp(ps, {
  clay: (p) => corners('wasp-clay', p),
  wasp: () => 'the wasp in flight, to and from her burrow',
  wings: () => 'the wasp\'s wings, beating as she flies',
  stick: () => 'the nudging stick, held by an unseen hand',
}));
const roadStood = stood(roadSet, (ps) => holdUp(ps, {
  frame: (p) => corners('road-frame', p),
  mould: () => 'the mould, lowered by hand into the sand and lifted out',
}));
const SETS = { arch: archStood, bells: bellsStood, wasp: waspStood, 'sand-road': roadStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  arch: [[0, [0.03, 1.23, -0.19], 7.8], [5.2, [0.04, -0.92, 0.17], 7.8], [9.8, [0.06, -0.3, 0.07], 7.8], [14.4, [-0.03, 0.12, 0.01], 7.8]],
  bells: [[0, [0.07, 1.48, -0.06], 7.79], [5.8, [0.13, 0.14, 0.04], 7.74]],
  wasp: [[0, [0.09, 0.89, -0.17], 6.79], [4.8, [0.1, -0.75, 0.13], 5.6]],
  'sand-road': [[0, [-0.03, 0.42, -0.33], 7.19], [5.4, [-0.04, -0.82, 0.09], 7.4], [19.7, [-0.23, -0.2, -0.16], 7.15], [24.6, [0.02, -1.24, 0.35], 7.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d13',
  title: 'Lifting the pattern: arch, wasp and imagined road',
  scenes: [
    { id: 'arch', dur: 30, title: 'An arch with no architect',
      beats: [
        { at: 0.4, say: 'Termites build arches, yet no termite brain holds the plan.' },
        { at: 4.4, say: 'Each adds a pellet where pellets already are.' },
        { at: 9.0, say: 'Past a height, the other column\'s scent bends them together.' },
        { at: 13.6, say: 'Take the scent away and the columns never meet.' },
        { at: 18.2, say: 'The same arch stands again in brass. Can thought do that?' },
        { at: 23.4, say: 'If symbols obey laws of their own, intelligence lifts out.' },
      ],
      camera: [VIEW(0, [0, 1.6, 8.4], [0, 0.2, 0], 7.8), VIEW(30, [0.3, 1.3, 8.2], [0, 0.5, 0], 7.8)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 2.4, dur: 0.8, lift: 0.2, stagger: 0.2 }, { at: 17.0, dur: 2.2, lift: 0.5, stagger: 0.4 }] },
    { id: 'bells', dur: 22, title: 'No bell rings alone',
      beats: [
        { at: 0.4, say: 'Can one symbol wake alone? Probably never.' },
        { at: 5.0, say: 'Symbols sit among others, as bells in a peal.' },
        { at: 9.6, say: 'Yet each bell is fixed by how it is linked.' },
        { at: 14.6, say: 'Identity by connection: the brain as a colony of networks.' },
        { at: 18.6, say: 'Its web of links models the world, and worlds imagined.' },
      ],
      camera: [VIEW(0, [0.3, 1.3, 8.2], [0, 0.5, 0], 7.8), VIEW(22, [0.2, 0.6, 8.6], [0.2, 0.3, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 5.6, dur: 2.2, lift: 0.5, stagger: 0.4 }] },
    { id: 'wasp', dur: 28, title: 'Forty times to the threshold',
      beats: [
        { at: 0.4, say: 'A wasp stings a cricket and brings it to her burrow.' },
        { at: 4.0, say: 'She leaves it at the door and goes in to inspect.' },
        { at: 8.0, say: 'Move it a little: she brings it back, and inspects again.' },
        { at: 12.4, say: 'Forty times, in one report. She never drags it straight in.' },
        { at: 17.6, say: 'No class of near-duplicate cases forms; no what-if is asked.' },
        { at: 23.4, say: 'Purposeful-looking only because the world rarely nudges her.' },
      ],
      camera: [VIEW(0, [0.2, 0.8, 8.4], [0.2, 0.3, 0], 7.6), VIEW(6, [0.1, 1.5, 5.6], [0.1, -0.2, 0], 5.6), VIEW(28, [0, 1.4, 5.8], [0, 0.0, 0], 5.8)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }] },
    { id: 'sand-road', dur: 32, title: 'A road in the sand',
      beats: [
        { at: 0.4, say: 'A friend phones: they crashed your car. You picture the road.' },
        { at: 4.6, say: 'Road is a class; told it was wet, you set a parameter.' },
        { at: 9.4, say: 'A high bank: a symbol of its own, and road\'s edge.' },
        { at: 14.2, say: 'Your symbols carry physics: chunked, never exact.' },
        { at: 18.6, say: 'Chunked laws trade certainty for simplicity: they give chances.' },
        { at: 23.6, say: 'You can overrule them: imagine two cars passing through.' },
        { at: 28.2, say: 'Could or could not happen is felt, and shared.' },
      ],
      camera: [VIEW(0, [0, 1.4, 7.2], [0, -0.1, 0], 7.0), VIEW(6, [0, 2.8, 6.0], [0, -0.7, 0], 7.4), VIEW(32, [0.3, 2.4, 6.6], [0, -0.3, 0], 7.4)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 2.6, dur: 1.0, lift: 0.3, stagger: 0.3 }, { at: 17.6, dur: 1.2, lift: 0.3, stagger: 0.3 }, { at: 22.6, dur: 1.0, lift: 0.3, stagger: 0.3 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('a plan with no planner', 'termite mound', 'brass', 'arch', 'a pattern lifted out of its hardware', 'an earthen arch built by a scent rule, standing again in brass', 'lift.arch',
    'that intelligence lifts off its hardware is the bet of AI: shown as a fork, not a result'),
  part('a symbol fixed by its links', 'bell', 'brass', 'bells', 'a symbol\'s identity, given by its potential triggering links', 'a peal of bells each told apart by its ropes', 'lift.bells',
    'real symbols have far more links and modes of excitation; a seven-node tree only shows the principle'),
  part('a routine with no class', 'clay', 'gold', 'wasp', 'behaviour without the power to form a class of cases', 'a wasp looping at a clay burrow', 'lift.sphex',
    'a state machine that looks purposeful is the point, not a model of insect brains'),
  part('a class with settings', 'mould', 'wax', 'sand-road', 'a class symbol whose parameters are set by a story', 'a road pressed into sand, wetted, banked, driven', 'lift.chunk',
    'moulds are rigid where symbols are set by parameters; and cars pass through each other only if we switch the law off'),
]);

export const PROOFS = Object.freeze({
  'lift.arch': P('of 30 seeded colonies following the scent rule, every pair of columns meets in an arch; with the scent removed, none of 30 does', () => {
    let cases = 0; for (let i = 0; i < 30; i += 1) { cases += 1; if (!WITH[i].met || WITHOUT[i].met) return fail(cases, `seed ${i + 1}`); }
    return { ok: true, cases };
  }),
  'lift.bells': P('of all 5,040 relabellings of the seven bells exactly one, the identity, keeps every link', () => (AUTO.count === 1 && AUTO.tried === 5040 ? { ok: true, cases: AUTO.tried } : fail(AUTO.tried, `${AUTO.count}`)), { cases: 5040, domain: 'every permutation of seven bells' }),
  'lift.sphex': P('nudged n times for n = 1..40, the fixed routine loops n + 1 times before entering; the routine with a counter never loops more than 4', () => {
    let cases = 0; for (let n = 1; n <= 40; n += 1) { cases += 1; if (RIGID[n - 1].loops !== n + 1 || PATIENT[n - 1].loops > 4) return fail(cases, `${n}`); }
    return { ok: true, cases };
  }),
  'lift.chunk': P('over 100 speeds the fine law decides every case; the chunked rule\'s chance for each band equals the share of skids in it, and is 0 for slow and 1 for fast, wet or dry', () => {
    let cases = 0; for (const v of SPEEDS) { cases += 1; const fine = skid(v, true); if (chunk(v) === 'slow' && fine) return fail(cases, `${v}`); if (chunk(v) === 'fast' && !fine) return fail(cases, `${v}`); }
    return WET.slow === 0 && WET.fast === 1 && DRY.slow === 0 && DRY.fast === 1 && WET.brisk > DRY.brisk ? { ok: true, cases } : fail(cases, 'bands');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Stigmergy, Sphex and Multiple realizability, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Stigmergy',
  note: 'Captions are original. The termite rule, the bell tower, the wasp\'s routine and the friction rule are our own toy models, computed; the wasp\'s forty loops are the report the chapter cites, the field studies since are summarised by Keijzer (2013).',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
