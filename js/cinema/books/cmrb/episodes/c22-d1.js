/**
 * Film c22, deep dive 1: "Values, the dark side and belief" (plan: coverage/s6.json c22d1, clusters ch17.D, E, F). It branches
 * from the scene "library-tailor".
 *   values-relative     a seesaw whose pivot leans sunward: rebounds, avoidance, extinction asymmetry (ch17.D.1-D.3)
 *   dark-side           two rooms each both dark and light; a runway to a lantern-lit hut (ch17.E.1-E.3)
 *   adaptive-resonance  wide nets first, finer nets after a costly miss (ch17.F.1-F.3)
 * Every number is computed by js/core/cmrb (cogem, dipole, art, c22-code); the shuttle box and the nets are our toys.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { txt as txtOf } from './c18-kit.js';
import { set, lab, win, floor, FLOOR_Y, FT, board, plaqueOn, lantern, bars, cam, shots, clamp, clamp01, cloud, grey, phonedPlay } from './c22-kit.js';
import * as V from './c22-values.js';
import { PROOFS as ALL } from './c22-rigor.js';

const { f3, f2 } = V;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
export const PHONE = {
  'values-relative': { W: [[-0.1, 0.3, 0], 9.6], plan: ['W', 'W', 'W', 'W', 'W', 'W', 'W'] },
  'dark-side': { W: [[0, -0.8, 0], 9.6], plan: ['W', 'W', 'W', 'W', 'W', 'W', 'W'] },
  'adaptive-resonance': { W: [[0.1, 0.3, 0], 9.8], plan: ['W', 'W', 'W', 'W', 'W', 'W'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c22d1',
  title: 'Values, the dark side and belief',
  scenes: [
    {
      id: 'values-relative', dur: 30, title: 'A seesaw that leans to the sun',
      beats: [
        { at: 0.4, say: 'Shock stops a hungry animal eating: fear suppresses consummatory acts.' },
        { at: 4.6, say: 'Shock off: relief rebounds, and escape, then avoidance, is learned from it.' },
        { at: 8.8, say: 'Avoidance runs nonchalant and lasting (Solomon, Kamin and Wynne, 1953).' },
        { at: 13.0, say: `Unreinforced, an excitor's fear falls to ${f3(V.EXT[20].fear)}; an inhibitor's relief stays ${f3(V.INH[20].relief)}.` },
        { at: 17.2, say: 'So the pivot leans sunward: values are not purely relative.' },
        { at: 21.4, say: 'Appetites draw us near; a smile lights the same value category: empathy.' },
        { at: 25.6, say: 'Rewards can lower interest (Lepper, Greene and Nisbett, 1973).' },
      ],
      camera: [cam(0, [0, 0.6, 10.4], [0, 0.1, 0], 10.5), cam(15, [0.4, 0.7, 10.0], [0.2, 0.1, 0], 10.5), cam(30, [0, 0.7, 10.6], [0, 0.1, 0], 10.5)],
      shots: shots(7),
      model: { text: 'extinction: our toy (I = 0.5, A = 0.1, ρ = 12, η = 0.5, β = 0.3)', up: 0.86 },
    },
    {
      id: 'dark-side', dur: 30, title: 'Two rooms, each dark and light',
      beats: [
        { at: 0.4, say: 'A two-way shuttle box: each room is shocked, then each is the refuge.' },
        { at: 4.6, say: `Each room learns fear and relief: nets ${f3(V.TWO.net[10][0])} and ${f3(V.TWO.net[10][1])} after ten trials.` },
        { at: 8.8, say: `In a one-way box the nets part: ${f3(V.ONE.net[10][0])} and ${f3(V.ONE.net[10][1])}.` },
        { at: 13.0, say: 'Opponent cancellation leaves no reason to cross: the animal accepts the shock.' },
        { at: 17.2, say: 'Self-punitive rats run on through a shocked runway (Brown, Martin, Morrow, 1964).' },
        { at: 21.4, say: `The hut never disconfirmed calm: relief grows with shock, ${f3(V.REBOUND[1])} to ${f3(V.REBOUND[3])}.` },
        { at: 25.6, say: 'Fetishes and rushes: attention failures, or partial reward summing with rebounds.' },
      ],
      camera: [cam(1.6, [0, 3.6, 9.4], [0, -0.8, 0], 10.5), cam(15, [0.3, 3.2, 9.6], [0.2, -0.7, 0], 10.5), cam(30, [0, 3.4, 9.8], [0, -0.7, 0], 10.5)],
      shots: shots(7),
      model: { text: `${V.SHUTTLE_MODEL}; runway: dipole rebound, I = 1, J = 1, 2, 4`, up: 0.86 },
    },
    {
      id: 'adaptive-resonance', dur: 26, title: 'A wide net before finer nets',
      beats: [
        { at: 0.4, say: 'Resonance is the common coin of conscious experience, beliefs included.' },
        { at: 4.6, say: `Learners cast the widest nets they can: ${V.NETS_LOW.categories.length} for eight letters at vigilance 0.3.` },
        { at: 8.8, say: `A costly miss, E taken for F: vigilance tracks to ${f3(V.TRACK.steps[0].rhoAfter)}, a finer net.` },
        { at: 13.0, say: `Higher vigilance, finer nets: ${V.NETS_MID.categories.length} at 0.6, ${V.NETS_HIGH.categories.length} at 0.9.` },
        { at: 17.2, say: 'Children overgeneralise; beliefs that are rarely disconfirmed persist.' },
        { at: 21.4, say: 'Rituals and relief add feeling; the author does not judge religious truth.' },
      ],
      camera: [cam(1.6, [0, 0.8, 10.6], [0, 0.2, 0], 11), cam(26, [0.3, 0.9, 10.8], [0.1, 0.2, 0], 11)],
      shots: shots(6),
      model: { text: V.NET_MODEL, up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 17 (in our words); on Wikipedia, learned helplessness and avoidance conditioning (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Learned_helplessness',
  note: 'Our own words and drawings. The experiments are the book\'s citations; the shuttle box, the runway and the nets are our toys (c22-code.js shuttle, dipole.js steady, cogem.js extinction, art.js), labelled so. The film models mechanisms; it judges no person and no belief.',
});

export const ANCHORS = G('Seesaws, rooms and nets', A('seesaw', 'a beam that settles toward its heavier side'), A('chalk', 'marks that build up and cancel to grey'), A('net', 'a mesh that catches whatever is coarse enough'), A('lantern', 'a hut lamp that glows warmer after each danger passed'));

export const CAST = Object.freeze([
  part('the broken symmetry of values', 'seesaw', 'iron', 'values-relative',
    'fear extinguishes when its forecast fails; relief (a conditioned inhibitor) is never disconfirmed and stays', 'a seesaw whose pivot sits a little toward the sunny side',
    'c22d1.values-relative', 'Chip: the image shows a bias in mechanisms; it is not a proof about morals.'),
  part('opponent cancellation in a two-way box', 'chalk', 'chalk', 'dark-side',
    'each half gains fear and relief traces of equal size, so their opponent difference, the motivation to cross, shrinks', 'dark and light chalk marks that build up in both rooms until both read grey',
    'c22d1.dark-side', 'Chip: this models mechanisms; it does not judge people.'),
  part('relief enlarged by danger', 'lantern', 'brass', 'dark-side',
    'the relief rebound at the goal grows with the shock on the way', 'a hut lantern that glows warmer the harsher the runway',
    'c22d1.runway', 'Chip: a lamp is lit by someone; the rebound follows from transmitter used up in the fear channel.'),
  part('the most general categories first', 'net', 'thread', 'adaptive-resonance',
    'low vigilance makes few broad categories, refined by match tracking only after a disconfirmation', 'a wide net cast before finer nets exist',
    'c22d1.adaptive-resonance', 'Chip: this describes how categories persist, not whether any belief is true.'),
]);
export const PROOFS = ALL;

// ---- values-relative ----------------------------------------------------------------------------------------------------
const PIV = 0.5; const LEN = 3.0;
const tiltOf = (l) => (l < 4.6 ? 0.28 * win(l, 0.6, 2.0) : 0.28 - 0.5 * win(l, 4.8, 7.0)) + (l > 21.4 ? 0.04 * Math.sin(2 * l) : 0);
const values = set('vr', (l) => {
  const t = tiltOf(l); const e = [Math.cos(t), Math.sin(t)];
  const left = [PIV - LEN * e[0], -0.2 - LEN * e[1], 0]; const right = [PIV + LEN * e[0], -0.2 + LEN * e[1], 0];
  const k = clamp(Math.floor((l - 13.2) / 0.2), 0, 20);
  return [
    floor('vr-floor', { size: [12, 0.06, 4], tint: '#4a4236' }),
    { id: 'vr-pin-post', kind: 'slab', material: 'iron', channel: 1, pos: [PIV, (FT - 0.29) / 2, 0], size: [0.4, -0.29 - FT, 0.4], g: 60 },
    { id: 'vr-beam-bar', kind: 'bar', material: 'iron', channel: 2, a: left, b: right, thick: 0.09, g: 90 },
    { id: 'vr-stone-ball', kind: 'spheres', material: 'stone', channel: 3, radius: 0.32, points: [[left[0] + 0.3, left[1] + 0.35, 0]], g: 40, alpha: 1 - win(l, 4.6, 5.4) },
    ...(l > 21.4 ? [{ id: 'vr-riders-balls', kind: 'spheres', material: 'gold', channel: 3, radius: 0.2, points: [[right[0] - 0.4, right[1] + 0.25, 0], [right[0] - 1.0, right[1] + 0.22 - 0.6 * e[1], 0]], g: 30, from: 5 }] : []),
    { id: 'vr-sun', ...cloud('light', [3.6, 2.2, -0.8], [2.4, 1.2, 0.6], { g: 260 }) },
    { id: 'vr-shade', ...cloud('shadow', [-3.4, 1.4, -0.6], [2.6, 2.2, 0.6], { g: 260 }) },
    ...plaqueOn('vr-pf', [-3.2, 2.5, -0.3], 'fear', { h: 0.24 }), ...plaqueOn('vr-pr', [3.4, 2.9, -0.3], 'relief', { h: 0.24 }),
    ...bars('vr-ef', Array.from({ length: 11 }, (_, i) => -4.6 + 0.2 * i), Array.from({ length: 11 }, (_, i) => (2 * i <= k ? V.EXT[2 * i].fear : 0)), { h: 1.0, w: 0.14, z: 1.1, material: 'gold', from: 3 }),
    ...bars('vr-ir', Array.from({ length: 11 }, (_, i) => 2.4 + 0.2 * i), Array.from({ length: 11 }, (_, i) => (2 * i <= k ? V.INH[2 * i].relief : 0)), { h: 1.0, w: 0.14, z: 1.1, material: 'glass', from: 3 }),
    ...board('vr-sl', [0.5, 1.9, -0.5], [`trial ${k}: excitor fear ${f3(V.EXT[k].fear)}`, `inhibitor relief ${f3(V.INH[k].relief)}`], { h: 0.23, from: 3 }),
  ];
}, (l, end) => [
  lab('lh', 'when escape always fails: learned helplessness', [-2.6, 0.9, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('xf', 'excitor: fear (gold)', [-3.6, -0.55, 1.2], { tone: 'light', size: 'xs', alpha: end(13.4) }),
  lab('ir', 'inhibitor: relief (glass)', [3.4, -0.55, 1.2], { tone: 'light', size: 'xs', alpha: end(13.6) }),
  lab('ad', 'advertising rides conditioned reinforcers', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  lab('me', 'relaxation answers fear; the author calls his own work relief-driven (testimony, not model)', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'a bias in mechanisms, not a proof about morals', [0.5, -1.4, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
]);

// ---- dark-side ----------------------------------------------------------------------------------------------------------
const trialAt = (l) => clamp(Math.floor((l - 0.8) / 0.75), 0, 10);
const room = (id, x, z, net, o = {}) => ({ id: `${id}-mat`, kind: 'slab', material: 'chalk', channel: 1, tint: grey(0.5 - 0.5 * net), pos: [x, FLOOR_Y + 0.05, z], size: [1.8, 0.1, 1.6], g: 90, ...o });
const darkSide = set('ds', (l) => {
  const n = trialAt(l); const two = V.TWO.net[n]; const one = V.ONE.net[n];
  const occ = n < 10 ? (n % 2 ? 1.0 : -1.0) : 0;
  const Jk = l < 21.4 ? 0 : clamp(1 + Math.floor((l - 21.6) / 1.2), 1, 3);
  return [
    floor('ds-floor'),
    room('ds-t0', -3.4, -0.9, two[0]), room('ds-t1', -1.4, -0.9, two[1]),
    room('ds-o0', 1.4, -0.9, one[0], { from: 2 }), room('ds-o1', 3.4, -0.9, one[1], { from: 2 }),
    { id: 'ds-w0-wall', kind: 'bar', material: 'stone', channel: 2, a: [-2.4, FLOOR_Y + 0.1, -1.7], b: [-2.4, FLOOR_Y + 0.1, -0.1], thick: 0.08, g: 30 },
    { id: 'ds-w1-wall', kind: 'bar', material: 'stone', channel: 2, a: [2.4, FLOOR_Y + 0.1, -1.7], b: [2.4, FLOOR_Y + 0.1, -0.1], thick: 0.08, g: 30, from: 2 },
    { id: 'ds-rat-body', kind: 'spheres', material: 'stone', channel: 3, radius: 0.2, points: [[-2.4 + occ, FLOOR_Y + 0.3, -0.9]], g: 20 },
    ...board('ds-sl', [-2.4, -0.2, -1.9], [`two-way, trial ${n}`, `nets ${f3(two[0])}  ${f3(two[1])}`], { h: 0.26 }),
    ...board('ds-s2', [2.4, -0.2, -1.9], ['one-way', `nets ${f3(one[0])}  ${f3(one[1])}`], { h: 0.26, from: 2 }),
    // the runway and its hut (from shot 4)
    { id: 'ds-run-way', kind: 'band', material: 'chalk', channel: 2, path: [[-4.0, FLOOR_Y + 0.08, 1.2], [0, FLOOR_Y + 0.08, 1.4], [3.0, FLOOR_Y + 0.08, 1.2]], width: 0.5, g: 90, from: 4 },
    { id: 'ds-hut-walls', kind: 'slab', material: 'stone', channel: 1, tint: '#6b5b49', pos: [3.9, FLOOR_Y + 0.5, 1.2], size: [1.0, 1.0, 1.0], g: 60, from: 4 },
    ...lantern('ds-lt', [3.9, FLOOR_Y + 1.02, 1.2], { fl: Jk ? V.REBOUND[Jk] * 3 : 0.3, s: 0.8, from: 4 }),
    ...(Jk ? [{ id: 'ds-shock', ...cloud('ember', [-1.4, FLOOR_Y + 0.4, 1.3], [3.0, 0.5, 0.4], { g: 60 + 50 * Jk, from: 5 }) }] : []),
    // the runway's board stands high enough that its ledge clears the two room boards' first lines behind it
    ...board('ds-s3', [0, 1.8, 0.5], [`runway shock J = ${[0, 1, 2, 4][Jk]}: relief at the hut ${f3(V.REBOUND[Jk])}`], { h: 0.23, from: 5 }),
  ];
}, (l, end) => [
  lab('ms', 'Maier and Seligman 1976: escape fails, the shock is accepted', [-2.4, 1.2, -1.6], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('tk', 'the Turkey-Lover Fiasco: attention misdirected; hypofrontality', [0, 2.85, 0], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'mechanisms, not a judgement of people', [0, 3.25, 0], { tone: 'dim', size: 'xs', alpha: end(26.4) }),
]);

// ---- adaptive-resonance -------------------------------------------------------------------------------------------------
const catsAt = (l) => (l < 8.8 ? V.NETS_LOW : l < 13.0 ? V.NETS_MID : V.NETS_HIGH);
const netMesh = (id, x0, x1, y0, y1, o) => ({ id, kind: 'tubes', material: 'thread', channel: 2, paths: [
  ...[0, 1, 2, 3].map((k) => [[x0, y0 + ((y1 - y0) * k) / 3, 0.2], [x1, y0 + ((y1 - y0) * k) / 3, 0.2]]),
  ...((m) => Array.from({ length: m + 1 }, (_, k) => { const x = x0 + ((x1 - x0) * k) / m; return [[x, y0, 0.2], [x, y1, 0.2]]; }))(Math.max(2, Math.round((x1 - x0) / 0.35))),
], thick: 0.015, g: 120, ...o });
const nets = set('ar', (l) => {
  const cats = catsAt(l).categories; const out = [floor('ar-floor'), { id: 'ar-sea', kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.06, -1.0], radius: 3.6, g: 200 }];
  out.push({ id: 'ar-rope-line', kind: 'tubes', material: 'thread', channel: 1, paths: [[[-4.6, 1.22, 0.16], [4.8, 1.22, 0.16]]], straight: true, thick: 0.02, g: 40 });
  let x = -4.6;
  cats.forEach((c, j) => {
    const w = 0.55 * c.members.length + 0.3;
    out.push(netMesh(`ar-n${j}-mesh`, x, x + w, 0.0, 1.2));
    c.members.forEach((m, i) => out.push(...letter(`ar-m${m}`, [x + 0.45 + 0.55 * i, 0.6, 0.27], m)));
    x += w + 0.25;
  });
  [-4.6, 4.8].forEach((px, i) => out.push({ id: `ar-pole${i}-post`, kind: 'bar', material: 'iron', channel: 1, a: [px, FLOOR_Y + 0.05, 0.1], b: [px, 1.5, 0.1], thick: 0.05, g: 20 }));
  out.push(...board('ar-sl', [0, 2.3, -0.4], [`vigilance ${l < 8.8 ? '0.30' : l < 13.0 ? '0.60' : '0.90'}: ${cats.length} nets`], { h: 0.24 }));
  out.push(...board('ar-tr', [0, -1.0, 0.8], [`E in F's net: match ${f3(V.TRACK.steps[0].match)} → vigilance ${f3(V.TRACK.steps[0].rhoAfter)}`], { h: 0.24, from: 2, to: 4 }));
  return out;
}, (l, end) => [
  lab('self', 'unification and a coherent self through adaptive resonance', [0, 2.9, 0], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('act', 'consciousness binds us to act on the world', [0, 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('brk', 'how categories persist, not whether any belief is true', [0, 2.9, 0], { tone: 'dim', size: 'xs', alpha: end(17.4) }),
]);

/** A letter on a small stone tag hung on the net's thread, its back touching the mesh. */
function letter(id, [x, y, z], m) {
  return [
    { id: `${id}-pq`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos: [x, y, z], size: [0.4, 0.44, 0.1], g: 40, k: 0.45 },
    { id: `${id}-tx`, ...txtOf(m, [x, y - 0.24 * 0.36, z + 0.18], { h: 0.24, ink: 'gold' }) },
  ];
}

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'values-relative': values, 'dark-side': darkSide, 'adaptive-resonance': nets }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { f2 };
