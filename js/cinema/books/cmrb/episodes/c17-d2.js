/**
 * Film c17, deep dive 2: "Evidence, Item-Order-Rank memories and eye-movement plans" (plan: coverage/s5.json c17d2, clusters
 * ch12.W, ch12.AC, ch12.AD). It branches from the scene "cake".
 *   evidence-item    bell ropes read in order, the last swinging hardest: latencies, the Primacy Model, monkey PFC (ch12.W)
 *   item-order       a spice rack with numbered drawers: repeated items stored by rank (ch12.AC)
 *   listelos-telos   three gates on a canal, one rusted: TELOS, lisTELOS and microstimulation (ch12.AD)
 * Every number is computed by js/core/cmrb/wm.js (readout, storeList, rankStore, microstim); our parameters are labelled.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, boardUp as board, cam, phonedPlay, clamp01, candle, rod, FT } from './c17-kit.js';
import * as V from './c17-values.js';
import { PROOFS as ALL } from './c17-rigor.js';
import { shots } from './c17-play.js';

const { f2, f3, list } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects, 's' the slate, each whole; slate letters at least 9 px. */
const PHONE = {
  'evidence-item': { O: [[-2.3, 0.0, 0], 5.4], S: [[3.0, 0.6, -0.4], 4.3], plan: ['o', 'o', 'o', 's', 'o', 'o'] },
  'item-order': { O: [[-2.1, -0.6, 0], 5.6], S: [[3.4, 0.4, -0.4], 4.1], plan: ['o', 'o', 's', 's', 's', 'o'] },
  'listelos-telos': { O: [[-1.3, -0.4, 0], 6.4], S: [[3.9, 0.5, -0.4], 3.7], plan: ['o', 'o', 'o', 's', 'o', 'o'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c17d2',
  title: 'Evidence, ranks and eye-movement plans',
  scenes: [
    {
      id: 'evidence-item', dur: 26, title: 'The last rope swings hardest',
      beats: [
        { at: 0.4, say: 'Latencies decide: only a primacy gradient with suppression survived (Farrell, Lewandowsky).' },
        { at: 4.6, say: 'Page and Norris\'s Primacy Model fits word length, list length, similarity.' },
        { at: 8.8, say: 'Monkeys copying shapes: prefrontal cells for each segment, active together, ordered.' },
        { at: 13.0, say: 'As each segment is drawn its cell falls away; the next takes over.' },
        { at: 17.2, say: `The last cell fires hardest: read at ${list(V.RO.levels)}.` },
        { at: 21.4, say: 'LIST PARSE, a laminar model, fits both with one parameter set.' },
      ],
      camera: [cam(0, [0.0, 0.6, 9.4], [0, 0.2, 0], 10), cam(13, [0.3, 0.6, 9.0], [0.2, 0.2, 0], 10), cam(26, [0.0, 0.7, 9.6], [0, 0.2, 0], 10)],
      shots: shots(6),
      model: { text: 'our model: f(x) = 4x, A = 0.1, B = 1; stored 0.530, 0.196, 0.147, 0.102', up: 0.86 },
    },
    {
      id: 'item-order', dur: 26, title: 'A spice rack with numbered drawers',
      beats: [
        { at: 0.4, say: 'One cell per item cannot store ABACBD: A and B recur.' },
        { at: 4.6, say: 'Intrusions keep their position; after ABC DEF, B and E swap.' },
        { at: 8.8, say: 'Rank comes from the parietal number line: each item gets rank sectors.' },
        { at: 13.0, say: `ABAC: A fills drawers ${V.ABAC.filter((e) => e.item === 'A').map((e) => e.rank).join(' and ')}; B and C use drawer ${V.ABAC[1].rank}.` },
        { at: 17.2, say: 'Without repeats only drawer 1 is used: Item-and-Order again.' },
        { at: 21.4, say: 'Candles above the drawers still code the order by height.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 9.8], [0, 0.1, 0], 10), cam(13, [0.3, 0.8, 9.4], [0.2, 0.1, 0], 10), cam(26, [0.0, 0.9, 10.0], [0, 0.1, 0], 10.5)],
      shots: shots(6),
      model: { text: 'heights: our store, f(x) = 4x, attention 0.1 + 0.9·0.4ⁱ⁻¹', up: 0.86 },
    },
    {
      id: 'listelos-telos', dur: 26, title: 'Three gates, one rusted',
      beats: [
        { at: 0.4, say: 'TELOS: a reflex look must wait while a planned look is chosen.' },
        { at: 4.6, say: 'A basal ganglia gate opens when excitation outweighs inhibition at its target.' },
        { at: 8.8, say: 'Frontal and parietal cells agree, synchronize, and the planned gate opens.' },
        { at: 13.0, say: 'lisTELOS stores targets by rank in prefrontal memory; SEF picks the next.' },
        { at: 17.2, say: `Stimulation habituates gates ${list(V.MS_GATES, f2)}: outputs ${list(V.MS.outputs, f2)}.` },
        { at: 21.4, say: `Order ${V.MS.order.join(', ')}, not ${V.MS_PLAIN.order.join(', ')}; every target is still reached.` },
      ],
      camera: [cam(1.6, [0.0, 1.8, 9.6], [0, -0.2, 0], 10), cam(13, [0.3, 1.8, 9.2], [0.2, -0.2, 0], 10), cam(26, [0.0, 1.8, 9.8], [0, -0.2, 0], 10)],
      shots: shots(6),
      model: { text: 'our toy: stored 0.5, 0.3, 0.2; habituated gates 0.3, 0.7, 0.9', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, serial-position effect, basal ganglia and saccade (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Saccade',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb/wm.js with our parameters.',
});

export const ANCHORS = G('Ropes and gates', A('rope', 'bell ropes pulled in turn, held back by cross-links'), A('gate', 'canal gates that open only when the balance tips'));

export const CAST = Object.freeze([
  part('a primacy gradient read with suppression', 'rope', 'thread', 'evidence-item', 'cells for successive segments active together in a primacy gradient, each falling away as performed, the last freed from every rival\'s inhibition', 'bell ropes hung by tension in a tower, each pulled then slackened, the last swinging hardest once the others go slack',
    'c17d2.evidence-item', 'Real ropes do not inhibit one another, so the drag must be drawn as cross-links; a rope\'s tension is set by a hand, not its own feedback.'),
  part('Item-Order-Rank memory', 'spice rack', 'brass', 'item-order', 'each item\'s hypercolumn with sectors for ranks 1 to 4, a repeat stored in the next sector', 'a spice rack with one cabinet per spice and drawers numbered 1 to 4',
    'c17d2.item-order', 'Drawers are discrete slots, while parietal rank tuning is graded and overlapping.'),
  part('order kept by a gradient across ranks', 'candle', 'wax', 'item-order', 'a primacy gradient across every active cell, repeats or not, coding the order of recall', 'candles above the occupied drawers, the earlier ones taller',
    'c17d2.item-order', 'Candles burn down by themselves; stored activities are held up by recurrent excitation.'),
  part('three gated loops for eye movements', 'gate', 'iron', 'listelos-telos', 'basal ganglia gates from working memory to SEF, FEF plan to output, and out of the colliculus, one habituated by stimulation', 'three canal gates, one rusted so that its ship leaves last but still reaches its own berth',
    'c17d2.listelos-telos', 'Canal gates are slow doors; basal ganglia gates work by disinhibition through two opposed pathways.'),
]);
export const PROOFS = ALL;

// ---- evidence-item ------------------------------------------------------------------------------------------------------------
const RX = (k) => -3.9 + k * 1.05; const BEAM_Y = 2.0; const RING = [17.6, 18.6, 19.6, 20.6];
const evidence = set('ev', (l) => {
  const out = [floor('ev-floor'),
    { id: 'ev-beam-bar', kind: 'bar', material: 'iron', channel: 1, a: [RX(0) - 0.6, BEAM_Y, 0], b: [RX(3) + 0.6, BEAM_Y, 0], thick: 0.08, g: 60 },
    ...[RX(0) - 0.6, RX(3) + 0.6].flatMap((x, i) => rod(`ev-beam-post${'LR'[i]}`, [x, BEAM_Y, 0], { thick: 0.05 }))];
  V.RO_STORED.forEach((x, k) => {
    const pulled = l > RING[k]; const sw = pulled ? Math.sin((l - RING[k]) * 6) * Math.exp(-(l - RING[k]) * 0.6) * (0.15 + 0.6 * V.RO.levels[k]) : 0;
    const bottom = [RX(k) + sw, BEAM_Y - 1.2 - 2.0 * x, 0];
    out.push({ id: `ev-r${k}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[RX(k), BEAM_Y - 0.085, 0], bottom]], thick: 0.03, g: 50, straight: true });
    out.push({ id: `ev-w${k}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.08 + 0.3 * x, points: [bottom], g: 30, alpha: pulled ? 0.4 : 1 });
    out.push({ id: `ev-s${k}`, ...txt(f3(x), [RX(k), FLOOR_Y + 0.2, 0.6], { h: 0.16, ink: 'chalk', from: 1 }) });
    out.push({ id: `ev-l${k}`, ...txt(`read ${f3(V.RO.levels[k])}`, [RX(k), BEAM_Y - 1.75 - 2.0 * x, 0.3], { h: 0.15, ink: 'gold', from: 4 }) });
  });
  out.push({ id: 'ev-links-x', kind: 'tubes', material: 'brass', channel: 1, paths: [0, 1, 2].map((k) => [[RX(k), BEAM_Y - 0.9, 0], [RX(k + 1), BEAM_Y - 0.9, 0]]), thick: 0.015, g: 40, straight: true, from: 2 });
  out.push(...board('ev-sh', [3.0, 0.6, -0.4], [
    'triangle, square, trapezoid,',
    'inverted triangle: one cell',
    'per segment, a primacy',
    'gradient before drawing',
  ], { h: 0.17, from: 2, to: 4 }));
  out.push(...board('ev-lp', [3.0, 0.6, -0.4], [
    'deep layers 6 to 4: store items',
    'layer 2/3: learns list chunks',
    'VLPFC cognitive, DLPFC motor',
  ], { h: 0.17, from: 5 }));
  return out;
}, (l, end) => [
  lab('x', 'cross-links: each rope drags on the others (the off-surround)', [-2.3, 1.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('brk', 'ropes do not inhibit one another, and a hand, not feedback, sets their tension', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- item-order ---------------------------------------------------------------------------------------------------------------
const CABS = ['A', 'B', 'C', 'D']; const CXr = (c) => -4.0 + c * 1.25; const DY = (r) => -1.55 + (r - 1) * 0.45; const CAB_TOP = 0.45;
const itemOrder = set('io', (l) => {
  const list6 = l < 13.0 ? V.ABACBD : V.ABAC; const out = [floor('io-floor')];
  CABS.forEach((c, ci) => {
    out.push({ id: `io-cab${ci}-body`, kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a3c', pos: [CXr(ci), (CAB_TOP + FT) / 2, -0.3], size: [1.05, CAB_TOP - FT, 0.4], g: 90 });
    out.push({ id: `io-nm${ci}`, ...txt(c, [CXr(ci), 0.17, 0.0], { h: 0.26, ink: 'gold' }) });
    for (let r = 1; r <= 4; r += 1) {
      const used = list6.some((e) => e.item === c && e.rank === r);
      out.push({ id: `io-d${ci}${r}`, kind: 'slab', material: used ? 'gold' : 'stone', channel: 2, pos: [CXr(ci), DY(r), -0.04], size: [0.85, 0.34, 0.12], g: 24 });
      out.push({ id: `io-r${ci}${r}`, ...txt(String(r), [CXr(ci) - 0.3, DY(r) - 0.06, 0.2], { h: 0.14, ink: 'chalk', from: 2 }) });
    }
  });
  // order by height: candles above the occupied drawers, heights from our falling-attention store
  const levels = V.FALL[list6.length - 1];
  // candles stand on their cabinet's top, side by side when an item repeats (left to right in list order)
  list6.forEach((e, k) => {
    const ci = CABS.indexOf(e.item); const mine = list6.filter((q) => q.item === e.item); const j = list6.slice(0, k).filter((q) => q.item === e.item).length;
    const x = CXr(ci) + (mine.length > 1 ? -0.25 + (0.5 * j) / (mine.length - 1) : 0);
    out.push(...candle(`io-c${k}`, x, 0.15 + levels[k] * 0.9, { scale: 1.2, fl: 0.5, from: 3 }).map((p) => (p.kind === 'disc' ? { ...p, radius: 0.15, pos: [p.pos[0], CAB_TOP + 0.025, -0.3] } : p.kind === 'bar' ? { ...p, thick: 0.08, a: [p.a[0], CAB_TOP + 0.05, -0.3], b: [p.b[0], CAB_TOP + 0.05 + (p.b[1] - p.a[1]), -0.3] } : null)).filter(Boolean));
  });
  out.push(...board('io-ls', [3.4, 0.4, -0.4], [
    `ABACBD: ${V.ABACBD.map((e) => `${e.item}${e.rank}`).join(' ')}`,
    `ABAC:   ${V.ABAC.map((e) => `${e.item}${e.rank}`).join(' ')}`,
    `DOG EATS DOG: DOG at ranks ${V.DOG.filter((e) => e.item === 'DOG').map((e) => e.rank).join(', ')}`,
  ], { h: 0.16, froms: [2, 3, 5], from: 2 }));
  return out;
}, (l, end) => [
  lab('int', 'protrusions and spoonerisms: same position, different groups', [-2.1, 1.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'drawers are discrete slots; parietal rank tuning is graded and overlapping', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- listelos-telos -----------------------------------------------------------------------------------------------------------
const GX = [-3.4, -1.6, 0.2];
const telos = set('lt', (l) => {
  const stim = l >= 17.2; const out = [floor('lt-floor'),
  ];
  const lab3 = ['working memory → SEF', 'FEF plan → output', 'colliculus out'];
  GX.forEach((x, k) => {
    const rust = stim && k === 0;
    const GT = FLOOR_Y + 1.8;
    out.push(...[-1, 1].map((sd) => ({ id: `lt-gate${k}-guide${sd < 0 ? 'B' : 'F'}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, 0.6 * sd], b: [x, GT, 0.6 * sd], thick: 0.05, g: 16 })));
    out.push({ id: `lt-gate${k}-lintel`, kind: 'bar', material: 'iron', channel: 1, a: [x, GT, -0.6], b: [x, GT, 0.6], thick: 0.05, g: 16 });
    out.push({ id: `lt-gate${k}-door`, kind: 'slab', material: 'iron', ...(rust ? { tint: '#b8592e' } : {}), channel: 1, pos: [x, FLOOR_Y + 0.55 + 0.6 * clamp01((l - 9.0 - k) / 1.0), 0], size: [0.12, 1.0, 1.1], g: 50 });
    out.push({ id: `lt-n${k}`, ...txt(lab3[k], [x, 1.35 - 0.4 * (k % 2), 0.1], { h: 0.15, ink: 'chalk', from: 1 }) });
  });
  // three ships (targets) leaving in the computed order
  const order = stim ? V.MS.order : V.MS_PLAIN.order;
  const t0 = stim ? 21.6 : 13.2;
  [1, 2, 3].forEach((tg) => {
    const k = order.indexOf(tg); const u = ease((l - t0 - 1.0 * k) / 1.2);
    const pos = [-4.4 + 0.25 * tg + (4.6 + 0.2 * tg) * u, FLOOR_Y + 0.25, 0.3 - 0.25 * tg];
    out.push({ id: `lt-s${tg}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.1 + 0.25 * V.MS_STORED[tg - 1], points: [pos], g: 30, from: 3 });
    // the number rides over the near side of its ship, in front of the open first gate's door
    out.push({ id: `lt-st${tg}`, ...txt(String(tg), [pos[0], pos[1] + 0.45, pos[2] + 1.0], { h: 0.2, ink: 'gold', from: 3 }), covered: 'a sailing ship\'s number passes behind a gate post for a moment' });
  });
  out.push(...board('lt-ms', [3.9, 0.5, -0.4], [
    `stored:  ${list(V.MS_STORED, f2)}`,
    `gates:   ${list(V.MS_GATES, f2)}`,
    `outputs: ${list(V.MS.outputs, f2)}`,
    `order ${V.MS.order.join(', ')};`,
    'targets unchanged',
  ], { h: 0.17, froms: [3, 4, 4, 5, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('wait', 'a planned ship holds the flare back', [-1.6, 1.85, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('rust', 'stimulated: the first gate rusts (habituates)', [-3.4, -0.2, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2) }),
  lab('brk', 'gates are doors; basal ganglia gate by disinhibition through two opposed pathways', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'evidence-item': evidence, 'item-order': itemOrder, 'listelos-telos': telos }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
