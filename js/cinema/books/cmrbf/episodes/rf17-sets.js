/**
 * Film rf17 (book cmrbf): its first seven scenes as sets for the shared dive kit (strings, forks, fret, harp, pipes, ears,
 * orthogonal). The string's shape, the forks' tines, the pipes' sums and the board's traces are the computed functions; the
 * harmonic bars are the computed amplitudes of the drawn wave. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, monochord, frets, fork, harp, HP, pipe, pipeX, chest, MC } from './rf17-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf17-play.js';
import { above, beatOf, go } from './rf14-sets.js';
import * as V from './rf17-values.js';

const F = V.F;
/** Words above the objects (rows 0 and 1). */
export const say = (id, s, k, o = {}) => above(id, s, k, { x: -5.3, y: TOP + 2.15, z: -0.25, ...o });
const HIGH = { y: TOP + 2.75 };
const W = 2.2; // the string swings at a slow, visible rate (a picture of the motion, not its 440 Hz)
const swingAt = (l) => Math.sin(2 * Math.PI * W * 0.25 * l);
const trace = (id, f, o = {}) => curve(id, range(181).map((i) => [i / 180, 0.9 + 0.6 * f(i / 180)]), { material: o.material ?? 'thread', tint: o.tint ?? '#e0b04a', thick: o.thick ?? 0.012, g: o.g ?? 120 });
const zero = (id) => curve(id, [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 });

// ================================================ strings: one sinusoid ================================================================
const stringsSet = set('sg', (l) => {
  const b = beatOf(l, T5); const amp = b === 1 ? 0.55 + 0.45 * Math.sin(1.3 * (l - T5[1])) ** 2 : 1;
  return [
    floor('sg-floor'), ...monochord('sg-mc', (u) => amp * Math.sin(Math.PI * u) * swingAt(l)),
    ...plotBoard('sg'), baseLine('sg-base'), zero('sg-zero'),
    trace('sg-sin', (x) => Math.sin(2 * Math.PI * 2 * x)),
    ...(b === 3 ? [trace('sg-late', (x) => Math.sin(2 * Math.PI * 2 * x - 1.2), { material: 'chalk', tint: undefined, thick: 0.009 })] : []),
    ...(b >= 4 ? [curve('sg-sq', range(5).flatMap((k) => [[k / 4, 0.9 + 0.6 * (k % 2 ? -1 : 1)], [Math.min(1, (k + 1) / 4), 0.9 + 0.6 * (k % 2 ? -1 : 1)]]), { straight: true, thick: 0.008 })] : []),
    say('sg-r0', b >= 2 ? `440 Hz: one cycle ${V.STRING.periodMs} ms` : 'a string swings as a sinusoid', 0),
    say('sg-r1', b >= 4 ? 'chalk: a square wave, not one' : b === 3 ? 'chalk: the same wave, later' : 'gold: two cycles on the board', 1),
    ...slate('sg-pf', l, T5, [[0, 'y = A sin(2π f t + φ)'], [1, 'A: amplitude, the swing'], [2, 'f = 440 Hz, period T = 1/f'], [2, `T = 1/440 s = ${V.STRING.periodMs} ms`], [3, 'φ: phase, a shift in time'], [4, 'square: not of this form']], { h: 0.15 }),
  ];
}, (l) => [
  lab('string', 'a string of thread between brass bridges', [-3.9, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ forks: beats ==========================================================================
const beatSum = (x) => 0.5 * (Math.sin(2 * Math.PI * 40 * x) + Math.sin(2 * Math.PI * 44 * x));
const forksSet = set('fk', (l) => {
  const b = beatOf(l, T5); const env = Math.abs(Math.cos(2 * Math.PI * 0.5 * l)); const s = 0.045 * env * Math.sin(9 * l);
  return [
    floor('fk-floor'), ...fork('fk-a', -4.7, 0.25, s), ...fork('fk-b', -3.1, 0.25, 0.045 * env * Math.sin(9 * l + 0.4)),
    ...plotBoard('fk'), baseLine('fk-base'), zero('fk-zero'),
    trace('fk-sum', beatSum, { thick: 0.008, g: 360 }),
    ...(b >= 2 ? [trace('fk-envT', (x) => Math.abs(Math.cos(2 * Math.PI * 2 * x)), { material: 'chalk', tint: undefined, thick: 0.006 }), trace('fk-envB', (x) => -Math.abs(Math.cos(2 * Math.PI * 2 * x)), { material: 'chalk', tint: undefined, thick: 0.006 })] : []),
    say('fk-r0', b >= 3 ? `${V.FORKS.beat} swells in one second` : b >= 2 ? `a ${V.FORKS.mean} Hz tone, a ${V.FORKS.env} Hz envelope` : 'two forks struck together', 0),
    say('fk-r1', 'board: 40 and 44 drawn for 440, 444', 1),
    ...slate('fk-pf', l, T5, [[0, 'y = sin a + sin b'], [1, 'a = p + q,  b = p − q'], [1, 'sin a + sin b = 2 sin p cos q'], [2, 'p = (a + b)/2:  442 Hz'], [2, 'q = (a − b)/2:  2 Hz'], [3, `|cos q| peaks twice: ${V.FORKS.beat} a second`], [4, 'beat rate = |f₁ − f₂|']], { h: 0.15 }),
  ];
}, (l) => [
  lab('forks', 'brass forks of 440 and 444 Hz on wooden boxes', [-3.9, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

// ================================================ fret: linear against clipped ===========================================================
const fretSet = set('ft', (l) => {
  const b = beatOf(l, T5); const clipped = b >= 3; const c = V.CLIP_C;
  const shape = (u) => { const y = Math.sin(Math.PI * u) * swingAt(l); return clipped ? Math.max(-c, Math.min(c, y)) : V.GAIN * y; };
  const amps = clipped ? V.FRET.clipV : V.FRET.linV;
  return [
    floor('ft-floor'), ...monochord('ft-mc', shape), ...(clipped ? frets('ft-fr', c) : []),
    ...plotBoard('ft'), baseLine('ft-base'),
    ...(b === 1 ? [zero('ft-zero'), trace('ft-in', (x) => Math.sin(2 * Math.PI * 2 * x), { material: 'chalk', tint: undefined, thick: 0.007 }), trace('ft-out', (x) => V.GAIN * Math.sin(2 * Math.PI * 2 * x - 0.5))] : []),
    ...(b === 2 || b >= 3 ? [bars('ft-amp', amps.slice(0, 5).map((a) => 2.2 * a), { thick: 0.1, g: 100, material: clipped ? 'brass' : 'thread', tint: clipped ? undefined : '#e0b04a' })] : []),
    ...(b >= 4 ? [zero('ft-zero2'), trace('ft-clip', (x) => Math.max(-c, Math.min(c, Math.sin(2 * Math.PI * 2 * x))) / c * 0.7, { material: 'chalk', tint: undefined, thick: 0.007 })] : []),
    say('ft-r0', clipped ? `1 to 5: ${V.FRET.clip[0]}, 0, ${V.FRET.clip[2]}, 0, ${V.FRET.clip[4]}` : `gain ${V.GAIN}: harmonic 1 is ${V.FRET.lin[0]}`, 0),
    say('ft-r1', clipped ? 'frets clip the swing at half' : 'bars: harmonics 1 to 5', 1),
    ...slate('ft-pf', l, T5, [[0, 'L(a x + b y) = a L(x) + b L(y)'], [0, 'shift in, the same shift out'], [1, 'L(sin ωt) = G sin(ωt + θ)'], [2, `G = ${V.GAIN}:  only ω, amplitude ${V.FRET.lin[0]}`], [3, 'clip at ±0.5: not linear'], [3, `3ω: ${V.FRET.clip[2]},  5ω: ${V.FRET.clip[4]}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('frets', 'two iron frets squeeze the string', [-3.9, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
  lab('bars', 'brass bars: harmonics 1, 2, 3, 4, 5', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

// ================================================ harp: the harmonic series ===============================================================
const harpSet = set('hp', (l) => {
  const b = beatOf(l, T5);
  const shapes = [0, 1, 2].map((i) => (u) => 0.07 * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * W * 0.25 * (i + 1) * l));
  return [
    floor('hp-floor'), ...harp('hp-h', shapes),
    ...plotBoard('hp'), baseLine('hp-base'),
    curve('hp-ticks', range(3).map((k) => [[k / 2, 0], [k / 2, 0.06]]), { straight: true, thick: 0.005 }),
    ...(b >= 1 ? [curve('hp-lines', V.HARP.log2V.map((v) => [[0.05 + 0.6 * v / 1.6, 0], [0.05 + 0.6 * v / 1.6, 1.4]]), { straight: true, material: 'brass', thick: 0.02 })] : []),
    say('hp-r0', b >= 2 ? `log₂: ${V.HARP.log2.join(', ')}` : 'strings 1, ½ and ⅓ as long', 0),
    say('hp-r1', b >= 1 ? '220, 440 and 660 Hz' : 'each holds whole half waves', 1),
    ...slate('hp-pf', l, T5, [[0, 'fixed ends: L = n λ/2'], [1, 'f = v/λ = n v/(2L)'], [1, 'f, 2f, 3f …'], [2, 'log₂(2f/f) = 1'], [2, `log₂(3f/f) = ${V.HARP.log2[2]}`], [4, 'stripes per degree: cycles']], { h: 0.15 }),
  ];
}, (l) => [
  lab('harp', 'thread strings on a wooden harp', [-4.3, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('lines', 'brass lines: f, 2f, 3f on a log scale', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 13.6, 13.9) }),
]);

// ================================================ pipes: the square wave's coefficients ======================================================
const sqX = (x) => 2 * Math.PI * 1.5 * x; // 1.5 cycles across the board
const sqTarget = (id) => curve(id, [[0, 1], [1 / 3, 1], [1 / 3, -1], [2 / 3, -1], [2 / 3, 1], [1, 1]].map(([x, y]) => [x, 0.9 + 0.55 * y]), { straight: true, thick: 0.006 });
const partial = (id, N, o = {}) => trace(id, (x) => (0.55 / 0.6) * F.partialSquare(sqX(x) + Math.PI, N) * (-1), o);
const organ = (id, ks, sounding) => [chest(`${id}-chest`), ...ks.flatMap((k, i) => pipe(`${id}-p${k}`, pipeX(i, ks.length), k, sounding[i] ?? 0))];
const pipesSet = set('pp', (l) => {
  const b = beatOf(l, T6); const n = b >= 5 ? Math.min(4, 1 + Math.floor((l - T6[5]) / 0.8)) : b >= 3 ? 4 : 0;
  const snd = [1, 3, 5, 7].map((_, i) => (i < n ? 0.5 + 0.5 * Math.abs(Math.sin(5 * l + i)) : 0));
  return [
    floor('pp-floor'), ...organ('pp-o', [1, 3, 5, 7], snd),
    ...plotBoard('pp'), baseLine('pp-base'), sqTarget('pp-sq'),
    ...(b === 3 || b === 4 ? [bars('pp-b', V.PIPES.bV.map((v, i) => (b === 4 && i > 0 ? 0.6 : 1) * 1.3 * v), { thick: 0.12, g: 100 })] : []),
    ...(b >= 5 || b <= 2 ? [partial('pp-sum', b <= 2 ? 7 : 2 * n - 1)] : []),
    say('pp-r0', b >= 3 ? `bₖ: ${V.PIPES.b.join(', ')}` : 'pipes for harmonics 1, 3, 5, 7', 0, HIGH),
    say('pp-r1', b >= 5 ? `gold: the sum of ${n} pipe${n > 1 ? 's' : ''}` : b === 4 ? `pipe 1: ${V.PIPES.share} of the power` : 'chalk: the square wave', 1, HIGH),
    ...slate('pp-pf', l, T6, [[0, 'f(t) = Σ bₖ sin kt'], [1, 'bₖ = (1/π) ∫ f(t) sin kt dt'], [2, '= (2/π) ∫ sin kt dt over (0, π)'], [2, '= 2(1 − cos kπ)/(πk)'], [2, 'odd k: 4/(πk);  even k: 0'], [3, `${V.PIPES.b[0]}, ${V.PIPES.b[1]}, ${V.PIPES.b[2]}, ${V.PIPES.b[3]}`], [4, `power b₁²/2 = ${V.PIPES.share}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pipes', 'open brass pipes, 1, ⅓, ⅕, ⅐ as long', [-3.9, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('bars', 'brass bars: b₁, b₃, b₅, b₇', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 17.0, 17.3) }),
]);

// ================================================ ears: Gibbs ===================================================================================
const earN = (l) => { const b = beatOf(l, T6); if (b === 1) return V.EARS_N[Math.min(2, Math.floor((l - T6[1]) / 1.1))]; if (b === 2) return l < T6[2] + 1.6 ? 49 : 199; return b === 0 ? 9 : 199; };
const zoom = (N) => curve('er-sum', range(241).map((i) => { const x = i / 240; const t = 0.62 * x; return [x, 0.15 + 1.25 * F.partialSquare(t, N)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.01, g: 160 });
const earsSet = set('er', (l) => {
  const b = beatOf(l, T6); const N = earN(l); const k = V.EARS_N.indexOf(N); const ks = range(Math.min(25, (N + 1) / 2)).map((i) => 2 * i + 1);
  return [
    floor('er-floor'), chest('er-chest'), ...ks.flatMap((q, i) => pipe(`er-p${i}`, pipeX(i, ks.length), q, 0)),
    ...plotBoard('er'), baseLine('er-base'),
    curve('er-one', [[0, 0.15 + 1.25], [1, 0.15 + 1.25]], { straight: true, thick: 0.005 }),
    curve('er-peak', [[0, 0.15 + 1.25 * V.EARS.peaksV[4]], [1, 0.15 + 1.25 * V.EARS.peaksV[4]]], { straight: true, material: 'brass', thick: 0.005 }),
    ...(b === 4 ? [bars('er-left', V.EARS_N.map((n) => 6 * Number(V.EARS.left[V.EARS_N.indexOf(n)])), { thick: 0.12, g: 100 })] : [zoom(N)]),
    say('er-r0', b === 4 ? `energy left: ${V.EARS.left[0]} … ${V.EARS.left[4]}` : `harmonics to ${N}: peak ${V.EARS.peaks[k]}`, 0, HIGH),
    say('er-r1', b === 4 ? 'bars: N = 1, 3, 9, 49, 199' : `${ks.length < (N + 1) / 2 ? `25 of ${(N + 1) / 2} pipes shown` : `${ks.length} pipe${ks.length > 1 ? 's' : ''}`}`, 1, HIGH),
    ...slate('er-pf', l, T6, [[1, `N = 1, 3, 9:  ${V.EARS.peaks.slice(0, 3).join(', ')}`], [2, `N = 49, 199:  ${V.EARS.peaks[3]}, ${V.EARS.peaks[4]}`], [3, `overshoot ${V.EARS.over} of a jump of 2`], [3, `${V.EARS.over}/2 = ${V.EARS.pct} percent`], [4, 'error² = 1 − Σ bₖ²/2 → 0'], [5, `S(0) = ${V.EARS.mid}: the midpoint`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('jump', 'board: the sum just after the jump; brass line: 1.1790', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 13.6, 13.9) }),
]);

// ================================================ orthogonal: inner products ======================================================================
const orthoSet = set('og', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('og-floor'), chest('og-chest'), ...pipe('og-p2', pipeX(0, 2), 2, b === 1 || b === 2 ? 0.7 : 0), ...pipe('og-p3', pipeX(1, 2), 3, b === 1 ? 0.7 : 0),
    ...plotBoard('og'), baseLine('og-base'), zero('og-zero'),
    ...(b >= 1 && b <= 3 ? [trace('og-prod', (x) => (b === 2 ? Math.sin(2 * 6.283 * x) ** 2 : Math.sin(2 * 6.283 * x) * Math.sin(3 * 6.283 * x)))] : []),
    ...(b === 0 ? [trace('og-a', (x) => Math.sin(2 * 6.283 * x), { material: 'brass', tint: undefined, thick: 0.008 }), trace('og-b', (x) => Math.sin(3 * 6.283 * x), { material: 'chalk', tint: undefined, thick: 0.008 })] : []),
    ...(b >= 4 ? [bars('og-proj', [V.PIPES.bV[0], 0, Number(V.ORTHO.b3), 0, V.PIPES.bV[2]].map((v) => 1.2 * v), { thick: 0.1, g: 100 })] : []),
    say('og-r0', b === 2 ? `sin 2t · sin 2t = ${V.ORTHO.s22}` : b >= 1 ? `sin 2t · sin 3t = ${V.ORTHO.s23}` : 'pipes for harmonics 2 and 3', 0, HIGH),
    say('og-r1', b >= 4 ? `⟨f, sin 3t⟩/π = ${V.ORTHO.b3}` : 'gold: the product; its area', 1, HIGH),
    ...slate('og-pf', l, T5, [[0, '⟨f, g⟩ = ∫ f(t) g(t) dt,  0 to 2π'], [1, `⟨sin 2t, sin 3t⟩ = ${V.ORTHO.s23}`], [2, `⟨sin 2t, sin 2t⟩ = ${V.ORTHO.s22} = π`], [3, 'bₖ = ⟨f, sin kt⟩/⟨sin kt, sin kt⟩'], [3, 'as projecting onto an axis'], [4, `⟨f, sin 3t⟩/π = ${V.ORTHO.b3}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('area', 'gold: the product; above and below cancel', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('bars', 'bars: projections onto sin t … sin 5t', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

export const SETS1 = { strings: stringsSet, forks: forksSet, fret: fretSet, harp: harpSet, pipes: pipesSet, ears: earsSet, orthogonal: orthoSet };
export { organ, trace, zero, swingAt };
void clamp01; void go; void HP; void MC;
