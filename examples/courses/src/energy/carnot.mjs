// Energy reader, c1.u2 "The Carnot Cycle": an inquiry lesson. A ring of four reversible steps,
// then the one formula the unit states, plotted so the learner can move both temperatures.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const cycle = {
  id: 'cycle', kind: 'process', title: 'Carnot’s four reversible steps', layout: 'ring',
  epistemic: {
    represents: 'One turn of the idealised engine Carnot described: a gas taken through four steps and back to its starting point.',
    question: 'In which steps does heat cross the boundary of the gas, and in which does none?',
    assumptions: ['Every step is reversible: it could be run backwards with no net change in the surroundings.', 'Gas and reservoir differ in temperature only infinitesimally while they exchange heat.'],
    simplifications: ['The steps are shown as four stations; pressures, volumes and durations are left out.', 'A reversible step would take unboundedly long; the ring shows order, not speed.'],
    behaviour: 'illustrative',
    establishes: ['The order of the four steps and that the cycle closes.', 'Which two steps exchange heat and which two exchange none.'],
    cannot: ['Give the amount of heat or work in any step: no gas law is modelled here.', 'Describe any engine that has actually been built; no real engine is reversible.'],
    check: ask('check', 'Can this ring tell you how many joules of work one turn delivers?', 1, [
      ['Yes, by counting the steps', 'This treats each station as a fixed quantity of work. It would predict the same output for a thimble and a power station.'],
      ['No: it shows order and where heat flows, not amounts', 'Right: the amounts depend on the gas and the temperatures, which this ring does not model.'],
    ]),
  },
  groups: [{ id: 'iso', title: 'Heat flows, temperature steady', tone: 'a' }, { id: 'adia', title: 'No heat flows', tone: 'd' }],
  nodes: [
    node('hotExpand', 'Expands at hot temperature', { group: 'iso', note: 'Heat enters from the hot reservoir.', claims: ['k3'] }),
    node('freeExpand', 'Expands, no heat exchanged', { group: 'adia', note: 'The gas cools from the hot temperature to the cold one.', claims: ['k3', 'k7'] }),
    node('coldCompress', 'Compressed at cold temperature', { group: 'iso', note: 'Heat is rejected to the cold reservoir.', claims: ['k4'] }),
    node('freeCompress', 'Compressed, no heat exchanged', { group: 'adia', note: 'The gas warms back to the hot temperature.', claims: ['k4', 'k7'] }),
  ],
  edges: [
    edge('e1', 'hotExpand', 'freeExpand', { label: 'leaves the hot reservoir' }),
    edge('e2', 'freeExpand', 'coldCompress', { label: 'meets the cold reservoir' }),
    edge('e3', 'coldCompress', 'freeCompress', { label: 'leaves the cold reservoir' }),
    edge('e4', 'freeCompress', 'hotExpand', { label: 'back at the start' }),
  ],
};

const limit = {
  id: 'limit', kind: 'plot', title: 'The Carnot limit against the hot temperature',
  epistemic: {
    represents: 'The largest fraction of absorbed heat that any engine can turn into work between a hot reservoir and a cold one.',
    question: 'How does the best possible efficiency change as either reservoir temperature changes?',
    assumptions: ['Both temperatures are on the absolute scale, in kelvin.', 'The engine is reversible in every step, so it reaches the limit exactly.'],
    simplifications: ['The two flat lines for the locomotive and the station show their efficiencies only; the text gives no temperatures for them.', 'The reservoirs are taken to stay at fixed temperatures however much heat they exchange.'],
    behaviour: 'deterministic',
    establishes: ['The limit depends on the two temperatures and nothing else.', 'A given gain in hot temperature buys less and less efficiency.'],
    cannot: ['Predict the efficiency of a real engine: friction and fast, irreversible heat flow keep every real engine below the curve by an amount this plot does not model.', 'Say which temperatures materials can survive.', 'Explain why the limit has this form; that needs the entropy argument of the next unit.'],
    check: ask('check', 'A real engine works between 600 K and 300 K. What does the curve tell you about it?', 0, [
      ['It converts no more of its heat into work than the curve reads there', 'Right: the curve is a ceiling. The real figure is lower by an amount the plot cannot give.'],
      ['It converts exactly the share of its heat that the curve reads there','This reads the ceiling as a forecast. It would predict every engine between these temperatures performing alike, and real ones differ widely.'],
      ['Nothing, because the curve is for an ideal gas', 'This ties the limit to a substance. The text says the figure holds whatever gas is used.'],
    ]),
  },
  x: { var: 'Th', min: 300, max: 1500, unit: 'K' },
  fns: [
    { id: 'carnot', label: 'Carnot limit, %', expr: '100 * (1 - Tc / Th)' },
    { id: 'station', label: 'Combined-cycle station, about 60 %', expr: '60' },
    { id: 'loco', label: 'Nineteenth-century locomotive, about 6 %', expr: '6' },
  ],
  vars: { Tc: { label: 'Temperature of the cold reservoir', type: 'real', min: 3, max: 300, init: 300, unit: 'K', source: 'document', claim: 'k10' } },
  marks: [{ id: 'half', x: 600, fn: 'carnot', label: '600 K over 300 K: exactly half' }, { id: 'needs', x: 750, fn: 'station', label: 'sixty percent needs at least 750 K' }],
};

const claims = [
  doc('k1', 'In 1824 Carnot asked what the best possible heat engine would look like.', 8, 'In 1824 Sadi Carnot asked what the best possible heat engine would look like'),
  doc('k2', 'His answer was an idealised cycle of four reversible steps.', 8, 'an idealised cycle of four reversible steps'),
  doc('k3', 'The gas expands at the hot temperature, then expands further without exchanging heat.', 8, 'The gas expands at the temperature of the hot reservoir, expands further without exchanging heat'),
  doc('k4', 'It is compressed at the cold temperature, then compressed without heat exchange back to its start.', 8, 'is compressed at the temperature of the cold reservoir, and is finally compressed without heat exchange back to its starting point'),
  doc('k5', 'A reversible step can be run backwards with no net change in the surroundings.', 9, 'it can be run backwards with no net change in the surroundings'),
  doc('k6', 'In the isothermal steps gas and reservoir differ infinitesimally, so heat flows without being degraded.', 9, 'the gas and the reservoir differ in temperature by an infinitesimal amount, so heat flows without being degraded'),
  doc('k7', 'No heat flows during the two adiabatic steps.', 9, 'During the two adiabatic steps no heat flows at all'),
  doc('k8', 'Carnot efficiency depends only on the two reservoir temperatures on the absolute scale.', 10, 'depends only on the two reservoir temperatures, measured on the absolute scale'),
  doc('k9', 'It equals one minus the ratio of cold to hot temperature.', 10, 'It equals one minus the ratio of the cold temperature to the hot temperature'),
  doc('k10', 'Between 600 K and 300 K a Carnot engine converts exactly half, whatever the gas.', 10, 'converts exactly half of the absorbed heat into work, whatever gas it uses'),
  doc('k11', 'A modern combined-cycle station reaches about sixty percent.', 5, 'A modern combined-cycle power station reaches about sixty percent'),
  doc('k12', 'Rejected heat is a requirement.', 6, 'The rejected heat is not a flaw of engineering but a requirement'),
  own('a1', 'By the formula, sixty percent with a 300 K sink needs a hot side of at least 750 K, since 1 - 300/750 = 0.6.'),
  own('a2', 'Doubling the hot temperature from 600 K to 1200 K lifts the limit only from 50 to 75 percent; one hundred percent would need a cold reservoir at absolute zero, which cannot be reached.'),
  own('a3', '327 and 27 degrees Celsius are 600 K and 300 K. Putting Celsius figures into the formula gives 1 - 27/327, about 92 percent, which is wrong.'),
  own('a4', 'Tropical surface water is near 300 K and deep water near 278 K, so the Carnot limit for an engine run between them is 1 - 278/300, about 7 percent.'),
  own('a5', 'The engine of the prediction is the Carnot cycle of the text, taken as free of friction and leaks and run between the text’s own pair of reservoirs, 600 K and 300 K.'),
];

const ring = ['hotExpand', 'freeExpand', 'coldCompress', 'freeCompress', 'e1', 'e2', 'e3', 'e4'];

const steps = [
  step('s1', 'curiosity', 'The best engine imaginable', 'The last unit ended with a requirement and no reason: heat must be rejected. In 1824 Sadi Carnot turned the question round. Forget real machines; what would the best possible heat engine look like?', 'cycle', { frame: 'overview', reveal: ['hotExpand'] }, { claims: ['k1', 'k12'] }),
  step('s2', 'orientation', 'Four steps and back', 'His answer is a cycle of four steps. The gas expands at the hot reservoir’s temperature, expands further with no heat exchanged, is compressed at the cold reservoir’s temperature, and is compressed with no heat exchanged back to its start.', 'cycle', { frame: 'overview', reveal: ring, play: { path: ['e1', 'e2', 'e3', 'e4'] } }, { claims: ['k2', 'k3', 'k4'] }),
  step('s3', 'inspection', 'Where heat crosses', 'Heat crosses in only two of the four steps, and there the gas and its reservoir differ in temperature by an infinitesimal amount. In the other two no heat flows at all. Nothing is degraded, so the whole cycle could run backwards.', 'cycle', { frame: 'component', reveal: ring, focus: ['hotExpand', 'coldCompress'], mark: [{ id: 'hotExpand', as: 'heat in' }, { id: 'coldCompress', as: 'heat out' }] }, { claims: ['k5', 'k6', 'k7'] }),
  step('s4', 'prediction', 'The perfect engine’s score', 'This engine has no friction and no leaks, and it never lets heat fall across a real temperature gap. Run it between a hot reservoir at 600 K and a cold one at 300 K.', 'limit', { frame: 'overview', reveal: [], set: { Tc: 300 } }, {
    ask: ask('predict', 'What fraction of the heat it absorbs does this perfect engine turn into work?', 1, [
      ['100 percent: nothing is wasted in a perfect engine','This holds that rejected heat is waste from imperfection. It would predict a flat line at one hundred percent for every pair of temperatures.', 100],
      ['50 percent: exactly half', 'Right: one minus 300 over 600.', 50],
      ['It depends on which gas is used', 'This holds that the working substance sets the ceiling. It would predict a different curve for each gas, and there is only one.'],
      ['About 6 percent, like the old locomotive','This takes six percent for a law of nature. It would predict that modern stations at sixty percent are impossible.', 6],
    ], { expr: 'carnot', set: { Th: 600, Tc: 300 } }),
    claims: ['k6', 'a5'],
  }),
  step('s5', 'explanation', 'One minus cold over hot', 'Exactly half. The efficiency of the Carnot cycle is one minus the ratio of the cold temperature to the hot temperature, both on the absolute scale. No property of the gas appears in it.', 'limit', { frame: 'mechanism', reveal: ['carnot', 'half'], set: { Tc: 300, Th: 600 }, focus: ['carnot'], mark: [{ id: 'half', as: '50 %' }] }, { reveal: 'rule', claims: ['k8', 'k9', 'k10'] }),
  step('s6', 'intervention', 'Double the fire', 'Raise the hot side from 600 K to 1200 K. Twice the temperature does not give twice the efficiency: the limit moves from 50% to 75%. Each further kelvin buys less.', 'limit', { frame: 'mechanism', reveal: ['carnot', 'half'], set: { Tc: 300, Th: 1200 }, focus: ['carnot'] }, { reveal: 'surprise', claims: ['a2'] }),
  step('s7', 'consequence', 'Why the station needs its heat', 'Lay the two engines of the last unit on the plot. A station that reaches about sixty percent with a 300 K sink must run its hot side at 750 K or more. The locomotive sat far below its ceiling.', 'limit', { frame: 'overview', reveal: 'all', set: { Tc: 300, Th: 750 }, mark: [{ id: 'needs', as: '750 K' }] }, { reveal: 'explain', claims: ['k11', 'a1'] }),
  step('s8', 'consequence', 'The Celsius trap', 'The formula asks for absolute temperatures.', 'limit', { frame: 'mechanism', reveal: ['carnot', 'half'], set: { Tc: 300, Th: 600 } }, {
    claims: ['k8', 'a3'],
    contrast: {
      misconception: { say: 'Hot side 327 degrees, cold side 27 degrees, so the limit is one minus 27 over 327: about ninety-two percent.', view: { frame: 'mechanism', reveal: ['carnot'], set: { Tc: 27, Th: 327 } } },
      corrected: { say: 'Those readings are 600 K and 300 K. On the absolute scale the limit is one minus 300 over 600: exactly half. Celsius zero is an arbitrary mark; the ratio only means something measured from absolute zero.', view: { frame: 'mechanism', reveal: ['carnot', 'half'], set: { Tc: 300, Th: 600 }, mark: [{ id: 'half', as: '50 %' }] } },
    },
  }),
  step('s9', 'reflection', 'A ceiling, not a forecast', 'Slide the cold reservoir toward zero and the curve climbs toward one hundred percent, but a sink at absolute zero cannot be had. And the curve is only a ceiling: the plot says nothing about how far below it a real engine falls.', 'limit', { frame: 'overview', reveal: 'all', set: { Tc: 3, Th: 600 } }, { reveal: 'boundary', claims: ['a2', 'k12'] }),
  step('s10', 'transfer', 'An engine on warm seawater', 'The same two numbers settle any proposal. Take an engine that uses warm tropical surface water, near 300 K, as its source and cold deep water, near 278 K, as its sink.', 'limit', { frame: 'mechanism', reveal: ['carnot'], set: { Tc: 278, Th: 300 } }, {
    reveal: 'transfer', claims: ['a4'],
    ask: ask('transfer', 'What is the most such an engine could convert, however well it is built?', 0, [
      ['About seven percent', 'Right: one minus 278 over 300. The small gap between the temperatures sets the ceiling before any engineering begins.', 7],
      ['About sixty percent, like a modern station', 'This takes efficiency for a matter of modern engineering. It would predict the same ceiling for every pair of temperatures.', 60],
      ['About ninety-three percent', 'This is 278 over 300 without the "one minus". It would predict the engine doing best when the two temperatures are equal.', 93],
    ], { expr: 'carnot', set: { Th: 300, Tc: 278 } }), // the curve at the step's two temperatures: 7.3 percent
  }),
];

export default lesson({
  id: 'energy-c1-u2', unit: 'c1.u2', title: 'The Carnot Cycle', grammar: 'inquiry',
  question: 'What is the best any heat engine can do, and what sets that limit?',
  hook: { kind: 'gap', text: 'Suppose you could build an engine with no friction, no leaks and no wasted motion at all. How much of its heat would it turn into work?', resolvedIn: 's5' },
  instruments: [cycle, limit], steps, claims,
  intents: [{ kind: 'history', query: 'Sadi Carnot 1824 Reflections on the Motive Power of Fire' }, { kind: 'figure', query: 'ocean thermal energy conversion efficiency' }],
});
