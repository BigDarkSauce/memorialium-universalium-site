/**
 * Film c09, deep dive 4: "Hypothesis testing, deterministic laws and the brain's rhythms" (plan: coverage/s3.json c09d4,
 * clusters ch05.Y, Z, AA). It branches from the scene "vigilance".
 *   hypothesis-testing     a navigator's sand table: a rejected port's sand flows to the others (conditional choice)
 *   gamma-beta             bell ringers: quick gamma peals for agreement, slow beta tolls for reset, and the STDP window
 *   cholinergic-vigilance  a brass valve oils stiff springs: a phasic burst of acetylcholine turns a pass into a reset
 * Every number is computed (js/core/cmrb/art, c09-art) and rounded half up; our shares, frequencies and the burst are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c09-values.js';
import { RIG } from './c09-rigor.js';
import { floor, slate, FLOOR_Y, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, gauge, alarm, stones, txt, hash, FLOOR_TOP } from './c09-kit.js';
import { bell as castBell } from '../../../../core/cinema/props.js';
import { phoned, cuts, fr } from './c09-play.js';

const { f2, f3, sg, vec } = V;
const FY = FLOOR_Y + 0.04;
const R = V.RHYTHMS; const nE = V.A.size(V.EF.E); const nEF = V.A.size(V.A.and(V.EF.E, V.EF.F));

export const PLAY = Object.freeze({
  id: 'c09d4',
  title: 'Hypothesis testing, deterministic laws and the brain\'s rhythms',
  scenes: [
    {
      id: 'hypothesis-testing', dur: 34, title: 'A navigator\'s sand table',
      beats: [
        { at: 0.4, say: 'Read as statistics: normalised activities sum to one, like probabilities.' },
        { at: 4.6, say: `Our three categories hold ${vec(V.SHARES, 3)} of the sand.` },
        { at: 9.0, say: `Reject port 1: its sand flows on, giving ${f3(V.COND[1])} and ${f3(V.COND[2])}.` },
        { at: 13.4, say: 'Unlike most statistics, ART learns fast or slow in a changing world.' },
        { at: 17.8, say: 'Its laws are deterministic, for means larger than their variances.' },
        { at: 22.2, say: 'Direct access to the best match avoids local minima until memory fills.' },
        { at: 26.6, say: 'Fuzzy ARTMAP weights read as IF-THEN boxes: explainable rules.' },
        { at: 30.6, say: 'The probability reading interprets laws that are deterministic.' },
      ],
      camera: phoned([cam(0, [0.0, 3.0, 8.4], [0.0, -0.8, 0], 9), cam(28, [0.6, 3.2, 8.2], [0.2, -0.8, 0], 9), cam(34, [0.0, 1.6, 10.2], [0.0, 0.5, 0], 9.5)], cuts([[0, fr([0, -0.2, 0], 7.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.6, stagger: 0.3 }, { at: 26.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our shares: the inputs 0.96, 0.36, 0.64 normalised', up: 0.86 },
    },
    {
      id: 'gamma-beta', dur: 30, title: 'Bell ringers in a tower',
      beats: [
        { at: 0.4, say: 'SMART: spiking neurons in identified layers of cortex and thalamus.' },
        { at: 4.6, say: `A good match synchronises in gamma: ${R[0].hz} Hz, a ${f1(R[0].ms)} ms period.` },
        { at: 9.0, say: 'Spike-timing plasticity needs spikes within 10 to 20 ms: gamma allows it.' },
        { at: 13.4, say: `A big mismatch slows to beta: ${R[2].hz} Hz, ${f1(R[2].ms)} ms; plasticity is off.` },
        { at: 17.8, say: 'Reset runs from nonspecific thalamus to layer 1, then layers 5, 6, 4.' },
        { at: 22.2, say: 'Beta rose, then fell, as rats\' place cells sharpened in a new place.' },
        { at: 26.4, say: 'Predicted: more novelty, more deep beta.' },
      ],
      camera: phoned([cam(0, [0.0, 1.4, 10.4], [0.0, 0.6, 0], 10), cam(30, [0.6, 1.6, 10.0], [0.2, 0.6, 0], 10)], cuts([[0, fr([0.75, 0.4, 0], 7.3)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our rhythms 40 and 10 Hz; bands differ between labs', up: 0.86 },
    },
    {
      id: 'cholinergic-vigilance', dur: 30, title: 'A valve over stiff springs',
      beats: [
        { at: 0.4, say: 'Mismatch excites the nucleus basalis, which releases acetylcholine into layer 5.' },
        { at: 4.6, say: 'Acetylcholine lifts layer 5 excitability by easing an afterhyperpolarisation current.' },
        { at: 9.0, say: `E against F at tonic ρ ${f2(V.ACH.rho0)}: net ${sg(V.EF_TONIC.net)}, resonance.` },
        { at: 13.4, say: `A phasic burst lifts ρ to ${f2(V.RHO_ACH)}: net ${sg(V.EF_ACH.net)}, reset, a finer category.` },
        { at: 17.8, say: 'Tonic baseline and phasic bursts: both through acetylcholine, the book suggests.' },
        { at: 22.2, say: 'Harder discriminations sharpened monkeys\' V4 cells: higher vigilance.' },
        { at: 26.2, say: 'Predicted order: P120, N200, P300, with measurable acetylcholine.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 10.0], [0.0, 0.3, 0], 9.5), cam(30, [0.4, 1.4, 9.8], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([-0.3, 0.4, 0], 7.35)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 13.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our toy: ρ = tonic 0.80 + burst 0.03; E and F on 5 × 3', up: 0.86 },
    },
  ],
});
function f1(x) { return V.f1(x); }

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5, and Grossberg and Versace\'s SMART (2008); on Wikipedia, Gamma wave and Nucleus basalis (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Nucleus_basalis',
  note: 'Our own drawings; reported frequency bands differ between laboratories and are quoted as the book gives them. The burst size and the shares are our toy values.',
});

export const ANCHORS = Object.freeze({
  domain: 'Engine room',
  anchors: Object.freeze([
    Object.freeze({ noun: 'valve', shares: 'opens on an alarm and lets a measured flow through' }),
    Object.freeze({ noun: 'spring', shares: 'held stiff by a brake, snaps at a smaller push once oiled' }),
    Object.freeze({ noun: 'oil', shares: 'loosens what was stiff where it is poured' }),
  ]),
});

export const CAST = Object.freeze([
  part('reallocation after reset', 'sand', 'sand', 'hypothesis-testing',
    'shares renormalised after one category is rejected: p_k/(1 − p_j), the shunting field with the reset node held off', 'a fixed measure of sand on a chart table: a rejected port\'s heap spreads to the others in proportion',
    'c09d4.sand', 'Sand is conserved exactly and heaps are pushed by hand; the field is deterministic and only bounds its total.'),
  part('gamma and beta', 'bell', 'brass', 'gamma-beta',
    'a rhythm of f hertz has period 1000/f ms: gamma cycles fit a 10-20 ms plasticity window, beta cycles do not', 'bells pealing fast in unison for agreement and tolling slowly for a reset',
    'c09d4.bell', 'Bells ring by schedule; neural rhythms emerge from network dynamics, and the bands differ between studies.'),
  part('phasic acetylcholine', 'valve', 'brass', 'cholinergic-vigilance',
    'a burst adds to tonic vigilance, capped at 1: ρ = min(1, ρ0 + burst)', 'a brass valve that bursts oil onto the springs when the alarm sounds',
    'c09d4.valve', 'Acetylcholine blocks a potassium current; oil is a picture of release, not of chemistry.'),
  part('layer 5 excitability', 'spring', 'iron', 'cholinergic-vigilance',
    'E against prototype F (9 of 11): resonance while ρ ≤ 9/11, reset as soon as the burst lifts ρ past it', 'iron springs held back by a brake that snap the reset switch once oiled',
    'c09d4.spring', 'A spring stores force; a layer 5 cell is disinhibited, and the threshold is a ratio of feature counts.'),
]);

const TS = [[0.96, 0.36, 0.64], [0.5, 0.3, 0.2], [0.2, 0.2, 0.6], [1, 1, 1], [0.7, 0.1, 0.2], [0.05, 0.9, 0.05], [0.4, 0.35, 0.25]];
const { near, count, meet, control, rowsRK4, ALPHA } = RIG;
/** The period of sin(2π f t), measured here from successive upward zero crossings of the sampled wave (ms). */
const measuredPeriod = (f) => {
  const dt = 0.005; const ups = []; let prev = Math.sin(2 * Math.PI * f * (-dt / 1000) + 0.3);
  for (let t = 0; ups.length < 2; t += dt) { const v = Math.sin(2 * Math.PI * f * (t / 1000) + 0.3); if (prev < 0 && v >= 0) ups.push(t - dt * (v / (v - prev))); prev = v; }
  return ups[1] - ups[0];
};
const FIRST = grid(V.LETTERS, V.LETTERS).filter(([a, b]) => a !== b && count(meet(a.v, b.v)) / (ALPHA + count(a.v)) > count(b.v) / (ALPHA + b.v.length));
const resets = (a, b, rho) => V.A.art1([a, b], { rho }).trace[1].resets.some((x) => x.j === 0);
const LF = { id: 'F', v: V.EF.F }; const LE = { id: 'E', v: V.EF.E };
export const PROOFS = Object.freeze({
  'c09d4.sand': P('Rejected sand flows in proportion: for seven choice patterns, each with one of three categories rejected (21 cases), the shunting field without decay integrated by RK4 with the rejected node held off settles at c09-art.conditional\'s shares p_k/(1 − p_j), which sum to 1. Negative control: holding off a different node does not give those shares, which the check rejects.',
    () => {
      const flows = (T, j, held) => { const p = T.map((t) => t / T.reduce((a, b) => a + b, 0)); const c = V.C.conditional(p, j); const x = rowsRK4(T.map((t, k) => (k === held ? 0 : t)), { A: 0, B: 1 }); return near(c.reduce((a, b) => a + b, 0), 1, 1e-12) && c.every((v, k) => near(v, x[k], 1e-6)); };
      const r = every(grid(TS, [0, 1, 2]), ([T, j]) => (flows(T, j, j) ? true : 'not the field with the node held off'));
      return control(r, () => !flows(TS[0], 0, 1), 'the wrong node held off gave the conditional shares');
    }),
  'c09d4.bell': P('Fast peals fit the window, slow tolls do not: for 20 rhythms from 4 to 150 Hz, the period measured here from successive upward zero crossings of the sampled wave agrees with c09-art.periodMs = 1000/f (to 0.001 ms), every rhythm of 50 Hz or more completes a cycle within 20 ms and every one of 10 Hz or less takes 100 ms or more. Negative control: a 45 Hz rhythm does not complete a cycle within 20 ms, which the window check rejects.',
    () => {
      const fits = (f) => measuredPeriod(f) <= 20;
      const r = every(grid([4, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 150, 20.5, 45]), ([f]) => {
        const T = measuredPeriod(f);
        if (!near(T, V.C.periodMs(f), 1e-3)) return `measured ${T} against ${V.C.periodMs(f)}`;
        if (f >= 50 && !fits(f)) return 'a fast rhythm outlasted the window';
        if (f <= 10 && T < 100) return 'a slow rhythm fit the window';
        return true;
      });
      return control(r, () => !fits(45), 'a 45 Hz rhythm fit the 20 ms window');
    }),
  'c09d4.valve': P('The valve only adds: for every ordered letter pair whose prototype is tried first and three tonic vigilances (162 cases), ART 1 run at the effective vigilance c09-art.achVigilance(ρ0, burst) for bursts 0, 0.01, 0.03, 0.1 and 0.5 turns a pass into a reset at most once and never back, and resets exactly when the effective vigilance exceeds the match counted here. Negative control: a valve that subtracts the burst turns resets back into passes, which the check rejects.',
    () => {
      const BURSTS = [0, 0.01, 0.03, 0.1, 0.5];
      const check = (a, b, r0, rhoOf) => {
        const m = count(meet(a.v, b.v)) / count(b.v); let was = false;
        for (const burst of BURSTS) {
          const rho = rhoOf(r0, burst); const now = resets(a, b, rho);
          if (was && !now) return 'a larger burst turned a reset back into a pass';
          if (now !== (rho > m + 1e-12)) return `ρ ${rho}: reset ${now} against the match ${m}`;
          was = now;
        }
        return true;
      };
      const r = every(grid(FIRST, [0.5, 0.7, 0.8]), ([[a, b], r0]) => check(a, b, r0, V.C.achVigilance));
      return control(r, () => FIRST.some(([a, b]) => check(a, b, 0.8, (r0, burst) => Math.max(0, r0 - burst)) !== true), 'a subtracting valve only added');
    }),
  'c09d4.spring': P('The oiled spring snaps exactly past the match: ART 1 presenting E after F at the effective vigilance achVigilance(ρ0, burst) (24 cases, the film\'s 0.8 + 0.03 among them) takes E into F\'s category exactly while it is at most |E ∧ F|/|E| = 9/11 (counted here) and resets it as soon as it passes. Negative control: a snap point of 0.8 instead of 9/11 disagrees with ART 1, which the check rejects.',
    () => {
      const snaps = (point) => grid([0.7, 0.75, 0.8, 0.81], [0, 0.005, 0.01, 0.02, 0.03, 0.1]).every(([r0, b]) => resets(LF, LE, V.C.achVigilance(r0, b)) === (V.C.achVigilance(r0, b) > point + 1e-12));
      const m = count(meet(V.EF.E, V.EF.F)) / count(V.EF.E);
      const r = every(grid([0.7, 0.75, 0.8, 0.81], [0, 0.005, 0.01, 0.02, 0.03, 0.1]), ([r0, b]) => {
        const rho = V.C.achVigilance(r0, b); const s = V.A.art1([LF, LE], { rho }).trace[1];
        return (s.chosen === 0 && !s.resets.length) === (rho <= m + 1e-12) ? true : `ρ ${rho}: E joined ${s.chosen === 0}`;
      });
      if (r.ok && !(near(m, 9 / 11, 1e-12) && near(V.RHO_ACH, 0.83, 1e-12))) return { ok: false, cases: r.cases, fault: 'the film\'s numbers' };
      return control(r, () => !snaps(0.8), 'a snap point of 0.8 agreed with ART 1');
    }),
});

// =============================================== hypothesis testing =======================================================
const PORTS = [[-2.4, -1.5, 0.2], [0, -1.5, -0.6], [2.4, -1.5, 0.3]];
const heap = (id, c, share, from, to) => ({ id, kind: 'cloud', material: 'sand', body: false, g: Math.max(30, Math.round(900 * share)), k: 1, from, to, points: (j) => { const u = Math.sqrt(hash(j, 4)); const a = hash(j, 6) * Math.PI * 2; const r = (0.25 + 0.75 * share) * u; return [c[0] + r * Math.cos(a), c[1] + 1.1 * share * (1 - u) + 0.02, c[2] + r * Math.sin(a)]; } });
const htSet = set('ht', (l) => [
  floor('ht-floor', { size: [12, 0.06, 5] }),
  { id: 'ht-table', kind: 'slab', material: 'stone', channel: 1, tint: '#4f6a7a', pos: [0, -1.62, 0], size: [7.4, 0.12, 3.4], g: 200, k: 0.5 },
  { id: 'ht-table-base', kind: 'slab', material: 'wood', channel: 1, pos: [0, (FLOOR_TOP - 1.68) / 2, 0], size: [7.0, -1.68 - FLOOR_TOP, 3.0], g: 60 },
  ...PORTS.map((c, j) => ({ id: `ht-flag${j}`, kind: 'bar', material: 'iron', channel: 1, a: [c[0], -1.575, c[2] - 0.6], b: [c[0], -0.75, c[2] - 0.6], thick: 0.02, g: 10 })),
  ...PORTS.map((c, j) => heap(`ht-h${j}`, c, V.SHARES[j], 0, 1)),
  ...PORTS.map((c, j) => heap(`ht-k${j}`, c, V.COND[j], 1)),
  ...PORTS.slice(1).map((c, j) => ({ id: `ht-box${j}`, kind: 'slab', material: 'glass', channel: 3, pos: [c[0], -1.1, c[2]], size: [1.5, 0.9, 1.2], g: 60, from: 2 })),
  ...slate('ht-slate', [0, 1.0, -1.6], [
    { text: `p = T/ΣT = ${vec(V.SHARES, 3)}`, from: 0 },
    { text: `reject 1:  pₖ / (1 − p₁) = ${vec(V.COND, 3)}`, from: 1 },
    { text: 'IF features in box THEN port', from: 2 },
  ], { h: 0.2 }),
], (l, end) => [
  ...PORTS.map((c, j) => lab(`p${j}`, `port ${j + 1}: ${f3(l < 9.4 ? V.SHARES[j] : V.COND[j])}`, [c[0], -0.55, c[2] - 0.6], { tone: 'gold', size: 'sm', alpha: end(1.2 + 0.3 * j) })),
  lab('look', 'lookout: port 1 does not match the coast', [0, 2.2, -1.6], { tone: 'ember', size: 'xs', alpha: win(l, 9.2, 9.8, 13.0, 13.4) }),
  lab('mean', 'Theory of Embedding Fields (1964); the method of minimal anatomies', [0, 2.2, -1.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.0, 18.6, 21.8, 22.2) }),
  lab('cap', 'the best category for an input, not a proof the whole code is optimal', [0, 2.2, -1.6], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 26.2, 26.6) }),
  lab('brk', 'sand is conserved and pushed by hand; the field is deterministic', [0, 2.2, -1.6], { tone: 'dim', size: 'xs', alpha: end(30.8) }),
]);

// =============================================== gamma and beta ===========================================================
const FLOORS = [2.3, 1.55, 0.8, 0.05, -0.7, -1.45]; const NAMES = ['2/3', '2/3', '4', '5', '6', 'thalamus'];
const gbSet = set('gb', (l) => {
  const mismatch = l >= 13.4 && l < 22.0;
  return [
    floor('gb-floor', { size: [12, 0.06, 5] }),
    ...FLOORS.map((y, i) => ({ id: `gb-f${i}`, kind: 'slab', material: 'stone', channel: 1, tint: i < 3 ? '#6a5f55' : '#4d453f', pos: [-1.0, y - 0.33, -0.3], size: [3.6, 0.08, 1.4], g: 50 })),
    // the walls of the tower the layers are floors of
    ...[-2.85, 0.85].map((x, i) => ({ id: `gb-wall${'LR'[i]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a514a', pos: [x, (FLOOR_TOP + FLOORS[0] + 0.45) / 2, -0.3], size: [0.1, FLOORS[0] + 0.45 - FLOOR_TOP, 1.4], g: 80 })),
    // each layer's two bells in their frames, standing on its floor
    ...FLOORS.slice(0, 5).flatMap((y, i) => [0, 1].flatMap((k) => castBell(`gb-b${i}${k}`, { top: [-1.9 + k * 1.8, y + 0.1, 0], height: 0.32, floorY: y - 0.29, swing: (i < 2 && !mismatch ? 0.35 * Math.sin(l * 2 * Math.PI * 1.2 + k) : i >= 3 && mismatch ? 0.35 * Math.sin(l * 2 * Math.PI * 0.3 + k) : 0) }).pieces)),
    { id: 'gb-path', kind: 'tubes', material: 'thread', channel: 2, paths: [[[1.2, FLOOR_TOP, 0.4], [1.2, FLOORS[5], 0.4], [1.2, FLOORS[0] + 0.2, 0.4], [0.6, FLOORS[3], 0.4], [0.2, FLOORS[4], 0.4], [-0.2, FLOORS[2], 0.4]]], thick: 0.025, g: 90, from: 2 },
    gauge('gb-win', [2.4, FY, 0.3], 20, { scale: 0.05, mat: 'gold' }),
    gauge('gb-g', [2.9, FY, 0.3], R[0].ms, { scale: 0.05 }),
    gauge('gb-be', [3.4, FY, 0.3], R[2].ms, { scale: 0.025, mat: 'rust', from: 1 }),
    ...slate('gb-slate', [3.3, 1.75, -0.5], [{ text: 'period = 1000/f' }, ...R.map((r) => ({ text: `${String(r.hz).padStart(2)} Hz: ${f1(r.ms).padStart(5)} ms` }))], { h: 0.17 }),
  ];
}, (l, end) => [
  ...FLOORS.map((y, i) => lab(`n${i}`, i === 1 ? '' : `layer ${NAMES[i]}`, [-3.2, y - 0.1, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.0) })),
  lab('w', 'STDP window 20 ms · gamma period · beta period (half scale)', [2.9, FY - 0.25, 0.6], { tone: 'light', size: 'xs', alpha: end(9.2) }),
  lab('data', 'Buffalo and colleagues 2011: gamma above, slower rhythms below', [-1.0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 26.0, 26.4) }),
  lab('brk', 'rhythms emerge from dynamics, they are not scheduled', [-1.0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

// =============================================== cholinergic vigilance ====================================================
const burstAt = (l) => (l < 13.4 ? 0 : V.ACH.burst * clamp01((l - 13.4) / 1.2));
const chSet = set('ch', (l) => {
  const rho = V.C.achVigilance(V.ACH.rho0, burstAt(l)); const net = V.A.vigilance(rho, V.EF.E, V.A.and(V.EF.E, V.EF.F)).net;
  const al = alarm('ch-al', [2.1, 0.55, 0], net, { L: 1.1, k: 1.4, post: 1.3 }); const open = clamp01((l - 13.4) / 0.8);
  return [
    floor('ch-floor', { size: [12, 0.06, 5] }),
    // the supply pipe rises from the floor to the valve
    { id: 'ch-valve', kind: 'disc', material: 'brass', channel: 1, pos: [-1.8, 2.1, 0], radius: 0.3, thick: 0.2, g: 60 },
    { id: 'ch-pipe', kind: 'tubes', material: 'brass', channel: 1, paths: [[[-4.0, FLOOR_TOP, 0], [-4.0, 2.1, 0]], [[-4.0, 2.1, 0], [-2.1, 2.1, 0]], [[-1.8, 1.8, 0], [-1.8, 1.45, 0]]], thick: 0.06, straight: true, g: 60 },
    { id: 'ch-oil', kind: 'water', material: 'honey', channel: 2, pos: [-1.8, -0.35, 0.2], radius: 0.25 + 0.6 * open, ripples: 2, g: 60, alpha: Math.max(0.05, open) },
    ...[-3.0, -2.2, -1.4, -0.6].map((x, i) => ({ id: `ch-sp${i}`, kind: 'tubes', material: 'iron', channel: 2, paths: [Array.from({ length: 30 }, (_, k) => [x + 0.14 * Math.cos(k * 1.2), -1.8 + k * (0.045 + 0.012 * open), 0.14 * Math.sin(k * 1.2)])], thick: 0.02, g: 60 })),
    ...al.pieces,
    stones('ch-sand', al.left, nE, { tint: '#e9c58f' }), stones('ch-st', al.right, nEF),
    ...slate('ch-slate', [0.9, 2.35, -0.6], [
      { text: `ρ = tonic ${f2(V.ACH.rho0)} + phasic burst`, from: 0 },
      { text: `${f2(V.ACH.rho0)} × ${nE} − ${nEF} = ${sg(V.EF_TONIC.net)}`, from: 1 },
      { text: `${f2(V.RHO_ACH)} × ${nE} − ${nEF} = ${sg(V.EF_ACH.net)}`, from: 2 },
    ], { h: 0.17 }),
  ];
}, (l, end) => [
  lab('nb', 'nucleus basalis', [-1.8, 2.6, 0.2], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('sp', 'layer 5 cells, braked by an AHP current', [-1.8, -2.15, 0.5], { tone: 'light', size: 'xs', alpha: end(4.8) }),
  lab('r', `ρ = ${f2(V.C.achVigilance(V.ACH.rho0, burstAt(l)))}`, [2.1, 1.5, 0.3], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
  lab('qt', 'acetylcholine also sets the quenching threshold (Palma and colleagues, 2012)', [0, 3.05, 0], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
  lab('brk', 'acetylcholine blocks a potassium current; oil is only a picture', [0, 3.05, 0], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
]);

const SETS = Object.freeze({ 'hypothesis-testing': htSet, 'gamma-beta': gbSet, 'cholinergic-vigilance': chSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
