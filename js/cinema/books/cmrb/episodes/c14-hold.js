/**
 * Film c14 (book cmrb): the loom column and the station's hold (plan section 4, c14 "Hold"). One column of the cast-iron loom
 * of six bars: a layer 4 cell (gold bead whose size is its activity) fed from below by the LGN, the 6-to-4 attention path
 * arriving from above through layers 1, 5 and 6 (brass), and the layer 2/3 grouping cell with two collinear flanks tied to it
 * by thread (js/core/cmrb/c14-laminar.js loomCell, on laminar.js and boundary.js). The learner switches attention on with no
 * input (layer 4 warms to 0.071 and stays silent), adds one flank (u = 0.162, under 0.3) then two (fires), and raises the input
 * past the crossover where attention turns from enhancing to suppressing (E_b = 0.125, x0 = e/(E_t + J_t)).
 * Pure: every piece is a function of the state.
 */
import { loomCell, LOOM } from '../../../../core/cmrb/c14-laminar.js';
import { attentionCrossover } from '../../../../core/cmrb/laminar.js';
import { loom, slateOn, floor, FLOOR_Y, clamp01, BAR_DY } from './c14-kit.js';
import { f3, f2 } from './c14-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROD = 'a bent brass rod curves round';

export const START = Object.freeze({ att: 0, flanks: 0, Eb: 0 });
export const CROSSOVER = attentionCrossover(LOOM);
export const cellOf = (s) => loomCell({ attention: s.att >= 0.5, flanks: Math.round(s.flanks), Eb: s.Eb });

const X = -1.7; const Y0 = 1.45; const W = 3.0;
const Y4 = Y0 - BAR_DY[3]; const Y23 = Y0 - (BAR_DY[1] + BAR_DY[2]) / 2;
const lerp = (a, b, u) => a + (b - a) * clamp01(u);

/** The column for state s (prev blended into s by mix for the moving parts). */
export function column(prefix, s, { prev = s, mix = 1 } = {}) {
  const c = cellOf(s); const p = cellOf(prev);
  const x4 = lerp(p.x, c.x, mix); const u = lerp(p.u, c.u, mix);
  const att = s.att >= 0.5; const fl = Math.round(s.flanks);
  const ink = (on) => (on ? 'gold' : 'chalk');
  return [
    floor(`${prefix}-floor`),
    ...loom(`${prefix}-lm`, { x0: X, y0: Y0, w: W, thread: 'thread', tint: '#ffd36b', warp: 0.35, path: false }),
    { id: `${prefix}-l4`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.07 + 0.32 * clamp01(x4), points: [[X, Y4, 0.25]], g: 40 },
    { id: `${prefix}-l23`, kind: 'spheres', material: c.layer23 ? 'gold' : 'glass', channel: 3, radius: 0.1 + 0.12 * clamp01(u / 1.5), points: [[X, Y23, 0.25]], g: 40 },
    { id: `${prefix}-fl`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.1, points: [[X - 1.15, Y23, 0.25], [X + 1.15, Y23, 0.25]], g: 30, alpha: 0.5 },
    ...(fl >= 1 ? [{ id: `${prefix}-fL`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: [[X - 1.15, Y23, 0.3]], g: 20 },
      { id: `${prefix}-rL`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[X - 1.05, Y23, 0.25], [X - 0.12, Y23, 0.25]]], thick: 0.03, g: 30, straight: true }] : []),
    ...(fl >= 2 ? [{ id: `${prefix}-fR`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: [[X + 1.15, Y23, 0.3]], g: 20 },
      { id: `${prefix}-rR`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[X + 1.05, Y23, 0.25], [X + 0.12, Y23, 0.25]]], thick: 0.03, g: 30, straight: true }] : []),
    { id: `${prefix}-att`, kind: 'tubes', smooth: SMOOTH_ROD, material: 'brass', channel: 1, paths: [[[X + 0.9, Y0 + 1.1, 0.15], [X + 0.4, Y0, 0.15], [X + 0.4, Y0 - BAR_DY[4], 0.15], [X + 0.2, Y0 - BAR_DY[5], 0.15], [X + 0.05, Y4 - 0.1, 0.2]]], thick: 0.04, g: 60, alpha: att ? 1 : 0.15 },
    { id: `${prefix}-in`, kind: 'bar', material: 'brass', channel: 1, a: [X, FLOOR_Y + 0.05, 0.25], b: [X, Y4 - 0.15, 0.25], thick: 0.015 + 0.045 * clamp01(s.Eb / 4), g: 40, alpha: s.Eb > 0 ? 1 : 0.15 },
    ...slateOn(`${prefix}-st`, [2.35, 0.45, -0.3], [
      `attention ${att ? 'on' : 'off'} · flanks ${fl} · input Eb = ${f2(s.Eb)}`,
      `layer 4: x = ${f3(c.x)}   (unattended ${f3(c.x0)})`,
      `layer 4 ${c.layer4 ? 'fires' : 'stays silent'} (threshold 0.1)`,
      `2/3: u = ${f3(c.x)} + ${fl} − ${f3(c.inhibition)} = ${f3(c.u)}`,
      `2/3 ${c.layer23 ? 'fires' : 'stays silent'} (threshold 0.3)`,
      att ? `attention ${c.effect === 'none' ? 'off' : c.effect} (crossover Eb = ${f3(CROSSOVER.Eb)})` : `crossover at Eb = ${f3(CROSSOVER.Eb)}`,
    ], { h: 0.15, inks: [ink(true), ink(true), ink(c.layer4), ink(true), ink(c.layer23), c.effect === 'suppressed' ? 'rust' : 'gold'] }),
  ];
}

export function judge(s) {
  const c = cellOf(s); const att = s.att >= 0.5; const fl = Math.round(s.flanks);
  if (!att) return { won: false, say: 'Switch attention on (first dial) with no input: watch layer 4 warm without firing.' };
  if (s.Eb === 0 && fl === 0) return { won: false, say: `Attention alone: layer 4 at ${f3(c.x)}, under 0.1. It can only prime. Now add one flank.` };
  if (fl === 1 && !c.layer23) return { won: false, say: `One flank: u = ${f3(c.u)}, under 0.3; the shared pool cancels it. Add the second flank.` };
  if (fl < 2) return { won: false, say: `With ${fl} flank${fl === 1 ? '' : 's'} and input ${f2(s.Eb)}: u = ${f3(c.u)}. Set both flanks to see grouping without bottom-up help.` };
  if (c.effect !== 'suppressed') return { won: false, say: `Two flanks fire 2/3 (u = ${f3(c.u)}). At input ${f2(s.Eb)} attention ${c.effect === 'enhanced' ? 'enhances' : 'leaves'} layer 4 (${f3(c.x0)} → ${f3(c.x)}). Raise the input past the crossover.` };
  return { won: true, say: `Past the crossover (E_b > ${f3(CROSSOVER.Eb)}): attention lowers layer 4 from ${f3(c.x0)} to ${f3(c.x)}. A biased on-centre helps weak inputs and spares or suppresses strong ones.` };
}
export const readout = (s) => { const c = cellOf(s); return `layer 4 ${f3(c.x0)} → ${f3(c.x)} · 2/3 u ${f3(c.u)} · ${c.layer23 ? '2/3 fires' : '2/3 silent'} (our model)`; };

export const HOLD = Object.freeze({
  id: 'loom', start: START, title: 'Prime, group, cross over',
  goal: 'Switch attention on with no input (layer 4 warms, nothing fires), add one flank then two (the grouping cell fires), then raise the input past the crossover where attention turns from enhancing to suppressing.',
  dials: Object.freeze([
    Object.freeze({ id: 'att', label: 'top-down attention (0 off, 1 on)', min: 0, max: 1, step: 1 }),
    Object.freeze({ id: 'flanks', label: 'collinear flanks', min: 0, max: 2, step: 1 }),
    Object.freeze({ id: 'Eb', label: 'bottom-up input E_b', min: 0, max: 4, step: 0.05 }),
  ]),
  judge, readout,
  layout: (s, prev, mix) => column('hd', s, { prev, mix }),
  labels: (s) => {
    const c = cellOf(s);
    return [
      { id: 'hd-a', text: s.att >= 0.5 ? 'attention: V2 layer 6 → 1 → 5 → 6 → 4' : 'attention off', at: [X + 1.2, Y0 + 1.3, 0.2], tone: s.att >= 0.5 ? 'gold' : 'dim', size: 'xs' },
      { id: 'hd-g', text: c.layer23 ? 'grouping cell fires' : 'grouping cell silent', at: [X, Y23 + 0.45, 0.4], tone: c.layer23 ? 'gold' : 'light', size: 'xs' },
      { id: 'hd-i', text: 'LGN input', at: [X + 0.5, FLOOR_Y + 0.3, 0.4], tone: 'light', size: 'xs' },
    ];
  },
  // the phone frames the column the dials move (layer 4, the grouping cell, its flanks, the attention path) with its labels
  camera: Object.freeze({ pos: [1.7, 0.4, 12.2], look: [1.7, 0.0, 0], span: 12, phone: Object.freeze({ look: [-1.6, 0.45, 0], span: 5.0 }) }),
});
