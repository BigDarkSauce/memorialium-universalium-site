/**
 * Film c20, deep dive 2: "Consciousness, consolidation and BDNF" (plan: coverage/s6.json c20d2, clusters ch15.F, ch15.K, ch15.L).
 * It branches from the scene "graded-hourglasses".
 *   episodic-memory   a sundial beside a measuring chain: a bridge, not an episode; neural relativity (ch15.F.1-F.3)
 *   nstart-memory     a scaffold around a drying arch: early lesions erase, late ones spare (ch15.K.1-K.3)
 *   bdnf-endogenous   a bellows that feeds its own forge: BDNF and two kinds of consolidation (ch15.L.1-L.3)
 * The book prints no nSTART equations: the consolidation numbers are our toy (js/core/cmrb/timing.js consolidation), labelled.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, chart, plot, marker, ticks, flame, FLAT } from './c20-kit.js';
import * as V from './c20-values.js';
import { phonedAt } from './c04-parts.js';
import { consolidation } from '../../../../core/cmrb/timing.js';
import { PROOFS as ALL } from './c20-rigor.js';
import { shots } from './c20-play.js';

const { f1, f2, f3 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const EARLY = consolidation({ t: 12 }); const LATE = consolidation({ t: 336 }); const CRIT = EARLY.critical;
const LOW = consolidation({ t: 0, b: 0.5 }); const HIGH = consolidation({ t: 0, b: 2 });
const H24 = consolidation({ t: 24 }).h; const H14 = consolidation({ t: 336 }).h;

export const PLAY = Object.freeze({
  id: 'c20d2',
  title: 'Consciousness, consolidation and BDNF',
  scenes: [
    {
      id: 'episodic-memory', dur: 26, title: 'A sundial beside a measuring chain',
      beats: [
        { at: 0.4, say: 'Conscious trace conditioning needs only a bridge long enough for the resonance.' },
        { at: 4.6, say: 'No episode need be recalled: the resonance itself is the feeling.' },
        { at: 8.8, say: 'It can join seeing and knowing: shroud and category resonances together.' },
        { at: 13.0, say: 'Neural relativity: lateral entorhinal times, medial entorhinal spaces, one gradient.' },
        { at: 17.2, say: `The same sixty rates, ${f2(V.RATES[0])} to ${f2(V.RATES[59])} per s, mark hours or links.` },
        { at: 21.4, say: 'How where and when bind into an episode is left open.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.6, 9.4], [0, -0.3, 0], 10), cam(13, [0.6, 1.8, 8.8], [0.4, -0.3, 0], 10), cam(26, [0.0, 1.7, 9.6], [0, -0.3, 0], 10.5)], [[0, [1.9, 1.5, -0.8], 4.4], [8.9, [-2.2, 0.2, 0], 3.6], [13.4, [2.0, 0.2, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 0.8, stagger: 0.1, lift: 0.8 }, ...shots(6).slice(1)],
    },
    {
      id: 'nstart-memory', dur: 26, title: 'A scaffold around a drying arch',
      beats: [
        { at: 0.4, say: 'Lesion the hippocampus soon after trace training: the response is lost.' },
        { at: 4.6, say: 'Lesion it after a critical period, and the response survives.' },
        { at: 8.8, say: 'No training in between: something active must go on meanwhile.', concept: 'consolidation' },
        { at: 13.0, say: 'CA1 and CA3 activity peaks about a day later, gone by fourteen.' },
        { at: 17.2, say: `Our toy: cut at 12 h, w ${f3(EARLY.w)}: lost. Safe after ${f1(CRIT)} h.` },
        { at: 21.4, say: 'Recent: hippocampus with cerebellum. Remote: medial prefrontal with cerebellum.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 9.6], [0, 0.0, 0], 10), cam(13, [0.5, 1.4, 9.0], [0.3, 0.0, 0], 10), cam(26, [0.0, 1.3, 9.8], [0, 0.0, 0], 10.5)], [[0, [-2.4, 0.2, 0], 4.0], [13.6, [2.6, 0.2, 0], 4.5]]),
      shots: shots(6),
      model: { text: [[0, 'our toy: h(t) = (t/24)·exp(1 − t/24)'], [8.8, 'our dw/dt = 0.02·b·h·(1 − w)'], [17.2, 'our w₀ = 0.2, threshold 0.6']], up: 0.86 },
    },
    {
      id: 'bdnf-endogenous', dur: 26, title: 'A bellows that feeds its own forge',
      beats: [
        { at: 0.4, say: 'Neurotrophins work both sides: targets respond faster, sources release more.' },
        { at: 4.6, say: 'Released by targets, BDNF flows back: positive feedback, as in ART 3.' },
        { at: 8.8, say: 'Early LTP, up to an hour, needs BDNF; late LTP needs new proteins.' },
        { at: 13.0, say: 'After trials end, hippocampal bursts with BDNF keep strengthening cortex.' },
        { at: 17.2, say: `Our toy: BDNF 0.5 never consolidates (w ${f3(LOW.wFinal)}); level 2 by ${f1(HIGH.critical)} h.` },
        { at: 21.4, say: 'Two consolidations: timed support across gaps, and ART search for categories.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.4], [0, 0.0, 0], 10), cam(13, [0.5, 1.2, 9.0], [0.3, 0.0, 0], 10), cam(26, [0.0, 1.1, 9.6], [0, 0.0, 0], 10.5)], [[0, [-2.3, 0.2, 0], 4.4], [9.5, [2.6, 0.2, 0], 4.6], [13.7, [-2.3, 0.2, 0], 4.4], [17.6, [2.6, 0.2, 0], 4.6]]),
      shots: shots(6),
      model: { text: [[0, 'our toy: BDNF level b scales consolidation'], [8.8, 'our toy: b = 1 is our baseline']], up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 15; on Wikipedia, memory consolidation, brain-derived neurotrophic factor and long-term potentiation (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Memory_consolidation',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The book prints no nSTART equations: the consolidation curve and its numbers are our toy (js/core/cmrb/timing.js), labelled on screen.',
});

export const ANCHORS = G('Building and forge', A('scaffold', 'timber that holds an arch while its mortar sets'), A('arch', 'stones that stand alone once the mortar has set'), A('bellows', 'puffs air into a fire, and here its own hot air comes back'), A('forge', 'a hearth whose fire shapes the iron bar'));

export const CAST = Object.freeze([
  part('time and space from one gradient', 'sundial', 'brass', 'episodic-memory', 'lateral entorhinal time cells graded by rate, like hour marks', 'a brass sundial whose hour marks are spaced by the spectrum\'s peak times',
    'c20d2.episodic-memory', 'The brain generates its own timing; a sundial only borrows the sun.'),
  part('space from the same gradient', 'measuring chain', 'iron', 'episodic-memory', 'medial entorhinal grid scales graded like the rates', 'a surveyor\'s chain of graded links laid beside the sundial',
    'c20d2.episodic-memory', 'A chain measures one line; grid cells of many scales code a whole plane.'),
  part('hippocampal support during consolidation', 'scaffold', 'wood', 'nstart-memory', 'endogenous hippocampal activity after training that strengthens the cortex until it holds alone', 'a wooden scaffold that must stay until the mortar of the arch has set',
    'c20d2.nstart-memory', 'The hippocampus works during this time, bursting with BDNF; a scaffold only stands there.'),
  part('consolidated cortical memory', 'arch', 'stone', 'nstart-memory', 'thalamocortical weights strong enough to carry the response alone', 'an arch standing on its own abutments',
    'c20d2.nstart-memory', 'An arch either stands or falls; a weight passes its threshold gradually.'),
  part('BDNF positive feedback', 'bellows', 'brass', 'bdnf-endogenous', 'retrograde BDNF raising the transmitter release of the cells that drove the target', 'a bellows whose own hot air returns through a pipe to make the next puff stronger',
    'c20d2.bdnf-endogenous', 'BDNF also prunes old connections, which the fire hides; and a forge does not learn.'),
]);
export const PROOFS = ALL;

// ---- episodic-memory --------------------------------------------------------------------------------------------------------
const SD = [-2.6, FLOOR_Y + 0.35, 0]; const MARK = (k) => -Math.PI * (0.1 + 0.8 * k / 9);
const episodic = set('em', (l) => {
  const out = [floor('em-floor'),
    { id: 'em-pd', kind: 'slab', material: 'stone', channel: 1, tint: '#7d746a', pos: [SD[0], FLOOR_Y + 0.15, 0], size: [1.2, 0.3, 1.2], g: 40, k: 0.45 },
    { id: 'em-dl', kind: 'disc', material: 'brass', channel: 1, pos: SD, rot: FLAT, radius: 1.0, thick: 0.06, g: 120 },
    { id: 'em-gn', kind: 'bar', material: 'brass', channel: 1, a: [SD[0], SD[1] + 0.03, SD[2]], b: [SD[0], SD[1] + 0.65, SD[2] - 0.4], thick: 0.04, g: 20 },
  ];
  // hour marks at the ten drawn sites' peak times (log spaced, slow at the far end)
  const pk = V.TEN.map((s) => s.peak); const lo = Math.log(pk[9]); const hi = Math.log(pk[0]);
  pk.forEach((p, k) => { const a = -Math.PI * (0.1 + (0.8 * (Math.log(p) - lo)) / (hi - lo)); out.push({ id: `em-m${k}`, kind: 'bar', material: 'gold', channel: 3, a: [SD[0] + 0.75 * Math.cos(a), SD[1] + 0.035, SD[2] + 0.75 * Math.sin(a)], b: [SD[0] + 0.95 * Math.cos(a), SD[1] + 0.035, SD[2] + 0.95 * Math.sin(a)], thick: 0.02, g: 10, from: 1 }); });
  // the shadow sweeping the marks
  const sa = -Math.PI * (0.1 + 0.8 * clamp01((l - 2) / 20));
  // the shadow lies flat on the dial over the engraved marks, from just past the gnomon's foot outward (clear of its rod)
  out.push({ id: 'em-sh-b', kind: 'band', material: 'iron', channel: 2, tint: '#1c1608', path: [0.45, 0.7, 0.95].map((u) => [SD[0] + u * Math.cos(sa), SD[1] + 0.05, SD[2] + u * Math.sin(sa)]), width: 0.05, flat: true, g: 20 });
  // the measuring chain: links whose lengths follow the same gradient (scaled)
  let x = 0.2; const links = [];
  pk.slice().reverse().forEach((p, k) => { const len = 0.12 + 0.5 * (Math.log(p) - lo) / (hi - lo); links.push([[x, FLOOR_Y + 0.08, 0.6], [x + len, FLOOR_Y + 0.08, 0.6]]); x += len + 0.06; void k; });
  out.push({ id: 'em-ch', kind: 'tubes', material: 'iron', channel: 2, paths: links, thick: 0.035, g: 120, straight: true, from: 1 });
  links.forEach((ln, k) => out.push({ id: `em-cg${k}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.04, points: [ln[1]], g: 8, from: 2 }));
  out.push(word('em-t1', 'time: lateral entorhinal', [SD[0], FLOOR_Y + 0.3, 1.35], { h: 0.14, ink: 'chalk', from: 3 }));
  out.push(word('em-t2', 'space: medial entorhinal', [x / 2 + 0.1, FLOOR_Y + 0.2, 1.45], { h: 0.14, ink: 'chalk', from: 3 }));
  out.push(...board('em-bd', [1.9, 1.7, -1.0], [
    'needed: a bridge across the trace interval',
    'not needed: recall of the episode',
  ], { h: 0.15, from: 0, to: 3 }));
  out.push(...board('em-nr', [1.9, 1.7, -1.0], [
    'neural relativity (with Gorchetchnikov, Pilly):',
    'rates graded for time, scales graded for space',
    `marks: peaks ${f3(V.TEN[9].peak)} … ${f3(V.TEN[0].peak)} s`,
  ], { h: 0.14, froms: [3, 3, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('feel', 'the resonance itself makes the emotion conscious', [1.9, 2.35, -0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('sync', 'seeing, knowing and feeling, synchronized', [-2.6, 1.0, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('brk', 'the brain makes its timing; a sundial borrows it', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- nstart-memory ----------------------------------------------------------------------------------------------------------
// Two takes: a lesion at 12 h (film 3..11: the scaffold is pulled at 9, the arch falls) and at 14 days (film 13..21: it stands).
const AC = [-2.4, FLOOR_Y, 0]; const ARC = Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (k / 8); return [AC[0] + 1.1 * Math.cos(a), AC[1] + 0.2 + 1.2 * Math.sin(a), AC[2]]; });
const HT = Array.from({ length: 73 }, (_, k) => { const t = (336 * k) / 72; return [t, consolidation({ t }).h]; });
const WT = Array.from({ length: 73 }, (_, k) => { const t = (336 * k) / 72; return [t, consolidation({ t }).w]; });
const nstart = set('ns', (l) => {
  const take = l < 12.6 ? 0 : 1; const tl = take === 0 ? 12 : 336;
  const hours = take === 0 ? clamp((l - 3) / 6, 0, 1) * 12 : clamp((l - 13) / 6, 0, 1) * 336;
  const pulled = take === 0 ? l > 9.2 : l > 19.2; const fall = take === 0 && pulled ? ease((l - 9.4) / 1.2) : 0;
  const w = consolidation({ t: Math.min(hours, tl) }).w;
  const out = [floor('ns-floor')];
  out.push({ id: 'ns-st-s', kind: 'spheres', material: 'stone', channel: 1, radius: 0.2, points: ARC.map(([x, y, z], k) => [x + 0.3 * fall * (k - 4) / 4, y - (y - FLOOR_Y - 0.2) * fall, z + 0.2 * fall * ((k % 3) - 1)]), g: 80 });
  out.push({ id: 'ns-mo', kind: 'tubes', material: 'chalk', channel: 2, paths: [ARC.map(([x, y, z]) => [x, y, z + 0.21])], thick: 0.01 + 0.03 * w, g: 40, alpha: 1 - fall });
  if (!pulled || (take === 1 && l < 20.4)) out.push({ id: 'ns-sc-f', kind: 'tubes', material: 'wood', channel: 1, paths: [[[AC[0] - 1.1, FLOOR_Y, 0.25], [AC[0] - 1.1, FLOOR_Y + 1.3, 0.25]], [[AC[0] + 1.1, FLOOR_Y, 0.25], [AC[0] + 1.1, FLOOR_Y + 1.3, 0.25]], [[AC[0] - 1.1, FLOOR_Y + 1.3, 0.25], [AC[0] + 1.1, FLOOR_Y + 1.3, 0.25]], [[AC[0] - 1.1, FLOOR_Y + 0.6, 0.25], [AC[0] + 1.1, FLOOR_Y + 0.6, 0.25]]], thick: 0.06, g: 100, straight: true, alpha: pulled ? clamp01((20.4 - l) / 1.0) : 1 });
  out.push(word('ns-cl', `${take === 0 ? 'lesion at 12 h' : 'lesion at 14 days'}: w = ${f3(take === 0 ? EARLY.w : LATE.w)}`, [AC[0], FLOOR_Y + 1.75, 0.3], { h: 0.16, ink: (take === 0 ? EARLY : LATE).survivesLesion ? 'gold' : 'rust' }));
  const ch = chart('ns-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 336, vmax: 1.0, from: 2 });
  out.push(...ch.pieces, plot('ns-h', ch.map, HT, { mat: 'chalk', from: 2 }), plot('ns-w', ch.map, WT, { mat: 'gold', from: 3 }));
  out.push({ id: 'ns-th', kind: 'bar', material: 'rust', channel: 2, a: ch.map(0, 0.6), b: ch.map(336, 0.6), thick: 0.012, g: 20, from: 3 });
  out.push(marker('ns-cr', ch.map, CRIT, 1.0, { from: 4 }));
  out.push(...ticks('ns-tk', ch.map, [0, 48, 168, 336], { from: 2, fmt: (t) => (t === 0 ? '0' : `${t / 24} d`) }));
  out.push(word('ns-cn', 'hippocampus h (chalk), cortex weight w (gold), threshold 0.6', [2.6, 1.98, -0.48], { h: 0.11, ink: 'chalk', from: 2 }));
  out.push(...board('ns-bd', [2.6, -1.3, -0.4], [
    `h peaks at 24 h (${f3(H24)}); at 14 d ${f3(H14)}`,
    `critical lesion time ${f1(CRIT)} h; final w ${f3(LATE.wFinal)}`,
  ], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('pull', 'scaffold pulled early: the arch falls', [-2.4, 1.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 12.0, 12.6) }),
  lab('stand', 'pulled late: it stands on its own', [-2.4, 1.0, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 20.0, 20.6) }),
  lab('brk', 'hippocampus bursts with BDNF; a scaffold stands', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
]);

// ---- bdnf-endogenous --------------------------------------------------------------------------------------------------------
const BS = Array.from({ length: 31 }, (_, k) => 0.3 + 0.06 * k);
const FINAL = BS.map((b) => [b, consolidation({ t: 0, b }).wFinal]);
const bdnf = set('bd', (l) => {
  const puff = 0.5 + 0.5 * Math.sin(l * 2.4); const grow = clamp01((l - 4.6) / 8);
  const out = [floor('bd-floor'),
    { id: 'bd-hr', kind: 'slab', material: 'stone', channel: 1, tint: '#5f574d', pos: [-1.8, FLOOR_Y + 0.35, 0], size: [1.4, 0.7, 1.0], g: 80, k: 0.45 },
    // the bellows stands on a stone block and swells upward from it
    { id: 'bd-bl-st', kind: 'slab', material: 'stone', channel: 1, tint: '#5f574d', pos: [-3.5, (FLOOR_Y + 0.03 + FLOOR_Y + 0.41) / 2, 0], size: [0.7, 0.38, 0.5], g: 30, k: 0.45 },
    { id: 'bd-bl-b', kind: 'slab', material: 'brass', channel: 1, pos: [-3.5, FLOOR_Y + 0.41 + (0.18 + 0.16 * puff) / 2, 0], size: [0.9, 0.18 + 0.16 * puff, 0.6], g: 60 },
    { id: 'bd-pp', kind: 'tubes', material: 'iron', channel: 2, paths: [[[-3.0, FLOOR_Y + 0.5, 0], [-2.5, FLOOR_Y + 0.5, 0]], [[-1.8, FLOOR_Y + 0.8, -0.3], [-1.8, FLOOR_Y + 1.6, -0.3], [-3.5, FLOOR_Y + 1.6, -0.3], [-3.5, FLOOR_Y + 0.7, -0.3]]], thick: 0.04, g: 60, straight: true, from: 1 },
    { id: 'bd-fe', ...flame([-1.8, FLOOR_Y + 0.85, 0], { g: Math.round(160 + 140 * puff * (0.6 + 0.4 * grow)), h: 0.3 + 0.3 * puff, w: 0.3 }) },
    { id: 'bd-ir', kind: 'bar', material: 'iron', channel: 2, a: [-2.6, FLOOR_Y + 0.78, 0.25], b: [-0.6, FLOOR_Y + 0.78, 0.25], thick: 0.06, g: 30 },
  ];
  const ch = chart('bd-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 2.1, vmax: 1.0, from: 4 });
  out.push(...ch.pieces, plot('bd-f', ch.map, FINAL.map(([b, w]) => [b - 0.3, w]), { mat: 'gold', from: 4 }));
  out.push({ id: 'bd-th', kind: 'bar', material: 'rust', channel: 2, a: ch.map(0, 0.6), b: ch.map(2.1, 0.6), thick: 0.012, g: 20, from: 4 });
  out.push(...ticks('bd-tk', ch.map, [0.2, 0.7, 1.2, 1.7], { from: 4, fmt: (t) => f1(t + 0.3) }));
  out.push(word('bd-cn', 'our toy: final cortical weight against BDNF level; threshold 0.6', [2.6, 1.98, -0.48], { h: 0.11, ink: 'chalk', from: 4 }));
  out.push(...board('bd-lt', [2.6, -1.3, -0.4], [
    'early LTP (≤ 1 h): BDNF receptors',
    'late LTP (≥ 3 h): protein synthesis',
  ], { h: 0.14, from: 2, to: 4 }));
  out.push(...board('bd-nm', [2.6, -1.3, -0.4], [
    `b 0.5: final w ${f3(LOW.wFinal)}, never safe`,
    `b 1: safe after ${f1(CRIT)} h · b 2: ${f1(HIGH.critical)} h`,
  ], { h: 0.14, from: 4, to: 5 }));
  out.push(...board('bd-two', [2.6, -1.3, -0.4], [
    '1 timed incentive support across gaps',
    '2 ART search until direct access',
  ], { h: 0.14, from: 5 }));
  return out;
}, (l, end) => [
  lab('back', 'hot air returns: stronger puff, retrograde BDNF', [-2.6, 1.2, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('alone', 'the smith leaves; puffs go on (endogenous)', [-2.6, 1.2, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
  lab('iu', 'too much or little BDNF disrupts ocular columns', [2.6, 2.45, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.6) }),
  lab('brk', 'BDNF also prunes old links; the fire hides it', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'episodic-memory': episodic, 'nstart-memory': nstart, 'bdnf-endogenous': bdnf }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
void MARK;
