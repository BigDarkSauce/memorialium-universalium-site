/**
 * Film gf05's interactive hold, "Seat four beads" (plan section 4, gf05 "Hold"): at the end of `count` four beads hang over
 * four glass funnels and four gold cups wait below. The learner turns each funnel (one dial per bead: which cup it pours
 * into), 4^4 = 256 settings; each cup's lamp shows its count (green one, rust two or more, dark empty). The film resumes
 * only when the setting is a bijection (sets.isBijective, through gf05-cinema.js seat): 24 of the 256. The goal is
 * computed, never asserted. Pure: every piece is a function of (state, prev, mix, time).
 */
import { funnel, chute, cup, beads, slate, tag } from './gf05-kit.js';
import { C, SEAT } from './gf05-values.js';

export const START = Object.freeze({ b0: 0, b1: 0, b2: 1, b3: 1 });
export const DIALS = Object.freeze([0, 1, 2, 3].map((i) => Object.freeze({ id: `b${i}`, label: `bead ${i + 1} pours into cup`, min: 0, max: 3, step: 1 })));
const fOf = (s) => [0, 1, 2, 3].map((i) => Math.min(3, Math.max(0, Math.round(s[`b${i}`] ?? 0))));

const X0 = -1.65; const DX = 1.1; const TOP = 1.7; const MOUTH = 1.35; const NECK = 0.65; const CUP_Y = -0.9;
const cx = (j) => X0 + j * DX;

export function judge(s) {
  const f = fOf(s); const v = C.seat(f);
  if (v.bijective) return { won: true, say: `A bijection: every cup holds exactly one bead (${f.map((y) => y + 1).join(', ')}). It is one of the ${SEAT.bijections} among all ${SEAT.settings} settings.` };
  return { won: false, say: `${v.shared} cup${v.shared === 1 ? '' : 's'} shared and ${v.empty} empty. With four beads and four cups, a shared cup always leaves one empty.` };
}

export const readout = (s) => { const f = fOf(s); const v = C.seat(f); return `cups hold ${v.counts.join(' · ')} · bijection: ${v.bijective ? 'yes' : 'no'} · ${SEAT.bijections} of ${SEAT.settings} settings are bijections`; };

export function layout(state, prev = state, mix = 1) {
  const f = fOf(state); const g = fOf(prev); const v = C.seat(f); const m = Math.min(1, Math.max(0, mix));
  const target = (i) => cx(g[i]) + (cx(f[i]) - cx(g[i])) * m;
  const fill = [0, 0, 0, 0];
  const pts = f.map((y) => { const k = fill[y]; fill[y] += 1; return [cx(y) + (k - (v.counts[y] - 1) / 2) * 0.18, CUP_Y + 0.12, 0]; });
  return [
    ...[0, 1, 2, 3].flatMap((i) => funnel(`ho-f${i}`, [cx(i), MOUTH, 0], 0.24, { depth: MOUTH - NECK })),
    ...[0, 1, 2, 3].map((i) => chute(`ho-c${i}`, [cx(i), NECK, 0], [target(i), CUP_Y + 0.27, 0])),
    ...[0, 1, 2, 3].flatMap((j) => cup(`ho-u${j}`, [cx(j), CUP_Y, 0], v.counts[j], { r: 0.28 })),
    beads('ho-b', m < 1 ? [0, 1, 2, 3].map((i) => [cx(i), TOP, 0]) : pts, { r: 0.11 }),
    ...tag(slate([0, 2.3, -0.2], [v.bijective ? 'one bead in every cup' : `cups: ${v.counts.join(' ')}`], { h: 0.2, ink: v.bijective ? 'gold' : 'chalk' }), 'ho-s'),
  ];
}

export function labels(state) {
  const v = C.seat(fOf(state));
  return [0, 1, 2, 3].map((j) => ({ id: `ho-n${j}`, text: `cup ${j}: ${v.counts[j]}`, at: [cx(j), CUP_Y - 0.55, 0.4], tone: v.counts[j] === 1 ? 'gold' : 'light', size: 'xs' }));
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'seat', start: START, dials: DIALS, title: 'Seat four beads',
  goal: 'Turn the four funnels so that every gold cup receives exactly one bead: a bijection from beads to cups.',
  judge, readout, layout, labels,
  camera: Object.freeze({ pos: [0, 0.4, 9.6], look: [0, 0.2, 0], span: 7 }),
});
