/**
 * Film c18, deep dive 5: "Reconsolidation, trauma and why inhibitors do not extinguish" (plan: coverage/s5.json c18d5,
 * clusters ch13.T, U). It branches from the scene "tonic-dial". The plan's first scene is split in two (the window, then
 * trauma); its second keeps the plan's id.
 *   reconsolidation-post    a wax seal softened when opened: the reconsolidation window (ch13.T.1-T.2)
 *   reconsolidation-trauma  a hearth that will not let other lamps burn: post-traumatic stress (ch13.T.3)
 *   conditioned-excitors    two bells with two forecasts: extinction asymmetry, three roles of a reinforcer (ch13.U)
 * Every number is computed by js/core/cmrb (cogem, dipole, c18-feeling); the window, trauma and extinction circuits are our toys.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, floor, FLOOR_Y, slateUp as slate, plaque, plaqueOn, seal, candle, bellHung as bell, hanger, lantern, strike, easel, cam, shots, clamp, clamp01, flame, txt, FT, phonedPlay } from './c18-kit.js';
import { noveltyRebound } from '../../../../core/cmrb/dipole.js';
import * as V from './c18-values.js';
import { PROOFS as ALL } from './c18-rigor.js';

const { f3 } = V;
const at = (arr, k) => arr[Math.min(arr.length - 1, k)];

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'reconsolidation-post': { O: [[-1.8, -0.4, 0], 4.6], S: [[2.7, 0.75, -0.3], 5.0], plan: ['o', 's', 's', 's', 'o', 'o', 'o'] },
  'reconsolidation-trauma': { O: [[0.2, -0.5, 0], 6.0], S: [[0.2, 2.3, -0.9], 6.4], plan: ['o', 'o', 's', 's', 'o'] },
  'conditioned-excitors': { O: [[0, 0.3, 0], 7.3], S: [[0, 0.1, -0.3], 7.3], plan: ['o', 'o', 'o', 'o', 's', 's', 'o', 's'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c18d5',
  title: 'Reconsolidation, trauma and why inhibitors do not extinguish',
  scenes: [
    {
      id: 'reconsolidation-post', dur: 30, title: 'A seal that softens when opened',
      beats: [
        { at: 0.4, say: 'New memories are labile until consolidated, and consolidation needs new protein.' },
        { at: 4.6, say: 'Nader, Schafe and LeDoux, 2000: reactivate a fear, block protein synthesis: amnesia.' },
        { at: 8.8, say: 'Unopened, it stays; with the drug six hours later, it stays too.' },
        { at: 13.0, say: `Our toy, opened with extinction inside the window: fear ${f3(V.RECON.opened.before[0])} → ${f3(V.RECON.opened.after[0])}.` },
        { at: 17.2, say: 'Schiller, 2010: extinction inside the window, no drug, ended a fear for a year.' },
        { at: 21.4, say: 'READ places the control: the competitive decision and the dendritic spikes.' },
        { at: 25.6, say: 'Stable for years by rewriting itself; labile only while read-in is open.' },
      ],
      camera: [cam(0, [0, 0.4, 9.2], [0, 0.2, 0], 9.5), cam(15, [0.3, 0.5, 9.6], [0.2, 0.2, 0], 10), cam(30, [0, 0.6, 9.8], [0, 0.2, 0], 10)],
      shots: shots(7),
      model: { text: V.RECON_MODEL, up: 0.86 },
    },
    {
      id: 'reconsolidation-trauma', dur: 21, title: 'A hearth that shades every lamp',
      beats: [
        { at: 0.4, say: 'Fear serves survival; excess fear cripples: reliving, avoidance, numbing, raised arousal.' },
        { at: 4.6, say: 'A trauma can over-strengthen the traces into and out of the fear representation.' },
        { at: 8.8, say: `The loop then holds rivals down: ${f3(V.TRAUMA[0].x2)} at gain 4, ${f3(V.TRAUMA[1].x2)} at gain 8.` },
        { at: 13.0, say: `Extinguish its traces, w = 0.1: the rival rises to ${f3(V.TRAUMA_EXT.x2)}, past 0.25.` },
        { at: 17.2, say: 'Chapter 15 adds the hippocampus, sleep and BDNF.' },
      ],
      camera: [cam(1.6, [0, 0.5, 9.6], [0, 0.2, 0], 10), cam(21, [0.2, 0.6, 9.8], [0.1, 0.2, 0], 10)],
      shots: shots(5),
      model: { text: V.BLOCK_MODEL.replace('incentive gain c = 4', 'incentive gain 4 or 8'), up: 0.86 },
    },
    {
      id: 'conditioned-excitors', dur: 34, title: 'Two bells, two forecasts',
      beats: [
        { at: 0.4, say: 'A reinforcer has three roles: an emotion, a remembered level, a timed cue.' },
        { at: 4.6, say: 'Excitor: a bell paired with shock, then rung alone, loses its fear.' },
        { at: 8.8, say: 'Inhibitor: light shocked, then light with bell and no shock: the bell means relief.' },
        { at: 13.0, say: 'Rung alone, the inhibitor keeps its relief. Same bell, no shock, opposite fates.' },
        { at: 17.2, say: `The excitor expected shock: a gong, a rebound. Fear ${f3(V.EXT[0].fear)} → ${f3(V.EXT[1].fear)} → ${f3(V.EXT[2].fear)}.` },
        { at: 21.4, say: `Relief grows to ${f3(V.EXT[2].relief)}, then competition wipes both: ${f3(V.EXT[20].fear)} and ${f3(V.EXT[20].relief)} by trial 20.` },
        { at: 25.6, say: 'The inhibitor expected calm, and calm came: no gong, no rebound, no forgetting.' },
        { at: 29.8, say: 'The text says the light fails to extinguish; read: the bell.' },
      ],
      camera: [cam(1.6, [0, 0.7, 10.6], [0, 0.3, 0], 11), cam(17, [0.3, 0.8, 10.4], [0.2, 0.3, 0], 11), cam(34, [0, 0.8, 10.8], [0, 0.3, 0], 11)],
      shots: shots(8),
      model: { text: V.EXT_MODEL, up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13 (in our words); on Wikipedia, memory reconsolidation, post-traumatic stress disorder and extinction (psychology) (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Memory_reconsolidation',
  note: 'Our own words and drawings; no figure of the book is reproduced. The window, trauma and extinction pictures are our toys (c18-feeling.js reconsolidate and blockingEquilibrium, cogem.js extinction), labelled so. The book\'s "flashing light fails to extinguish" is read as a slip for the bell (marked uncertain in the study).',
});

export const ANCHORS = G('Bells and gongs', A('bell', 'a bell that carries a forecast card'), A('gong', 'a gong struck when a forecast fails'));

export const CAST = Object.freeze([
  part('reconsolidation', 'wax seal', 'wax', 'reconsolidation-post',
    'a recalled trace open to rewriting only while READ\'s read-in channel is open', 'a wax seal softened when the letter is opened, resealable for a while',
    'c18d5.reconsolidation-post', 'Wax softens by heat; reconsolidation needs protein synthesis in dendrites and synaptic remodelling, and a memory is spread over many synapses.'),
  part('the window of lability', 'candle', 'wax', 'reconsolidation-post',
    'the read-out that rewrites the same net pattern each recall, so a memory lasts unless new input arrives in the window', 'a candle that warms the seal only while it burns beside it',
    'c18d5.reconsolidation-window', 'A candle softens any wax near it; the window opens only for the recalled memory, and only for hours.'),
  part('extinction asymmetry', 'bell', 'brass', 'conditioned-excitors',
    'two cues met without shock: the one that expected shock is reset and extinguished, the one that expected calm persists', 'two bells with forecast cards, storm and calm',
    'c18d5.conditioned-excitors', 'Cards are symbols someone reads; expectations are learned top-down templates matched automatically.'),
  part('a disconfirmed expectation drives a rebound', 'gong', 'iron', 'conditioned-excitors',
    'mismatch arousal, a novelty rebound only when the shock expectation is disconfirmed', 'a gong struck only when a forecast fails',
    'c18d5.extinction-arousal', 'A gong is struck by someone; the arousal burst follows automatically from the mismatch, with no teacher.'),
]);
export const PROOFS = ALL;

// ---- reconsolidation-post: the seal and the window ----------------------------------------------------------------------
const H = (h) => -3.4 + (h / 8) * 6.8; // hours on the timeline
const caseAt = (l) => (l < 4.6 ? 'recall' : l < 8.8 ? 'drug' : l < 13 ? 'late' : 'opened');
const post = set('rp', (l) => {
  const c = caseAt(l); const r = V.RECON[c]; const cyc = clamp(Math.floor(((l - 0.4) % 4.2) / 0.5), 0, 6); const w = r.history[cyc];
  const opened = c !== 'shut'; const soft = opened && r.open ? win(l % 4.2, 0.6, 1.4) : 0;
  return [
    floor('rp-floor'),
    ...seal('rp-seal', [-2.4, 0.4, 0], { soft, mark: c === 'drug' ? clamp01(cyc / 6) : 0 }),
    ...easel('rp-seal-ez', { x: [-3.4, -1.4], y: [-0.25, 1.05], z: -0.08, d: 0.05, floorY: FT }),
    ...candle('rp-cdl', [0.2, FT, 0.2], { fl: r.open ? 1 : 0.15 }),
    { id: 'rp-line', kind: 'bar', material: 'brass', channel: 1, a: [H(0), FT + 0.03, 0.6], b: [H(8), FT + 0.03, 0.6], thick: 0.03, g: 50 },
    { id: 'rp-win', kind: 'slab', material: 'wax', channel: 1, tint: '#d9875f', pos: [(H(0) + H(4)) / 2, FT + 0.11, 0.6], size: [H(4) - H(0), 0.1, 0.12], g: 40 },
    { id: 'rp-ev', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[H(c === 'late' ? 6 : 1), FT + (c === 'late' ? 0.16 : 0.26), 0.6]], g: 20 },
    ...slate('rp-sl', [2.7, 0.75, -0.3], [
      { text: `case: ${c === 'recall' ? 'recalled, nothing new' : c === 'drug' ? 'opened + drug at 1 h' : c === 'late' ? 'opened + drug at 6 h' : 'opened + extinction at 1 h'}` },
      { text: `fear   ${f3(w[0])}` },
      { text: `relief ${f3(w[1])}` },
      { text: `after six cycles: ${f3(r.after[0])} / ${f3(r.after[1])}` },
    ], { h: 0.2 }),
  ];
}, (l, end) => {
  const c = caseAt(l);
  return [
    lab('win', 'the window: 4 h in our toy (the data: shut by 6 h)', [(H(0) + H(4)) / 2, -1.25, 0.8], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
    lab('c', c === 'drug' ? 'amnesia: the opened seal is not rewritten' : c === 'late' ? 'resealed: the drug comes too late' : c === 'opened' ? 'resealed with a new mark' : 'rewritten unchanged', [-2.4, 1.55, 0.3], { tone: c === 'drug' ? 'ember' : 'gold', size: 'xs', alpha: end(1.4) }),
    lab('ctl', 'control: the opponent decision and back-propagating dendritic spikes', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.4, 25.8) }),
    lab('data', 'Ostroff 2010 · Miller 2002 (CaMKIIα) · Roozendaal 2009', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
    lab('brk', 'wax softens by heat; memory by protein synthesis, over many synapses', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  ];
});

// ---- reconsolidation-trauma: one hearth, two lamps ---------------------------------------------------------------------
const trauma = set('rt', (l) => {
  const e = l < 8.8 ? V.BLOCK : l < 13 ? V.TRAUMA[1] : V.TRAUMA_EXT;
  return [
    floor('rt-floor'),
    { id: 'rt-hs', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [-1.6, -1.5, 0], size: [1.6, 0.8, 0.9], g: 60 },
    { id: 'rt-fire', ...flame([-1.6, -1.05, 0], { g: Math.round(160 + 300 * e.x1), h: 0.3 + 1.2 * e.x1, w: 0.25 }) },
    ...lantern('rt-l1', [1.4, -1.9, 0.2], { fl: clamp01((e.x2 - 0.05) * 4) }),
    ...lantern('rt-l2', [2.4, -1.9, 0.2], { fl: clamp01((e.x2 - 0.05) * 4) }),
    ...plaqueOn('rt-pf', [-1.6, 0.9, -0.6], `fear ${f3(e.x1)}`, { h: 0.2 }),
    ...plaqueOn('rt-pl', [1.9, 0.0, 0], `other thoughts ${f3(e.x2)}`, { h: 0.18 }),
    ...slate('rt-sl', [0.2, 2.3, -0.9], [
      { text: `gain 4: rival ${f3(V.TRAUMA[0].x2)}   gain 8: ${f3(V.TRAUMA[1].x2)}`, from: 2 },
      { text: `extinguished, w = 0.1: rival ${f3(V.TRAUMA_EXT.x2)} > 0.25`, from: 3 },
    ], { h: 0.2, from: 2 }),
  ];
}, (l, end) => [
  lab('sym', 'PTSD: reliving, avoidance, numbing, raised arousal (Foa and colleagues 2009)', [0, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.4, 8.8) }),
  lab('ext', 'breaking the loop lets other experience take over', [1.9, 0.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 20.4, 21) }),
]);

// ---- conditioned-excitors: two bells, two cards -------------------------------------------------------------------------
const EX = -2.4; const IN = 2.4;
const trialAt = (l) => (l < 17.2 ? 0 : l < 21.4 ? clamp(Math.floor((l - 17.2) / 1.4), 0, 2) : clamp(3 + Math.floor((l - 21.4) / 0.25), 3, 20));
const excitors = set('ce', (l) => {
  const k = trialAt(l); const ex = at(V.EXT, k); const inh = at(V.INH, k); const gong = l > 17.2 && l < 25.6 ? Math.max(0, ex.rebound * 6) : 0;
  return [
    floor('ce-floor'),
    ...bell('ce-be', [EX, 1.6, 0], { r: 0.38, swing: 0.15 * Math.sin(5 * l), side: -0.8 }),
    ...bell('ce-bi', [IN, 1.6, 0], { r: 0.38, swing: 0.15 * Math.sin(5 * l + 1), from: 2, side: 0.8 }),
    ...plaque('ce-ce', [EX, 0.55, 0.1], 'forecast: storm', { h: 0.18 }),
    ...plaque('ce-ci', [IN, 0.55, 0.1], 'forecast: calm', { h: 0.18, from: 2 }),
    { id: 'ce-gong', kind: 'disc', material: 'iron', channel: 2, pos: [0, 1.0 + 0.06 * Math.sin(20 * l) * clamp01(gong), -0.3], radius: 0.55, thick: 0.08, g: 90, from: 4 },
    ...hanger('ce-gong-hg', [0, 1.58, -0.3], { side: 0.8, from: 4 }),
    { id: 'ce-ff', kind: 'slab', material: 'gold', channel: 1, pos: [EX - 0.45, FT + 0.6 * ex.fear, 0.4], size: [0.4, Math.max(0.04, 1.2 * ex.fear), 0.3], g: 40, from: 1 },
    { id: 'ce-fr', kind: 'slab', material: 'glass', channel: 3, pos: [EX + 0.45, FT + 0.6 * Math.min(1, ex.relief * 4), 0.4], size: [0.4, Math.max(0.04, 1.2 * Math.min(1, ex.relief * 4)), 0.3], g: 40, from: 1 },
    { id: 'ce-ir', kind: 'slab', material: 'glass', channel: 3, pos: [IN, FT + 0.6 * inh.relief, 0.4], size: [0.4, Math.max(0.04, 1.2 * inh.relief), 0.3], g: 40, from: 2 },
    ...slate('ce-sl', [0, -0.1, -0.6], [
      { text: `trial ${k}:  excitor fear ${f3(ex.fear)}  relief ${f3(ex.relief)}` },
      { text: `inhibitor relief ${f3(inh.relief)}  ·  rebound ${f3(ex.rebound)}` },
    ], { h: 0.17, from: 4, to: 7 }),
    ...slate('ce-sk', [0, -0.1, -0.6], [{ text: 'printed: "the flashing light"', ink: 'chalk' }, { text: 'read: the bell (CS2)' }], { h: 0.18, from: 7 }),
    strike('ce-x', [0, -0.1 + 0.14 + 0.01, -0.6 + 0.06 + 0.035], 'printed: "the flashing light"', 0.18, { from: 7, thick: 0.006, tint: '#d0643a' }),
  ];
}, (l, end) => [
  lab('r3', 'reinforcer · remembered level (STM-LTM) · discriminative cue', [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('xf', 'excitor: fear (gold) · relief (glass, ×4)', [EX - 1.3, -1.0, 0.8], { tone: 'light', size: 'xs', alpha: end(5.0) }),
  lab('if', 'inhibitor: relief', [IN + 1.2, -1.0, 0.8], { tone: 'light', size: 'xs', alpha: end(9.2) }),
  lab('g', 'gong: a disconfirmed shock expectation → arousal → rebound', [0, 2.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 25.2, 25.6) }),
  lab('eng', 'no single engram: expectation learning and reinforcement learning act together', [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 29.8) }),
  lab('unc', 'our reading of a slip (uncertain): the cue presented alone is the bell', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'reconsolidation-post': post, 'reconsolidation-trauma': trauma, 'conditioned-excitors': excitors }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { txt, noveltyRebound };
