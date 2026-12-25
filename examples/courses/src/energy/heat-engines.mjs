// Energy reader, c1.u1 "Heat Engines": a construction lesson. The learner builds the smallest
// thing the text calls a heat engine, reads its energy budget, then breaks it four ways.

import { ask, doc, own, step, glyph, lesson } from '../lib.mjs';

const parts = [
  {
    id: 'source', name: 'Hot source', role: 'foundational', slot: { at: [-2, 0, 0] },
    glyph: glyph(
      ['rect', [50, 62], [56, 44], 'ink', 'hatch', { h: 30 }],
      ['blob', [50, 60], [30, 26], 'a', 'wash', { h: 14 }],
      ['path', [50, 56], [22, 34], 'accent', 'solid', { pts: [[40, 72], [43, 56], [48, 62], [52, 40], [58, 56], [61, 50], [62, 72]] }],
      ['rect', [50, 30], [14, 20], 'ink', 'solid', { h: 40 }],
    ),
    what: 'The firebox: wherever the heat comes from. Coal under a boiler, petrol burning in a cylinder, a gas flame in a turbine.',
    why: 'An engine has nothing to convert unless heat enters it. Every joule of work on the shaft was first a joule taken in here.',
    exercise: ask('check', 'The firebox supplies 100 kJ in one cycle. What is the most work the shaft could deliver in that cycle, by the first law alone?', 1, [
      ['More than 100 kJ, if the mechanism is clever enough', 'This treats the mechanism as a source of energy. It would predict an engine that runs with the fire out, which the energy budget forbids.', 100],
      ['100 kJ at the very most', 'Right: the first law caps the work at the heat absorbed. The text adds that in practice the engine always delivers less.', 100],
      ['It depends on which working fluid is used', 'This makes the fluid part of the budget. It would predict different totals for steam and for air, but the budget counts heat in and heat out only.'],
    ], { expr: 'work', set: { heatIn: 100, heatOut: 0 } }), // the bench's ledger with nothing rejected: the first law's ceiling
    check: ask('check', 'Steam engine, petrol engine, gas turbine. According to the text, what do they not differ in?', 2, [
      ['The working fluid', 'The text names the working fluid as one of the things that does differ between them.'],
      ['The way the heat is supplied', 'The text names the way heat is supplied as the other thing that differs.'],
      ['The bookkeeping of energy', 'Right: heat in, part of it out as work, the rest rejected. All three keep the same ledger.'],
    ]),
  },
  {
    id: 'sink', name: 'Cold sink', role: 'foundational', slot: { at: [2, 0, 0] },
    glyph: glyph(
      ['rect', [50, 58], [60, 40], 'd', 'wash', { h: 22 }],
      ['path', [50, 50], [48, 8], 'd', 'none', { pts: [[26, 50], [34, 46], [42, 50], [50, 46], [58, 50], [66, 46], [74, 50]] }],
      ['path', [50, 62], [48, 8], 'd', 'none', { pts: [[26, 62], [34, 58], [42, 62], [50, 58], [58, 62], [66, 58], [74, 62]] }],
      ['line', [50, 28], [0, 20], 'ink', 'none', { pts: [[50, 18], [50, 38]] }],
    ),
    what: 'Something colder than the source that takes the heat the engine gives up: the exhaust, the cooling water, the open air.',
    why: 'The text defines an engine as rejecting the rest of its heat to a colder sink. Without one there is nowhere for that heat to go.',
    exercise: ask('check', 'A power station draws river water through its condenser. Which role on this bench is the river playing?', 1, [
      ['The hot source', 'This reads any large flow of water as a supply. It would predict the river arriving hotter than the boiler, and it arrives colder.'],
      ['The cold sink', 'Right: the cooling water carries away the rejected heat, exactly the job the text gives the sink.'],
      ['The working fluid', 'This confuses the water that cools with the fluid that cycles. It would predict river water inside the turbine, and the two never mix.'],
    ]),
    check: ask('check', 'Where does the rejected heat of a real engine leave, according to the text?', 0, [
      ['Through the exhaust and the cooling water', 'Right: the text says the remainder leaves through the exhaust and the cooling water.'],
      ['Back into the fuel', 'This imagines unused heat being returned to the coal. It would predict a firebox that needs less fuel each cycle, which nothing in the text supports.'],
      ['Nowhere: a good engine rejects no heat','This is the belief the text calls wrong. It would predict a cold exhaust on the best engines, and the best station still rejects about forty percent.'],
    ]),
  },
  {
    id: 'fluid', name: 'Working fluid', role: 'material', slot: { at: [0, 0.4, 0] }, needs: ['source', 'sink'],
    glyph: glyph(
      ['rect', [50, 55], [40, 60], 'ink', 'none', { h: 30 }],
      ['dots', [50, 62], [30, 36], 'a', 'solid', { h: 20 }],
      ['line', [50, 34], [40, 0], 'ink', 'none', { pts: [[30, 34], [70, 34]] }],
    ),
    what: 'The gas or steam sealed in the cylinder. It is heated by the source, expands, is cooled by the sink and is squeezed back.',
    why: 'Heat cannot push a shaft by itself. The fluid is the stuff that swells when heated and so turns heat into a push.',
    exercise: ask('check', 'You swap steam for air in the same engine, between the same source and sink. What does the text say changes?', 0, [
      ['The working fluid, not the energy bookkeeping', 'Right: the fluid is one of the things that differs between engines; the ledger of heat and work is the same.'],
      ['The first law no longer applies', 'This ties the law to one substance. It would predict air engines creating or losing energy, and the budget holds for any fluid.'],
      ['The engine no longer needs a sink', 'This treats rejection as a property of steam. It would predict hot-air engines with no exhaust heat, which the text rules out for every engine.'],
    ]),
    check: ask('check', 'After one complete cycle, what condition is the working fluid in?', 1, [
      ['Hotter than when it started', 'This pictures the fluid storing a little heat every turn. It would predict an engine that warms without limit, and a cycle by definition does not.'],
      ['Exactly its starting condition', 'Right: over one complete cycle the fluid returns to where it began, which is why work must equal heat in minus heat out.'],
      ['Used up', 'This treats the fluid as fuel. It would predict topping up the cylinder every stroke; the fuel is burned in the source, the fluid goes round.'],
    ]),
  },
  {
    id: 'piston', name: 'Piston and shaft', role: 'effectual', slot: { at: [0, 1.4, 0] }, needs: ['fluid'],
    glyph: glyph(
      ['rect', [50, 30], [44, 12], 'ink', 'solid', { h: 12 }],
      ['line', [50, 50], [0, 28], 'ink', 'none', { pts: [[50, 36], [50, 64]] }],
      ['ring', [50, 76], [26, 26], 'c', 'hatch', { h: 8 }],
      ['circle', [50, 76], [6, 6], 'ink', 'solid', { h: 12 }],
    ),
    what: 'The moving wall of the cylinder and the shaft it turns. This is where the engine hands energy to the outside as work.',
    why: 'Work is the only output anyone wants. Efficiency is counted here: the fraction of the absorbed heat that leaves as work.',
    exercise: ask('check', 'An engine absorbs 100 kJ and delivers 6 kJ at the shaft. What is its efficiency?', 0, [
      ['6 percent', 'Right: work out divided by heat in. This is the nineteenth-century locomotive of the text.', 6],
      ['94 percent', 'This counts the rejected heat as the useful part. It would predict the worst engine scoring best.', 94],
      ['106 percent', 'This adds work to heat in. It would predict every engine above one hundred percent, which the first law forbids.', 106],
    ], { expr: 'eff', set: { heatIn: 100, heatOut: 94 } }), // 100 in and 6 at the shaft leave 94 for the sink; the bench's own efficiency reading
    check: ask('check', 'Which reading on the bench is the heat taken in minus the heat rejected?', 2, [
      ['The efficiency', 'Efficiency is that difference divided by the heat taken in; it is a fraction, not an amount of energy.'],
      ['The rejected share', 'The rejected share is the part that did not become work.'],
      ['The work at the shaft', 'Right: the first law makes the work equal the heat taken in minus the heat rejected.'],
    ]),
  },
  {
    id: 'loop', name: 'Return line', role: 'relational', slot: { at: [0, -1, 0] }, needs: ['fluid', 'sink', 'source'],
    orient: { options: ['sink-to-source', 'source-to-sink'], correct: 'sink-to-source' },
    glyph: glyph(
      ['path', [50, 60], [70, 36], 'ink', 'none', { pts: [[84, 44], [84, 76], [16, 76], [16, 44]] }],
      ['path', [16, 46], [12, 10], 'accent', 'none', { pts: [[10, 52], [16, 42], [22, 52]] }],
      ['circle', [50, 76], [10, 10], 'b', 'wash', { h: 10 }],
    ),
    what: 'The pipe and pump that carry the cooled fluid from the sink side back to the source side.',
    why: 'It is what makes a cycle of it. The first-law budget in the text is drawn up over one complete cycle, with the fluid back where it began.',
    exercise: ask('check', 'Which way must the return line carry the fluid?', 0, [
      ['From the sink side back to the source side', 'Right: the cooled fluid goes back to be heated again, closing the cycle.'],
      ['From the source side straight to the sink side', 'This sends hot fluid past the piston. It would predict heat arriving at the sink with nothing taken out as work.'],
      ['Either way; only the piston matters', 'This treats the engine as a single stroke. It would predict a machine that runs once and stops with its fluid on the wrong side.'],
    ]),
    check: ask('check', 'Why does the text draw up the energy budget over one complete cycle?', 1, [
      ['Because engines only run for a single cycle','This reads the cycle as the engine’s lifetime. It would predict a budget that fails on the second turn, and it holds for every turn.'],
      ['Because then the fluid stores nothing, so work equals heat in minus heat out', 'Right: with the fluid back at its start, whatever heat did not leave as heat must have left as work.'],
      ['Because the first law is only true for cycles', 'This narrows the law. It would predict energy appearing or vanishing mid-stroke; the law always holds, the cycle only makes the sum simple.'],
    ]),
  },
];

const engine = {
  id: 'engine', kind: 'bench', title: 'The smallest heat engine',
  epistemic: {
    represents: 'Any heat engine reduced to the five things the text’s definition needs: a hot source, a working fluid, a piston, a cold sink and a way back.',
    question: 'What must a device have before it counts as a heat engine, and what does its energy budget allow?',
    assumptions: [
      'The engine runs in complete cycles, so the fluid stores no energy from one cycle to the next.',
      'Heat taken in and heat rejected can be set independently, as if dialling in a different engine.',
    ],
    simplifications: [
      'No friction, leaks or valve timing; one number each for heat in and heat out per cycle.',
      'The 100 kJ and 94 kJ are a teaching setup chosen to give the locomotive’s six percent, not a measurement.',
    ],
    behaviour: 'deterministic',
    establishes: [
      'Work at the shaft equals heat taken in minus heat rejected, for any fluid.',
      'Which missing part stops the device being an engine at all.',
    ],
    cannot: [
      'Say how small the rejected heat may be made: the first law permits any value above zero, and the real limit comes from the reservoir temperatures in the next unit.',
      'Show why rejection is required; here it is taken from the text as a stated requirement.',
      'Predict the power, speed or size of a real engine.',
    ],
    check: ask('check', 'The bench lets you dial the rejected heat down to 1 kJ. Does that show a 99 percent engine can be built?', 1, [
      ['Yes: the bench ran, so the engine is possible', 'This takes the first-law ledger for the whole of physics. It would predict station engineers reaching 99 percent, and the best reach about sixty.'],
      ['No: the bench only keeps the first-law ledger; the real floor on rejected heat is not in this model', 'Right: the card says what the model cannot establish, and that limit is the subject of the Carnot unit.'],
    ]),
  },
  parts,
  ops: [
    { id: 'o-source', verb: 'place', part: 'source', say: 'Set down the firebox. Heat enters the engine here.' },
    { id: 'o-sink', verb: 'place', part: 'sink', say: 'Set the cold sink opposite. Rejected heat will leave here.' },
    { id: 'o-fluid', verb: 'place', part: 'fluid', say: 'Seat the cylinder of working fluid between the two.' },
    { id: 'o-piston', verb: 'place', part: 'piston', say: 'Fit the piston and shaft on the cylinder. Work leaves here.' },
    { id: 'o-loop', verb: 'place', part: 'loop', say: 'Run the return line under the cylinder.' },
    { id: 'o-orient', verb: 'orient', part: 'loop', say: 'Point the return line from the sink side back to the source side.' },
    { id: 'o-power', verb: 'power', say: 'Light the fire.' },
    { id: 'o-probe', verb: 'probe', part: 'piston', say: 'Read the work at the shaft for one cycle.' },
  ],
  vars: {
    heatIn: { label: 'Heat in', type: 'real', min: 20, max: 200, init: 100, unit: 'kJ per cycle', source: 'illustrative', claim: 'a1' },
    heatOut: { label: 'Heat out', type: 'real', min: 0, max: 220, init: 94, unit: 'kJ per cycle', source: 'illustrative', claim: 'a1' },
  },
  readings: [
    { id: 'work', label: 'Work at the shaft', expr: 'power ? heatIn - heatOut : 0', unit: 'kJ per cycle' },
    { id: 'eff', label: 'Efficiency', expr: 'power ? 100 * (heatIn - heatOut) / heatIn : 0', unit: '%' },
    { id: 'lost', label: 'Rejected share', expr: 'power ? 100 * heatOut / heatIn : 0', unit: '%' },
  ],
  breaks: [
    {
      id: 'b-nosink', when: 'power && !sink.placed', at: 'fluid', effect: 'burn',
      why: 'With nothing colder to give heat to, the fluid cannot return to its starting condition. It only gets hotter and the cycle never closes.',
      fix: 'Put the cold sink back before lighting the fire.', claims: ['k1', 'k3', 'a4'],
    },
    {
      id: 'b-open', when: 'power && !loop.placed', at: 'loop', effect: 'leak',
      why: 'Spent fluid escapes instead of going round. There is no complete cycle, so the cylinder runs dry.',
      fix: 'Fit the return line so the fluid comes back to the source side.', claims: ['k3', 'a2', 'a4'],
    },
    {
      id: 'b-bypass', when: "power && loop.placed && loop.orient == 'source-to-sink'", at: 'loop', effect: 'stall',
      why: 'Hot fluid runs straight from source to sink past the piston. Heat falls from hot to cold and no work is taken from it.',
      fix: 'Turn the return line to run from the sink side to the source side.', claims: ['k1', 'a4'],
    },
    {
      id: 'b-zero', when: 'power && heatOut < 1', at: 'sink', effect: 'stall',
      why: 'No rejected heat means every joule absorbed left as work. The text calls rejection a requirement, so no cycle runs here.',
      fix: 'Let the engine reject some heat again.', claims: ['k10', 'a4'],
    },
    {
      id: 'b-over', when: 'power && heatOut > heatIn', at: 'piston', effect: 'stall',
      why: 'More heat leaves than enters, so the work reading is negative: the shaft must be driven from outside. It is no longer an engine.',
      fix: 'Bring the rejected heat back below the heat taken in.', claims: ['k4', 'a4'],
    },
  ],
};

const claims = [
  doc('k1', 'A heat engine takes in heat from a hot source, turns part into work and rejects the rest to a colder sink.', 3, 'takes in heat from a hot source, turns part of it into work, and rejects the rest to a colder sink'),
  doc('k2', 'Engines differ in working fluid and heat supply, not in the bookkeeping of energy.', 3, 'What differs between them is the working fluid and the way the heat is supplied'),
  doc('k3', 'Over one cycle the fluid returns to its starting condition.', 4, 'Over one complete cycle the working fluid returns to its starting condition'),
  doc('k4', 'Work delivered equals heat taken in minus heat rejected.', 4, 'the work delivered by the engine must equal the heat taken in minus the heat rejected'),
  doc('k5', 'Work can never exceed the heat absorbed.', 4, 'An engine cannot deliver more work than the heat it absorbs'),
  doc('k6', 'Efficiency is the fraction of absorbed heat that leaves as work.', 5, 'Efficiency is the fraction of the absorbed heat that leaves the engine as work'),
  doc('k7', 'A nineteenth-century locomotive converted about six percent.', 5, 'converted perhaps six percent of the heat of its coal into motion'),
  doc('k8', 'A modern combined-cycle station reaches about sixty percent.', 5, 'A modern combined-cycle power station reaches about sixty percent'),
  doc('k9', 'Engineers once believed a better fluid or mechanism could approach one hundred percent.', 6, 'a better working fluid or a cleverer mechanism could push efficiency toward one hundred percent'),
  doc('k10', 'Rejected heat is a requirement, not an engineering flaw.', 6, 'The rejected heat is not a flaw of engineering but a requirement'),
  own('a1', 'Worked numbers: 94 kJ rejected out of 100 kJ absorbed gives the locomotive’s six percent, and 40 kJ rejected out of 100 gives the power station’s sixty.'),
  own('a2', 'Something must bring the fluid back to the hot side for the cycle to repeat: a condenser and pump in a steam plant, or a fresh charge of air in a petrol engine.'),
  own('a3', 'A refrigerator is the same five parts driven backwards: work goes in at the shaft and heat is carried from the cold side to the hot side.'),
  own('a4', 'What each fault on the bench does to the engine (the fluid overheating without a sink, the cylinder running dry, heat bypassing the piston, a stall when no heat is rejected or more leaves than enters) is the lesson’s reasoning from the text’s account of a cycle. The text describes no such failures.'),
];

const all = ['source', 'sink', 'fluid', 'piston', 'loop'];
const build = ['o-source', 'o-sink', 'o-fluid', 'o-piston', 'o-loop', 'o-orient', 'o-power'];

const steps = [
  step('s1', 'goal', 'Ninety-four joules in a hundred', 'A locomotive of the nineteenth century turned about six percent of the heat of its coal into motion. The rest left through the chimney. Was that bad engineering? Build the simplest engine the text allows and find out what the budget says.', 'engine', { frame: 'overview', reveal: [] }, { claims: ['k7'] }),
  step('s2', 'parts', 'Two reservoirs', 'The definition names two places outside the engine: a hot source that supplies heat and a colder sink that receives what is rejected. Everything else sits between them.', 'engine', { frame: 'component', reveal: ['source', 'sink'], focus: ['source', 'sink'] }, { claims: ['k1'] }),
  step('s3', 'parts', 'Fluid, piston, return', 'Between the reservoirs: a working fluid that swells when heated, a piston and shaft that take work from the swelling, and a return line that brings the cooled fluid back so the cycle can repeat.', 'engine', { frame: 'component', reveal: all, focus: ['fluid', 'piston', 'loop'] }, { claims: ['k2', 'k3', 'a2'] }),
  step('s4', 'assembly', 'Assemble and light it', 'Place the reservoirs first, then the cylinder between them, the piston on top and the return line beneath, pointing from the sink side to the source side. Then light the fire.', 'engine', { frame: 'mechanism', reveal: all, play: { path: build } }, { claims: ['k1'] }),
  step('s5', 'test', 'Before you read the dial', 'The firebox supplies 100 kJ each cycle and 94 kJ reaches the sink. The fluid is back where it started.', 'engine', { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 94 }, focus: ['piston'] }, {
    claims: ['a1'],
    ask: ask('predict', 'How much work does the shaft deliver in that cycle?', 1, [
      ['100 kJ: all the heat taken in', 'This ignores the heat that reached the sink. It would predict a cold exhaust, and 94 kJ just arrived there.', 100],
      ['6 kJ: what went in minus what came out', 'Right: over a complete cycle the work equals the heat taken in minus the heat rejected.', 6],
      ['94 kJ: the heat that passed through', 'This takes the heat flowing through for the output. It would predict more work the more heat is thrown away.', 94],
      ['It cannot be known without knowing the fluid', 'This makes the ledger depend on the substance. It would predict a different sum for steam and for air, and the first law does not ask.'],
    ], { expr: 'work', set: { heatIn: 100, heatOut: 94 } }), // the dial the next step reads
  }),
  step('s6', 'test', 'The first law sets the budget', 'Six kilojoules. Work equals heat taken in minus heat rejected, because after a complete cycle the fluid has kept nothing. Efficiency is that work as a fraction of the heat absorbed: six percent, the locomotive.', 'engine', { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 94 }, play: { path: ['o-probe'] }, mark: [{ id: 'work', as: '6 kJ' }, { id: 'eff', as: '6 %' }] }, { reveal: 'rule', claims: ['k4', 'k6', 'k7'] }),
  step('s7', 'diagnosis', 'Take the sink away', 'Now break it. Lift the cold sink off the bench with the fire still lit. The text’s definition says the engine rejects heat to a colder sink; see what the fluid does with nowhere to reject it.', 'engine', { frame: 'component', reveal: all, set: { 'sink.placed': false }, focus: ['fluid'], mark: [{ id: 'b-nosink', as: 'no way back' }] }, { reveal: 'explain', claims: ['k1', 'k3'] }),
  step('s8', 'diagnosis', 'The engineers’ hope', 'Sink back on. Engineers long hoped to shrink the rejected heat toward nothing.', 'engine', { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 40 } }, {
    claims: ['k9', 'k10', 'k8'],
    contrast: {
      misconception: { say: 'A better fluid or a cleverer mechanism keeps cutting the rejected heat, so efficiency climbs toward one hundred percent. Rejected heat is a leak that good engineering will one day close.', view: { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 0 }, mark: [{ id: 'b-zero', as: 'no cycle' }] } },
      corrected: { say: 'The best modern station still rejects about forty percent. The text is blunt: rejected heat is a requirement, not a flaw. The bench stalls at zero rejection because no cycle exists there.', view: { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 40 }, mark: [{ id: 'eff', as: '60 %' }] } },
    },
  }),
  step('s9', 'repair', 'What the ledger cannot tell you', 'Set the rejected heat to 1 kJ and the bench reports ninety-nine percent without complaint. The first law allows it. Something else must forbid it, and this model does not contain that something: it depends on the two temperatures.', 'engine', { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 1 }, mark: [{ id: 'eff', as: '99 % ?' }] }, { reveal: 'boundary', claims: ['k10'], fold: ['The limit is the subject of the next unit, The Carnot Cycle.'] }),
  step('s10', 'mechanism', 'One ledger for every engine', 'Steam, petrol or gas turbine: the working fluid and the way heat is supplied differ, the bookkeeping does not. Heat in, some of it out as work, the rest rejected.', 'engine', { frame: 'overview', reveal: all, set: { heatIn: 100, heatOut: 40 }, pop: 1 }, { claims: ['k2', 'k5'] }),
  step('s11', 'transfer', 'Run it backwards', 'Dial the rejected heat above the heat taken in and the work reading goes negative: the shaft has to be driven. The same five parts, driven from outside, carry heat from the cold side to the hot side.', 'engine', { frame: 'mechanism', reveal: all, set: { heatIn: 100, heatOut: 130 }, mark: [{ id: 'b-over', as: 'driven' }] }, {
    reveal: 'transfer', claims: ['a3'],
    ask: ask('transfer', 'A kitchen refrigerator moves 100 kJ out of its cold box and releases 130 kJ into the room. Where do the extra 30 kJ come from?', 2, [
      ['From the food as it cools', 'The food’s heat is the 100 kJ already counted. This would predict a ledger that counts the same heat twice.'],
      ['From nowhere; the first law does not apply to refrigerators', 'This limits the law to engines. It would predict a refrigerator that warms a room for free, and its meter says otherwise.'],
      ['From work put in at the compressor', 'Right: heat out equals heat in plus work in. It is the engine’s ledger with the sign of the work reversed.'],
    ]),
  }),
];

export default lesson({
  id: 'energy-c1-u1', unit: 'c1.u1', title: 'Heat Engines', grammar: 'construction',
  question: 'What is the least a machine needs in order to turn heat into work, and what does the energy budget let it do?',
  hook: { kind: 'puzzle', text: 'A nineteenth-century locomotive threw away ninety-four percent of the heat of its coal. A modern power station still throws away forty. Is that bad engineering, or something else?', resolvedIn: 's8' },
  instruments: [engine], steps, claims,
  intents: [{ kind: 'history', query: 'steam locomotive thermal efficiency nineteenth century' }, { kind: 'figure', query: 'combined cycle power plant efficiency record' }],
});
