/**
 * Deep dive rf11d2 of the CMRB foundations (book cmrbf), "Locking and synchrony" (plan section 4, rf11 dive 2; coverage/s3.json
 * ch11.E.1 to E.3), branching from rf11's scene `kettle`. Two metronomes on a plank on two cans: the phase-difference equation
 * derived, locking at a computed angle and slipping at a computed period (plank); fireflies on one tree and the order parameter
 * of a crowd, Kuramoto's threshold run (fireflies); two lamps that tire in turn, a rivalry from slow adaptation in our toy
 * (rivalry). Every value is computed by rhythm.js and rf11-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, metronome, plank, plankTop, PK, tree, flySeats, lampAt, gauge, board, BZ, FL, PL } from './rf11-kit.js';
import { slate, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, above } from './rf11-sets.js';
import * as V from './rf11-values2.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PLOT = 'a plotted curve joins its points smoothly';

export { PROOFS } from './rf11-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const PLANKF = fr([-3.35, -1.0, 0.35], 4.0); const BOARDF = fr([-0.6, -0.5, -0.1], 3.3); const TREEF = fr([-3.2, -0.7, 0.1], 3.6); const LAMPS = fr([-3.3, -1.1, 0.35], 3.6);
export const OBJ = Object.freeze({ plank: { o: PLANKF, p: BOARDF }, fireflies: { o: TREEF, p: BOARDF }, rivalry: { o: LAMPS, p: BOARDF } });
export const PAT = Object.freeze({ plank: 'ossop', fireflies: 'spsps', rivalry: 'oospo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 1.0, 10.2], [0.1, -0.4, 0]), at3(dur, [0.3, 1.1, 9.9], [0.2, -0.4, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const L = V.LOCKV;

export const PLAY = Object.freeze(keyed({
  id: 'rf11d2',
  title: 'Locking and synchrony',
  scenes: [
    sc({ id: 'plank', dur: 21, title: 'Two metronomes on a plank', model: 'our example: Δω = 1 or 3, K = 1', beats: [
      B(0.4, 'Phase oscillators: θᵢ′ = ωᵢ + K sin(θⱼ − θᵢ), each pulling the other.', 'phase oscillator'),
      B(4.4, 'Subtract: φ = θ₁ − θ₂ obeys φ′ = Δω − 2K sin φ.'),
      B(8.4, 'Locked when sin φ* = Δω/2K, possible only if |Δω| ≤ 2K.', 'locking'),
      B(12.6, `Δω = 1, K = 1: φ* = ${L.deg}°; RK4 ends at ${L.sim} rad.`),
      B(16.8, `Δω = 3: no lock, one slip every ${L.drift}; a saddle-node on the circle.`),
    ] }),
    sc({ id: 'fireflies', dur: 21, title: 'Fireflies flashing into step', model: 'our examples: Lorentzian spreads 0.25 (tree), 0.5 (crowd of 200)', beats: [
      B(0.4, 'Order parameter: r eⁱᵠ, the crowd\'s mean of eⁱᶿ; r runs 0 to 1.', 'order parameter'),
      B(4.4, `Phases 0, 0, π give r = ${V.ORDER.three}; four even spacings give ${V.ORDER.four}.`),
      B(8.4, 'Kuramoto: each feels the crowd, pulled to its mean phase with strength Kr.'),
      B(12.6, `Past Kc = 1: r ${V.CROWD.r.slice(1).join(', ')} at K 1.5, 2, 3.`),
      B(16.8, 'Synchrony is not speed: same rate, different timing. Resonance may synchronise cells.'),
    ] }),
    sc({ id: 'rivalry', dur: 21, title: 'Two lamps that tire in turn', model: 'our toy: b = 1, g = 2, τ = 20', beats: [
      B(0.4, 'Two lamps inhibit each other: alone a switch, one wins and stays.'),
      B(4.4, 'Add slow tiring a: xᵢ′ = −xᵢ + S(I − bxⱼ − gaᵢ).'),
      B(8.4, 'The winner fades until the loser leaps on: a relaxation oscillation.', 'relaxation oscillation'),
      B(12.6, `Our toy, I = 0.5, 0.7, 0.9: mean dominance ${V.RIV.means.join(', ')}.`),
      B(16.8, 'Real rivalry shortens as input grows: our toy errs. The gate comes later.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const W = 2 * Math.PI / 1.6; // the shown tempo: one swing every 1.6 s of film (the model fixes only the phase difference)
const phiAt = (run, t) => { const k = clampT(t / 0.1, 0, run.length - 1); const a = Math.floor(k); const b = Math.min(run.length - 1, a + 1); return run[a].phi + (run[b].phi - run[a].phi) * (k - a); };
const MX = [-4.05, -2.65];
const DIAL = { cx: PL.cx, cy: PL.oy + 0.15, r: 0.85 };
const dialP = (a, r = DIAL.r, h = 0.02) => [DIAL.cx + r * Math.sin(a), DIAL.cy + r * Math.cos(a), BZ + h];
const plankSet = set('pk', (l) => {
  const b = beatOf(l, T5); const onTable = b <= 1; const drift = b === 4;
  const tm = clampT((l - (b === 2 || b === 3 ? T5[2] : T5[b]) - 0.4) * 1.5, 0, 29.5);
  const phi = onTable ? 0.6 * tm : drift ? phiAt(V.PH_DRIFT, tm) : b >= 2 ? phiAt(V.PH_LOCK, tm) : 0;
  const base = W * l; const th1 = 0.32 * Math.sin(base + phi / 2); const th2 = 0.32 * Math.sin(base - phi / 2);
  const y0 = onTable ? TOP + 0.06 : plankTop(); const sway = onTable ? 0 : -0.03 * (Math.sin(base + phi / 2) + Math.sin(base - phi / 2));
  const slips = drift ? V.DRIFT_SLIPS.filter((s) => s <= tm) : [];
  return [
    floor('pk-floor'), ...plank('pk-p', sway, { onTable }),
    ...metronome('pk-m0', MX[0] + sway, PK.z, th1, { s: 0.7, y0, key: false }), ...metronome('pk-m1', MX[1] + sway, PK.z, th2, { s: 0.7, y0, tint: '#4a2e1c', key: false }),
    ...board('pk-bd', PL.cx, PL.w, PL.h),
    { id: 'pk-rim', float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: [range(65).map((k) => dialP((2 * Math.PI * k) / 64))], thick: 0.008, g: 40 },
    { id: 'pk-hand', float: FL, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: [[dialP(0, 0), dialP(phi, DIAL.r * 0.92)]], thick: 0.02, g: 20 },
    ...(b >= 3 && !drift ? [{ id: 'pk-lock', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', straight: true, paths: [[dialP(V.LOCK_RAD, DIAL.r * 0.95), dialP(V.LOCK_RAD, DIAL.r * 1.08)]], thick: 0.014, g: 10 }] : []),
    ...(slips.length ? [{ id: 'pk-slips', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: slips.map((_, i) => { const a = (i + 1) * 0.35; return [dialP(a, DIAL.r * 1.04), dialP(a, DIAL.r * 1.16)]; }), thick: 0.012, g: 20 }] : []),
    txt('pk-d0', 'φ = 0', [DIAL.cx - 0.18, DIAL.cy + DIAL.r + 0.12, BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' }),
    above('pk-r0', onTable ? 'plank on the table: K = 0' : `plank on cans: K = 1, Δω = ${drift ? 3 : 1}`, 0, { x: -5.0 }),
    above('pk-r1', drift ? `slips ${slips.length}` : `φ = ${F(((phi % (2 * Math.PI)) * 180) / Math.PI, 1)}°`, 1, { x: -5.0 }),
    ...slate('pk-pf', l, T5, [[0, 'θ₁′ = ω₁ + K sin(θ₂ − θ₁)'], [0, 'θ₂′ = ω₂ + K sin(θ₁ − θ₂)'], [1, 'φ′ = Δω − K sin φ − K sin φ'], [2, 'sin φ* = Δω/2K,  |Δω| ≤ 2K'], [2, 'slope −2K cos φ* < 0: stable'], [3, `φ* = π/6 = ${L.rad} = ${L.deg}°`], [4, `T = 2π/√(Δω² − 4K²) = ${L.drift}`], [4, `one slip simulated: ${L.slip}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('sway', 'the plank sways: that is the coupling K', [PK.cx, TOP + 0.15, PK.z + 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
  lab('slip', 'a chalk slip mark each time the arms fall a whole swing apart', [DIAL.cx, DIAL.cy - DIAL.r - 0.3, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.2, 20.6) }),
]);

const SEATS = flySeats(V.FLY_N);
const CH = { ox: -1.7, oy: TOP + 0.55, sx: 0.072, sy: 1.6 };
const firefliesSet = set('ff', (l) => {
  const b = beatOf(l, T5); const run = b >= 2 ? V.FLIES : V.FLIES_OFF; const t = clampT((l - (b >= 2 ? 8.6 : 0.4)) * (b >= 2 ? 2.4 : 1.2), 0, 29.8);
  const k = Math.min(run.phases.length - 1, Math.round(t / V.FLY_DT)); const th = run.phases[k].th;
  const lit = th.map((v) => { const c = Math.cos(v); return c > 0.85; });
  const rs = run.rs.slice(0, k + 1);
  return [
    floor('ff-floor'), ...tree('ff-tree'),
    { id: 'ff-dim', float: 'fireflies resting on the branches', kind: 'spheres', material: 'earth', tint: '#3a3226', channel: 2, points: SEATS.filter((_, j) => !lit[j]), radius: 0.025, g: 40 },
    ...(lit.some(Boolean) ? [{ id: 'ff-light', kind: 'cloud', material: 'light', body: false, g: 160, k: 0.8, points: (j) => { const ps = SEATS.filter((_, q) => lit[q]); const p = ps[j % ps.length]; const a = j * 2.39996; const rr = 0.09 * ((j * 0.618) % 1); return [p[0] + rr * Math.cos(a), p[1] + rr * Math.sin(a), p[2] + 0.02]; } }] : []),
    ...(lit.some(Boolean) ? [{ id: 'ff-lit', float: 'fireflies resting on the branches', kind: 'spheres', material: 'gold', channel: 3, points: SEATS.filter((_, j) => lit[j]), radius: 0.055, g: 40 }] : []),
    ...board('ff-bd', PL.cx, PL.w, PL.h),
    { id: 'ff-axes', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[CH.ox, CH.oy, BZ + 0.01], [CH.ox + 2.25, CH.oy, BZ + 0.01]], [[CH.ox, CH.oy, BZ + 0.01], [CH.ox, CH.oy + 1.7, BZ + 0.01]]], thick: 0.006, g: 30 },
    ...(rs.length > 1 ? [{ id: 'ff-r', float: FL, kind: 'tubes', smooth: SMOOTH_PLOT, material: 'brass', channel: 2, paths: [rs.map((s) => [CH.ox + CH.sx * s.t, CH.oy + CH.sy * s.r, BZ + 0.02])], thick: 0.012, g: 60 }] : []),
    txt('ff-ar', 'r', [CH.ox + 0.06, CH.oy + 1.62, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
    txt('ff-at', 't', [CH.ox + 2.2, CH.oy - 0.2, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
    above('ff-r0', b >= 2 ? 'coupled: K = 1.5' : 'uncoupled: K = 0', 0, { x: -5.0 }),
    above('ff-r1', `r = ${F(run.rs[k].r, 3)}`, 1, { x: -5.0 }),
    ...slate('ff-pf', l, T5, [[0, 'r eⁱᵠ = (1/N) Σ eⁱᶿʲ'], [1, `0, 0, π:  (1 + 1 − 1)/3 = ${V.ORDER.three}`], [1, `0, π/2, π, 3π/2:  ${V.ORDER.four}`], [2, 'Σ sin(θₖ − θⱼ)/N = r sin(ψ − θⱼ)'], [3, `Kc = 2γ = 1;  K = 0.5: ${V.CROWD.r[0]}`], [3, `theory √(1 − Kc/K): ${V.CROWD.theory.join(', ')}`], [4, 'same rate, r near 0 or near 1']], { h: 0.14 }),
  ];
}, (l) => [
  lab('flash', 'each flash: a firefly passing phase zero', [-3.2, TOP + 2.4, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

const LX = [-4.3, -2.3];
const rivAt = (run, t, dt) => { const k = clampT(t / dt, 0, run.length - 1); const a = Math.floor(k); const b = Math.min(run.length - 1, a + 1); const u = k - a; return run[a].x.map((v, i) => v + (run[b].x[i] - v) * u); };
const rivalrySet = set('rv', (l) => {
  const b = beatOf(l, T5); const t = b === 0 ? clampT(l * 3, 0, 59) : clampT(40 + (l - 4.4) * 4.0, 0, 299);
  const x = b === 0 ? rivAt(V.NO_ADAPT.samples, t, 0.1) : rivAt(V.RIV_RUN, t, V.RIV_DT);
  const CHR = { ox: -1.7, oy: TOP + 0.6, sx: 2.2 / 80, sy: 1.5 };
  const win0 = b === 0 ? null : V.RIV_RUN.filter((s) => s.t >= Math.max(40, t - 80) && s.t <= t);
  return [
    floor('rv-floor'), ...lampAt('rv-l0', LX[0], 0.35, x[0]), ...lampAt('rv-l1', LX[1], 0.35, x[1]),
    ...(b >= 1 ? [...gauge('rv-g0', LX[0] + 0.55, 0.35, x[2], [], { H: 1.2 }), ...gauge('rv-g1', LX[1] + 0.55, 0.35, x[3], [], { H: 1.2 })] : []),
    ...board('rv-bd', PL.cx, PL.w, PL.h),
    ...(win0 && win0.length > 1 ? [0, 1].map((i) => ({ id: `rv-trace${i}`, float: FL, kind: 'tubes', material: i ? 'chalk' : 'brass', channel: i ? 1 : 2, paths: [win0.map((s) => [CHR.ox + CHR.sx * (s.t - win0[0].t), CHR.oy + CHR.sy * s.x[i] + (i ? 0.02 : 0), BZ + 0.02])], thick: 0.01, g: 60 })) : []),
    above('rv-r0', b === 0 ? 'no adaptation: g = 0' : `I = 0.7,  t = ${F(t, 0)}`, 0, { x: -5.0 }),
    above('rv-r1', `lamps ${F(x[0], 2)} and ${F(x[1], 2)}`, 1, { x: -5.0 }),
    ...slate('rv-pf', l, T5, [[0, 'x₁′ = −x₁ + S(I − b x₂)'], [1, 'xᵢ′ = −xᵢ + S(I − bxⱼ − gaᵢ)'], [1, 'aᵢ′ = (xᵢ − aᵢ)/τ,  τ = 20'], [2, 'fast switch, slow drift: relaxation'], [2, 'release needs g > b'], [3, `I 0.5, 0.7, 0.9: ${V.RIV.means.join(', ')}`], [4, 'longer with I: opposite to rivalry']], { h: 0.14 }),
  ];
}, (l) => [
  lab('tire', 'the gauge beside each lamp is its slow tiredness a', [LX[0] + 0.55, TOP + 1.55, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: two phase oscillators and their phase difference, locking and drift, the order parameter and Kuramoto\'s threshold, and a relaxation oscillation from cross-inhibition and slow adaptation, worked from our own synthesis; S. Boda, Z. Néda, B. Tyukodi and A. Tunyagi, The rhythm of coupled metronomes (arXiv 1210.3175, open): metronomes on a moving platform, a kick at the middle of each swing, synchronisation that needs damping and driving, r below 1 only through the spread of tempi; on Wikipedia (CC BY-SA 4.0), Kuramoto model and Binocular rivalry',
  href: 'https://arxiv.org/abs/1210.3175',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every angle, period and order parameter is computed by the foundations cores rhythm.js and ode.js and the station\'s rf11-film.js; Δω, K, the Lorentzian spread and the rivalry toy (b = 1, g = 2, τ = 20, a steep logistic) are ours, labelled on screen. The plank couples through mechanics, not exactly through the sine law.',
});
export const CAST = Object.freeze([
  part('phase locking', 'plank', 'wood', 'plank',
    'two metronomes on a plank on two tin cans whose arms keep the computed phase difference of φ′ = Δω − 2K sin φ: settling at 30.0 degrees, or slipping every 2.810', 'a wooden plank, two tin cans, two small metronomes, a chalk phase dial on the board',
    'rf11d2.plank', 'With Δω beyond 2K the arms never lock and a chalk slip mark appears on the dial at each computed slip, every 2.81 time units.'),
  part('a synchronising crowd', 'firefly', 'light', 'fireflies',
    'thirty fireflies on one tree, each flashing as its computed Kuramoto phase passes zero; uncoupled they flash at random, coupled at K = 1.5 they gather into one flash as r rises', 'a turned wooden trunk, five branches, gold and brass beads for flashing and resting fireflies',
    'rf11d2.fireflies', 'Real fireflies reset their phase at each neighbour\'s flash, a pulse rather than the smooth sine pull of the model; the film keeps the sine law and says it is a model.'),
  part('a relaxation oscillation', 'lamp', 'glass', 'rivalry',
    'two lamps glowing with the computed activities of our rivalry toy, a glass gauge beside each holding its slow adaptation, the lit lamp handing over as its gauge fills', 'two lamps on wooden feet, two glass gauge tubes with mercury, the board with two traces',
    'rf11d2.fireflies', 'Our toy\'s dominance lengthens as the input grows, the opposite of real rivalry: the film says so, and leaves the true gate to a later station.'),
  part('the phase difference', 'dial', 'brass', 'plank',
    'a brass hand on a chalk dial pointing at the computed phase difference φ of the two arms, a gold mark at the locked angle', 'the chalk dial and brass hand on the board',
    'rf11d2.plank', 'A dial hand turns smoothly, while φ is a difference between two swinging arms that the eye can only see as a lag between ticks.'),
]);

export const SETS = Object.freeze(gl({ plank: plankSet, fireflies: firefliesSet, rivalry: rivalrySet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
