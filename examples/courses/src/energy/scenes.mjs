// The scenes (mu-scene/1) of "Energy: A Short Reader": one per lesson, each a modelled picture of
// what that lesson is about, moved by a simulation kernel. Nothing here is code the app runs: the
// build attaches each scene to its lesson and validates it there.

import { actor, qty, rvar, beat, add, remove, point, run, set, emit, move, from, open, scene, card, linksOf } from '../scene-lib.mjs';
import capstoneLesson from './capstone.mjs';

// ------------------------------------------------------------------ c1.u1 Heat Engines
const heatEngines = scene('engine-bench', 'The smallest heat engine, running',
  card(
    'A hundred gas particles in a cylinder under a loaded piston, set between a burner and a cold sink.',
    'What does a machine need in order to turn heat into work, and where does the rest of the heat go?',
    'stochastic',
    {
      assumptions: ['Particles are hard discs that collide without loss.', 'Heat passes only through the wall that is in contact.'],
      simplifications: ['Two dimensions and a hundred particles, so readings jitter.', 'The load is changed in one move, which wastes work a careful engine would keep.'],
      establishes: ['The ledger’s work bar is the heat taken in minus the heat rejected, whatever the two are set to.', 'Without the cold sink the piston does not come back, so there is no second stroke.'],
      cannot: ['Give the efficiency of a real engine: the gas has no friction or leaks, and the ledger shows the lesson’s worked kilojoules, not the gas’s own units.'],
    },
  ), 'lab', {
    actors: [
      actor('source', 'Hot source', 'flame', 'centre', 'agent', { variant: 'burner', tone: 'a', size: 1.3 }),
      actor('cylinder', 'Cylinder', 'piston', 'on:source', 'store', { variant: 'cylinder', size: 1.4 }),
      actor('gas', 'Working fluid', 'atom', 'in:cylinder', 'subject', { variant: 'cloud', count: 100, size: 0.5, tone: 'd' }),
      actor('weight', 'Piston and load', 'crate', 'on:cylinder', 'subject', { variant: 'weight', size: 0.8, label: 'load' }),
      actor('sink', 'Cold sink', 'radiator', 'right', 'store', { variant: 'sink', tone: 'b', size: 1.8 }),
      actor('loop', 'Return line', 'pipe', 'front', 'path', { variant: 'elbow', tone: 'b', size: 1.6 }),
      actor('gauge', 'Thermometer', 'thermometer', 'left', 'gauge', { variant: 'bulb' }),
      actor('tally', 'Energy ledger', 'axis-frame', 'left', 'gauge', { variant: 'bar', size: 1.6, label: 'IN|WORK|OUT' }),
    ],
    quantities: [
      qty('T', 'Gas temperature', 'kT', 'gauge', 'level', { span: [0, 3.5] }),
      qty('L', 'Piston position', '', 'cylinder', 'length', { span: [0, 1.5] }),
      // the ledger keeps one cycle of the lesson's worked example (claim a1): heat in and heat rejected are set as the
      // bench sets them, and the work bar is computed from them by the first law, so it cannot disagree with the step
      qty('heatIn', 'Heat in', 'kJ', 'tally', 'height', { expr: 'qin', span: [0, 200], claim: 'a1' }),
      qty('work', 'Work out', 'kJ', 'tally', 'length', { expr: 'qin - qout', span: [0, 200], claim: 'a1' }),
      qty('heatOut', 'Heat rejected', 'kJ', 'tally', 'count', { expr: 'qout', span: [0, 200], claim: 'a1' }),
      qty('fire', 'Source in contact', '', 'source', 'height', { expr: 'hot', span: [-0.6, 1] }),
      qty('shed', 'Heat leaving at the sink', '', 'sink', 'heat', { expr: 'qout * cold', span: [0, 200] }),
      // on the ledger, read with the step that works it out: on the load it gave away the 6 kJ of work before the learner predicts it (s5)
      qty('eff', 'Efficiency', '%', 'tally', 'tag', { expr: '100 * (qin - qout) / qin', claim: 'a1' }),
    ],
    rule: {
      kernel: 'particles',
      wire: { box: 'cylinder', species: 'gas', piston: 'weight', hot: 'source', cold: 'sink' },
      params: { width: 1, height: 1, Lmin: 1, Lmax: 1.5, M: 20, damp: 2, 'gas.n': 100, 'gas.T': 1, Th: 3, Tc: 1, load: '115 + (heavy - 115) * on', hot: 'hot', cold: 'cold' },
      vars: {
        heavy: rvar('real', 130, 260, 180, 'Load to lift'),
        on: rvar('int', 0, 1, 0, 'Load on the piston'),
        hot: rvar('int', 0, 1, 0, 'Touching the hot source'),
        cold: rvar('int', 0, 1, 0, 'Touching the cold sink'),
        qin: rvar('real', 20, 200, 100, 'Heat in per cycle', { unit: 'kJ', claim: 'a1' }),
        qout: rvar('real', 0, 220, 94, 'Heat rejected per cycle', { unit: 'kJ', claim: 'a1' }),
      },
    },
    steps: [
      beat('s2', 'medium', ['source', 'sink'], ['source', 'Hot source, cold sink'], [add(['source', 'sink'], 'left-right')]),
      beat('s3', 'medium', ['cylinder', 'loop', 'sink'], ['gas', 'The working fluid'], [add(['cylinder', 'gas', 'weight', 'loop'], 'bottom-up'), run('gas')], { run: { for: 2 } }),
      beat('s4', 'wide', null, ['weight', 'Heat in, the load rises'], [set(['weight', 'source'], { on: 1, hot: 1 }), emit('source', 'glow'), run('gas')], { run: { until: 'extended', for: 40, rate: 2 } }),
      beat('s6', 'close', 'tally', ['tally', 'Work is heat in minus out'], [add(['gauge', 'tally'], 'left-right'), set('tally', { qin: 100, qout: 94 }), point('tally')]),
      beat('s7', 'close', 'cylinder', ['cylinder', 'No sink, no return stroke'], [remove('sink'), set(['weight', 'source'], { on: 0, hot: 0 }), run('gas')], { run: { for: 5, rate: 2 } }),
      beat('s8', 'two', ['cylinder', 'sink'], ['sink', 'Rejected heat leaves here'], [add('sink'), set(['sink', 'tally'], { cold: 1, qout: 40 }), emit('cylinder', 'flow', 'sink'), run('gas')], { run: { until: 'returned', for: 60, rate: 2 } }),
      beat('s10', 'handover', null, ['weight', 'Try a heavier load'], [point('weight')]),
    ],
    links: linksOf('engine', { source: 'source', sink: 'sink', fluid: 'gas', piston: 'weight', loop: 'loop' }),
  });

// ------------------------------------------------------------------ c1.u2 The Carnot Cycle
const carnot = scene('carnot-limit', 'One gas between two temperatures',
  card(
    'A gas in a cylinder that touches a hot plate, then a cold sink, with a thermometer on each reservoir.',
    'What sets the best efficiency any engine could reach between two temperatures?',
    'stochastic',
    {
      assumptions: ['The limit shown is one minus the cold temperature over the hot temperature, both in kelvin.', 'Particles are hard discs; heat crosses only at the wall in contact.'],
      simplifications: ['The gas here is not run reversibly, so what it achieves stays under the limit.', 'The reservoirs keep their temperatures whatever they give or take.'],
      establishes: ['Doubling the hot temperature does not double the limit.', 'The limit depends on the two temperatures and on nothing else.'],
      cannot: ['Show the four reversible steps one at a time: the gas expands and returns, without the two steps that exchange no heat.'],
    },
  ), 'lab', {
    actors: [
      actor('hotplate', 'Hot reservoir', 'heater', 'centre', 'agent', { variant: 'plate', tone: 'a', size: 1.6 }),
      actor('cylinder', 'Cylinder', 'piston', 'on:hotplate', 'store', { variant: 'cylinder', size: 1.6 }),
      actor('gas', 'Gas', 'atom', 'in:cylinder', 'subject', { variant: 'cloud', count: 80, size: 0.5, tone: 'd' }),
      actor('weight', 'Piston', 'crate', 'on:cylinder', 'subject', { variant: 'weight', size: 0.7 }),
      actor('coldsink', 'Cold reservoir', 'radiator', 'right', 'store', { variant: 'sink', tone: 'b', size: 2 }),
      actor('hotgauge', 'Hot temperature', 'thermometer', 'back', 'gauge', { variant: 'bulb', tone: 'a', size: 1.6 }),
      actor('coldgauge', 'Cold temperature', 'thermometer', 'back', 'gauge', { variant: 'bulb', tone: 'b', size: 1.6 }),
      actor('ceiling', 'Carnot limit', 'axis-frame', 'left', 'gauge', { variant: 'bar', size: 1.5, label: 'LIMIT|GAS' }),
    ],
    quantities: [
      qty('hotT', 'Hot reservoir', 'K', 'hotgauge', 'level', { expr: 'hotK', span: [0, 1300] }),
      qty('coldT', 'Cold reservoir', 'K', 'coldgauge', 'level', { expr: 'coldK', span: [0, 1300] }),
      qty('limit', 'Carnot limit', '%', 'ceiling', 'height', { expr: 'carnot * 100', span: [0, 100] }),
      qty('achieved', 'This gas achieved', '%', 'ceiling', 'length', { expr: 'eta * 100', span: [0, 100] }),
      qty('glow', 'Hot plate', '', 'hotplate', 'glow', { expr: 'hotK / 1200', span: [0, 1] }),
      qty('L', 'Piston position', '', 'cylinder', 'length', { span: [0, 1.5] }),
    ],
    rule: {
      kernel: 'particles',
      wire: { box: 'cylinder', species: 'gas', piston: 'weight', hot: 'hotplate', cold: 'coldsink' },
      params: { width: 1, height: 1, Lmin: 1, Lmax: 1.5, M: 20, damp: 2, 'gas.n': 80, 'gas.T': 1, Th: 'hotK / 300', Tc: 'coldK / 300', load: '60 + 30 * on', hot: 'hot', cold: 'cold' },
      vars: {
        hotK: rvar('real', 400, 1200, 600, 'Hot reservoir', { unit: 'K' }),
        coldK: rvar('real', 150, 300, 300, 'Cold reservoir', { unit: 'K' }),
        on: rvar('int', 0, 1, 0, 'Load on the piston'),
        hot: rvar('int', 0, 1, 0, 'Touching the hot reservoir'),
        cold: rvar('int', 0, 1, 0, 'Touching the cold reservoir'),
      },
    },
    steps: [
      beat('s2', 'wide', null, ['gas', 'One gas, two reservoirs'], [add(['hotplate', 'cylinder', 'gas', 'weight', 'coldsink'], 'left-right'), run('gas')], { run: { for: 2 } }),
      beat('s3', 'close', 'cylinder', ['hotplate', 'Heat crosses here'], [set(['weight', 'hotplate'], { on: 1, hot: 1 }), emit('hotplate', 'flow', 'cylinder'), run('gas')], { run: { until: 'extended', for: 40, rate: 2 } }),
      beat('s4', 'two', ['hotgauge', 'coldgauge'], ['hotgauge', 'Hot above, cold below'], [add(['hotgauge', 'coldgauge'], 'left-right'), point('hotgauge')]),
      beat('s5', 'close', 'ceiling', ['ceiling', 'One minus cold over hot'], [add('ceiling'), point('ceiling')]),
      beat('s6', 'medium', ['hotplate', 'hotgauge', 'ceiling'], ['ceiling', 'Twice as hot, not twice'], [set('hotplate', { hotK: 1200 }), emit('hotplate', 'glow')]),
      beat('s8', 'handover', null, ['coldgauge', 'Kelvin, never Celsius'], [point(['hotgauge', 'coldgauge'])]),
    ],
    // the four stages are four states of one engine; each rises into the part that acts in it: the hot plate gives the
    // heat of the hot expansion, the piston rises in the free expansion, the cold sink takes the heat of the cold
    // compression, the cylinder closes the free compression. The chart (limit) has no nodes: the gauges and the
    // ceiling rise from the foot of the plate until a chart can carry node pictures.
    links: linksOf('cycle', { hotExpand: 'hotplate', freeExpand: 'weight', coldCompress: 'coldsink', freeCompress: 'cylinder' }),
  });

// ------------------------------------------------------------------ c1.u3 Entropy
const entropy = scene('entropy-mixing', 'Hot beside cold, and the ledger of entropy',
  card(
    'A box with fast particles in one half and slow ones in the other, a thermometer for each of the two blocks they stand for, and a balance that weighs the entropy the hot block loses against what the cold block gains.',
    'Energy is the same before and after. What makes the film run one way only?',
    'stochastic',
    {
      assumptions: ['Entropy lost or gained is the heat passed divided by the absolute temperature of the side.', 'Collisions are elastic: no energy leaves the box.'],
      simplifications: ['The two sides are gases in one box, not two solid blocks.', 'The heat passed is a number you set; the box shows the mixing, the thermometers and the balance show the bookkeeping, at the blocks’ temperatures.'],
      establishes: ['Heat passing from hot to cold adds more entropy than it removes.', 'Once mixed, the particles are not seen to sort themselves again.'],
      cannot: ['Prove that unmixing never happens: with this few particles it is only very unlikely.'],
    },
  ), 'lab', {
    actors: [
      actor('box', 'Isolated box', 'gas-box', 'centre', 'store', { variant: 'two-chamber', size: 1.8 }),
      actor('hotgas', 'Hot side', 'atom', 'in:box', 'subject', { variant: 'cloud', count: 60, size: 0.5, tone: 'a' }),
      actor('coldgas', 'Cold side', 'atom', 'in:box', 'subject', { variant: 'cloud', count: 60, size: 0.5, tone: 'b' }),
      actor('hotgauge', 'Hot thermometer', 'thermometer', 'front', 'gauge', { variant: 'bulb', tone: 'a', size: 1.6 }),
      actor('coldgauge', 'Cold thermometer', 'thermometer', 'right', 'gauge', { variant: 'bulb', tone: 'b', size: 1.6 }),
      actor('ledger', 'Entropy lost against gained', 'balance', 'right', 'gauge', { variant: 'scales', size: 1.6 }),
    ],
    quantities: [
      qty('hotK', 'Hot block', 'K', 'hotgauge', 'level', { expr: 'Th', span: [0, 700] }),
      qty('coldK', 'Cold block', 'K', 'coldgauge', 'level', { expr: 'Tc', span: [0, 700] }),
      qty('lost', 'Entropy lost by the hot side', 'J/K', 'ledger', 'tag', { expr: 'Q / Th' }),
      qty('gained', 'Entropy gained by the cold side', 'J/K', 'ledger', 'tag', { expr: 'Q / Tc' }),
      qty('net', 'Change in total entropy', 'J/K', 'ledger', 'angle', { expr: 'Q / Tc - Q / Th', span: [-2, 2] }),
      qty('mix', 'How mixed', '', 'box', 'tag'),
    ],
    rule: {
      kernel: 'particles',
      wire: { box: 'box', species: ['hotgas', 'coldgas'] },
      params: { width: 2, height: 1, Lmin: 2, Lmax: 2, 'hotgas.n': 60, 'hotgas.T': 'Th / 100', 'hotgas.side': 1, 'coldgas.n': 60, 'coldgas.T': 'Tc / 100', 'coldgas.side': 2 },
      vars: {
        Th: rvar('real', 300, 600, 400, 'Hot block temperature', { unit: 'K' }),
        Tc: rvar('real', 200, 300, 300, 'Cold block temperature', { unit: 'K' }),
        Q: rvar('real', -2400, 2400, 1200, 'Heat passing, hot to cold', { unit: 'J' }),
      },
    },
    steps: [
      beat('s1', 'medium', ['hotgauge', 'box', 'coldgauge'], ['box', 'Hot beside cold'], [add(['hotgauge', 'box', 'hotgas', 'coldgas', 'coldgauge'], 'left-right')]),
      beat('s3', 'medium', ['box', 'ledger'], ['ledger', 'Lost against gained'], [add('ledger'), point('ledger')]),
      beat('s4', 'cutaway', 'box', ['box', 'Three out, four in'], [open('box'), emit('hotgauge', 'flow', 'coldgauge'), run(['hotgas', 'coldgas'])], { run: { until: 'mixed', for: 60, rate: 2 }, cut: 'box' }),
      beat('s5', 'close', 'ledger', ['ledger', 'Equal temperatures, no change'], [set('hotgauge', { Th: 300 })]),
      beat('s6', 'two', ['hotgauge', 'ledger'], ['ledger', 'Backwards: entropy would fall'], [set(['hotgauge', 'ledger'], { Th: 400, Q: -1200 })]),
      beat('s7', 'medium', 'ledger', ['ledger', 'Two lost, four gained'], [set(['hotgauge', 'ledger'], { Th: 600, Q: 1200 })]),
      beat('s9', 'handover', null, ['box', 'Mixed, and it stays mixed'], [set('ledger', { Q: 1200 }), run(['hotgas', 'coldgas'])], { run: { for: 4 } }),
    ],
    links: linksOf('blocks', { Th: 'hotgauge', Tc: 'coldgauge', Q: 'box', lost: 'hotgas', gained: 'coldgas', net: 'ledger' }),
  });

// ------------------------------------------------------------------ c2.u1 Capturing Light
const light = scene('water-split', 'Light splits water at the thylakoid membrane',
  card(
    'Water molecules at a thylakoid membrane in the light: each event takes two of them apart into one oxygen molecule and four hydrogen nuclei, which stay inside.',
    'Where does the oxygen come from, and what is left behind when it goes?',
    'deterministic',
    {
      assumptions: ['Two water molecules give one oxygen molecule and four protons; every atom is kept.', 'Two electrons end on each NADPH, so one event loads two.'],
      simplifications: ['Electrons are not drawn: only where they end, on NADPH.', 'The antenna, the two photosystems and the carrier chain are one membrane.', 'Rate follows the light and nothing else.'],
      establishes: ['The oxygen released comes from water.', 'With no light, nothing happens.'],
      cannot: ['Say how many photons each event needs, or how many protons the carriers pump besides.'],
    },
  ), 'micro', {
    actors: [
      // one cut chloroplast fills the stage; every molecule of the reaction lies inside it, sized to it
      actor('thylakoid', 'Thylakoid membrane, in a chloroplast', 'organelle', 'centre', 'setting', { variant: 'thylakoid', size: 2, tone: 'e' }),
      actor('sun', 'Light', 'sun', 'left', 'agent', { variant: 'rays', tone: 'c', size: 0.9 }),
      actor('water', 'Water', 'molecule', 'in:thylakoid', 'subject', { variant: 'water', count: 6, size: 1, tone: 'b' }),
      actor('oxygen', 'Oxygen', 'molecule', 'in:thylakoid', 'subject', { variant: 'oxygen', count: 3, size: 1, tone: 'a' }),
      actor('protons', 'Protons inside the thylakoid', 'atom', 'in:thylakoid', 'subject', { variant: 'cloud', count: 12, size: 0.9, tone: 'c' }),
      actor('nadph', 'NADPH', 'molecule', 'in:thylakoid', 'store', { variant: 'generic', size: 0.9, tone: 'e' }),
    ],
    quantities: [
      qty('water.n', 'Water', 'molecules', 'water', 'count'),
      qty('oxygen.n', 'Oxygen', 'molecules', 'oxygen', 'count'),
      qty('protons.n', 'Protons inside', '', 'protons', 'count'),
      qty('loaded', 'NADPH loaded', 'molecules', 'nadph', 'glow', { expr: '2 * done', span: [0, 6] }),
      qty('lit', 'Light', '%', 'sun', 'glow', { expr: 'light * 100', span: [0, 100] }),
      qty('hydrogen', 'Hydrogen atoms, all told', 'atoms', 'thylakoid', 'tag', { expr: 'atoms.H' }),
    ],
    rule: {
      kernel: 'reaction',
      wire: { reactants: ['water'], products: ['oxygen', 'protons'], catalyst: 'thylakoid' },
      net: { species: { water: 'H2O', oxygen: 'O2', protons: 'H' }, equation: { in: { water: 2 }, out: { oxygen: 1, protons: 4 } } },
      params: { 'water.n': 6, rate: '0.6 * light' },
      vars: { light: rvar('real', 0, 1, 0, 'Light') },
    },
    steps: [
      beat('s2', 'medium', ['sun', 'thylakoid'], ['thylakoid', 'A photon is absorbed'], [add(['thylakoid', 'sun'], 'bottom-up'), set('sun', { light: 1 }), emit('sun', 'dashes', 'thylakoid')]),
      beat('s3', 'medium', 'thylakoid', ['water', 'What replaces the electron?'], [add('water')]),
      beat('s4', 'cutaway', 'thylakoid', ['thylakoid', 'Water is split'], [open('thylakoid'), from('oxygen', 'thylakoid'), run('water')], { run: { until: 'step', for: 8 }, cut: 'thylakoid' }),
      beat('s6', 'medium', 'thylakoid', ['protons', 'Protons pile up inside'], [add('protons'), from('protons', 'thylakoid'), run('water'), emit('thylakoid', 'flow', 'protons')], { run: { until: 'step', for: 20 } }),
      beat('s8', 'cutaway', 'thylakoid', ['nadph', 'A second photon lifts it'], [add('nadph'), emit('sun', 'glow'), run('water'), emit('thylakoid', 'stream', 'nadph')], { run: { until: 'done', for: 20 }, cut: 'thylakoid' }),
      beat('s9', 'close', 'thylakoid', ['nadph', 'Stored: protons and NADPH'], [emit('thylakoid', 'stream', 'nadph')]),
      beat('s10', 'handover', null, ['sun', 'No light, no oxygen'], [point('water')]),
    ],
    links: [
      ...linksOf('light', { antenna: 'sun', water: 'water', centre: 'thylakoid', oxygen: 'oxygen', chain: 'thylakoid', protons: 'protons', ps1: 'thylakoid', nadph: 'nadph' }),
      ...linksOf('electron', { inWater: 'water', pair: 'thylakoid', lifted: 'sun', carried: 'thylakoid', atPs1: 'thylakoid', lifted2: 'sun', onNadph: 'nadph' }),
    ],
  });

// ------------------------------------------------------------------ c2.u2 Building Sugar
const sugar = scene('calvin-supply', 'A cycle that runs on borrowed light',
  card(
    'The Calvin cycle as a wheel in the stroma, fed from two small stores of ATP and NADPH that only the light refills.',
    'The cycle absorbs no light. Why does it stop in the dark?',
    'deterministic',
    {
      assumptions: ['Three turns spend nine ATP and six NADPH and give one spare three-carbon sugar.', 'The cycle slows in proportion as either store runs low.'],
      simplifications: ['One wheel stands for fixation, reduction and regeneration.', 'Carbon dioxide is always available.', 'Time is in arbitrary units; a real stroma holds minutes of supply.'],
      establishes: ['With the light off the stores drain and the wheel stops.', 'With the light back the same wheel turns again.'],
      cannot: ['Give real rates or real store sizes.'],
    },
  ), 'micro', {
    actors: [
      // one cut chloroplast fills the stage; the cycle, its two stores, the carbon in and the sugar out lie inside it
      actor('chloro', 'Chloroplast stroma', 'organelle', 'centre', 'setting', { variant: 'thylakoid', size: 2, tone: 'e' }),
      actor('co2', 'Carbon dioxide', 'molecule', 'in:chloro', 'subject', { variant: 'co2', count: 3, size: 0.8, tone: 'd' }),
      actor('atp', 'ATP store', 'beaker', 'in:chloro', 'store', { variant: 'graduated', tone: 'a', label: 'ATP', size: 0.7 }),
      actor('cycle', 'Calvin cycle', 'gear', 'in:chloro', 'agent', { variant: 'spur', size: 0.8 }),
      actor('nadph', 'NADPH store', 'beaker', 'in:chloro', 'store', { variant: 'graduated', tone: 'b', label: 'NADPH', size: 0.7 }),
      actor('sugar', 'Spare three-carbon sugars', 'molecule', 'in:chloro', 'store', { variant: 'glucose', count: 6, size: 0.8, tone: 'c' }),
      actor('sun', 'Light on the thylakoids', 'sun', 'left', 'agent', { variant: 'rays', tone: 'c', size: 0.9 }),
    ],
    quantities: [
      qty('atp', 'ATP in store', '', 'atp', 'level', { span: [0, 9] }),
      qty('nadph', 'NADPH in store', '', 'nadph', 'level', { span: [0, 6] }),
      qty('sugar', 'Spare sugars made', '', 'sugar', 'count', { span: [0, 6] }),
      qty('turning', 'Cycle speed', 'of full', 'cycle', 'speed', { expr: 'fix.rate', span: [0, 1] }),
      qty('lit', 'Light', '%', 'sun', 'glow', { expr: 'light * 100', span: [0, 100] }),
    ],
    rule: {
      kernel: 'stocks',
      wire: { stocks: ['atp', 'nadph', 'sugar'], flows: ['cycle', 'sun'] },
      net: {
        flows: [
          { id: 'supplyA', to: 'atp', rate: '9 * light' },
          { id: 'supplyN', to: 'nadph', rate: '6 * light' },
          { id: 'spendA', from: 'atp', rate: '9 * min(1, atp / 9, nadph / 6)' },
          { id: 'spendN', from: 'nadph', rate: '6 * min(1, atp / 9, nadph / 6)' },
          { id: 'fix', to: 'sugar', rate: 'min(1, atp / 9, nadph / 6)' },
        ],
      },
      params: { 'atp.level': 9, 'nadph.level': 6, 'sugar.level': 0, light: 'light', floor: 0.3 },
      vars: { light: rvar('real', 0, 1, 1, 'Light on the thylakoids') },
    },
    steps: [
      beat('s1', 'establish', null, ['cycle', 'A cycle that sees no light'], [add(['chloro', 'co2', 'atp', 'cycle', 'nadph'], 'left-right')]),
      beat('s2', 'medium', 'chloro', ['co2', 'Carbon from the air enters'], [emit('co2', 'flow', 'cycle'), run('cycle')], { run: { for: 1 } }),
      beat('s3', 'medium', ['chloro', 'sugar'], ['sugar', 'One in six leaves'], [add('sugar'), emit('atp', 'stream', 'cycle'), emit('nadph', 'stream', 'cycle'), run('cycle')], { run: { for: 3 } }),
      beat('s4', 'medium', ['sun', 'chloro'], ['sun', 'Now switch the light off'], [add('sun'), emit('sun', 'dashes', 'chloro')]),
      beat('s5', 'cutaway', 'chloro', ['atp', 'It runs on borrowed light'], [set('sun', { light: 0 }), run('cycle')], { run: { until: 'extinct', for: 30 } }),
      beat('s6', 'close', 'chloro', ['cycle', 'Full light, turning again'], [set('sun', { light: 1 }), emit('sun', 'glow'), run('cycle')], { run: { for: 3 } }),
      beat('s9', 'handover', null, ['atp', 'A store, and a clock'], [point(['atp', 'nadph'])]),
    ],
    links: [
      ...linksOf('calvin', { fix: 'co2', reduce: 'cycle', regen: 'chloro' }),
      ...linksOf('supply', { light: 'sun', co2: 'co2', atp: 'atp', nadph: 'nadph', turns: 'cycle', sugar: 'sugar' }),
    ],
  });

// ------------------------------------------------------------------ c2.u3 Burning Sugar
const respiration = scene('sugar-burned', 'Glucose and oxygen in, carbon dioxide and water out',
  card(
    'A mitochondrion taking one glucose apart: glycolysis splits it into two pyruvate, then oxygen takes them apart into carbon dioxide and water, with ATP synthase turning as the reaction goes.',
    'What is the oxygen for, and where does the ATP come from?',
    'deterministic',
    {
      assumptions: ['One glucose and six oxygen give six carbon dioxide and six water; every atom is kept.', 'About thirty ATP are counted per glucose, as the text says: two from glycolysis, the rest after it.'],
      simplifications: [
        'The reaction kernel knows one equation, so glycolysis is a stage the step sets: the glucose becomes two pyruvate and two ATP are counted.',
        'Each pyruvate is counted with the hydrogen glycolysis loads onto carriers for it, so here it is half a glucose (C3H6O3) and the six oxygen end as six water.',
        'The citric acid cycle and the electron chain are one event per pyruvate, so carbon dioxide and water appear together.',
        'The proton store is not drawn: the synthase simply turns while the reaction runs.',
      ],
      establishes: ['Without oxygen the reaction cannot go.', 'The atoms of the sugar leave as carbon dioxide and water.', 'Glycolysis alone gives two ATP of the glucose’s thirty.'],
      cannot: ['Show that the carbon leaves before any oxygen is used; the process plate shows that order.'],
    },
  ), 'micro', {
    actors: [
      // one cut mitochondrion fills the stage; sugar and oxygen go in, carbon dioxide and water come out, inside it
      actor('mito', 'Mitochondrion', 'organelle', 'centre', 'setting', { variant: 'cristae', size: 2, tone: 'a' }),
      actor('glucose', 'Glucose', 'molecule', 'in:mito', 'subject', { variant: 'glucose', size: 0.9, tone: 'c' }),
      // glycolysis splits the glucose into two pyruvate before any oxygen is used (claim k3); they are what the oxygen burns
      actor('pyruvate', 'Pyruvate', 'molecule', 'in:mito', 'subject', { variant: 'pyruvate', count: 2, size: 0.8, tone: 'c' }),
      actor('oxygen', 'Oxygen', 'molecule', 'in:mito', 'subject', { variant: 'oxygen', count: 6, size: 0.7, tone: 'a' }),
      actor('synthase', 'ATP synthase', 'turbine', 'in:mito', 'gauge', { variant: 'water', size: 0.6 }),
      actor('co2', 'Carbon dioxide', 'molecule', 'in:mito', 'subject', { variant: 'co2', count: 6, size: 0.7, tone: 'd' }),
      actor('water', 'Water', 'molecule', 'in:mito', 'subject', { variant: 'water', count: 6, size: 0.7, tone: 'b' }),
      actor('atp', 'ATP', 'droplet', 'in:mito', 'store', { variant: 'bead', count: 30, size: 0.5, tone: 'e' }),
      actor('twin', 'A chloroplast, for comparison', 'organelle', 'right', 'setting', { variant: 'chloroplast', size: 1.4, tone: 'e' }),
    ],
    quantities: [
      qty('pyruvate.n', 'Pyruvate', 'molecules', 'pyruvate', 'count'),
      qty('oxygen.n', 'Oxygen', 'molecules', 'oxygen', 'count'),
      qty('co2.n', 'Carbon dioxide', 'molecules', 'co2', 'count'),
      qty('water.n', 'Water', 'molecules', 'water', 'count'),
      // two from glycolysis, then about fourteen as each pyruvate is burned: thirty in all, two of them first (claims k3, k9, a1)
      qty('made', 'ATP from the glucose, about', 'molecules', 'atp', 'count', { expr: '2 * split + floor(14 * through)', span: [0, 30], source: 'document', claim: 'a1' }),
      // the synthase shows its total first, so a settled frame reads what it made, never "turning 0" beside it
      qty('turned', 'ATP made since glycolysis, about', 'molecules', 'synthase', 'tag', { expr: 'floor(14 * through)', source: 'document', claim: 'a1' }),
      qty('spin', 'Synthase turning', '', 'synthase', 'speed', { expr: 'rate', span: [0, 1] }),
      qty('carbon', 'Carbon atoms, all told', 'atoms', 'mito', 'tag', { expr: 'atoms.C' }),
    ],
    rule: {
      kernel: 'reaction',
      wire: { reactants: ['pyruvate', 'oxygen'], products: ['co2', 'water'], catalyst: 'mito' },
      net: { species: { pyruvate: 'C3H6O3', oxygen: 'O2', co2: 'CO2', water: 'H2O' }, equation: { in: { pyruvate: 1, oxygen: 3 }, out: { co2: 3, water: 3 } } },
      params: { 'pyruvate.n': 2, 'oxygen.n': 'air', rate: '0.4 * go', energy: -1435 },
      vars: {
        split: rvar('int', 0, 1, 0, 'Glycolysis done'),
        go: rvar('int', 0, 1, 0, 'Reaction running'),
        air: rvar('int', 0, 6, 6, 'Oxygen supplied', { unit: 'molecules' }),
      },
    },
    steps: [
      beat('s1', 'medium', 'mito', ['glucose', 'Glucose arrives'], [add(['glucose', 'mito', 'synthase'], 'left-right')]),
      // glycolysis: the glucose becomes two pyruvate, and the first two ATP stand beside them
      beat('s2', 'medium', ['pyruvate', 'atp'], ['atp', 'A small first payment'], [{ verb: 'become', who: 'glucose', to: 'pyruvate' }, set('atp', { split: 1 }), add('atp')]),
      beat('s4', 'cutaway', 'mito', ['oxygen', 'What is the oxygen for?'], [add('oxygen')]),
      beat('s5', 'top', ['mito', 'water'], ['water', 'Oxygen ends up as water'], [set('mito', { go: 1 }), from('co2', 'mito'), from('water', 'mito'), run('pyruvate')], { run: { until: 'step', for: 10 } }),
      // the synthase and the ATP it makes: its total and the count of all the ATP are the two readouts
      beat('s6', 'medium', ['synthase', 'atp'], ['synthase', 'Most ATP is made here'], [run('pyruvate'), emit('mito', 'flow', 'synthase'), emit('synthase', 'stream', 'atp')], { run: { until: 'done', for: 20 } }),
      beat('s9', 'two', ['mito', 'twin'], ['twin', 'Same enzyme, opposite direction'], [add('twin'), emit('twin', 'stream', 'synthase')]),
      beat('s10', 'handover', ['synthase', 'atp'], ['synthase', 'A leak would bypass this'], [point('synthase')]),
    ],
    links: [
      ...linksOf('resp', { glucose: 'glucose', glycolysis: 'pyruvate', citric: 'mito', co2: 'co2', carriers: 'mito', chain: 'mito', water: 'water', gradient: 'mito', synthase: 'synthase', atp: 'atp' }),
      ...linksOf('twins', { aLight: 'twin', aWater: 'twin', aOxygen: 'twin', aNadp: 'twin', aChain: 'twin', aStore: 'twin', aSynth: 'twin', aAtp: 'twin', bWater: 'water', bOxygen: 'oxygen', bNadh: 'mito', bChain: 'mito', bStore: 'mito', bSynth: 'synthase', bAtp: 'atp' }),
    ],
  });

// ------------------------------------------------------------------ capstone: one joule, from sunlight to the air
const chart = capstoneLesson.instruments.find((i) => i.id === 'joule');
const SCRIPT = ['e1', 'e2', 'e3', 'e4', 'e4', 'e4', 'e5', 'e10', 'e11', 'e12', 'e13'].map((id) => chart.edges.find((e) => e.id === id).label);

const capstone = scene('one-joule', 'One joule, from the leaf to the air',
  card(
    'The stations one parcel of sunlight passes: leaf, chloroplast, sugar, then either the cell or an engine, and at last the surroundings. The parcel is moved by the same chart the plate shows.',
    'Where does a joule of sunlight end up, whichever road it takes?',
    'deterministic',
    {
      assumptions: ['The chart of the plate is played as written; the scene adds nothing to it.'],
      simplifications: ['Each station is one object; the parcel is drawn as a single bead.', 'Only the road through the engine is played; the road through the cell is shown standing.'],
      establishes: ['Every road ends in the surroundings.', 'Nothing leads back from there.'],
      cannot: ['Say how much energy takes each road, or how long any stage lasts.'],
    },
  ), 'field', {
    actors: [
      // the stations stand close in two rows: sun, leaf, sugar at the back; in front the surroundings, the engine on its
      // fire and the cell, so each road from the sugar goes to a neighbour (the cell straight in front of it, the fire
      // beside that). One group fills the stage instead of a ring of specks
      actor('sun', 'Sunlight', 'sun', 'grid:1/6', 'agent', { variant: 'rays', tone: 'c', size: 1.4 }),
      actor('leaf', 'Leaf: protons, ATP and NADPH', 'leaf', 'grid:2/6', 'subject', { variant: 'broad', size: 2, tone: 'e' }),
      actor('sugar', 'Spare sugar', 'molecule', 'grid:3/6', 'store', { variant: 'glucose', size: 1.8, tone: 'c' }),
      actor('mito', 'The cell: carriers, protons, ATP', 'organelle', 'grid:6/6', 'subject', { variant: 'mitochondrion', size: 2, tone: 'a' }),
      actor('fuel', 'Fuel in the firebox', 'flame', 'grid:5/6', 'agent', { variant: 'fire', tone: 'a', size: 1.5 }),
      actor('engine', 'Hot working fluid', 'piston', 'on:fuel', 'subject', { variant: 'engine', size: 1.5 }),
      actor('ambient', 'Ambient heat', 'radiator', 'grid:4/6', 'store', { variant: 'fins', tone: 'b', size: 1.8 }),
      actor('joule', 'One joule', 'droplet', 'on:sun', 'subject', { variant: 'bead', size: 0.8, tone: 'c' }),
    ],
    quantities: [
      qty('at.sun', 'In the sunlight', '', 'sun', 'glow'),
      qty('inleaf', 'In the leaf', '', 'leaf', 'glow', { expr: 'at.gradient + at.carriers + at.calvin' }),
      qty('at.sugar', 'In the sugar', '', 'sugar', 'glow'),
      qty('at.fuel', 'In the fuel', '', 'fuel', 'glow'),
      qty('q', 'Heat held by the fluid', 'units', 'engine', 'tag'),
      qty('inengine', 'In the engine', '', 'engine', 'heat', { expr: 'at.hot + at.work' }),
      qty('at.ambient', 'In the surroundings', '', 'ambient', 'heat'),
      qty('turns', 'Turns of the Calvin cycle', '', 'leaf', 'tag'),
    ],
    rule: {
      kernel: 'machine',
      wire: { states: ['sun', 'leaf', 'sugar', 'mito', 'fuel', 'engine', 'ambient'], token: 'joule' },
      net: { chart: { nodes: chart.nodes, edges: chart.edges, vars: chart.vars, props: chart.props }, script: SCRIPT },
      params: { every: 1 },
    },
    steps: [
      beat('s1', 'two', ['sun', 'leaf'], ['joule', 'Follow one joule'], [add(['sun', 'leaf', 'joule'], 'left-right'), emit('sun', 'dashes', 'leaf')]),
      beat('s2', 'medium', ['leaf', 'sugar'], ['sugar', 'Caught, then stored as sugar'], [add('sugar'), emit('leaf', 'flow', 'sugar'), run('joule'), move('joule', 'sugar')], { run: { for: 7.5 } }),
      beat('s3', 'two', ['sugar', 'mito'], ['mito', 'One road: through the cell'], [add('mito'), emit('sugar', 'flow', 'mito')]),
      beat('s4', 'medium', ['engine', 'fuel', 'sugar'], ['fuel', 'The other road: burned'], [add(['fuel', 'engine'], 'bottom-up'), emit('sugar', 'flow', 'fuel'), run('joule'), move('joule', 'engine')], { run: { for: 2 } }),
      beat('s5', 'close', 'engine', ['engine', 'Half is work'], [run('joule'), emit('engine', 'puffs')], { run: { for: 1 } }),
      beat('s8', 'medium', ['mito', 'engine', 'ambient'], ['ambient', 'Every road ends here'], [add('ambient'), emit('engine', 'flow', 'ambient'), run('joule'), move('joule', 'ambient')], { run: { for: 1 } }),
      beat('s10', 'handover', null, ['ambient', 'No road leads back'], [point('ambient')]),
    ],
    links: linksOf('joule', { sun: 'sun', gradient: 'leaf', carriers: 'leaf', calvin: 'leaf', sugar: 'sugar', oxidised: 'mito', mito: 'mito', atp: 'mito', fuel: 'fuel', hot: 'engine', work: 'engine', ambient: 'ambient' }),
  });

/** Scenes by unit id (and the capstone). */
export default { 'c1.u1': heatEngines, 'c1.u2': carnot, 'c1.u3': entropy, 'c2.u1': light, 'c2.u2': sugar, 'c2.u3': respiration, capstone };
