/** Film w19 (book gw): its scenes as pure functions of time, on ./w19-kit.js. Every gap, strip, pin and number is read from a run of the law. */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, TINT, RIG, during, cord, rig, gapText, pins, strips, baseline, measure, callipers, board, ground } from './w19-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w19-play.js';
import * as V from './w19-values.js';

const { L } = V; const n = V.num; const { EIGHT, SHARE, ODD, GAINS } = V;
const ramp = (l, a, b) => clamp01((l - a) / (b - a)); const go = (l, a, b) => ease(ramp(l, a, b)); const sum = (a) => a.reduce((s, v) => s + v, 0);
const note = (text, l, pos = [0, TOP + 0.13, 0.8], from = 0.5) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** The left end of every long cord. */
export const X0 = -2.4;
const hue = (m, e = 1) => range(m).map((i) => (i === m - 1 && e < 1 ? TINT.fresh : i === m - 1 ? TINT.fresh : TINT.old));
const dropOf = (e) => (e < 1 ? 0.75 * (1 - Math.min(1, e * 2.4)) ** 2 : 0);
/** How far a run has got at l when item m starts at starts[m - 2] and takes `took` seconds: [item on its way, e]. */
function progress(l, starts, took) { let m = 1; starts.forEach((s, i) => { if (l >= s) m = i + 2; }); return m === 1 ? [1, 1] : [m, ease(ramp(l, starts[m - 2], starts[m - 2] + took))]; }
/** How much the first piece of cord has been let go or stretched since it came. */
const pullOf = (gaps, run) => gaps[0] / run.u[0];
/** A run on the frame while item m comes. */
const onRig = (q, run, m, e, { k, reach, ...o }) => { const { gaps } = during(run, m, e); return { gaps, pieces: rig(q, { x0: X0, k, reach, gaps, tints: hue(gaps.length, e), pull: pullOf(gaps, run), drop: m > 1 ? dropOf(e) : 0, ...o }) }; };
/** A second cord between two hooks let into the slate. */
const onSlate = (q, gaps, k, y, o = {}) => { const x1 = X0 + k * sum(gaps); const hooks = [X0 - 0.05, x1 + 0.09].map((x, i) => ({ id: `${q}-peg${i}`, kind: 'bar', material: 'iron', channel: 1, tint: '#aab4bc', a: [x, y, -0.04], b: [x, y, 0.27], thick: 0.035, g: 8 })); return [...hooks, ...cord(q, { x0: X0, k, gaps, y, z: 0.2, tags: false, ...o }).pieces, { id: `${q}-loop`, kind: 'ring', material: 'thread', channel: 1, tint: TINT.old, pos: [x1 + 0.075, y, 0.2], radius: 0.05, thick: 0.02, g: 8 }]; };

// ---- a cord with rings ------------------------------------------------------------------------------------------------------------------------------
export const K1 = 4.2; export const WORDS = Object.freeze(['bread', 'salt', 'milk']);
const listOn = (q, words, x, y, o = {}) => words.map((w, i) => txt(`${q}-word${i}`, `${i + 1} ${w}`, [x, y - 0.42 * i, 0.02], { h: 0.26, align: 'left', ...o }));
const cordSet = set('co', (l) => { const [a, b] = SHARE.steps[1]; const s = l < 0.9 ? 1 : 1 - 0.16 * Math.sin(Math.PI * clamp01((l - 0.9) / 2.5)) ** 2 - (l > T5[1] ? 0.1 * Math.sin(Math.PI * clamp01((l - T5[1] - 0.4) / 2.2)) ** 2 : 0); const gaps = [a * s, b * s];
  return [ground('co'), ...board('co', 2.95, 4.9), ...rig('co', { x0: X0, k: K1, reach: 1, gaps, tints: [TINT.old, TINT.old], pull: 0.7 * s }), ...(l > T5[2] ? [txt('co-head', 'the list', [-0.75, TOP + 2.55, 0.02], { h: 0.2, align: 'left', ink: 'brass' }), ...listOn('co', WORDS.slice(0, 2), -0.75, TOP + 2.15)] : []), ...(l > T5[3] ? gapText('co', X0, K1, gaps, (v) => n(v), { h: 0.24, ink: 'gold', y: RIG.cord + 0.24 }) : [])]; },
  (l) => [note(l < T5[2] ? 'crimped: squeezed tight round the cord' : 'the word stands for a pattern of activity', l)]);

// ---- the strongest first ----------------------------------------------------------------------------------------------------------------------------
/** The moments at which the callipers close on the first, second, third choice: the falling row, then the rising one. */
export const SAID = Object.freeze({ fall: [T6[1] + 0.6, T6[2] + 0.4, T6[2] + 1.5], rise: [T6[5] - 0.9, T6[5] + 0.0, T6[5] + 0.8] });
const spanOf = (gaps, i, k = K1) => { const a = X0 + k * sum(gaps.slice(0, i)); return [a, a + k * gaps[i]]; };
const readSet = set('re', (l) => {
  const rising = l >= T6[4]; const q = rising ? 'rr' : 're'; const row = rising ? V.RISING : V.FALLING; const at = rising ? SAID.rise : SAID.fall; const order = L.recall(row); const said = order.filter((_, j) => l > at[j] + 0.35);
  const out = [ground('re'), ...board('re', 2.95, 4.9), ...rig(q, { x0: X0, k: K1, reach: 1, gaps: row, turn: 1.4, tints: row.map((_, i) => (said.includes(i + 1) ? TINT.done : TINT.old)), done: said }), ...gapText(q, X0, K1, row, (v) => n(v), { h: 0.22 }), txt('re-head', 'said', [-1.95, TOP + 2.1, 0.02], { h: 0.22, align: 'left', ink: 'brass' })];
  said.forEach((it, j) => out.push(txt(`${q}-said${j}`, WORDS[it - 1], [-0.75 + 1.2 * j, TOP + 2.1, 0.02], { h: 0.28, ink: 'gold' })));
  if (l > at[0] - 1 && l < at[2] + 1.1) { const from = l < at[0] ? 0 : l < at[1] ? 0 : 1; const u = l < at[1] - 0.45 ? 0 : l < at[1] ? go(l, at[1] - 0.45, at[1]) : l < at[2] - 0.45 ? 1 : 1 + go(l, at[2] - 0.45, at[2]); const i = Math.min(1, Math.floor(u)); const s0 = spanOf(row, order[i] - 1); const s1 = spanOf(row, order[i + 1] - 1); void from; out.push(...callipers('re', lerp(s0[0], s1[0], u - i), lerp(s0[1], s1[1], u - i))); }
  return out;
}, (l) => [note(l < T6[3] ? 'silenced: its own output switches it off' : 'three gaps of our choice; the whole is 1', l)]);

// ---- one factor -------------------------------------------------------------------------------------------------------------------------------------
export const COMES = Object.freeze({ factor: [T5[1] + 0.3, T5[1] + 2.6], where: [T6[1] + 0.4, T6[1] + 2.8], grow: [T5[3] + 0.1, T5[3] + 2.2] });
const factorSet = set('fa', (l) => {
  const e = go(l, ...COMES.factor); const on = l > COMES.factor[0]; const r = onRig('fa', SHARE, on ? 3 : 2, on ? e : 1, { k: K1, reach: 1 }); const y = TOP + 2.0;
  const out = [ground('fa'), ...board('fa', 2.95, 4.9), ...r.pieces, ...onSlate('fb', SHARE.steps[1], K1, y, { tints: [TINT.old, TINT.old], pull: 0.7 }), ...gapText('fb', X0, K1, SHARE.steps[1], (v) => n(v), { y: y + 0.22, z: 0.2, h: 0.22 }), txt('fa-was', 'before', [X0, y + 0.55, 0.02], { h: 0.2, align: 'left', ink: 'brass' }), txt('fa-now', on ? 'now' : 'whole: 1', [X0, TOP + 1.42, 0.02], { h: 0.2, align: 'left', ink: 'brass' })];
  if (!on || e === 1) out.push(...gapText('fa', X0, K1, r.gaps, (v) => n(v), { h: 0.22, ink: 'gold' }));
  if (l > T5[2]) out.push(txt('fa-x0', `x ${n(SHARE.w[2])}`, [X0 + K1 * 0.36, TOP + 1.42, 0.02], { h: 0.22, ink: 'gold' }), txt('fa-x1', `x ${n(SHARE.w[2])}`, [X0 + K1 * 0.85, TOP + 1.42, 0.02], { h: 0.22, ink: 'gold' })); return out;
}, (l) => [note(l < T5[3] ? 'above: the cord as it was, on two hooks' : `both ratios: ${n(SHARE.steps[1][0] / SHARE.steps[1][1])} · the cord grows thicker as it shrinks`, l)]);

// ---- no order can change ------------------------------------------------------------------------------------------------------------------------------
export const PROOF_AT = Object.freeze([T5[1] + 0.4, T5[3] + 0.2]);
const proofSet = set('pr', (l) => {
  const [m, e] = l < PROOF_AT[0] ? [3, 1] : l < PROOF_AT[1] ? [4, go(l, PROOF_AT[0], PROOF_AT[0] + 1.8)] : [5, go(l, PROOF_AT[1], PROOF_AT[1] + 0.9)]; const r = onRig('pr', SHARE, m, e, { k: K1, reach: 1 }); const lines = [['x > y', 0], ['w > 0', T5[1]], ['w x > w y', T5[2]]];
  const out = [ground('pr'), ...board('pr', 2.95, 4.9), ...r.pieces];
  if (e === 1) out.push(...gapText('pr', X0, K1, r.gaps, (v) => n(v), { h: 0.19, ink: 'gold', only: range(Math.min(r.gaps.length, 5)) })); out.push(...gapText('pl', X0, K1, r.gaps, (_, i) => 'xy'[i], { y: RIG.cord + 0.46, h: 0.24, only: [0, 1] }));
  lines.forEach(([t, at], i) => { if (l >= at) out.push(txt(`pr-line${i}`, t, [-1.95, TOP + 2.6 - 0.42 * i, 0.02], { h: 0.27, align: 'left', ink: i === 2 ? 'gold' : 'chalk' })); });
  if (l > T5[4]) out.push(txt('pr-apart', 'a factor each', [0.3, TOP + 2.6, 0.02], { h: 0.19, align: 'left', ink: 'brass' }), ...V.APART.map((v, i) => txt(`pr-turn${i}`, `${n(v.w, 1)} x ${n(v.from)} = ${n(v.to)}`, [0.3, TOP + 2.2 - 0.4 * i, 0.02], { h: 0.22, align: 'left', ink: 'wax' }))); return out;
}, (l) => [note(l < T5[4] ? 'x and y: any two older gaps' : 'x .49, y .21: not what the paper\'s rule allows', l)]);

// ---- where the factor comes from ------------------------------------------------------------------------------------------------------------------------
export const K5 = 1.18;
const whereSet = set('wh', (l) => {
  const on = l > COMES.where[0]; const e = go(l, ...COMES.where); const r = onRig('wh', EIGHT, on ? 3 : 2, on ? e : 1, { k: K5, reach: 3.6 }); const x = (v) => X0 + K5 * v; const y = TOP + 2.42; const left = EIGHT.S[2] - EIGHT.u[2];
  const out = [ground('wh'), ...board('wh', 3.1, 4.9), ...r.pieces, ...onSlate('wb', EIGHT.steps[1], K5, y, { tints: [TINT.old, TINT.old], pull: 1.4 }), measure('wh', 'm-before', x(0), x(EIGHT.S[1]), y - 0.2), txt('wh-before', `before ${n(EIGHT.S[1])}`, [x(EIGHT.S[1]) + 0.25, y, 0.02], { h: 0.2, align: 'left' })];
  if (l > T6[1] + 2.9 || l > T6[2]) out.push(measure('wh', 'm-now', x(0), x(EIGHT.S[2]), TOP + 1.62), txt('wh-now', `now ${n(EIGHT.S[2])}`, [x(1.76), TOP + 1.79, 0.02], { h: 0.2 }));
  if (l > T6[2]) out.push(measure('wh', 'm-old', x(0), x(left) - 0.02, TOP + 1.2, 0.03, TINT.old), measure('wh', 'm-new', x(left) + 0.02, x(EIGHT.S[2]), TOP + 1.2, 0.03, TINT.fresh), txt('wh-left', `old ${n(left)}`, [x(left / 2), TOP + 1.37, 0.02], { h: 0.2, ink: 'gold' }), txt('wh-u', 'u 1', [x(left + 0.5), TOP + 1.37, 0.02], { h: 0.2, ink: 'gold' }));
  if (l > T6[3]) out.push(txt('wh-law', l < T6[4] ? `w = ${n(left)} / ${n(EIGHT.S[1])} = ${n(EIGHT.w[2])}` : 'w = (now - u) / before', [0, TOP + 2.9, 0.02], { h: 0.24, ink: 'gold' })); return out;
}, (l) => [note(l < T6[2] ? 'the whole: from the post to the last ring' : l < T6[5] ? 'u: the newcomer\'s own gap · w: the one factor' : 'the new whole must be longer than u, so w is above nought', l)]);

// ---- for the first to lead --------------------------------------------------------------------------------------------------------------------------------
export const K6 = 1.72; export const SMALL_GAIN = 0.8;
const growSet = set('gr', (l) => {
  const on = l > COMES.grow[0]; const e = go(l, ...COMES.grow); const r = onRig('gr', EIGHT, on ? 2 : 1, on ? e : 1, { k: K6, reach: 2.45 }); const y = TOP + 2.05; const out = [ground('gr'), ...board('gr', 2.95, 4.9), ...r.pieces];
  if (!on || e === 1) out.push(...gapText('gr', X0, K6, r.gaps, (v) => n(v), { h: 0.22, ink: 'gold' }));
  if (l > T5[1]) { const f = SMALL_GAIN; out.push(...onSlate('gb', [f, 1], K6, y, { tints: [TINT.old, TINT.fresh], pull: f }), ...gapText('gb', X0, K6, [f, 1], (v) => n(v), { y: y + 0.22, z: 0.2, h: 0.22 }), txt('gr-if', `if the whole gained only ${n(SMALL_GAIN)}`, [X0, y + 0.58, 0.02], { h: 0.19, align: 'left', ink: 'brass' }), txt('gr-lead', 'the second leads', [X0, y - 0.33, 0.02], { h: 0.19, align: 'left' })); }
  if (on && e === 1) out.push(txt('gr-first', 'the first leads', [X0, TOP + 1.22, 0.02], { h: 0.19, align: 'left', ink: 'gold' })); return out;
}, (l) => [note(l < T5[2] ? 'equal attention: each enters with the same strength' : 'the paper does not spell this out; it follows from its rules', l)]);

// ---- a ceiling ----------------------------------------------------------------------------------------------------------------------------------------------
export const K8 = 0.55; const slot = (i, k = 0.52, x0 = -1.8) => x0 + k * i;
export const RULE_AT = Object.freeze([0, 1, 2, 3].map((i) => T5[1] + 0.4 + 1.25 * i));
const ruleSet = set('ru', (l) => {
  const [m, e] = progress(l, RULE_AT, 1.0); const r = onRig('ru', EIGHT, m, e, { k: K8, reach: 8, stop: 8 }); const shown = RULE_AT.filter((t) => l > t + 1.05).length; const y0 = TOP + 1.6; const up = 0.8; const xs = range(4).map((i) => -1.35 + 0.95 * i);
  const out = [ground('ru'), ...board('ru', 2.95, 4.9), ...r.pieces, pins('ru', X0, K8, EIGHT.S.slice(0, shown + 1)), txt('ru-top', 'ceiling 8', [X0 + K8 * 8 + 0.6, RIG.cord + 0.1, RIG.z], { h: 0.18, align: 'right', ink: 'gold' }), txt('ru-head', 'gain of the whole', [2.2, TOP + 2.84, 0.02], { h: 0.18, align: 'right', ink: 'brass' }), baseline('ru', -2.05, 2.2, y0), baseline('ru', -2.05, 2.2, y0 + up, 'one', '#ffcf5a'), txt('ru-1', '1', [-2.2, y0 + up, 0.02], { h: 0.2, ink: 'gold' }),
    ...strips('ru', xs, y0, GAINS.slice(0, shown), up, { tints: GAINS.map((v) => (v > 1 ? TINT.first : TINT.fresh)), thick: 0.1, names: false, label: false }), ...GAINS.slice(0, shown).map((v, i) => txt(`ru-g${i}`, n(v), [xs[i], y0 - 0.15, 0.06], { h: 0.19 }))];
  if (l > T5[3]) range(l > T5[4] ? 4 : 2).forEach((i) => out.push(txt(`ru-w${i}`, `x ${n(EIGHT.w[i + 1])}`, [xs[i], y0 - 0.39, 0.02], { h: 0.19, ink: 'gold' }))); return out;
}, (l) => [note(l < T5[2] ? 'pins: where the cord ended after each word' : 'white: the gain · gold: the factor for the old', l)]);

// ---- eight, one bow ----------------------------------------------------------------------------------------------------------------------------------------
export const BOW = Object.freeze({ y0: TOP + 1.3, up: 1.18 });
const bowSet = set('bo', (l) => {
  const starts = [6, 7, 8].map((m) => 0.2 + 0.6 * (m - 6)); const m = l < starts[0] ? 5 : l < starts[1] ? 6 : l < starts[2] ? 7 : 8; const e = m === 5 ? 1 : go(l, starts[m - 6], starts[m - 6] + 0.5); const r = onRig('bo', EIGHT, m, e, { k: K8, reach: 8, stop: 8 }); const xs = range(8).map((i) => slot(i)); const grown = go(l, 2.0, 2.7);
  const lit = l > T6[1] ? (l < T6[2] ? [V.LOW] : l < T6[3] ? [2, 3] : l < T6[4] ? [3, 4] : l < T6[5] ? [5, 6, 7, 8] : []) : [];
  const out = [ground('bo'), ...board('bo', 3.0, 4.9), ...r.pieces.map((p) => p), baseline('bo', -2.15, 2.2, BOW.y0)];
  if (l > 2.0) out.push(...strips('bo', xs, BOW.y0, EIGHT.x.map((v) => v * grown), BOW.up, { label: grown === 1, thick: 0.09, tints: EIGHT.x.map((_, i) => (i + 1 === V.LOW ? TINT.low : lit.includes(i + 1) ? TINT.fresh : TINT.old)), ink: EIGHT.x.map((_, i) => (lit.includes(i + 1) ? 'gold' : 'chalk')) }));
  if (l > T6[2] && l < T6[4]) { const g = l < T6[3] ? 1 : 2; out.push(txt('bo-gain', `gain ${n(GAINS[g])} ${GAINS[g] > 1 ? '> 1' : '< 1'}`, [0, TOP + 2.9, 0.02], { h: 0.2, ink: 'gold' })); }
  if (l > T6[5]) out.push(txt('bo-said', `said ${V.ORDER.join(' ')}`, [0, TOP + 2.9, 0.02], { h: 0.22, ink: 'gold' })); return out;
}, (l) => [note(l < T6[2] ? 'the same numbers: strips here, gaps on the cord' : 'each strip: the gap after all eight are on', l)]);

// ---- people and monkeys --------------------------------------------------------------------------------------------------------------------------------------
export const STROKES = Object.freeze([[[0.75, 1.75], [1.35, 2.7]], [[1.35, 2.7], [1.95, 1.75]], [[1.95, 1.75], [0.75, 1.75]]]);
const peopleSet = set('pe', (l) => {
  const late = l > T5[3]; const q = 'pe'; const y0 = TOP + 1.4; const k = late ? 0.29 : 0.52; const x0 = late ? -2.1 : -1.8; const picks = V.ORDER.slice(0, Math.max(0, Math.min(8, Math.floor((l - 0.9) / 0.85)))); const xs = range(8).map((i) => slot(i, k, x0)); const third = (i) => (i > 4 ? 'last' : i < 2 ? 'first' : 'middle');
  const out = [ground(q), ...board(q, 2.95, 4.9), ...rig(q, { x0: X0, k: K8, reach: 8, stop: 8, turn: 3, gaps: EIGHT.x, tints: EIGHT.x.map((_, i) => (picks.includes(i + 1) ? TINT.done : TINT.old)), done: picks }), baseline(q, x0 - 0.2, xs[7] + 0.2, y0), ...strips(q, xs, y0, EIGHT.x, 1.05, { label: false, thick: late ? 0.07 : 0.09, tints: EIGHT.x.map((_, i) => ({ last: TINT.first, first: TINT.fresh, middle: TINT.done })[third(i)]) })];
  if (l > T5[1] && !late) out.push(...[['first', 0.5, 'next'], ['middle', 3, 'worst'], ['last', 6, 'best']].map(([w, i, r]) => txt(`${q}-${w}`, r, [slot(i, k, x0), TOP + 2.76, 0.02], { h: 0.22, ink: 'gold' })));
  if (late) { const order = V.FALLING; const drawn = l > T5[4] ? go(l, T5[4], T5[4] + 1.0) * 3 : 0; const done = range(3).filter((i) => drawn > i);
    out.push(txt(`${q}-shape`, 'a shape to copy', [1.35, TOP + 2.86, 0.02], { h: 0.17, ink: 'brass' }), { id: `${q}-model`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#59626a', paths: STROKES.map((p) => p.map(([x, y]) => [x, TOP + y - 0.05, 0.02])), thick: 0.012, g: 30, float: 'a shape on the slate' }, ...strips('pm', [0.8, 1.35, 1.9], TOP + 1.12, order, 0.75, { label: false, names: false, thick: 0.07, tints: [TINT.first, TINT.first, TINT.first] }));
    if (done.length) out.push({ id: `${q}-drawn`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#ffcf5a', paths: done.map((i) => { const [a, b] = STROKES[i]; const u = Math.min(1, drawn - i); return [[a[0], TOP + a[1] - 0.05, 0.05], [lerp(a[0], b[0], u), TOP + lerp(a[1], b[1], u) - 0.05, 0.05]]; }), thick: 0.026, g: 30, float: 'chalk strokes on the slate' }); }
  return out;
}, (l) => [note(l < T5[3] ? 'strips: the model\'s bow; the measured curves are not drawn' : 'three strips for three strokes: our drawing, not data', l)]);

// ---- a row that turns twice --------------------------------------------------------------------------------------------------------------------------------------
export const K10 = 2.4; export const ODD_AT = Object.freeze(range(13).map((i) => T6[1] + 0.2 + 0.34 * i)); export const UP10 = 5.4;
const oddSet = set('od', (l) => {
  const [m, e] = progress(l, ODD_AT, 0.3); const r = onRig('od', ODD, m, e, { k: K10, reach: 1.8, stop: 1.8, tags: false, size: 0.8 }); const y0 = TOP + 1.36; const xs = range(14).map((i) => slot(i, 0.325, -2.1)); const grown = go(l, T6[2] + 1.0, T6[2] + 1.7);
  const out = [ground('od'), ...board('od', 3.0, 4.9), ...r.pieces, baseline('od', -2.3, 2.3, y0)]; const seen = V.ODD.x.map((v) => v * grown); const mark = [[0, 3], [1, 3], ...(l > T6[3] ? [[9, 4], [13, 3]] : [])];
  if (l > T6[2] + 0.9) out.push(...strips('od', xs, y0, seen, UP10, { label: false, thick: 0.075, h: 0.17, tints: seen.map((_, i) => (i === 9 && l > T6[3] ? TINT.low : TINT.old)) }));
  if (grown === 1) mark.forEach(([i, d]) => out.push(txt(`od-m${i}`, n(ODD.x[i], d), [xs[i] + (i === 0 ? -0.05 : i === 1 ? 0.14 : 0), y0 + UP10 * ODD.x[i] + (i === 0 ? 0.17 : 0.17), 0.09], { h: 0.18, ink: 'gold' })));
  if (l > T6[4]) out.push(...[['up', 0], ['down', 5], ['up again', 12]].map(([t, i], j) => txt(`od-way${j}`, t, [slot(i, 0.325, -2.1), TOP + 2.88, 0.02], { h: 0.18, ink: 'brass' }))); return out;
}, (l) => [note(l < T6[2] ? 'ceiling 1.8, a fifth each time; the newcomers\' law is the paper\'s' : l < T6[5] ? 'strips drawn larger than the gaps; tenth and fourteenth to scale' : 'its equation (13); it may hold a further condition', l)]);

// ---- when one bow is safe -----------------------------------------------------------------------------------------------------------------------------------------------
const enoughSet = set('en', (l) => {
  const y0 = TOP + 0.62; const up = 0.72; const u = go(l, 0.6, 1.9); const v = go(l, T4[3] - 0.0, T4[3] + 0.9); const xa = range(7).map((i) => -2.05 + 0.25 * i); const xb = range(13).map((i) => 0.12 + 0.17 * i); const tint = (a) => a.map((s) => (s > 1 ? TINT.first : TINT.fresh));
  const out = [ground('en'), ...board('en', 3.0, 5.1), baseline('en', -2.3, -0.35, y0, 'b0'), baseline('en', -2.3, -0.35, y0 + up, 'o0', '#ffcf5a'), txt('en-1', '1', [-2.4, y0 + up, 0.02], { h: 0.2, ink: 'gold' }), txt('en-ha', 'eight equal', [-1.3, TOP + 2.56, 0.02], { h: 0.19, ink: 'brass' }), txt('en-law', 'steps of whole / newcomer', [0, TOP + 2.88, 0.02], { h: 0.2 }),
    ...strips('ea', xa, y0, V.EVEN_STEPS.map((s) => s * u), up, { label: false, names: range(7).map((i) => i + 2), thick: 0.06, tints: tint(V.EVEN_STEPS) })];
  if (l > T4[1]) out.push(txt('en-abo', 'above 1: goes down', [-1.3, TOP + 2.2, 0.02], { h: 0.17, ink: 'gold' }), txt('en-bel', 'below: goes up', [-0.95, y0 + 0.92 * up + 0.3, 0.02], { h: 0.16 }));
  if (l > T4[3]) out.push(baseline('en', 0, 2.3, y0, 'b1'), baseline('en', 0, 2.3, y0 + up, 'o1', '#ffcf5a'), txt('en-hb', 'the other list', [1.15, TOP + 2.56, 0.02], { h: 0.19, ink: 'brass' }), ...strips('eb', xb, y0, V.ODD_STEPS.map((s) => s * v), up, { label: false, names: false, thick: 0.05, tints: tint(V.ODD_STEPS) })); return out;
}, (l) => [note(l < T4[2] ? 'x before > x now is the same as: this step > 1' : 'enough, not needed; our own remark', l)]);

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'M', label: 'ceiling M: how long the whole may get', min: 4, max: 12, step: 2 }, { id: 'theta', label: 'theta: share of the way that stays open', min: 0.7, max: 0.9, step: 0.1 }, { id: 'guess', label: 'Guess: which ring will stand lowest?', min: 1, max: 7, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ M: 8, theta: 0.8, guess: 1 }); export const KH = 4.4 / 12;
const tidy = (st) => ({ M: Math.round(st.M / 2) * 2, theta: Math.round(st.theta * 10) / 10 }); export const right = (st) => V.holdLow(tidy(st)).ties.includes(Math.round(st.guess));
export const readout = (st) => { const s = tidy(st); const g = L.growths(V.holdRun(s).S); return `first steps: ${g.slice(0, 3).map((v) => n(v)).join(', ')} · newcomer: 1`; };
export function judge(st) {
  const s = tidy(st); const { ties } = V.holdLow(s); const { x } = V.holdRun(s);
  if (!right(st)) return { won: false, say: 'Not so. Count the steps that are longer than 1. Each of them puts a newcomer below the one before.' };
  if (ties.length > 1) return { won: true, say: `Right: rings ${ties.join(' and ')} share it, ${n(x[ties[0] - 1], 3)} each. The first step is exactly 1.` };
  const c = ties[0] - 1; return { won: true, say: c ? `Right: ring ${ties[0]}, ${n(x[c], 3)}. ${c === 1 ? 'One step is' : `${c} steps are`} longer than 1, and then no more.` : `Right: ring 1, ${n(x[0], 3)}. No step is longer than 1, so the first never leads.` };
}
export const HOLD_AT = Object.freeze(range(6).map((i) => 0.3 + 0.42 * i));
export function holdLayout(st, time) {
  const s = tidy(st); const run = V.holdRun(s); const q = 'ch'; const go1 = right(st) && time !== undefined; const [m, e] = go1 ? progress(time, HOLD_AT, 0.36) : [1, 1]; const { gaps } = during(run, m, e); const y0 = TOP + 1.42; const up = 0.31; const all = go1 && time > HOLD_AT[5] + 0.45; const { ties } = V.holdLow(s); const xs = range(7).map((i) => slot(i, 0.6, -1.8));
  const out = [ground(q, 3.2), ...board(q, 3.0, 4.9), ...rig(q, { x0: X0, k: KH, reach: 12, stop: s.M, gaps, tags: false, size: 0.8, tints: hue(gaps.length, e), pull: Math.max(0.3, Math.min(3, pullOf(gaps, run))), drop: m > 1 ? dropOf(e) : 0 }), pins(q, X0, KH, run.S), baseline(q, -2.15, 2.15, y0), txt(`${q}-top`, `M ${s.M}`, [X0 + KH * s.M + 0.53, RIG.cord + 0.02, RIG.z + 0.1], { h: 0.18, ink: 'gold' }),
    ...(go1 ? [] : [txt(`${q}-one`, '1', [X0 + KH / 2, RIG.cord + 0.18, RIG.z], { h: 0.2, ink: 'gold' }), txt(`${q}-ask`, 'which will stand lowest?', [0, TOP + 2.1, 0.02], { h: 0.22, ink: 'brass' })])];
  if (all) out.push(...strips(q, xs, y0, run.x, up, { d: 2, thick: 0.1, h: 0.18, names: false, tints: run.x.map((_, i) => (ties.includes(i + 1) ? TINT.low : TINT.old)), ink: run.x.map((_, i) => (ties.includes(i + 1) ? 'gold' : 'chalk')) }));
  range(7).forEach((i) => out.push(txt(`${q}-no${i + 1}`, String(i + 1), [xs[i], y0 - 0.14, 0.03], { h: 0.18, ink: all && ties.includes(i + 1) ? 'gold' : 'brass' }))); return out;
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('the first gap is 1, like every newcomer\'s', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Which ring stands lowest?', goal: 'Turn the two screws. Pins show where the cord will end each time. Then say which of seven equal rings will stand lowest. A right guess lets them come.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: [0.03, 0, 0], span: 6 } },
});

// ---- what each word rests on -----------------------------------------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['paper', 'one factor, a ceiling', 'largest first is assumed', 1], ['measured', 'recall 1962, strokes 2002', 'by others, not by these rules', 2], ['open', 'how cells find the factor', 'STORE networks: one later answer', 3], ['ours', 'cord, settings, safe condition', 'and the row that turns twice', 4]].map(Object.freeze));
const testedSet = set('ts', (l) => {
  const out = [ground('ts'), ...board('ts', 2.95, 5.2)]; LINES.forEach(([k, a, b, beat], i) => { if (l < T5[beat] + 0.3) return; const y = TOP + 2.66 - i * 0.6; out.push({ id: `ts-${k}-tag`, kind: 'slab', material: 'stone', channel: 2, tint: ['#5c5a8a', '#33646b', '#6a5a2c', '#8a4a30'][i], pos: [-1.8, y, 0.02], size: [1.2, 0.34, 0.12], g: 60 }, txt(`ts-${k}-t`, k, [-1.8, y, 0.24], { h: 0.2 }), txt(`ts-${k}-a`, a, [-1.0, y + 0.11, 0.02], { h: 0.185, align: 'left', ink: 'gold' }), txt(`ts-${k}-b`, b, [-1.0, y - 0.16, 0.02], { h: 0.165, align: 'left' })); }); return out;
}, (l) => [note(l < T5[3] ? 'errors in recall need more than one row of strengths' : 'we do not judge the promise of one bow as printed', l)]);

const codaSet = set('cd', (l) => { const s = 1 - 0.09 * (1 - Math.cos(l * 1.1)); const gaps = EIGHT.x.map((v) => v * s); return [ground('cd'), ...board('cd', 2.95, 4.9), ...rig('cd', { x0: X0, k: K8, reach: 8, stop: 8, gaps, pull: s, tints: gaps.map((_, i) => (i === 0 ? TINT.first : TINT.old)) }), txt('cd-one', 'one factor', [0, TOP + 2.3, 0.02], { h: 0.32, ink: 'gold' }), txt('cd-all', 'for all the past', [0, TOP + 1.85, 0.02], { h: 0.26 })]; });

export const SETS = Object.freeze({ cord: cordSet, read: readSet, factor: factorSet, proof: proofSet, where: whereSet, grow: growSet, rule: ruleSet, bow: bowSet, people: peopleSet, odd: oddSet, enough: enoughSet, choose: chooseSet, tested: testedSet, coda: codaSet });
