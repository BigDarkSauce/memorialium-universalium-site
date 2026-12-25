// Energy reader, c2.u1 "Capturing Light": an inquiry lesson. The light reactions as a flow of
// matter and energy, then one electron followed from water to NADPH as a small state machine.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const light = {
  id: 'light', kind: 'process', title: 'The light reactions in the thylakoid membrane', layout: 'layered',
  epistemic: {
    represents: 'What happens in and across one thylakoid membrane when chlorophyll absorbs light, as the text describes it.',
    question: 'Where do the electron, the oxygen and the protons each come from, and where do they end up?',
    assumptions: ['The stages happen in the order the text gives them.', 'Light and water are supplied without limit.'],
    simplifications: ['Hundreds of antenna chlorophylls and several carrier proteins are drawn as single stages.', 'The return of the protons through ATP synthase, mentioned later in the text, is left to the unit on respiration.'],
    behaviour: 'illustrative',
    establishes: ['Which stage each product comes from: oxygen and some protons from water, more protons from the carrier chain, NADPH from photosystem I.', 'That every stage lies downstream of light or of water.'],
    cannot: ['Give rates, yields or how many photons a leaf needs: nothing here is counted.', 'Show the three-dimensional arrangement of the proteins in the membrane.', 'Explain why splitting water is chemically hard.'],
    check: ask('check', 'The diagram has no arrow from carbon dioxide. What should you conclude?', 0, [
      ['Carbon dioxide takes no part in the light reactions as the text describes them', 'Right: it enters only in the Calvin cycle, the next unit.'],
      ['The diagram is incomplete and carbon dioxide belongs at the start', 'This assumes photosynthesis is a single reaction. It would predict oxygen release stopping at once without carbon dioxide; the text ties oxygen to water.'],
    ]),
  },
  groups: [{ id: 'catch', title: 'Where light is absorbed', tone: 'c' }, { id: 'move', title: 'Where the electron moves', tone: 'b' }, { id: 'yield', title: 'What is left behind', tone: 'a' }],
  nodes: [
    node('antenna', 'Antenna chlorophylls', { group: 'catch', note: 'A photon is absorbed and its excitation is passed from neighbour to neighbour.', claims: ['k2'] }),
    node('water', 'Water', { group: 'move', note: 'Split by photosystem II to replace the lost electron.', claims: ['k4'] }),
    node('centre', 'Photosystem II centre', { group: 'catch', note: 'An electron is pulled away from a special pair of chlorophylls.', claims: ['k3'] }),
    node('oxygen', 'Oxygen', { group: 'yield', note: 'A by-product of splitting water.', claims: ['k5', 'k6'] }),
    node('chain', 'Chain of carriers', { group: 'move', note: 'The energised electron travels along it toward photosystem I.', claims: ['k7'] }),
    node('protons', 'Protons inside the thylakoid', { group: 'yield', note: 'Left by the split water and pumped in by the carriers.', claims: ['k5', 'k8'] }),
    node('ps1', 'Photosystem I', { group: 'catch', note: 'A second photon lifts the electron again.', claims: ['k9'] }),
    node('nadph', 'NADPH', { group: 'yield', note: 'NADP that has accepted the electron.', claims: ['k10'] }),
  ],
  edges: [
    edge('f1', 'antenna', 'centre', { label: 'excitation passed on' }),
    edge('f2', 'water', 'centre', { label: 'replacement electron' }),
    edge('f3', 'water', 'oxygen', { label: 'released' }),
    edge('f4', 'water', 'protons', { label: 'left inside' }),
    edge('f5', 'centre', 'chain', { label: 'energised electron' }),
    edge('f6', 'chain', 'protons', { label: 'pumped in' }),
    edge('f7', 'chain', 'ps1', { label: 'electron arrives' }),
    edge('f8', 'ps1', 'nadph', { label: 'handed to NADP' }),
  ],
};

const electron = {
  id: 'electron', kind: 'statechart', title: 'One electron, from water to NADPH',
  epistemic: {
    represents: 'The journey of a single electron through the light reactions, with a count of the photons spent on it and the protons its passage adds to the thylakoid.',
    question: 'How many photons does one electron need before NADP can accept it?',
    assumptions: ['One electron is followed at a time.', 'A photon is always available when a photosystem is ready for one.'],
    simplifications: ['The proton count is one for the split water and one for the carrier chain; the true numbers per electron are not whole and are not given in the text.', 'Losses, such as an excitation that fades before reaching a reaction centre, are left out.'],
    behaviour: 'deterministic',
    establishes: ['That NADPH is never reached on fewer than two photons.', 'That protons accumulate at two separate points of the journey.'],
    cannot: ['Give the real proton or ATP yield per photon.', 'Represent the many electrons moving at once, or the alternative cyclic path round photosystem I.', 'Say how much energy each photon carries.'],
    check: ask('check', 'In this chart, can the electron reach NADPH after absorbing only one photon?', 1, [
      ['Yes, if the carriers are fast enough', 'This treats the second photon as a matter of speed. It would predict NADPH forming under light that only photosystem II can use.'],
      ['No: the checker finds no path to NADPH that short','Right: the second lift at photosystem I is on every path.'],
    ]),
  },
  depth: { meaning: 'Height is the energy of the electron: each absorbed photon lifts it one level, and it sinks as it steps along the carriers.', by: 'var:photons' },
  groups: [{ id: 'ps2', title: 'Photosystem II', tone: 'c' }, { id: 'between', title: 'Between the photosystems', tone: 'b' }, { id: 'psI', title: 'Photosystem I', tone: 'a' }],
  nodes: [
    node('inWater', 'In water', { kind: 'initial', group: 'ps2', note: 'The electron is held in a water molecule.' }),
    node('pair', 'In the special pair', { kind: 'state', group: 'ps2', note: 'It has replaced the electron lost by the special pair of chlorophylls.', claims: ['k4'] }),
    node('lifted', 'Pulled free', { kind: 'state', group: 'ps2', note: 'A photon’s energy has pulled it away from the special pair.', claims: ['k3'] }),
    node('carried', 'On the carriers', { kind: 'state', group: 'between', note: 'It steps along the chain of carriers toward photosystem I.', claims: ['k7'] }),
    node('atPs1', 'At photosystem I', { kind: 'state', group: 'psI', note: 'It has arrived with part of its energy spent on pumping protons.', claims: ['k8'] }),
    node('lifted2', 'Lifted again', { kind: 'state', group: 'psI', note: 'A second photon has raised its energy once more.', claims: ['k9'] }),
    node('onNadph', 'On NADPH', { kind: 'terminal', group: 'psI', note: 'NADP has accepted it and become NADPH.', claims: ['k10'] }),
  ],
  vars: {
    photons: { label: 'Photons absorbed', type: 'int', min: 0, max: 2, init: 0, unit: 'photons absorbed', source: 'document', claim: 'k9' },
    protons: { label: 'Steps that added protons', type: 'int', min: 0, max: 2, init: 0, unit: 'steps that add protons', source: 'illustrative', claim: 'a1' },
  },
  edges: [
    edge('t1', 'inWater', 'pair', { label: 'water is split', effect: { protons: 'protons + 1' } }),
    edge('t2', 'pair', 'lifted', { label: 'photon absorbed', guard: 'photons == 0', effect: { photons: 'photons + 1' } }),
    edge('t3', 'lifted', 'carried', { label: 'handed to the carriers' }),
    edge('t4', 'carried', 'atPs1', { label: 'carriers pump protons', effect: { protons: 'protons + 1' } }),
    edge('t5', 'atPs1', 'lifted2', { label: 'photon absorbed', guard: 'photons == 1', effect: { photons: 'photons + 1' } }),
    edge('t6', 'lifted2', 'onNadph', { label: 'handed to NADP' }),
  ],
  props: [
    { id: 'p-two', kind: 'never', expr: "state == 'onNadph' && photons < 2", expect: 'holds', text: 'NADPH is never reached on fewer than two photons' },
    { id: 'p-protons', kind: 'invariant', expr: "state != 'onNadph' || protons == 2", expect: 'holds', text: 'By the time the electron is on NADPH, protons were added at two points' },
    { id: 'p-back', kind: 'always-can-reach', state: 'inWater', expect: 'violated', text: 'The electron can always get back into water' },
  ],
};

const claims = [
  doc('k1', 'Photosynthesis begins in the thylakoid membranes of the chloroplast.', 18, 'Photosynthesis begins in the thylakoid membranes of the chloroplast'),
  doc('k2', 'An excited chlorophyll passes the excitation to neighbours until it reaches a reaction centre.', 18, 'passes the excitation to its neighbours until it reaches a reaction centre'),
  doc('k3', 'There the energy pulls an electron from a special pair of chlorophylls.', 18, 'the energy is used to pull an electron away from a special pair of chlorophylls'),
  doc('k4', 'The lost electron is replaced by splitting water.', 19, 'The lost electron is replaced by splitting water'),
  doc('k5', 'Splitting water releases oxygen and leaves protons inside the thylakoid.', 19, 'releasing oxygen as a by-product and leaving protons inside the thylakoid'),
  doc('k6', 'Nearly all atmospheric oxygen has passed through this reaction.', 19, 'Nearly all the oxygen in the atmosphere has passed through this reaction'),
  doc('k7', 'The energised electron travels along a chain of carriers to photosystem I.', 20, 'travels along a chain of carriers in the membrane to photosystem I'),
  doc('k8', 'As it moves, the carriers pump more protons into the thylakoid.', 20, 'the carriers pump more protons into the thylakoid interior'),
  doc('k9', 'A second photon at photosystem I lifts the electron again.', 20, 'A second photon absorbed by photosystem I lifts the electron again'),
  doc('k10', 'The electron is finally handed to NADP, which becomes NADPH.', 20, 'handed to the carrier molecule NADP, which becomes NADPH'),
  doc('k11', 'The Calvin cycle uses the ATP and NADPH from the light reactions.', 22, 'It uses the ATP and NADPH from the light reactions'),
  doc('k12', 'The water-splitting reaction first appeared in cyanobacteria over two billion years ago.', 19, 'first appeared in cyanobacteria more than two billion years ago'),
  own('a1', 'The chart counts one proton-adding step for the split water and one for the carrier chain. This is a tally of where protons are added, not a measured yield.'),
  own('a2', 'No sugar and no carbon dioxide appear anywhere in the light reactions: their whole output is oxygen, a store of protons and NADPH.'),
  own('a3', 'Some photosynthetic bacteria take replacement electrons from hydrogen sulphide instead of water. They leave sulphur behind and release no oxygen.'),
  own('a4', 'The prediction is set at the moment after the special pair has given up its electron. That the lost electron is replaced is the text’s; where it comes from is what the learner is asked.'),
  own('a5', 'In this lesson’s chart of one electron no transition leads back toward water. That one-way shape belongs to the chart, which follows the order of the text; the text itself does not discuss a return.'),
];

// What is visible so far; the diagram is uncovered a few elements at a time.
const upTo = (...ids) => ids;

const steps = [
  step('s1', 'curiosity', 'Where the air came from', 'Nearly all the oxygen in the atmosphere has passed through a single reaction in green cells. A plant takes in water, carbon dioxide and light. One of those three is where the oxygen comes from.', 'light', { frame: 'overview', reveal: upTo('antenna') }, { claims: ['k6'] }),
  step('s2', 'orientation', 'From antenna to reaction centre', 'It begins in the thylakoid membrane. A chlorophyll absorbs a photon and passes the excitation to its neighbours until it reaches a reaction centre. There the energy pulls an electron away from a special pair of chlorophylls.', 'light', { frame: 'component', reveal: upTo('antenna', 'centre', 'f1'), play: { path: ['f1'] } }, { claims: ['k1', 'k2', 'k3'] }),
  step('s3', 'prediction', 'A missing electron', 'The special pair has lost an electron, and the text says that the lost electron is replaced. Something has to supply it, and oxygen is about to be released as a by-product.', 'light', { frame: 'component', reveal: upTo('antenna', 'centre', 'f1'), focus: ['centre'], mark: [{ id: 'centre', as: 'electron missing' }] }, {
    ask: ask('predict', 'Which molecule is taken apart to supply the electron, releasing the oxygen?', 1, [
      ['Carbon dioxide: the plant keeps the carbon and lets the oxygen go', 'This is the model of a plant un-burning carbon dioxide. It would predict oxygen release stopping the moment carbon dioxide runs out, even in bright light.'],
      ['Water', 'Right: photosystem II strips electrons from water.'],
      ['Chlorophyll itself, which is slowly used up', 'This treats the pigment as fuel. It would predict leaves bleaching within minutes in sunlight.'],
      ['Sugar already stored in the leaf', 'This runs the process in a circle. It would predict a plant that can make no net sugar at all.'],
    ]),
    claims: ['k3', 'a4'],
  }),
  step('s4', 'explanation', 'Water is split', 'Water. Photosystem II strips electrons from water molecules. The oxygen is released as a by-product, and the protons are left inside the thylakoid. The carbon dioxide has not been touched.', 'light', { frame: 'mechanism', reveal: upTo('antenna', 'centre', 'water', 'oxygen', 'protons', 'f1', 'f2', 'f3', 'f4'), focus: ['water'], play: { path: ['f2'] } }, { reveal: 'rule', claims: ['k4', 'k5'] }),
  step('s5', 'inspection', 'Two pictures of a leaf', 'The older picture of photosynthesis is hard to shake.', 'light', { frame: 'overview', reveal: upTo('antenna', 'centre', 'water', 'oxygen', 'protons', 'f1', 'f2', 'f3', 'f4') }, {
    claims: ['k5', 'a2'],
    contrast: {
      misconception: { say: 'A plant breathes in carbon dioxide and breathes out its oxygen, keeping the carbon. The oxygen we breathe is carbon dioxide with the carbon removed.', view: { frame: 'overview', reveal: upTo('antenna', 'centre', 'oxygen', 'f1'), focus: ['oxygen'] } },
      corrected: { say: 'The oxygen comes from water, split to replace an electron. Carbon dioxide appears nowhere in the light reactions; it is used later, in a different compartment, by a cycle that absorbs no light.', view: { frame: 'overview', reveal: upTo('antenna', 'centre', 'water', 'oxygen', 'protons', 'f1', 'f2', 'f3', 'f4'), focus: ['water', 'oxygen'], mark: [{ id: 'f3', as: 'from water' }] } },
    },
  }),
  step('s6', 'inspection', 'Along the carriers', 'The energised electron travels along a chain of carriers in the membrane toward photosystem I. As it moves, the carriers pump more protons into the thylakoid interior. The electron’s energy is being spent on building a store of protons.', 'light', { frame: 'mechanism', reveal: upTo('antenna', 'centre', 'water', 'oxygen', 'protons', 'chain', 'ps1', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'), play: { path: ['f5', 'f7'] }, focus: ['chain', 'protons'] }, { claims: ['k7', 'k8'] }),
  step('s7', 'prediction', 'Count the photons', 'Now follow one electron alone. It has absorbed one photon’s worth of energy at photosystem II and spent part of it along the carriers. It still has to end up on NADP.', 'electron', { frame: 'overview', reveal: ['inWater', 'pair', 'lifted', 'carried', 't1', 't2', 't3'], set: { photons: 1, protons: 1 } }, {
    ask: ask('predict', 'How many photons, in all, are spent on one electron before NADP accepts it?', 1, [
      ['One: the first photon carries it the whole way', 'This pictures a single lift and a long glide. It would predict NADPH forming even when photosystem I receives no light.', 1],
      ['Two: it is lifted a second time at photosystem I', 'Right: a second photon absorbed by photosystem I lifts the electron again.', 2],
      ['None: the energy comes from splitting water', 'This makes water the fuel. It would predict photosynthesis running in the dark wherever there is water.', 0],
    ], { expr: 'photons', set: { state: 'carried', photons: 1, protons: 1 }, path: ['t4', 't5', 't6'] }), // the chart's photon count once the electron is on NADPH, played on from where this step stands
    claims: ['k7', 'k10'],
  }),
  step('s8', 'explanation', 'Lifted twice', 'Two. The chain delivers the electron to photosystem I, where a second photon lifts it again, and only then is it handed to NADP, which becomes NADPH. The checker finds no route to NADPH on fewer than two photons.', 'electron', { frame: 'mechanism', reveal: 'all', play: { path: ['t1', 't2', 't3', 't4', 't5', 't6'] }, pop: 1, mark: [{ id: 'p-two', as: 'holds' }] }, { reveal: 'surprise', claims: ['k9', 'k10'] }),
  step('s9', 'reflection', 'What has been made so far', 'Take stock. Light has gone in; oxygen has come out. What remains is a store of protons inside the thylakoid and electrons parked on NADPH. No sugar yet, and in this lesson’s chart nothing leads the electron back to water.', 'light', { frame: 'overview', reveal: 'all', focus: ['protons', 'nadph'] }, { reveal: 'boundary', claims: ['a2', 'k11', 'a5'], fold: ['The chart’s third property, that the electron can always return to water, is expected to fail, and it does.'] }),
  step('s10', 'transfer', 'A bacterium without water-splitting', 'The water-splitting reaction first appeared in cyanobacteria more than two billion years ago. Some photosynthetic bacteria never acquired it: they replace the lost electron from hydrogen sulphide instead.', 'light', { frame: 'component', reveal: 'all', focus: ['water', 'oxygen'] }, {
    reveal: 'transfer', claims: ['k12', 'a3'],
    ask: ask('transfer', 'What would you expect such a bacterium to leave behind in place of oxygen?', 2, [
      ['Oxygen, as every photosynthesiser does', 'This ties oxygen to light rather than to water. It would predict oxygen bubbling from cells that never split a water molecule.'],
      ['Carbon dioxide', 'This confuses photosynthesis with respiration. It would predict the cell losing carbon while trying to fix it.'],
      ['Sulphur', 'Right: the by-product is whatever remains of the electron donor. Split water leaves oxygen; hydrogen sulphide leaves sulphur.'],
    ]),
  }),
];

export default lesson({
  id: 'energy-c2-u1', unit: 'c2.u1', title: 'Capturing Light', grammar: 'inquiry',
  question: 'How does a chloroplast turn absorbed light into something chemistry can use, and where does the oxygen come from?',
  hook: { kind: 'puzzle', text: 'A plant takes in water and carbon dioxide and gives off oxygen. Which of the two did the oxygen come out of?', resolvedIn: 's4' },
  instruments: [light, electron], steps, claims,
  intents: [{ kind: 'history', query: 'oxygen isotope experiment source of photosynthetic oxygen water' }, { kind: 'figure', query: 'Z-scheme photosynthesis electron transport' }],
});
