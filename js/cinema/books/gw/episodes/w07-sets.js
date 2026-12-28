/** Film w07 (book gw): its scenes and its hold, drawn with ./w07-kit.js from the runs of ./w07-values.js. One unit of the run lasts one second of film. */
import { lab, win, ease, clamp01, floor, txt, lerp, set, TOP, W, RED, BLACK, FALLEN, stand, ring, runner, ray, onScreen, key, plates, puppet, poseOf, round } from './w07-kit.js';
import { T4, T5, VIEW, pose } from './w07-play.js';
import * as V from './w07-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const go = (l, a, b) => clamp01((l - a) / (b - a)); const soft = (l, a, b) => ease(go(l, a, b));
const ground = (id) => floor(`${id}-floor`, { size: [13, 0.06, 5.4] });
const say = (id, text, ink = 'gold', h = 0.3) => ({ ...txt(`${id}-say`, text, [0, TOP + 0.25, 0.8], { h, ink }), g: Math.max(90, 11 * text.length) });
const L = V.LENGTH; const KEYPOSES = Object.freeze([0, 1, 2, 3].map((i) => Object.freeze([0, 1, 2, 3].map((j) => (i === j ? 1 : 0)))));
/** Playback runs in a loop: the dance, then a breath. */
export const LOOP = 9; const loop = (l) => ((l % LOOP) + LOOP) % LOOP;

/** A wheel at a moment t of its playback: plates lit as the run lights them, the light, the pose on the screen, the lamp. red: the dance behind, at the best delay. */
export function playing(id, w, t, { red = false, stills = w.stills, slow = 1, from, to, rays = true, shown = 1, loudness = false, danceOf } = {}) {
  const o = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) }; const q = w.at(t); const { p, s } = plates(w.K); const glow = q.loud; const lit = q.own.map((v) => v * clamp01(glow * 1.6)); const dt = t / slow - w.delay; const dance = danceOf ?? V.danceAt;
  return [...ring(id, stills, { lit, shown, ...o }), ...(rays ? p.flatMap((at, k) => ray(id, k, at, s, lit[k], o)) : []),
    ...(red && dt >= 0 && dt <= L ? onScreen(id, dance(dt), RED, o) : []), ...(q.Y ? onScreen(id, q.Y, BLACK, { alpha: loudness ? clamp01(q.loud * 1.1) : glow > 0.05 ? 1 : 0, ...o }) : []),
    ...runner(id, clamp01(t / (L * slow)), 1, o)];
}

// ---- dance: four key poses, lit by their parts -------------------------------------------------------------------------------------------
const danceSet = set('da', (l) => { const Y = V.danceAt(l % 6); return [ground('da'), ...stand('da'), ...ring('da', KEYPOSES, { shift: 0.5, lit: l < T4[1] ? [] : Y.map((v) => v * soft(l, T4[1], T4[1] + 0.8)), dim: '#7d6f54' }), ...onScreen('da', Y, RED),
  say('da', ['a dance', 'four key poses', 'bright: a large part', 'always changing'][beatOf(l, T4)])]; });

// ---- still: one plate of eight -------------------------------------------------------------------------------------------------------------
const ONLY = 4;
const stillSet = set('st', (l) => { const w = V.wheel({ K: 8 }); const { p, s } = plates(8); const lit = win(l, T4[1] - 0.3, T4[1] + 0.3, T4[1] + 2.4, T4[1] + 2.9) + win(l, T4[2] - 0.2, T4[2] + 0.3, 40, 41);
  return [ground('st'), ...stand('st', 0.35 + 0.65 * lit), ...ring('st', w.stills, { only: [ONLY], lit: { [ONLY]: lit } }), ...ray('st', ONLY, p[ONLY], s, lit), ...onScreen('st', w.stills[ONLY], BLACK, { alpha: lit }),
    ...(l > T4[3] - 0.3 ? onScreen('st', V.danceAt(l - T4[3] + 5), RED, { alpha: soft(l, T4[3] - 0.3, T4[3] + 0.3) }) : []), say('st', ['one plate, one still', 'its pose', 'the same pose', 'one still, no dance'][beatOf(l, T4)])]; });

// ---- row: the lessons -----------------------------------------------------------------------------------------------------------------------
/** Where the lamp is in the lesson: it starts with its caption and passes all eight plates; later it runs on through the other lessons. */
export const lessonTime = (l) => (l < T5[1] ? 0 : l < T5[4] - 0.3 ? (l - T5[1]) * (L / (T5[4] - 0.3 - T5[1])) : ((l - T5[4] + 0.3) * 4) % L);
const rowSet = set('ro', (l) => { const w = V.wheel({ K: 8 }); const t = lessonTime(l); const lessons = l > T5[4] - 0.3; const more = soft(l, T5[4] - 0.3, T5[4] + 1.2); const one = V.after(1, 8); const full = w.stills;
  const lit = l < T5[1] ? [] : w.at(t).lit; const shown = full.map((_, k) => (lessons ? lerp(0.75, 1, more) : 0.75 * soft(t, (k + 0.25) * w.xi, (k + 0.85) * w.xi))); const dance = l > T5[1] - 0.6;
  return [ground('ro'), ...stand('ro'), ...ring('ro', full.map((Y, k) => Y.map((v, i) => lerp(one[k][i], v, more))), { lit, shown }), ...onScreen('ro', V.danceAt(dance ? t : 0), RED), ...runner('ro', t / L),
    say('ro', ['eight plates, one lamp', 'lesson 1', 'one pose each', 'lesson 1', '12 lessons'][beatOf(l, T5)])]; });

// ---- play ----------------------------------------------------------------------------------------------------------------------------------
/** Three runs, a little faster than life, so that each caption about the dance falls into one. */
export const playTime = (l) => { const u = (l - 0.3) * 1.2; return u < 0 ? 0 : u % 8.05; };
const playSet = set('pl', (l) => { const w = V.wheel({ K: 8 }); const t = playTime(l); const back = l > T5[3] - 0.4; return [ground('pl'), ...stand('pl'), ...playing('pl', w, t, { red: back }), say('pl', ['only the lamp', 'a pose from each', 'the dance is back', 'red: as it was', `error ${V.num(V.ERRORS[1])}`][beatOf(l, T5)])]; });

// ---- blur: one plate, a lingering light ---------------------------------------------------------------------------------------------------
export const BLURRED = 2; const SLACK = Object.freeze({ slack: true });
const blurSet = set('bl', (l) => { const w = V.wheel(SLACK); const { p, s } = plates(8); const m = V.moments(SLACK, BLURRED); const t = lerp(m[0], m[2], go(l, 0.8, T4[1] + 2.4)); const b = beatOf(l, T4); const kept = soft(l, T4[2] - 0.7, T4[2] + 0.2); const fan = b >= 2 ? 1 : 0;
  const reds = m.flatMap((u, i) => (i && t < u - 1e-9 ? [] : puppet(`bl-wheel-red${i}`, poseOf(V.danceAt(u)), [0, W.cy - 0.92, 0.05 + 0.012 * i], W.man, ['#e39a80', '#d4644a', RED][i], {})));
  const now = b < 2 ? onScreen('bl', V.danceAt(t), RED, { nth: 'now' }) : [];
  return [ground('bl'), ...stand('bl', 1), ...ring('bl', w.stills, { only: [BLURRED], lit: { [BLURRED]: 1 }, shown: 0.35 + 0.65 * kept }), ...ray('bl', BLURRED, p[BLURRED], s, 1), ...(b < 2 ? [...reds.filter(() => l > T4[1] - 0.2), ...now] : reds), ...(fan ? onScreen('bl', w.stills[BLURRED], BLACK, { alpha: kept }) : []),
    ...runner('bl', (BLURRED + 0.3) / 8, 1), say('bl', ['a lingering light', 'the puppet moves on', 'three poses, one blur', `${V.num(V.ERRORS[1])} → ${V.num(V.SLACK)}`][b])]; });

// ---- spacing: the same stretch of the dance with 4, 8, 16, 32 stills --------------------------------------------------------------------------
export const COUNTS = Object.freeze([4, 4, 8, 16, 32]); const STRETCH = 1.1;
const spacingSet = set('sp', (l) => { const b = beatOf(l, T5); const shots = [[4, 0, 2], [8, 2, 3], [16, 3, 4], [32, 4, undefined]].filter(([, a, z]) => l > T5[a] - 0.1 && (z === undefined || l < T5[z] + 0.5));
  return [ground('sp'), ...stand('sp'), ...shots.flatMap(([K, from, to]) => { const w = V.wheel({ K }); const t = Math.min(8.3, STRETCH + (l - T5[from])); return playing(`sp${K}`, w, t, { red: true, from, to }); }), say('sp', [`${COUNTS[b]} stills`, ...[4, 8, 16, 32].map((K, i) => `${K} stills: ${V.num(V.ERRORS[i])}`)][b])]; });

// ---- perfect: stills without error, and plates that learned nothing -------------------------------------------------------------------------
const EVEN = Object.freeze([0.25, 0.25, 0.25, 0.25]);
const perfectSet = set('pe', (l) => { const b = beatOf(l, T4); const bare = l > T4[2] - 0.4; const t = Math.min(7.9, bare ? 1 + (l - T4[2] + 0.4) : (l * 1.1) % 8); const K = bare ? 8 : 4; const xi = L / K; const f = V.frameAt(t, xi); const k = Math.round(f / xi); const { p, s } = plates(K, 0.5);
  const lit = { [k]: 1 }; const id = bare ? 'pe-b' : 'pe-a'; const o = bare ? { from: 2 } : { to: 2 }; const still = (j) => (bare ? EVEN : V.danceAt(j * xi));
  return [ground('pe'), ...stand('pe'), ...ring(id, Array.from({ length: K }, (_, j) => still(j)), { lit, shift: 0.5, ...o }), ...ray(id, k, p[k], s, 1, o), ...onScreen(id, V.danceAt(t), RED, o), ...onScreen(id, still(k), BLACK, o), ...runner(id, t / L, 1, o),
    say('pe', ['4 perfect stills', `4: ${V.num(V.PERFECT[0])}  32: ${V.num(V.PERFECT[3])}`, 'no lesson, one pose', `empty: ${V.num(V.GREY)}`][b])]; });

// ---- choose: the hold ------------------------------------------------------------------------------------------------------------------------
/** The hold's runs follow one another without a dark pause, so that there is always a pose to judge. */
export const HOLD_LOOP = 8.05;
export const GOAL = 0.1; export const HOLD_START = Object.freeze({ stills: 8, speed: 2, swing: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'stills', label: 'stills on the wheel', min: 4, max: 32, step: 4 }),
  Object.freeze({ id: 'speed', label: 'speed of the dance', min: 0.5, max: 2, step: 0.5 }),
  Object.freeze({ id: 'swing', label: 'swing of the dance', min: 0.5, max: 1, step: 0.25 }),
]);
const tidy = (s) => ({ K: Math.round(s.stills), speed: Math.round(s.speed * 100) / 100, swing: Math.round(s.swing * 100) / 100 });
export const holdRun = (state) => V.wheel(tidy(state));
export const judge = (state) => { const e = holdRun(state).error; const won = e < GOAL; return { won, say: won ? `An error of ${V.num(e)}: black keeps up with red.` : `An error of ${V.num(e)}. Add stills, or calm the dance.` }; };
export const readout = (state) => { const w = holdRun(state); return `${w.K} stills, error ${V.num(w.error)}; a still every ${V.num(w.xi)} of the dance's 8 units`; };
/** The moment shown when the hold rests: where the gap between black and red is nearest to the mean error. */
export function typical(w, o) { let best = [Infinity, 2]; for (let t = 1; t < 7; t += 0.05) { const Y = w.at(t + w.delay).Y; const r = V.danceAt(t, o); const g = Math.max(...Y.map((v, i) => Math.abs(v - r[i]))); if (Math.abs(g - w.error) < best[0]) best = [Math.abs(g - w.error), t + w.delay]; } return best[1]; }
export function holdLayout(state, time = 0) { const o = tidy(state); const w = holdRun(state); const t = time > 0 ? (time + 2) % HOLD_LOOP : typical(w, o); return [ground('ch'), ...stand('ch'), ...playing(`ch${w.K}`, w, t, { red: true, danceOf: (u) => V.danceAt(u, o) }), say('ch', `error ${V.num(w.error)}`)]; }
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l + 2.6));

// ---- key: the second key ----------------------------------------------------------------------------------------------------------------------
export const OFF_AT = 4; const KEYRUN = Object.freeze({ K: 8, off: OFF_AT });
/** First a full run; from the third caption a new run whose key goes off half way, with the last caption. */
export const keyTime = (l) => (l < T4[2] ? Math.min(8.4, l * 1.15) : l < T4[3] ? OFF_AT * go(l, T4[2] + 0.4, T4[3]) : Math.min(8.4, OFF_AT + (l - T4[3])));
const keySet = set('ke', (l) => { const second = l > T4[2] - 0.2; const w = second ? V.wheel(KEYRUN) : V.wheel({ K: 8 }); const t = keyTime(l); const on = 1 - soft(l, T4[3] - 0.15, T4[3] + 0.35);
  return [ground('ke'), ...stand('ke', second ? 0.15 + 0.85 * on : 1), ...playing('ke', w, t, { loudness: second && on < 1 }), ...(second ? key('ke', on, { from: 2 }) : []), say('ke', ['no way to stop', 'it sees nothing', 'a second key', 'key off'][beatOf(l, T4)])]; },
(l) => (l > T4[2] ? [lab('kl', l < T4[3] ? 'key on' : 'key off', [2.12, TOP + 1.35, 0.5], { size: 'xs', tone: 'light', keep: true })] : []));

// ---- rest: two laws in a rest ------------------------------------------------------------------------------------------------------------------
const LOUD = Object.freeze({ K: 16, rested: true, law: 'ratio' }); const QUIET = Object.freeze({ K: 16, rested: true, law: 'free' });
/** The lamp inside the rest: it goes through it slowly, again and again. */
export const restTime = (l) => (l < T5[2] ? 1.2 + Math.min(4.2, l * 0.62) : 3.8 + ((l - T5[2]) % 3.4) * (1.2 / 3.4));
const restSet = set('re', (l) => { const b = beatOf(l, T5); const t = restTime(l); const taught = b < 2; const gone = t > V.REST[0] && t < V.REST[1]; const A = V.wheel(LOUD); const Q = V.wheel(QUIET); const inRest = (k) => { const m = (k + 0.4) * A.xi; return m > V.REST[0] && m < V.REST[1]; };
  const sizes = Math.max(...Q.size); const w = b < 4 ? A : Q; const q = w.at(t); const { p, s } = plates(16); const shown = w.stills.map((_, k) => (taught && inRest(k) ? 0 : w === Q && Q.size[k] < 0.2 * sizes ? 0 : 1)); const id = b < 4 ? 're-a' : 're-b'; const o = b < 4 ? { to: 4 } : { from: 4 };
  return [ground('re'), ...stand('re', taught ? (gone ? 0.45 : 1) : 0.25 + 0.75 * q.loud), ...ring(id, w.stills, { lit: (taught ? q.lit : q.own.map((v) => v * q.loud)), shown, ...o }), ...(taught ? (gone ? [] : onScreen(id, V.danceAt(t), RED, o)) : [...p.flatMap((at, k) => ray(id, k, at, s, q.own[k] * q.loud, o)), ...onScreen(id, q.Y, BLACK, { alpha: q.loud, ...o })]), ...runner(id, t / L, 1, o),
    say('re', ['the puppet leaves', 'a rest', 'a stiff pose', `noise ${V.num(V.NOISE.ratio)}`, `noise ${V.num(V.NOISE.free)}`][b])]; });

// ---- song: the same plates, a slower lamp ------------------------------------------------------------------------------------------------------
export const SLOWER = 1.8;
const songSet = set('so', (l) => { const slow = l > T4[2] - 0.2; const w = slow ? V.wheel({ K: 8, slow: SLOWER }) : V.wheel({ K: 8 }); const t = slow ? l - T4[2] + 0.2 + 1.6 : l + 0.4; return [ground('so'), ...stand('so'), ...playing('so', { ...w, stills: V.wheel({ K: 8 }).stills }, t, { slow: slow ? SLOWER : 1 }), say('so', ['once in each phrase', 'one after another', 'cooled: slower', 'same poses, later'][beatOf(l, T4)])]; });

// ---- limits, coda --------------------------------------------------------------------------------------------------------------------------------
const FAST = Object.freeze({ K: 8, speed: 2 });
const limitsSet = set('li', (l) => { const w = V.wheel(FAST); return [ground('li'), ...stand('li'), ...playing('li', w, loop(l * 0.8 + 0.8), { red: true, danceOf: (u) => V.danceAt(u, { speed: 2 }) }), say('li', [`error ${V.num(V.QUICK)}`, 'poses only', 'proved: one still', 'said, not proved', 'measured'][beatOf(l, T5)])]; });
const codaSet = set('co', (l) => { const w = V.wheel({ K: 16 }); return [ground('co'), ...stand('co'), ...playing('co', w, loop(l + 5.2), {}), ...(l > T4[3] - 0.2 ? [{ ...say('co', 'All at once'), from: 3 }] : [])]; });

export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Catch the dance', goal: 'Bring the error of the played-back dance below 0.10.',
  judge, readout, layout: (state, prev, mix, time = 0) => holdLayout(state, time), labels: () => [],
  camera: Object.freeze({ ...pose([1.5, VIEW.oLook[1], 0], VIEW.ow + 1.4, VIEW.elev), phone: Object.freeze({ look: Object.freeze([0, 1.5, 0]), span: 7.1 }) }),
});

export const SETS = Object.freeze({ dance: danceSet, still: stillSet, row: rowSet, play: playSet, blur: blurSet, spacing: spacingSet, perfect: perfectSet, choose: chooseSet, key: keySet, rest: restSet, song: songSet, limits: limitsSet, coda: codaSet });
export { FALLEN, round };
