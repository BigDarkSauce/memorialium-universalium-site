/**
 * The metaphor palette of every station (pure data, checked by js/core/cinema/metaphor.js): the concrete things that
 * share each idea's physical behaviour, grouped by domain, and the cast the film uses. Where a station's episode exists,
 * each cast part names the scene that shows it (tests/cinema-materials.test.mjs checks the scene really is made of
 * that material); for the other stations the cast is the plan the episode will follow.
 * A part a film shows also carries its rigor (js/cinema/rigor.js): maps (what in the idea corresponds to what in the thing),
 * a computed proof that the correspondence holds, and breaks (where the thing stops being like the idea, said plainly).
 *
 *   PALETTES: { [stationId]: palette } · paletteOf(stationId)
 */
const A = (noun, shares) => Object.freeze({ noun, shares });
const G = (domain, ...anchors) => Object.freeze({ domain, anchors: Object.freeze(anchors) });
const C = (stands, anchor, material, scene, rigor) => Object.freeze({ stands, anchor, material, ...(scene ? { scene } : {}), ...(rigor ? R(rigor) : {}) });
const R = ([idea, thing, proof, breaks, glyph]) => ({ maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks, ...(glyph ? { glyph: true } : {}) });
// glyph: the anchor only gives its material to a letter (a symbol stays grains); otherwise a solid anchor solidifies on screen.
const P = (station, idea, behaviour, groups, cast) => Object.freeze({ station, idea, behaviour, groups: Object.freeze(groups), cast: Object.freeze(cast) });

export const PALETTES = Object.freeze({
  miu: P('miu', 'Blind rules move pieces around; one hidden count survives every move, so a goal can stay out of reach forever.',
    'pieces moved by force alone, with something conserved through every blow', [
      G('Granular matter', A('sand', 'pieces that mean nothing until a rule shapes them'), A('iron filings', 'line up only while a force passes over them'), A('salt', 'every grain keeps its crystal whatever heap it joins')),
      G('Solids and weights', A('granite', 'the axiom: a foundation that is given, not earned'), A('pebble', 'rule one adds one small piece at the end'), A('anvil', 'a rule strikes the same way, blind to what it strikes')),
      G('Fire and heat', A('forge', 'three I are fused into one U'), A('ember', 'the leftover I that every burning leaves glowing'), A('ash', 'two U crumble into nothing')),
      G('Optics', A('mirror', 'rule two: whatever follows M appears again'), A('starlight', 'all the theorems in view at once, and still one more out of reach')),
      G('Botanical', A('mycelium', 'every derivation spreads underground from one seed'), A('seed', 'MI holds the whole tree before it grows')),
      G('Vessels and thresholds', A('sieve', 'shake the I through in threes and something always stays in the mesh'), A('labyrinth', 'a search inside the game has corridors without end'), A('shadow', 'MU is cast on the wall, yet nothing ever stands there')),
    ], [
      C('the axiom MI', 'granite', 'stone', 'axiom', ['the axiom is given, not derived', 'a foundation stone is laid first and carries the rest', 'miu.axiom', 'a stone can be cracked or swapped; change the axiom and it is another game']),
      C('rule one adds a U', 'pebble', 'stone', 'rule1', ['xI becomes xIU', 'one pebble set down at the end of a row', 'miu.rule1', 'a pebble can be set anywhere; rule one adds only at the end, and only after an I', true]),
      C('rule two copies', 'mirror', 'glass', 'rule2', ['Mx becomes Mxx', 'the image beside the thing: the same again', 'miu.rule2', 'a mirror reverses left and right; rule two copies in the same order', true]),
      C('rule three fuses III into U', 'forge', 'fire', 'rule3', ['III becomes U', 'three pieces melted into one in the fire', 'miu.rule3', 'a forge can melt any number of pieces; the rule takes exactly three I in a row']),
      C('rule four drops UU', 'ash', 'ash', 'rule4', ['UU disappears', 'a pair crumbles to ash and is carried off', 'miu.rule4', 'ash still lies somewhere; the pair leaves no trace in the string']),
      C('derivations from one axiom', 'mycelium', 'root', 'threads', ['every derivation is a chain of rule moves from MI', 'every thread of a fungus grows out from one spore', 'miu.tree', 'threads of a fungus can fuse; derivations never merge, though two may reach the same string']),
      C('the field of theorems', 'starlight', 'starlight', 'endless', ['the theorems within six steps', 'stars you can count on one night', 'miu.field', 'the sky looks endless; this field is cut off at six steps, a sample of an endless set']),
      C('counting I in threes', 'sieve', 'iron', 'embers', ['the count of I modulo three', 'shake the grains through a mesh of threes and see what stays', 'miu.mod3', 'a real sieve loses grains; reading the remainder changes nothing']),
      C('the remainder that never empties', 'ember', 'ember', 'embers', ['no rule makes the count of I a multiple of three', 'the last row of embers never goes out', 'miu.invariant', 'embers die by themselves; this remainder is kept forever by arithmetic alone']),
      C('MU, never reached', 'shadow', 'shadow', 'shadow', ['MU has no I, so it can never be made', 'a shape on the wall where nothing stands', 'miu.mu', 'a shadow is cast by something; MU is cast only by the question we asked']),
    ]),

  meaning: P('meaning', 'When two systems move in step, one becomes a picture of the other; that mirroring is where meaning comes from.',
    'one shape pressed into another keeps its form', [
      G('Vessels and imprints', A('signet ring', 'the formal string is the ring; its meaning is the image it leaves'), A('mould', 'a hollow that forces whatever fills it into one shape'), A('wax', 'warm wax takes any imprint, cold wax keeps one')),
      G('Instruments and weights', A('bead', 'a hyphen is counted, never read'), A('balance', 'a true string is a scale at rest'), A('abacus', 'beads on wires already do arithmetic without knowing it')),
      G('Mechanisms', A('gear', 'two meshed gears: a turn in one is a turn in the other'), A('fulcrum', 'q is the point where both sides must weigh the same')),
      G('Water', A('ripple', 'a false string breaks its reflection into rings'), A('tide pool', 'a still surface where the shore above appears again below')),
      G('Shadow and optics', A('shadow puppet', 'a hand and its shadow are different stuff with one shape'), A('tracing paper', 'a copy that keeps the lines and drops the ink')),
      G('Earth', A('fossil', 'a shape kept in stone after the animal is gone')),
    ], [
      C('a hyphen, a unit', 'bead', 'glass', 'string', ['a hyphen counts one', 'a bead is counted, never read', 'pq.count', 'beads differ in size and colour; every hyphen is exactly alike']),
      C('q, the point both sides must match', 'fulcrum', 'brass', 'scale', ['q splits what p joins from what follows', 'the pivot splits the two pans', 'pq.split', 'a pivot could stand anywhere on a beam; q always weighs x and y against z']),
      C('a theorem is a scale at rest', 'balance', 'brass', 'tip', ['a string is a theorem exactly when x + y = z', 'the beam rests level exactly when the pans weigh the same', 'pq.balance', 'a real balance weighs mass and can stick; here only the count matters and the verdict is exact']),
      C('interpretation', 'signet ring', 'wax', 'seal', ['p means plus, q means equals', 'the ring leaves its shape as an image in wax', 'pq.interpret', 'a ring leaves one image; a string can take more than one reading, as the film shows']),
      C('the mirrored world of sums', 'tide pool', 'water', 'pool', ['theorems match true sums and nothing else', 'the shore lies again in still water, broken where something falls', 'pq.reading2', 'water flips the picture upside down; the sum keeps the order of the string']),
      C('isomorphism', 'gear', 'brass', 'gears', ['each move of the rule is a move of adding', 'meshed teeth: a turn of one is a turn of the other', 'pq.iso', 'gears can slip or wear; an isomorphism, once shown, holds for every string']),
    ]),

  figure: P('figure', 'A shape and the space around it make each other; some figures can be listed, while their ground can never be listed.',
    'one cut that makes two pieces at once', [
      G('Paper and cut-outs', A('paper', 'cut a shape out and you hold two shapes: the piece and the hole'), A('stencil', 'the hole is the picture')),
      G('Shadow and light', A('silhouette', 'a figure known only by its edge'), A('negative', 'in a photograph\'s negative the ground becomes the figure')),
      G('Granular matter', A('sand', 'footprints appear one at a time, the untouched sand is never listed')),
      G('Textiles', A('lace', 'a fabric made of holes held by thread'), A('net', 'what the mesh catches is decided by what it lets through')),
      G('Vessels', A('sieve', 'one mesh sorts both sides, so either side can be told'), A('mould', 'the cast and the hollow are one shape twice')),
      G('Water and shore', A('tide', 'the shoreline belongs to sea and land at once'), A('coastline', 'a border with two sides, each as intricate as the other'), A('doorway', 'the frame is defined by the gap it leaves')),
    ], [
      C('a figure', 'paper', 'chalk'),
      C('its ground', 'stencil', 'shadow'),
      C('a recursively enumerable set', 'sand', 'sand'),
      C('a recursive set', 'sieve', 'iron'),
      C('a figure whose ground is also a figure', 'lace', 'thread'),
    ]),

  geometry: P('geometry', 'Drop one rule and a different world still stands, consistent but strange.',
    'a surface that bends without tearing', [
      G('Instruments', A('ruler', 'a straight edge: Euclid\'s first tool'), A('compass', 'a circle from a centre and a reach'), A('spirit level', 'a bubble that tells you nothing contradicts')),
      G('Architecture', A('keystone', 'take out the fifth stone and the arch should fall, yet it stands'), A('arch', 'a curve that carries weight')),
      G('Textiles', A('canvas', 'stretched flat, parallel threads never meet'), A('fabric', 'draped over a ball, threads that start parallel meet')),
      G('Earth and sky', A('globe', 'a triangle on a globe has more than two right angles'), A('horizon', 'a straight line that is really a circle')),
      G('Brittle and marks', A('chalk', 'points and lines are marks that mean only what the axioms say'), A('eggshell', 'a closed curved surface with no parallel lines at all')),
      G('Water', A('ripple', 'circles widening on a still surface')),
    ], [
      C('the five postulates', 'ruler', 'chalk'),
      C('the parallel postulate', 'keystone', 'stone'),
      C('a sphere: no parallels', 'globe', 'water'),
      C('a saddle: many parallels', 'fabric', 'thread'),
      C('consistency', 'spirit level', 'glass'),
      C('undefined terms', 'chalk', 'chalk'),
    ]),

  recursion: P('recursion', 'A thing defined by a smaller copy of itself, with a floor to stop on.',
    'nesting that shrinks until it bottoms out', [
      G('Nested things', A('nesting dolls', 'each opens to a smaller one, until one does not open'), A('onion', 'layer under layer'), A('fern frond', 'each leaflet is the whole frond, smaller')),
      G('Vessels', A('bowl', 'the last bowl stacked is the first one taken: push and pop')),
      G('Fibres', A('thread', 'unwound on the way in, it leads you back out')),
      G('Earth', A('pebble', 'the base case: the doll that is solid')),
      G('Optics and sound', A('mirror tunnel', 'two mirrors face to face: a regress with no floor'), A('echo', 'a call answered by fainter copies of itself')),
      G('Architecture', A('staircase', 'every step down has a step back up'), A('labyrinth', 'rooms that open onto rooms that open onto rooms')),
      G('Mechanisms', A('spring', 'pressed down in order, released in reverse'), A('snowflake', 'every arm carries smaller arms of the same shape')),
    ], [
      C('push and pop', 'bowl', 'glass'),
      C('the stack remembers the way back', 'thread', 'thread'),
      C('a recursive definition', 'fern frond', 'leaf'),
      C('bottoming out', 'pebble', 'stone'),
      C('a recursive transition network', 'labyrinth', 'stone'),
      C('a regress that never stops', 'mirror tunnel', 'glass'),
    ]),

  canons: P('canons', 'A melody laid against delayed, inverted and stretched copies of itself.',
    'a wave meeting its own echo', [
      G('Sound', A('echo', 'the same phrase returning later'), A('bell', 'one strike that keeps sounding'), A('tuning fork', 'two forks that make each other ring')),
      G('Water', A('ripple', 'a ring and the ring behind it, the same shape'), A('wake', 'a pattern trailing a moving thing')),
      G('Textiles', A('braid', 'three strands, each the same, each delayed'), A('loom', 'threads crossing in a fixed order'), A('shuttle', 'goes and comes back')),
      G('Optics', A('mirror', 'up becomes down: inversion')),
      G('Mechanisms', A('music box', 'the same pins plucked again'), A('gear', 'a big wheel turns half as fast: augmentation'), A('piano roll', 'a melody as holes, which can be read backwards')),
    ], [
      C('a voice and its delayed copy', 'ripple', 'water'),
      C('inversion', 'mirror', 'glass'),
      C('augmentation', 'gear', 'brass'),
      C('the fugue\'s woven voices', 'braid', 'thread'),
      C('a crab canon, read backwards', 'piano roll', 'chalk'),
    ]),

  propcalc: P('propcalc', 'Symbols for and, or and not obey rules, and what the rules always yield is always true.',
    'channels that let something through or stop it', [
      G('Mechanisms', A('circuit', 'current flows only through closed switches'), A('lever', 'one push moves the other end')),
      G('Water', A('river', 'detachment: an open channel from P to Q, and water at P, means water at Q'), A('well', 'what you lower in comes back up')),
      G('Thresholds', A('gate', 'and: both gates open, or no passage'), A('crossroads', 'or: either road arrives')),
      G('Fire', A('match', 'a fantasy: what you see while it burns holds only inside its light')),
      G('Instruments', A('domino', 'if one falls, the next falls'), A('balance', 'a tautology weighs true whatever you load')),
      G('Light', A('lantern', 'carried into a room and carried out again'), A('beam', 'a straight path that is either lit or dark'), A('latch', 'not: a closed latch opens, an open latch closes')),
    ], [
      C('implication', 'domino', 'stone'),
      C('the fantasy rule', 'match', 'fire'),
      C('detachment', 'river', 'water'),
      C('and, or, not', 'gate', 'iron'),
      C('a tautology', 'balance', 'brass'),
    ]),

  tnt: P('tnt', 'Arithmetic written as strings; a statement can be true of every number and still have no proof.',
    'numbers made of marks, rules pressed like stamps', [
      G('Instruments', A('tally stick', 'SSS0 is three notches'), A('ruler', 'equal steps from zero')),
      G('Workshop', A('rubber stamp', 'an axiom schema is a stamp: press it anywhere'), A('movable type', 'statements set letter by letter')),
      G('Mechanisms', A('odometer', 'the successor: the wheel clicks once'), A('ratchet', 'it only turns forward, one tooth at a time')),
      G('Architecture', A('ladder', 'induction: the first rung and the rule for the next'), A('fence', 'every post checked, and no sign that says all of them are sound')),
      G('Fibres', A('net', 'a quantifier is a net thrown over every number at once'), A('chain', 'link after link')),
      G('Organic', A('tree rings', 'one more ring each year'), A('domino', 'knock the first, each knocks the next')),
    ], [
      C('a numeral', 'tally stick', 'root'),
      C('the successor', 'odometer', 'brass'),
      C('a quantifier', 'net', 'thread'),
      C('induction', 'domino', 'stone'),
      C('omega-incompleteness', 'fence', 'root'),
    ]),

  levels: P('levels', 'The same system can be told at many levels, from atoms to meanings, and each level has its own laws.',
    'a crowd that looks like one body from far away', [
      G('Living crowds', A('flock of starlings', 'one swirling shape, no bird steering'), A('school of fish', 'turns together, decided by neighbours')),
      G('Weather', A('cloud', 'a cloud has a shape, its droplets do not'), A('avalanche', 'snowflakes become a force')),
      G('Textiles', A('tapestry', 'up close threads, from across the room a picture'), A('knot', 'a shape that is nothing but rope')),
      G('Granular matter', A('sand dune', 'a dune walks, no grain does'), A('gravel', 'heaped, it has a slope no stone has')),
      G('Optics', A('microscope', 'turn the dial and a different world comes into focus'), A('telescope', 'from far, many become one')),
      G('Water', A('swell', 'the wave travels across the sea, the water only bobs'), A('fog', 'from inside, only droplets; from the hill, a white sea')),
    ], [
      C('chunking', 'tapestry', 'thread'),
      C('emergence', 'sand dune', 'sand'),
      C('an epiphenomenon', 'swell', 'water'),
      C('levels of description', 'microscope', 'glass'),
    ]),

  minds: P('minds', 'Symbols in a brain are lasting patterns of activity that wake one another, as trails make a colony.',
    'many small signals adding up to one flare', [
      G('Living crowds', A('ant colony', 'no ant knows the plan, the colony does'), A('ant trail', 'a path that exists because it is walked')),
      G('Anatomy', A('nerve', 'a fibre that passes a signal on'), A('pulse', 'a beat carried far from its source')),
      G('Fire', A('wildfire', 'each blade only passes on heat, yet the fire moves'), A('spark', 'a small signal that starts something large')),
      G('Water', A('eddy', 'a lasting shape in moving water'), A('current', 'carries whatever floats into it')),
      G('Light and sky', A('aurora', 'one curtain made of countless particles'), A('lightning', 'a path chosen by many tiny steps')),
      G('Botanical', A('mycelium', 'threads underground that join a forest'), A('beehive', 'thousands of small errands make one warm, humming whole')),
    ], [
      C('signals and the colony', 'ant colony', 'rust'),
      C('an active symbol', 'eddy', 'water'),
      C('one symbol waking another', 'wildfire', 'fire'),
      C('holism', 'aurora', 'light'),
    ]),

  bloop: P('bloop', 'Loops with a bound always halt; loops without one may run forever.',
    'a fuse of known length against a wheel that keeps turning', [
      G('Time keepers', A('hourglass', 'the sand is counted before it starts falling'), A('sundial', 'a day has a known end')),
      G('Fire', A('candle', 'a candle of known height burns out'), A('wick', 'the length decides the burning')),
      G('Water', A('whirlpool', 'round and round with no promise of an exit'), A('waterfall', 'it never stops by itself')),
      G('Weather', A('avalanche', 'a snowball that grows faster than any stair can climb')),
      G('Textiles', A('loom', 'a diagonal thread crosses each row once, at a different place')),
      G('Mechanisms', A('flywheel', 'keeps turning once started'), A('ratchet', 'one tooth per pass, counted')),
      G('Architecture', A('staircase', 'a flight with a last step'), A('labyrinth', 'no sign tells you how many turns remain')),
    ], [
      C('a bounded loop', 'hourglass', 'sand'),
      C('an unbounded loop', 'whirlpool', 'water'),
      C('a primitive recursive function', 'candle', 'wax'),
      C('the Ackermann function', 'avalanche', 'snow'),
      C('the diagonal argument', 'loom', 'thread'),
    ]),

  godelnum: P('godelnum', 'Every string gets a number, and rules on strings become arithmetic on numbers.',
    'a thing recast in another material without losing a stroke', [
      G('Earth and metal', A('ore', 'a sentence smelted into a number: different stuff, same content'), A('clay', 'words pressed as marks')),
      G('Vessels', A('crucible', 'letters melted down into one ingot'), A('key', 'a proof fits its theorem as a key its lock')),
      G('Workshop', A('carbon paper', 'a copy in another material, every stroke kept'), A('punched card', 'a sentence as holes a machine can count')),
      G('Fibres', A('knot', 'cords knotted to record numbers'), A('cord', 'a line that can carry a count')),
      G('Optics', A('prism', 'a beam split into colours and joined back')),
      G('Anatomy', A('fingerprint', 'a pattern that names exactly one hand'), A('lock', 'a combination that is a number and a shape at once'), A('movable type', 'letters as metal blocks that can be counted and rearranged')),
    ], [
      C('Gödel numbering', 'crucible', 'gold'),
      C('arithmetization', 'punched card', 'chalk'),
      C('a proof-pair', 'key', 'iron'),
      C('talking about the system in numbers', 'knot', 'thread'),
    ]),

  incompleteness: P('incompleteness', 'A sentence says of itself that it has no proof, and it is right.',
    'a mirror that holds its own reflection', [
      G('Optics', A('mirror', 'a sentence that pictures itself'), A('hall of mirrors', 'reflections of reflections'), A('mirage', 'seen clearly, never reached')),
      G('Vessels', A('lock', 'a door the system can see but never open'), A('rubber stamp', 'a stamp that prints a picture of itself')),
      G('Brittle', A('shards', 'patch one crack with a new axiom and another opens'), A('glass', 'clear and still unbroken from inside')),
      G('Earth and water', A('iceberg', 'what is provable is the tip of what is true'), A('well', 'drop a stone and no bottom answers')),
      G('Fire', A('candle', 'a flame lit by its own light in a mirror')),
      G('Mechanisms', A('compass', 'points north and never at itself'), A('cage', 'any bar you add leaves a gap somewhere else')),
    ], [
      C('the Gödel sentence', 'mirror', 'glass'),
      C('quining', 'rubber stamp', 'ink'),
      C('an undecidable sentence', 'lock', 'iron'),
      C('essential incompleteness', 'shards', 'glass'),
      C('truth beyond proof', 'iceberg', 'ice'),
    ]),

  replication: P('replication', 'A program prints itself and a cell copies itself by one trick: instructions, plus a copy of the instructions.',
    'a pattern that carries its own recipe', [
      G('Organic', A('seed', 'holds the plan of the plant that will make more seeds'), A('cell', 'divides into two of itself'), A('spore', 'a copy sent out to begin again')),
      G('Fibres', A('braid', 'two strands, each the key to the other'), A('thread', 'a sequence read one stitch at a time')),
      G('Workshop', A('printing press', 'a machine that could print its own manual'), A('rubber stamp', 'a stamp of the stamp')),
      G('Optics', A('mirror', 'each strand pictures the other'), A('photograph', 'a photograph of a photograph')),
      G('Fluids', A('ink', 'the instructions written out')),
      G('Instruments', A('bead', 'bases strung like beads'), A('mould', 'a mould that casts the mould that made it')),
    ], [
      C('a quine', 'rubber stamp', 'ink'),
      C('the genetic code', 'braid', 'thread'),
      C('typogenetics', 'bead', 'glass'),
      C('self-replication', 'seed', 'leaf'),
      C('self-reference', 'mirror', 'glass'),
    ]),

  halting: P('halting', 'No program can tell, for every program, whether it will ever stop.',
    'a machine asked to predict itself', [
      G('Mechanisms', A('clockwork', 'gears that only do the next step'), A('music box', 'a cylinder that plays what is pinned')),
      G('Textiles', A('ribbon', 'a tape of squares read one at a time'), A('knot', 'a rope passed back through itself'), A('loom', 'every loom weaves the same kinds of cloth')),
      G('Play things', A('spinning top', 'will it ever fall? watching longer never tells you'), A('abacus', 'beads that compute by hand')),
      G('Water', A('waterfall', 'moving forever, or until the river runs dry'), A('whirlpool', 'may never let go')),
      G('Time keepers', A('hourglass', 'known to stop'), A('candle', 'known to burn out')),
      G('Thresholds', A('turnstile', 'one click per step through')),
    ], [
      C('a Turing machine', 'ribbon', 'chalk'),
      C('the halting question', 'spinning top', 'brass'),
      C('the decider fed to itself', 'knot', 'thread'),
      C('the Church–Turing thesis', 'loom', 'thread'),
      C('computability', 'abacus', 'root'),
    ]),

  loops: P('loops', 'Climbing a hierarchy brings you back where you began.',
    'a path that rises and returns', [
      G('Architecture', A('staircase', 'every step up, and yet the top is the foot'), A('ladder', 'rungs to a level that is the first'), A('bridge', 'crosses from one level to another')),
      G('Water', A('waterfall', 'a stream that seems to feed its own spring'), A('whirlpool', 'turning in on itself')),
      G('Textiles', A('braid', 'levels woven so none is on top'), A('ribbon', 'given a twist, its two sides are one')),
      G('Fire', A('flame', 'keeps its shape while every particle in it changes'), A('candle', 'a self kept alight')),
      G('Optics and sound', A('mirror tunnel', 'a camera filming its own screen'), A('echo', 'a voice coming back changed')),
      G('Organic', A('vine', 'climbs its own stem')),
    ], [
      C('a strange loop', 'staircase', 'stone'),
      C('a tangled hierarchy', 'braid', 'thread'),
      C('level-crossing', 'waterfall', 'water'),
      C('the self', 'flame', 'fire'),
      C('a self-image', 'mirror tunnel', 'glass'),
    ]),
});

export const paletteOf = (id) => PALETTES[id] ?? null;
