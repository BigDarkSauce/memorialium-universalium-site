/**
 * Film c13, deep dive 2: "Pursuit, saccades and heading's aperture problem" (plan: coverage/s4.json c13d2, clusters ch09.I,
 * J, L). It branches from the scene "vanes".
 *   smooth-pursuit      a lantern-bearer after a firefly: the leaky slip loop never closes its slip (H.pursuit)
 *   predictive-pursuit  a rower watching the bank: target slip plus background slip is the target's speed (H.predictiveDrive)
 *   headings-aperture   iron filings under a brass stencil: transient gates (H.transientGate) and ART matching (H.artTemplate)
 * Every number is computed and rounded half up; the accuracies of Figure 9.26 are the book's, named as such.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c13-values.js';
import * as H from '../../../../core/cmrb/heading.js';
import { and as bitAnd } from '../../../../core/cmrb/art.js';
import { A, G } from '../palettes/kit.js';
import { floor, slate, FY, set, lab, win, at as cam, every, clamp, clamp01, mix, hash, ease, txt, ownSet, rod, phonedAt, FT, spans } from './c13-kit.js';
import { board } from '../../../../core/cinema/props.js';

const { f2, f3 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const list = (v) => `(${v.map((x) => String(x)).join(',')})`;

export const ANCHORS = G('Rivers and stencils', A('river', 'a current that carries a drifting light past a moving bank'), A('iron filings', 'loose needles that line up along a field laid over them'), A('stencil', 'a cut pattern that lets through only what fits it'));

export const PLAY = Object.freeze({
  id: 'c13d2',
  title: 'Pursuit, saccades and heading\'s aperture problem',
  scenes: [
    {
      id: 'smooth-pursuit', dur: 33, title: 'A lantern-bearer after a firefly',
      beats: [
        { at: 0.4, say: 'Acuity peaks in the fovea, so the eyes keep it on moving things.' },
        { at: 4.6, say: 'Smooth pursuit matches speed; saccades jump; neither can be studied alone.' },
        { at: 9.0, say: 'Pursuit falls behind; catch-up saccades are sized from how it kept up.' },
        { at: 13.4, say: 'Saccadic, pursuit and shared areas: the book shows the circuit and declines it.' },
        { at: 17.8, say: `With a leak of ${V.PL}/s: e* = gT/(g + l) = ${f2(V.LEAKY.e)}°/s.` },
        { at: 22.2, say: `The slip never closes: s* = lT/(g + l) = ${f2(V.LEAKY.slip)}°/s.` },
        { at: 26.0, say: 'Other signals: target position, acceleration, velocity memory, an efference copy.' },
        { at: 29.6, say: 'The bearer has gears for a face: circuits, not intentions.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.2, 10.0], [0.0, 0.3, 0], 9.8), cam(33, [0.5, 1.4, 9.6], [0.2, 0.3, 0], 9.8)], [[0, [-2.0, 0.1, 0.3], 4.6], [18.0, [2.5, 2.0, -0.6], 4.6], [22.2, [2.45, -0.3, 0], 4.8], [29.6, [-2.8, -0.4, 0.3], 4.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.2, stagger: 0.3 }, { at: 29.8, dur: 1.0, stagger: 0.2 }],
      model: { text: `our loop: g = ${V.PG}/s, T = ${V.PT}°/s, leak ${V.PL}/s`, up: 0.86 },
    },
    {
      id: 'predictive-pursuit', dur: 33, title: 'A rower watching the bank',
      beats: [
        { at: 0.4, say: 'Pursuing across a still scene, the background sweeps the retina the other way.' },
        { at: 4.6, say: 'That sweep would trigger OKN, pulling the eye back: it must be suppressed.' },
        { at: 9.0, say: 'Yet the same sweep measures how fast the eye is turning.' },
        { at: 13.4, say: `Eye 0, 5, 10°/s: target slip ${V.PREDICT.map((p) => p.targetSlip).join(', ')}; background slip ${V.PREDICT.map((p) => p.backgroundSlip).join(', ')}.` },
        { at: 17.8, say: `Their sum is ${V.PREDICT.map((p) => p.drive).join(', ')}: the target's speed, at every moment.` },
        { at: 22.2, say: 'MT− feeds MSTv, MT+ feeds MSTd; MSTd excites opposite-direction MSTv.' },
        { at: 26.4, say: `Copy gain 0.9: the target seems ${f2(V.EXTRA.perceivedTarget)}°/s; a still ground drifts ${f2(V.EXTRA.backgroundDrift)}°/s.` },
        { at: 29.8, say: 'Only the eye turns; the rower travels. There the picture stops.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.4, 9.6], [0.0, -0.3, 0], 10), cam(33, [0.6, 2.0, 9.8], [0.3, -0.3, 0], 10)], [[0, [-1.8, -1.2, 0.5], 4.6], [9.0, [0.6, 1.95, -0.8], 5.0], [13.4, [2.7, 0.3, 0.2], 3.8], [15.4, [0.6, 1.95, -0.8], 5.0], [17.8, [2.7, 0.3, 0.2], 3.8], [19.6, [0.6, 1.95, -0.8], 5.0], [22.2, [-1.4, -1.0, 0.5], 5.0], [26.6, [0.6, 1.95, -0.8], 5.0], [29.8, [-1.8, -1.2, 0.5], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }, { at: 26.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our arithmetic: target 10°/s; our copy gain 0.9', right: 0.1, up: 0.92 },
    },
    {
      id: 'headings-aperture', dur: 33, title: 'Filings under a stencil',
      beats: [
        { at: 0.4, say: 'Driving video: local motion along street edges suffers the aperture problem.' },
        { at: 4.6, say: 'Transient cells use habituative gates: dz/dt = ε(1 − z) − λIz.' },
        { at: 9.0, say: `Output ${V.TRANSIENT.map(f3).join(', ')} at t = 0, 0.5, 1, 2, 5.` },
        { at: 13.4, say: `It settles at ${f3(V.TRANSIENT_STEADY)}; doubling the input gives only ${f3(V.TRANSIENT_DOUBLE)}.` },
        { at: 17.8, say: 'MSTd cells compete; the winner lowers its learned template onto MT+.' },
        { at: 22.2, say: `Matching x = [b(1 + t) − max t]+: matched ${list(V.ART_MATCH)}, template alone ${list(V.ART_ALONE)}.` },
        { at: 26.4, say: `Without the off-surround: ${list(V.ART_EXCITE)}; noise survives and is learned.` },
        { at: 29.8, say: 'Errors near 1.5° (dots, Yosemite), 3° (video): within the human 1 to 3°.' },
      ],
      camera: phonedAt([cam(0, [0.4, 2.2, 9.7], [0.2, -0.3, 0], 10), cam(6, [0.0, 3.2, 9.0], [0.0, -0.4, 0], 10), cam(33, [0.5, 2.8, 9.4], [0.2, -0.4, 0], 10)], [[0, [-1.2, -1.6, 0.4], 5.0], [4.6, [1.6, 2.2, -1.4], 4.8], [9.0, [3.6, 0.0, 0], 4.2], [15.4, [1.6, 2.3, -1.2], 4.4], [17.8, [-1.2, -1.0, 0.4], 5.0], [22.2, [1.6, 2.1, -1.2], 4.4], [24.0, [3.3, -1.3, -0.7], 3.8], [29.8, [-1.2, -1.4, 0.4], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.4, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our rates ε = 0.1, λ = 1; our four-cell template', right: 0.1, up: 0.6 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 9; on Wikipedia, Smooth pursuit (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Smooth_pursuit',
  note: 'Our own words and drawings. The pursuit loop is a standard textbook form, the gate law and the ART Matching Rule the book\'s in our simplified form; the accuracies of Figure 9.26 are the book\'s. Every other number is computed by js/core/cmrb/heading.js.',
});

// =============================================== smooth pursuit ============================================================
const BEARER = [-3.2, -0.9, 0.3]; const GO = [0.6, -1.3, 0]; const GW = 3.4; const GH = 2.0;
const gx = (t) => GO[0] + (t / 1.0) * GW; const gy = (v) => GO[1] + (v / 10) * GH;
const spSet = ownSet('sp', (l) => {
  const fa = 0.5 + 0.35 * Math.sin(l * 0.5) + (l > 9 && l < 9.6 ? 0.25 : 0); const lag = l < 9 ? 0 : 0.06;
  const fly = [BEARER[0] + 3.0 * Math.cos(fa), BEARER[1] + 3.0 * Math.sin(fa), BEARER[2]];
  const beam = [BEARER[0] + 2.8 * Math.cos(fa - lag), BEARER[1] + 2.8 * Math.sin(fa - lag), BEARER[2]];
  const show = clamp01((l - 18.0) / 3.0);
  const pts = Array.from({ length: 31 }, (_, i) => { const t = (i / 30) * Math.max(0.02, show); return [gx(t), gy(H.pursuit(t, { g: V.PG, T: V.PT, l: V.PL }).e), GO[2] + 0.05]; });
  return [
    floor('sp-floor', { size: [12, 0.06, 5] }),
    { id: 'sp-lamp-arm', kind: 'bar', material: 'brass', channel: 1, a: [BEARER[0], FY, BEARER[2]], b: [BEARER[0], BEARER[1] - 0.23, BEARER[2]], thick: 0.05, g: 30 },
    { id: 'sp-lamp-glass', kind: 'lens', material: 'glass', channel: 2, pos: BEARER, radius: 0.25, thick: 0.22, g: 60 },
    { id: 'sp-beam', kind: 'bar', material: 'glass', channel: 3, a: BEARER, b: beam, thick: 0.05, g: 60 },
    { id: 'sp-fly', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.07, points: [fly], g: 16, float: 'a firefly in flight' },
    { id: 'sp-embers', kind: 'cloud', material: 'ember', body: false, g: 280, k: 1.2, points: (j) => { const a = 0.15 + 0.75 * hash(j, 11); return [BEARER[0] + 3.0 * Math.cos(a), BEARER[1] + 3.0 * Math.sin(a) + (hash(j, 13) - 0.5) * 0.12, BEARER[2]]; } },
    { id: 'sp-gears', kind: 'gear', material: 'brass', channel: 2, pos: [BEARER[0] - 0.4, BEARER[1] + 0.7, BEARER[2]], radius: 0.28, teeth: 10, angle: l * 0.8, thick: 0.1, g: 60, from: 3 },
    { id: 'sp-gear-post', kind: 'bar', material: 'brass', channel: 2, a: [BEARER[0] - 0.4, FY, BEARER[2] - 0.075], b: [BEARER[0] - 0.4, BEARER[1] + 0.7, BEARER[2] - 0.075], thick: 0.05, g: 30, from: 3 }, // the gear turns on this post
    ...board('sp-graph', { pos: [GO[0] + GW / 2 + 0.1, GO[1] + GH / 2 + 0.15, -0.09], size: [GW + 0.7, GH + 0.7], floorY: FT, from: 2 }).pieces,
    { id: 'sp-axes', kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.014, g: 60, from: 2, paths: [[[GO[0], gy(10) + 0.3, 0], [GO[0], GO[1], 0], [GO[0] + GW + 0.2, GO[1], 0]], [[GO[0], gy(10), 0], [GO[0] + GW, gy(10), 0]], [[GO[0], gy(V.LEAKY.e), 0], [GO[0] + GW, gy(V.LEAKY.e), 0]]] },
    { id: 'sp-curve', kind: 'tubes', material: 'iron', channel: 2, paths: [pts], thick: 0.025, g: 80, from: 2 },
    ...slate('sp-slate', [2.5, 2.0, -0.6], [
      { text: 'de/dt = g s − l e,   s = T − e' },
      { text: '0 = g (T − e*) − l e*', from: 2 },
      { text: `e* = gT/(g + l) = ${f2(V.LEAKY.e)},  s* = ${f2(V.LEAKY.slip)}`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('T', 'target 10°/s', [gx(1) + 0.2, gy(10) + 0.2, 0.2], { tone: 'light', size: 'xs', alpha: spans(l, [18.0, 29.6]) }),
  lab('s', `slip ${f2(V.LEAKY.slip)}°/s stays`, [gx(1) + 0.2, gy(V.LEAKY.e) - 0.3, 0.2], { tone: 'ember', size: 'xs', alpha: spans(l, [22.2, 29.6]) }),
  lab('spem', 'accurate beyond 30°/s (Lisberger and colleagues)', [BEARER[0] + 1.2, FY - 0.25, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
  lab('circ', 'LIP, FEF, colliculus · FPA, MT, MST · shared: cerebellum, NRTP', [BEARER[0] + 1.2, FY - 0.25, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 13.6, 14.2, 17.4, 17.8) }),
  lab('brk', 'no one aims: gains and signals only', [BEARER[0] + 1.2, FY - 0.25, 1.0], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
]);

// =============================================== predictive pursuit ========================================================
const DIAL = [2.6, 0.6, 0.2]; const eyeAt = (l) => 10 * clamp01((l - 13.6) / 6.0);
const needle = (id, c, v, len, mat, o = {}) => ({ id, kind: 'bar', material: mat, channel: 2, a: c, b: [c[0] + len * Math.cos(Math.PI - (v / 10) * Math.PI), c[1] + len * Math.sin(Math.PI - (v / 10) * Math.PI), c[2] + 0.04], thick: 0.025, g: 24, ...o });
const ppSet = ownSet('pp', (l) => {
  const eye = eyeAt(l); const d = H.predictiveDrive({ target: V.PT, eye }); const boat = -3.2 + 0.25 * eye; const lamp = -1.0 + 0.0 * l;
  return [
    floor('pp-floor', { size: [12, 0.06, 5] }),
    { id: 'pp-bed', kind: 'slab', material: 'glass', channel: 1, tint: '#1f4e6a', pos: [-1.6, FY + 0.02, 0.3], size: [7.0, 0.03, 1.8], g: 120, k: 0.5 },
    ...[-3, 0].map((x, i) => ({ id: `pp-r${i}`, kind: 'water', material: 'water', channel: 2, pos: [x, FY + 0.05, 0.3], radius: 0.85, ripples: 2, g: 100 })),
    { id: 'pp-reeds', kind: 'cloud', material: 'leaf', body: false, g: 260, k: 1, points: (j) => [-4.8 + hash(j, 21) * 6.4 - (eye * 0.06), FY + 0.1 + hash(j, 23) * 0.5, -1.6 + hash(j, 27) * 0.3] },
    { id: 'pp-boat-hull', kind: 'slab', material: 'wood', channel: 1, tint: '#9a6a42', pos: [boat, FY + 0.15, 0.6], size: [1.1, 0.22, 0.4], g: 60 },
    { id: 'pp-lamp', float: 'a lamp marking where the target is predicted to be, moving above the bed', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.1, points: [[lamp, FY + 0.3, 0.2]], g: 16 },
    { id: 'pp-boat-ratchet', kind: 'gear', material: 'iron', channel: 2, pos: [boat + 0.55, FY + 0.35, 0.6], radius: 0.16, teeth: 9, angle: -eye * 0.2, thick: 0.08, g: 40 },
    { id: 'pp-dial-face', kind: 'disc', material: 'brass', channel: 1, pos: DIAL, radius: 0.85, thick: 0.06, g: 80 },
    ...rod('pp-dial-stand', [DIAL[0], DIAL[1] - 0.84, DIAL[2] - 0.05], { mat: 'brass', thick: 0.04 }),
    txt('pp-d0', '0', [DIAL[0] - 1.05, DIAL[1], DIAL[2] + 0.1], { h: 0.16, ink: 'chalk' }),
    txt('pp-d10', '10°/s', [DIAL[0] + 1.3, DIAL[1], DIAL[2] + 0.1], { h: 0.16, ink: 'chalk' }),
    needle('pp-dial-n1', DIAL, d.targetSlip, 0.7, 'iron'),
    needle('pp-dial-n2', DIAL, d.backgroundSlip, 0.6, 'iron', { tint: '#6c7b8a' }),
    needle('pp-dial-sum', DIAL, d.drive, 0.8, 'gold', { channel: 3 }),
    ...slate('pp-slate', [0.6, 1.95, -0.8], [
      { text: 'target slip = T − e,   background slip = e' },
      { text: 'MSTv drive = (T − e) + e = T', from: 1 },
      { text: 'Aubert-Fleischl: g T,   Filehne: (1 − g) T', from: 3 },
    ], { h: 0.16 }),
  ];
}, (l, end) => {
  const eye = eyeAt(l); const d = H.predictiveDrive({ target: V.PT, eye });
  return [
    lab('dl', `eye ${f2(eye)}: target ${f2(d.targetSlip)} + background ${f2(d.backgroundSlip)} = ${f2(d.drive)}°/s`, [DIAL[0], DIAL[1] - 1.15, 0.4], { tone: 'gold', size: 'sm', alpha: spans(l, [13.4, 22.2]) }),
    lab('okn', 'OKN: the eye pulled toward the large-field motion', [-2.0, FY + 1.35, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('les', 'MT lesion: retinotopic deficit · MST lesion: directional · MST keeps firing when the target vanishes', [-1.0, FY + 1.35, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 22.6, 23.2, 26.0, 26.4) }),
    lab('brk', 'in pursuit the background slips by rotation alone', [-2.0, FY + 1.35, 1.0], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
  ];
});

// =============================================== heading's aperture problem ================================================
const PLATE = [-1.2, FY + 0.06, 0.4]; const N = 70;
/** Filing j: a point on the plate, its local direction (noisy) and the true radial direction from the heading point. */
function filing(j) {
  const x = PLATE[0] + (hash(j, 31) - 0.5) * 4.4; const z = PLATE[2] + (hash(j, 33) - 0.5) * 2.4;
  const radial = Math.atan2(z - PLATE[2], x - PLATE[0]); const noisy = radial + (hash(j, 37) - 0.5) * 2.6; const agrees = Math.abs(Math.sin((noisy - radial) / 2)) < 0.38;
  return { x, z, radial, noisy, agrees };
}
const haSet = ownSet('ha', (l) => {
  const drop = ease((l - 18.0) / 2.0); const lowering = drop < 0.999 ? { float: 'being lowered onto the plate' } : {}; const match = ease((l - 22.4) / 2.0);
  const kept = []; const gone = [];
  for (let j = 0; j < N; j += 1) {
    const f = filing(j); const a = f.agrees ? mix(f.noisy, f.radial, match) : f.noisy; const len = 0.12;
    const seg = [[f.x - len * Math.cos(a), PLATE[1] + 0.03, f.z - len * Math.sin(a)], [f.x + len * Math.cos(a), PLATE[1] + 0.03, f.z + len * Math.sin(a)]];
    (f.agrees ? kept : gone).push(seg);
  }
  const gate = Array.from({ length: 31 }, (_, i) => { const t = (5 * i) / 30; return [2.0 + t * 0.6, -0.9 + H.transientGate(t, { I: 1 }) * 1.6, 0]; });
  return [
    floor('ha-floor', { size: [12, 0.06, 5] }),
    { id: 'ha-plate', kind: 'slab', material: 'glass', channel: 1, pos: PLATE, size: [4.6, 0.04, 2.6], g: 160, k: 0.3 },
    { id: 'ha-keep', kind: 'tubes', material: 'iron', channel: 2, paths: kept, thick: 0.014, straight: true, g: 120 },
    { id: 'ha-gone', kind: 'tubes', material: 'iron', channel: 2, paths: gone, thick: 0.014, straight: true, g: 80, alpha: 1 - 0.85 * match },
    { id: 'ha-sten', kind: 'grid', material: 'brass', channel: 3, ...lowering, pos: [PLATE[0], PLATE[1] + 2.4 - 2.35 * drop, PLATE[2]], rot: [Math.PI / 2, 0, 0], xs: [-2.0, -1.0, 0, 1.0, 2.0], ys: [-1.1, -0.4, 0.4, 1.1], thick: 0.02, g: 100, from: 2 },
    ...board('ha-graph', { pos: [3.6, 0.0, -0.09], size: [3.8, 2.2], floorY: FT, from: 1, to: 2 }).pieces,
    { id: 'ha-gate', kind: 'tubes', material: 'chalk', channel: 3, paths: [gate], thick: 0.02, g: 60, from: 1, to: 2 },
    { id: 'ha-gax', kind: 'tubes', material: 'chalk', channel: 1, paths: [[[2.0, 0.9, 0], [2.0, -0.9, 0], [5.2, -0.9, 0]]], thick: 0.012, straight: true, g: 40, from: 1, to: 2 },
    ...V.ART_MATCH.map((x, i) => ({ id: `ha-c${i}`, kind: 'bar', material: 'gold', channel: 3, a: [2.4 + i * 0.6, FY, -0.8], b: [2.4 + i * 0.6, FY + 0.05 + 0.6 * mix(1, x, match), -0.8], thick: 0.08, g: 20, from: 3 })),
    ...slate('ha-slate', [1.6, 2.2, -1.4], [
      { text: 'dz/dt = ε (1 − z) − λ I z,   output I z' },
      { text: `z* = ε/(ε + λI):  steady ${f3(V.TRANSIENT_STEADY)}`, from: 1 },
      { text: 'xᵢ = [bᵢ (1 + tᵢ) − max t]⁺', from: 3 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('cells', `MT+ cells, input (1,1,1,1), template (1,1,0,0) → ${list(V.ART_MATCH)}`, [3.3, FY + 1.0, -0.6], { tone: 'gold', size: 'xs', alpha: spans(l, [22.4, 29.8]) }),
  lab('tr', 'transient output after a step', [3.6, 1.1, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 17.4, 17.8) }),
  lab('learn', 'templates learned from past flow (Cameron, Grossberg, Guenther 1998)', [-1.2, FY + 1.2, 1.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 22.0, 22.2) }),
  lab('brk', 'a real stencil is cut by many journeys · how the two streams develop: open', [-1.2, FY + 1.2, 1.6], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
]);

export const CAST = Object.freeze([
  part('smooth pursuit by retinal slip', 'lantern', 'glass', 'smooth-pursuit',
    'de/dt = g(T − e) − l e settles at e* = gT/(g + l) with slip lT/(g + l)', 'a lantern\'s beam swung after a firefly, closing on it but never holding it with a tired arm',
    'c13d2.smooth-pursuit', 'The bearer reasons; the oculomotor loop has no aim, and a beam is one spot where acuity is graded.'),
  part('the target held still on the fovea', 'spark', 'ember', 'smooth-pursuit',
    'once e = T without a leak, the slip is zero and stays zero: the target sits still in the beam', 'the firefly that seems to hang still in the beam while the field streams behind it',
    'c13d2.spark', 'A firefly glows by itself; a foveated target still moves in the world, which only extraretinal signals keep track of.'),
  part('predictive pursuit from the background', 'river', 'water', 'predictive-pursuit',
    'MSTv drive = target slip (T − e) + background slip (e) = T for any eye speed', 'a rower keeping pace with a drifting lantern by adding how it pulls away and how the bank slides back',
    'c13d2.predictive-pursuit', 'Only the eye turns in pursuit; the rower travels, so his bank slides by translation, scaled by its distance.'),
  part('ART matching selects the flow', 'stencil', 'brass', 'headings-aperture',
    'x_i = [b_i (1 + t_i) − c max t]+: matched input enhanced, unmatched suppressed, template alone silent', 'a brass stencil of the expected flow lowered over scattered iron filings',
    'c13d2.headings-aperture', 'A stencil is fixed and cut by hand; templates are learned and chosen by competition among MSTd cells.'),
  part('transient cells signal change', 'iron filings', 'iron', 'headings-aperture',
    'the gate dz/dt = ε(1 − z) − λIz makes output I z jump with a change and sink toward εI/(ε + λI)', 'filings that flick into line at each new motion and then rest',
    'c13d2.filings', 'Filings are moved by a field; a transient cell responds because its transmitter is used up, a chemical store.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Velocity by a central difference of a position function of time. */
const rate = (pos, t = 1, h = 1e-6) => (pos(t + h) - pos(t - h)) / (2 * h);
/**
 * Pursuit from positions [ours]: target at target·t, eye at eye·t, background still; the retinal slips are the rates of the
 * target's and the background's places relative to the fovea; a percept adds back `gain` times the eye's own velocity.
 */
function pursuitScene(target, eye, gain = 0) {
  const tSlip = rate((t) => target * t - eye * t); const bSlip = rate((t) => 0 - eye * t);
  return { targetSlip: tSlip, backgroundSlip: -bSlip, perceivedTarget: tSlip + gain * eye, perceivedBackground: bSlip + gain * eye };
}
/** The transient gate dz/dt = ε(1 − z) − λ I z from z = 1, output I·z, by RK4 (step 0.001): the output at each asked time. */
function gateRunAt(times, { I, eps, lambda }) {
  const dt = 0.001; let z = 1; let t = 0; const out = []; const d = (y) => eps * (1 - y) - lambda * I * y;
  for (const T of times) {
    while (t < T - 1e-12) { const k1 = d(z); const k2 = d(z + 0.5 * dt * k1); const k3 = d(z + 0.5 * dt * k2); const k4 = d(z + dt * k3); z += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += dt; }
    out.push(I * z);
  }
  return out;
}
export const PROOFS = Object.freeze({
  'c13d2.smooth-pursuit': P('The leaky slip loop never holds the target: from any start below the target the eye speed rises monotonically to e* = gT/(g + l), the RK4 run agrees with the exact solution, and the steady slip lT/(g + l) is positive for every leak and zero only without one.',
    () => every(grid([5, 10, 20], [5, 10, 30], [0, 0.5, 1, 2]), ([g, T, l]) => {
      const p = { g, T, l, e0: 0 }; let prev = -Infinity;
      for (const t of [0, 0.05, 0.1, 0.3, 1]) { const e = H.pursuit(t, p).e; if (e < prev - 1e-12) return 'eye speed fell'; prev = e; }
      const run = H.pursuitRun({ ...p, dt: 0.001, Tend: 0.3 }); if (!near(run.e[run.e.length - 1], H.pursuit(0.3, p).e, 1e-8)) return 'RK4';
      const late = H.pursuit(100, p);
      if (!near(late.slip, (l * T) / (g + l), 1e-9)) return 'steady slip';
      if ((late.slip > 1e-12) !== (l > 0)) return 'slip and leak';
      return true;
    })),
  'c13d2.spark': P('A target caught with no leak stays caught: the pursuit loop de/dt = g(T − e) − l e integrated by RK4 from e = T (pursuitRun) agrees with the exact solution at t = 0.1 and 1 (to 1e-8); without a leak its slip stays 0 at every step, while with a leak the eye sinks every step from T toward e* = gT/(g + l), never below it, and the slip grows from zero. Negative control: a leaky run read as if it held the target (slip 0) is rejected by the same check.',
    () => control(every(grid([5, 10, 20], [5, 10, 30], [0, 1], [0.1, 1]), ([g, T, l, t]) => {
      const run = H.pursuitRun({ g, T, l, e0: T, dt: 0.001, Tend: t }); const r = H.pursuit(t, { g, T, l, e0: T });
      if (!near(run.e[run.e.length - 1], r.e, 1e-8)) return `RK4 ${run.e[run.e.length - 1]} against ${r.e}`;
      if (l === 0) return Array.from(run.e).every((e) => Math.abs(T - e) < 1e-12) ? true : 'the slip reopened without a leak';
      const star = (g * T) / (g + l);
      return Array.from(run.e).every((e, k) => k === 0 || (e < run.e[k - 1] && e > star - 1e-12)) && T - run.e[run.e.length - 1] > 0 ? true : 'the leaky eye did not sink toward e*';
    }), () => { const run = H.pursuitRun({ g: 10, T: 10, l: 1, e0: 10, dt: 0.001, Tend: 1 }); return !Array.from(run.e).every((e) => Math.abs(10 - e) < 1e-12); }, 'a leaky eye said to hold'),
  ),
  'c13d2.predictive-pursuit': P('The pace-keeper adds to a constant: with target, eye and background moved as positions in time and the slips measured as rates of their retinal places, predictiveDrive\'s target and background slips are the measured ones (to 1e-6) and add to the target speed for every target and eye speed; target slip falls and background slip rises as the eye speeds up; and in steady pursuit (eye at the target speed) a percept that adds back the efference copy gain·eye sees the target move at gT and the still background drift backward by (1 − g)T, extraretinal\'s split. Negative control: a percept with no efference copy sees the pursued target stand still, which the extraretinal comparison rejects.',
    () => control(every(grid([5, 10, 20], [0, 2.5, 5, 7.5, 10], [0.8, 0.9]), ([target, eye, gain]) => {
      const d = H.predictiveDrive({ target, eye }); const s = pursuitScene(target, eye);
      if (!near(d.targetSlip, s.targetSlip, 1e-6) || !near(d.backgroundSlip, s.backgroundSlip, 1e-6)) return `slips ${d.targetSlip}, ${d.backgroundSlip} against measured ${s.targetSlip}, ${s.backgroundSlip}`;
      if (!near(s.targetSlip + s.backgroundSlip, target, 1e-6) || !near(d.drive, target, 1e-12)) return 'the sum is not the target speed';
      const s2 = pursuitScene(target, eye + 1); if (!(s2.targetSlip < s.targetSlip && s2.backgroundSlip > s.backgroundSlip)) return 'slips moved the wrong way';
      const x = H.extraretinal({ gain, speed: target }); const p = pursuitScene(target, target, gain);
      return near(x.perceivedTarget, p.perceivedTarget, 1e-6) && near(x.backgroundDrift, -p.perceivedBackground, 1e-6) ? true : 'extraretinal split';
    }), () => !near(H.extraretinal({ gain: 0.9, speed: 10 }).perceivedTarget, pursuitScene(10, 10, 0).perceivedTarget, 1e-6), 'no efference copy'),
  ),
  'c13d2.headings-aperture': P('The stencil passes only what fits: for every on/off input on four cells and two templates, artTemplate\'s output equals the ART 1 two-thirds rule computed independently as a bitwise AND of input and template (art.js and): supported cells keep their input, unsupported cells are zero, the template with no input fires nothing; and without the off-surround (c = 0) unsupported inputs survive unchanged, so it no longer matches the AND. Negative control: the c = 0 output on an all-on input, compared with the AND, is rejected.',
    () => control(every(grid([0, 1], [0, 1], [0, 1], [0, 1], [0, 1]), ([a, b, c, d, w]) => {
      const inp = [a, b, c, d]; const t = w ? [1, 1, 0, 0] : [0, 1, 1, 0]; const x = H.artTemplate(inp, t);
      if (JSON.stringify(x) !== JSON.stringify(bitAnd(inp, t))) return `output ${x} against the AND ${bitAnd(inp, t)}`;
      if (H.artTemplate([0, 0, 0, 0], t).some((v) => v !== 0)) return 'the template alone fired';
      const ex = H.artTemplate(inp, t, { c: 0 }); if (ex.some((v, i) => !t[i] && v !== inp[i])) return 'without the off-surround the input did not survive';
      return true;
    }), () => JSON.stringify(H.artTemplate([1, 1, 1, 1], [1, 1, 0, 0], { c: 0 })) !== JSON.stringify(bitAnd([1, 1, 1, 1], [1, 1, 0, 0])), 'the stencil without its off-surround'), { cases: 33, domain: 'four binary inputs and two templates (32), plus one negative control' }),
  'c13d2.filings': P('A transient cell answers change, not constancy: the gate dz/dt = ε(1 − z) − λ I z integrated by RK4 from rest (output I·z) agrees with transientGate at 0.2 to 10 time units (to 1e-9); after the step the simulated output starts at I and falls at every sample; transientGate settles at εI/(ε + λI), where the run is heading; and that steady output grows less than in proportion to I. Negative control: an ungated output (z = 1) never falls from I, which the falling check rejects.',
    () => control(every(grid([0.5, 1, 2, 4], [0.05, 0.1], [0.5, 1, 2]), ([I, eps, lambda]) => {
      const p = { I, eps, lambda }; const ts = [0, 0.2, 0.5, 1, 3, 10]; const run = gateRunAt(ts, p);
      if (ts.some((t, k) => !near(run[k], H.transientGate(t, p), 1e-9))) return `RK4 ${run} against transientGate`;
      if (!near(run[0], I, 1e-12)) return 'the step did not pass through';
      if (run.some((o, k) => k > 0 && !(o < run[k - 1]))) return 'output did not fall';
      const steady = H.transientGate(1e4, p); if (!near(steady, (eps * I) / (eps + lambda * I), 1e-6) || !(run[5] > steady)) return 'steady state';
      return H.transientGate(1e4, { ...p, I: 2 * I }) < 2 * steady ? true : 'grew in proportion';
    }), () => { const ungated = [0, 0.2, 0.5, 1, 3, 10].map(() => 1); return ungated.some((o, k) => k > 0 && !(o < ungated[k - 1])); }, 'an ungated output'),
  ),
});

const SETS = Object.freeze({ 'smooth-pursuit': spSet, 'predictive-pursuit': ppSet, 'headings-aperture': haSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
