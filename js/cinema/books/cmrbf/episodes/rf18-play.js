/**
 * Film rf18 of the CMRB foundations (book cmrbf), "The membrane: ions, potentials and the membrane equation": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf18) and
 * coverage/s5.json; the narration is in our own words from the station's synthesis. Every number in a caption is computed
 * (./rf18-values.js) from the conductances, levels or concentrations its scene draws. Captions stand 3.4 s apart (rf17's grid).
 *
 *   cistern    charge, current, voltage, Ohm's law; the 10 μm sphere: 795.8 MΩ, 10 pA lifts it 7.96 mV       (ch18.A.1)
 *   film       capacitance; 12.57 pF; 100 mV takes 7.843 × 10⁶ ions, 2.22 × 10⁻⁵ of the potassium inside     (A.2)
 *   charging   Kirchhoff to C dV/dt = −V/R + I; τ = RC = 10.0 ms; 0.6321, 0.9502, 6.93 ms; RK4 0.632121      (A.3)
 *   tray       diffusion against drift; Boltzmann to Nernst; RT/F 26.73 mV, 61.5 mV per tenfold              (B.1)
 *   ions       E_K −89.1, E_Na +66.6, E_Cl −88.6, E_Ca +132.3; outside K 20 mM: −52.0; the reversal potential (B.2, B.3)
 *   compromise conductance; the weighted average −35.00, −23.33, −0.69; rest −69.6 by GHK (the first dive)     (C, preview)
 *   drain      three branches to the membrane equation; inputs times V; τ 10.00, 3.33, 1.11, 0.48 ms          (D.1)
 *   divide     shunting: 35.00, 23.33, 14.00; alone 0.00; 28.00, 31.11 toward 35.00                           (D.2)
 *   below      hyperpolarising: −53.33 against −46.67; alone −80.00; −10.00 … 43.33                           (D.2)
 *   dials      the hold: Divide, don't subtract (Eᵢ = −70, a rise of 23.33 mV, then both ×4)
 *   columns    x = V − Eₗ; A, B = 70, C = 0 or 20; bounded in [−C, B]; x* 0.5000 … ; rates 2, 3, 4, 6         (E.1, E.2)
 *   network    jars on one tray: (0.2000, 0.4000, 0.2000) and (0.2439, 0.4878, 0.2439); uncoupled to the brim  (E.3)
 *   cable      the space constant: 500 and 1000 μm; 0.368, 0.607 at 500 μm; the second dive                    (E.3)
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf18-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const CIS = fr([-3.9, -0.45, 0.3], 3.9); const SHEET = fr([-3.9, -0.45, 0.3], 3.6); const TRAY = fr([-3.9, -0.65, 0.3], 3.6);
const WIDE = fr([-3.65, -0.50, 0.3], 4.6); const JARS = fr([-3.9, -0.60, 0.3], 3.9); const TROUGH = fr([-3.9, -0.70, 0.3], 4.1); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({
  cistern: { o: CIS, p: BOARD }, film: { o: SHEET, p: BOARD }, charging: { o: CIS, p: BOARD }, tray: { o: TRAY, p: BOARD }, ions: { o: TRAY, p: BOARD },
  compromise: { o: WIDE, p: BOARD }, drain: { o: WIDE, p: BOARD }, divide: { o: WIDE, p: BOARD }, below: { o: WIDE, p: BOARD }, dials: { o: WIDE },
  columns: { o: JARS, p: BOARD }, network: { o: JARS, p: BOARD }, cable: { o: TROUGH, p: BOARD }, coda: { o: CIS },
});
export const PAT = Object.freeze({
  cistern: 'oosooo', film: 'oopso', charging: 'sspopp', tray: 'oospsp', ions: 'ppopo', compromise: 'osopoo', drain: 'osspp',
  divide: 'oopoop', below: 'ooops', dials: 'oooo', columns: 'ossspp', network: 'osopo', cable: 'ospoo', coda: 'ooo',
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
const SP = V.SPHERE; const CH = V.CHARGE; const NE = V.NERNST; const AV = V.AVERAGE; const GH = V.GHK; const DR = V.DRAIN; const HY = V.HYPER;
const CE = V.CELL; const NT = V.NET; const CA = V.CABLE;

export const PLAY = Object.freeze(keyed({
  id: 'rf18',
  title: 'The membrane: ions, potentials and the membrane equation',
  scenes: [
    sc({ id: 'cistern', title: 'A cistern with a tap and a leak', model: 'our example: a cell of radius 10 μm, Rm 10 kΩ·cm² (typical)', beats: [
      B('Charge is what electric forces push; each ion carries whole units of it.', 'charge'),
      B('Current is charge crossing each second: the tap\'s flow.', 'current'),
      B('Voltage is energy per unit charge: the height of the water.'),
      B('Ohm\'s law: a steady current I through resistance R needs V = IR.', 'Ohm\'s law'),
      B(`A sphere 10 μm in radius resists with ${SP.Rin} MΩ.`),
      B(`So a steady 10 pA lifts it ${SP.dV10} mV: where leak equals tap.`),
    ] }),
    sc({ id: 'film', title: 'Charge on a thin sheet', model: 'our example: the same sphere, Cm 1 μF/cm² (typical)', beats: [
      B('A capacitor: two conductors parted by an insulator. Charge Q = CV.', 'capacitance'),
      B('A membrane is one: salt water, a sheet of fat, salt water.'),
      B(`The sphere's capacitance is ${SP.C} pF: the cistern's floor area.`),
      B(`100 mV takes ${SP.Q} C: only ${SP.ions} ions.`),
      B(`Of ${SP.Kions} potassium ions inside, ${SP.frac} cross.`),
    ] }),
    sc({ id: 'charging', title: 'The cistern fills toward its level', model: 'our example: τ = Rm Cm = 10 ms', beats: [
      B('Kirchhoff: charge is kept, so what the tap brings fills or leaks.'),
      B('I = C dV/dt + V/R, so C dV/dt = −V/R + I.'),
      B(`τ dV/dt = −V + RI with τ = RC = ${CH.tau} ms.`, 'time constant RC'),
      B(`From rest, V = RI(1 − exp(−t/τ)): ${CH.at1} at τ, ${CH.at3} at 3τ.`),
      B(`Half the rise comes at τ ln 2 = ${CH.half} ms, at any size.`),
      B(`RK4 at steps of 0.1 ms gives ${CH.rk4}; exactly, ${CH.exact}.`),
    ] }),
    sc({ id: 'tray', title: 'Marbles crossing a gate', model: 'potassium 140 mM inside, 5 mM outside (typical), 37 °C', beats: [
      B('Potassium crowds the inside: jostling carries more out than in. Diffusion.'),
      B('Each crossing leaves charge behind, and the tilt pulls ions back: drift.'),
      B('Flow stops where the two balance, long before the crowds even out.'),
      B('At balance, Boltzmann: inside/outside = exp(−zFE/RT).'),
      B('Take logarithms: E = (RT/zF) ln(outside/inside), the Nernst potential.', 'Nernst potential'),
      B(`At 37 °C, RT/F = ${NE.rtf} mV: ${NE.decade} mV for each tenfold ratio.`),
    ] }),
    sc({ id: 'ions', title: 'Four ions, four tilts', model: 'typical concentrations, outside and inside (external), 37 °C', beats: [
      B(`Potassium ${NE.K} mV; sodium ${NE.Na} mV.`),
      B(`Chloride ${NE.Cl} mV: a negative charge flips the sign.`),
      B(`Calcium ${NE.Ca} mV: two charges, so half the tilt, ${NE.decadeCa} mV per tenfold.`),
      B(`Raise outside potassium from 5 to 20 mM: its level moves to ${NE.K20} mV.`),
      B('A current g(V − E) changes sign at E: the reversal potential.', 'reversal potential'),
    ] }),
    sc({ id: 'compromise', title: 'Pipes to two levels', model: 'our example: leak g = 1 at −70 mV, excitation at 0 mV', beats: [
      B('Channels side by side add: conductance g = 1/R, open paths summed.', 'conductance'),
      B('Each open branch pulls V toward its own E, as hard as its g.'),
      B('Zero total current: V* = Σ g E / Σ g, a weighted average.'),
      B(`Excitation 1, 2 and 100 against the leak: ${AV.V.join(', ')} mV.`),
      B(`Permeabilities 1 : 0.05 : 0.45 give ${GH.rest} mV: the resting potential.`, 'resting potential'),
      B('The Goldman-Hodgkin-Katz equation gives it; the first dive works it out.', 'Goldman-Hodgkin-Katz equation'),
    ] }),
    sc({ id: 'drain', title: 'A second tap and a second drain', model: 'leak gₗ = 1 at −70 mV, excitation at 0 mV, τ = 10 ms', beats: [
      B('Three branches: leak, excitation and inhibition, each a conductance and an E.'),
      B('C dV/dt = −gₗ(V − Eₗ) − gₑ(V − Eₑ) − gᵢ(V − Eᵢ).', 'membrane equation'),
      B('Expand it: the terms −gₑV and −gᵢV are inputs times the voltage.'),
      B('An open channel joins the cell to a battery; it injects no fixed current.'),
      B(`Stronger input, faster cell: τ = ${DR.tauEff.join(', ')} ms.`),
    ] }),
    sc({ id: 'divide', title: 'Division, not subtraction', model: 'Eᵢ = Eₗ = −70 mV, Eₑ = 0, gₗ = 1', beats: [
      B('Shunting inhibition: a drain whose pipe ends at the rest line.', 'shunting inhibition'),
      B(`Rise from rest: 70gₑ/(1+gₑ+gᵢ) = ${DR.dep[0]} mV for gₑ = 1, gᵢ = 0.`),
      B(`gᵢ = 1 gives ${DR.dep[1]}; gᵢ = 3 gives ${DR.dep[2]}: divided, not subtracted.`),
      B(`Inhibition alone moves the resting cell ${DR.alone} mV: silent, yet it works.`),
      B(`Scale both by 2, then 4: ${DR.scaled[0]}, then ${DR.scaled[1]} mV.`),
      B(`Large inputs: 70gₑ/(gₑ + gᵢ) = ${DR.limit} mV. Only the ratio counts.`),
    ] }),
    sc({ id: 'below', title: 'A drain below the rest line', model: 'Eᵢ = −90 mV; leak and excitation as before', beats: [
      B('Hyperpolarising inhibition: the drain\'s pipe ends below rest, at −90 mV.', 'hyperpolarising inhibition'),
      B(`With gₑ = gᵢ = 1: ${HY.V} mV, against ${HY.Vshunt} for shunting.`),
      B(`Alone it pulls the cell to ${HY.alone} mV: it subtracts as well as divides.`),
      B(`gₑ = 0, 1, 2, 4 (gᵢ = 1): ${HY.hyper.join(', ')} mV.`),
      B('Shunting can shrink a response but never reverse it; this can silence it.'),
    ] }),
    sc({ id: 'dials', title: 'Divide, don\'t subtract', model: 'our hold: leak gₗ = 1 at −70 mV, excitation at 0 mV', hold: { at: 13.6, id: 'dials' }, beats: [
      B('Your turn: three dials set gₑ, gᵢ and Eᵢ on the cistern.'),
      B('First find the Eᵢ at which inhibition alone moves the cell 0 mV.'),
      B(`Then choose gₑ and gᵢ so the rise from rest is ${V.HOLDV.target} mV.`),
      B('Then both scale by four: the rise nears 70gₑ/(gₑ + gᵢ).'),
    ] }),
    sc({ id: 'columns', title: 'The cistern becomes a jar of mercury', model: 'Eₗ = −70, Eₑ = 0, Eᵢ = −70 or −90 mV', beats: [
      B('Measure from rest, x = V − Eₗ, and divide by C.'),
      B('dx/dt = −Ax + (B − x)E − (x + C)J: the shunting equation.'),
      B(`B = Eₑ−Eₗ = ${CE.B} mV; C = Eₗ−Eᵢ = ${CE.C0} or ${CE.C1} mV.`),
      B('The rate points inward at both walls, so x stays in [−C, B].'),
      B(`x* = (BE−CJ)/(A+E+J); J = 0, 1, 2, 4: ${CE.x0.join(', ')}.`),
      B(`With C = 0.5: ${CE.x1.join(', ')}; rates ${CE.rates.join(', ')}.`),
    ] }),
    sc({ id: 'network', title: 'Jars on one tray', model: 'A = B = 1', beats: [
      B('Each jar: its own input fills it, every other input presses it down.'),
      B('At rest xᵢ = BIᵢ/(A+I): a share of a total below B.'),
      B(`Inputs 1, 2, 1: ${NT.x1.join(', ')}; total ${NT.t1}.`),
      B(`Ten times more: ${NT.x10.join(', ')}; total ${NT.t10}. Ratios kept.`),
      B(`Uncoupled jars, inputs 1, 10, 100: ${NT.unc.join(', ')}. All near the brim.`),
    ] }),
    sc({ id: 'cable', title: 'A trough of cisterns', model: 'Rm 10 kΩ·cm², Ri 100 Ω·cm (typical), a steady input', beats: [
      B('A dendrite leaks along its length: steady voltage fades as exp(−x/λ).'),
      B('λ = √(Rm d/(4 Ri)) is the space constant.', 'space constant'),
      B(`Diameter 1 μm: λ = ${CA.thin} μm. Diameter 4 μm: ${CA.thick} μm.`),
      B(`500 μm along, ${CA.at500} of the voltage remains; in the thick one, ${CA.at500thick}.`),
      B('Where an input lands changes its weight. Two dives: rest, and real shunting.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: a membrane is a leaky tank. Ground: its law is shunting.'),
      B('Next: rf19, the action potential of Hodgkin and Huxley.'),
      B('Prepares c02, c03, c06 and c14.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard physics and mathematics in our own words: charge, current, Ohm\'s law and capacitance, the passive membrane as a leaky capacitor and its time constant, the Nernst potential from the Boltzmann factor, reversal potentials, parallel conductances and their weighted average, the membrane equation with shunting and hyperpolarising inhibition, its translation into the shunting equation, the shunting network and the space constant, worked from our own synthesis; W. Gerstner, W. M. Kistler, R. Naud and L. Paninski, Neuronal Dynamics (open online), 1.3 Integrate-and-fire models and 2.1 Equilibrium potential, for the RC circuit and its 10 ms time constant and for the Nernst potential, whose potassium value at room temperature is why our film states 37 °C; Michigan State University open neuroscience text, The membrane at rest, for permeabilities about 1 : 0.04 : 0.4 setting rest near −65 mV with its own concentrations; how a cistern is built: Wikipedia (CC BY-SA 4.0), Cistern (a stone foot, fed by an inlet pipe; ours is drawn as an open column so its level shows)',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch2.S1.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations core membrane.js, cmrb\'s shunting.js and the station\'s own computations, from the conductances, levels or concentrations the scene draws. External values, labelled on screen: typical mammalian concentrations (K 5/140, Na 145/12, Cl 110/4, Ca 2/0.0001 mM), Rm 10 kΩ·cm², Cm 1 μF/cm², Ri 100 Ω·cm, body temperature 37 °C. The 10 μm sphere, the leak at −70 mV, the conductances and the inputs are examples. The cistern\'s height is the voltage, its floor area the capacitance: the water slosh and weight play no part.',
});

export const CAST = Object.freeze([
  part('the RC membrane', 'cistern', 'water', 'cistern',
    'a cistern with a glass wall filled by a tap and drained by a leak low on its side: its height is the voltage, the tap the current, the leak a resistance; it settles where leak equals tap, 7.96 mV for 10 pA through 795.8 MΩ', 'the water in the glass-walled cistern and its surface',
    'rf18.cistern', 'Water has weight and momentum and sloshes when the tap opens; a membrane\'s voltage has neither, and settles without overshoot.'),
  part('capacitance', 'salt', 'salt', 'film',
    'two heaps of salt grains, one each side of a thin glass sheet; the charge that sets 100 mV is a film of grains on the sheet\'s two faces, 7.843 × 10⁶ ions, 2.22 × 10⁻⁵ of the potassium inside', 'salt grains in two heaps and a film on the glass',
    'rf18.cistern', 'A heap of salt is mostly neutral matter; the drawn film shows only the few charges that do the work, so it exaggerates how many move.'),
  part('the Nernst balance', 'tray', 'glass', 'tray',
    'a glass tray on a brass hinge, glass marbles crowded on its inner half crossing a gate; each crossing tilts it more until the tilt holds them back, the pointer stopping at the computed −89.1 mV', 'a glass tray and glass marbles on a stone stand',
    'rf18.tray', 'Marbles do not repel one another, yet charge separation is what builds the tilt; and real crossings are a few in a hundred thousand, far fewer than drawn.'),
  part('the weighted average', 'reservoir', 'stone', 'compromise',
    'a cistern joined to a low drain at the rest line and a raised stone basin at 0 mV: the level settles at the conductance-weighted average, −35.00, −23.33, −0.69 mV for excitation 1, 2, 100', 'stone basins on stone columns and brass pipes',
    'rf18.drain', 'The basin pours by gravity at a rate set by its pipe, but a real branch drives current by the voltage difference alone; the basin never runs dry, as a real reversal potential is kept by pumps.'),
  part('shunting against hyperpolarising inhibition', 'drain', 'brass', 'divide',
    'a second drain pipe whose mouth is level with the rest line: it takes nothing at rest and drains in proportion to the rise, dividing it, 35.00 to 23.33 to 14.00 mV; moved below rest to −90 it also subtracts', 'brass drain pipes with iron valve wheels',
    'rf18.drain', 'Where the drain sits on a long dendrite decides how much it divides; one cistern has no length, so it cannot show distal inhibition barely reaching the soma.'),
  part('the shunting network', 'mercury', 'mercury', 'network',
    'three jars of mercury on one brass tray, each raised by its own input and pressed by the others\', settling at 0.2000, 0.4000, 0.2000 and at 0.2439, 0.4878, 0.2439 for ten times the input, beside uncoupled jars near the brim', 'rf06\'s open mercury columns in stone cups, with brass rods and rings',
    'rf18.columns', 'A shared tray suggests a fixed amount of fluid shared out, yet the total B I/(A + I) is not conserved: it grows toward B as the input grows.'),
]);
