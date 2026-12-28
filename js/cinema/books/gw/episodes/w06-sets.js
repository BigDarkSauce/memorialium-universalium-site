/** Film w06 (book gw): its scenes and its hold, drawn with ./w06-kit.js from the values of ./w06-values.js. */
import { set, lab, win, ease, clamp01, txt, lerp, proof, jar, bridge, floats, lake, ground, scale, gainFor, enlarged, CAP, midX, BR, TOP, SC } from './w06-kit.js';
import { PLAY, T4, T5, T6, SLATE, FIVE_X, THREE_CX, FIVE_CX, pose } from './w06-play.js';
import { S69, weakest } from '../../../../core/gw/list.js';
import * as V from './w06-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const sceneOf = (id) => PLAY.scenes.find((s) => s.id === id);
/** Where the phone looks in a beat: words stand there. */
const lookAt = (id, b) => { const a = sceneOf(id).at[b]; return typeof a === 'number' ? a : a.look[0]; };
/** The same, but gliding with the phone's camera from one beat to the next: a note never leaves the frame. */
const glide = (id, T, l) => { const b = beatOf(l, T); return b ? lerp(lookAt(id, b - 1), lookAt(id, b), ease(ramp(l, T[b] + 0.3, T[b] + 1.2))) : lookAt(id, 0); };
const HIGH = BR.deck + 1.02;
/** Gold words over the picture; none while the scene's title stands there. */
const say = (id, text, x, o = {}) => ({ ...txt(`${id}-say`, text, [x, o.y ?? HIGH, 0.3], { h: o.h ?? 0.24, ink: o.ink ?? 'gold' }), g: Math.max(90, 11 * text.length) });
const spoken = (b, id, texts, x, o) => (texts[b] ? [say(id, texts[b], x, o)] : []);
const note = (id, text, l, x, from = 0.5) => lab('brk', text, [x, TOP - 0.2, 0.9], { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true });
const times = (g) => `differences of sag drawn ${V.num(enlarged(g), 0)} times`;
const DRY = V.ten(0);
const big = (id, G, o = {}) => { const y = V.ten(G); return [ground(id), ...bridge(`${id}-br`, y, o), ...(o.floats === false ? [] : floats(`${id}-fl`, y, V.level(G), o)), ...(G > 0 ? [lake(id, V.level(G))] : [])]; };

const listSet = set('li', (l) => { const b = beatOf(l, T5);
  return [...big('li', 0, { floats: false, weak: b >= 3 }), ...spoken(b, 'li', ['', 'a span is a link', 'low is weak', 'the middle is lowest', 'what makes the bow?'], lookAt('list', b))]; },
(l) => [note('li', times(gainFor(DRY)), l, glide('list', T5, l))]);

const rivalsSet = set('ri', (l) => { const b = beatOf(l, T6);
  return [...big('ri', 0, {}), ...spoken(b, 'ri', ['', 'one float, one rival', 'blue: gone by', 'orange: still to come', 'first: no blue', 'last: no orange'], lookAt('rivals', b))]; },
(l) => [note('ri', 'the pull is a likeness: links share, they do not weigh', l, glide('rivals', T6, l))]);

const shortSet = set('sh', (l) => { const b = beatOf(l, T5); const { three, five } = V.SHORT; const g = gainFor(five, CAP / 2);
  const tags = (y, cx, k, d) => y.map((v, i) => txt(`sh-n${k}${i}`, V.num(v, d), [midX(y.length, i + 1, cx), TOP + 0.2, 0.62], { h: 0.19, ink: weakest(y).at === i + 1 && k ? 'gold' : 'chalk' }));
  return [ground('sh'), ...bridge('sh-a', three, { cx: THREE_CX, gain: g, weak: false }), ...floats('sh-af', three, 0, { cx: THREE_CX, gain: g, law: S69 }), ...bridge('sh-b', five, { cx: FIVE_CX, gain: g }), ...floats('sh-bf', five, 0, { cx: FIVE_CX, gain: g, law: S69 }),
    ...tags(three, THREE_CX, 0, 2), ...tags(five, FIVE_CX, 1, 4), ...spoken(b, 'sh', ['', 'no dip', 'five words', 'a dip', 'a tiny one'], lookAt('short', b))]; },
(l) => [note('sh', times(gainFor(V.SHORT.five, CAP / 2)), l, glide('short', T5, l))]);

/** The pause shrinks from the third caption into the fourth. */
export const shrink = (l) => Math.round(40 * ramp(l, T5[2] + 0.2, T5[3] + 1.6)) / 40;
export const REST_GAIN = 8 * BR.w;
const restSet = set('re', (l) => { const b = beatOf(l, T5); const y = V.pausedAt(shrink(l)); const flat = shrink(l) === 1;
  return [ground('re'), ...bridge('re-br', y, { gain: REST_GAIN, weak: !flat }), ...spoken(b, 're', ['', 'the last span gains', 'the pause shrinks', 'no pause left', `all near ${V.num(1 / 3)}`], 0)]; },
(l) => [note('re', times(REST_GAIN), l, 0)]);

/** The lake climbs from the first caption to the last. */
export const LAKE_TOP = 0.2;
export const lakeAt = (l) => LAKE_TOP * ramp(l, 0.8, T6[5] + 0.6);
const lakeSet = set('la', (l) => { const b = beatOf(l, T6); const G = lakeAt(l); const w = weakest(V.ten(G)).at;
  return [...big('la', G, {}), ...(b ? [say('la', `weakest: span ${w}`, lookAt('lake', b))] : [])]; },
(l) => [note('la', 'sag enlarged more as differences shrink: 43 to 200 times', l, glide('lake', T6, l))]);

/** The water in the glass of the balance scene. */
export function endsAt(l) { const S = [0, 0, V.EQUAL, V.BEST, V.NOTHING]; const b = beatOf(l, T5); return b === 0 ? 0 : lerp(S[b - 1], S[b], ease(ramp(l, T5[b], T5[b] + 1.1))); }
const JAR = Object.freeze({ x: 1.16, h: 2.5, r: 0.3 });
const endsSet = set('en', (l) => { const b = beatOf(l, T5); const G = endsAt(l); const none = G >= 0.3505; const q = none ? null : V.firstToLast(G); const j = jar('en-jar', { foot: [JAR.x, TOP, 0], height: JAR.h, radius: JAR.r, level: Math.max(0.004, G / 0.4) });
  const mark = (v, text) => txt(`en-m${Math.round(v * 1000)}`, text, [JAR.x + 0.37, TOP + JAR.h * (0.05 + 0.8 * v / 0.4), 0.1], { h: 0.17, align: 'left', ink: Math.abs(G - v) < 0.004 ? 'gold' : 'chalk' });
  return [ground('en'), ...scale('en', q), ...j.pieces, mark(V.EQUAL, V.num(V.EQUAL, 3)), mark(V.BEST, V.num(V.BEST)), mark(0.35, '0.35'),
    txt('en-first', 'first', [SC.x - SC.arm, TOP + 0.62, 0.45], { h: 0.21, ink: q > 1.002 ? 'gold' : 'chalk' }), txt('en-last', 'last', [SC.x + SC.arm, TOP + 0.62, 0.45], { h: 0.21, ink: q !== null && q < 0.998 ? 'gold' : 'chalk' }), txt('en-water', 'water', [JAR.x, TOP + JAR.h + 0.2, 0.1], { h: 0.19 }),
    ...spoken(b, 'en', ['', 'recency', 'equal', 'primacy', 'nothing learned'], -0.25, { y: 1.02 })]; },
(l) => [note('en', 'tilt enlarged: the two differ by 6% at most', l, -0.25)]);

export const alertAt = (l) => lerp(0.01, 0.15, ease(ramp(l, T4[2] - 0.2, T4[2] + 1.6)));
const alertSet = set('al', (l) => { const b = beatOf(l, T4); return [...big('al', alertAt(l), {}), ...spoken(b, 'al', ['', 'overexcited: low water', 'calmer: high water', 'a proposal'], lookAt('alert', b))]; },
(l) => [note('al', 'the link to patients is the authors\' conjecture', l, glide('alert', T4, l))]);

export const LINES = Object.freeze(['proved: endward only', 'if learning is slow,', 'starts are equal, beat even', 'tested: one best level']);
const provedSet = set('pr', (l) => { const b = beatOf(l, T5); const y = V.SHORT.five;
  return [ground('pr'), ...bridge('pr-br', y, { cx: FIVE_X, cap: CAP / 2 }), ...floats('pr-fl', y, 0, { cx: FIVE_X, cap: CAP / 2, law: S69 }), ...proof('pr-slate', [...SLATE], LINES, { h: 0.2, from: 0, froms: [1, 2, 2, 3], inks: ['gold', 'chalk', 'chalk', 'gold'], w: 3.9 }), ...(b === 4 ? [say('pr', 'not fitted to people', FIVE_X)] : [])]; },
(l) => { const b = beatOf(l, T5); return [note('pr', b >= 1 && b <= 3 ? 'a run tests, a proof proves' : times(CAP / 2), l, b >= 1 && b <= 3 ? SLATE[0] : FIVE_X)]; });

const codaSet = set('co', (l) => { const b = beatOf(l, T4); const G = 0.15 * ease(ramp(l, T4[2] - 0.2, T4[2] + 2)); return [...big('co', G, {}), ...spoken(b, 'co', ['', 'crowded, not weak', 'the weak place moves on', ''], lookAt('coda', b))]; });

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ words: 9, pause: 2, water: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'words', label: 'words in the list', min: 3, max: 10, step: 1 }),
  Object.freeze({ id: 'pause', label: 'pause after the list, in beats', min: 1, max: 12, step: 1 }),
  Object.freeze({ id: 'water', label: 'water level (threshold)', min: 0, max: 0.36, step: 0.01 })]);
export const EVEN = 0.002; // first and last count as equal within two thousandths
/** What a setting ends in: the strengths, the lowest place, and which of the three goals it meets. */
export function endOf(st) {
  const y = V.holdLinks(st); const n = y.length; const spread = Math.max(...y) - Math.min(...y); const w = weakest(y); const q = y[0] / y.at(-1); const dead = spread < 0.0005;
  const middle = !dead && n % 2 === 1 && w.ties.length === 1 && w.at === (n + 1) / 2; const equal = !dead && n > 2 && Math.abs(q - 1) <= EVEN; const none = !dead && (w.ties.includes(1) || w.ties.includes(n));
  return { y, n, w, q, dead, middle, equal, none };
}
export function judge(st) {
  const e = endOf(st); if (e.dead) return { won: false, say: 'Under water nothing more is learned: all spans hang alike. Lower the lake.' };
  const met = [e.middle && 'the dip stands exactly in the middle', e.equal && 'the first and last are equal', e.none && `no dip: the lowest span is at the ${e.w.ties.includes(1) ? 'start' : 'end'}`].filter(Boolean);
  if (met.length) return { won: true, say: `Found: ${met.join(', and ')}. Go on, or look for the other goals.` };
  return { won: false, say: e.w.ties.length > 1 ? `Spans ${e.w.ties.join(' and ')} hang equally low. A little water decides between them.` : `Span ${e.w.at} of ${e.n} hangs lowest. The ${e.q > 1 ? 'first' : 'last'} span is stronger than the ${e.q > 1 ? 'last' : 'first'}.` };
}
export const readout = (st) => { const e = endOf(st); return `first ${V.num(e.y[0], 3)}; lowest ${V.num(Math.min(...e.y), 3)}; last ${V.num(e.y.at(-1), 3)}`; };
export function holdLayout(st) {
  const e = endOf(st); const o = { gain: gainFor(e.y), letters: false, weak: !e.dead };
  return [ground('ch'), ...bridge('ch-br', e.y, o), ...floats('ch-fl', e.y, st.water, o), ...(st.water > 0 ? [lake('ch', st.water)] : []), say('ch', e.dead ? 'nothing learned' : `lowest: ${e.w.ties.join(' and ')} of ${e.n}`, 0, { h: 0.42, y: BR.deck + 0.95 })];
}
const chooseSet = set('ch', () => holdLayout(HOLD_START), (l) => [note('ch', 'sag enlarged, up to 200 times', l, 0)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Your bridge', goal: 'Find one, or all three: a dip exactly in the middle; first and last equal; no dip at all. The lowest span is red.',
  judge, readout, layout: (state) => holdLayout(state), labels: () => [],
  camera: Object.freeze({ ...pose([1.6, -0.42, 0], 14.6, (9 * Math.PI) / 180), phone: sceneOf('choose').at[0] }),
});

export const SETS = Object.freeze({ list: listSet, rivals: rivalsSet, short: shortSet, rest: restSet, lake: lakeSet, ends: endsSet, alert: alertSet, proved: provedSet, choose: chooseSet, coda: codaSet });
