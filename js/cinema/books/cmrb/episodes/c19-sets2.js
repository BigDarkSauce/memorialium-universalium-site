/**
 * Film c19 (book cmrb): the sets of its last four scenes (two-seesaws, bead-strings, sluice-sieve, coda) for the shared dive
 * kit. The seesaws tilt and their pails stand at the gated dipole's computed transmitter levels (dipole.js); the dopamine
 * columns are our reward-filter toy (cogem.js rewardFilter); the combs' gauges are the Masking Field's resting activities
 * (wm.js); the reservoir slots hold what the sieve and the sluice let through (c19-pfc.js gatedStore).
 */
import { set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, strike, cloud, trail, gauge, seesaw, strongbox, comb, sieve, column, slateFit, strikeLine, rod, FT, block } from './c19-kit.js';
import { steady } from '../../../../core/cmrb/dipole.js';
import * as V from './c19-values.js';

const { f2, f3, f4, sgn } = V;
const FY = FLOOR_Y;

// =============================================== two-seesaws ================================================================
const SJ = Object.freeze([1, 0.5, 0]); const SX = [-0.2, 1.5, 3.2]; const SZ = 0.7;
const DOPA = Object.freeze([['surprise', V.SNC.untrained], ['cue', V.SNC.cue], ['predicted', V.SNC.predicted], ['omitted', V.SNC.omitted]]);
const twoSeesaws = set('ts', (l) => {
  const gust = ease((l - 27.0) / 1.0); const off = ease((l - 35.8) / 1.0);
  const out = [floor('ts-floor')];
  // the dopamine route: four columns above or below a baseline (our toy)
  out.push({ id: 'ts-base', kind: 'slab', material: 'stone', channel: 1, tint: '#4d4439', pos: [-3.1, FY + 1.0, 0.2], size: [2.2, 0.04, 0.3], g: 40, from: 1 });
  out.push(...rod('ts-base-rodL', [-4.15, FY + 0.98, 0.1], { from: 1 }), ...rod('ts-base-rodR', [-2.05, FY + 0.98, 0.1], { from: 1 }));
  DOPA.forEach(([name, d], k) => {
    const x = -3.9 + 0.55 * k; const y0 = FY + 1.0; const top = y0 + 0.9 * d;
    out.push({ id: `ts-d${k}`, kind: 'bar', material: d < 0 ? 'rust' : 'gold', channel: 2, a: [x, d < 0 ? y0 - 0.02 : y0 + 0.02, 0.25], b: [x, Math.abs(top - y0) < 0.04 ? y0 + 0.04 : top, 0.25], thick: 0.08, g: 30, from: 1 });
    out.push({ ...txt(sgn(f2(d)), [x, (d < 0 ? top - 0.18 : Math.max(top, y0 + 0.02) + 0.16), 0.35], { h: 0.13, ink: d < 0 ? 'rust' : 'gold', from: 1 }), id: `ts-dv${k}` });
    out.push({ ...txt(name, [x, FY + 2.05 + 0.16 * (k % 2), 0.35], { h: 0.11, ink: 'chalk', from: 1 }), id: `ts-dn${k}` });
  });
  out.push({ ...txt('dopamine (SNc), our toy', [-3.1, FY + 2.55, 0.35], { h: 0.15, ink: 'gold', font: 'serif', from: 1 }), id: 'ts-dt' });
  // the ART route: a row of seesaws, J = 1, 0.5, 0
  SJ.forEach((J, k) => {
    const d = steady({ ...V.DIP_P, J }); const lv = [d.y1 / d.y2, 1];
    const held = J > 0 ? -0.22 : 0; const tip = J > 0 ? 0.36 * clamp01(V.NOV[k] / V.NOV[0]) : 0; const offTip = k === 0 ? 0.4 : 0;
    const tilt = l < 27.0 ? held : (k === 0 ? tip + (offTip - tip) * off : tip);
    out.push(...seesaw(`ts-s${k}`, [SX[k], FY, SZ], (l >= 9.4 ? 1 : 0) * tilt, { levels: lv, from: 2, len: 1.2 }));
    out.push({ ...txt(`J = ${J === 0.5 ? '0.5' : String(J)}`, [SX[k], FY + 0.15, SZ + 0.45], { h: 0.15, ink: 'gold', from: 2 }), id: `ts-j${k}` });
    out.push({ ...txt('ON', [SX[k] - 0.6, FY + 0.98, SZ + 0.1], { h: 0.14, ink: 'chalk', from: 3 }), id: `ts-on${k}` });
    out.push({ ...txt('OFF', [SX[k] + 0.6, FY + 0.98, SZ + 0.1], { h: 0.14, ink: 'chalk', from: 3 }), id: `ts-off${k}` });
    if (l >= 27.0) out.push({ ...txt(J > 0 ? `OFF ${f4(V.NOV[k])}` : 'stays level', [SX[k], FY + 1.35, SZ + 0.1], { h: 0.13, ink: J > 0 ? 'gold' : 'chalk', from: 6 }), id: `ts-r${k}` });
  });
  if (gust > 0 && gust < 1) out.push({ ...cloud('smoke', [1.5, FY + 1.5, SZ], [4.6, 0.6, 0.6], { g: 260, k: 0.5 * (1 - gust) + 0.2 }), id: 'ts-gust' });
  // the book's swapped roles, struck and corrected, head the one slate
  const sl = slateFit('ts-sl', [1.5, 1.9, -1.5], [
    'Phase 2: J tonic, I phasic',
    'the book: I tonic arousal, J phasic input',
    'S₁ = f(I + J),  S₂ = f(I)      (I tonic arousal, J phasic input)',
    'dy/dt = A(B − y) − S·y   ⇒   y* = AB/(A + S)',
    'ON = S₁y₁ − S₂y₂ = A²B[f(I+J) − f(I)] / ((A+f(I))(A+f(I+J)))',
    `A = 0.1, B = 1, I = 0.5, J = 1:  y = ${f4(V.DIP.y1)}, ${f4(V.DIP.y2)};  ON = ${f4(V.DIP.on)}`,
    'gust I → I*:  OFF = ABJ(ΔI − A) / ((A+I)(A+I+J))',
    `ΔI = 0.5:  ${f4(V.NOV[0])} (J = 1) · ${f4(V.NOV[1])} (J = 0.5) · 0 (J = 0) · ΔI = 0.05: ${sgn(f4(V.NOV_WEAK))}`,
    `J off:  OFF = ABf(I)[…]/(…) = ${f4(V.DIP.rebound)} = ${f2(V.DIP.ratio)} × ON,  half-life ${f3(V.HALF)}`,
  ], { h: 0.15, froms: [3, 3, 3, 4, 4, 5, 6, 7, 8] });
  out.push(...sl, strikeLine(sl, 'Phase 2: J tonic, I phasic', 'ts-sl-slate-strike', { from: 3 }));
  return out;
}, (l, end) => [
  lab('now', 'bursts and dips: Now Print signals, broadcast widely; the book prints no equation for this filter', [-3.1, FY + 2.85, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.0) }),
  lab('one', 'one gust for all: the orienting system knows only that something failed', [0.9, FY + 2.0, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('pail', 'each pail drains while its end is pushed down and refills slowly: the transmitter', ([0.9, FY - 0.0, 1.4]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 26.6, 27.0) }),
  lab('tip', 'the gust tips each active seesaw toward its fuller pail: reset, hardest where J was largest', [0.9, FY + 2.0, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 27.4, 28.0, 35.2, 35.6) }),
  lab('relief', 'J off: the rebound is relief after shock, frustration when food fails to come', [0.9, FY + 2.0, 1.0], { tone: 'ember', size: 'xs', alpha: end(36.2) }),
  lab('brk', 'the analogy breaks: seesaws swing with inertia; the dipole has none, its rebound fades as e^(−(A + f(I))t)', [0.9, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 31.6, 32.2, 35.4, 35.8) }),
]);

// =============================================== bead-strings ===============================================================
const BXs = (k) => -3.2 + 0.36 * k; const BY = FY + 0.95; const BZ = 0.2;
const LET = ['A', 'B', 'C', 'D'];
const NAMES = ['AB', 'ABC', 'ABCD', 'ABCDE'];
const beadStrings = set('bs', (l) => {
  const heard = l < 5.0 ? 2 : l < 9.4 ? 3 : 4; const boosted = l >= 13.8; const gilt = l >= 18.2; const dip = ease((l - 22.6) / 1.4);
  const x = boosted ? V.BOOSTED : V.FIELDS[V.HEARD[Math.min(2, heard - 2)]];
  const win0 = x.indexOf(Math.max(...x));
  const out = [
    floor('bs-floor'),
    { id: 'bs-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3e33', pos: [-1.6, FY + 0.35, 0], size: [4.6, 0.7, 1.6], g: 160, k: 0.4 },
    ...rod('bs-thread-postL', [BXs(-0.8), BY - 0.01, BZ], { floorY: FY + 0.7, mat: 'wood', thick: 0.035 }),
    ...rod('bs-thread-postR', [BXs(5.5), BY - 0.01, BZ], { floorY: FY + 0.7, mat: 'wood', thick: 0.035 }),
    ...rod('bs-rack-post', [BXs(0) - 0.17, FY + 1.9 + 0.36 * 3 + 0.12, -1.0], { mat: 'wood', thick: 0.04 }),
    { id: 'bs-thread', kind: 'tubes', material: 'thread', channel: 1, paths: [[[BXs(-0.8), BY, BZ], [BXs(5.5), BY, BZ]]], thick: 0.012, g: 40 },
    { id: 'bs-beads', kind: 'spheres', material: 'glass', channel: 2, tint: '#cfe7f2', radius: 0.12, points: Array.from({ length: heard }, (_, k) => [BXs(k), BY, BZ]), g: 50 },
  ];
  for (let k = 0; k < heard; k += 1) out.push({ ...txt(LET[k], [BXs(k), BY + 0.3, BZ + 0.05], { h: 0.2, ink: 'gold' }), id: `bs-l${k}` });
  // the rack of combs; the winner rests on the thread
  NAMES.forEach((name, k) => {
    const on = k === win0 && l >= 5.0; const n = name.length;
    const y = on ? BY + 0.36 : FY + 1.9 + 0.36 * k; const z = on ? BZ : -1.0;
    out.push(...comb(`bs-c${k}`, BXs(0), y, z, n));
    out.push({ ...txt(name, [BXs(0) - 0.75, y - 0.05, z + 0.05], { h: 0.14, ink: 'chalk' }), id: `bs-cn${k}` });
  });
  if (gilt) out.push({ id: 'bs-leaf', kind: 'slab', material: 'gold', channel: 3, pos: [BXs(0.5), (win0 === 0 ? BY + 0.36 : FY + 1.9) + 0.08, (win0 === 0 ? BZ : -1.0)], size: [0.62, 0.05, 0.08], g: 40, alpha: 1 - 0.5 * dip });
  if (dip > 0 && dip < 1) out.push({ ...cloud('ember', [BXs(0.5), BY + 0.2, BZ], [0.6, 0.5, 0.2], { g: 120 }), id: 'bs-flakes' });
  // gauges: the field's resting activity per chunk
  NAMES.forEach((name, k) => out.push(...column(`bs-g${k}`, [1.3 + 0.55 * k, FY + 0.15, 0.2], x[k], 0.8, name, { h: 1.3, th: 0.12, mat: k === win0 ? 'gold' : 'brass' })));
  out.push({ ...txt(boosted ? `AB rewarded, gain ${f2(V.GAIN)}: ${f3(x[0])} vs ${f3(x[2])}` : `heard ${V.HEARD[Math.min(2, heard - 2)]}: winner ${NAMES[win0]} ${f3(x[win0])}`, [1.9, FY + 2.0, 0.3], { h: 0.13, ink: 'gold' }), id: 'bs-gt' });
  out.push(...slateFit('bs-sl', [0.6, 1.9, -1.8], [
    'VLPFC: cognitive working memory (stores sequences)',
    'DLPFC: motor working memory (orders and times actions)',
    `history needed ≈ p(1 − p)/(p − q)²: 0.8 vs 0.2 → ${f2(V.HIST_EASY)} · 0.5 vs 0.4 → ${f2(V.HIST_HARD)}`,
  ], { h: 0.15, froms: [1, 1, 6], w: 7.0 }));
  return out;
}, (l, end) => [
  lab('mask', 'longer combs mask their own parts: the longest that fits wins', ([BXs(1.5), FY + 2.3, -0.5]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('gold', 'reward glues gold leaf on the active comb: amplified by area 12o and perirhinal feedback', ([BXs(1.5), BY + 0.9, 0.4]).map((v, i) => v + [0, -1.2, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.2, 22.6) }),
  lab('dip', 'a miss: frustration rebound and dopamine dip flake the gold; gains and losses add over trials', ([BXs(1.5), BY + 0.9, 0.4]).map((v, i) => v + [0, -1.2, 0][i]), { tone: 'ember', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('det', 'a deterministic schedule needs no history: VLPFC is not needed', [0.6, FY + 2.15, -1.2], { tone: 'light', size: 'xs', alpha: end(28.6) }),
  lab('brk', 'the analogy breaks: combs are fixed shapes; real chunks are learned weights', [-0.6, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 27.2, 27.8, 31.2, 31.6) }),
]);

// =============================================== sluice-sieve ===============================================================
const TINT = Object.freeze({ red: '#d2463a', blue: '#4f7bd0', ochre: '#c9a24a' });
const SIEVE_X = -1.1; const GATE_X = 0.2; const SLOT_X = (k) => 1.2 + 0.62 * k; const RY = FY + 0.3;
const PEB_Y = FY + 0.22 + 0.12; const BED_X1 = -0.6 + 3.9;
const ARRIVE = (i) => (i < 6 ? 9.6 + 1.25 * i : 24.0);
/** Where item i of the stream is at local time l (null before it arrives). */
function itemAt(i, l) {
  const it = V.STREAM[i]; if (it.gate) return null;
  const t = l - ARRIVE(i); if (t < 0) return null;
  const x0 = -4.2; const passes = it.f === 'red';
  if (!passes) return [x0 + (SIEVE_X - 0.15 - x0) * ease(t / 1.0), PEB_Y, 0.2 - 0.1 * (i % 3)];
  const k = (i < 6 ? V.STORE_BEFORE.stored : V.STORE_AFTER.stored).indexOf(i);
  if (t < 1.0) return [x0 + (SIEVE_X - x0) * ease(t), PEB_Y, 0.2];
  const flushed = i < 6 && l >= 22.8; if (flushed) { const u = ease((l - 22.8) / 1.2); const x = SLOT_X(k) + 2.4 * u; return [x, x > BED_X1 ? FT + 0.12 : PEB_Y, 0.2]; }
  // stored pebbles rest on the bed in order; their levels are the gold numbers above the slots
  return [SIEVE_X + (SLOT_X(k) - SIEVE_X) * ease((t - 1.0) / 1.2), PEB_Y, 0.2];
}
const sluiceSieve = set('ss', (l) => {
  const open = l >= 18.2 ? 1 - ease((l - 22.6) / 0.6) + (l >= 23.8 ? 1 : 0) : 1; const gateUp = clamp01(open);
  const out = [
    floor('ss-floor'),
    { id: 'ss-bed', kind: 'slab', material: 'stone', channel: 1, tint: '#3d3630', pos: [-0.6, FY + 0.12, 0.2], size: [7.8, 0.2, 1.3], g: 160, k: 0.4 },
    { id: 'ss-w0', kind: 'water', material: 'water', channel: 2, pos: [-3.4, RY - 0.05, 0.2], radius: 0.6, ripples: 0.5, g: 60 },
    { id: 'ss-w1', kind: 'water', material: 'water', channel: 2, pos: [-2.2, RY - 0.05, 0.2], radius: 0.6, ripples: 0.5, g: 60 },
    sieve('ss-sieve', [SIEVE_X, RY + 0.4, 0.2], 1.2, 0.9, { rot: [0, Math.PI / 2, 0] }),
    { id: 'ss-gate', kind: 'slab', material: 'iron', channel: 1, pos: [GATE_X, RY + 0.45 + 0.8 * gateUp, 0.2], size: [0.12, 0.9, 1.2], g: 60, from: 1 },
    { id: 'ss-post0', kind: 'bar', material: 'iron', channel: 1, a: [GATE_X, RY, -0.45], b: [GATE_X, RY + 2.0, -0.45], thick: 0.04, g: 16, from: 1 },
    { id: 'ss-post1', kind: 'bar', material: 'iron', channel: 1, a: [GATE_X, RY, 0.85], b: [GATE_X, RY + 2.0, 0.85], thick: 0.04, g: 16, from: 1 },
    { id: 'ss-res', kind: 'water', material: 'water', channel: 2, pos: [SLOT_X(1), RY - 0.02, 0.2], radius: 0.85, ripples: 0.15, g: 60, from: 1 },
  ];
  for (let k = 0; k < 4; k += 1) out.push({ id: `ss-slot${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6f665c', pos: [SLOT_X(k), FY + 0.27, -0.35], size: [0.5, 0.1, 0.4], g: 30, from: 1 });
  V.STREAM.forEach((it, i) => {
    const p = itemAt(i, l); if (!p) return;
    out.push({ id: `ss-p${i}`, kind: 'spheres', material: 'stone', channel: 3, tint: TINT[it.f], radius: 0.12, points: [p], g: 24 });
  });
  const held = l < 22.6 ? V.STORE_BEFORE : V.STORE_AFTER;
  if (l >= 14.0) held.levels.forEach((v, k) => {
    if (l < 22.6 || l >= 25.2) out.push({ ...txt(f2(v), [SLOT_X(k), RY + 0.75, -0.3], { h: 0.14, ink: 'gold' }), id: `ss-lv${k}${l < 22.6 ? 'a' : 'b'}` });
  });
  out.push({ ...txt('task: red only', [SIEVE_X, RY + 1.1, 0.25], { h: 0.15, ink: 'gold', font: 'serif', from: 2 }), id: 'ss-task' });
  out.push({ ...txt(gateUp > 0.5 ? 'SNr gate: open' : 'SNr gate: shut, list flushed', [GATE_X, RY + 2.25, 0.25], { h: 0.15, ink: gateUp > 0.5 ? 'gold' : 'rust', font: 'serif', from: 1 }), id: `ss-gt${gateUp > 0.5 ? 'o' : 's'}` });
  out.push(...slateFit('ss-sl', [-0.1, 1.45, -1.7], [
    'silent PFC cells when nothing needs storing; the same stimulus coded by the coming task',
    'filtering ability predicts working memory (McNab and Klingberg)',
    'DLPFC suppresses a salient distractor more than LIP (Suzuki and Gottlieb)',
    `stored in order (primacy gradient, our r = 0.8): ${V.STORE_BEFORE.levels.map(f2).join(', ')}`,
  ], { h: 0.12, froms: [0, 1, 3, 4], maxW: 4.4 }));
  return out;
}, (l, end) => [
  lab('pass', 'only red pebbles pass the sieve: task-relevant feature combinations', [SIEVE_X, RY + 1.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 13.2, 13.6) }),
  lab('faint', 'a faint distractor slips past; a salient one is blacklisted (Tsushima, Seitz, Watanabe)', [SIEVE_X, RY + 1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
  lab('flush', 'a new task: the sluice drops and the whole list is flushed at once', ([SLOT_X(1), RY + 1.4, 0.6]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'ember', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('telos', 'TELOS and lisTELOS: SNr gates load and clear plans the same way', ([SLOT_X(1), RY + 1.4, 0.6]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 27.0, 27.6, 31.2, 31.6) }),
  lab('brk', 'the analogy breaks: order is kept by activity gradients, not by slots', ([-0.6, FY - 0.25, 1.4]).map((v, i) => v + [0, 2.5, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 18.4, 19.0, 22.2, 22.6) }),
]);

// =============================================== coda =======================================================================
const coda = set('cd', () => [
  floor('cd-floor'),
  ...strongbox('cd-lock', [-3.0, FY + 0.04, 0], 0.7, { keyTurn: [1, 1], gold: true }),
  ...seesaw('cd-saw', [-1.0, FY, 0], 0.3, { levels: [0.4, 1] }),
  block('cd-stand', 1.25, 0, FY + 0.48, 1.7, 0.4),
  { id: 'cd-beads', kind: 'spheres', material: 'glass', channel: 2, tint: '#cfe7f2', radius: 0.12, points: [0, 1, 2, 3].map((k) => [0.7 + 0.36 * k, FY + 0.6, 0]), g: 40 },
  { id: 'cd-water', kind: 'water', material: 'water', channel: 2, pos: [3.2, FY + 0.2, 0], radius: 0.7, ripples: 0.2, g: 60 },
  { id: 'cd-gate', kind: 'slab', material: 'iron', channel: 1, pos: [3.2, FY + 1.0, -0.6], size: [1.4, 0.9, 0.1], g: 60 },
  ...rod('cd-gate-postL', [2.47, FY + 1.5, -0.6]), ...rod('cd-gate-postR', [3.93, FY + 1.5, -0.6]),
  { ...txt('desirability', [-3.0, FY + 1.5, 0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'cd-t0' },
  { ...txt('mismatch', [-1.0, FY + 1.5, 0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'cd-t1' },
  { ...txt('availability', [1.25, FY + 1.5, 0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'cd-t2' },
  { ...txt('credit', [3.2, FY + 1.85, 0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'cd-t3' },
], (l, end) => [
  lab('dv', 'dives: satiation and MOTIVATOR · availability and search · What-to-Where', [0, FY - 0.25, 1.2], { tone: 'light', size: 'xs', alpha: end(8.0) }),
]);

export const SETS2 = Object.freeze({ 'two-seesaws': twoSeesaws, 'bead-strings': beadStrings, 'sluice-sieve': sluiceSieve, coda });
