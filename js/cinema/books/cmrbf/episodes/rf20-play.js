/**
 * Film rf20 of the CMRB foundations (book cmrbf), "Synapses, transmitters, habituation and the gated dipole": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf20) and coverage/s5.json; the
 * narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf20-values.js) from the
 * pods, store, wheels or dipole its scene draws. Captions stand 3.4 s apart (rf18's grid).
 *
 *   pods     spike to conductance in six steps; calcium's +132 mV; glutamate near 0 mV, GABA near −75 mV        (ch20.A.1)
 *   quanta   quanta; ten sites at 0.3: 3.0, 2.10, 0.0282, 0.2668, 0.4830; Poisson 2.3026; uneven pods 1.70         (A.2)
 *   average  CV 0.4830 … 0.0153 for 1 … 1000 synapses; a share per spike averages to S·y (0.2406, 0.2453 → 0.25)   (A.3)
 *   wheel    dy/dt = A(B − y) − Sy; y* = AB/(A + S), T* = ABS/(A + S); the six signals; 0.8571 at S = 6            (B.1)
 *   step     1 → 3 → 1: 0.5, 1.5, 0.75, 0.25, 0.5, rates 4 and 2; A = 0.1: 0.0909 … 0.0909                       (B.2)
 *   closed   y(t) exact; 0.5, 0.2838, 0.2546, 0.2501; RK4 0.254579; 90 percent refilled after 2.0149            (B.3)
 *   twins    the dipole; ON = A²B(S₁ − S₂)/((A + S₁)(A + S₂)); 0.2667, 0.25, 0.0833                               (D.1)
 *   rebound  OFF = f(I)(y₂ − y₁); ratio f(I)/A; RK4 0.25 then 0.0338; decay 1.50, 2.00, 4.00; no stores, none   (D.2)
 *   relief   relief, afterimages; I = 0 gives 0.0000; rebound > ON when f(I) > A; the model's claim                  (D.3)
 *   flood    novelty rebound ABCJ(CΔI − A)/…; 0.25, −0.125; reset in ART                                            (E.1)
 *   weirs    f = [w − Γ]⁺; 0.3333, 0.5, 0.2667, 0.1667, 0.05; peak 1.000 with 0.5000; under- and overarousal       (E.2)
 *   dials    the hold: Make a rebound
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, framesOf } from './rf06-play.js';
import * as V from './rf20-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const PODS = fr([-4.0, -0.3, 0.2], 3.9); const ONEW = fr([-3.85, -0.4, 0.2], 3.9); const TWIN = fr([-3.9, -0.5, 0.25], 4.1);
const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({
  pods: { o: PODS, p: BOARD }, quanta: { o: PODS, p: BOARD }, average: { o: PODS, p: BOARD }, wheel: { o: ONEW, p: BOARD }, step: { o: ONEW, p: BOARD },
  closed: { o: ONEW, p: BOARD }, twins: { o: TWIN, p: BOARD }, rebound: { o: TWIN, p: BOARD }, relief: { o: TWIN, p: BOARD }, flood: { o: TWIN, p: BOARD },
  weirs: { o: TWIN, p: BOARD }, dials: { o: TWIN }, coda: { o: TWIN },
});
export const PAT = Object.freeze({
  pods: 'osssop', quanta: 'oosppp', average: 'ppspp', wheel: 'osspps', step: 'opoppo', closed: 'spspo', twins: 'oossps', rebound: 'ospppo',
  relief: 'oopo', flood: 'ospso', weirs: 'opposp', dials: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
/**
 * Labels follow the phone's frame: a label on the board (x > −1.9) shows while a phone frames the board, a label beside the
 * objects while it frames the objects, neither while it frames the slate; eased over the 0.8 s before each change.
 */
export function frameWeights(sc, obj = OBJ[sc.id], pat = PAT[sc.id]) {
  const fs = framesOf(sc, obj, pat); const kind = (v) => (v === obj.p ? 'p' : v === obj.o ? 'o' : 's');
  return (l, k) => { const i = fs.findIndex(([t]) => t > l); const cur = kind((i < 0 ? fs.at(-1) : fs[i - 1])[1]) === k ? 1 : 0; if (i < 0) return cur; const nxt = kind(fs[i][1]) === k ? 1 : 0; const u = Math.min(1, Math.max(0, (l - (fs[i][0] - 0.8)) / 0.8)); return cur + (nxt - cur) * u * u * (3 - 2 * u); };
}
export function gateLabelsBy(sets, play, obj = OBJ, pat = PAT) {
  return Object.fromEntries(Object.entries(sets).map(([id, st]) => {
    const sc = play.scenes.find((x) => x.id === id); if (!st.labels || !sc || !pat[id]) return [id, st];
    const w = frameWeights(sc, obj[id], pat[id]);
    return [id, { ...st, labels: (l, end) => st.labels(l, end).map((x) => (x ? { ...x, alpha: (x.alpha ?? 1) * w(l, x.at[0] > -1.9 ? 'p' : 'o') } : x)) }];
  }));
}
export const gateLabels = (sets, play) => gateLabelsBy(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const R = V.RELEASE; const AV = V.AVERAGE; const W = V.WHEEL; const ST = V.STEP; const CL = V.CLOSED; const TW = V.TWINS; const FL = V.FLOOD; const WR = V.WEIRS;
const EX = 'our example: A = B = 1';
/** An exact value without trailing zeros (1.5000 → 1.5): no more digits than it has. */
const tz = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
const DX = 'our example: f(w) = w, A = B = 1';

export const PLAY = Object.freeze(keyed({
  id: 'rf20',
  title: 'Synapses, transmitters, habituation and the gated dipole',
  scenes: [
    sc({ id: 'pods', title: 'Seed pods on a branch', model: 'standard physiology; the pods are a picture', beats: [
      B('A spike reaching a terminal releases transmitter: a chemical synapse.', 'chemical synapse'),
      B('Calcium channels open; calcium\'s Nernst level, +132 mV (rf18), drives it in.'),
      B('Calcium makes vesicles fuse; transmitter crosses a cleft about 20 nm wide.'),
      B('It opens receptor channels: a conductance with its own reversal level.'),
      B('Glutamate\'s channels reverse near 0 mV, GABA\'s near −75 mV.'),
      B('The board: how often a gust drops 0 to 10 seeds, by the binomial.'),
    ] }),
    sc({ id: 'quanta', title: 'Gusts and seeds', model: 'our example: ten sites, p = 0.3; our gusts, a fixed draw', beats: [
      B('Transmitter leaves in packets, one vesicle each: quanta.', 'quantal release'),
      B(`Ten sites, each releasing with probability ${V.P_REL} at every spike.`, 'release probability'),
      B(`Independent sites give a binomial: mean np = ${R.mean}, variance ${R.variance}.`),
      B(`P(0) = 0.7¹⁰ = ${R.p0}; P(3) = ${R.p3}; spread over mean ${R.cv}.`),
      B(`Poisson: P(0) = e^(−m), so 10% failures mean m = ${R.failures}.`),
      B(`Uneven pods, five at 0.1, five at 0.5: mean ${R.uneven.mean}, variance ${R.uneven.variance}.`),
    ] }),
    sc({ id: 'average', title: 'Many branches', model: 'our example: A = B = 1, spikes at a steady rate', beats: [
      B('Sum N independent synapses: the mean grows like N, the spread like √N.'),
      B(`Spread over mean for N = 1, 10, 100, 1000: ${AV.cv.join(', ')}.`),
      B('Each spike uses a share f of the store; spikes come at rate r.', 'transmitter store'),
      B(`f 0.1 at rate 30: y averages ${AV.avg1}; f 0.05 at rate 60: ${AV.avg2}.`),
      B(`Small shares at high rates tend to ${AV.smooth}: use = S·y, S = f·r.`),
    ] }),
    sc({ id: 'wheel', title: 'A cistern turning a wheel', model: EX, beats: [
      B('A store y refills toward B at rate A; a signal S spends S·y.'),
      B('dy/dt = A(B − y) − Sy: the medium-term memory law.', 'medium-term memory'),
      B('Steady state: y* = AB/(A + S), and the output T = Sy.', 'gated signal'),
      B(`y* for S = 0 … 99: ${W.y.map(tz).join(', ')}.`),
      B(`T* = ABS/(A + S): ${W.T.map(tz).join(', ')}.`),
      B(`Doubling S from 3 to 6 lifts T* only from ${tz(W.T[3])} to ${W.T6}.`),
    ] }),
    sc({ id: 'step', title: 'The wheel surges and slows', model: EX + '; the signal steps 1, 3, 1', beats: [
      B(`S steps 1 → 3 while y is still ${tz(W.y[2])}: T leaps to ${tz(ST.v[1])}.`, 'overshoot and undershoot'),
      B(`Then the store drains and T settles at ${tz(ST.v[2])}: habituation.`, 'habituation'),
      B(`Back to 1 with y at ${tz(W.y[3])}: T dips to ${tz(ST.v[3])}, recovers to ${tz(ST.v[4])}.`),
      B(`At constant S, y relaxes at rate A + S: ${tz(ST.up)} up, ${tz(ST.down)} down.`),
      B(`A slow refill, A = 0.1: ${ST.slow.join(', ')}; rates ${tz(ST.up01)}, ${tz(ST.down01)}.`),
      B('A slowly refilling gate reports changes far more than levels.'),
    ] }),
    sc({ id: 'closed', title: 'The exact way down', model: EX + '; S = 3 from y = 0.5', beats: [
      B('For constant S: y(t) = y* + (y₀ − y*) e^(−(A + S)t).'),
      B(`y(0.5), y(1), y(2) = ${CL.y.slice(1).join(', ')}, from 0.5 at S = 3.`),
      B(`RK4 at step 0.01 gives ${CL.rk4} at t = 1; the formula, ${CL.exact}.`),
      B(`Signal off after S = 3: 90% refilled after ln 7.5 = ${CL.rec}.`, 'spontaneous recovery'),
      B('Slower than activities, faster than learned weights: a middle memory.'),
    ] }),
    sc({ id: 'twins', title: 'Twin cisterns on one axle', model: DX, beats: [
      B('Two opponent channels share a tonic arousal I: a gated dipole.', 'gated dipole'),
      B('The ON channel also receives a phasic input J.', 'phasic input'),
      B('Each has its own gate; the net output is f(I + J)y₁ − f(I)y₂.', 'tonic arousal'),
      B('At steady state ON = A²B(S₁ − S₂)/((A + S₁)(A + S₂)).'),
      B(`(I, J) = (0.5, 1), (1, 2), (3, 2): ON ${TW.on.join(', ')}.`),
      B('High arousal saturates both gates: the same J parts them less.'),
    ] }),
    sc({ id: 'rebound', title: 'The axle swings back', model: DX, beats: [
      B('Switch J off: both channels get f(I), yet y₁ is still below y₂.', 'antagonistic rebound'),
      B('OFF = f(I)(y₂ − y₁) = ABf(I)(S₁ − S₂)/((A + S₁)(A + S₂)).'),
      B(`So OFF/ON = f(I)/A: rebounds ${TW.rebound.join(', ')}; ratios ${TW.ratio.map((x) => x.replace(/\.?0+$/, '')).join(', ')}.`),
      B(`RK4 of both gates at (1, 2): ${TW.simReb[1]} at offset, ${TW.later} a unit later.`),
      B(`It fades at rate A + f(I): measured ${TW.simDecay.join(', ')}.`),
      B('No stores, y₁ = y₂ = B: after offset f(I)B − f(I)B = 0.'),
    ] }),
    sc({ id: 'relief', title: 'Relief and afterimages', model: DX, beats: [
      B('Offsets give opposites: relief, negative afterimages, motion aftereffects.'),
      B(`A rebound needs arousal: with I = 0 it is ${TW.noArousal}.`),
      B('The rebound beats the ON response exactly when f(I) > A.'),
      B('That these come from such gates is the model\'s claim (c04, c11).'),
    ] }),
    sc({ id: 'flood', title: 'A flood on the common pipe', model: 'our example: A = B = C = 1, I = 1, J = 2', beats: [
      B('Keep J on and let arousal jump by ΔI: a novelty rebound.', 'novelty rebound'),
      B('f = Cw: OFF = ABCJ(CΔI − A)/((A + CI)(A + C(I + J))).'),
      B(`ΔI = 2 gives ${FL.v[0]}; ΔI = 0.5 gives ${FL.v[1]}: no rebound.`),
      B('Only CΔI > A reverses the winner; a weaker surprise halves ON here.'),
      B('In ART an arousal burst resets the active category this way (c09).'),
    ] }),
    sc({ id: 'weirs', title: 'Weirs on the feeds', model: 'our example: Γ = 1, J = 1, A = B = 1', beats: [
      B('A weir in each channel: f(w) = [w − Γ]⁺, zero below Γ.'),
      B(`I = 0.5, 1, 1.5, 2, 4 give ON ${WR.on.join(', ')}.`, 'Inverted U'),
      B('Below Γ the OFF channel is dry; above, both stores drain and ON falls.'),
      B(`Peak at I = Γ: a scan finds ${WR.peakI}, with ON ${WR.peakOn}, a corner.`),
      B(`Underaroused at 0.5: J must pass ${WR.thr}; then J = 3 gives ${WR.big[0]}.`),
      B(`Overaroused at 2, J = 3 gives only ${WR.big[1]}. Moods: the book's hypothesis.`),
    ] }),
    sc({ id: 'dials', title: 'Make a rebound', model: 'our hold: f(w) = w, B = 1', hold: { at: 13.6, id: 'dials' }, beats: [
      B('Your turn: dials set arousal I, phasic input J and refill rate A.'),
      B('First make a rebound bigger than the ON response.'),
      B('Then make a setting with no rebound at all.'),
      B('The law you will meet: rebound over ON equals f(I)/A.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: a store a signal uses up. Ground: slow modulators set I.', 'neuromodulator'),
      B('Next: rf21, learning rules and why they converge.'),
      B('Prepares c02, c04, c11, c15 and c18.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard physiology and mathematics in our own words: the steps from spike to postsynaptic conductance, quanta and the binomial and Poisson models of release, averaging many synapses, the medium-term memory law dy/dt = A(B − y) − Sy, its steady state, overshoot, habituation, undershoot and recovery, its exact solution, the gated dipole, its ON response, antagonistic and novelty rebounds and its Inverted U, worked from our own synthesis; W. Gerstner, W. M. Kistler, R. Naud and L. Paninski, Neuronal Dynamics (open online), 3.1 Synapses, for synapses as conductances with reversal potentials near 0 and −75 mV and short-term depression as a share of the store used at each spike; J. Quastel, The binomial model in fluctuation analysis of quantal neurotransmitter release (Biophysical Journal 1997, open abstract), for release from sites of unequal probability being a compound binomial, not a simple one; S. Grossberg, Neural models of normal and abnormal behavior (Progress in Brain Research 1999, open from Boston University), for the dipole\'s five parts (arousal, a signal function, habituative gates, competition, a rectified output) and that an underaroused dipole has a raised threshold yet overreacts above it; Wikipedia (CC BY-SA 4.0), Quantal neurotransmitter release (a quantum is one vesicle); how the shown things are built: Wikipedia (CC BY-SA 4.0), Water wheel (an undershot wheel is driven by water striking its lowest paddles), Weir (flow over a crest grows with the head above it) and Dehiscence (botany) (a pod splits along a seam as it dries)',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch3.S1.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores synapse.js and rf20-film.js and the cmrb cores gate.js and dipole.js, from the pods, store, wheels or dipole the scene draws. Ours: the parameters A = B = 1, the ten sites at 0.3, the uneven pods, the spike rates and shares, the arousal and phasic inputs and the weirs\' crest; our gusts are a fixed draw. The pods, cistern, wheels and weirs are pictures; their breaks are said on screen. The mapping of the Inverted U onto moods and of rebounds onto relief and afterimages is the book\'s hypothesis, said so.',
});

export const CAST = Object.freeze([
  part('quantal release', 'seed pod', 'leaf', 'pods',
    'ten pods on a branch; at each gust each drops its seed with probability 0.3, so the seeds per gust follow the binomial: mean 3.0, variance 2.10, none at all in 0.0282 of gusts', 'green pods on a wooden branch, seeds and a stone wall with doors',
    'rf20.pods', 'Pods are not refilled within a spike\'s interval, while vesicles are partly reloaded; and real sites differ (uneven pods keep the mean 3.0 but give variance 1.70).'),
  part('the transmitter gate', 'water wheel', 'water', 'wheel',
    'the cistern holds the store y, refilled by its spring toward B; the sluice lifts with the signal S; the flow down the flume is S y and turns the wheel: 0.5 at S = 1, a leap to 1.5 at the step to 3, then 0.75', 'a cistern, its spring, an iron sluice, a wooden flume and an undershot wheel',
    'rf20.wheel', 'Outflow from a real cistern grows with the square root of its depth, not in proportion to it; the law S y is use in proportion to supply.'),
  part('the gated dipole', 'yoke', 'wood', 'twins',
    'two cisterns push one axle opposite ways, the ON flume on the front wheel and the OFF flume on the back; while J runs the needle shows 0.25 ON at (1, 2); when J stops the fuller OFF store wins and the needle swings back by 0.25', 'two stores, two wheels on one iron axle, a needle on a dial',
    'rf20.twins', 'In the model the channels compete by inhibition and their outputs are rectified rates; the shared axle only pictures a difference.'),
  part('novelty and the Inverted U', 'weir', 'stone', 'flood',
    'a sudden lift of both sluices drives the axle back when CΔI > A (0.25 at ΔI = 2, none at 0.5); stone weirs set the crest Γ = 1 below which no water passes, so ON peaks at I = 1.000 with 0.5000', 'stone weir crests in the sluice frames',
    'rf20.flood', 'Flow over a real weir grows as the head to the power 3/2; the model\'s [w − Γ]⁺ grows in proportion to it.'),
]);
