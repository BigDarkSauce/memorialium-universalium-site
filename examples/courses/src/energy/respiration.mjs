// Energy reader, c2.u3 "Burning Sugar": an inquiry lesson. Respiration as a flow from glucose to
// ATP, then the text's closing comparison of mitochondrion and chloroplast as a checked analogy.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const resp = {
  id: 'resp', kind: 'process', title: 'From glucose to ATP', layout: 'layered',
  epistemic: {
    represents: 'The stages of cellular respiration in the order the text gives them, from glucose in the cytoplasm to ATP made at the inner mitochondrial membrane.',
    question: 'Where does the carbon of glucose go, where do its electrons go, and where is the ATP made?',
    assumptions: ['Oxygen is available throughout.', 'Every pyruvate enters the mitochondrion.'],
    simplifications: ['The conversion of pyruvate to acetyl groups is folded into the arrow that enters the citric acid cycle.', 'Carriers loaded outside the citric acid cycle are not drawn; the text does not mention them.', 'Several protein complexes are drawn as one chain.'],
    behaviour: 'illustrative',
    establishes: ['That the carbon leaves as carbon dioxide before oxygen is used at all.', 'That ATP is made at two places, and which of them depends on the proton gradient.'],
    cannot: ['Derive the yield of about thirty ATP; that figure is quoted from the text, not computed here.', 'Show what a cell does when oxygen is absent; the text does not cover that case.', 'Give the speed of any stage.'],
    check: ask('check', 'The diagram shows carbon dioxide leaving before the electron chain. Can it tell you how many ATP each carrier is worth?', 1, [
      ['Yes, by dividing thirty among the arrows', 'This treats arrows as equal shares. It would predict the same ATP from every path, and glycolysis alone gives only two.', 30],
      ['No: it shows routes, not amounts', 'Right: no quantity is modelled here.'],
    ]),
  },
  groups: [{ id: 'cyto', title: 'Cytoplasm', tone: 'e' }, { id: 'matrix', title: 'Inside the mitochondrion', tone: 'a' }, { id: 'membrane', title: 'Inner membrane', tone: 'b' }],
  nodes: [
    node('glucose', 'Glucose', { group: 'cyto' }),
    node('glycolysis', 'Glycolysis', { group: 'cyto', note: 'Splits glucose into two pyruvate with a small gain of two ATP.', claims: ['k3'] }),
    node('citric', 'Citric acid cycle', { group: 'matrix', note: 'Each turn releases two carbon dioxide and loads electrons onto carriers.', claims: ['k4', 'k5'] }),
    node('co2', 'Carbon dioxide', { group: 'matrix', claims: ['k5'] }),
    node('carriers', 'NADH and FADH2', { group: 'matrix', claims: ['k5'] }),
    node('chain', 'Electron chain', { group: 'membrane', note: 'Electrons step down toward oxygen; protons are pumped out of the matrix.', claims: ['k6'] }),
    node('water', 'Oxygen reduced to water', { group: 'membrane', claims: ['k7'] }),
    node('gradient', 'Protons outside the matrix', { group: 'membrane', claims: ['k6'] }),
    node('synthase', 'ATP synthase', { group: 'membrane', note: 'The protons return through it.', claims: ['k8'] }),
    node('atp', 'ATP', { group: 'cyto', claims: ['k9'] }),
  ],
  edges: [
    edge('f1', 'glucose', 'glycolysis', { label: 'taken apart' }),
    edge('f2', 'glycolysis', 'atp', { label: 'two ATP' }),
    edge('f3', 'glycolysis', 'citric', { label: 'pyruvate, as acetyl groups' }),
    edge('f4', 'citric', 'co2', { label: 'released' }),
    edge('f5', 'citric', 'carriers', { label: 'electrons loaded' }),
    edge('f6', 'carriers', 'chain', { label: 'electrons delivered' }),
    edge('f7', 'chain', 'water', { label: 'electrons to oxygen' }),
    edge('f8', 'chain', 'gradient', { label: 'protons pumped out' }),
    edge('f9', 'gradient', 'synthase', { label: 'protons return' }),
    edge('f10', 'synthase', 'atp', { label: 'most of the ATP' }),
  ],
};

const twins = {
  id: 'twins', kind: 'analogy', title: 'Chloroplast and mitochondrion: the same trick, opposite ends',
  epistemic: {
    represents: 'The energy machinery of the chloroplast (source) laid beside that of the mitochondrion (target), each part matched to its counterpart.',
    question: 'Which relations between the parts are the same in both organelles, and which are reversed or missing?',
    assumptions: ['Parts are matched by what they are (water with water, oxygen with oxygen, chain with chain), not by where they sit.', 'NADP in the chloroplast is matched with NADH in the mitochondrion as the electron-carrying molecule.'],
    simplifications: ['Each organelle is reduced to seven or eight parts and one relation between each pair.', 'Which side of the membrane the protons collect on is not compared.'],
    behaviour: 'deterministic',
    establishes: ['That chain, proton store, synthase and ATP are related in the same way in both.', 'Exactly which relations fail to carry over: the ones involving light, water, oxygen and the electron carrier.'],
    cannot: ['Show that the two organelles share an origin or a history; a shared structure is all that is compared.', 'Say anything about amounts of ATP or of energy.', 'Decide whether a different matching of parts would preserve more.'],
    check: ask('check', 'The checker reports three relations preserved and seven broken. Does that make the comparison a poor one?', 1, [
      ['Yes: most relations break, so the organelles are unalike', 'This counts breaks as failures. It would predict nothing useful from the comparison, yet the preserved three are the whole ATP-making mechanism.'],
      ['No: the relations that hold are the shared trick,and the breaks say precisely what "opposite ends" means', 'Right: an analogy teaches at both places, where it holds and where it stops.'],
    ]),
  },
  depth: { meaning: 'The chloroplast stands in front and the mitochondrion behind it, so each matched pair lines up along the line of sight.', by: 'side' },
  groups: [{ id: 'same', title: 'The shared trick', tone: 'b' }, { id: 'ends', title: 'The opposite ends', tone: 'a' }],
  nodes: [
    node('aLight', 'Light', { side: 'A', group: 'ends' }),
    node('aWater', 'Water', { side: 'A', group: 'ends' }),
    node('aOxygen', 'Oxygen', { side: 'A', group: 'ends' }),
    node('aNadp', 'NADP', { side: 'A', group: 'ends' }),
    node('aChain', 'Carrier chain', { side: 'A', group: 'same' }),
    node('aStore', 'Proton store', { side: 'A', group: 'same' }),
    node('aSynth', 'ATP synthase', { side: 'A', group: 'same' }),
    node('aAtp', 'ATP', { side: 'A', group: 'same' }),
    node('bWater', 'Water', { side: 'B', group: 'ends' }),
    node('bOxygen', 'Oxygen', { side: 'B', group: 'ends' }),
    node('bNadh', 'NADH', { side: 'B', group: 'ends' }),
    node('bChain', 'Electron chain', { side: 'B', group: 'same' }),
    node('bStore', 'Proton store', { side: 'B', group: 'same' }),
    node('bSynth', 'ATP synthase', { side: 'B', group: 'same' }),
    node('bAtp', 'ATP', { side: 'B', group: 'same' }),
  ],
  edges: [
    edge('x1', 'aLight', 'aChain', { kind: 'energises', label: 'energises' }),
    edge('x2', 'aWater', 'aChain', { kind: 'gives electrons to', label: 'gives electrons to' }),
    edge('x3', 'aWater', 'aOxygen', { kind: 'becomes', label: 'becomes' }),
    edge('x4', 'aChain', 'aStore', { kind: 'pumps protons into', label: 'pumps protons into' }),
    edge('x5', 'aStore', 'aSynth', { kind: 'drives', label: 'drives' }),
    edge('x6', 'aSynth', 'aAtp', { kind: 'makes', label: 'makes' }),
    edge('x7', 'aChain', 'aNadp', { kind: 'gives electrons to', label: 'gives electrons to' }),
    edge('y1', 'bNadh', 'bChain', { kind: 'gives electrons to', label: 'gives electrons to' }),
    edge('y2', 'bChain', 'bStore', { kind: 'pumps protons into', label: 'pumps protons into' }),
    edge('y3', 'bStore', 'bSynth', { kind: 'drives', label: 'drives' }),
    edge('y4', 'bSynth', 'bAtp', { kind: 'makes', label: 'makes' }),
    edge('y5', 'bChain', 'bOxygen', { kind: 'gives electrons to', label: 'gives electrons to' }),
    edge('y6', 'bOxygen', 'bWater', { kind: 'becomes', label: 'becomes' }),
  ],
  map: [['aWater', 'bWater'], ['aOxygen', 'bOxygen'], ['aNadp', 'bNadh'], ['aChain', 'bChain'], ['aStore', 'bStore'], ['aSynth', 'bSynth'], ['aAtp', 'bAtp']],
  breaks: [
    { rel: 'x1', why: 'Nothing in the mitochondrion plays the part of light; its electrons arrive energetic, from food.' },
    { rel: 'x2', why: 'Here water gives up electrons. In the mitochondrion water is where they end.' },
    { rel: 'x3', why: 'Water becomes oxygen here. The mitochondrion does the reverse.' },
    { rel: 'x7', why: 'This chain loads its carrier. The mitochondrion’s carrier unloads into the chain.' },
    { rel: 'y1', why: 'NADH feeds this chain. Its match, NADP, sits at the receiving end.' },
    { rel: 'y5', why: 'Electrons end on oxygen here. The chloroplast only ever produces oxygen.' },
    { rel: 'y6', why: 'Oxygen becoming water is water-splitting run the other way.' },
  ],
};

const claims = [
  doc('k1', 'Respiration runs the bargain of photosynthesis in the opposite direction.', 27, 'Cellular respiration runs the bargain of photosynthesis in the opposite direction'),
  doc('k2', 'Glucose is taken apart, its electrons go to oxygen, and the energy is stored in ATP.', 27, 'Glucose is taken apart, its electrons are passed to oxygen, and the energy released is stored in ATP'),
  doc('k3', 'Glycolysis, in the cytoplasm, splits glucose into two pyruvate and gains two ATP.', 27, 'splits glucose into two molecules of pyruvate with a small gain of two ATP'),
  doc('k4', 'Pyruvate enters the mitochondrion and is fed, as acetyl groups, into the citric acid cycle.', 28, 'converted to acetyl groups and fed into the citric acid cycle'),
  doc('k5', 'Each turn releases two carbon dioxide and loads electrons onto NADH and FADH2.', 28, 'Each turn of the cycle releases two molecules of carbon dioxide and loads electrons onto the carriers NADH and FADH2'),
  doc('k6', 'As electrons step down the chain, protons are pumped out of the matrix.', 29, 'As electrons step down the chain toward oxygen, protons are pumped out of the matrix'),
  doc('k7', 'Oxygen is the final acceptor and is reduced to water.', 29, 'Oxygen is the final acceptor and is reduced to water, which is why animals must breathe'),
  doc('k8', 'Protons return through ATP synthase, where most of the ATP is made.', 30, 'The protons return through ATP synthase, the same rotary enzyme found in chloroplasts, and most of the ATP of respiration is made here'),
  doc('k9', 'One glucose yields about thirty ATP in all.', 30, 'One glucose molecule yields about thirty ATP in all'),
  doc('k10', 'Mitochondria and chloroplasts use the same trick, a proton gradient, to opposite ends.', 30, 'use the same trick, a proton gradient across a membrane, to opposite ends'),
  doc('k11', 'The carbon of the original glucose is fully oxidised after the citric acid cycle.', 28, 'The carbon of the original glucose is now fully oxidised'),
  doc('k12', 'In the chloroplast the lost electron is replaced by splitting water, releasing oxygen.', 19, 'Photosystem II strips electrons from water molecules, releasing oxygen as a by-product'),
  doc('k13', 'In the chloroplast the carriers pump protons into the thylakoid.', 20, 'the carriers pump more protons into the thylakoid interior'),
  doc('k14', 'In the chloroplast the electron is handed to the carrier NADP at the end.', 20, 'handed to the carrier molecule NADP, which becomes NADPH'),
  own('a1', 'Of about thirty ATP per glucose, the text attributes two to glycolysis and says most are made at ATP synthase. It gives no count for the citric acid cycle itself.'),
  own('a2', 'Part by part, NADP in the chloroplast corresponds to NADH in the mitochondrion as the electron-carrying molecule, and the two chains, proton stores and synthases correspond directly.'),
  own('a3', 'A chemical that lets protons leak back across the inner membrane lets the chain keep running and oxygen keep being consumed, but the protons bypass ATP synthase, so little ATP is made and the energy appears as heat.'),
  own('a4', 'Up to the end of the citric acid cycle the text has named carbon dioxide leaving and two ATP gained, and has not yet mentioned oxygen being used. Stopping there to ask what the oxygen is for is the lesson’s move.'),
];

const upper = ['glucose', 'glycolysis', 'citric', 'co2', 'carriers', 'atp', 'f1', 'f2', 'f3', 'f4', 'f5'];
const trick = ['aChain', 'aStore', 'aSynth', 'aAtp', 'bChain', 'bStore', 'bSynth', 'bAtp', 'x4', 'x5', 'x6', 'y2', 'y3', 'y4'];

const steps = [
  step('s1', 'curiosity', 'The bargain reversed', 'Photosynthesis spent energy to pull electrons from water and park them, with carbon, in sugar. Respiration runs the bargain the other way: glucose is taken apart, its electrons are passed to oxygen, and the energy released is stored in ATP.', 'resp', { frame: 'overview', reveal: ['glucose', 'atp'] }, { claims: ['k1', 'k2'] }),
  step('s2', 'orientation', 'A small first payment', 'The first stage, glycolysis, happens in the cytoplasm. It splits glucose into two molecules of pyruvate with a small gain of two ATP. One glucose yields about thirty in all, so nearly everything is still to come.', 'resp', { frame: 'component', reveal: ['glucose', 'glycolysis', 'atp', 'f1', 'f2'], play: { path: ['f1', 'f2'] }, mark: [{ id: 'f2', as: '2 of about 30' }] }, { claims: ['k3', 'k9', 'a1'] }),
  step('s3', 'inspection', 'The carbon leaves', 'Pyruvate enters the mitochondrion and is fed, as acetyl groups, into the citric acid cycle. Each turn releases two molecules of carbon dioxide and loads electrons onto the carriers NADH and FADH2. The carbon of the original glucose is now fully oxidised.', 'resp', { frame: 'mechanism', reveal: upper, play: { path: ['f3', 'f5'] }, focus: ['citric', 'co2', 'carriers'] }, { claims: ['k4', 'k5', 'k11'] }),
  step('s4', 'prediction', 'What is the oxygen for?', 'Stop here. The carbon has already left as carbon dioxide, and not one molecule of the oxygen you breathe has been used. The text has counted only two ATP so far.', 'resp', { frame: 'mechanism', reveal: upper, focus: ['carriers'] }, {
    ask: ask('predict', 'What will the oxygen be used for?', 1, [
      ['To combine with the carbon and make the carbon dioxide', 'This is the model of a fire: fuel plus oxygen gives carbon dioxide. It would predict no carbon dioxide appearing until oxygen arrives, and it has already left.'],
      ['To take the electrons at the end of a chain, becoming water', 'Right: oxygen is the final acceptor.'],
      ['To be built into ATP', 'This makes oxygen an ingredient of ATP. It would predict breathed oxygen turning up inside ATP molecules, and it ends in water.'],
      ['Nothing essential; breathing mainly removes carbon dioxide', 'This treats the lungs as an exhaust only. It would predict a cell making its thirty ATP just as well without oxygen.'],
    ]),
    claims: ['k3', 'k5', 'a4'],
  }),
  step('s5', 'explanation', 'Oxygen takes the electrons', 'The carriers deliver their electrons to a chain of protein complexes in the inner membrane. As the electrons step down the chain toward oxygen, protons are pumped out of the matrix. Oxygen is the final acceptor and is reduced to water. That is why animals must breathe.', 'resp', { frame: 'mechanism', reveal: [...upper, 'chain', 'water', 'gradient', 'f6', 'f7', 'f8'], play: { path: ['f6', 'f7'] }, focus: ['chain', 'water'] }, { reveal: 'rule', claims: ['k6', 'k7'] }),
  step('s6', 'explanation', 'Where the thirty come from', 'The pumped protons return through ATP synthase, and most of the ATP of respiration is made there. The burning of sugar turns out to be a quiet, indirect affair: no flame, only a store of protons draining through a rotary enzyme.', 'resp', { frame: 'overview', reveal: 'all', play: { path: ['f8', 'f9', 'f10'] }, focus: ['gradient', 'synthase'], mark: [{ id: 'f10', as: 'most of about 30' }] }, { reveal: 'surprise', claims: ['k8', 'k9'] }),
  step('s7', 'consequence', 'The same trick', 'The text notes that this is the same rotary enzyme found in chloroplasts. Lay the two organelles side by side, part against part. Chain pumps protons into a store; the store drives the synthase; the synthase makes ATP. All three relations carry over unchanged.', 'twins', { frame: 'mechanism', reveal: trick, focus: ['x4', 'x5', 'x6', 'y2', 'y3', 'y4'], pop: 1 }, { reveal: 'explain', claims: ['k10', 'k8', 'k13', 'a2'] }),
  step('s8', 'consequence', 'Opposite ends', 'Now add what feeds each chain and what takes its electrons. Seven relations fail to carry over. Water gives electrons in one organelle and receives them in the other; the carrier is loaded in one and unloaded in the other; and nothing in the mitochondrion plays the part of light.', 'twins', { frame: 'overview', reveal: 'all', focus: ['x1', 'x2', 'x3', 'x7', 'y1', 'y5', 'y6'], mark: [{ id: 'x1', as: 'no counterpart' }, { id: 'x2', as: 'reversed' }, { id: 'y5', as: 'reversed' }] }, { reveal: 'boundary', claims: ['k10', 'k12', 'k14', 'k7', 'a2'] }),
  step('s9', 'reflection', 'Backwards, but not step for step', 'How far does "opposite direction" go?', 'twins', { frame: 'overview', reveal: 'all' }, {
    claims: ['k1', 'k10'],
    contrast: {
      misconception: { say: 'Respiration is photosynthesis run in reverse, step for step: the same reactions with every arrow turned round, as if the film were played backwards.', view: { frame: 'overview', reveal: 'all', focus: ['x4', 'x5', 'x6'], mark: [{ id: 'x6', as: 'reversed?' }] } },
      corrected: { say: 'Only the ends are reversed: what gives electrons and what takes them. The middle runs the same way in both. Each chain pumps protons, and each store drives the same synthase forward to make ATP.', view: { frame: 'overview', reveal: 'all', focus: ['x4', 'x5', 'x6', 'y2', 'y3', 'y4'], mark: [{ id: 'y4', as: 'same direction' }] } },
    },
  }),
  step('s10', 'transfer', 'A leak in the membrane', 'Suppose a chemical makes the inner mitochondrial membrane leaky to protons, so that they can slip back into the matrix without passing through ATP synthase. The chain itself is untouched.', 'resp', { frame: 'mechanism', reveal: 'all', focus: ['gradient', 'synthase'], mark: [{ id: 'f9', as: 'bypassed' }] }, {
    reveal: 'transfer', claims: ['a3'],
    ask: ask('transfer', 'What happens to oxygen use and to ATP?', 0, [
      ['Oxygen is still consumed, but little ATP is made and the cell warms', 'Right: electrons still flow to oxygen, but the protons bypass the synthase and their energy is released as heat.'],
      ['Both stop: no ATP, so no oxygen is needed', 'This runs the causation backwards, from ATP to the chain. It would predict the chain halting although nothing blocks it.'],
      ['ATP rises, since protons move more freely', 'This credits ATP to proton movement of any kind. It would predict a torn membrane making the most ATP of all.'],
      ['Nothing changes; the gradient is a by-product', 'This treats the proton store as a side effect. It would predict the full thirty ATP with no gradient at all.'],
    ]),
  }),
];

export default lesson({
  id: 'energy-c2-u3', unit: 'c2.u3', title: 'Burning Sugar', grammar: 'inquiry',
  question: 'How does a cell get about thirty ATP out of one glucose, and what is the oxygen for?',
  hook: { kind: 'gap', text: 'By the time the carbon of a glucose molecule has left as carbon dioxide, the text has counted only two ATP and no oxygen has been used. So where does the rest of the thirty come from, and why must you breathe?', resolvedIn: 's6' },
  instruments: [resp, twins], steps, claims,
  intents: [{ kind: 'history', query: 'Mitchell chemiosmotic hypothesis proton gradient ATP synthesis' }, { kind: 'figure', query: 'ATP synthase rotary mechanism' }],
});
