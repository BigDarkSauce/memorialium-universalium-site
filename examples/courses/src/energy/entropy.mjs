// Energy reader, c1.u3 "Entropy": an inquiry lesson. Two blocks and a flow of heat as a causal
// graph the learner can intervene on, then Boltzmann's counting as a single curve.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const blocks = {
  id: 'blocks', kind: 'causal', title: 'Two blocks and the entropy they trade',
  epistemic: {
    represents: 'A hot block and a cold block, isolated from everything else, with a quantity of heat passing between them.',
    question: 'When heat passes from one block to the other, what happens to the total entropy?',
    assumptions: ['Each block is large enough that its temperature barely changes while this heat passes.', 'Nothing else enters or leaves: the two blocks together are an isolated system.'],
    simplifications: ['Each block’s entropy change is taken as heat divided by its temperature, the definition the text gives for reversible heat.', 'Heat is a dial that can be set either way; a negative value means heat going from the cold block to the hot one.'],
    behaviour: 'deterministic',
    establishes: ['The sign and size of the total entropy change for a given flow and pair of temperatures.', 'That the total is zero only when the two temperatures are equal.'],
    cannot: ['Forbid anything: the graph will compute a negative total if you ask for heat to flow from cold to hot. That such a flow never happens is the second law, taken from the text.', 'Follow the temperatures as they converge; they are held fixed here.', 'Say what entropy is at the scale of molecules.'],
    check: ask('check', 'You set the heat dial negative and the total entropy comes out negative. What has the model shown?', 1, [
      ['That entropy can decrease in an isolated system', 'This takes arithmetic for permission. It would predict cold blocks warming hot ones in the laboratory, and the text says that never happens.'],
      ['Only what the sum would be; the model does not decide what can happen', 'Right: the card says the graph forbids nothing. The second law is the statement that this case does not occur.'],
    ]),
  },
  depth: { meaning: 'Distance downstream of what you choose: the two temperatures and the heat at the back, each block’s entropy change in the middle, their sum in front.', by: 'level' },
  groups: [{ id: 'set', title: 'What you set', tone: 'd' }, { id: 'each', title: 'Each block', tone: 'a' }, { id: 'sum', title: 'The isolated pair', tone: 'c' }],
  nodes: [
    node('Th', 'Hot block temperature', { group: 'set' }),
    node('Tc', 'Cold block temperature', { group: 'set' }),
    node('Q', 'Heat passing, hot to cold', { group: 'set' }),
    node('lost', 'Entropy lost by hot block', { group: 'each', fn: 'Q / Th', claims: ['k3'] }),
    node('gained', 'Entropy gained by cold block', { group: 'each', fn: 'Q / Tc', claims: ['k3'] }),
    node('net', 'Change in total entropy', { group: 'sum', fn: 'gained - lost', claims: ['k6'] }),
  ],
  edges: [
    edge('c1', 'Q', 'lost', { sign: '+' }),
    edge('c2', 'Th', 'lost', { sign: '-', note: 'The same heat counts for less entropy at a higher temperature.' }),
    edge('c3', 'Q', 'gained', { sign: '+' }),
    edge('c4', 'Tc', 'gained', { sign: '-' }),
    edge('c5', 'gained', 'net', { sign: '+' }),
    edge('c6', 'lost', 'net', { sign: '-' }),
  ],
  vars: {
    Th: { label: 'Temperature of the hot body', type: 'real', min: 300, max: 600, init: 400, unit: 'K', source: 'illustrative', claim: 'a1' },
    Tc: { label: 'Temperature of the cold body', type: 'real', min: 200, max: 300, init: 300, unit: 'K', source: 'illustrative', claim: 'a1' },
    Q: { label: 'Heat that flows from hot to cold', type: 'real', min: -2400, max: 2400, init: 1200, unit: 'J', source: 'illustrative', claim: 'a1' },
  },
};

const crowd = {
  id: 'crowd', kind: 'plot', title: 'The chance of finding a gas crowded into half its room',
  epistemic: {
    represents: 'A gas of N molecules in a room, each molecule equally likely to be in the left half or the right half.',
    question: 'How does the chance that every molecule is in the same half fall as the number of molecules grows?',
    assumptions: ['Each molecule is in either half with equal chance, independently of the others.', 'Every microscopic arrangement is as likely as any other.'],
    simplifications: ['Only "left half or right half" is counted, not positions or speeds.', 'The curve stops at 40 molecules; a room of air holds a number with about 27 digits.'],
    behaviour: 'deterministic',
    establishes: ['That crowded arrangements are a vanishing share of all arrangements once there are more than a few dozen molecules.'],
    cannot: ['Prove that entropy never decreases: it shows a decrease is overwhelmingly unlikely, not impossible.', 'Give an entropy in joules per kelvin; the constant of proportionality is not in the model.', 'Say how fast a gas spreads.'],
    check: ask('check', 'The curve reaches a tiny value but never zero. What does that say about a gas gathering itself into half the room?', 0, [
      ['Not forbidden, only so improbable that it is never seen', 'Right: on Boltzmann’s reading the second law is a statement about overwhelming odds.'],
      ['It happens regularly, just briefly', 'This reads a small chance as a frequent event. It would predict noticeable gusts of emptiness in any room, and none are observed.'],
      ['It is impossible, because the curve proves it', 'The curve never touches zero. This would predict a hard wall where the model only gives long odds.'],
    ]),
  },
  x: { var: 'N', min: 1, max: 40, unit: 'molecules' },
  fns: [{ id: 'allLeft', label: 'Chance all N are in the left half, %', expr: '100 * 0.5 ^ N' }],
  marks: [{ id: 'ten', x: 10, fn: 'allLeft', label: '10 molecules: about 1 in 1000' }, { id: 'forty', x: 40, fn: 'allLeft', label: '40 molecules: about 1 in a trillion' }],
};

const claims = [
  doc('k1', 'In a reversible cycle, heat exchanged divided by absolute temperature sums to zero.', 12, 'in a reversible cycle the heat exchanged divided by the absolute temperature adds up to zero'),
  doc('k2', 'A quantity whose changes sum to zero around any cycle is a property of the state.', 12, 'A quantity whose changes sum to zero around any cycle must be a property of the state itself'),
  doc('k3', 'Clausius named it entropy in 1865 and defined its change as reversible heat divided by temperature.', 12, 'defined its change as reversible heat divided by temperature'),
  doc('k4', 'The entropy of an isolated system never decreases.', 13, 'For an isolated system the entropy never decreases'),
  doc('k5', 'It is constant in a reversible process and rises in an irreversible one.', 13, 'It stays constant in a reversible process and rises in an irreversible one'),
  doc('k6', 'When a hot block touches a cold one, the cold block gains more entropy than the hot block loses.', 13, 'the entropy gained by the cold block exceeds the entropy lost by the hot block'),
  doc('k7', 'The second law gives time a direction.', 14, 'it gives time a direction'),
  doc('k8', 'Energy is conserved in both directions of the film; only entropy distinguishes them.', 14, 'Energy is conserved in both directions; only the entropy tells the two apart'),
  doc('k9', 'Boltzmann: entropy is proportional to the logarithm of the number of microscopic arrangements.', 15, 'proportional to the logarithm of the number of microscopic arrangements'),
  doc('k10', 'There are overwhelmingly more spread-out arrangements than crowded ones.', 15, 'there are overwhelmingly more spread-out arrangements than crowded ones'),
  doc('k11', 'Rejected heat is a requirement.', 6, 'The rejected heat is not a flaw of engineering but a requirement'),
  own('a1', 'Worked case: 1200 J passing from a block at 400 K to one at 300 K. The hot block loses 1200/400 = 3 J/K, the cold block gains 1200/300 = 4 J/K, and the total rises by 1 J/K.'),
  own('a2', 'Why an engine must reject heat: taking 1200 J from a 600 K source removes 2 J/K from it. Work carries no entropy, so total entropy can only avoid falling if at least 2 J/K is delivered to the 300 K sink, which takes 600 J. That is the Carnot limit of one half. If all 1200 J went to the sink it would gain 4 J/K.'),
  own('a3', 'With independent molecules, each equally likely to be in either half, the chance that all N are in the left half is one half to the power N: about 1 in 1000 for 10 molecules and about 1 in a trillion for 40.'),
  own('a4', 'The case to predict is the lesson’s: 1200 J passes from a block at 400 K to a block at 300 K, and the two blocks exchange nothing with anything else.'),
];

const steps = [
  step('s1', 'curiosity', 'A film run backwards', 'Film a hot block set against a cold one until they reach one temperature. Played forwards it looks ordinary. Played backwards, one block heats up while the other chills, and it looks absurd. Yet no energy goes missing either way.', 'blocks', { frame: 'overview', reveal: ['Th', 'Tc', 'Q'] }, { claims: ['k8'] }),
  step('s2', 'orientation', 'Clausius’s bookkeeping', 'Clausius noticed that around a reversible cycle, heat divided by absolute temperature adds up to zero. A quantity that sums to zero round any cycle belongs to the state itself. He named it entropy; its change is reversible heat divided by temperature.', 'blocks', { frame: 'component', reveal: ['Th', 'Tc', 'Q', 'lost', 'gained', 'c1', 'c2', 'c3', 'c4'], focus: ['lost', 'gained'] }, { claims: ['k1', 'k2', 'k3'] }),
  step('s3', 'prediction', 'Add up both blocks', 'Let 1200 J pass from a block at 400 K to a block at 300 K. The pair is isolated: nothing else comes or goes.', 'blocks', { frame: 'mechanism', reveal: ['Th', 'Tc', 'Q', 'lost', 'gained', 'c1', 'c2', 'c3', 'c4'], set: { Th: 400, Tc: 300, Q: 1200 } }, {
    ask: ask('predict', 'By how much does the total entropy of the two blocks change?', 2, [
      ['0 J/K: it stays the same, because what the hot block loses the cold block gains', 'This treats entropy like energy, a conserved quantity handed across. It would predict a total of zero for every pair of temperatures.', 0],
      ['-1 J/K: it falls, because the pair is settling down', 'This reads entropy as agitation that dies away. It would predict the largest drop when the blocks start furthest apart.', -1],
      ['+1 J/K: it rises, because the cold block gains more than the hot block loses', 'Right: the same heat is divided by a smaller temperature on the cold side.', 1],
      ['It depends on what the blocks are made of', 'This puts the answer in the material. The sum uses only the heat and the two temperatures.'],
    ], { expr: 'net', set: { Th: 400, Tc: 300, Q: 1200 } }), // the change in J/K that each option amounts to
    claims: ['a4'],
  }),
  step('s4', 'explanation', 'Three out, four in', 'The hot block loses 1200 over 400, three joules per kelvin. The cold block gains 1200 over 300, four. The total rises by one. The entropy gained by the cold block exceeds the entropy lost by the hot one.', 'blocks', { frame: 'mechanism', reveal: 'all', set: { Th: 400, Tc: 300, Q: 1200 }, play: { path: ['c3', 'c5'] }, mark: [{ id: 'lost', as: '3 J/K' }, { id: 'gained', as: '4 J/K' }, { id: 'net', as: '+1 J/K' }] }, { reveal: 'rule', claims: ['k6', 'k4', 'a1'] }),
  step('s5', 'intervention', 'Close the gap', 'Bring the hot block down toward 300 K. The rise shrinks, and at equal temperatures it is exactly zero. That is the reversible case: entropy stays constant in a reversible process and rises in an irreversible one.', 'blocks', { frame: 'mechanism', reveal: 'all', set: { Th: 300, Tc: 300, Q: 1200 }, mark: [{ id: 'net', as: '0' }] }, { reveal: 'boundary', claims: ['k5'] }),
  step('s6', 'consequence', 'What the backwards film breaks', 'Now run the film backwards: 1200 J from the cold block to the hot one.', 'blocks', { frame: 'mechanism', reveal: 'all', set: { Th: 400, Tc: 300, Q: -1200 } }, {
    claims: ['k8', 'k7', 'k4'],
    contrast: {
      misconception: { say: 'The backwards film looks absurd because it breaks conservation of energy: heat cannot simply climb from a cold thing to a hot thing without energy being created.', view: { frame: 'mechanism', reveal: 'all', set: { Th: 400, Tc: 300, Q: -1200 }, focus: ['Q'] } },
      corrected: { say: 'Energy balances in both films: 1200 J leaves one block and arrives in the other. What differs is the sum of entropy, minus one joule per kelvin backwards. Only the entropy tells the two directions apart.', view: { frame: 'mechanism', reveal: 'all', set: { Th: 400, Tc: 300, Q: -1200 }, focus: ['net'], mark: [{ id: 'net', as: '-1 J/K' }] } },
    },
  }),
  step('s7', 'explanation', 'Why an engine must reject heat', 'Here is the reason the first unit owed you. Let 1200 J fall straight from a 600 K source to a 300 K sink: the source loses two joules per kelvin, the sink gains four. An engine need hand the sink only those two, which takes 600 J. The other 600 J may leave as work, which carries no entropy.', 'blocks', { frame: 'mechanism', reveal: 'all', set: { Th: 600, Tc: 300, Q: 1200 }, focus: ['lost', 'gained'], mark: [{ id: 'lost', as: '2 J/K' }, { id: 'gained', as: '4 J/K if leaked' }] }, { reveal: 'explain', claims: ['a2', 'k11'], fold: ['600 J rejected out of 1200 J absorbed is the Carnot limit of one half for 600 K and 300 K.'] }),
  step('s8', 'reflection', 'Counting arrangements', 'Boltzmann gave entropy a microscopic meaning: the logarithm of the number of arrangements that look the same from outside. Ten molecules are all in the left half of a room about once in a thousand looks. Forty, about once in a trillion.', 'crowd', { frame: 'overview', reveal: 'all', set: { N: 40 }, mark: [{ id: 'forty', as: '1 in a trillion' }] }, { reveal: 'surprise', claims: ['k9', 'k10', 'a3'] }),
  step('s9', 'transfer', 'Milk in coffee', 'A drop of milk spreads through a cup of coffee and is never seen to gather itself back into a drop, though no energy would be needed for it to do so.', 'crowd', { frame: 'mechanism', reveal: 'all', set: { N: 10 } }, {
    reveal: 'transfer', claims: ['k10'],
    ask: ask('transfer', 'Which account of the milk matches Boltzmann’s reading of entropy?', 1, [
      ['Unmixing would need energy the cup does not have', 'This makes it an energy problem. It would predict that warming the cup lets the milk gather again, and it only mixes faster.'],
      ['There are overwhelmingly more mixed arrangements than gathered ones', 'Right: the milk wanders through arrangements, and almost all of them look mixed.'],
      ['A force pushes milk away from milk', 'This invents a repulsion. It would predict a drop of milk bursting apart in still air, and it does not.'],
    ]),
  }),
];

export default lesson({
  id: 'energy-c1-u3', unit: 'c1.u3', title: 'Entropy', grammar: 'inquiry',
  question: 'If energy is conserved in every process, what makes some processes run one way only?',
  hook: { kind: 'paradox', text: 'A film of two blocks reaching a common temperature obeys conservation of energy when played forwards and when played backwards. So why does only one of the two films ever happen?', resolvedIn: 's6' },
  instruments: [blocks, crowd], steps, claims,
  intents: [{ kind: 'history', query: 'Clausius 1865 entropy definition' }, { kind: 'history', query: 'Boltzmann entropy logarithm of microstates' }],
});
