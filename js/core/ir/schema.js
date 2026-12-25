// mu-lesson/1, declared once. The validator walks these descriptors and the prompt pack is
// rendered from them (catalogue), so the model is never told a shape the validator does not
// enforce, and the validator never enforces a shape the model was not told.
//
// A descriptor is plain data: { t, req?, doc?, ...limits }.
//   t: 'string' | 'id' | 'ref' | 'number' | 'integer' | 'boolean' | 'enum' | 'const' | 'array'
//      | 'object' | 'map' | 'expr' | 'tuple' | 'any' | 'oneOf'

export const LESSON_FORMAT = 'mu-lesson/1';
export const COURSE_FORMAT = 'mu-course/1';

/** Hard limits. The validator reports any excess with code "limit". */
export const LIMITS = Object.freeze({
  sayWords: 60,
  whyWords: 30,
  quoteWords: 40,
  quoteMinChars: 12,
  options: Object.freeze([2, 5]),
  steps: Object.freeze([3, 24]),
  instruments: 6,
  nodes: 40,
  edges: 80,
  labelChars: 60,
  statechart: Object.freeze({ states: 12, transitions: 30, vars: 3, configurations: 2000 }),
  glyphShapes: 24,
  mutationScore: 0.5,
});

/** Phases per grammar; `starred` ones must each appear in at least one step. */
export const GRAMMARS = Object.freeze({
  inquiry: { phases: ['curiosity', 'orientation', 'prediction', 'inspection', 'explanation', 'intervention', 'consequence', 'reflection', 'transfer'], starred: ['prediction', 'explanation', 'transfer'] },
  debate: { phases: ['question', 'positions', 'crux', 'steelman', 'evidence', 'countermodel', 'revision', 'synthesis', 'next'], starred: ['positions', 'crux', 'steelman'] },
  construction: { phases: ['goal', 'parts', 'assembly', 'test', 'diagnosis', 'repair', 'mechanism', 'transfer'], starred: ['parts', 'assembly', 'diagnosis'] },
  proof: { phases: ['definitions', 'assumptions', 'lemmas', 'derivation', 'counterexample', 'check', 'scope'], starred: ['definitions', 'assumptions', 'derivation', 'counterexample', 'scope'] },
  narrative: { phases: ['setting', 'sequence', 'turning-point', 'sources', 'reconstruction', 'transfer'], starred: ['sequence', 'sources'] },
});

const req = (d) => ({ ...d, req: true });
const str = (doc = '', o = {}) => ({ t: 'string', doc, ...o });
const id = (doc = '') => ({ t: 'id', doc });
const ref = (to, doc = '') => ({ t: 'ref', to, doc });
const num = (doc = '') => ({ t: 'number', doc });
const int = (doc = '', o = {}) => ({ t: 'integer', doc, ...o });
const bool = (doc = '') => ({ t: 'boolean', doc });
const one = (values, doc = '') => ({ t: 'enum', values, doc });
const list = (item, doc = '', o = {}) => ({ t: 'array', item, doc, ...o });
const obj = (fields, doc = '', name = '') => ({ t: 'object', fields, doc, name });
const map = (value, doc = '') => ({ t: 'map', value, doc });
const expr = (doc = '') => ({ t: 'expr', doc });
const tuple = (n, doc = '', of = 'number') => ({ t: 'tuple', n, doc, of });
const anyOf = (options, doc = '') => ({ t: 'oneOf', options, doc });

const ASK = obj({
  kind: req(one(['predict', 'check', 'explain', 'transfer'])),
  prompt: req(str()),
  options: req(list(obj({ text: req(str()), why: req(str('why this option is right or wrong')), value: num('the first number this option writes; required on every option that writes one, absent on the others') }), '', { min: LIMITS.options[0], max: LIMITS.options[1] })),
  answer: req(int('index of the right option', { min: 0 })),
  confidence: bool('true on every predict'),
  computed: obj({ expr: req(expr('number, over the names of the instrument the question is asked on')), set: map({ t: 'any' }, 'variable values to compute it at'), path: list(ref('edge'), 'statechart: transitions played first') }, 'how the instrument works out the right number; the right option\'s value must equal it'),
  stated: ref('claim', 'instead of computed, when the number is in the text and not in the model: a document claim whose quote contains it'),
}, 'a question with options; predict gates the next reveal', 'Ask');

const VIEW = obj({
  focus: list(ref('element'), 'ids to emphasise'),
  reveal: anyOf([{ t: 'const', value: 'all' }, list(ref('element'))], 'ids visible so far, or "all"'),
  set: map({ t: 'any' }, 'variable values for this step'),
  play: anyOf([{ t: 'const', value: 'run' }, obj({ path: req(list(ref('edge'), '', { min: 1 })) })], 'animate a path of edges, or "run"'),
  frame: one(['overview', 'component', 'mechanism', 'subject']),
  pop: one([0, 1], '1 = pop-out; only where the instrument declares depth'),
  mark: list(obj({ id: req(ref('element')), as: req(str('short tag')) })),
}, 'what the instrument shows in a step; ids must exist in it', 'View');

const EPISTEMIC = obj({
  represents: req(str('what in the world this stands for')),
  question: req(str('the question it answers')),
  assumptions: req(list(str(), '', { min: 1 })),
  simplifications: req(list(str(), '', { min: 1 })),
  behaviour: req(one(['deterministic', 'stochastic', 'illustrative'])),
  establishes: req(list(str(), 'what it can show', { min: 1 })),
  cannot: req(list(str(), 'what it cannot show', { min: 1 })),
  check: req(ASK),
}, 'the honesty card; every field required and non-empty', 'Epistemic');

const VAR = obj({
  type: req(one(['int', 'enum', 'real'])),
  min: num(), max: num(), values: list({ t: 'any' }, 'enum values'),
  init: req({ t: 'any', doc: 'starting value, inside the range' }),
  unit: str(), source: one(['document', 'outside', 'illustrative']), claim: ref('claim'), label: str('its name in reader words'),
}, 'int and real need min,max; enum needs values', 'Var');

const GLYPH = obj({
  shapes: req(list(obj({
    t: req(one(['circle', 'ellipse', 'rect', 'blob', 'path', 'line', 'ring', 'dots'])),
    at: tuple(2), size: tuple(2), rot: num(),
    tone: one(['ink', 'paper', 'a', 'b', 'c', 'd', 'e', 'accent']), fill: one(['wash', 'hatch', 'solid', 'none']),
    z: num(), h: num('extrusion height'), pts: list(tuple(2)),
  }), '', { min: 1, max: LIMITS.glyphShapes })),
}, 'a drawing in a 100×100 box, used flat and extruded', 'Glyph');

const CLAIM = obj({
  id: req(id()),
  text: req(str()),
  basis: req(one(['document', 'outside', 'author'])),
  anchor: obj({ block: req(int('block index i', { min: 0 })), loc: { t: 'any' }, quote: req(str('copied exactly from that block', { words: LIMITS.quoteWords })) }, 'required when basis is document'),
  ext: list(ref('ext'), 'required when basis is outside'),
}, 'one checkable statement and where it comes from', 'Claim');

const STEP = obj({
  id: req(id()),
  phase: req(str('a phase of the lesson grammar')),
  title: req(str('', { chars: LIMITS.labelChars })),
  say: req(str('', { words: LIMITS.sayWords })),
  show: req(obj({ ref: req(ref('instrument')), view: req(VIEW) })),
  ask: ASK,
  reveal: one(['rule', 'surprise', 'boundary', 'explain', 'transfer']),
  contrast: obj({
    misconception: req(obj({ say: req(str('', { words: LIMITS.sayWords })), view: req(VIEW) })),
    corrected: req(obj({ say: req(str('', { words: LIMITS.sayWords })), view: req(VIEW) })),
  }),
  claims: req(list(ref('claim'), 'claims this step states')),
  fold: list(str(), 'extra text, folded by default'),
}, '', 'Step');

const nodeFields = (extra = {}) => ({
  id: req(id()), label: req(str('', { chars: LIMITS.labelChars })), kind: str(), group: ref('group'), note: str(), glyph: GLYPH,
  claims: list(ref('claim')), from: list(ref('unit'), 'capstone only: units this comes from'), ...extra,
});
const edgeFields = (extra = {}) => ({
  id: req(id()), from: req(ref('node')), to: req(ref('node')), label: str('', { chars: LIMITS.labelChars }), kind: str(), note: str(),
  units: list(ref('unit'), 'capstone only: units this comes from'), ...extra,
});
const GROUPS = list(obj({ id: req(id()), title: req(str()), tone: one(['a', 'b', 'c', 'd', 'e']) }));
const DEPTH = obj({ meaning: req(str('what the third dimension means')), by: req(str('group | level | side | var:<name>')) }, 'by: group | level | side | var:<name>. Declare only if depth carries meaning; it enables pop');
const graph = (nodes, edges, extra = {}, limits = {}) => ({
  nodes: req(list(obj(nodes), '', { min: 1, max: limits.nodes ?? LIMITS.nodes })),
  edges: req(list(obj(edges), '', { max: limits.edges ?? LIMITS.edges })),
  groups: GROUPS, vars: map(VAR), depth: DEPTH, ...extra,
});

const PROP = obj({
  kind: req(one(['invariant', 'never', 'reach', 'always-can-reach', 'response'])),
  expr: expr('for invariant, never, reach, always-can-reach'), state: ref('node', 'instead of expr'),
  from: str('response: state id or expr'), to: str('response: state id or expr'), within: int('response: step limit', { min: 1, max: 64 }),
  expect: req(one(['holds', 'violated'])), text: str('the claim in reader words'), id: id(),
}, '', 'Prop');

const PART = obj({
  id: req(id()), name: req(str()), role: req(one(['foundational', 'relational', 'material', 'effectual'])), glyph: GLYPH,
  slot: req(obj({ at: req(tuple(3)) })), needs: list(ref('part')),
  orient: obj({ options: req(list(str(), '', { min: 2 })), correct: req(str()) }),
  what: req(str()), why: req(str()), exercise: req(ASK), check: req(ASK), params: map(VAR), claims: list(ref('claim'), 'claims behind what and why'),
}, '', 'Part');

/** Fields every instrument has. */
export const INSTRUMENT_BASE = Object.freeze({ id: req(id()), kind: req(str()), title: req(str('', { chars: LIMITS.labelChars })), epistemic: req(EPISTEMIC) });

/** Per-kind model fields, with the one-line purpose and what the engine computes. */
export const INSTRUMENTS = Object.freeze({
  statechart: {
    doc: 'states and guarded transitions; use for anything with modes, protocols, life cycles',
    computed: 'exhaustive search: unreachable states, dead transitions, deadlocks, nondeterminism, range escapes, each prop with a shortest counterexample',
    notes: ['exactly one node of kind initial; edge.label is the event; effects read old values', 'guards and props may read variables and `state` (the current state id, a string)', 'keep ranges small: the whole space is searched', 'prop fields by kind: invariant { expr }; never, reach, always-can-reach { state } or { expr }; response { from, to, within? }, each a state id or expr. No other pairing', 'a prop must be able to fail: one that is true for every state and every value in range is rejected; prop.text is shown as your reading beside the checked expression'],
    fields: graph(
      nodeFields({ kind: req(one(['initial', 'state', 'terminal'])) }),
      edgeFields({ label: req(str('the event', { chars: LIMITS.labelChars })), guard: expr('boolean'), effect: map(expr(), 'variable: new value') }),
      { props: list(PROP, 'claims to check; expect says which way each should come out') },
      { nodes: LIMITS.statechart.states, edges: LIMITS.statechart.transitions },
    ),
  },
  process: {
    doc: 'stages and flows; use for pipelines and cycles',
    computed: 'every stage on a path from a source; loops named',
    notes: ['layout ring needs one loop through every stage'],
    fields: graph(nodeFields(), edgeFields(), { layout: one(['ring', 'layered', 'stack']) }),
  },
  causal: {
    doc: 'variables that drive each other; use for mechanisms and feedback',
    computed: 'loops with polarity, do(x=v) propagation, declared signs checked against fn',
    notes: ['a node either has fn (over its parents and non-node vars) or is a root with vars[nodeId]', 'an edge into a node without fn needs sign'],
    fields: graph(nodeFields({ fn: expr('number, over parent node ids') }), edgeFields({ sign: one(['+', '-']) })),
  },
  argument: {
    doc: 'positions, reasons and objections; use for disputes',
    computed: 'grounded labelling (in, out, undecided) and which single node flips the outcome',
    notes: ['at least one position; every node must connect to one'],
    fields: graph(
      nodeFields({ kind: req(one(['question', 'position', 'claim', 'evidence', 'objection'])), expect: one(['in', 'out', 'undecided']) }),
      edgeFields({ kind: req(one(['supports', 'attacks'])) }),
    ),
  },
  analogy: {
    doc: 'a source domain mapped onto a target domain; use to transfer structure and show where it stops',
    computed: 'relations preserved under the map (parallels) and those that are not (breaks); authored breaks must equal the computed set',
    notes: ['edges stay within one side; edge.kind is the relation name; relMap renames relations between sides', 'model at least one relation that does not carry over: an analogy with no break is rejected'],
    fields: graph(
      nodeFields({ side: req(one(['A', 'B'])) }), edgeFields({ kind: req(str('relation name')) }),
      { map: req(list(tuple(2, '', 'id'), 'pairs [A node id, B node id], one to one', { min: 1 })), relMap: map(str()), breaks: req(list(obj({ rel: req(ref('edge')), why: req(str()) }))) },
    ),
  },
  proof: {
    doc: 'lines of a derivation and what each relies on',
    computed: 'no circular reasoning, every derived line justified, unused assumptions, bounded claims tried on every small case',
    notes: ['a uses edge runs from a line to what it relies on; at least one theorem'],
    fields: graph(
      nodeFields({ kind: req(one(['definition', 'assumption', 'lemma', 'step', 'theorem'])), expr: expr('arithmetic the line states'), value: num('its result; checked against expr') }), edgeFields({ kind: req(one(['uses'])) }),
      { bounded: obj({ forall: req(map(tuple(2), 'variable: [lo, hi] whole numbers')), expr: req(expr('boolean')), expect: one(['holds', 'violated']) }, 'a small-case check, at most 200,000 cases') },
    ),
  },
  timeline: {
    doc: 'dated events and what led to what',
    computed: 'no led-to edge runs backwards in time',
    notes: ['when: a year, YYYY-MM, YYYY-MM-DD or "44 BC"'],
    fields: graph(nodeFields({ when: req({ t: 'any', doc: 'year or date' }) }), edgeFields({ kind: req(one(['led-to'])) })),
  },
  plot: {
    doc: 'functions of one variable with parameters; use for quantitative laws',
    computed: 'expressions parse; values finite over the x range at every parameter extreme',
    notes: [],
    fields: {
      x: req(obj({ var: req(str()), min: req(num()), max: req(num()), unit: str() })),
      fns: req(list(obj({ id: req(id()), label: req(str()), expr: req(expr('number')) }), '', { min: 1, max: 5 })),
      vars: map(VAR, 'parameters the learner can move'),
      marks: list(obj({ id: req(id()), x: req(num()), fn: ref('fn'), label: str(), value: num('the y its label states; must agree with the curve') })),
      depth: DEPTH,
    },
  },
  bench: {
    doc: 'parts assembled in order, then broken on purpose; use for built things',
    computed: 'the op order is buildable; every break can be provoked and none is active on a correct build',
    notes: ['expressions may read vars, <part>.<param>, <part>.orient, <part>.placed and power', 'ops list the real assembly order: each part placed once, after its needs; power last'],
    fields: {
      parts: req(list(PART, '', { min: 1, max: 16 })),
      ops: req(list(obj({ id: req(id()), verb: req(one(['place', 'join', 'connect', 'orient', 'power', 'probe'])), part: ref('part'), say: req(str('', { words: LIMITS.whyWords })) }), '', { min: 1, max: 40 })),
      vars: map(VAR),
      readings: list(obj({ id: req(id()), label: req(str()), expr: req(expr('number')), unit: str() }), '', { max: 4 }),
      breaks: req(list(obj({
        id: req(id()), when: req(expr('boolean')), at: req(ref('part')),
        effect: req(one(['pop', 'smoke', 'burn', 'crack', 'leak', 'stall', 'collapse'])),
        why: req(str('the physical cause', { words: LIMITS.whyWords })), fix: req(str()), claims: list(ref('claim'), 'claims behind why'),
      }), '', { min: 1, max: 8 })),
    },
  },
});

/** Instrument kinds, in catalogue order. */
export const KINDS = Object.freeze(Object.keys(INSTRUMENTS));

/** The lesson itself. `instruments` items are validated by kind (instrumentSchema). */
export const LESSON = obj({
  format: req({ t: 'const', value: LESSON_FORMAT }),
  id: req(id()), unit: req(str('unit id from the outline')), title: req(str('', { chars: 90 })),
  grammar: req(one(Object.keys(GRAMMARS))),
  question: req(str('the question the lesson answers')),
  hook: req(obj({ kind: req(one(['puzzle', 'paradox', 'stakes', 'gap'])), text: req(str()), resolvedIn: req(ref('step')) })),
  instruments: req(list({ t: 'any', label: 'Instrument' }, 'see instruments', { min: 1, max: LIMITS.instruments })),
  steps: req(list(STEP, '', { min: LIMITS.steps[0], max: LIMITS.steps[1] })),
  claims: req(list(CLAIM, 'every step cites at least one', { min: 1 })),
  intents: list(obj({ kind: req(str()), query: req(str()) }), 'what to look up outside the document'),
  scene: { t: 'any', label: 'Scene', doc: 'the modelled scene of the lesson (mu-scene/1)' },
}, '', 'Lesson');

export const SHAPES = Object.freeze({ ASK, VIEW, EPISTEMIC, VAR, GLYPH, CLAIM, STEP, PROP, PART });

/**
 * Full object descriptor for one instrument kind.
 * @param {string} kind
 * @returns {{ t: 'object', fields: Record<string, object> } | null} null for an unknown kind
 */
export function instrumentSchema(kind) {
  if (!Object.hasOwn(INSTRUMENTS, kind)) return null;
  return obj({ ...INSTRUMENT_BASE, kind: req({ t: 'const', value: kind }), ...INSTRUMENTS[kind].fields }, INSTRUMENTS[kind].doc, kind);
}

// ---------------------------------------------------------------- catalogue text

const NAMED = new Set(['Ask', 'View', 'Epistemic', 'Var', 'Glyph', 'Claim', 'Step', 'Prop', 'Part']);

/** Render a descriptor as a compact type expression. Named shapes are referred to by name. */
function typeText(d, expand = false) {
  if (!expand && d.t === 'object' && NAMED.has(d.name)) return d.name;
  switch (d.t) {
    case 'string': return d.words ? `text≤${d.words}w` : 'text';
    case 'id': return 'id';
    case 'ref': return `${d.to}Id`;
    case 'number': return 'num';
    case 'integer': return 'int';
    case 'boolean': return 'bool';
    case 'expr': return 'expr';
    case 'any': return d.label ?? 'value';
    case 'const': return JSON.stringify(d.value);
    case 'enum': return d.values.join('|');
    case 'tuple': return `[${Array.from({ length: d.n }, () => (d.of === 'id' ? 'id' : 'num')).join(',')}]`;
    case 'oneOf': return d.options.map((o) => typeText(o)).join(' | ');
    case 'array': return `[${typeText(d.item)}]${d.max && d.max < 40 ? `≤${d.max}` : ''}`;
    case 'map': return `{name: ${typeText(d.value)}}`;
    case 'object': return `{ ${Object.entries(d.fields).map(([k, f]) => fieldText(k, f)).join(', ')} }`;
    default: return 'value';
  }
}

const plain = (f) => f.t === 'string' && !f.words;
const fieldText = (name, f) => `${name}${f.req ? '' : '?'}${plain(f) || f.t === 'id' ? '' : `: ${typeText(f)}`}`;

function fieldLines(fields, skip = []) {
  return Object.entries(fields).filter(([k]) => !skip.includes(k)).map(([k, f]) => `  ${fieldText(k, f)}${f.doc ? `  // ${f.doc}` : ''}`);
}

/** The shared part of the catalogue: lesson, step, view, ask, claim, epistemic card, variables. */
function sharedText() {
  const grammars = Object.entries(GRAMMARS).map(([g, v]) => `  ${g}: ${v.phases.map((p) => (v.starred.includes(p) ? `${p}*` : p)).join(', ')}`);
  return [
    `Lesson (${LESSON_FORMAT}) ${typeText(LESSON, true)}`,
    `Step ${typeText(STEP, true)}`,
    `View ${typeText(VIEW, true)}`,
    `Ask ${typeText(ASK, true)}`,
    `Claim ${typeText(CLAIM, true)}`,
    `Epistemic ${typeText(EPISTEMIC, true)}`,
    `Var ${typeText(VAR, true)}`,
    `Glyph ${typeText(GLYPH, true)}`,
    'Phases by grammar (* = at least one step must have it):',
    ...grammars,
    'Rules:',
    `  name? is optional; everything else is required and non-empty. say ≤ ${LIMITS.sayWords} words. ${LIMITS.steps[0]}-${LIMITS.steps[1]} steps.`,
    '  A step with ask kind predict (confidence true, no reveal of its own) comes before the first step that has reveal, and a later step has reveal.',
    '  hook.resolvedIn names a step. Every id in a view exists in the shown instrument. pop 1 only where depth is declared.',
    `  basis document: anchor.quote is copied character for character from block anchor.block (≥ ${LIMITS.quoteMinChars} characters, whole words, never a heading or title), and the claim text restates the quote in its own terms. basis outside: ext lists record ids. basis author: neither.`,
    '  Every step lists in claims the claim ids that cover what it says: quoted from the document, or marked basis author when it is yours. A lesson of a unit has at least one document claim.',
    '  A Var with source document names in claim the document claim that states its value.',
    '  Numbers in any ask: every option that writes a number anywhere, in digits or words ("50 %", "about six kJ", "half", "none"), has value, the first number written; an option that is not a number writes none ("the sample", not "the 1000").',
    '  When the right option has one, or two options open with one, the ask has computed { expr, set } (expr reads the instrument: a curve, reading, derived node or proof line by id, its variables; on a statechart the variables after path, and steps; set only declared variables, at the values the step or its reveal shows; the result must change with every name read) and the right option states what the engine gets; or, when only the text has the number, stated: the id of a document claim whose quote contains it and no other option\'s number. Neither is a fault.',
    '  No URL or DOI anywhere. No pixel coordinates, colours or code: a bench slot and a Glyph are positions in an abstract 100-unit box, and tones are names.',
    'expr: numbers, \'strings\', names (a, C1.orient), + - * / % ^, == != < <= > >=, && || !, c ? a : b,',
    '  min max abs sqrt exp ln log10 sin cos tan floor ceil round clamp(x,lo,hi), true false pi.',
  ].join('\n');
}

const GRAPH_SHARED = ['groups', 'vars', 'depth'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** What every graph kind has, said once. */
function graphText() {
  const base = graph(nodeFields(), edgeFields());
  return [
    'Every instrument: { id, kind, title, epistemic: Epistemic } plus the fields of its kind.',
    'Graph kinds also share (each kind lists only what it adds or requires):',
    `  nodes: ${typeText(base.nodes)}`,
    `  edges: ${typeText(base.edges)}`,
    ...fieldLines(Object.fromEntries(GRAPH_SHARED.map((k) => [k, base[k]]))),
    '  from (nodes) and units (edges) are for the capstone only: the unit ids each element comes from.',
  ];
}

/** The fields of one list item that differ from the shared graph shape, as "+ { ... }". */
function addedText(listField, baseFields) {
  const added = Object.entries(listField.item.fields).filter(([k, f]) => !Object.hasOwn(baseFields, k) || !same(f, baseFields[k]));
  const cap = listField.max && listField.max < LIMITS.nodes ? `, at most ${listField.max}` : '';
  return added.length === 0 ? `as shared${cap}` : `+ { ${added.map(([k, f]) => fieldText(k, f)).join(', ')} }${cap}`;
}

function kindText(kind) {
  const k = INSTRUMENTS[kind];
  const isGraph = Boolean(k.fields.nodes && k.fields.edges);
  const lines = isGraph
    ? [`  nodes ${addedText(k.fields.nodes, nodeFields())}; edges ${addedText(k.fields.edges, edgeFields())}`, ...fieldLines(k.fields, ['nodes', 'edges', ...GRAPH_SHARED])]
    : fieldLines(k.fields);
  if (kind === 'statechart') lines.push(`  Prop ${typeText(PROP, true)}`);
  if (kind === 'bench') lines.push(`  Part ${typeText(PART, true)}`);
  return [`${kind}: ${k.doc}`, ...lines, `  engine computes: ${k.computed}`, ...k.notes.map((n) => `  note: ${n}`)].join('\n');
}

/**
 * Compact catalogue text for the prompt pack: the shared lesson shapes followed by the listed
 * instrument kinds. Deterministic; unknown kinds are an error.
 * @param {string[]} [kinds] defaults to every kind
 * @param {{ shared?: boolean }} [opts] shared: include the lesson, step and view shapes (default true)
 * @returns {string}
 * @throws {RangeError} for a kind that does not exist
 */
export function catalogue(kinds = KINDS, opts = {}) {
  for (const k of kinds) if (!Object.hasOwn(INSTRUMENTS, k)) throw new RangeError(`catalogue: unknown instrument kind "${k}"; known: ${KINDS.join(', ')}`);
  const parts = opts.shared === false ? [] : [sharedText()];
  if (kinds.length > 0) parts.push(['Instruments:', ...(kinds.some((k) => INSTRUMENTS[k].fields.nodes) ? graphText() : ['Every instrument: { id, kind, title, epistemic: Epistemic } plus the fields of its kind.']), ...kinds.map(kindText)].join('\n'));
  return parts.join('\n\n');
}
