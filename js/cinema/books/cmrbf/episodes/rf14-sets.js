/**
 * Film rf14 (book cmrbf): its first six scenes as sets for the shared dive kit (tray, fences, throws, birthday, tilt, beam).
 * Every pair of dice lies in its own compartment and every fence holds the pairs its event names (counted by chance.share);
 * the seeded throws are one sample run; every thread joins a pair of figures (253 for 23); the board's curves are the computed
 * chances; the beam tilts by the computed torque about its knife edge. Slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, trayStone, dice, ALL, trayNumerals, fence, FENCES,
  cellLoop, cellX, cellZ, DT, ring, beamBalance, BM, plate } from './rf14-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf14-play.js';
import * as V from './rf14-values.js';

const F = V.fmt;
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));
export const beatOf = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), 0);
/** A row of words for the scene (left), row k; o.y, o.x, o.z place it. */
export const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -5.0, (o.y ?? TOP + 2.45) - 0.24 * k, o.z ?? 0.45], { h: o.h ?? 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });
const TR = { y: TOP + 1.0, z: -0.95, x: -4.75 }; // words behind the tray
/** 0 → 1 over 0.9 s after t0, eased. */
export const go = (l, t0, d = 0.9) => { const u = clampT((l - t0) / d, 0, 1); return u * u * (3 - 2 * u); };
const inEv = (ev) => (q) => ev({ a: q.a, b: q.b, sum: q.a + q.b });
const ringsOn = (id, pairs) => pairs.map((q, k) => ({ id: `${id}${k}`, kind: 'ring', material: 'wax', channel: 2, tint: '#f0deb5', pos: [cellX(q.a), TOP + DT.base + 0.012, cellZ(q.b)], rot: [Math.PI / 2, 0, 0], radius: 0.145, thick: 0.012, g: 16, float: 'a wax ring laid on the tray\'s floor' }));
const trayBase = (id) => [floor(`${id}-floor`), ...trayStone(`${id}-tray`), ...trayNumerals(`${id}-num`)];

// ================================================ tray: the sample space ===========================================================
const traySet = set('ty', (l) => {
  const b = beatOf(l, T6);
  const tent = V.TRAY.tent;
  return [
    ...trayBase('ty'), ...dice('ty-d', ALL),
    ...(b >= 1 ? [fence('ty-seven', FENCES.seven, { alpha: go(l, 4.0) })] : []),
    ...(b >= 5 ? [...plotBoard('ty'), baseLine('ty-base'), bars('ty-tent', tent.map((c) => 0.28 * c * go(l, 17.6)), { thick: 0.08 })] : []),
    above('ty-r0', b >= 5 ? 'ways to make each sum, 2 to 12' : 'Ω: 36 ordered pairs', 0, TR),
    above('ty-r1', b >= 1 ? `inside the fence: ${V.TRAY.seven} pairs` : 'first die across, second down', 1, TR),
    ...slate('ty-pf', l, T6, [[0, 'Ω = {(1,1), (1,2), …, (6,6)}'], [1, 'event: a set of outcomes'], [2, 'P(A) ≥ 0'], [2, 'P(Ω) = 1'], [2, 'A, B disjoint: P(A∪B) = P(A) + P(B)'], [3, 'equally likely: P(A) = |A| / 36'],
      [4, `P(sum 7) = 6/36 = ${V.TRAY.p7}`], [5, 'ways(s) = 6 − |s − 7|']], { h: 0.15 }),
  ];
}, (l) => [
  lab('first', 'first die: across', [DT.cx + 0.4, TOP + 0.05, cellZ(6) + 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.6, 3.9) }),
  lab('fence', 'the wax fence: the event "sum is 7"', [DT.cx, TOP + 0.05, cellZ(6) + 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 7.0, 7.3) }),
  lab('tent', 'the tent peaks at 7: the long diagonal', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 20.0, 20.3) }),
]);

// ================================================ fences: complement and inclusion-exclusion ==========================================
const OVER = cellLoop([[5.68, 3.62], [6.34, 3.62], [6.34, 6.34], [5.68, 6.34]], 0.1);
const fencesSet = set('fe', (l) => {
  const b = beatOf(l, T5);
  const counts = [V.TRAY.a, V.TRAY.b, V.TRAY.ab, V.TRAY.aub];
  return [
    ...trayBase('fe'), ...dice('fe-d', ALL),
    ...(b <= 1 ? [fence('fe-seven', FENCES.seven)] : [fence('fe-a', FENCES.firstSix, { tint: '#f0deb5' }), fence('fe-b', FENCES.tenUp, { tint: '#e0a060', alpha: go(l, 7.6) })]),
    ...(b >= 3 ? [fence('fe-ab', OVER.map(([u, v]) => [u, v]), { tint: '#f0c050', alpha: go(l, 11.0) })] : []),
    ...(b >= 3 ? [...plotBoard('fe'), baseLine('fe-base'), bars('fe-n', counts.map((c) => 0.18 * c * go(l, 11.0)), { thick: 0.12 })] : []),
    above('fe-r0', b <= 1 ? `outside the fence: ${36 - V.TRAY.seven} of 36` : `A ${V.TRAY.a}, B ${V.TRAY.b}`, 0, TR),
    above('fe-r1', b <= 1 ? `share ${V.TRAY.notSeven}` : b >= 3 ? `both ${V.TRAY.ab}, either ${V.TRAY.aub}` : 'A: first die 6;  B: sum ≥ 10', 1, TR),
    ...slate('fe-pf', l, T5, [[0, 'A, not A disjoint; together Ω'], [0, 'P(A) + P(not A) = 1'], [1, `1 − ${V.TRAY.p7} = ${V.TRAY.notSeven}`], [2, 'P(A) = P(A only) + P(both)'], [2, 'P(B) = P(B only) + P(both)'], [3, 'P(A∪B) = P(A) + P(B) − P(A∩B)'],
      [3, `${V.TRAY.aub} = ${V.TRAY.a} + ${V.TRAY.b} − ${V.TRAY.ab}`], [4, '64 × 64 = 4096 event pairs: all hold']], { h: 0.15 }),
  ];
}, (l) => [
  lab('pale', 'pale wax: A;  amber: B;  gold: both', [DT.cx, TOP + 0.05, cellZ(6) + 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
  lab('bars', 'counts: A, B, both, either', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ throws: independence and the complement trick ======================================
const EVEN = ALL.filter((q) => q.a % 2 === 0 && q.b % 2 === 0);
const one4 = V.RUN4.map((a, i) => ({ a, x: cellX(i + 2), z: cellZ(6) }));
const pairs24 = V.RUN24.map(([a, b2], i) => ({ a, b: b2, x: cellX(1 + (i % 6)), z: cellZ(1 + Math.floor(i / 6)) }));
const chanceCurve = (p, N) => range(N + 1).map((k) => [k / 30, 1.8 * (1 - (1 - p) ** k)]);
const throwsSet = set('th', (l) => {
  const b = beatOf(l, T6);
  const showBoard = b >= 2 && b <= 4;
  return [
    ...trayBase('th'),
    ...(b <= 1 ? [...dice('th-d', ALL), ...(b === 1 ? ringsOn('th-even', EVEN) : [])] : b <= 4 ? dice('th-d', l < 10.6 ? one4 : pairs24) : [...dice('th-d', ALL), fence('th-c1', cellLoop([[0.6, 0.58], [1.42, 0.58], [1.42, 6.42], [0.6, 6.42]], 0.12)), fence('th-c2', cellLoop([[1.58, 0.58], [2.4, 0.58], [2.4, 6.42], [1.58, 6.42]], 0.12), { tint: '#e0a060' })]),
    ...(showBoard ? [...plotBoard('th'), baseLine('th-base'), curve('th-half', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }),
      curve('th-six', chanceCurve(1 / 6, 8), { material: 'brass', thick: 0.012 }), curve('th-dbl', chanceCurve(1 / 36, 30), { material: 'thread', tint: '#e0b04a', thick: 0.01 }),
      { id: 'th-pts', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(4 / 30, 1.8 * V.THROW.six4v, 1, 0.05), bP(24 / 30, 1.8 * V.THROW.dbl24v, 1, 0.05), ...(b === 4 ? [bP(4 / 30, 1.8 * 4 / 6, 1, 0.05), bP(24 / 30, 1.8 * 24 / 36, 1, 0.05)] : [])], radius: 0.035, g: 20 }] : []),
    above('th-r0', b <= 1 ? 'both dice even' : b <= 4 ? (l < 10.6 ? 'one die, four throws' : 'two dice, 24 throws') : 'first die 1, first die 2', 0, TR),
    above('th-r1', b <= 1 ? `${V.TRAY.even} of 36 = ${V.TRAY.pEven}` : b <= 4 ? (l < 10.6 ? `faces ${V.RUN4.join(', ')}` : `P = ${V.THROW.dbl24}`) : 'disjoint, so dependent', 1, TR),
    ...slate('th-pf', l, T6, [[0, 'independent: P(A∩B) = P(A)P(B)'], [1, '9/36 = 1/4 = ½ × ½'], [2, 'P(≥ 1) = 1 − P(none)'], [2, `1 − (5/6)⁴ = 1 − ${V.THROW.none4}`], [3, `= ${V.THROW.six4}`], [3, `1 − (35/36)²⁴ = ${V.THROW.dbl24}`],
      [4, `4 × 1/6 = 24 × 1/36 = ${V.THROW.naive}`], [5, 'disjoint: P(A∩B) = 0 ≠ P(A)P(B)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('run', 'one seeded run: a sample, not the chance', [DT.cx, TOP + 0.05, cellZ(6) + 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 7.6, 8.2, 10.0, 10.3) }),
  lab('curves', 'brass: a six in n throws;  gold: a double six', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ birthday: pairs, not people ===================================================
const bdayPts = range(61).map((k) => [k / 60, 1.8 * V.BDAY.curve[k]]);
const birthdaySet = set('bd', (l) => {
  const b = beatOf(l, T5); const pairs = b < 3 ? 0 : Math.round(V.BDAY.pairs * go(l, 10.8, 2.2));
  return [
    floor('bd-floor'), ...ring('bd-ring', 23, pairs),
    ...(b >= 2 ? [...plotBoard('bd'), baseLine('bd-base'), curve('bd-half', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }), curve('bd-p', bdayPts, { material: 'brass', thick: 0.012 }),
      { id: 'bd-pt', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(23 / 60, 1.8 * V.BDAY.curve[23], 1, 0.05)], radius: 0.04, g: 12 }] : []),
    above('bd-r0', '23 people', 0, TR),
    above('bd-r1', b >= 3 ? `threads ${pairs} of ${V.BDAY.pairs}` : b >= 2 ? `P(shared) = ${V.BDAY.p23}` : 'birthdays: 365 equal days', 1, TR),
    ...slate('bd-pf', l, T5, [[0, 'P(shared) = 1 − P(all differ)'], [1, 'P(all differ) = Π (365 − i)/365'], [1, '               i = 0 … 22'], [2, `n = 23:  ${V.BDAY.p23}`], [2, `n = 22:  ${V.BDAY.p22}`], [3, `pairs: 23 × 22/2 = ${V.BDAY.pairs}`],
      [4, `1 + 0.1 cos(2πd/365): ${V.BDAY.season}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curve', 'chance of a shared day against group size', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 7.6, 8.2, 10.0, 10.3) }),
  lab('season', 'a crowded season makes collisions likelier', [-3.6, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ tilt: conditioning ============================================================
const KX = [-1.6, -1.0, -0.4, 0.2];
const tiltSet = set('tl', (l) => {
  const b = beatOf(l, T6);
  const keepB = (q) => q.a === 6; const keepA = (q) => q.a + q.b >= 11;
  let pairs = ALL; let fences = [];
  if (b <= 1) fences = [fence('tl-b', FENCES.firstSix)];
  else if (b === 2) { const u = go(l, 7.6); pairs = ALL.map((q) => (keepB(q) ? q : { ...q, lift: 0.3 * u, alpha: 1 - u })); fences = [fence('tl-b', FENCES.firstSix), fence('tl-a', FENCES.elevenUp, { tint: '#f0c050', alpha: go(l, 8.6) })]; }
  else if (b === 3) { const u = go(l, 11.0); pairs = ALL.map((q) => (keepA(q) ? q : { ...q, lift: 0.3 * u, alpha: 1 - u })); fences = [fence('tl-a', FENCES.elevenUp, { tint: '#f0c050' }), fence('tl-b', FENCES.firstSix, { alpha: go(l, 12.0) })]; }
  const kids = b === 4 ? ['BB', 'BG', 'GB', 'GG'].flatMap((w, i) => plate(`tl-k${i}`, KX[i], [w], { z: 0.95, h: 0.2, ink: i === 0 ? 'gold' : 'chalk', alpha: i === 3 ? 1 - go(l, 15.0) : 1 })) : [];
  return [
    ...trayBase('tl'), ...dice('tl-d', pairs, b >= 5 ? { load: true } : {}), ...fences, ...kids,
    above('tl-r0', b <= 1 ? 'B: the first die shows 6' : b === 2 ? 'inside B: 6 pairs' : b === 3 ? 'inside A: 3 pairs' : b === 4 ? 'families by birth order' : 'a loaded first die', 0, TR),
    above('tl-r1', b <= 1 ? 'everything outside B goes' : b === 2 ? `sum ≥ 11 among them: ${V.COND.both}` : b === 3 ? `first die 6 among them: ${V.COND.both}` : b === 4 ? 'at least one boy: GG goes' : 'equal cells, unequal chances', 1, TR),
    ...slate('tl-pf', l, T6, [[0, 'given B: the tray shrinks to B'], [1, 'P(A | B) = P(A∩B) / P(B)'], [1, 'P(A∩B) = P(A | B) P(B)'], [2, `P(A | B) = 2/6 = ${V.COND.aGivenB}`], [3, `P(B | A) = 2/3 = ${V.COND.bGivenA}`], [4, 'BB, BG, GB:  P(BB) = 1/3'],
      [4, 'elder a boy: BB, BG → 1/2'], [5, 'unequal weights: count, then weigh']], { h: 0.15 }),
  ];
}, (l) => [
  lab('lift', 'pairs outside the fence are lifted away', [DT.cx, TOP + 0.05, cellZ(6) + 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 8.0, 8.6, 10.2, 10.5) }),
  lab('load', 'rust-red: a loaded die; its pairs are no longer equally likely', [DT.cx, TOP + 0.05, cellZ(6) + 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 20.4, 20.7) }),
]);

// ================================================ beam: expectation and variance =================================================
const fAt = (l) => (l < 4.2 ? 2.75 : 2.75 + 0.75 * go(l, 4.2, 2.4));
const beamSet = set('bm', (l) => {
  const b = beatOf(l, T5); const f = fAt(l);
  const bal = beamBalance('bm-bal', V.BEAM.faces, V.BEAM.sixth, f, 0.5);
  const dev = V.BEAM.faces.map((v) => (v - 3.5) ** 2 / 6);
  return [
    floor('bm-floor'), ...bal.pieces,
    txt('bm-vals', '1     2     3     4     5     6', [BM.x + (3.5 - f) * 0.5, TOP + 0.3, BM.z + 0.3], { h: 0.5 / 6 / 0.6, ink: 'chalk' }),
    ...plotBoard('bm'), baseLine('bm-base'),
    ...(b >= 3 ? [bars('bm-dev', dev.map((d) => 0.75 * d * go(l, 10.8)), { thick: 0.1 })] : [bars('bm-p', V.BEAM.sixth.map((p) => 4.5 * p), { thick: 0.1 })]),
    above('bm-r0', `fulcrum at ${F(f, 2)}`, 0, { x: -5.2 }),
    above('bm-r1', `torque Σ p(x − f) = ${F(bal.torque, 3)}`, 1, { x: -5.2 }),
    ...slate('bm-pf', l, T5, [[0, 'X(outcome) = the face shown'], [1, 'E[X] = Σ x p(x)'], [1, 'balanced: Σ p(x)(x − μ) = 0'], [2, `μ = 21/6 = ${V.BEAM.mean}`], [3, 'Var X = E[(X − μ)²]'], [3, '      = E[X²] − μ²'], [4, `E[X²] = 91/6 = ${V.BEAM.sq}`], [4, `Var X = ${V.BEAM.var} = 35/12`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('wt', 'each stone weighs 1/6: a face\'s probability', [BM.x, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('none', 'no face shows 3.5: the mean is a balance point', [BM.x, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 7.6, 8.2, 10.0, 10.3) }),
  lab('dev', 'bars: p(x)(x − μ)², adding to the variance', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

export const SETS1 = { tray: traySet, fences: fencesSet, throws: throwsSet, birthday: birthdaySet, tilt: tiltSet, beam: beamSet };
export { inEv, trayBase };
