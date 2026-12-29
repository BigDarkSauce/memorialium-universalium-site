/** Film w13 (book gw): its scenes as pure functions of time, on ./w13-kit.js. Every size, upright, curve and number is read from a run of the law. */
import { set as plainSet, lab, win, ease, clamp01, range, TOP, lerp, TINT, HUES, jar, on, backdrop, say, lines, scales } from './w13-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w13-play.js';
import * as V from './w13-values.js';

const { W, A, B, RUN } = V; const n = V.num; const { straight, square } = W.SIGNALS;
const ramp = (l, a, b) => clamp01((l - a) / (b - a)); const go = (l, a, b) => ease(ramp(l, a, b));
const note = (text, l, from = 0.5) => lab('brk', text, [0, TOP + 0.3, 0.8], { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** While the chapter's title stands over the picture (to CARD seconds) nothing to be read stands behind it: high lines and the tags on a big jar wait. */
export const CARD = 3.4; const HIGH = TOP + 2.48;
export const underCard = (pieces) => { const waits = new Set(pieces.filter((p) => p.kind === 'text' && p.pos[1] > HIGH).map((p) => p.id.replace(/-(name|b)(\d)$/, '-tag$2'))); return pieces.filter((p) => !(p.kind === 'text' && p.pos[1] > HIGH) && !waits.has(p.id.replace(/-(name|b)(\d)$/, '-tag$2'))); };
const set = (q, layout, labels) => plainSet(q, (l) => (l < CARD ? underCard(layout(l)) : layout(l)), labels);
/** A race on the screen: its sizes while l runs from a to b. */
export const during = (run, l, [a, b]) => run.at(run.T * ramp(l, a, b));
const pay = (x, f) => W.toll(x, { A, f }); const gains = (x, b, f) => x.map((v, i) => (v > 0.004 ? W.gain(v, b[i], f) : 0));
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
/** The small jar of the derivations and the room it leaves on the slate. */
const SMALL = { x: -1.72, k: 0.72 }; const LX = -0.42;

// ---- one jar --------------------------------------------------------------------------------------------------------------------------------------
export const GROW = Object.freeze({ at: [1.2, 9.4], from: [0.16, 0.08], to: [0.56, 0.34] });
const jarSet = set('ja', (l) => { const x = mix(GROW.from, GROW.to, ramp(l, ...GROW.at));
  return [...backdrop('ja'), ...jar('ja', { sizes: x, toll: pay(x, straight) }), ...(l > T5[2] ? [say('ja-float1', 'the float', 0.55, 2.55, { ink: 'gold' }), say('ja-float2', 'how strong the water is', 0.55, 2.27, { h: 0.145 })] : []), ...(l > T5[3] ? [say('ja-head1', '1: a head start', 0.55, 1.75, { ink: 'gold', h: 0.19 }), say('ja-head2', 'larger from the first', 0.55, 1.48, { h: 0.145 })] : []), ...(l > T5[4] ? [say('ja-place1', '2: a better place', 0.55, 0.98, { ink: 'gold', h: 0.19 }), say('ja-place2', 'on the cool side', 0.55, 0.71, { h: 0.145 })] : [])]; },
(l) => [note(l < T5[2] ? 'alum: a salt that grows eight-sided crystals with cut corners' : l < T5[4] ? 'like a brewer\'s float, a hydrometer' : 'dissolved per 100 g of water: about 4 g at 0 °C, 10 g at 10 °C', l)]);

// ---- a rule for each ------------------------------------------------------------------------------------------------------------------------------
export const SLOW = Object.freeze([T6[3], T6[5] + 0.9]);
const LAWS = [['x\' = B f(x) - x (A + H)', 'gold'], ['B     its weight'], ['f(x)  its signal'], ['A     its own loss'], ['H     f(x1) + f(x2)'], ['A + H the toll', 'gold']];
const lawSet = set('la', (l) => { const x = V.RUN.straight.at(2.4 * ramp(l, ...SLOW)); const shown = LAWS.map((r, i) => (l >= T6[i] ? r : null));
  return [...backdrop('la'), ...jar('la', { ...SMALL, sizes: x, B, toll: pay(x, straight) }), ...lines('la', shown, LX, 2.7, { gap: 0.4 })]; },
(l) => [note(l < T6[1] ? 'x\' is how fast x changes' : l < T6[4] ? 'no crystal in the world follows exactly this rule' : 'the paper writes it (B - x) f(x) less x times the others: the same', l)]);

// ---- the toll cancels -----------------------------------------------------------------------------------------------------------------------------
const ratioSet = set('ra', (l) => { const x = V.RUN.straight.at(2.4 + 3 * ramp(l, 0.8, T6[4])); const h = 0.178;
  const out = [...backdrop('ra'), ...jar('ra', { ...SMALL, sizes: x, B, toll: pay(x, straight) }), say('ra-l1', l < T6[1] ? 'x1\' / x1' : 'x1\'/x1 = B1 f(x1)/x1 - toll', LX, 2.34, { h }), say('ra-l2', l < T6[1] ? 'x2\' / x2' : 'x2\'/x2 = B2 f(x2)/x2 - toll', LX, 1.94, { h })];
  if (l > T6[2]) out.push(say('ra-l3', 'rate of x1 / x2:', LX, 1.5, { h, ink: 'gold' }), say('ra-l3b', 'first line less second', LX, 1.23, { h }));
  if (l > T6[3]) range(2).forEach((i) => out.push({ id: `ra-strike${i + 1}`, kind: 'bar', material: 'chalk', channel: 3, tint: TINT.red, a: on(LX + 2.36, 2.28 - 0.4 * i, 0.06), b: on(LX + 2.36 + 0.62 * go(l, T6[3] + 0.2 + 0.4 * i, T6[3] + 0.9 + 0.4 * i) + 0.01, 2.4 - 0.4 * i, 0.06), thick: 0.022, g: 20, strikes: 'the shared toll is crossed out on purpose', float: 'a stroke of chalk on the slate' }));
  if (l > T6[4]) out.push(say('ra-l4', 'B1 f(x1)/x1 - B2 f(x2)/x2', LX, 0.8, { h: 0.19, ink: 'gold' })); return out; },
(l) => [note(l < T6[2] ? 'x\' / x: growth per unit of its own size' : l < T6[4] ? 'the rate meant is growth per unit of the ratio itself' : 'needs: the same decay A and the same H for both', l)]);

// ---- a race on the slate --------------------------------------------------------------------------------------------------------------------------
/** The jar and the two gains against the toll, at sizes x. */
function race(q, x, f, b = B, o = {}) { const p = pay(x, f); return [...backdrop(q), ...jar(q, { sizes: x, B: b, toll: p, ...o }), ...scales(q, gains(x, b, f), p)]; }
export const HEAD = 0.42;
export const STRAIGHT_AT = Object.freeze([T5[2] + 0.4, T5[4] + 0.4]); export const RISE_AT = Object.freeze([T5[2] + 1.6, T5[4] + 0.6]);
const straightSet = set('st', (l) => { const x = during(RUN.straight, l, STRAIGHT_AT); const out = race('st', x, straight);
  out.push(say('st-f', 'f(x) = x', HEAD, 2.42, { ink: 'gold' })); if (l > T5[1]) out.push(say('st-g', 'f(x) / x = 1', HEAD, 2.14), say('st-gain', 'gain: B alone', HEAD, 1.86)); return out; },
(l) => [note(l < T5[1] ? 'uprights: gain per unit of size · red: the toll both pay' : l < T5[3] ? 'an upright below the toll: that crystal dissolves' : 'proved in the paper: only the largest weight is left', l)]);
const risingSet = set('ri', (l) => { const x = during(RUN.rise, l, RISE_AT); const out = race('ri', x, square);
  out.push(say('ri-f', 'f(x) = x times x', HEAD, 2.44, { ink: 'gold' })); if (l > T5[1]) out.push(say('ri-g', 'gain: B x', HEAD, 2.19)); if (l > T5[2]) out.push(say('ri-p1', '1 x .3 = .30', HEAD, 1.96, { h: 0.17, ink: 'gold' }), say('ri-p2', `1.2 x .24 = ${n(V.products(0.24)[1], 3)}`, HEAD, 1.74, { h: 0.17 })); return out; },
(l) => [note(l < T5[2] ? 'now each upright is weight times size' : 'both start below the toll and shrink; later only the first is above it', l)]);

// ---- the edge -------------------------------------------------------------------------------------------------------------------------------------
export const FLIP_AT = Object.freeze({ below: [1.0, 5.6], fresh: [T5[2] - 0.5, T5[2] + 0.2], above: [T5[2] + 0.8, T5[3] + 1.6] });
const flipSet = set('fl', (l) => { const second = l >= FLIP_AT.fresh[0]; const u = go(l, ...FLIP_AT.fresh); const x = !second ? during(RUN.below, l, FLIP_AT.below) : u < 1 ? mix(RUN.below.end, RUN.above.start, u) : during(RUN.above, l, FLIP_AT.above); const s = l < T5[2] ? 0.249 : 0.251; const p = V.products(s)[1];
  const out = race('fl', x, square); if (l < T5[4]) out.push(say('fl-head', 'weight x start', HEAD, 2.74), say('fl-p1', '1 x .3 = .3000', HEAD, 2.42, { h: 0.18, ink: p < 0.3 ? 'gold' : 'chalk' }), say('fl-p2', `1.2 x ${n(s, 3)} = ${n(p, 4)}`, HEAD, 2.14, { h: 0.18, ink: p > 0.3 ? 'gold' : 'chalk' })); else out.push(say('fl-edge0', 'the edge', HEAD, 2.74), say('fl-edge', `1 x .3 = 1.2 x ${n(V.EDGE)}`, HEAD, 2.42, { h: 0.18, ink: 'gold' })); return out; },
(l) => [note(l < T5[4] ? 'close races take longer; time runs faster here' : 'with the straight signal the second wins from every start', l)]);

// ---- why -------------------------------------------------------------------------------------------------------------------------------------------
export const KEEP_AT = Object.freeze([T6[2], T6[4] + 0.8]);
/** The forty pairs: across, product 2 over product 1 (0.4 to 2.2, on a scale of equal ratios); up, just the order in which they were raced. */
export const dotAt = (p, i) => [1.05 + 1.5 * (Math.log(Math.min(3, Math.max(1 / 3, p.q))) / Math.log(3)), 0.95 + 0.0335 * i];
const keepsSet = set('ke', (l) => { const x = during(RUN.rise, l, KEEP_AT); const out = [...backdrop('ke'), ...jar('ke', { ...SMALL, sizes: x, B, toll: pay(x, square) })];
  if (l < T6[1] + 0.2) { const shown = Math.floor(40 * ramp(l, 0.8, 2.2)); const pts = V.PAIRS.slice(0, shown).map((p, i) => ({ p, at: dotAt(p, i) }));
    out.push({ id: 'ke-axis', kind: 'bar', material: 'chalk', channel: 3, tint: '#aab4bc', a: on(1.05, 0.85, 0.02), b: on(1.05, 2.4, 0.02), thick: 0.012, g: 16, float: 'a line on the slate' }, say('ke-one', 'equal products', 1.05, 0.66, { align: 'center', h: 0.16 }), say('ke-lo', '1 larger', -0.3, 0.42, { h: 0.16 }), say('ke-hi', '2 larger', 1.62, 0.42, { h: 0.16 }));
    [1, 2].forEach((w) => { const mine = pts.filter((d) => d.p.left[0] === w); if (mine.length) out.push({ id: `ke-won${w}`, kind: 'spheres', material: 'glass', channel: 3, tint: HUES[w - 1], points: mine.map((d) => on(d.at[0], d.at[1], 0.03)), radius: 0.036, g: 30, float: 'dots on the slate' }); }); return out; }
  return [...out, ...lines('ke', [l >= T6[1] + 0.2 ? ['r = B1 x1 / (B2 x2)', 'gold'] : null, l >= T6[2] ? ['r\' = r (B1 x1 - B2 x2)'] : null, l >= T6[3] ? ['r > 1:  r climbs'] : null, l >= T6[4] ? ['rest with two:  r = 1'] : null, l >= T6[4] + 0.6 ? ['so the second dies', 'gold'] : null], LX, 2.6, { gap: 0.44 })]; },
(l) => [note(l < T6[1] ? 'each dot is coloured by the crystal that was left; decay .05' : l < T6[4] ? `at the start here r = ${n(V.products(0.24)[0] / V.products(0.24)[1])}, at .3 and .24` : 'if the decay is strong, the first may die too; the second always does', l)]);

// ---- three ----------------------------------------------------------------------------------------------------------------------------------------
export const THREE_AT = Object.freeze([T6[2] - 1.2, T6[4]]); const ARM3 = { spots: [-0.66, 0, 0.66], scale: 0.58, float: -0.33 };
export const timeAt = (l) => V.THREE.T * ramp(l, ...THREE_AT); const PLOT = (t, v) => on(0.55 + (t / 50) * 1.95, 0.78 + 1.15 * v, 0.03);
const threeSet = set('th', (l) => { const t = timeAt(l); const x = V.THREE.at(t); const m = Math.max(2, Math.ceil((t / 50) * 60) + 1);
  const out = [...backdrop('th'), ...jar('th', { ...ARM3, sizes: x, B: V.B3, toll: pay(x, straight) }), say('th-h', 'size', 0.55, 2.62, { h: 0.17 }), say('th-t', 'time', 2.5, 0.6, { h: 0.17, align: 'right' }), { id: 'th-axes', kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#aab4bc', paths: [[PLOT(0, 1.45), PLOT(0, 0), PLOT(50, 0)]], thick: 0.01, g: 30, float: 'lines on the slate' }];
  if (t > 0.5) V.B3.forEach((_, i) => out.push({ id: `th-curve${i + 1}`, kind: 'tubes', smooth: 'sizes change smoothly', material: 'chalk', channel: 3, tint: HUES[i], paths: [range(m).map((j) => { const s = (t * j) / (m - 1); return PLOT(s, V.THREE.at(s)[i]); })], thick: 0.018, g: 40, float: 'a line on the slate' }));
  V.SWAPS.forEach((s, j) => { if (t > s.t) { const v = V.THREE.at(s.t)[s.to - 1]; const p = PLOT(s.t, v); out.push({ id: `th-swap${j}`, kind: 'spheres', material: 'glass', channel: 3, tint: '#ffffff', points: [[p[0], p[1], p[2] + 0.04]], radius: 0.045, g: 8, float: 'a mark on the slate' }, say(`th-when${j}`, n(s.t, 1), 0.55 + (s.t / 50) * 1.95 + (j ? 0.1 : -0.1), 0.78 + 1.15 * v + (j ? 0 : 0.5), { h: 0.17, align: 'left', ink: 'gold' })); } }); return out; },
(l) => [note(l < T6[4] ? '1 gold, 2 blue, 3 violet; the crystals are drawn smaller here' : 'other signals: the paper bounds the changes too, on conditions', l)]);

// ---- side by side --------------------------------------------------------------------------------------------------------------------------------------
export const TIP_AT = Object.freeze({ up: [T5[2] + 0.4, T5[3] - 0.9], back: [T5[3] - 0.6, T5[3] + 0.1], down: [T5[3] + 0.4, T5[4] - 0.3] });
const standSet = set('sd', (l) => { const { REST, TIPPED } = V; const x = l < TIP_AT.up[0] ? REST.x : l < TIP_AT.back[0] ? during(TIPPED.up, l, TIP_AT.up) : l < TIP_AT.down[0] ? mix(TIPPED.up.end, TIPPED.down.start, go(l, ...TIP_AT.back)) : during(TIPPED.down, l, TIP_AT.down); const out = race('sd', x, square);
  if (l > T5[1]) out.push(say('sd-p1', `1 x ${n(REST.x[0], 4)} = ${n(REST.s, 4)}`, HEAD, 2.74, { h: 0.18 }), say('sd-p2', `1.2 x ${n(REST.x[1], 4)} = ${n(REST.s, 4)}`, HEAD, 2.46, { h: 0.18 })); if (l > T5[2]) out.push(say('sd-breath', l < T5[3] - 0.6 ? '1 gets .001 more' : '1 gets .001 less', HEAD, 2.12, { ink: 'gold', h: 0.18 })); return out; },
(l) => [note(l < T5[2] ? 'both uprights just touch the toll: gain equals loss' : l < T5[4] ? 'the larger product gains, so the difference feeds itself' : 'its Theorem 9; like a pencil on its tip: rest, but not firm', l)]);

// ---- what the weight stands for ------------------------------------------------------------------------------------------------------------------------
export const PUSH = Object.freeze({ ice: [T4[2] + 1.9, T4[3]], run: [T4[3] + 0.05, 12.3] }); // the ice comes, then the race
const liftSet = set('li', (l) => { const near = go(l, ...PUSH.ice); const b = near === 1 ? V.LIFT.after : V.LIFT.before; const x = during(V.LIFT.run, l, PUSH.run); const out = race('li', x, square, b, { ice: near });
  out.push(say('li-a', 'x: activity', HEAD, 2.74)); if (l > T4[1]) out.push(say('li-b', 'start: from outside', HEAD, 2.44, { h: 0.17 }), say('li-c', 'B: growth, chance,', HEAD, 2.16, { h: 0.17, ink: 'gold' }), say('li-d', 'attention', HEAD + 0.31, 1.92, { h: 0.17, ink: 'gold' })); return out; },
(l) => [note(l < T4[2] ? 'cells that excite themselves and hold down all the others' : 'with the straight signal any heavier weight would do', l)]);

// ---- a real jar ---------------------------------------------------------------------------------------------------------------------------------------------
export const REAL_AT = Object.freeze([0.8, 9.6]); const ARM4 = { spots: [-0.72, -0.34, 0.34, 0.74], scale: 0.62, depth: [0.15, -0.35, -0.3, 0.2], hues: Array(4).fill('#f1ead8') };
const realSet = set('re', (l) => { const x = during(V.MANY, l, REAL_AT); const out = [...backdrop('re'), ...jar('re', { ...ARM4, sizes: x, toll: pay(x, square), ice: null, names: false })];
  const rows = [[0.3, 'in a real jar', 'small feeds large', 2.62], [T5[2], 'the reason', 'sharp curves dissolve', 1.94], [T5[4], 'weight x start', 'copying molecules', 1.26]]; rows.forEach(([at, a, b, y], i) => { if (l > at) out.push(say(`re-a${i}`, a, HEAD, y, { ink: 'gold', h: 0.19 }), say(`re-b${i}`, b, HEAD, y - 0.28, { h: 0.165 })); }); return out; },
(l) => [note(l < T5[1] ? 'four seeds in places alike, drawn by our rule, not by measurement' : l < T5[4] ? 'Ostwald ripening: strongest among the finest grains' : 'growth in proportion to x times x; Szathmáry, 2006', l)]);

// ---- the hold --------------------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 's2', label: 'Start of the second crystal (the first: .30)', min: 0.2, max: 0.3, step: 0.01 }, { id: 'signal', label: 'Signal: 1 straight, 2 rising (x times x)', min: 1, max: 2, step: 1 }, { id: 'guess', label: 'Guess: who is left? 1, 2, or 3 for both', min: 1, max: 3, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ s2: 0.24, signal: 2, guess: 2 });
const tidy = (st) => ({ s2: Math.round(st.s2 * 100) / 100, signal: Math.round(st.signal) === 1 ? 'straight' : 'square' });
export const answer = (st) => { const { left } = V.holdRun(tidy(st)); return left.length > 1 ? 3 : left[0]; }; export const right = (st) => Math.round(st.guess) === answer(st);
export const readout = (st) => { const s = tidy(st); return `weights 1 and 1.2 · starts .30 and ${n(s.s2)} · f(x) = ${s.signal === 'straight' ? 'x' : 'x times x'}`; };
export function judge(st) {
  const s = tidy(st); const who = answer(st); const p = n(V.products(s.s2)[1], 3);
  if (!right(st)) return { won: false, say: s.signal === 'straight' ? 'Not so. With the straight signal f(x) / x is 1, so the starts drop out. Compare the weights.' : 'Not so. With the rising signal compare weight times start: 1 x .30 against 1.2 x the second start.' };
  if (who === 3) return { won: true, say: 'Right: 1.2 x .25 = .300, equal to 1 x .30. Both stay, until the smallest breath ends it.' };
  return { won: true, say: s.signal === 'straight' ? `Right: the second is left. Its weight is larger, and its start of ${n(s.s2)} plays no part.` : `Right: ${who === 1 ? 'the first' : 'the second'} is left. 1.2 x ${n(s.s2)} = ${p}, ${who === 1 ? 'less' : 'more'} than .300.` };
}
export const HOLD_AT = Object.freeze([0.4, 5.4]);
export function holdLayout(st, time) {
  const s = tidy(st); const f = W.SIGNALS[s.signal]; const { run } = V.holdRun(s); const going = right(st) && time !== undefined; const x = going ? during(run, time, HOLD_AT) : run.start; const over = going && time > HOLD_AT[1]; const who = answer(st);
  return [...race('ch', x, f), say('ch-f', s.signal === 'straight' ? 'f(x) = x' : 'f(x) = x times x', HEAD, 2.74, { ink: 'gold' }), say('ch-s1', 'start 1:  .30', HEAD, 2.44, { h: 0.18 }), say('ch-s2', `start 2:  ${n(s.s2)}`, HEAD, 2.17, { h: 0.18 }), say('ch-ask', over ? (who === 3 ? 'both stay' : `left: ${who}`) : 'who is left?', HEAD, 1.88, { h: 0.19, ink: over ? 'gold' : 'brass' })];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('red: the toll · uprights: gain per unit of size', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Who will be left?', goal: 'Set the second seed and the signal. Then say who will be left: 1, 2, or both. A right guess lets the race run.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: [0.02, 0, 0], span: 6 } },
});

// ---- what each word rests on ----------------------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['paper', 'the rule, the straight case', 'and that rest with two is unstable', 1], ['total', 'never above the largest B', 'follows from the paper\'s rule', 2], ['proved', 'B x decides, for x times x', 'by the ratio, in this film', 3], ['ours', 'jar, ice, float, all numbers', 'one decay for all is assumed', 4]].map(Object.freeze));
const testedSet = set('ts', (l) => { const out = [...backdrop('ts')]; const x = V.RUN.above.at(V.RUN.above.T * ramp(l, 1, 14)); out.push(...jar('ts', { x: -2.0, k: 0.6, sizes: x, B: null, toll: pay(x, square) }));
  LINES.forEach(([k, a, b, beat], i) => { if (l < T5[beat] + 0.3) return; const y = 2.66 - i * 0.62; out.push({ id: `ts-${k}-tag`, kind: 'slab', material: 'stone', channel: 2, tint: ['#5c5a8a', '#33646b', '#6a5a2c', '#8a4a30'][i], pos: on(-0.68, y), size: [0.86, 0.32, 0.12], g: 40 }, say(`ts-${k}-t`, k, -0.68, y, { align: 'center', h: 0.18 })); out.at(-1).pos[2] += 0.22; out.push(say(`ts-${k}-a`, a, -0.16, y + 0.11, { h: 0.165, ink: 'gold' }), say(`ts-${k}-b`, b, -0.16, y - 0.15, { h: 0.14 })); }); return out; },
(l) => [note(l < T5[3] ? 'the order of the weights also rules a signal that bends down' : 'its closing sentence on weights is too wide; we use the exact part', l)]);

const codaSet = set('cd', (l) => { const x = during(V.LIFT.run, l, [T4[2], 14]); return [...backdrop('cd'), ...jar('cd', { sizes: x, B, toll: pay(x, square) }), say('cd-one', 'straight: B', 0.6, 2.2, { h: 0.24 }), say('cd-two', 'rising: B x', 0.6, 1.75, { h: 0.24, ink: 'gold' })]; });

export { A, PH };
export const SETS = Object.freeze({ jar: jarSet, law: lawSet, ratio: ratioSet, straight: straightSet, rising: risingSet, flip: flipSet, keeps: keepsSet, three: threeSet, stand: standSet, lift: liftSet, real: realSet, choose: chooseSet, tested: testedSet, coda: codaSet });
