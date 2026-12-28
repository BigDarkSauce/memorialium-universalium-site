/**
 * Film rf26 (book cmrbf): its first eight scenes as sets for the shared dive kit (town, counts, bells, dipole, buckets, transfer,
 * teach, clock) and the station's hold. The beads on the trays are counted from the counts; the cisterns' water is each store's
 * level, approaching its equilibrium by the store's own law; the beads in the balance's pans are the outputs S y; each tub holds
 * the value V of its step after the trial shown, and the splash and number between two tubs are the error δ there, all from
 * brainmap.td. Slates carry the derivations, one line a caption, and stand only while their lines are spoken.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, slate, SL, say, town, SITES, TW, boats, tray, bench, bellTower, BT, cistern2, cisternTop, feeds, CS, cueGate, bucket, bucketTop, splash, fountain, BK, balance, hourglass, bell } from './rf26-kit.js';
import { board as easel, jar } from '../../../../core/cinema/props.js';
import { PLAY, T4, T5, T6, pose, VIEW } from './rf26-play.js';
import { beatOf } from './rf25-sets.js';
import * as V from './rf26-values.js';

const fmt = V.fmt;
export { beatOf };
/** Is the slate's beat on at moment l of scene sid (its phone and desktop frame the slate, so readouts on the objects step aside)? */
export const onSlate = (sid, l) => { const s = PLAY.scenes.find((x) => x.id === sid); return s.pat[beatOf(l, s.beats.map((b) => b.at))] === 's'; };
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const ink = (on) => (on ? 'gold' : 'chalk');
/** A note about the whole scene (where the picture breaks): kept on the screen by the page. */
const brk = (text, pos, l, a = 1.0) => lab('brk', text, pos, { tone: 'light', size: 'xs', alpha: win(l, a, a + 0.8) });

// ================================================ town: the systems and their loops ========================================================
const townSet = set('tn', (l) => {
  const b = beatOf(l, T6); const S = SITES;
  const names = [
    ['cortex', [S.cortex.x, TOP + 1.2, S.cortex.z + 0.3], b === 1 || b >= 2], ['thalamus', [TW.lock[0], TOP + 0.5, TW.lock[1] + 0.62], b === 1 || b === 5],
    ['basal ganglia', [S.mill.x, TOP + 1.12, S.mill.z + 0.35], b === 2], ['cerebellum', [S.clock.x, TOP + 1.08, S.clock.z + 0.3], b === 3],
    ['hippocampus', [S.map.x, TOP + 1.08, S.map.z + 0.3], b === 4], ['amygdala', [S.tower.x + 0.15, TOP + 1.5, S.tower.z + 0.3], b === 4],
  ];
  return [
    floor('tn-floor'), ...town('tn-town', { t: l }),
    ...names.map(([s, p, on], k) => say(`tn-n${k}`, s, p, { h: 0.19, ink: ink(on) })),
    ...(b === 2 || b === 5 ? [boats('tn-bg', 'mill', l)] : []),
    ...(b === 3 || b === 5 ? [boats('tn-cb', 'clock', l)] : []),
  ];
}, (l) => [brk('real systems overlap; one building each aids memory', [-1.6, TOP + 3.6, -1.8], l, 1.2)]);

// ================================================ counts: beads on trays ===================================================================
const TR = Object.freeze({ cb: [-3.1, 69, 10], cx: [-1.0, 16, 8], rs: [0.35, 1, 1] });
export const trayPieces = (id, key, o = {}) => { const [x, n, cols] = TR[key]; return tray(`${id}-${key}`, x, 0.05, n, cols, o); };
const countsSet = set('ct', (l) => {
  const b = beatOf(l, T4); const s = onSlate('counts', l); const y = TOP + 1.25;
  return [
    floor('ct-floor'), ...bench('ct-bench', -4.25, 0.85, 0.05),
    ...trayPieces('ct', 'cb'), ...trayPieces('ct', 'cx'), ...trayPieces('ct', 'rs'),
    ...(b === 0 ? [say('ct-all', `${V.TOTAL} beads: ${V.TOTAL} billion neurons`, [-1.6, y, -0.6], { h: 0.18 })] : []),
    ...(b >= 1 && !s ? [
      say('ct-cb', b >= 2 ? `cerebellum ${V.COUNTS.cerebellum}: ${V.SHARE.cerebellum}%` : `cerebellum ${V.COUNTS.cerebellum}`, [TR.cb[0], y, -0.6], { h: 0.19, ink: 'gold' }),
      say('ct-cx', b >= 2 ? `cortex ${V.COUNTS.cortex}: ${V.SHARE.cortex}%` : `cortex ${V.COUNTS.cortex}`, [TR.cx[0], y, -0.6], { h: 0.19, ink: ink(b !== 3) }),
      say('ct-rs', b >= 2 ? `rest ${V.COUNTS.rest}: ${V.SHARE.rest}%` : `rest ${V.COUNTS.rest}`, [TR.rs[0] - 0.1, y - 0.32, -0.6], { h: 0.17, ink: 'chalk' }),
    ] : []),
    ...slate('ct-pf', l, T4, [[2, `69/86 = ${fmt(69 / 86, 4)} → ${V.SHARE.cerebellum}%`], [2, `16/86 = ${fmt(16 / 86, 4)} → ${V.SHARE.cortex}%`], [2, `86 − 69 − 16 = ${V.COUNTS.rest}: ${V.SHARE.rest}%`]]),
  ];
});

// ================================================ bells: the neuromodulators ===============================================================
const BELLS = Object.freeze([['dopamine', 'SNc and VTA'], ['acetylcholine', 'basal forebrain'], ['noradrenaline', 'locus coeruleus'], ['serotonin', 'raphe nuclei']]);
export const ringOf = (l) => { const b = beatOf(l, T4); if (b === 1) return l - T4[1] < 1.7 ? 0 : 1; if (b === 2) return l - T4[2] < 1.7 ? 2 : 3; if (b === 3) return 1; return -1; };
const bellsSet = set('bl', (l) => {
  const r = ringOf(l); const face = BT.z + BT.d / 2 + 0.05 + 0.13;
  return [
    floor('bl-floor'), ...bellTower('bl-tw', r, l),
    ...BELLS.flatMap(([n, nuc], k) => [
      say(`bl-n${k}`, n, [BT.x + BT.bx[k], TOP + 1.3 - (k % 2) * 0.24, face], { h: 0.125, small: true, ink: ink(k === r) }),
      say(`bl-u${k}`, nuc, [BT.x + BT.bx[k], TOP + 0.9 - (k % 2) * 0.24, face], { h: 0.11, small: true, ink: 'chalk' }),
    ]),
  ];
}, (l) => [brk('release varies by district; one bell is a sketch', [-1.6, TOP + 3.4, -1.8], l, 1.2)]);

// ================================================ dipole: fear and relief ==================================================================
const DPp = V.DIP_P;
/** The dipole's state at moment l: signals, stores and outputs, from the stores' own law dy/dt = A(B − y) − S y. */
export function dipoleAt(l) {
  const b = beatOf(l, T6); const { I, J, A, B } = DPp; const eq = (S) => (A * B) / (A + S);
  const relax = (y0, S, tau) => eq(S) + (y0 - eq(S)) * Math.exp(-(A + S) * Math.max(0, tau));
  if (b === 0) return { sF: I, sR: I, yF: eq(I), yR: eq(I), shock: false, tau: 0 };
  if (b <= 3) { const tau = b === 1 ? 1.6 * (l - T6[1] - 0.6) : 99; return { sF: I + J, sR: I, yF: relax(eq(I), I + J, tau), yR: eq(I), shock: true, tau }; }
  // shock off: the fear store refills from its shocked level toward eq(I) at rate A + I; model time tau in steps of 0.5
  const tau = b === 4 ? 0 : Math.min(1, 0.5 * Math.floor(Math.max(0, l - T6[5] - 0.4) / 1.1));
  return { sF: I, sR: I, yF: relax(eq(I + J), I, tau), yR: eq(I), shock: false, tau };
}
const DOT = 8; // beads in a pan for an output of 1
export function pans(st) { return { fear: st.sF * st.yF, relief: st.sR * st.yR }; }
const dipoleSet = set('dp', (l) => {
  const b = beatOf(l, T6); const st = dipoleAt(l); const out = pans(st); const s = onSlate('dipole', l);
  const B = balance('dp-bal', { pivot: [-1.6, TOP + 1.2, 0.5], arm: 1.0, tilt: Math.max(-0.45, Math.min(0.45, 1.2 * (out.fear - out.relief))), floorY: TOP, drop: 0.55, pan: 0.3 });
  const beads = (side, v) => { const n = Math.round(DOT * v); const c = B.at[side]; return n ? [{ id: `dp-w${side}`, kind: 'spheres', material: 'gold', channel: 3, points: range(n).map((i) => [c[0] + 0.16 * ((i % 4) - 1.5) * 0.6, c[1] + 0.06 + 0.07 * Math.floor(i / 4), c[2] + 0.04 * ((i % 2) - 0.5)]), radius: 0.04, g: 12 * n, float: 'weights resting in the pan' }] : []; };
  const showOut = b >= 3;
  return [
    floor('dp-floor'), ...cistern2('dp-f', CS.fear, st.yF), ...cistern2('dp-r', CS.relief, st.yR), ...feeds('dp-fd', st.sF, st.sR, st.shock, l),
    ...B.pieces, ...(showOut ? [...beads('left', out.fear), ...beads('right', out.relief)] : []),
    say('dp-nf', st.shock ? 'fear (ON): I + J' : 'fear (ON): I', [CS.fear + 0.35, TOP + 2.2, CS.z], { h: 0.16, ink: ink(b === 3 || (b === 0)) }),
    say('dp-nr', 'relief (OFF): I', [CS.relief - 0.35, TOP + 2.2, CS.z], { h: 0.16, ink: ink(b >= 4) }),
    ...(s ? [] : [
      say('dp-yf', `store ${fmt(st.yF, 2)}`, [CS.fear, cisternTop(st.yF) + 0.16, CS.z + 0.45], { h: 0.15, ink: 'chalk' }),
      say('dp-yr', `store ${fmt(st.yR, 2)}`, [CS.relief, cisternTop(st.yR) + 0.16, CS.z + 0.45], { h: 0.15, ink: 'chalk' }),
      ...(showOut ? [say('dp-o', b === 5 ? `t = ${fmt(st.tau, 1)}: relief ahead by ${fmt(out.relief - out.fear, 3)}` : `S y: fear ${fmt(out.fear, 2)}, relief ${fmt(out.relief, 2)}`, [-1.6, TOP + 1.95, CS.z], { h: 0.18 })] : []),
    ]),
    ...slate('dp-pf', l, T6, [[2, 'dy/dt = A(B − y) − S y = 0'], [2, '⇒ y = AB/(A + S)'], [2, `fear S = 3: y = ${V.DIP.y1}`], [2, `relief S = 1: y = ${V.DIP.y2}`]]),
  ];
}, (l) => [brk('a real store refills over time; we show instants', [-1.6, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ buckets: the chain ======================================================================
/** The gaps where errors stand: gate|s1, s1|s2, ..., s5|fountain (x of each). */
export const GAPS = Object.freeze([BK.gate, ...BK.x, BK.fount].slice(0, 6).map((x, i) => (x + [...BK.x, BK.fount][i]) / 2));
const ERR_Y = TOP + 1.42;
/** The chain drawn after trial n (null: before any trial): tubs at V, splashes and numbers for the errors. */
export function chain(id, l, run, n, o = {}) {
  const tr = n ? run.trials[n - 1] : null; const V0 = tr ? tr.values : [0, 0, 0, 0, 0]; const errs = tr ? tr.errors : [0, 0, 0, 0, 0, 0];
  const omit = o.omit ?? false;
  return [
    ...cueGate(`${id}-g`, 1), ...range(5).flatMap((i) => bucket(`${id}-b${i}`, i, V0[i])), ...fountain(`${id}-f`, omit ? 0 : 1, l),
    ...(tr ? errs.flatMap((e, k) => [...(e > 0.005 ? splash(`${id}-s${k}`, GAPS[k], k === 0 ? TOP + 0.75 : bucketTop(Math.min(4, k)), e) : []),
      ...(o.numbers === false ? [] : [say(`${id}-e${k}`, Math.abs(e) < 5e-13 ? '0' : fmt(e, 2), [GAPS[k], ERR_Y + (k % 2) * 0.22, BK.z + 0.45], { h: 0.17, ink: e < -0.005 ? 'rust' : e > 0.005 ? 'gold' : 'chalk' })])]) : []),
    ...(n ? [say(`${id}-tr`, `trial ${n}`, [BK.gate + 0.75, TOP + 2.05, BK.z], { h: 0.19, ink: 'chalk' })] : []),
  ];
}
const VTAG = (id) => say(`${id}-vt`, 'water: V · numbers: δ', [-1.2, TOP + 2.05, -0.4], { h: 0.19, ink: 'chalk' });
const bucketsSet = set('bk', (l) => {
  const b = beatOf(l, T6); const s = onSlate('buckets', l);
  const n = b === 0 ? 1 : b === 1 ? (l - T6[1] < 1.7 ? 1 : 200) : b <= 3 ? null : b === 4 ? 1 : (l - T6[5] < 1.6 ? 2 : 3);
  return [
    floor('bk-floor'), ...chain('bk', l, V.RUN, n, { numbers: !s }), ...(s ? [] : [VTAG('bk')]),
    ...(s ? [] : [say('bk-lt', 'light', [BK.gate, TOP + 0.2, BK.z + 0.5], { h: 0.15, ink: 'chalk' }), say('bk-ju', 'juice', [BK.fount, TOP + 0.2, BK.z + 0.6], { h: 0.15, ink: 'chalk' })]),
    ...slate('bk-pf', l, T6, [[2, 'δ = r + γ V(next) − V(now)'], [2, 'γ = 1; r = 1 only after s₅'], [2, 'V(now) ← V(now) + α δ'], [2, 'α = 0.2; every V starts at 0']]),
  ];
}, (l) => [brk('buckets take fixed steps; real time is continuous', [-1.7, TOP + 2.45, -1.8], l, 1.2)]);

const transferSet = set('tf', (l) => {
  const b = beatOf(l, T6);
  const n = b === 0 ? (l - T6[0] < 2.0 ? 12 : 13) : b === 1 ? 13 : b === 3 ? 201 : 200;
  return [
    floor('tf-floor'), ...chain('tf', l, V.RUN, n, { omit: n === 201 }), VTAG('tf'),
    say('tf-lt', 'light', [BK.gate, TOP + 0.2, BK.z + 0.5], { h: 0.15, ink: 'chalk' }), say('tf-ju', n === 201 ? 'no juice' : 'juice', [BK.fount - 0.3, TOP + 0.2, BK.z + 0.6], { h: 0.15, ink: n === 201 ? 'rust' : 'chalk' }),
  ];
}, (l) => [brk('the dip needs a clock for when juice was due (c20)', [-1.7, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ teach: the hold ===========================================================================
export const START = Object.freeze({ a: 0.2, n: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'a', label: 'learning rate α', min: 0.05, max: 1, step: 0.05 }),
  Object.freeze({ id: 'n', label: 'trial', min: 1, max: 60, step: 1 }),
]);
const rateOf = (s) => Math.round(clamp01(s.a ?? 0.2) * 20) / 20 || 0.05;
const trialOfS = (s) => Math.max(1, Math.min(60, Math.round(s.n ?? 1)));
/** The chain at the hold's rate, run to the hold's trial (brainmap.td). */
export const holdRun = (s) => V.BM.td({ steps: 5, alpha: rateOf(s), trials: trialOfS(s) });
export function judge(s) {
  const a = rateOf(s); const n = trialOfS(s); const T = V.BM.transferTrial(a); const e = holdRun(s).trials[n - 1].errors;
  if (Math.abs(a - 0.2) < 1e-9) return { won: false, say: 'The film showed α = 0.2: choose another rate.' };
  if (n < T) return { won: false, say: `Trial ${n}: light ${fmt(e[0], 3)} is still below juice ${fmt(e[5], 3)}. Go on.` };
  if (n > T) return { won: false, say: `Trial ${n}: the light already led before this trial. Go back.` };
  return { won: true, say: `Trial ${n} at α = ${fmt(a, 2)}: light ${fmt(e[0], 3)} first beats juice ${fmt(e[5], 3)}.` };
}
export const readout = (s) => { const e = holdRun(s).trials[trialOfS(s) - 1].errors; return `α ${fmt(rateOf(s), 2)}, trial ${trialOfS(s)}: light ${fmt(e[0], 3)}, juice ${fmt(e[5], 3)}`; };
export function holdLayout(s, l = 0) {
  const run = holdRun(s);
  return [floor('th-floor'), ...chain('th', l, run, trialOfS(s)), say('th-a', `α = ${fmt(rateOf(s), 2)}`, [BK.fount - 0.35, TOP + 2.05, BK.z], { h: 0.18 })];
}
const teachSet = set('th', (l) => holdLayout(START, l));
export const HOLD = Object.freeze({
  id: 'teach', start: START, dials: DIALS, title: 'Teach the cue',
  goal: 'Choose a rate other than 0.2 and find the first trial on which the light\'s error beats the juice\'s.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, time ?? 0),
  camera: Object.freeze({ ...pose(VIEW.buckets.o.look, VIEW.buckets.ow, VIEW.buckets.elev), phone: Object.freeze({ look: [-1.7, -0.95, 0.1], span: 6.0 }) }),
});

// ================================================ clock: the buckets have no clock ===========================================================
const BARS = Object.freeze({ w: 3.2, h: 2.0 });
/** The timed toy's bursts on a slate: 12 trials as brass bars, then the omission's dip below the line. */
function burstBoard(id, l, showDip, o = {}) {
  const [x, y, z] = SL; const E = easel(id, { pos: [x, y, z], size: [BARS.w, BARS.h], floorY: TOP, ...o }); const base = y - 0.72; const k = 0.55; const bw = 0.15; const fz = z + 0.1;
  const bs = V.SNCV.bursts;
  return [
    ...E.pieces,
    { id: `${id}-axis`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[x - BARS.w / 2 + 0.2, base, fz], [x + BARS.w / 2 - 0.2, base, fz]]], thick: 0.01, g: 20, float: 'chalk on the slate', ...o },
    ...bs.map((v, i) => ({ id: `${id}-b${i}`, kind: 'slab', material: 'brass', channel: 1, pos: [x - BARS.w / 2 + 0.35 + 0.2 * i, base + (k * v) / 2, fz], size: [bw, k * v, 0.02], g: 16, float: 'a bar painted on the slate', ...o })),
    ...(showDip ? [{ id: `${id}-dip`, kind: 'slab', material: 'iron', channel: 1, tint: '#9a4a3a', pos: [x - BARS.w / 2 + 0.35 + 0.2 * 12 + 0.1, base + (k * V.SNCV.dipV) / 2, fz], size: [bw, Math.abs(k * V.SNCV.dipV), 0.02], g: 16, float: 'a bar painted on the slate', ...o }] : []),
    txt(`${id}-t0`, `trial 1: ${V.SNCV.b1}`, [x - BARS.w / 2 + 0.3, y + 0.75, z + 0.19], { h: 0.13, align: 'left', ink: 'chalk', ...o }),
    txt(`${id}-t1`, `trial 12: ${V.SNCV.b12}`, [x - BARS.w / 2 + 0.3, y + 0.55, z + 0.19], { h: 0.13, align: 'left', ink: 'gold', ...o }),
    ...(showDip ? [txt(`${id}-t2`, `omitted: ${V.SNCV.dip}`, [x - 0.4, base - 0.3, z + 0.19], { h: 0.13, ink: 'rust', ...o })] : []),
  ];
}
const clockSet = set('ck', (l) => {
  const b = beatOf(l, T5); const HG = hourglass('ck-hg', { foot: [BK.fount + 0.15, TOP, -0.75], height: 0.95, done: clamp01((l - T5[1] - 0.6) / 2.6) });
  return [
    floor('ck-floor'), ...chain('ck', l, V.RUN, 201, { omit: true, numbers: b < 2 }),
    ...(b >= 1 ? HG.pieces : []),
    ...(b === 1 ? [say('ck-hgt', 'when is juice due?', [BK.fount - 1.2, TOP + 1.6, -0.75], { h: 0.18, ink: 'chalk' })] : []),
    ...(b === 2 || b === 3 ? burstBoard('ck-bb', l, b === 3, { from: 2, to: 4 }) : []),
    ...(b === 4 ? [
      ...jar('ck-j1', { foot: [SL[0] - 0.8, TOP, SL[2]], height: 1.1, radius: 0.32, level: Number(V.BLOCK[0]) }).pieces,
      ...jar('ck-j2', { foot: [SL[0] + 0.8, TOP, SL[2]], height: 1.1, radius: 0.32, level: Number(V.BLOCK[1]) }).pieces,
      say('ck-j1t', `old cue ${V.BLOCK[0]}`, [SL[0] - 0.8, TOP + 1.35, SL[2]], { h: 0.17 }), say('ck-j2t', `new cue ${V.BLOCK[1]}`, [SL[0] + 0.8, TOP + 1.35, SL[2]], { h: 0.17, ink: 'chalk' }),
    ] : []),
  ];
}, (l) => [brk('the bars are our toy; their shape is the data\'s', [1.6, TOP + 2.45, -1.8], l, 7.6)]);

export const SETS1 = { town: townSet, counts: countsSet, bells: bellsSet, dipole: dipoleSet, buckets: bucketsSet, transfer: transferSet, teach: teachSet, clock: clockSet };
void T4; void bell; void cisternTop;
