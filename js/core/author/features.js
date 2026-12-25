// What a unit's own text suggests about how to teach it. A deterministic chooser reads surface
// features (procedures, comparisons, causal language, definitions and theorems, dates, part lists,
// disagreement, quantities, modes) and proposes one lesson grammar and two or three instrument
// kinds. Only those kinds go into the prompt's catalogue, which is what keeps the prefix small
// (research note 07, B.4: prefix size is the cheap lever for lazy authoring).
// English and Russian. Pure: the same blocks always give the same proposal.

import { KINDS } from '../ir/schema.js';
import { tokenize } from '../util/text.js';

const rx = (source) => new RegExp(source, 'giu');
// \b does not see Cyrillic letters, so word edges are written out
const W = (alternatives) => rx(String.raw`(?<![\p{L}\p{N}])(?:${alternatives})(?![\p{L}\p{N}])`);

/** Feature name -> patterns. Each match counts once. */
const PATTERNS = Object.freeze({
  procedure: [
    W('first(?:ly)?|second(?:ly)?|third(?:ly)?|then|next|finally|afterwards?|step|steps|stage|stages|phase|procedure|begins? (?:with|in|by)|starts? (?:with|in|by)'),
    W('сначала|вначале|затем|потом|далее|наконец|после этого|шаг\\p{L}*|этап\\p{L}*|стади\\p{L}+|начинается'),
  ],
  cycle: [W('cycle|cycles|loop|again|returns? to|repeat\\p{L}*|turn again'), W('цикл\\p{L}*|круговорот\\p{L}*|снова|вновь|возвращается|повторя\\p{L}+')],
  comparison: [
    W('whereas|unlike|in contrast|by contrast|compared (?:with|to)|similar to|resembles?|just as|the same (?:\\p{L}+ )?as|analog(?:y|ous)|(?:works?|acts?|behaves?) like|like (?:an?|the) '),
    W('в отличие от|подобно|так же,? как|похож\\p{L}* на|словно|аналог\\p{L}*|тогда как|по сравнению|работает как|напоминает'),
  ],
  causal: [
    W('because|therefore|thus|hence|so that|causes?|caused|leads? to|results? in|due to|as a result|depends? on|the (?:more|higher|faster|greater|lower)|increases?|decreases?|raises?|lowers?|drives?|which is why'),
    W('потому что|поэтому|так как|из-за|вследствие|следовательно|приводит к|вызывает|зависит от|чем \\p{L}+|в результате|увеличива\\p{L}+|уменьша\\p{L}+|именно поэтому'),
  ],
  definition: [
    W('is (?:an?|the|any) |are (?:the|any) |is called|are called|called|is defined as|defined (?:it|its|as)|known as|refers to|named|means that'),
    rx(String.raw`[—–-] это\s`), W('называют|называется|называются|определяется как|это значит|то есть'),
  ],
  theorem: [W('theorem|lemma|proof|corollary|proposition|axiom|q\\.e\\.d\\.|suppose|assume|it follows that|if and only if|contradiction'), W('теорема|лемма|доказательств\\p{L}+|следствие|аксиома|пусть|предположим|тогда и только тогда|противоречи\\p{L}+')],
  parts: [W('consists? of|composed of|made (?:up )?of|contains?|comprises?|components?|parts?|built from|assembl\\p{L}+|attached to|connected to|mounted'), W('состоит из|состоят из|включает|содержит|част(?:ь|и|ей)|компонент\\p{L}*|деталь\\p{L}*|собира\\p{L}+|соедин\\p{L}+|крепится')],
  disagreement: [
    W('however|critics?|argue[sd]?|debate[sd]?|controvers\\p{L}+|on the other hand|disagree\\p{L}*|objection\\p{L}*|some \\p{L}+ (?:believe|think|claim|hold)|others (?:believe|think|claim|hold)|long believed|was wrong|dispute[sd]?|opponents?|proponents?'),
    W('однако|критик\\p{L}*|спор\\p{L}*|возраж\\p{L}+|с другой стороны|одни считают|другие считают|оспарива\\p{L}+|сторонник\\p{L}*|противник\\p{L}*|как часто думают|ошибочн\\p{L}+'),
  ],
  quantity: [
    rx(String.raw`\d+(?:[.,]\d+)?\s?(?:%|percent|процент\p{L}*|kelvin|°|degrees?|metres?|meters?|km|kg|grams?|volts?|amps?|watts?|joules?|hertz|seconds?|м|км|кг|метр\p{L}*|лет|год\p{L}*|дн\p{L}+)`),
    W('equals?|ratio|proportional|per (?:second|minute|hour|year|unit)|squared?|doubles?|halves?|fraction|logarithm|minus|divided by|times the'), W('равн\\p{L}+|пропорционал\\p{L}+|отношени\\p{L}+|вдвое|логарифм\\p{L}*|делённ\\p{L}+|умноженн\\p{L}+'),
  ],
  modes: [W('states?|modes?|status|locked|unlocked|idle|pending|commits?|committed|waits? for|switch(?:es)? to|transitions?|protocol|life ?cycle|handshake|timeout'), W('состояни\\p{L}+|режим\\p{L}*|пока не|до тех пор,? пока|переходит в|переключа\\p{L}+|протокол\\p{L}*|жизненн\\p{L}+ цикл\\p{L}*')],
});

const YEAR = /(?<![\p{L}\p{N}.,])(1[0-9]{3}|20[0-9]{2})(?![\p{L}\p{N}]|[.,]\d)/gu;

/** How much each feature speaks for each instrument kind. */
const KIND_WEIGHTS = Object.freeze({
  statechart: { modes: 1, cycle: 0.3, procedure: 0.2 },
  process: { procedure: 1, cycle: 0.8, list: 0.3 },
  causal: { causal: 1, quantity: 0.2 },
  argument: { disagreement: 1.4 },
  analogy: { comparison: 1.3 },
  proof: { theorem: 2 },
  timeline: { years: 1.5 },
  plot: { quantity: 1 },
  bench: { parts: 1, procedure: 0.2 },
});

const THIRD_KIND_SHARE = 0.5;
const FALLBACK_KINDS = Object.freeze(['process', 'causal']);

/**
 * The blocks of a unit a learner would read: inside [from, to), not hidden, with text.
 * @param {{ blocks: object[] }} source SourceDoc
 * @param {{ from: number, to: number }} unit
 * @returns {object[]}
 */
export function unitBlocks(source, unit) {
  if (!source || !Array.isArray(source.blocks)) throw new TypeError('unitBlocks: expected a SourceDoc with blocks');
  if (!unit || !Number.isInteger(unit.from) || !Number.isInteger(unit.to)) throw new TypeError('unitBlocks: expected a unit with from and to');
  return source.blocks.slice(unit.from, unit.to).filter((b) => b && !b.hidden && typeof b.text === 'string' && b.text.trim() !== '');
}

/**
 * Find a unit and its neighbours in an outline.
 * @param {{ chapters: object[] }} outline
 * @param {string} unitId
 * @returns {{ unit: object, chapter: object, before: object | null, after: object | null, index: number, total: number }}
 * @throws {RangeError} when the outline has no such unit
 */
export function locateUnit(outline, unitId) {
  const flat = (outline?.chapters ?? []).flatMap((chapter) => (chapter.units ?? []).map((unit) => ({ unit, chapter })));
  const index = flat.findIndex((x) => x.unit.id === unitId);
  if (index < 0) throw new RangeError(`locateUnit: the outline has no unit "${unitId}"; it has ${flat.map((x) => x.unit.id).join(', ') || 'none'}`);
  return { ...flat[index], before: flat[index - 1]?.unit ?? null, after: flat[index + 1]?.unit ?? null, index, total: flat.length };
}

const count = (text, patterns) => patterns.reduce((n, p) => n + (text.match(p) ?? []).length, 0);

/**
 * Count the surface features of some blocks, normalised per 100 words so that long and short
 * units compare.
 * @param {object[]} blocks
 * @returns {{ words: number, raw: Record<string, number>, per100: Record<string, number> }}
 */
export function textFeatures(blocks) {
  const prose = blocks.filter((b) => b.kind !== 'heading' && b.kind !== 'title');
  const text = prose.map((b) => b.text).join('\n');
  const words = Math.max(1, tokenize(text).length);
  const raw = {};
  for (const [name, patterns] of Object.entries(PATTERNS)) raw[name] = count(text, patterns);
  raw.years = new Set(text.match(YEAR) ?? []).size;
  raw.list = prose.filter((b) => b.kind === 'list').length;
  const per100 = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.round((v * 1000) / words) / 10]));
  return { words, raw, per100 };
}

function scoreKinds(per100) {
  return KINDS.map((kind, order) => {
    const weights = KIND_WEIGHTS[kind] ?? {};
    const score = Object.entries(weights).reduce((sum, [feature, w]) => sum + w * (per100[feature] ?? 0), 0);
    return { kind, score: Math.round(score * 100) / 100, order };
  }).sort((a, b) => b.score - a.score || a.order - b.order);
}

function grammarFor(f, ranked) {
  const top = ranked[0];
  if (f.raw.theorem >= 2 && f.per100.theorem >= 0.8) return 'proof';
  if (top.kind === 'argument' && f.raw.disagreement >= 3) return 'debate';
  if (top.kind === 'timeline' && f.raw.years >= 3) return 'narrative';
  if (top.kind === 'bench' && f.raw.parts >= 4 && f.raw.procedure >= 2) return 'construction';
  return 'inquiry';
}

/**
 * Propose a grammar and two or three instrument kinds for a unit.
 * @param {object[]} blocks the unit's blocks (see unitBlocks)
 * @returns {{ grammar: string, kinds: string[], scores: { kind: string, score: number }[], features: ReturnType<typeof textFeatures> }}
 */
export function choose(blocks) {
  const features = textFeatures(blocks);
  const ranked = scoreKinds(features.per100);
  const kinds = [];
  if (ranked[0].score > 0) kinds.push(ranked[0].kind);
  if (ranked[1].score > 0) kinds.push(ranked[1].kind);
  if (kinds.length === 2 && ranked[2].score >= THIRD_KIND_SHARE * ranked[0].score && ranked[2].score > 0) kinds.push(ranked[2].kind);
  for (const kind of FALLBACK_KINDS) if (kinds.length < 2 && !kinds.includes(kind)) kinds.push(kind);
  const grammar = grammarFor(features, ranked);
  // a grammar is only useful with the instrument that carries it
  const needs = { proof: 'proof', debate: 'argument', narrative: 'timeline', construction: 'bench' }[grammar];
  if (needs && !kinds.includes(needs)) kinds.splice(kinds.length === 3 ? 2 : kinds.length, 1, needs);
  return { grammar, kinds, scores: ranked.map(({ kind, score }) => ({ kind, score })), features };
}
