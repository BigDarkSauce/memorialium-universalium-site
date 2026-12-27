/**
 * Film c22 (book cmrb): the station's hold (plan section 4, c22 "Hold"): a flag of cells on a stretching rubber sheet above a
 * row of fires made of the same tissue. The learner grows the tissue (12, 24, 48 flag cells; 30, 60, 120 fire cells), turns
 * the input up (k = 1 to 10) and chooses how each cell reads its activity: by its ratio to the most active cell (the shunting
 * reading, morph.js flag) or by thresholds fixed for 12 cells (morph.js absoluteFlag). The fire is Gierer-Meinhardt as
 * corrected (morph.js gmSimulate, run at load in ./c22-values.js): it keeps its own wavelength, so it adds peaks. Pure.
 */
import { flagSheet, fireRow, board, clamp01 } from './c22-kit.js';
import { holdState, f0 } from './c22-values.js';

export const START = Object.freeze({ grow: 0, k: 1, read: 0 });
export const stateOf = holdState;
const bandsText = (b) => b.join('-');

/** The flag and the fire for state s (the sheet's width eased from prev to s by mix); the flag on its easel behind the fire's bank. */
const CW = 1.8; // world width of 12 cells
export function flagPieces(prefix, s, { prev = s, mix = 1 } = {}) {
  const c = stateOf(s); const p = stateOf(prev);
  const w = CW * 2 ** p.g + (CW * 2 ** c.g - CW * 2 ** p.g) * clamp01(mix);
  return [
    ...flagSheet(`${prefix}-fl`, [0, 1.3, -0.35], c.shown.colours, { w: Math.min(7.2, w), hgt: 1.3 }),
    ...fireRow(`${prefix}-fr`, c.gm.x, c.gm.y, { base: -1.35, x0: -Math.min(3.6, w / 2), x1: Math.min(3.6, w / 2), smoke: false }),
    ...board(`${prefix}-sl`, [0, -0.2, 0.5], [
      { text: `${c.n} cells, input ×${f0(c.k)}, ${c.read} reading: bands ${bandsText(c.shown.bands)}`, ink: c.shown.bands.every((b) => b === c.n / 3) ? 'gold' : 'chalk' },
      { text: `the same tissue as fire: ${c.gmN} cells, ${c.gm.count} peaks` },
    ], { h: 0.2 }),
  ];
}

export function judge(s) {
  const c = stateOf(s); const thirds = c.shown.bands.every((b) => b === c.n / 3);
  if (c.g < 2) return { won: false, say: `${c.n} cells: bands ${bandsText(c.shown.bands)}, fire ${c.gm.count} peaks. Grow the tissue to 48 cells (first dial).` };
  if (c.read === 'absolute') return { won: false, say: `Thresholds fixed for 12 cells give ${bandsText(c.abs.bands)}: the blue band is lost. Switch to the ratio reading (third dial).` };
  if (c.k < 5) return { won: false, say: `48 cells keep ${bandsText(c.flag.bands)}. Now turn the input up past 5 (second dial): does the flag care?` };
  return { won: thirds, say: thirds ? `48 cells at input ×${f0(c.k)}: still ${bandsText(c.flag.bands)}. The flag keeps its proportions; the fire went from 3 peaks to ${c.gm.count}.` : `Bands ${bandsText(c.flag.bands)}.` };
}
export const readout = (s) => { const c = stateOf(s); return `${c.n} cells: ratio ${bandsText(c.flag.bands)}, absolute ${bandsText(c.abs.bands)}; fire ${c.gm.count} peaks`; };

export const HOLD = Object.freeze({
  id: 'flag', start: START, title: 'Grow the flag, watch the fire',
  goal: 'Grow the tissue to 48 cells and turn the input up past 5 while the cells read ratios: the flag keeps its thirds, while the fire of the same tissue only adds peaks. Try the absolute reading to see the flag fail.',
  dials: Object.freeze([
    Object.freeze({ id: 'grow', label: 'doublings of the tissue (0: 12 cells, 1: 24, 2: 48)', min: 0, max: 2, step: 1 }),
    Object.freeze({ id: 'k', label: 'input strength ×k', min: 1, max: 10, step: 1 }),
    Object.freeze({ id: 'read', label: 'reading: 0 ratio, 1 absolute', min: 0, max: 1, step: 1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix) => flagPieces('yf', s, { prev, mix }),
  labels: (s) => {
    const c = stateOf(s);
    return [
      { id: 'yf-a', text: c.read === 'ratio' ? 'each cell compares itself with the whole' : 'each cell obeys thresholds set for 12 cells', at: [0, 2.3, 0.3], tone: c.read === 'ratio' ? 'gold' : 'ember', size: 'xs' },
      { id: 'yf-b', text: 'Gierer-Meinhardt: its own wavelength', at: [0, -1.85, 0.6], tone: 'light', size: 'xs' },
    ];
  },
  camera: Object.freeze({ pos: [0, 0.4, 11.6], look: [0, 0.2, 0], span: 11.5, phone: Object.freeze({ look: [0, 0.3, 0], span: 7.6 }) }),
});
