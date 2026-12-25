// draftScene: a scene (mu-scene/1) for a lesson with no model at all (design note 18, G.3).
// It reads the lesson's main instrument and builds something modest and honest:
//   cast     the instrument's nodes or parts, each given the library prop its own words name
//            (LEXICON: "chloroplast" -> organelle, "battery" -> cell). A node whose words name no
//            prop becomes a relief of its own glyph, if it has one of five shapes or more, for at
//            most a third of the actors; after that a page of the document carrying its label,
//            never more pages than recognised things. A lesson in which fewer than two things are
//            recognised gets no scene: nothing generic is drawn in its place.
//   recipe   first, the unit's own words and things are asked what kind of subject this is
//            (scene-recipes.js: a queue at a server, a circuit, a gas under a piston, a lever, two
//            pendulums, joined vessels, a wave on a string, something dissolving, a market, four
//            molecules regrouped). A recipe that fits brings its composed cast, its kernel, its
//            quantities and its beats; its actors take the document's names where a node names
//            the same thing, and things of the unit the recipe lacks stand behind it.
//   rule     failing a recipe, by instrument kind: a statechart is played by the `machine` kernel
//            on the same chart; a bench and a process are built up by the `assembly` kernel in the
//            order their needs (their edges) allow. The other kinds get no rule: a tour, with no numbers.
//   links    every node of every plate is tied to an actor (ir/scene-links.js), so each picture has
//            an object to rise into.
//   steps    three to seven of the lesson's steps that show the instrument and state no number
//            but the document's own (a draft computes none), each adding the
//            actors it reaches or pointing at the one in focus, under a different shot each time.
// The result has passed validateScene, or it is not returned. withScene settles a lesson's scene:
// the one it carries if that is sound, else this draft, else none.
// Pure: no DOM, no clock, no randomness.

import { LIMITS, PROPS, RELIEF_MAX_SHARE, RELIEF_MIN_SHAPES } from '../scene/registry.js';
import { validateScene } from '../scene/validate.js';
import { numeralsIn, vouched } from '../scene/numerals.js';
import { sceneFaults, SCENE_FORMAT } from '../ir/validate.js';
import { recipesFor, fitBeats } from './scene-recipes.js';
import { completeLinks } from '../ir/scene-links.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
// \b does not see Cyrillic letters, so word starts are written out
const W = (alternatives) => new RegExp(String.raw`(?<![\p{L}\p{N}-])(?:${alternatives})`, 'iu');

/**
 * Words that name a prop: [prop, variant | null, pattern]. The first row that matches wins, so the
 * narrow names stand before the broad ones. English and Russian stems.
 */
const LEXICON = Object.freeze([
  ['organelle', 'chloroplast', W('chloroplast|thylakoid|stroma|photosystem|хлоропласт|тилакоид')],
  ['organelle', 'mitochondrion', W('mitochondri|citric acid|krebs|митохондри')],
  ['organelle', 'ribosome', W('ribosom|рибосом')],
  ['membrane', null, W('membrane|bilayer|мембран')],
  ['nucleus', null, W('nucleus|nuclei|ядро клетки')],
  ['helix', null, W('dna|rna|gene(?:s|tic)?(?![\\p{L}])|genom|chromosom|днк|рнк|геном|хромосом')],
  ['enzyme', null, W('enzyme|catalys|rubisco|synthase|фермент')],
  ['neuron', null, W('neuron|nerve|axon|synaps|нейрон|нерв')],
  ['heart', null, W('heart(?![\\p{L}])|cardiac|сердц')],
  ['molecule', 'water', W('water(?![\\p{L}])|h2o|вод[аыеу](?![\\p{L}])')],
  ['molecule', 'co2', W('carbon dioxide|co2|углекисл')],
  ['molecule', 'glucose', W('glucose|sugar|starch|sucrose|pyruvate|глюкоз|сахар|крахмал')],
  ['molecule', 'oxygen', W('oxygen|кислород')],
  ['molecule', 'generic', W('molecul|atp(?![\\p{L}])|nadp?h|carrier|protein|acid(?![\\p{L}])|compound|молекул|белок|белк|кислот')],
  ['atom', null, W('atom|electron|proton|ion(?:s)?(?![\\p{L}])|nucleon|атом|электрон|протон|ион(?:ы|ов)?(?![\\p{L}])')],
  ['lattice', null, W('crystal|lattice|quartz|кристалл|решётк|кварц')],
  ['cell-body', null, W('cells?(?![\\p{L}])|cytoplasm|клетк|цитоплазм')],
  ['bacterium', null, W('bacteri|microb|бактери|микроб')],
  ['tree', null, W('b-tree|binary tree|search tree|trie(?![\\p{L}])|index(?:es)?(?![\\p{L}])|дерево поиска|индекс')],
  ['leaf', null, W('leaf(?![\\p{L}])|leaves of|лист(?:ья|ьев|а|е)?(?![\\p{L}])')],
  ['plant', null, W('plants?(?![\\p{L}])|trees?(?![\\p{L}])|crops?(?![\\p{L}])|forest|растени|дерев')],
  ['animal', null, W('animal|deer|bird|fish(?![\\p{L}])|cattle|животн|птиц|рыб')],
  ['sun', null, W('sun(?:light|shine)?(?![\\p{L}])|solar|photon|daylight|солн|фотон')],
  ['star', null, W('stars?(?![\\p{L}])|stellar|звезд')],
  ['planet', null, W('planet|earth(?![\\p{L}])|mars(?![\\p{L}])|moon|планет|земл[яеи](?![\\p{L}])|лун[аы]')],
  ['orbit', null, W('orbit|орбит')],
  ['lens', null, W('lens|telescope|microscope|линз|телескоп')],
  ['mirror', null, W('mirror|reflect|зеркал')],
  ['prism', null, W('prism|spectrum|призм|спектр')],
  ['wave-string', null, W('waves?(?![\\p{L}])|vibrat|oscillat|волн|колебан')],
  ['flame', null, W('flame|fire(?:box)?(?![\\p{L}])|burn|combust|fuel|coal|furnace|hot source|огон|огн[яю]|плам|топлив|горен')],
  ['boiler', null, W('boiler|kettle|котёл|котел')],
  ['heater', null, W('heater|heating element|hot plate|нагревател')],
  ['radiator', null, W('radiator|cold sink|sink(?![\\p{L}])|cooler|condenser|ambient|surroundings|радиатор|холодильник|охладител')],
  ['thermometer', null, W('thermometer|temperature|kelvin|термометр|температур')],
  ['turbine', null, W('turbine|generator|windmill|турбин|генератор')],
  ['piston', null, W('piston|cylinder|engine|поршен|цилиндр|двигател')],
  ['gas-box', null, W('working fluid|gas(?:es)?(?![\\p{L}])|vapou?r|steam|газ(?:а|ы|ов)?(?![\\p{L}])|пар(?:а|ом)?(?![\\p{L}])')],
  ['lamp', null, W('lamp|lantern|лампа')],
  ['cell', null, W('batter(?:y|ies)|galvanic|voltaic|батаре|гальванич')],
  ['resistor', null, W('resist|резистор|сопротивлен')],
  ['capacitor', null, W('capacit|конденсатор')],
  ['switch', null, W('switch(?![\\p{L}])|выключател|переключател')],
  ['bulb', null, W('bulb|filament|лампочк')],
  ['meter', null, W('ammeter|voltmeter|meter(?![\\p{L}])|gauge|dial(?![\\p{L}])|амперметр|вольтметр|прибор')],
  ['coil', null, W('coil|solenoid|inductor|transformer|катушк|трансформатор')],
  ['magnet', null, W('magnet|магнит')],
  ['wire', null, W('wires?(?![\\p{L}])|cable|circuit|current|провод|цеп[ьи](?![\\p{L}])|ток(?:а|у)?(?![\\p{L}])')],
  ['pump', null, W('pump|насос')],
  ['valve', null, W('valve|tap(?![\\p{L}])|faucet|клапан|кран(?![\\p{L}])')],
  ['pipe', null, W('pipe|tube(?![\\p{L}])|hose|duct|return line|труб')],
  ['reservoir', null, W('water reservoir|lake(?![\\p{L}])|dam(?![\\p{L}])|водохранилищ|озер')],
  ['tank', null, W('tank|pot(?![\\p{L}])|vat(?![\\p{L}])|cistern|бак(?![\\p{L}])|цистерн')],
  ['test-tube', null, W('test tube|пробирк')],
  ['beaker', null, W('beaker|flask|solution|liquid|soup|раствор|жидкост|колб')],
  ['funnel', null, W('funnel|filter|воронк|фильтр')],
  ['droplet', null, W('drop(?:s|let)?(?![\\p{L}])|rain|капл|дожд')],
  ['cloud', null, W('cloud|облак|туч')],
  ['river', null, W('river|stream(?![\\p{L}])|рек[аиу](?![\\p{L}])')],
  ['mountain', null, W('mountain|volcano|magma|subduction|tectonic|ridge(?![\\p{L}])|hill(?![\\p{L}])|гор[аы](?![\\p{L}])|вулкан|магм')],
  ['wave-string', null, W('earthquake|seismic|tremor|землетрясен|сейсм')],
  ['lever', null, W('lever|seesaw|crowbar|рычаг')],
  ['pulley', null, W('pulley|hoist|блок(?![\\p{L}])|лебёдк')],
  ['gear', null, W('gears?(?![\\p{L}])|cog|шестерн|зубчат')],
  ['spring', null, W('spring(?![\\p{L}])|elastic|пружин')],
  ['pendulum', null, W('pendulum|clocks?(?![\\p{L}])|escapement|маятник|час(?:ы|ов)(?![\\p{L}])')],
  ['incline', null, W('incline|ramp|slope|наклонн')],
  ['wheel', null, W('wheel|axle|shaft|колес')],
  ['server', null, W('server|router|receiver|sender|host(?![\\p{L}])|computer|machine(?![\\p{L}])|сервер|компьютер')],
  ['chip', null, W('chip|processor|cpu(?![\\p{L}])|процессор|микросхем')],
  ['memory-array', null, W('memory|register|array|памят|массив')],
  ['database', null, W('database|table(?![\\p{L}])|баз[аы] данных')],
  ['tape', null, W('tape|лент')],
  ['queue-lane', null, W('queue|buffer|backlog|congestion|waiting line|очеред|буфер|перегруз')],
  ['packet', null, W('packet|bytes?(?![\\p{L}])|message|request|signal|token|frame(?![\\p{L}])|пакет|сообщени|запрос|сигнал')],
  ['coin-stack', null, W('money|coin|price|cost(?![\\p{L}])|income|salar|wage|tax(?![\\p{L}])|profit|capital|деньг|монет|цен[аы](?![\\p{L}])|доход|зарплат|налог')],
  ['market-stall', null, W('market|trade(?![\\p{L}])|merchant|рын[ок]|торгов')],
  ['factory', null, W('factor(?:y|ies)|mill(?![\\p{L}])|industr|завод|фабрик')],
  ['ship', null, W('ship|fleet|корабл|флот')],
  ['house', null, W('house|home(?![\\p{L}])|household|дом(?:а|у)?(?![\\p{L}])')],
  ['vault', null, W('bank(?![\\p{L}])|vault|treasury|банк(?![\\p{L}])|казн')],
  ['crate', null, W('goods|cargo|crate|load(?![\\p{L}])|груз|товар')],
  ['city', null, W('city|cities|town|город')],
  ['fort', null, W('fort|castle|siege|army|крепост|замок|арми')],
  ['crown', null, W('king|queen|emperor|crown|monarch|корол|цар[ьяю]|император')],
  ['map-tile', null, W('territor|border|province|region|land(?![\\p{L}])|территори|границ|провинци')],
  ['road', null, W('road|route|railway|дорог')],
  ['banner', null, W('flag|banner|party(?![\\p{L}])|movement|флаг|знам|парти')],
  ['monument', null, W('monument|memorial|памятник')],
  ['die', null, W('dice|die(?![\\p{L}])|кост[ьи](?![\\p{L}])|кубик')],
  ['urn', null, W('urn|ballot|lottery|урн')],
  ['balance', null, W('balance|scales|weigh|versus|evidence against|весы|взвеш')],
  ['crowd', null, W('population|crowd|public(?![\\p{L}])|everyone|населен|толп')],
  ['person', null, W('people|person|patient|voter|pupil|student|reader|researcher|worker|engineer|cook(?![\\p{L}])|commuter|человек|люд(?:и|ей)|пациент|избирател|ученик|исследовател')],
  ['axis-frame', null, W('mean(?![\\p{L}])|median|average|percent|share(?![\\p{L}])|probabilit|chance|distribution|deviation|error(?![\\p{L}])|interval|p-value|significan|efficiency|limit(?![\\p{L}])|ratio|средн|медиан|процент|вероятност|распределен|ошибк')],
  ['document', 'law', W('law(?![\\p{L}])|rule(?![\\p{L}])|theorem|definition|assumption|hypothes|закон|теорем|определен|гипотез')],
  ['document', 'treaty', W('treaty|agreement|charter|договор|соглашен')],
  ['document', 'paper', W('report|paper|study|trial|test(?![\\p{L}])|poll|sample|survey|record|claim|question|отчёт|исследован|опрос|выборк')],
  ['document', 'letter', W('letter|note(?![\\p{L}])|письм')],
]);

/** Props that are a chart or a page: they may fill a scene out, but a scene is not made of them. */
const WEAK = new Set(['axis-frame', 'document']);

/** Where a family of props is most at home (place.env). */
const ENV_OF = Object.freeze({
  'Vessels and flow': 'lab', Mechanics: 'desk', 'Heat and energy': 'lab', Electricity: 'board', Matter: 'micro', 'Life, small': 'micro',
  'Organisms and earth': 'field', 'Space, light, waves': 'cosmos', Computing: 'desk', Economy: 'desk', 'History and society': 'chart', 'Argument and measure': 'forum',
});

/** A prop the builders may lack, and the built prop that is the same thing by another name. */
const SUBSTITUTES = Object.freeze({ flask: 'beaker', 'test-tube': 'beaker', reservoir: 'tank', star: 'sun', crowd: 'person', database: 'server', 'ledger-book': 'document' });

const SHOT_CYCLE = Object.freeze(['medium', 'close', 'side', 'push']);
const MAX_EXTRAS = 1;
const SAME_KIND_MAX = 2;
const HERO_SIZE = 1.3;
const MAX_CAST = 7;
const MIN_RECOGNISED = 2;
const STEP_SECONDS = 1.2;

/**
 * The library prop a text names, if any.
 * @param {string} text @param {(name: string) => boolean} has is this prop available
 * @returns {{ prop: string, variant: string | null } | null}
 */
export function propFor(text, has = () => true) {
  if (typeof text !== 'string' || text.trim() === '') return null;
  for (const [prop, variant, pattern] of LEXICON) if (has(prop) && pattern.test(text)) return { prop, variant };
  return null;
}

/** The instrument most steps show (the first wins a tie). */
function mainInstrument(lesson) {
  const counts = new Map();
  for (const step of list(lesson.steps)) { const ref = step?.show?.ref; if (typeof ref === 'string') counts.set(ref, (counts.get(ref) ?? 0) + 1); }
  let best = null;
  for (const inst of list(lesson.instruments)) {
    if (!isObj(inst) || inst.kind === 'scene') continue;
    const n = counts.get(inst.id) ?? 0;
    if (best === null || n > best.n) best = { inst, n };
  }
  return best?.inst ?? null;
}

const plainId = (id, used) => {
  let name = String(id).replace(/[^\p{L}\p{N}_]/gu, '_');
  if (!/^[\p{L}_]/u.test(name)) name = `a_${name}`;
  while (used.has(name)) name = `${name}_`;
  used.add(name);
  return name;
};

const words = (text, n) => String(text).trim().split(/\s+/u).filter(Boolean).slice(0, n).join(' ').replace(/[.,;:!?…]+$/u, '');

/** The things an instrument is made of, in its own order: nodes of a graph, parts of a bench, curves of a plot. */
function castOf(inst, lesson) {
  const claimText = new Map(list(lesson.claims).filter(isObj).map((c) => [c.id, `${c.text ?? ''} ${c.anchor?.quote ?? ''}`]));
  const items = [...list(inst.nodes), ...list(inst.parts), ...(inst.kind === 'plot' ? list(inst.fns) : [])].filter((n) => isObj(n) && typeof n.id === 'string');
  return items.map((n) => {
    const name = typeof n.label === 'string' ? n.label : typeof n.name === 'string' ? n.name : n.id;
    const more = [n.note, n.what, ...list(n.claims).map((id) => claimText.get(id))].filter((x) => typeof x === 'string').join(' ');
    return { node: n.id, name, more, glyph: isObj(n.glyph) && list(n.glyph.shapes).length >= RELIEF_MIN_SHAPES ? n.glyph : null };
  });
}

/** Choose the actors: recognised things first, then reliefs and pages within their limits. Null when too little is recognised. */
function chooseActors(cast, has, loose) {
  const used = new Set();
  const thing = (name) => has(name) && !WEAK.has(name);
  // the label names the thing. Where a label is a piece of a sentence (a rule draft), the sentence
  // behind it may name a real object, never a chart or a page
  const seen = cast.map((item) => ({ item, hit: propFor(item.name, has) ?? (loose ? propFor(item.more, thing) : null) }));
  const kinds = new Map();
  const first = (s) => { const key = `${s.hit.prop}/${s.hit.variant ?? ''}`; kinds.set(key, (kinds.get(key) ?? 0) + 1); return kinds.get(key) <= SAME_KIND_MAX; };
  // at most two objects of one kind (a hot and a cold thermometer): a third node that names the same thing shares an actor
  const things = seen.filter((s) => s.hit && !WEAK.has(s.hit.prop) && first(s)).slice(0, MAX_CAST);
  if (things.length < MIN_RECOGNISED) return null;
  // charts and pages come second and stay fewer than the things
  const recognised = [...things, ...seen.filter((s) => s.hit && WEAK.has(s.hit.prop) && first(s)).slice(0, Math.min(things.length - 1, MAX_CAST - things.length))];
  const rest = seen.filter((s) => !recognised.includes(s) && !s.hit);
  const room = () => MAX_CAST - recognised.length - extra.length;
  const extra = [];
  const reliefs = rest.filter((s) => s.item.glyph);
  // r reliefs among n actors are allowed while r <= n / 3
  for (const s of reliefs) { if (room() <= 0) break; const r = extra.length + 1; if (r <= (recognised.length + r) * RELIEF_MAX_SHARE + 1e-9) extra.push({ ...s, relief: true }); }
  const pages = has('document') ? rest.filter((s) => !s.item.glyph) : [];
  let paged = 0;
  for (const s of pages) { if (room() <= 0 || recognised.length - things.length + paged >= things.length - 1) break; extra.push({ ...s, page: true }); paged += 1; }
  const chosen = new Set([...recognised, ...extra].map((s) => s.item));
  const ordered = seen.filter((s) => chosen.has(s.item)).map((s) => extra.find((e) => e.item === s.item) ?? s);
  if (ordered.length < LIMITS.actors[0]) return null;
  return ordered.map((s, i) => {
    const id = plainId(s.item.node, used);
    const name = words(s.item.name, 8) || id;
    const at = `row:${i + 1}/${ordered.length}`;
    if (s.relief) return { id, node: s.item.node, name, prop: 'relief', glyph: s.item.glyph, at, role: 'subject' };
    if (s.page) return { id, node: s.item.node, name, prop: 'document', p: { variant: 'paper', label: words(s.item.name, 3) }, at, role: 'subject' };
    return { id, node: s.item.node, name, prop: s.hit.prop, p: { ...(s.hit.variant ? { variant: s.hit.variant } : {}), size: HERO_SIZE }, at, role: 'subject' };
  });
}

/** The rule an instrument kind is played by, wired to the actors that stand for its elements. Null: a tour with no rule. */
function ruleOf(inst, actors) {
  const byNode = new Map(actors.map((a) => [a.node, a.id]));
  if (inst.kind === 'statechart') {
    const chart = { nodes: inst.nodes, edges: inst.edges, ...(isObj(inst.vars) ? { vars: inst.vars } : {}), ...(Array.isArray(inst.props) ? { props: inst.props } : {}) };
    return { rule: { kernel: 'machine', wire: { states: actors.map((a) => a.id) }, params: { every: STEP_SECONDS }, net: { chart } }, events: list(inst.edges).length };
  }
  if (inst.kind === 'bench' || inst.kind === 'process') {
    const order = new Map(actors.map((a, i) => [a.node, i]));
    const needs = new Map(actors.map((a) => [a.node, new Set()]));
    for (const p of list(inst.parts)) for (const n of list(p?.needs)) if (order.has(p.id) && order.has(n)) needs.get(p.id).add(n);
    // an edge is a need only forwards in the instrument's own order, so a cycle cannot close
    for (const e of list(inst.edges)) if (order.has(e?.from) && order.has(e?.to) && order.get(e.from) < order.get(e.to)) needs.get(e.to).add(e.from);
    const parts = actors.map((a) => ({ id: a.id, ...(needs.get(a.node).size ? { needs: [...needs.get(a.node)].map((n) => byNode.get(n)) } : {}) }));
    return { rule: { kernel: 'assembly', wire: { parts: actors.map((a) => a.id) }, params: { every: STEP_SECONDS }, net: { parts } }, events: actors.length };
  }
  return null;
}

/** Up to seven of the steps that show the instrument, spread over the lesson, the first and the last among them. */
function chooseSteps(lesson, inst) {
  // a drafted scene computes no numbers, so it stands beside sentences that state none but the document's own
  const stated = list(lesson.claims).filter((c) => isObj(c) && c.basis === 'document').flatMap((c) => numeralsIn(c.anchor?.quote).map((n) => n.value));
  const all = list(lesson.steps).filter((s) => isObj(s) && typeof s.id === 'string' && numeralsIn(s.say).every((n) => vouched(n, stated)));
  const mine = all.filter((s) => s.show?.ref === inst.id);
  const pool = mine.length >= LIMITS.steps[0] ? mine : all;
  const n = Math.min(pool.length, LIMITS.steps[1]);
  return n < LIMITS.steps[0] ? [] : Array.from({ length: n }, (_, i) => pool[Math.round((i * (pool.length - 1)) / (n - 1))]);
}

function stepsOf(chosen, actors, played) {
  const byNode = new Map(actors.map((a) => [a.node, a.id]));
  const n = chosen.length;
  const perStep = Math.ceil(actors.length / (n - 1));
  const perRun = played ? Math.max(1, Math.ceil(played.events / Math.max(1, n - 2))) : 0;
  return chosen.map((step, j) => {
    const batch = actors.slice(j * perStep, (j + 1) * perStep).map((a) => a.id);
    const focused = list(step.show?.view?.focus).map((id) => byNode.get(id)).find(Boolean);
    const arrived = actors.slice(0, Math.min(actors.length, (j + 1) * perStep)).map((a) => a.id);
    const focus = batch[0] ?? (focused && arrived.includes(focused) ? focused : arrived[j % arrived.length]);
    const acts = [batch.length > 0 ? { verb: 'add', who: batch, order: 'left-right' } : { verb: 'point', who: focus }];
    const runs = played && j > 0 && j < n - 1;
    if (runs) acts.push({ verb: 'run', who: focus });
    const shot = j === 0 ? 'establish' : j === n - 1 ? 'handover' : SHOT_CYCLE[(j - 1) % SHOT_CYCLE.length];
    const name = actors.find((a) => a.id === focus).name;
    return {
      for: step.id, do: acts, shot, ...(j === 0 || j === n - 1 ? {} : { on: focus }),
      ...(runs ? { run: { for: perRun * STEP_SECONDS } } : {}),
      callout: { on: focus, text: words(name, LIMITS.calloutWords) },
    };
  });
}

/** Everything a unit says, as one text: what a recipe's cue words are counted in. */
function textOf(lesson, inst) {
  const names = [...list(inst.nodes), ...list(inst.parts)].filter(isObj).map((n) => `${n.label ?? n.name ?? ''} ${n.note ?? ''}`);
  return [lesson.title, lesson.question, lesson.hook?.text, ...list(lesson.steps).map((s) => s?.say), ...names].filter((x) => typeof x === 'string').join(' ');
}

/**
 * A recipe made into this lesson's scene: its actors take the names of the nodes that name the
 * same thing, one more of the unit's own things may stand behind it, and its beats are laid on
 * the lesson's steps. Null when the lesson has too few steps for the recipe's essential beats.
 */
function fromRecipe(recipe, lesson, inst, chosen, cast, has) {
  const seen = cast.map((item) => ({ item, hit: propFor(item.name, has) })).filter((s) => s.hit);
  const taken = new Set();
  const links = [];
  const actors = recipe.actors.map((a) => {
    const match = seen.find((s) => !taken.has(s.item) && s.hit.prop === a.prop && (!s.hit.variant || s.hit.variant === a.p?.variant));
    if (!match) return a;
    taken.add(match.item);
    links.push({ node: `${inst.id}/${match.item.node}`, actor: a.id });
    return { ...a, name: words(match.item.name, 8) || a.name };
  });
  const used = new Set(actors.map((a) => a.id));
  // a thing the recipe already draws another way (the gas of an engine is its particles) gets no second object
  const kinds = new Set([...actors.map((a) => a.prop), ...(recipe.covers ?? [])]);
  const extras = [];
  for (const s of seen) {
    if (extras.length >= MAX_EXTRAS || actors.length + extras.length >= LIMITS.actors[1]) break;
    if (taken.has(s.item) || WEAK.has(s.hit.prop) || kinds.has(s.hit.prop)) continue;
    kinds.add(s.hit.prop);
    const id = plainId(s.item.node, used);
    extras.push({ id, name: words(s.item.name, 8) || id, prop: s.hit.prop, p: { ...(s.hit.variant ? { variant: s.hit.variant } : {}) }, at: 'back', role: 'setting' });
    links.push({ node: `${inst.id}/${s.item.node}`, actor: id });
  }
  const beats = fitBeats(recipe.beats, chosen.length);
  if (beats.length < LIMITS.steps[0]) return null;
  const steps = Array.from({ length: beats.length }, (_, i) => chosen[Math.round((i * (chosen.length - 1)) / (beats.length - 1))]);
  const ep = isObj(inst.epistemic) ? inst.epistemic : {};
  return {
    format: SCENE_FORMAT, id: `${lesson.id ?? 'lesson'}-scene`, kind: 'scene', title: inst.title ?? lesson.title ?? 'Scene',
    epistemic: {
      represents: recipe.card.represents, question: ep.question ?? lesson.question ?? lesson.title ?? 'What happens here?',
      assumptions: ['The picture is a stock model of this kind of subject; its numbers are illustrative, not the document\'s.'],
      simplifications: recipe.card.simplifications, establishes: recipe.card.establishes, cannot: recipe.card.cannot, behaviour: recipe.behaviour,
    },
    place: { env: recipe.env },
    actors: [...actors, ...extras],
    quantities: recipe.quantities,
    rule: recipe.rule,
    steps: beats.map((beat, i) => {
      // the unit's own extra things arrive with the first beat, behind the recipe's cast
      const acts = i === 0 && extras.length > 0 ? beat.do.map((a, k) => (k === 0 && a.verb === 'add' ? { ...a, who: [...[a.who].flat(), ...extras.map((e) => e.id)] } : a)) : beat.do;
      return { for: steps[i].id, ...beat, do: acts };
    }),
    links,
  };
}

const CALLOUT_ROUNDS = 4;

/**
 * A callout is an actor's name, and a name may hold a number ("three-carbon sugar") that the scene
 * does not compute. The validator names the word; it is taken out of that callout, and a callout
 * left empty falls back to the prop's own name. Returns the same scene when no such fault is left.
 */
function withoutCalloutNumbers(scene, faults) {
  const hits = faults.map((f) => ({ step: /^scene\.steps\[(\d+)\]\.callout\.text$/.exec(f.path)?.[1], word: f.code === 'quantity-uncomputed' ? /"([^"]+)"/.exec(f.message)?.[1] : undefined })).filter((h) => h.step !== undefined && h.word);
  if (hits.length === 0) return scene;
  const steps = scene.steps.map((s, i) => {
    const mine = hits.filter((h) => Number(h.step) === i).map((h) => h.word.toLowerCase());
    if (mine.length === 0) return s;
    const kept = s.callout.text.split(/\s+/u).filter((w) => !mine.some((m) => w.toLowerCase().includes(m))).join(' ');
    return { ...s, callout: { ...s.callout, text: kept || scene.actors.find((a) => a.id === s.callout.on)?.prop || 'This' } };
  });
  return { ...scene, steps };
}

function envOf(actors) {
  const tally = new Map();
  for (const a of actors) { const env = ENV_OF[PROPS[a.prop]?.family]; if (env) tally.set(env, (tally.get(env) ?? 0) + 1); }
  return [...tally].sort((x, y) => y[1] - x[1])[0]?.[0] ?? 'desk';
}

/** The registry a validator takes, from a list of names or a registry; undefined for "every prop". */
const registryOf = (props) => (Array.isArray(props) ? Object.fromEntries(props.filter((name) => Object.hasOwn(PROPS, name)).map((name) => [name, PROPS[name]])) : isObj(props) ? props : undefined);

const availability = (props) => {
  if (Array.isArray(props)) { const set = new Set(props); return (name) => set.has(name) && Object.hasOwn(PROPS, name); }
  if (isObj(props)) return (name) => Object.hasOwn(props, name);
  return (name) => Object.hasOwn(PROPS, name);
};

/**
 * Draft a scene for a lesson from its main instrument, by rule.
 * @param {object} lesson mu-lesson/1 (its own scene, if it has one, is ignored)
 * @param {{ props?: string[] | Record<string, object>, loose?: boolean }} [opts] props: the props that are built (default: every
 *   prop of the registry); loose: also read the claims behind a node for the thing it names (for rule drafts, whose labels are pieces of sentences)
 * @returns {{ scene: object, reason: null, recipe?: string } | { scene: null, reason: string }} a scene that has passed validateScene in the
 *   lesson's context (with the id of the recipe it came from, if one fitted), or the reason there is none ("no-instrument", "few-steps", "undepicted", "invalid")
 */
export function draftScene(lesson, opts = {}) {
  const inst = isObj(lesson) ? mainInstrument(lesson) : null;
  if (!inst) return { scene: null, reason: 'no-instrument' };
  const chosen = chooseSteps(lesson, inst);
  if (chosen.length < LIMITS.steps[0]) return { scene: null, reason: 'few-steps' };
  const has = availability(opts.props);
  const cast = castOf(inst, lesson);
  const judge = (scene) => sceneFaults({ ...lesson, scene }, opts.props ? { props: opts.props } : {});
  const linked = (scene) => completeLinks(lesson, scene, { propOf: (text) => propFor(text, has) });
  // a recipe first: the kind of subject the unit's words and things name, with its kernel and its composed cast
  const castProps = cast.map((item) => propFor(item.name, has)?.prop).filter(Boolean);
  // (a statechart is its own rule: the machine kernel plays the plate's chart, and no stock model replaces it)
  for (const recipe of inst.kind === 'statechart' ? [] : recipesFor(textOf(lesson, inst), castProps, has)) {
    const made = fromRecipe(recipe, lesson, inst, chosen, cast, has);
    if (!made) continue;
    const scene = linked(made);
    if (judge(scene).length === 0) return { scene, reason: null, recipe: recipe.id };
  }
  const actors = chooseActors(cast, has, opts.loose === true);
  if (!actors) return { scene: null, reason: 'undepicted' };
  const ep = isObj(inst.epistemic) ? inst.epistemic : {};
  const build = (played) => linked({
    format: SCENE_FORMAT, id: `${lesson.id ?? 'lesson'}-scene`, kind: 'scene', title: inst.title ?? lesson.title ?? 'Scene',
    epistemic: { ...ep, behaviour: played ? ep.behaviour ?? 'illustrative' : 'illustrative' },
    place: { env: envOf(actors) },
    actors: actors.map(({ node: _node, ...actor }) => actor),
    quantities: [],
    rule: played ? played.rule : null,
    steps: stepsOf(chosen, actors, played),
    links: actors.map((a) => ({ node: `${inst.id}/${a.node}`, actor: a.id })),
  });
  const played = ruleOf(inst, actors);
  let faults = [];
  for (const first of played ? [build(played), build(null)] : [build(null)]) {
    let candidate = first;
    for (let round = 0; round < CALLOUT_ROUNDS; round += 1) {
      faults = judge(candidate);
      if (faults.length === 0) return { scene: candidate, reason: null };
      const next = withoutCalloutNumbers(candidate, faults);
      if (next === candidate) break;
      candidate = next;
    }
  }
  return { scene: null, reason: 'invalid', faults };
}

/** Swap props that are not built for the built prop that is the same thing, where there is one. */
function substituted(scene, has) {
  if (!isObj(scene) || !Array.isArray(scene.actors)) return scene;
  let changed = false;
  const actors = scene.actors.map((a) => {
    const other = isObj(a) && typeof a.prop === 'string' && a.prop !== 'relief' && !has(a.prop) ? SUBSTITUTES[a.prop] : undefined;
    if (!other || !has(other)) return a;
    changed = true;
    return { ...a, prop: other };
  });
  return changed ? { ...scene, actors } : scene;
}

const soundAlone = (scene, ctx) => { try { return validateScene(scene, ctx).ok; } catch { return false; } };

/**
 * Settle a lesson's scene so that it never costs a second call: keep the scene the lesson carries
 * when it is sound (after swapping a prop that is not built for its built twin), else put the
 * rule draft in its place, else leave the lesson without one. The lesson itself is not judged here.
 * @param {object} lesson
 * @param {{ props?: string[] | Record<string, object>, loose?: boolean }} [opts] as draftScene
 * @returns {{ lesson: object, scene: 'kept' | 'drafted' | 'none', reason: string | null }} a new lesson object; the input is not modified
 */
export function withScene(lesson, opts = {}) {
  if (!isObj(lesson)) return { lesson, scene: 'none', reason: 'no-instrument' };
  const registry = registryOf(opts.props);
  const ctx = registry ? { props: registry } : {};
  if (isObj(lesson.scene)) {
    const has = availability(opts.props);
    // the model is not asked for the ties between plate nodes and actors: they are worked out here
    const scene = completeLinks(lesson, substituted({ ...lesson.scene, format: SCENE_FORMAT }, has), { propOf: (text) => propFor(text, has) });
    if (soundAlone(scene, ctx) && sceneFaults({ ...lesson, scene }, ctx).length === 0) return { lesson: { ...lesson, scene }, scene: 'kept', reason: null };
  }
  const { scene: _dropped, ...bare } = lesson;
  const drafted = draftScene(bare, opts);
  return drafted.scene ? { lesson: { ...bare, scene: drafted.scene }, scene: 'drafted', reason: null } : { lesson: bare, scene: 'none', reason: drafted.reason };
}
