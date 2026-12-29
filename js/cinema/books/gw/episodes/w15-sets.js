/** Film w15 (book gw): its scenes as pure functions of time, on ./w15-kit.js. Every boat, cap, row and number is read from a run of the law. */
import { set as plainSet, lab, win, ease, clamp01, range, TOP, lerp, TINT, BOATS, BAY, at, scene, timetable, moment, between, say, line, row, columns, rule, plot, on, BESIDE } from './w15-kit.js';
import { pose, VIEW, T4, T5, T6 } from './w15-play.js';
import * as V from './w15-values.js';

const { num, story, folds, share } = V;
const rise = (l, t) => clamp01((l - t) / 0.4);
/** The notes stand on the open sea before the basin. */
const NOTE_AT = [0, TOP + 0.09, 1.7];
const note = (text, l, from = 0.5, where = NOTE_AT) => lab('brk', text, where, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** While the chapter's title stands over the picture (to CARD seconds) nothing is written on the slate behind it. */
export const CARD = 3.4; export const underCard = (pieces) => pieces.filter((p) => !/-w-/.test(p.id));
const set = (q, layout, labels) => plainSet(q, (l) => (l < CARD ? underCard(layout(l)) : layout(l)), labels);
/** Slate pieces appear softly from time t on; before it they are not there. */
const from = (l, t, pieces) => (l > t ? [pieces].flat(3).map((p) => ({ ...p, alpha: (p.alpha ?? 1) * rise(l, Math.max(t, CARD)) })) : []);
const w = (q, id) => `${q}-w-${id}`; const text = (q, id, s, n, o) => say(w(q, id), s, line(n), o); const rowOf = (q, id, n, name, classes, o) => row(w(q, id), n, name, classes, o);

const same = () => story('same'); const turned = () => story('turned'); const memo = (f) => { let v; return () => (v ??= f()); };
/** What the scenes play: which rounds, when, for how long (film seconds). Built at first use. */
export const PLAN = Object.freeze({
  quay: [{ round: 0, visits: [1, 4], t0: 5.6, dur: 5.4 }], average: [{ round: 0, visits: [1, 4], t0: 0.5, dur: 4.5 }, { round: 0, visits: [4, 5], t0: 17.0, dur: 1.4 }],
  round: [{ round: 0, t0: 3.7, dur: 6.8 }], again: [{ round: 1, t0: 0.9, dur: 3.1 }, { round: 2, t0: 4.6, dur: 3.1 }, { round: 3, t0: 8.0, dur: 3.1 }, { round: 4, t0: 11.4, dur: 3.1 }],
  rest: [{ round: 5, t0: 0.8, dur: 5.6 }, { round: 6, t0: 9.2, dur: 2.85 }],
  turn: [{ round: 4, t0: 0.8, dur: 3.2 }, { round: 5, t0: 7.0, dur: 3.6 }, { round: 6, t0: 15.2, dur: 2.8 }], border: [{ round: 5, t0: 5.6, dur: 2.0 }],
  ran: [{ round: 4, t0: 0.6, dur: 3.0 }, { round: 5, t0: 3.6, dur: 3.0 }, { round: 6, t0: 7.0, dur: 3.0 }, { round: 7, t0: 10.0, dur: 3.0 }], mixed: [{ round: 3, t0: 14.6, dur: 3.0 }, { round: 4, t0: 17.8, dur: 3.0 }],
  gentle: [{ round: 20, t0: 0.6, dur: 3.2 }, { round: 21, t0: 4.0, dur: 3.2 }], strong: [{ round: 20, t0: 8.0, dur: 2.6 }], again05: [{ round: 22, t0: 11.4, dur: 3.0 }, { round: 23, t0: 14.4, dur: 3.0 }],
  folds: [{ round: 0, t0: 7.4, dur: 5.6 }, { round: 1, t0: 13.0, dur: 4.6 }], whose: [{ round: 5, t0: 0.8, dur: 7.6 }, { round: 6, t0: 8.6, dur: 7.6 }], coda: [{ round: 5, t0: 0.8, dur: 3.0 }], codaTurn: [{ round: 4, t0: 4.4, dur: 3.0 }, { round: 5, t0: 7.6, dur: 3.2 }, { round: 6, t0: 11.0, dur: 3.2 }],
});
const RUN = { quay: same, average: same, round: same, again: same, rest: same, turn: turned, border: turned, ran: turned, mixed: () => story('2'), gentle: () => story('turned', 0.05, 26), strong: () => story('turned', 1, 26), again05: () => story('turned', 0.05, 26), whose: same, coda: same, codaTurn: turned };
const tables = {}; export const table = (name) => (tables[name] ??= name === 'folds' ? timetable(folds(1), PLAN.folds, { centres: V.FOLD, start: V.FOLD_START }) : name === 'one' ? timetable(V.ONE(), [{ round: 0, t0: 13.0, dur: 1.8 }]) : timetable(RUN[name](), PLAN[name]));
const play = (q, name, l) => scene(q, moment(table(name), l));
/** One timetable, then another: the boats glide to their new places over GLIDE seconds from t on. */
export const GLIDE = 0.8; const then = (l, a, t, b) => (l < t ? moment(table(a), l) : between(moment(table(a), t), moment(table(b), Math.min(l, t + GLIDE)), clamp01((l - t) / GLIDE)));
const swap = (l, a, t, b) => (l >= t + GLIDE ? moment(table(b), l) : then(l, a, t, b));

// ---- the quay -------------------------------------------------------------------------------------------------------------------------------------
const quaySet = set('qu', (l) => [...play('qu', 'quay', l), ...from(l, T5[1] + 0.2, [text('qu', 'a', '24 bollards, 4 boats', 0)]), ...from(l, T5[3], rowOf('qu', 'now', 1.3, 'would come', V.D.classes(V.G, same().rounds[0].visits[3].w)))],
  (l) => [note(l < T5[1] ? 'wall stones, a coping that juts out, iron bollards with a wide head' : l < T5[2] ? 'clinker boats: planks that overlap; the rope at the bow is the painter' : l < T5[3] ? 'the row has two ends: bollards 1 and 24 are not neighbours' : 'the same 24 caps, as a row on the slate', l)]);

// ---- pattern, weights, signal ---------------------------------------------------------------------------------------------------------------------
/** The slate's window on the inputs: 80 to 140 of the 200, and how high a hump is drawn. */
export const ZOOM = Object.freeze({ a: 80, b: 140, k: 13, y: 0.16 }); const zx = (i) => lerp(-2.7, 2.7, (i - ZOOM.a) / (ZOOM.b - ZOOM.a));
const hump = (id, v, tint, thick) => plot(id, range(31).map((i) => { const c = ZOOM.a + 2 * i; return [zx(c), ZOOM.y + ZOOM.k * v[c]]; }), tint, thick);
const mixture = (u) => range(200).map((i) => u.reduce((s, x, k) => s + (x ? x * V.PATTERNS[k][i] : 0), 0));
const stands = memo(() => { const r = V.ONE(); return { old: mixture(r.first.w[2]), now: mixture(r.rounds[0].w[2]), sig: V.D.signals(V.G, r.first.w, 13) }; });
const standsSet = set('st', (l) => {
  const { old, now, sig } = stands(); const u = ease(clamp01((l - 13.85) / 1.0)); const out = [...play('st', 'one', l)]; const base = [rule(w('st', 'axis'), -2.7, 2.7, ZOOM.y), hump(w('st', 'h13'), V.PATTERNS[12], TINT.chalk)];
  if (l < T6[5]) out.push(...from(l, 0, base), ...from(l, T6[1], [hump(w('st', 'h14'), V.PATTERNS[13], TINT.ice)]));
  if (l > T6[2] && l < T6[5]) out.push(...from(l, T6[2], [hump(w('st', 'boat'), old.map((v, i) => lerp(v, now[i], u)), TINT.gold, 0.03)]));
  if (l < T6[1]) out.push(...from(l, 0, [text('st', 'a', 'pattern 13, inputs 80 to 140', 0)]));
  else if (l < T6[2]) out.push(...from(l, T6[1], [text('st', 'b', 'patterns 13 and 14', 0)]));
  else if (l < T6[3]) out.push(...from(l, T6[2], [text('st', 'c', 'gold: weights of boat 3', 0, { ink: 'gold' })]));
  else if (l < T6[4]) out.push(...from(l, T6[3], [text('st', 'd', `at 14: boat 3 ${num(sig[2], 4)}, boat 4 ${num(sig[3], 4)}`, 0, { ink: 'gold' })]));
  else if (l < T6[5]) out.push(...from(l, T6[4], [text('st', 'e', 'new z = (1 - a) z + a P', 0, { ink: 'gold' })]));
  else out.push(...from(l, T6[5], [text('st', 'f', 'new z = (1 - a) z + a P', 0, { ink: 'gold' }), text('st', 'g', 'a = 1 - exp(-practice)', 1.3), text('st', 'h', `practice 3: a = ${num(V.A, 3)}`, 2.4)]));
  return out;
}, (l) => [note(l < T6[1] ? 'part of the 200 inputs, drawn large; each hump\'s sum is 1' : l < T6[2] ? 'the quay shows likeness, not a place in the brain' : l < T6[3] ? 'z: a weight for each input; a boat is a direction, not a thing in the brain' : l < T6[4] ? 'at even spacing the nearest boat has the largest signal, except near a border' : l < T6[5] ? 'the rope is the choice: the other boats keep their weights' : 'one unit of practice: the time constant of learning', l)]);

// ---- the fading average ---------------------------------------------------------------------------------------------------------------------------
export const FORMULA = Object.freeze(['new z = a P + (1 - a) z', 'z = a P + (1-a) (a P\' + (1-a) z\')', 'z = a P + (1-a) a P\' + (1-a)² a P\'\' ...']);
const averageSet = set('av', (l) => [...play('av', 'average', l), ...from(l, T6[1], [text('av', 'a', FORMULA[0], 0, { ink: 'gold' })]), ...(l < T6[4] ? from(l, T6[2], [text('av', 'b', FORMULA[1], 1.2)]) : []), ...(l < T6[4] ? from(l, T6[3], [text('av', 'c', FORMULA[2], 2.4, { ink: 'ice' })]) : []),
  ...from(l, T6[4], ['last visitor', 'one before', 'two before'].flatMap((s, i) => [text('av', `n${i}`, s, 1.3 + 1.15 * i), ...columnsAcross(w('av', `bar${i}`), -0.75, 2.4 * V.FADE[i], line(1.3 + 1.15 * i)), text('av', `v${i}`, num(V.FADE[i], 3), 1.3 + 1.15 * i, { x: 2.78, align: 'right', ink: 'gold' })]))],
(l) => [note(l < T6[1] ? 'each time the boat goes .950 of the way' : l < T6[2] ? 'P: the visitor\'s pattern; z: the weights, where the boat lies' : l < T6[4] ? 'P\': the visitor before, P\'\': the one before that, among those this boat won' : l < T6[5] ? 'all these parts together make 1' : `after bollards 1 to 5 it lies at ${num(same().rounds[0].visits[4].w.map(V.D.place)[0])}`, l)]);
function columnsAcross(id, x, len, y) { return len > 0.003 ? [{ id, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: BOATS[0], thick: 0.06, g: 24, float: 'a bar drawn on the slate', paths: [[on(x, y, 0.03), on(x + len, y, 0.03)]] }] : []; }

// ---- the first round, and the same again ------------------------------------------------------------------------------------------------------------
const roundSet = set('ro', (l) => { const r = same(); return [...play('ro', 'round', l), ...from(l, CARD, rowOf('ro', 'r0', 0, 'start', r.first.classes)), ...from(l, table('round').end + 0.1, rowOf('ro', 'r1', 1.1, 'round 1', r.rounds[0].classes, { was: r.first.classes, right: r.rounds[0].changed })), ...from(l, T5[4], [text('ro', 'p', `at ${r.rounds[0].places.map((p) => num(p)).join('  ')}`, 2.5, { ink: 'gold' })])]; },
  (l) => [note(l < T5[1] ? '10 and 16 lie halfway between two boats: the lower number gets them' : l < T5[3] ? 'a cap can change without a visit: only the boats have moved' : l < T5[4] ? 'a dot: another boat than in the row above' : 'place: mean number of the patterns in the weights', l)]);
const doneAt = (name, k) => { const v = table(name).visits; const r = PLAN[name][k].round; return v.filter((x) => x.round === r).at(-1).t1; };
const againSet = set('ag', (l) => { const r = same(); return [...play('ag', 'again', l), ...from(l, CARD, rowOf('ag', 'r1', 0, 'round 1', r.rounds[0].classes)), ...[1, 2, 3, 4].flatMap((k) => from(l, doneAt('again', k - 1) + 0.05, rowOf('ag', `r${k + 1}`, 1.08 * k, `round ${k + 1}`, r.rounds[k].classes, { was: r.rounds[k - 1].classes, right: r.rounds[k].changed })))]; },
  (l) => [note(l < T6[1] ? 'he is hauling the same boats, from other places' : l < T6[4] ? 'gold: how many caps differ from the row above' : l < T6[5] ? 'found by running it: not a theorem for every set of patterns' : `where it rests depends on spacing and start; here ${share(r5()).join(', ')}`, l)]);
const r5 = () => same().rounds[4].classes;
const restSet = set('re', (l) => { const r = same(); return [...play('re', 'rest', l), ...(l < T5[4] ? [...from(l, CARD, [text('re', 'f', 'old place counts (1 - a)^n', 0, { ink: 'gold' }), text('re', 'n1', `n = 1:  ${num(1 - V.A, 4)}`, 1.3), text('re', 'n2', `n = 2:  ${num((1 - V.A) ** 2, 4)}`, 2.4)]), ...from(l, T5[2], [text('re', 'n3', 'n = 18: less than 1e-23', 3.5)])] : from(l, T5[4], [rowOf('re', 'r5', 0.4, 'round 5', r.rounds[4].classes), rowOf('re', 'r6', 1.6, 'round 6', r.rounds[5].classes, { was: r.rounds[4].classes, right: r.rounds[5].changed }), rowOf('re', 'r7', 2.8, 'round 7', r.rounds[6].classes, { was: r.rounds[5].classes, right: r.rounds[6].changed })]))]; },
  (l) => [note(l < T5[1] ? 'yellow is called 18 times in a round, each other boat twice' : l < T5[2] ? 'n: how often the boat was called since then' : l < T5[4] ? 'two callers are enough to wipe out nearly all of the old place' : 'other orders and other patterns: see the next scenes', l)]);

// ---- the walker turns -------------------------------------------------------------------------------------------------------------------------------
const turnSet = set('tu', (l) => { const r = turned().rounds; return [...play('tu', 'turn', l), ...from(l, doneAt('turn', 0) + 0.05, rowOf('tu', 'r5', 0, 'after up', r[4].classes)), ...from(l, doneAt('turn', 1) + 0.05, rowOf('tu', 'r6', 1.2, 'after down', r[5].classes, { was: r[4].classes, right: r[5].changed })), ...from(l, doneAt('turn', 2) + 0.05, rowOf('tu', 'r7', 2.4, 'after up', r[6].classes, { was: r[5].classes, right: r[6].changed }))]; },
  (l) => [note(l < T6[1] ? 'started again from bollards 1, 7, 13, 19; this is its fifth round' : l < T6[2] ? `at ${turned().rounds[4].places.map((p) => num(p)).join(', ')}` : l < T6[3] ? 'only the order is new: each bollard is visited once a round' : l < T6[4] ? `at ${turned().rounds[5].places.map((p) => num(p)).join(', ')}` : l < T6[5] ? 'a dot: another boat than in the row above' : 'from the third round on, two pictures take turns', l)]);
/** Chalk lines across the quay at the borders, at the places given in numbers of bollards. */
const chalkLine = (q, i, p, o = {}) => ({ id: `${q}-coping-border${i}`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#ffffff', thick: 0.012, g: 12, paths: [[at(V.ofNumber(p), BAY.bollard + 0.1, BAY.h + 0.02), at(V.ofNumber(p), BAY.walk + 0.42, BAY.h + 0.02)]], ...o });
export const MIDS = (r) => [0, 1, 2].map((j) => (r.places[j] + r.places[j + 1]) / 2);
const borderSet = set('bo', (l) => { const [a, b] = [turned().rounds[4], turned().rounds[5]]; const m = MIDS(a); const d = MIDS(b); const now = doneAt('border', 0); const u = ease(clamp01((l - now) / 0.6)); const calc = (r) => `(${num(r.places[0])} + ${num(r.places[1])}) / 2 = ${num(MIDS(r)[0])}`; const lines = l > T5[3] ? [0, 1, 2] : [0];
  return [...play('bo', 'border', l), ...(l > T5[1] - 0.2 ? lines.map((i) => chalkLine('bo', i, lerp(m[i], d[i], u), { alpha: rise(l, i ? T5[3] : T5[1] - 0.2) })) : []), ...from(l, CARD, rowOf('bo', 'up', 0, 'after up', a.classes)), ...from(l, T5[1], [text('bo', 'c1', calc(a), 1.2, { ink: 'gold' })]), ...from(l, now + 0.1, [rowOf('bo', 'down', 2.6, 'after down', b.classes, { was: a.classes, right: b.changed }), text('bo', 'c2', calc(b), 3.8, { ink: 'gold' })])]; },
(l) => [note(l < T5[1] ? 'the picture of the scene before, held still' : l < T5[2] ? 'white line: halfway between yellow and red' : l < T5[3] ? 'halfway holds for even spacing; in general the products decide' : l < T5[4] ? 'three borders between four boats' : '4 + 4 + 5 = 13: the bollards between the old and the new borders', l)]);

// ---- long runs ------------------------------------------------------------------------------------------------------------------------------------
export const CHART = Object.freeze({ x: (i) => -1.65 + 0.11 * i, y: 0.2, k: 0.04 }); const SHUFFLE = T6[4] - 0.5;
const alwaysSet = set('al', (l) => { const r = turned().rounds; const n = (order) => V.counts(order, 21, 60); const mix = l > SHUFFLE; const out = scene('al', swap(l, 'ran', SHUFFLE, 'mixed'));
  if (l < T6[2]) out.push(...from(l, CARD, [text('al', 'h', 'caps changed, rounds 21 to 60', 0), rule(w('al', 'axis'), -1.75, 2.75, CHART.y), text('al', 'k', String(n('turned')[0]), 3.1, { ink: 'gold' }), columns(w('al', 'cols'), range(40).map(CHART.x), n('turned').map((v) => CHART.k * v), CHART.y, TINT.gold, 0.036)]));
  else if (!mix) out.push(...from(l, T6[2], [rowOf('al', 'v1', 0, 'came, up', r[4].who), rowOf('al', 'v2', 1.1, 'came, down', r[5].who, { was: r[4].who, right: r[5].otherAtVisit })]), ...from(l, T6[3], [rowOf('al', 'c1', 2.6, 'after up', r[4].classes), rowOf('al', 'c2', 3.7, 'after down', r[5].classes, { was: r[4].classes, right: r[5].changed })]));
  else out.push(...from(l, T6[4], [text('al', 'h2', 'other boat at the visit, a round:', 0), ...V.SEEDS.map((s, i) => text('al', `s${i}`, `shuffled run ${i + 1}: ${num(V.atVisit(s), 1)}`, 1.3 + 1.05 * i, { ink: 'gold' }))]));
  return out; },
(l) => [note(l < T6[1] ? 'one column a round, all alike' : l < T6[2] ? `without noise; with a millionth of noise ${V.noisy().least} to ${V.noisy().most}, on average ${num(V.noisy().mean, 0)}` : l < T6[3] ? `no dot; with that noise about ${num(V.noisy().other, 0)} bollard a round meets another boat` : l < T6[4] ? 'the code read between the rounds is the one that will not settle' : l < T6[5] ? 'three runs of ours, means over rounds 21 to 400' : 'shown there: one drift and one way back, in a drawing', l)]);
export const PULLCOLS = Object.freeze({ x: (i) => -2.3 + 0.92 * i, y: 0.42, k: 0.057 });
const STRONG = T5[2] - 0.2; const SOFT = T5[3] - 0.2;
const gentleSet = set('ge', (l) => { const m = l < SOFT ? swap(l, 'gentle', STRONG, 'strong') : swap(l, 'strong', SOFT, 'again05'); const v = V.lateOf('turned'); const out = scene('ge', m); const show = (i) => (i < 3 ? T5[1] : T5[2]);
  out.push(...from(l, T5[1], [text('ge', 'h', 'caps changed, by practice', 0), rule(w('ge', 'axis'), -2.75, 2.75, PULLCOLS.y)]));
  V.PULLS.forEach((L, i) => out.push(...from(l, show(i), [say(w('ge', `l${i}`), num(L), 0.25, { x: PULLCOLS.x(i), align: 'center' }), say(w('ge', `n${i}`), num(v[i], 1), PULLCOLS.y + PULLCOLS.k * v[i] + 0.15, { x: PULLCOLS.x(i), align: 'center', ink: 'gold' }), ...columns(w('ge', `col${i}`), [PULLCOLS.x(i)], [PULLCOLS.k * v[i]], PULLCOLS.y, i < 3 ? TINT.ice : TINT.gold, 0.13)])));
  return out; },
(l) => [note(l < T5[1] ? 'practice .05: the boat goes .049 of the way' : l < T5[2] ? 'in the same order, all six lengths come to rest' : l < T5[3] ? 'now practice 1: the boat goes .632 of the way' : l < T5[4] ? 'practice .05 again: .951 of the old place is kept' : `shuffled, .2 still changes a cap in one round of ${Math.round(1 / V.shuffledLate(0.2))}`, l)]);

// ---- groups ---------------------------------------------------------------------------------------------------------------------------------------
/** The bollards glide from the even row to the groups while the scene opens. */
export const foldCentres = (l) => { const u = ease(clamp01((l - 1.7) / 1.2)); return u >= 1 ? V.FOLD : V.FOLD.map((c, i) => lerp(V.CENTRES[i], c, u)); };
const foldsSet = set('fo', (l) => { const m = moment(table('folds'), l); const c = foldCentres(l); const u = ease(clamp01((l - 1.7) / 1.2)); const g = u < 1 ? { ...m, places: m.places.map((p, j) => lerp(V.CENTRES[V.FOLD_START[j]], p, u)), ends: m.ends.map((p, j) => lerp(V.CENTRES[V.FOLD_START[j]], p, u)), who: lerp(V.CENTRES[table('folds').visits[0].k] - BESIDE, m.who, u) } : m; const r = folds(1);
  return [...scene('fo', g, c), ...(l < T6[3] ? from(l, T6[1], [text('fo', 'a', `smallest inside: ${num(V.GUARD.inside, 5)}`, 0, { ink: 'gold' }), text('fo', 'b', `largest across:  ${num(V.GUARD.across, 5)}`, 1.15), text('fo', 'c', 'inside > across: condition holds', 2.5)]) : []),
    ...from(l, T6[3], [rowOf('fo', 'r0', 0, 'start', r.first.classes), ...(l > doneAt('folds', 0) ? rowOf('fo', 'r1', 1.1, 'round 1', r.rounds[0].classes, { was: r.first.classes, right: r.rounds[0].changed }) : []), ...(l > doneAt('folds', 1) ? rowOf('fo', 'r2', 2.2, 'round 2', r.rounds[1].classes, { was: r.rounds[0].classes, right: r.rounds[1].changed }) : [])])]; },
(l) => [note(l < T6[1] ? 'four inputs apart inside a group; the row before had 8.33 between all' : l < T6[2] ? 'the start of each boat counts as a member of its group' : l < T6[3] ? 'also needed: patterns of one length, and a threshold below these products' : l < T6[4] ? 'a shuffled order; the caps are read after every visit' : l < T6[5] ? 'a mixture\'s signal lies between those of its parts' : 'at five inputs apart it fails, yet nothing changed in five runs of ours', l)]);

// ---- the hold -------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'order', label: 'Order: 1 always up, 2 up and down', min: 1, max: 2, step: 1 }, { id: 'pull', label: 'Pull: 1 to 6, from .01 to 3', min: 1, max: 6, step: 1 }, { id: 'guess', label: 'Guess: still changing? 1 no, 2 yes', min: 1, max: 2, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ order: 2, pull: 6, guess: 1 }); const tidy = (st) => ({ order: st.order >= 1.5 ? 'turned' : 'same', L: V.PULLS[Math.round(st.pull) - 1], guess: Math.round(st.guess) });
export const perRound = (st) => { const { order, L } = tidy(st); return V.lateOf(order)[V.PULLS.indexOf(L)]; };
export const right = (st) => (perRound(st) > 0 ? 2 : 1) === tidy(st).guess;
export const readout = (st) => { const { order, L } = tidy(st); return `${order === 'same' ? 'always up' : 'up and down'}, practice ${num(L)}`; };
export function judge(st) {
  const { order, L } = tidy(st); const n = num(perRound(st), 1); const a = num(V.D.part(L));
  if (right(st)) return { won: true, say: n === '0' ? `Right: none. ${order === 'same' ? 'The last callers are the same each round.' : `Each pull is only ${a} of the way, so the last callers count little.`}` : `Right: ${n} a round. Each pull is ${a} of the way, and the last callers are others each time.` };
  return { won: false, say: order === 'same' ? 'Not so. Who calls a boat last in this order, and who in the next round?' : 'Not so. The last callers differ. But how much does one caller count at this pull?' };
}
const holdTable = (() => { const M = new Map(); return (order, L) => { const k = `${order} ${L}`; if (!M.has(k)) { const t = V.tail(order, L); M.set(k, timetable(t, [{ round: 0, t0: 0.5, dur: 2.6 }, { round: 1, t0: 3.6, dur: 2.6 }], { ends: t.ends })); } return M.get(k); }; })();
const still = memo(() => { const r = same(); return { places: r.first.w.map((u) => V.middle(u)), ends: V.START.map((k) => V.CENTRES[k]), caps: r.first.classes.map((j) => ({ j, hop: 1 })), who: V.CENTRES[0] - BESIDE, step: 0, high: 0, hand: [0, 0, 0, 0], pull: 0, active: null }; });
export const HOLD_END = 6.3;
export function holdLayout(st, time) {
  const { order, L } = tidy(st); const head = say('ch-w-head', readout(st), line(0)); const won = right(st) && time !== undefined;
  if (!won) return [...scene('ch', still()), head, say('ch-w-ask', 'rounds 301 to 400: still changing?', line(1.4), { ink: 'gold' })];
  const t = V.tail(order, L); const T = holdTable(order, L); const l = time; const d = [T.visits[23].t1, T.visits[47].t1];
  return [...scene('ch', moment(T, l)), head, ...row('ch-w-r0', 1.15, 'before', t.first.classes), ...(l > d[0] ? row('ch-w-r1', 2.25, 'round 399', t.rounds[0].classes, { was: t.first.classes, right: t.rounds[0].changed }) : []), ...(l > d[1] ? [...row('ch-w-r2', 3.35, 'round 400', t.rounds[1].classes, { was: t.rounds[0].classes, right: t.rounds[1].changed }), say('ch-w-mean', `mean of 100 rounds: ${num(perRound(st), 1)}`, line(4.5), { ink: 'gold' })] : [])];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START), (l) => [note(l < T4[2] ? 'pulls: practice .01, .05, .2, .5, 1 or 3' : 'all twelve settings were run for 400 rounds', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Still changing after 300 rounds?', goal: 'Set the walker\'s order and the length of a pull. Say if bollards still change boat. A right guess plays rounds 399 and 400.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [], camera: { ...pose(VIEW.choose), phone: { look: [-0.05, -0.5, -0.6], span: 6.6 } },
});

// ---- whose, coda ----------------------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['1976:', 'law, theorem 2, a warning', 0], ['ours:', 'harbour, orders, counts', 1], ['others:', 'pulls that shrink to nothing', 2], ['1976, II:', 'an expectation, compared', 3], ['not run:', 'cells that share a visitor', 4]].map(Object.freeze));
const whoseSet = set('wh', (l) => [...play('wh', 'whose', l), ...LINES.flatMap(([k, a, beat], i) => from(l, Math.max(CARD, T5[beat] + 0.2), [text('wh', `k${i}`, k, 1.08 * i, { ink: 'gold' }), text('wh', `a${i}`, a, 1.08 * i, { x: -1.45 })]))],
  (l) => [note(l < T5[1] ? 'the theorem needs its groups; the warning was argued in words' : l < T5[2] ? 'round 6 of the same order, in motion' : l < T5[3] ? 'as in Kohonen\'s maps and in vector quantization' : l < T5[4] ? 'part II of the same paper: the start of adaptive resonance' : 'several winners, noise, unequal lengths: not run here', l)]);
const TURNED = T5[1] - 0.2;
const codaSet = set('cd', (l) => { const r = turned().rounds; const r0 = same().rounds; return [...scene('cd', swap(l, 'coda', TURNED, 'codaTurn')), ...(l < TURNED ? from(l, CARD, []) : [...from(l, doneAt('codaTurn', 0) + 0.05, rowOf('cd', 'a', 0, 'after up', r[4].classes)), ...from(l, doneAt('codaTurn', 1) + 0.05, rowOf('cd', 'b', 1.2, 'after down', r[5].classes, { was: r[4].classes, right: r[5].changed })), ...from(l, doneAt('codaTurn', 2) + 0.05, rowOf('cd', 'c', 2.4, 'after up', r[6].classes, { was: r[5].classes, right: r[6].changed }))])]; },
  (l) => (l > T5[3] ? [note('an example of ours: pulls over 3/4; at each visit the other cell wins', l, T5[3] + 0.3)] : []));

export const SETS = Object.freeze({ quay: quaySet, stands: standsSet, average: averageSet, round: roundSet, again: againSet, rest: restSet, turn: turnSet, border: borderSet, always: alwaysSet, gentle: gentleSet, folds: foldsSet, choose: chooseSet, whose: whoseSet, coda: codaSet });
