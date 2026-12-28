/**
 * Film c08 (book cmrb): the sets of its last four scenes (overlap, echo, organ-stop, coda). The tiles of the attended pattern
 * come from c08-matching.row, the drift charts from its drift toy, the gain and volition numbers from laminar.gainToy and the
 * counting rule (./c08-values.js).
 */
import { set, lab, win, txt, cloud, trail, bars, clamp01, floor, FLOOR_Y, FLOOR_TOP, easel, slab, balance } from './c08-kit.js';
import { bell as castBell } from '../../../../core/cinema/props.js';
import { placed } from '../../../../core/cmrb/c08-matching.js';
import * as V from './c08-values.js';

const { f1, f3 } = V;
const FY = FLOOR_TOP;
const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });

// =============================================== overlap ====================================================================
const TX = (i) => -2.45 + 0.7 * i; const RY = [1.55, 0.55, -0.75];
const tile = (id, x, y, on, tint, offTint, o = {}) => ({ id, kind: 'slab', material: on ? 'gold' : 'stone', channel: on ? 3 : 1, tint: on ? tint : offTint, pos: [x, y, 0], size: [0.56, 0.56, 0.12], g: 24, k: on ? 0.9 : 0.35, ...o });
const VP = placed(V.ROW.V, V.BEST.shift, V.ROW.I.length);
const overlap = set('ov', (l) => {
  const out = [floor('ov-floor'), { id: 'ov-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c21', pos: [0.4, (FY + 2.2) / 2, -0.12], size: [8.2, 2.2 - FY, 0.1], g: 160, k: 0.3 }];
  V.ROW.I.forEach((v, i) => out.push(tile(`ov-i${i}`, TX(i), RY[0], v, '#c9c0b4', '#3a3632')));
  VP.forEach((v, i) => out.push(tile(`ov-v${i}`, TX(i), RY[1], v, '#efe6cf', '#3a3632')));
  V.ROW_MATCH.cells.forEach((c, i) => out.push(tile(`ov-x${i}`, TX(i), RY[2], c.fires, '#ffcf5a', c.kind === 'mismatch' ? '#5a2a22' : '#3a3632', { from: 1 })));
  out.push({ ...txt('I', [-3.45, RY[0], 0.25], { h: 0.34, font: 'serif', ink: 'chalk' }), id: 'ov-tI' });
  out.push({ ...txt('V', [-3.45, RY[1], 0.25], { h: 0.34, font: 'serif', ink: 'chalk' }), id: 'ov-tV' });
  out.push({ ...txt('X* = I ∧ V', [-2.75, RY[2] - 0.65, 0.25], { h: 0.24, ink: 'gold', from: 2, align: 'left' }), id: 'ov-tX' });
  out.push({ ...txt(`|X*| = ${V.ATTENDED_SIZE} of |I| = ${V.ROW.I.reduce((a, b) => a + b, 0)}`, [0.5, RY[2] - 0.65, 0.25], { h: 0.2, ink: 'gold', from: 2, align: 'left' }), id: 'ov-tN' });
  // the senses below, deeper stages above: an arrow up and an arrow down (iron rods)
  out.push({ id: 'ov-up', kind: 'bar', material: 'iron', channel: 2, a: [3.7, -1.0, 0.0], b: [3.7, 1.1, 0.0], thick: 0.04, g: 30, from: 3 });
  out.push({ id: 'ov-dn', kind: 'bar', material: 'brass', channel: 2, a: [4.05, 1.9, 0.0], b: [4.05, -0.2, 0.0], thick: 0.04, g: 30, from: 3 });
  return out;
}, (l, end) => [
  lab('i', 'input I (an exemplar)', [-0.35, RY[0] + 0.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 13.0, 13.4) }),
  lab('v', 'prototype V, at its best place', [-0.35, RY[1] + 0.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 13.0, 13.4) }),
  lab('k', 'kept and amplified: in both', [TX(1), RY[2] + 0.5, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 13.0, 13.4) }),
  lab('s', 'suppressed: input only', [TX(6), RY[2] - 0.5, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.6, 10.2, 13.0, 13.4) }),
  lab('p', 'primed, silent: prototype only', [TX(3), RY[1] - 0.48, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 10.4, 11.0, 13.0, 13.4) }),
  lab('learn', 'only X* is written into the prototype', [0, 2.35, 0], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('all', 'senses ↑ meet expectations ↓: perception, cognition (claimed, not shown for every system)', [0.4, 2.35, 0], { tone: 'light', size: 'xs', alpha: end(23.0) }),
]);

// =============================================== echo =======================================================================
const HALL = [-2.2, 2.2]; const HZ = -1.4; const BY = 0.9;
const bellPieces = (k, swing) => castBell(`ec-bell${k}`, { top: [HALL[k], BY + 0.85, HZ], height: 0.7, swing, floorY: FY }).pieces;
/** Trial index shown at scene time l on the drift charts (0 .. trials over 13.8 s .. 17.8 s). */
const trialAt = (l) => Math.round(clamp01((l - 14.2) / 3.6) * V.DRIFT_P.trials);
const NOISE = '#b8592e';
const echo = set('ec', (l) => {
  const tone = l > 1.0 ? Math.sin(9 * l) : 0;
  const left = 0.05 + 0.22 * clamp01((l - 1.0) / 4); const right = 0.22 * Math.exp(-Math.max(0, l - 2.0) * 1.6);
  const k = trialAt(l);
  return [
    floor('ec-floor', { pos: [0, FLOOR_Y, -0.2], size: [12, 0.06, 5] }),
    ...bellPieces(0, left * tone),
    ...bellPieces(1, right * tone),
    { ...trail('light', [[-3.8, 0.4, HZ + 0.3], [-3.0, 0.9, HZ + 0.3], [-2.2, 0.6, HZ + 0.3]], { g: 260, jitter: 0.28 }), id: 'ec-snd0' },
    { ...trail('light', [[0.6, 0.4, HZ + 0.3], [1.4, 0.9, HZ + 0.3], [2.2, 0.6, HZ + 0.3]], { g: 140, jitter: 0.28, to: 1 }), id: 'ec-snd1' },
    ...bars('ec-art', [HALL[0], FY + 0.08, 1.2], V.DRIFT_ART[k].w, { w: 1.8, scale: 1.0, tints: ['#ffcf5a', '#ffcf5a', '#ffcf5a', '#ffcf5a', NOISE], from: 2 }),
    ...bars('ec-sup', [HALL[1], FY + 0.08, 1.2], V.DRIFT_SUP[k].w, { w: 1.8, scale: 1.0, tints: ['#ffcf5a', '#ffcf5a', '#ffcf5a', '#ffcf5a', NOISE], from: 2 }),
    { ...txt(`trial ${k}`, [0, -0.6, 1.35], { h: 0.3, ink: 'chalk', from: 2 }), id: 'ec-trial' },
    ...slab('ec-sl', [0, 2.85, -2.2], ['dx/dt = −a·x + (b − x)·E − x·I  ⇒  x = b·E/(a + E + I)', `gain: x = B·E(1+g)/(A + E(1+g));  E = 0.25: ${f3(V.GAIN_WEAK.before)} → ${f3(V.GAIN_WEAK.after)};  E = 4: ${f3(V.GAIN_STRONG.before)} → ${f3(V.GAIN_STRONG.after)}`], { h: 0.15, from: 3, ink: 'gold' }),
  ];
}, (l, end) => [
  lab('l', 'in phase: the bell swells (ART)', [HALL[0], 0.55, HZ + 0.4], { tone: 'gold', size: 'xs', alpha: Math.max(win(l, 1.4, 2.0, 4.4, 4.8), win(l, 9.4, 10.0, 13.2, 13.6)) }),
  lab('r', 'inverted: a perfect match falls silent (explaining away)', [HALL[1], 0.15, HZ + 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.8, 9.2) }),
  lab('ca', 'ART learns X = I ∧ w', [HALL[0], -0.5, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.6, 18.0) }),
  lab('cs', 'explaining away learns X = I − w', [HALL[1], -0.5, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 22.0, 22.4) }),
  lab('n', 'rust: the unexpected feature', [l < 18 ? HALL[0] : HALL[1], -2.05, 1.2], { tone: 'ember', size: 'xs', alpha: win(l, 15.4, 16.0, 22.0, 22.4) }),
  lab('gen', 'the normalisation form is generic (Reynolds and Heeger, 2009), not the book\'s equation; dARTEX reduces to it at rest', [0, -0.1, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 23.2, 23.8, 26.2, 26.6) }),
  lab('brk', 'ART suppresses the unexpected too: the quarrel is only over matched features', [0, -2.1, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 26.8, 27.4) }),
]);

// =============================================== organ-stop =================================================================
const PX = (i) => -2.2 + 0.62 * i; const PH = [2.2, 2.7, 3.1, 2.9, 2.5, 2.0]; const CHEST = -0.6; const KEY = 2;
/** Volition's scale on the on-centre inhibition at scene time l (1 balanced, lowered from 9.4 s, stuck from 18.2 s). */
export const stopScale = (l) => (l < 9.4 ? 1 : 1 - (1 - V.VOL_S) * clamp01((l - 9.4) / 1.2));
const organ = set('og', (l) => {
  const s = stopScale(l); const lever = (1 - s) / (1 - V.VOL_S); const pressed = l > 0.4 && l < 18.2 ? 1 : 0;
  const pipe = (h) => [[0, 0], [0.11, 0], [0.11, 0.05], [0.03, 0.08], [0.068, 0.3], [0.068, h], [0.056, h], [0.056, 0.3], [0, 0.3]];
  const lv = -0.5 + 1.1 * lever; const PV = [1.4, -0.9, 0.58];
  const out = [
    floor('og-floor'),
    { id: 'og-chest', kind: 'slab', material: 'wood', channel: 1, tint: '#4a3a2c', pos: [PX(2.5), (FY + CHEST) / 2, 0], size: [4.4, CHEST - FY, 1.0], g: 160, k: 0.4 },
    { id: 'og-toe', kind: 'slab', material: 'wood', channel: 1, tint: '#5a4634', pos: [PX(2.5), CHEST + 0.03, 0], size: [3.9, 0.06, 0.32], g: 40 },
    ...PH.map((h, i) => ({ id: `og-p${i}`, kind: 'lathe', material: 'brass', channel: 2, pos: [PX(i), CHEST + 0.06, 0], profile: pipe(h), g: 70 })),
    { id: 'ogb-bed', kind: 'slab', material: 'wood', channel: 1, tint: '#3d2f24', pos: [PX(2.5), -1.25, 0.9], size: [4.0, 0.1, 0.8], g: 40 },
    ...PH.map((_, i) => ({ id: `ogk${i}-key`, kind: 'slab', material: 'chalk', channel: 1, tint: '#efe8d8', pos: [PX(i), -1.085 - (i === KEY ? 0.06 * pressed : 0), 0.95], size: [0.5, 0.1, 0.7], g: 20 })),
    { id: 'ogl-pivot', kind: 'spheres', material: 'brass', channel: 2, radius: 0.08, points: [PV], g: 20 },
    { id: 'ogl-lever', kind: 'bar', material: 'brass', channel: 2, a: PV, b: [PV[0] + 1.1 * Math.sin(lv), PV[1] + 1.1 * Math.cos(lv), PV[2]], thick: 0.05, g: 30 },
    // smoke above the sounding pipes, shot by shot: air + key; key alone (silent); lever: key alone sounds; stuck: all; noise: all, louder; speech: silenced
    { ...cloud('smoke', [PX(KEY), CHEST + PH[KEY] + 0.5, 0], [0.4, 0.8, 0.3], { g: 300, k: 0.8, to: 1 }), id: 'og-s0' },
    { ...cloud('smoke', [PX(KEY), CHEST + PH[KEY] + 0.5, 0], [0.4, 0.8, 0.3], { g: 300, k: 0.8, from: 2, to: 3 }), id: 'og-s2' },
    { ...cloud('smoke', [PX(2.5), CHEST + 3.4, 0], [3.8, 0.9, 0.4], { g: 520, k: 0.9, from: 3, to: 4 }), id: 'og-s3' },
    { ...cloud('smoke', [PX(2.5), CHEST + 3.5, 0], [4.2, 1.3, 0.6], { g: 900, k: 1.1, from: 4, to: 5 }), id: 'og-s4' },
    // the window: light streams in continuously (vision is reset by its input)
    { id: 'ogw-glass', kind: 'slab', material: 'glass', channel: 3, tint: '#cfe3ff', pos: [-4.6, 1.0, -0.4], size: [0.9, 2.2, 0.06], g: 80, from: 5 },
    ...easel('ogw-ez', { x: [-5.05, -4.15], y: [-0.1, 2.1], z: -0.4, d: 0.06, floorY: FY, from: 5 }),
    { ...cloud('light', [-4.0, 0.6, 0.2], [1.2, 2.0, 0.8], { g: 400, k: 1.0, from: 5 }), id: 'og-light' },
    ...slab('og-sl', [3.0, 1.6, -0.6], ['prime alone: x = (B − C·s)/(A + 1 + s)', `s = 1: ${f3(V.CASES.prime.x)}`, `s = ${f1(V.VOL_S)}: ${f3(V.VOL_PRIME)}   (count: 1 − ${f1(V.VOL_S)} = ${f1(V.VOL_COUNT.net)})`], { h: 0.15, from: 1, ink: 'gold' }),
  ];
  return out;
}, (l, end) => [
  lab('a', 'air from below + key from above: it sounds', [-0.65, 2.85, 0], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 4.8) }),
  lab('k', 'key alone: silent (primed)', [-0.65, 2.85, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 9.0, 9.4) }),
  lab('lv', 'the stop: the basal ganglia\'s volitional gate', [1.4, -1.6, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 17.6, 18.0) }),
  lab('h', 'stuck open: pipes sound by themselves', [-0.65, 2.85, 0], { tone: 'ember', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('n', 'white noise feeds every expected feature; a melody mismatches and resets', [-0.65, 2.85, 0], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.0, 26.4) }),
  lab('w', 'vision: reset by light all day', [-4.6, 2.4, -0.4], { tone: 'gold', size: 'xs', alpha: end(27.0) }),
  lab('vg', 'specific or abstract hallucinations follow the vigilance their categories were learned at', [-4.6, -0.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 27.4, 28.0) }),
  lab('brk', 'no organist plays: the lever is a gate driven by other circuits; the vision-audition contrast has caveats', [-4.6, -1.0, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 27.0, 27.6) }),
]);

// =============================================== coda =======================================================================
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...balance('cd-bal', { pivot: [0, 0.4, 0], arm: 0.9, tilt: -0.27 * win(l, 4, 6), floorY: FY }).pieces,
  { id: 'cd-fig', ...cloud('sand', [-2.6, -0.6, 0.6], [0.5, 1.8, 0.4], { g: 380, k: 1.1 }) },
  { id: 'cd-gnd', ...cloud('salt', [2.6, -0.6, 0.6], [0.5, 1.8, 0.4], { g: 380, k: 1.1, seed: 9 }) },
  { id: 'cd-next', ...txt('episode 9', [0, 2.0, -0.2], { h: 0.4, font: 'serif' }) },
], (l, end) => [
  lab('f', 'Figure', [-2.6, 0.6, 0.6], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('g', 'Ground', [2.6, 0.6, 0.6], { tone: 'light', size: 'xs', alpha: end(1.2) }),
]);

export const SETS2 = Object.freeze({ overlap, echo, 'organ-stop': organ, coda });
