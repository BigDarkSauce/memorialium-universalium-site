/**
 * Film c06 (book cmrb): the station's hold, in the mill scene (plan section 4, c06 "Hold"). The learner turns two dials: the
 * light on the whole display, and extra light on the disk alone. The four rooms redraw the disk and annulus run through the
 * mill (js/core/cmrb/c06-surface.js diskAnnulus, which calls filling.mill): raising the whole light leaves the disk's filled-in
 * level where it was (constancy); lighting the disk alone lifts it (contrast). Every number is computed; the display is ours.
 */
import { diskAnnulus } from '../../../../core/cmrb/c06-surface.js';
import { strip, ticks, lab } from './c06-kit.js';
import { f1, f3, grey } from './c06-values.js';
import { millBase } from './c06-sets2.js';

const RX = [-3.9, -1.3, 1.3, 3.9]; const RY = 0.55; const RZ = -0.7; const MW = 2.1; const MH = 1.25;
const sp = (x) => [x, RY, RZ + 0.06];
const BASE = diskAnnulus({ whole: 1, delta: 400 }).level;

/** The run for a state: the whole light, and the disk's extra light as a multiple of it. */
export const holdRun = (s) => diskAnnulus({ whole: s.whole, disk: s.whole * s.extra, delta: 400 });

export const MILL_HOLD = Object.freeze({
  id: 'disk-lamp',
  title: 'Your turn: light the disk',
  goal: 'Raise the whole light tenfold or more and watch the disk\'s level; then add light to the disk alone.',
  start: Object.freeze({ whole: 1, extra: 0 }),
  camera: Object.freeze({ pos: [2.3, 1.2, 12.6], look: [2.3, 0.4, 0], phone: Object.freeze({ look: [2.4, 0.0, 0], span: 5.4 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'whole', label: 'light on the whole display (×)', min: 1, max: 100, step: 1 }),
    Object.freeze({ id: 'extra', label: 'extra light on the disk alone (× the whole)', min: 0, max: 2, step: 0.05 }),
  ]),
  judge: (s) => {
    const r = holdRun(s); const ch = (100 * (r.level - BASE)) / BASE;
    if (s.whole < 10) return { won: false, say: `Disk level ${f3(r.level)}. Raise the whole light past ×10.` };
    return { won: true, say: s.extra === 0 ? `Light ×${s.whole}: the disk stays at ${f3(r.level)} (${f1(ch)}% from ${f3(BASE)}): constancy.` : `Disk lit alone: its level is ${f3(r.level)}, ${f1(ch)}% above ${f3(BASE)}: contrast.` };
  },
  readout: (s) => { const r = holdRun(s); return `disk ${f3(r.level)} · annulus ${f3(r.ring)} · even-light disk ${f3(BASE)}`; },
  layout: (s, prev, mix) => {
    const w = prev.whole + (s.whole - prev.whole) * mix; const e = prev.extra + (s.extra - prev.extra) * mix;
    const r = holdRun({ whole: w, extra: e }); const top = Math.max(...r.stimulus);
    return [
      ...millBase(0),
      ...strip(sp(RX[0]), r.stimulus.map((v) => v / top), { w: MW, h: MH, scale: 1.0, base: 'foot', board: false, every: 2 }),
      ...strip(sp(RX[1]), r.run.feature, { w: MW, h: MH, scale: 6, board: false, every: 2 }),
      ...ticks(sp(RX[2]), r.run.walls, 120, { w: MW, h: MH, mat: 'brass' }),
      ...strip(sp(RX[3]), r.run.output, { w: MW, h: MH, scale: 0.13, board: false, every: 2 }),
      { id: 'hd-ann', kind: 'disc', material: 'stone', channel: 1, tint: grey(r.ring, -1.5, 1.5), pos: [0.6, -1.5, 1.5], radius: 0.5, thick: 0.05 },
      { id: 'hd-disk', kind: 'disc', material: 'stone', channel: 1, tint: grey(r.level, -1, 3), pos: [0.6, -1.5, 1.56], radius: 0.24, thick: 0.05 },
    ];
  },
  labels: (s) => {
    const r = holdRun(s);
    return [
      lab('hl', `light ×${s.whole}, disk +${f1(100 * s.extra)}%`, [RX[0], 1.95, RZ], { tone: 'light', size: 'sm' }),
      lab('hd', `the disk fills to ${f3(r.level)}`, [RX[3], 1.95, RZ], { tone: 'gold', size: 'sm' }),
      lab('hs', 'the stimulus strip is drawn scaled to its own top', [RX[0] + 0.5, -0.35, RZ], { tone: 'dim', size: 'xs' }),
    ];
  },
});
