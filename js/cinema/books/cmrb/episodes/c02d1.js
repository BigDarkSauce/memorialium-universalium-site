/**
 * Station c02, deep dive 1: "A century of metaphors, and why differential equations" (plan dive c02d1, ch02.C, D, E). It
 * branches from the scene "three-ns". A glass cabinet of borrowed brain-machines, each tried in a glass head against the
 * data and put back; Golgi's net and Cajal's beads. A pond where a later stone changes how an earlier ripple lands, and
 * lanterns that light only when a resonance crosses threshold (our toy, computed). A sealed clock tower whose gears are
 * drawn from its chimes alone: two outputs of a habituative gate fix both its rates. Our words; numbers from
 * js/core/cmrb (shunting, gate) and c02-memory.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { additive, equilibrium } from '../../../../core/cmrb/shunting.js';
import { steady } from '../../../../core/cmrb/gate.js';
import { resonance, chimeInverse, sampleSeries } from '../../../../core/cmrb/c02-memory.js';
import { D1 as PROOFS } from './c02-rigor.js';
import { at, win, lab, set, cloud, flame, f2, txt, slate, column, bell } from './c02-kit.js';
import { phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';

export { PROOFS };
const F = -1.9;
const HOME = { pos: [0, 0.7, 10.2], look: [0, 0.2, 0] };
const home = (t) => at(t, HOME.pos, HOME.look, 7.2);
const floor = (tint = '#2e2a26') => ({ id: 'c02d1-floor', kind: 'slab', material: 'stone', channel: 1, tint, pos: [0, F - 0.02, 0], size: [12, 0.06, 4], g: 200, k: 0.35 });

// ---- computed --------------------------------------------------------------------------------------------------------------
export const PIPE = [1, 8].map((k) => ({ k, add: Math.max(...additive([3 * k, 2 * k, 1 * k], { A: 6, C: 0 })), sh: equilibrium([3 * k, 2 * k, 1 * k], { A: 6, B: 1 }).total }));
export const HEARD = resonance({ later: 0.15 }); export const LATE = resonance({ later: 0.8 });
export const CHIMES = [1, 3].map((S) => ({ S, T: steady(S, { A: 1, B: 1 }).T }));
export const GUESS = chimeInverse(CHIMES[0].S, CHIMES[0].T, CHIMES[1].S, CHIMES[1].T);

export const PLAY = Object.freeze({
  id: 'c02d1',
  title: 'A century of metaphors, and why differential equations',
  scenes: [
    {
      id: 'century-controversy', dur: 36, title: 'A cabinet of borrowed machines',
      beats: [
        { at: 0.4, say: 'With no theory, each era pictured the brain as its newest machine.' },
        { at: 5.0, say: 'Telegraph, pump, channel, computer, hologram, spin glass, Bayes net, deep net.' },
        { at: 9.6, say: 'A pipe passes flow in proportion: eight times the push, eight times the flow.' },
        { at: 14.2, say: 'Cells have ceilings; the derived shunting law stays under its own.' },
        { at: 18.6, say: 'A metaphor can only be kept or dropped; a derived law can be refined.' },
        { at: 23.2, say: 'Crick found mind-from-neurons astonishing: the brain hides its own workings.' },
        { at: 27.6, say: '1906: Golgi and Cajal share a Nobel Prize and disagree on stage.' },
        { at: 32.0, say: 'Golgi saw one net, Cajal separate cells. Cajal was right.' },
      ],
      camera: phonedAt([home(0), at(8, [-0.6, 0.9, 9.0], [-0.8, 0.4, 0], 7.2), at(20, [0.4, 0.8, 9.2], [0.4, 0.3, 0], 7.2), at(30, [0.8, 0.6, 8.8], [1.2, 0.0, 0], 7.4), home(36)], [[0, [-2.8, -0.3, 0], 3.9], [10.3, [1.8, -0.4, 0.6], 3.8], [23.9, [1.9, 0.5, 0.4], 3.4], [28.3, [0.1, 1.0, -0.2], 6.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 27.8, dur: 2.0, stagger: 0.4, lift: 0.4 }],
      model: { text: 'our pipe and cell: inputs 3, 2, 1 times k, decay 6', up: 0.86 },
    },
    {
      id: 'behavioural-success', dur: 36, title: 'A late stone in the pond',
      beats: [
        { at: 0.4, say: 'Survival needs networks that behave well: emergent properties, of no single cell.' },
        { at: 5.0, say: 'Differential equations state each rate; summing the rates tells what unfolds.' },
        { at: 9.6, say: 'A cough, then "eel", then "wagon": we hear "wheel", in order.' },
        { at: 14.2, say: 'Our toy: item one ends at 0.10 s; item two arrives at 0.15 s.' },
        { at: 18.8, say: `Item one is heard at ${f2(HEARD.heard1)} s, after item two lent it support.` },
        { at: 23.4, say: 'With item two at 0.80 s, the loop dies away: never heard.' },
        { at: 28.0, say: 'So the model\'s clock must tick finer than any input arrives.' },
        { at: 32.2, say: 'Real resonance is learned; the ripples only mark the timing.' },
      ],
      camera: phonedAt([home(0), at(7, [0, 3.4, 8.0], [0, -1.2, 0], 7.2), at(22, [0.4, 2.0, 8.8], [0.4, -0.6, 0], 7.2), home(36)], [[0, [-0.4, -0.7, -0.6], 5.2], [5.7, [2.9, 1.0, -0.6], 3.7], [10.3, [-0.6, -0.6, -1.2], 4.4], [24.1, [0.5, -0.5, -0.8], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our toy: two items and one chunk; film 10× slower', up: 0.86 },
    },
    {
      id: 'behaviour-brain', dur: 36, title: 'A clock read from its chimes',
      beats: [
        { at: 0.4, say: 'Start from behaviour: evolution selects what animals do, not their cells.' },
        { at: 5.0, say: 'Hundreds of experiments rule out most stories that fit a few.' },
        { at: 9.6, say: 'Like drawing a sealed clock\'s gears from its chimes alone.' },
        { at: 14.2, say: 'Our check: a gate chimes 0.50 at signal 1 and 0.75 at 3.' },
        { at: 18.8, say: 'Two chimes fix both hidden rates exactly: A = 1.00, B = 1.00.' },
        { at: 23.4, say: 'From list learning, 1957: cell bodies, axons, knobs, transmitters, synapses.' },
        { at: 28.0, say: 'Predictions then held five to thirty years later.' },
        { at: 32.2, say: 'Unlike a clock\'s, real synapses change with use: one gear regrows.' },
      ],
      camera: phonedAt([home(0), at(9, [-0.8, 0.9, 9.0], [-1.0, 0.5, 0], 7.2), at(22, [0.8, 0.8, 8.6], [1.0, 0.3, 0], 7.6), home(36)], [[0, [-2.4, 0.7, -0.2], 3.8], [10.3, [2.25, -0.4, 0], 3.4], [14.9, [2.3, 1.95, -0.4], 4.8], [24.1, [-2.1, -0.2, 0], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }, { at: 23.6, dur: 2.0, stagger: 0.4, lift: 0.4 }],
      model: { text: 'our gate: A = B = 1, measured at S = 1 and 3', up: 0.86 },
    },
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2, told in our own words',
  href: 'https://en.wikipedia.org/wiki/Stephen_Grossberg',
  note: 'Numbers computed by js/core/cmrb (shunting, gate, c02-memory); our toys are labelled as ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Machines and lights', anchors: [
    Object.freeze({ noun: 'pipe', shares: 'passes flow in proportion to its push, with no ceiling' }),
    Object.freeze({ noun: 'lantern', shares: 'lights only once the flame is fed enough' }),
    Object.freeze({ noun: 'chime', shares: 'the sound a hidden mechanism makes under a given push' }),
  ],
});

export const CAST = Object.freeze([
  part('a borrowed technological metaphor', 'pipe', 'iron', 'century-controversy', 'a device whose output grows in proportion to its input', 'an iron pipe: eight times the push, eight times the flow', 'c02d1.pipe',
    'A real pipe bursts; the linear model simply grows forever, which no cell can.'),
  part('an item becoming conscious late', 'lantern', 'glass', 'behavioural-success', 'an item whose activity crosses threshold only after later input supports it', 'a lantern that lights only when the ripples of a later stone arrive', 'c02d1.lantern',
    'A lantern needs fuel, not support from the future; our toy\'s loop is not learned, as a real resonance is.'),
  part('behavioural data', 'chime', 'brass', 'behaviour-brain', 'the output of a hidden gate measured under several signals', 'the chimes of a sealed tower recorded in wind and cold', 'c02d1.chime',
    'A chime is one sound; a behavioural datum is an average over many trials and people.'),
  part('reconstructing a mechanism from behaviour', 'clockwork', 'brass', 'behaviour-brain', 'the hidden rates of a law fixed by its measured outputs', 'gears drawn from the chimes that match the tower\'s real gears', 'c02d1.clockwork',
    'Gears never change; synapses change with use, so the reconstruction must include learning.'),
]);

// ---- century-controversy -------------------------------------------------------------------------------------------------------
const HEAD = [1.9, 0.6, 0.4];
const T1 = 0.2; const T2 = -1.0; // the shelves' upper faces: each machine is set down on one
const SHELF = [[-3.6, T1 + 0.08, 0], [-2.8, T1 + 0.2, 0], [-2.0, T1 + 0.3, 0], [-3.6, T2 + 0.16, 0], [-2.8, T2 + 0.16, 0], [-2.0, T2 + 0.07, 0]];
const tried = (l, k) => win(l, 9.6 + k * 4.4, 10.8 + k * 4.4, 12.6 + k * 4.4, 13.8 + k * 4.4); // lift into the head and back
const lift = (home0, u) => home0.map((x, i) => x + (HEAD[i] - x) * u + (i === 2 ? 0.7 * Math.sin(Math.PI * u) : 0)); // carried forward, clear of the shelf
const century = set('cc', (l) => {
  const out = [floor()];
  const CT = 1.1; const glass = { material: 'glass', channel: 1, to: 1 };
  out.push({ id: 'cab-back', kind: 'slab', ...glass, pos: [-2.8, (F + 0.01 + CT) / 2, -0.48], size: [2.9, CT - F - 0.01, 0.06], g: 120 });
  [-1, 1].forEach((k) => out.push({ id: `cab-side${k < 0 ? 'L' : 'R'}`, kind: 'slab', ...glass, pos: [-2.8 + k * 1.48, (F + 0.01 + CT) / 2, -0.03], size: [0.06, CT - F - 0.01, 0.9], g: 60 }));
  out.push({ id: 'cab-shelf0', kind: 'slab', ...glass, pos: [-2.8, T1 - 0.025, -0.03], size: [2.9, 0.05, 0.84], g: 60 }, { id: 'cab-shelf1', kind: 'slab', ...glass, pos: [-2.8, T2 - 0.025, -0.03], size: [2.9, 0.05, 0.84], g: 60 });
  const pipeAt = lift(SHELF[0], tried(l, 0));
  out.push({ id: 'cc-pipe', ...(tried(l, 0) > 0.05 ? { float: 'carried to the glass head and tried inside it' } : {}), kind: 'tubes', straight: true, material: 'iron', channel: 2, pos: pipeAt, paths: [[[-0.35, 0, 0], [0, 0, 0], [0, 0.35, 0], [0.35, 0.35, 0]]], thick: 0.07, g: 120, to: 1 });
  out.push({ kind: 'bar', material: 'brass', channel: 2, a: [SHELF[1][0] - 0.25, SHELF[1][1] - 0.15, 0], b: [SHELF[1][0] + 0.25, SHELF[1][1] + 0.05, 0], thick: 0.04, g: 40, to: 1 });
  out.push({ kind: 'lens', material: 'glass', channel: 2, pos: lift(SHELF[2], tried(l, 1) * 0), radius: 0.3, thick: 0.05, g: 60, to: 1 });
  out.push({ kind: 'slab', material: 'chalk', channel: 2, pos: SHELF[3], size: [0.5, 0.32, 0.02], g: 40, to: 1 });
  out.push({ kind: 'grid', material: 'brass', channel: 1, pos: SHELF[4], xs: [-0.25, 0, 0.25], ys: [-0.15, 0, 0.15], z: 0, thick: 0.02, g: 50, to: 1 });
  out.push({ kind: 'spheres', material: 'glass', channel: 2, radius: 0.07, points: [-2.15, -2.0, -1.85].map((x) => [x, SHELF[5][1], 0]), g: 30, to: 1 });
  out.push({ id: 'cc-head-glass', kind: 'lens', material: 'glass', channel: 2, pos: HEAD, radius: 0.85, thick: 0.6, g: 160, to: 1 }, { id: 'cc-head-stand', kind: 'bar', material: 'iron', channel: 1, a: [HEAD[0], F + 0.02, HEAD[2] - 0.35], b: [HEAD[0], HEAD[1] - 0.8, HEAD[2] - 0.35], thick: 0.06, g: 20, to: 1 });
  for (let k = 0; k < 6; k += 1) out.push({ kind: 'slab', material: 'chalk', channel: 1, tint: '#d9cfba', pos: [3.9, F + 0.05 + k * 0.08, 0.3], size: [0.9, 0.06, 0.6], g: 20, to: 1 });
  out.push(column(1.3, F, PIPE[1].add * 0.25, 0.9, { mat: 'iron', from: 0, to: 1, alpha: win(l, 10, 11, 26, 27) }), column(2.5, F, PIPE[1].sh * 1.5, 0.9, { mat: 'brass', to: 1, alpha: win(l, 14.2, 15.2, 26, 27) }));
  out.push({ id: 'cc-ceiling', float: 'the ceiling of 1, a line drawn over the two columns', kind: 'bar', material: 'chalk', channel: 1, a: [1.0, F + 1.5, 0.9], b: [2.8, F + 1.5, 0.9], thick: 0.015, to: 1, alpha: win(l, 14.2, 15.2, 26, 27), g: 30 });
  out.push({ id: 'cc-golgi', float: 'Golgi\'s drawing of one continuous net, shown as a picture', kind: 'grid', material: 'iron', channel: 1, pos: [-1.6, 0.4, 0], xs: [-1, -0.6, -0.2, 0.2, 0.6, 1], ys: [-0.8, -0.4, 0, 0.4, 0.8], z: 0, thick: 0.025, from: 1, g: 200 });
  out.push({ id: 'cc-cajal', float: 'Cajal\'s drawing of separate cells, shown as a picture', kind: 'spheres', material: 'glass', channel: 2, radius: 0.12, points: Array.from({ length: 12 }, (_, i) => [1.0 + (i % 4) * 0.5 + (Math.floor(i / 4) % 2) * 0.25, 0.0 + Math.floor(i / 4) * 0.45, 0]), from: 1, g: 120 });
  out.push(...slate([0, 2.2, -0.4], ['1906 · Golgi: one net · Cajal: separate cells'], { id: 'cc-1906', h: 0.18, font: 'serif', from: 1, g: 80 }));
  return out;
}, (l, end) => [
  lab('pipe', `pipe at 8× push: ${f2(PIPE[1].add)} (8 × ${f2(PIPE[0].add)})`, [1.3, F + PIPE[1].add * 0.25 + 0.3, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 10.6, 11.2, 26, 26.6) }),
  lab('sh', `shunting cell: ${f2(PIPE[1].sh)}, under its ceiling 1`, [2.6, F + 1.85, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 14.8, 15.4, 26, 26.6) }),
  lab('data', 'data cards: unmatched', [3.9, F + 0.85, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 6, 6.6, 26, 26.6) }),
  lab('cab', 'telegraph · pump · hologram · card · circuit · beads', [-2.8, 1.4, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.2, 5.8, 26, 26.6) }),
  lab('golgi', 'Golgi\'s reticulum', [-1.6, -0.75, 0.2], { tone: 'light', size: 'xs', alpha: end(29.6) }),
  lab('cajal', 'Cajal\'s neurons', [1.85, -0.75, 0.2], { tone: 'gold', size: 'xs', alpha: end(30.4) }),
]);

// ---- behavioural-success -------------------------------------------------------------------------------------------------------
const SLOWB = 10; const B0 = 12.0; // film seconds per model second, and when the toy starts
const mt = (l) => Math.max(0, (l - B0) / SLOWB);
const STONES = [{ x: -1.6, t: 0 }, { x: 0.4, t: 0.15 }];
const stoneY = (l, s) => { const u = (l - B0) / SLOWB - s.t; return u < -0.25 ? 2.4 : u < 0 ? 2.4 - (4.2 * (u + 0.25)) / 0.25 : F - 0.2; };
const xB = (l, key) => sampleSeries(HEARD, (s) => HEARD[key][s], mt(l));
const SHORE = [[-1.6, -0.4, -1.8], [0.4, -0.4, -1.8]];
const pond = set('bs', (l) => {
  const out = [floor('#25221f'), { kind: 'water', material: 'water', channel: 2, pos: [-0.3, F + 0.1, 0.4], radius: 2.2, g: 400, ripple: mt(l) > 0 ? [mt(l) < 0.15 ? -1.6 : 0.4, 0.1, B0 + (mt(l) < 0.15 ? 0 : 0.15 * SLOWB), 0.6] : undefined }];
  STONES.forEach((s, i) => { const u = (l - B0) / SLOWB - s.t; out.push({ id: `bs-stone${i}`, float: 'a stone in flight, thrown into the pond', kind: 'spheres', material: 'stone', channel: 2, radius: 0.14, points: [[s.x, stoneY(l, s), 0.1]], g: 30, alpha: u < -0.25 ? 0 : 1 }); });
  SHORE.forEach((p, i) => {
    const lit = (i === 0 ? HEARD.heard1 : HEARD.heard2) !== null && mt(l) >= (i === 0 ? HEARD.heard1 : HEARD.heard2);
    out.push({ kind: 'bar', material: 'iron', channel: 1, a: [p[0], F, p[2]], b: [p[0], p[1] - 0.25, p[2]], thick: 0.04, g: 20 });
    out.push({ kind: 'spheres', material: 'glass', channel: 2, tint: lit ? '#ffd36b' : '#3a4048', radius: 0.24, points: [p], g: 50 });
    out.push(flame([p[0], p[1] - 0.1, p[2]], { g: 100, h: 0.25, w: 0.07 }));
    out.push(column(p[0] + 0.45, F, xB(l, i === 0 ? 'x1' : 'x2') * 2.4, p[2], { mat: 'glass', thick: 0.1, g: 30 }));
  });
  out.push({ id: 'bs-thr', float: 'the hearing threshold, a level drawn behind the columns', kind: 'bar', material: 'chalk', channel: 1, a: [-2.2, F + 1.2, -2.05], b: [1.2, F + 1.2, -2.05], thick: 0.012, g: 30 });
  out.push(...slate([2.9, 1.0, -0.6], ['dx/dt = −a x + I(t) + F c (1 − x)', 'dc/dt = −b c + G x₁ x₂ (1 − c)'], { id: 'bs-law', h: 0.15, pad: 0.3, g: 100 }));
  return out;
}, (l, end) => [
  lab('t', `model time ${f2(mt(l))} s`, [-2.6, 1.6, 0], { tone: 'dim', size: 'xs', alpha: end(12.2) }),
  lab('eel', '"eel" · item one', [-1.6, 0.25, -1.8], { tone: 'light', size: 'xs', alpha: end(9.8) }),
  lab('wag', '"wagon" · item two', [0.4, 0.25, -1.8], { tone: 'light', size: 'xs', alpha: end(9.8) }),
  lab('thr', 'threshold: heard', [1.6, F + 1.2, -1.8], { tone: 'dim', size: 'xs', alpha: end(14.6) }),
  lab('h1', `heard at ${f2(HEARD.heard1)} s`, [-1.6, 0.6, -1.8], { tone: 'gold', size: 'sm', alpha: mt(l) >= HEARD.heard1 ? end(B0 + HEARD.heard1 * SLOWB) : 0 }),
  lab('late', `item two at 0.80 s: ${LATE.heard1 === null ? 'never heard' : 'heard'}`, [0.4, 0.62, -1.8], { tone: 'ember', size: 'xs', alpha: end(23.6) }),
]);

// ---- behaviour-brain ---------------------------------------------------------------------------------------------------------------
const TOWER = [-2.4, 0.1, 0]; const BOARD_Z = 0.0;
const GEAR = [{ p: [-2.8, 0.6, -0.2], r: 0.45, n: 'cell body' }, { p: [-2.0, 0.1, -0.2], r: 0.35, n: 'axon' }, { p: [-2.6, -0.6, -0.2], r: 0.4, n: 'synaptic knob' }, { p: [-1.9, -1.2, -0.2], r: 0.3, n: 'transmitter' }];
const DRAW = (g) => [g.p[0] + 4.4, g.p[1] - 0.2, g.p[2] + 0.4];
const TTOP = TOWER[1] - 0.2 + 1.8; const BPIV = TTOP + 1.05; // the tower's top face and the belfry beam
const brain = set('bb', (l) => {
  const out = [floor()];
  out.push({ id: 'bb-tower-back', kind: 'slab', material: 'stone', channel: 1, tint: '#4a443d', pos: [TOWER[0], TOWER[1] - 0.2, -0.6], size: [1.9, 3.6, 0.2], g: 160 });
  out.push({ id: 'bb-door', kind: 'slab', material: 'stone', channel: 1, tint: '#5b544b', pos: [TOWER[0] - 2.1 * win(l, 24, 26.4), TOWER[1] - 0.2 + 0.005, 0.3], size: [1.9, 3.6, 0.12], g: 160 }); // slides aside to show the works
  { const a = 0.25 * Math.sin(2.2 * l) * Math.exp(-0.05 * Math.max(0, l - 9)); const c = [TOWER[0] + 0.5 * Math.sin(a), BPIV - 0.5 * Math.cos(a), -0.6];
    out.push({ ...bell(c, a, { radius: 0.3 }), id: 'bb-bell-cup' }, { id: 'bb-bell-rod', kind: 'bar', material: 'iron', channel: 1, a: [TOWER[0], BPIV - 0.07, -0.6], b: [c[0], c[1] + 0.02, -0.6], thick: 0.02, g: 10 });
    out.push({ id: 'bb-belfry-beam', kind: 'bar', material: 'iron', channel: 1, a: [TOWER[0] - 0.7, BPIV, -0.6], b: [TOWER[0] + 0.7, BPIV, -0.6], thick: 0.05, g: 20 });
    [-0.7, 0.7].forEach((dx, k) => out.push({ id: `bb-belfry-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [TOWER[0] + dx, TTOP, -0.6], b: [TOWER[0] + dx, BPIV + 0.04, -0.6], thick: 0.05, g: 16 })); }
  GEAR.forEach((g, i) => {
    out.push({ id: `bb-gear${i}-wheel`, kind: 'gear', material: 'brass', channel: 2, pos: g.p, radius: g.r, teeth: i === 2 && l > 32 ? 7 + Math.floor((l - 32) * 1.5) : Math.round(g.r * 20), angle: (i % 2 ? -1 : 1) * 0.5 * l, g: 80 },
      { id: `bb-tower-axle${i}`, kind: 'bar', material: 'iron', channel: 1, a: [g.p[0], g.p[1], -0.6], b: [g.p[0], g.p[1], g.p[2] + 0.14], thick: 0.05, g: 8 });
    const d = DRAW(g); const a = win(l, 10 + i * 0.8, 11 + i * 0.8);
    out.push({ id: `bb-drawn${i}-wheel`, kind: 'gear', material: 'brass', channel: 2, pos: d, radius: g.r, teeth: Math.round(g.r * 20), angle: (i % 2 ? -1 : 1) * 0.5 * l, g: 70, alpha: a },
      { id: `bb-drawn${i}-pin`, kind: 'bar', material: 'iron', channel: 1, a: [d[0], d[1], BOARD_Z + 0.04], b: [d[0], d[1], d[2] + 0.14], thick: 0.04, g: 8, alpha: a });
  });
  out.push({ id: 'bb-board-slate', kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2e', pos: [2.25, -0.55, BOARD_Z], size: [2.3, 2.7, 0.08], g: 90 }, ...easel('bb-board-ez', { x: [1.1, 3.4], y: [-1.9, 0.8], z: BOARD_Z, d: 0.08, floorY: F + 0.01 }));
  out.push(...slate([2.3, 1.95, -0.4], [`S = ${CHIMES[0].S}: T = ${f2(CHIMES[0].T)}   S = ${CHIMES[1].S}: T = ${f2(CHIMES[1].T)}`, `1/T = 1/(B·S) + 1/(A·B)  →  A = ${f2(GUESS.A)}, B = ${f2(GUESS.B)}`], { id: 'bb-law', h: 0.15, pad: 0.3, alpha: win(l, 13.8, 14.6), alphas: [win(l, 13.8, 14.6), win(l, 18.8, 20)] }));
  return out;
}, (l, end) => [
  lab('tower', 'sealed: only its chimes are heard', [TOWER[0], 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 23, 23.6) }),
  lab('desk', 'gears drawn from the chimes', [2.25, 1.05, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 11, 11.6, 23, 23.6) }),
  ...GEAR.map((g, i) => lab(`n${i}`, g.n, [g.p[0] + g.r + 0.15, g.p[1], 0.4], { tone: 'gold', size: 'xs', alpha: end(26.6 + i * 0.4) })),
  lab('regrow', 'this gear regrows its teeth', [-2.6, -1.25, 0.4], { tone: 'ember', size: 'xs', alpha: end(32.6) }),
]);

const SETS = { 'century-controversy': century, 'behavioural-success': pond, 'behaviour-brain': brain };
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
