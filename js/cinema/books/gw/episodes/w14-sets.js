/** Film w14 (book gw): its scenes as pure functions of time, on ./w14-kit.js. Every load, level, strip, curve and number is read from a run of the law. */
import { set as plainSet, lab, win, ease, clamp01, range, TOP, lerp, TINT, bed, rig, turnOf, on, backdrop, say, loads, brakes, strips } from './w14-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w14-play.js';
import * as V from './w14-values.js';

const { L } = V; const n = V.num;
const ramp = (l, a, b) => clamp01((l - a) / (b - a)); const go = (l, a, b) => ease(ramp(l, a, b)); const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
/** The notes' point lies far behind the tank: so it stands over the foot of the picture on a wide screen, clear of the caption, and under the tank on a phone. */
const NOTE_AT = [0, -4.65, -10];
const note = (text, l, from = 0.5) => lab('brk', text, NOTE_AT, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** While the chapter's title stands over the picture (to CARD seconds) nothing to be read stands behind it: high lines wait. */
export const CARD = 3.4; const HIGH = TOP + 2.48;
export const underCard = (pieces) => pieces.filter((p) => !(p.kind === 'text' && p.pos[1] > HIGH));
const set = (q, layout, labels) => plainSet(q, (l) => (l < CARD ? underCard(layout(l)) : layout(l)), labels);
/** A run on the screen: its state while l runs from a to b; bend > 1 dwells on its beginning. */
export const during = (run, l, [a, b], bend = 1) => run.at(run.T * ramp(l, a, b) ** bend);
/** The tank with both buckets at work, for a state that is a function of the time l. */
const tank = (q, l, at, o = {}) => [...backdrop(q), ...bed(q, at(l), o), ...[0, 1].flatMap((i) => rig(q, i, turnOf(l, i, at, o.from ?? 0)))];
const row = (id, text, y, o = {}) => say(id, text, -2.6, y, { h: 0.17, ...o });
const PEG = { peg: true };

// ---- the tank -------------------------------------------------------------------------------------------------------------------------------------
export const WORK = T5[3] - 0.3; const openAt = (l) => V.openAt((l - WORK) * 1.1);
const bedSet = set('be', (l) => [...tank('be', l, openAt, { from: WORK, old: go(l, T5[3], T5[3] + 0.6) }), ...(l > T5[4] ? loads('be', openAt(l), n) : []), ...(l > T5[1] && l < T5[4] ? [row('be-table', 'blue: the water table', 2.2, { ink: 'gold' })] : [])],
  (l) => [note(l < T5[1] ? 'wet sand can stand at 45 degrees; dry sand slides at about 34' : l < T5[3] ? 'the small triangle is the sign for a water table' : 'dashes: where the water stood at first', l)]);

// ---- one pit is bailed ----------------------------------------------------------------------------------------------------------------------------
export const BAIL = Object.freeze([0.5, T5[3]]); export const FILL = Object.freeze([T5[3], T5[3] + 4.4]);
export const lateTime = (l) => (l < FILL[0] ? V.LATE.bail * ramp(l, ...BAIL) : V.LATE.bail + V.LATE.rest * ramp(l, ...FILL));
export const lateAt = (l) => [V.LATE.x * (l < FILL[0] ? go(l, 0.5, 1.4) : 1 - go(l, FILL[0], FILL[0] + 0.9)), 0, V.lateY(lateTime(l)), 0];
const lateSet = set('la', (l) => { const s = lateAt(l); return [...tank('la', l, lateAt, { from: 0.5, old: 1 }), row('la-one', `pit 1 stands lower by ${n(s[0] + s[3])}`, 2.34, { ink: 'gold' }), row('la-two', `pit 2 stands lower by ${n(s[1] + s[2])}`, 2.06, { ink: 'ice' })]; },
  (l) => [note(l < T5[2] ? 'pits this close: we let the full drop arrive, only later' : l < T5[3] ? 'in real sand the lag grows with the square of the distance' : 'in real sand the first pit would fill slowly too', l)]);

// ---- load, brake, peg -----------------------------------------------------------------------------------------------------------------------------
export const RULE_AT = Object.freeze({ above: [T6[3], T6[4] - 0.7], fresh: [T6[4] - 0.6, T6[4]], below: [T6[4] + 0.1, T6[5]], rest: [T6[5] + 0.1, T6[5] + 1.1] });
export const ruleAt = (l) => (l < RULE_AT.fresh[0] ? during(V.RULE.above, l, RULE_AT.above) : l < RULE_AT.fresh[1] ? mix(V.RULE.above.end, V.RULE.below.start, go(l, ...RULE_AT.fresh)) : V.RULE.below.at(V.UNDER * ramp(l, ...RULE_AT.below) + (V.RULE.below.T - V.UNDER) * ramp(l, ...RULE_AT.rest)));
const ruleSet = set('ru', (l) => { const s = ruleAt(l); const out = [...tank('ru', l, ruleAt, { peg: l > T6[3] - 0.3, old: 1 }), ...loads('ru', s, n)]; if (l > T6[1]) out.push(...brakes('ru', s, n));
  if (l > T6[2] && l < T6[5]) { const [a, b] = L.levels(s); out.push(row('ru-l1', `pit 1 lower by x1 + y2 = ${n(a)}`, 2.7, { ink: 'gold' }), row('ru-l2', `pit 2 lower by x2 + y1 = ${n(b)}`, 2.43, { ink: 'ice' })); }
  if (l > T6[5]) out.push(row('ru-r1', 'x1\' = x1 (1 - x1 - y2)', 2.7), row('ru-r2', 'y1\' = E (x1 - y1)', 2.43, { ink: 'gold' }), say('ru-r3', 'the same for side 2', 0.5, 2.43, { h: 0.15 })); return out; },
(l) => [note(l < T6[2] ? 'ours: the buckets, and a pit that holds back only the other' : l < T6[3] ? 'levels in sand do add: this much is real' : l < T6[5] ? 'more water, more hands at the rope: that part is ours' : 'x\' is how fast x changes; decay 1, ceiling 2, both strengths 1', l)]);

// ---- one sight, two pasts -------------------------------------------------------------------------------------------------------------------------
export const GLANCE_AT = Object.freeze({ one: [T6[1] + 1.6, T6[2] + 0.6], fresh: [T6[3] - 0.7, T6[3] - 0.1], two: [T6[3] + 1.8, T6[4] + 1.4] });
export const glanceAt = (l) => { const [a, b] = V.PAST.map((p) => p.run); return l < GLANCE_AT.fresh[0] ? during(a, l, GLANCE_AT.one, 1.9) : l < GLANCE_AT.fresh[1] ? mix(a.end, b.start, go(l, ...GLANCE_AT.fresh)) : during(b, l, GLANCE_AT.two, 1.9); };
const rate = (E) => n(E, E < 1 ? 1 : 0); const three = (v) => n(v, 3);
const glanceSet = set('gl', (l) => { const s = glanceAt(l); const out = [...tank('gl', l, glanceAt, PEG), ...loads('gl', s, three)]; if (l > T6[1]) out.push(...brakes('gl', s, n));
  [['first past', V.PAST[0], T6[1], T6[2]], ['second past', V.PAST[1], T6[3], T6[4]]].forEach(([name, p, a, b], i) => { if (l > a) out.push(row(`gl-p${i}`, `${name}: brakes ${n(p.y[0])} and ${n(p.y[1])}`, 2.72 - 0.27 * i, { ink: 'chalk' })); if (l > b) out.push(say(`gl-k${i}`, `keeps ${three(p.kept)}`, 1.32, 2.72 - 0.27 * i, { h: 0.17, ink: 'gold' })); }); return out; },
(l) => [note(l < T6[1] ? 'glance: the loads alone, not the water' : l < T6[3] ? 'no orders come in; each side only feeds itself and brakes the other' : 'a new start with the same two loads', l)]);

// ---- the reckoning --------------------------------------------------------------------------------------------------------------------------------
export const RATES_AT = Object.freeze([T6[2], T6[4] + 1.4]); export const ratesAt = (l) => during(V.PAST[1].run, l, RATES_AT, 1.9);
const ratesSet = set('ra', (l) => { const out = [...tank('ra', l, ratesAt, PEG), ...loads('ra', ratesAt(l), n)];
  if (l < T6[2]) { const up = 0.42 * go(l, T6[1] - 0.4, T6[1] + 0.1); out.push(row('ra-g1', 'x1\'/x1 = 1 - x1 - y2', 2.4 + up), row('ra-g2', 'x2\'/x2 = 1 - x2 - y1', 2.15 + up)); if (l > T6[1]) out.push(row('ra-log', '(log x1/x2)\'     = (y1 - y2) - (x1 - x2)', 2.24, { ink: 'gold' })); return out; }
  const both = l > T6[4] && l < T6[5]; out.push(row('ra-log', '(log x1/x2)\'     = (y1 - y2) - (x1 - x2)', lerp(2.24, 2.82, go(l, T6[2], T6[2] + 0.5)), { ink: 'gold' }));
  if (l < T6[3]) { if (l > T6[2] + 0.4) out.push(row('ra-b1', 'y1\' = E (x1 - y1)', 2.52), row('ra-b2', 'y2\' = E (x2 - y2)', 2.25)); return out; }
  out.push(row('ra-brake', '((y1 - y2) / E)\' = (x1 - x2) - (y1 - y2)', 2.55, { ink: 'ice' })); if (both) out.push(row('ra-opp', 'one is the other with its sign turned', 2.26));
  if (l > T6[5]) out.push(row('ra-sum', '(log x1/x2 + (y1 - y2) / E)\' = 0', 2.26, { h: 0.19 })); return out; },
(l) => [note(l < T6[1] ? 'decay 1, ceiling 2 and both strengths 1, so the peg lies at 1' : l < T6[2] ? 'the rate of a logarithm is change divided by size' : l < T6[4] ? 'both brakes must have the same rate E' : l < T6[5] ? 'needs: brakes as strong as the self-feeding, equal decay' : 'both loads must be above 0, or there is no logarithm', l)]);

// ---- the strips -----------------------------------------------------------------------------------------------------------------------------------
export const STRIPS_AT = Object.freeze([T6[2], T6[3] + 1.6]); export const stripsAt = (l) => during(V.EVEN[0].run, l, STRIPS_AT, 1.3); export const BAND = Object.freeze({ x0: -2.45, y: 2.56, k: 5 });
/** The two strips and their numbers under them. */
function sums(q, p, o) { return [...strips(q, p, { ...BAND, ...o }), row(`${q}-a`, `log(x1/x2)  ${n(p[0])}`, 2.22, { ink: 'gold', h: 0.165 }), say(`${q}-b`, `(y1 - y2)/E  ${n(p[1])}`, 0.2, 2.22, { ink: 'ice', h: 0.165 })]; }
const stripsSet = set('st', (l) => { const s = stripsAt(l); const p = L.parts(s, V.EVEN[0].E); return [...tank('st', l, stripsAt, PEG), ...loads('st', s, n), ...sums('st', p, {}), ...(l > T6[3] ? [say('st-s', `sum ${n(p[0] + p[1], 3)}`, 1.96, 2.56, { h: 0.165 })] : [])]; },
  (l) => [note(l < T6[4] ? 'the strips are drawn to one scale' : l < T6[5] ? `starts .1 to .9, E from .1 to 3; drift below a ten-millionth` : 'also: equal decay, one rate E, both loads above 0', l)]);

// ---- what the sum decides -------------------------------------------------------------------------------------------------------------------------
export const TRY_AT = Object.freeze([T5[2] + 0.2, T5[3] + 0.6]); export const tryShare = (l) => lerp(0.51, V.EVEN[0].kept, ramp(l, ...TRY_AT)); const restAt = () => V.EVEN[0].run.end;
const restSet = set('re', (l) => { const s = restAt(); const out = [...tank('re', l, restAt, PEG), ...loads('re', s, n)];
  if (l < T5[2]) out.push(row('re-y', 'at rest:  y1 = x1  and  y2 = x2', 2.4), ...(l > T5[1] ? [row('re-1', 'x1 + x2 = 1', 2.68, { ink: 'gold' })] : []));
  else if (l < T5[4]) { const p = tryShare(l); const q = [Math.log(p / (1 - p)), (2 * p - 1) / V.E0]; out.push(...strips('re', q, { ...BAND, end: false }), { id: 're-mark', kind: 'bar', material: 'chalk', channel: 3, tint: '#ff7a5c', a: on(BAND.x0 + BAND.k * V.EVEN[0].S, BAND.y - 0.11, 0.02), b: on(BAND.x0 + BAND.k * V.EVEN[0].S, BAND.y + 0.11, 0.02), thick: 0.012, g: 10, float: 'a stroke on the slate' }, row('re-try', `share of the first ${three(p)}:  strips ${three(q[0] + q[1])}`, 2.22, { ink: l > TRY_AT[1] ? 'gold' : 'chalk' })); }
  else out.push(row('re-plus', 'sum above 0:  the first ends ahead', 2.72, { ink: 'gold' }), row('re-minus', 'sum below 0:  the second', 2.46, { ink: 'ice' }), row('re-zero', 'sum 0:  both end equal', 2.2)); return out; },
(l) => [note(l < T5[1] ? 'nothing changes any more: that is what rest means' : l < T5[2] ? '1 is the ceiling 2 less the decay 1' : l < T5[4] ? `red: the sum ${three(V.EVEN[0].S)} of the run before; shares from .51 up` : 'that is why it is the sum that is kept, not the sight', l)]);

// ---- three rates ----------------------------------------------------------------------------------------------------------------------------------
export const LAGS_AT = Object.freeze([1, 2, 3].map((i) => Object.freeze([T5[i] + 0.2, T5[i] + 2.2])));
export const lagsAt = (l) => { const i = l < T5[2] - 0.8 ? 0 : l < T5[3] - 0.8 ? 1 : 2; const { run } = V.EVEN[i]; if (i && l < T5[i + 1] - 0.2) return mix(V.EVEN[i - 1].run.end, run.start, go(l, T5[i + 1] - 0.8, T5[i + 1] - 0.2)); return during(run, l, LAGS_AT[i], 1.4); };
const lagsSet = set('lg', (l) => [...tank('lg', l, lagsAt, PEG), ...loads('lg', lagsAt(l), three), ...V.EVEN.flatMap((e, i) => (l > LAGS_AT[i][1] - 0.4 ? [say(`lg-e${i}`, `E = ${['.3', '1', '3'][i]}`, -2.4 + 1.8 * i, 2.66, { h: 0.18 }), say(`lg-k${i}`, three(e.kept), -2.4 + 1.8 * i, 2.38, { h: 0.2, ink: 'gold' })] : []))],
  (l) => [note(l < T5[4] ? 'the brakes start even at .5 each time' : 'the paper: from an even past, equal strengths always flatten', l)]);

// ---- a short look ---------------------------------------------------------------------------------------------------------------------------------
const { LOOK } = V; export const LOOK_AT = Object.freeze({ first: [0.8, T6[1] + 2.4], swap: [T6[2] + 0.2, T6[3] - 0.2], rest: [T6[4] + 0.1, T6[4] + 4] });
export const lookAt = (l) => (l < LOOK_AT.swap[0] ? during(LOOK.first, l, LOOK_AT.first, 2.6) : l < LOOK_AT.rest[0] ? LOOK.run.at(LOOK.T * ramp(l, ...LOOK_AT.swap)) : LOOK.run.at(LOOK.T + (LOOK.run.T - LOOK.T) * ramp(l, ...LOOK_AT.rest) ** 1.6));
const lookSet = set('lo', (l) => { const s = lookAt(l); const out = [...tank('lo', l, lookAt), ...loads('lo', s, n), ...brakes('lo', s, n)];
  if (l > T6[5]) return [...out, ...sums('lo', LOOK.parts, { k: 1.5, x0: -2.1, step: 0.14, y: 2.62 }), say('lo-s', `sum ${n(LOOK.S)}`, 2.0, 2.55, { h: 0.165 })];
  const on2 = l > LOOK_AT.swap[0]; const off = l > LOOK_AT.rest[0]; out.push(row('lo-o', off ? 'no orders' : on2 ? 'orders: .2 for 1, .6 for 2' : 'orders: .6 for 1, .2 for 2', 2.36, { h: 0.19, ink: off ? 'chalk' : 'gold' }));
  if (l > T6[1] && !off) out.push(say('lo-t', on2 ? `time ${n(LOOK.T * ramp(l, ...LOOK_AT.swap), 1)} of ${LOOK.T}` : 'for 60 units', 1.0, 2.36, { h: 0.17 })); if (off) out.push(say('lo-t', `kept: the first, ${n(LOOK.kept)}`, 0.1, 2.36, { h: 0.19, ink: 'gold' })); return out; },
(l) => [note(l < T6[2] ? 'orders raise a load by (2 - x) times the order' : l < T6[4] ? 'the brakes have hardly begun to turn' : l < T6[5] ? `after a swap of only 2 units the first would keep ${three(V.BRIEF.kept)}` : 'while orders last the sum changes; from here on it is fixed', l)]);

// ---- long enough ----------------------------------------------------------------------------------------------------------------------------------
export const ENOUGH_AT = Object.freeze([0.8, T5[2] + 1.0]); const SPAN = 14; const fallTime = (l) => SPAN * ramp(l, ...ENOUGH_AT); export const enoughAt = (l) => V.FALL[2].run.at(fallTime(l)); const FALL_HUE = ['#ff9d7a', '#ffe08a', '#a6e3b8'];
const PLOT = (t, v) => on(-2.35 + (t / SPAN) * 4.6, 2.24 + 0.5 * v, 0.03);
const hit = (i) => -2.35 + (V.NEED[i].exact / SPAN) * 4.6; const E_NAME = ['1', '.3', '.1'];
const enoughSet = set('en', (l) => { const t = fallTime(l); const m = Math.max(2, Math.ceil((t / SPAN) * 40) + 1); const out = tank('en', l, enoughAt);
  out.push({ id: 'en-axes', kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#aab4bc', paths: [[PLOT(0, 1.08), PLOT(0, -0.1)], [PLOT(0, 0), PLOT(SPAN, 0)]], thick: 0.01, g: 30, float: 'lines on the slate' }, say('en-0', '0', -2.55, 2.24, { h: 0.16 }), say('en-t', 'by units after the swap', 2.6, 2.58, { h: 0.15, align: 'right' }));
  V.FALL.forEach((f, i) => { const end = Math.min(t, V.NEED[i].exact + 0.0001); if (t > 0.3) out.push({ id: `en-curve${i}`, kind: 'tubes', smooth: 'the sum falls smoothly', material: 'chalk', channel: 3, tint: FALL_HUE[i], paths: [range(m).map((j) => { const u = (end * j) / (m - 1); return PLOT(u, f.at(u)); })], thick: 0.018, g: 40, float: 'a line on the slate' }); if (t > V.NEED[i].exact) { out.push(say(`en-n${i}`, n(V.NEED[i].tenth, 1), hit(i), 2.09, { h: 0.18, ink: 'gold', align: 'center' })); } });
  if (l > T5[1]) out.push(say('en-h', 'what is left of the sum', 2.6, 2.82, { h: 0.15, align: 'right' })); V.FALL.forEach((f, i) => { if (l > T5[2] - 0.1) out.push(say(`en-e${i}`, `E = ${E_NAME[i]}`, hit(i), 1.87, { h: 0.16, align: 'center' })); }); return out; },
(l) => [note(l < T5[2] ? 'orders .6 and .2 at first, then .2 and .6' : l < T5[3] ? 'counted in tenths: the first tenth at which the second is kept' : 'in the tank: the run with E = .1', l)]);

// ---- cells ----------------------------------------------------------------------------------------------------------------------------------------
export const CELLS_AT = Object.freeze([0.6, 13]); const cellsAt = (l) => during(V.PAST[0].run, l, CELLS_AT);
/** Fifteen cells in a row as bars: how much of a brake reaches each, then a pattern that travels. A sketch, not a run. */
export const barsAt = (l) => range(15).map((i) => { if (l < T5[3]) return Math.exp(-(((i - 7) / 2.6) ** 2)); const c = 7 + 1.6 * Math.max(0, l - T5[3] - 1); const d = ((((i - c + 7.5) % 15) + 15) % 15) - 7.5; return Math.exp(-((d / 1.7) ** 2)); });
const cellsSet = set('ce', (l) => { const s = cellsAt(l); const out = [...tank('ce', l, cellsAt, PEG)]; const x = (i) => -2.1 + 0.3 * i;
  if (l < T5[2]) return [...out, row('ce-x', 'x: activity', 2.4, { ink: 'gold', h: 0.2 }), row('ce-y', 'y: inhibition, later', 2.1, { ink: 'ice', h: 0.2 }), ...(l > T5[1] ? [say('ce-ms1', '10 to 20 ms', 0.75, 2.4, { h: 0.19 }), say('ce-ms2', '200 to 600 ms', 0.75, 2.1, { h: 0.19 })] : [])];
  if (l > T5[4]) return [...out, ...loads('ce', s, n), row('ce-c1', 'exact sum: every other braked alike', 2.66, { ink: 'gold' }), row('ce-c2', 'near more than far: no such sum here', 2.38)];
  barsAt(l).forEach((v, i) => out.push({ id: `ce-bar${i}`, kind: 'extrude', material: 'chalk', channel: 3, tint: l < T5[3] ? TINT.two : TINT.one, pos: on(x(i), 2.1, 0), outline: [[-0.09, 0], [0.09, 0], [0.09, 0.03 + 0.5 * v], [-0.09, 0.03 + 0.5 * v]], depth: 0.03, bevel: 0, g: 10, float: 'a bar drawn on the slate' }));
  out.push(row('ce-h', l < T5[3] ? 'the brake of the middle cell' : 'activity: it stands, or it travels', 2.82, { h: 0.165 })); return out; },
(l) => [note(l < T5[1] ? 'Ellias and Grossberg, 1975' : l < T5[2] ? 'its reference: Eccles, 1965' : l < T5[4] ? 'a sketch, not a run' : 'with one equal brake on all others it holds for each pair of many', l)]);

// ---- the hold -------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'rate', label: 'Brakes: 1 slow (E = .1), 2 (E = .3), 3 quick (E = 1)', min: 1, max: 3, step: 1 }, { id: 'T', label: 'Units for which the second is favoured', min: 1, max: 14, step: 1 }, { id: 'guess', label: 'Guess: which is kept in the end? 1 or 2', min: 1, max: 2, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ rate: 1, T: 5, guess: 2 }); const tidy = (st) => ({ E: V.HOLD_E[Math.round(st.rate) - 1], T: Math.round(st.T) });
export const answer = (st) => V.holdRun(tidy(st)).who; export const right = (st) => Math.round(st.guess) === answer(st);
export const readout = (st) => { const s = tidy(st); return `first 60 units for 1 · then ${s.T} for 2 · E = ${rate(s.E)}`; };
export function judge(st) {
  const s = tidy(st); const who = answer(st); const r = V.holdRun(s); const need = n(V.NEED.find((v) => v.E === s.E).tenth, 1);
  if (!right(st)) return { won: false, say: r.stop[1] > r.stop[0] && who === 1 ? 'Not so. At the stop the second lifts more, but the slow brakes still speak for the first. Compare the lag 1/E.' : 'Not so. Think of the brakes: how far have they followed in this time? Their lag is 1/E.' };
  return { won: true, say: `Right: the ${who === 1 ? 'first' : 'second'} is kept. At the stop the sum is ${n(r.S)}, ${who === 1 ? 'above' : 'below'} 0. With E = ${rate(s.E)} the second needs ${need} units.` };
}
export const HOLD_AT = Object.freeze([0.4, 3.4, 6.6]);
export function holdState(st, time) { const s = tidy(st); const { run } = V.holdRun(s); const l = right(st) && time !== undefined ? time : 0; return l < HOLD_AT[1] ? run.at(s.T * ramp(l, HOLD_AT[0], HOLD_AT[1])) : run.at(s.T + (run.T - s.T) * ramp(l, HOLD_AT[1], HOLD_AT[2]) ** 1.6); }
export function holdLayout(st, time) {
  const s = tidy(st); const going = right(st) && time !== undefined && time > HOLD_AT[0]; const now = (l) => holdState(st, l); const l = time ?? 0; const off = going && l > HOLD_AT[1]; const over = going && l > HOLD_AT[2]; const x = now(l);
  return [...tank('ch', l, now), ...loads('ch', x, n), row('ch-o', off ? 'no orders' : going ? 'orders: .2 for 1, .6 for 2' : 'orders: .6 for 1, .2 for 2', 2.72, { ink: 'gold' }), row('ch-t', over ? `kept: ${answer(st)}` : off ? 'left alone' : going ? `time ${n(s.T * ramp(l, HOLD_AT[0], HOLD_AT[1]), 1)} of ${s.T}` : `then ${s.T} units the other way`, 2.42, { ink: over ? 'gold' : 'chalk', h: 0.19 }), say('ch-e', `E = ${rate(s.E)}`, 1.4, 2.72, { h: 0.18 })];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('orders: a push from outside, .6 for one side and .2 for the other', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Which one is kept?', goal: 'Set how quick the brakes are and how long the second is favoured. Then say which one is kept. A right guess lets the tank run.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [], camera: { ...pose(VIEW.choose), phone: { look: [0, -0.02, 0], span: 6.1 } },
});

// ---- what each word rests on ----------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['paper', 'the law, the kept sum, its proof', 1], ['assumed', 'that the loads come to rest', 2], ['ours', 'tank, buckets, peg, all numbers', 3], ['not so', 'that sand follows this law', 4]].map(Object.freeze)); const testedAt = (l) => during(V.PAST[1].run, l, [1, 14]);
const testedSet = set('ts', (l) => [...tank('ts', l, testedAt, PEG), ...LINES.flatMap(([k, a, beat], i) => { if (l < T5[beat] + 0.2) return []; const y = 2.84 - 0.265 * i; const t = say(`ts-${k}-t`, k, -2.1, y, { align: 'center', h: 0.165 }); return [{ id: `ts-${k}-tag`, kind: 'slab', material: 'stone', channel: 2, tint: ['#5c5a8a', '#33646b', '#6a5a2c', '#8a4a30'][i], pos: on(-2.1, y), size: [0.98, 0.23, 0.12], g: 40 }, { ...t, pos: [t.pos[0], t.pos[1], t.pos[2] + 0.1] }, say(`ts-${k}-a`, a, -1.48, y, { h: 0.17, ink: 'gold' })]; })],
  (l) => [note(l < T5[2] ? 'its page prints the rate for the lag; we read 1/E' : l < T5[4] ? 'if the strengths differ, it proves that rest is reached' : 'real drops spread through sand by diffusion', l)]);

const codaAt = (l) => LOOK.run.at(LOOK.run.T * ramp(l, T4[2], 14) ** 1.6);
const codaSet = set('cd', (l) => [...tank('cd', l, codaAt), ...loads('cd', codaAt(l), n), row('cd-one', 'seen now', 2.42, { h: 0.22, ink: 'gold' }), say('cd-two', '+ seen before', -1.25, 2.42, { h: 0.22, ink: 'ice' })]);

export { PH };
export const SETS = Object.freeze({ bed: bedSet, late: lateSet, rule: ruleSet, glance: glanceSet, rates: ratesSet, strips: stripsSet, rest: restSet, lags: lagsSet, look: lookSet, enough: enoughSet, cells: cellsSet, choose: chooseSet, tested: testedSet, coda: codaSet });
