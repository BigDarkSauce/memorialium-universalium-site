/**
 * Film c15 (book cmrb): the station's hold, at the end of the merge-or-not scene (plan section 4, c15 "Hold"). The learner
 * moves a pin deeper behind the fixation pin (ΔZ in cm at Z = 1 m, I = 6.5 cm), chooses how many identical pins each eye sees,
 * and switches between the small and the large scale. Every number is computed by js/core/cmrb/stereo.js: the exact
 * disparity I·ΔZ/(Z(Z+ΔZ)) beside its approximation, the beads that survive on each line of sight (planeSupport, survivors),
 * and whether two Gaussian heaps D = δ apart make one summit (fusion) or two (rivalry).
 */
import { block, lab, txt, lanternOn as lantern, threads, pin, funnelUp as funnel, plotFn, heap, FLOOR_Y } from './c15-kit.js';
import { planeSupport, survivors, sizeDisparity } from '../../../../core/cmrb/stereo.js';
import { sumAt } from '../../../../core/cmrb/gauss.js';
import { holdState, HOLD_SIGMA, f2 } from './c15-values.js';

const TY = FLOOR_Y + 0.32; const LX = 0.5; const PX0 = -2.7;
const PIN_Z0 = -0.9; const CM = 0.12; // drawing: 1 cm of depth is 0.16 units (exaggerated)
const fuseWord = (r) => (r.fuses ? 'fuses' : 'rivals');

/**
 * The two eyes' profiles for disparity D (arcmin) at width sigma, as a gold curve over a heap of sand poured by the two
 * funnels (the hold re-forms its grains: the heap takes the summed profile as the dials move), at world x c, scaled to fit
 * 3.2 units, with a marker on every summit.
 */
function holdPile(D, sigma, c, name) {
  const comps = [{ mu: -D / 2, sigma }, { mu: D / 2, sigma }]; const xr = Math.max(D / 2 + 3 * sigma, 2); const s = 1.6 / xr;
  const top = Math.max(sumAt(comps, 0), sumAt(comps, D / 2)); const r = sizeDisparity({ D, sigma });
  return [
    heap('hd-heap', (x) => sumAt(comps, (x - c) / s) / top, c - 1.6, c + 1.6, TY, 1.2, 0.2, { g: 1400, depth: 0.5 }),
    plotFn('hd-cv', (x) => sumAt(comps, x) / top, { o: [c - 1.6, TY, 0.5], w: 3.2, h: 1.2, xr: [-xr, xr], yr: [0, 1], mat: 'brass', tint: '#ffd36b', thick: 0.04 }),
    ...r.peaks.map((x, k) => ({ id: `hd-mk${k}`, kind: 'slab', material: r.fuses ? 'stone' : 'glass', channel: 2, pos: [c + x * s, TY + 1.2 * (sumAt(comps, x) / top) + 0.14, 0.5], size: [0.14, 0.22, 0.14], g: 30 })),
    ...funnel('hd-fL', [c - (D / 2) * s, TY + 1.9, 0.5]), ...funnel('hd-fR', [c + (D / 2) * s, TY + 1.9, 0.5]),
    // the heap lies on a stone table; the funnels are clipped to an iron rail behind them, on two posts on the table
    block('hd-table', c, 0.3, TY - 0.01, 3.9, 1.2, { tint: '#3a332c' }),
    { id: 'hd-rail', kind: 'bar', material: 'iron', channel: 1, a: [c - 1.75, TY + 1.9, 0.23], b: [c + 1.75, TY + 1.9, 0.23], thick: 0.03, g: 40 },
    ...[-1.75, 1.75].map((dx, i) => ({ id: `hd-rail-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [c + dx, TY - 0.01, 0.23], b: [c + dx, TY + 1.93, 0.23], thick: 0.035, g: 30 })),
    { ...txt(name, [c, TY - 0.22, 1.0], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'hd-sc' },
  ];
}

export const HOLD = Object.freeze({
  id: 'lanterns',
  grains: true,
  title: 'Your turn: two lanterns, beads and two scales',
  goal: 'Move the pin until the large scale fuses it but the small scale rivals, with three or more pins per eye.',
  start: Object.freeze({ dZ: 0.25, n: 1, scale: 0 }),
  camera: Object.freeze({ pos: [0.0, 1.9, 9.6], look: [0, 0.1, 0], phone: Object.freeze({ look: [-1.2, 0.5, 0], span: 6.6 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'dZ', label: 'pin behind fixation, ΔZ', min: 0, max: 6, step: 0.25, unit: 'cm' }),
    Object.freeze({ id: 'n', label: 'identical pins per eye', min: 1, max: 4, step: 1 }),
    Object.freeze({ id: 'scale', label: 'scale (0 small σ = 0.5′, 1 large σ = 2′)', min: 0, max: 1, step: 1 }),
  ]),
  judge: (s) => judge(s),
  readout: (s) => {
    const h = holdState(s);
    return `δ ${f2(h.d.exactArcmin)}′ exact (I·ΔZ/Z² ≈ ${f2(h.d.approxArcmin)}′) · beads ${h.cand.total}, kept ${h.cand.correct} · small: ${fuseWord(h.sm)} · large: ${fuseWord(h.lg)}`;
  },
  layout: (s) => layout(s),
  labels: (s) => {
    const h = holdState(s);
    return [
      lab('hd-d', `δ = ${f2(h.d.exactArcmin)}′ (≈ ${f2(h.d.approxArcmin)}′ by I·ΔZ/Z²)`, [LX, TY + 0.9, -1.0], { tone: 'gold', size: 'sm' }),
      lab('hd-f', h.shown.fuses ? 'one summit: the eyes fuse' : 'two summits: rivalry', [PX0, TY + 2.5, 0], { tone: h.shown.fuses ? 'gold' : 'ember', size: 'sm' }),
    ];
  },
});

export function judge(s) {
  const h = holdState(s);
  if (h.n < 3) return { won: false, say: `${h.cand.total} crossing${h.cand.total > 1 ? 's' : ''} for ${h.n} pin${h.n > 1 ? 's' : ''}: give each eye three or more.` };
  if (h.D <= 2 * HOLD_SIGMA.small) return { won: false, say: `δ = ${f2(h.D)}′ is within 2σ = ${f2(2 * HOLD_SIGMA.small)}′ of the small scale: both scales fuse. Move the pin deeper.` };
  if (h.D > 2 * HOLD_SIGMA.large) return { won: false, say: `δ = ${f2(h.D)}′ is beyond 2σ = ${f2(2 * HOLD_SIGMA.large)}′: even the large scale rivals. Bring the pin nearer.` };
  return { won: true, say: `δ = ${f2(h.D)}′: the large scale fuses (one summit), the small scale rivals (two), and ${h.cand.correct} of ${h.cand.total} beads keep their threads.` };
}

function layout(s) {
  const h = holdState(s); const pinZ = PIN_Z0 - CM * s.dZ * 2;
  const lamps = [[LX - 0.6, FLOOR_Y, 0.5], [LX + 0.6, FLOOR_Y, 0.5]];
  const out = [
    ...lantern('hd-L', lamps[0], { h: 0.3 }), ...lantern('hd-R', lamps[1], { h: 0.3 }),
    pin('hd-fix', [LX, FLOOR_Y, PIN_Z0]), pin('hd-pin', [LX + 0.02, FLOOR_Y, pinZ]),
    threads('hd-th', lamps.flatMap((e) => [[[e[0], TY, e[2]], [LX, TY, PIN_Z0]], [[e[0], TY, e[2]], [LX + 0.02, TY, pinZ]]])),
    ...holdPile(Math.max(h.D, 1e-3), h.sigma, PX0, s.scale ? 'large scale, σ = 2′' : 'small scale, σ = 0.5′'),
  ];
  // the bead grid of n pins per eye: x horizontal, d vertical; survivors in gold
  const n = h.n; const strength = planeSupport(h.ms); const keep = survivors(h.ms, strength);
  const pts = (want) => h.ms.filter((_, k) => keep[k] === want).map((m) => [LX + 0.4 * (m.x - (n - 1) / 2), 1.7 + 0.28 * m.d, -1.2]);
  const gold = pts(true); const glass = pts(false);
  if (gold.length) out.push({ id: 'hd-gold', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: gold, g: 30 });
  if (glass.length) out.push({ id: 'hd-glass', kind: 'spheres', material: 'glass', channel: 2, radius: 0.06, points: glass, g: 30, alpha: 0.5 });
  out.push({ ...txt(`${h.cand.total} beads, ${h.cand.correct} kept`, [LX, 1.7 - 0.28 * n - 0.3, -1.1], { h: 0.17, ink: 'gold' }), id: 'hd-bt' });
  return out;
}
