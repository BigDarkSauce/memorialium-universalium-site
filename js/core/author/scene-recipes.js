// Scene recipes for the rule drafter (design note 18, G.3; round 3, open item 1).
// A recipe is a whole small scene of one kind of subject: a composed cast (one hero in the
// centre, what it needs beside it), the simulation kernel that moves it, the quantities the
// picture carries, and the beats of its story. The drafter (draft-scene.js) picks the recipe a
// unit's own words and things call for, gives the actors the document's names, ties the plate's
// nodes to them and validates the result; a recipe that does not validate is not used.
//
// Rules every recipe keeps (they are what round 2's critic found missing in drafted scenes):
//   - one hero of size 1.4 or more in the centre; nothing tall in front of it;
//   - every beat changes something that can be seen (an actor arrives, a rule runs, a link is drawn);
//   - at least one beat runs the kernel to an event of its own;
//   - no numeral in any callout: a recipe states nothing it does not compute;
//   - the first beat raises most of the cast, so the first frame is already a composed group.
// Pure data and pure functions: no DOM, no clock, no randomness.

const V = (type, min, max, init, label, unit = '') => ({ type, min, max, init, unit, source: 'illustrative', label });
const A = (id, name, prop, at, role, p) => ({ id, name, prop, ...(p ? { p } : {}), at, role });
const Q = (id, label, unit, on, as, more = {}) => ({ id, label, unit, ...(more.expr === undefined ? {} : { expr: more.expr }), show: { on, as, ...(more.span ? { span: more.span } : {}) }, source: 'illustrative' });
/** A beat: `keep` 0 is never dropped; among the others the largest goes first when the lesson has fewer steps. */
const B = (keep, shot, on, callout, acts, more = {}) => ({ keep, shot, ...(on ? { on } : {}), callout: { on: callout[0], text: callout[1] }, do: acts, ...more });
const add = (who, order) => ({ verb: 'add', who, ...(order ? { order } : {}) });
const set = (who, values) => ({ verb: 'set', who, set: values });
const run = (who) => ({ verb: 'run', who });
const point = (who) => ({ verb: 'point', who });
const emit = (who, fx, to) => ({ verb: 'emit', who, fx, ...(to ? { to } : {}) });
const from = (who, source) => ({ verb: 'from', who, from: source });
const open = (who) => ({ verb: 'open', who });

const card = (represents, establishes, cannot, simplifications) => ({ represents, establishes, cannot, simplifications });

/**
 * The static recipes. `cue` counts the unit's domain words; `core` are the props whose presence
 * among the unit's own things is enough by itself. Actor ids are plain names; `p.variant` is part
 * of what an actor is matched by when a plate node names the same thing.
 */
const STATIC = Object.freeze([
  {
    id: 'queue', kernel: 'queue', env: 'desk', behaviour: 'stochastic',
    cue: /packet|queue|buffer|congest|router|throughput|backlog|bottleneck|waiting line|arriv|очеред|пакет|буфер|перегруз/giu,
    core: ['packet', 'queue-lane'],
    card: card('Things arriving at one server that passes them on one at a time, with a line between.', ['When arrivals outrun the server the line grows until it overflows.'], ['Give the rates of the real system: the numbers here are illustrative.'], ['One server, one line; arrivals come at random moments.']),
    actors: [
      A('sender', 'Sender', 'server', 'left', 'agent', { variant: 'tower', tone: 'd', size: 1.2 }),
      A('lane', 'Waiting line', 'queue-lane', 'centre', 'path', { variant: 'buffer', size: 1.5 }),
      A('items', 'Waiting', 'packet', 'on:lane', 'subject', { variant: 'envelope', count: 12, size: 1.2, tone: 'a' }),
      A('server', 'Server', 'server', 'right', 'agent', { variant: 'rack', tone: 'b', size: 1.2 }),
      A('load', 'How busy', 'meter', 'back', 'gauge', { variant: 'voltmeter', size: 1.2 }),
    ],
    quantities: [Q('length', 'Waiting', '', 'items', 'count'), Q('busy', 'Server busy', '%', 'load', 'dial', { expr: 'util * 100', span: [0, 100] }), Q('served', 'Passed on', '', 'server', 'tag'), Q('lost', 'Turned away', '', 'lane', 'tag')],
    rule: { kernel: 'queue', wire: { lane: 'lane', servers: ['server'], items: 'items' }, params: { arrive: 'rate', serve: 1.25, cap: 12 }, vars: { rate: V('real', 0.2, 4, 1, 'Arrivals', 'per s') } },
    beats: [
      B(0, 'establish', null, ['lane', 'One server, one line'], [add(['sender', 'lane', 'server'], 'left-right'), emit('sender', 'flow', 'lane')]),
      B(0, 'medium', ['lane', 'items'], ['items', 'They wait their turn'], [add(['items', 'load']), set('sender', { rate: 3 }), run('server')], { run: { for: 6 } }),
      B(2, 'two', ['lane', 'server'], ['server', 'Passed on, one by one'], [set('sender', { rate: 0.5 }), emit('lane', 'stream', 'server'), run('server')], { run: { for: 6 } }),
      B(0, 'two', ['sender', 'lane'], ['items', 'Arrivals outrun the server'], [set('sender', { rate: 2.5 }), run('server')], { run: { until: 'overflow', for: 60, rate: 2 } }),
      B(1, 'close', 'load', ['load', 'The server never rests'], [point(['load', 'server'])]),
      B(0, 'handover', null, ['sender', 'Slow the arrivals yourself'], [point('sender')]),
    ],
  },
  {
    id: 'circuit', kernel: 'circuit', env: 'board', behaviour: 'deterministic',
    cue: /circuit|current|voltage|volt(?![\p{L}])|resist|ohm|batter|bulb|switch(?![\p{L}])|ampere|conduct|цеп[ьи]|напряжен|сопротивлен|батаре/giu,
    core: ['cell', 'bulb', 'resistor', 'switch'],
    card: card('One cell, a switch, a lamp and a meter in a single loop.', ['Nothing flows until the loop is closed.', 'A stronger cell drives more current through the same lamp.'], ['Say anything about a circuit with branches.'], ['Wires have no resistance; the lamp is a fixed resistance.']),
    actors: [
      A('leads', 'Wires', 'wire', 'centre', 'path', { variant: 'loop' }),
      A('cell', 'Cell', 'cell', 'grid:1/4', 'agent', { variant: 'battery', tone: 'c', size: 1.3 }),
      A('sw', 'Switch', 'switch', 'grid:2/4', 'setting', { variant: 'knife', size: 1.3 }),
      A('meter', 'Ammeter', 'meter', 'grid:3/4', 'gauge', { variant: 'ammeter', size: 1.3 }),
      A('lamp', 'Lamp', 'bulb', 'grid:4/4', 'subject', { variant: 'filament', tone: 'c', size: 1.4 }),
    ],
    quantities: [Q('loop', 'Current in the loop', 'mA', 'meter', 'dial', { expr: 'I * 1000', span: [0, 400] }), Q('bright', 'Lamp brightness', '', 'lamp', 'glow', { expr: 'lamp.glow' })],
    rule: {
      kernel: 'circuit', wire: { cells: 'cell', loads: ['sw', 'lamp', 'meter'], wires: 'leads' },
      net: { ground: 'g', parts: [{ id: 'cell', kind: 'cell', a: 'p', b: 'g' }, { id: 'sw', kind: 'switch', a: 'p', b: 's' }, { id: 'lamp', kind: 'bulb', a: 's', b: 't' }, { id: 'meter', kind: 'meter', a: 't', b: 'g' }] },
      params: { 'cell.V': 'volts', 'sw.closed': 'closed', 'lamp.R': 30, 'lamp.Pmin': 0.002, 'lamp.Pnom': 0.5 },
      vars: { closed: V('int', 0, 1, 0, 'Switch'), volts: V('real', 1.5, 9, 3, 'Cell voltage', 'V') },
    },
    beats: [
      B(0, 'establish', null, ['cell', 'One cell, one loop'], [add(['cell', 'sw', 'meter', 'lamp', 'leads'], 'left-right')]),
      B(0, 'close', 'lamp', ['lamp', 'The loop closes'], [set('sw', { closed: 1 }), emit('lamp', 'glow'), run('leads')], { run: { until: 'lit', for: 2 } }),
      B(1, 'two', ['meter', 'lamp'], ['meter', 'The same current all round'], [point(['meter', 'leads']), run('leads')], { run: { for: 3 } }),
      B(0, 'medium', ['cell', 'lamp'], ['cell', 'More push, more light'], [set('cell', { volts: 9 }), run('leads')], { run: { for: 3 } }),
      B(0, 'handover', null, ['cell', 'Change the cell yourself'], [point('cell')]),
    ],
  },
  {
    id: 'engine', kernel: 'particles', env: 'lab', behaviour: 'stochastic',
    cue: /heat engine|piston|cylinder|working fluid|steam|gas(?:es)?(?![\p{L}])|pressure|expand|compress|thermodynam|boil|поршен|цилиндр|давлен|газ(?![\p{L}])/giu,
    core: ['piston', 'gas-box', 'boiler'], covers: ['gas-box', 'boiler'],
    card: card('A gas under a loaded piston, heated from below and cooled at the side.', ['Heated, the gas lifts the load; it comes back only when heat is let out.'], ['Give the efficiency of a real engine.'], ['Hard discs in two dimensions; the load is changed in one move.']),
    actors: [
      A('source', 'Heat source', 'flame', 'centre', 'agent', { variant: 'burner', tone: 'a', size: 1.2 }),
      A('cylinder', 'Cylinder', 'piston', 'on:source', 'store', { variant: 'cylinder', size: 1.6 }),
      A('gas', 'Gas', 'atom', 'in:cylinder', 'subject', { variant: 'cloud', count: 100, size: 0.5, tone: 'd' }),
      A('weight', 'Load', 'crate', 'on:cylinder', 'subject', { variant: 'weight', size: 0.8 }),
      A('sink', 'Cold side', 'radiator', 'right', 'store', { variant: 'sink', tone: 'b', size: 1.2 }),
      A('gauge', 'Thermometer', 'thermometer', 'left', 'gauge', { variant: 'bulb', size: 1.2 }),
    ],
    quantities: [Q('T', 'Gas temperature', 'kT', 'gauge', 'level', { span: [0, 3.5] }), Q('L', 'Piston position', '', 'cylinder', 'length', { span: [0, 1.5] }), Q('fire', 'Source in contact', '', 'source', 'height', { expr: 'hot', span: [-0.6, 1] }), Q('shed', 'Warmth at the cold side', '', 'sink', 'heat', { expr: 'min(1, Qout / 200)', span: [0, 1] })],
    rule: {
      kernel: 'particles', wire: { box: 'cylinder', species: 'gas', piston: 'weight', hot: 'source', cold: 'sink' },
      params: { width: 1, height: 1, Lmin: 1, Lmax: 1.5, M: 20, damp: 2, 'gas.n': 100, 'gas.T': 1, Th: 3, Tc: 1, load: '115 + (heavy - 115) * on', hot: 'hot', cold: 'cold' },
      vars: { heavy: V('real', 130, 260, 180, 'Load to lift'), on: V('int', 0, 1, 0, 'Load on the piston'), hot: V('int', 0, 1, 0, 'Touching the heat source'), cold: V('int', 0, 1, 0, 'Touching the cold side') },
    },
    beats: [
      B(0, 'establish', null, ['gas', 'A gas under a piston'], [add(['source', 'cylinder', 'gas', 'weight'], 'bottom-up'), run('gas')], { run: { for: 2 } }),
      B(0, 'side', 'cylinder', ['weight', 'Heat in, the load rises'], [set(['weight', 'source'], { on: 1, hot: 1 }), emit('source', 'glow'), run('gas')], { run: { until: 'extended', for: 40, rate: 2 } }),
      B(1, 'two', ['gauge', 'cylinder'], ['gauge', 'Hotter gas pushes harder'], [add('gauge'), point('gauge')]),
      B(0, 'two', ['cylinder', 'sink'], ['sink', 'Heat out, the piston returns'], [add('sink'), set(['weight', 'sink'], { on: 0, hot: 0, cold: 1 }), emit('cylinder', 'flow', 'sink'), run('gas')], { run: { until: 'returned', for: 60, rate: 2 } }),
      B(0, 'handover', null, ['weight', 'Try a heavier load'], [point('weight')]),
    ],
  },
  {
    id: 'lever', kernel: 'statics', env: 'desk', behaviour: 'deterministic',
    cue: /lever|fulcrum|pivot|torque|seesaw|balanc|moment(?![\p{L}])|рычаг|момент сил|равновес/giu,
    core: ['lever'],
    card: card('Two loads on a beam that turns about its middle.', ['The heavier load wins unless the lighter one sits further out.'], ['Say what the beam itself can bear.'], ['The beam hangs from its pivot, so its own weight favours neither side.']),
    actors: [
      A('beam', 'Beam', 'lever', 'centre', 'subject', { variant: 'beam', size: 1.8 }),
      A('near', 'Heavy load', 'crate', 'on:beam', 'subject', { variant: 'box', size: 0.9, tone: 'a' }),
      A('far', 'Light load', 'crate', 'on:beam', 'subject', { variant: 'box', size: 0.6, tone: 'b' }),
      A('dial', 'Turning effect', 'meter', 'back', 'gauge', { variant: 'ammeter', size: 1.2 }),
    ],
    quantities: [Q('tilt', 'Tilt of the beam', 'rad', 'beam', 'angle', { span: [-0.35, 0.35] }), Q('net', 'Net turning effect', '', 'dial', 'dial', { span: [-30, 30] })],
    rule: {
      kernel: 'statics', wire: { beam: 'beam', loads: ['near', 'far'] }, net: { mode: 'lever' },
      params: { 'beam.m': 1, 'beam.len': 4, sag: 0.3, damp: 3, 'near.m': 2, 'near.x': -1, 'far.m': 1, 'far.x': 'arm' },
      vars: { arm: V('real', 0.5, 2, 1, 'Distance of the light load', 'm') },
    },
    beats: [
      B(0, 'establish', null, ['beam', 'Two loads, one beam'], [add(['beam', 'near', 'far'], 'left-right')]),
      B(0, 'side', 'beam', ['near', 'The heavier side goes down'], [add('dial'), run('beam')], { run: { until: 'tips', for: 20 } }),
      B(0, 'medium', ['beam', 'far'], ['far', 'Twice as far, it balances'], [set('far', { arm: 2 }), run('beam')], { run: { until: 'balanced', for: 30 } }),
      B(1, 'close', 'dial', ['dial', 'The turning effects cancel'], [point('dial')]),
      B(0, 'handover', null, ['far', 'Move the light load yourself'], [point('far')]),
    ],
  },
  {
    id: 'pendulum', kernel: 'motion', env: 'desk', behaviour: 'deterministic',
    cue: /pendulum|swing|oscillat|escapement|clock|period(?![\p{L}])|маятник|колебан|период(?![\p{L}])/giu,
    core: ['pendulum'],
    card: card('A short pendulum and a long one, let go from the same angle.', ['The long pendulum takes longer over each swing.'], ['Say how air and friction wear a real swing down.'], ['The rods weigh nothing and nothing is lost at the pivot.']),
    actors: [
      A('short', 'Short pendulum', 'pendulum', 'centre', 'subject', { variant: 'bob', size: 1.3, tone: 'a' }),
      A('long', 'Long pendulum', 'pendulum', 'centre', 'subject', { variant: 'long', size: 1.7, tone: 'b' }),
      A('dial', 'Speed of the long one', 'meter', 'back', 'gauge', { variant: 'ammeter', size: 1.2 }),
    ],
    quantities: [Q('short.angle', 'Short pendulum', 'rad', 'short', 'angle', { span: [-0.6, 0.6] }), Q('long.angle', 'Long pendulum', 'rad', 'long', 'angle', { span: [-0.6, 0.6] }), Q('pace', 'Speed of the long one', 'm/s', 'dial', 'dial', { expr: 'long.speed', span: [0, 2] })],
    rule: {
      kernel: 'motion', wire: { bodies: ['short', 'long'] },
      params: { ay: 2, 'short.pendulum': 1, 'short.L': 0.5, 'short.theta': 0.4, 'long.pendulum': 1, 'long.L': 'rod', 'long.theta': 0.4 },
      vars: { rod: V('real', 0.5, 2, 1, 'Length of the long pendulum', 'm') },
    },
    beats: [
      B(0, 'establish', null, ['short', 'Two pendulums, let go together'], [add(['short', 'long', 'dial'], 'left-right')]),
      B(0, 'two', ['short', 'long'], ['long', 'The long one falls behind'], [run(['short', 'long'])], { run: { until: 'period', for: 20 } }),
      B(0, 'side', 'long', ['long', 'Longer still, slower still'], [set('long', { rod: 2 }), run(['short', 'long'])], { run: { for: 6 } }),
      B(0, 'handover', null, ['long', 'Set its length yourself'], [point('long')]),
    ],
  },
  {
    id: 'vessels', kernel: 'flow', env: 'lab', behaviour: 'deterministic',
    cue: /water clock|vessel|reservoir|tank|drain|drip|outflow|inflow|aquifer|water level|siphon|pipe|сосуд|резервуар|уровень воды|вытека/giu,
    core: ['tank', 'pipe', 'valve', 'pump'],
    card: card('Two vessels joined by a pipe, one fuller than the other.', ['Water runs from the higher level to the lower until the levels meet.'], ['Give the rate for a real pipe.'], ['The flow is proportional to the difference of the levels.']),
    actors: [
      A('upper', 'Full vessel', 'tank', 'left', 'store', { variant: 'open', size: 1.3 }),
      A('pipe', 'Pipe', 'pipe', 'centre', 'path', { variant: 'straight', size: 1.2 }),
      A('lower', 'Empty vessel', 'tank', 'right', 'store', { variant: 'open', size: 1.3 }),
      A('tap', 'Tap', 'valve', 'on:pipe', 'setting', { variant: 'tap', size: 0.9 }),
    ],
    quantities: [Q('upper.level', 'Level in the full vessel', '', 'upper', 'level', { span: [0, 1] }), Q('lower.level', 'Level in the empty vessel', '', 'lower', 'level', { span: [0, 1] }), Q('pipe.q', 'Flow in the pipe', '', 'pipe', 'speed', { span: [0, 1] })],
    rule: {
      kernel: 'flow', wire: { nodes: ['upper', 'lower'], links: ['pipe'] }, net: { links: [{ id: 'pipe', from: 'upper', to: 'lower' }] },
      params: { 'upper.level': 0.9, 'lower.level': 0.1, 'pipe.open': 'tap', 'pipe.g': 0.4 },
      vars: { tap: V('int', 0, 1, 0, 'Tap open') },
    },
    beats: [
      B(0, 'establish', null, ['upper', 'One vessel full, one empty'], [add(['upper', 'pipe', 'tap', 'lower'], 'left-right')]),
      B(0, 'medium', ['upper', 'pipe', 'lower'], ['pipe', 'It runs to the lower level'], [set('tap', { tap: 1 }), emit('upper', 'flow', 'lower'), run('pipe')], { run: { for: 3 } }),
      B(0, 'two', ['upper', 'lower'], ['lower', 'Until the levels meet'], [run('pipe')], { run: { until: 'steady', for: 60, rate: 2 } }),
      B(0, 'handover', null, ['tap', 'Open and close it yourself'], [point('tap')]),
    ],
  },
  {
    id: 'waves', kernel: 'waves', env: 'desk', behaviour: 'deterministic',
    cue: /waves?(?![\p{L}])|vibrat|frequenc|wavelength|seismic|earthquake|tremor|quartz|resonan|sound|oscillator|волн|вибрац|частот|землетрясен|сейсм/giu,
    core: ['wave-string'], covers: ['spring'],
    card: card('A string shaken at one end, with a probe part of the way along.', ['A shake travels along the string; faster shaking makes shorter waves.'], ['Say how fast a real wave of this kind travels.'], ['One dimension; the far end is held still.']),
    actors: [
      A('string', 'What carries the wave', 'wave-string', 'centre', 'subject', { variant: 'string', size: 1.8 }),
      A('shaker', 'Source of the shaking', 'pump', 'left', 'agent', { variant: 'rotary', size: 1.1 }),
      A('probe', 'What a far point feels', 'meter', 'right', 'gauge', { variant: 'voltmeter', size: 1.2 }),
    ],
    quantities: [Q('amp', 'Height of the wave', '', 'string', 'height', { span: [0, 0.2] }), Q('wavelength', 'Wavelength', '', 'string', 'length', { span: [0, 2] }), Q('felt', 'Movement at the far point', '', 'probe', 'dial', { expr: 'abs(probe)', span: [0, 0.2] })],
    rule: { kernel: 'waves', wire: { medium: 'string', source: 'shaker', probe: 'probe' }, params: { n: 64, length: 1, c: 1, f: 'shake', A: 0.05, damp: 0.2, at: 0.75 }, vars: { shake: V('real', 0.5, 4, 1, 'Shakes per second', 'Hz') } },
    beats: [
      B(0, 'establish', null, ['string', 'Shaken at one end'], [add(['shaker', 'string', 'probe'], 'left-right')]),
      B(0, 'side', 'string', ['string', 'The shake travels along'], [emit('shaker', 'ripple'), run('string')], { run: { until: 'period', for: 20 } }),
      B(0, 'two', ['string', 'probe'], ['probe', 'The far point moves later'], [run('string')], { run: { for: 4 } }),
      B(1, 'medium', ['shaker', 'string'], ['string', 'Faster shaking, shorter waves'], [set('shaker', { shake: 3 }), run('string')], { run: { for: 4 } }),
      B(0, 'handover', null, ['shaker', 'Change the shaking yourself'], [point('shaker')]),
    ],
  },
  {
    id: 'mixing', kernel: 'diffusion', env: 'lab', behaviour: 'deterministic',
    cue: /diffus|dissolv|mix(?:es|ed|ing)?(?![\p{L}])|stir|spread(?:s|ing)? (?:out|through)|concentrat|osmos|permeab|диффуз|раствор|перемеш|концентрац/giu,
    core: ['membrane'],
    card: card('A vessel in which something lies to one side until it is stirred.', ['Left alone it stays where it is; stirred, it spreads until it is even.'], ['Give the time a real mixture takes.'], ['The vessel is a row of cells; stirring is one switch.']),
    actors: [
      A('pot', 'The vessel', 'tank', 'centre', 'store', { variant: 'glass', size: 1.6 }),
      A('stuff', 'What is dissolved', 'droplet', 'on:pot', 'subject', { variant: 'bead', count: 16, size: 0.6, tone: 'a' }),
      A('taste', 'A sample from the far side', 'beaker', 'right', 'gauge', { variant: 'plain', size: 1.1 }),
      A('even', 'How even', 'meter', 'back', 'gauge', { variant: 'voltmeter', size: 1.2 }),
    ],
    quantities: [Q('sample', 'In the sample, of its fair share', '%', 'taste', 'level', { expr: 'stuff.right * 2', span: [0, 100] }), Q('mixed', 'How even', '', 'even', 'dial', { expr: 'mix', span: [0, 1] }), Q('heap', 'Not yet spread', '%', 'stuff', 'count', { expr: 'stuff.left - stuff.right', span: [0, 100] })],
    rule: { kernel: 'diffusion', wire: { medium: 'pot', species: ['stuff'] }, params: { cells: 24, D: '40 * stir', 'stuff.n': 100, 'stuff.side': 1 }, vars: { stir: V('int', 0, 1, 0, 'Stirring') } },
    beats: [
      B(0, 'establish', null, ['stuff', 'All of it on one side'], [add(['pot', 'stuff', 'even'], 'bottom-up')]),
      B(0, 'two', ['pot', 'taste'], ['taste', 'The far side has none'], [add('taste'), run('stuff')], { run: { for: 2 } }),
      B(0, 'medium', ['pot', 'taste'], ['pot', 'Stirred, it spreads until even'], [set('pot', { stir: 1 }), emit('pot', 'ripple'), run('stuff')], { run: { until: 'mixed', for: 60 } }),
      B(0, 'handover', null, ['pot', 'Stop the stirring yourself'], [point('pot')]),
    ],
  },
  {
    id: 'market', kernel: 'market', env: 'desk', behaviour: 'deterministic',
    cue: /price|demand|supply|market|shortage|surplus|buyer|seller|trade(?![\p{L}])|цен[аы]|спрос|предложени|рын[ок]/giu,
    core: ['coin-stack', 'market-stall'],
    card: card('Buyers and sellers of one good, and a price that moves towards the short side.', ['A price below the clearing price leaves buyers short, and rises.'], ['Give real prices or quantities.'], ['Straight-line demand and supply; one good.']),
    actors: [
      A('goods', 'The good', 'crate', 'centre', 'subject', { variant: 'box', size: 1.4 }),
      A('buyers', 'Buyers', 'person', 'left', 'agent', { variant: 'standing', tone: 'd', size: 1.1 }),
      A('sellers', 'Sellers', 'person', 'right', 'agent', { variant: 'worker', tone: 'e', size: 1.1 }),
      A('tag', 'Price', 'coin-stack', 'on:goods', 'gauge', { variant: 'gold', size: 1.2 }),
      A('chart', 'Wanted, offered, traded', 'axis-frame', 'back', 'gauge', { variant: 'bar', size: 1.3, label: 'WANTED|OFFERED|TRADED' }),
    ],
    quantities: [Q('price', 'Price', 'coins', 'tag', 'height', { span: [0, 50] }), Q('demand', 'Wanted', 'units', 'chart', 'height', { span: [0, 100] }), Q('supply', 'Offered', 'units', 'chart', 'length', { span: [0, 100] }), Q('traded', 'Traded', 'units', 'chart', 'count', { span: [0, 100] })],
    rule: { kernel: 'market', wire: { buyers: 'buyers', sellers: 'sellers', price: 'tag', goods: 'goods' }, params: { a: 100, b: 2, c: 10, d: 1, p0: 10, adjust: 0.4, ceiling: 'cap' }, vars: { cap: V('real', 5, 50, 50, 'Price ceiling', 'coins') } },
    beats: [
      B(0, 'establish', null, ['goods', 'Buyers, sellers, one good'], [add(['buyers', 'goods', 'tag', 'sellers'], 'left-right'), emit('buyers', 'flow', 'goods')]),
      B(0, 'two', ['goods', 'chart'], ['chart', 'Cheap: more wanted than offered'], [add('chart'), emit('sellers', 'flow', 'goods')]),
      B(0, 'close', 'tag', ['tag', 'Shortage pushes the price up'], [run('tag')], { run: { until: 'clears', for: 40, rate: 2 } }),
      B(1, 'medium', ['tag', 'chart'], ['chart', 'A ceiling leaves buyers short'], [set('tag', { cap: 20 }), run('tag')], { run: { for: 4 } }),
      B(0, 'handover', null, ['tag', 'Move the ceiling yourself'], [point('tag')]),
    ],
  },
]);

const EQUATIONS = Object.freeze({
  // which way a set of the four molecules reacts is decided by the unit's own words
  build: { cue: /photosynth|chloroplast|calvin|light(?![\p{L}])|sunlight|leaf|leaves|фотосинтез|хлоропласт|свет(?![\p{L}])/giu, in: { co2: 6, water: 6 }, out: { glucose: 1, oxygen: 6 }, organelle: 'chloroplast', lit: true },
  burn: { cue: /respir|mitochond|burn|combust|oxidi[sz]|breath|ferment|дыхани|митохондр|горен|окислен/giu, in: { glucose: 1, oxygen: 6 }, out: { co2: 6, water: 6 }, organelle: 'mitochondrion', lit: false },
});
const SPECIES = Object.freeze({ co2: ['Carbon dioxide', 'CO2', 'd'], water: ['Water', 'H2O', 'b'], glucose: ['Glucose', 'C6H12O6', 'c'], oxygen: ['Oxygen', 'O2', 'a'] });
const REACTION_CUE = /react|split|molecul|oxygen|carbon dioxide|glucose|sugar|atoms?(?![\p{L}])|reduc|oxidi|реакци|молекул|кислород|углекисл|сахар/giu;

const count = (text, pattern) => (String(text).match(pattern) ?? []).length;

/** The reaction recipe the unit's words call for: four molecules regrouped at an organelle, lit or not. */
function reactionRecipe(text) {
  const build = count(text, EQUATIONS.build.cue);
  const burn = count(text, EQUATIONS.burn.cue);
  const eq = burn > build ? EQUATIONS.burn : EQUATIONS.build;
  const ins = Object.keys(eq.in);
  const outs = Object.keys(eq.out);
  const many = (n) => (n > 1 ? { count: n, size: 1.4 } : { size: 1.6 });
  const mol = (id, at) => A(id, SPECIES[id][0], 'molecule', at, 'subject', { variant: id, tone: SPECIES[id][2], ...many(eq.in[id] ?? eq.out[id]) });
  const where = eq.organelle === 'chloroplast' ? 'Chloroplast' : 'Mitochondrion';
  return {
    id: eq.lit ? 'photosynthesis' : 'respiration', kernel: 'reaction', env: 'micro', behaviour: 'deterministic', cue: REACTION_CUE, core: ['molecule'],
    card: card(`${SPECIES[ins[0]][0]} and ${SPECIES[ins[1]][0].toLowerCase()} taken apart and regrouped as ${SPECIES[outs[0]][0].toLowerCase()} and ${SPECIES[outs[1]][0].toLowerCase()}.`, ['Every atom that goes in comes out: the molecules change, the atoms do not.'], ['Show the intermediate steps: the whole change is one event here.'], ['One event stands for a long chain of reactions.']),
    actors: [
      A('site', where, 'organelle', 'centre', 'setting', { variant: eq.organelle, size: 2, tone: eq.lit ? 'e' : 'a' }),
      mol(ins[0], 'left'), mol(ins[1], 'left'), mol(outs[0], 'right'), mol(outs[1], 'right'),
      ...(eq.lit ? [A('sun', 'Light', 'sun', 'back', 'agent', { variant: 'rays', tone: 'c', size: 1.3 })] : []),
    ],
    quantities: [
      ...[...ins, ...outs].map((id) => Q(`${id}.n`, SPECIES[id][0], 'molecules', id, 'count')),
      Q('carbon', 'Carbon atoms, all told', 'atoms', 'site', 'tag', { expr: 'atoms.C' }),
      ...(eq.lit ? [Q('lit', 'Light', '%', 'sun', 'glow', { expr: 'light * 100', span: [0, 100] })] : []),
    ],
    rule: {
      kernel: 'reaction', wire: { reactants: ins, products: outs, catalyst: 'site' },
      net: { species: Object.fromEntries([...ins, ...outs].map((id) => [id, SPECIES[id][1]])), equation: { in: eq.in, out: eq.out } },
      params: { ...Object.fromEntries(ins.map((id) => [`${id}.n`, eq.in[id]])), rate: eq.lit ? '0.6 * light' : '0.5 * go' },
      vars: eq.lit ? { light: V('real', 0, 1, 0, 'Light') } : { go: V('int', 0, 1, 0, 'Reaction running') },
    },
    beats: [
      B(0, 'establish', null, [ins[0], `${SPECIES[ins[0]][0]} arrives`], [add(['site', ...ins], 'left-right')]),
      eq.lit
        ? B(0, 'two', ['sun', 'site'], ['sun', 'Light switches it on'], [add('sun'), set('sun', { light: 1 }), emit('sun', 'dashes', 'site')])
        : B(0, 'medium', [ins[1], 'site'], [ins[1], `${SPECIES[ins[1]][0]} is needed too`], [set('site', { go: 1 }), emit(ins[1], 'flow', 'site')]),
      B(0, 'cutaway', 'site', ['site', 'Atoms regroup, none lost'], [open('site'), from(outs[0], 'site'), from(outs[1], 'site'), run(ins[0])], { run: { until: 'done', for: 20 }, cut: 'site' }),
      B(1, 'medium', [outs[0], outs[1]], [outs[0], 'Same atoms, new molecules'], [point(outs), emit('site', 'stream', outs[0])]),
      B(0, 'handover', null, [eq.lit ? 'sun' : 'site', eq.lit ? 'Dim the light yourself' : 'Stop and start it yourself'], [point(ins[0])]),
    ],
  };
}

/** How strongly a recipe fits: its cue words in the unit's text, and the unit's own things among its core props. */
function fit(recipe, text, castProps) {
  const words = count(text, recipe.cue);
  const things = castProps.filter((p) => recipe.core.includes(p)).length;
  return { words, things, score: words + 3 * things };
}

const MIN_WORDS_ALONE = 3;

/**
 * The recipes that fit a unit, best first. A recipe fits when one of the unit's own things is one
 * of its core props and its words are heard at least once, or when its words alone are heard
 * three times or more; and only when every prop it needs is built.
 * @param {string} text the unit's title, question, sentences and node names
 * @param {string[]} castProps the props the unit's own nodes were recognised as
 * @param {(prop: string) => boolean} has is this prop built
 * @returns {object[]} recipes: { id, kernel, env, behaviour, card, actors, quantities, rule, beats }
 */
export function recipesFor(text, castProps, has = () => true) {
  const all = [...STATIC, reactionRecipe(text)];
  return all
    .map((recipe, order) => ({ recipe, order, ...fit(recipe, text, castProps) }))
    .filter((r) => ((r.things > 0 && r.words > 0) || r.words >= MIN_WORDS_ALONE) && r.recipe.actors.every((a) => has(a.prop)))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((r) => r.recipe);
}

/** Every recipe id, for the tests and the catalogue. */
export const RECIPE_IDS = Object.freeze([...STATIC.map((r) => r.id), 'photosynthesis', 'respiration']);

/** A recipe by id (the reaction recipes by their direction). For tests. */
export function recipe(id) {
  if (id === 'photosynthesis') return reactionRecipe('photosynthesis light');
  if (id === 'respiration') return reactionRecipe('respiration burn');
  return STATIC.find((r) => r.id === id) ?? null;
}

/**
 * Fit a recipe's beats to `n` lesson steps: beats with the largest `keep` go first, and what a
 * dropped beat would have added is added by the next beat that stays, so no actor is lost.
 * @param {object[]} beats @param {number} n how many lesson steps there are (3 or more)
 * @returns {object[]} at most n beats, in order, without their `keep`
 */
export function fitBeats(beats, n) {
  let kept = beats.map((b, i) => ({ ...b, i }));
  while (kept.length > n) {
    const worst = Math.max(...kept.map((b) => b.keep));
    if (worst === 0) return [];
    const at = kept.map((b) => b.keep).lastIndexOf(worst);
    const gone = kept[at];
    const orphans = gone.do.filter((a) => a.verb === 'add').flatMap((a) => (Array.isArray(a.who) ? a.who : [a.who]));
    kept = kept.filter((_, k) => k !== at);
    if (orphans.length > 0 && kept[at]) {
      const next = kept[at];
      const first = next.do.find((a) => a.verb === 'add');
      const who = [...orphans, ...(first ? (Array.isArray(first.who) ? first.who : [first.who]) : [])];
      const rest = next.do.filter((a) => a !== first);
      kept[at] = { ...next, do: [{ verb: 'add', who }, ...rest].slice(0, 4) };
    }
  }
  return kept.map(({ keep: _keep, i: _i, ...beat }) => beat);
}
