/**
 * Film gf09's interactive hold, "Measure both worlds" (plan section 4, gf09 "Hold"): two dials, one per model. The disk dial
 * sets r for the triangle 0, r, r turned 60° in the Poincaré disk; the globe dial sets the latitude of the two lower corners of
 * the triangle pole, (lat, 0°), (lat, 90°) on the globe. Readouts are computed live (gf09-cinema.holdSums through
 * models.diskTriangle and geometry.sphericalAngles). The film resumes once the disk's sum is below 120° and the globe's above
 * 240° (gf09-cinema.holdWon). Pure: pieces are functions of (state, prev, mix).
 */
import { holdSums, holdWon, HOLD_GOAL } from '../../../../core/gebf/gf09-cinema.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { floor, txt, GROUND, globeFrame, globe, globeArc, diskFrame, disk, diskTube, diskDots, segment } from './gf09-kit.js';
import { HOLD_START } from './gf09-values.js';

export const START = HOLD_START;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'r', label: 'disk: how far the corners sit from the centre, r', min: 0.05, max: 0.95, step: 0.01 }),
  Object.freeze({ id: 'lat', label: 'globe: latitude of the two lower corners, in degrees', min: 0, max: 80, step: 1 }),
]);
const D = diskFrame([-3.7, -0.25, 0], 1.25);
const G = globeFrame([-0.7, -0.15, 0], 1.0, 20, 45);
const deg = (x) => `${fmt(x, 3)}°`;

export function judge(s) {
  const h = holdSums(s);
  if (holdWon(s)) return { won: true, say: `The disk's triangle sums to ${deg(h.disk.sum)}, below ${HOLD_GOAL.diskBelow}°; the globe's to ${deg(h.globe.sum)}, above ${HOLD_GOAL.globeAbove}°. The disk keeps Euclid\'s other four postulates; the globe has to change some of them, since two opposite points share endlessly many lines.` };
  const need = [];
  if (h.disk.sum >= HOLD_GOAL.diskBelow) need.push(`move the disk's corners out toward the rim (now ${deg(h.disk.sum)})`);
  if (h.globe.sum <= HOLD_GOAL.globeAbove) need.push(`bring the globe's corners down toward the equator (now ${deg(h.globe.sum)})`);
  return { won: false, say: `Still to do: ${need.join('; ')}.` };
}
export const readout = (s) => { const h = holdSums(s); return `disk: ${h.disk.angles.map(deg).join(' + ')} = ${deg(h.disk.sum)} · globe: ${h.globe.angles.map(deg).join(' + ')} = ${deg(h.globe.sum)}`; };

export function layout(state, prev = state, mix = 1) {
  const m = Math.min(1, Math.max(0, mix)); const s = { r: prev.r + (state.r - prev.r) * m, lat: prev.lat + (state.lat - prev.lat) * m };
  const h = holdSums(s); const r = s.r; const tri = [[0, 0], [r, 0], [r * Math.cos(Math.PI / 3), r * Math.sin(Math.PI / 3)]];
  const won = holdWon(s);
  return [
    floor('ho-floor'),
    ...disk('hodisk', D),
    diskTube('ho-tri', D, [...segment(tri[0], tri[1]), ...segment(tri[1], tri[2]), ...segment(tri[2], tri[0])], { material: 'brass', channel: 1, thick: 0.03 }),
    diskDots('ho-vx', D, tri),
    ...globe('hoglobe', G),
    { id: 'ho-gtri', kind: 'tubes', material: 'brass', channel: 1, paths: [[...globeArc(G, [90, 0], [s.lat, 0]), ...globeArc(G, [s.lat, 0], [s.lat, 90]), ...globeArc(G, [s.lat, 90], [90, 0])]], thick: 0.03, g: 80, float: 'a triangle drawn on the globe' },
    txt('ho-dsum', `disk: ${deg(h.disk.sum)}`, [D.c[0], GROUND + 3.15, 0], { h: 0.2, ink: h.disk.sum < HOLD_GOAL.diskBelow ? 'gold' : 'chalk' }),
    txt('ho-gsum', `globe: ${deg(h.globe.sum)}`, [G.c[0], GROUND + 3.15, 0], { h: 0.2, ink: h.globe.sum > HOLD_GOAL.globeAbove ? 'gold' : 'chalk' }),
    txt('ho-goal', `goal: below ${HOLD_GOAL.diskBelow}°, above ${HOLD_GOAL.globeAbove}°`, [(D.c[0] + G.c[0]) / 2, GROUND + 3.6, 0], { h: 0.18, ink: won ? 'gold' : 'chalk' }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'measure', start: START, dials: DIALS, layout, judge, readout, title: 'Measure both worlds',
  goal: `Turn the dials until the disk's triangle sums below ${HOLD_GOAL.diskBelow}° and the globe's above ${HOLD_GOAL.globeAbove}°.`,
  camera: Object.freeze({ pos: [-1.0, 0.9, 9.6], look: [-1.0, -0.1, 0], span: 8.6, phone: Object.freeze({ look: [-2.2, 0.0, 0], span: 6.8 }) }),
});
