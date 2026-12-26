/**
 * Film c08, deep dive 2: "Evidence for matching: the Ehrenstein disk and the thalamus" (plan: coverage/s3.json c08d2,
 * clusters ch05.G and ch05.H). It branches from the scene "balances".
 *   ehrenstein-disk           puddles of brightness beside ink strokes, shallow at the tips; lamps from a gallery above deepen
 *                             the tip puddles and drain the flanks; the bright disk fills in (ch05.G.1-2)
 *   incomplete                an arch missing one stone: incomplete, not wrong (ch05.G.3)
 *   neurobiological-evidence  the balances before an evidence wall, each finding threaded to the property it supports; one
 *                             thread, learning stabilised, hangs empty (ch05.H)
 * The cells are our toy (js/core/cmrb/c08-matching.js ehrenstein: balanced centre-surround cells, σ 0.5 and 1.5, a line of
 * width 1 and length 12; matched feedback with gain 1 and flank inhibition 0.5); every number is computed and rounded half up.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, txt, slate, cloud, trail, cam, balanceRow } from './c08-kit.js';
import { f2, f3, EHR, ROW_MATCH } from './c08-values.js';
import { PROOFS as ALL } from './c08-rigor.js';

const FY = -1.5;

export const PLAY = Object.freeze({
  id: 'c08d2',
  title: 'Evidence for matching: the Ehrenstein disk and the thalamus',
  scenes: [
    {
      id: 'ehrenstein-disk', dur: 32, title: 'Puddles around ink strokes, then lamps from above',
      beats: [
        { at: 0.4, say: 'The Ehrenstein figure: dark lines round an empty centre, which looks brighter.', concept: 'Ehrenstein disk' },
        { at: 4.6, say: 'Unoriented ON cells sit beside each line, OFF cells inside it.' },
        { at: 8.8, say: `Our cells: beyond a line's end, ON gives ${f2(EHR.ratio)} of its flank value.` },
        { at: 13.0, say: 'Filled in, these puddles predict a darker disk: the opposite of what we see.' },
        { at: 17.2, say: 'Endstopped V1 cells feed back: excitation at line ends, inhibition along sides.', concept: 'corticogeniculate feedback' },
        { at: 21.4, say: `Now an end gives ${f3(EHR.after.end)} against a flank's ${f3(EHR.after.flank)}: brightness buttons.` },
        { at: 25.6, say: `On dry paper the feedback gives ${f3(EHR.dry)}: it modulates, never creates.` },
        { at: 29.0, say: 'The buttons fill in within the circular boundary: a bright disk.' },
      ],
      camera: [cam(0, [0.0, 7.0, 4.4], [0, -1.2, 0], 9.5), cam(16, [0.0, 2.6, 7.6], [0, -0.4, 0], 9.5), cam(32, [0.0, 7.0, 4.4], [0, -1.2, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.4, stagger: 0.3 }, { at: 29.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our cells: σ 0.5 and 1.5; feedback gain 1, flank inhibition 0.5', up: 0.86 },
    },
    {
      id: 'incomplete', dur: 24, title: 'An arch missing one stone',
      beats: [
        { at: 0.4, say: 'A failed prediction: is the model wrong, or only incomplete?', concept: 'incomplete versus wrong models' },
        { at: 4.6, say: 'This model had predicted much, and knowingly left one pathway out.' },
        { at: 8.8, say: 'Adding V1-to-LGN feedback fixed the disk, undoing no old explanation.' },
        { at: 13.0, say: 'The feedback is not there for illusions: it stabilises LGN-cortex learning.' },
        { at: 17.2, say: 'It was predicted in 1976 and 1980; the bright disk merely exposes it.' },
        { at: 20.8, say: 'Anatomy agrees: a separate path drives inhibitory interneurons.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 8.6], [0, 0.4, 0], 9), cam(12, [0.3, 0.9, 8.2], [0.2, 0.5, 0], 9), cam(24, [0.0, 1.0, 8.8], [0, 0.5, 0], 9)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'neurobiological-evidence', dur: 30, title: 'An evidence wall',
      beats: [
        { at: 0.4, say: 'An evidence wall: each finding threaded to the property it supports.' },
        { at: 4.6, say: 'LGN responses rise then fall with line length, like endstopped cells.' },
        { at: 8.8, say: 'Cortex makes aligned relay cells fire together, only where the retina drives them.' },
        { at: 13.0, say: 'Feedback selects LGN arrays along the orientation of the cells that sent it.' },
        { at: 17.2, say: 'Top-down on-centre, inhibitory surround: modulation, not excitation, from above.' },
        { at: 21.4, say: 'Hearing and touch too: auditory loops, and the whisker barrels.' },
        { at: 25.6, say: 'Untested still: that this feedback stabilises learning. One thread hangs empty.', concept: 'stabilised learning, untested' },
      ],
      camera: [cam(1.6, [0.0, 1.0, 9.4], [0, 0.6, 0], 9.5), cam(15, [0.3, 1.2, 9.0], [0.2, 0.8, 0], 9.5), cam(30, [0.0, 1.0, 9.6], [0, 0.6, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'the balances: our eight features under the counting rule', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5; on Wikipedia, the Ehrenstein illusion and the lateral geniculate nucleus (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Ehrenstein_illusion',
  note: 'Our own words and drawings; the figure is rebuilt from its geometry, not copied. Cell responses are our toy computed by js/core/cmrb/c08-matching.js; the studies are named, not quoted.',
});

export const ANCHORS = Object.freeze({
  domain: 'Evidence room',
  anchors: Object.freeze([
    Object.freeze({ noun: 'puddle', shares: 'pools beside a stroke, deeper where more light reaches' }),
    Object.freeze({ noun: 'lantern', shares: 'lights only what already stands in its beam' }),
    Object.freeze({ noun: 'pin', shares: 'fixes one finding to its place on the wall' }),
    Object.freeze({ noun: 'thread', shares: 'runs from a finding to the property it supports' }),
  ]),
});

export const CAST = Object.freeze([
  part('unoriented LGN cells', 'puddle', 'water', 'ehrenstein-disk', 'ON responses beside a dark line, weaker beyond its end than along its flank', 'puddles of brightness beside ink strokes, shallow at the tips',
    'c08d2.on-off', 'Puddles fill by themselves; the cells\' values are a centre minus a surround, rectified.'),
  part('matched cortical feedback', 'lantern', 'light', 'ehrenstein-disk', 'endstopped V1 cells enhancing LGN cells at line ends and inhibiting them at the flanks', 'lamps in a gallery aimed at the tips of the strokes',
    'c08d2.feedback', 'The gallery lamps cannot light dry paper; feedback only amplifies what the retina already drives, which a lamp does not convey.'),
  part('the steady-state signature', 'pin', 'iron', 'neurobiological-evidence', 'prime at rest, matched gain, mismatch suppressed: what the recordings show', 'iron pins fixing each finding to the wall',
    'c08d2.signature', 'A pinned card is fixed; findings were gathered in different species and areas and are weighed, not nailed.'),
  part('the attended pattern the data trace', 'thread', 'thread', 'neurobiological-evidence', 'the cells left firing, exactly I ∧ V', 'threads from each finding to the balance it supports',
    'c08d2.attended', 'The empty thread for stabilised learning stays visible: the main claim is the least directly tested.'),
]);

export const PROOFS = ALL;

// ---- sets ------------------------------------------------------------------------------------------------------------------
const NL = 8; const R0 = 0.95; const R1 = 2.3; const ang = (k) => (2 * Math.PI * k) / NL + Math.PI / NL;
const at = (k, r, side = 0) => { const a = ang(k); return [r * Math.cos(a) - side * Math.sin(a), FY + 0.06, r * Math.sin(a) + side * Math.cos(a)]; };
const ehrenstein = set('eh', (l) => {
  const fb = win(l, 18.2, 20.6); const fill = win(l, 29.4, 31.0);
  const flank = EHR.before.flank + (EHR.after.flank - EHR.before.flank) * fb; const end = EHR.before.end + (EHR.after.end - EHR.before.end) * fb;
  const predicted = win(l, 13.4, 14.6) * (1 - fb);
  const out = [
    { id: 'eh-paper', kind: 'slab', material: 'chalk', channel: 1, tint: '#f1ece2', pos: [0, FY - 0.02, 0], size: [6.2, 0.04, 6.0], g: 300, k: 0.8 },
    ...Array.from({ length: NL }, (_, k) => ({ id: `eh-l${k}`, kind: 'bar', material: 'stone', channel: 1, tint: '#111111', a: at(k, R0), b: at(k, R1), thick: 0.06, g: 30 })),
    ...Array.from({ length: NL }, (_, k) => ({ id: `eh-pf${k}`, kind: 'disc', material: 'gold', channel: 2, pos: at(k, (R0 + R1) / 2, 0.22), rot: [-Math.PI / 2, 0, 0], radius: 0.04 + 0.26 * flank, thick: 0.02, g: 24, from: 1 })),
    ...Array.from({ length: NL }, (_, k) => ({ id: `eh-pe${k}`, kind: 'disc', material: 'gold', channel: 2, pos: at(k, R0 - 0.2), rot: [-Math.PI / 2, 0, 0], radius: 0.04 + 0.26 * end, thick: 0.02, g: 24, from: 1 })),
    { id: 'eh-disk', kind: 'disc', material: 'stone', channel: 3, tint: '#fff6d2', pos: [0, FY + 0.07, 0], rot: [-Math.PI / 2, 0, 0], radius: 0.72, thick: 0.02, g: 60, k: 1.4, alpha: fill },
    { id: 'eh-pool', kind: 'water', material: 'water', channel: 3, tint: '#6f6c66', pos: [0, FY + 0.05, 0], radius: 0.7, ripples: 1, g: 80, from: 1, alpha: predicted },
    { id: 'eh-ring', kind: 'spheres', material: 'glass', channel: 3, tint: '#cfe3ff', radius: 0.03, points: Array.from({ length: 32 }, (_, i) => [0.75 * Math.cos((i * Math.PI) / 16), FY + 0.08, 0.75 * Math.sin((i * Math.PI) / 16)]), g: 60, from: 3 },
    { id: 'eh-gal', kind: 'bar', material: 'iron', channel: 2, a: [-2.6, 0.95, -2.0], b: [2.6, 0.95, -2.0], thick: 0.06, g: 30, from: 2 },
    { id: 'eh-lamps', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: Array.from({ length: NL }, (_, k) => [-2.45 + 0.7 * k, 0.8, -2.0]), g: 60, from: 2 },
    { ...cloud('light', [0, 0.0, -0.6], [4.6, 2.6, 2.4], { g: 420, k: 0.7, from: 2 }), id: 'eh-beams' },
  ];
  return out;
}, (l, end) => [
  lab('on', 'ON beside the flank', [at(0, 1.6, 0.4)[0], FY + 0.4, at(0, 1.6, 0.4)[2]], { tone: 'gold', size: 'xs', alpha: win(l, 5.8, 6.4, 13.0, 13.4) }),
  lab('end', `beyond the end: ${f2(EHR.ratio)} as much`, [at(4, R0 - 0.3)[0], FY + 0.4, at(4, R0 - 0.3)[2]], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 17.0, 17.4) }),
  lab('dark', 'predicted: a darker disk', [0, FY + 0.5, 0], { tone: 'ember', size: 'sm', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
  lab('fb', `with feedback: ends ${f3(EHR.after.end)}, flanks ${f3(EHR.after.flank)}`, [0, 1.45, -2.0], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('off', `OFF inside: near the end ${f3(EHR.offEnd)}, middle ${f3(EHR.offMid)} (raw units)`, [0, FY + 0.4, 3.1], { tone: 'light', size: 'xs', alpha: win(l, 6.4, 7.0, 13.0, 13.4) }),
  lab('brk', 'the lamps cannot light dry paper: feedback amplifies only what the retina drives', [0, 1.9, -2.0], { tone: 'dim', size: 'xs', alpha: win(l, 25.8, 26.4, 29.0, 29.4) }),
]);

const STONES = 7; const archAt = (k) => { const a = Math.PI * (k / (STONES - 1)); return [-1.8 * Math.cos(a), -0.9 + 2.0 * Math.sin(a), 0]; };
const incomplete = set('ic', (l) => {
  const drop = win(l, 9.0, 10.8);
  return [
    { id: 'ic-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [0, FY, 0], size: [8, 0.06, 2.2], g: 120, k: 0.35 },
    ...Array.from({ length: STONES }, (_, k) => (k === 3 ? null : { id: `ic-s${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: archAt(k), rot: [0, 0, Math.PI * (k / (STONES - 1)) - Math.PI / 2], size: [0.7, 0.45, 0.5], g: 50 })).filter(Boolean),
    { id: 'ic-key', kind: 'slab', material: 'gold', channel: 2, pos: [0, 1.1 + 1.6 * (1 - drop), 0], size: [0.7, 0.45, 0.5], g: 90, from: 1 },
    ...[-1.8, 1.8].map((x, i) => ({ id: `ic-col${i}`, kind: 'bar', material: 'stone', channel: 1, a: [x, FY, 0], b: [x, -0.9, 0], thick: 0.2, g: 40 })),
    ...slate([3.1, 0.6, 0], ['predicted: many data', 'one known gap: V1 → LGN', 'added: the disk, nothing undone'], { h: 0.16, froms: [0, 0, 1], ink: 'gold' }).map((p, i) => ({ ...p, id: `ic-sl${i}` })),
    { ...txt('1976 · 1980', [0, -0.3, 0.4], { h: 0.24, font: 'serif', ink: 'gold', from: 2 }), id: 'ic-yr' },
  ];
}, (l, end) => [
  lab('k', 'the keystone: corticogeniculate feedback', [0, 2.2, 0], { tone: 'gold', size: 'xs', alpha: win(l, 10.6, 11.2, 16.8, 17.2) }),
  lab('fn', 'its function: to keep learning stable; the illusion is a by-product', [0, -1.95, 0.6], { tone: 'light', size: 'xs', alpha: end(13.4) }),
]);

const CARDS = [['Murphy & Sillito 1987', -3.2, 2.5], ['Redies et al. 1986', -1.1, 2.5], ['Sillito et al. 1994', 1.1, 2.5], ['Murphy et al. 1999', 3.2, 2.5], ['Dubin & Cleland 1977', -2.2, 1.7], ['Suga; Temereanca & Simons', 2.2, 1.7]];
const TARGET = [1, 2, 4, 5, 0, 6];
const evidence = set('ev', (l) => {
  const shown = (k) => win(l, 4.8 + 2.1 * k, 6.0 + 2.1 * k);
  const out = [
    { id: 'ev-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [0, 1.6, -1.6], size: [8.6, 2.6, 0.1], g: 200, k: 0.35 },
    ...balanceRow(ROW_MATCH.cells, { y: -0.2, post: 1.2, values: false }),
  ];
  CARDS.forEach(([t, x, y], k) => {
    out.push({ id: `ev-c${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#1a181c', pos: [x, y, -1.5], size: [1.9, 0.42, 0.06], g: 30 });
    out.push({ ...txt(t, [x, y, -1.34], { h: 0.13, ink: 'gold' }), id: `ev-t${k}` });
    out.push({ id: `ev-p${k}`, kind: 'bar', material: 'iron', channel: 2, a: [x, y + 0.2, -1.5], b: [x, y + 0.2, -1.2], thick: 0.025, g: 14 });
    const tx = -3.5 + TARGET[k];
    out.push({ id: `ev-th${k}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[x, y - 0.22, -1.42], [(x + tx) / 2, 0.6, -0.7], [tx, 0.42, 0]]], thick: 0.014, g: 40, alpha: shown(Math.min(k, 5)) });
  });
  out.push({ id: 'ev-empty', kind: 'tubes', material: 'thread', channel: 2, tint: '#776655', paths: [[[0.0, 1.1, -1.42], [0.0, 0.9, -1.2], [0.1, 0.8, -1.0]]], thick: 0.012, g: 30, from: 3 });
  return out;
}, (l, end) => [
  lab('props', 'priming · match gain · synchrony · surround · anatomy', [0, -1.95, 0.4], { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('z', 'Zeki & Shipp 1988: backward connections modulate', [0, 3.15, -1.5], { tone: 'light', size: 'xs', alpha: win(l, 17.4, 18.0, 25.0, 25.4) }),
  lab('bc', 'popularised as biased competition (Desimone; Kastner & Ungerleider)', [0, 3.15, -1.5], { tone: 'dim', size: 'xs', alpha: win(l, 21.6, 22.2, 25.0, 25.4) }),
  lab('empty', 'stabilises learning? untested: the empty thread', [0, 1.1, -1.0], { tone: 'ember', size: 'sm', alpha: end(26.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'ehrenstein-disk': ehrenstein, incomplete, 'neurobiological-evidence': evidence }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
