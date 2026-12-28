/**
 * Film c20 (book cmrb): the last four scenes as sets for the shared dive kit. The tide follows the trained sum R(t), the dam's
 * blocks follow each site's gated signal and learned weight, the nuclei follow c20-gates.js cerebellum; every printed number
 * comes from ./c20-values.js. The your-wheels scene shows the hold's start state (./c20-hold.js).
 */
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, chart, plot, marker, ticks, block, trail, cloud, FLAT } from './c20-kit.js';
import { wheelsFor, START } from './c20-hold.js';
import * as V from './c20-values.js';

const { f2, f3 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const upto = (pts, t) => { const a = pts.filter(([s]) => s <= t); return a.length > 1 ? a : pts.slice(0, 2); };

// =============================================== tide-gate =================================================================
// Two tides: trained at 0.4 s (film 2..10, 10 film s per model s) and at 1.6 s (film 13.2..21.2, 2.5 film s per model s).
const RUN16 = V.RUNS[3];
const CYCLES = [{ run: V.RUN04, isi: 0.4, l0: 2, l1: 10, T: 0.8 }, { run: RUN16, isi: 1.6, l0: 13.2, l1: 21.2, T: 3.2 }];
const NORM = CYCLES.map((c) => V.curveOf(c.run, 'R', c.T, 64).map(([t, v]) => [t / c.T, v / c.run.amp]));
const cycleAt = (l) => (l < 12.6 ? 0 : 1);
const tideGate = set('tg', (l) => {
  const ci = cycleAt(l); const c = CYCLES[ci]; const u0 = clamp((l - c.l0) / (c.l1 - c.l0), 0, 1);
  // after the second tide has run, it is shown again at high water (its crest)
  const u = ci === 1 && l > c.l1 + 0.6 ? c.run.peak / c.T : u0; const tm = u * c.T;
  const lev = V.R(c.run, tm) / c.run.amp; const open = lev > 0.97 ? 1 : 0;
  const y = FLOOR_Y + 0.15 + 0.9 * lev;
  const out = [floor('tg-floor'),
    { id: 'tg-wl', kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [-2.4, FLOOR_Y + 0.7, -0.9], size: [4.4, 1.4, 0.25], g: 120, k: 0.45 },
    { id: 'tg-wf', kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [-2.4, FLOOR_Y + 0.11, 0.95], size: [4.4, 0.22, 0.2], g: 60, k: 0.45 },
    { id: 'tg-sea', kind: 'water', material: 'water', channel: 2, pos: [-2.6, y, 0.0], radius: 1.6, ripples: 2, g: 300, k: 0.9 },
    { id: 'tg-gt-p', kind: 'slab', material: 'iron', channel: 1, pos: [-0.05, FLOOR_Y + 0.75, 0.0 - 0.2 * open], rot: [0, 1.2 * open, 0], size: [0.12, 1.5, 1.6], g: 60 },
  ];
  // boats moored on the basin, tugging at their ropes as the tide rises
  [-3.6, -2.6, -1.6].forEach((x, k) => {
    out.push({ id: `tg-b${k}-h`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + 0.08, 0.2], size: [0.55, 0.12, 0.25], g: 20, float: 'a boat afloat on the basin' });
    out.push({ id: `tg-b${k}-rope`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[x, y + 0.12, 0.3], [x, FLOOR_Y + 0.25, 0.9]]], thick: 0.012, g: 20, straight: true });
  });
  // the horn (CS) flashes at each cycle's start
  const horn = win(l, c.l0 - 0.4, c.l0, c.l0 + 0.6, c.l0 + 1.2);
  if (horn > 0.05) out.push({ id: 'tg-hn', ...cloud('light', [-4.4, FLOOR_Y + 1.5, -0.6], [0.2, 0.2, 0.2], { g: 60 }) });
  out.push({ id: 'tg-hb', kind: 'bar', material: 'brass', channel: 1, a: [-4.4, FLOOR_Y, -0.6], b: [-4.4, FLOOR_Y + 1.3, -0.6], thick: 0.05, g: 20 });
  out.push(word('tg-hw', 'CS', [-4.4, FLOOR_Y + 1.75, -0.4], { h: 0.18, ink: 'gold' }));
  // the gauge: the carved curves of both tides, each scaled to its own crest, time scaled to the cycle
  const ch = chart('tg-ch', [2.6, 0.7, -0.6], 4.0, 2.2, { T: 1, vmax: 1 });
  out.push(...ch.pieces, plot('tg-c0', ch.map, ci === 0 ? upto(NORM[0], u0) : NORM[0], { mat: 'chalk' }));
  out.push(plot('tg-c1', ch.map, ci === 1 ? upto(NORM[1], u0) : NORM[1].slice(0, 2), { mat: 'brass', from: 3 }));
  out.push(marker('tg-m', ch.map, 0.5, 1.05));
  out.push(word('tg-cn', 'gauge: R(t) trained at 0.4 s (chalk)', [2.6, 2.01, -0.48], { h: 0.12, ink: 'chalk' }));
  out.push(word('tg-cn2', 'and at 1.6 s (brass)', [2.6, 1.84, -0.48], { h: 0.12, ink: 'chalk' }));
  out.push(word('tg-cx', 'time in units of the trial (0 to 2 ISI); ISI marked', [2.6, -0.62, -0.48], { h: 0.11, ink: 'chalk' }));
  out.push(...board('tg-pd', [2.6, -1.35, -0.4], [
    'sharp at the ISI: the wait is unguarded',
    'flat from the cue: the response fires early',
  ], { h: 0.13, from: 1, to: 3 }));
  out.push(...board('tg-nm', [2.6, -1.35, -0.4], [
    `ISI 0.4: R(0.2) = ${f3(V.R02)}, peak ${f3(V.RUN04.amp)} at ${f3(V.RUN04.peak)} s`,
    `ISI 1.6: peak ${f3(RUN16.amp)} at ${f3(RUN16.peak)} s, width ${f3(RUN16.fwhm)}`,
  ], { h: 0.13, from: 3, to: 5 }));
  out.push(...board('tg-st', [2.6, -1.35, -0.4], [
    'START: 1 inhibit orienting from the cue on',
    '2 sustain motivated attention (OFC)',
    '3 peak when the reward is due',
  ], { h: 0.13, from: 5, to: 6 }));
  out.push(...board('tg-cv', [2.6, -1.35, -0.4], [
    'marker: the CNV, warning to imperative',
    'DNMS: sample, delay, choose the new one',
  ], { h: 0.13, from: 6 }));
  return out;
}, (l, end) => [
  lab('moor', 'boats stay moored the whole wait: no orienting', [-2.6, 0.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('high', 'only at high water does the gate open: response', [-0.6, 1.2, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.4, 9.0, 12.0, 12.6) }),
  lab('broad', 'a later tide: a longer, broader swell', [-2.6, 0.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'tides are periodic; this one each cue triggers', [0.8, 2.6, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

// =============================================== archer ====================================================================
const BOW = [-3.2, 0.2, 0]; const TGT = [3.4, 0.2, -0.3]; const REL = 15.2;
// the target is turned to face the bow (and partly the viewer): its face's normal n; the arrow stops in its face
const TA = -0.9; const TN = [Math.sin(TA), 0, Math.cos(TA)]; const TAT = (d) => TGT.map((x, i) => x + d * TN[i]);
const archer = set('ar', (l) => {
  const draw = ease((l - 9.2) / 1.2) * (l < REL ? 1 : 0); const fly = clamp01((l - REL) / 1.0);
  const [bx, by, bz] = BOW; const pull = 0.35 * draw;
  const limb = Array.from({ length: 13 }, (_, k) => { const a = -0.9 + (1.8 * k) / 12; return [bx + 0.35 * Math.cos(a) - 0.35, by + 1.0 * Math.sin(a), bz]; });
  const out = [floor('ar-floor'),
    { id: 'ar-bow', kind: 'band', material: 'wood', channel: 1, path: limb, width: 0.07, g: 70 },
    { id: 'ar-str', kind: 'tubes', material: 'thread', channel: 2, paths: [[limb[0], [bx - 0.35 - pull, by, bz], limb[12]]], thick: 0.012, g: 80, straight: true },
    // the bow rests in a rack: a post up to its grip, on a foot; the target stands on its own post
    { id: 'ar-st', kind: 'bar', material: 'wood', channel: 1, a: [bx, FLOOR_Y + 0.03, bz - 0.06], b: [bx, by - 0.02, bz - 0.06], thick: 0.06, g: 30 },
    { id: 'ar-sf', kind: 'slab', material: 'wood', channel: 1, pos: [bx, FLOOR_Y + 0.055, bz - 0.06], size: [0.5, 0.05, 0.4], g: 12 },
    { id: 'ar-tp', kind: 'bar', material: 'wood', channel: 1, a: [TAT(-0.1)[0], FLOOR_Y + 0.03, TAT(-0.1)[2]], b: [TAT(-0.1)[0], TGT[1] + 0.2, TAT(-0.1)[2]], thick: 0.07, g: 24 },
    { id: 'ar-tf', kind: 'slab', material: 'wood', channel: 1, pos: [TAT(-0.1)[0], FLOOR_Y + 0.055, TAT(-0.1)[2]], size: [0.6, 0.05, 0.5], g: 12 },
    { id: 'ar-tg', kind: 'disc', material: 'stone', channel: 1, pos: TGT, rot: [0, TA, 0], radius: 0.55, thick: 0.1, g: 80, k: 0.5 },
    { id: 'ar-tc', kind: 'disc', material: 'gold', channel: 3, pos: TAT(0.06), rot: [0, TA, 0], radius: 0.16, thick: 0.04, g: 20 },
  ];
  // the arrow: drawn back, then in flight to the target
  // the arrow rests against the side of the bow's grip (az), not through it
  const ax0 = bx - 0.35 - pull; const TE = TAT(0.02); const az = bz + 0.03; const head = l < REL ? [ax0 + 1.1, by, az] : [ax0 + 1.1 + (TE[0] - ax0 - 1.1) * fly, by + 0.25 * Math.sin(Math.PI * fly), az + (TE[2] - az) * fly];
  out.push({ id: 'ar-ar-s', kind: 'bar', material: 'wood', channel: 1, a: [head[0] - 1.1, head[1], head[2]], b: head, thick: 0.025, g: 24, ...(l > REL && fly < 1 ? { float: 'an arrow in flight' } : {}) });
  // the eye-lens that snaps to the target, the ratchet that holds the draw, the metronome that releases
  const snap = ease((l - 4.8) / 0.4);
  out.push({ id: 'ar-eye-lens', kind: 'lens', material: 'glass', channel: 2, pos: [bx - 0.9, by + 0.35, bz + 0.3], radius: 0.18, thick: 0.05, rot: [0, -0.9 + 0.9 * snap, 0], g: 30, from: 1 });
  out.push({ id: 'ar-eye-post', kind: 'bar', material: 'wood', channel: 1, a: [bx - 0.9, FLOOR_Y + 0.03, bz + 0.23], b: [bx - 0.9, by + 0.35, bz + 0.23], thick: 0.035, g: 20, from: 1 });
  out.push({ id: 'ar-eye-foot', kind: 'slab', material: 'wood', channel: 1, pos: [bx - 0.9, FLOOR_Y + 0.055, bz + 0.2], size: [0.3, 0.05, 0.3], g: 10, from: 1 });
  out.push({ id: 'ar-eye-ratchet', kind: 'gear', material: 'iron', channel: 2, pos: [bx - 0.9, by - 0.35, bz + 0.3], radius: 0.2, teeth: 12, angle: 1.5 * draw, thick: 0.08, g: 40, from: 2 });
  const swing = l > 9.2 && l < REL ? 0.5 * Math.sin((Math.PI * (l - 9.2)) / 1.5) : 0;
  out.push({ id: 'ar-mt-box', kind: 'slab', material: 'brass', channel: 1, pos: [0.4, FLOOR_Y + 0.3, -0.8], size: [0.5, 0.6, 0.35], g: 30, from: 3 });
  out.push({ id: 'ar-mt-rod', kind: 'bar', material: 'brass', channel: 1, a: [0.4, FLOOR_Y + 0.55, -0.6], b: [0.4 + 0.9 * Math.sin(swing), FLOOR_Y + 0.55 + 0.9 * Math.cos(swing), -0.6], thick: 0.03, g: 20, from: 3 });
  // a distractor: a leaf fluttering past while the draw is held
  if (l > 11 && l < 15) out.push({ id: 'ar-lf', ...cloud('leaf', [-1.6 + 1.2 * (l - 11), 1.4 - 0.25 * (l - 11), 0.6], [0.12, 0.08, 0.12], { g: 40 }) });
  out.push(...board('ar-th', [1.0, 2.0, -1.4], [
    'hippocampus: conditioned fear, timed',
    'cerebellum: the discrete blink, timed',
  ], { h: 0.14, from: 0, to: 4 }));
  out.push(...board('ar-cp', [1.0, 2.0, -1.4], [
    '1 fast motivated attention',
    '2 timed responding (cerebellum)',
    '3 timed persistence, orienting held back',
  ], { h: 0.14, from: 4 }));
  return out;
}, (l, end) => [
  lab('eye', 'fast attention: the eye snaps to the target', [-4.0, 1.0, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('pre', 'value complete: it could loose now, too early', [-2.6, -0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('cnt', 'released on the learned count', [0.4, 0.4, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('brk', 'no archer: three circuits working together', [0.0, -1.2, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== sluice-blocks ==============================================================
// Model time: the cue at film 5.0, 8 film s per model s for the swelling; the teaching stream at the ISI; the test from 13.2;
// the ablation from 17.4.
const BX = (k) => -4.3 + k * 0.42; const CREST = FLOOR_Y + 1.25; const SW = 8;
const G1 = V.PICK.map((i) => { const s = V.site(V.RATES[i]); return { s, gmax: s.amp }; });
const NPTS = V.curveOf(V.CB, 'n', 1.6, 64); const APTS = V.curveOf(V.CB_ABL, 'n', 1.6, 64);
const sluice = set('sb', (l) => {
  const tm = clamp((l - 5.0) / SW, 0, 1.6);
  const trained = l > 11.0; const testing = l > 13.2; const cut = l > 17.4;
  const out = [floor('sb-floor'),
    { id: 'sb-dam', kind: 'slab', material: 'stone', channel: 1, tint: '#76705f', pos: [-2.2, FLOOR_Y + 0.62, 0.1], size: [4.6, 1.24, 0.5], g: 220, k: 0.45 },
    { id: 'sb-res', kind: 'water', material: 'water', channel: 2, pos: [-2.2, FLOOR_Y + 1.05, -0.9], radius: 1.4, ripples: 2, g: 260, k: 0.9 },
  ];
  // the blocks: each swells with its site's gated signal; after training those that sampled the US are worn (LTD)
  G1.forEach(({ s, gmax }, k) => {
    const sw = l > 5.0 && l < 13.2 ? V.valueAt(s, 'g', tm) / gmax : 0;
    const wear = trained ? V.CB_Z[k] / V.CB_ZMAX : 0;
    out.push({ ...block(`sb-k${k}-b`, BX(k), CREST, sw, wear), ...(cut ? { alpha: 0.35 } : {}) });
  });
  // the cue flag
  out.push({ id: 'sb-fl', kind: 'bar', material: 'brass', channel: 1, a: [-4.9, FLOOR_Y, 0.4], b: [-4.9, FLOOR_Y + 0.4 + 1.2 * ease((l - 4.6) / 0.6), 0.4], thick: 0.04, g: 20, from: 1 });
  // the teaching stream from the side, at the ISI (model 0.5 s) during training
  const teach = win(l, 5.0 + SW * V.CB_ISI - 0.2, 5.0 + SW * V.CB_ISI, 5.0 + SW * V.CB_ISI + 0.6, 5.0 + SW * V.CB_ISI + 1.0);
  if (teach > 0.05) out.push({ id: 'sb-te', ...trail('water', [[0.9, CREST + 1.0, 0.6], [BX(5), CREST + 0.5, 0.4]], { g: 90, jitter: 0.04 }) });
  // the test: water through the dam with the nuclear response n(t); after the cut, n of the ablated toy
  const tt = clamp((l - (cut ? 17.4 : 13.2)) / 2.5, 0, 1.6);
  const flow = testing ? (cut ? V.valueAt(V.CB_ABL, 'n', tt) / V.CB_ABL.amp : V.valueAt(V.CB, 'n', tt) / V.CB.amp) : 0;
  if (flow > 0.05) out.push({ id: 'sb-fw', ...trail('water', [[BX(5), CREST, 0.4], [BX(5) + 0.4, FLOOR_Y + 0.1, 1.2]], { g: Math.round(20 + 120 * flow), jitter: 0.03 + 0.08 * flow }) });
  // the chart of the nuclei: intact (brass) and ablated (rust)
  const ch = chart('sb-ch', [2.6, 0.7, -0.6], 4.0, 2.2, { T: 1.6, vmax: 1.05, from: 3 });
  out.push(...ch.pieces, plot('sb-n', ch.map, upto(NPTS, testing ? (cut ? 1.6 : tt) : 0), { mat: 'brass', from: 3 }));
  out.push(plot('sb-a', ch.map, upto(APTS, cut ? tt : 0), { mat: 'chalk', from: 4 }));
  out.push(marker('sb-isi', ch.map, V.CB_ISI, 1.05, { from: 3 }));
  out.push(...ticks('sb-tk', ch.map, [0, 0.5, 1, 1.5], { from: 3, fmt: (t) => `${t} s` }));
  out.push(word('sb-cn', 'deep nuclei, trained at 0.5 s: intact (brass), cortex cut (chalk)', [2.6, 1.95, -0.48], { h: 0.11, ink: 'chalk', from: 3 }));
  out.push(...board('sb-nm', [2.6, -1.35, -0.4], [
    `intact: onset ${f3(V.CB.onset)} s, peak ${f3(V.CB.peak)} s`,
    `cut: onset ${f3(V.CB_ABL.onset)} s (Perrett et al. 1993)`,
  ], { h: 0.13, from: 3, to: 5 }));
  out.push(...board('sb-mg', [2.6, -1.35, -0.4], [
    'mGluR1 → IP3 → delayed Ca²⁺ from stores',
    'a calcium gradient gives the rates rᵢ',
    'turtle cones: brighter flash, later peak',
  ], { h: 0.13, from: 5, to: 6 }));
  out.push(...board('sb-da', [2.6, -1.35, -0.4], [
    'SNc: a learned cue bursts; an expected',
    'reward is cancelled; an omission dips',
  ], { h: 0.13, from: 6 }));
  return out;
}, (l, end) => [
  lab('hold', 'Purkinje cells: a dam holding the nuclei back', [-2.2, 1.05, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.8) }),
  lab('ltd', 'worn where swollen at the US (LTD); rest LTP', [-2.2, 1.35, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('cut', 'face cut: water at once, a premature response', [-2.2, 1.35, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'blocks do not swell by calcium; LTP restores', [0.8, 2.6, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

// =============================================== your-wheels =================================================================
const yourWheels = set('yw', (l) => wheelsFor('yw', START, (0.6 * l) % 3.4), (l) => [
  lab('pan', 'gold in each pan: what that wheel learned', [1.6, -1.55, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 10.0, 10.6) }),
]);

export const SETS2 = Object.freeze({ 'tide-gate': tideGate, archer, 'sluice-blocks': sluice, 'your-wheels': yourWheels });
void FLAT; void f2;
