// Authored specs for assets/stage-demo.html and the stage tests: one statechart and one analogy
// that declare depth, and one bench. They are plain mu-lesson/1 instruments; nothing here is code
// the stage runs. Frozen, because instruments are immutable (the checker memoises by identity).

const freeze = (v) => {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(freeze); Object.freeze(v); }
  return v;
};

const ask = (kind, prompt, options, answer) => ({ kind, prompt, options, answer });

/** A camera flash: the height of each state is the charge held in the capacitor. */
export const FLASH = freeze({
  id: 'flash', kind: 'statechart', title: 'A camera flash charges, then fires',
  epistemic: {
    represents: 'The charging circuit of a camera flash', question: 'Why can the flash not fire twice in a row?',
    assumptions: ['Charge arrives in equal steps'], simplifications: ['Three steps stand for a continuous rise'],
    behaviour: 'deterministic', establishes: ['Firing empties the capacitor'], cannot: ['Give real charging times'],
    check: ask('check', 'What must happen between two flashes?', [{ text: 'The capacitor charges again', why: 'Firing set the charge to zero' }, { text: 'Nothing', why: 'Ready needs a full charge' }], 0),
  },
  nodes: [
    { id: 'idle', label: 'Idle', kind: 'initial', group: 'rest' },
    { id: 'charging', label: 'Charging', kind: 'state', group: 'work' },
    { id: 'ready', label: 'Ready', kind: 'state', group: 'work', glyph: { shapes: [
      { t: 'ring', at: [50, 50], size: [64, 64], h: 10, tone: 'ink', fill: 'wash' }, { t: 'circle', at: [50, 50], size: [40, 40], z: 4, h: 30, tone: 'c' },
    ] } },
    { id: 'fired', label: 'Fired', kind: 'state', group: 'rest' },
  ],
  edges: [
    { id: 'press', from: 'idle', to: 'charging', label: 'switch on' },
    { id: 'step', from: 'charging', to: 'charging', label: 'tick', guard: 'charge < 3', effect: { charge: 'charge + 1' } },
    { id: 'full', from: 'charging', to: 'ready', label: 'full', guard: 'charge == 3' },
    { id: 'fire', from: 'ready', to: 'fired', label: 'shutter', effect: { charge: '0' } },
    { id: 'again', from: 'fired', to: 'charging', label: 'recycle' },
  ],
  groups: [{ id: 'rest', title: 'Empty', tone: 'd' }, { id: 'work', title: 'Holding charge', tone: 'a' }],
  vars: { charge: { type: 'int', min: 0, max: 3, init: 0, unit: 'steps', source: 'illustrative' } },
  props: [
    { kind: 'never', expr: "state == 'ready' && charge < 3", expect: 'holds', text: 'Ready always means a full capacitor' },
    { kind: 'reach', state: 'fired', expect: 'holds', text: 'The flash can fire' },
  ],
  depth: { meaning: 'Charge in the capacitor', by: 'var:charge' },
});

/** Water circuit onto electric circuit: two layers, mapping threads, two computed breaks. */
export const WATER = freeze({
  id: 'water', kind: 'analogy', title: 'A water circuit as a picture of an electric one',
  epistemic: {
    represents: 'A closed loop of pipe compared with a closed loop of wire', question: 'How far does the water picture hold?',
    assumptions: ['Both loops are closed'], simplifications: ['One pump, one load'], behaviour: 'illustrative',
    establishes: ['Push and flow correspond'], cannot: ['Explain fields around a wire'],
    check: ask('check', 'Where does the picture stop?', [{ text: 'A cut wire does not spill charge', why: 'Leaking has no counterpart' }, { text: 'Nowhere', why: 'Two relations do not carry over' }], 0),
  },
  nodes: [
    { id: 'pump', label: 'Pump', side: 'A' }, { id: 'pipe', label: 'Pipe', side: 'A' }, { id: 'wheel', label: 'Water wheel', side: 'A' }, { id: 'floor', label: 'Floor', side: 'A' },
    { id: 'battery', label: 'Battery', side: 'B' }, { id: 'wire', label: 'Wire', side: 'B' }, { id: 'lamp', label: 'Lamp', side: 'B' }, { id: 'field', label: 'Field', side: 'B' },
  ],
  edges: [
    { id: 'a1', from: 'pump', to: 'pipe', kind: 'pushes' }, { id: 'a2', from: 'pipe', to: 'wheel', kind: 'drives' }, { id: 'a3', from: 'pipe', to: 'floor', kind: 'leaks-onto' },
    { id: 'b1', from: 'battery', to: 'wire', kind: 'pushes' }, { id: 'b2', from: 'wire', to: 'lamp', kind: 'powers' }, { id: 'b3', from: 'wire', to: 'field', kind: 'radiates' },
  ],
  map: [['pump', 'battery'], ['pipe', 'wire'], ['wheel', 'lamp']],
  relMap: { drives: 'powers' },
  breaks: [{ rel: 'a3', why: 'Charge does not spill out of a cut wire' }, { rel: 'b3', why: 'Water has no field around the pipe' }],
  depth: { meaning: 'Source domain below, target above', by: 'side' },
});

const S = (t, at, size, tone, extra = {}) => ({ t, at, size, tone, ...extra });

/**
 * An LED on a 9 V battery. Six parts; the LED burns when the resistor is too small or missing,
 * and stays dark (stalls) when it is put in backwards.
 */
export const LED_BENCH = freeze({
  id: 'led', kind: 'bench', title: 'Light one LED from a nine-volt battery',
  epistemic: {
    represents: 'A series circuit: battery, switch, resistor, LED', question: 'What does the resistor protect, and from what?',
    assumptions: ['The LED drops a fixed 2 V when lit'], simplifications: ['Wires and switch have no resistance'], behaviour: 'deterministic',
    establishes: ['The resistor sets the current'], cannot: ['Show how hot each part gets'],
    check: ask('check', 'What sets the current through the LED?', [{ text: 'The resistor', why: 'I = (9 − 2) / R' }, { text: 'The LED itself', why: 'Its drop is fixed; it takes what it is given' }], 0),
  },
  parts: [
    {
      id: 'board', name: 'Breadboard', role: 'foundational', slot: { at: [0, 0, 0] }, what: 'A board of sprung contacts', why: 'It holds every part and joins their legs',
      glyph: { shapes: [S('rect', [50, 50], [96, 64], 'paper', { h: 9, fill: 'hatch' }), S('rect', [50, 26], [88, 5], 'a', { z: 9, h: 1.5 }), S('rect', [50, 74], [88, 5], 'd', { z: 9, h: 1.5 }),
        S('dots', [50, 50], [3.4, 3.4], 'ink', { z: 8.2, pts: [[20, 40], [32, 40], [44, 40], [56, 40], [68, 40], [80, 40], [20, 50], [32, 50], [44, 50], [56, 50], [68, 50], [80, 50], [20, 60], [32, 60], [44, 60], [56, 60], [68, 60], [80, 60]] })] },
      exercise: ask('predict', 'Which holes of a breadboard row are joined?', [{ text: 'The five in a row', why: 'A metal clip runs under them' }, { text: 'None', why: 'Then nothing could connect' }], 0),
      check: ask('check', 'What does the board add to the circuit?', [{ text: 'Only connections', why: 'It has no component of its own' }, { text: 'Resistance', why: 'The clips are plain metal' }], 0),
    },
    {
      id: 'battery', name: 'Battery', role: 'material', slot: { at: [-2, 0, 0] }, needs: ['board'], what: 'A nine-volt battery', why: 'It pushes charge around the loop',
      params: { volts: { type: 'enum', values: [3, 9, 12], init: 9, unit: 'V', source: 'illustrative' } },
      glyph: { shapes: [S('rect', [50, 54], [46, 62], 'ink', { h: 34, fill: 'wash' }), S('rect', [50, 30], [46, 14], 'c', { z: 0.2, h: 34.5 }), S('circle', [40, 22], [10, 10], 'paper', { z: 30, h: 12 }), S('ring', [60, 22], [13, 13], 'paper', { z: 34, h: 5 })] },
      exercise: ask('predict', 'With a bigger voltage and the same resistor, the current…', [{ text: 'rises', why: 'I = (V − 2) / R' }, { text: 'stays', why: 'Only if R changed too' }], 0),
      check: ask('check', 'What does the battery supply?', [{ text: 'A push (voltage)', why: 'The loop decides the current' }, { text: 'A fixed current', why: 'That would be a current source' }], 0),
    },
    {
      id: 'switch', name: 'Switch', role: 'relational', slot: { at: [-1, 1, 0] }, needs: ['board'], what: 'A push switch', why: 'It opens and closes the loop',
      glyph: { shapes: [S('rect', [50, 50], [44, 44], 'ink', { h: 12, fill: 'hatch' }), S('circle', [50, 50], [26, 26], 'b', { z: 10, h: 14 }), S('line', [50, 50], [5, 5], 'ink', { pts: [[22, 20], [22, 80]], h: 4, fill: 'wash' }), S('line', [50, 50], [5, 5], 'ink', { pts: [[78, 20], [78, 80]], h: 4, fill: 'wash' })] },
      exercise: ask('predict', 'With the switch open, the current is…', [{ text: 'zero', why: 'The loop is broken' }, { text: 'small', why: 'An open switch passes nothing' }], 0),
      check: ask('check', 'Where in the loop may the switch sit?', [{ text: 'Anywhere in series', why: 'One loop, one current' }, { text: 'Only at the battery', why: 'Position in a series loop does not matter' }], 0),
    },
    {
      id: 'resistor', name: 'Resistor', role: 'relational', slot: { at: [0, 1, 0] }, needs: ['board'], what: 'A carbon-film resistor', why: 'It limits the current the LED receives',
      params: { ohms: { type: 'enum', values: [47, 330, 1000], init: 330, unit: 'Ω', source: 'illustrative' } },
      glyph: { shapes: [S('line', [50, 50], [4, 4], 'ink', { pts: [[6, 50], [94, 50]], z: 9, h: 3.4, fill: 'wash' }), S('ellipse', [50, 50], [50, 20], 'c', { z: 1, h: 20, fill: 'wash' }),
        S('ellipse', [36, 50], [3.5, 18], 'a', { z: 2, h: 18 }), S('ellipse', [47, 50], [3.5, 21.4], 'ink', { z: 0.3, h: 21.4 }), S('ellipse', [58, 50], [3.5, 20.4], 'd', { z: 0.8, h: 20.4 })] },
      exercise: ask('predict', 'Halve the resistance: the LED current…', [{ text: 'doubles', why: 'I = 7 V / R' }, { text: 'halves', why: 'Less resistance lets more through' }], 0),
      check: ask('check', 'Why does the LED need this part?', [{ text: 'To keep its current under the limit', why: 'An LED does not limit itself' }, { text: 'To make it brighter', why: 'It only ever dims' }], 0),
    },
    {
      id: 'led', name: 'LED', role: 'effectual', slot: { at: [1, 1, 0] }, needs: ['board', 'resistor'], orient: { options: ['forward', 'reversed'], correct: 'forward' },
      what: 'A red light-emitting diode', why: 'It turns the current into light, in one direction only',
      glyph: { shapes: [S('line', [50, 50], [3, 3], 'ink', { pts: [[40, 50], [40, 86]], h: 3, fill: 'wash' }), S('line', [50, 50], [3, 3], 'ink', { pts: [[60, 50], [60, 78]], h: 3, fill: 'wash' }),
        S('ring', [50, 44], [40, 40], 'a', { z: 6, h: 6, fill: 'hatch' }), S('ellipse', [50, 44], [34, 34], 'a', { z: 8, h: 46 })] },
      exercise: ask('predict', 'Put the LED in backwards and close the switch. It…', [{ text: 'stays dark', why: 'A diode blocks reverse current' }, { text: 'glows dimly', why: 'Almost nothing flows in reverse' }], 0),
      check: ask('check', 'Which leg goes to the positive side?', [{ text: 'The longer one', why: 'The anode is the long leg' }, { text: 'Either', why: 'It conducts one way only' }], 0),
    },
    {
      id: 'wire', name: 'Jumper wire', role: 'relational', slot: { at: [2, 0, 0] }, needs: ['board', 'led'], what: 'A wire back to the battery', why: 'It closes the loop',
      glyph: { shapes: [S('path', [50, 50], [5, 5], 'b', { pts: [[10, 70], [28, 34], [52, 60], [74, 30], [90, 62]], z: 2, h: 6 }), S('circle', [10, 70], [10, 10], 'ink', { h: 10, fill: 'wash' }), S('circle', [90, 62], [10, 10], 'ink', { h: 10, fill: 'wash' })] },
      exercise: ask('predict', 'Leave this wire out. The LED…', [{ text: 'stays dark', why: 'No closed loop, no current' }, { text: 'lights anyway', why: 'Charge needs a way back' }], 0),
      check: ask('check', 'What does a closed loop give the charge?', [{ text: 'A way back to the battery', why: 'Current flows only around a loop' }, { text: 'More voltage', why: 'The battery sets that' }], 0),
    },
  ],
  ops: [
    { id: 'o1', verb: 'place', part: 'board', say: 'Start with the board: everything stands on it.' },
    { id: 'o2', verb: 'place', part: 'battery', say: 'Set the battery beside it.' },
    { id: 'o3', verb: 'place', part: 'switch', say: 'The switch goes across the gap.' },
    { id: 'o4', verb: 'place', part: 'resistor', say: 'The resistor goes in series, before the LED.' },
    { id: 'o5', verb: 'place', part: 'led', say: 'The LED follows the resistor.' },
    { id: 'o6', verb: 'orient', part: 'led', say: 'Long leg towards the positive side.' },
    { id: 'o7', verb: 'place', part: 'wire', say: 'Close the loop back to the battery.' },
    { id: 'o8', verb: 'connect', part: 'battery', say: 'Clip the battery leads to the rails.' },
    { id: 'o9', verb: 'power', say: 'Press the switch.' },
    { id: 'o10', verb: 'probe', part: 'led', say: 'Read the current through the LED.' },
  ],
  vars: {},
  readings: [
    { id: 'current', label: 'LED current', unit: 'mA', expr: "power && resistor.placed && led.orient == 'forward' && battery.volts > 2 ? (battery.volts - 2) / resistor.ohms * 1000 : (power && !resistor.placed && led.orient == 'forward' ? 900 : 0)" },
    { id: 'drop', label: 'Across the resistor', unit: 'V', expr: "power && resistor.placed && led.orient == 'forward' && battery.volts > 2 ? battery.volts - 2 : 0" },
  ],
  breaks: [
    { id: 'no-resistor', when: "power && !resistor.placed && led.orient == 'forward'", at: 'led', effect: 'pop', why: 'With no resistor nothing limits the current; the junction overheats in an instant.', fix: 'Put the resistor back in series.' },
    { id: 'over-current', when: "power && resistor.placed && led.orient == 'forward' && (battery.volts - 2) / resistor.ohms * 1000 > 30", at: 'led', effect: 'burn', why: 'The current passes the 30 mA the LED can carry, so it cooks.', fix: 'Use a larger resistor or a smaller voltage.' },
    { id: 'reversed', when: "power && led.orient == 'reversed'", at: 'led', effect: 'stall', why: 'A diode blocks current in reverse, so nothing flows and nothing lights.', fix: 'Turn the LED so its long leg faces the positive side.' },
  ],
});
