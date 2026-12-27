/**
 * Episode 13, deep dive 11: "Patch it, and it opens again" (plan s5.dv1, docs/rebuild/geb-study/coverage/s5.json; Chapter XV,
 * sections 1 to 5, in our words). It branches from the patching scene. A stone dam with five fitted stones leaks; a boulder
 * marked G rolls into the hole and the seep stops, until a new trickle opens in a seam above (G′). An iron stencil cut with
 * the uncle is widened to (TNT+G)-PROOF-PAIR, inked with the numeral of its own number and lifted: G′; beside it an abacus
 * sets MU and MUU as 30300 and a wax record turns. Last, a wooden tree hangs from a ledge marked TNT and forks downward,
 * 1, 2, 4, 8, 16; its leftmost limb is lit. The book's tree needs a correction (study note, Rosser 1936): with Gödel's own
 * sentences a branch through ~G collapses; with Rosser's every node is consistent if TNT is. Both are shown.
 */
import { span } from '../../core/cinema/timeline.js';
import { ladderName, systemName, codeOf, tokens, ownNumeralLength, UNCLE, tableOf, outside, proofNum, isMiuPair, isMiuMuPair, muDerivations, treeLevel, miuNum } from '../../core/geb/incompleteness-cinema.js';
import { TNT_AXIOMS } from '../../core/geb/proofpair-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { stood, holdUp, under, rod, lowRod, phonedPlay } from './ep13-stand-j.js';

const V = (at, pos, look, s = 7.2) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);
const ease = (u) => u * u * (3 - 2 * u);

// ---- computed ---------------------------------------------------------------------------------------------------------
export const NEW_UNCLE = "~∃a:∃a':<(TNT+G)-PROOF-PAIR{a,a'}∧AQ{a'',a'}>";
const U_DIGITS = codeOf(UNCLE).length; const U2_DIGITS = codeOf(NEW_UNCLE).length;
const AXIOM_SIZES = TNT_AXIOMS.map((a) => [...a].length);
const BASE = tableOf(5, 12, 7); const EXTRA = tableOf(5, 12, 11);
/** The 32 toy extensions: the base list with any subset of five extra rows added. */
export const EXTENSIONS = Array.from({ length: 32 }, (_, mask) => [...BASE, ...EXTRA.filter((_, i) => (mask >> i) & 1)]);
const M1 = proofNum(['MU', 'MUU']); const M2 = proofNum(['MU', 'MUU', 'M']);
const DERIVS = muDerivations(21).slice(1);
const SELF = Object.freeze(['a=0', '~a=0', 'a=S0', "a=a'", '~a=SS0', 'a=(S0+S0)', 'a=(S0·SS0)', '~a=(a+0)', "∃a':a=Sa'", "~∃a':a=(a'+a')", 'a=SSS0', '~a=SSSS0', "∀a':~a=Sa'", 'a=(0+0)', '~a=(S0·0)', "∃a':a=(a'·SS0)", 'a=(SS0+SS0)', '~a=SSSSS0', "a=(a'+0)", '~a=(0·0)']);

// ---- the dam -----------------------------------------------------------------------------------------------------------
const HOLE = [0.8, -0.95, 0.32]; const SEAM = [-1.3, -0.5, 0.32]; const ROLL = [8.0, 11.0];
const boulderAt = (local) => { const u = up(local, ...ROLL); const v = ease(Math.min(1, u / 0.7)); const w = ease(Math.max(0, (u - 0.55) / 0.45)); return [3.4 + (HOLE[0] - 3.4) * v, -1.55 + (HOLE[1] - -1.55) * w, 1.5 + (HOLE[2] + 0.05 - 1.5) * v]; };
const fall = (src, spread) => (j, count) => { const u = (j * 0.618034) % 1; const v = (j * 0.754878) % 1; const t = u; return [src[0] + (v - 0.5) * spread + 0.1 * Math.sin(j), src[1] - t * (src[1] + 1.95), src[2] + 0.05 + 0.9 * t * t]; };

// ---- the tree -----------------------------------------------------------------------------------------------------------
const DEPTH = 5; const nodeAt = (d, i) => [((i + 0.5) / 2 ** d) * 6.2 - 3.1, 1.95 - d * 0.78, 0];
const segs = (pale) => { const out = []; for (let d = 0; d < DEPTH; d += 1) for (let i = 0; i < 2 ** d; i += 1) { const c = 2 * i + (pale ? 0 : 1); out.push([nodeAt(d, i), nodeAt(d + 1, c)]); } return out; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  dam: [[0,[0.63,0.06,-0.02],7.75], [11.6,[0.23,0.13,-0.03],7], [16.8,[-0.24,0.13,-0.01],6.85], [22,[-0.39,0.14,0.03],7.5], [36.8,[-0.01,0.16,-0.01],7.37]],
  stencil: [[0,[0.01,1.8,-0.05],6.6], [6.4,[0,0.01,0.01],6.17], [18.3,[-0.26,-0.12,-0.07],6.44], [32.4,[0.04,-0.12,0.03],6.74]],
  tree: [[0,[-0.1,0.96,-0.05],7.39], [6.4,[0.25,0.28,-0.05],7.4], [11.6,[0.1,0.27,-0.07],7.2], [16.8,[0.15,0.28,-0.03],7.2], [22,[0.88,0.28,-0.03],6.64], [27.2,[0.2,0.28,-0.04],7.2], [32.4,[0.02,0.28,-0.04],7.34]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d11',
  title: 'Patch it, and it opens again',
  scenes: [
    {
      id: 'dam', dur: 40, title: 'The dam',
      beats: [
        { at: 0.4, say: 'G is a hole: TNT proves neither G nor its negation.' },
        { at: 5.6, say: 'Plug it: add G as a sixth axiom beside the five.' },
        { at: 10.8, say: 'Five axioms of a line each; G written out is astronomically long.' },
        { at: 16.0, say: 'Now G is a theorem, a one-line proof. That hole is filled.' },
        { at: 21.2, say: 'But TNT+G has proof-pairs of its own, an uncle, and G′.' },
        { at: 26.4, say: 'A new seam opens above: G′ is undecidable in TNT+G.' },
        { at: 31.6, say: 'Each patch shuts out one family of supernatural models, never all.' },
        { at: 36.0, say: 'And TNT+G is consistent if TNT is: the patch holds.' },
      ],
      camera: [V(3, [1.4, -0.9, 7.6], [0.6, -0.8, 0], 6.4), V(14, [0.4, 0.0, 9.4], [0.2, -0.3, 0], 7.0), V(26, [-0.6, 1.2, 8.6], [-0.6, 0.4, 0], 6.6), V(40, [0, 1.6, 10.0], [0, 0.0, 0], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 11.0, dur: 1.2, lift: 0.3 }, { at: 26.2, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'stencil', dur: 38, title: 'The stencil',
      beats: [
        { at: 0.4, say: 'The uncle is a stencil: it denies TNT proof-pairs.' },
        { at: 5.6, say: 'Widen one word to (TNT+G)-PROOF-PAIR; the test stays bounded.' },
        { at: 10.8, say: 'Ink it with the numeral of its own number u′, and lift: G′.' },
        { at: 16.0, say: 'In miniature: add MU to MIU. Now MU, MUU is a derivation.' },
        { at: 21.2, say: 'm = 30300 pairs with n = 300 in MIU+MU, not in MIU.' },
        { at: 26.4, say: 'The repetition is routine: one parameter changed, the tune a key higher.' },
        { at: 31.6, say: 'Each new record player needs its own record. A system only stays silent.' },
      ],
      camera: [V(3, [0, 1.4, 8.8], [0, 0.9, 0], 6.6), V(14, [0, 0.8, 9.4], [0, 0.5, 0], 7.0), V(20, [-0.8, -0.2, 8.2], [-0.9, -0.8, 0], 6.4), V(38, [0, 0.6, 9.8], [0, 0.2, 0], 7.2)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 15.8, dur: 1.6, lift: 0.5 }],
    },
    {
      id: 'tree', dur: 38, title: 'Multifurcation',
      beats: [
        { at: 0.4, say: 'Every extension has its own sentence: add it, or add its negation.' },
        { at: 5.6, say: 'So the tree forks downward: 1, 2, 4, 8, 16 systems.' },
        { at: 10.8, say: 'The leftmost limb adds G, G′, G″: true each time, never complete.' },
        { at: 16.0, say: 'Is every node consistent? With Gödel\'s own sentences, no.' },
        { at: 21.2, say: 'TNT+~G refutes its own G′: below a negation the fork collapses.' },
        { at: 26.4, say: 'Rosser\'s sentences mend it: then every node is consistent if TNT is.' },
        { at: 31.6, say: 'And no first-order axioms shut out every supernatural model.' },
      ],
      camera: [V(3, [0, 0.8, 10.2], [0, 0.0, 0], 7.4), V(13, [-1.4, 0.2, 8.4], [-1.6, -0.6, 0], 6.4), V(22, [1.0, 0.4, 8.8], [0.8, 0.2, 0], 6.6), V(38, [0, 0.8, 10.4], [0, -0.1, 0], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.6, dur: 1.2, lift: 0.3 }],
    },
  ],
}, PHONE));

const RAW_SETS = {
  dam: {
    layout: (local) => {
      const b = boulderAt(local);
      const out = [
        { id: 'wall', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.4, 0], size: [6.2, 3.2, 0.6], g: 700 },
        { id: 'crest', kind: 'slab', material: 'stone', channel: 1, tint: '#a89c88', pos: [0, 1.31, 0.05], size: [6.5, 0.22, 0.8], g: 200 },
        { id: 'lake', kind: 'water', material: 'water', channel: 1, pos: [0, 1.0, -1.8], radius: 2.6, g: 300 },
        { id: 'pool', kind: 'water', material: 'water', channel: 1, pos: [0.4, -1.95, 1.4], radius: 1.4, g: 200 },
        { id: 'boulder', kind: 'spheres', material: 'stone', channel: 2, tint: '#c9bda8', points: [b], radius: 0.4, g: 160 },
        { id: 'bG', kind: 'text', text: 'G', font: 'serif', height: 0.42, material: 'gold', channel: 3, pos: [b[0], b[1] - 0.02, b[2] + 0.45], g: 200 },
        { id: 'seam', kind: 'bar', material: 'iron', channel: 3, a: [SEAM[0] - 0.5, SEAM[1] + 0.1, 0.316], b: [SEAM[0] + 0.5, SEAM[1] - 0.12, 0.316], thick: 0.03, from: 2, g: 60 },
        { id: 'g2', kind: 'text', text: 'G′', font: 'serif', height: 0.36, material: 'gold', channel: 3, pos: [SEAM[0], SEAM[1] + 0.35, 0.4], from: 2, g: 260 },
        { id: 'leak', kind: 'cloud', material: 'water', body: false, to: 1, g: 520, k: 1.1, points: fall(HOLE, 0.22) },
        { id: 'leak2', kind: 'cloud', material: 'water', body: false, from: 2, g: 520, k: 1.1, points: fall(SEAM, 0.5) },
      ];
      AXIOM_SIZES.forEach((_, k) => {
        out.push({ id: `ax${k}`, kind: 'slab', material: 'stone', channel: 2, tint: '#8d8070', pos: [-2.4 + k * 1.2, 0.35, 0.36], size: [0.62, 0.42, 0.1], g: 60 });
        out.push({ id: `axt${k}`, kind: 'text', text: `A${k + 1}`, font: 'serif', height: 0.26, material: 'gold', channel: 3, pos: [-2.4 + k * 1.2, 0.33, 0.47], g: 160 });
      });
      return out;
    },
    labels: (local, end) => [
      { id: 'hole', text: 'G: neither proved nor refuted', at: [HOLE[0], -0.35, 0.6], tone: 'ember', size: 'xs', alpha: up(local, 1.2, 1.8) * (1 - up(local, 8.0, 8.6)) },
      { id: 'sizes', text: `axiom lengths: ${AXIOM_SIZES.join(', ')} symbols`, at: [0, 0.95, 0.5], tone: 'light', size: 'xs', alpha: up(local, 11.0, 11.6) * (1 - up(local, 21.0, 21.6)) },
      { id: 'glen', text: `G: over 10^${U_DIGITS - 1} symbols`, at: [HOLE[0] + 0.2, -0.3, 0.7], tone: 'gold', size: 'xs', alpha: up(local, 12.0, 12.6) * (1 - up(local, 15.6, 16.0)) },
      { id: 'count', text: `TNT: ${AXIOM_SIZES.length} axioms · TNT+G: ${AXIOM_SIZES.length + 1}`, at: [0, 1.75, 0.3], tone: 'light', size: 'xs', alpha: up(local, 6.0, 6.6) * (1 - up(local, 26.0, 26.6)) },
      { id: 'thm', text: 'proof of G in TNT+G: 1 line', at: [HOLE[0], -0.3, 0.7], tone: 'gold', size: 'xs', alpha: up(local, 16.4, 17.0) * (1 - up(local, 21.0, 21.6)) },
      { id: 'g2l', text: `G′ denies proof in ${systemName(1)}`, at: [SEAM[0], 1.75, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 27.4, 28.0) * end(0) },
      { id: 'ext', text: `32 toy extensions: a diagonal row outside each`, at: [0, -2.35, 1.0], tone: 'light', size: 'xs', alpha: up(local, 31.8, 32.4) * (1 - up(local, 35.6, 36.2)) },
      { id: 'cons', text: 'TNT+G ⊢ ⊥ would give TNT ⊢ ~G', at: [0, -2.35, 1.0], tone: 'dim', size: 'xs', alpha: up(local, 36.2, 36.8) * end(0) },
    ],
  },
  stencil: {
    layout: (local) => {
      const widened = local >= 7.0; const ink = up(local, 10.8, 13.0); const lift = ease(up(local, 13.2, 15.0));
      const out = [
        { id: 'slate', kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.0, -0.25], size: [5.8, 1.9, 0.14], g: 400 },
        { id: 'plate', kind: 'slab', material: 'iron', channel: 1, pos: [0, 1.45, -0.1], size: [5.4, 0.62, 0.08], g: 300 },
        { id: 'cut', kind: 'text', text: widened ? "~∃a:∃a′:<(TNT+G)-PROOF-PAIR{a,a′}∧AQ{a″,a′}>" : "~∃a:∃a′:<PROOF-PAIR{a,a′}∧AQ{a″,a′}>", font: 'mono', height: 0.19, material: 'gold', channel: 3, pos: [0, 1.4, 0.02], g: 600 },
        { id: 'roller', kind: 'bar', material: 'iron', channel: 2, a: [-2.7 + 5.4 * ink, 1.0, 0.06], b: [-2.7 + 5.4 * ink, 1.85, 0.06], thick: 0.09, alpha: ink > 0 && ink < 1 ? 1 : 0, g: 80 },
        { id: 'sheet', kind: 'slab', material: 'stone', channel: 2, tint: '#cfc4b0', pos: [0, 0.55 + 0.1 * lift, 0.1 + 0.25 * lift], rot: [-(Math.PI / 2) * (1 - lift) * 0.85, 0, 0], size: [1.6, 0.7, 0.05], alpha: up(local, 12.8, 13.4), g: 120 },
        { id: 'g2', kind: 'text', text: 'G′', font: 'serif', height: 0.4, material: 'gold', channel: 3, pos: [0, 0.55 + 0.1 * lift, 0.18 + 0.25 * lift], alpha: lift, g: 200 },
      ];
      // the abacus: m = 30300, one rod per digit, beads for its value
      const digits = [...M1].map(Number);
      digits.forEach((d, k) => {
        const x = -2.3 + k * 0.42;
        out.push({ id: `rod${k}`, kind: 'bar', material: 'brass', channel: 2, a: [x, -1.9, 0.2], b: [x, -0.5, 0.2], thick: 0.025, from: 1, g: 30 });
        if (d) out.push({ id: `beads${k}`, kind: 'spheres', material: 'gold', channel: 2, points: Array.from({ length: d }, (_, j) => [x, -1.75 + j * 0.2, 0.2]), radius: 0.09, from: 1, g: 40 });
      });
      out.push({ id: 'frame', kind: 'bar', material: 'brass', channel: 2, a: [-2.55, -1.95, 0.2], b: [-0.45, -1.95, 0.2], thick: 0.04, from: 1, g: 40 });
      out.push({ id: 'frame2', kind: 'bar', material: 'brass', channel: 2, a: [-2.55, -0.45, 0.2], b: [-0.45, -0.45, 0.2], thick: 0.04, from: 1, g: 40 });
      out.push({ id: 'record', kind: 'disc', material: 'wax', channel: 2, pos: [1.9, -1.4, 0.5], radius: 0.75, thick: 0.05, rot: [-Math.PI / 2 + 0.35, 0, 0], from: 1, g: 200 });
      out.push({ id: 'arm', kind: 'bar', material: 'brass', channel: 2, a: [2.9, -1.1, 0.0], b: [2.15, -1.25, 0.6], thick: 0.03, from: 1, g: 40 });
      out.push({ id: 'spin', kind: 'cloud', material: 'starlight', body: false, from: 1, g: 200, k: 0.9, points: (j) => { const a = j * 2.399; const r = 0.2 + 0.5 * ((j * 0.618) % 1); return [1.9 + r * Math.cos(a), -1.33 + 0.33 * r * Math.sin(a), 0.5 + 0.9 * r * Math.sin(a)]; } });
      return out;
    },
    labels: (local, end) => [
      { id: 'u2', text: `u′ has ${U2_DIGITS} digits; G′ holds u′ copies of S`, at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: up(local, 11.2, 11.8) * (1 - up(local, 15.6, 16.2)) },
      { id: 'bounded', text: 'one more check: is this line G?', at: [0, 2.3, 0], tone: 'gold', size: 'xs', alpha: up(local, 6.2, 6.8) * (1 - up(local, 10.6, 11.0)) },
      { id: 'm', text: `MU · MUU → m = ${M1}, n = ${miuNum('MUU')}`, at: [-1.2, -0.15, 0.3], tone: 'gold', size: 'xs', alpha: up(local, 17.0, 17.6) * end(0) },
      { id: 'acc', text: `MIU+MU: ${isMiuMuPair(M1, miuNum('MUU')) ? 'accepted' : 'rejected'} · MIU: ${isMiuPair(M1, miuNum('MUU')) ? 'accepted' : 'rejected'}`, at: [-0.6, -2.3, 0.4], tone: 'light', size: 'xs', alpha: up(local, 21.6, 22.2) * (1 - up(local, 26.2, 26.8)) },
      { id: 'more', text: `and MU, MUU, M: m = ${M2}, n = 3`, at: [-0.6, -2.3, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 26.6, 27.2) * end(0) },
      { id: 'rec', text: 'new player, new record', at: [1.9, -0.55, 0.4], tone: 'dim', size: 'xs', alpha: up(local, 31.8, 32.4) * end(0) },
    ],
  },
  tree: {
    layout: (local) => {
      const pale = segs(true); const dark = segs(false);
      const out = [
        { id: 'ledge', kind: 'slab', material: 'stone', channel: 1, pos: [nodeAt(0, 0)[0], 2.3, 0], size: [2.0, 0.5, 0.8], g: 260 },
        { id: 'tnt', kind: 'text', text: 'TNT', font: 'serif', height: 0.32, material: 'gold', channel: 3, pos: [nodeAt(0, 0)[0], 2.26, 0.5], g: 260 },
        { id: 'trunk', kind: 'bar', material: 'root', channel: 2, a: [0, 2.05, 0], b: nodeAt(0, 0), thick: 0.07, g: 40 },
        { id: 'pale', kind: 'tubes', material: 'root', channel: 2, tint: '#cdb48a', straight: true, paths: pale, thick: 0.045, g: 700 },
        { id: 'dark', kind: 'tubes', material: 'root', channel: 2, tint: '#4a3320', straight: true, paths: dark, thick: 0.045, g: 700 },
        { id: 'lit', kind: 'cloud', material: 'light', body: false, from: 1, g: 420, k: 1.4, points: (j, count) => { const u = j / count; const d = u * DEPTH; const k = Math.floor(d); const f = d - k; const a = nodeAt(k, 0); const b = nodeAt(k + 1, 0); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.06 * Math.sin(j)]; } },
        { id: 'buds', kind: 'cloud', material: 'leaf', body: false, g: 300, k: 0.5, points: (j) => { const i = j % 32; const p = nodeAt(DEPTH, i); return [p[0] + 0.06 * Math.sin(j * 1.3), p[1] - 0.15 - 0.35 * ((j * 0.618) % 1), 0.05 * Math.cos(j)]; } },
      ];
      return out;
    },
    labels: (local, end) => {
      const out = [];
      for (let d = 0; d <= DEPTH; d += 1) out.push({ id: `n${d}`, text: String(treeLevel(d).length), at: [3.35, nodeAt(d, 0)[1], 0], tone: 'gold', size: 'xs', alpha: up(local, 5.8 + d * 0.4, 6.4 + d * 0.4) * end(0) });
      for (let d = 1; d <= 3; d += 1) out.push({ id: `l${d}`, text: treeLevel(d)[0].at(-1), at: [nodeAt(d, 0)[0] - 0.05, nodeAt(d, 0)[1] + 0.25, 0.2], tone: 'gold', size: 'xs', alpha: up(local, 11.0 + d * 0.5, 11.6 + d * 0.5) * end(0) });
      const r = nodeAt(1, 1); const bad = up(local, 21.4, 22.0) * (1 - up(local, 26.4, 27.0)); const good = up(local, 26.8, 27.4);
      out.push({ id: 'neg', text: '~G', at: [r[0], r[1] + 0.25, 0.2], tone: 'light', size: 'xs', alpha: up(local, 16.2, 16.8) * end(0) });
      out.push({ id: 'bad', text: '+G′ here: inconsistent', at: [nodeAt(2, 2)[0] + 0.3, nodeAt(2, 2)[1] - 0.35, 0.3], tone: 'ember', size: 'xs', alpha: bad });
      out.push({ id: 'good', text: 'Rosser: consistent if TNT is', at: [nodeAt(2, 2)[0] + 0.3, nodeAt(2, 2)[1] - 0.35, 0.3], tone: 'gold', size: 'xs', alpha: good * (1 - up(local, 31.4, 32.0)) });
      out.push({ id: 'nsm', text: 'every node still has supernatural models', at: [0, -2.35, 0.3], tone: 'dim', size: 'xs', alpha: up(local, 31.8, 32.4) * end(0) });
      return out;
    },
  },
};

/** The slate on two back legs, the lifted print on a stick, the record on its spindle, the arm on its post (ep13-stand-j.js). */
const SETS = {
  ...RAW_SETS,
  stencil: stood(RAW_SETS.stencil, (ps) => holdUp(ps, {
    slate: (p) => under('stencil-slate', p, { back: true }),
    sheet: (p) => [lowRod('stencil-sheet-stick', p)],
    record: (p) => [rod('stencil-record-spindle', [p.pos[0], p.pos[1] - 0.03, p.pos[2]], p)],
    arm: (p) => [rod('stencil-arm-post', [p.a[0], p.a[1] - 0.03, p.a[2]], p)],
  })),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Rosser\'s trick; Non-standard model of arithmetic; Presburger arithmetic, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Rosser%27s_trick',
  note: 'A deep dive of episode 13. Told in our own words. The dam, the stencil and the tree are our pictures. The axiom lengths, the length of G in our code, the MIU+MU proof-pairs, the toy extensions and the tree counts are computed. The correction to the tree (Rosser, 1936) comes from the study notes and the open source.',
});

export const PROOFS = Object.freeze({
  'patch.dam': P('in every one of the 32 toy extensions (five rows of proofs plus any subset of five more) the flipped diagonal is a row the list does not contain', () => {
    let cases = 0;
    for (const rows of EXTENSIONS) { cases += 1; if (!outside(rows)) return fail(cases, `extension ${cases}`); }
    return { ok: true, cases };
  }, { cases: 32, domain: 'the base list with each of the 32 subsets of five extra rows' }),
  'patch.pairs': P('MU, MUU (m = 30300, n = 300) and MU, MUU, M (m = 303003, n = 3) are MIU+MU proof-pairs and not MIU proof-pairs, and so are 20 further derivations from MU', () => {
    let cases = 0;
    for (const [m, n] of [[M1, '300'], [M2, '3'], ...DERIVS.map((d) => [proofNum(d), miuNum(d.at(-1))])]) { cases += 1; if (!isMiuMuPair(m, n) || isMiuPair(m, n)) return fail(cases, m); }
    if (M1 !== '30300' || M2 !== '303003') return fail(cases, 'numbers');
    return { ok: true, cases };
  }),
  'patch.tree': P('at each depth n up to 10 the tree has exactly 2^n distinct nodes, and the leftmost one is TNT+G+G′+… (the ladder)', () => {
    let cases = 0;
    for (let n = 0; n <= 10; n += 1) {
      const level = treeLevel(n); const keys = new Set(level.map((x) => x.join(',')));
      for (const node of level) { cases += 1; if (node.length !== n) return fail(cases, `depth ${n}`); }
      if (level.length !== 2 ** n || keys.size !== level.length) return fail(cases, `level ${n}`);
      if (level[0].join('+') !== Array.from({ length: n }, (_, i) => ladderName(i)).join('+')) return fail(cases, `left path ${n}`);
    }
    return { ok: true, cases };
  }, { cases: 2047, domain: 'every node of depth 0 to 10 (1 + 2 + … + 1024)' }),
  'patch.numeral': P('for 20 short formulas with one free variable, the numeral of the formula\'s own number has more symbols than the formula, so no formula holds its own number; the widened uncle\'s code begins as the old one\'s', () => {
    let cases = 0;
    for (const f of SELF) { cases += 1; if (!(ownNumeralLength(f) > BigInt(tokens(f).length))) return fail(cases, f); }
    if (!codeOf(NEW_UNCLE).startsWith(codeOf("~∃a:∃a':<"))) return fail(cases, 'uncle head');
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Stone, wood and wax', anchors: Object.freeze([
  Object.freeze({ noun: 'boulder', shares: 'a single heavy stone that can plug one hole' }),
  Object.freeze({ noun: 'stencil', shares: 'a cut pattern that prints the same shape wherever it is inked' }),
  Object.freeze({ noun: 'abacus', shares: 'beads on rods that hold a number digit by digit' }),
  Object.freeze({ noun: 'branch', shares: 'forks again at every joint as it grows' }),
  Object.freeze({ noun: 'phonograph', shares: 'plays a groove whose sound can shake its own frame' }),
]) });

export const CAST = Object.freeze([
  part('adding G as an axiom', 'boulder', 'stone', 'dam', 'the undecided sentence G added to the five axioms', 'a boulder rolled into the hole of a dam', 'patch.dam',
    'the new seam is built from the dam\'s own stones; a real dam does not manufacture its own leak'),
  part('the new uncle', 'stencil', 'iron', 'stencil', 'the uncle with TNT+G-PROOF-PAIR in place of PROOF-PAIR', 'a stencil whose one word is widened by the graver', 'patch.numeral',
    'a stencil cannot print its own number into itself; G′ holds u′, not its own number'),
  part('MIU+MU in miniature', 'abacus', 'brass', 'stencil', 'the derivation MU, MUU read as the number 30300', 'beads set 3, 0, 3, 0, 0 on five rods', 'patch.pairs',
    'beads only hold a number; the checker that accepts or rejects it is a rule, not a bead'),
  part('one record for each player', 'phonograph', 'wax', 'stencil', 'each extension needs its own Gödel sentence', 'each new player needs its own record cut for it', 'patch.pairs',
    'a phonograph breaks; a formal system only stays silent and loses nothing'),
  part('the tree of extensions', 'branch', 'root', 'tree', 'each node adds a sentence or its negation', 'a branch that forks at every joint', 'patch.tree',
    'twigs keep budding below the frame: the tree never finishes, and no drawing says which path is the true one'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
