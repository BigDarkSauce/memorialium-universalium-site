/**
 * Film c20 (book cmrb): the first four scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the
 * kit derives grains and solid bodies). Ripples, sand, leashes and curves move by js/core/cmrb/timing.js; every printed number
 * comes from ./c20-values.js. Model time runs slower than film time (a stated factor) so that sub-second events can be seen.
 */
import { column } from '../../../../core/cinema/props.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, FT, board, word, hourglass, glassRow, chart, plot, marker, pond, dog, strike, ticks, FLAT } from './c20-kit.js';
import * as V from './c20-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROPE = 'a slack rope sags';

const { f2, f3, list } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const upto = (pts, t) => pts.filter(([s]) => s <= t);
const V3 = (p, dz) => [p[0], p[1], p[2] + dz];

// =============================================== ripples ==================================================================
// Ten stones (the ten drawn sites, slow = large) around a float; each ring reaches the float at its site's peak time.
const PC = [-1.9, FLOOR_Y + 0.06, 0]; const PR = 2.5; const DIST = 1.7; const SLOW = 3; // film seconds per model second
const DROP = 1.6;
const STONES = V.TEN.map((s, i) => { const a = Math.PI * (0.15 + (0.7 * i) / 9) + Math.PI; return { s, x: PC[0] + DIST * Math.cos(a), z: PC[2] - 0.9 * DIST * Math.sin(a), size: 0.06 + 0.16 * (s.peak / V.TEN[0].peak) ** 0.5 }; });
const SUMG = (t) => V.PICK.reduce((acc, i) => acc + V.valueAt(V.site(V.RATES[i]), 'g', t), 0);
const RIP_T = 3.6;
const RIP_PTS = Array.from({ length: 73 }, (_, k) => { const t = (RIP_T * k) / 72; return [t, SUMG(t)]; });
const RIP_MAX = Math.max(...RIP_PTS.map((p) => p[1]));
const ripples = set('rp', (l) => {
  const out = [floor('rp-floor'), ...pond('rp-p', PC, PR, STONES.map((st) => {
    const age = l - DROP; if (age <= 0) return [st.x, st.z, 0, 0];
    const r = (DIST * age) / (SLOW * st.s.peak); return [st.x, st.z, r, 1 - clamp01((r - DIST) / 1.2)];
  }))];
  // stones: held above the pond, then dropped
  const fall = ease((l - DROP + 0.5) / 0.5);
  STONES.forEach((st, k) => out.push({ id: `rp-st${k}-s`, kind: 'spheres', material: 'stone', channel: 1, radius: st.size, points: [[st.x, PC[1] + 1.4 * (1 - fall) + st.size * 0.5, st.z]], g: Math.round(10 + 60 * st.size) }));
  // the float at the centre bobbing with the summed gated signals
  const tm = Math.max(0, (l - DROP) / SLOW); const bob = SUMG(Math.min(tm, RIP_T)) / RIP_MAX;
  out.push({ id: 'rp-fl-b', kind: 'spheres', material: 'gold', channel: 3, radius: 0.14, points: [[PC[0], PC[1] + 0.1 + 0.3 * bob, PC[2]]], g: 40 });
  const ch = chart('rp-ch', [2.85, 0.55, -0.5], 3.9, 2.3, { T: RIP_T, vmax: RIP_MAX, from: 1 });
  out.push(...ch.pieces, plot('rp-sum', ch.map, upto(RIP_PTS, Math.min(tm, RIP_T)).length > 1 ? upto(RIP_PTS, Math.min(tm, RIP_T)) : RIP_PTS.slice(0, 2), { mat: 'wax', from: 1 }));
  out.push(...ticks('rp-tk', ch.map, [0, 1, 2, 3], { from: 1, fmt: (t) => `${t} s` }));
  out.push(word('rp-ct', 'the float: Σ f(xᵢ)·yᵢ of ten sites', [2.85, 1.95, -0.38], { h: 0.15, ink: 'chalk', from: 1 }));
  out.push(...board('rp-tb', [2.85, -1.25, -0.3], [
    `ten rates ${f2(V.TEN[0].r)} … ${f2(V.TEN[9].r)} per s`,
    `peaks ${f3(V.TEN[9].peak)} … ${f3(V.TEN[0].peak)} s`,
  ], { h: 0.15, from: 3, to: 4 }));
  out.push(...board('rp-ec', [2.85, -1.25, -0.3], [
    'lateral entorhinal: time cells (spectral timing)',
    'medial entorhinal: grid cells (spectral spacing)',
  ], { h: 0.14, from: 4, to: 5 }));
  out.push(...board('rp-re', [2.85, -1.25, -0.3], [
    'hippocampus · cerebellum · basal ganglia',
    'and HeLa calcium units: one rate gradient',
  ], { h: 0.14, from: 5 }));
  return out;
}, (l, end) => [
  lab('cell', 'one cell: a brief ripple', [PC[0] - 1.4, 0.4, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.2, 8.8) }),
  lab('pop', 'the population: a long, staggered trace', [PC[0], 0.9, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('brk', 'ripples add by physics; brain weights learn', [PC[0], 1.0, 0.6], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== missing-plank ============================================================
const ZD = 0.9; const ZT = -0.7; const GAP = [-0.5, 0.5]; const PY = FLOOR_Y + 0.55;
const planks = (prefix, z, gap) => {
  const xs = Array.from({ length: 14 }, (_, k) => -3.9 + k * 0.45).filter((x) => !gap || x < gap[0] || x > gap[1]);
  return xs.map((x, k) => ({ id: `${prefix}${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a7f70', pos: [x, PY, z], size: [0.4, 0.07, 0.7], g: 14, k: 0.45 }));
};
const pier = (id, x, z) => column(id, { foot: [x, FT, z], height: PY - 0.035 - FT, radius: 0.1 }).pieces;
const walker = (id, x, z) => ({ id: `${id}-b`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [[x, PY + 0.16, z]], g: 20 });
const missingPlank = set('mp', (l) => {
  const out = [floor('mp-floor'), ...planks('mp-a', ZD), ...planks('mp-b', ZT, GAP),
    { id: 'mp-bk', kind: 'slab', material: 'stone', channel: 1, tint: '#6d6457', pos: [2.55, PY - 0.25, 0.1], size: [0.9, 0.55, 2.6], g: 60, k: 0.45 },
    { id: 'mp-cs', kind: 'slab', material: 'gold', channel: 3, pos: [-3.9, PY + 0.06, ZD], size: [0.4, 0.04, 0.7], g: 14 },
    { id: 'mp-cs2', kind: 'slab', material: 'gold', channel: 3, pos: [-3.9, PY + 0.06, ZT], size: [0.4, 0.04, 0.7], g: 14 },
    // stone piers under each bridge's first plank, and under the last plank before the trace bridge's gap
    ...pier('mp-pa', -3.9, ZD), ...pier('mp-pb', -3.9, ZT), ...pier('mp-pg', GAP[0] - 0.25, ZT),
  ];
  const rope = l > 20.0 ? 1 : 0; // the walker crosses only once the rope is solid (it forms over 17.4 to 19)
  // walkers cross in loops of 4 s; on the trace bridge they stop at the gap until the rope is there
  const u = ((l % 4) / 4); const xa = -3.9 + 6.4 * u;
  out.push(walker('mp-wa', xa, ZD));
  const xb = rope ? xa : Math.min(xa, GAP[0] - 0.1);
  out.push(walker('mp-wb', xb, ZT));
  out.push({ id: 'mp-po', kind: 'bar', material: 'brass', channel: 1, a: [0.0, FLOOR_Y, ZT - 0.6], b: [0.0, PY + 1.1, ZT - 0.6], thick: 0.07, g: 30, from: 4 });
  out.push({ id: 'mp-rp', kind: 'tubes', smooth: SMOOTH_ROPE, material: 'thread', channel: 2, paths: [[[GAP[0] - 0.2, PY + 0.05, ZT], [0.0, PY + 1.05, ZT - 0.6], [GAP[1] + 0.2, PY + 0.05, ZT]], [[GAP[0] - 0.2, PY + 0.02, ZT], [GAP[1] + 0.2, PY + 0.02, ZT]]], thick: 0.025, g: 70, from: 4 });
  out.push(word('mp-ld', 'delay', [-4.6, PY + 0.25, ZD], { h: 0.18, ink: 'chalk' }));
  out.push(word('mp-lt', 'trace', [-4.6, PY + 0.25, ZT], { h: 0.18, ink: 'chalk' }));
  out.push(word('mp-us', 'US', [2.55, PY + 0.2, 1.45], { h: 0.2, ink: 'gold' }));
  out.push(...board('mp-tl', [1.0, 1.75, -1.4], [
    'delay:  CS ═══════════▶ US',
    'trace:  CS ════ · · · · ▶ US',
  ], { h: 0.17, from: 0, to: 2 }));
  out.push(...board('mp-hm', [1.0, 1.75, -1.4], [
    'hippocampal amnesia: delay yes, trace no',
    'awareness helps trace, not delay',
    'amnesics = controls who stayed unaware',
  ], { h: 0.15, from: 2, to: 4 }));
  out.push(...board('mp-ns', [1.0, 1.75, -1.4], [
    'nSTART: sensory cortex → hippocampus → PFC',
    'a timed loop holds the resonance across the gap',
  ], { h: 0.15, from: 4, to: 5 }));
  out.push(...board('mp-cn', [1.0, 1.75, -1.4], [
    'after training: hippocampal bursts (with BDNF)',
    'strengthen cortex until it holds alone',
  ], { h: 0.15, from: 5 }));
  return out;
}, (l, end) => [
  lab('gap', 'the trace interval: nothing holds the resonance', [0.0, -0.6, ZT + 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('post', 'a timed hippocampal loop', [0.0, PY + 1.35, ZT - 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.6) }),
  lab('brk', 'the rope is a timed signal, not the episode', [0.8, 2.6, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// =============================================== graded-hourglasses ========================================================
// slow (large) to fast (small), standing side by side on the floor
const HS = (s) => 0.8 * (0.5 + 0.55 * (s.peak / V.TEN[0].peak) ** 0.45); const HXS = glassRow(V.TEN.map(HS), -5.2); const HX = (i) => HXS[i];
const FLIP = 1.2; const HSLOW = 2.6;
const NORM = V.RUNS.map((run) => V.curveOf(run, 'R', 3.6, 90).map(([t, v]) => [t, v / run.amp]));
const TWO_PTS = V.curveOf(V.TWO, 'R', 1.8, 90);
const TWO_MAG = 15;
const hourglasses = set('hg', (l) => {
  const out = [floor('hg-floor')];
  // slow (large) on the left, fast (small) on the right
  V.TEN.forEach((s, i) => {
    const u = (l - FLIP) / (HSLOW * s.peak);
    out.push(...hourglass(`hg-h${i}`, HX(i), HS(s), u, { blur: clamp(s.fwhm / 1.2, 0, 1), seed: i * 7, to: 4 }));
    out.push(word(`hg-p${i}`, f2(s.peak), [HX(i), FLOOR_Y + 0.1, 0.62], { h: 0.13, ink: 'gold', from: 1, to: 4 }));
  });
  out.push(word('hg-ax', 'peak time of each site (s), slow to fast', [-2.45, FLOOR_Y + 0.1, 1.5], { h: 0.13, ink: 'chalk', from: 1, to: 4 }));
  out.push(...board('hg-s1', [2.7, 0.7, -0.4], [
    'rate   peak    width   ratio  height',
    ...V.FIVE.map((s) => `${f2(s.r).padEnd(6)} ${f3(s.peak).padEnd(7)} ${f3(s.fwhm).padEnd(7)} ${f2(s.ratio).padEnd(6)} ${f3(s.amp)}`),
    'slower: later, wider, lower',
  ], { h: 0.15, from: 2, to: 4 }));
  // the trained sums, each scaled to its own peak
  const ch = chart('hg-ch', [-2.2, 0.5, -0.5], 4.6, 2.6, { T: 3.6, vmax: 1, from: 4, to: 6 });
  out.push(...ch.pieces, ...NORM.map((pts, k) => plot(`hg-c${k}`, ch.map, pts, { mat: k % 2 ? 'chalk' : 'brass', from: 4, to: 6 })));
  out.push(...V.ISIS.map((isi, k) => marker(`hg-m${k}`, ch.map, isi, 1.08, { from: 4, to: 6 })));
  out.push(...ticks('hg-tk', ch.map, [0, 1, 2, 3], { from: 4, to: 6, fmt: (t) => `${t} s` }));
  out.push(word('hg-cn', 'R(t) after training at each ISI, each scaled to its own peak', [-2.2, 1.95, -0.38], { h: 0.13, ink: 'chalk', from: 4, to: 6 }));
  out.push(...board('hg-wb', [2.75, 0.6, -0.4], [
    'ISI    peak    width   ratio',
    ...V.WEBER.map((r) => `${String(r.isi).padEnd(6)} ${f3(r.peak).padEnd(7)} ${f3(r.fwhm).padEnd(7)} ${f2(r.ratio)}`),
    'heights ' + list(V.WEBER.slice(0, 3).map((r) => r.amp)) + ' …',
    'full width at half maximum, run to 8 s',
  ], { h: 0.15, from: 4, to: 6 }));
  // two ISIs: two peaks, the second magnified
  const c2 = chart('hg-c2', [-2.2, 0.5, -0.5], 4.6, 2.6, { T: 1.8, vmax: V.TWO_PEAKS[0][1], from: 6 });
  out.push(...c2.pieces, plot('hg-two', c2.map, TWO_PTS, { mat: 'brass', from: 6 }), plot('hg-twm', c2.map, TWO_PTS.filter(([t]) => t >= 0.8).map(([t, v]) => [t, v * TWO_MAG]), { mat: 'chalk', from: 6 }));
  out.push(marker('hg-m1', c2.map, 0.4, 1.1 * V.TWO_PEAKS[0][1], { from: 6 }), marker('hg-m2', c2.map, 1.2, 1.1 * V.TWO_PEAKS[0][1], { from: 6 }));
  out.push(...ticks('hg-t2', c2.map, [0, 0.4, 0.8, 1.2, 1.6], { from: 6, fmt: (t) => `${t}` }));
  out.push(word('hg-c2n', `trained on ISIs 0.4 and 1.2 s; chalk: × ${TWO_MAG} after 0.8 s`, [-2.2, 1.95, -0.38], { h: 0.13, ink: 'chalk', from: 6 }));
  out.push(...board('hg-tw', [2.75, 0.6, -0.4], [
    `peaks ${f3(V.TWO_PEAKS[0][0])} s (height ${f3(V.TWO_PEAKS[0][1])})`,
    `and ${f3(V.TWO_PEAKS[1][0])} s (height ${f3(V.TWO_PEAKS[1][1])})`,
    'two separately scaled peaks',
    '(Millenson, Kehoe, Gormezano 1977)',
  ], { h: 0.15, from: 6 }));
  return out;
}, (l, end) => [
  lab('soft', 'large glasses end late, with a soft, spread end', [-3.6, 1.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('nb', 'faster: earlier and higher (Nowak, Berger 1992)', [-2.2, 1.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.6, 17.2) }),
  lab('mac', 'time cells tile the delay (MacDonald 2011)', [-2.2, 2.45, 0.2], { tone: 'gold', size: 'xs', alpha: end(30.2) }),
  lab('brk', 'cells rise and fall; hourglasses show timing', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 26.2, 26.8, 29.6, 30.0) }),
]);

// =============================================== watchdog ==================================================================
// The trial in model time tau runs from film time 13.2 to 25.2 (6 film s per model s, up to 2 s).
const DOGC = [-3.9, FLOOR_Y, 0.4]; const PUL = [-2.4, 0.9, 0.0]; const WT = 6; const T0 = 13.2;
const tauOf = (l) => clamp((l - T0) / WT, 0, 2);
const EXC = Array.from({ length: 81 }, (_, k) => { const t = (2 * k) / 80; return [t, V.WIN.at(t).excess]; });
const watchdog = set('wd', (l) => {
  const tau = tauOf(l); const run = V.train({ isis: [V.START_ISI] }); const rr = V.R(run, tau) / run.amp;
  const parcelAt = 0.5; const st = V.WIN.at(tau);
  const bark = l > T0 && st.reset && tau > parcelAt + 0.05 ? 1 : 0;
  const out = [floor('wd-floor'), ...dog('wd-d', DOGC, bark * (0.5 + 0.5 * Math.sin(l * 14)))];
  // gate pillars
  out.push({ id: 'wd-g1', kind: 'slab', material: 'stone', channel: 1, tint: '#7d746a', pos: [-3.2, FLOOR_Y + 0.6, -0.4], size: [0.25, 1.2, 0.25], g: 40, k: 0.45 });
  out.push({ id: 'wd-g2', kind: 'slab', material: 'stone', channel: 1, tint: '#7d746a', pos: [-1.6, FLOOR_Y + 0.6, -0.4], size: [0.25, 1.2, 0.25], g: 40, k: 0.45 });
  // leash over a pulley to a counterweight that descends with the timed signal (tightening it)
  const wy = 0.45 - 1.6 * rr; // the weight hangs clear of the pulley
  out.push({ id: 'wd-pl-pp', kind: 'bar', material: 'wood', channel: 1, a: [PUL[0], FT, -0.2], b: [PUL[0], PUL[1] + 0.05, -0.2], thick: 0.05, g: 20 });
  out.push({ id: 'wd-pl-pf', kind: 'slab', material: 'wood', channel: 1, pos: [PUL[0], FT + 0.025, -0.35], size: [0.14, 0.05, 0.4], g: 10 });
  out.push({ id: 'wd-pl-ax', kind: 'bar', material: 'iron', channel: 1, a: [PUL[0], PUL[1], -0.2], b: [PUL[0], PUL[1], 0.06], thick: 0.025, g: 6 });
  out.push({ id: 'wd-pu-g', kind: 'gear', material: 'iron', channel: 2, pos: PUL, radius: 0.18, teeth: 8, angle: 3 * rr, thick: 0.08, g: 40 });
  out.push({ id: 'wd-ls', kind: 'tubes', material: 'iron', channel: 2, paths: [[[DOGC[0] + 0.3, DOGC[1] + 0.55, DOGC[2]], [PUL[0] - 0.19, PUL[1], PUL[2]], [PUL[0] - 0.135, PUL[1] + 0.135, PUL[2]], [PUL[0], PUL[1] + 0.19, PUL[2]], [PUL[0] + 0.135, PUL[1] + 0.135, PUL[2]], [PUL[0] + 0.19, PUL[1], PUL[2]], [PUL[0] + 0.19, wy + 0.18, PUL[2]]]], thick: 0.02, g: 60, straight: true });
  out.push({ id: 'wd-cw-w', kind: 'slab', material: 'iron', channel: 2, pos: [PUL[0] + 0.18, wy, PUL[2]], size: [0.3, 0.36, 0.3], g: 40 });
  // an early parcel arriving at tau = 0.5
  if (tau > parcelAt - 0.15 && tau < parcelAt + 0.4) out.push({ id: 'wd-pc-b', kind: 'slab', material: 'brass', channel: 1, pos: [-2.4 - 0.6 * clamp01((parcelAt + 0.4 - tau) / 0.55), FLOOR_Y + 0.15, 0.6], size: [0.3, 0.3, 0.3], g: 20, from: 3 });
  // the chart: the orienting system's net drive against vigilance, the protected window in gold
  const ch = chart('wd-ch', [2.6, 0.75, -0.5], 4.2, 2.2, { T: 2, vmax: 1.05, from: 3 });
  const curve = EXC.map(([t, v]) => [t, Math.max(0, v)]);
  out.push(...ch.pieces, plot('wd-ex', ch.map, upto(curve, Math.max(0.05, tau)), { mat: 'chalk', from: 3 }));
  out.push({ id: 'wd-vg', kind: 'bar', material: 'rust', channel: 2, a: ch.map(0, 0.5), b: ch.map(2, 0.5), thick: 0.014, g: 30, from: 3 });
  out.push({ id: 'wd-pw', kind: 'bar', material: 'gold', channel: 3, a: V3(ch.map(V.WIN.start, 0.02), 0.05), b: V3(ch.map(V.WIN.end, 0.02), 0.05), thick: 0.05, g: 40, from: 4 });
  out.push(marker('wd-now', ch.map, tau, 1.05, { mat: 'brass', from: 3 }));
  out.push(...ticks('wd-tk', ch.map, [0, 0.5, 1, 1.5, 2], { from: 3, fmt: (t) => `${t}` }));
  out.push(word('wd-cn', 'orienting drive 1 − 10·R/Rₚₑₐₖ (chalk),', [2.6, 2.04, -0.38], { h: 0.12, ink: 'chalk', from: 3 }));
  out.push(word('wd-cn2', 'vigilance 0.5 (rust)', [2.6, 1.86, -0.38], { h: 0.12, ink: 'chalk', from: 3 }));
  out.push(...board('wd-pr', [2.6, -1.18, 0.35], V.PROBES.flatMap((p) => [`t = ${p.t} s: drive ${f3(Math.max(0, p.excess))}`, `   ${p.what}`]), { h: 0.13, from: 4, to: 6 }));
  const sl = 'printed: expected vs expected';
  out.push(...board('wd-sl', [2.6, -1.0, -0.3], [sl, 'read: expected vs unexpected non-occurrences'], { h: 0.14, inks: ['rust', 'gold'], from: 6 }));
  out.push({ id: 'wd-x', ...strike('wd-x', [2.6, -1.0 + 0.5 * 0.14 * 1.6, -0.3 + 0.07 - 0.034], sl, 0.14, { from: 6 }), float: 'a strike through printed words on the slate' });
  return out;
}, (l, end) => [
  lab('early', 'an early parcel: seen and eaten', [-2.6, -0.8, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.4, 13.0) }),
  lab('loose', 'a mismatch loosens; the timed weight tightens', [-2.6, 1.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('due', 'nothing when due: leash slack, the dog barks', [2.6, 2.45, -0.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 25.0, 25.6) }),
  lab('brk', 'no dog: the curve is the orienting net input', [0.8, 2.6, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

export const SETS1 = Object.freeze({ ripples, 'missing-plank': missingPlank, 'graded-hourglasses': hourglasses, watchdog });
void FLAT; void f2;
