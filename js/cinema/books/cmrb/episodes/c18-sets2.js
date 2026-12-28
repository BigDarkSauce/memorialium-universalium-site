/**
 * Film c18 (book cmrb): the last four scenes as sets for the shared dive kit: the brass balance of fear and relief (dipole.js
 * simulate), twin cisterns under a tonic dial (dipole.js invertedU), the house seen from four doorways, and the hearth house the
 * hold continues (./c18-hold.js). Every printed number comes from ./c18-values.js.
 */
import { ownSet as set, lab, win, floor, FLOOR_Y, house, HX, plaque, plaqueOn, balanceHung as balance, twinOn as twin, dial, slateUp as slate, boardBehind, curve, trace, clamp, clamp01, flame, integral, at } from './c18-kit.js';
import { threshold } from '../../../../core/cmrb/dipole.js';
import { hearthPieces } from './c18-hold.js';
import * as V from './c18-values.js';

const { f3 } = V;

// =============================================== fear-relief =============================================================
const runT = (l) => (l < 5 ? 0.8 * l : clamp(4 + 0.25 * (l - 5), 4, 14));
const fearRelief = set('fr', (l) => {
  const t = runT(l); const net = at(V.SHOCK_RUN, 'net', t); const J = at(V.SHOCK_RUN, 'J', t);
  const heter = win(l, 21.6, 22.4);
  return [
    floor('fr-floor'),
    ...balance('fr-bal', 0, -0.9 * net, { L: 1.8, top: 0.4, weight: J > 0 ? 1 : 0, wRight: false }),
    ...plaqueOn('fr-pf', [-1.8, -1.55, 0.75], 'fear', { h: 0.22 }),
    ...plaqueOn('fr-pr', [1.8, -1.55, 0.75], 'relief', { h: 0.22 }),
    ...slate('fr-sl', [0, 2.0, -0.7], [
      { text: `shock on:  fear ON = ${f3(V.DIP_STEADY.on)}`, from: 1 },
      { text: `shock off: relief rebound ${f3(V.DIP_STEADY.rebound)}`, from: 1 },
      { text: `later ${f3(V.DIP_LATER[0])} (0.5),  ${f3(V.DIP_LATER[1])} (1),  ${f3(V.DIP_LATER[2])} (2)`, from: 2 },
    ], { h: 0.21, from: 1, to: 5 }),
    ...slate('fr-s2', [0, 2.0, -0.7], [
      { text: `hunger 1 × food in view 0 = ${f3(V.HETER.product[0])}` },
      { text: `thirst 0.6 × water near 1 = ${f3(V.HETER.product[1])}  → drink` },
    ], { h: 0.21, from: 5 }),
    ...(heter > 0.05 ? [{ id: 'fr-wt', kind: 'water', material: 'water', channel: 2, pos: [3.9, FLOOR_Y + 0.12, 0.4], radius: 0.5, ripples: 2, g: 120, from: 5, alpha: heter }] : []),
  ];
}, (l, end) => {
  const t = runT(l); const net = at(V.SHOCK_RUN, 'net', t);
  return [
    lab('net', `${net >= 0 ? 'fear' : 'relief'} ${f3(Math.abs(net))}`, [0, 1.0, 0.4], { tone: net >= 0 ? 'ember' : 'gold', size: 'sm', alpha: win(l, 1.0, 1.6, 20.8, 21.2) }),
    lab('w', 'shock', [-1.8, -0.4, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 4.0, 4.6, 16.0, 16.4) }),
    lab('ex', 'cue before shock → fear path · cue after offset → relief path', [0, -1.0, 1.3], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 21.0, 21.4) }),
    lab('ae', 'aftereffects: MacKay rings, waterfall, green after red', [0, -1.0, 1.3], { tone: 'light', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
    lab('hz', 'heterarchy: the available cue-drive pair wins, not the strongest drive', [0, -1.0, 1.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 25.4, 25.8) }),
    lab('brk', 'springs return stored energy; the rebound is transmitter used up on one side', [0, -1.0, 1.3], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== tonic-dial ==============================================================
const F1 = threshold(1);
const iAt = (l) => { if (l < 4.6) return 1; const k = clamp(Math.floor((l - 4.6) / 0.9), 0, 4); return V.IU_I[k]; };
const J_AT = (l) => (l < 13.0 ? 1 : 4);
const levels = (I, J) => ({ y1: 1 / (1 + F1(I + J)), y2: 1 / (1 + F1(I)) });
const mapI = (I) => -2.2 + (I / 4) * 4.4; const mapON = (y) => 1.15 + 1.6 * y;
const tonicDial = set('td', (l) => {
  let I = iAt(l); if (l > 21.4) I = l < 23 ? 0.5 + win(l, 21.6, 23.0) : 1.5;
  const J = J_AT(l); const g = levels(I, J); const on = V.IU_CURVE(I, J);
  return [
    floor('td-floor'),
    ...twin('td', { y1: g.y1, y2: g.y2, net: on, a1: -2 * l * on, a2: 0 }),
    ...dial('td-dial', [0, 0.72, 0.1], (I - 2) / 2, { r: 0.42 }),
    ...boardBehind('td-pb', { x: [-2.45, 2.45], y: [1.0, 2.75], z: -0.9, to: 3 }),
    { id: 'td-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[mapI(0), mapON(0.85), -0.82], [mapI(0), mapON(0), -0.82], [mapI(4), mapON(0), -0.82]]], thick: 0.02, straight: true, g: 40, to: 3 },
    curve('td-c', (x) => V.IU_CURVE(x, 1), { x0: 0, x1: 4, n: 60, map: (x, y) => [mapI(x), mapON(y), -0.81], material: 'brass', thick: 0.03, from: 1, to: 3 }),
    { id: 'td-dot', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: V.IU_I.map((x, i) => [mapI(x), mapON(V.IU[i]), -0.73]), g: 30, from: 1, to: 3 },
    ...slate('td-sl', [0, 2.05, -0.9], [
      { text: `J =      ${V.IU_J.map((x) => String(x).padEnd(5)).join(' ')}` },
      ...V.IU_ROWS.map((r) => ({ text: `I = ${String(r.I).padEnd(4)} ${r.on.map(f3).join(' ')}` })),
    ], { h: 0.2, from: 3 }),
  ];
}, (l, end) => {
  let I = iAt(l); if (l > 21.4) I = l < 23 ? 0.5 + win(l, 21.6, 23.0) : 1.5;
  const J = J_AT(l);
  return [
    lab('I', `tonic I = ${V.f2(I)}  ·  phasic J = ${J}`, [0, 0.0, 0.6], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('on', `ON ${f3(V.IU_CURVE(I, J))}`, [-2.4, 0.45, 0.6], { tone: 'ember', size: 'sm', alpha: end(1.4) }),
    lab('pk', 'peak at the threshold, I = 1', [mapI(1), mapON(0.58), -0.7], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.6, 13.0) }),
    lab('ur', 'underaroused: silent for small J, then outruns the rest', [0, -1.95, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 16.8, 17.2) }),
    lab('cl', 'autism (Grossberg and Seidman 2006) · schizophrenia (Grossberg 2000)', [0, -1.95, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
    lab('brk', 'one dial is not a disorder; water is kept, transmitter is made and lost', [0, -1.95, 1.4], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== four-doorways ===========================================================
const DOORS = Object.freeze([
  { x: -5.4, z: 1.4, name: 'Damasio 1999' }, { x: 5.4, z: 1.4, name: 'Pessoa 2009' },
  { x: -5.7, z: -1.3, name: 'LeDoux 2012', top: 1.0 }, { x: 5.7, z: -1.3, name: 'MAVIN 1991', top: 1.0 },
]);
const fourDoorways = set('fd', (l) => {
  const flick = win(l, 17.4, 17.8, 18.4, 19.2);
  const out = [floor('fd-floor', { size: [13, 0.06, 6] }), ...house('fd', { loaf: 1, glow: l > 17.2 ? 0.15 + 0.85 * flick : 0.85, level: 0.6, set: l > 17.2 ? 0 : 1, door: l > 17.2 ? 0 : 0.7, plates: true })];
  DOORS.forEach((d, i) => {
    out.push({ id: `fd-d${i}`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[d.x - 0.5, FLOOR_Y + 0.04, d.z], [d.x - 0.5, d.top ?? 0.4, d.z], [d.x + 0.5, d.top ?? 0.4, d.z], [d.x + 0.5, FLOOR_Y + 0.04, d.z]]], thick: 0.07, straight: true, g: 60, from: i < 2 ? 0 : 2 });
    // the far doors stand taller and a little outward, so their plaques show over the near plaques and past the wall's end
    out.push(...plaque(`fd-n${i}`, [d.x, (d.top ?? 0.4) + 0.35, d.z], d.name, { h: 0.2, from: i < 2 ? 0 : 2 }));
  });
  out.push(...plaque('fd-m0', [HX.window, 2.15, -0.7], 'map of object X', { h: 0.17, from: 0 }));
  out.push(...plaque('fd-m1', [HX.hearth, 2.15, -0.7], 'proto-self', { h: 0.17, from: 0 }));
  out.push(...plaque('fd-m2', [HX.table, 2.15, -0.7], 'second-order map', { h: 0.17, from: 1 }));
  return out;
}, (l, end) => [
  lab('en', 'enhanced map of object X: the lit window', [HX.window, -0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('pe', 'perceptual competition · executive competition', [0, 3.1, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('ld', 'survival circuits: emotion, motivation, reinforcement, arousal', [0, 3.1, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.8, 17.2) }),
  lab('fl', 'a brief flicker, no light back: no lasting glow, no awareness', [0, 3.1, 0], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('brk', 'four views agree with CogEM; only CogEM is written in equations', [0, -1.6, 2.0], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== your-hearth =============================================================
export const HOLD_STATE_AT = (l) => ({ trials: l < 1.6 ? 0 : 3, D: 1, J: 0, dI: 0 });
const yourHearth = set('yh', (l) => [
  floor('yh-floor'),
  ...hearthPieces('yh', HOLD_STATE_AT(l)),
], (l, end) => [
  lab('fg', 'Figure and Ground', [0, 3.1, 0], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2, 28.0, 28.6) }),
  lab('next', 'next: how prefrontal cortex works, film nineteen', [0, 2.9, 0.6], { tone: 'light', size: 'xs', alpha: end(25.8) }),
]);

export const SETS2 = Object.freeze({ 'fear-relief': fearRelief, 'tonic-dial': tonicDial, 'four-doorways': fourDoorways, 'your-hearth': yourHearth });
export { trace, integral, clamp01, flame };
