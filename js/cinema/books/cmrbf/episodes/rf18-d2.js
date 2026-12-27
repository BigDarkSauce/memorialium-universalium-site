/**
 * Deep dive rf18d2 of the CMRB foundations (book cmrbf), "Where shunting is real" (plan section 4, rf18 dive 2;
 * coverage/s5.json ch18.D.3), branching from rf18's scene `drain`. A hewn stone trough of twelve small cisterns, a dendrite
 * with its soma the wide one at the end: a tap far out and a drain at the soma, on the path, at the input or beyond it, the
 * share of the soma's rise kept computed by our compartment chain (trough); GABA-A as a chloride channel whose reversal sits
 * near rest, and chloride loading that lifts Eᵢ until inhibition alone excites yet still divides (gaba); what one compartment
 * leaves out and what survives (limits). Every value is computed by rf18-film.js and membrane.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, trough, troughDrain, troughTap, tgX } from './rf18-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { G, A } from '../palettes/kit.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf18-play.js';
import { beatOf } from './rf14-sets.js';
import { say, apparatus } from './rf18-sets.js';
import * as V from './rf18-values.js';

export { PROOFS } from './rf18-rigor.js';
const M = V.M; const SH = V.SHUNT; const LO = V.LOAD; const D = V.DEND; const fmt = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TROUGH = fr([-3.9, -1.0, 0.3], 4.2); const WIDE = fr([-3.7, -0.8, 0.3], 4.6); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ trough: { o: TROUGH, p: BOARD }, gaba: { o: WIDE, p: BOARD, q: fr([-3.3, -0.8, 0.3], 5.0) }, limits: { o: TROUGH, p: BOARD } });
export const PAT = Object.freeze({ trough: 'oooopo', gaba: 'oosqo', limits: 'oospo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const CHAIN = `our chain: 12 compartments, length constant ${SH.L} of them, input at the 8th`;

export const PLAY = Object.freeze(keyed({
  id: 'rf18d2',
  title: 'Where shunting is real',
  scenes: [
    sc({ id: 'trough', title: 'A trough of cisterns', model: CHAIN, beats: [
      B('A real neuron is long: model a dendrite as a trough of cisterns.'),
      B(`Neighbours share water through the trough: a length constant of ${SH.L} cisterns.`, 'space constant'),
      B('A tap far out, the input, lifts the soma (the wide cistern) a little.'),
      B(`A drain at the soma keeps ${SH.shares[0]} of that lift; on the path, ${SH.shares[1]}.`),
      B(`At the input itself ${SH.shares[2]}; beyond it, ${SH.shares[3]}: it barely reaches.`),
      B('An open drain shortens the trough\'s reach too: shunting is local.', 'shunting inhibition'),
    ] }),
    sc({ id: 'gaba', title: 'A chloride drain near the rest line', model: 'our example: gₑ = gᵢ = 1, leak at −70 mV', beats: [
      B('The brain\'s common inhibitory receptor, GABA-A, is a chloride channel.'),
      B('In mature neurons its reversal sits near rest: shunting in the strict sense.'),
      B(`Chloride loading lifts Eᵢ: −70, −60, −50 give rises ${LO.dep.join(', ')} mV.`),
      B(`Alone it now lifts the cell ${LO.alone[1]}, then ${LO.alone[2]} mV: it excites.`),
      B(`Yet beside excitation it still divides: ${LO.dep[2]} is below ${LO.none} mV.`),
    ] }),
    sc({ id: 'limits', title: 'What one cistern leaves out', model: CHAIN, beats: [
      B('One cistern holds no spikes: its conductances are fixed or driven from outside.'),
      B('Conductances that open with voltage make the spike: rf19, next.'),
      B('What survives length and drift: the voltage stays a weighted average.'),
      B('Inputs still multiply the voltage, and activity stays between the extremes.'),
      B('What changes: the numbers A, B and C, and whether inhibition divides.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------
const EXC = D.exc; const INH = D.inh; const N = D.n;
const base = V.chainV([EXC]);
const umax = Math.max(...base.map((v) => v + 70));
const levelsOf = (syn) => V.chainV(syn).map((v) => (0.85 * (v + 70)) / umax);
const SAY = { y: TOP + 2.55 };
const place = (l) => { const b = beatOf(l, T6); if (b === 3) return l < T6[3] + 1.7 ? 0 : 3; if (b === 4) return l < T6[4] + 1.7 ? 7 : 11; if (b === 5) return 0; return null; };
const troughSet = set('tg', (l) => {
  const b = beatOf(l, T6); const at = place(l); const syn = at === null ? [EXC] : [EXC, { ...INH, at }]; const lv = b >= 2 ? levelsOf(syn) : range(N).map(() => 0.02);
  const k = at === null ? -1 : V.PLACES.indexOf(at);
  return [
    floor('tg-floor'), ...trough('tg-tg', lv, { surf: true }), ...troughTap('tg-tap', EXC.at, N, b >= 2, l),
    ...(at !== null ? troughDrain('tg-dr', at, N, true, l) : []),
    { id: 'tg-soma', kind: 'text', text: 'soma', pos: [tgX(0, N) - 0.2, TOP + 0.02, 0.62], height: 0.12, font: 'mono', material: 'chalk', channel: 3, g: 50 },
    ...plotBoard('tg'), baseLine('tg-base'),
    bars('tg-share', V.SHUNT.sharesV.map((s, i) => (b >= 3 && (b === 5 || i <= Math.max(0, k)) ? 1.5 * s : 0)), { thick: 0.16, g: 120, material: 'thread', tint: '#e0b04a' }),
    curve('tg-one', [[0, 1.5], [1, 1.5]], { straight: true, material: 'brass', thick: 0.006 }),
    say('tg-r0', k >= 0 ? `drain at cistern ${at + 1}: soma keeps ${SH.shares[k]}` : b >= 2 ? 'tap at the 8th cistern' : 'twelve cisterns, the soma first', 0, SAY),
    say('tg-r1', b >= 3 ? 'bars: soma, path, input, beyond' : 'the trough joins their feet', 1, SAY),
    ...slate('tg-pf', l, T6, [[1, 'gₗ(Vᵢ − Eₗ) + gₐ(2Vᵢ − Vᵢ₋₁ − Vᵢ₊₁)'], [1, '  + Σ g(Vᵢ − E) = 0'], [1, `gₐ = ${D.ga}:  λ = ${SH.L} cisterns`], [3, `kept: ${SH.shares[0]},  ${SH.shares[1]}`], [4, `kept: ${SH.shares[2]},  ${SH.shares[3]}`], [5, 'a drain shortens λ near it']], { h: 0.15 }),
  ];
}, (l) => [
  lab('path', 'on the path: between the input and the soma', [-3.9, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 12.3, 12.9, 13.9, 14.2) }),
]);

const gabaEI = (l) => { const b = beatOf(l, T5); if (b === 2) return [-70, -60, -50][Math.min(2, Math.floor((l - T5[2]) / 1.1))]; return b >= 3 ? -50 : -70; };
const gabaSet = set('gb', (l) => {
  const b = beatOf(l, T5); const EI = gabaEI(l); const alone = b === 3; const gE = alone ? 0 : 1; const v = M.steadyV([[1, -70], [gE, 0], [1, EI]]);
  return [
    floor('gb-floor'), ...apparatus('gb', l, { gE, gI: 1, EI, Vnow: v }),
    ...plotBoard('gb'), baseLine('gb-base'),
    bars('gb-u', [...LO.depV.map((u) => 0.035 * u), 0.035 * Number(LO.none)], { thick: 0.14, g: 100, material: 'thread', tint: '#e0b04a' }),
    say('gb-r0', `Eᵢ = ${EI} mV, gₑ = ${gE}: ${fmt(v, 2)} mV`, 0, SAY),
    say('gb-r1', 'bars: Eᵢ −70, −60, −50; no inhibition', 1, SAY),
    ...slate('gb-pf', l, T5, [[0, 'GABA-A: a chloride pore'], [1, 'Eᵢ ≈ Eₗ: no current at rest'], [2, `u = (70 + (Eᵢ + 70))/3`], [3, `gₑ = 0: (Eᵢ + 70)/2 = ${LO.alone[2]}`], [4, `${LO.dep[2]} < ${LO.none}: still a divisor`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('drain', 'the chloride drain: its mouth at Eᵢ', [-2.3, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

const limitsSet = set('lm', (l) => {
  const b = beatOf(l, T5); const syn = [EXC, { ...INH, at: 0 }];
  const lv = levelsOf(syn);
  return [
    floor('lm-floor'), ...trough('lm-tg', lv, { surf: true }), ...troughTap('lm-tap', EXC.at, N, true, l), ...troughDrain('lm-dr', 0, N, true, l),
    ...plotBoard('lm'), baseLine('lm-base'),
    curve('lm-band', [[[0, 0.1], [1, 0.1]], [[0, 1.5], [1, 1.5]]], { straight: true, material: 'brass', thick: 0.006 }),
    curve('lm-v', range(N).map((i) => [i / (N - 1), 0.1 + 1.4 * ((V.chainV(syn)[i] + 70) / 70)]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    say('lm-r0', b >= 2 ? 'every cistern between −70 and 0 mV' : 'no spikes: fixed and driven channels', 0, SAY),
    say('lm-r1', 'gold: the voltage along the trough', 1, SAY),
    ...slate('lm-pf', l, T5, [[0, 'g fixed or driven: no spike'], [2, 'V* = Σ gE / Σ g, each cistern'], [3, 'min E ≤ V ≤ max E'], [4, 'A, B, C change with Eᵢ, place']], { h: 0.15 }),
  ];
}, (l) => [
  lab('band', 'brass lines: −70 and 0 mV, the extremes', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 13.6, 13.9) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard physiology in our own words: a dendrite as a chain of compartments and its length constant, where on a cell an inhibitory conductance acts, GABA-A as a chloride channel whose reversal sits near rest, chloride loading, what one compartment leaves out, worked from our own synthesis; W. Paulus and J. C. Rothwell, Membrane resistance and shunting inhibition (The Journal of Physiology 2016, open on PubMed Central), for inhibition on the path between an input and the soma, a chloride reversal about 10 mV from rest in cortical cells, and depolarising GABA; W. Gerstner and others, Neuronal Dynamics (open online), 3.2 Spatial structure: the cable equation, for the length constant and for open channels shortening it; how a trough is built: Wikipedia (CC BY-SA 4.0), Aqueduct (water supply) (channels of hewn stone sealed with plaster)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4865581/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The twelve-compartment chain (leak 1, coupling 6, input 1 at 0 mV on the 8th, drain 2 at −70 mV) is our model, labelled on screen, its steady states solved exactly by rf18-film.js and checked by relaxing the compartments; the chloride levels −60 and −50 mV are our examples of loading.',
});
export const ANCHORS = G('Aqueduct', A('trough', 'a hewn stone channel joining the cisterns\' feet'), A('basin', 'a raised stone basin holding one level'));
export const CAST = Object.freeze([
  part('distal against somatic inhibition', 'trough', 'stone', 'trough',
    'a hewn stone trough joining twelve small cisterns, the soma the wide one at its end; a tap on the 8th lifts the soma, and a drain keeps 0.60 of that lift at the soma, 0.70 on the path, 0.75 at the input, 0.98 beyond it', 'the stone trough with its plaster lining',
    'rf18d2.dendrite', 'Real dendrites branch and taper, so one level trough of equal cisterns gives the order of the effects, not their sizes in any real cell.'),
  part('GABA-A shunting', 'drain', 'brass', 'gaba',
    'a chloride drain whose mouth stands at Eᵢ: at the rest line it takes nothing alone and divides any rise, 23.33 for 35.00 mV', 'brass drain pipes with iron valve wheels',
    'rf18d2.dendrite', 'A drain only takes water out, but a chloride channel above rest pours charge in: the drain becomes a feed, which the picture can only show by swapping pipes.'),
  part('chloride loading', 'basin', 'stone', 'gaba',
    'the chloride level raised to −60 and −50 mV: the inhibitory branch now pours in by itself, 5.00 and 10.00 mV, yet beside excitation the rise, 30.00 mV, stays below 35.00', 'a raised stone basin on its column',
    'rf18d2.dendrite', 'A basin\'s level is set by a hand, while real chloride loading builds up slowly with the inhibition itself, so Eᵢ drifts during the very activity it shapes.'),
  part('a single compartment', 'cistern', 'water', 'limits',
    'each small cistern holds one voltage, a weighted average of the reversal levels that touch it, between −70 and 0 mV, with no spike, since its conductances are fixed or driven from outside', 'the water in the cisterns and the soma\'s surface',
    'rf18d2.dendrite', 'Water cannot fire: a cistern has nothing like the sodium channels that open with voltage and make a spike.'),
]);

export const SETS = Object.freeze(gl({ trough: troughSet, gaba: gabaSet, limits: limitsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void bP;
