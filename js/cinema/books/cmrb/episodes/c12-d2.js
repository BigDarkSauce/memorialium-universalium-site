/**
 * Film c12, deep dive 2: "Feature tracking, Korte's laws and Ternus displays" (plan: coverage/s4.json c12d2, clusters
 * ch08.B, H, I). It branches from the scene "two-rivers".
 *   motion-forest     an ember leopard under leaf shadow: a short-range cell accumulates along its field (feature tracking)
 *   kortes-laws       a mill: pond (sustained) and race (transient) turn an AND gear; a funnel pools both polarities;
 *                     Korte's laws and V2 persistence
 *   ternus-explained  lamps on a stone shelf hand their glow over through smoke: element and group motion from transients
 * Every number is computed (js/core/cmrb/motion.js, c12-motion.js) and rounded half up; the field sizes, rates, threshold
 * and K = 1.6 spacings are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { floor, FY, FT, ownSet as set, slateUp as slate, rod, shelf, plinth, cam, phonedAt, lab, win, every, grid, clamp01, mix, hash, arrow, arrows, gauge, dial } from './c12-kit.js';
import { funnel } from '../../../../core/cinema/props.js';

const { f1, f2, f3, ms } = V;
const M = V.M;
const at = cam;
const MODEL = { up: 0.86 };
const TS = V.TERNUS_SHORT; const TL = V.TERNUS_LONG;
const dirWord = (d) => (d < 0 ? 'leftward' : 'rightward');

export const PLAY = Object.freeze({
  id: 'c12d2',
  title: 'Feature tracking, Korte\'s laws and Ternus displays',
  scenes: [
    {
      id: 'motion-forest', dur: 36, title: 'An ember leopard in leaf shadow',
      beats: [
        { at: 0.4, say: 'A leopard walks through moving leaf shadow: arrows flicker every way.' },
        { at: 4.6, say: 'Its outline moves truly, and feature tracking follows the outline.' },
        { at: 8.8, say: 'A short-range cell sums its inputs along a long, narrow field.' },
        { at: 13.0, say: `Moving along it, a contour stays s/v = 0.2 s: peak ${f3(V.ACC_ALIGNED)}.` },
        { at: 17.2, say: `Crossing it, d/v = 0.04 s: peak ${f3(V.ACC_CROSS)}, ${f1(V.ACC_ALIGNED / V.ACC_CROSS)} times weaker.` },
        { at: 21.4, say: 'Then the directions compete, and the aligned one wins.' },
        { at: 25.6, say: 'Short-range amplification, then competition, then long-range capture.' },
        { at: 30.0, say: 'Nothing predicts: the cell only sums what falls in its field.' },
      ],
      camera: phonedAt([at(0, [0.0, 0.9, 9.6], [0.0, 0.0, 0]), at(36, [0.5, 1.0, 9.8], [0.3, 0.0, 0])], [[0, [-1.2, -0.2, 0], 4.8], [8.8, [2.65, -0.55, 0], 3.6], [14.6, [-1.2, 1.85, -0.6], 4.0], [17.2, [2.65, -0.55, 0], 3.6], [18.8, [-1.2, 1.85, -0.6], 4.0], [21.4, [-1.6, -0.2, 0], 4.4], [25.6, [-1.2, 1.7, -0.7], 4.2], [30.0, [-1.6, -0.2, 0], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our cell: A = 10/s, I = 1, field 1° × 0.2°, v = 5°/s', ...MODEL },
    },
    {
      id: 'kortes-laws', dur: 40, title: 'A mill of pond, race and gears',
      beats: [
        { at: 0.4, say: 'Inside Motion BCS, sustained cells know orientation and contrast polarity.' },
        { at: 4.6, say: 'Transient cells fire ON when light rises, OFF when it falls.' },
        { at: 8.8, say: 'Level 4 multiplies the two: both must push, like an AND gear.' },
        { at: 13.0, say: `A dark-light edge moving left: transient ${V.EDGE.transient}, a ${dirWord(V.EDGE.direction)} gear turns.` },
        { at: 17.2, say: `Reverse the contrast: ${V.EDGE_REV.transient} fires, and the same ${dirWord(V.EDGE_REV.direction)} wheel turns.` },
        { at: 21.4, say: `Level 5 pools ${V.L5} channels: 2 polarities, 6 orientations, 2 eyes.` },
        { at: 25.6, say: 'Its Gaussian long-range filter sums them: that sum is the G-wave.' },
        { at: 29.8, say: 'Korte: the longest ISI that gives motion shrinks as flashes separate.' },
        { at: 34.0, say: 'Passive decay is far too fast; V2 persistence feeds MT instead.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.2, 10.2], [0.0, 0.0, 0], 10), at(40, [0.6, 1.3, 10.4], [0.4, 0.0, 0], 10)], [[0, [-3.1, -0.8, 0.4], 3.8], [9.8, [-0.3, 0.9, 0], 5.0], [13.0, [-1.2, -0.4, 0.2], 6.2], [21.4, [-0.3, 2.0, -0.6], 3.6], [23.2, [3.6, -0.2, 0], 3.0], [29.8, [-0.3, 1.8, -0.6], 4.0], [34.0, [3.5, 2.0, -0.8], 3.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }, { at: 30.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our count: 6 orientations; Korte\'s figures as stated', ...MODEL },
    },
    {
      id: 'ternus-explained', dur: 40, title: 'Lamps that hand over their glow',
      beats: [
        { at: 0.4, say: 'A Ternus display: three lamps, then the same three shifted one place.' },
        { at: 4.6, say: 'Short ISI: the middle two seem still, one lamp hops end to end.' },
        { at: 8.8, say: 'Long ISI: all three shift together. Group motion.' },
        { at: 13.0, say: 'Transient cells see only change: ON where light rises, OFF where it falls.' },
        { at: 17.2, say: `At 10 ms the shared lamps dim only ${f3(TS.delta)}: below threshold, silent.` },
        { at: 21.4, say: 'Only the ends signal: a G-wave over three places, needing K > 1.5.' },
        { at: 25.6, say: `At 200 ms they dim ${f3(TL.delta)}: three OFFs, three ONs; each trio peaks mid.` },
        { at: 29.8, say: 'Reverse the contrast and every lamp signals: group motion at any ISI.' },
        { at: 34.0, say: 'Attention shifts take equal times over different distances, like the half-time.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 9.8], [0.0, -0.1, 0]), at(40, [0.4, 1.2, 10.0], [0.2, -0.1, 0])], [[0, [0.0, -0.4, 0], 6.6], [17.2, [0.0, 2.35, -0.8], 5.6], [21.4, [0.0, -0.4, 0], 6.6], [25.6, [0.0, 2.35, -0.8], 5.6], [29.8, [0.0, -0.4, 0], 6.6], [34.0, [0.0, 2.35, -0.8], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }, { at: 34.2, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our display: A = 5/s, threshold 0.3, K = 1.6 spacings', ...MODEL },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8 (Motion BCS, Grossberg and Rudd 1992; Francis and Grossberg 1996); on Wikipedia, Ternus illusion (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Ternus_illusion',
  note: 'Our own drawings of the Ternus display and the Motion BCS levels. The accumulation and Ternus numbers are our toys of the stated mechanisms; Korte\'s figures are quoted as stated.',
});

export const ANCHORS = Object.freeze({
  domain: 'Mill and lamps',
  anchors: Object.freeze([
    Object.freeze({ noun: 'gear', shares: 'turns only when both drives push together' }),
    Object.freeze({ noun: 'funnel', shares: 'gathers many streams into one outlet' }),
    Object.freeze({ noun: 'lantern', shares: 'glows when lit and dims when snuffed' }),
  ]),
});

export const CAST = Object.freeze([
  part('feature tracking by accumulation', 'ember', 'ember', 'motion-forest',
    'a cell dx/dt = −Ax + I fed while a contour stays in its field: peak (I/A)(1 − e^(−A·dwell)), larger when the contour moves along the field', 'the sparks along an ember leopard\'s outline, each brighter where the last one landed',
    'c12d2.accumulate', 'Nothing in the cell predicts where the contour goes; it only sums what falls in its field.'),
  part('the Level 4 AND', 'gear', 'brass', 'kortes-laws',
    'D = S × T: a sustained polarity cell times a transient cell; the sign of the transient and the polarity fix the direction', 'a brass gear that turns only when the still pond and the rushing race push at once',
    'c12d2.and', 'Real cells time-average and compete; a rigid gear does neither.'),
  part('the Level 5 pool', 'funnel', 'iron', 'kortes-laws',
    'a direction cell sums 4n Level 4 channels (2 polarities × n orientations × 2 eyes), so it codes direction whatever the contrast', 'an iron funnel gathering every gear that turns the same way into one great wheel',
    'c12d2.pool', 'The funnel pours water; the filter sums signals through an elongated Gaussian kernel.'),
  part('Ternus by transients', 'lantern', 'brass', 'ternus-explained',
    'a shared position dims by 1 − e^(−A·ISI) during the gap; below the threshold it sends no transient: element motion; above it, group motion', 'lanterns on a shelf whose glow is handed through smoke only where one is lit or snuffed',
    'c12d2.ternus', 'Lanterns burn fuel and glow by themselves; the cells answer only to changes in their input.'),
]);

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Chord through the centre of an s × d field along a direction alphaDeg from its long side, found by bisection on "inside". */
function chord(s, d, alphaDeg) {
  const c = Math.cos((alphaDeg * Math.PI) / 180); const n = Math.sin((alphaDeg * Math.PI) / 180);
  const inside = (r) => Math.abs(r * c) <= s / 2 + 1e-15 && Math.abs(r * n) <= d / 2 + 1e-15;
  let lo = 0; let hi = s + d; for (let k = 0; k < 80; k += 1) { const m = 0.5 * (lo + hi); if (inside(m)) lo = m; else hi = m; }
  return 2 * lo;
}
/** The cell dx/dt = -A x + I while the contour is in the field, integrated by RK4 (gwave.integrateFlashes): its peak. */
const dwellPeak = (A, dwell) => { const run = V.W.integrateFlashes({ A, J: 1, T: dwell, ISI: 10, dt: 1e-4, tEnd: dwell + 2e-4 }); return run.x0[Math.round(dwell / 1e-4)]; };
/** Aligned against crossing for a field s long, d wide: '' when the RK4 peaks match the closed forms and aligned wins. */
function fieldFault(A, s, d, v) {
  const da = V.C.dwell({ s, d, v, alphaDeg: 0 }); const dc = V.C.dwell({ s, d, v, alphaDeg: 90 });
  if (Math.abs(da - chord(s, d, 0) / v) > 1e-12 || Math.abs(dc - chord(s, d, 90) / v) > 1e-12) return `dwell ${da}, ${dc} against the chords`;
  const al = dwellPeak(A, da); const cr = dwellPeak(A, dc);
  if (!near(al, V.C.accumulationPeak({ A, I: 1, dwell: da }), 1e-9) || !near(cr, V.C.accumulationPeak({ A, I: 1, dwell: dc }), 1e-9)) return `RK4 peaks ${al}, ${cr} against the closed form`;
  if (al > 1 / A + 1e-12) return 'above I/A';
  return al > cr ? '' : 'crossing beat aligned';
}
/** Luminance of a soft edge of polarity p (+1 dark-left/light-right) moving at velocity v through x = 0 at t = 0. */
const edgeLum = (x, t, p, v) => 1 / (1 + Math.exp((-p * (x - v * t)) / 0.1));
/** Sustained (local contrast |dL/dx|) and transient (dL/dt, signed) at a point, by central differences of the moving edge. */
const edgeSignals = (x, p, v) => { const h = 1e-5; return { S: Math.abs(edgeLum(x + h, 0, p, v) - edgeLum(x - h, 0, p, v)) / (2 * h), T: (edgeLum(x, h, p, v) - edgeLum(x, -h, p, v)) / (2 * h) }; };
/** The Level 4 cell a moving edge drives: '' when edgeDirection's transient is the simulated one and its code is the true direction. */
function level4Fault(p, v, table = (q) => M.edgeDirection(q)) {
  const { T } = edgeSignals(0, p, v); const e = table({ polarity: p, velocity: Math.sign(v) });
  if (e.transient !== (T > 0 ? 'ON' : 'OFF')) return `transient ${e.transient}, simulated dL/dt ${T}`;
  return e.direction === Math.sign(v) ? '' : 'Level 4 coded the wrong direction';
}
export const PROOFS = Object.freeze({
  'c12d2.accumulate': P('The outline\'s sparks grow brighter along the field than across it: for fields 1 or 0.6 long and 0.2 or 0.1 wide, speeds 2 to 10 and A 5 to 20, the dwell equals the field\'s chord through its centre found by bisection, divided by the speed (along: the length; across: the width); the cell dx/dt = −A x + I integrated by RK4 over that dwell peaks at accumulationPeak\'s (I/A)(1 − e^(−A·dwell)) (to 1e-9), never above I/A, and the contour moving along the field always outscores the one crossing it. Negative control: a field wider than long (length and width swapped) lets the crossing contour win, which the same check rejects.',
    () => control(every(grid([5, 10, 20], [1, 0.6], [0.2, 0.1], [2, 5, 10]), ([A, s, d, v]) => fieldFault(A, s, d, v) || true),
      () => fieldFault(10, 0.2, 1, 5) !== '', 'a field wider than long'),
  ),
  'c12d2.and': P('The gear turns only when both push: for soft edges of either polarity moving at ±1 or ±0.5 or standing still, sampled at the edge and 0.05 beside it, the sustained signal (local contrast) and the transient (dL/dt) are measured by finite differences of the moving luminance; their product is positive exactly when the edge moves, a sum fires for the still edge too, and for every moving edge edgeDirection\'s transient (ON or OFF) is the measured one and the Level 4 cell it names codes the true direction. Negative control: the sum, used as the gear, turns for a still edge, which the same check rejects.',
    () => control(every(grid([1, -1], [1, -1, 0.5, -0.5, 0], [0, 0.05]), ([p, v, x]) => {
      const { S, T } = edgeSignals(x, p, v); const prod = M.combine(S, Math.abs(T), 'product'); const sum = M.combine(S, Math.abs(T), 'sum');
      if ((prod > 1e-9) !== (v !== 0)) return `product ${prod} for velocity ${v}`;
      if (!(sum > 1e-9)) return 'the sum did not fire';
      return v === 0 ? true : level4Fault(p, v) || true;
    }), () => { const { S, T } = edgeSignals(0, 1, 0); return M.combine(S, Math.abs(T), 'sum') > 1e-9; }, 'a sum turning for a still edge'),
  ),
  'c12d2.pool': P('The funnel gathers 4n channels and loses no direction: enumerating 2 polarities × n orientations × 2 eyes gives exactly level5Channels(n) distinct channels, and for an edge moving either way the Level 4 cells driven by the measured transients of both contrast polarities (finite differences of the moving luminance) code the same true direction, so Level 5 pools them. Negative control: a Level 4 table that ignores polarity codes the wrong direction for one polarity, which the same check rejects.',
    () => control(every(grid([1, 2, 3, 4, 5, 6, 8, 10, 12, 16], [1, -1]), ([n, vel]) => {
      const set = new Set(); for (const p of [1, -1]) for (let o = 0; o < n; o += 1) for (const eye of ['L', 'R']) set.add(`${p}|${o}|${eye}`);
      if (set.size !== M.level5Channels(n)) return `${set.size} channels against ${M.level5Channels(n)}`;
      return level4Fault(1, vel) || level4Fault(-1, vel) || true;
    }), () => [1, -1].some((p) => level4Fault(p, 1, ({ polarity, velocity }) => { const e = M.edgeDirection({ polarity, velocity }); return { ...e, direction: e.transient === 'ON' ? -1 : 1 }; }) !== ''), 'a polarity-blind table'),
  ),
  'c12d2.ternus': P('The lanterns hand over by transients: for every ISI, the shared positions dim by 1 − e^(−A·ISI); below the threshold only the ends signal (element motion from 0 to 3), above it all three on each side do (group motion from 1 to 2), and with reversed contrast every ISI gives group motion; each wave is continuous at K = 1.6.',
    () => every(grid([0.005, 0.01, 0.02, 0.04, 0.06, 0.08, 0.1, 0.15, 0.2, 0.5], [false, true]), ([ISI, reverse]) => {
      const r = M.ternus({ ISI, reverse });
      if (!near(r.delta, 1 - Math.exp(-5 * ISI), 1e-12)) return 'delta';
      const element = !reverse && r.delta <= 0.3;
      if (element && !(r.kind === 'element' && near(r.start, 0, 1e-6) && near(r.end, 3, 1e-6))) return `expected element, got ${r.kind}`;
      if (!element && !(r.kind === 'group' && near(r.start, 1, 1e-6) && near(r.end, 2, 1e-6))) return `expected group, got ${r.kind}`;
      if (!r.continuous) return 'the wave leapt';
      return true;
    })),
});

// =============================================== motion forest ===========================================================
const LX = -1.6; const LY = FT + 0.45; // the leopard stands on the floor: its outline's lowest point touches it
const LEO = (l) => [LX + 0.12 * Math.sin(l * 1.6), LY, 0]; // the leopard walks on the spot; the shadows slide past
const SIGNAL = 'local motion signals: arrows drawn over the leopard, not things';
/** The leopard's outline: an ellipse with a head bump, as points about c. */
const outline = (c) => Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; const r = 1 + 0.25 * Math.max(0, Math.cos(a)) ** 6; return [c[0] + 0.9 * r * Math.cos(a), c[1] + 0.42 * r * Math.sin(a), c[2] + 0.05]; });
const FA = [1.5, 0.5, 0]; const FC = [3.1, 0.5, 0]; // below the slate, so the panes and their labels stay clear of it
const tmF = (l) => 0.2 * clamp01((l - 13.0) / 7);
const forestSet = set('mf', (l) => {
  const c = LEO(l); const tm = tmF(l);
  const xa = V.C.flashCell(Math.min(tm, 0.2), { A: 10, J: 1, T: 0.2 }); const xc = V.C.flashCell(Math.min(tm, 0.04), { A: 10, J: 1, T: 0.04 });
  const win2 = clamp01((l - 21.6) / 2);
  return [
    floor('mf-floor', { size: [12, 0.06, 5] }),
    { id: 'mf-leo', kind: 'cloud', material: 'ember', body: false, g: 700, k: 1.3, points: (j) => { const a = hash(j, 3) * Math.PI * 2; const r = Math.sqrt(hash(j, 5)); const spot = Math.floor(hash(j, 7) * 18); const sa = (spot / 18) * Math.PI * 2; const sr = 0.25 + 0.5 * hash(spot, 9); return [LX + 0.9 * sr * Math.cos(sa) + 0.12 * r * Math.cos(a), LY + 0.42 * sr * Math.sin(sa) + 0.12 * r * Math.sin(a), 0]; } },
    { id: 'mf-shade', kind: 'cloud', material: 'shadow', body: false, g: 500, k: 0.6, points: (j) => [-4 + hash(j, 11) * 8, 1.4 + hash(j, 13) * 1.2, -0.8 + hash(j, 17) * 0.4] },
    { id: 'mf-line', kind: 'tubes', material: 'brass', channel: 2, paths: [outline(c)], thick: 0.025, g: 160 },
    ...arrows('mf-flick', Array.from({ length: 10 }, (_, i) => ({ p: [c[0] - 0.6 + 0.13 * i, c[1] - 0.15 + 0.3 * ((i * 7) % 3) / 2, 0.12], deg: mix((i * 97 + Math.floor(l * 2) * 53) % 360, 0, win2), len: 0.22 })), { mat: 'chalk', g: 80 }).map((p) => ({ ...p, float: SIGNAL })),
    ...arrow('mf-true', [c[0] + 1.1, c[1], 0.12], 0, 0.5, { mat: 'gold' }),
    // two receptive fields: one along the motion, one across; a contour bar passes through each
    { id: 'mf-fa', kind: 'slab', material: 'glass', channel: 1, pos: FA, size: [1.0, 0.2, 0.04], g: 80, from: 1 },
    { id: 'mf-fc', kind: 'slab', material: 'glass', channel: 1, pos: FC, size: [0.2, 1.0, 0.04], g: 80, from: 1 },
    // each field is a glass pane on an iron rod
    ...rod('mf-standA', [FA[0], FA[1] - 0.06, -0.06], { from: 1 }),
    ...rod('mf-standC', [FC[0], FC[1] - 0.45, -0.06], { from: 1 }),
    gauge('mf-ga', [FA[0], FY, 0.3], xa, { scale: 14, mat: 'gold', thick: 0.12, from: 1 }),
    gauge('mf-gc', [FC[0], FY, 0.3], xc, { scale: 14, mat: 'iron', thick: 0.12, from: 1 }),
    ...slate('mf-slate', [-1.2, 2.0, -0.8], [
      { text: 'dx/dt = −A x + I   while inside', from: 1 },
      { text: `along:  0.1 (1 − e^(−10 · 0.2)) = ${f3(V.ACC_ALIGNED)}`, from: 1 },
      { text: `across: 0.1 (1 − e^(−10 · 0.04)) = ${f3(V.ACC_CROSS)}`, from: 1 },
      { text: 'amplify → compete → capture', from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('fa', 'field along the motion', [FA[0], FA[1] + 0.4, 0.3], { tone: 'light', size: 'xs', alpha: end(9.4) }),
  lab('fc', 'field across it', [FC[0], FC[1] + 0.7, 0.3], { tone: 'light', size: 'xs', alpha: end(9.8) }),
  lab('pk', `peaks ${f3(V.C.flashCell(Math.min(tmF(l), 0.2), { A: 10, J: 1, T: 0.2 }))} · ${f3(V.C.flashCell(Math.min(tmF(l), 0.04), { A: 10, J: 1, T: 0.04 }))}`, [1.0, FY + 1.55, 0.4], { tone: 'gold', size: 'sm', alpha: end(13.2) }),
  lab('brk', 'no arrow ahead of the spark: nothing predicts', [LX, LY + 0.85, 0.6], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
]);

// =============================================== Korte's laws ============================================================
const POND = [-3.2, -0.2, 0]; const RACE = [-3.0, -1.3, 1.05];
/** A stone basin on a column holding water whose surface is at c (r its radius). */
const basin = (id, c, r, { from } = {}) => [
  ...plinth(`${id}-col`, c[0], c[2], c[1] - 0.1, { floorY: FT, ...(from !== undefined ? { from } : {}) }),
  { id: `${id}-dish`, kind: 'lathe', material: 'stone', channel: 1, tint: '#6d655c', pos: [c[0], c[1] - 0.1, c[2]], profile: [[0, 0], [r + 0.06, 0], [r + 0.1, 0.15], [r + 0.04, 0.15], [r, 0.06], [0, 0.06]], g: 120, ...(from !== undefined ? { from } : {}) },
];
const FUN = [3.3, 0.15, 0]; const UPW = [3.3, 2.3, -1.3]; const GX = [-1.4, -0.5, 0.4, 1.3]; const GY = 0.4;
const GEARS = [{ pol: 1, tr: 'ON' }, { pol: 1, tr: 'OFF' }, { pol: -1, tr: 'ON' }, { pol: -1, tr: 'OFF' }];
const korteSet = set('kl', (l) => {
  const rev = l >= 17.2 && l < 21.4; const e = rev ? V.EDGE_REV : V.EDGE; const act = l >= 13.0 && l < 29.8;
  const live = GEARS.findIndex((g) => g.pol === e.level4.polarity && g.tr === e.transient);
  const late = l >= 30.0; const trickle = late ? 1 : 0;
  return [
    floor('kl-floor', { size: [12, 0.06, 5] }),
    ...basin('kl-pondBasin', POND, 0.7), ...basin('kl-raceBasin', RACE, 0.55),
    { id: 'kl-pond', kind: 'water', material: 'water', channel: 2, pos: POND, radius: 0.7, ripples: 1, g: 160 },
    { id: 'kl-race', kind: 'water', material: 'water', channel: 2, pos: RACE, radius: 0.55, ripples: 3, g: 160 },
    // the moving edge: a card of two tones carried behind the pond on its own rod
    { id: 'kl-edge', kind: 'slab', material: 'stone', channel: 1, tint: rev ? '#e8e2d4' : '#1c1a1e', pos: [POND[0] - 0.7 * ((l * 0.25) % 1), POND[1] + 0.35, -1.0], size: [0.7, 0.5, 0.04], g: 40, from: 1 },
    ...rod('kl-edgeRod', [POND[0] - 0.7 * ((l * 0.25) % 1), POND[1] + 0.2, -1.05], { from: 1 }),
    // the gears hang on axles from a wooden beam on two posts
    { id: 'kl-mill-beam', kind: 'bar', material: 'wood', channel: 1, a: [GX[0] - 0.45, GY + 0.55, -0.16], b: [GX[3] + 0.45, GY + 0.55, -0.16], thick: 0.05, g: 30 },
    ...[GX[0] - 0.45, GX[3] + 0.45].map((x, i) => ({ id: `kl-mill-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FT, -0.16], b: [x, GY + 0.55, -0.16], thick: 0.05, g: 30 })),
    ...[GX[0] - 0.45, GX[3] + 0.45].map((x, i) => ({ id: `kl-mill-foot${'LR'[i]}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, FT + 0.025, -0.16], size: [0.14, 0.05, 0.5], g: 12 })),
    ...GX.map((x, i) => ({ id: `kl-mill-axle${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, GY + 0.55, -0.16], b: [x, GY, -0.16], thick: 0.03, g: 12 })),
    ...GEARS.map((g, i) => ({ id: `kl-g${i}`, kind: 'gear', material: 'brass', channel: 2, pos: [GX[i], GY, 0], radius: 0.36, teeth: 10, angle: act && i === live ? l * 2.4 : 0, thick: 0.18, g: 160 })),
    // the iron funnel on a tripod pours into the great wheel, which turns on a post behind it
    ...funnel('kl-fun', { foot: FUN, height: 1.2, radius: 0.75, spout: 0.08, spoutH: 0.3, material: 'iron', from: 2 }).pieces,
    ...[0, Math.PI, 1.5 * Math.PI].map((a, i) => ({ id: `kl-tripod-leg${i}`, kind: 'bar', material: 'iron', channel: 1, a: [FUN[0] + 0.5 * Math.cos(a), FUN[1] + 0.8, FUN[2] + 0.5 * Math.sin(a)], b: [FUN[0] + (i < 2 ? 1.1 : 0.9) * Math.cos(a), FT, FUN[2] + (i < 2 ? 1.1 : 0.9) * Math.sin(a)], thick: 0.025, g: 24, from: 2 })),
    { id: 'kl-wheel', kind: 'gear', material: 'iron', channel: 2, pos: [FUN[0], -0.6, 0], radius: 0.65, teeth: 14, angle: act || late ? l * 1.2 : 0, thick: 0.22, g: 220, from: 2 },
    ...rod('kl-wheelPost', [FUN[0], -0.6, -0.16], { from: 2 }),
    ...basin('kl-upBasin', UPW, 0.5, { from: 3 }),
    { id: 'kl-up', kind: 'water', material: 'water', channel: 3, pos: UPW, radius: 0.5, ripples: 1, g: 80, from: 3 },
    { id: 'kl-ch', kind: 'tubes', material: 'thread', channel: 3, paths: [[[UPW[0], UPW[1] + 0.02, UPW[2] + 0.45], [UPW[0], 1.9, -0.6], [FUN[0], FUN[1] + 1.25, -0.25]]], thick: 0.03, g: 40, from: 3, alpha: Math.max(0.05, trickle), float: 'a trickle of water poured from the basin into the funnel' },
    ...slate('kl-slate', [-0.3, 2.1, -0.8], [
      { text: 'L4:  D = S(θ, polarity) × T(ON | OFF)', from: 1 },
      { text: `L5:  4n = ${V.L5} channels (n = 6)`, from: 2 },
      { text: 'Korte: max ISI falls as distance grows', from: 3 },
      { text: '~0.5 s small distances; > 350 ms in the model', from: 3 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const rev = l >= 17.2 && l < 21.4; const e = rev ? V.EDGE_REV : V.EDGE;
  return [
    lab('pond', 'pond: sustained cells', [POND[0], POND[1] + 0.85, 0.3], { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('race', 'race: ON fills, OFF drains', [RACE[0] - 1.0, RACE[1] - 0.15, RACE[2] + 0.4], { tone: 'light', size: 'xs', alpha: end(4.8) }),
    ...GEARS.map((g, i) => lab(`g${i}`, `${g.pol > 0 ? 'DL' : 'LD'} ${g.tr}`, [GX[i], GY - 0.55 - 0.18 * (i % 2), 0.5], { tone: 'dim', size: 'xs', alpha: end(9.2 + 0.2 * i) })),
    lab('e', `${rev ? 'light-dark' : 'dark-light'} edge moving left: ${e.transient} → ${dirWord(e.direction)}`, [-0.2, -0.95, 0.8], { tone: 'gold', size: 'sm', alpha: win(l, 13.2, 13.8, 21.0, 21.4) }),
    lab('w', 'one great wheel per direction', [FUN[0], -1.45, 0.5], { tone: 'light', size: 'xs', alpha: end(21.8) }),
    lab('v2', 'V2 boundary persistence keeps the wheel turning', [UPW[0], UPW[1] + 0.55, UPW[2]], { tone: 'gold', size: 'xs', alpha: end(34.2) }),
    lab('brk', 'cells time-average and compete; the upstream pond is a boundary signal, not water', [0, -1.95, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== Ternus explained ========================================================
const SX = (p) => -2.4 + p * 1.2; const SHELF = 1.1; const SMOKE = -0.6;
const isiAt = (l) => (l < 8.8 || (l >= 13.0 && l < 25.6) || l >= 34.0 ? 0.01 : 0.2);
const ternusSet = set('tx', (l) => {
  const isi = isiAt(l); const rev = l >= 29.8 && l < 34.0; const r = M.ternus({ ISI: isi, reverse: rev });
  const ph = (l % 2.4) / 2.4; const frame = ph < 0.45 ? 1 : ph >= 0.45 + isi * 2 ? 2 : 0; const lit = frame === 1 ? [0, 1, 2] : frame === 2 ? [1, 2, 3] : [];
  const u = clamp01((ph - 0.45) / 0.4); const wpos = mix(r.start, r.end, u * u * (3 - 2 * u));
  return [
    floor('tx-floor', { size: [12, 0.06, 5] }),
    ...shelf('tx-shelf', { x: [SX(1.5) - 2.5, SX(1.5) + 2.5], ys: [SHELF - 0.22], z: 0, d: 0.5, top: SHELF + 0.1, floorY: FT }),
    ...[0, 1, 2, 3].map((p) => ({ id: `tx-l${p}`, kind: 'bowl', material: 'brass', channel: 1, pos: [SX(p), SHELF - 0.08, 0], radius: 0.22, depth: 0.14, g: 60 })),
    { id: 'tx-flame', kind: 'spheres', material: 'gold', channel: 2, tint: rev ? '#3a3640' : '#ffcf6a', radius: 0.12, points: (lit.length ? lit : [0]).map((p) => [SX(p), SHELF - 0.03, 0]), g: 40, alpha: lit.length ? 1 : 0.02 },
    { id: 'tx-smoke', kind: 'cloud', material: 'smoke', body: false, g: 900, k: 0.7, points: (j) => [SX(-0.4) + hash(j, 3) * 4.8 * 1.0, SMOKE - 0.25 + hash(j, 5) * 0.5, -0.3 + hash(j, 7) * 0.6] },
    { id: 'tx-src', kind: 'spheres', material: 'gold', channel: 3, tint: '#ff9a4a', radius: 0.08, float: 'transient signals: glows in the smoke, not objects', points: [...r.from.map((p) => [SX(p), SMOKE, 0.3]), ...r.to.map((p) => [SX(p), SMOKE - 0.05, 0.36])], g: 30, from: 1 },
    { id: 'tx-glow', kind: 'spheres', material: 'brass', channel: 3, radius: 0.15, float: 'the G-wave summit: a glow carried through the smoke', points: [[SX(wpos), SMOKE + 0.05, 0.45]], g: 30, from: 1 },
    ...dial('tx-dial', [2.4, -1.0, 0.0], isi < 0.05 ? -0.8 : 0.8, { r: 0.36 }),
    ...rod('tx-dialPost', [2.4, -1.0, -0.08]),
    ...slate('tx-slate', [0.0, 2.35, -0.8], [
      { text: 'ON = [dI/dt]+,  OFF = [−dI/dt]+', from: 1 },
      { text: `ISI 10 ms: shared dim ${f3(TS.delta)} < 0.3  →  0 to 3`, from: 1 },
      { text: `ISI 200 ms: dim ${f3(TL.delta)} > 0.3  →  1 to 2`, from: 2 },
      { text: `three bells, K = 1: ${V.TERNUS_PROFILE.map(f3).join(' ')}`, from: 2 },
      { text: 'equal-time attention shifts (Remington and Pierce 1984)', from: 3 },
    ], { h: 0.14 }),
  ];
}, (l, end) => {
  const isi = isiAt(l); const rev = l >= 29.8 && l < 34.0; const r = M.ternus({ ISI: isi, reverse: rev });
  return [
    lab('isi', `ISI ${ms(isi, 0)} ms${rev ? ', reversed contrast' : ''}: ${r.kind} motion`, [1.0, -1.65, 0.6], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('sh', 'stone shelf: the display', [SX(-0.6), SHELF + 0.2, 0.3], { tone: 'light', size: 'xs', alpha: end(1.2) }),
    lab('sm', 'smoke: transient cells, glowing only at change', [SX(1.5), SMOKE - 0.55, 0.6], { tone: 'light', size: 'xs', alpha: end(13.4) }),
    lab('brk', 'no operator sets the speed; too far, and the beam blinks across', [0, -2.1, 0.8], { tone: 'dim', size: 'xs', alpha: end(34.4) }),
  ];
});

const SETS = Object.freeze({ 'motion-forest': forestSet, 'kortes-laws': korteSet, 'ternus-explained': ternusSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
