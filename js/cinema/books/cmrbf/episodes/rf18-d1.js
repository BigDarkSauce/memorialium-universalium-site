/**
 * Deep dive rf18d1 of the CMRB foundations (book cmrbf), "The resting compromise" (plan section 4, rf18 dive 1;
 * coverage/s5.json ch18.C.1 to C.3), branching from rf18's scene `tray`. A brass bar hung on iron springs from brackets at the
 * ions' reversal potentials: the Goldman-Hodgkin-Katz equation with chloride inverted, −69.6 at rest, +51.1 at a spike's peak,
 * −89.1 with potassium alone (springs); the weighted average of parallel conductances proved between its extremes, −35.00,
 * −23.33, −0.69, and where the springs' linear average parts from GHK (average); the pump that keeps the anchors, a steady
 * state and not an equilibrium (pump). Every value is computed by membrane.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, springBar, sbY } from './rf18-kit.js';
import { slate } from './rf07-sets.js';
import { G, A } from '../palettes/kit.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf18-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say } from './rf18-sets.js';
import * as V from './rf18-values.js';

export { PROOFS } from './rf18-rigor.js';
const M = V.M; const GH = V.GHK; const NE = V.NERNST; const fmt = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const FRAME = fr([-3.9, -0.6, 0.2], 4.1); const COILS = fr([-3.8, -0.45, 0.2], 3.7); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ springs: { o: FRAME, p: BOARD, q: COILS }, average: { o: FRAME, p: BOARD, q: COILS }, pump: { o: FRAME, p: BOARD, q: COILS } });
export const PAT = Object.freeze({ springs: 'osqqpq', average: 'ssoqpq', pump: 'oqspo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(keyed({
  id: 'rf18d1',
  title: 'The resting compromise',
  scenes: [
    sc({ id: 'springs', title: 'A bar on three springs', model: 'typical concentrations (external), 37 °C; permeabilities ours', beats: [
      B('Potassium, sodium and chloride all cross: no single ion is at balance.'),
      B('Rest is where the total current is zero: the Goldman-Hodgkin-Katz equation.', 'Goldman-Hodgkin-Katz equation'),
      B('Chloride enters inverted: inside on top, outside below, for its negative charge.'),
      B(`Permeabilities 1 : 0.05 : 0.45 give ${GH.rest} mV: rest, near potassium.`, 'resting potential'),
      B(`Sodium ×400 at a spike's peak, 20: ${GH.peak} mV, near sodium.`),
      B(`Potassium alone gives ${GH.konly} mV: its own Nernst potential.`),
    ] }),
    sc({ id: 'average', title: 'Springs average, logarithms do not', model: 'our example: leak g = 1 at −70 mV, excitation at 0 mV', beats: [
      B('Branches of conductance g and battery E: C dV/dt = −Σ g(V − E).'),
      B('V* = Σ gE/Σ g: weights g/Σg, never negative, summing to one.'),
      B('So V* lies between the smallest and the largest open E.'),
      B(`Excitation 1, 2, 100 against the leak: ${V.AVERAGE.V.join(', ')} mV.`),
      B('However strong, excitation never carries V past 0 mV, its own E.'),
      B(`Springs average linearly: ${GH.linear} mV, where GHK gives ${GH.rest}.`),
    ] }),
    sc({ id: 'pump', title: 'A slow hand re-winds the anchors', model: 'our estimate: the 10 μm sphere, one spike\'s minimum charge', beats: [
      B('At rest potassium leaks out and sodium in, all the time.'),
      B('The pump spends one ATP to carry three sodium out, two potassium in.'),
      B('It keeps the anchors\' heights, the gradients; its own current is small.'),
      B('A steady state: fluxes constant and balanced. Not an equilibrium: fluxes nonzero.'),
      B(`Unpumped, a tenth of the K⁺ goes within about ${GH.spikesAbout} spikes, at most.`),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------
const ES = [NE.EV.K, NE.EV.Na, NE.EV.Cl];
const TK = [{ V: -90, say: '−90' }, { V: -45, say: '−45' }, { V: 0, say: '0' }, { V: 45, say: '+45' }];
const SAY = { y: TOP + 2.85 };
/** The bar's height for permeabilities: GHK (the true law) or the linear average of the reversal potentials. */
const ghkOf = (pNa) => M.ghk(M.IONS, { ...V.PERM, Na: pNa });
const springsSet = set('sp', (l) => {
  const b = beatOf(l, T6); const pNa = b === 4 ? 0.05 + (20 - 0.05) * go(l, T6[4] + 0.3, 1.6) : 0.05; const konly = b >= 5;
  const v = konly ? M.ghk(M.IONS, { K: 1 }) : b >= 1 ? ghkOf(pNa) : -40 + 30 * Math.exp(-l) * Math.cos(5 * l);
  const ks = konly ? [1, 0, 0] : [1, pNa, V.PERM.Cl];
  const curvePts = range(61).map((i) => { const p = 0.01 * 2000 ** (i / 60); return [i / 60, 0.85 + (0.9 * ghkOf(p)) / 100]; });
  return [
    floor('sp-floor'), ...springBar('sp-sb', ES, ks, v, { ticks: TK }),
    ...plotBoard('sp'), baseLine('sp-base'), curve('sp-zero', [[0, 0.85], [1, 0.85]], { straight: true, thick: 0.005 }),
    curve('sp-ghk', curvePts, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [{ id: 'sp-pt', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(Math.log(pNa / 0.01) / Math.log(2000), 0.85 + (0.9 * ghkOf(pNa)) / 100, 1, 0.05)], radius: 0.045, g: 14 }] : []),
    say('sp-r0', `the bar reads ${fmt(v, 1)} mV`, 0, SAY),
    say('sp-r1', konly ? 'only the potassium spring left' : `springs: K 1, Na ${fmt(pNa, 2)}, Cl 0.45`, 1, SAY),
    ...slate('sp-pf', l, T6, [[1, 'Σ GHK currents = 0'], [2, 'V = (RT/F) ln(N/D)'], [2, 'N = pₖKₒ + pₙₐNaₒ + pCl Clᵢ'], [2, 'D = pₖKᵢ + pₙₐNaᵢ + pCl Clₒ'], [3, `1 : 0.05 : 0.45 → ${GH.rest}`], [4, `pₙₐ = 20 → ${GH.peak}`], [5, `K alone → ${GH.konly}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('anchors', 'brackets at Eₖ −89.1, Eₙₐ +66.6, ECl −88.6', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('slant', 'outer springs slant: only their up-down pull counts', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 11.2, 11.8, 13.6, 13.9) }),
  lab('curve', 'gold: rest as sodium\'s permeability grows, 0.01 to 20', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

const averageSet = set('av', (l) => {
  const b = beatOf(l, T6); const g = b === 3 ? [1, 2, 100][Math.min(2, Math.floor((l - T6[3]) / 1.1))] : b === 4 ? 100 : 1;
  const lin = b >= 5; const v = lin ? GH.linearV : M.steadyV([[1, -70], [g, 0]]);
  const Es = lin ? ES : [-70, 0, -70]; const ks = lin ? [V.PERM.K, V.PERM.Na, V.PERM.Cl] : [1, g, 0];
  return [
    floor('av-floor'), ...springBar('av-sb', Es, ks, v, { ticks: TK }),
    ...plotBoard('av'), baseLine('av-base', { base: TOP + 1.95 }),
    bars('av-v', lin ? [GH.restV, GH.linearV].map((x) => 0.016 * x) : V.AVERAGE.VV.map((x, i) => (b >= 3 && (b > 3 || [1, 2, 100].indexOf(g) >= i) ? 0.016 * x : 0)), { thick: 0.14, g: 120, base: TOP + 1.95, material: 'thread', tint: '#e0b04a' }),
    say('av-r0', lin ? `GHK ${GH.rest};  springs ${GH.linear} mV` : `excitation g = ${g}: ${fmt(v, 2)} mV`, 0, SAY),
    say('av-r1', lin ? 'the same permeabilities, two laws' : 'leak −70, excitation 0', 1, SAY),
    ...slate('av-pf', l, T6, [[0, 'C dV/dt = −Σ gₖ (V − Eₖ)'], [1, 'V* = Σ gₖEₖ / Σ gₖ'], [2, 'Eₖ ≤ M:  V* ≤ M Σg/Σg = M'], [3, `−70/(1 + g): ${V.AVERAGE.V.join(', ')}`], [4, '∂V*/∂gⱼ = (Eⱼ − V*)/Σ g'], [5, `linear ${GH.linear},  GHK ${GH.rest}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'bars hang below 0 mV: the bar\'s readings', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

/** At steady state each leak equals the pump's flux of that ion: 3 Na out and 2 K in a cycle, so leaks K out 2, Na in 3. */
const NA_OUT = 3; const K_IN = 2; const PUMP = [K_IN, NA_OUT, NA_OUT, K_IN];
const pumpSet = set('pm', (l) => {
  const b = beatOf(l, T5); const sag = b >= 4 ? go(l, T5[4] + 0.3, 2.0) : 0; const wind = b >= 1 && b < 4 ? 0.5 + 0.5 * Math.sin(3 * l) : 0;
  const Es = [NE.EV.K + 40 * sag, NE.EV.Na - 40 * sag, NE.EV.Cl]; const v = M.steadyV([[1, Es[0]], [0.05, Es[1]], [0.45, Es[2]]]);
  return [
    floor('pm-floor'), ...springBar('pm-sb', Es, [1, 0.05, 0.45], v, { ticks: TK }),
    { id: 'pm-hand', kind: 'slab', material: 'brass', channel: 1, pos: [-4.7, sbY(Es[0]) + 0.12 + 0.05 * wind, -0.15], size: [0.22, 0.05, 0.05], g: 10, float: 'a brass key turning the potassium bracket\'s screw' },
    { id: 'pm-screw', kind: 'bar', material: 'brass', channel: 1, a: [-4.7, sbY(Es[0]), -0.15], b: [-4.7, sbY(Es[0]) + 0.12, -0.15], thick: 0.02, g: 6 },
    ...plotBoard('pm'), baseLine('pm-base'),
    bars('pm-flux', PUMP.map((k) => 0.4 * k), { thick: 0.12, g: 100 }),
    say('pm-r0', b >= 4 ? 'no pump: the anchors slide together' : 'the key re-winds the potassium anchor', 0, SAY),
    say('pm-r1', b >= 4 ? `about ${GH.spikesAbout} spikes: a tenth of K⁺` : 'bars: leaks K 2, Na 3; pump 3 Na, 2 K', 1, SAY),
    ...slate('pm-pf', l, T5, [[1, 'pump: 3 Na⁺ out, 2 K⁺ in'], [2, 'net: +1 charge out a cycle'], [3, 'steady: in = out, ≠ 0'], [4, `0.1 × ${V.SPHERE.Kions} / ${V.SPHERE.ions}`], [4, `= ${GH.spikes}: an upper estimate`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pump', 'a slow hand: the pump keeps the anchors\' heights', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard physics in our own words: the Goldman-Hodgkin-Katz voltage equation and why chloride enters inverted, rest as zero total current, the weighted average of parallel conductances and its bounds, the sodium-potassium pump and a steady state that is not an equilibrium, worked from our own synthesis; Michigan State University open neuroscience text, The membrane at rest (permeabilities about 1 : 0.04 : 0.4 setting rest near −65 mV, the pump moving three sodium out and two potassium in, gradients that would run down without it); W. Gerstner and others, Neuronal Dynamics (open online), 2.1 Equilibrium potential (rest between Eₖ and Eₙₐ, leaks balanced by pumps); how a spring balance is built: Wikipedia (CC BY-SA 4.0), Spring scale (a spring fixed at one end, Hooke\'s linear law, equally spaced marks)',
  href: 'https://openbooks.lib.msu.edu/neuroscience/chapter/the-membrane-at-rest/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Concentrations are typical values (external) and vary between cells; the permeabilities 1 : 0.05 : 0.45 and 20 at a spike\'s peak are examples. Every value is computed by membrane.js; the springs\' linear average is shown beside GHK because the two differ.',
});
export const ANCHORS = G('Spring balance', A('screw', 'a brass screw fixing one spring\'s end at a height'), A('key', 'a brass key turning a screw to re-wind a bracket'));
export const CAST = Object.freeze([
  part('the resting compromise', 'spring', 'brass', 'springs',
    'a brass bar hung on three iron springs from brackets at Eₖ, Eₙₐ and ECl; the stiffest spring, potassium, holds the bar near itself: GHK puts it at −69.6 mV, +51.1 with sodium ×400, −89.1 with potassium alone', 'the brass bar, brackets and iron springs on wooden posts',
    'rf18d1.springs', 'Springs average linearly while the real law is a logarithm of concentrations, so the bar\'s numbers drift from GHK by several millivolts.'),
  part('the weighted average', 'ruler', 'wood', 'average',
    'the wooden scale beside the bar, read with two brackets, the leak at −70 and excitation at 0: the bar settles at −70/(1 + g), −35.00, −23.33, −0.69 mV, never above 0', 'the wooden scale and its chalk marks',
    'rf18d1.springs', 'A spring pulls with a force, a branch with a current; the bar has mass and would bob, while a voltage settles without overshoot.'),
  part('the pump', 'key', 'brass', 'pump',
    'a brass key that slowly re-winds the potassium bracket: without it the anchors slide together and the gradients run down, within about 4500 spikes (an upper estimate, at the least charge each) draining a tenth of a small cell\'s potassium', 'a brass key on the bracket\'s screw',
    'rf18d1.springs', 'The pump is a small current source inside the membrane, not a hand from outside; it also pushes the bar a few millivolts itself.'),
  part('a steady state', 'spring', 'iron', 'pump',
    'the springs held taut by the re-wound brackets: currents of potassium and sodium flow all the time and balance, a steady state rather than an equilibrium in which every flux is zero', 'the iron springs under constant tension',
    'rf18d1.springs', 'A taut spring stores energy and moves nothing, while the resting membrane spends energy every second to keep its fluxes balanced.'),
]);

export const SETS = Object.freeze(gl({ springs: springsSet, average: averageSet, pump: pumpSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
