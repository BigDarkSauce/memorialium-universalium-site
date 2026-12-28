/**
 * Episode 10, deep dive 8: "The neuron, and the grain at which brains match" (plan s4.dv2, Chapter XI). It branches
 * from the threshold scene and goes down to the brain's own ants: a neuron as a tipping bucket that adds excitation and
 * subtracts inhibition, one pulse split down a branching axon, the speed limit set by recovery; the glia the chapter
 * sets aside, and what a second cell type would change; why two earthworms match cell for cell while two leaves (and
 * two cortices) match only coarsely; and two eyes whose signals merge early or late. All toy models, computed
 * (js/core/geb/neuron-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity, sway } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody } from './ep10-kit.js';
import { phonedPlay, rodDown, peg, legsUnder } from './ep10-stand-c.js';
import { GAUGE, sumOf, fires, BRANCHES, arrivals, maxRate, outputs, COUNTS, veinTree, overlay, WORM, LEAF, DEPTH, eyes, eyeConfusions } from '../../core/geb/neuron-cinema.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'bent pipes curve round';
const SMOOTH_NERVE = 'nerves run in curves';

// ---- the bucket ---------------------------------------------------------------------------------------------------
const BUCKET = Object.freeze([0, 0.9, 0]);
const GUTTER = (k) => { const exc = GAUGE.EXC.includes(k); const i = exc ? GAUGE.EXC.indexOf(k) : GAUGE.INH.indexOf(k); const a = exc ? Math.PI * (0.62 + i * 0.07) : Math.PI * (0.38 - i * 0.08); const r0 = 0.75; const r1 = 3.0; return [[BUCKET[0] + r1 * Math.cos(a), BUCKET[1] + 0.35 + r1 * Math.sin(a) * 0.7, 0], [BUCKET[0] + r0 * Math.cos(a), BUCKET[1] + 0.35 + r0 * Math.sin(a) * 0.5, 0]]; };
export const PATTERNS = Object.freeze({ fire: 0b00100111, quiet: 0b00100011 });
const FIRING = (() => { let k = 0; for (let b = 0; b < 256; b += 1) if (fires(b)) k += 1; return k; })();
const ARR = arrivals();
const PIPE = (k) => { const ends = [[-3.4, -1.3], [0.2, -1.5], [3.6, -1.2]]; const e = ends[k]; return [[0.6, 0.5, 0], [0.6 + (e[0] - 0.6) * 0.3, 0.1 - k * 0.1, 0], [e[0], e[1] + 0.6, 0], [e[0], e[1] + 0.25, 0]]; };
const CUP = (k) => { const p = PIPE(k).at(-1); return [p[0], p[1] - 0.05, 0]; };
// ---- the wall -------------------------------------------------------------------------------------------------------
const CELLS = Object.freeze({ in: [[-3.0, 2.0], [-3.0, 1.0], [-3.0, 0.0], [-3.0, -1.0]].map(([x, y]) => [x, y, 0.3]), c1: [-0.6, 1.5, 0.3], c2: [-0.6, -0.5, 0.3], out: [2.4, 0.5, 0.3], glia: [-1.8, -0.9, 0.3] });
const WIRES = Object.freeze([[CELLS.in[0], CELLS.c1], [CELLS.in[1], CELLS.c1], [CELLS.in[2], CELLS.c2], [CELLS.in[3], CELLS.c2], [CELLS.c1, CELLS.out], [CELLS.c2, CELLS.out]]);
const GLIA_CHANGES = (() => { let k = 0; for (let i = 0; i < 16; i += 1) if (outputs(i) !== outputs(i, true)) k += 1; return k; })();
// ---- veins ------------------------------------------------------------------------------------------------------------
const PAIRS30 = (fixed) => { const acc = Array(DEPTH).fill(0); for (let s = 0; s < 30; s += 1) overlay(veinTree(s * 2 + 1, fixed), veinTree(s * 2 + 2, fixed)).forEach((v, d) => { acc[d] += v / 30; }); return acc; };
export const MATCH = Object.freeze({ worm: Object.freeze(PAIRS30(WORM)), leaf: Object.freeze(PAIRS30(LEAF)) });
const TREES = Object.freeze({ worm: [veinTree(1, WORM), veinTree(2, WORM)], leaf: [veinTree(1, LEAF), veinTree(2, LEAF)] });
const TREE_AT = (q) => [q[0] * 1.55, q[1] * 1.55 - 1.2, 0];
const segsOf = (tree) => tree.segs.map((s) => [TREE_AT(s.a), TREE_AT(s.b)]);
// ---- eyes -------------------------------------------------------------------------------------------------------------
const EYE = Object.freeze([[-3.6, 1.4, 0], [-3.6, -0.6, 0]]);
const MERGE_X = { early: -1.6, late: 2.0 };
const eyePaths = (m) => { const mx = MERGE_X[m]; const mid = [mx, 0.4, 0]; return [[EYE[0], [-2.6, 1.2, 0], [mx - 0.6, 0.6, 0], mid, [3.6, 0.4, 0]], [EYE[1], [-2.6, -0.4, 0], [mx - 0.6, 0.2, 0], mid]].map((p) => p.map((q) => [...q])); };
const CONF = { early: eyeConfusions('early'), late: eyeConfusions('late') };

const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  gauge: [[0, [0.1, 0.6, 0], 8.6]],
  glia: [[0, [-0.3, 0.5, 0], 8.4]],
  leaves: [[0, [0, 0.6, 0], 9.0]],
  eyes: [[0, [0.1, 0.4, 0], 8.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d8',
  title: 'The neuron, and the grain at which brains match',
  scenes: [
    { id: 'gauge', dur: 36, title: 'A tipping bucket',
      beats: [
        { at: 0.4, say: 'A neuron as a bucket: gutters pour in, some drain away.' },
        { at: 5.6, say: 'It tips when what pours in, minus what drains, reaches a threshold.' },
        { at: 10.8, say: `Three in, one out: it tips. Of all 256 patterns, ${FIRING} tip it.` },
        { at: 16.0, say: 'Thinking, at bottom, is sums: yet a cell may hear 200,000 inputs.' },
        { at: 21.2, say: 'One pulse leaves; at each fork it splits, and the copies arrive apart.' },
        { at: 26.6, say: 'A millisecond of rest after each pulse: at most a thousand a second.' },
        { at: 31.6, say: 'So timing too might carry a message, not only which cells fire.' },
      ],
      camera: [cam(2, [0, 1.0, 10.4], [0, 0.6, 0], 10.0), cam(36, [0.4, 0.8, 10.0], [0, 0.4, 0], 10.0)],
      shots: [{ at: 0.4, key: 'gauge:quiet', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 10.8, key: 'gauge:fire', dur: 1.6, stagger: 0.3, lift: 0.2 }, { at: 21.2, key: 'gauge:spill', dur: 2.4, stagger: 0.5, lift: 0.3 }] },
    { id: 'glia', dur: 26, title: 'Mortar in the wall',
      beats: [
        { at: 0.4, say: 'The chapter counts some ten billion neurons, and ten times as many glia.' },
        { at: 5.6, say: 'Glia, it says, only support the neurons, so it sets them aside.' },
        { at: 10.8, say: 'Today\'s counts: about 86 billion neurons, and glia roughly as many.' },
        { at: 16.0, say: `Let glia tune one cell here: ${GLIA_CHANGES} of 16 input patterns change the output.` },
        { at: 21.0, say: 'Neurons as the brain\'s ants is a choice of level, not a fact.' },
      ],
      camera: [cam(2, [0, 0.8, 10.0], [0, 0.5, 0], 9.6), cam(26, [0.4, 0.7, 9.6], [0, 0.5, 0], 9.6)],
      shots: [{ at: 0.4, key: 'wall:plain', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 16.0, key: 'wall:glia', dur: 1.6, stagger: 0.3, lift: 0.2 }] },
    { id: 'leaves', dur: 32, title: 'Matching at what grain?',
      beats: [
        { at: 0.4, say: 'Two worms of one species: the same cell can be found in both.' },
        { at: 5.6, say: 'Overlay their wiring: every branch matches, at every depth.' },
        { at: 11.0, say: 'Two leaves of one species: the main veins match, the fine ones never.' },
        { at: 16.4, say: 'Brains alike: areas and columns match from person to person.' },
        { at: 21.6, say: 'Below that, each brain is a fingerprint.' },
        { at: 26.4, say: 'Leaf veins ignore what the leaf lived through; cortex does not.' },
      ],
      camera: [cam(2, [0, 0.6, 9.8], [0, 0.4, 0], 9.0), cam(32, [0.4, 0.6, 9.4], [0, 0.4, 0], 9.0)],
      shots: [{ at: 0.4, key: 'veins:worm', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'veins:leaf', dur: 2.4, stagger: 0.4, lift: 0.3 }] },
    { id: 'eyes', dur: 32, title: 'Two eyes, early or late',
      beats: [
        { at: 0.4, say: 'In a cat, the two eyes\' signals merge early on the way in.' },
        { at: 5.6, say: 'After that, the brain can no longer say which eye saw the bar.' },
        { at: 11.0, say: 'In a monkey they merge later, and each signal keeps its label longer.' },
        { at: 16.4, say: 'A calf stands and sees at birth: its vision comes hard-wired.' },
        { at: 21.6, say: 'Keeping labels longer is offered as a hint about intelligence, not a proof.' },
        { at: 27.0, say: 'And beliefs, fears and likes: is there a place for each? Still open.' },
      ],
      camera: [cam(2, [0, 0.8, 10.0], [0, 0.4, 0], 9.6), cam(32, [0.4, 0.7, 9.6], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, key: 'eyes:early', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'eyes:late', dur: 2.4, stagger: 0.4, lift: 0.3 }] },
  ],
}, PHONE));

const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.bucket': P('for all 256 patterns of the eight gutters the bucket tips exactly when the open excitatory gutters minus the open draining ones reach 2; one pulse arrives at three times in branch order; with 1 ms of rest a cell fires at most 1000 times a second', () => {
    let cases = 0;
    for (let b = 0; b < 256; b += 1) { cases += 1; const e = [0, 1, 2, 3, 4].filter((k) => (b >> k) & 1).length; const i = [5, 6, 7].filter((k) => (b >> k) & 1).length; if (fires(b) !== (e - i >= 2) || sumOf(b) !== e - i) return { ok: false, cases, fault: `${b}` }; }
    const ok = ARR.every((x, k) => k === 0 || x > ARR[k - 1]) && maxRate(1) === 1000;
    return { ok, cases };
  }, { cases: 256, domain: 'every pattern of eight open or shut gutters' }),
  'minds.glia': P('over all 16 input patterns the network with a modulating second cell type agrees with the plain one except where that cell acts, and differs in at least one', () => {
    let cases = 0; let diff = 0;
    for (let i = 0; i < 16; i += 1) { cases += 1; const acts = (i & 1) && ((i >> 3) & 1); if (outputs(i) !== outputs(i, true)) { diff += 1; if (!acts) return { ok: false, cases, fault: `${i}` }; } }
    return { ok: diff >= 1, cases };
  }, { cases: 16, domain: 'every pattern of four inputs' }),
  'minds.veins': P('over 30 pairs of worm trees every branch matches at every depth; over 30 pairs of leaf trees the two planned depths match fully and the deeper ones match in under a quarter', () => {
    const one = (v) => Math.abs(v - 1) < 1e-9; const ok = MATCH.worm.every(one) && one(MATCH.leaf[0]) && one(MATCH.leaf[1]) && MATCH.leaf.slice(2).every((v) => v < 0.25);
    return { ok, cases: 60, ...(ok ? {} : { fault: `${MATCH.leaf}` }) };
  }),
  'minds.eyes': P('of the 42 pairs of patterns that show the same bars to different eyes, early merging confuses all 42 and late merging none', () => {
    const ok = CONF.early.pairs === 42 && CONF.early.same === 42 && CONF.late.same === 0;
    return { ok, cases: CONF.early.pairs };
  }),
});
export const ANCHORS = Object.freeze({ domain: 'Brain stuff', anchors: Object.freeze([
  Object.freeze({ noun: 'wall', shares: 'a few stones carry the load while mortar holds them' }),
  Object.freeze({ noun: 'vein', shares: 'branches that keep a plan near the trunk and wander at the tips' }),
]) });
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a neuron adding its inputs', 'pulse', 'brass', 'gauge', 'inputs summed, inhibition subtracted, one pulse out when the sum reaches a threshold, split at every fork', 'a beat carried far from its source, felt at many wrists', 'minds.bucket',
    'a real cell is electrochemical with up to 200,000 inputs; one bucket is not where thought lives'),
  C('glia, set aside', 'wall', 'stone', 'glia', 'many cells that hold, a few that carry; and what changes if some holders also carry', 'mortar that holds the stones carrying the load', 'minds.glia',
    'the tuning glial cell is our assumption, added to show what would change; the chapter only sets glia aside'),
  C('brains that match only coarsely', 'vein', 'leaf', 'leaves', 'two individuals match at coarse levels and differ below', 'veins that follow the species plan near the stem and wander at the edges', 'minds.veins',
    'leaf veins are not shaped by what the leaf lived through; cortex is'),
  C('two eyes merging early or late', 'nerve', 'thread', 'eyes', 'signals merged early lose which eye saw; merged late, they keep it', 'fibres that pass a signal on, joined sooner or later', 'minds.eyes',
    'keeping a label longer is offered as a hint about intelligence, not a proof'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Neuron; Glia; Binocular vision, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Glia',
  note: 'A deep dive of episode 10. Captions are original; every pattern, time and match is a computed toy model (js/core/geb/neuron-cinema.js). Today\'s cell counts are from Wikipedia.',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'gauge') {
      const bits = arg === 'spill' ? PATTERNS.fire : PATTERNS[arg];
      for (let k = 0; k < 8; k += 1) { const g = GUTTER(k); const exc = GAUGE.EXC.includes(k); p.seg(140, g[0], g[1], exc ? 'brass' : 'iron', { body: 2, thick: 0.06 }); if ((bits >> k) & 1 && arg !== 'spill') p.seg(110, g[0], g[1], 'water', { thick: 0.12, k: exc ? 1.1 : 0.6, tone: exc ? 'water' : 'ink' }); }
      p.ball(300, BUCKET, 0.62, 'brass', { body: 1 });
      for (let k = 0; k < 3; k += 1) { p.path(160, PIPE(k), 'brass', { body: 3, thick: 0.04 }); if (arg === 'spill') p.cloud(120, [CUP(k)[0], CUP(k)[1] + 0.05, 0], [0.5, 0.12, 0.4], 'water'); }
    }
    if (name === 'wall') {
      p.rect(2600, [-0.3, 0.5, -0.3], [8.0, 4.4], 'chalk', { body: 3, k: 0.35 });
      [...CELLS.in, CELLS.c1, CELLS.c2, CELLS.out].forEach((c) => p.ball(60, c, 0.22, 'brass', { body: 1 }));
      WIRES.forEach(([a, b]) => p.seg(120, a, b, 'brass', { body: 2, thick: 0.03 }));
      if (arg === 'glia') { p.ball(200, CELLS.glia, 0.32, 'gold', { solidBall: true, k: 1.2 }); p.seg(120, CELLS.glia, CELLS.c2, 'gold', { thick: 0.04 }); }
    }
    if (name === 'veins') {
      const [a, b] = TREES[arg];
      segsOf(a).forEach((s) => p.seg(40, s[0], s[1], 'leaf', { body: 1, thick: 0.03 }));
      segsOf(b).forEach((s) => p.seg(40, s[0].map((v, i) => v + (i === 2 ? 0.08 : 0)), s[1].map((v, i) => v + (i === 2 ? 0.08 : 0)), 'root', { body: 2, thick: 0.03 }));
      p.rect(1200, [0, 0.6, -0.3], [8.4, 4.8], 'glass', { body: 3, k: 0.22 });
    }
    if (name === 'eyes') {
      EYE.forEach((e) => p.ball(260, e, 0.5, 'glass', { body: 1 }));
      eyePaths(arg).forEach((path) => p.path(700, path, 'thread', { body: 2, thick: 0.04 }));
      p.ball(200, [3.9, 0.4, 0], 0.35, 'gold', { body: 3 });
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'gauge') {
      const bits = local < 10.8 ? PATTERNS.quiet : PATTERNS.fire;
      L(out, 'sum', `in ${GAUGE.EXC.filter((k) => (bits >> k) & 1).length} · out ${GAUGE.INH.filter((k) => (bits >> k) & 1).length} · sum ${sumOf(bits)} · threshold ${GAUGE.THRESHOLD}: ${fires(bits) ? 'tips' : 'holds'}`, [0, 3.3, 0.3], { tone: fires(bits) ? 'gold' : 'light', alpha: fade(local, 5.8, 6.6, 20.6, 21.2) });
      L(out, 'all', `${FIRING} of 256 patterns tip it`, [0, -0.2, 0.6], { tone: 'gold', size: 'xs', alpha: fade(local, 12.4, 13.2, 20.6, 21.2) });
      for (let k = 0; k < 3; k += 1) L(out, `arr${k}`, `${ARR[k]} ms`, [CUP(k)[0], CUP(k)[1] + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(23.0 + k * 0.6, 23.8 + k * 0.6) });
      L(out, 'rate', `rest 1 ms: ${maxRate(1)} pulses a second at most`, [0, 3.3, 0.3], { tone: 'light', alpha: end(27.0, 27.8) });
      L(out, 'toy', 'a model', [BUCKET[0] + 1.0, BUCKET[1] - 0.5, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 1.0, 1.8, 5.2, 5.8) });
    }
    if (sid === 'glia') {
      L(out, 'book', `the book: ${COUNTS.neurons}`, [0, 3.1, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 1.0, 1.8, 10.2, 10.8) });
      L(out, 'now', `today: ${COUNTS.today}`, [0, 3.1, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 11.0, 11.8, 15.4, 16.0) });
      L(out, 'diff', `a model with a second cell type: ${GLIA_CHANGES} of 16 outputs change`, [0, 3.1, 0.3], { tone: 'gold', size: 'xs', alpha: end(16.4, 17.2) });
    }
    if (sid === 'leaves') {
      const m = local < 11 ? MATCH.worm : MATCH.leaf;
      m.forEach((v, d) => L(out, `d${d}`, `depth ${d + 1}: ${Math.round(100 * v)}%`, [3.6, 2.4 - d * 0.55, 0.3], { tone: v > 0.9 ? 'gold' : 'ember', size: 'xs', alpha: (local < 11 ? fade(local, 5.8 + d * 0.4, 6.6 + d * 0.4, 10.4, 11.0) : end(13.4 + d * 0.4, 14.2 + d * 0.4)) }));
      L(out, 'who', local < 11 ? 'two worms, 30 pairs' : 'two leaves, 30 pairs', [3.6, 3.0, 0.3], { tone: 'light', size: 'xs', alpha: local < 11 ? fade(local, 3.6, 4.4, 10.4, 11.0) : end(12.6, 13.4) });
    }
    if (sid === 'eyes') {
      L(out, 'early', `merged early: ${CONF.early.same} of ${CONF.early.pairs} pairs confused`, [0, 2.6, 0.3], { tone: 'ember', alpha: fade(local, 5.8, 6.6, 10.4, 11.0) });
      L(out, 'late', `merged late: ${CONF.late.same} of ${CONF.late.pairs} confused`, [0, 2.6, 0.3], { tone: 'gold', alpha: end(13.4, 14.2) });
      L(out, 'lab', 'which eye?', [3.9, 1.05, 0.3], { tone: 'light', size: 'xs', alpha: end(4.0, 4.8) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'gauge') {
      const firing = local >= 10.8; const tip = firing ? sway(-0.75, local - 12.4) : 0;
      out.push({ id: 'bucket', kind: 'bowl', material: 'brass', channel: 1, solid: all(), pos: [BUCKET[0], BUCKET[1] + 0.45, 0], radius: 0.65, depth: 0.7, rot: [0, 0, local >= 12.4 ? tip : 0] });
      // the bucket tips about its rim's front-to-back line; one thin post behind holds that line
      out.push(rodDown('bucket-post', [BUCKET[0], BUCKET[1] + 0.5, -0.69], { channel: 1, solid: all() }));
      for (let k = 0; k < 8; k += 1) { const g = GUTTER(k); out.push({ id: `g${k}`, kind: 'bar', material: GAUGE.EXC.includes(k) ? 'brass' : 'iron', channel: 2, solid: all(), a: g[0], b: g[1], thick: 0.05 }, rodDown(`g${k}-post`, [g[0][0], g[0][1], -0.07], { channel: 2, solid: all() })); }
      if (local >= 21.2) out.push({ id: 'pipes', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 3, solid: solidity(local, 23.0, scene.dur + 0.05), paths: [0, 1, 2].map(PIPE), thick: 0.05 });
      if (local >= 21.2) for (let k = 0; k < 3; k += 1) out.push({ id: `cup${k}`, kind: 'bowl', material: 'brass', channel: 3, solid: solidity(local, 23.0, scene.dur + 0.05), pos: [CUP(k)[0], CUP(k)[1] + 0.25, 0], radius: 0.32, depth: 0.25 }, rodDown(`cup${k}-leg`, [CUP(k)[0], CUP(k)[1] - 0.01, 0], { channel: 3, solid: solidity(local, 23.0, scene.dur + 0.05) }));
    }
    if (sid === 'glia') {
      const wall = { id: 'wall', kind: 'slab', material: 'stone', channel: 3, solid: all() * 0.9, pos: [-0.3, 0.5, -0.45], size: [8.0, 4.4, 0.2] };
      out.push(wall, ...legsUnder('wall', wall, { spread: 0.4 }));
      const cells = [...CELLS.in, CELLS.c1, CELLS.c2, CELLS.out];
      out.push({ id: 'cells', kind: 'spheres', material: 'brass', channel: 1, solid: all(), points: cells, radius: 0.22 });
      // each cell is pinned to the wall by a thin peg behind it
      cells.forEach((c, k) => out.push(peg(`glia-cell${k}-peg`, [c[0], c[1], c[2] - 0.2], [c[0], c[1], -0.35], { channel: 1, solid: all() })));
      out.push({ id: 'wires', kind: 'tubes', material: 'brass', channel: 2, solid: all(), paths: WIRES, thick: 0.03, straight: true });
    }
    if (sid === 'leaves') {
      const worm = local < 11; const s = worm ? solidity(local, 3.8, 11.05) : solidity(local, 13.6, scene.dur + 0.05); const [a, b] = TREES[worm ? 'worm' : 'leaf'];
      out.push({ id: `ta${worm}`, kind: 'tubes', material: 'leaf', channel: 1, solid: s, paths: segsOf(a), thick: 0.035, straight: true });
      out.push({ id: `tb${worm}`, kind: 'tubes', material: 'root', channel: 2, solid: s, paths: segsOf(b).map((q) => q.map((v) => [v[0], v[1], v[2] + 0.08])), thick: 0.028, straight: true });
      out.push({ id: 'plate', kind: 'slab', material: 'glass', channel: 3, solid: all() * 0.5, pos: [0, 0.6, -0.4], size: [8.4, 4.8, 0.06] });
      // both vein trees are pinned to the glass plate at their roots
      const ra = TREE_AT(a.segs[0].a); const rb = TREE_AT(b.segs[0].a);
      out.push(peg(`ta${worm}-pin`, [ra[0], ra[1], 0], [ra[0], ra[1], -0.37], { channel: 1, solid: s }), peg(`tb${worm}-pin`, [rb[0], rb[1], 0.08], [rb[0], rb[1], -0.37], { channel: 2, solid: s }));
      const lensY = 2.2 - Math.min(1, Math.max(0, ((local % 11) - 5.6) / 5)) * 2.8;
      out.push({ id: 'lens', kind: 'lens', material: 'glass', channel: 3, solid: all(5.0) * 0.9, pos: [0.6, lensY, 0.6], radius: 0.6, thick: 0.18 });
    }
    if (sid === 'eyes') {
      const late = local >= 11; const s = late ? solidity(local, 13.4, scene.dur + 0.05) : solidity(local, 3.8, 11.05);
      out.push({ id: 'eyeballs', kind: 'spheres', material: 'glass', channel: 1, solid: all(), points: EYE, radius: 0.5 }, rodDown('eyeballs-post', [EYE[1][0], EYE[1][1] - 0.49, 0], { channel: 1, solid: all() }));
      out.push({ id: `nerves${late}`, kind: 'tubes', smooth: SMOOTH_NERVE, material: 'thread', channel: 2, solid: s, paths: eyePaths(late ? 'late' : 'early'), thick: 0.045 });
      out.push({ id: 'cortex', kind: 'spheres', material: 'gold', channel: 3, solid: all(), points: [[3.9, 0.4, 0]], radius: 0.35 }, rodDown('cortex-post', [3.9, 0.06, 0], { channel: 3, solid: all() }));
      out.push({ id: 'knot', kind: 'spheres', material: 'brass', channel: 2, solid: s, points: [[MERGE_X[late ? 'late' : 'early'], 0.4, 0]], radius: 0.14 });
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
export { eyes };
