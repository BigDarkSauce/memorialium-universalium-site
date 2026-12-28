/**
 * Episode 16, deep dive 10: "Drawn hands, vines and courts" (plan s6.dv12, docs/rebuild/geb-study/coverage/s6.json;
 * answers in phase3/ch20.md, from "The authorship triangle" to "Evidence, fringe science and seeing oneself"). It
 * branches from the plait: three gold signet rings stamping each other's portraits into one wax sheet, held by a hand
 * that never touches it; vines over a hidden mat of roots, one vine holding up the leaf it grows from; a river in stone
 * banks below a courthouse whose steps fold back into its own door, until the flood; and brass rulers checked against
 * rulers to the vanishing point, beside a hand that judges two sticks by eye. Every count, path, pressure and confidence
 * is computed (js/core/geb/vortex-cinema.js); the authorship rules, the graphs, the court ring and the self-image loop
 * are our own models. No Escher print is drawn.
 */
import { withModels } from '../dive-kit.js';
import { allAuthorships, graphCounts, climb, pressure, confidence, evidenceChain, selfImage, classify } from '../../core/geb/vortex-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { rod, floated, phonedPlay } from './ep16-stand-d.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a looped pipe curves round';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 7.0) => ({ pos, look, span });
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- signets --------------------------------------------------------------------------------------------------------
const SHEET_Y = -1.14; const SPOT = { Z: [-0.85, SHEET_Y, 0.45], T: [0.85, SHEET_Y, 0.45], E: [0, SHEET_Y, -0.6] };
const STAMP = [['Z', 'T', 3.0], ['T', 'E', 6.0], ['E', 'Z', 9.0]]; // ring, portrait it stamps, time
const HAND = [1.9, 0.2, 0.3];
const RING_WHY = 'a signet in mid-stamp, moved by the author it stands for: no hand holds the ring, which is the loop the scene is about';
const PALM_WHY = 'a hand reaching in from out of the picture: the one who judges by eye';
const AUTH = allAuthorships(); const OK = AUTH.filter((a) => a.ok);
const ringAt = (r, local) => {
  const [, onto, t] = STAMP.find((s) => s[0] === r); const spot = SPOT[onto];
  const dip = Math.max(0, 1 - Math.abs(local - t) / 0.7); // once it has stamped, the ring backs off 0.35 from its portrait, so the seal it left is seen instead of the ring's underside
  const hover = [spot[0], SHEET_Y + 0.75 - 0.6 * dip, spot[2] - 0.35 * fadeIn(local, t + 0.5, t + 1.3)];
  const gather = [HAND[0] - 0.55 + 0.35 * 'ZTE'.indexOf(r), HAND[1] - 0.35, HAND[2] + 0.2];
  return lerp3(hover, gather, fadeIn(local, 15.0, 18.0));
};

// ---- vines ---------------------------------------------------------------------------------------------------------
const COUNTS = graphCounts();
const vine = (x0, phase, h = 2.6) => Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [x0 + 0.35 * Math.sin(u * 9 + phase) * u, -1.2 + u * (h + 0.6), 0.2 * Math.cos(u * 7 + phase)]; });
const FOLD = [[0.465, -1.49, 0.07], [0.4, -1.2, 0], [0.5, 0.4, 0.1], [0.9, 1.2, 0], [1.3, 1.5, 0], [1.5, 1.1, 0], [1.2, 0.7, 0.1], [0.85, 0.85, 0.1], [0.9, 1.2, 0]];
const ROOTS = Array.from({ length: 12 }, (_, k) => Array.from({ length: 8 }, (_, i) => [-2.2 + k * 0.4 + 0.3 * Math.sin(i * 1.7 + k), -1.25 - i * 0.08, 0.35 * Math.cos(i * 2.1 + k * 0.7)]));

// ---- river ---------------------------------------------------------------------------------------------------------
const CASES = Array.from({ length: 20 }, (_, i) => climb(i)); const TOPS = CASES.filter((c) => !c.loop).length;
const caseAt = (local) => Math.max(0, Math.min(19, Math.floor((local - 6.0) / 0.45)));
const P_CALM = pressure(1, 300, 0.025);
const flood = (local) => fadeIn(local, 21.8, 25.0);

// ---- rulers -------------------------------------------------------------------------------------------------------
const NR = 20; const rulerZ = (k) => 1.3 - k * 0.5;
const linkAt = (local) => Math.max(0, Math.min(NR, Math.floor((local - 3.0) / 0.4)));
const CONF = confidence(NR); const EYE = evidenceChain(NR, 'equal'); const SELF_A = selfImage(0.2).at(-1); const SELF_B = selfImage(0.7).at(-1);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  signets: [[0, [0.02, -0.86, -0.58], 4.6], [6.4, [0.24, -1.04, 0.2], 5.01], [11.8, [0.46, -0.99, 0.27], 5.55]],
  vines: [[0, [0.03, 1.09, -0.02], 7.6], [6.4, [0, 0.11, 0.01], 6.32], [16.6, [0, 0.61, 0.01], 5], [22.6, [0, 0.11, 0.01], 7.32]],
  river: [[0, [-0.02, -0.55, -1.21], 7], [6.4, [0.06, -1.49, -0.41], 7.21], [11.2, [-0.19, -1.74, -0.41], 5.46], [17.2, [-0.06, -1.77, -0.12], 6.51], [22.6, [0.02, -1.92, 0.24], 6.66], [27.8, [1.02, -1.67, 0.24], 5.66]],
  rulers: [[0, [0.03, -0.35, -3.13], 6.2], [8, [-1.22, 0.15, -3.13], 6.2], [11.8, [0.03, -0.01, 0.48], 5], [22.6, [-0.12, -0.49, -0.21], 5.42], [27.8, [-0.7, 0.5, -0.68], 4.92]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d10',
  title: 'Drawn hands, vines and courts',
  scenes: [
    {
      id: 'signets', dur: 30, title: 'Three rings and a hand',
      beats: [
        { at: 0.4, say: 'Z exists only in T\'s novel, T only in E\'s, E only in Z\'s.' },
        { at: 5.6, say: 'If all three were real, each would come before itself. Impossible.' },
        { at: 11.0, say: 'Make them characters of a fourth author, H: the loop is in H\'s book.' },
        { at: 16.6, say: 'Two hands, each drawing the other, and the undrawn hand that drew both.' },
        { at: 22.2, say: 'Looking at our minds, we forget the neurons and feel self-programmed.' },
        { at: 27.4, say: 'A program editing itself is, one level down, an interpreter editing data.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 4.6, 2.2], [0, -1.1, 0], 4.6) }, { at: 16, ...VIEW([0.6, 3.0, 4.8], [0.5, -0.6, 0], 5.6) }, { at: 30, ...VIEW([0.9, 2.2, 5.6], [0.6, -0.4, 0], 5.6) }],
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'vines', dur: 30, title: 'Vines over roots',
      beats: [
        { at: 0.4, say: 'Above, symbols tangle like vines; below, neurons let the tangle exist.' },
        { at: 5.6, say: 'The neurons are a tangle too, but a plain one: no levels folded.' },
        { at: 11.0, say: 'A vine holding up the very leaf it grows from: that is strange.', concept: 'tangled hierarchy' },
        { at: 16.4, say: 'Arms washing each other, or two people talking: mutual, but no levels.' },
        { at: 21.8, say: 'Close the soil, and the vines look self-supporting: the roots are shielded.' },
        { at: 26.8, say: 'Learning edits synapses, but not the laws by which they change.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.6, 9.0], [0, 0.1, 0], 7.6) }, { at: 12, ...VIEW([0.6, 0.0, 8.4], [0, -0.3, 0], 7.2) }, { at: 30, ...VIEW([-0.4, 0.8, 9.0], [0.2, 0.2, 0], 7.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 6.0, dur: 1.6, stagger: 0.3, lift: 0.4 }, { at: 21.8, dur: 1.6, stagger: 0.3, lift: 0.4 }],
    },
    {
      id: 'river', dur: 32, title: 'Courts and a river',
      beats: [
        { at: 0.4, say: 'A court stands above the parties; above a court, a higher court.' },
        { at: 5.6, say: 'But if the highest court is caught in the case, nothing stands above.' },
        { at: 11.0, say: 'In 1974 a President said he would decide what counted as definitive.' },
        { at: 16.4, say: 'Then the only recourse lies below: the people who honour the system.' },
        { at: 21.8, say: 'Law is a courtesy millions extend; it can burst like a river.' },
        { at: 27.0, say: 'A gas obeys pV = nRT only in equilibrium; beyond, molecules explain.' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 4.4, 6.0], [0, -1.2, -0.6], 7.0) }, { at: 32, ...VIEW([1.6, 2.2, 6.4], [0, -1.0, -0.4], 6.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'rulers', dur: 32, title: 'Rulers against rulers',
      beats: [
        { at: 0.4, say: 'To trust evidence A you need B; to trust B, C; and on.' },
        { at: 5.6, say: 'Each ruler is checked against the next, and the line never ends.' },
        { at: 11.0, say: 'Yet a hand lays two sticks side by side and judges by eye.' },
        { at: 16.4, say: 'Brains come with built-in ways to read evidence; we build on them.' },
        { at: 21.8, say: 'Kick the problem upstairs, blame science, and you need overwhelming evidence again.' },
        { at: 27.0, say: 'Evidence about oneself is bent on every loop: so each self differs.' },
      ],
      camera: [{ at: 3, ...VIEW([1.6, 0.6, 4.0], [0, -1.1, -3.0], 6.2) }, { at: 14, ...VIEW([1.4, 0.4, 4.4], [0.2, -1.2, 1.0], 5.4) }, { at: 32, ...VIEW([2.2, 1.0, 4.6], [0.6, -1.0, -0.6], 6.2) }],
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }],
    },
  ],
}, PHONE));

const SETS = {
  signets: {
    layout: (local) => {
      const out = [
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, 0], size: [3.4, 0.7, 2.6], g: 360 },
        { id: 'sheet', kind: 'slab', material: 'wax', tint: '#b9473a', channel: 1, pos: [0, -1.18, 0], size: [2.9, 0.05, 2.1], g: 300 },
        { id: 'palm', kind: 'slab', material: 'wax', tint: '#d8b49a', channel: 2, pos: HAND, size: [0.9, 0.16, 0.6], rot: [0, 0.3, -0.2], alpha: 0.45 * fadeIn(local, 15.5, 17.5), grains: false },
        ...[0, 1, 2, 3].map((f) => ({ id: `fing${f}`, kind: 'bar', material: 'wax', tint: '#d8b49a', channel: 2, a: [HAND[0] - 0.3 + f * 0.2, HAND[1] - 0.05, HAND[2] + 0.25], b: [HAND[0] - 0.4 + f * 0.22, HAND[1] - 0.45, HAND[2] + 0.35], thick: 0.06, alpha: 0.45 * fadeIn(local, 15.5, 17.5), grains: false })),
      ];
      for (const [r, onto, t] of STAMP) {
        const p = ringAt(r, local); const spot = SPOT[onto]; const made = fadeIn(local, t, t + 0.4);
        out.push(floated({ id: `ring${r}`, kind: 'disc', material: 'gold', channel: 2, pos: p, radius: 0.3, thick: 0.14, rot: [Math.PI / 2, 0, 0], g: 120, covers: 'a ring hides a seal only while pressing it or passing over on its way to the hand' }, RING_WHY));
        out.push({ id: `rl${r}`, kind: 'text', text: r, font: 'serif', material: 'iron', tint: '#3a2a10', channel: 2, pos: [p[0], p[1] + 0.16, p[2]], height: 0.36, rot: [-Math.PI / 2, 0, 0], grains: false });
        out.push({ id: `imp${onto}`, kind: 'disc', material: 'wax', tint: '#8c2f26', channel: 1, pos: [spot[0], SHEET_Y + 0.01, spot[2]], radius: 0.3, thick: 0.03, rot: [Math.PI / 2, 0, 0], alpha: made, grains: false });
        out.push({ id: `il${onto}`, kind: 'text', text: onto, font: 'serif', material: 'gold', channel: 2, pos: [spot[0], SHEET_Y + 0.1, spot[2]], height: 0.4, rot: [-Math.PI / 2, 0, 0], alpha: made, grains: false });
      }
      return out;
    },
    labels: (local, end) => [
      { id: 'tri', text: 'ring Z stamps T · T stamps E · E stamps Z', at: [0, SHEET_Y + 0.1, 1.0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 9.6, 10.2) * (1 - fadeIn(local, 15.0, 15.4)) },
      { id: 'count', text: `real or fictional, with or without H: ${OK.length} of ${AUTH.length} ways hold`, at: [0, 0.52, -0.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * (1 - fadeIn(local, 15.0, 15.4)) },
      { id: 'h', text: 'H: off the page', at: [HAND[0], HAND[1] + 0.55, HAND[2]], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * end(0) },
      { id: 'out', text: 'draw H, and he is on a page: the author is one further out', at: [0.8, 0.95, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 18.4, 19.0) * (1 - fadeIn(local, 26.8, 27.2)) },
      { id: 'lisp', text: 'seen from below: data, edited by an unchanged interpreter', at: [0.8, 0.95, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.6, 28.2) * end(0) },
      { id: 'when', text: 'a stamp has a first and a last; the novels have no order', at: [0, -1.85, 1.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 10.6, 11.0)) },
    ],
  },
  vines: {
    layout: (local) => [
      { id: 'roots', kind: 'tubes', material: 'root', channel: 1, paths: ROOTS, thick: 0.035, g: 600 },
      { id: 'soil', kind: 'cloud', material: 'sand', body: false, to: 1, g: 1600, points: (j, n) => [-2.4 + 4.8 * ((j * 7919) % 1000) / 1000, -1.15 + 0.5 * ((j * 104729) % 997) / 997, 0.8 * (((j * 31) % 89) / 89 - 0.5)] },
      { id: 'soil2', kind: 'cloud', material: 'sand', body: false, from: 2, g: 1600, points: (j, n) => [-2.4 + 4.8 * ((j * 7919) % 1000) / 1000, -1.15 + 0.5 * ((j * 104729) % 997) / 997, 0.8 * (((j * 31) % 89) / 89 - 0.5)] },
      { id: 'vines', kind: 'tubes', material: 'leaf', channel: 2, paths: [vine(-1.6, 0), vine(-0.8, 1.3), vine(-0.1, 2.2, 2.2), vine(1.7, 0.6, 2.4)], thick: 0.05, g: 500 },
      { id: 'fold', kind: 'tubes', material: 'leaf', channel: 2, paths: [FOLD], thick: 0.06, g: 200 },
      { id: 'leaf', kind: 'band', material: 'gold', channel: 3, path: [[0.75, 1.15, 0], [0.9, 1.25, 0.02], [1.15, 1.22, 0]], width: 0.22, g: 80 },
      ...[[-1.6, 0.1], [-0.8, 0.1], [-0.42, -0.17], [1.7, 0.1]].map(([x, z], i) => ({ id: `lf${i}`, kind: 'band', material: 'leaf', channel: 2, path: [[x, 1.3 + i * 0.1, z], [x + 0.2, 1.4 + i * 0.1, z], [x + 0.4, 1.35 + i * 0.1, z]], width: 0.18, g: 40 })),
    ],
    labels: (local, end) => [
      { id: 'n', text: 'neurons: about 86 billion, one axon each · synapses: 10¹⁴ to 10¹⁵', at: [0, -2.15, 0.6], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.2, 6.8) * (1 - fadeIn(local, 21.4, 21.8)) },
      { id: 'book', text: 'the book says hundreds of billions of axons: a slip', at: [0, -2.5, 0.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 7.4, 8.0) * (1 - fadeIn(local, 21.4, 21.8)) },
      { id: 'fold', text: 'the strange fold', at: [1.1, 1.75, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.2, 11.8) * end(0) },
      { id: 'g', text: `64 graphs: ${COUNTS.levelled} levelled · ${COUNTS.feedback} feedback · ${COUNTS.violating} folded`, at: [0, 2.45, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 12.4, 13.0) * end(0) },
      { id: 'arms', text: 'two arms washing each other: no levels, no strangeness', at: [-1.2, 2.05, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.6, 17.2) * (1 - fadeIn(local, 21.2, 21.6)) },
      { id: 'shield', text: 'the roots are always there, shielded from view', at: [0, -1.95, 0.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
    ],
  },
  river: {
    layout: (local) => {
      const f = flood(local); const spin = local < 22 ? 0.15 * Math.sin(local * 2) : local * 4;
      return [
        { id: 'plain', kind: 'slab', material: 'stone', tint: '#3d4a3a', channel: 1, pos: [0, -2.05, 0], size: [7.0, 0.1, 5.0], g: 300 },
        { id: 'river', kind: 'water', material: 'water', channel: 3, pos: [0, -1.72 + 0.12 * f, 0.4], radius: 1.4 + 1.8 * f, ripple: [0, 0.4, 22, 0.5 * f], g: 360 },
        { id: 'bankN', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.65, -0.85], size: [4.6, 0.36, 0.3], g: 160 },
        { id: 'bankS', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.65, 1.65], size: [4.6, 0.36, 0.3], g: 160 },
        ...[-1.6, 0, 1.6].flatMap((x, i) => [
          { id: `post${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, -1.5, 1.85], b: [x, -0.6, 1.85], thick: 0.04, g: 30 },
          { id: `dial${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [x, -0.55, 1.914], radius: 0.2, thick: 0.04, g: 40 },
          { id: `needle${i}`, kind: 'bar', material: 'iron', channel: 2, a: [x, -0.55, 1.953], b: [x + 0.17 * Math.sin(spin + i), -0.55 + 0.17 * Math.cos(spin + i), 1.953], thick: 0.015, g: 10 },
        ]),
        { id: 'rise', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, -2.1], size: [3.0, 0.6, 1.6], g: 200 },
        { id: 'court', kind: 'slab', material: 'stone', tint: '#cfc6b6', channel: 1, pos: [0, -0.75, -2.5], size: [1.6, 1.0, 0.9], g: 220 },
        ...[0, 1, 2].map((k) => ({ id: `step${k}`, kind: 'slab', material: 'stone', tint: '#cfc6b6', channel: 1, pos: [0, -1.2 + k * 0.1, -1.7 - k * 0.12], size: [1.2, 0.1, 0.2], g: 30 })),
        { id: 'loop', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 2, paths: [[[0, -1.0, -1.65], [0.6, -0.6, -1.5], [0.7, 0.0, -1.9], [0.3, 0.1, -2.05], [0, -0.5, -2.0], [0, -0.95, -1.8]]], thick: 0.03, g: 120 },
        { id: 'exit', kind: 'tubes', material: 'brass', channel: 2, paths: [0, 1, 2, 3, 4].map((k) => [[1.5 + k * 0.3, -1.25 - k * 0.12, -1.6 + k * 0.05], [1.65 + k * 0.3, -1.31 - k * 0.12, -1.58 + k * 0.05]]), thick: 0.025, alpha: fadeIn(local, 16.4, 17.4), g: 60 },
        { id: 'crowd', kind: 'cloud', material: 'sand', body: false, g: 500, points: (j) => [2.9 + 0.6 * (((j * 7919) % 97) / 97 - 0.5), -1.95 + 0.25 * ((j * 31) % 13) / 13, -1.2 + 0.8 * (((j * 104729) % 89) / 89 - 0.5)] },
      ];
    },
    labels: (local, end) => {
      const i = caseAt(local); const c = CASES[i];
      return [
        { id: 'case', text: `case ${i + 1}: ${c.loop ? 'returns to its own court, no top' : `climbs to court ${c.top + 1}, a top`}`, at: [0, 0.75, -2.3], tone: c.loop ? 'ember' : 'light', size: 'xs', alpha: fadeIn(local, 6.2, 6.8) * (1 - fadeIn(local, 16.0, 16.4)) },
        { id: 'tally', text: `20 cases: ${TOPS} reach a top court, ${20 - TOPS} loop`, at: [0, 1.1, -2.3], tone: 'gold', size: 'xs', alpha: fadeIn(local, 15.4, 16.0) * end(0) },
        { id: 'down', text: 'the only way out: down to the crowd', at: [2.9, -1.4, -1.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * end(0) },
        { id: 'banks', text: 'banks of agreement among millions, not rock', at: [0, -1.25, 2.1], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
        { id: 'gas', text: `calm: 1 mol, 300 K, 0.025 m³ → p = ${(P_CALM / 1000).toFixed(1)} kPa`, at: [0, 0.75, -2.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 27.2, 27.8) * end(0) },
      ];
    },
  },
  rulers: {
    layout: (local) => {
      const k = linkAt(local); const wob = local > 22 ? 0.12 * Math.sin(local * 7) : 0;
      const out = [
        { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, -3.2], size: [1.3, 0.4, 10.6], g: 500 },
        { id: 'sticks', kind: 'bar', material: 'root', channel: 1, a: [0.42, -1.3, 1.6], b: [0.42, -1.3, 0.7], thick: 0.045, g: 40 },
        { id: 'stick2', kind: 'bar', material: 'root', channel: 1, a: [0.55, -1.3, 1.6], b: [0.55, -1.3, 0.7], thick: 0.045, g: 40 },
        floated({ id: 'palm', kind: 'slab', material: 'wax', tint: '#d8b49a', channel: 2, pos: [1.25, -1.0, 1.95], size: [0.32, 0.08, 0.26], rot: [0.3, -0.3, 0.2], g: 40 }, PALM_WHY),
        { id: 'swirl', kind: 'water', material: 'water', channel: 3, pos: [-1.6, -1.3, 0.6], radius: 0.7, ripple: [-1.6, 0.6, 27, 0.5], alpha: fadeIn(local, 27, 28), g: 120, from: 0 },
        { id: 'basin', kind: 'disc', material: 'stone', channel: 1, pos: [-1.6, -1.4, 0.6], radius: 0.8, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 80 },
        { id: 'refuse', kind: 'slab', material: 'iron', tint: '#8a3a20', channel: 2, pos: [0, -1.3, rulerZ(NR) - 0.2], size: [0.22, 0.05, 0.45], rot: [0, wob, 0], alpha: fadeIn(local, 21.8, 22.6), grains: false },
      ];
      const bench = out[0]; const basin = out.find((q) => q.id === 'basin'); const red = out.find((q) => q.id === 'refuse');
      for (const [x, z] of [[-0.5, 1.8], [0.5, 1.8], [-0.5, -8.2], [0.5, -8.2]]) out.push(rod(`rulers-bench-leg${x < 0 ? 'L' : 'R'}${z > 0 ? 'f' : 'b'}`, [x, -1.754, z], bench));
      for (let q = 0; q < 3; q += 1) { const a = Math.PI / 2 + (q * 2 * Math.PI) / 3; out.push(rod(`rulers-basin-leg${q}`, [-1.6 + 0.6 * Math.cos(a), -1.464, 0.6 + 0.6 * Math.sin(a)], basin)); }
      out.push(rod('rulers-refuse-rod', [0, -1.329, red.pos[2]], red));
      for (let i = 0; i < NR; i += 1) out.push({ id: `ruler${i}`, kind: 'slab', material: 'brass', channel: 2, pos: [0, -1.31 + (i < k ? 0 : 0.0), rulerZ(i)], size: [0.2, 0.04, 0.46], rot: [0, (i % 2 ? 0.04 : -0.04) + (local > 22 ? wob * 0.3 * (i / NR) : 0), 0], alpha: i < Math.max(1, k) ? 1 : 0, g: 20 });
      return out;
    },
    labels: (local, end) => {
      const k = linkAt(local);
      return [
        { id: 'link', text: `ruler ${k} checked by ruler ${k + 1} · terminus: none`, at: [0, -0.7, rulerZ(Math.min(k, 12))], tone: 'ember', size: 'xs', alpha: fadeIn(local, 3.4, 4.0) * (1 - fadeIn(local, 10.6, 11.0)) },
        { id: 'conf', text: `trusting each link at 0.95: after ${NR} links, ${CONF.toFixed(3)}`, at: [0, -0.4, -2.0], tone: 'light', size: 'xs', alpha: fadeIn(local, 7.6, 8.2) * end(0) },
        { id: 'eye', text: `by eye: ${EYE.ends} · links needed: ${EYE.steps}`, at: [0.8, -0.65, 1.3], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * end(0) },
        { id: 'warn', text: 'a sense to start from, not a master ruler', at: [0.8, -0.35, 1.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.6, 17.2) * end(0) },
        { id: 'refuse', text: '"science cannot see me": the line wobbles', at: [0, -0.7, -6.0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 22.2, 22.8) * (1 - fadeIn(local, 26.6, 27.0)) },
        { id: 'self', text: `same evidence, two selves: ${SELF_A.toFixed(2)} and ${SELF_B.toFixed(2)}`, at: [-0.9, -0.6, 0.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.4, 28.0) * end(0) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Drawing Hands; United States v. Nixon; Neuron; Ideal gas law, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/United_States_v._Nixon',
  note: 'A deep dive of episode 16. No Escher print is drawn. The authorship rules, the graphs, the ring of courts, the evidence chain and the self-image loop are our own models; every count, path, pressure and confidence on screen is computed. The book\'s "hundreds of billions of axons" is corrected on screen.',
});

export const ANCHORS = Object.freeze({ domain: 'Seals, rivers and rulers', anchors: Object.freeze([
  Object.freeze({ noun: 'signet ring', shares: 'stamps a picture of another into soft wax' }),
  Object.freeze({ noun: 'river', shares: 'keeps its banks only while the water stays calm' }),
  Object.freeze({ noun: 'ruler', shares: 'is checked against another ruler, and that one against another' }),
]) });

export const PROOFS = Object.freeze({
  'd10.author': P('of the sixteen ways to make Z, T and E real or fictional, with or without an outside author H, exactly one holds: all three fictional, in H\'s novel', () => {
    let cases = 0; let good = 0;
    for (const a of allAuthorships()) { cases += 1; if (a.ok) { good += 1; if (a.Z || a.T || a.E || !a.H) return fail(cases, 'wrong one holds'); } }
    return good === 1 ? { ok: true, cases } : fail(cases, `${good} hold`);
  }, { cases: 16, domain: 'every assignment of real or fictional to Z, T, E, with and without H' }),
  'd10.levels': P('every one of the 64 graphs on a root and two vines is levelled, feedback, or level-folding, and folding happens exactly when some vine holds up the root', () => {
    let cases = 0;
    for (let k = 0; k < 64; k += 1) { cases += 1; const down = (k & 16) || (k & 32); if ((classify(k) === 'violating') !== !!down) return fail(cases, `graph ${k}`); }
    return { ok: true, cases };
  }, { cases: 64, domain: 'every directed graph on three nodes without self-loops' }),
  'd10.courts': P('each of twenty cases, climbing who reviews whom, either reaches a top court or returns to a court it passed, and the walk never revisits a court before it ends', () => {
    let cases = 0;
    for (let i = 0; i < 20; i += 1) { cases += 1; const c = climb(i); if (new Set(c.path).size !== c.path.length || (c.loop === (c.top !== null))) return fail(cases, `case ${i}`); }
    return { ok: true, cases };
  }),
  'd10.evidence': P('a chain of evidence about evidence followed for 1 to 20 links has no terminus and loses confidence at every link; a fixed starting sense ends the chain at once', () => {
    let cases = 0;
    for (let k = 1; k <= 20; k += 1) { cases += 1; if (evidenceChain(k).ends !== null || !(confidence(k) < confidence(k - 1)) || evidenceChain(k, 'equal').steps !== 0) return fail(cases, `${k} links`); }
    return { ok: true, cases };
  }),
});

export const CAST = Object.freeze([
  part('three authors, each in another\'s novel', 'signet ring', 'gold', 'signets', 'Z, T and E each make the next, a loop that holds only inside H\'s novel', 'three gold rings stamping each other\'s portraits into one wax sheet', 'd10.author',
    'a stamp has a first and a last, while the novels have no order; and drawing the hand puts it back in the picture'),
  part('a tangle of symbols over a tangle of neurons', 'vine', 'leaf', 'vines', 'a vine holding up the leaf it grows from folds the presumed levels', 'vines on a hidden root mat, one curling back into its own leaf', 'd10.levels',
    'vines climbing vines are only feedback; the strangeness needs the fold, which no real vine makes'),
  part('law held by agreement', 'river', 'water', 'river', 'courts above courts reach a top, or loop; then only society below decides', 'a river in stone banks under a courthouse, until the flood', 'd10.courts',
    'banks are passive and refer to nothing; courts act, and can be asked about themselves'),
  part('evidence for evidence', 'ruler', 'brass', 'rulers', 'each method of reading evidence needs another to vouch for it', 'brass rulers checked against rulers to the vanishing point', 'd10.evidence',
    'measurement has physical standards; evidence often has none, so there is no one correct rod'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  signets: "our toy authorship rules",
  vines: "our toy graphs",
  river: { text: "our toy ring of courts", up: 0.6 },
  rulers: "our toy evidence chain",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
