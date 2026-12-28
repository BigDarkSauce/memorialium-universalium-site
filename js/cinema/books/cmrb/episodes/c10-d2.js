/**
 * Film c10, deep dive 2: "Crowding and the blindnesses" (plan: coverage/s3.json c10d2, clusters ch06.H and I). It branches
 * from the scene "two-towers". The plan's crowding scene is told in two (the magnification map, then the critical spacing
 * derived, the exact log-polar Bouma ratio against its first-order form), then change blindness.
 *   magnification     paper whose fibre coarsens toward the edge: M(E) = M0/(1 + E/E2) and the log-polar map (ch06.H.1)
 *   bouma             halos merging below a fixed cortical distance: s* derived, e^0.5 − 1 = 0.649 against 0.5 (ch06.H.1-3)
 *   change-blindness  a cup of water spread thin by every flicker; a focus that triples one share (ch06.I)
 * Every number is computed (js/core/cmrb/attention.js) and rounded half up; the constants are illustrative fits, labelled.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { magnification, corticalPosition, criticalSpacing, criticalSpacingLogPolar, crowded, changeBlindness, focusAdvantage } from '../../../../core/cmrb/attention.js';
import { set, lab, win, slate, txt, cloud, curve, table, cam, clamp01, FY, easel, phonedAt } from './c10-kit.js';
import * as V from './c10-values.js';

const { f3, f2 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };
const E = V.ECC;

export const PLAY = Object.freeze({
  id: 'c10d2',
  title: 'Crowding and the blindnesses',
  scenes: [
    {
      id: 'magnification', dur: 28, title: 'Paper that coarsens toward its edge',
      beats: [
        { at: 0.4, say: 'A letter clear alone becomes unreadable among close flankers: crowding.', concept: 'crowding' },
        { at: 4.8, say: 'The fovea is sampled finely, the periphery coarsely: cortical magnification.' },
        { at: 9.2, say: `M(E) = M0/(1 + E/E2): ${f2(V.MAG[0])}, ${f2(V.MAG[1])}, ${f2(V.MAG[2])}, ${f2(V.MAG[3])} mm per degree.` },
        { at: 13.6, say: 'At 1, 5, 10 and 20 degrees: one degree shrinks on cortex.' },
        { at: 18.0, say: 'Add up M from the fovea: u(E) = M0·E2·ln(1 + E/E2).' },
        { at: 22.4, say: `A log-polar map: ${f2(V.U[0])}, ${f2(V.U[1])}, ${f2(V.U[2])}, ${f2(V.U[3])} mm from the fovea.` },
        { at: 25.4, say: 'Equal steps outward crowd ever closer on the cortex.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.6, 9.2], [0, 0.0, 0], 10), cam(14, [0.4, 1.4, 8.8], [0.4, 0.0, 0], 10), cam(28, [0.0, 1.6, 9.4], [0, 0.1, 0], 10)], [[0.0, [-1.8, -1.0, 0.0], 4.6], [6.0, [-0.2, -1.0, 0.0], 8.0], [9.2, [-1.6, 0.6, -0.8], 4.6], [11.4, [1.8, -0.3, -0.3], 4.2], [13.6, [-1.6, 0.6, -0.8], 4.6], [19.2, [-0.2, 1.0, -0.8], 7.6], [23.2, [1.6, 1.3, -0.8], 4.8]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'illustrative fit: M0 = 8 mm/deg, E2 = 0.75 deg', up: 0.86 },
    },
    {
      id: 'bouma', dur: 32, title: 'Halos that merge in the periphery',
      beats: [
        { at: 0.4, say: 'Suppose shrouds merge when two surfaces lie closer than w = 3 mm.' },
        { at: 4.8, say: 'First order: the gap is s·M(E), so s* = w(1 + E/E2)/M0.' },
        { at: 9.2, say: `Critical spacing ${f3(V.SC_LIN[0])}, ${f3(V.SC_LIN[1])}, ${f3(V.SC_LIN[2])}, ${f3(V.SC_LIN[3])} degrees.` },
        { at: 13.6, say: `So s*/E tends to w/(M0·E2) = ${f3(V.BOUMA_LIN)}: Bouma's half.` },
        { at: 18.0, say: 'Exactly on the log-polar map: u(E + s) − u(E) = w.' },
        { at: 22.4, say: `Solved: s* = (E2 + E)(exp(0.5) − 1), so s*/E tends to ${f3(V.BOUMA_EXACT)}.` },
        { at: 27.0, say: 'Grow and spread letters with magnification, and halos stay apart.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 9.4], [0, 0.3, 0], 10), cam(16, [0.0, 1.0, 9.0], [0, 0.3, 0], 10), cam(32, [0.3, 1.2, 9.4], [0.3, 0.3, 0], 10)], [[0.0, [-2.75, -0.9, 0.0], 3.4], [6.0, [-1.6, 1.4, -1.2], 4.2], [10.4, [0.2, -0.2, -0.4], 4.4], [13.6, [-1.25, 1.1, -1.0], 4.0], [18.0, [2.4, 1.0, -1.2], 4.0], [27.8, [0.64, -0.9, 0.0], 3.4]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }, { at: 27.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our merging distance w = 3 mm; M0 = 8, E2 = 0.75 (illustrative)', right: 0.1, up: 0.7 },
    },
    {
      id: 'change-blindness', dur: 30, title: 'A cup of water over a flickering courtyard',
      beats: [
        { at: 0.4, say: 'No detailed world map: a gorilla walks through unnoticed.', concept: 'change blindness' },
        { at: 4.8, say: 'Each blank between two pictures flashes transients over every tile.' },
        { at: 9.2, say: `Attention spreads thin: shares ${f3(V.FLICKER[0].share)}, ${f3(V.FLICKER[1].share)}, ${f3(V.FLICKER[2].share)}, ${f3(V.FLICKER[3].share)}.` },
        { at: 13.6, say: 'If a resonance needs 0.3, a change among ten lit tiles fails.' },
        { at: 18.0, say: `Pour the cup on one tile: ${f3(V.FOCUS.focus)} against ${f3(V.FOCUS.other)}, three times more.` },
        { at: 22.4, say: 'Joined dots vanish together: grouping forms without awareness.' },
        { at: 26.4, say: 'A turning grid refreshes its transients; still dots lose to it.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.4, 7.6], [0, -0.6, 0], 9.5), cam(15, [0.2, 3.6, 7.2], [0.2, -0.7, 0], 9.5), cam(30, [0.0, 3.2, 7.8], [0, -0.5, 0], 9.5)], [[0.0, [0.0, -1.0, -0.1], 6.6], [10.4, [-2.0, 0.4, -1.8], 4.0], [13.6, [0.0, -0.8, 0.0], 4.0], [18.0, [1.2, -0.6, 0.0], 3.6], [23.4, [2.2, 0.6, -2.2], 3.0]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: x = I/(1 + ΣI), a resonance needs 0.3', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 6; on Wikipedia, crowding, cortical magnification and change blindness (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Cortical_magnification',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. M0 = 8 mm/deg and E2 = 0.75 deg are a common illustrative fit; w = 3 mm and the share toy are ours, computed by js/core/cmrb/attention.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Paper and water',
  anchors: Object.freeze([
    Object.freeze({ noun: 'parchment', shares: 'grows coarser grained toward its edge' }),
    Object.freeze({ noun: 'halo', shares: 'a glow around one letter that can merge with its neighbour' }),
    Object.freeze({ noun: 'cup', shares: 'holds a fixed amount to pour out' }),
    Object.freeze({ noun: 'puddle', shares: 'spreads thinner the more ground it covers' }),
  ]),
});

export const CAST = Object.freeze([
  part('cortical magnification', 'parchment', 'chalk', 'magnification', 'M(E) = M0/(1 + E/E2) and its integral, the log-polar position u(E)', 'a sheet whose fibres coarsen from its centre to its edge',
    'c10d2.magnification', 'Paper fibre is a texture; magnification is how much cortex each degree receives, and receptive fields grow with it.'),
  part('crowding as merged shrouds', 'halo', 'light', 'bouma', 'two items share a shroud when their log-polar distance is below w; s* = (E2 + E)(e^0.5 − 1)', 'glowing halos around ink letters that merge when slid outward unchanged',
    'c10d2.bouma', 'Shrouds merge because peripheral cells pool larger regions and compete, not because attention diffuses like ink.'),
  part('a normalized attention', 'cup', 'glass', 'change-blindness', 'each of n flicker-lit regions gets 1/(1 + n) of a bounded total', 'a fixed cup of water spread over every sparkling tile',
    'c10d2.change-blindness', 'Attention is an activity distribution limited by competition, not a liquid; the courtyard shows only the bookkeeping.'),
  part('a volitional focus', 'puddle', 'water', 'change-blindness', 'boosting one region\'s input by b gives it b times the share of every other', 'the cup poured on one tile, its puddle deep while the rest are damp',
    'c10d2.focus', 'Normalization is a tendency of competition, not a conservation law, and a focus grows into a shroud only through the recurrent loop.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * Regions lit by inputs I compete in a feedforward network integrated by RK4 from rest for 30 units [ours]: shunting
 * dx_i/dt = -x_i + (1 - x_i) I_i - x_i sum_{k != i} I_k (A = B = 1), or, with `additive`, dx_i/dt = -x_i + I_i - sum_{k != i} I_k.
 */
function litRun(I, { additive = false } = {}) {
  const tot = I.reduce((a, b) => a + b, 0); const dt = 0.01;
  const d = (x) => x.map((v, i) => (additive ? -v + I[i] - (tot - I[i]) : -v + (1 - v) * I[i] - v * (tot - I[i])));
  let x = I.map(() => 0); const add = (a, b, h) => a.map((v, i) => v + h * b[i]);
  for (let s = 0; s < 3000; s += 1) { const k1 = d(x); const k2 = d(add(x, k1, dt / 2)); const k3 = d(add(x, k2, dt / 2)); const k4 = d(add(x, k3, dt)); x = x.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
  return x;
}
export const PROOFS = Object.freeze({
  'c10d2.magnification': P('For eccentricities from 0.25 to 40 degrees: M(E) falls as E grows, u(E) rises, and u is the integral of M (its slope over a small step matches M at the midpoint to 1e-5), so equal steps outward take ever less cortex.',
    () => every([0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 24, 28, 32, 36, 40], (e) => {
      const h = 1e-3; const slope = (corticalPosition(e + h) - corticalPosition(e - h)) / (2 * h);
      if (Math.abs(slope - magnification(e)) > 1e-5) return `slope ${slope} against ${magnification(e)}`;
      if (!(magnification(e + 1) < magnification(e))) return 'M not falling';
      return corticalPosition(e + 2) - corticalPosition(e + 1) < corticalPosition(e + 1) - corticalPosition(e) ? true : 'steps not shrinking';
    })),
  'c10d2.bouma': P('For eccentricities 1 to 30 degrees and spacings around the critical one: two items crowd (log-polar distance below w = 3 mm) exactly when their spacing is below s* = (E2 + E)(e^0.5 − 1); the first-order s* = w(1 + E/E2)/M0 is always smaller; and s*/E falls toward 0.649 while the first-order ratio falls toward 0.5.',
    () => every(grid([1, 2, 5, 10, 20, 30], [0.8, 0.99, 1.01, 1.25]), ([e, k]) => {
      const sx = criticalSpacingLogPolar(e); const s = sx * k;
      if (crowded(e, s) !== (k < 1)) return `crowded ${crowded(e, s)} at ${k}`;
      if (!(criticalSpacing(e) < sx)) return 'first order not below';
      const r = sx / e; const r2 = criticalSpacingLogPolar(e * 2) / (e * 2);
      return r2 < r && r2 > Math.exp(0.5) - 1 && criticalSpacing(e * 2) / (e * 2) > 0.5 ? true : 'ratios';
    })),
  'c10d2.change-blindness': P('When n regions (1 to 24) are lit equally by a flicker, the share changeBlindness gives each equals the activity the shunting competition reaches when integrated by RK4 from rest (to 1e-6), every lit region ends equal, and a share reaches the resonance level 0.3 exactly when the simulated activity does, which happens only for one or two regions. Negative control: an additive (unshunted) competition gives a different share, which the same comparison rejects.',
    () => control(every(Array.from({ length: 24 }, (_, i) => i + 1), (n) => {
      const c = changeBlindness(n); const x = litRun(Array(n).fill(1));
      if (Math.abs(c.share - x[0]) > 1e-6) return `share ${c.share} against the run ${x[0]}`;
      if (Math.max(...x) - Math.min(...x) > 1e-9) return 'lit regions ended unequal';
      if (c.resonates !== (x[0] >= 0.3)) return 'resonance disagrees with the run';
      return c.resonates === (n <= 2) ? true : `n ${n}`;
    }), () => Math.abs(changeBlindness(3).share - litRun([1, 1, 1], { additive: true })[0]) > 1e-6, 'the additive share'), { cases: 25, domain: 'n = 1 to 24 flicker-lit regions, resonance level 0.3, plus one negative control' }),
  'c10d2.focus': P('A focus multiplying one region\'s input by b (1.5 to 5) against 1 to 15 unit regions: focusAdvantage\'s shares equal the shunting competition integrated by RK4 from rest (to 1e-6), the simulated focus ends exactly b times each rival (to 1e-6), and its simulated share falls as one more rival is lit. Negative control: an additive (unshunted) competition gives a different focus share, which the same comparison rejects.',
    () => control(every(grid([1.5, 2, 3, 5], [1, 3, 5, 9, 15]), ([b, k]) => {
      const a = focusAdvantage({ boost: b, others: k }); const x = litRun([b, ...Array(k).fill(1)]);
      if (Math.abs(a.focus - x[0]) > 1e-6 || Math.abs(a.other - x[1]) > 1e-6) return `shares ${a.focus}, ${a.other} against the run ${x[0]}, ${x[1]}`;
      if (Math.abs(x[0] / x[1] - b) > 1e-6) return `simulated ratio ${x[0] / x[1]}`;
      return litRun([b, ...Array(k + 1).fill(1)])[0] < x[0] ? true : 'not falling';
    }), () => Math.abs(focusAdvantage({ boost: 3, others: 3 }).focus - litRun([3, 1, 1, 1], { additive: true })[0]) > 1e-6, 'the additive share'),
  ),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const XE = (e) => -3.6 + 0.36 * e; // eccentricity along the sheet (deg -> world)
const magSet = set('mg', (l) => {
  const out = [
    table('mg-box', [0, 0], 8.6, 2.0, { tint: '#1e2228' }),
    { id: 'mg-paper', kind: 'slab', material: 'chalk', channel: 1, tint: '#f1ead8', pos: [0, FY + 0.06, 0], size: [8.0, 0.04, 1.4], g: 200, k: 0.7 },
  ];
  // fibre ticks: equal cortical steps of 2 mm, placed at the eccentricity they reach (dense at the fovea, sparse outward)
  for (let k = 1; k <= 14; k += 1) {
    const u = 2 * k; const e = 0.75 * (Math.exp(u / 6) - 1); if (e > 20) break;
    out.push({ id: `mg-f${k}`, kind: 'bar', material: 'chalk', channel: 2, tint: '#8f8572', a: [XE(e), FY + 0.1, -0.6], b: [XE(e), FY + 0.1, 0.6], thick: 0.012, g: 12, from: 1 });
  }
  E.forEach((e, i) => {
    out.push({ id: `mg-m${i}`, kind: 'slab', material: 'gold', channel: 2, pos: [XE(e), FY + 0.1 + V.MAG[i] * 0.25, -0.2], size: [0.18, V.MAG[i] * 0.5, 0.18], g: 30, from: 2 });
    out.push({ ...txt(f2(V.MAG[i]), [XE(e), FY + 0.32 + V.MAG[i] * 0.5, -0.05], { h: 0.16, ink: 'gold', from: 2 }), id: `mg-mv${i}` });
    out.push({ ...txt(`${e}°`, [XE(e), FY + 0.12, 0.9], { h: 0.16, ink: 'chalk', from: 1 }), id: `mg-e${i}` });
  });
  const pts = Array.from({ length: 41 }, (_, k) => { const e = k / 2; return [XE(e), 0.6 + corticalPosition(e) * 0.07, -0.8]; });
  out.push({ ...curve(pts, { mat: 'brass', thick: 0.03, from: 3 }), id: 'mg-u', float: 'a plotted curve: u(E) drawn over the scale it measures' });
  out.push(...slate('mg-sl', [-1.6, 2.35, -1.6], ['M(E) = M0/(1 + E/E2)', 'u(E) = ∫ M = M0·E2·ln(1 + E/E2)'], { h: 0.17, from: 3, froms: [2, 3], ink: 'gold' }));
  E.forEach((e, i) => out.push({ ...txt(f2(V.U[i]), [XE(e), 0.85 + V.U[i] * 0.07, -0.75], { h: 0.14, ink: 'gold', from: 4 }), id: `mg-uv${i}` }));
  return out;
}, (l, end) => [
  lab('fov', 'fovea: fine', [XE(0), FY + 0.6, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 6.8, 7.4, 12.8, 13.2) }),
  lab('per', 'periphery: coarse', [XE(12), FY + 0.6, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 6.8, 7.4, 12.8, 13.2) }),
  lab('cur', 'u(E): millimetres of cortex from the fovea', [XE(10), 2.75, -0.8], { tone: 'light', size: 'xs', alpha: end(18.8) }),
  lab('brk', 'the analogy breaks: magnification is cortex per degree, not paper texture; receptive fields grow with it', ([0, FY - 0.35, 1.2]).map((v, i) => v + [0, 0.9, 0][i]), { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

const ROWX = (e) => -3.2 + 0.32 * e;
const letterRow = (id, e, s, h, from, to, merged) => {
  const xs = [-s, 0, s].map((d) => ROWX(e + d)); const out = [];
  xs.forEach((x, i) => out.push({ ...txt('NTH'[i], [x, h, 0.3], { h: 0.26 + 0.02 * e, ink: 'gold', font: 'serif', from, to }), id: `${id}-l${i}` }));
  if (merged) out.push({ ...cloud('light', [(xs[0] + xs[2]) / 2, h, 0.1], [xs[2] - xs[0] + 0.5, 0.5, 0.3], { g: 260, k: 0.8, from, to }), id: `${id}-h` });
  else xs.forEach((x, i) => out.push({ ...cloud('light', [x, h, 0.1], [0.28, 0.42, 0.25], { g: 90, k: 0.8, from, to }), id: `${id}-h${i}` }));
  return out;
};
const boumaSet = set('bm', (l) => {
  const out = [
    table('bm-dais', [0, 0], 9.0, 2.0, { tint: '#24222a' }),
    { id: 'bm-paper-sheet', kind: 'slab', material: 'chalk', channel: 1, tint: '#efe8d6', pos: [-0.2, -0.95, -0.1], size: [7.4, 0.9, 0.06], g: 160, k: 0.6 },
    ...easel('bm-paper-ez', { x: [-3.9, 3.5], y: [-1.4, -0.5], z: -0.1, d: 0.06, floorY: FY }),
    ...letterRow('bm-a', 1.4, 0.9, -0.95, 0, 2, false),
    ...letterRow('bm-b', 12, 0.9, -0.95, 2, 6, crowded(12, 0.9)),
    ...letterRow('bm-c', 12, criticalSpacingLogPolar(12) * 1.15, -0.95, 6, undefined, crowded(12, criticalSpacingLogPolar(12) * 1.15)),
    ...slate('bm-s', [-1.6, 1.55, -1.4], ['s·M(E) = w', `s* = w(1 + E/E2)/M0 → ${f3(V.BOUMA_LIN)}·E`], { h: 0.17, from: 1, froms: [1, 3], ink: 'gold' }),
    ...slate('bm-x', [2.4, 1.55, -1.4], ['u(E + s) − u(E) = w', `s* = (E2 + E)(e^0.5 − 1) → ${f3(V.BOUMA_EXACT)}·E`], { h: 0.17, from: 4, froms: [4, 5], ink: 'gold' }),
  ];
  E.forEach((e, i) => {
    out.push({ ...txt(`${e}°: ${f3(V.SC_LIN[i])} | ${f3(V.SC_EXACT[i])}`, [-0.2, 0.75 - 0.22 * i, -0.4], { h: 0.15, ink: 'chalk', from: 2 }), id: `bm-t${i}` });
  });
  return out;
}, (l, end) => [
  lab('sep', 'near the fovea: three halos, three letters', [ROWX(1.4), -0.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 8.6, 9.0) }),
  lab('mrg', 'the same spacing at 12°: one halo, no letter readable', [ROWX(12), -0.3, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.8, 10.4, 26.4, 26.8) }),
  lab('tab', 'eccentricity: first-order | exact s*', [-0.2, 1.0, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 17.6, 18.0) }),
  lab('big', 'spaced past s*: halos apart again', [ROWX(12), -0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(27.6) }),
  lab('grp', 'grouping changes crowding (Herzog and colleagues, 2015); dARTSCAN simulated it (Foley and colleagues, 2012)', [0, FY - 0.35, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 28.0, 28.6) }),
  lab('brk', 'the analogy breaks: shrouds merge by pooling and competition, not by ink diffusing', [1.2, FY - 0.7, 1.2], { tone: 'dim', size: 'xs', alpha: end(23.0) }),
]);

const TILES = []; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 5; c += 1) TILES.push([-2.4 + 1.2 * c, -0.9 + 0.9 * r]);
const CHANGED = 7;
const flick = (l) => (Math.floor(l * 2.5) % 2 === 0 ? 1 : 0.25);
const changeSet = set('cb', (l) => {
  const lit = l < 4.8 ? 0 : l < 18.0 ? flick(l) : 0.5; const poured = win(l, 18.4, 19.4, 22.0, 22.4);
  const share = l < 9.2 ? 0 : V.FLICKER[3].share; const out = [table('cb-yard', [0, -0.1], 6.6, 3.2, { tint: '#2d2925' })];
  TILES.forEach(([x, z], i) => {
    out.push({ id: `cb-t${i}`, kind: 'slab', material: 'stone', channel: 1, tint: i === CHANGED ? (Math.floor(l / 0.8) % 2 ? '#8a7d6a' : '#6b6f78') : '#a39b90', pos: [x, FY + 0.05, z], size: [1.05, 0.08, 0.8], g: 40, k: 0.3 + 0.6 * lit });
    const wet = i === CHANGED ? share + poured * (V.FOCUS.focus - share) : share * (1 - poured) + poured * V.FOCUS.other;
    if (wet > 0) out.push({ id: `cb-w${i}`, kind: 'water', material: 'water', channel: 3, pos: [x, FY + 0.1, z], radius: 0.12 + 1.3 * wet, ripples: 1, g: 30, k: 0.9, alpha: clamp01(wet * 5) });
  });
  // the cup hangs from a pouring stand whose foot rests on the next tile
  const cup = [TILES[CHANGED][0] + 0.2 * poured, FY + 1.1 - 0.3 * poured, TILES[CHANGED][1]];
  out.push({ id: 'cb-cup-glass', kind: 'slab', material: 'glass', channel: 2, tint: '#cfe7ee', pos: cup, rot: [0, 0, 1.2 * poured], size: [0.3, 0.42, 0.3], g: 40 });
  out.push({ id: 'cb-cup-foot', kind: 'slab', material: 'iron', channel: 1, pos: [0.95, FY + 0.11, cup[2]], size: [0.3, 0.04, 0.3], g: 12 });
  out.push({ id: 'cb-cup-post', kind: 'bar', material: 'iron', channel: 1, a: [0.95, FY + 0.13, cup[2]], b: [0.95, FY + 1.5, cup[2]], thick: 0.04, g: 20 });
  out.push({ id: 'cb-cup-arm', kind: 'bar', material: 'iron', channel: 1, a: [0.95, FY + 1.5, cup[2]], b: [cup[0], cup[1] + 0.2, cup[2]], thick: 0.03, g: 16 });
  out.push({ ...cloud('light', [0, FY + 0.6, -0.1], [6.0, 0.6, 2.8], { g: 300, k: 1.2, from: 1, to: 3 }), id: 'cb-flash' });
  out.push(...slate('cb-sl', [-2.0, 0.55, -2.3], V.FLICKER.map((x) => `${x.n} lit: ${f3(x.share)}${x.resonates ? ' resonates' : ''}`), { h: 0.15, from: 2, ink: 'gold' }));
  // motion-induced blindness: a turning grid and two joined dots
  const ang = 0.6 * l; const fade = win(l, 23.0, 23.8, 26.0, 26.8);
  // a dark display board on an easel carries the turning grid and the joined dots
  out.push({ id: 'cb-mib-board', kind: 'slab', material: 'stone', channel: 1, tint: '#1c1b20', pos: [2.2, 0.55, -2.28], size: [1.9, 1.9, 0.1], g: 80, from: 4 });
  out.push(...easel('cb-mib-ez', { x: [1.25, 3.15], y: [-0.4, 1.5], z: -2.28, d: 0.1, from: 4 }));
  out.push({ id: 'cb-mib-grid', kind: 'grid', material: 'iron', channel: 1, pos: [2.2, 0.4, -2.2], rot: [0, 0, ang], xs: [-0.6, -0.3, 0, 0.3, 0.6], ys: [-0.6, -0.3, 0, 0.3, 0.6], z: 0, thick: 0.02, g: 120, from: 4 });
  out.push({ id: 'cb-mib-dots', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[1.8, 1.1, -2.15], [2.6, 1.1, -2.15]], g: 30, from: 4, alpha: 1 - fade });
  out.push({ id: 'cb-mib-bar', kind: 'bar', material: 'brass', channel: 2, a: [1.8, 1.1, -2.17], b: [2.6, 1.1, -2.17], thick: 0.012, g: 14, from: 4, alpha: 1 - fade });
  return out;
}, (l, end) => [
  lab('g', 'Simons and Chabris (1999): the gorilla; Rensink and colleagues (1997): flicker', [0, FY - 0.35, 1.7], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.8, 9.2) }),
  lab('ch', 'this tile changes each picture: unseen', [TILES[CHANGED][0], FY + 0.7, TILES[CHANGED][1]], { tone: 'ember', size: 'xs', alpha: win(l, 10.0, 10.6, 17.6, 18.0) }),
  lab('po', 'attention poured here: the change is obvious', [TILES[CHANGED][0], FY + 1.5, TILES[CHANGED][1]], { tone: 'gold', size: 'xs', alpha: win(l, 19.0, 19.6, 22.0, 22.4) }),
  lab('mib', 'dumbbell dots vanish together (Mitroff and Scholl, 2005)', [2.2, 1.5, -2.0], { tone: 'light', size: 'xs', alpha: win(l, 23.0, 23.6, 29.0, 29.6) }),
  lab('brk', 'the analogy breaks: attention is competing activity, not a liquid', [0, FY - 0.35, 1.7], { tone: 'dim', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { magnification: magSet, bouma: boumaSet, 'change-blindness': changeSet }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
