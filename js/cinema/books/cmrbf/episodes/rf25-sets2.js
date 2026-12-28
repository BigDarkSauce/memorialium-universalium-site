/**
 * Film rf25 (book cmrbf): its last six scenes as sets for the shared dive kit (harmonics, comb, shift, hear, space, coda) and the
 * station's hold. Every bell hangs at log₂ of its frequency on the beam; the comb's teeth stand at the multiples of the pitch the
 * scene names, and a tooth lights only when a ringing bell lies within the sieve's tolerance of it; the pitch the comb settles on
 * is audio.sieve's. The hold lets the viewer silence bells and reads the sieve on the bells still ringing.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, slate, BB, fx, bellLip, beamFrame, bellAtF, comb, metronome, trumpet, teethOf, hash, bell } from './rf25-kit.js';
import { struck } from './rf02-kit.js';
import { T4, T5, T6, pose, VIEW } from './rf25-play.js';
import { beatOf, say, onSlate } from './rf25-sets.js';
import { PLAY } from './rf25-play.js';
const sl = (sid, l) => onSlate(PLAY, sid, l);
import * as V from './rf25-values.js';

const A = V.A; const fmt = V.fmt;
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const RY = BB.beam + 0.42;
/** Bells for components fs, ringing, tagged in Hz; lit: those a comb at p catches. */
export function bells(id, fs, l, o = {}) {
  return fs.flatMap((f, k) => bellAtF(`${id}-b${k}`, f, { ring: o.silent?.[k] ? 0 : 0.6 + 0.3 * Math.sin(3 * l + k), lit: o.p ? Math.abs(Math.log2(f / (Math.max(1, Math.round(f / o.p)) * o.p))) < 0.03 : false, silent: o.silent?.[k], tag: o.tags === false ? null : String(f), ...(o.tint ? { tint: o.tint[k] } : {}) }));
}

// ================================================ harmonics: on a log beam ============================================================
/** The template's pitch in the harmonics scene: at 220 Hz, then sliding to 300 Hz on the last caption. */
export const templateP = (l) => { const b = beatOf(l, T5); return b < 4 ? 220 : 220 * (300 / 220) ** ease((l - T5[4] - 0.6) / 1.8); };
const harmonicsSet = set('hm', (l) => {
  const b = beatOf(l, T5); const p = templateP(l);
  return [
    floor('hm-floor'), ...beamFrame('hm-bm'), ...bells('hm', V.HARM.f, l, { p: b >= 2 ? p : null, tags: sl('harmonics', l) ? false : undefined }),
    ...(b >= 2 ? comb('hm-cb', p, V.HARM.f) : []),
    ...(b >= 2 ? V.HARM.log2.map((s, k) => say(`hm-l${k}`, s, [fx(V.HARM.f[k]), bellLip - 0.42, 0.3], { h: 0.15, ink: 'chalk' })) : []),
    ...(sl('harmonics', l) ? [] : [say('hm-r0', b >= 4 ? `the same teeth slid to ${fmt(p, 0)} Hz` : b >= 3 ? `gaps ${V.HARM.gaps.join(', ')} octave` : b >= 2 ? 'log₂ n: octaves above 220' : '220, 440, 660 Hz: equal steps in hertz', [-1.55, RY, 0.05], { h: 0.17 })]),
    ...slate('hm-pf', l, T5, [[1, 'x(t + T) = x(t)'], [1, 'cos 2πf(t + T) = cos 2πf t'], [1, '⇔  f T is a whole number']]),
  ];
});

// ================================================ comb: the missing fundamental ========================================================
/** The candidate pitch the comb stands at in the comb scene (Hz). */
export function combP(l) {
  const b = beatOf(l, T6);
  if (b === 0) return null;
  if (b === 1) return 130 * (200 / 130) ** ease((l - T6[1] - 0.6) / 2.4);
  if (b === 3) { const k = Math.min(2, Math.floor((l - T6[3]) / 1.13)); return [100, 200, 400][k]; }
  return 200;
}
const combSet = set('cb', (l) => {
  const b = beatOf(l, T6); const p = combP(l); const sc = p ? V.F.sieveScoreAt(V.MISS, p) : 0;
  return [
    floor('cb-floor'), ...beamFrame('cb-bm'), ...bells('cb', V.MISS, l, { p, tags: sl('comb', l) ? false : undefined }),
    ...(p ? comb('cb-cb', p, V.MISS) : []),
    ...(sl('comb', l) ? [] : [say('cb-r0', p ? `p = ${fmt(p, 1)} Hz: score ${fmt(sc, 3)}` : 'heard: a pitch of 200 Hz', [-1.55, RY, 0.05], { h: 0.17 })]),
    ...(p && b >= 1 && !sl('comb', l) ? [say('cb-t1', p > 150 && p < 250 ? 'no bell here' : `${fmt(p, 0)} Hz`, [Math.max(-3.7, fx(p) + 0.2), BB.spine + BB.tooth + 0.2, 0.3], { h: 0.15, ink: 'chalk' })] : []),
    ...slate('cb-pf', l, T6, [[2, 'score(p) = Σ e^(−d²/2τ²) / √n'], [2, 'd = log₂(f/(n p)), τ = 0.03'], [4, `400 … 1000: ${V.SIEVE.miss} Hz`], [4, `220, 440, 660: ${V.SIEVE.full} Hz`], [5, `f₀ 100 … 290, 2–5 f₀: ${V.SWEEP.ok}/20`]]),
  ];
});

// ================================================ shift: the metronome crossed out ======================================================
const SP = Number(V.SHIFT.sieve);
const shiftSet = set('sf', (l) => {
  const b = beatOf(l, T5); const mx = -2.7; const mz = 0.75; const top = TOP + 0.62;
  return [
    floor('sf-floor'), ...beamFrame('sf-bm'), ...bells('sf', V.SHIFT.comps, l, { p: b >= 2 ? SP : null }),
    ...(b >= 2 ? comb('sf-cb', SP, V.SHIFT.comps) : []),
    { id: 'sf-stool-top', kind: 'slab', material: 'wood', channel: 1, tint: '#6a4a2c', pos: [mx, top - 0.03 - 0.05, mz], size: [0.7, 0.06, 0.5], g: 20 },
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ id: `sf-stool-leg${sx}${sz}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [mx + 0.28 * sx, TOP, mz + 0.18 * sz], b: [mx + 0.28 * sx, top - 0.13, mz + 0.18 * sz], thick: 0.04, g: 8 }))),
    ...metronome('sf-mt', mx, mz, l, { floorY: top }),
    say('sf-mtag', 'envelope 200/s', [mx - 0.1, top + 0.95, mz], { h: 0.17, ink: 'chalk' }),
    ...(b >= 3 ? struck('sf-x', [mx, top + 0.42, mz + 0.2], 0.34) : []),
    ...(sl('shift', l) ? [] : [say('sf-r0', b >= 2 ? `pitch ${V.SHIFT.sieve} Hz, not 200` : b === 1 ? `1030/200 = ${V.SHIFT.ratio} → n = 5; 1030/5 = ${V.SHIFT.deBoer}` : 'still 200 Hz apart', [-1.55, RY, 0.05], { h: 0.17 })]),
  ];
});

// ================================================ hear: the hold =======================================================================
export const HOLD_F = Object.freeze([200, 400, 600, 800, 1000, 1200]);
export const START = Object.freeze({ h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1 });
export const DIALS = Object.freeze(HOLD_F.map((f, k) => Object.freeze({ id: `h${k + 1}`, label: `bell ${k + 1}, ${f} Hz: 1 rings, 0 silent`, min: 0, max: 1, step: 1 })));
export const ringing = (state) => HOLD_F.filter((_, k) => Math.round(state[`h${k + 1}`] ?? 1) >= 1);
/** What the comb hears: the sieve over the bells still ringing (null with fewer than one). */
export const holdPitch = (state) => { const on = ringing(state); return on.length ? A.sieve(on).pitch : null; };
export function judge(state) {
  const on = ringing(state); const p = holdPitch(state);
  if (on.includes(200)) return { won: false, say: 'The 200 Hz bell still rings: silence it.' };
  if (on.length > 4) return { won: false, say: 'Silence one more bell besides 200 Hz.' };
  if (on.length < 2) return { won: false, say: 'Leave at least two bells ringing.' };
  if (Math.abs(p / 200 - 1) >= 0.005) return { won: false, say: `The comb says ${fmt(p, 1)} Hz: these bells fit another pitch. Ring another.` };
  return { won: true, say: `No bell at 200 Hz, yet the comb says ${fmt(p, 2)} Hz.` };
}
export const readout = (state) => { const p = holdPitch(state); return `ringing: ${ringing(state).join(', ') || 'none'} Hz;  comb: ${p ? `${fmt(p, 2)} Hz` : '—'}`; };
export function holdLayout(state, l = 0) {
  const silent = HOLD_F.map((_, k) => Math.round(state[`h${k + 1}`] ?? 1) < 1); const p = holdPitch(state); const on = ringing(state);
  return [
    floor('hr-floor'), ...beamFrame('hr-bm'), ...bells('hr', HOLD_F, l, { silent, p }),
    ...(p ? comb('hr-cb', p, on) : []),
    say('hr-r0', p ? `comb: ${fmt(p, 2)} Hz` : 'all silent', [-1.55, RY, 0.05], { h: 0.18 }),
  ];
}
const hearSet = set('hr', (l) => holdLayout(START, l), (l) => [lab('felt', 'a felt silences a bell', [-1.55, BB.spine - 0.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 14.0, 14.4) })]);
export const HOLD = Object.freeze({
  id: 'hear', start: START, dials: DIALS, title: 'Hear what is not there',
  goal: 'Silence the 200 Hz bell and at least one more; the comb must still say 200 Hz within 0.5%.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, time ?? 0),
  camera: Object.freeze({ ...pose(VIEW.bells.o.look, 6.8), phone: Object.freeze({ look: [-1.55, -0.5, 0], span: 5.9 }) }),
});

// ================================================ space: two ears =====================================================================
const SRC = [-2.75, TOP + 1.25, 0];
const spaceSet = set('ss', (l) => {
  const b = beatOf(l, T6); const lx = -4.1; const rx = 0.75; const y = TOP + 0.9;
  const wave = (id, c) => ({ id, kind: 'tubes', material: 'chalk', channel: 2, float: 'wavefronts drawn in chalk in the air', smooth: 'a wavefront is a circle', paths: [0, 1 / 3, 2 / 3].map((q) => { const r = 0.35 + (Math.floor(((l * 0.3 + q) % 1) * 16) / 16) * 3.2; /* in sixteen steps, so the rings are rebuilt a few times a second, not every frame */ const a0 = Math.asin(Math.max(-1, Math.min(1, (TOP + 0.05 - c[1]) / r))); return Array.from({ length: 49 }, (_, i) => { const a = a0 + ((Math.PI - 2 * a0) * i) / 48; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2] - 0.35]; }); }), thick: 0.01, g: 150 });
  return [
    floor('ss-floor'),
    ...bell('ss-src', { top: [SRC[0], SRC[1] + 0.3, 0], height: 0.45, floorY: TOP }).pieces,
    wave('ss-wv', SRC),
    ...trumpet('ss-l', lx, y, 0, 1), ...trumpet('ss-r', rx, y, 0, -1),
    say('ss-lt', `left ear: first`, [lx + 0.5, y + 0.85, 0.1], { h: 0.16, ink: 'chalk' }),
    say('ss-rt', `right ear: later`, [rx - 0.6, y + 0.85, 0.1], { h: 0.16, ink: 'chalk' }),
    say('ss-r0', ['a sound from the left: the left ear hears it first', 'low: timing wins; high: the head\'s shadow', 'dive one: a rope bridge of delays', 'two sources: two streams', 'a vowel: peaks in the spectrum', 'two dives: where, and whom'][b], [-1.65, TOP + 2.25, -0.2], { h: 0.16 }),
  ];
});

// ================================================ coda ================================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...beamFrame('cd-bm'), ...bells('cd', V.MISS, l, { p: 200 }), ...comb('cd-cb', 200, V.MISS), say('cd-r0', 'no bell at 200, and yet 200', [-1.55, RY, 0.05], { h: 0.17 })]);

export const SETS2 = { harmonics: harmonicsSet, comb: combSet, shift: shiftSet, hear: hearSet, space: spaceSet, coda: codaSet };
void T4; void range; void teethOf; void txt;
