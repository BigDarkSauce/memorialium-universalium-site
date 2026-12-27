/**
 * Film rf19 of the CMRB foundations (book cmrbf), "The action potential: Hodgkin and Huxley": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf19) and coverage/s5.json; the
 * narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf19-values.js) from
 * the pulse, current or row of patches its scene draws. Captions stand 3.4 s apart (rf18's grid).
 *
 *   turnstiles  the gating variable; dm/dt = α(1 − m) − βm; m∞ and τ; at −65 mV 0.0529 0.5961 0.3177, 0.237 8.516 5.459 ms (ch19.A.1)
 *   powers      m³h and n⁴ as independent gates; 0.125, 0.0625; a step to 0 mV: m 0.342 against m³ 0.054; inactivation (A.2)
 *   clamp       the voltage clamp; α = m∞/τ, β = (1 − m∞)/τ; αₘ's removable gap at −40 mV, limit 1.000000              (A.3)
 *   sluice      the four equations, constants external; rest −65.00, gates 0.0530 0.5960 0.3177; excitable          (B.1)
 *   spike       a 1 ms pulse of 20: 40.5 mV at 1.53 ms, 1.18 ms above 0, trough −76.2; h and n; both currents at the peak (B.2)
 *   traps       threshold 6.92 by bisection; 0.9×, 1.1×, 3×: −59.65, 37.3, 40.6; all-or-none; a steep boundary, no true separatrix (C.1)
 *   duration    13.28, 6.92, 3.86, 2.35, 2.24 for 0.5 … 10 ms; charges 6.64 … 22.40                                (C.1)
 *   refractory  second pulses: none at 2-4 ms; about 270, 107.0, 43.6, 23.5, 7.8; h 0.207, n 0.636 at 5 ms           (C.2)
 *   wave        twelve patches: frozen gates fade (−57.3, −64.6), live gates fire 37.0 to 37.4 mV, a patch every 0.34 ms (C.3)
 *   bucket      HH rates 55.1 … 108.6 Hz, rheobase 6.25; a train appears while rest is stable (at 8 both);   (D.1)
 *               rest unstable only from 9.78, a Hopf bifurcation
 *   block       at 80 no crossing of 0 mV, yet swings −64.4 to −9.7; they die near 155: depolarisation block   (D.1)
 *   lif         the LIF interval derived; 33.6, 63.0 Hz (Euler 63.0), 327.5; ceiling 500 Hz                          (D.2)
 *   rates       a population of thresholds 10-20 mV: 7.2, 18.4, 31.9, 64.3 Hz against one cell; timing              (D.3)
 *   dials       the hold: Find the threshold (one spike within 5 percent of 6.92, then a second 10 ms later)
 *   coda        Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf19-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const BANK = fr([-3.85, -0.55, 0.3], 4.0); const CIS = fr([-3.85, -0.6, 0.3], 4.4); const TRAPS = fr([-3.9, -1.1, 0.3], 3.7);
const ROW = fr([-3.85, -1.2, 0.3], 4.1); const BUCK = fr([-3.85, -0.85, 0.3], 3.6); const BOARD = fr([-0.6, -0.40, -0.1], 3.0); const BOARD2 = fr([-0.45, -0.40, -0.1], 2.8);
export const OBJ = Object.freeze({
  turnstiles: { o: BANK, p: BOARD2 }, powers: { o: BANK, p: BOARD2 }, clamp: { o: BANK, p: BOARD2 }, sluice: { o: CIS, p: BOARD }, spike: { o: CIS, p: BOARD },
  traps: { o: TRAPS, p: BOARD }, duration: { o: ROW, p: BOARD }, refractory: { o: ROW, p: BOARD }, wave: { o: ROW, p: BOARD },
  bucket: { o: BUCK, p: BOARD }, block: { o: BUCK, p: BOARD }, lif: { o: BUCK, p: BOARD }, rates: { o: ROW, p: BOARD }, dials: { o: TRAPS }, coda: { o: BUCK },
});
export const PAT = Object.freeze({
  turnstiles: 'osspoo', powers: 'osppo', clamp: 'ospp', sluice: 'ossoo', spike: 'popops', traps: 'sppoo', duration: 'pppo',
  refractory: 'ooppso', wave: 'oopoo', bucket: 'oppopp', block: 'pppo', lif: 'ssspoo', rates: 'oppso', dials: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const G = V.GATES; const SP = V.SPIKE; const TR = V.TRAPS; const RF = V.REFR; const WV = V.WAVE; const RT = V.RATES; const LF = V.LIF; const PP = V.POP;
const SQUID = 'squid-axon rates and constants of 1952 (external)';

export const PLAY = Object.freeze(keyed({
  id: 'rf19',
  title: 'The action potential: Hodgkin and Huxley',
  scenes: [
    sc({ id: 'turnstiles', title: 'Banks of turnstiles', model: SQUID, beats: [
      B('A voltage-gated channel opens or shuts as the voltage changes.', 'voltage-gated channel'),
      B('Gating variable m: the share of gates open. Shut ones open at α.', 'gating variable'),
      B('dm/dt = α(1−m) − βm = α − (α+β)m: a decay law.'),
      B('Steady state m∞ = α/(α + β); time constant τ = 1/(α + β).', 'steady state and time constant of a gate'),
      B(`At −65 mV: m∞ ${G.m65}, h∞ ${G.h65}, n∞ ${G.n65}.`),
      B(`τ: m ${G.tm65}, h ${G.th65}, n ${G.tn65} ms. m is ${G.fastest} times faster.`),
    ] }),
    sc({ id: 'powers', title: 'Three gates in a row', model: SQUID, beats: [
      B('Sodium conducts when three m gates and the h gate are open: ḡm³h.', 'activation'),
      B(`Independent gates multiply: m = 0.5 gives m³ = ${G.half3}; n⁴ = ${G.half4}.`),
      B(`0.1 ms into a step to 0 mV: m is ${V.STEPS.m[0]} along, m³ ${V.STEPS.m3[0]}.`),
      B(`Depolarisation shuts h: h∞ = ${G.h0} at 0 mV. That is inactivation.`, 'inactivation'),
      B('The powers were fitted in 1952, long before channel proteins were seen.'),
    ] }),
    sc({ id: 'clamp', title: 'Holding the wall still', model: SQUID, beats: [
      B('A voltage clamp holds V fixed and measures the current it must supply.'),
      B('At fixed V each gate relaxes as one exponential: fit m∞ and τ.'),
      B('Then α = m∞/τ and β = (1 − m∞)/τ, voltage by voltage.'),
      B(`αₘ reads 0/0 at −40 mV; its limit is ${G.amLimit} per ms.`),
    ] }),
    sc({ id: 'sluice', title: 'A sluice and a drain', model: SQUID, beats: [
      B('Put the gated conductances into the membrane equation of rf18.'),
      B('C dV/dt = I − ḡNa m³h(V−ENa) − ḡK n⁴(V−EK) − ḡL(V−EL).', 'Hodgkin-Huxley equations'),
      B('ENa = +50 mV, EK = −77 mV; ḡNa 120, ḡK 36 mS/cm².'),
      B(`With no input it rests at ${V.REST.v} mV, gates ${V.REST.m}, ${V.REST.h}, ${V.REST.n}.`),
      B('Push it up: m opens, sodium enters, V rises, m opens more.'),
    ] }),
    sc({ id: 'spike', title: 'The cistern floods and drains', model: 'our pulse: 20 μA/cm² for 1 ms', beats: [
      B(`A 1 ms pulse of 20 μA/cm²: peak ${SP.peak} mV, ${SP.tPeak} ms in.`),
      B(`Above 0 mV for ${SP.width} ms; the trough, ${SP.trough} mV, lies below rest.`),
      B(`The fall: h shuts sodium (${SP.h1} to ${SP.h3}); n opens potassium.`),
      B(`Both flow at once: at the peak, sodium ${SP.INa} in; potassium ${SP.IK} out.`),
      B(`So sodium brings ${SP.ratio} times the least charge that lifts the membrane.`),
      B('The peak stays below ENa and the trough above EK: averages again.'),
    ] }),
    sc({ id: 'traps', title: 'A trap that springs', model: 'our pulses: 1 ms long, from rest', beats: [
      B('Threshold: the least 1 ms pulse whose spike crosses 0 mV.', 'threshold'),
      B(`Bisection, thirty halvings of the bracket: ${TR.thr} μA/cm².`),
      B(`At 0.9 times it peaks at ${TR.peaks[0]}; 1.1 times, ${TR.peaks[1]}; 3 times, ${TR.peaks[2]}.`),
      B('Below, a bump; above, a full spike of nearly one height.', 'all-or-none'),
      B('No fixed voltage: a steep boundary in the gates, not a true separatrix.', 'separatrix'),
    ] }),
    sc({ id: 'duration', title: 'Slow pushes and quick ones', model: 'our pulses from rest, 0.5 to 10 ms long', beats: [
      B(`Pulses of 0.5, 1, 2, 5, 10 ms need ${V.SD.amp.join(', ')}.`),
      B(`Their charges: ${V.SD.charge.join(', ')} nC/cm².`),
      B('A slow push leaks away, and the slow gates raise the bar meanwhile.'),
      B('Brief pulses come closest to a fixed threshold of charge.'),
    ] }),
    sc({ id: 'refractory', title: 'Traps half re-set', model: 'our pulses: 20 μA/cm² for 1 ms, then a second', beats: [
      B('After a spike, a second 1 ms pulse: how strong must it be?'),
      B('At 2, 3 or 4 ms, none up to 400 fires: absolutely refractory.', 'refractory period'),
      B(`At 5 ms about ${RF.five} (an estimate); 6 ms, ${RF.six}; 8 ms, ${RF.eight}.`),
      B(`At 10 ms, ${RF.ten}; at 15 ms, ${RF.fifteen}, near the resting ${TR.thr}.`),
      B(`At 5 ms h is ${SP.h5} (rest ${V.REST.h3}); n is ${SP.n5} (rest ${V.REST.n3}).`),
      B('Fewer sodium doors, more potassium open: the bar is raised, then relaxes.'),
    ] }),
    sc({ id: 'wave', title: 'A row of traps', model: 'our model: twelve patches joined by 2 mS/cm²', beats: [
      B('A passive cable, as in rf18, shrinks a voltage along its length.'),
      B(`Gates frozen: patch two peaks at ${WV.p2} mV, patch six at ${WV.p6}.`),
      B(`Gates live: patches one to ten fire, peaks ${WV.lo} to ${WV.hi} mV.`),
      B(`A new patch fires every ${WV.gap} ms: regenerated, not passed on.`),
      B('It cannot run backward: the patch behind is refractory.'),
    ] }),
    sc({ id: 'bucket', title: 'A bucket that tips', model: SQUID, beats: [
      B(`A steady 6 μA/cm²: ${RT.few6} spikes in 300 ms, then rest: ${RT.at(6)} Hz.`),
      B(`6.5 gives ${RT.at(6.5)} Hz; 10, ${RT.at(10)}; 20, ${RT.at(20)}; 40, ${RT.at(40)}.`, 'firing-rate curve'),
      B(`The least current for a train, the rheobase: ${RT.rheo} μA/cm².`, 'rheobase'),
      B('Rate jumps 0 to 55 Hz: a train appears while rest is still stable.'),
      B(`At ${RT.bi.I}: from rest it fires ${RT.bi.hz} Hz; near its steady state it rests.`),
      B(`Rest itself turns unstable only at ${RT.hopf} μA/cm²: a Hopf bifurcation.`, 'Hopf bifurcation'),
    ] }),
    sc({ id: 'block', title: 'Swings that die', model: SQUID + '; the last 200 ms of 1 s', beats: [
      B(`At 80 the count is ${RT.at(80)} Hz, yet V swings ${RT.swing[80].lo} to ${RT.swing[80].hi} mV.`),
      B('That count is of crossings of 0 mV: here the swings stay below.'),
      B(`Near 155 they die; at 160 V rests at ${RT.swing[160].lo}: depolarisation block.`, 'depolarisation block'),
      B('Two variables keep these onsets and ends: FitzHugh-Nagumo, the second dive.', 'FitzHugh-Nagumo'),
    ] }),
    sc({ id: 'lif', title: 'The bucket as a rule', model: 'our example: τ 10 ms, θ 15 mV, dead time d 2 ms', beats: [
      B('Integrate-and-fire: τ dV/dt = −V + RI; at θ, a spike and reset.', 'integrate-and-fire'),
      B('From 0, V = RI(1 − e^(−t/τ)) reaches θ at τ ln(RI/(RI − θ)).'),
      B('Add the dead time d: interval T = d + τ ln(RI/(RI − θ)).'),
      B(`RI = 16 mV gives ${LF.hz[2]} Hz; 20, ${LF.hz[3]}; an Euler run, ${LF.sim20}.`),
      B(`RI = 150 gives ${LF.hz[6]} Hz; the ceiling is 1/d = ${LF.ceiling} Hz.`),
      B('It never blocks and never jumps: the bucket\'s limits are its own.'),
    ] }),
    sc({ id: 'rates', title: 'Many buckets', model: 'our example: thresholds spread evenly from 10 to 20 mV', beats: [
      B('A rate: spikes a second of one cell, or of many in a moment.', 'rate coding'),
      B(`Spread thresholds: RI 12, 14, 16, 20 give ${PP.hz[1]}, ${PP.hz[2]}, ${PP.hz[4]}, ${PP.hz[6]} Hz.`),
      B(`One cell at θ 15: ${PP.one[1]}, ${PP.one[2]}, ${PP.one[4]}, ${PP.one[6]}. The crowd smooths it.`),
      B('That smooth curve is the signal function of the rate laws of c02.'),
      B('Rates lose timing: synchrony and coincidence need spikes (c10).'),
    ] }),
    sc({ id: 'dials', title: 'Find the threshold', model: 'our hold: pulses on the resting cell', hold: { at: 13.6, id: 'dials' }, beats: [
      B('Your turn: dials set a pulse\'s strength and length, and a second pulse.'),
      B(`First fire one spike with a 1 ms pulse within 5% of ${V.HOLDV.thr}.`),
      B('Then a second pulse 10 ms later must fire again: find how strong.'),
      B('At 4 ms no second pulse up to 400 fires at all.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: a spike is a trap that re-sets. Ground: its law is gates.'),
      B('Next: rf20, synapses, transmitters and the gated dipole.'),
      B('Prepares c02, c10, c14 and c20.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard physiology and mathematics in our own words: gating variables and their steady states and time constants, independent gates and the powers m³h and n⁴, inactivation, the voltage clamp, the Hodgkin-Huxley equations, the shape of a spike and the overlap of its sodium and potassium currents, threshold by bisection, all-or-none, the strength-duration relation, refractoriness, regeneration along a row of patches, firing rates, the rheobase and depolarisation block, the leaky integrate-and-fire interval and rates as population averages, worked from our own synthesis; W. Gerstner, W. M. Kistler, R. Naud and L. Paninski, Neuronal Dynamics (open online), 2.2 Hodgkin-Huxley model, for the gating equation x₀ = α/(α + β), τ = 1/(α + β), the jump of the gain function (type II), and that brief pulses fire by their charge; Michigan State University open neuroscience text, Action potentials, for potassium opening as sodium inactivates (the two overlap), the refractory periods and why a spike does not run backward; the rate functions and constants: Hodgkin and Huxley 1952 in the modern convention, via Wikipedia (CC BY-SA 4.0), Hodgkin-Huxley model; how the shown things are built: Wikipedia (CC BY-SA 4.0), Rain gauge (a pivoted collector under a funnel that tips at a preset amount) and Mousetrap (a bar under spring tension on a wooden block, held by a trip)',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch2.S2.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations core spike.js and the station\'s own computations (rf19-film.js; the slow values of rf19-table.js, which a test recomputes), from the pulse, current or patches the scene draws. External: the squid-axon rate functions and constants (gNa 120, gK 36, gL 0.3 mS/cm², ENa +50, EK −77, EL −54.387 mV, C 1 μF/cm²). Ours: the pulses, the row of patches and its coupling, the integrate-and-fire constants and the spread of thresholds. The 5 ms refractory threshold depends on the step (273.7 at 0.01 ms, about 272 at 0.001) and is said as about 270. The turnstiles, sluice, traps and bucket are pictures; their breaks are said on screen.',
});

export const CAST = Object.freeze([
  part('gating variables', 'turnstile', 'brass', 'turnstiles',
    'three banks of eight brass turnstiles, m, h and n, each gate open by the computed fraction: at −65 mV 0.0529, 0.5961 and 0.3177 of them stand open, and a step to 0 mV flips m within a quarter millisecond while h and n follow over milliseconds', 'brass turnstiles on stone sills on wooden piers',
    'rf19.turnstiles', 'Each real gate flickers at random while the banks move smoothly: the equations describe the share of a crowd, not one gate.'),
  part('the spike', 'sluice gate', 'water', 'spike',
    'the membrane cistern of rf18 with a raised basin at +50 mV whose valve opens as sodium\'s ḡm³h and a drain to −77 mV whose wheel grows with potassium\'s ḡn⁴: the level floods to 40.5 mV and drains to −76.2 mV, both flows running together at the peak', 'the cistern\'s water, the raised basin and the drain',
    'rf19.sluice', 'The valves here are turned by hand in the picture; in the membrane the voltage itself turns them, and nothing in a cistern says why a computer must take tiny steps.'),
  part('threshold and refractoriness', 'mousetrap', 'iron', 'traps',
    'iron spring bar traps on a stone ledge: a push of 0.9 times threshold leaves one set, 1.1 and 3 times spring it with nearly the same force (37.3 and 40.6 mV); after a spike a slow hand re-sets them, and a half-set trap needs 107.0 at 6 ms', 'iron spring bars, hinges and trips on wooden blocks',
    'rf19.traps', 'A trap\'s trigger is fixed, while a membrane\'s threshold depends on how the push arrives: a 10 ms push needs 22.40 nC/cm², a 1 ms push 6.92.'),
  part('firing rate', 'tipping bucket', 'wood', 'bucket',
    'a rain gauge\'s tipping bucket under a brass funnel: the faster the flow the more tips a second, 55.1 Hz at 6.5 μA/cm² up to 108.6 at 40; at 8 the cell fires from rest yet rests when started near its steady state, and rest turns unstable only at 9.78', 'wooden buckets on a pivoted wooden beam',
    'rf19.bucket', 'A bucket starts tipping slowly and never jams, while the cell\'s trains start at 55 Hz and, at strong currents, its swings shrink below 0 mV and die near 155.'),
]);
