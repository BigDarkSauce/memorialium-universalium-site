// Energy reader, c2.u2 "Building Sugar": an inquiry lesson. The Calvin cycle as a ring of three
// stages, then its supply lines as a causal graph on which the learner can switch off the light.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const calvin = {
  id: 'calvin', kind: 'process', title: 'The Calvin cycle in the stroma', layout: 'ring',
  epistemic: {
    represents: 'The three stages the text gives for the Calvin cycle, in the fluid around the thylakoids.',
    question: 'What happens to a molecule of carbon dioxide between entering the cycle and the cycle being ready for the next one?',
    assumptions: ['The three stages follow one another in the order the text gives.', 'ATP and NADPH arrive from the light reactions whenever a stage needs them.'],
    simplifications: ['Each stage stands for several enzyme steps; only rubisco is named.', 'The spare sugar that leaves the cycle is described in the notes, not drawn as a fourth stage.'],
    behaviour: 'illustrative',
    establishes: ['The order of fixation, reduction and regeneration, and that the cycle closes.', 'Which stage takes in carbon dioxide and which stages spend ATP and NADPH.'],
    cannot: ['Count atoms or molecules; the bookkeeping is in the second instrument.', 'Show how fast the cycle turns or why rubisco is slow.', 'Say what the plant does with the sugar afterwards.'],
    check: ask('check', 'Does the ring show how many ATP one turn costs?', 1, [
      ['Yes: a single ATP at each stage','This reads the stations as a tally. It would predict three ATP for any cycle with three stages, whatever the chemistry.'],
      ['No: it shows order only; the counts come from the text and the supply graph', 'Right: a ring of stages carries no quantities.'],
    ]),
  },
  nodes: [
    node('fix', 'Carbon fixation', { note: 'Rubisco attaches carbon dioxide to ribulose bisphosphate; the six-carbon product splits into two three-carbon molecules.', claims: ['k4', 'k5'] }),
    node('reduce', 'Reduction', { note: 'ATP and NADPH turn the three-carbon molecules into a three-carbon sugar phosphate. One in six leaves.', claims: ['k7', 'k8'] }),
    node('regen', 'Regeneration', { note: 'The other five are rearranged, with more ATP, back into ribulose bisphosphate.', claims: ['k9'] }),
  ],
  edges: [
    edge('r1', 'fix', 'reduce', { label: 'three-carbon molecules' }),
    edge('r2', 'reduce', 'regen', { label: 'five of every six sugars' }),
    edge('r3', 'regen', 'fix', { label: 'ribulose bisphosphate' }),
  ],
};

const supply = {
  id: 'supply', kind: 'causal', title: 'What the cycle runs on',
  epistemic: {
    represents: 'The supplies the Calvin cycle draws on and how many turns they allow, using the text’s figures for three turns.',
    question: 'Which supply limits the cycle, and what happens when the light goes out?',
    assumptions: ['One turn fixes one carbon dioxide and costs three ATP and two NADPH, the text’s totals for three turns divided by three.', 'ATP and NADPH come only from the light reactions and are not stored.'],
    simplifications: ['Light is a dial from 0 to 1 that scales a batch of nine ATP and six NADPH; a real leaf has no such batch.', 'The few minutes of supply that keep the cycle going after dark are not modelled: here it stops at once.', 'Turns are allowed to be fractional.'],
    behaviour: 'deterministic',
    establishes: ['That the scarcest supply sets the number of turns.', 'That with no light the cycle makes nothing, although it absorbs no light itself.'],
    cannot: ['Reproduce the "within minutes" of the text: there is no clock in this graph.', 'Show regulation of the enzymes by light, which a real chloroplast also has.', 'Predict the sugar output of a leaf.'],
    check: ask('check', 'On this graph the cycle stops the instant light is set to zero. The text says "within minutes". Which is right about a real leaf?', 0, [
      ['The text: the graph has no stored supplies and no clock', 'Right: the card lists the missing minutes as a simplification.'],
      ['The graph: it is computed, so it is more exact', 'This trusts a number over its assumptions. It would predict zero ATP in a leaf the moment a cloud passes.'],
    ]),
  },
  depth: { meaning: 'Distance downstream: light and carbon dioxide at the back, the carriers they provide in the middle, turns and sugar in front.', by: 'level' },
  groups: [{ id: 'given', title: 'From outside the cycle', tone: 'c' }, { id: 'carriers', title: 'From the light reactions', tone: 'b' }, { id: 'made', title: 'What the cycle achieves', tone: 'e' }],
  nodes: [
    node('light', 'Light on the thylakoids', { group: 'given' }),
    node('co2', 'Carbon dioxide available', { group: 'given' }),
    node('atp', 'ATP supplied', { group: 'carriers', fn: '9 * light', claims: ['k10'] }),
    node('nadph', 'NADPH supplied', { group: 'carriers', fn: '6 * light', claims: ['k10'] }),
    node('turns', 'Turns the cycle can complete', { group: 'made', fn: 'min(co2, atp / 3, nadph / 2)', claims: ['a1'] }),
    node('sugar', 'Spare three-carbon sugars', { group: 'made', fn: 'turns / 3', claims: ['k10'] }),
  ],
  edges: [
    edge('c1', 'light', 'atp', { sign: '+' }),
    edge('c2', 'light', 'nadph', { sign: '+' }),
    edge('c3', 'atp', 'turns', { sign: '+' }),
    edge('c4', 'nadph', 'turns', { sign: '+' }),
    edge('c5', 'co2', 'turns', { sign: '+' }),
    edge('c6', 'turns', 'sugar', { sign: '+' }),
  ],
  vars: {
    light: { label: 'Light reaching the leaf', type: 'real', min: 0, max: 1, init: 1, unit: 'share of full light', source: 'illustrative', claim: 'a1' },
    co2: { label: 'Carbon dioxide on hand', type: 'real', min: 0, max: 6, init: 3, unit: 'molecules', source: 'document', claim: 'k10' },
  },
};

const claims = [
  doc('k1', 'The Calvin cycle takes place in the stroma.', 22, 'The Calvin cycle takes place in the stroma, the fluid that surrounds the thylakoids'),
  doc('k2', 'It uses ATP and NADPH from the light reactions to turn carbon dioxide into sugar.', 22, 'It uses the ATP and NADPH from the light reactions to turn carbon dioxide into sugar'),
  doc('k3', 'It absorbs no light, yet stops within minutes in darkness because its supplies run out.', 22, 'No light is absorbed in the cycle itself, yet it stops within minutes in darkness because its supplies run out'),
  doc('k4', 'Rubisco attaches carbon dioxide to the five-carbon sugar ribulose bisphosphate.', 23, 'The enzyme rubisco attaches a molecule of carbon dioxide to a five-carbon sugar called ribulose bisphosphate'),
  doc('k5', 'The six-carbon product splits at once into two three-carbon molecules.', 23, 'The six-carbon product is unstable and splits at once into two three-carbon molecules'),
  doc('k6', 'Rubisco is slow, so leaves hold enormous amounts of it; it may be the most abundant enzyme on Earth.', 23, 'Rubisco is slow, so leaves contain enormous amounts of it; it may be the most abundant enzyme on Earth'),
  doc('k7', 'The three-carbon molecules are reduced with ATP and NADPH to a three-carbon sugar phosphate.', 24, 'the three-carbon molecules are reduced using ATP and NADPH, producing a sugar phosphate with three carbons'),
  doc('k8', 'One of every six leaves the cycle and is the real output of photosynthesis.', 24, 'One of every six of these leaves the cycle and is the real output of photosynthesis'),
  doc('k9', 'The remaining five are rearranged, costing more ATP, to regenerate ribulose bisphosphate.', 25, 'The remaining five molecules are rearranged, at the cost of more ATP, to regenerate ribulose bisphosphate'),
  doc('k10', 'Three turns fix three carbon dioxide and yield one spare three-carbon sugar for nine ATP and six NADPH.', 25, 'Three turns of the Calvin cycle fix three molecules of carbon dioxide and yield one spare three-carbon sugar, consuming nine ATP and six NADPH along the way'),
  doc('k11', 'The plant later combines such molecules into glucose, sucrose, starch and cellulose.', 24, 'The plant later combines such molecules into glucose, sucrose, starch and cellulose'),
  own('a1', 'Per turn: one carbon dioxide, three ATP and two NADPH, obtained by dividing the text’s totals for three turns by three. The scarcest of the three supplies sets how many turns are possible.'),
  own('a2', 'Carbon count for three turns: three carbon dioxide plus three five-carbon sugars is eighteen carbons, which makes six three-carbon molecules. One leaves with three carbons; the other five hold fifteen, enough to rebuild three five-carbon sugars.'),
  own('a3', 'Glucose has six carbons, so it takes two spare three-carbon sugars: six turns, eighteen ATP and twelve NADPH by the text’s figures.'),
  own('a4', 'The old name "dark reactions" for the Calvin cycle means only that the cycle absorbs no light, not that it runs at night.'),
  own('a5', 'Fixation is the step at which carbon from the air first becomes part of a molecule of the plant. The text describes the step; the remark that this is where the carbon joins the living world is the lesson’s.'),
  own('a6', 'The case to predict is the lesson’s: a leaf working in full sun is moved into darkness.'),
];

const ring = ['fix', 'reduce', 'regen', 'r1', 'r2', 'r3'];

const steps = [
  step('s1', 'curiosity', 'A cycle that never sees the light', 'The light reactions left protons and NADPH but no sugar. The sugar is built elsewhere, in the stroma, by a cycle that absorbs no light at all. Hold on to that fact; it is about to cause trouble.', 'calvin', { frame: 'overview', reveal: ['fix'] }, { claims: ['k1', 'k2'] }),
  step('s2', 'orientation', 'Fixation', 'The enzyme rubisco attaches one carbon dioxide to a five-carbon sugar, ribulose bisphosphate. The six-carbon product is unstable and splits at once into two three-carbon molecules. This is where carbon from the air first joins the living world.', 'calvin', { frame: 'component', reveal: ['fix', 'reduce', 'r1'], focus: ['fix'], play: { path: ['r1'] } }, { claims: ['k4', 'k5', 'a5'] }),
  step('s3', 'inspection', 'Reduction, and the one that leaves', 'ATP and NADPH reduce the three-carbon molecules to a three-carbon sugar phosphate. One of every six leaves the cycle: the real output of photosynthesis. The other five are rearranged, at the cost of more ATP, back into ribulose bisphosphate.', 'calvin', { frame: 'mechanism', reveal: ring, play: { path: ['r2', 'r3'] }, mark: [{ id: 'reduce', as: '1 in 6 leaves' }] }, { claims: ['k7', 'k8', 'k9'] }),
  step('s4', 'prediction', 'Lights out', 'A leaf is photosynthesising in full sun. The cycle in its stroma absorbs no light. Now the leaf is put in the dark.', 'supply', { frame: 'overview', reveal: ['light', 'co2', 'turns', 'c5'], set: { light: 1, co2: 3 } }, {
    ask: ask('predict', 'What does the Calvin cycle do?', 2, [
      ['Carries on all night: it never needed light', 'This takes "absorbs no light" to mean "independent of light". It would predict leaves gaining sugar through the night.'],
      ['Stops the same instant, because rubisco is driven by light', 'This puts a light switch on the enzyme. It would predict no delay at all, and the text gives the cycle minutes.'],
      ['Stops within minutes, when its supplies run out', 'Right: it runs on ATP and NADPH, and those come only from the light reactions.'],
      ['Runs backwards, turning sugar into carbon dioxide', 'This confuses the cycle with respiration. It would predict the stroma releasing carbon dioxide in the dark.'],
    ]),
    claims: ['k1', 'a6'],
  }),
  step('s5', 'explanation', 'It runs on borrowed light', 'It stops within minutes. The cycle needs no photon, but every turn spends ATP and NADPH, and those come only from the light reactions. Set the light to zero: no carriers, no turns, no sugar, however much carbon dioxide there is.', 'supply', { frame: 'mechanism', reveal: 'all', set: { light: 0, co2: 3 }, play: { path: ['c1', 'c3', 'c6'] }, mark: [{ id: 'turns', as: '0' }] }, { reveal: 'explain', claims: ['k3', 'k2'] }),
  step('s6', 'intervention', 'The ledger for three turns', 'Full light again. Three turns fix three molecules of carbon dioxide and yield one spare three-carbon sugar, consuming nine ATP and six NADPH. Try starving it of carbon dioxide instead: the carriers go unused and the turns fall just the same.', 'supply', { frame: 'mechanism', reveal: 'all', set: { light: 1, co2: 3 }, mark: [{ id: 'atp', as: '9' }, { id: 'nadph', as: '6' }, { id: 'sugar', as: '1' }] }, { reveal: 'rule', claims: ['k10', 'a1', 'a2'], fold: ['Carbon check: 3 carbon dioxide + 3 five-carbon sugars = 18 carbons = 6 three-carbon molecules; one leaves, five rebuild the three five-carbon sugars.'] }),
  step('s7', 'consequence', 'The misleading name', 'Textbooks once called this cycle the dark reactions.', 'supply', { frame: 'overview', reveal: 'all', set: { light: 0, co2: 3 } }, {
    claims: ['k3', 'a4'],
    contrast: {
      misconception: { say: 'The light reactions run by day and the dark reactions run by night. A plant collects energy in sunlight and builds its sugar after sunset.', view: { frame: 'overview', reveal: ['co2', 'turns', 'sugar', 'c5', 'c6'], set: { light: 0, co2: 3 }, focus: ['sugar'] } },
      corrected: { say: 'The cycle needs no light of its own but cannot outlast the light by more than minutes. Both sets of reactions run together, by day. In the dark the supply lines are empty and sugar-building stops.', view: { frame: 'overview', reveal: 'all', set: { light: 0, co2: 3 }, focus: ['atp', 'nadph'], mark: [{ id: 'sugar', as: '0' }] } },
    },
  }),
  step('s8', 'reflection', 'A slow enzyme, in bulk', 'Everything waits on the first step. Rubisco is slow, and the leaf’s answer is quantity: leaves contain enormous amounts of it. It may be the most abundant enzyme on Earth.', 'calvin', { frame: 'component', reveal: ring, focus: ['fix'], mark: [{ id: 'fix', as: 'rubisco' }] }, { reveal: 'surprise', claims: ['k6'] }),
  step('s9', 'reflection', 'What the graph leaves out', 'The supply graph stops the instant the light does; a real stroma holds a few minutes of ATP and NADPH. The graph has no store and no clock, so the "within minutes" of the text is beyond it.', 'supply', { frame: 'overview', reveal: 'all', set: { light: 0.5, co2: 3 }, pop: 1 }, { reveal: 'boundary', claims: ['k3'] }),
  step('s10', 'transfer', 'From three carbons to six', 'The plant later combines the spare three-carbon sugars into glucose, sucrose, starch and cellulose. Glucose has six carbons.', 'supply', { frame: 'mechanism', reveal: 'all', set: { light: 1, co2: 3 }, focus: ['sugar'] }, {
    reveal: 'transfer', claims: ['k11', 'a3'],
    ask: ask('transfer', 'By the text’s figures, what does the carbon for one glucose cost the chloroplast?', 1, [
      ['Three turns: nine ATP and six NADPH', 'This takes one spare sugar for one glucose. It would predict a six-carbon molecule built from three carbons.', 3],
      ['Six turns: eighteen ATP and twelve NADPH', 'Right: two spare three-carbon sugars, so twice the ledger for three turns.', 6],
      ['One turn: three ATP and two NADPH', 'This assumes each turn releases a finished sugar. It would predict the cycle emptying itself of ribulose bisphosphate after a few turns.', 1],
    ], { expr: '2 * turns / sugar', set: { light: 1, co2: 3 } }), // the graph's turns per spare sugar, for the two spare sugars a glucose takes (claim a3)
  }),
];

export default lesson({
  id: 'energy-c2-u2', unit: 'c2.u2', title: 'Building Sugar', grammar: 'inquiry',
  question: 'How does a cycle that absorbs no light turn carbon dioxide into sugar, and why does it need the light anyway?',
  hook: { kind: 'paradox', text: 'No light is absorbed anywhere in the Calvin cycle. So why does it stop within minutes when the light goes out?', resolvedIn: 's5' },
  instruments: [calvin, supply], steps, claims,
  intents: [{ kind: 'figure', query: 'rubisco most abundant enzyme estimate' }, { kind: 'history', query: 'Calvin Benson carbon-14 experiments path of carbon' }],
});
