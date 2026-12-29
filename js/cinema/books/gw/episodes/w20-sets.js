/** Film w20 (book gw): its scenes as pure functions of time, on ./w20-kit.js. Every store, dab, bar and number is read from a run of the law. */
import { set as plainSet, lab, win, ease, clamp01, range, TOP, lerp, TINT, beats, clock, machine, say, block, large, chart, CHART, on, LEFT, curve } from './w20-kit.js';
import { pose, VIEW, T4, T5, T6 } from './w20-play.js';
import * as V from './w20-values.js';

const { pair, ratio, whole, num, pct } = V;
const go = (l, a, b) => ease(clamp01((l - a) / (b - a)));
/** The notes' point lies far behind the machine: so it stands over the foot of the picture on a wide screen and under the machine on a phone. */
const NOTE_AT = [0, -6.15, -10];
const note = (text, l, from = 0.5) => lab('brk', text, NOTE_AT, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** While the chapter's title stands over the picture (to CARD seconds) nothing to be read stands behind it: high lines wait. */
export const CARD = 3.4; const HIGH = TOP + 2.48; export const underCard = (pieces) => pieces.filter((p) => !(p.kind === 'text' && p.pos[1] > HIGH));
const set = (q, layout, labels) => plainSet(q, (l) => (l < CARD ? underCard(layout(l)) : layout(l)), labels);
const HEAD = 2.7; const slowed = (F, k) => `${F} a second, ${k}x slower`; const per = (n, F) => `${whole(ratio(n, F))} %`;
const six = (q, F, n = 6) => [say(`${q}-large-title`, `dab ${n}, drawn large`, 2.42), ...large(q, [pair(F).broad.given[n - 1], pair(F).fine.given[n - 1]], per(n, F))];

/** The trains the scenes play: when each dab lands (film seconds), how long a round takes, how long the tips rest after it. */
export const TRAIN = Object.freeze({
  first: { F: 40, times: [T5[2] + 0.4], period: 1.4, stay: 1.9 }, rule: { F: 2, times: [T6[1] - 0.2, 17.5], period: 2.5, stay: 6.7 },
  slow: { F: 2, times: beats(2.8, 1, 6), period: 1 }, ten: { F: 10, times: beats(1.2, 0.8, 6), period: 0.8 }, burst: { F: 23, times: beats(11.6, 14 / 23, 6), period: 14 / 23 },
  forty: { F: 40, times: [...beats(0.9, 0.4, 6), ...beats(7.4, 0.2, 18)], period: 0.4, stay: { 6: 4.1 } }, settle: { F: 40, times: beats(0.9, 0.2, 60), period: 0.2 }, again: { F: 40, times: beats(14.4, 0.15, 24), period: 0.15 },
  equal: { F: V.EQUAL.six, times: beats(0.9, 10 / V.EQUAL.six, 6), period: 10 / V.EQUAL.six }, hundred: { F: 100, times: beats(0.7, 0.2, 34), period: 0.2 },
  sums: { F: 40, times: [...beats(0.5, 0.15, 6), ...beats(3.3, 0.1, 14)], period: 0.4 }, longer: { F: 40, u: 0.1, times: beats(0.6, 0.15, 26), period: 0.15 },
  real: { F: 2, times: beats(1.2, 0.5, 6), period: 0.5 }, cells: { F: 23, times: beats(11, 10 / 23, 6), period: 10 / 23 }, tested: { F: 10, times: beats(0.9, 1, 14), period: 1 }, coda: { F: 40, times: beats(T4[1], 0.4, 6), period: 0.4 },
});
export const clockOf = (name, l) => clock(l, TRAIN[name].times, TRAIN[name]); const runs = (name) => pair(TRAIN[name].F, TRAIN[name].u);
const rig = (q, name, l) => machine(q, clockOf(name, l), runs(name));
/** Two trains in one scene, on a fresh strip: the first dabs fade before the change, the brushes wait on the pads. */
export const SWAP = Object.freeze({ quick: 10.3, settle: 13.6, cells: 10.3 });
const two = (q, a, b, l, at) => { if (l >= at) return rig(q, b, l); const k = 1 - clamp01((l - at + 0.7) / 0.5); return rig(q, a, l).filter((p) => k > 0.02 || !p.id.includes('-dab-')).map((p) => (k < 1 && p.id.includes('-dab-') ? { ...p, alpha: k } : p)); };

// ---- the first dab --------------------------------------------------------------------------------------------------------------------------------
const firstSet = set('fi', (l) => [...rig('fi', 'first', l), ...(l > T5[1] ? [say('fi-key1', 'red: the broad tip', HEAD, { ink: 'gold' })] : []), ...(l > T5[1] ? [say('fi-key2', 'blue: the fine tip', HEAD - 0.26, { ink: 'ice' })] : []), ...(l > T5[4] ? large('fi', [V.U.broad, V.U.fine], `${num(V.FIRST, 1)} %`) : l > T5[2] ? [say('fi-u1', `gives ${num(V.U.broad)} of its ink`, 2.16, { ink: 'gold' }), say('fi-u2', `gives ${num(V.U.fine)} of its ink`, 1.9, { ink: 'ice' })] : [])],
  (l) => [note(l < T5[1] ? 'bamboo handle, brass collar, hair, as in a real brush' : l < T5[2] ? 'in a real brush the stain would stay; here pale means empty' : l < T5[3] ? 'only the tips differ: one blunt, one pointed; the hair holds the same' : 'on blotting paper more ink makes a larger stain; the lanes are ours', l)]);

// ---- the rule -------------------------------------------------------------------------------------------------------------------------------------
export const RULES = Object.freeze([[CARD, 'R: in the hair before a dab', 'chalk'], [T6[1], 'given: u R', 'gold'], [T6[2], 'left: (1 - u) R', 'chalk'], [T6[4], 'after a pause: missing x e', 'ice'], [T6[5], 'next: 1 - (1 - (1 - u) R) e', 'gold']]);
const ruleSet = set('ru', (l) => [...rig('ru', 'rule', l), ...RULES.flatMap(([t, text, ink], i) => (l > t ? [say(`ru-row${i}`, text, 2.72 - 0.235 * i, { ink })] : []))],
  (l) => [note(l < T6[2] ? 'broad: u = .30; fine: u = .18' : l < T6[3] ? 'the hair now: broad .70, fine .82' : l < T6[4] ? 'no brush refills in the air: the wet pad is ours, and does it here' : 'e = exp(-pause / .87 s); here a pause of half a second: e = .56', l)]);

// ---- two a second, ten, 23 ------------------------------------------------------------------------------------------------------------------------
const holds = (q, F, y = 2.42) => [say(`${q}-r1`, `before dab 6: ${num(pair(F).broad.before[5], 3)}`, y, { ink: 'gold' }), say(`${q}-r2`, `before dab 6: ${num(pair(F).fine.before[5], 3)}`, y - 0.26, { ink: 'ice' })];
const slowSet = set('sl', (l) => [...rig('sl', 'slow', l), say('sl-head', slowed(2, 2), HEAD), ...(l > T5[3] ? six('sl', 2) : l > T5[2] ? holds('sl', 2) : [])],
  (l) => [note(l < T5[2] ? 'the pad fills quickly at first, then ever slower' : l < T5[4] ? 'the number under each pair counts the dabs' : 'at one dab every 15 seconds the law gives 166.5', l)]);
const quickSet = set('qu', (l) => { const out = [...two('qu', 'ten', 'burst', l, SWAP.quick), say('qu-head', l < SWAP.quick ? slowed(10, 8) : slowed(23, 14), HEAD)];
  if (l > T6[2] && l < SWAP.quick - 0.2) out.push(...six('qu', 10)); if (l > T6[5]) out.push(...six('qu', 23)); else if (l > T6[4]) out.push(...holds('qu', 23)); return out; },
(l) => [note(l < T6[3] ? 'full hair at first, for both' : l < T6[5] ? '23 a second: the beat of the test bursts in the experiment' : 'given: .30 of .258 against .18 of .446', l)]);

// ---- forty ----------------------------------------------------------------------------------------------------------------------------------------
const plot = (q, F, l, k, count, u, words = 'broad gives more') => [say(`${q}-chart-a`, words, 2.44, { x: -1.4, ink: 'gold' }), ...chart(q, (n) => ratio(n, F, u), k, count)];
const fortySet = set('fo', (l) => { const c = clockOf('forty', l); const stopped = l > TRAIN.forty.times[5] + 0.2 && l < T5[2]; const out = [...rig('fo', 'forty', l), say('fo-head', stopped ? '40 a second, clock stopped' : slowed(40, l < T5[2] ? 16 : 8), HEAD)];
  if (l > T5[1] && l < T5[2]) out.push(...six('fo', 40)); if (l > T5[2]) out.push(...plot('fo', 40, l, c.k, 24, undefined, l > T5[4] ? `in the end ${whole(V.REST.ratio)} %` : undefined)); return out; },
(l) => [note(l < T5[2] ? 'real time: six dabs in an eighth of a second' : 'one bar a pair; the line is the fine dab, 100 percent', l)]);

// ---- why ------------------------------------------------------------------------------------------------------------------------------------------
export const GIVEN = Object.freeze({ x: (n) => LEFT + 0.12 + 0.128 * (n - 1), y: (g) => 1.78 + 2.6 * g });
const line = (q, id, run, upTo, tint) => (upTo < 2 ? [] : [{ id: `${q}-curve-${id}`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint, paths: [range(upTo).map((i) => on(GIVEN.x(i + 1), GIVEN.y(run.given[i]), 0.03))], thick: 0.016, g: 40, float: 'a line on the slate' }]);
const settleSet = set('se', (l) => { const out = [...two('se', 'settle', 'again', l, SWAP.settle), say('se-head', slowed(40, l < SWAP.settle ? 8 : 6), HEAD)]; const { broad, fine, pause } = V.REST;
  if (l < SWAP.settle) { if (l > T6[1]) out.push(say('se-eq', 'u R = (1 - e)(1 - (1 - u) R)', 2.44, { ink: 'gold' })); if (l > T6[2]) out.push(say('se-p', `1 - e = ${num(pause, 4)}`, 2.18)); if (l > T6[3]) out.push(say('se-d', `dabs: ${num(V.U.broad * broad, 4)} and ${num(V.U.fine * fine, 4)}`, 1.92)); return out; }
  const { k } = clockOf('again', l); const run = pair(40); return [...out, { id: 'se-curve-base', kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#aab4bc', paths: [[on(LEFT, 2.62, 0.02), on(LEFT, 1.76, 0.02), on(0.5, 1.76, 0.02)]], thick: 0.009, g: 20, float: 'lines on the slate' }, ...line('se', 'broad', run.broad, k, '#ff8a5c'), ...line('se', 'fine', run.fine, k, '#6d9dff'), say('se-c', 'ink of each dab', 2.44, { x: -1.4 })]; },
(l) => [note(l < T6[1] ? 'the hair hardly changes any more' : l < T6[2] ? 'missing after a dab: 1 - (1 - u) R' : l < T6[4] ? `hair before a dab, at rest: broad ${num(V.REST.broad)}, fine ${num(V.REST.fine)}` : 'the lines cross between the 4th and the 5th dab', l)]);

// ---- equal, a hundred -----------------------------------------------------------------------------------------------------------------------------
const equalSet = set('eq', (l) => [...rig('eq', 'equal', l), say('eq-head', slowed(num(V.EQUAL.six), 10), HEAD), ...(l > T4[2] ? [say('eq-five', `5th dabs: at ${num(V.EQUAL.five)}`, 2.42), say('eq-six', `6th dabs: at ${num(V.EQUAL.six)}`, 2.16, { ink: 'gold' }), say('eq-low', `the lowest, 8th: ${num(V.LOWEST)}`, 1.9)] : l > T4[1] ? six('eq', V.EQUAL.six) : [])],
  (l) => [note(l < T4[2] ? 'the slower the beat, the larger the sixth ratio' : l < T4[3] ? 'the first four broad dabs are the longer ones at every beat' : 'computed for the first 40 dabs', l)]);
const hundredSet = set('hu', (l) => { const c = clockOf('hundred', l); return [...rig('hu', 'hundred', l), say('hu-head', slowed(100, 20), HEAD), ...plot('hu', 100, l, c.k, 34, undefined, l > T4[1] ? `dab ${V.deepest(100).n}: ${whole(V.deepest(100).per)} %` : undefined)]; },
  (l) => [note(l < T4[2] ? 'the measurements end at 40 a second: this is the law alone' : 'one bar a pair; the line is the fine dab, 100 percent', l)]);

// ---- the total ------------------------------------------------------------------------------------------------------------------------------------
export const SUMS = Object.freeze({ k: 2.1, y: { broad: 2.16, fine: 1.86 }, h: 0.2 });
const sumsSet = set('su', (l) => { const c = clockOf('sums', l); const n = Math.max(1, c.k); const b = V.BOOKS(n); const out = [...rig('su', 'sums', l)];
  if (c.k) { out.push(say('su-head', `after dab ${n}: ${whole(b.per)} %`, 2.42)); for (const kind of ['broad', 'fine']) { const y = SUMS.y[kind]; const m = LEFT + SUMS.k * b[kind].missing; const e = LEFT + SUMS.k * b[kind].sum; out.push(block(`su-sum-${kind}a`, LEFT, m, y - SUMS.h / 2, y + SUMS.h / 2, TINT[kind])); if (e - m > 0.004) out.push(block(`su-sum-${kind}b`, m, e, y - SUMS.h / 2, y + SUMS.h / 2, TINT[`${kind}Pale`])); } }
  if (l > T6[2]) out.push(say('su-key', 'full: missing, pale: back', HEAD)); return out; },
(l) => [note(l < T6[2] ? `after 1, 6, 20, 60 dabs: ${num(V.FIRST, 1)}, ${[6, 20, 60].map((n) => whole(V.BOOKS(n).per)).join(', ')}` : l < T6[4] ? 'both were full at first, and one recovery time holds for both' : l < T6[5] ? 'u + (1 - u) e D grows with u and with D, for D below 1' : 'missing + brought back = all ink given, dab by dab', l)]);

// ---- other parts ----------------------------------------------------------------------------------------------------------------------------------
export const COLS = Object.freeze({ x: (i) => LEFT + 0.26 + 0.52 * i, y: 1.98, k: 0.021 });
const longerSet = set('lo', (l) => { const c = clockOf('longer', l); const out = rig('lo', 'longer', l); if (l < T5[2]) return [...out, say('lo-head', slowed(40, 6), HEAD), ...plot('lo', 40, l, c.k, 26, 0.1)];
  out.push(say('lo-head', 'dabs behind, by finer part', HEAD)); V.PARTS.forEach((p, i) => { const x = COLS.x(i); const up = go(l, T5[2] + 0.05 * i, T5[2] + 0.6 + 0.05 * i); const top = COLS.y + COLS.k * p.count * up; if (up > 0.02) out.push(block(`lo-col-${i}`, x - 0.13, x + 0.13, COLS.y, top, i < 2 ? '#ff8a5c' : '#6d9dff')); out.push(say(`lo-u${i}`, num(p.u, 1), 1.84, { x, align: 'center' })); if (up > 0.9) out.push(say(`lo-n${i}`, String(p.count), top + 0.12, { x, align: 'center', ink: 'gold' })); }); return out; },
(l) => [note(l < T5[2] ? 'a bar down: the broader dab is the smaller one' : l < T5[4] ? 'our guess: the paper read lengths off a logarithmic axis' : `lowest: ${whole(V.PARTS[1].low.per)} percent for .2, ${whole(V.PARTS[3].low.per)} for .4, ${whole(V.PARTS[5].low.per)} for .6`, l)]);

// ---- the hold -------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'F', label: 'Beat: dabs a second', min: 2, max: 60, step: 1 }, { id: 'guess', label: 'Guess: longer sixth dab: 1 broad, 2 fine, 3 equal', min: 1, max: 3, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ F: 40, guess: 1 }); const tidy = (st) => ({ F: Math.round(st.F), guess: Math.round(st.guess) });
export const right = (st) => tidy(st).guess === V.verdict(tidy(st).F);
export const readout = (st) => `six dabs at ${tidy(st).F} a second`;
export function judge(st) {
  const { F, guess } = tidy(st); const r = num(ratio(6, F), 1); const [a, b] = [pair(F).broad.before[5], pair(F).fine.before[5]].map((v) => num(v));
  if (right(st)) return { won: true, say: V.verdict(F) === 3 ? `Right: ${r} percent, equal to half a percent. The exact beat is ${num(V.EQUAL.six)} a second.` : `Right: the broad one is ${r} percent of the fine. Before dab six they held ${a} and ${b}.` };
  return { won: false, say: guess === 3 ? 'Not equal at this beat. Is the pause long enough for the pad, or not?' : guess === 1 ? 'Not so. The broad tip gives a larger part each time: how much is left for the sixth?' : 'Not so. The pauses are long: how much does the pad bring back?' };
}
const HOLD_TRAIN = Object.freeze({ times: beats(0.9, 0.5, 6), period: 0.5 }); export const HOLD_END = 4.2;
export function holdLayout(st, time) {
  const { F } = tidy(st); const l = right(st) && time !== undefined ? time : 0; const c = clock(l, HOLD_TRAIN.times, HOLD_TRAIN);
  return [...machine('ch', c, pair(F)), say('ch-head', `${F} a second, slowed to 2`, HEAD), ...(l > HOLD_END ? six('ch', F) : [say('ch-ask', l > 0.2 ? 'watch the sixth pair' : 'which sixth dab is longer?', 2.42)])];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('equal: here, to half a percent', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Which sixth dab is longer?', goal: 'Set the beat and say which sixth dab will be longer. A right guess lets the machine run. Then find the beat where the two are equal.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [], camera: { ...pose(VIEW.choose), phone: { look: [0, 0, 0], span: 6.5 } },
});

// ---- what it stands for ---------------------------------------------------------------------------------------------------------------------------
/** The sixth answers after pairing against before, by the beat (a logarithmic axis from .067 to 40 a second). */
export const RATE = Object.freeze({ x: (F) => LEFT + 0.2 + 2.7 * (Math.log(F / 0.067) / Math.log(40 / 0.067)), y: (p) => 2.02 + 0.0075 * (p - 100) });
const measured = (q) => V.DATA.map(([F, p], i) => ({ id: `${q}-data-point${i}`, kind: 'extrude', material: 'chalk', channel: 3, tint: '#ffffff', pos: on(RATE.x(F), RATE.y(p), 0.05), outline: [[-0.05, 0], [0, -0.05], [0.05, 0], [0, 0.05]], depth: 0.03, bevel: 0, g: 10, float: 'a mark on the slate' }));
const cellsSet = set('ce', (l) => { const out = [...two('ce', 'real', 'cells', l, SWAP.cells)]; if (l < T6[2]) return [...out, say('ce-head', '2 a second, in real time', HEAD), ...(l > T6[1] ? [say('ce-u', 'before: u = .18', 2.42, { ink: 'ice' }), say('ce-v', 'after: u = .30', 2.16, { ink: 'gold' })] : [])];
  return [...out, say('ce-head', 'sixth answer, after / before', HEAD), block('ce-data-line', LEFT, 0.5, RATE.y(100) - 0.006, RATE.y(100) + 0.006, '#aab4bc'), curve('ce-data-law', (s) => ratio(6, Math.exp(s)), Math.log(0.067), Math.log(40), (s, p) => on(RATE.x(Math.exp(s)), RATE.y(p), 0.03), '#ffcf5a', 0.014), ...measured('ce'), ...[[0.067, '.067'], [2, '2'], [10, '10'], [40, '40']].map(([F, t], i) => say(`ce-data-t${i}`, t, 1.78, { x: RATE.x(F), align: 'center' })), say('ce-data-u', '100 %', RATE.y(100) + 0.12)]; },
(l) => [note(l < T6[1] ? 'the store: perhaps the vesicles that are ready' : l < T6[2] ? 'learning, by this reading, changes how the store is spent' : l < T6[3] ? 'thick pyramidal cells of layer 5; 33 connections pooled' : l < T6[4] ? `pulses a second below; machine now: 23 a second, 10 times slower` : l < T6[5] ? 'at 30 and 40 a second the error bars reach close to 100' : 'Selig, Nicoll and Malenka: a change of another kind', l)]);

export const LINES = Object.freeze([['theirs', 'the law, fit, data', 0], ['fitted', '.87 s, .18, .30', 1], ['ours', 'counts and proof', 3], ['not so', 'ink out of the air', 4]].map(Object.freeze));
const testedSet = set('ts', (l) => [...rig('ts', 'tested', l), ...LINES.flatMap(([k, a, beat], i) => { if (l < Math.max(CARD, T5[beat] + 0.2)) return []; const y = 2.72 - 0.265 * i; const t = say(`ts-${k}-t`, k, y, { x: LEFT + 0.39, align: 'center' }); return [{ ...block(`ts-${k}-tag`, LEFT, LEFT + 0.78, y - 0.115, y + 0.115, ['#5c5a8a', '#33646b', '#6a5a2c', '#8a4a30'][i]) }, { ...t, pos: [t.pos[0], t.pos[1], t.pos[2] + 0.06] }, say(`ts-${k}-a`, a, y, { x: LEFT + 0.86, ink: 'gold' })]; })],
  (l) => [note(l < T5[1] ? 'a report of 2000, then in press' : l < T5[3] ? 'many different contacts were mixed in these points' : l < T5[4] ? 'the total alone needs no even beat' : '10 a second, shown 10 times slower', l)]);
const codaSet = set('cd', (l) => [...rig('cd', 'coda', l), say('cd-head', slowed(40, 16), HEAD), ...(l > T4[2] ? six('cd', 40) : [])]);

export const SETS = Object.freeze({ first: firstSet, rule: ruleSet, slow: slowSet, quick: quickSet, forty: fortySet, settle: settleSet, equal: equalSet, hundred: hundredSet, sums: sumsSet, longer: longerSet, choose: chooseSet, cells: cellsSet, tested: testedSet, coda: codaSet });
