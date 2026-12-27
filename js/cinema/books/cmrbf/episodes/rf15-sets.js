/**
 * Film rf15 (book cmrbf): its first seven scenes as sets for the shared dive kit (sieve, count, odds, twice, bell, heaps,
 * recover). The jar holds exactly the grains the sieve passes (90 dark, 495 pale; the second pass 81 and 24.75, drawn as 25);
 * the board's bars are the computed counts and chances; every heap of salt holds its grains at the quantiles of its bell, so
 * the grains beyond the glass wall are the computed hit and false-alarm rates. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, plotBoard, bars, curve, baseLine, PB, bP, SV, sandHeap, sieve, sieveJar, jarGrains, stream, kept,
  saltTray, heapsPair, glassWall, tx, TR, alarmBell, BL } from './rf15-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf15-play.js';
import { above, beatOf, go } from './rf14-sets.js';
import * as V from './rf15-values.js';

const F = V.fmt;
const S = V.SIEVE;
/** Words above the objects (rows 0 and 1). */
export const say = (id, s, k, o = {}) => above(id, s, k, { x: -5.0, y: TOP + 2.5, z: -0.25, ...o });
const PALE = [SV.pale[0], TOP + 0.6, SV.pale[1]]; const DARK = [SV.dark[0], TOP + 0.1, SV.dark[1]]; const MOUTH = [SV.x, SV.rimY + 0.2, SV.z];
/** The heaps of sand (drawn to the volumes of 9900 and 100 grains), the sieve and its jar. */
const sandScene = (id, o = {}) => [
  floor(`${id}-floor`), sandHeap(`${id}-pale`, SV.pale[0], SV.pale[1], 0.6, 0.65, 'sand', 900), sandHeap(`${id}-dark`, SV.dark[0], SV.dark[1], 0.17, 0.082, 'ink', 60),
  ...sieve(`${id}-sv`), ...(o.jar === false ? [] : sieveJar(`${id}-jar`)),
];
/** The jar's grains at fill u: dark first counted, pale over them. */
const jarFill = (id, x, dark, pale, u = 1) => {
  const nd = Math.round(dark * u); const np = Math.round(pale * u);
  return [...(nd ? [jarGrains(`${id}-d`, x, nd, 'ink', 0)] : []), ...(np ? [jarGrains(`${id}-p`, x, np, 'sand', nd)] : [])];
};

// ================================================ sieve: Bayes' rule ===============================================================
const sieveSet = set('sv', (l) => {
  const b = beatOf(l, T6); const u = b < 3 ? 0 : b === 3 ? 0.35 : b === 4 ? 0.75 : 1;
  return [
    ...sandScene('sv'),
    ...(b === 3 || b === 4 ? [stream('sv-sp', PALE, MOUTH, 1, 'sand', { lift: 0.55, g: 140 }), stream('sv-sd', DARK, MOUTH, 1, 'ink', { lift: 0.6, g: 40 }),
      stream('sv-fall', [SV.x, SV.rimY - 0.02, SV.z], [SV.x, TOP + 0.2, SV.z], 1, 'sand', { lift: 0, g: 60 })] : []),
    ...(b >= 3 ? [kept('sv-kept', b === 3 ? 120 : 260)] : []),
    ...jarFill('sv-j', SV.x, S.caught, S.falsePos, u),
    say('sv-r0', b >= 3 ? `in the jar: ${Math.round(S.caught * u)} dark, ${Math.round(S.falsePos * u)} pale` : `${V.TEST.N} grains, 1 in 100 dark`, 0),
    say('sv-r1', b >= 5 ? `dark share ${S.post}` : 'the sieve: 0.9 of dark, 0.05 of pale', 1),
    ...slate('sv-pf', l, T6, [[0, 'P(H∩E) = P(E|H) P(H)'], [0, 'P(H∩E) = P(H|E) P(E)'], [1, 'P(H|E) = P(E|H) P(H) / P(E)'], [2, 'prior P(H) = 0.01'], [3, 'likelihoods 0.9 and 0.05'],
      [4, 'P(E) = P(E|H)P(H) + P(E|¬H)P(¬H)'], [4, `     = 0.009 + 0.0495 = ${S.evidence}`], [5, `P(H|E) = 0.009/0.0585 = ${S.post}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('dark', 'the dark (blue) heap: 100 grains in 10000', [SV.dark[0] - 0.2, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('jar', 'the jar keeps what passes: the evidence', [SV.x, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ count: as people ================================================================
const CT = { y: TOP + 2.5 };
const countSet = set('ct', (l) => {
  const b = beatOf(l, T5); const hs = b >= 4 ? [S.clinicCaught, S.clinicFalse] : [b >= 1 ? S.caught : 0, b >= 2 ? S.falsePos : 0]; const top = Math.max(...hs, 1);
  return [
    ...sandScene('ct'), kept('ct-kept', 260), ...jarFill('ct-j', SV.x, S.caught, S.falsePos),
    ...plotBoard('ct'), baseLine('ct-base'),
    bars('ct-ill', [1.8 * hs[0] / top, 0.004], { material: 'iron', thick: 0.11, g: 40 }), bars('ct-pale', [0.004, 1.8 * hs[1] / top], { thick: 0.11, g: 40 }),
    say('ct-r0', b >= 4 ? 'a clinic: half are ill' : `${V.TEST.N}: ${S.ill} ill, ${S.healthy} healthy`, 0, CT),
    say('ct-r1', b >= 4 ? `positives: ${S.clinicCaught} ill, ${S.clinicFalse} well` : b >= 3 ? `${S.caught} of ${S.positives} positives ill` : `positives: ${b >= 1 ? S.caught : '·'} ill, ${b >= 2 ? S.falsePos : '·'} healthy`, 1, CT),
  ];
}, (l) => [
  lab('bars', 'iron: ill and positive;  brass: healthy and positive', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 13.6, 13.9) }),
]);

// ================================================ odds: the likelihood ratio =======================================================
const lx = (lg) => (lg + 3.4) / 4.4; // log10 odds −3.4 … 1 across the board
const oddsSet = set('od', (l) => {
  const b = beatOf(l, T5); const [p0, p1, pn] = V.ODDS.logs;
  const beads = [bP(lx(p0), 0.9, 1, 0.05), ...(b >= 3 ? [bP(lx(p1), 0.9, 1, 0.05)] : []), ...(b >= 4 ? [bP(lx(pn), 0.9, 1, 0.05)] : [])];
  return [
    ...sandScene('od'), kept('od-kept', 260), ...jarFill('od-j', SV.x, S.caught, S.falsePos),
    ...plotBoard('od'), curve('od-axis', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.006 }),
    curve('od-ticks', range(5).map((k) => [[lx(k - 3), 0.84], [lx(k - 3), 0.96]]), { straight: true, thick: 0.005 }),
    { id: 'od-beads', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: beads, radius: 0.045, g: 24 },
    say('od-r0', 'odds, tens scale: 0.001 … 10', 0),
    say('od-r1', b >= 4 ? `after a negative ${V.ODDS.neg}` : b >= 3 ? `prior ${V.ODDS.prior} → ${V.ODDS.after}` : 'dark grains per pale grain', 1),
    ...slate('od-pf', l, T5, [[0, 'O(H) = P(H) / P(¬H)'], [1, 'P(H|E)/P(¬H|E)'], [1, '  = [P(H)/P(¬H)] × [P(E|H)/P(E|¬H)]'], [2, 'posterior odds = prior odds × LR'], [3, `LR+ = 0.9/0.05 = ${V.ODDS.lrPos}`],
      [3, `${V.ODDS.after}/1.181818 = ${S.post}`], [4, `LR− = 0.1/0.95 = ${V.ODDS.lrNeg}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('beads', 'each bead: the odds; a test moves it by log LR', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

// ================================================ twice: the jar through the sieve again ===============================================
const J1 = -4.5; const J2 = SV.x;
const twiceSet = set('tw', (l) => {
  const b = beatOf(l, T5); const same = b >= 4; const dark = same ? S.caught : V.TWICE.dark2; const pale = same ? S.falsePos : Math.round(V.TWICE.pale2);
  return [
    floor('tw-floor'), ...sieve('tw-sv'), ...sieveJar('tw-jar1', J1), ...jarFill('tw-j1', J1, S.caught, S.falsePos, b === 0 ? 1 : 0.25),
    ...sieveJar('tw-jar2', J2), ...(b >= 1 ? jarFill('tw-j2', J2, dark, pale) : []), ...(b === 0 ? [stream('tw-pour', [J1 + 0.2, TOP + 0.66, SV.z], [SV.x, SV.rimY + 0.15, SV.z], 1, 'sand', { lift: 0.5, g: 100 })] : []),
    ...(b >= 1 ? [kept('tw-kept', same ? 30 : 220)] : []),
    say('tw-r0', same ? 'the same sieve: the same grains slip' : `second jar: ${dark} dark, ${V.TWICE.pale2s} pale`, 0),
    say('tw-r1', same ? `dark share stays ${V.TWICE.same}` : `dark share ${V.TWICE.post2}`, 1),
    ...slate('tw-pf', l, T5, [[0, `odds × 18 × 18 = ${V.TWICE.odds2}`], [1, `81/(81 + 24.75) = ${V.TWICE.post2}`], [2, `+ then − : ${V.TWICE.pn}`], [2, `− then + : ${V.TWICE.np}`],
      [3, 'P(E₁E₂|H) = P(E₁|H) P(E₂|H)'], [4, `copied with chance ½: ${V.TWICE.half}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pour', 'the first jar poured through the sieve again', [J1 + 0.4, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('same', 'what slipped through once slips through again', [SV.x - 0.4, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

// ================================================ bell: explaining away =============================================================
const STAGE = [0, 0, 1, 2, 3, 2];
const bellSet = set('bl', (l) => {
  const b = beatOf(l, T6); const st = STAGE[b]; const [pb, pq] = V.BELL.stages[st]; const rings = b >= 2;
  const swing = rings ? 0.16 * Math.sin(l * 3.1) : 0;
  return [
    floor('bl-floor'), ...alarmBell('bl-bell', swing, [st === 3 ? 0 : pb, pq]),
    ...plotBoard('bl'), baseLine('bl-base'),
    bars('bl-b', [1.8 * pb, 0.004], { material: 'brass', thick: 0.11, g: 40 }), bars('bl-q', [0.004, 1.8 * pq], { material: 'iron', thick: 0.11, g: 40 }),
    say('bl-r0', b <= 1 ? 'before the bell: 0.01 and 0.02' : st === 1 ? `bell rings: ${V.BELL.burglar}, ${V.BELL.quake}` : st === 2 ? `quake known: burglar ${V.BELL.given}` : `no quake: burglar ${V.BELL.givenNot}`, 0, { y: TOP + 2.75 }),
    say('bl-r1', 'brass: burglar;  iron: quake', 1, { y: TOP + 2.75 }),
    ...slate('bl-pf', l, T6, [[1, 'P(silent) = 0.999 × [0.1 if burglar]'], [1, '               × [0.7 if quake]'], [1, `both ${V.BELL.both}; B ${V.BELL.bOnly}; Q ${V.BELL.qOnly}`], [2, `P(ring) = ${V.BELL.pAlarm}`], [2, `P(burglar | ring) = ${V.BELL.burglar}`],
      [3, `P(burglar | ring, quake) = ${V.BELL.given}`], [4, `P(burglar | ring, no quake) = ${V.BELL.givenNot}`], [5, 'condition on an effect: causes couple']], { h: 0.14 }),
  ];
}, (l) => [
  lab('ropes', 'two ropes, one bell: either can ring it', [BL.x, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('away', 'the quake rope explains the ringing away', [BL.x, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ heaps: the detection model ==========================================================
const trayScene = (id, d, c, o = {}) => [floor(`${id}-floor`), ...saltTray(`${id}-tray`), ...heapsPair(`${id}-h`, d, c, o), ...(c === null ? [] : glassWall(`${id}-w`, c))];
const heapsSet = set('hp', (l) => {
  const b = beatOf(l, T6); const c = b === 0 ? null : b === 5 ? (l < 19.2 ? 0 : 1) : 0.5; const pt = c === null ? null : V.D.sdt(1, c);
  return [
    ...trayScene('hp', 1, c),
    say('hp-r0', c === null ? 'pale: noise N(0, 1); tinted: N(1, 1)' : `wall at c = ${F(c, 1)}`, 0, { y: TOP + 1.7 }),
    say('hp-r1', pt ? `H = ${F(pt.H, 4)},  F = ${F(pt.F, 4)}` : 'every trial draws one grain', 1, { y: TOP + 1.7 }),
    ...slate('hp-pf', l, T6, [[0, 'X ~ N(0, 1) on noise trials'], [0, 'X ~ N(d, 1) on signal trials'], [1, 'say yes when X > c'], [2, 'H = P(X > c | S) = Φ(d − c)'], [3, 'F = P(X > c | N) = Φ(−c)'],
      [4, `c = 0.5:  (${V.HEAP.midS.join(', ')})`], [5, `c = 0:  (${V.HEAP.libS.join(', ')})`], [5, `c = 1:  (${V.HEAP.strS.join(', ')})`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('hits', 'gold grains: hits;  blue grains: false alarms', [tx(0.5), TOP + 0.05, 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
  lab('misses', 'grains short of the wall: misses and correct rejections', [tx(0.5), TOP + 0.05, 0.75], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

// ================================================ recover: d′ and c from two counts ==========================================================
const recSet = set('rc', (l) => {
  const b = beatOf(l, T6); const d = b >= 2 ? V.REC.d1v : 1; const c = b >= 2 ? V.REC.c1v : 0.5;
  const ds = [V.REC.d1, V.REC.d2, V.REC.d3].map(Number);
  return [
    ...trayScene('rc', d, c),
    ...plotBoard('rc'), baseLine('rc-base'),
    ...(b >= 4 ? [bars('rc-d', ds.map((x) => 0.36 * x), { thick: 0.11, g: 60 })] : []),
    say('rc-r0', b >= 2 ? `heaps ${V.REC.d1} widths apart` : 'two counts: H and F', 0, { y: TOP + 2.8 }),
    say('rc-r1', b >= 3 ? `c ${V.REC.c1} (noise); bias ${V.REC.b1}` : b >= 2 ? `c ${V.REC.c1} from the noise mean` : 'z(H) = d − c,  z(F) = −c', 1, { y: TOP + 2.8 }),
    ...slate('rc-pf', l, T6, [[0, 'z(Φ(u)) = u'], [0, 'z(H) = d − c,   z(F) = −c'], [1, 'd′ = z(H) − z(F)'], [2, `z(0.84) = ${V.HEAP.z84},  d′ = ${V.REC.d1}`], [2, `c = −z(F) = ${V.REC.c1}`], [3, `bias = −(z(H) + z(F))/2 = ${V.REC.b1}`],
      [4, `${V.REC.d2},   z(0.99) = ${V.REC.z99}: ${V.REC.d3}`], [5, `correct: ${V.REC.pcMid} vs ${V.REC.pcStrict}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('dbars', 'd′ for (0.84, 0.16), (0.6915, 0.3085), (0.99, 0.01)', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

export const SETS1 = { sieve: sieveSet, count: countSet, odds: oddsSet, twice: twiceSet, bell: bellSet, heaps: heapsSet, recover: recSet };
export { trayScene, sandScene, jarFill };
void TR;
