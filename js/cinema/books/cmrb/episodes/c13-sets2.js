/**
 * Film c13 (book cmrb): scenes five to eight as sets for the shared dive kit. The vanes' votes are H.mtTuning (MT+ at 38°)
 * and the 61° MSTd toy over H.groundPlaneDirection; the lantern's curves are H.pursuit; the steering ridge, crest and marble
 * are H.steeringProfile and H.steer, the poles placed at the inputs.
 */
import * as V from './c13-values.js';
import { strike } from './c04-parts.js';
import { floor, slate, FY, set, lab, win, clamp01, mix, hash, ease, brassVane, heap, ridgeSand, ridgeCrest, walker, onFloor, txt, ownSet, rod, FT } from './c13-kit.js';
import { board } from '../../../../core/cinema/props.js';

const { f1, f2, f3, mn } = V;

// =============================================== vanes =====================================================================
const VX = (i) => -4.4 + i * 0.8;
const VZ = (i) => -0.35 * ((VX(i) / 4.4) ** 2);
/** The votes at each shot: MT+ cells reading 7° (σ 38), then the MSTd toy (σ 61) over the ground plane at e = 0, 0.5, 1. */
const VOTES = [V.VANE_PREFS.map((p) => V.H.mtTuning(7, p, V.MT_SIGMA)), V.VANE_READS[0].rates, V.VANE_READS[2].rates, V.VANE_READS[4].rates];
const READ = [V.POP7.vectorDeg, V.VANE_READS[0].vectorDeg, V.VANE_READS[2].vectorDeg, V.VANE_READS[4].vectorDeg];
const ECC_AT = [null, 0, 0.5, 1];
const vShot = (l) => (l < 17.8 ? 0 : l < 22.4 ? 1 : l < 25.0 ? 2 : 3);
const vStart = [0.4, 17.8, 22.4, 25.0];
const prefX = (deg) => -4.4 + ((deg + 150) / 30) * 0.8; // vane i stands at preference -150 + 30 i
const vanesSet = ownSet('vn', (l) => {
  const k = vShot(l); const u = ease((l - vStart[k]) / 1.2); const prev = VOTES[Math.max(0, k - 1)];
  const votes = VOTES[k].map((v, i) => mix(prev[i], v, k === 0 ? 1 : u)); const read = mix(READ[Math.max(0, k - 1)], READ[k], k === 0 ? 1 : u);
  return [
    floor('vn-floor', { size: [12, 0.06, 5] }),
    ...V.VANE_PREFS.flatMap((p, i) => brassVane(`vn-v${i}`, [VX(i), FY, VZ(i)], p, votes[i])),
    ...VOTES.map((vs, s) => vs.map((v, i) => heap(`vn-h${s}-${i}`, [VX(i), FY, VZ(i) + 0.55], v * 0.9, { from: s, to: s + 1, g: 120, r: 0.3 }))).flat(),
    { id: 'vn-mark', kind: 'slab', material: 'stone', channel: 2, tint: '#cfc6b8', pos: [prefX(read), FY + 0.1, 0.95], size: [0.22, 0.2, 0.22], g: 40 },
    ...slate('vn-slate', [0, 2.15, -1.0], [
      { text: 'MT+:  R(φ) ∝ exp(−(φ − φₚ)² / 2σ²),   σ = 38°' },
      { text: 'MSTd(α) = Σ over a large region of MT+(p, α)' },
      { text: 'heading = the peak of the population vote', from: 1 },
    ], { h: 0.16 }),
  ];
}, (l, end) => {
  const k = vShot(l);
  return [
    lab('exp', 'expansion', [prefX(0), FY - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('rot', 'rotation', [prefX(90), FY - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: end(1.2) }),
    lab('con', 'contraction', [prefX(180), FY - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: end(1.4) }),
    lab('spi', 'spirals', [prefX(-60), FY - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: end(1.6) }),
    lab('read', k === 0 ? `MT+ (σ 38°) reading 7°: top cell 0°, vote ${f2(READ[0])}°` : `ground plane e = ${ECC_AT[k]}: flow ${mn(V.GROUND[ECC_AT[k] * 4], 1)}°, vote ${mn(READ[k], 2)}°`, [0, FY + 3.15, -0.4], { tone: 'gold', size: 'sm', alpha: end(13.6) }),
    lab('hw', `half width at half height ${f1(V.FWHM / 2)}°`, [0, FY + 2.75, -0.6], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('add', 'adding many patches averages noise but loses each object\'s place', [0, FY + 2.75, -0.6], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 13.0, 13.4) }),
    lab('wh', 'Warren and Hannon: real eye turns improve with heading angle; simulated degrade', [0, FY + 2.75, -0.6], { tone: 'dim', size: 'xs', alpha: win(l, 26.6, 27.2, 30.0, 30.4) }),
    lab('brk', 'each vane pools a wide patch through a funnel', [0, FY + 2.75, -0.6], { tone: 'ember', size: 'xs', alpha: end(30.6) }),
  ];
});

// =============================================== lantern ===================================================================
const GO = [0.9, -1.2, 0]; const GW = 3.6; const GH = 2.2; // the graph: 0..0.6 s across, 0..10 deg/s up
const gx = (t) => GO[0] + (t / 0.6) * GW; const gy = (v) => GO[1] + (v / 10) * GH;
const curve = (fn, t1) => Array.from({ length: 31 }, (_, i) => { const t = (t1 * i) / 30; return [gx(t), gy(fn(t)), GO[2] + 0.05]; });
const LAN = [-3.1, -0.9, 0.2];
const lanternSet = ownSet('ln', (l) => {
  const reveal = clamp01((l - 9.4) / 3.0); const leak = clamp01((l - 18.0) / 2.4);
  const sa = 0.55 + 0.35 * Math.sin(l * 0.6); const aim = sa - (l < 9 ? 0.18 * Math.cos(l * 1.3) : 0.03);
  const spark = [LAN[0] + 3.0 * Math.cos(sa), LAN[1] + 3.0 * Math.sin(sa), LAN[2]];
  const beamEnd = [LAN[0] + 2.8 * Math.cos(aim), LAN[1] + 2.8 * Math.sin(aim), LAN[2]];
  return [
    floor('ln-floor', { size: [12, 0.06, 5] }),
    { id: 'ln-lamp-post', kind: 'bar', material: 'brass', channel: 1, a: [LAN[0], FY, LAN[2]], b: [LAN[0], LAN[1] - 0.22, LAN[2]], thick: 0.05, g: 30 },
    { id: 'ln-lamp-glass', kind: 'lens', material: 'glass', channel: 2, pos: LAN, radius: 0.24, thick: 0.2, g: 60 },
    { id: 'ln-beam', kind: 'bar', material: 'glass', channel: 3, a: LAN, b: beamEnd, thick: 0.05, g: 60 },
    { id: 'ln-spark', kind: 'cloud', material: 'ember', body: false, g: 260, k: 1.2, points: (j) => [LAN[0] + 3.0 * Math.cos(0.2 + 0.7 * hash(j, 81)), LAN[1] + 3.0 * Math.sin(0.2 + 0.7 * hash(j, 81)) + (hash(j, 83) - 0.5) * 0.1, LAN[2] + (hash(j, 87) - 0.5) * 0.1] },
    { id: 'ln-bead', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.08, points: [spark], g: 20, float: 'a spark in flight' },
    // the graph is chalked on a slate in a wooden frame standing on its legs
    ...board('ln-graph', { pos: [GO[0] + GW / 2 + 0.05, GO[1] + GH / 2 + 0.05, -0.09], size: [GW + 0.7, GH + 0.6], floorY: FT, from: 1 }).pieces,
    { id: 'ln-axes', kind: 'tubes', material: 'chalk', channel: 1, paths: [[[GO[0], GO[1] + GH + 0.2, GO[2]], [GO[0], GO[1], GO[2]], [GO[0] + GW + 0.2, GO[1], GO[2]]], [[GO[0], gy(10), GO[2]], [GO[0] + GW, gy(10), GO[2]]]], thick: 0.014, straight: true, g: 60, from: 1 },
    { id: 'ln-e', kind: 'tubes', material: 'brass', channel: 2, paths: [curve((t) => V.H.pursuit(t, { g: V.PG, T: V.PT }).e, Math.max(0.01, 0.6 * reveal))], thick: 0.025, g: 80, from: 1 },
    { id: 'ln-leak', kind: 'tubes', material: 'iron', channel: 2, paths: [curve((t) => V.H.pursuit(t, { g: V.PG, T: V.PT, l: V.PL }).e, Math.max(0.01, 0.6 * leak))], thick: 0.025, g: 80, from: 2 },
    ...slate('ln-slate', [2.7, 2.1, -0.6], [
      { text: 'de/dt = g (T − e),  slip s = T − e' },
      { text: 'e(t) = T (1 − e⁻ᵍᵗ)', from: 1 },
      { text: 'leak:  e* = gT/(g + l),  s* = lT/(g + l)', from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('T', 'target 10°/s', [gx(0.6) + 0.2, gy(10) + 0.2, 0.2], { tone: 'light', size: 'xs', alpha: end(9.8) }),
  lab('pts', V.PURSUIT.map((p, i) => `${[0.1, 0.2, 0.5][i]} s: ${f2(p.e)}`).join(' · '), [gx(0.3), GO[1] - 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.6) }),
  lab('lk', `with leak: ${f2(V.LEAKY.e)}°/s, slip ${f2(V.LEAKY.slip)}°/s`, [gx(0.3), gy(8) - 0.9, 0.3], { tone: 'ember', size: 'xs', alpha: end(18.6) }),
  lab('cs', 'catch-up saccades are sized from how pursuit kept up', [LAN[0] + 1.0, FY - 0.25, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
]);

// =============================================== steering ==================================================================
const WC = [0, FY, 1.5]; const RR = 2.4; const KH = 0.55;
/** The inputs the walker meets over the scene (degrees; obstacle amplitude ramps in and out). */
const SEG = [
  { at: 0, heading: 0, goal: 20, obstacle: 8, amp: 0 },
  { at: 13.6, heading: 10, goal: 20, obstacle: 8, amp: 0 },
  { at: 17.9, heading: 0, goal: 20, obstacle: 8, amp: V.AMP_O },
  { at: 20.0, heading: 0, goal: 20, obstacle: 12, amp: V.AMP_O },
  { at: 22.4, heading: 0, goal: 20, obstacle: 10, amp: V.AMP_O },
  { at: 26.6, heading: 0, goal: 50, obstacle: 10, amp: 0 },
  { at: 34.9, heading: 0, goal: 20, obstacle: 14, amp: V.AMP_O },
];
const segIx = (l) => { let k = 0; while (k + 1 < SEG.length && l >= SEG[k + 1].at) k += 1; return k; };
export function inputAt(l) {
  const k = segIx(l); const a = SEG[Math.max(0, k - 1)]; const b = SEG[k]; const u = k === 0 ? 1 : ease((l - b.at) / 1.0);
  return { heading: mix(a.heading, b.heading, u), goal: mix(a.goal, b.goal, u), obstacle: mix(a.obstacle, b.obstacle, u), obstacleAmp: mix(a.amp, b.amp, u) };
}
const segInput = (k) => ({ heading: SEG[k].heading, goal: SEG[k].goal, obstacle: SEG[k].obstacle, obstacleAmp: SEG[k].amp });
/** The thread a walker lays toward a direction. */
const thread = (id, from, dir, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: 2, paths: [Array.from({ length: 12 }, (_, i) => onFloor(WC, from + (dir - from) * Math.min(1, (2 * i) / 11), 0.14 + 3.16 * (i / 11), 0.03))], thick: 0.02, g: 60, ...o });
export function poles(id, input) {
  return [
    { id: `${id}-goal`, kind: 'bar', material: 'brass', channel: 1, a: onFloor(WC, input.goal, 3.6), b: onFloor(WC, input.goal, 3.6, 1.3), thick: 0.06, g: 30 },
    { id: `${id}-obs`, kind: 'bar', material: 'iron', channel: 1, a: onFloor(WC, input.obstacle, 1.55), b: onFloor(WC, input.obstacle, 1.55, 0.9 * clamp01(input.obstacleAmp / V.AMP_O) + 0.02), thick: 0.06, g: 30 },
  ];
}
export const STEER = { WC, RR, KH };
/** Gold beads on every summit of the ridge higher than 0.3 (two when the ridge splits). */
export function summits(id, input) {
  const pk = V.H.steer(input).peaks.filter((p) => p.y > 0.3 && p.x >= -60 && p.x <= 80);
  const tops = pk.map((p) => onFloor(WC, p.x, RR + 0.28, Math.max(0, p.y) * KH + 0.08));
  // each bead sits on a thin brass pin standing in the floor beside the ridge
  return [{ id: `${id}-beads`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: tops, g: 30 },
    ...tops.map((q, i) => ({ id: `${id}-pin${i}`, kind: 'bar', material: 'brass', channel: 1, a: [q[0], FT, q[2]], b: [q[0], q[1] - 0.07, q[2]], thick: 0.012, g: 10 }))];
}
const steerSet = ownSet('sr', (l) => {
  const inp = inputAt(l); const st = V.H.steer(inp);
  return [
    floor('sr-floor', { size: [12, 0.06, 6] }),
    ...SEG.map((s, k) => ridgeSand(`sr-sand${k}`, WC, RR, segInput(k), { k: KH, from: k, to: k + 1 })),
    ...ridgeCrest('sr', WC, RR, inp, { k: KH }),
    ...walker('sr-w', WC, inp.heading),
    ...poles('sr-p', inp),
    thread('sr-th', inp.heading, st.direction),
    ...summits('sr-sum', inp),
    ...steerSlate(),
  ];
}, (l, end) => labelsAt(l, end));
/** The steering slate (also drawn in the hold, so its letters stay solid there). */
export function steerSlate() {
  return [
    ...slate('sr-slate', [0, 0.5, -3.0], [
      { text: 'S(φ) = G(φ; head, 20) + G(φ; goal, 20) − 0.6 G(φ; obst, 10)' },
      { text: 'equal widths:  hₙ₊₁ = (hₙ + goal)/2', from: 1 },
      { text: 'f″(0) = 2 G(a) (a²/σ⁴ − 1/σ²) < 0  ⇔  a < σ', from: 5 },
      { text: 'Phase 2: one summit near 47°', from: 5, ink: 'rust' },
      { text: `computed: ${f2(V.ST_50.peaks[0].x)}° and ${f2(V.ST_50.peaks[1].x)}°, ${f3(V.ST_50.peaks[0].y)} each`, from: 5 },
    ], { h: 0.16 }),
    // line 3 of the five-line slate: y = centre + 2 steps - 3 steps, one step = h x gap; in front of the letters
    strike('sr-slate-strike', [0, 0.5 - 0.16 * 1.55, -3.0 + 0.06 + 0.12], 'Phase 2: one summit near 47°', 0.16, { from: 5 }),
  ];
}
function labelsAt(l, end) {
  const inp = inputAt(l); const st = V.H.steer(inp); const k = segIx(l);
  const peaks = st.peaks.filter((p) => p.y > 0.3).map((p) => `${mn(p.x)}° (${f3(p.y)})`).join(', ');
  return [
    lab('pk', `peaks ${peaks}${st.tie ? ': a tie' : ''} · steer ${mn(st.direction)}°`, [0, FY + 0.25, 2.6], { tone: 'gold', size: 'sm', alpha: end(9.4) }),
    lab('gl', `goal ${f1(inp.goal)}°`, onFloor(WC, inp.goal, 3.6, 1.55), { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('ob', `obstacle ${f1(inp.obstacle)}°`, onFloor(WC, inp.obstacle, 1.55, 1.15), { tone: 'light', size: 'xs', alpha: clamp01(inp.obstacleAmp / V.AMP_O) * end(18.0) }),
    lab('fw', `overshoot ${f2(V.FW_RUN.overshootDeg)}°, within 1° after ${f2(V.FW_RUN.within1Deg)} s; repulsion peaks near 10°`, [0, FY - 0.35, 3.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('obs', 'an obstacle: anything nearer than the goal\'s fixation plane', [0, FY - 0.35, 3.4], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 21.8, 22.2) }),
    lab('seq', `the error halves: ${V.ST_SEQ.map(f2).join(', ')}°`, [0, FY - 0.35, 3.4], { tone: 'dim', size: 'xs', alpha: win(l, 14.0, 14.6, 17.4, 17.8) }),
    lab('brk', 'a magnet would not hesitate; the summed ridge does · VIP and the amygdala: open', [0, FY - 0.35, 3.4], { tone: 'ember', size: 'xs', alpha: win(l, 27.0, 27.6, 34.4, 34.8) }),
    lab('pk1', `goal 1.2 times stronger: one winner at ${f2(V.ST_50B.direction)}°`, [0, FY - 0.35, 3.95], { tone: 'dim', size: 'xs', alpha: win(l, 28.6, 29.2, 34.4, 34.8) }),
    lab('k', k === 5 ? `separation 40°: f″(0) = ${f2(V.CURV40 * 1e3)}e−3, the edge · 50°: ${f2(V.CURV50 * 1e3)}e−3 > 0, a dip` : '', [0, FY + 2.25, -1.2], { tone: 'light', size: 'xs', alpha: win(l, 27.0, 27.6, 34.4, 34.8) }),
  ];
}

// =============================================== coda ======================================================================
const codaSet = ownSet('cd', (l) => [
  floor('cd-floor', { size: [12, 0.06, 5] }),
  txt('cd-a', 'subtract: what moves', [-2.4, 0.9, 0], { h: 0.3, font: 'serif' }),
  txt('cd-b', 'add: where you go', [2.4, 0.9, 0], { h: 0.3, font: 'serif' }),
  { id: 'cd-sieve-grid', kind: 'grid', material: 'iron', channel: 1, pos: [-2.4, -0.4, 0], xs: [-0.6, -0.3, 0, 0.3, 0.6], ys: [-0.4, -0.1, 0.2, 0.5], thick: 0.015, g: 80 },
  ...[-3.0, -1.8].flatMap((x, i) => rod(`cd-sieve-post${'LR'[i]}`, [x, 0.1, -0.07])),
  { id: 'cd-net-grid', kind: 'grid', material: 'brass', channel: 1, pos: [2.4, -0.4, 0], xs: [-0.7, -0.35, 0, 0.35, 0.7], ys: [-0.4, 0, 0.4], thick: 0.02, g: 80 },
  ...[1.7, 3.1].flatMap((x, i) => rod(`cd-net-post${'LR'[i]}`, [x, 0.0, -0.07], { mat: 'brass' })),
  { id: 'cd-snow', kind: 'cloud', material: 'snow', body: false, g: 400, k: 1, points: (j) => [(hash(j, 91) - 0.5) * 9, -1.2 + hash(j, 93) * 3.6, -1.5 + hash(j, 97) * 1.0] },
], (l, end) => [
  lab('nx', 'next: c14, the laminar cortex', [0, -1.6, 0.6], { tone: 'gold', size: 'sm', alpha: end(17.8) }),
]);

export const SETS_B = Object.freeze({ vanes: vanesSet, lantern: lanternSet, steering: steerSet, coda: codaSet });
