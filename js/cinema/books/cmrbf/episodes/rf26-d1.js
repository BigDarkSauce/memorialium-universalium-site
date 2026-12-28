/**
 * Deep dive rf26d1 of the CMRB foundations (book cmrbf), "Clocks of sand" (plan section 4, rf26 dive 1; coverage/s6.json ch26.D.1-
 * D.3), branching from rf26's scene `time`. The cerebellar circuit of the conditioned eyeblink as a wiring diagram (eyeblink);
 * graded hourglasses over wax tablets for spectral timing, each glass one site of our model emptying at that site's peak time
 * and its wax marked by what the site learned (hourglasses); heaps of sand shaped by the learned responses at 1, 2 and 3 s, their
 * half-height brackets the widths (weber); the protected window and time cells (window). Measured facts and their species are
 * labelled; the model's numbers are ours (c20's parameters); the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, clamp01, slate, say, bell, lantern, node, SL } from './rf26-kit.js';
import { CB, circuit, pulses, SYN, glassOnWax, glassX, timeRule, sandCurve, halfBracket, tX, RL } from './rf26-kit2.js';
import { sc, B, T5, T6 } from './rf26-play.js';
import { beatOf } from './rf25-sets.js';
import * as DV from './rf26-dvalues.js';

export { PROOFS } from './rf26-rigor.js';
const fmt = DV.fmt; const W = DV.WT;
const fr = (look, span) => Object.freeze({ look, span });
const VIEWS = Object.freeze({
  eyeblink: { o: fr([-1.6, -0.7, 0], 5.8), ow: 6.6 },
  glasses: { o: fr([-1.6, -1.15, 0], 6.0), ow: 6.6, elev: (26 * Math.PI) / 180 },
  weber: { o: fr([-1.7, -1.35, 0], 6.1), ow: 6.8, elev: (42 * Math.PI) / 180, sLook: [0.3, -1.0, 0], sw: 10.0 },
  window: { o: fr([-1.7, -1.3, 0], 5.9), ow: 6.6, elev: (30 * Math.PI) / 180 },
});
const brk = (text, pos, l, a = 1.2) => lab('brk', text, pos, { tone: 'light', size: 'xs', alpha: win(l, a, a + 0.8) });
const ink = (on) => (on ? 'gold' : 'chalk');

export const PLAY = Object.freeze({
  id: 'rf26d1',
  title: 'Clocks of sand',
  scenes: [
    sc({ id: 'eyeblink', title: 'A circuit that learns when', view: VIEWS.eyeblink, pat: 'ooooo', model: 'a wiring diagram, not to scale', beats: [
      B('Tone, then an air puff: after many pairings the tone alone brings a blink.', 'conditioned eyeblink'),
      B('Rabbits: the learned blink peaks when the puff is due, 0.25–1 s later.'),
      B('Mossy fibres bring the tone to granule cells; their parallel fibres cross Purkinje cells.'),
      B('Climbing fibres from the inferior olive bring the puff, a teaching signal.'),
      B('Where both coincide the synapse is thought to weaken, releasing the nucleus on time.'),
    ] }),
    sc({ id: 'hourglasses', title: 'Glasses turned at the tone', view: VIEWS.glasses, pat: 'oooooo', model: 'our model: c20\'s 60 sites, rates 0.08–6 per s', beats: [
      B('Our model: sixty cells hear the tone, each rising at its own rate.', 'spectral timing'),
      B(`Each gated signal rises and falls: fastest peak ${fmt(DV.PEAKS[0], 3)} s, slowest ${fmt(DV.PEAKS.at(-1), 3)} s.`),
      B('The puff comes at 1 s: only cells high at that moment learn.'),
      B('The learning is gated: a weight changes only while its cell is active.'),
      B('Summed, the learned cells give a response peaking near 1 s.'),
      B(`Trained at 1 s, it peaks at ${W[0].peak} s, ${W[0].pct}% of the interval.`),
    ] }),
    sc({ id: 'weber', title: 'Wider for longer', view: VIEWS.weber, pat: 'oosoo', model: 'our model, c20\'s parameters', beats: [
      B('Train at 1, 2 and 3 s: three learned responses, three heaps of sand.'),
      B(`Peaks ${W[0].peak}, ${W[1].peak}, ${W[2].peak} s; widths at half height ${W[0].fwhm}, ${W[1].fwhm}, ${W[2].fwhm} s.`),
      B(`Width over peak: ${W[0].ratio}, ${W[1].ratio}, ${W[2].ratio}: roughly constant, drifting down.`),
      B('In animals and people timing spread grows with the interval: the scalar property.', 'scalar timing'),
      B('It is debated: the Weber fraction is not constant from 0.5 to 2 s.'),
    ] }),
    sc({ id: 'window', title: 'A window of patience', view: VIEWS.window, pat: 'ooooo', model: 'our toy: mismatch 1, vigilance 0.5, gain 10', beats: [
      B('A timed signal can hold off surprise until the reward is due.'),
      B(`Trained at 1 s, a missing reward is ignored from ${DV.WINV.start} to ${DV.WINV.end} s.`),
      B('After the window, absence is news: orienting and search begin (c20).'),
      B('The same timed inhibition puts the dopamine dip where juice was due.'),
      B('Rats\' hippocampal time cells fire at successive moments of a delay; much is open.'),
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);

// ---- the sets -------------------------------------------------------------------------------------------------------------------------
const eyeblinkSet = set('eb', (l) => {
  const b = beatOf(l, T5); const t0 = T5[b] + 0.6; const t1 = t0 + 1.1;
  return [
    floor('eb-floor'), ...circuit('eb-c'), ...pulses('eb-p', l, t0, b >= 1 ? t1 : 1e9),
    ...node('eb-pons', CB.pons[0], CB.pons[1], 0.15, 'pons', { h: 0.17, ink: ink(b === 2) }),
    ...node('eb-ol', CB.olive[0], CB.olive[1], 0.15, 'inferior olive', { h: 0.17, ink: ink(b === 3) }),
    ...node('eb-nu', CB.nucleus[0], CB.nucleus[1], 0.15, 'deep nucleus', { h: 0.17, ink: ink(b === 4) }),
    say('eb-pk', 'Purkinje cell', [CB.soma[0] + 0.25, CB.soma[1] - 0.05, 0.2], { h: 0.17, ink: ink(b >= 2), align: 'left' }),
    say('eb-gr', 'granule cells', [-2.9, CB.grY - 0.42, 0.25], { h: 0.15, ink: ink(b === 2) }),
    say('eb-pf', 'parallel fibres', [-0.4, CB.pfY.at(-1) + 0.2, 0.05], { h: 0.15, ink: ink(b === 2) }),
    ...(b === 4 ? [{ id: 'eb-syn', kind: 'spheres', material: 'gold', channel: 3, points: SYN, radius: 0.045, g: 40, float: 'the synapses where the fibres cross the tree' }] : []),
  ];
}, (l) => [brk('where in the cerebellum the memory sits is debated', [-1.6, TOP + 2.45, -1.8], l)]);

const GLASS_H = Object.freeze(DV.PEAKS.map((p) => 0.45 + 0.13 * Math.log2(1 + 4 * p))); // taller for slower sites
const SLOW = 2; // film seconds per model second
const glassesSet = set('hg', (l) => {
  const b = beatOf(l, T6); const t = b === 0 ? 0 : (l - T6[1] - 0.3) / SLOW; const learned = b >= 2 ? clamp01((l - T6[2] - 0.6) / 1.4) : 0;
  return [
    floor('hg-floor'),
    ...DV.PEAKS.flatMap((p, i) => glassOnWax(`hg-${i}`, i, GLASS_H[i], b === 0 ? 0 : clamp01(t / p), learned * DV.WAX[i])),
    ...DV.PEAKS.map((p, i) => say(`hg-p${i}`, fmt(p, 3), [glassX(i), TOP + GLASS_H[i] + 0.32, 0], { h: 0.18, ink: ink(b === 1 || (b >= 2 && DV.WAX[i] > 0.2)) })),
    ...bell('hg-bell', { top: [1.55, TOP + 1.25, -0.1], height: 0.4, swing: b >= 2 && b <= 3 ? 0.25 * Math.sin(3 * l) : 0, floorY: TOP }).pieces,
    say('hg-r0', ['turned at the tone', 'each empties at its peak time', 'the bell: the puff at 1 s', 'wax: what each cell learned', 'marked cells: one response', `it peaks at ${W[0].peak} s`][b], [-1.6, TOP + 1.95, -0.3], { h: 0.2 }),
  ];
}, (l) => [brk('cells peak smoothly; an hourglass stops abruptly', [-1.6, TOP + 2.45, -1.8], l)]);

const ROWZ = Object.freeze([-0.9, 0.0, 0.9]);
const weberSet = set('wb', (l) => {
  const b = beatOf(l, T5); const s = b === 2;
  return [
    floor('wb-floor'),
    ...ROWZ.flatMap((z, k) => [...timeRule(`wb-r${k}`, z, { numbers: k === 0, back: true }), sandCurve(`wb-d${k}`, DV.CURVES[k], z)]),
    ...(b >= 1 ? DV.WEBER.map((w, k) => { const tr = DV.T.train({ isis: [w.isi] }); const pk = tr.peak; return halfBracket(`wb-b${k}`, pk - w.fwhm / 2, pk + w.fwhm / 2, ROWZ[k]); }) : []),
    ...(s ? [] : DV.WEBER.map((w, k) => say(`wb-t${k}`, b === 0 ? `trained at ${w.isi} s` : b === 1 ? `${W[k].peak} / ${W[k].fwhm} s` : `ratio ${W[k].ratio}`, [tX(3.4), RL.y + 0.45, ROWZ[k]], { h: 0.2, ink: ink(b >= 1) }))),
    ...slate('wb-pf', l, T5, DV.WEBER.map((w, k) => [2, `${W[k].fwhm}/${W[k].peak} = ${W[k].ratio}`])),
  ];
}, (l) => [brk('our ratio is near constant; the scalar law is data', [-1.6, TOP + 2.45, -1.8], l)]);

const windowSet = set('wn', (l) => {
  const b = beatOf(l, T5); const t = b >= 1 ? Math.min(3, Math.max(0, (l - T5[1] - 0.3) * 0.5)) : 0; const after = t > DV.WIN.end;
  const L = lantern('wn-or', { foot: [tX(3.4), TOP, -0.55], height: 0.7, level: b >= 2 || after ? 1 : 0 });
  const cells = b === 4 ? range(8).map((i) => [tX(0.25 + 0.3 * i), TOP + 0.95, -0.55]) : [];
  return [
    floor('wn-floor'), ...timeRule('wn-r', 0), sandCurve('wn-d', DV.CURVES[0], 0),
    { id: 'wn-band', kind: 'band', material: 'gold', channel: 2, path: [[tX(DV.WIN.start), TOP + 0.05, 0.62], [tX(DV.WIN.end), TOP + 0.05, 0.62]], width: 0.12, flat: true, g: 40, float: 'a gold strip laid along the rule' },
    ...(b >= 1 ? [{ id: 'wn-now', kind: 'spheres', material: 'brass', channel: 1, points: [[tX(t), TOP + 0.2, 0.38]], radius: 0.07, g: 16 }] : []),
    ...L.pieces,
    ...(cells.length ? [{ id: 'wn-tc', kind: 'spheres', material: 'gold', channel: 3, points: cells.filter((_, i) => i <= Math.floor((l - T5[4] - 0.3) / 0.35)), radius: 0.06, g: 60, float: 'time cells drawn as lamps in the air, lit in turn' }] : []),
    say('wn-r0', [`the window: ${DV.WINV.start} to ${DV.WINV.end} s`, `now ${fmt(t, 2)} s: ${t < DV.WIN.start ? 'too early' : after ? 'orient!' : 'ignored'}`, 'the lantern: search', 'the dip: when juice was due', 'time cells: lamps in turn'][b], [-1.6, TOP + 1.7, -0.3], { h: 0.2 }),
  ];
}, (l) => [brk('our parameters set the edges, not the data', [-1.6, TOP + 2.45, -1.8], l)]);

export const SETS = Object.freeze({ eyeblink: eyeblinkSet, hourglasses: glassesSet, weber: weberSet, window: windowSet });

export const CREDIT = Object.freeze({
  text: 'Eyeblink conditioning, spectral timing, the scalar property and a timed window in our own words, worked from our synthesis and the cmrb core timing.js (c20); R. Villarreal and J. Steinmetz (2005), Neuroscience and learning: lessons from studying the involvement of a region of cerebellar cortex in eyeblink classical conditioning, Journal of the Experimental Analysis of Behavior (open on PubMed Central), for delay conditioning with a tone and an air puff 250 to 1000 ms apart, intervals over about 2 s failing to condition, the rabbit as the usual subject, the conditioned response peaking when the puff is expected, mossy fibres from the pons carrying the tone, climbing fibres from the inferior olive the puff, Purkinje cells inhibiting the deep nuclei, the interpositus nucleus being essential, and the role of cerebellar cortex and of long-term depression remaining controversial; W. Matthews and W. Meck (2014), Time perception: the bad news and the good, Wiley Interdisciplinary Reviews: Cognitive Science (open on PubMed Central), for the scalar property (variability growing linearly with the timed duration, across species including humans), its basis and generality being debated, and the Weber fraction not constant over about 0.5 to 2 s; C. MacDonald, K. Lepage, U. Eden and H. Eichenbaum (2011), Hippocampal time cells bridge the gap in memory for discontiguous events, Neuron (author manuscript on PubMed Central; its abstract read), for hippocampal cells in rats firing at successive moments of a delay; S. Grossberg and D. Kishnan (2018), Frontiers in Psychology (open), for spectrally timed learning in cerebellum and hippocampus; Wikipedia (CC BY-SA 4.0), Eyeblink conditioning, Cerebellum; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Hourglass (two glass bulbs joined by a narrow neck; the running time set by the amount and coarseness of the sand and the neck\'s width, the flow independent of the depth of sand above).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1389784/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number is computed by the cmrb core timing.js with c20\'s parameters (ours: 60 sites, rates log-spaced from 0.08 to 6 per second, five training trials; START\'s mismatch 1, vigilance 0.5 and gain 10). Measured, not ours: the eyeblink facts in rabbits, the scalar property and its exceptions, time cells in rats. A glass\'s height grows with its site\'s peak time; an hourglass empties at a steady rate and stops, while a cell rises and falls smoothly. The brain has physical structure, but no approved three-dimensional probe of it exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the dive opens none.',
});

export const CAST = Object.freeze([
  part('timing', 'hourglass', 'glass', 'hourglasses',
    'each glass is one site of the spectrum: it runs out at that site\'s peak time, 0.082 s for the fastest to 3.287 s for the slowest; its wax is marked by what the site learned at 1 s', 'glass hourglasses on turned wooden bases over wax tablets',
    'rf26d1.hourglasses', 'Cells peak smoothly and fall again; an hourglass runs at a steady rate and stops abruptly.'),
  part('the record', 'wax tablet', 'wax', 'hourglasses',
    'the mark pressed into each tablet grows with the weight its site learned while the puff arrived', 'wax tablets under the glasses',
    'rf26d1.hourglasses', 'A mark in wax is permanent; a learned weight keeps changing with every trial.'),
  part('the law', 'sand', 'sand', 'weber',
    'the heaps of sand are the learned responses and the brass brackets across them the widths at half height, 0.526, 0.975 and 1.277 s, growing with the trained interval', 'heaps of sand along wooden time rules, brass brackets across them',
    'rf26d1.weber', 'Our heaps follow our parameters; the data\'s scalar law is cited, not fitted.'),
  part('patience', 'lantern', 'brass', 'window',
    'the lantern of orienting stays dark while the brass bead runs inside the gold strip, 0.434 to 1.719 s, and lights after it', 'a wooden rule, a gold strip, a brass bead, a lantern',
    'rf26d1.window', 'A real reset is a burst of activity in a network, not a lamp switched on.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void range; void SL; void TOP;
