/**
 * Episode 15, deep dive 13: "Levels: from Ulam to the liar" (the Chapter XVII questions ep15d3 and ep15d5 left short:
 * ch17.A.3, A.4, G.4, H.3, I.3, J.2, M.1, N.4; docs/rebuild/geb-study/phase4/audit.md gap 5). It branches from the
 * versions scene and shows each claim about levels as a picture that computes: Ulam's tower of classes, a rule obeyed by
 * every cell beneath a readout that says yes and no, two burgers and a balance that never settles over crisp units, a
 * Bongard-like pair split only by redescription and the skimming of levels onto another substrate, a sunflower for the
 * Roszak version, a flat drawing with two depth readings, and sentences as feedback where only the liar never settles.
 * Every number is computed in js/core/geb/ch17-cinema.js; our toys carry a model badge.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { typeTower, automaton, violations, readout, burgerNet, BONGARD, separating, phyllotaxis, neighbourGaps, FIB, liftsOf, SENTENCES, behaviour } from '../../core/geb/ch17-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, beam, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { rod, post, floated, phonedScenes } from './ep15-stand-n.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROOT = 'roots grow in curves';
const SMOOTH_WIRE = 'a lamp wire loops over';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

export const ANCHORS = Object.freeze({
  domain: 'Garden and kitchen',
  anchors: Object.freeze([
    Object.freeze({ noun: 'scales', shares: 'tip one way, then the other, without settling' }),
    Object.freeze({ noun: 'sunflower', shares: 'seeds set by one exact turn, packed evenly' }),
    Object.freeze({ noun: 'lantern', shares: 'lit or dark, one state at a time' }),
  ]),
});

// ---- computed ----------------------------------------------------------------------------------------------------------
const TOWER = typeTower(2, 4);
const W = 40; const STEPS = 40; const CA = automaton(110, W, STEPS, Array.from({ length: W }, (_, i) => ((i * 37) % 11 < 4 ? 1 : 0)));
const VIOL = violations(CA, 110); const READ = readout(CA); const YES = READ.filter((x) => x).length; const NO = READ.length - YES;
const NET = burgerNet(24, 40);
const SPLIT = separating(); const FLAT = separating(BONGARD, ['size', 'filled', 'x']);
const SEEDS = phyllotaxis(300); const GAPS = neighbourGaps(SEEDS, 150); const GAPSET = [...new Set(GAPS)].sort((a, b) => a - b);
const LIAR = Object.fromEntries(Object.entries(SENTENCES).map(([k, f]) => [k, [behaviour(f, true), behaviour(f, false)]]));

// ---- scene 1: Ulam's tower ------------------------------------------------------------------------------------------------
const FLOOR_Y = (k) => -1.4 + k * 0.95;
const spiral = (n) => Array.from({ length: n }, (_, k) => { const a = k * 0.55; const r = 0.25 + k * 0.022; return [2.8 + r * Math.cos(a), 0.3 + 0.02 * k * Math.sin(k * 0.3), r * Math.sin(a)]; });
const ulam = {
  id: 'ulam', dur: 22, title: 'Ulam\'s gradation', model: 'our tower over two things',
  beats: [
    { at: 0.4, say: 'Ulam: study associations by computer, as a gradation of notions and symbols.' },
    { at: 3.8, say: 'Notions, symbols, classes of symbols, classes of classes: logic\'s type hierarchy.' },
    { at: 7.4, say: `Over two things: ${TOWER.sizes.join(', ')}; the next level has ${TOWER.nextDigits} digits.` },
    { at: 11.0, say: 'His guess: a recursive trick, a pattern iterating through the brain, guided by memory.' },
    { at: 14.6, say: 'Like Ch V\'s recursion, and Ch XI\'s symbols waking one another.' },
    { at: 18.2, say: 'A mathematician\'s introspection; the book\'s nearest experiment is Ch XIX\'s Bongard program.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.9, 0, 10.0, [0, 0.2, 0]) }, { at: 22, ...FRONT(9.8, 1.3, 0.6, 10.0, [0.2, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const grow = Math.max(2, Math.min(60, Math.floor((local - 11.0) * 8)));
    // each dot rests on its floor (top face at FLOOR_Y + 0.04)
    const dots = (k, n, r) => Array.from({ length: n }, (_, i) => [-2.0 + (i % 8) * 0.28 - (Math.min(n, 8) - 1) * 0.14 + 0.0, FLOOR_Y(k) + 0.04 + r + Math.floor(i / 8) * 0.22, 0.3]);
    const floors = [0, 1, 2, 3].map((k) => ({ id: `floor${k}`, kind: 'slab', material: 'glass', channel: 1, solid: s * fade(local, 3.8 + k * 0.5, 4.4 + k * 0.5), pos: [-2.0, FLOOR_Y(k), 0], size: [2.8 + k * 0.4, 0.08, 1.2], tint: ['#9fc4ff', '#9fe6c0', '#ffd88a', '#f0a8c8'][k], grains: 120 }));
    const path = spiral(grow); const wander = { id: 'wander', kind: 'band', material: 'gold', channel: 2, solid: s * fade(local, 11.0, 11.6), path, width: 0.07, twist: 0, closed: false, grains: 200 };
    return [
      ...floors,
      // each floor on four thin posts at its corners, standing on the floor below (the lowest on the ground)
      ...floors.flatMap((f, k) => [-1.2, 1.2].flatMap((dx, i) => [-0.45, 0.45].map((z, j) => (k ? rod(`ulam-post${k}${i}${j}`, [-2.0 + dx, FLOOR_Y(k - 1) + 0.04, z], [-2.0 + dx, FLOOR_Y(k) - 0.04, z], f) : post(`ulam-post${k}${i}${j}`, [-2.0 + dx, FLOOR_Y(0) - 0.04, z], f))))),
      { id: 'd0', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.1, points: dots(0, 2, 0.1), grains: 40 },
      { id: 'd1', kind: 'spheres', material: 'brass', channel: 2, solid: s * fade(local, 4.4, 5.0), radius: 0.09, points: dots(1, 4, 0.09), grains: 40 },
      { id: 'd2', kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 4.9, 5.5), radius: 0.08, points: dots(2, 16, 0.08), grains: 80 },
      textProp('big', '65536', [-2.0, FLOOR_Y(3) + 0.35, 0.3], { height: 0.36, material: 'gold', channel: 3, solid: s * fade(local, 7.4, 8.0) }),
      wander, post('wander-stake', path[0], wander),
    ];
  },
  labels(local) {
    const a = fade(local, 4.2, 4.8, this.dur - 0.8, this.dur);
    return [
      ...['notions', 'symbols: every subset', 'classes of symbols', 'classes of classes'].map((t, k) => L(`f${k}`, `${t}: ${TOWER.sizes[k]}`, [0.3, FLOOR_Y(k) + 0.1, 0.4], { tone: 'sand', size: 'xs', alpha: a })),
      L('next', `next level: 2^65536, ${TOWER.nextDigits} digits`, [-2.0, 2.2, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 7.8, 8.4, this.dur - 0.8, this.dur) }),
      L('rec', 'a pattern that grows from itself, steered by memory', [2.6, 1.08, 0], { tone: 'light', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: rigid below, fluid above -------------------------------------------------------------------------------------
const rowAt = (local) => Math.max(0, Math.min(STEPS - 1, Math.floor((local - 3.0) * 2.0)));
const twolevels = {
  id: 'twolevels', dur: 22, title: 'Rigid below, fluid above', model: 'our two-level toy',
  beats: [
    { at: 0.4, say: 'Two levels: a rigid formal level below, a fluid informal level on top.' },
    { at: 3.8, say: 'Gödel-style arguments touch the rigid level, not the level where the mind lives.' },
    { at: 7.4, say: `Below, every cell obeyed its rule: ${VIOL} faults in ${W * (STEPS - 1)} cells.` },
    { at: 11.0, say: `Above, one question got 'yes' ${YES} times and 'no' ${NO} times.` },
    { at: 14.6, say: 'A program may modify itself; it never breaks its lowest rules.' },
    { at: 18.2, say: 'Guard: the top is always derived from below, and the faith is stated openly.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 10.0, [0, 0.2, 0]) }, { at: 22, ...FRONT(9.8, 1.6, 0.6, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const r = rowAt(local); const live = [];
    for (let t = Math.max(0, r - 11); t <= r; t += 1) CA[t].forEach((c, i) => { if (c) live.push([-3.6 + i * 0.18, -1.7 + (r - t) * 0.12, 0.2 - (r - t) * 0.06]); });
    const yes = READ[r]; const tilt = yes ? 0.6 : -0.6;
    const vane = { id: 'vane', kind: 'bar', material: 'gold', channel: 2, solid: s, a: [0, 0.65, 0], b: [1.2 * Math.cos(tilt + Math.PI / 2), 0.65 + 1.2 * Math.sin(tilt + Math.PI / 2), 0], thick: 0.05, grains: 60 };
    return [
      { id: 'bed', kind: 'slab', material: 'iron', channel: 1, solid: s, pos: [0, -1.85, 0], size: [7.6, 0.1, 1.8], grains: 400 },
      { id: 'cells', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.07, points: live.length ? live : [[0, -1.7, 0]], grains: 300 },
      { id: 'pool', kind: 'water', material: 'water', channel: 2, solid: s, pos: [0, 0.6, 0], radius: 2.2, ripples: 0.5 + 0.5 * Math.sin(local * 2), grains: 400 },
      vane, rod('vane-pivot-post', [0, 0.63, 0], [0, -1.8, 0], vane),
      ...[-1, 1].map((d) => ({ id: `stem${d}`, kind: 'bar', material: 'iron', channel: 1, solid: s * 0.7, a: [d * 3.0, -1.8, -0.4], b: [d * 2.0, 0.5, -0.4], thick: 0.03, grains: 60 })),
    ];
  },
  labels(local) {
    const r = rowAt(local); const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      L('q', `top: "is the left busier?" ${READ[r] ? 'yes' : 'no'}`, [0, 2.15, 0], { tone: READ[r] ? 'gold' : 'ember', size: 'xs', alpha: a }),
      L('b', `below: rule 110 in every cell · faults so far: ${violations(CA.slice(0, r + 1), 110)}`, [0, -1.45, 0.9], { tone: 'sand', size: 'xs', alpha: a }),
      L('tally', `yes ${YES} · no ${NO} · over ${STEPS} moments`, [2.8, 1.4, 0], { tone: 'light', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: two burgers -------------------------------------------------------------------------------------------------
const stepAt = (local) => Math.max(0, Math.min(39, Math.floor((local - 3.0) * 1.9)));
const unit = (g, i) => [(g ? 0.6 : -3.6) + (i % 8) * 0.38, -1.75 + Math.floor(i / 8) * 0.34, 0.6];
const burgers = {
  id: 'burgers', dur: 22, title: 'Cheeseburger or pineappleburger', model: 'our toy network',
  beats: [
    { at: 0.4, say: 'Torn between a cheeseburger and a pineappleburger, no neuron hesitates to fire.' },
    { at: 3.8, say: `Each unit fires or stays silent, crisply; still the lead changed ${NET.flips} times.` },
    { at: 7.4, say: 'Indecision is a high-level state of many units firing in organised ways.' },
    { at: 11.0, say: 'Obvious once seen, yet most confusions about minds and machines are such level mixes.' },
    { at: 14.6, say: 'Faultless hardware can still carry confusion, forgetting, even a sense of beauty.' },
    { at: 18.2, say: 'As seeking a colony\'s knowledge in one ant: the Ant Fugue\'s lesson, again.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.0, 0]) }, { at: 22, ...FRONT(9.8, 1.2, 0.5, 10.0, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const st = NET.steps[stepAt(local)];
    const diff = (st.a.reduce((x, y) => x + y, 0) - st.b.reduce((x, y) => x + y, 0)) / 24;
    const b = beam('bal', { x: 0, y: 1.2, half: 2.0, tilt: -0.35 * diff, solid: s, drop: 0.9, panR: 0.55 });
    // each cord from the beam's underside to its pan's rim; each burger sits in its pan
    const cord = (p) => { const i = Number(p.id.at(-2)); const q = Number(p.id.at(-1)); const end = [b.pans[i][0] + (q ? 0.55 : -0.55), b.pans[i][1], 0];
      return { ...p, a: vlerp(p.a, end, 0.07 / Math.hypot(...end.map((x, d) => x - p.a[d]))), b: end }; };
    const on = []; const off = [];
    st.a.forEach((v, i) => (v ? on : off).push(unit(0, i))); st.b.forEach((v, i) => (v ? on : off).push(unit(1, i)));
    return [
      ...b.props.filter((p) => !p.id.endsWith('-foot')).map((p) => (p.id.endsWith('-post') ? { ...p, a: [0, -0.4, 0], b: X(p.b, 0, -0.065, 0) } : p.id.includes('-cord') ? cord(p) : p)),
      post('bal-stem', [0, -0.41, 0], { channel: 2, solid: s }),
      { id: 'cheese', kind: 'disc', material: 'gold', channel: 2, solid: s, pos: X(b.pans[0], 0, 0.05, 0), radius: 0.42, thick: 0.16, rot: [Math.PI / 2, 0, 0], tint: '#f2c94c', grains: 80 },
      { id: 'pine', kind: 'disc', material: 'gold', channel: 2, solid: s, pos: X(b.pans[1], 0, 0.05, 0), radius: 0.42, thick: 0.16, rot: [Math.PI / 2, 0, 0], tint: '#e8e070', grains: 80 },
      { id: 'on', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.12, points: on.length ? on : [[0, -9, 0]], grains: 120 },
      { id: 'off', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.1, points: off.length ? off : [[0, -9, 0]], tint: '#4a4440', grains: 120 },
    ];
  },
  labels(local) {
    const k = stepAt(local); const st = NET.steps[k]; const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    const n = (v) => v.reduce((x, y) => x + y, 0);
    return [
      L('ga', `cheese units firing: ${n(st.a)} of 24`, [-2.3, -0.55, 0.6], { tone: 'sand', size: 'xs', alpha: a }),
      L('gb', `pineapple units firing: ${n(st.b)} of 24`, [1.9, -0.15, 0.6], { tone: 'sand', size: 'xs', alpha: a }),
      L('lead', `moment ${k + 1}: ${st.lead > 0 ? 'cheese leads' : st.lead < 0 ? 'pineapple leads' : 'a tie'} · changes of lead so far: ${NET.steps.slice(1, k + 1).filter((x, i) => x.lead && NET.steps[i].lead && x.lead !== NET.steps[i].lead).length}`, [0, 1.95, 0], { tone: 'gold', size: 'xs', alpha: a }),
    ];
  },
};

// ---- scene 4: layers, a Bongard-like pair, skimming -------------------------------------------------------------------------
const poly = (c, n, r, turn) => Array.from({ length: n + 1 }, (_, k) => { const a = turn + (k / n) * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]; });
const figAt = (g, i) => { const j = i % 6; return [(g.side === 'left' ? -3.3 : 1.0) + (j % 3) * 0.95 + g.x * 0.2, 0.9 - Math.floor(j / 3) * 1.0, 0.1]; };
const skim = (local) => ease((local - 23.6) / 3.0);
const layers = {
  id: 'layers', dur: 33.5, title: 'Layers, redescription and skimming', model: 'our Bongard-like toy',
  beats: [
    { at: 0.4, say: 'Deduction can be programmed on one level, so it is skimmable by definition.' },
    { at: 3.7, say: 'Imagery and analogy, the hypothesis says, need several layers of uninterpretable substrate.' },
    { at: 7.0, say: 'Creativity starts there, resting on events below that mean nothing by themselves.' },
    { at: 10.3, say: 'A test: size, fill and place fail to split these twelve figures.' },
    { at: 13.6, say: 'Redescribed by corners, they split at once: three against four.' },
    { at: 16.9, say: 'Bongard problems, Ch XIX, demand such redescription; a fit test bed for the claim.' },
    { at: 20.2, say: 'Outside the book: learned many-layer networks; they bear on layers, not on creativity.' },
    { at: 23.5, say: 'Reductionist\'s version: every brain process derives from a computable substrate.' },
    { at: 26.8, say: 'Strongest support for AI; yet AI\'s faith is that minds float on other substrates.' },
    { at: 30.1, say: 'How deep to copy is unknown; simulating neurons would make AI neuroscience\'s appendix.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.2, [0, 0.1, 0]) }, { at: 33.5, ...FRONT(10.0, 1.2, 0.5, 10.2, [0, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const fig = s * fade(local, 10.1, 10.8, 22.6, 23.4); const stack = s * (1 - fade(local, 9.6, 10.2) + fade(local, 22.8, 23.6));
    const u = skim(local); const sep = ease((local - 13.6) / 1.2);
    const stackX = lerp(-2.2, 2.2, u);
    const stackOf = [0, 1, 2, 3].map((k) => ({ id: `layer${k}`, kind: 'slab', material: k === 3 ? 'gold' : 'glass', channel: 2, solid: stack * fade(local, 3.7 + k * 0.4, 4.3 + k * 0.4), pos: [stackX, -0.9 + k * 0.55, 0], size: [2.4, 0.08, 1.2], tint: '#9fc4ff', grains: 100 }));
    const why = 'a drawn Bongard-like problem: figures and their dividing line, a diagram on no page';
    return [
      { id: 'one', kind: 'slab', material: 'gold', channel: 2, solid: s * fade(local, 0.4, 1.0, 3.4, 4.0), pos: [0, 0.2, 0], size: [3.2, 0.12, 1.4], grains: 200 },
      ...stackOf,
      // each layer on four thin posts at its corners, standing on the layer below (the lowest on the ground); they slide with it
      ...stackOf.flatMap((l, k) => [-1.1, 1.1].flatMap((dx, i) => [-0.5, 0.5].map((z, j) => (k ? rod(`layers-post${k}${i}${j}`, [stackX + dx, -0.9 + (k - 1) * 0.55 + 0.04, z], [stackX + dx, -0.9 + k * 0.55 - 0.04, z], l) : post(`layers-post${k}${i}${j}`, [stackX + dx, -0.94, z], l))))),
      { id: 'roots', kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 2, solid: s * fade(local, 23.4, 24.0), paths: [0, 1, 2, 3, 4].map((k) => [[-2.2 + (k - 2) * 0.4, -1.1, 0], [-2.2 + (k - 2) * 0.7, -1.8, 0.2], [-2.2 + (k - 2) * 0.9, -2.1, 0]]), thick: 0.05, grains: 0 },
      { id: 'chip', kind: 'grid', material: 'brass', channel: 2, solid: s * fade(local, 23.4, 24.0), xs: [1.2, 1.7, 2.2, 2.7, 3.2], ys: [-1.9, -1.5, -1.1], z: 0, grains: 0 },
      floated({ id: 'figs', kind: 'tubes', straight: true, material: 'brass', channel: 2, solid: fig, paths: BONGARD.map((g, i) => poly(X(figAt(g, i), g.side === 'left' ? -0.3 * sep : 0.3 * sep), g.corners, 0.22 + g.size * 0.18, g.turn)), thick: g0(), grains: 300 }, why),
      floated({ id: 'fills', kind: 'spheres', material: 'gold', channel: 2, solid: fig, radius: 0.1, points: BONGARD.map((g, i) => [g, i]).filter(([g]) => g.filled).map(([g, i]) => X(figAt(g, i), g.side === 'left' ? -0.3 * sep : 0.3 * sep)), grains: 0 }, why),
      floated({ id: 'divide', kind: 'bar', material: 'gold', channel: 2, solid: fig * fade(local, 13.6, 14.4), a: [0.55, 1.6, 0.1], b: [0.55, -0.7, 0.1], thick: 0.03, grains: 0 }, why),
    ];
  },
  labels(local) {
    const a = fade(local, 10.6, 11.2, 22.6, 23.2);
    return [
      L('one', 'one level: rules on symbols', [0, 0.9, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 1.0, 1.6, 3.2, 3.8) }),
      L('lay', 'layers that mean nothing alone', [2.4, 1.4, 0], { tone: 'light', size: 'xs', alpha: fade(local, 4.4, 5.0, 9.4, 10.0) }),
      L('flat', `split by size, fill or place: ${FLAT.length ? FLAT.join(', ') : 'none'}`, [-0.6, -1.3, 0.3], { tone: 'ember', size: 'xs', alpha: a * fade(local, 11.0, 11.6) }),
      L('re', `split by: ${SPLIT.join(', ')} (3 · 4)`, [-0.6, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: a * fade(local, 14.0, 14.6) }),
      L('ext', 'external knowledge, not the author\'s claim', [0, -1.8, 0.3], { tone: 'dim', size: 'xs', alpha: fade(local, 20.4, 21.0, 22.6, 23.2) }),
      L('neur', 'neural substrate', [-2.2, -1.45, 0.6], { tone: 'sand', size: 'xs', alpha: fade(local, 24.0, 24.6, this.dur - 0.8, this.dur) }),
      L('elec', 'electronic substrate', [2.2, -1.45, 0.6], { tone: 'sand', size: 'xs', alpha: fade(local, 24.0, 24.6, this.dur - 0.8, this.dur) }),
      L('deep', 'how many layers must be copied? unknown', [0, 1.6, 0], { tone: 'light', size: 'xs', alpha: fade(local, 30.3, 30.9, this.dur - 0.8, this.dur) }),
    ];
  },
};
function g0() { return 0.03; }

// ---- scene 5: a sunflower for the Roszak version ----------------------------------------------------------------------------
const SF = 0.2; const seedsAt = (n) => SEEDS.slice(0, n).map(([x, y]) => [x * SF + 1.6, y * SF + 0.1, 0.2]);
const roszak = {
  id: 'roszak', dur: 22, title: 'The Roszak version, answered by a flower',
  beats: [
    { at: 0.4, say: 'Roszak\'s version: computers are ridiculous, and so is science in general.' },
    { at: 3.8, say: 'It stands for those who feel numbers and exactness threaten human values.' },
    { at: 7.4, say: 'The author regrets what they miss: the beauty of abstract structures like the mind.' },
    { at: 11.0, say: 'A one-line caricature is rhetoric; reasoned sceptics like Dreyfus make claims one can test.' },
    { at: 14.6, say: 'A respectful reply shows exact study revealing beauty, not dissolving it.' },
    { at: 18.2, say: `Seeds at the golden angle: each seed's nearest neighbour is ${GAPSET.join(' or ')} seeds away.` },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.6, 0, 9.6, [0, 0.1, 0]) }, { at: 22, ...FRONT(9.6, 0.9, 0.5, 9.6, [0.4, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = Math.max(1, Math.min(300, Math.floor((local - 2.0) * 22)));
    const k = 200; const near = SEEDS.slice(0, 300).reduce((best, p, j) => { if (j === k) return best; const d = (p[0] - SEEDS[k][0]) ** 2 + (p[1] - SEEDS[k][1]) ** 2; return d < best[0] ? [d, j] : best; }, [Infinity, 0])[1];
    return [
      { id: 'seeds', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.07, points: seedsAt(n), tint: '#b07a2a', grains: 400 },
      { id: 'stem', kind: 'tubes', material: 'leaf', channel: 2, solid: s, paths: [[[1.6, -0.9, 0], [1.5, -1.6, 0.1], [1.7, -2.4, 0]]], thick: 0.08, grains: 80 },
      { id: 'ruler', kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 14.6, 15.4), a: [-3.6, -1.2, 0.3], b: [-0.6, -1.2, 0.3], thick: 0.05, grains: 60 },
      { id: 'pair', kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 18.2, 18.8), radius: 0.11, points: [seedsAt(300)[k], seedsAt(300)[near]], tint: '#9fe6c0', grains: 0 },
      textProp('quote', 'computers are ridiculous; so is science', [-2.2, 1.6, 0], { height: 0.22, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 0.6, 1.2, 10.6, 11.4) }),
    ];
  },
  labels(local) {
    return [
      L('sk', 'reasoned scepticism: testable claims', [-2.2, 0.7, 0], { tone: 'light', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
      L('ga', `golden angle ${(GOLDEN_DEG).toFixed(1)}° · gaps ${GAPSET.join(', ')} · Fibonacci`, [-2.2, -0.6, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 18.4, 19.0, this.dur - 0.8, this.dur) }),
    ];
  },
};
const GOLDEN_DEG = 180 * (3 - Math.sqrt(5));

// ---- scene 6: flat patterns, lifted ------------------------------------------------------------------------------------
const CUBE = (() => { const v = [-1, 1]; const pts = []; for (const x of v) for (const y of v) for (const z of v) pts.push([x, y, z]); const e = []; for (let i = 0; i < 8; i += 1) for (let j = i + 1; j < 8; j += 1) if (pts[i].filter((c, d) => c !== pts[j][d]).length === 1) e.push([i, j]); return { pts, e }; })();
const turnCube = (p, a) => { const [x, y, z] = p; const c = Math.cos(a); const s2 = Math.sin(a); const x1 = x * c + z * s2; const z1 = -x * s2 + z * c; const c2 = Math.cos(0.5); const s3 = Math.sin(0.5); return [x1, y * c2 - z1 * s3, y * s3 + z1 * c2]; };
const LIFTS = Array.from({ length: 20 }, (_, k) => liftsOf(CUBE.pts.map((p) => turnCube(p, 0.3 + k * 0.29))));
const lift = {
  id: 'lift', dur: 18, title: 'Flat on the retina, lifted by the mind',
  beats: [
    { at: 0.4, say: 'A painting reaches us only as flat patterns of light on the retina.' },
    { at: 3.8, say: 'Yet we feel a many-dimensional meaning trapped inside the two dimensions.' },
    { at: 7.2, say: 'Interpreters in us pull high-dimensional notions out of flat patterns, beyond conscious description.' },
    { at: 10.6, say: 'One flat drawing, two depth readings: the eye picks one; music works alike.' },
    { at: 14.0, say: 'Escher\'s Dragon, Ch XV, only mimes rising off the page; our interpreters really lift.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.6, 0, 9.6, [0, 0.1, 0]) }, { at: 12, pos: [4.6, 2.4, 8.6], look: [0, 0.1, 0], span: 9.6 }, { at: 18, pos: [5.0, 2.6, 8.2], look: [0, 0.1, 0], span: 9.6 }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const u = ease((local - 7.2) / 2.0); const g = fade(local, 10.6, 11.4);
    const pts = (sign) => CUBE.pts.map((p) => { const q = turnCube(p, 0.6 + local * 0.05); return [q[0] * 1.1, q[1] * 1.1 + 0.2, sign * q[2] * 1.1 * u]; });
    const edges = (P2) => CUBE.e.map(([i, j]) => [P2[i], P2[j]]);
    const back = -0.05 - 2.0 * u; // the sheet falls back as far as the lifted depth reaches, so no line runs through it
    const retina = { id: 'retina', kind: 'slab', material: 'glass', channel: 1, solid: s, pos: [0, 0.2, back], size: [5.0, 3.6, 0.04], tint: '#3a3040', grains: 300 };
    const eye = { id: 'eye', kind: 'lens', material: 'glass', channel: 2, solid: s, pos: [3.4, 0.2, 1.4], radius: 0.4, thick: 0.25, rot: [0, -0.6, 0], grains: 60 };
    const why = 'a depth reading the mind lifts out of the flat lines: no object holds it';
    return [
      retina, ...[-2.3, 2.3].map((x, i) => post(`retina-leg${i}`, [x, -1.6, back], retina)),
      u > 0.02 ? floated({ id: 'drawing', kind: 'tubes', material: 'chalk', channel: 2, solid: s, straight: true, paths: edges(pts(1)), thick: 0.04, grains: 300 }, why) : { id: 'drawing', kind: 'tubes', material: 'chalk', channel: 2, solid: s, straight: true, paths: edges(pts(1)), thick: 0.04, grains: 300 },
      floated({ id: 'other', kind: 'tubes', material: 'brass', channel: 2, solid: s * g, straight: true, paths: edges(pts(-1)), thick: 0.025, grains: 0 }, why),
      eye, post('eye-stalk', [3.4, -0.2, 1.4], eye),
    ];
  },
  labels(local) {
    return [
      L('flat', 'what arrives: lines on a flat sheet', [0, -1.9, 0.4], { tone: 'sand', size: 'xs', alpha: fade(local, 1.0, 1.6, 7.0, 7.6) }),
      L('two', `two depth readings, one flat drawing: ${LIFTS.every((l) => l.same && l.differ) ? 'checked in 20 turns' : '?'}`, [0, -1.9, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 11.0, 11.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 7: sentences as feedback ----------------------------------------------------------------------------------------
const NAMES = Object.keys(SENTENCES); const LAMP = (i) => [-3.3 + i * 2.2, 0.2, 0];
const tickAt = (local) => Math.max(0, Math.min(11, Math.floor((local - 3.0) * 1.4)));
const liar = {
  id: 'liar', dur: 22, title: 'The liar on its substrate', model: 'our feedback model',
  beats: [
    { at: 0.4, say: 'The chapter\'s resolution: no brain could ever represent truth fully and accurately.' },
    { at: 3.8, say: 'New reason: classifying the liar would need physical events that cannot coexist.' },
    { at: 7.4, say: 'Ordinary sentences settle; \'I am true\' settles either way; \'I am false\' flips forever.' },
    { at: 11.0, say: 'So it explains why we feel stuck; it gives the liar no truth value.' },
    { at: 14.6, say: 'Test: find how sentences are coded, and see a liar disrupt it uniquely.' },
    { at: 18.2, say: 'Ch XX: the self and Gödel\'s theorem as strange loops with a physical substrate.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.2, 0]) }, { at: 22, ...FRONT(9.8, 1.1, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const t = tickAt(local);
    const val = (i) => LIAR[NAMES[i]][0].xs[t];
    const shelf = { id: 'shelf', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -0.7, 0], size: [8.6, 0.16, 1.2], grains: 400 };
    return [
      shelf, ...[-4.1, 4.1].flatMap((x, i) => [-0.45, 0.45].map((z, j) => post(`shelf-leg${i}${j}`, [x, -0.78, z], shelf))),
      ...NAMES.map((n, i) => rod(`lamp${i}-stem`, [LAMP(i)[0], -0.3, 0], [LAMP(i)[0], -0.62, 0], { channel: 2, solid: s })),
      ...NAMES.map((n, i) => ({ id: `lamp${i}`, kind: 'lens', material: 'glass', channel: 2, solid: s, pos: LAMP(i), radius: 0.5, thick: 0.5, tint: val(i) ? '#ffd88a' : '#3a3a46', grains: 120 })),
      ...NAMES.map((n, i) => ({ id: `wire${i}`, kind: 'tubes', smooth: SMOOTH_WIRE, material: 'brass', channel: 2, solid: s, paths: [[X(LAMP(i), 0.5, 0, 0), X(LAMP(i), 0.8, 0.9, 0), X(LAMP(i), -0.8, 0.9, 0), X(LAMP(i), -0.5, 0, 0)]], thick: 0.03, grains: 60 })),
    ];
  },
  labels(local) {
    const t = tickAt(local); const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      ...NAMES.map((n, i) => L(`n${i}`, `"${n}"`, X(LAMP(i), 0, i % 2 ? 1.45 : 1.05, 0.6), { tone: 'sand', size: 'xs', alpha: a })),
      ...NAMES.map((n, i) => L(`p${i}`, LIAR[n][0].period === 1 && LIAR[n][1].period === 1 ? (LIAR[n][0].value === LIAR[n][1].value ? 'settles' : 'settles both ways') : 'never settles', X(LAMP(i), 0, i % 2 ? -1.45 : -1.05, 0.6), { tone: LIAR[n][0].period === 2 ? 'ember' : 'light', size: 'xs', alpha: fade(local, 7.6, 8.2, this.dur - 0.8, this.dur) })),
      L('tick', `tick ${t + 1}`, [0, 2.1, 0], { tone: 'dim', size: 'xs', alpha: a }),
    ];
  },
};

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  ulam: [[0, [0.03, 1.52, -0.12], 10], [5.7, [0.05, -0.21, 0.01], 9]],
  twolevels: [[0, [-0.02, 1.46, -0.08], 10], [4.6, [-0.06, 0.38, 0.01], 10]],
  burgers: [[0, [0, 1.34, -0.12], 10], [3.0, [-0.1, -0.05, 0], 7.8]],
  layers: [[0, [0.06, 1.4, -0.09], 10.18], [5.2, [0.05, -0.56, 0.06], 10.2], [11.1, [-0.05, 0.38, 0.01], 10.2], [24.3, [0.02, -0.61, 0.07], 10.2]],
  roszak: [[0, [0.01, 1.32, -0.09], 9.64], [4.6, [-1.27, -0.19, -0.02], 7.15], [11.8, [0.19, 0.07, -0.01], 9.6]],
  lift: [[0, [0.06, 1.36, -0.04], 9.6], [4.6, [0.02, -0.03, 0.04], 9.6]],
  liar: [[0, [-0.04, 1.47, -0.1], 9.97], [3.0, [-0.05, -0.3, 0.01], 8.4]],
});

// ---- rigor -------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d13.levels': P('rule 110 run 40 moments on 40 cells: every cell does what the rule says, while the top-level question gets both yes and no', () => {
    const cases = W * (STEPS - 1); return VIOL === 0 && YES > 0 && NO > 0 ? { ok: true, cases } : { ok: false, cases, fault: `${VIOL} faults, ${YES}/${NO}` };
  }),
  'halting.d13.burger': P('in all 40 moments every one of the 48 units is exactly 0 or 1 as its threshold rule says, and the lead between the groups changes more than five times', () => {
    let cases = 0; let prevA = NET.th.map(() => 0); let prevB = NET.th.map(() => 0);
    for (const [t, st] of NET.steps.entries()) {
      const fa = prevA.reduce((x, y) => x + y, 0) / 24; const fb = prevB.reduce((x, y) => x + y, 0) / 24;
      const dA = 1.3 + 0.45 * Math.cos(t * 0.7); const dB = 1.3 + 0.45 * Math.cos(t * 0.7 + Math.PI);
      for (let i = 0; i < 24; i += 1) { cases += 2; if (st.a[i] !== (dA - 0.5 * fb > NET.th[i] ? 1 : 0) || st.b[i] !== (dB - 0.5 * fa > NET.th[i] ? 1 : 0)) return { ok: false, cases, fault: `t${t} u${i}` }; }
      prevA = st.a; prevB = st.b;
    }
    return NET.flips > 5 ? { ok: true, cases } : { ok: false, cases, fault: `${NET.flips} flips` };
  }),
  'halting.d13.seeds': P('for the outer 150 of 300 seeds set at the golden angle, the nearest neighbour lies a Fibonacci number of seeds away', () => {
    let cases = 0; for (const g of GAPS) { cases += 1; if (!FIB.includes(g)) return { ok: false, cases, fault: String(g) }; }
    return { ok: true, cases };
  }),
  'halting.d13.liar': P('of the four one-variable sentences, run from true and from false, three settle and only "I am false" flips forever', () => {
    let cases = 0; for (const n of NAMES) for (const r of LIAR[n]) { cases += 1; if ((r.period === 2) !== (n === 'I am false')) return { ok: false, cases, fault: n }; }
    return { ok: true, cases };
  }, { cases: 8, domain: 'the four sentences, each from both starting values' }),
  'halting.d13.bongard': P('of the twelve figures, no flat feature (size, fill, place) splits left from right; the corner count does', () => (FLAT.length === 0 && SPLIT.join() === 'corners' ? { ok: true, cases: 12 * 4 } : { ok: false, cases: 48, fault: SPLIT.join() })),
};

const CAST = [
  part('a mind on its substrate', 'waterfall', 'water', 'twolevels', 'a fluid top level over rules obeyed by every cell', 'a pool whose surface sways over a bed of crisp cells', 'halting.d13.levels',
    'a pool has no opinions; the yes and no are a question we ask of the cells, not the water\'s own'),
  part('indecision', 'scales', 'brass', 'burgers', 'a high-level choice that will not settle over crisp units', 'a balance tipping between two burgers', 'halting.d13.burger',
    'a balance settles by friction; a mind\'s indecision is many states, not one weight'),
  part('exactness that shows beauty', 'sunflower', 'gold', 'roszak', 'one exact turn packs seeds evenly, with Fibonacci gaps', 'a sunflower head grown seed by seed', 'halting.d13.seeds',
    'a flower answers no argument; it only shows that exact study can find beauty'),
  part('a sentence\'s truth on its substrate', 'lantern', 'glass', 'liar', 'a sentence judged again and again; the liar\'s judgment flips forever', 'four lamps lit or dark at each tick', 'halting.d13.liar',
    'a lamp is physical; whether brains hold the liar as a flip is the author\'s speculation'),
];

const DIVE = makeDive({
  id: 'ep15d13', title: 'Levels: from Ulam to the liar',
  scenes: phonedScenes('ep15d13', 'Levels: from Ulam to the liar', [ulam, twolevels, burgers, layers, roszak, lift, liar], FRAMES),
  credit: { text: 'Stanislaw Ulam; Type theory; Rule 110; Bongard problem; Phyllotaxis; Theodore Roszak, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Bongard_problem', note: 'A deep dive of episode 15. Captions are original; every count is computed (js/core/geb/ch17-cinema.js); the toys are ours and badged so; Escher\'s print is not reproduced.' },
  cast: CAST, proofs: PROOFS,
});
const MODELS = Object.freeze(Object.fromEntries([ulam, twolevels, burgers, layers, liar].map((s) => [s.id, s.model])));
export const { PLAY, INDEX, CREDIT } = DIVE;
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS, MODELS };
