// Energy reader, capstone: one statechart for the whole reader. A joule of sunlight is followed
// from the leaf to the air, through the cell or through an engine. Every state and transition
// names the unit it comes from; the props are the reader's main claims, checked exhaustively.

import { ask, doc, own, step, node, edge, glyph, lesson } from '../lib.mjs';

const G = {
  sun: glyph(
    ['circle', [50, 50], [34, 34], 'c', 'wash', { h: 20 }],
    ['line', [50, 14], [0, 12], 'c', 'none', { pts: [[50, 8], [50, 20]] }],
    ['line', [50, 86], [0, 12], 'c', 'none', { pts: [[50, 80], [50, 92]] }],
    ['line', [14, 50], [12, 0], 'c', 'none', { pts: [[8, 50], [20, 50]] }],
    ['line', [86, 50], [12, 0], 'c', 'none', { pts: [[80, 50], [92, 50]] }],
    ['line', [24, 24], [8, 8], 'c', 'none', { pts: [[20, 20], [28, 28]] }],
    ['line', [76, 76], [8, 8], 'c', 'none', { pts: [[72, 72], [80, 80]] }],
  ),
  gradient: glyph(
    ['ellipse', [50, 50], [84, 44], 'e', 'wash', { h: 16 }],
    ['ellipse', [50, 50], [60, 24], 'paper', 'solid', { h: 10 }],
    ['dots', [50, 50], [48, 14], 'accent', 'solid', { h: 6 }],
    ['line', [50, 20], [0, 16], 'ink', 'none', { pts: [[50, 12], [50, 28]] }],
  ),
  carriers: glyph(
    ['blob', [34, 52], [30, 34], 'b', 'wash', { h: 16 }],
    ['blob', [68, 48], [28, 30], 'c', 'hatch', { h: 16 }],
    ['dots', [34, 30], [16, 8], 'accent', 'solid', { h: 4 }],
    ['circle', [68, 26], [7, 7], 'accent', 'solid', { h: 6 }],
  ),
  calvin: glyph(
    ['ring', [50, 50], [62, 62], 'e', 'hatch', { h: 8 }],
    ['circle', [50, 19], [12, 12], 'ink', 'solid', { h: 10 }],
    ['circle', [77, 65], [12, 12], 'ink', 'wash', { h: 10 }],
    ['circle', [23, 65], [12, 12], 'ink', 'wash', { h: 10 }],
    ['path', [60, 24], [12, 10], 'accent', 'none', { pts: [[58, 16], [68, 22], [62, 30]] }],
  ),
  sugar: glyph(
    ['circle', [26, 58], [22, 22], 'e', 'wash', { h: 18 }],
    ['circle', [50, 42], [22, 22], 'e', 'wash', { h: 18 }],
    ['circle', [74, 58], [22, 22], 'e', 'wash', { h: 18 }],
    ['line', [38, 50], [14, 10], 'ink', 'none', { pts: [[33, 53], [43, 47]] }],
    ['line', [62, 50], [14, 10], 'ink', 'none', { pts: [[57, 47], [67, 53]] }],
  ),
  oxidised: glyph(
    ['ring', [42, 54], [44, 44], 'a', 'hatch', { h: 8 }],
    ['path', [76, 34], [24, 26], 'ink', 'none', { pts: [[64, 44], [74, 32], [70, 22], [86, 22]] }],
    ['circle', [82, 62], [10, 10], 'ink', 'none', { h: 6 }],
    ['circle', [90, 74], [7, 7], 'ink', 'none', { h: 6 }],
    ['dots', [42, 54], [18, 18], 'accent', 'solid', { h: 4 }],
  ),
  mito: glyph(
    ['ellipse', [50, 50], [86, 50], 'a', 'wash', { h: 18 }],
    ['path', [50, 50], [64, 26], 'ink', 'none', { pts: [[20, 50], [28, 38], [36, 62], [44, 38], [52, 62], [60, 38], [68, 62], [78, 48]] }],
    ['dots', [50, 18], [50, 8], 'accent', 'solid', { h: 4 }],
  ),
  atp: glyph(
    ['rect', [26, 58], [20, 30], 'a', 'wash', { h: 14 }],
    ['circle', [48, 58], [14, 14], 'c', 'solid', { h: 12 }],
    ['circle', [64, 58], [14, 14], 'c', 'solid', { h: 12 }],
    ['circle', [80, 58], [14, 14], 'accent', 'solid', { h: 12 }],
    ['line', [56, 58], [48, 0], 'ink', 'none', { pts: [[36, 58], [80, 58]] }],
  ),
  fuel: glyph(
    ['blob', [50, 62], [64, 40], 'ink', 'hatch', { h: 22 }],
    ['blob', [40, 50], [30, 24], 'ink', 'solid', { h: 26 }],
    ['path', [62, 30], [16, 22], 'e', 'none', { pts: [[56, 40], [60, 26], [70, 20]] }],
    ['ellipse', [72, 22], [12, 6], 'e', 'wash', { rot: -30, h: 4 }],
  ),
  hot: glyph(
    ['rect', [50, 56], [44, 60], 'ink', 'none', { h: 30 }],
    ['dots', [50, 62], [34, 40], 'accent', 'solid', { h: 24 }],
    ['rect', [50, 24], [44, 8], 'ink', 'solid', { h: 30 }],
    ['path', [50, 92], [30, 8], 'a', 'none', { pts: [[36, 96], [42, 88], [50, 96], [58, 88], [64, 96]] }],
  ),
  work: glyph(
    ['ring', [50, 54], [60, 60], 'd', 'hatch', { h: 10 }],
    ['circle', [50, 54], [10, 10], 'ink', 'solid', { h: 14 }],
    ['line', [50, 54], [60, 0], 'ink', 'none', { pts: [[20, 54], [80, 54]] }],
    ['line', [50, 54], [0, 60], 'ink', 'none', { pts: [[50, 24], [50, 84]] }],
    ['path', [78, 20], [16, 14], 'accent', 'none', { pts: [[70, 26], [84, 16], [86, 28]] }],
  ),
  ambient: glyph(
    ['path', [50, 30], [70, 10], 'd', 'none', { pts: [[15, 30], [27, 25], [39, 30], [50, 35], [62, 30], [74, 25], [85, 30]] }],
    ['path', [50, 50], [70, 10], 'd', 'none', { pts: [[15, 50], [27, 45], [39, 50], [50, 55], [62, 50], [74, 45], [85, 50]] }],
    ['path', [50, 70], [70, 10], 'd', 'none', { pts: [[15, 70], [27, 65], [39, 70], [50, 75], [62, 70], [74, 65], [85, 70]] }],
    ['dots', [50, 50], [80, 70], 'ink', 'solid', { h: 2 }],
  ),
};

const chart = {
  id: 'joule', kind: 'statechart', title: 'One joule of sunlight, from the leaf to the air',
  epistemic: {
    represents: 'Where a parcel of energy can be, from sunlight on a leaf to heat in the surroundings, by way of a living cell or of a heat engine working between 600 K and 300 K.',
    question: 'Which routes can the energy take, what must be true on every route, and can it ever come back?',
    assumptions: [
      'The engine takes 1200 J from a 600 K source and has a 300 K sink, so its two units of heat stand for 600 J each.',
      'The fuel in the firebox is plant matter laid down long ago; this bridge between the two chapters is the lesson author’s, not the text’s.',
      'Any event may arrive whenever its condition holds.',
    ],
    simplifications: [
      'Entropy created is counted only on the engine routes; the chart is silent about the entropy created inside the cell.',
      'One spare sugar stands for all the plant’s stored energy, and three turns of the Calvin cycle for all its carbon fixing.',
      'The engine either runs reversibly or leaks all its heat; real engines sit between the two.',
    ],
    behaviour: 'deterministic',
    establishes: [
      'That every route from sunlight ends as heat at the temperature of the surroundings.',
      'That no route puts all of the engine’s heat into work, and that the leaking route creates entropy while delivering none.',
      'That nothing in the chart leads back to sugar once the sugar is spent.',
    ],
    cannot: [
      'Prove the second law: the missing way back is how the chart was drawn from the text, not a derivation.',
      'Give any amount of energy for the biological steps; only the engine carries numbers.',
      'Say how likely each route is or how long any step takes.',
      'Represent an ordinary, partly irreversible engine, which lies between the two engine routes shown.',
    ],
    check: ask('check', 'The checker reports that "the energy can always get back to sugar" is violated. What is that finding worth?', 1, [
      ['It proves from first principles that spent energy cannot be recovered', 'This takes a checked drawing for a law of nature. It would predict that redrawing the chart could repeal the second law.'],
      ['It confirms the chart has no way back, as the text describes; the physical reason is the entropy argument', 'Right: the checker establishes what the model contains. Why the world is like the model is argued in the entropy unit.'],
    ]),
  },
  depth: { meaning: 'Each layer is a place the energy is held: the chloroplast at the back, then the mitochondrion, then the engine, with the surroundings in front. The energy only ever moves toward the front.', by: 'group' },
  groups: [
    { id: 'chloro', title: 'In the chloroplast', tone: 'e' },
    { id: 'cell', title: 'In the mitochondrion', tone: 'a' },
    { id: 'engine', title: 'In the engine', tone: 'd' },
    { id: 'air', title: 'The surroundings', tone: 'c' },
  ],
  nodes: [
    node('sun', 'Sunlight', { kind: 'initial', group: 'chloro', glyph: G.sun, note: 'A photon arriving at a leaf.', from: ['c2.u1'], claims: ['k1'] }),
    node('gradient', 'Thylakoid protons', { kind: 'state', group: 'chloro', glyph: G.gradient, note: 'The store of protons inside the thylakoid, left by split water and pumped in by the carriers.', from: ['c2.u1'], claims: ['k2'] }),
    node('carriers', 'ATP and NADPH', { kind: 'state', group: 'chloro', glyph: G.carriers, note: 'The two supplies the light reactions hand to the Calvin cycle.', from: ['c2.u1', 'c2.u2'], claims: ['k3'] }),
    node('calvin', 'Calvin cycle', { kind: 'state', group: 'chloro', glyph: G.calvin, note: 'The cycle in the stroma, turning on the supplies of the light reactions.', from: ['c2.u2'], claims: ['k4'] }),
    node('sugar', 'Spare sugar', { kind: 'state', group: 'chloro', glyph: G.sugar, note: 'The three-carbon sugar that leaves the cycle: the real output of photosynthesis.', from: ['c2.u2', 'c2.u3'], claims: ['k4'] }),
    node('oxidised', 'Loaded carriers', { kind: 'state', group: 'cell', glyph: G.oxidised, note: 'The carbon has left as carbon dioxide; the electrons ride on NADH and FADH2.', from: ['c2.u3'], claims: ['k5'] }),
    node('mito', 'Pumped protons', { kind: 'state', group: 'cell', glyph: G.mito, note: 'The store of protons pumped out of the matrix of the mitochondrion.', from: ['c2.u3'], claims: ['k6'] }),
    node('atp', 'ATP in the cell', { kind: 'state', group: 'cell', glyph: G.atp, from: ['c2.u3'], claims: ['k7'] }),
    node('fuel', 'Fuel in the firebox', { kind: 'state', group: 'engine', glyph: G.fuel, from: ['c1.u1'], claims: ['a1'] }),
    node('hot', 'Hot working fluid', { kind: 'state', group: 'engine', glyph: G.hot, from: ['c1.u1', 'c1.u2'], claims: ['k8'] }),
    node('work', 'Half is work', { kind: 'state', group: 'engine', glyph: G.work, note: 'One unit of heat has been delivered at the shaft as work; one is still in the fluid.', from: ['c1.u1', 'c1.u2'], claims: ['k9'] }),
    node('ambient', 'Ambient heat', { kind: 'terminal', group: 'air', glyph: G.ambient, note: 'Heat at the temperature of the surroundings, from which nothing more can be drawn.', from: ['c1.u1', 'c1.u3'], claims: ['k10', 'k11'] }),
  ],
  vars: {
    turns: { label: 'Turns of the Calvin cycle', type: 'int', min: 0, max: 3, init: 0, unit: 'turns of the Calvin cycle', source: 'document', claim: 'k4' },
    q: { label: 'Heat held by the working fluid', type: 'int', min: 0, max: 2, init: 0, unit: 'units of 600 J held by the fluid', source: 'document', claim: 'k9' },
    made: { label: 'Entropy created', type: 'int', min: 0, max: 2, init: 0, unit: 'J/K of entropy created', source: 'illustrative', claim: 'a3' },
  },
  edges: [
    edge('e1', 'sun', 'gradient', { label: 'photon absorbed, water split', units: ['c2.u1'] }),
    edge('e2', 'gradient', 'carriers', { label: 'second photon, NADP loaded', units: ['c2.u1'] }),
    edge('e3', 'carriers', 'calvin', { label: 'carriers reach the stroma', units: ['c2.u2'] }),
    edge('e4', 'calvin', 'calvin', { label: 'one turn', guard: 'turns < 3', effect: { turns: 'turns + 1' }, units: ['c2.u2'] }),
    edge('e5', 'calvin', 'sugar', { label: 'spare sugar leaves', guard: 'turns == 3', units: ['c2.u2'] }),
    edge('e6', 'sugar', 'oxidised', { label: 'taken apart in the cell', units: ['c2.u3'] }),
    edge('e7', 'oxidised', 'mito', { label: 'electrons step down to oxygen', units: ['c2.u3'] }),
    edge('e8', 'mito', 'atp', { label: 'protons return via synthase', units: ['c2.u3'] }),
    edge('e9', 'atp', 'ambient', { label: 'ATP spent', units: ['c2.u3', 'c1.u3'] }),
    edge('e10', 'sugar', 'fuel', { label: 'laid down as fuel', units: ['c1.u1'] }),
    edge('e11', 'fuel', 'hot', { label: 'burned at the hot source', effect: { q: '2' }, units: ['c1.u1'] }),
    edge('e12', 'hot', 'work', { label: 'reversible expansion', guard: 'q == 2', effect: { q: 'q - 1' }, units: ['c1.u2'] }),
    edge('e13', 'work', 'ambient', { label: 'the rest rejected to the sink', guard: 'q == 1', effect: { q: '0' }, units: ['c1.u1', 'c1.u2'] }),
    edge('e14', 'hot', 'ambient', { label: 'heat leaks to the sink', guard: 'q == 2', effect: { q: '0', made: '2' }, units: ['c1.u3'] }),
  ],
  props: [
    { id: 'p-half', kind: 'never', expr: "state == 'work' && q != 1", expect: 'holds', text: 'The engine never turns all its heat into work: one unit of the two is still to be rejected' },
    { id: 'p-closed', kind: 'invariant', expr: "state != 'ambient' || q == 0", expect: 'holds', text: 'At the end the fluid holds no heat: the cycle has closed' },
    { id: 'p-three', kind: 'invariant', expr: "state != 'sugar' || turns == 3", expect: 'holds', text: 'A spare sugar leaves only after three turns' },
    { id: 'p-leak', kind: 'reach', expr: "state == 'ambient' && made == 2", expect: 'holds', text: 'Heat can reach the sink without doing work, and then entropy has been created' },
    { id: 'p-ends', kind: 'response', from: 'sun', to: 'ambient', expect: 'holds', text: 'Every joule of sunlight ends as heat in the surroundings' },
    { id: 'p-back', kind: 'always-can-reach', state: 'sugar', expect: 'violated', text: 'The energy can always get back to sugar' },
  ],
};

const claims = [
  doc('k1', 'A chlorophyll that absorbs a photon passes the excitation on to a reaction centre.', 18, 'passes the excitation to its neighbours until it reaches a reaction centre'),
  doc('k2', 'Splitting water leaves protons inside the thylakoid, and the carriers pump in more.', 20, 'the carriers pump more protons into the thylakoid interior'),
  doc('k3', 'The Calvin cycle uses the ATP and NADPH of the light reactions.', 22, 'It uses the ATP and NADPH from the light reactions to turn carbon dioxide into sugar'),
  doc('k4', 'Three turns of the Calvin cycle yield one spare three-carbon sugar.', 25, 'Three turns of the Calvin cycle fix three molecules of carbon dioxide and yield one spare three-carbon sugar'),
  doc('k5', 'After the citric acid cycle the carbon is fully oxidised and the electrons are on carriers.', 28, 'loads electrons onto the carriers NADH and FADH2'),
  doc('k6', 'Electrons stepping down the chain pump protons out of the matrix.', 29, 'As electrons step down the chain toward oxygen, protons are pumped out of the matrix'),
  doc('k7', 'Protons return through ATP synthase, where most ATP is made.', 30, 'The protons return through ATP synthase'),
  doc('k8', 'A heat engine takes in heat from a hot source and rejects the rest to a colder sink.', 3, 'takes in heat from a hot source, turns part of it into work, and rejects the rest to a colder sink'),
  doc('k9', 'Between 600 K and 300 K a Carnot engine converts exactly half.', 10, 'A Carnot engine working between 600 kelvin and 300 kelvin converts exactly half of the absorbed heat into work'),
  doc('k10', 'Rejected heat is a requirement.', 6, 'The rejected heat is not a flaw of engineering but a requirement'),
  doc('k11', 'In an isolated system entropy never decreases; it rises in an irreversible process.', 13, 'It stays constant in a reversible process and rises in an irreversible one'),
  doc('k12', 'Mitochondria and chloroplasts use the same trick to opposite ends.', 30, 'use the same trick, a proton gradient across a membrane, to opposite ends'),
  doc('k13', 'The second law gives time a direction.', 14, 'it gives time a direction'),
  doc('k14', 'A locomotive converted about six percent of the heat of its coal.', 5, 'converted perhaps six percent of the heat of its coal into motion'),
  own('a1', 'Coal and petrol are the remains of ancient plants, so the heat of a firebox was once sugar made by photosynthesis.'),
  own('a2', 'ATP that a cell spends on movement or on building molecules ends, sooner or later, as heat at body or air temperature.'),
  own('a3', 'For 1200 J leaving a 600 K source: run reversibly, 600 J becomes work and no entropy is created; leaked straight to a 300 K sink, the sink gains 4 J/K while the source loses 2 J/K, so 2 J/K is created and no work is done.'),
  own('a4', 'On this lesson’s chart every transition leads toward the surroundings. Whether the energy can always get back to sugar is a question the lesson puts to the checker; the text does not ask it.'),
];

const leaf = ['sun', 'gradient', 'carriers', 'calvin', 'sugar', 'e1', 'e2', 'e3', 'e4', 'e5'];
const cell = ['oxidised', 'mito', 'atp', 'ambient', 'e6', 'e7', 'e8', 'e9'];
const engineRoute = ['fuel', 'hot', 'work', 'e10', 'e11', 'e12', 'e13'];

const steps = [
  step('s1', 'setting', 'Follow one joule', 'The reader has two chapters: engines and living cells. This chart joins them by following one parcel of energy from the moment sunlight strikes a leaf. Every state is a place the energy can be; every arrow is something a unit described.', 'joule', { frame: 'overview', reveal: ['sun'] }, { claims: ['k1'] }),
  step('s2', 'sequence', 'Caught and stored', 'A photon is absorbed and water is split; a store of protons builds inside the thylakoid. A second photon loads NADP. Then the Calvin cycle turns three times on those supplies, and one spare three-carbon sugar leaves it.', 'joule', { frame: 'mechanism', reveal: leaf, play: { path: ['e1', 'e2', 'e3', 'e4', 'e4', 'e4', 'e5'] }, mark: [{ id: 'p-three', as: 'holds' }] }, { claims: ['k2', 'k3', 'k4'] }),
  step('s3', 'sequence', 'Through the cell', 'From the sugar the chart forks. One branch is respiration: the sugar is taken apart, its electrons step down to oxygen, a second proton store drains through the same kind of synthase, and the ATP is spent. The energy arrives in the surroundings as heat.', 'joule', { frame: 'mechanism', reveal: [...leaf, ...cell], play: { path: ['e6', 'e7', 'e8', 'e9'] }, set: { state: 'sugar', turns: 3 } }, { claims: ['k5', 'k6', 'k7', 'k12', 'a2'] }),
  step('s4', 'turning-point', 'The other branch', 'The other branch waits for ages: the sugar is laid down as fuel and burned at the hot source of an engine. The fluid now holds two units of heat, taken in at 600 K, with a sink at 300 K.', 'joule', { frame: 'mechanism', reveal: [...leaf, ...cell, 'fuel', 'hot', 'e10', 'e11'], play: { path: ['e10', 'e11'] }, set: { state: 'sugar', turns: 3 } }, {
    claims: ['a1', 'k8', 'k14'],
    ask: ask('predict', 'Run the engine as well as any engine can be run. Of the two units of heat, how many are still in the fluid, to be rejected to the sink, once the work has been delivered?', 1, [
      ['None: a perfect engine turns all its heat into work', 'This holds that rejected heat is a defect. It would predict a chart in which the engine reaches the surroundings having rejected no heat at all.', 0],
      ['One: only the other unit can reach the shaft as work', 'Right: between 600 K and 300 K the limit is exactly half.', 1],
      ['Both: heat cannot become work', 'This denies heat engines altogether. It would predict that the state "work" can never be reached.'],
    ], { expr: 'q', set: { state: 'hot', turns: 3, q: 2 }, path: ['e12'] }), // the heat the chart leaves in the fluid after the reversible expansion the next step plays
  }),
  step('s5', 'turning-point', 'Exactly half, and the rest rejected', 'One. Reversible expansion delivers one unit as work and leaves one in the fluid, which must be rejected before the cycle can close. The checker searched every configuration: the chart is never at the shaft with anything other than one unit still to reject.', 'joule', { frame: 'mechanism', reveal: [...leaf, ...cell, ...engineRoute], play: { path: ['e12', 'e13'] }, set: { state: 'hot', turns: 3, q: 2 }, mark: [{ id: 'p-half', as: 'holds' }, { id: 'p-closed', as: 'holds' }] }, { reveal: 'rule', claims: ['k9', 'k10'] }),
  step('s6', 'turning-point', 'The same heat, wasted', 'There is one more arrow out of the hot fluid. Let the heat leak straight to the sink: both units arrive, no work is done, and two joules per kelvin of entropy now exist that did not before. This is the hot block touching the cold block.', 'joule', { frame: 'mechanism', reveal: 'all', play: { path: ['e14'] }, set: { state: 'hot', turns: 3, q: 2 }, mark: [{ id: 'p-leak', as: 'reachable' }, { id: 'e14', as: '+2 J/K' }] }, { reveal: 'surprise', claims: ['k11', 'a3'] }),
  step('s7', 'sources', 'What the text says and what was added', 'Each state cites the text. Three things do not: that fuel was once sugar, that spent ATP ends as heat, and the worked figures for the engine. Those are the lesson author’s. And the chart counts created entropy only for the engine, not inside the cell.', 'joule', { frame: 'overview', reveal: 'all', focus: ['fuel', 'e9', 'e10'], mark: [{ id: 'e10', as: 'author’s bridge' }] }, { reveal: 'boundary', claims: ['a1', 'a2', 'a3'] }),
  step('s8', 'reconstruction', 'Is there a way back?', 'Look at the whole chart. Every arrow leads toward the surroundings. Suppose the claim were made that the energy, wherever it is, can always find its way back into sugar.', 'joule', { frame: 'overview', reveal: 'all', pop: 1 }, {
    ask: ask('predict', 'What will the checker say about "the energy can always get back to sugar"?', 2, [
      ['It holds: energy is conserved, so it can always return', 'This takes conservation for reversibility. It would predict an arrow from the surroundings back to the leaf.'],
      ['It holds for the cell but fails for the engine', 'This treats life as exempt from the one-way street. It would predict a path from spent ATP back to sugar.'],
      ['It is violated everywhere past the sugar', 'Right: once the sugar is taken apart or burned, no sequence of events leads back.'],
    ]),
    claims: ['a4'],
  }),
  step('s9', 'reconstruction', 'A one-way street', 'Violated. The first step past the sugar is already a trap: nothing leads back. And one further property holds: from sunlight, every possible run ends as heat at the temperature of the surroundings. This is what the text means by time having a direction.', 'joule', { frame: 'overview', reveal: 'all', pop: 1, mark: [{ id: 'p-back', as: 'violated' }, { id: 'p-ends', as: 'holds' }, { id: 'ambient', as: 'every run ends' }] }, { reveal: 'explain', claims: ['k13', 'k11'] }),
  step('s10', 'transfer', 'A deer eats the leaf', 'A deer eats the leaf and runs up a hill. The energy of its muscles came from the same joule of sunlight.', 'joule', { frame: 'overview', reveal: 'all', focus: ['sugar', 'oxidised', 'mito', 'atp'] }, {
    reveal: 'transfer', claims: ['a2'],
    ask: ask('transfer', 'Trace it on the chart. Where does that joule end once the deer has stopped and cooled?', 0, [
      ['As heat in the surroundings, by the branch through the mitochondrion', 'Right: sugar, carriers, proton store, ATP, and then heat. The chart has no other ending.'],
      ['Stored for good as the deer’s height up the hill', 'This treats the climb as a final resting place. It would predict the energy staying put when the deer walks back down.'],
      ['Back in the leaf as sugar', 'This closes the loop the checker found open. It would predict plants that need no further sunlight.'],
      ['Nowhere: it is used up', 'This lets energy vanish. It would predict a ledger that fails to balance, and the first law does not allow that.'],
    ]),
  }),
];

export default lesson({
  id: 'energy-capstone', unit: 'capstone', title: 'One joule, from sunlight to the air', grammar: 'narrative',
  question: 'What do heat engines and living cells have in common when you follow the energy from beginning to end?',
  hook: { kind: 'stakes', text: 'The coal in a locomotive and the sugar in a leaf are the same captured sunlight. Follow one joule of it: does it ever get to go round again?', resolvedIn: 's9' },
  instruments: [chart], steps, claims,
  intents: [{ kind: 'figure', query: 'origin of coal from Carboniferous plants' }],
});
