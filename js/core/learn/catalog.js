// From a lesson to what a session may ask about it: one entry per target and facet, with the typed data
// each item type is made from (`specs`, for items/index.js `makeItem`) and the lesson's own words to ask it
// in. Pure. A pattern passes its keys in (`keys`): how its model answers a prediction, orders its stages and
// computes a derivation at other values. Nothing here is typed in as an answer, and no word is invented:
// a prompt is a card of the lesson, a label is a string of the lesson, a hint is the lesson's own hint.

import { cellKey } from './ledger.js';
import { moreEntries } from './catalog-more.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const CATALOG_LANGS = Object.freeze(['en', 'ru']);
const MAX_SPINE = 7;
const MIN_ORDER = 3;
const MIN_RELATION_TYPES = 3;

/** A reader of the lesson's strings: the language's own, else English, else the fallback. */
export function reader(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

const both = (make) => Object.fromEntries(CATALOG_LANGS.map((lang) => [lang, make(lang)]));
const knowOf = (lesson, id) => list(lesson.know?.nodes).find((k) => k.id === id);

/** The sentence of a claim, or the name of a thing, in a language. */
export function sayKnown(lesson, id, lang) {
  const k = knowOf(lesson, id);
  if (!k) return '';
  const t = reader(lesson, lang);
  return t(`claim.${k.id}`, k.mech ? t(`name.${k.mech}`, k.name ?? '') : k.name ?? '');
}

/**
 * The spine of a question: its reasoning nodes in the graph's order up to the answer, without the
 * learner's own acts and without nodes of a branch, one node per claim, at most seven.
 */
export function spineOf(lesson, questionId) {
  const question = list(lesson.reason?.questions).find((q) => q.id === questionId);
  const nodes = list(lesson.reason?.nodes).filter((n) => n.question === questionId);
  const end = nodes.findIndex((n) => n.id === question?.answerNode);
  const upTo = end >= 0 ? nodes.slice(0, end + 1) : nodes;
  const seen = new Set();
  const spine = [];
  for (const n of [...upTo].reverse()) {
    if (isObj(n.act) || n.option !== undefined || seen.has(n.claim)) continue;
    seen.add(n.claim);
    spine.unshift(n.id);
  }
  if (spine.length <= MAX_SPINE) return spine;
  const picked = new Set([0, spine.length - 1]);
  for (let i = 1; i < MAX_SPINE - 1; i += 1) picked.add(Math.round((i * (spine.length - 1)) / (MAX_SPINE - 1)));
  return spine.filter((_, i) => picked.has(i));
}

/**
 * What the hint ladder may say at a node, all of it the lesson's: where to look (its focus), what it rests
 * on (the nodes it needs), the relation (its claim) and the worked step (its own hint).
 * @returns {{ attend: string[], cue: string[], relation: string, worked: string }}
 */
export function ladderOf(lesson, node, lang) {
  const t = reader(lesson, lang);
  const named = (id) => t(`layer.${id}`, t(`name.${id}`, ''));
  const attend = list(node?.focus).map(named).filter(Boolean);
  const said = new Set(attend.map((s) => s.trim().toLowerCase()));
  return {
    attend,
    // What the node rests on, by the title of each step it needs. A title that only repeats where the learner
    // was told to look says nothing new, so that step is cued by its own card text instead.
    cue: list(node?.needs).map((id) => {
      const title = t(`${id}.title`, '');
      return title && said.has(title.trim().toLowerCase()) ? t(`${id}.body`, '') : title;
    }).filter(Boolean),
    relation: node?.claim ? sayKnown(lesson, node.claim, lang) : '',
    worked: node?.id ? t(`${node.id}.hint`, '') : '',
  };
}

/**
 * One entry: one item type on one target and facet. `text` is the words of the entry's first type (what a
 * list of entries shows); `texts[type]` are the words each of its types is asked in.
 */
export function entry(lesson, node, target, facet, type, spec, text, more = {}) {
  return {
    id: cellKey(target, facet), lesson: lesson.id, target, facet, itemTypes: [type], specs: { [type]: spec },
    opens: { question: node.question, node: node.id }, hints: both((lang) => ladderOf(lesson, node, lang)), text, texts: { [type]: text }, ...more,
  };
}

export const claimTarget = (lesson, node) => (knowOf(lesson, node.claim) ? { kind: 'claim', id: node.claim, lesson: lesson.id } : { kind: 'node', id: node.id, lesson: lesson.id });

function predictEntry(lesson, node, keys) {
  const key = keys.predictKey?.(node) ?? null;
  const choices = list(node.act.choices);
  if (key === null || !choices.includes(key) || choices.length < 2) return null;
  const target = claimTarget(lesson, node);
  const spec = { target, facet: 'predict', options: choices.map((id) => ({ id, correct: id === key })) };
  const text = both((lang) => {
    const t = reader(lesson, lang);
    return { prompt: t(`${node.id}.body`, t(`${node.id}.title`)), options: Object.fromEntries(choices.map((id) => [id, t(`${node.id}.choice.${id}`, id)])) };
  });
  return entry(lesson, node, target, 'predict', 'predict', spec, text);
}

function orderEntry(lesson, node, keys) {
  // One right order, or (where the model allows several) one of them with the pairs every right order meets.
  const pairs = keys.orderPairs?.(node) ?? null;
  const steps = keys.rightOrder?.(node) ?? (Array.isArray(pairs) && pairs.length ? keys.anyOrder?.(node) ?? null : null);
  if (!Array.isArray(steps) || steps.length < MIN_ORDER) return null;
  const target = claimTarget(lesson, node);
  const text = both((lang) => ({ prompt: reader(lesson, lang)(`${node.id}.body`), steps: keys.orderLabels(node, lang) }));
  const several = !keys.rightOrder?.(node) && Array.isArray(pairs) && pairs.length > 0;
  return entry(lesson, node, target, 'procedure', 'order', { target, facet: 'procedure', steps, ...(several ? { pairs } : {}) }, text);
}

/** The asked quantity of a derivation step: the lesson's words for the step, up to its colon. */
const askOf = (words) => String(words ?? '').split(':')[0].trim();

function deriveEntry(lesson, node, keys) {
  const drawn = list(keys.deriveCases?.(node));
  const asked = list(node.act.steps).find((s) => isObj(s.ask));
  if (!drawn.length || !asked) return null;
  const say = (lang) => askOf(reader(lesson, lang)(`${node.id}.step.${asked.id}`));
  if (CATALOG_LANGS.some((lang) => say(lang) === '' || /\d/u.test(say(lang)))) return null;
  const target = claimTarget(lesson, node);
  const cases = {};
  const spec = { target, facet: 'quantitative', cases: [] };
  for (const c of drawn) {
    const id = `${node.id}.${c.id}`;
    spec.cases.push({ id, answer: c.answer, tolerance: c.tolerance });
    cases[id] = {
      node: node.id, given: c.given,
      text: both((lang) => {
        const t = reader(lesson, lang);
        return { ask: say(lang), unit: t(`unit.${asked.unit}`, ''), givens: Object.entries(c.given).map(([name, value]) => ({ label: t(keys.givenLabel(name), ''), value })) };
      }),
    };
  }
  const text = both((lang) => ({ prompt: say(lang) }));
  return entry(lesson, node, target, 'quantitative', 'transfer', spec, text, { cases });
}

function edgeEntries(lesson) {
  const relations = list(lesson.know?.relations);
  const types = [...new Set(relations.map((r) => r.type))];
  if (types.length < MIN_RELATION_TYPES) return [];
  const nodes = list(lesson.reason?.nodes);
  const out = [];
  for (const r of relations) {
    const node = nodes.find((n) => n.claim === r.to) ?? nodes.find((n) => n.claim === r.from);
    if (!node || !knowOf(lesson, r.from) || !knowOf(lesson, r.to)) continue;
    const target = { kind: 'relation', id: r.id, lesson: lesson.id };
    const text = both((lang) => {
      const from = sayKnown(lesson, r.from, lang);
      const to = sayKnown(lesson, r.to, lang);
      return { prompt: `${from} · ${to}`, from, to };
    });
    if (CATALOG_LANGS.some((lang) => !text[lang].from || !text[lang].to)) continue;
    out.push(entry(lesson, node, target, 'explain', 'edge', { target, facet: 'explain', from: r.from, to: r.to, relation: r.type, relations: types }, text));
  }
  return out;
}

function chainEntries(lesson) {
  const out = [];
  for (const q of list(lesson.reason?.questions)) {
    const steps = spineOf(lesson, q.id);
    const node = list(lesson.reason?.nodes).find((n) => n.id === q.answerNode);
    if (steps.length < MIN_ORDER || !node) continue;
    const target = { kind: 'node', id: node.id, lesson: lesson.id };
    const text = both((lang) => {
      const t = reader(lesson, lang);
      return { prompt: t(`${q.id}.label`, t(`${q.id}.hook`, q.id)), steps: Object.fromEntries(steps.map((id) => [id, t(`${id}.title`, id)])) };
    });
    out.push(entry(lesson, node, target, 'construct', 'order', { target, facet: 'construct', steps }, text, { mode: 'rebuild' }));
  }
  return out;
}

/**
 * Two entries on one target and facet become one: a derivation's cases are pooled; another item type is
 * added beside the first (with its own spec and words); a second entry of a type already there is dropped.
 */
function merged(entries) {
  const byCell = new Map();
  for (const e of entries) {
    const key = cellKey(e.target, e.facet);
    const had = byCell.get(key);
    if (!had) { byCell.set(key, e); continue; }
    const type = e.itemTypes[0];
    // An entry opens one node of the lesson: a type made from another node's card is not put beside it.
    if (!had.itemTypes.includes(type) && e.opens.node !== had.opens.node) continue;
    if (!had.itemTypes.includes(type)) {
      byCell.set(key, { ...had, itemTypes: [...had.itemTypes, type], specs: { ...had.specs, [type]: e.specs[type] }, texts: { ...had.texts, [type]: e.texts[type] }, ...(e.cases ? { cases: { ...(had.cases ?? {}), ...e.cases } } : {}) });
      continue;
    }
    if (type !== 'transfer' || !had.cases || !e.cases) continue;
    byCell.set(key, { ...had, cases: { ...had.cases, ...e.cases }, specs: { ...had.specs, transfer: { ...had.specs.transfer, cases: [...had.specs.transfer.cases, ...e.specs.transfer.cases] } } });
  }
  return [...byCell.values()];
}

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {{ predictKey?: (node: object) => string|null, rightOrder?: (node: object) => string[]|null,
 *   orderLabels?: (node: object, lang: string) => Record<string, string>,
 *   deriveCases?: (node: object) => { id: string, given: Record<string, number>, answer: number, tolerance: number }[],
 *   givenLabel?: (name: string) => string }} keys the pattern's computed keys
 * @returns {object[]} `[{ id, lesson, target, facet, itemTypes, specs, opens, hints, text, cases?, mode? }]`
 */
export function buildCatalog(lesson, keys, { all = false } = {}) {
  const made = [];
  for (const node of list(lesson.reason?.nodes)) {
    if (!isObj(node.act)) continue;
    const type = node.act.type ?? 'predict';
    const e = type === 'predict' ? predictEntry(lesson, node, keys) : type === 'rebuild' ? orderEntry(lesson, node, keys) : type === 'derive' ? deriveEntry(lesson, node, keys) : null;
    if (e) made.push(e);
  }
  // The acts' own entries come first, so on a shared target and facet the produced item is the entry's first type.
  // Item types that need a host able to draw them (a figure to pin names on, statements to sort, a chain with
  // a fault in it) are listed only when asked for with `all`: no page of the app draws them yet.
  const more = moreEntries(lesson, keys).filter((e) => all || !NEEDS_HOST.includes(e.itemTypes[0]));
  return merged([...made, ...edgeEntries(lesson), ...chainEntries(lesson), ...more]);
}
export const NEEDS_HOST = Object.freeze(['classify', 'diagnose', 'label']);
