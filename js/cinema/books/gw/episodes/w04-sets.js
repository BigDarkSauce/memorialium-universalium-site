/** Film w04 (book gw): its scenes and its hold, drawn with ./w04-kit.js from the values of ./w04-values.js. */
import { set, lab, win, ease, clamp01, floor, txt, lerp, tile, reed, mark, heap, spotAt, radiusOf, M, TOP, FACE } from './w04-kit.js';
import { T4, T5, CX, VIEW, pose } from './w04-play.js';
import * as V from './w04-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const go = (l, a, b) => clamp01((l - a) / (b - a)); const soft = (l, a, b) => ease(go(l, a, b));
const ground = (id) => floor(`${id}-floor`, { size: [13, 0.06, 7.4] });
/** Words that lean back to face the eye. */
const say = (id, text, view, at, ink = 'gold', h = 0.27) => ({ ...txt(`${id}-say`, text, at, { h, ink }), g: Math.max(90, 11 * text.length), rot: [-view.elev, 0, 0] });
const HIGH = Object.freeze([CX, TOP + 0.75, -2.15]); const ONE = Object.freeze({ at: [CX, 0.15], k: 1 });
const K2 = 0.66; const LEFT = Object.freeze({ at: [CX - 1.78, 0.1], k: K2 }); const RIGHT = Object.freeze({ at: [CX + 1.78, 0.1], k: K2 }); const over2 = (o, h = 0.24) => (id, text, ink) => say(id, text, VIEW.two, [o.at[0], TOP + 0.62, -1.55], ink, h);
const left = over2(LEFT); const right = over2(RIGHT);
const note = (l, a, text, z = 1.98) => lab('brk', text, [CX, TOP + 0.34, z], { tone: 'note', size: 'xs', alpha: win(l, a, a + 0.5, 40, 41), keep: true });

const pawSet = set('pa', (l) => { const b = beatOf(l, T5);
  return [ground('pa'), ...tile('pa-t', { ...ONE, Y: V.PAW }), ...(b ? [say('pa', ['', 'one pad, four toes', `pad ${V.num(V.PAW[0])}, toe ${V.num(V.PAW[4])}`, 'one copy of five', 'still wet'][b], VIEW.one, HIGH)] : [])]; },
(l) => [note(l, T5[2], 'area is the part; depth is only drawn')]);

/** The time of the run in the scene of the first question: the press, the answer at its height, then the rest of the pause. */
export const askTime = (l) => (l < T5[1] - 0.6 ? V.PRESS * go(l, 0.8, 2.0) : l < T5[3] ? lerp(V.LAG, V.LAG + 0.5, go(l, T5[1] - 0.4, T5[1] + 0.8)) : lerp(V.LAG + 0.5, 12, go(l, T5[3], T5[3] + 2.2)));
const pressed = (l, a, b, c, d) => soft(l, a, b) * (1 - soft(l, c, d));
const gone = (l, a, b) => 1 - soft(l, a, b);
const askSet = set('as', (l) => { const q = V.fast().at(askTime(l)); const down = 0.25 + 0.75 * soft(l, 0.2, 1.4) - soft(l, T5[3] + 0.1, T5[3] + 1.0);
  return [ground('as'), ...tile('as-t', { ...ONE, Y: q.Y, level: q.sent, asked: true }), ...(gone(l, T5[3] + 0.8, T5[3] + 1.4) > 0.02 ? reed('as-t', spotAt(ONE, V.SPOT), down, 1, { alpha: gone(l, T5[3] + 0.8, T5[3] + 1.4) }) : []),
    say('as', ['the question', 'the answer', 'the whole paw', 'lift the reed', `${V.num(V.PAW[4])} → ${V.num(V.after(V.fast, 1)[4])}`][beatOf(l, T5)], VIEW.one, HIGH)]; });

export const againTime = (l) => V.EVERY + (l < T5[1] ? 0 : l < T5[3] ? V.PRESS * go(l, T5[1], T5[1] + 1.4) * 0.999 + go(l, T5[2] - 1, T5[2] + 0.6) * 1.0 : lerp(V.LAG, V.LAG + 0.5, go(l, T5[3] - 0.1, T5[3] + 1.0)));
const againSet = set('ag', (l) => { const t = againTime(l); const q = V.fast().at(t); const up = soft(l, T5[2] - 0.6, T5[2] + 0.4); const a = gone(l, T5[2] + 0.2, T5[2] + 0.8);
  return [ground('ag'), ...tile('ag-t', { ...ONE, Y: q.Y, level: l < T5[3] - 0.2 ? 0 : q.sent, asked: true }), ...(a > 0.02 ? reed('ag-t', spotAt(ONE, V.SPOT), 0.25 + 0.75 * soft(l, 0.4, 1.6) - up, 1, { alpha: a }) : []),
    say('ag', ['asked again', 'the paw closes', 'one round hole', 'one hole answers', 'rewritten'][beatOf(l, T5)], VIEW.one, HIGH)]; });

const pair = (id, a, b, words) => [ground(id), ...tile(`${id}-a`, { ...LEFT, ...a }), ...tile(`${id}-b`, { ...RIGHT, ...b }), left(`${id}-l`, words[0]), right(`${id}-r`, words[1])];
const whySet = set('wh', (l) => { const down = 0.3 + 0.7 * soft(l, T4[1], T4[1] + 0.8);
  return [...pair('wh', { Y: V.PAW }, { Y: V.after(V.fast, 2), asked: true }, ['the lesson', 'asked twice']), ...(l < T4[1] - 0.1 || l > T4[2] + 0.6 ? [] : reed('wh-b', spotAt(RIGHT, V.SPOT), down, K2, { from: 1, alpha: gone(l, T4[2], T4[2] + 0.6) }))]; });

/** How many questions the two clays have had, as whole numbers and the way between them. */
export const slowCount = (l) => (l < T4[1] ? 2 * go(l, T4[1] - 1.6, T4[1] - 0.2) : 2 + 6 * go(l, T4[2] - 0.6, T4[2] + 1.0));
const between = (run, n) => { const a = Math.min(8, Math.floor(n)); const b = Math.min(8, a + 1); const A = V.after(run, a); const B = V.after(run, b); return A.map((v, i) => lerp(v, B[i], n - a)); };
const slowSet = set('sl', (l) => { const n = slowCount(l); const b = beatOf(l, T4); const c = ['', ', 2 times', ', 8 times', ', 8 times'][b]; return pair('sl', { Y: V.after(V.fast, Math.min(3, Math.floor(n)))
  .map((v, i) => (n < 2 ? between(V.fast, n)[i] : v)), asked: true }, { Y: between(V.slow, n), asked: true }, [`fast${c}`, `slow${c}`]); });

export const outsideCount = (l) => 1 + 7 * go(l, T5[3] - 0.8, T5[3] + 0.9);
const outsideSet = set('ou', (l) => { const b = beatOf(l, T5); const r = V.outside(); const rises = win(l, T5[2] - 0.3, T5[2] + 0.5, T5[3] - 0.5, T5[3]); const again = l > T5[4] ? soft(l, T5[4], T5[4] + 0.8) : 0; const Y = l < T5[3] - 0.8 ? r.at(V.LAG + 0.5).Y : r.rows[Math.floor(outsideCount(l)) - 1];
  return [ground('ou'), ...tile('ou-t', { ...ONE, Y, level: Math.max(rises, again) * r.at(V.LAG + 0.5).sent, asker: { level: 0 } }), ...reed('ou-t', spotAt(ONE, 'q'), l < T5[1] - 0.2 ? 0.3 : 0.3 + 0.7 * soft(l, T5[1] - 0.2, T5[1] + 0.7), 0.9),
    say('ou', ['a hole outside', 'ask there', 'five answers', 'asked 8 times', 'whole'][b], VIEW.one, HIGH)]; });

// ---- sizes: four hollows, each inside or beyond its ring -------------------------------------------------------------------------------
export const RING = 0.36; const COLS = Object.freeze([-1.62, -0.54, 0.54, 1.62]);
const sizeSet = set('sz', (l) => { const s = soft(l, T4[1] + 1.8, T4[2] + 0.4); const r = V.SIZES.map((q) => RING * Math.sqrt(lerp(1, q.kept, s)));
  return [ground('sz'), ...tile('sz-t', { ...ONE, d: 1.9, holes: COLS.map((x, i) => [x, 0, r[i], i]) }), ...COLS.map((x, i) => mark(`sz-${i}`, [CX + x, FACE + 0.02, ONE.at[1]], RING + 0.03, { from: 0 })), say('sz', ['one trace, four laws', 'the ring: before', 'worn away', 'grown'][beatOf(l, T4)], VIEW.one, [CX, TOP + 0.75, -1.5])]; },
(l) => V.SIZES.map((q, i) => lab(`k${i}`, `${q.name}${l > T4[2] ? ` ${V.num(q.kept)}` : ''}`, [CX + COLS[i], TOP + 0.1, 1.25 + (i % 2 ? 0.5 : 0)], { size: 'xs', tone: 'light', keep: true })));

// ---- the two forces: heaps before a tile with one hollow ----------------------------------------------------------------------------------
const R1 = 0.5; const BENCH = Object.freeze({ at: [CX, -0.75], k: 1, w: 2.9, d: 1.9 }); const TOPR = 1.72; export const HEAP = 0.62; const DUG = '#e3b341'; const WASH = '#9b958c'; const PLACE = Object.freeze([[CX - 1.05, 1.15], [CX + 1.05, 1.15]]);
/** The hollow for a kept size, no wider than the tile allows; the ring is the size before. */
export const holeOf = (kept) => R1 * Math.min(TOPR, Math.sqrt(kept));
const bench = (id, kept, w, s, words, o = {}) => { const most = Math.max(w, s); const share = (q) => (most > 0 ? q / most : 0); const r = holeOf(kept);
  return [ground(id), ...tile(`${id}-t`, { ...BENCH, holes: r > 0.03 ? [[0, 0, r, 0]] : [] }), mark(id, [CX, FACE + 0.02, BENCH.at[1]], R1 + 0.03),
    ...heap(`${id}-dug`, PLACE[0], share(w) * (o.dug ?? 1), HEAP, DUG), ...heap(`${id}-wash`, PLACE[1], share(s) * (o.wash ?? 1), HEAP, WASH), say(id, words, VIEW.heaps, [CX, TOP + 0.75, -2.25])]; };
const heapLabs = (l, a, b) => [lab('dug', 'dug out', [PLACE[0][0], TOP + 0.05, 2.05], { size: 'xs', alpha: a, keep: true }), lab('wash', 'washed back', [PLACE[1][0], TOP + 0.05, 2.05], { size: 'xs', alpha: b, keep: true })];
export const RULE = Object.freeze({ close: 0.05, pause: 8, press: 2 });
const ruleSet = set('ru', (l) => { const e = V.holdEnd(RULE); return bench('ru', lerp(1, e.kept, soft(l, T4[3] + 0.2, T4[3] + 1.4)), e.written, e.washed, ['two forces', 'written', 'washed out', 'grey is larger: worn'][beatOf(l, T4)], { dug: soft(l, T4[1] - 0.2, T4[1] + 0.9), wash: soft(l, T4[2] - 0.2, T4[2] + 0.9) }); },
(l) => heapLabs(l, win(l, T4[1], T4[1] + 0.5, 40, 41), win(l, T4[2], T4[2] + 0.5, 40, 41)));

// ---- brim, baked, people, limits, coda ----------------------------------------------------------------------------------------------------
const brimSet = set('br', (l) => { const s = soft(l, T5[1] - 0.2, T5[1] + 1.2); const q = V.brim(); const own = l > T5[3] ? soft(l, T5[3], T5[3] + 1.2) : 0; const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  return pair('br', { Y: mix(V.PAW, q.bare, s), asked: false }, { Y: mix(q.safe, q.own, own), brim: 0.28, asked: own > 0 }, ['no brim', own > 0 ? 'the toe\'s own' : 'with a brim']); });
const bakedSet = set('ba', (l) => { const s = soft(l, T5[3] - 0.2, T5[3] + 1.2); const q = V.baked(); const taught = soft(l, T5[2] - 0.3, T5[2] + 0.8); const speak = win(l, T5[1] - 0.3, T5[1] + 0.5, 40, 41) * (0.62 + 0.12 * Math.sin(2 * l));
  const Y = V.NEW.map((v, i) => lerp(v, q.learner[i], s)); return pair('ba', { Y: V.PAW, bake: soft(l, -1, 0.6), level: speak }, { Y: Y.map((v) => v * taught) }, ['baked', s > 0.5 ? 'a ghost paw' : l > T5[2] ? 'a new lesson' : 'wet']); });
const peopleSet = set('pe', (l) => pair('pe', { Y: V.PAW }, { Y: V.after(V.slow, 1), asked: true }, ['before', 'asked once']), (l) => [note(l, 0.8, 'our clay, not people\'s data', 1.4)]);
const limitsSet = set('li', (l) => [ground('li'), ...tile('li-t', { ...ONE, Y: V.after(V.lasting, 8), asked: true }), say('li', ['no fading', 'its own echo', 'saved 0 of 72', 'a run is not a proof'][beatOf(l, T4)], VIEW.one, HIGH)]);
const codaSet = set('cd', (l) => { const s = soft(l, 0.9, 2.2); const Y = V.PAW.map((v, i) => lerp(v, V.after(V.fast, 2)[i], s)); return [ground('cd'), ...tile('cd-t', { ...ONE, Y, asked: true }), ...reed('cd-t', spotAt(ONE, V.SPOT), 0.3 + 0.7 * pressed(l, 0, 0.8, 2.2, 3), 1), say('cd', ['asked twice', 'asking writes', 'ask from outside', 'next'][beatOf(l, T4)], VIEW.one, HIGH)]; });

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ close: 0.05, pause: 8, press: 2 }); export const WITHIN = 0.2;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'close', label: 'fading of the clay', min: 0.01, max: 0.1, step: 0.01 }),
  Object.freeze({ id: 'pause', label: 'pause between questions', min: 4, max: 16, step: 2 }),
  Object.freeze({ id: 'press', label: 'push of the question', min: 1, max: 4, step: 0.5 })]);
const tidy = (st) => ({ close: Math.round(st.close * 100) / 100, pause: st.pause, press: st.press });
export const sizeText = (k) => (k > 9.99 ? 'more than 10' : V.num(k));
export function judge(state) {
  const { kept } = V.holdEnd(tidy(state)); const s = sizeText(kept);
  if (Math.abs(kept - 1) <= WITHIN + 1e-9) return { won: true, say: `Eight questions leave ${s} of the trace. What was dug out and what was washed back are nearly equal.` };
  if (kept < 1) return { won: false, say: `Eight questions leave ${s} of the trace: more is washed back than dug out. Let it fade less, wait less, or push harder.` };
  return { won: false, say: `The trace has grown to ${s} times its size: asking now writes more than fading takes. Go back a little.` };
}
export const readout = (state) => { const e = V.holdEnd(tidy(state)); return `size after eight questions ${sizeText(e.kept)}; dug out ${V.num(e.written)}, washed back ${V.num(e.washed)}`; };
export function holdLayout(state) { const e = V.holdEnd(tidy(state)); return bench('ch', e.kept, e.written, e.washed, `size ${sizeText(e.kept)}`); }
const chooseSet = set('ch', () => holdLayout(HOLD_START), (l) => heapLabs(l, 1, 1));
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Eight questions, no loss', goal: 'After eight questions, keep the trace within a fifth of its size.',
  judge, readout, layout: (state) => holdLayout(state), labels: () => heapLabs(0, 1, 1),
  camera: Object.freeze({ ...pose([CX + 1.5, VIEW.heaps.oLook[1], VIEW.heaps.oLook[2]], VIEW.heaps.ow + 2.4, VIEW.heaps.elev), phone: VIEW.heaps.o }),
});

export const SETS = Object.freeze({ paw: pawSet, ask: askSet, again: againSet, why: whySet, slow: slowSet, outside: outsideSet, size: sizeSet, rule: ruleSet, choose: chooseSet, brim: brimSet, baked: bakedSet, people: peopleSet, limits: limitsSet, coda: codaSet });
export { radiusOf, M };
