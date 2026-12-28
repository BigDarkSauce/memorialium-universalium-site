/**
 * Film c16, deep dive 2: "Motor equivalence, DIVA and auditory neglect" (plan: coverage/s5.json c16d2, clusters ch12.H, I, J).
 * It branches from the scene "yoke".
 *   direct-motor     an iron arm holding a stick steered toward a lighthouse: DIRECT's spatial direction vector; our arm's
 *                    first step misses by 6.26 degrees yet the tip arrives (02-POLISH: not phase3's unrecorded 10.8)
 *   eating-speaking  a potter's clay rim reached from wherever the finger was: DIVA's target regions and coarticulation
 *   auditory-neglect a stage lit by lanterns on a beam: neglect, stream-shroud resonance, our opponent code with a weak side
 * Every number is computed (js/core/cmrb/motor.js, c16-toys.js) and rounded half up.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A, G } from '../palettes/kit.js';
import * as V from './c16-values.js';
import * as M from '../../../../core/cmrb/motor.js';
import * as T from '../../../../core/cmrb/c16-toys.js';
import * as Au from '../../../../core/cmrb/audio.js';
import { floor, strike, FY, ownSet as set, lab, win, every, clamp01, mix, txt, ease, stepOf, circle, chainCams, camAt as cam, phonedAt, rod, FT, slateOn } from './c16-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_GAUGE = 'the gauge is drawn as an arc';

const { f1, f2, f3 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

export const ANCHORS = G('Sea, wheel and stage', A('lighthouse', 'a light the bow is steered toward, whatever the oars'), A('clay', 'a rim reached by whichever finger is nearest'), A('lantern', 'a light that, when out, leaves a singer unheard'));

const R = V.REACH_TOOL; const PCT = (R.pathLength / R.straight - 1) * 100;

export const PLAY = Object.freeze({
  id: 'c16d2',
  title: 'Motor equivalence, DIVA and auditory neglect',
  scenes: chainCams([
    {
      id: 'direct-motor', dur: 36, title: 'A stick toward a lighthouse',
      beats: [
        { at: 0.4, say: 'Either hand, or even the nose, can be sent to one goal.' },
        { at: 4.6, say: 'So the plan lives in the space around the body, not in one arm.' },
        { at: 8.8, say: 'DIRECT: spatial direction = target − present position, delayed.' },
        { at: 13.0, say: 'A Position-Direction Map, learned by babbling, turns direction into joint rotations.' },
        { at: 17.2, say: 'Hand the arm a stick: nobody tells it the stick\'s length.' },
        { at: 21.4, say: `Our arm: the first step misses by ${f2(R.firstMisdirectionDeg)}°, yet the tip arrives.` },
        { at: 25.6, say: `Path ${f3(R.pathLength)} against ${f3(R.straight)} straight: ${f1(PCT)}% longer.` },
        { at: 29.8, say: `Phase 3 wrote ${f1(V.PHASE3_MISDIRECTION)}°, from a setup it never recorded.` },
        { at: 33.0, say: 'Clamped elbow, blindfold, tool: right first time in the book\'s runs.' },
      ],
      camera: phonedAt([cam(0, [0.4, 6.0, 6.6], [0.2, -1.4, -0.4], 9.5), cam(18, [0.0, 5.6, 7.0], [0.2, -1.4, -0.4], 9.5), cam(36, [0.4, 6.0, 6.6], [0.2, -1.4, -0.4], 9.5)], [[0, [-0.8, -1.2, 0.0], 4.6], [8.8, [2.6, 0.3, -2.6], 5.4], [17.2, [-0.8, -1.2, 0.0], 4.6], [25.6, [2.6, 0.3, -2.6], 5.4], [33.0, [-0.8, -1.2, 0.0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.3, dur: 1.2, stagger: 0.3 }, { at: 29.9, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our arm: segments 0.3, 0.3, stick 0.15, the bare hand\'s inverse kinematics', up: 0.86 },
    },
    {
      id: 'eating-speaking', dur: 30, title: 'A potter\'s rim',
      beats: [
        { at: 0.4, say: 'Eating came before speech, and needs motor-equivalent hand and mouth.' },
        { at: 4.6, say: 'DIVA: Directions Into Velocities of Articulators, DIRECT\'s twin.' },
        { at: 8.8, say: 'A sound\'s target is a region in hearing and touch space.' },
        { at: 13.0, say: 'The tongue moves only as far as needed to enter it.' },
        { at: 17.2, say: `From low: ${V.DIVA_LOW.map(f1).join(', ')}; from high: ${V.DIVA_HIGH.map(f1).join(', ')}.` },
        { at: 21.4, say: 'The start shapes the sound: coarticulation, speech\'s tool use.' },
        { at: 25.4, say: 'Guenther 2006: error maps in inferior parietal, velocities in motor cortex.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.4, 9.6], [0.0, 0.2, 0], 9.5), cam(15, [0.4, 1.6, 9.4], [0.2, 0.2, 0], 9.5), cam(30, [0.0, 1.4, 9.6], [0.0, 0.2, 0], 9.5)], [[0, [-3.4, -1.0, 0.3], 3.6], [4.6, [1.8, 0.2, 0], 5.2], [17.2, [1.4, 0.9, -0.4], 5.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 8.9, dur: 1.0, stagger: 0.2 }, { at: 17.3, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our regions [0.2, 0.5], [0.4, 0.9], [0.1, 0.3]', up: 0.86 },
    },
    {
      id: 'auditory-neglect', dur: 32, title: 'A stage with one lantern out',
      beats: [
        { at: 0.4, say: 'Right parietal damage: sounds are placed toward the damaged side.' },
        { at: 4.6, say: 'Two words at once, one per ear: the left word vanishes.' },
        { at: 8.8, say: 'And attention to a continuing sound lapses: sustained attention fails.' },
        { at: 13.0, say: 'Space and sustained attention fail together: a shroud\'s two jobs.' },
        { at: 17.2, say: `Our opponent code, left cells at ${f1(V.NEGLECT_G)}: ahead reads ${f2(V.NEG_LESION[2])}, rightward.` },
        { at: 21.4, say: 'Stream-shroud resonance would do for hearing what surface-shroud does for seeing.' },
        { at: 25.6, say: 'DIVA\'s error maps sit there too, so speech learning suffers.' },
        { at: 29.0, say: 'Lanterns suggest a spotlight map; hearing balances two opposed pans.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.6, 9.6], [0.0, 0.4, 0], 10), cam(16, [-0.4, 1.8, 9.4], [-0.2, 0.4, 0], 10), cam(32, [0.0, 1.6, 9.6], [0.0, 0.4, 0], 10)], [[0, [0, 0.6, 0], 7.0], [17.2, [0, -0.9, 1.2], 4.4], [21.4, [0, 0.8, 0], 7.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.3, dur: 1.2, stagger: 0.3 }, { at: 29.1, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our opponent code: width 0.15 ms, left gain 0.5', up: 0.86 },
    },
  ]),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, Hemispatial neglect (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hemispatial_neglect',
  note: 'Our own words and drawings. The DIRECT arm, the DIVA regions and the opponent code are toys of ours, labelled so; our arm\'s first step misses by 6.26 degrees (Phase 3\'s 10.8 came from a setup it did not record). Every number is computed by js/core/cmrb (motor, audio, c16-toys).',
});

// =============================================== direct motor =============================================================
const SC = 6; const O = [-1.0, FY + 0.06, 1.6];
const w = ([x, y], h = 0) => [O[0] + SC * x, O[1] + h, O[2] - SC * y];
const armAt = (th, tool) => { const [a, b] = th; const e = [0.3 * Math.cos(a), 0.3 * Math.sin(a)]; const h = [e[0] + 0.3 * Math.cos(a + b), e[1] + 0.3 * Math.sin(a + b)]; const tip = [h[0] + tool * Math.cos(a + b), h[1] + tool * Math.sin(a + b)]; return { e, h, tip }; };
/** Joint angles along a reach, replayed by the same steps directReach takes (pure; sampled once). */
function anglesOf(o) {
  const out = [o.theta0]; let th = [...o.theta0];
  const pts = M.directReach(o).path; // tip path; recover angles by re-running the same loop
  for (let k = 1; k < pts.length; k += 1) {
    const tip0 = armAt(th, o.tool).tip; const d = [o.target[0] - tip0[0], o.target[1] - tip0[1]]; const dist = Math.hypot(...d); const u = [d[0] / dist, d[1] / dist];
    const [a, b] = th; const s1 = Math.sin(a); const c1 = Math.cos(a); const s12 = Math.sin(a + b); const c12 = Math.cos(a + b);
    const J = [[-0.3 * s1 - 0.3 * s12, -0.3 * s12], [0.3 * c1 + 0.3 * c12, 0.3 * c12]]; const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const dth = [(J[1][1] * u[0] - J[0][1] * u[1]) / det, (J[0][0] * u[1] - J[1][0] * u[0]) / det]; const h = Math.min(o.step, dist);
    th = [th[0] + h * dth[0], th[1] + h * dth[1]]; out.push(th);
  }
  return out;
}
/** The part of a tip path covered by fraction s, every third point (always two or more points). */
const trail = (path, s) => { const n = Math.max(2, Math.round(s * path.length)); const pts = path.slice(0, n).filter((_, i) => i % 3 === 0 || i === n - 1).map((q) => w(q, 0)); return pts.length > 1 ? pts : [pts[0], pts[0].map((v, d) => v + (d === 0 ? 1e-3 : 0))]; };
/** A point at distance len from p along the direction toward q (arm units). */
const ray = (p, q, len) => { const d = [q[0] - p[0], q[1] - p[1]]; const m = Math.hypot(...d) || 1; return [p[0] + (d[0] / m) * len, p[1] + (d[1] / m) * len]; };
const TOOL_O = { ...V.ARM, tool: 0.15 }; const BARE_O = { ...V.ARM, tool: 0, target: [0.05, 0.4] };
const ANG_TOOL = anglesOf(TOOL_O); const ANG_BARE = anglesOf(BARE_O);
const directSet = set('dm', (l) => {
  const k = stepOf(l, [0, 17.3]); const o = k === 0 ? BARE_O : TOOL_O; const ang = k === 0 ? ANG_BARE : ANG_TOOL; const path = k === 0 ? V.REACH_BARE.path : R.path;
  const s = clamp01((l - (k === 0 ? 4 : 19.5)) / 6); const idx = Math.min(ang.length - 1, Math.round(s * (ang.length - 1)));
  const arm = armAt(ang[idx], o.tool); const lh = w(o.target); lh[2] -= 0.34; // the lighthouse stands just behind the target point
  const first = path.length > 2 ? path[Math.min(path.length - 1, 12)] : path[0];
  return [
    floor('dm-floor', { size: [12, 0.06, 7] }),
    { id: 'dm-sea', kind: 'water', material: 'water', channel: 2, pos: [0.4, FY + 0.05, -0.6], radius: 2.6, ripples: 2, g: 160 },
    { id: 'dm-sh', kind: 'spheres', material: 'stone', channel: 1, tint: '#9a9286', radius: 0.14, points: [w([0, 0], 0.1)], g: 20 },
    { id: 'dm-up', kind: 'bar', material: 'iron', channel: 1, a: w([0, 0], 0.1), b: w(arm.e, 0.1), thick: 0.07, g: 30 },
    { id: 'dm-fo', kind: 'bar', material: 'iron', channel: 1, a: w(arm.e, 0.1), b: w(arm.h, 0.1), thick: 0.06, g: 30 },
    { id: 'dm-hand', kind: 'spheres', material: 'brass', channel: 3, radius: 0.09, points: [w(arm.h, 0.1)], g: 16 },
    o.tool > 0 && { id: 'dm-stick', kind: 'bar', material: 'wood', channel: 2, a: w(arm.h, 0.1), b: w(arm.tip, 0.1), thick: 0.04, g: 24 },
    { id: 'dm-tower', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d0c0', a: lh, b: [lh[0], lh[1] + 1.4, lh[2]], thick: 0.16, g: 40 },
    { id: 'dm-light', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd07a', radius: 0.15, points: [[lh[0], lh[1] + 1.55, lh[2]]], g: 16 },
    { id: 'dm-path', kind: 'tubes', material: 'chalk', channel: 3, paths: [trail(path, s)], thick: 0.018, g: 60 },
    { id: 'dm-line', kind: 'tubes', material: 'chalk', channel: 2, paths: [[w(path[0], 0), w(ray(path[0], o.target, 0.16), 0)]], thick: 0.008, straight: true, g: 30, alpha: 0.6 },
    k === 1 && { id: 'dm-dir', kind: 'tubes', material: 'brass', tint: '#ff8a5a', channel: 2, paths: [[w(path[0], 0), w(ray(path[0], first, 0.12), 0)]], thick: 0.025, straight: true, g: 20, from: 1 },
    ...slateOn('dm-sl', [2.6, 0.3, -2.6], [
      'spatial direction = T − P(delayed)',
      `first step off by ${f2(R.firstMisdirectionDeg)}°`,
      `path ${f3(R.pathLength)}  vs  straight ${f3(R.straight)}`,
      `our earlier notes: ${f1(V.PHASE3_MISDIRECTION)}° (setup unrecorded)`,
    ], { h: 0.17, from: 0, froms: [0, 1, 1, 2], inks: [undefined, undefined, undefined, 'rust'] }),
    strike('dm-x', [2.6, 0.3 - 1.5 * 0.17 * 1.6, -2.6 + 0.07 + 0.15], `our earlier notes: ${f1(V.PHASE3_MISDIRECTION)}° (setup unrecorded)`, 0.17, { from: 2, float: 'a line struck through the slate\'s words' }),
  ];
}, (l, end) => {
  const k = stepOf(l, [0, 17.3]);
  return [
    lab('lh', 'the target: only its direction is watched', [w(V.ARM.target)[0], FY + 1.9, w(V.ARM.target)[2]], { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('bare', `bare hand: first step off by ${f2(V.REACH_BARE.firstMisdirectionDeg)}°`, [O[0], FY + 0.1, O[2] + 0.6], { tone: 'gold', size: 'xs', alpha: k === 0 ? end(5.0) : 0 }),
    lab('tool', `stick: red, the first commanded motion, ${f2(R.firstMisdirectionDeg)}° off; chalk, the path taken`, [O[0], FY + 0.1, O[2] + 0.6], { tone: 'gold', size: 'xs', alpha: k === 1 ? end(21.6) : 0 }),
    lab('brk', 'an arm has many more joints than two oars, and its map is learned', [0.4, FY + 0.1, -3.2], { tone: 'ember', size: 'xs', alpha: end(33.2) }),
  ];
});

// =============================================== eating and speaking ======================================================
const COLX = [-0.2, 2.4]; const RY = (v) => -1.0 + 2.4 * v; const RZ = 0;
const sNow = (l) => clamp01((l - 13.3) / 3.5) * 3;
const posAt = (path, start, sv) => { const pts = [start, ...path]; const i = Math.min(2, Math.floor(sv)); const u = ease(sv - i); return mix(pts[i], pts[i + 1], u); };
const divaSet = set('dv', (l) => {
  const sv = sNow(l); const lo = posAt(V.DIVA_LOW, 0, sv); const hi = posAt(V.DIVA_HIGH, 1, sv); const spin = l * 1.4;
  return [
    floor('dv-floor', { size: [12, 0.06, 5] }),
    // the potter's wheel and a clay pot (wax tinted as clay), its rim profile the target
    { id: 'dv-wheel', kind: 'disc', material: 'stone', channel: 1, tint: '#77706a', pos: [-3.4, FY + 0.15, 0.3], rot: [Math.PI / 2, 0, spin], radius: 0.9, thick: 0.12, g: 80 },
    ...[0, 1, 2, 3].map((i) => ({ id: `dv-pot${i}`, kind: 'disc', material: 'wax', channel: 2, tint: '#b8673e', pos: [-3.4, FY + 0.35 + i * 0.22, 0.3], rot: [Math.PI / 2, 0, spin], radius: [0.42, 0.5, 0.46, 0.36 + 0.06 * Math.sin(l)][i], thick: 0.22, g: 50 })),
    { id: 'dv-gauge', kind: 'tubes', smooth: SMOOTH_GAUGE, material: 'chalk', channel: 3, paths: [[[-2.7, FY + 1.2, 0.5], [-2.85, FY + 1.05, 0.5], [-2.9, FY + 0.7, 0.5], [-2.8, FY + 0.35, 0.5]]], thick: 0.015, g: 30 },
    // two articulator rulers: the same three target regions as wax bands; a gold bead realises each sound
    ...COLX.flatMap((x, c) => [
      { id: `dv-bd${c}`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2730', pos: [x + 0.37, (RY(1) + 0.1 + FT) / 2, RZ - 0.13], size: [1.0, RY(1) + 0.1 - FT, 0.06], g: 90, k: 0.4 },
      { id: `dv-ru${c}`, kind: 'bar', material: 'chalk', channel: 1, a: [x, RY(0), RZ], b: [x, RY(1), RZ], thick: 0.02, g: 30 },
      ...V.REGIONS.map(([a, b], i) => ({ id: `dv-r${c}${i}`, kind: 'bar', material: 'wax', channel: 2, tint: ['#7aa7d8', '#d8a35a', '#8fcf8a'][i], a: [x + 0.25 + 0.22 * i, RY(a), RZ], b: [x + 0.25 + 0.22 * i, RY(b), RZ], thick: 0.07, g: 24, from: 1 })),
      { id: `dv-b${c}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[x, RY(c === 0 ? lo : hi), RZ + 0.08]], g: 16 },
      sv > 0.5 && { id: `dv-k${c}`, kind: 'spheres', material: 'gold', channel: 3, tint: '#ffe08a', radius: 0.07, points: (c === 0 ? V.DIVA_LOW : V.DIVA_HIGH).slice(0, Math.min(3, Math.floor(sv + 0.5))).map((v, i) => [x + 0.25 + 0.22 * i, RY(v), RZ + 0.1]), g: 20 },
    ]),
    ...COLX.map((x, c) => txt(`dv-t${c}`, c === 0 ? 'start low' : 'start high', [x + 0.3, RY(0) - 0.35, RZ], { h: 0.16 })),
    ...slateOn('dv-sl', [1.1, 2.1, -1.2], [`low:  ${V.DIVA_LOW.map(f1).join(' → ')}`, `high: ${V.DIVA_HIGH.map(f1).join(' → ')}`], { h: 0.16, from: 2 }),
  ];
}, (l, end) => [
  lab('rg', 'wax bands: the three sounds\' target regions', [1.1, RY(0) - 0.7, RZ + 0.5], { tone: 'light', size: 'xs', alpha: end(9.2) }),
  lab('mv', 'each bead moves only into the next band\'s nearest edge', [1.1, RY(0) - 1.0, RZ + 0.5], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('brk', 'speech runs 10 to 15 sounds a second; the potter is slow', [-3.4, FY - 0.25, 1.2], { tone: 'ember', size: 'xs', alpha: end(21.6) }),
]);

// =============================================== auditory neglect =========================================================
const BEAM_Y = 2.0; const SINGERS = [-2.0, 2.0];
const negSet = set('ng', (l) => {
  const out = ease((l - 3.0) / 2.0); const k = stepOf(l, [0, 17.3, 29.1]);
  const rr = ((l * 0.8) % 1) * 1.4;
  const ring = (x, a, id, tint) => ({ id, kind: 'tubes', material: 'chalk', channel: 2, ...(tint ? { tint } : {}), paths: [circle([0, 0, 0], 0.3 + rr, 36).map(([dx, dy]) => [x + dx, 0.36, 0.3 + dy])], thick: 0.012, g: 40, alpha: a * (1 - rr / 1.4), float: 'a sound wave spreading through the air' });
  const bal = (vals, y, id, mat) => ({ id, kind: 'spheres', material: mat, channel: 3, radius: 0.08, points: vals.map((b, i) => [b * 1.6, y, 1.2]), g: 30, from: 1 });
  return [
    floor('ng-floor', { size: [12, 0.06, 5] }),
    { id: 'ng-beam', kind: 'bar', material: 'brass', channel: 1, a: [-3.2, BEAM_Y, 0], b: [3.2, BEAM_Y, 0], thick: 0.06, g: 40 },
    ...[-3.2, 3.2].flatMap((x, i) => rod(`ng-beam-post${'LR'[i]}`, [x, BEAM_Y - 0.06, 0], { mat: 'brass' })),
    ...SINGERS.map((x, i) => ({ id: `ng-lan${i}`, kind: 'lens', material: 'glass', channel: 2, pos: [x, BEAM_Y - 0.35, 0.1], radius: 0.2, thick: 0.18, g: 40 })),
    ...SINGERS.map((x, i) => ({ id: `ng-lan${i}-hook`, kind: 'bar', material: 'brass', channel: 1, a: [x, BEAM_Y - 0.06, 0], b: [x, BEAM_Y - 0.16, 0.06], thick: 0.02, g: 8 })),
    ...SINGERS.map((x, i) => ({ id: `ng-fl${i}`, kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.08, points: [[x, BEAM_Y - 0.35, 0.15]], g: 12, alpha: i === 0 ? 1 - out : 1 })),
    ...SINGERS.map((x, i) => ({ id: `ng-s${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#9a9286', a: [x, FY, 0.3], b: [x, 0.3, 0.3], thick: 0.14, g: 30 })),
    ring(SINGERS[0], 1 - 0.85 * out, 'ng-w0', '#8a8a8a'), ring(SINGERS[1], 1, 'ng-w1'),
    // the opponent read-out under the stage: healthy (glass) and lesioned (gold) for five source directions
    { id: 'ng-scale', kind: 'bar', material: 'chalk', channel: 1, a: [-1.7, -1.05, 1.2], b: [1.7, -1.05, 1.2], thick: 0.015, g: 30, from: 1 },
    ...[-1.75, 1.75].flatMap((x, i) => rod(`ng-scale-post${'LR'[i]}`, [x, -1.05, 1.2], { from: 1 })),
    bal(V.NEG_HEALTHY, -0.9, 'ng-hb', 'glass'), bal(V.NEG_LESION, -1.2, 'ng-lb', 'gold'),
    { id: 'ng-pans', kind: 'bowl', material: 'brass', channel: 2, pos: [0, 0.9, 0.6], radius: 0.28, depth: 0.1, g: 30, from: 2 },
    ...rod('ng-pans-stand', [0, 0.8, 0.6], { from: 2 }),
    ...slateOn('ng-sl', [0, 2.8, -1.0], [`ahead: healthy ${f2(V.NEG_HEALTHY[2])},  left cells ×${f1(V.NEGLECT_G)}: ${f2(V.NEG_LESION[2])}`], { h: 0.16, from: 1 }),
  ];
}, (l, end) => [
  lab('lt', 'the parietal beam: a shroud of attention over each stream', [0, BEAM_Y - 0.6, 0.2], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('ls', 'still singing, no longer heard', [SINGERS[0], 0.75, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 16.8, 17.2) }),
  lab('hb', `glass: healthy, sources at ${V.NEG_AZ.join(', ')}°`, [0, -1.45, 1.3], { tone: 'light', size: 'xs', alpha: end(17.6) }),
  lab('lb', 'gold: left cells weakened, every reading pushed right', [0, -1.75, 1.3], { tone: 'gold', size: 'xs', alpha: end(18.0) }),
  lab('brk', 'no spotlight over a map: an opponent balance', [0, 0.4, 1.0], { tone: 'ember', size: 'xs', alpha: end(29.3) }),
]);

export const CAST = Object.freeze([
  part('motor equivalence with a tool', 'skeleton', 'iron', 'direct-motor',
    'steering by the seen direction from the endpoint to the target, the bare-hand map moves an unmeasured tool tip home', 'an iron two-jointed arm holding a stick, steered toward a lighthouse by the stick tip\'s direction alone',
    'c16d2.direct-motor', 'An arm has far more joints than this two-segment toy, and DIRECT\'s map is learned during babbling, not given.'),
  part('the spatial direction vector', 'lighthouse', 'stone', 'direct-motor',
    'for the effector the map was learned on, steering by direction sends it straight at the target from any posture', 'a lighthouse whose beam is all the rower watches, whichever oar must pull',
    'c16d2.spatial-direction', 'A rower sees one beam with two oars; the brain fuses many senses and many joints.'),
  part('DIVA coarticulation', 'clay', 'wax', 'eating-speaking',
    'a sound\'s target is a region; the articulator moves only to its nearest point, so the start shapes the sound', 'a potter\'s rim reached by whichever finger was nearest, wax bands of target regions beside it',
    'c16d2.eating-speaking', 'A potter works slowly by sight and touch; speech runs at 10 to 15 sounds a second, guided by hearing.'),
  part('auditory neglect and the stream shroud', 'lantern', 'glass', 'auditory-neglect',
    'weakening the left-preferring ITD population pushes every direction reading to the right, the ipsilesional bias', 'lanterns on a beam over two singers; when the left one goes out its singer is unheard',
    'c16d2.auditory-neglect', 'Lanterns suggest a spotlight over a map; auditory space is an opponent code tuned to time differences.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Forward kinematics written here: the hand and the tip of a tool held along the forearm. */
const fk = (l1, l2, tool, [a, b]) => {
  const hand = [l1 * Math.cos(a) + l2 * Math.cos(a + b), l1 * Math.sin(a) + l2 * Math.sin(a + b)];
  return { hand, tip: [hand[0] + tool * Math.cos(a + b), hand[1] + tool * Math.sin(a + b)] };
};
/**
 * The first step of the DIRECT plan recomputed apart from motor.js: the bare hand's Jacobian by central differences of fk, solved
 * for the joint rates that move the hand toward the seen direction tip → target; the tip then moved by fk along those rates for a
 * tiny step. Returns the angle (degrees) between the tip's actual first displacement and the seen direction.
 */
function firstStepDeg(l1, l2, tool, th, target) {
  const h = 1e-6; const tip0 = fk(l1, l2, tool, th).tip; const d = [target[0] - tip0[0], target[1] - tip0[1]]; const n = Math.hypot(...d); const u = [d[0] / n, d[1] / n];
  const col = (j) => { const p = [...th]; const q = [...th]; p[j] += h; q[j] -= h; const A = fk(l1, l2, 0, p).hand; const B = fk(l1, l2, 0, q).hand; return [(A[0] - B[0]) / (2 * h), (A[1] - B[1]) / (2 * h)]; };
  const c0 = col(0); const c1 = col(1); const det = c0[0] * c1[1] - c1[0] * c0[1];
  const dth = [(c1[1] * u[0] - c1[0] * u[1]) / det, (c0[0] * u[1] - c0[1] * u[0]) / det];
  const e = 1e-8; const tip1 = fk(l1, l2, tool, [th[0] + e * dth[0], th[1] + e * dth[1]]).tip; const v = [tip1[0] - tip0[0], tip1[1] - tip0[1]];
  return (Math.acos(Math.min(1, (v[0] * u[0] + v[1] * u[1]) / Math.hypot(...v))) * 180) / Math.PI;
}
/** The perceived azimuth: the direction whose healthy knot matches a reading, by bisection on [−90°, 90°] (null beyond 90°). */
function perceived(reading) {
  const knot = (a) => T.opponentITD(Au.woodworth((a * Math.PI) / 180) * 1000, { s: 0.15 }).balance;
  if (reading > knot(90)) return null;
  let lo = -90; let hi = 90; for (let k = 0; k < 60; k += 1) { const m = 0.5 * (lo + hi); if (knot(m) < reading) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}

export const PROOFS = Object.freeze({
  'c16d2.direct-motor': P('The tip arrives without knowing the stick: for two postures, four targets and four stick lengths, steering by the tip\'s seen direction with the bare hand\'s map (motor.js directReach) ends with the tip, placed apart by forward kinematics from the final joint angles, within 10⁻⁴ of the target, along a path less than 5% longer than straight; and its first step, recomputed here from a finite-difference Jacobian, is misdirected by the angle motor.js reports (to 10⁻³°), never under 0.01°. Negative control: with no stick the same recomputation finds no misdirection, which the misdirection check rejects.',
    () => control(every(grid([[0.6, 1.2], [0.3, 1.6]], [[0.05, 0.55], [0.2, 0.45], [-0.1, 0.5], [0.3, 0.3]], [0.05, 0.1, 0.15, 0.2]), ([theta0, target, tool]) => {
      const r = M.directReach({ l1: 0.3, l2: 0.3, tool, theta0, target, step: 0.0005 });
      const tip = fk(0.3, 0.3, tool, r.theta).tip; const err = Math.hypot(target[0] - tip[0], target[1] - tip[1]);
      if (!(err < 1e-4) || !near(err, r.error, 1e-12)) return `error ${err}`;
      if (!(r.pathLength / r.straight < 1.05)) return `path ratio ${r.pathLength / r.straight}`;
      const first = firstStepDeg(0.3, 0.3, tool, theta0, target);
      if (!near(first, r.firstMisdirectionDeg, 1e-3)) return `first step ${first} vs ${r.firstMisdirectionDeg}`;
      return first > 0.01 ? true : 'the first step was not misdirected';
    }), () => !(firstStepDeg(0.3, 0.3, 0, [0.6, 1.2], [0.2, 0.45]) > 0.01), 'a bare hand counted as misdirected')),
  'c16d2.spatial-direction': P('With no tool the plan is exact: from four postures toward five targets, the bare hand\'s first step, recomputed here from a finite-difference Jacobian and forward kinematics (not from motor.js\'s analytic map), points at the target within 10⁻⁴°, motor.js reports below 10⁻⁵°, and the hand placed by forward kinematics from the final joint angles arrives within 10⁻⁴. Negative control: the same plan with a 0.15 stick turns the first step by more than 1°, which the check rejects.',
    () => control(every(grid([[0.6, 1.2], [0.3, 1.6], [0.9, 0.8], [0.2, 2.0]], [[0.05, 0.4], [0.2, 0.35], [-0.1, 0.45], [0.25, 0.2], [0.1, 0.5]]), ([theta0, target]) => {
      const r = M.directReach({ l1: 0.3, l2: 0.3, tool: 0, theta0, target, step: 0.0005 });
      const first = firstStepDeg(0.3, 0.3, 0, theta0, target);
      if (!(first < 1e-4) || !(r.firstMisdirectionDeg < 1e-5)) return `off by ${first} (motor.js ${r.firstMisdirectionDeg})`;
      const hand = fk(0.3, 0.3, 0, r.theta).hand; const err = Math.hypot(target[0] - hand[0], target[1] - hand[1]);
      return err < 1e-4 ? true : `error ${err}`;
    }), () => !(firstStepDeg(0.3, 0.3, 0.15, [0.6, 1.2], [0.2, 0.35]) < 1e-4), 'a stick left the plan exact')),
  'c16d2.eating-speaking': P('The start shapes the sound: for six starts and four region sequences (24), every position motor.js divaReach realises lies in its region and is, to 10⁻⁴, the nearest point of the region to the previous position found by brute force over a 10⁻⁴ grid of the region (moving no further than needed); and two starts on opposite sides of the first region give first sounds that differ by the region\'s width. Negative control: an articulator that always goes to the region\'s centre moves further than needed, which the brute-force check rejects.',
    () => {
      const nearest = (lo, hi, prev) => { let best = lo; for (let k = 0; k <= Math.round((hi - lo) / 1e-4); k += 1) { const x = lo + k * 1e-4; if (Math.abs(x - prev) < Math.abs(best - prev)) best = x; } return best; };
      const minimal = (seq, regions, start) => { let prev = start; for (let i = 0; i < regions.length; i += 1) { const [lo, hi] = regions[i]; if (seq[i] < lo - 1e-12 || seq[i] > hi + 1e-12 || !near(seq[i], nearest(lo, hi, prev), 1e-4)) return false; prev = seq[i]; } return true; };
      const R4 = [[[0.2, 0.5], [0.4, 0.9]], [[0.1, 0.3], [0.6, 0.7]], [[0.3, 0.4], [0.2, 0.25]], [[0.45, 0.55], [0.1, 0.9]]];
      return control(every(grid([-0.2, 0, 0.35, 0.6, 1, 1.3], R4), ([start, regions]) => {
        const out = M.divaReach(regions, start);
        if (!minimal(out, regions, start)) return 'moved further than needed or left its region';
        const [lo, hi] = regions[0];
        return near(M.divaReach(regions, hi + 0.2)[0] - M.divaReach(regions, lo - 0.2)[0], hi - lo, 1e-12) || 'opposite starts gave the same sound';
      }), () => !minimal(R4[0].map(([lo, hi]) => (lo + hi) / 2), R4[0], 0), 'a centre-seeking articulator passed');
    }),
  'c16d2.auditory-neglect': P('A weak side bends every reading: for seven source directions from −80° to 80° the healthy opponent balance is odd in direction; with the left population at gains 0.3, 0.5 or 0.8 each lesioned reading, mapped back to the direction a healthy rope would give it by bisection over Woodworth\'s ITD, lies right of the source (or beyond 90°), further for the weaker side, and wherever it stays inside ±90° the ITD it stands for exceeds the true one by exactly s·ln(1/g) (s = 0.15 ms). Negative control: weakening the right population instead moves a reading left, which the check rejects.',
    () => {
      const read = (az, o) => T.opponentITD(Au.woodworth((az * Math.PI) / 180) * 1000, { s: 0.15, ...o }).balance;
      return control(every(grid([-80, -40, -10, 0, 10, 40, 80], [0.3, 0.5, 0.8]), ([az, gl]) => {
        if (!near(read(az), -read(-az), 1e-12)) return 'not odd';
        const p = perceived(read(az, { gainL: gl })); const pw = perceived(read(az, { gainL: gl - 0.1 }));
        if (p !== null && !(p > az)) return `lesion read at ${p}`;
        if (p !== null && !(pw === null || pw > p)) return 'a weaker side did not bend further';
        if (p === null) return true;
        const shift = Au.woodworth((p * Math.PI) / 180) * 1000 - Au.woodworth((az * Math.PI) / 180) * 1000;
        return near(shift, 0.15 * Math.log(1 / gl), 1e-9) || `ITD shift ${shift}`;
      }), () => { const p = perceived(read(10, { gainR: 0.5 })); return !(p === null || p > 10); }, 'a weak right population moved the reading right');
    }),
});

const SETS = Object.freeze({ 'direct-motor': directSet, 'eating-speaking': divaSet, 'auditory-neglect': negSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
