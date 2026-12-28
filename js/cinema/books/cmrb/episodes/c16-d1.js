/**
 * Film c16, deep dive 1: "Velocity profiles, VAM calibration and Newtonian forces" (plan: coverage/s5.json c16d1, clusters
 * ch12.E, F, G). It branches from the scene "yoke".
 *   velocity-profiles-1  honey poured from two ladles: size invariance of the full VITE, (x, V) -> (k x, k V)
 *   velocity-profiles-2  the chalk board: the symmetry ratio rises with speed (0.445 to 0.683); the toy keeps 0.421
 *   velocity-profiles-3  a ladle swung to a second cup mid-pour: switching amplification, the book's 2.3
 *   vam-calibrating      a balance trued by a file: VAM mismatch learning, dz/dt = -eps T D (our law)
 *   platonic-plans       a puppet's iron plan rod, pulleys and springs: OPV against PPV, FLETE's length and tension
 * Every number is computed (js/core/cmrb/motor.js, c16-toys.js) and rounded half up.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A, G } from '../palettes/kit.js';
import * as V from './c16-values.js';
import * as M from '../../../../core/cmrb/motor.js';
import * as T from '../../../../core/cmrb/c16-toys.js';
import { floor, FY, ownSet as set, lab, win, every, clamp01, mix, hash, ease, plotOn as plot, polyline, speedPts, stepOf, camAt as cam, phonedAt, rod, FT, slateOn, easel, plinth } from './c16-kit.js';

const { f1, f2, f3 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const HONEY = '#d99a2b';

export const ANCHORS = G('Kitchen and workshop', A('cup', 'a vessel that fills as the pour runs on'), A('slate', 'a board where the computed curves are chalked'), A('balance', 'two pans that sit level only when they agree'), A('file', 'a tool that takes away until the beam is level'));

const SR_TXT = V.SR_RUNS.map((r) => f3(r.SR));
const RATIO = V.SIZE2.peak / V.SIZE1.peak;

export const PLAY = Object.freeze({
  id: 'c16d1',
  title: 'Velocity profiles, VAM calibration and Newtonian forces',
  scenes: [
    {
      id: 'velocity-profiles-1', dur: 34, title: 'Two ladles, one curve',
      beats: [
        { at: 0.4, say: 'The full VITE keeps a stage V between T − P and the integrator.' },
        { at: 4.6, say: 'dV/dt = α(−V + T − P), dP/dt = G[V]+: Bullock and Grossberg, 1988.' },
        { at: 8.8, say: 'Scale x and V by k: α(−kV + kx) = k α(−V + x).' },
        { at: 13.0, say: 'And [kV]+ = k[V]+: rectification commutes with stretching.' },
        { at: 17.2, say: 'So a reach k times longer is the same curve, k times taller.' },
        { at: 21.4, say: `α = 30, G = 20t: peaks ${f3(V.SIZE1.peak)} and ${f3(V.SIZE2.peak)}, ratio ${f3(RATIO)}, same moment.` },
        { at: 25.6, say: 'The book\'s Figure 12.5 reads near 69 and 208: about three.' },
        { at: 29.8, say: 'Honey obeys gravity; the arm obeys dP/dt = G[V]+. Trust the chalk.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10), cam(17, [0.5, 1.3, 9.6], [0.2, 0.05, 0], 10), cam(34, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10)], [[0, [-2.4, 0.3, 0.4], 4.4], [4.6, [-2.4, 0.9, -0.6], 4.6], [17.2, [2.5, 0.75, -0.6], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 8.9, dur: 0.8, stagger: 0.2 }, { at: 13.1, dur: 0.8, stagger: 0.2 }, { at: 21.5, dur: 1.0, stagger: 0.2 }, { at: 29.9, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our runs: α = 30, G = 20 t', up: 0.86 },
    },
    {
      id: 'velocity-profiles-2', dur: 36, title: 'Curves on a slate',
      beats: [
        { at: 0.4, say: 'Symmetry ratio: time to half the distance over time to 98%.' },
        { at: 4.6, say: 'A perfect bell gives 0.5; a quick start with a long tail, less.' },
        { at: 8.8, say: 'Toy (V instant, G = g t): x = D0 e^(−gt²/2).' },
        { at: 13.0, say: `Speed g t D0 e^(−gt²/2) peaks at 1/√g, height ${f3(V.E_HALF)} D0 √g.` },
        { at: 17.2, say: `Yet the toy's SR is √(ln2/ln50) = ${f3(V.TOY_SR)}, whatever g.` },
        { at: 21.4, say: 'The rise comes from V lagging behind T − P, which the toy removed.' },
        { at: 25.6, say: `Full model, g = 5, 20, 80, 320: SR ${SR_TXT.join(', ')}.` },
        { at: 29.8, say: `At g = 320 the arm overshoots to ${f3(V.SR_RUNS[3].final[0])}; the opponent channel pulls back.` },
        { at: 33.0, say: 'A ladle cannot show the lag: the curves are laid over it.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10), cam(18, [-0.4, 1.1, 9.6], [-0.2, 0.15, 0], 10), cam(36, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10)], [[0, [2.1, 0.75, -0.6], 4.8], [8.8, [-2.8, -0.75, 1.4], 4.0], [30.0, [2.1, 0.75, -0.6], 4.8], [33.0, [-2.4, 1.2, 0.6], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 8.9, dur: 0.8, stagger: 0.2 }, { at: 17.3, dur: 0.8, stagger: 0.2 }, { at: 25.7, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our runs: α = 30, G = g t; the toy: α → ∞', up: 0.86 },
    },
    {
      id: 'velocity-profiles-3', dur: 32, title: 'A ladle swung mid-pour',
      beats: [
        { at: 0.4, say: 'Mid-reach the target jumps: the hand swerves toward the new one.' },
        { at: 4.6, say: 'Monkeys then reach a higher peak speed, up to about three times.' },
        { at: 8.8, say: 'In VITE the second D meets a G already grown, not zero.' },
        { at: 13.0, say: `Onsets 0.1, 0.2, 0.3, 0.5: peaks ${V.SWITCH.map((s) => f2(s.gain)).join(', ')} times higher.` },
        { at: 17.2, say: `The book's simulation shows 2.3; ours reaches it at onset ${f2(V.BOOK_SWITCH.onset)}.` },
        { at: 21.4, say: 'The book\'s text says 30 and 100 ms, its figure 50, 100, 300.' },
        { at: 25.6, say: 'Minimal jerk fixes the whole path first; a switch needs a new plan.' },
        { at: 29.0, say: 'And nothing in its cost says why the second leg runs faster.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10), cam(16, [0.4, 1.3, 9.6], [0.2, 0.05, 0], 10), cam(32, [0.0, 1.1, 10.0], [0.0, 0.05, 0], 10)], [[0, [-2.5, 0.0, 0.4], 4.2], [13.2, [-2.7, 1.6, -1.4], 4.0], [21.4, [2.4, 0.7, -0.6], 4.6], [25.8, [-2.7, 1.6, -1.4], 4.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 17.3, dur: 1.0, stagger: 0.2 }, { at: 25.7, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our runs: α = 30, G = 20 t, unit distance; 2.3 read off the book\'s Fig 12.7', up: 0.86 },
    },
    {
      id: 'vam-calibrating', dur: 32, title: 'A balance trued by a file',
      beats: [
        { at: 0.4, say: 'T and P travel different paths: nothing makes their gains agree.' },
        { at: 4.6, say: 'Babble, then a Now Print gate copies P into T: one posture, twice.' },
        { at: 8.8, say: 'Now any D = zT − kP is an error, not a movement.' },
        { at: 13.0, say: 'Our law: dz/dt = −ε T D, gradient descent on D²/2.' },
        { at: 17.2, say: `z = ${V.VAM1.z.slice(0, 4).map((z) => V.fmtTrim(z)).join(', ')} … D halves each trial.` },
        { at: 21.4, say: `Five postures, k = 0.8: z settles at ${f3(V.VAM5.z.at(-1))}, and learning stops itself.` },
        { at: 25.6, say: 'No teacher: the circuit sets its own test and knows the answer.' },
        { at: 29.0, say: 'Later the will replaces the random generator as the GO signal.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.9, 9.8], [0.0, 0.05, 0], 10), cam(16, [0.5, 1.1, 9.6], [0.2, 0.05, 0], 10), cam(32, [0.0, 0.9, 9.8], [0.0, 0.05, 0], 10)], [[0, [-1.4, 0.3, 0.2], 4.2], [13.0, [2.5, 1.0, -0.8], 4.4], [25.6, [-1.4, 0.3, 0.2], 4.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 0.8, stagger: 0.2 }, { at: 21.5, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our law and step ε = 0.5: the book prints no equation', up: 0.86 },
    },
    {
      id: 'platonic-plans', dur: 34, title: 'A puppet on pulleys',
      beats: [
        { at: 0.4, say: 'VITE\'s path is a plan: no mass, no gravity, no walls.' },
        { at: 4.6, say: 'A real arm meets forces; a stone stops the hand mid-plan.' },
        { at: 8.8, say: 'The outflow OPV of area 4 runs on; inflow corrects PPV, area 5.' },
        { at: 13.0, say: 'FLETE: spinal circuits set a muscle\'s length and its tension apart.' },
        { at: 17.2, say: 'Two springs: rest (a − b)/(a + b), stiffness a + b.' },
        { at: 21.4, say: `Rest ${f1(V.FLETE_X)}: soft (${f2(V.FLETE_SOFT.a)}, ${f2(V.FLETE_SOFT.b)}) or stiff (${f2(V.FLETE_STIFF.a)}, ${f2(V.FLETE_STIFF.b)}).` },
        { at: 25.6, say: `A load of ${f1(V.LOAD)} sags it ${f2(-V.SAG_SOFT)}, or only ${f2(-V.SAG_STIFF)}: L/K.` },
        { at: 29.8, say: 'A cerebellum learns the corrections; models state necessary conditions.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.0, 10.0], [0.0, 0.05, 0], 10), cam(17, [-0.4, 1.2, 9.6], [-0.2, 0.05, 0], 10), cam(34, [0.0, 1.0, 10.0], [0.0, 0.05, 0], 10)], [[0, [-2.4, 1.0, 0.3], 4.0], [13.0, [1.9, 0.9, -0.3], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 21.5, dur: 1.0, stagger: 0.2 }, { at: 25.7, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our springs: K = 2 and 6, load 1.2', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; VITE equations after Bullock and Grossberg (1988); on Wikipedia, Efference copy (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Efference_copy',
  note: 'Our own words and drawings. The book plots V but prints no equation; the two VITE equations are from Bullock and Grossberg (1988). The 2.3 and the 69/208 readings are read off the book\'s figures. Our runs (α = 30), the VAM law and step, and the FLETE springs are labelled ours; every other number is computed by js/core/cmrb (motor, c16-toys).',
});

// ---------------- shared pieces: ladles, cups and honey -----------------------------------------------------------------------
/** A brass ladle at pos tilted by tilt (radians): a bowl and a handle. */
function ladle(id, pos, tilt, o = {}) {
  const h = [pos[0] - 0.75 * Math.cos(tilt), pos[1] + 0.75 * Math.sin(tilt), pos[2]];
  return [
    { id: `${id}-b`, kind: 'bowl', material: 'brass', channel: 1, pos, radius: 0.3, depth: 0.16, rot: [0, 0, -tilt], g: 40, ...o },
    { id: `${id}-h`, kind: 'bar', material: 'brass', channel: 1, a: [pos[0] - 0.25 * Math.cos(tilt), pos[1] + 0.25 * Math.sin(tilt), pos[2]], b: h, thick: 0.03, g: 20, ...o },
    // the post whose top carries the handle's end, so the ladle is held, not floating
    ...rod(`${id}-stand`, [h[0], h[1] - 0.03, pos[2] - 0.05], { mat: 'wood', ...o }),
  ];
}
/** A brass cup on the floor filled with honey to fraction c. */
function honeyCup(id, x, z, c, o = {}) {
  return [
    { id: `${id}-c`, kind: 'bowl', material: 'brass', channel: 1, pos: [x, FY + 0.5, z], radius: 0.42, depth: 0.5, g: 50, ...o },
    { id: `${id}-h`, kind: 'water', material: 'honey', channel: 2, pos: [x, FY + 0.06 + 0.4 * clamp01(c), z], radius: 0.36 * (0.7 + 0.3 * clamp01(c)), ripples: 1, g: 60, ...o },
  ];
}
/** A stream of amber drops from a ladle lip to a cup (glass beads tinted honey), thicker with speed v (0..1). */
function stream(id, a, b, v, o = {}) {
  const n = Math.max(2, Math.round(3 + 9 * clamp01(v)));
  return { id, kind: 'spheres', material: 'glass', channel: 3, tint: HONEY, radius: 0.025 + 0.035 * clamp01(v), float: 'a falling stream of honey', points: Array.from({ length: n }, (_, i) => [mix(a[0], b[0], i / (n - 1)), mix(a[1], b[1], (i / (n - 1)) ** 1.6), a[2]]), g: 30, ...o };
}

// =============================================== velocity profiles 1 ========================================================
const C1 = { c: [2.5, 0.75, -0.6], w: 4.0, h: 2.8 };
const S1 = V.curveRun({ g: 20 }); const S2 = V.curveRun({ g: 20, T: [2] });
const pourT = (l) => ((l - 2) % 8) / 8 * 1.2; // model time on a loop
const vp1Set = set('v1', (l) => {
  const t = Math.max(0, pourT(l)); const s1 = M.viteAt(S1, t); const s2 = M.viteAt(S2, t);
  const pl = plot('v1-p', C1.c, C1.w, C1.h, [0, 1.2], [0, 6.5], { ticksX: [V.SIZE1.tPeak], ticksY: [V.SIZE1.peak, V.SIZE2.peak] });
  const cur = (id, run, k, mat, tint, o = {}) => polyline(id, pl.map, speedPts(run, 1.2).map(([x, y]) => [x, y * k]), { material: mat, tint, ...o });
  return [
    floor('v1-floor', { size: [12, 0.06, 5] }),
    ...ladle('v1-l1', [-3.6, 0.6, 0.6], 0.25 + 1.0 * s1.speed / V.SIZE2.peak), ...ladle('v1-l2', [-1.6, 0.6, 0.6], 0.25 + 1.0 * s2.speed / V.SIZE2.peak),
    stream('v1-s1', [-3.35, 0.5, 0.6], [-3.2, FY + 0.5, 0.6], s1.speed / V.SIZE2.peak), stream('v1-s2', [-1.35, 0.5, 0.6], [-1.2, FY + 0.5, 0.6], s2.speed / V.SIZE2.peak),
    ...honeyCup('v1-c1', -3.2, 0.6, s1.P[0]), ...honeyCup('v1-c2', -1.2, 0.6, s2.P[0] / 2),
    ...pl.pieces,
    cur('v1-k1', S1, 1, 'chalk'), cur('v1-k2', S2, 1, 'brass', '#ffcf4a', { from: 3 }),
    cur('v1-k3', S1, 2, 'iron', '#c0584a', { from: 4, thick: 0.012 }),
    ...slateOn('v1-sl', [-2.6, 2.05, -1.6], [
      'dV/dt = α(−V + T − P),  dP/dt = G [V]+',
      '(x, V) → (k x, k V):  α(−kV + kx) = k α(−V + x)',
      '[kV]+ = k [V]+   for every k > 0',
    ], { h: 0.13, from: 0, froms: [0, 1, 2] }),
  ];
}, (l, end) => [
  lab('d1', 'distance 1', [-3.2, FY + 1.25, 0.6], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('d2', 'distance 2', [-1.2, FY + 1.25, 0.6], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('ax', 'speed against time: chalk d = 1, gold d = 2', [C1.c[0], C1.c[1] + C1.h / 2 + 0.25, C1.c[2]], { tone: 'light', size: 'xs', alpha: end(1.4) }),
  lab('pk', `peaks ${f3(V.SIZE1.peak)} and ${f3(V.SIZE2.peak)} at t = ${f3(V.SIZE1.tPeak)}`, [C1.c[0], C1.c[1] - C1.h / 2 - 0.25, C1.c[2]], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('bk', 'book Fig 12.5 axes, read by eye: about 69 and 208', [C1.c[0], C1.c[1] - C1.h / 2 - 0.55, C1.c[2]], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'red: chalk doubled lies on the gold. Honey runs by gravity, not by this law', [C1.c[0], C1.c[1] - C1.h / 2 - 0.85, C1.c[2]], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
]);

// =============================================== velocity profiles 2 ========================================================
const C2 = { c: [2.1, 0.75, -0.6], w: 4.4, h: 2.9 };
const CURV2 = V.GAINS.map((g) => V.curveRun({ g, tEnd: 2 }));
const TINTS = ['#9fd0ff', '#ffffff', '#ffcf4a', '#ff8a5a'];
const vp2Set = set('v2', (l) => {
  const pl = plot('v2-p', C2.c, C2.w, C2.h, [0, 1.3], [0, 1.05], { ticksX: [0.5, 1], ticksY: [1] });
  const norm = (run, i) => { const t98 = V.SR_RUNS[i].t98; return speedPts(run, 2, 1).filter(([t]) => t <= 1.3 * t98).map(([t, v]) => [t / t98, v / run.peak]); };
  const toyPts = Array.from({ length: 60 }, (_, j) => { const u = (j / 59) * 1.3; const t = u * V.TOY4.t98; return [u, (V.YOKE_G * t * Math.exp(-V.YOKE_G * t * t / 2)) / V.TOY4.peak]; });
  const tilt = (k) => 0.3 + 0.9 * ((Math.sin(l * (0.6 + 0.5 * k)) + 1) / 2);
  return [
    floor('v2-floor', { size: [12, 0.06, 5] }),
    ...[0, 1, 2, 3].flatMap((k) => ladle(`v2-l${k}`, [-4.3 + k * 1.15, 1.6, 0.8], tilt(k))),
    ...honeyCup('v2-c', 0.1, 0.8, 0.5 + 0.2 * Math.sin(l * 0.5)),
    ...pl.pieces,
    polyline('v2-toy', pl.map, toyPts, { material: 'chalk', from: 1, thick: 0.03 }),
    ...CURV2.map((run, i) => polyline(`v2-c${i}`, pl.map, norm(run, i), { material: i === 2 ? 'brass' : i === 3 ? 'iron' : 'chalk', tint: TINTS[i], from: 3, thick: 0.016 })),
    { id: 'v2-sr', kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, from: 3, points: V.SR_RUNS.map((r, i) => pl.map(r.SR, 0.08 + 0.05 * i)), g: 30 },
    { id: 'v2-half', kind: 'tubes', material: 'chalk', channel: 2, paths: [[pl.map(0.5, 0), pl.map(0.5, 1.05)]], thick: 0.008, straight: true, g: 30 },
    ...slateOn('v2-sl', [-2.8, -0.75, 1.4], [
      'SR = t(half) / t(98%)',
      'toy:  x = D₀ e^(−g t²/2),  v = g t x',
      `toy SR = √(ln 2 / ln 50) = ${f3(V.TOY_SR)}`,
      `full: ${SR_TXT.join(', ')}`,
    ], { h: 0.13, from: 0, froms: [0, 1, 2, 3] }),
  ];
}, (l, end) => [
  lab('ax', 'speed / peak against t / t(98%)', [C2.c[0], C2.c[1] + C2.h / 2 + 0.25, C2.c[2]], { tone: 'light', size: 'xs', alpha: end(1.2) }),
  lab('toy', `thick chalk: the toy, the same for every g (SR ${f3(V.TOY_SR)})`, ([C2.c[0], C2.c[1] - C2.h / 2 - 0.25, C2.c[2]]).map((v, i) => v + [-0.4, -0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 25.4, 25.8) }),
  lab('full', 'blue g = 5, white 20, gold 80, red 320: the gold beads are their SR', ([C2.c[0], C2.c[1] - C2.h / 2 - 0.25, C2.c[2]]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'the ladles cannot show V\'s lag: the curves are the truth', [-2.4, FY + 3.3, 0.4], { tone: 'ember', size: 'xs', alpha: end(33.2) }),
]);

// =============================================== velocity profiles 3 ========================================================
const C3 = { c: [2.4, 0.7, -0.6], w: 4.2, h: 2.9 };
const BASE = V.curveRun({ g: 20 });
const SW = V.ONSETS.map((onset) => V.curveRun({ g: 20, onset }));
const BOOKRUN = V.curveRun({ g: 20, onset: V.BOOK_SWITCH.onset });
const vp3Set = set('v3', (l) => {
  const k = stepOf(l, [0, 13.1, 17.3]); const pl = plot('v3-p', C3.c, C3.w, C3.h, [0, 0.8], [0, 7.4], { ticksX: [0.2, 0.4, 0.6], ticksY: [V.SIZE1.peak, 2.3 * V.SIZE1.peak] });
  const swing = ease((l - 9.0) / 2.0); const lt = 0.4 + 0.6 * swing;
  return [
    floor('v3-floor', { size: [12, 0.06, 5] }),
    ...ladle('v3-l', [mix(-3.6, -1.9, swing), 0.7, 0.6], lt),
    stream('v3-s', [mix(-3.35, -1.65, swing), 0.6, 0.6], [mix(-3.3, -1.5, swing), FY + 0.5, 0.6], 0.3 + 0.7 * swing),
    ...honeyCup('v3-c1', -3.3, 0.6, 0.45), ...honeyCup('v3-c2', -1.5, 0.6, 0.15 + 0.5 * swing),
    ...pl.pieces,
    polyline('v3-base', pl.map, speedPts(BASE, 0.8), { material: 'chalk', thick: 0.026 }),
    ...SW.map((run, i) => polyline(`v3-s${i}`, pl.map, speedPts(run, 0.8), { material: 'brass', tint: '#ffcf4a', from: 1, thick: 0.012 })),
    polyline('v3-book', pl.map, speedPts(BOOKRUN, 0.8), { material: 'iron', tint: '#ff8a5a', from: 2, thick: 0.022 }),
    ...slateOn('v3-sl', [-2.7, 2.15, -1.6], [
      `peak ratios: ${V.SWITCH.map((s) => f2(s.gain)).join(', ')}`,
      `book Fig 12.7: 2.3  →  our onset ${f2(V.BOOK_SWITCH.onset)}`,
      'minimal jerk: one optimum for the whole path',
    ], { h: 0.13, from: 0, froms: [0, 2, 3] }),
  ];
}, (l, end) => [
  lab('ax', 'speed against time from the second target: chalk G from zero', ([C3.c[0], C3.c[1] + C3.h / 2 + 0.25, C3.c[2]]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: end(1.2) }),
  lab('on', 'gold: onsets 0.1, 0.2, 0.3, 0.5 (G = 2, 4, 6, 10 at the start)', [C3.c[0], C3.c[1] - C3.h / 2 - 0.25, C3.c[2]], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('bk', `red: the onset giving the book's 2.3, ${f2(V.BOOK_SWITCH.onset)}`, [C3.c[0], C3.c[1] - C3.h / 2 - 0.55, C3.c[2]], { tone: 'ember', size: 'xs', alpha: end(17.6) }),
  lab('mk', 'Georgopoulos, Kalaska and Massey (1981): swerves in mid-flight', [-2.4, FY + 1.3, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
]);

// =============================================== VAM =======================================================================
const PIV = [-1.4, 0.55, 0.2]; const ARM = 1.3;
const trialAt = (l) => Math.min(V.VAM1.D.length - 1, Math.max(0, Math.floor((l - 13.5) / 1.2)));
const vamSet = set('vm', (l) => {
  const k = trialAt(l); const D = l < 9 ? 0 : V.VAM1.D[k]; const tilt = Math.min(0.35, 0.9 * D);
  const le = [PIV[0] - ARM * Math.cos(tilt), PIV[1] + ARM * Math.sin(tilt), PIV[2]]; const re = [PIV[0] + ARM * Math.cos(tilt), PIV[1] - ARM * Math.sin(tilt), PIV[2]];
  const stroke = Math.sin(l * 6) * 0.15 * (l > 13 && l < 21 ? 1 : 0); const cwTop = le[1] + 0.07 + (0.08 + 0.4 * Math.max(0, D)) / 2;
  return [
    floor('vm-floor', { size: [12, 0.06, 5] }),
    { id: 'vm-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [PIV[0], FY + 0.3, PIV[2]], size: [3.6, 0.6, 1.0], g: 100 },
    { id: 'vm-post', kind: 'bar', material: 'brass', channel: 1, a: [PIV[0], FY + 0.6, PIV[2]], b: PIV, thick: 0.05, g: 20 },
    { id: 'vm-beam', kind: 'bar', material: 'brass', channel: 1, a: le, b: re, thick: 0.04, g: 40 },
    { id: 'vm-pl', kind: 'bowl', material: 'brass', channel: 2, pos: [le[0], le[1] - 0.35, le[2]], radius: 0.32, depth: 0.1, g: 40 },
    { id: 'vm-pr', kind: 'bowl', material: 'brass', channel: 2, pos: [re[0], re[1] - 0.35, re[2]], radius: 0.32, depth: 0.1, g: 40 },
    { id: 'vm-pl-cords', kind: 'tubes', material: 'thread', channel: 2, paths: [-1, 1].map((sx) => [[le[0], le[1] - 0.05, le[2]], [le[0] + 0.28 * sx, le[1] - 0.35, le[2]]]), thick: 0.008, straight: true, g: 20 },
    { id: 'vm-pr-cords', kind: 'tubes', material: 'thread', channel: 2, paths: [-1, 1].map((sx) => [[re[0], re[1] - 0.05, re[2]], [re[0] + 0.28 * sx, re[1] - 0.35, re[2]]]), thick: 0.008, straight: true, g: 20 },
    { id: 'vm-stones', kind: 'spheres', material: 'stone', channel: 2, tint: '#9a9286', radius: 0.08, points: [[le[0], le[1] - 0.28, le[2]], [re[0], re[1] - 0.28, re[2]]], g: 30 },
    { id: 'vm-cw', kind: 'slab', material: 'iron', channel: 2, pos: [le[0] + 0.25, le[1] + 0.07, le[2]], size: [0.12, 0.08 + 0.4 * Math.max(0, D), 0.12], g: 20 },
    { id: 'vm-file', kind: 'bar', material: 'iron', channel: 3, a: [le[0] + 0.0 + stroke, cwTop + 0.03, le[2]], b: [le[0] + 0.5 + stroke, cwTop + 0.03, le[2]], thick: 0.03, g: 20, from: 1 },
    { id: 'vm-dust', kind: 'cloud', material: 'sand', body: false, g: 120, k: 1, from: 1, points: (j) => [le[0] + 0.2 + (hash(j, 3) - 0.5) * 0.5, FY + 0.62, le[2] + (hash(j, 5) - 0.5) * 0.4] },
    ...slateOn('vm-sl', [2.5, 1.0, -0.8], [
      'D = z T − k P,   T = P after Now Print',
      'dz/dt = −ε T D  (ours, ε = 0.5)',
      `z: ${V.VAM1.z.slice(0, 5).map((z) => V.fmtTrim(z)).join(', ')}`,
      `D: ${V.VAM1.D.slice(0, 5).map((d) => V.fmtTrim(d)).join(', ')}`,
      `5 postures, k = 0.8:  z → ${f3(V.VAM5.z.at(-1))}`,
    ], { h: 0.15, from: 0, froms: [0, 1, 1, 1, 2] }),
  ];
}, (l, end) => {
  const k = trialAt(l);
  return [
    lab('tr', l < 13.2 ? 'the same posture on both pans' : `trial ${k + 1}: D = ${V.fmtTrim(V.VAM1.D[k])}, z = ${V.fmtTrim(V.VAM1.z[k])}`, ([PIV[0], PIV[1] + 0.75, 0.6]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'sm', alpha: end(4.8) }),
    lab('erg', 'ERG+ babbles a posture; ERG− rebounds and opens Now Print', [PIV[0], PIV[1] + 1.2, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
    lab('brk', 'no smith: the tilt itself files · one balance for every pairing of coordinates', [PIV[0], PIV[1] + 1.2, 0.2], { tone: 'ember', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== platonic plans =============================================================
const SH = [-3.6, 0.9, 0.3]; const STONE_X = -1.2;
const pp = (l) => { const plan = Math.min(1, Math.max(0, (l - 2) / 8)); const planX = mix(-3.2, 0.2, plan); return { planX, handX: Math.min(planX, STONE_X - 0.18) }; };
/** A zig-zag spring from a to b with n turns (thread), its width shrinking with stiffness. */
const spring = (id, a, b, K, o = {}) => { const n = 9; const w = 0.18 / Math.sqrt(K / 2); return { id, kind: 'tubes', material: 'thread', channel: 2, paths: [Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(a[0], b[0], u), mix(a[1], b[1], u) + (i % 2 ? w : -w) * (i > 0 && i < n ? 1 : 0), a[2]]; })], thick: 0.014, straight: true, g: 50, ...o }; };
const platSet = set('pl', (l) => {
  const { planX, handX } = pp(l); const k = stepOf(l, [0, 13.1, 21.5, 25.7]);
  const K = k >= 2 ? (Math.floor((l - 21.5) / 2) % 2 ? 6 : 2) : 2; const loaded = l >= 25.7;
  const rest = V.FLETE_X + (loaded ? T.fleteUnderLoad(...(K === 6 ? [V.FLETE_STIFF.a, V.FLETE_STIFF.b] : [V.FLETE_SOFT.a, V.FLETE_SOFT.b]), -V.LOAD) - V.FLETE_X : 0);
  const JX = 2.3; const JY = 0.2; const SPAN = 1.3; const jx = JX + rest * SPAN;
  return [
    floor('pl-floor', { size: [12, 0.06, 5] }),
    // the puppet: iron plan rod above, timber arm below on two brass pulleys, a stone in the way, a tell-tale thread
    ...rod('pl-frame-post', [SH[0] - 0.06, 2.13, SH[2]], { mat: 'wood' }),
    { id: 'pl-frame-beam', kind: 'bar', material: 'wood', channel: 1, a: [SH[0] - 0.06, 2.1, SH[2] - 0.1], b: [-2.2, 2.1, SH[2] - 0.1], thick: 0.035, g: 20 },
    { id: 'pl-frame-drop', kind: 'bar', material: 'wood', channel: 1, a: [-2.2, 2.1, SH[2] - 0.1], b: [-2.2, SH[1] + 0.4, SH[2] - 0.1], thick: 0.025, g: 16 },
    { id: 'pl-rod', kind: 'bar', material: 'iron', channel: 1, a: [SH[0], SH[1] + 1.0, SH[2]], b: [planX, SH[1] + 1.0, SH[2]], thick: 0.04, g: 30 },
    { id: 'pl-arm', kind: 'slab', material: 'wax', channel: 1, tint: '#8a5a3a', pos: [(SH[0] + handX) / 2, SH[1] - 0.2, SH[2]], size: [Math.max(0.2, handX - SH[0]), 0.16, 0.16], g: 60 },
    ...[SH[0] + 0.2, -2.2].map((x, i) => ({ id: `pl-pul${i}`, kind: 'gear', material: 'brass', channel: 2, pos: [x, SH[1] + 0.4, SH[2]], radius: 0.18, teeth: 8, angle: planX * 3, thick: 0.08, g: 40 })),
    { id: 'pl-ropes', kind: 'tubes', material: 'thread', channel: 2, paths: [[[planX, SH[1] + 0.95, SH[2]], [-2.2, SH[1] + 0.55, SH[2]], [handX, SH[1] - 0.12, SH[2]]]], thick: 0.012, straight: true, g: 40 },
    { id: 'pl-stone', kind: 'slab', material: 'stone', channel: 1, tint: '#8d8679', pos: [STONE_X, SH[1] - 0.25, SH[2]], size: [0.3, 0.7, 0.5], g: 60 },
    ...plinth('pl-stone-plinth', STONE_X, SH[2], SH[1] - 0.6, { radius: 0.14, floorY: FT }),
    { id: 'pl-tell', kind: 'tubes', material: 'thread', channel: 3, tint: '#e8c25a', paths: [[[handX, SH[1] - 0.12, SH[2] + 0.1], [handX, SH[1] + 1.4, SH[2] + 0.1]]], thick: 0.01, straight: true, g: 30, from: 0 },
    // FLETE: a joint held between two springs
    { id: 'pl-wl', kind: 'bar', material: 'iron', channel: 1, a: [JX - SPAN - 0.1, FT, 0.3], b: [JX - SPAN - 0.1, JY + 0.4, 0.3], thick: 0.06, g: 20, from: 1 },
    { id: 'pl-wr', kind: 'bar', material: 'iron', channel: 1, a: [JX + SPAN + 0.1, FT, 0.3], b: [JX + SPAN + 0.1, JY + 0.4, 0.3], thick: 0.06, g: 20, from: 1 },
    spring('pl-sa', [JX + SPAN + 0.03, JY, 0.3], [jx, JY, 0.3], K, { from: 1 }), spring('pl-sb', [JX - SPAN - 0.03, JY, 0.3], [jx, JY, 0.3], K, { from: 1 }),
    { id: 'pl-j', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12, points: [[jx, JY, 0.3]], g: 20, from: 1 },
    { id: 'pl-load-cord', kind: 'tubes', material: 'thread', channel: 2, paths: [[[jx, JY - 0.1, 0.3], [jx, JY - 0.42, 0.3]]], thick: 0.008, straight: true, g: 16, from: 3 },
    { id: 'pl-load', kind: 'spheres', material: 'stone', channel: 3, tint: '#9a9286', radius: 0.14, points: [[jx, JY - 0.55, 0.3]], g: 20, from: 3 },
    ...slateOn('pl-sl', [1.9, 1.85, -0.9], [
      'x = (a − b)/(a + b),   K = a + b',
      `x = ${f1(V.FLETE_X)}:  (${f2(V.FLETE_SOFT.a)}, ${f2(V.FLETE_SOFT.b)}) or (${f2(V.FLETE_STIFF.a)}, ${f2(V.FLETE_STIFF.b)})`,
      `load ${f1(V.LOAD)}:  sag ${f2(-V.SAG_SOFT)} or ${f2(-V.SAG_STIFF)}  (L/K)`,
    ], { h: 0.15, from: 1, froms: [1, 2, 3] }),
  ];
}, (l, end) => {
  const { planX, handX } = pp(l);
  return [
    lab('opv', 'OPV: the plan, area 4', [planX, SH[1] + 1.3, SH[2]], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
    lab('ppv', planX > handX + 0.05 ? 'PPV: where the hand really is, area 5' : 'hand on the plan', [handX, SH[1] - 0.55, SH[2] + 0.4], { tone: 'light', size: 'xs', alpha: end(5.0) }),
    lab('st', 'the same planned path at any speed and load', [2.3, FY + 0.6, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
    lab('brk', 'no wax mould learns here: a cerebellum would retune the ropes', [-1.6, FY + 0.6, 1.2], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
  ];
});

export const CAST = Object.freeze([
  part('size invariance of the profile', 'honey', 'honey', 'velocity-profiles-1',
    'scaling x and V by k maps VITE solutions to solutions, so speed profiles differ only by the factor k', 'honey poured from two ladles, the fuller one pouring a taller copy of the same flow curve',
    'c16d1.velocity-profiles-1', 'Honey flows by gravity, viscosity and the ladle\'s shape; the arm obeys dP/dt = G[V]+, so the chalk curve, not the honey, is the truth.'),
  part('symmetry rising with speed', 'slate', 'chalk', 'velocity-profiles-2',
    'SR = t(half)/t(98%) rises from 0.445 to 0.683 with g in the full model; the α → ∞ toy keeps 0.421', 'normalised speed curves chalked on a slate, one per gain, their symmetry ratios marked as beads',
    'c16d1.velocity-profiles-2', 'A chalk curve is a record, not the pour: the ladles cannot show the lag of V that makes the rise.'),
  part('switching amplification', 'cup', 'brass', 'velocity-profiles-3',
    'a movement started when G has already grown peaks higher than one started from G = 0', 'a ladle swung mid-pour to a second cup, already tilted, so the stream surges',
    'c16d1.velocity-profiles-3', 'A swung ladle pours the same honey; the arm\'s second leg is a new difference vector meeting an old, large G.'),
  part('VAM mismatch learning', 'balance', 'brass', 'vam-calibrating',
    'with T = P set by the Now Print gate, D = (z − k)T is error, and dz/dt = −εTD drives z to k and stops', 'a brass balance with the same stone on both pans, its counterweight filed until the beam is level',
    'c16d1.vam-calibrating', 'One balance has one beam; VAM has a weight for every pairing of coordinates, and no smith: the tilt files.'),
  part('Platonic plan and Newtonian forces', 'pulley', 'iron', 'platonic-plans',
    'opposed springs set rest x = (a − b)/(a + b) and stiffness a + b independently; a load sags the rest by L/K', 'a puppet whose iron plan rod pulls a timber arm over pulleys, with a joint held between two springs',
    'c16d1.platonic-plans', 'The puppet never learns; the real arm\'s corrections are tuned by the cerebellum over trials.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * One-coordinate VITE written here (independent of motor.js): dV/dt = α(−V + T − P), dP/dt = G(t)·sat([V]+), G = g t, from rest at
 * P = 0, RK4 with step dt to time t; returns the speed G(t)·sat([V]+). sat is the identity for the printed model; a saturating
 * sat is the negative control.
 */
function viteSpeed(Tg, g, t, { alpha = 30, dt = 5e-4, sat = (v) => v } = {}) {
  const f = (u, [V, Pp]) => [alpha * (-V + Tg - Pp), g * u * sat(Math.max(V, 0))];
  let y = [0, 0]; const n = Math.round(t / dt); const h = t / n;
  for (let k = 0; k < n; k += 1) {
    const u = k * h; const k1 = f(u, y); const k2 = f(u + h / 2, y.map((v, i) => v + (h / 2) * k1[i]));
    const k3 = f(u + h / 2, y.map((v, i) => v + (h / 2) * k2[i])); const k4 = f(u + h, y.map((v, i) => v + h * k3[i]));
    y = y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return g * t * sat(Math.max(y[0], 0));
}

export const PROOFS = Object.freeze({
  'c16d1.velocity-profiles-1': P('A longer reach is the same curve, taller: for scales k = 0.5, 2, 3, gains g = 5, 20, 80 and moments 0.1, 0.25, 0.5, the speed of a VITE run (α = 30, G = g t) for distance k, integrated here by RK4 at half motor.js\'s step, equals k times motor.js\'s speed for distance 1 to 10⁻⁶ of its size. Negative control: with a saturating outflow G·V/(1 + V) the same check finds the taller reach is not the same curve.',
    () => control(every(grid([0.5, 2, 3], [5, 20, 80], [0.1, 0.25, 0.5]), ([k, g, t]) => {
      const a = M.viteAt(M.viteRun({ alpha: 30, g, T: [1], P0: [0], dt: 1e-3, tEnd: 1 }), t).speed;
      const b = viteSpeed(k, g, t);
      return near(b, k * a, 1e-6 * Math.max(1, b)) ? true : `speed ${b} vs ${k * a}`;
    }), () => { const sat = (v) => v / (1 + v); const a = viteSpeed(1, 20, 0.25, { sat }); const b = viteSpeed(3, 20, 0.25, { sat }); return !near(b, 3 * a, 1e-6 * Math.max(1, b)); }, 'a saturating outflow kept the shape')),
  'c16d1.velocity-profiles-2': P('The toy\'s closed form is exact but its symmetry never moves: for fourteen gains a numerical integration of dx/dt = −g t x agrees with motor.js\'s peak, half time and SR = 0.421; in the full model SR rises at every doubling of g from 5 to 320.',
    () => {
      const gains = [1, 2, 3, 4, 6, 9, 12, 16, 25, 40, 64, 100, 200, 400];
      const r1 = every(gains, (g) => {
        const n = T.toyNumeric(g, { dt: 1e-3 / Math.sqrt(g), tEnd: 4 / Math.sqrt(g) }); const c = M.toy(g);
        if (!near(n.peak, c.peak, 1e-6 * c.peak) || !near(n.tHalf, c.tHalf, 1e-6) || !near(n.SR, c.SR, 1e-6)) return `toy ${g}`;
        return near(c.SR, Math.sqrt(Math.LN2 / Math.log(50)), 1e-12) ? true : 'SR moved';
      });
      if (!r1.ok) return r1;
      const gs = [5, 10, 20, 40, 80, 160, 320]; const sr = gs.map((g) => M.viteRun({ alpha: 30, g, T: [1], P0: [0], dt: 1e-3, tEnd: 6, sampleDt: 6 }).SR);
      const r2 = every(gs.slice(1).map((g, i) => [g, i]), ([, i]) => (sr[i + 1] > sr[i] ? true : `SR fell at ${gs[i + 1]}`));
      return r2.ok ? { ok: true, cases: r1.cases + r2.cases } : r2;
    }),
  'c16d1.velocity-profiles-3': P('A G already grown makes the second leg faster: for ten onsets at two gains the peak ratio exceeds 1 and grows with the onset, and an onset of zero gives exactly 1.',
    () => every(grid([10, 20], [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5]), ([g, onset]) => {
      const gain = (o) => M.switchGain({ alpha: 30, g, onset: o, dt: 1e-3 }).gain;
      if (!near(gain(0), 1, 1e-12)) return 'onset 0';
      const a = gain(onset); const b = gain(onset - 0.05);
      return a > 1 && a > b ? true : `gain ${a} after ${b}`;
    })),
  'c16d1.vam-calibrating': P('The file stops when the beam is level: over 27 starting weights, gains and steps, motor.js\'s trial-by-trial z equals the product form z_n − k = (z₀ − k)·Π(1 − ε T_j²), computed apart, at every one of 600 trials (to 10⁻¹²); z falls on every trial with D > 0 and rises with D < 0; it ends at the P-gain k with D gone. Negative control: a step ε = 10 (which multiplies the error by about 15 every five postures) never settles, which the convergence check catches.',
    () => {
      const postures = [0.2, 0.5, 0.9, 0.4, 0.7]; const settles = (r, k) => near(r.z.at(-1), k, 1e-6) && Math.abs(r.D.at(-1)) < 1e-6;
      return control(every(grid([0.5, 1.3, 2], [0.6, 0.8, 1.2], [0.3, 0.5, 0.9]), ([z0, k, eps]) => {
        const r = M.vamTrials({ z0, k, eps, postures, trials: 600 });
        let e = z0 - k;
        for (let i = 0; i < 600; i += 1) { const Tp = postures[i % postures.length]; e *= 1 - eps * Tp * Tp; if (!near(r.z[i + 1] - k, e, 1e-12)) return `trial ${i + 1}: ${r.z[i + 1] - k} vs ${e}`; }
        for (let i = 0; i < 40; i += 1) { const dz = r.z[i + 1] - r.z[i]; if (r.D[i] > 1e-12 && !(dz < 0)) return 'z did not fall'; if (r.D[i] < -1e-12 && !(dz > 0)) return 'z did not rise'; }
        return settles(r, k) ? true : `z ended at ${r.z.at(-1)}`;
      }), () => { const r = M.vamTrials({ z0: 1.3, k: 0.8, eps: 10, postures, trials: 600 }); return !(Number.isFinite(r.z.at(-1)) && settles(r, 0.8)); }, 'an unstable step settled');
    }),
  'c16d1.platonic-plans': P('Length and tension are set apart: for four rest points, three stiffnesses and two loads, the spring commands of c16-toys put the force balance a(1 − x) − b(1 + x) + L = 0, solved by bisection, at the commanded rest x and at flete\'s closed form; the stiffness measured from the sag under a small load (10⁻⁴) is K; a load L sags the rest by L/K; and co-contraction (both springs doubled) keeps the rest and halves the sag. Negative control: the two commands swapped put the rest at −x, which the rest check rejects.',
    () => control(every(grid([-0.6, -0.2, 0.3, 0.7], [1, 3, 8], [0.5, 1.5]), ([x, K, L]) => {
      const { a, b } = T.fleteCommands(x, K); const rest = T.fleteUnderLoad(a, b, 0); const fl = T.flete(a, b);
      if (!near(rest, x, 1e-9) || !near(rest, fl.x, 1e-9)) return `rest ${rest}`;
      const dL = 1e-4; const Kmeas = dL / (T.fleteUnderLoad(a, b, dL) - rest);
      if (!near(Kmeas, K, 1e-6 * K) || !near(Kmeas, fl.K, 1e-6 * K)) return `measured stiffness ${Kmeas}`;
      const sag = T.fleteUnderLoad(a, b, L) - rest; if (!near(sag, L / K, 1e-9)) return `sag ${sag}`;
      const sag2 = T.fleteUnderLoad(2 * a, 2 * b, L) - T.fleteUnderLoad(2 * a, 2 * b, 0);
      return near(T.fleteUnderLoad(2 * a, 2 * b, 0), x, 1e-9) && near(sag2, sag / 2, 1e-9) ? true : 'co-contraction moved the rest';
    }), () => { const { a, b } = T.fleteCommands(0.3, 3); return !near(T.fleteUnderLoad(b, a, 0), 0.3, 1e-9); }, 'swapped commands kept the rest')),
});

const SETS = Object.freeze({ 'velocity-profiles-1': vp1Set, 'velocity-profiles-2': vp2Set, 'velocity-profiles-3': vp3Set, 'vam-calibrating': vamSet, 'platonic-plans': platSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
