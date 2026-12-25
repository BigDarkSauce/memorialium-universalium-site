// Which picture a name calls for. A node's own name and meaning come first (js/plate/picture.js
// reads this list before it looks at the scene or at the node's role): a word is sent to the
// sketch of a modelled prop of the scene library where one exists, and to a drawing of the plate's
// own (symbols.js, symbols-things.js) where none does.
//
// An entry is [pattern, picture] or [pattern, picture, context]. The pattern is tried on the
// node's name in lower case; with a context, the entry holds only on a plate whose title matches
// it ("Off" is a dark bulb on a plate about a lamp, an open switch elsewhere). The first entry
// that holds decides, so the particular stands before the general. A picture may carry
//   pose: { channel: share }   the state the object is drawn in (a barrier down or raised)
//   mark: symbol name          a small accent laid over the object (the rays of a lit bulb)
// so that two states of one thing are one drawing changed, not two drawings.
// Pure data; no DOM, no three.js.

export const prop = (name, variant, pose, mark) => Object.freeze({ as: 'prop', prop: name, ...(variant ? { variant } : {}), ...(pose ? { pose: Object.freeze(pose) } : {}), ...(mark ? { mark } : {}) });
export const sym = (name) => Object.freeze({ as: 'symbol', symbol: name });

/** Name to picture; the first entry that holds decides. */
export const LEXICON = Object.freeze([
  // one object in two or three states: the state word decides the pose, the plate's title names the object
  [/\bunlocked\b|^open$/, prop('gate', 'barrier', { angle: 1 }), /turnstile|\bgate|barrier|\bdoor/],
  [/\blocked\b|^closed$|^shut$/, prop('gate', 'barrier', { angle: 0 }), /turnstile|\bgate|barrier|\bdoor/],
  [/\bdim/, prop('bulb', 'filament', { glow: 0 }, 'rays-dim'), /lamp|\blight|bulb/],
  [/^on$|switched on|\blit\b/, prop('bulb', 'filament', { glow: 1 }, 'rays'), /lamp|\blight|bulb/],
  [/^off$|switched off|\bdark\b/, prop('bulb', 'filament', { glow: 0 }), /lamp|\blight|bulb/],
  [/\bunlocked\b/, sym('padlock-open')], [/\blocked\b/, sym('padlock')],
  [/^on$|switched on/, prop('switch', 'knife', { angle: 1 })], [/^off$|switched off/, prop('switch', 'knife', { angle: 0 })],
  // the body
  [/mouth|chew|saliva|teeth/, sym('mouth')], [/stomach|gastric/, sym('stomach')], [/large intestine|colon|bowel/, sym('colon')],
  [/intestin|\bgut\b/, sym('intestine')], [/\bblood\b|artery|\bveins?\b|circulation/, sym('blood')],
  [/handwash|\bwash|soap|hygiene/, prop('valve', 'tap')], [/surgery|surgeon|antisept/, sym('scalpel')],
  [/bacill|bacteri|\bgerms?\b|microb/, prop('bacterium', 'rod')],
  [/checkpoint|turnstile|barrier/, prop('gate', 'barrier')], [/cytokinesis|fission/, sym('split')], [/mitosis/, prop('nucleus', 'dividing')],
  [/\brepair|\bmend/, sym('wrench')], [/apoptosis|cell death/, sym('fragments')],
  [/\bbirds?\b/, sym('bird')], [/\bmoths?\b|butterfl/, sym('moth')], [/\bsoot|\bsmoke|smog/, prop('cloud', 'storm')], [/photograph|camera/, sym('camera')],
  // water on its way
  [/water ?wheel|mill wheel/, prop('turbine', 'water')], [/water flow|flow of water/, prop('pipe', 'straight')], [/pipe end|open pipe/, prop('pipe', 'elbow')], [/narrow pipe|constrict|bottleneck/, prop('valve', 'gate')],
  [/cut wire|broken wire|open circuit/, prop('switch', 'knife', { angle: 1 })],
  [/\bsea\b|\blakes?\b|ocean/, prop('tank', 'open')], [/vapou?r|\bsteam\b|evaporat/, sym('vapour')], [/\bclouds?\b|condens/, prop('cloud', 'cumulus')],
  [/\brain|\bsnow|precipitat/, prop('cloud', 'rain')], [/\brivers?\b|run-?off|groundwater/, prop('mountain', 'range')],
  [/\bwet|\bdamp\b|moist/, prop('droplet', 'splash')], [/\bslips?\b|\bskids?\b/, sym('slip')], [/window/, sym('window')], [/swan-?neck|\bflasks?\b/, prop('flask', 'round')],
  // the arithmetic of a proof line
  [/even means|means 2 ?[a-z]\b/, sym('pairs-twice')], [/\bmeans \d|\bdefinition/, sym('book')], [/\+.*\bis even|sum.*\bis even/, sym('pairs-sum')], [/\bis even\b|\beven number/, sym('pairs')], [/\bis odd\b|\bodd number/, sym('odd')],
  [/= ?2 ?\(/, sym('twice-sum')], [/= ?2 ?[a-z]\b/, sym('twice')],
  [/^drugs?\b|\bpills?\b|medicine|treatment/, sym('pill')],
  // living chemistry
  [/sunlight|\bsun\b|\blight\b|photon/, prop('sun')],
  [/atp synthase|synthase/, prop('turbine')],
  [/chain|membrane|carriers/, prop('membrane')],
  [/nadp|nadh|fadh|carrier|reduction/, sym('carrier')],
  [/\batp\b|energy currency/, prop('coin-stack')],
  [/proton|electron|\bions?\b|\bfree\b|lifted|excited/, prop('atom')],
  [/photosystem|thylakoid|chloroplast|special pair/, prop('organelle', 'chloroplast')],
  [/mitochond|matrix/, prop('organelle', 'mitochondrion')],
  [/ribosome/, prop('organelle', 'ribosome')],
  [/chlorophyll|antenna|\bleaf\b|leaves/, prop('leaf')],
  [/glycolysis|split/, sym('split')],
  [/carbon dioxide|\bco2\b|fixation/, prop('molecule', 'co2')],
  [/oxygen|\bo2\b/, prop('molecule', 'oxygen')],
  [/glucose|sugar/, prop('molecule', 'glucose')],
  [/water|\bh2o\b/, prop('molecule', 'water')],
  [/citric|calvin|cycle|regenerat|\bturns\b|stir/, sym('cycle')],
  [/\bdna\b|\bgene|helix/, prop('helix')],
  [/living cell|cell body|\bcells\b/, prop('cell-body')],
  [/plant|crop|tree/, prop('plant')],
  // heat and engines
  [/expan/, prop('piston', 'cylinder', { length: 1 })],
  [/compress/, prop('piston', 'cylinder', { length: 0 })],
  [/piston|cylinder|working fluid|\bgas\b/, prop('piston', 'cylinder')],
  [/\bhot\b.*temperature|temperature.*\bhot\b/, prop('thermometer', null, { level: 0.92 })],
  [/\bcold\b.*temperature|temperature.*\bcold\b/, prop('thermometer', null, { level: 0.12 })],
  [/temperature|thermometer/, prop('thermometer')],
  [/entropy|disorder/, prop('gas-box')],
  [/\blamp\b/, prop('lamp')],
  [/ambient|radiat|\bsink\b/, prop('radiator')],
  [/heater|stove|boiler/, prop('heater')],
  [/\bhot\b|\bheat\b|fire|flame|fuel|burn/, prop('flame')],
  [/\bcold\b|\bcool/, prop('radiator')],
  [/turbine|engine/, prop('turbine')],
  [/\bwork\b|shaft|\bgear/, prop('gear')],
  [/spring/, prop('spring')], [/lever/, prop('lever')], [/pulley/, prop('pulley')], [/pendulum/, prop('pendulum')], [/wheel/, prop('wheel')],
  [/pump/, prop('pump')], [/valve|\bgate\b/, prop('valve')], [/\bpipe|\bflow/, prop('pipe')], [/tank|reservoir|\bstore\b|\bstock\b/, prop('tank')],
  [/droplet|\bdrop\b|rain/, prop('droplet')], [/molecule/, prop('molecule')], [/\batom/, prop('atom')], [/beaker|flask|solution/, prop('beaker')],
  // electricity
  [/battery|voltage|\bcell\b/, prop('cell')], [/resist/, prop('resistor')], [/bulb/, prop('bulb')], [/switch/, prop('switch')],
  [/\bcurrent\b/, sym('current')], [/\bwire/, prop('wire')], [/ammeter|voltmeter|\bmeter\b/, prop('meter')], [/capacitor/, prop('capacitor')], [/\bcoil|inductor|magnet/, prop('coil')],
  // chance and inference
  [/false alarm|\balarm|type i\b/, sym('alarm')],
  [/p-value|\bp = |\bp is\b|\bp tells|1 - p|significan|\bnull|threshold|standard error|spread|sampling error|surpris|distribution|centre/, sym('bell')],
  [/median|медиан/, sym('median')], [/mean|average|средн/, sym('mean')],
  [/independen/, sym('independent')],
  [/expected|\bcount\b|\badd\b|\bsum\b|\btotal\b|average| x \d|×|=/, sym('sum')],
  [/share|percent|%|chance|probab|\brate\b|certain|proportion|fraction/, sym('pie')],
  [/positive when|negative when/, sym('test')],
  [/\bill\b|healthy|\bsick\b|people|population|patients|voters|crowd/, sym('crowd')],
  [/positive|negative|\btests?\b|screening/, sym('test')],
  [/skim/, sym('skim')], [/spoon/, sym('spoon')], [/\bpot\b|soup/, sym('pot')],
  [/random|shuffl|\bdice\b|\bdie\b|lottery/, sym('dice')],
  [/sample/, sym('sample')],
  [/detect|evidence|\bdata\b|observ|found/, sym('magnifier')],
  [/planned|\bplan\b|\bsize\b/, sym('bars')],
  [/grow|rise|increase|trend/, sym('trend')],
  // society and machines
  [/server|computer|machine/, prop('server')], [/packet|message|signal/, prop('packet')], [/queue|waiting/, prop('queue-lane')],
  [/money|price|\bcost|coin|capital|wage/, prop('coin-stack')], [/balance|weigh|trade-?off|scales/, prop('balance')],
  [/\blaw\b|statute/, prop('document', 'law')], [/treaty/, prop('document', 'treaty')], [/letter/, prop('document', 'letter')],
  [/report|paper|document|\blist\b|publish/, prop('document', 'paper')],
  [/crate|\bload\b|goods|\bweight\b/, prop('crate')],
  [/person|doctor|reader|author|scientist|\bman\b|\bwoman\b/, prop('person')],
  [/\benergy\b|\bpower\b/, sym('bolt')],
  [/\?|question|claim to test/, sym('question')],
]);
