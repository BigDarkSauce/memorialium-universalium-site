// Closed vocabularies of mu-scene/1 (design note 18, B.1 to B.7, D.2). Data only: the validator,
// the prompt catalogue and the prop builders all read this one registry, so they cannot drift.
// A prop builder in js/scene/props must exist for every name in PROPS and must drive exactly the
// channels listed for it; `footprint` here is the nominal size the layout solver uses before a
// builder reports its measured one (pass measured sizes as ctx.footprints).

/** The ways a quantity can be shown on an actor (Quantity.show.as). `tag` is a readout pill and works on every actor. */
export const CHANNELS = Object.freeze(['level', 'count', 'length', 'height', 'glow', 'heat', 'speed', 'angle', 'width', 'dial', 'tag']);
export const ROLES = Object.freeze(['subject', 'agent', 'store', 'path', 'gauge', 'setting']);
export const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);
export const SOURCES = Object.freeze(['document', 'outside', 'illustrative']);

export const FAMILIES = Object.freeze([
  'Vessels and flow', 'Mechanics', 'Heat and energy', 'Electricity', 'Matter', 'Life, small',
  'Organisms and earth', 'Space, light, waves', 'Computing', 'Economy', 'History and society', 'Argument and measure',
]);

// name | variants (the first is the default look) | channels | default role | footprint w d h (scene units; a hand-sized prop is 1)
const TABLE = [
  // Vessels and flow
  ['beaker|plain graduated tall ladle|level heat|store|0.8 0.8 1', 'flask|conical round volumetric|level heat glow|store|0.8 0.8 1.1',
    'tank|open closed glass|level width|store|1.6 1 1.2', 'pipe|straight elbow tee|speed width|path|1.6 0.3 0.3',
    'valve|gate ball tap|angle speed|setting|0.5 0.4 0.6', 'funnel|plain filter hopper|level speed|path|0.7 0.7 0.9',
    'pump|hand rotary piston|speed angle|agent|0.9 0.7 0.9', 'reservoir|lake basin tower|level|store|2.2 1.6 0.8'],
  // Mechanics
  ['lever|beam seesaw crowbar|angle|subject|2.4 0.4 0.6', 'pulley|single double block|angle length|subject|0.8 0.4 1.6',
    'gear|spur pair rack|angle speed|subject|1 0.3 1', 'spring|coil leaf compressed|length|subject|0.4 0.4 1.1',
    'wheel|cart spoked fly|angle speed|subject|1 0.3 1', 'incline|ramp wedge steep|angle|setting|2 0.8 1',
    'pendulum|bob clock long|angle|subject|0.9 0.4 1.6', 'piston|cylinder engine syringe|length heat count|subject|1.6 0.9 0.9'],
  // Heat and energy
  ['flame|candle burner fire|height glow heat|agent|0.5 0.5 0.9', 'heater|coil plate element|glow heat|agent|0.9 0.6 0.4',
    'thermometer|bulb dial probe|level dial|gauge|0.25 0.25 1.2', 'turbine|wind steam water|speed angle|subject|1.2 0.8 1.4',
    'radiator|fins panel sink|heat glow|store|1.1 0.4 0.8', 'sun|disc rays low|glow heat|agent|1 1 1',
    'lamp|desk lantern spot|glow|agent|0.6 0.6 1.1', 'boiler|kettle drum furnace|level heat glow|store|1 0.9 1.1'],
  // Electricity
  ['cell|single battery coin|level glow|agent|0.5 0.5 0.9', 'resistor|axial block variable|heat glow|subject|0.9 0.3 0.35',
    'capacitor|plate can disc|level glow|store|0.5 0.4 0.7', 'switch|knife toggle push|angle|setting|0.7 0.4 0.4',
    'bulb|filament led tube|glow heat|subject|0.5 0.5 0.9', 'wire|run loop bus|speed width glow|path|2.4 1.6 0.12',
    'meter|ammeter voltmeter multimeter|dial|gauge|0.7 0.4 0.7', 'coil|solenoid inductor transformer|glow speed|subject|0.8 0.5 0.6'],
  // Matter
  ['atom|bohr cloud ion|count glow speed|subject|0.6 0.6 0.6', 'molecule|water co2 glucose oxygen generic|count glow|subject|0.7 0.6 0.6',
    'lattice|cubic hex salt|heat count|subject|0.9 0.9 0.9', 'droplet|drop bead splash|count height|subject|0.4 0.4 0.5',
    'gas-box|closed open two-chamber|count heat speed|store|1.4 1 1', 'membrane|bilayer sheet pore|width count|path|1.8 0.4 0.9',
    'test-tube|single rack stoppered|level heat|store|0.3 0.3 1', 'magnet|bar horseshoe ring|glow angle|subject|0.9 0.3 0.4'],
  // Life, small
  ['cell-body|animal plant bacterial|glow count|store|1.6 1.4 0.8', 'nucleus|plain dividing nucleolus|glow|subject|0.6 0.6 0.6',
    'organelle|mitochondrion chloroplast ribosome vacuole thylakoid cristae|glow level count|subject|0.9 0.5 0.5', 'helix|dna rna protein|length angle|subject|0.5 0.5 1.5',
    'enzyme|lock open bound|angle glow|agent|0.7 0.6 0.6', 'neuron|motor sensory pyramidal|glow speed|path|2 0.8 0.7',
    'leaf|broad needle compound|glow level|subject|1.3 0.9 0.5', 'heart|whole section simple|speed level|subject|0.9 0.8 1'],
  // Organisms and earth
  ['person|standing seated worker|height count|agent|0.5 0.4 1.6', 'crowd|loose dense queue|count|store|1.8 1.4 1.5',
    'animal|bird fish mammal|count speed|subject|0.9 0.5 0.7', 'plant|seedling shrub tree|height glow|subject|0.8 0.8 1.4',
    'bacterium|rod coccus flagellate|count speed|subject|0.7 0.3 0.3', 'mountain|peak range volcano fault|height|setting|2.4 1.8 1.8',
    'river|meander delta falls|speed width level|path|2.6 1 0.2', 'cloud|cumulus rain storm|count width|store|1.4 0.9 0.7'],
  // Space, light, waves
  ['planet|rocky gas ringed|angle glow|subject|0.9 0.9 0.9', 'star|yellow red dwarf|glow heat|agent|1 1 1',
    'orbit|circle ellipse transfer|angle speed|path|2.4 2.4 0.1', 'lens|convex concave glass|angle width|subject|0.3 0.8 1',
    'mirror|plane concave convex|angle|subject|0.2 0.8 1', 'prism|triangle block grating|angle glow|subject|0.7 0.6 0.7',
    'wave-string|string ripple pulse|height speed length|subject|2.4 0.4 0.8', 'target|rings screen detector|count glow|gauge|0.2 1 1.1'],
  // Computing
  ['server|rack tower blade|glow heat count|agent|0.7 0.8 1.4', 'chip|cpu memory board|glow heat|subject|0.8 0.8 0.15',
    'memory-array|cells stack heap|count glow|store|1.4 0.5 0.9', 'packet|envelope block token|count speed|subject|0.4 0.3 0.25',
    'queue-lane|line belt buffer|count length|path|2.4 0.6 0.3', 'tape|reel strip turing|length angle|subject|2 0.4 0.5',
    'tree|binary wide trie|count glow|subject|1.6 0.4 1.3', 'database|drum table shard|level count|store|0.8 0.8 1'],
  // Economy
  ['coin-stack|gold silver mixed weights slips|height count|store|0.4 0.4 0.7', 'market-stall|awning cart booth|count|agent|1.3 0.9 1.2',
    'factory|mill plant workshop|speed count heat|agent|1.8 1.2 1.4', 'crate|box pallet barrel|count height|subject|0.7 0.7 0.7',
    'ship|sail steam container|speed count|subject|2 0.7 1.4', 'house|cottage block hut|count glow|store|1.1 1 1.1',
    'vault|door chest bank|level count|store|1 0.8 1', 'ledger-book|open closed scroll|count length|gauge|0.9 0.7 0.2'],
  // History and society
  ['map-tile|land coast border|width glow|setting|2 1.6 0.1', 'city|walled port modern|count height|store|1.8 1.6 1',
    'fort|castle tower camp|height count|subject|1.4 1.4 1.3', 'crown|royal laurel mitre|glow|subject|0.6 0.6 0.5',
    'document|letter law treaty paper|count length|subject|0.7 0.9 0.1', 'banner|flag standard pennant|height angle|subject|0.6 0.2 1.5',
    'road|track paved bridge|speed width|path|2.6 0.6 0.1', 'monument|obelisk statue arch|height|subject|0.7 0.7 1.7'],
  // Argument and measure
  ['balance|scales beam steelyard|angle dial|gauge|1.6 0.5 1.2', 'pillar|column cracked post|height count|store|0.5 0.5 1.6',
    'wedge|splitter block doorstop|angle width|subject|0.9 0.4 0.5', 'bridge|arch beam rope|width length|path|2.4 0.6 0.8',
    'gate|door barrier portcullis|angle|setting|1.2 0.3 1.3', 'die|six pair d20|count angle|subject|0.4 0.4 0.4',
    'urn|jar ballot amphora|count level|store|0.6 0.6 0.9', 'axis-frame|xy bar number-line|height length count|gauge|1.6 0.3 1.2'],
];

/**
 * @typedef {object} PropSpec
 * @property {string} name
 * @property {string} family one of FAMILIES
 * @property {string[]} variants known words for Actor.p.variant; the first is the default. An unknown word falls back to it (a warning, never a fault).
 * @property {string[]} channels the visual channels the builder drives, besides `tag`
 * @property {string} role default Actor.role
 * @property {{ w: number, d: number, h: number }} footprint nominal width (x), depth (z) and height (y)
 */

/** @type {Readonly<Record<string, PropSpec>>} */
export const PROPS = Object.freeze(Object.fromEntries(TABLE.flatMap((rows, f) => rows.map((row) => {
  const [name, variants, channels, role, size] = row.split('|');
  const [w, d, h] = size.split(' ').map(Number);
  return [name, Object.freeze({ name, family: FAMILIES[f], variants: Object.freeze(variants.split(' ')), channels: Object.freeze(channels.split(' ')), role, footprint: Object.freeze({ w, d, h }) })];
}))));
export const PROP_NAMES = Object.freeze(Object.keys(PROPS));

/** The fallback prop: a layered relief of the actor's own glyph on a plinth (B.4). */
export const RELIEF = Object.freeze({ name: 'relief', family: 'Relief', variants: Object.freeze(['plinth']), channels: Object.freeze(['glow', 'height']), role: 'subject', footprint: Object.freeze({ w: 0.9, d: 0.7, h: 1.3 }) });
export const RELIEF_MIN_SHAPES = 5;
/** A scene is refused when more than this share of its actors are reliefs. */
export const RELIEF_MAX_SHARE = 1 / 3;

/** Spec of a prop name, the relief included; null when unknown. @returns {PropSpec | null} */
export const propOf = (name) => (name === 'relief' ? RELIEF : Object.hasOwn(PROPS, name) ? PROPS[name] : null);

/** All sixteen kernel names of B.6; every one is built in js/core/sim. */
export const KERNELS = Object.freeze(['flow', 'circuit', 'diffusion', 'stocks', 'particles', 'assembly', 'waves', 'machine', 'agents', 'reaction', 'statics', 'queue', 'motion', 'weigh', 'chronicle', 'market']);

export const ENVS = Object.freeze(['desk', 'lab', 'field', 'water', 'sky', 'cosmos', 'micro', 'board', 'chart', 'forum']);

/** The fifteen shots of D.2. */
export const SHOTS = Object.freeze(['plate', 'establish', 'wide', 'medium', 'close', 'push', 'two', 'top', 'side', 'cutaway', 'follow', 'track', 'orbit', 'pov', 'handover']);
/** Shots whose camera moves for the whole hold. */
export const MOVING_SHOTS = Object.freeze(['push', 'follow', 'track', 'orbit', 'pov']);
/** How many subjects (`on`) a shot takes: [min, max]. Shots not listed frame the whole scene and take 0..9. */
export const SHOT_SUBJECTS = Object.freeze({ medium: [1, 3], close: [1, 1], push: [1, 3], two: [2, 2], top: [1, 3], side: [1, 1], cutaway: [1, 1], follow: [1, 1], track: [2, 9], orbit: [1, 3], pov: [1, 1] });

export const VERBS = Object.freeze(['add', 'remove', 'move', 'attach', 'become', 'from', 'set', 'run', 'emit', 'point', 'open', 'compare']);
export const EFFECTS = Object.freeze(['flow', 'puffs', 'sparks', 'stream', 'glow', 'ripple', 'trail', 'dashes']);
export const ORDERS = Object.freeze(['left-right', 'bottom-up', 'near-far', 'by-row']);
export const PLACE_WORDS = Object.freeze(['centre', 'left', 'right', 'back', 'front']);
export const PLACE_PREFIXES = Object.freeze(['on', 'in', 'ring', 'row', 'grid']);

/** Every event name a kernel may fire; `run.until` must be one that the scene's own kernel lists. */
export const EVENTS = Object.freeze([
  'full', 'empty', 'steady', 'open', 'short', 'lit', 'equal', 'peak', 'half', 'extinct', 'mixed', 'hit', 'stroke', 'extended', 'returned',
  'placed', 'blocked', 'complete', 'node', 'antinode', 'fire', 'end', 'majority', 'stable', 'step', 'limiting', 'done',
  'balanced', 'tips', 'arrive', 'serve', 'overflow', 'turning', 'impact', 'period', 'apex', 'flip', 'stands', 'falls',
  'clears', 'shortage', 'glut',
]);

/** The sixteen material presets of B.3 and the nine measure solids, for the prompt catalogue. */
export const MATERIALS = Object.freeze(['paper', 'card', 'wood', 'brass', 'steel', 'iron', 'glass', 'water', 'stone', 'clay', 'leaf', 'skin', 'cloth', 'wax', 'ember', 'ink']);
export const MEASURES = Object.freeze(['units', 'bar', 'area', 'level', 'dial', 'token', 'place', 'term', 'thing']);

/** Size limits of B.1. */
export const LIMITS = Object.freeze({ actors: [3, 9], quantities: [0, 8], steps: [3, 7], acts: [1, 4], calloutWords: 6, size: [0.5, 2], count: [1, 400], rate: [0.1, 8] });
