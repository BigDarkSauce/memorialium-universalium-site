/**
 * Film c17 (book cmrb): the first four scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the kit
 * derives grains and solid bodies). Heights, levels and shares move by js/core/cmrb (wm, c17-wm); every printed number comes
 * from ./c17-values.js.
 */
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, candle, bellFramed as bell, jarHollow as jar, cakeOn as cake, stoneStep, boardUp as board, strike, clamp01, ids, wickY, rod, FT } from './c17-kit.js';
import * as V from './c17-values.js';

const { f3, f4, list } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerpA = (a, b, u) => a.map((v, i) => v + ((b[i] ?? 0) - v) * clamp01(u));

// =============================================== candles ==================================================================
const CX = (i, n) => -4.3 + i * (n > 4 ? 0.8 : 1.1);
/** The stored pattern while items arrive (one every 1.5 s from l = 1): STRONG[k] with the newest candle growing in. */
function arriving(l) {
  const s = clamp((l - 1) / 1.5, 0, 5.999); const k = Math.floor(s); const u = ease((s - k) / 0.6);
  const now = V.STRONG[k]; const prev = k > 0 ? V.STRONG[k - 1] : [];
  return { n: k + 1, x: lerpA([...prev, 0], now, u) };
}
const RING = [18.2, 19.4, 20.6, 21.8];
const candles = set('cd', (l) => {
  const out = [floor('cd-floor')];
  const { n, x } = arriving(l);
  for (let i = 0; i < 6; i += 1) if (i < n) out.push(...candle(`cd-a${i}`, CX(i, 6), Math.max(0.03, x[i]), { scale: 4, fl: 0.7, to: 4 }));
  out.push(...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `cd-at${i}`, ...txt(String(i + 1), [CX(i, 6) - 0.28, FLOOR_Y + 0.2, 0.3], { h: 0.18, ink: 'chalk', from: 1, to: 4 }) })));
  // read-out of the four-item primacy pattern
  RO_X.forEach((cx, k) => {
    const rung = win(l, RING[k], RING[k] + 0.3); const after = l > RING[k] + 0.9;
    out.push(...candle(`cd-r${k}`, cx, V.RO_STORED[k], { scale: 3, fl: after ? 0 : 0.6 + 0.8 * rung, smoke: after ? clamp01((l - RING[k] - 0.9) / 1.5) * (1 - win(l, 26.5, 28)) : 0, from: 4 }));
    out.push({ id: `cd-rs${k}`, ...txt(`stored ${f3(V.RO_STORED[k])}`, [cx, FLOOR_Y + 0.2, 0.45], { h: 0.14, ink: 'chalk', from: 4 }) });
    out.push({ id: `cd-rl${k}`, ...txt(`read ${f3(V.RO.levels[k])}`, [cx, wickY(V.RO_STORED[k], 3) + 0.75, 0.3], { h: 0.16, ink: 'gold', from: 5 }) });
  });
  out.push(...bell('cd-bell', [-2.2, 2.35, -1.0], { swing: Math.sin(l * 9) * (RING.reduce((s, r) => s + win(l, r, r + 0.2, r + 0.6, r + 1.0), 0)), from: 4 }));
  out.push(...board('cd-eq', [3.0, 0.9, -0.4], [
    'dxᵢ/dt = −A·xᵢ',
    '  + (B − xᵢ)(Iᵢ + f(xᵢ))',
    '  − xᵢ · Σ(k≠i) (Iₖ + f(xₖ))',
    'decay · excitation capped at B',
    'shunting off-surround: divides',
  ], { h: 0.19, froms: [2, 2, 2, 2, 2], from: 2, to: 3 }).map((p) => ({ ...p, alpha: 1 - clamp01((l - 12.3) / 0.5) })));
  out.push(...board('cd-st', [3.0, 0.9, -0.4], [
    `c = 2, six items:`,
    list(V.STRONG[5]),
    `total ${f3(V.STRONG_TOTAL)}, resting toward B − A/c = ${f3(V.REST_TOTAL)}`,
    `the total never reaches B = ${f3(V.STORE_P.B)}`,
    `x₁/x₂ after 2, 3, 4 items: ${list(V.RATIOS)}`,
    `c = 1: ${list(V.WEAK[5])}`,
  ], { h: 0.16, from: 3, to: 4 }).map((p) => ({ ...p, delay: -1.8 }))); // solid as its caption starts (the slate before it has gone)
  out.push(...board('cd-wm', [3.0, 0.9, -0.4], [
    'working memory =',
    'this store',
    '+ a rehearsal wave (all gates)',
    '+ self-inhibition after output',
  ], { h: 0.19, from: 4, to: 6 }));
  out.push(...board('cd-br', [3.0, 0.9, -0.4], [
    'no snuffing: the winner',
    'stays largest and repeats',
    '(perseveration)',
  ], { h: 0.19, from: 6 }).map((p) => ({ ...p, delay: -1.2 }))); // the last slate: solid soon after its shot starts, before the scene ends
  return out;
}, (l, end) => [
  lab('stm', 'a phone number: activity, wiped by a distraction', [-1.8, 2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.2, 4.8) }),
  lab('ltm', 'your own name: learned weights, not activity', [-1.8, 1.9, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 2.0, 2.6, 4.2, 4.8) }),
  lab('pers', 'one event held = persistence; a sequence held = working memory', [-1.8, 2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('bow', 'a bow: the second item lowest', [-2.0, 0.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.6, 17.2) }),
  lab('wave', 'the rehearsal wave opens every gate', [0.2, 2.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.6) }),
  lab('brk', 'candles burn down; stored activity is held up by its own excitation', [0.2, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);
const RO_X = [-4.2, -2.85, -1.5, -0.15];

// =============================================== jars =====================================================================
const JX = (i) => -4.1 + i * 0.82; const TRAY_Y = -1.55; const LEV = (x) => x / 0.7;
const LETTERS = ['M', 'Y', 'S', 'E', 'L', 'F'];
const jars = set('jr', (l) => {
  const sh = ease((l - 13.6) / 2.0); const lv = lerpA(V.MY_BEFORE, V.MY_AFTER, sh);
  const out = [floor('jr-floor'),
    { id: 'jr-tray', kind: 'slab', material: 'brass', channel: 1, tint: '#7a5a2a', pos: [-2.05, TRAY_Y - 0.05, 0], size: [5.4, 0.1, 1.2], g: 120 },
    ...[-4.4, 0.3].map((x, i) => ({ id: `jr-trestle-${'LR'[i]}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (TRAY_Y - 0.1 + FT) / 2, 0], size: [0.3, TRAY_Y - 0.1 - FT, 1.0], g: 40 }))];
  for (let i = 0; i < 6; i += 1) {
    const on = i < 2 ? 1 : clamp01((l - 13.4) / 1.0);
    out.push(...jar(`jr-j${i}`, JX(i), TRAY_Y, LEV(lv[i]), { H: 1.6, alpha: on, ...(i < 2 ? {} : { from: 3 }) }));
    out.push({ id: `jr-t${i}`, ...txt(LETTERS[i], [JX(i), TRAY_Y + 0.3, 0.46], { h: 0.24, ink: 'gold', ...(i < 2 ? {} : { from: 3 }) }) });
  }
  out.push(...[0, 1].map((i) => ({ id: `jr-v${i}`, ...txt(f3(V.MY_BEFORE[i]), [JX(i), 0.4, 0.4], { h: 0.18, ink: 'gold', to: 3 }) })));
  out.push(...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `jr-w${i}`, ...txt(f3(V.MY_AFTER[i]), [JX(i), 0.4, 0.4], { h: 0.16, ink: 'gold', from: 3 }) })));
  // three chunk lamps whose size is their input
  const T = (k) => V.T_BEFORE[k] + (V.T_AFTER[k] - V.T_BEFORE[k]) * sh;
  ['MY', 'SELF', 'MYSELF'].forEach((k, i) => {
    const x = -3.6 + i * 1.6;
    const r = 0.08 + 0.5 * T(k);
    out.push({ id: `jr-lamp${i}-ball`, kind: 'spheres', material: 'gold', channel: 3, radius: r, points: [[x, 1.7, -1.0]], g: 40, from: 1 });
    out.push(...rod(`jr-lamp${i}`, [x, 1.7 - r, -1.0], { from: 1 }));
    out.push({ id: `jr-cn${i}`, ...txt(k, [x + 0.12, 0.95, -0.9], { h: 0.18, ink: 'chalk', align: 'left', from: 1 }) });
  });
  out.push(...board('jr-fl', [3.1, 0.7, -0.3], [
    'chunk input  Tⱼ = Σ xᵢ · zᵢⱼ',
    'shunt every xᵢ → w·xᵢ',
    '⇒  Tⱼ → w · Tⱼ  (w comes out)',
    '⇒  Tⱼ / Tₖ unchanged',
  ], { h: 0.18, froms: [3, 3, 3, 3], from: 3, to: 4 }));
  out.push(...board('jr-ra', [3.1, 0.7, -0.3], [
    `T(A)/T(B) = ${f3(V.TA)}/${f3(V.TB)} = ${f4(V.TA / V.TB)}`,
    `halved:  ${f3(V.TA2)}/${f3(V.TB2)} = ${f4(V.TA2 / V.TB2)}`,
  ], { h: 0.18, from: 4, to: 5 }));
  out.push(...board('jr-tb', [3.1, 0.7, -0.3], [
    `before: MY ${f3(V.T_BEFORE.MY)}  SELF ${f3(V.T_BEFORE.SELF)}  MYSELF ${f3(V.T_BEFORE.MYSELF)}`,
    `after:  MY ${f3(V.T_AFTER.MY)}  SELF ${f3(V.T_AFTER.SELF)}  MYSELF ${f3(V.T_AFTER.MYSELF)}`,
    'M : Y stays 3 : 2; MY\'s weights never move',
  ], { h: 0.16, from: 5, to: 6 }));
  out.push(...board('jr-nm', [3.1, 0.7, -0.3], [
    'normalization: the total stays bounded',
    'one circuit has both (1973):',
    'recurrent shunting on-centre off-surround',
  ], { h: 0.17, from: 6 }).map((p) => ({ ...p, delay: -1.2 }))); // the last slate: solid soon after its shot starts, before the scene ends
  return out;
}, (l, end) => [
  lab('my', 'MY: learned; it drives its chunk', [-3.7, 0.9, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 9.0) }),
  lab('rule', 'smaller, but in the same proportions', [-2.0, 0.95, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 15.6, 16.2, 20.8, 21.4) }),
  lab('pupil', 'the pupil widens with load (Kahneman and Beatty 1966)', [-2.0, 3.05, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 25.2, 25.8) }),
  lab('brk', 'water flows between jars; activities are divided by inhibition', [-2.0, 2.55, 0.2], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

// =============================================== cake =====================================================================
const CC = [-2.6, -0.9, 0];
/** Guests seated at local time l: 1 until 5.0, then 2, 3 by 7.4, 4, and 5 from 9.4. */
const guests = (l) => (l < 5.2 ? 1 : l < 6.4 ? 2 : l < 7.6 ? 3 : l < 9.0 ? 4 : 5);
const cakeScene = set('ck', (l) => {
  const n = guests(l); const shares = V.ROWS[n - 1];
  const { pieces, mids } = cake('ck-c', CC, shares, { R: 1.7 });
  const out = [floor('ck-floor'), ...pieces];
  if (n === 5) mids.forEach((m, i) => out.push({ id: `ck-v${i}`, ...txt(f4(shares[i]), [m[0], m[1] + 0.06, m[2] + 0.1], { h: 0.2, ink: 'chalk', from: 5 }) }));
  // a guest's number beside the cake's side; behind the cake it stands just above the rim, where the sponge does not hide it
  mids.forEach((m, i) => out.push({ id: `ck-g${i}`, ...txt(String(i + 1), [m[0] * 1 + (m[0] - CC[0]) * 0.75, m[2] < CC[2] ? CC[1] + 0.2 : CC[1] - 0.3, m[2] + (m[2] - CC[2]) * 0.75 + 0.2], { h: 0.18, ink: 'chalk', from: 1 }) }));
  out.push(...board('ck-tb', [3.15, 0.0, -0.4], [
    'guest 1:  1',
    'guest 2: w, 1 − w',
    'guest 3: w², w(1 − w), 1 − w',
    'guest 4: w³, w²(1 − w), w(1 − w), 1 − w',
    'guest n: x₁ = wⁿ⁻¹, xᵢ = wⁿ⁻ⁱ(1 − w)',
  ], { h: 0.17, froms: [1, 1, 1, 1, 2], from: 1, to: 3 }));
  out.push(...board('ck-pr', [3.15, 0.0, -0.4], [
    'two: x₁ > x₂ ⇔ w > 1 − w ⇔ w > 1/2',
    'three: w² > w(1 − w) ⇔ w > 1 − w (÷ w)',
    '  w(1 − w) < 1 − w ⇔ w < 1 (÷ (1 − w))',
    'so x₁ > x₂ < x₃ < … < xₙ:',
    'a bow, lowest at 2',
  ], { h: 0.17, froms: [3, 4, 4, 4, 4], from: 3, to: 5 }));
  out.push(...board('ck-nv', [3.15, 0.0, -0.4], [
    'w = 0.6, n = 5:',
    `${list(V.CAKE.slice(0, 3), f4)},`,
    `${list(V.CAKE.slice(3), f4)}; sum ${f4(V.CAKE.reduce((a, b) => a + b, 0))}`,
    'recall, largest first:',
    `${V.CAKE_ORDER.join(', ')}`,
    'w = 0.4 (recency):',
    `${list(V.RECENCY, f4)}`,
  ], { h: 0.16, froms: [5, 5, 5, 6, 6, 6, 6], from: 5, to: 7 }));
  const sl = `printed: (1−w)²(1−w)w = ${f4(V.ROW4.printed[1])}`;
  out.push(...board('ck-sl', [3.15, 0.0, -0.4], [
    sl,
    `corrected: w²(1−w) = ${f4(V.ROW4.corrected[1])}`,
    `row sums: ${f4(V.ROW4.printedSum)} against ${f4(V.ROW4.correctedSum)}`,
    `Fig 12.40: denominator Sₖ₋₁; printed θₖ`,
    `gives total ${f3(V.F40_PRINTED.total)} for path ${f3(V.F40.path)}`,
  ], { h: 0.16, inks: ['rust', 'gold', 'gold', 'chalk', 'chalk'], from: 7 }));
  out.push({ id: 'ck-strike-bar', ...strike('ck-x', [3.15, 0.0 + 2 * 0.16 * 1.6, -0.4 + 0.07 - 0.034], sl, 0.16, { from: 7 }) });
  return out;
}, (l, end) => [
  lab('w', 'each seated share × w', [CC[0], 1.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.2) }),
  lab('new', 'the newcomer: 1 − w', [CC[0] + 1.6, 0.9, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.8, 6.4, 8.6, 9.2) }),
  lab('bow', 'the second plate is smallest: the bow', [CC[0], 1.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 25.0, 25.6) }),
  lab('brk', 'guests never compete, and every newcomer gets the same share: real items do both', [CC[0] + 1.6, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 26.0, 26.6, 29.4, 30.0) }),
]);

// =============================================== spans ====================================================================
const SX = (i) => -4.4 + i * 0.62; const HS = 3;
function stonesOf(prefix, xs, { from, to, caps = [], tint } = {}) {
  const out = [];
  xs.forEach((x, i) => {
    out.push(...stoneStep(`${prefix}${i}`, SX(i), x * HS, { cap: caps[i] ?? 0, from, to, tint: tint ?? '#a89d8c' }));
    out.push({ id: `${prefix}v${i}`, ...txt(f3(x), [SX(i), FLOOR_Y + x * HS + 0.25, 0.1], { h: 0.14, ink: 'gold', from, to }) });
  });
  return out;
}
const spans = set('sp', (l) => {
  const out = [floor('sp-floor'),
    ...stonesOf('sp-a', V.G4, { to: 1 }),
    ...stonesOf('sp-b', V.G5, { from: 1, to: 3 }),
    ...stonesOf('sp-c', V.G7_TD, { from: 3, to: 4, caps: V.G7_TD.map(() => 1) }),
    ...stonesOf('sp-d', V.G9, { from: 4, to: 5 }),
    ...stonesOf('sp-e', V.RESTORFF, { from: 5, caps: V.RESTORFF.map((_, i) => (i === 4 ? 1 : 0)) }),
  ];
  out.push(...board('sp-nb', [3.2, 0.5, -0.3], [
    'neighbours: xᵢ / xᵢ₊₁ = uᵢ·wᵢ₊₁ / uᵢ₊₁',
    ...V.NB.map((p) => `${p.i},${p.i + 1}:  ${f4(p.left)} ${p.primacy ? '>' : '<'} ${f4(p.right)}  ${p.primacy ? 'primacy' : 'recency'}`),
  ], { h: 0.16, from: 2, to: 3 }));
  out.push(...board('sp-sp', [3.2, 0.5, -0.3], [
    `transient span (bottom-up): ${V.TMS}`,
    `immediate span (with a chunk's support): ${V.IMS}`,
    `totals at 7: ${f3(V.TOT_TD)} with support, ${f3(V.TOT_BU)} without`,
    `the eighth breaks it: … ${list(V.G8_TD.slice(6))}`,
  ], { h: 0.16, from: 3, to: 4 }));
  out.push(...board('sp-rs', [3.2, 0.5, -0.3], [
    'item 5 given 1.5× attention:',
    `stored ${f3(V.RESTORFF[4])} among ${f3(V.RESTORFF[3])} and ${f3(V.RESTORFF[5])}`,
    'a local peak: recalled early and well',
  ], { h: 0.16, from: 5, to: 6 }));
  out.push(...board('sp-nm', [3.2, 0.5, -0.3], [
    'rank cells, repeats, number:',
    'a parietal number line',
    '(go deeper)',
  ], { h: 0.18, from: 6 }).map((p) => ({ ...p, delay: -1.2 }))); // the last slate: solid soon after its shot starts, before the scene ends
  return out;
}, (l, end) => [
  lab('four', 'four stones, each lower: walkable in order', [-3.4, 1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 4.2, 4.8) }),
  lab('five', 'the fifth rises: the bow begins', [-2.0, 1.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 8.4, 9.0) }),
  lab('seven', 'a list chunk reads support back: seven in order', [-2.6, 1.15, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 16.8, 17.4) }),
  lab('swap', 'nearly equal heights: a wave swaps them', [-2.4, 0.7, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 20.8, 21.4) }),
  lab('brk', 'a path is one fixed route; recall is noisy and the stones shrink as more are laid', [-1.6, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

export const SETS1 = Object.freeze({ candles, jars, cake: cakeScene, spans });
export { ids };
