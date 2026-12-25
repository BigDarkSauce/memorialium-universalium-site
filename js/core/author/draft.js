// draftLesson: a lesson with no model at all. From the unit's own text it builds something valid,
// honest and modest: a process plate whose stages are sentences of the document in the document's
// order (marked as a real sequence only when the text marks one), a two-column comparison only
// when a sentence itself draws one, cloze questions made from the unit's own sentences, and one
// prediction before a reveal. Every claim is a verified quote; the epistemic card says plainly
// that this is a deterministic draft. It is the fallback when no provider is configured or an
// authored lesson cannot be repaired, and it must pass validateLesson on any unit with text.

import { LESSON_FORMAT, LIMITS } from '../ir/schema.js';
import { fixLesson } from '../ir/fix.js';
import { stream } from '../util/rng.js';
import { locateUnit, unitBlocks } from './features.js';
import { isApparatus } from '../ir/units.js';
import { statements, withoutListings, citationShare, marksSequence, oneSequence, namesCycle, closesCycle, clozeOf, contentWords, wordCounts, simile, hedged, plausibleOption, sameCase, definedTerm, label, capitalise, speaker, optionSize } from './draft-text.js';
import { scriptOf } from '../util/text.js';
import { withScene } from './draft-scene.js';

const MAX_STAGES = 6;
/** How many of the unit's most frequent words (and, apart from them, terms of ideographs) join the pool of wrong options. */
const POOL_WORDS = 12;
const MIN_MARKED = 3;
/** A unit of at least this many entries, most of them citations, is a reference list. */
const MIN_CITED = 3;
const CITED_SHARE = 0.6;

/** Thrown when a unit has too little text to quote or to ask about. `code`: "unit-empty" | "no-question". */
export class DraftError extends Error {
  /** @param {string} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.name = 'DraftError';
    this.code = code;
  }
}

const spread = (items, n) => (items.length <= n ? items : Array.from({ length: n }, (_, i) => items[Math.round((i * (items.length - 1)) / (n - 1))]));

/**
 * Which statements become stages: the ones the text marks as a sequence, else one per block.
 * Full statements are preferred to fragments whenever there are enough of them (captions are no statements at all).
 */
function pickStages(every) {
  const strong = every.filter((s) => s.strong);
  const all = strong.length >= MIN_MARKED ? strong : every;
  const marked = all.filter((s) => marksSequence(s.text));
  if (marked.length >= MIN_MARKED && oneSequence(marked.map((s) => s.text))) return { stages: spread(marked, MAX_STAGES), sequence: true };
  const firstOfBlock = all.filter((s, i) => i === 0 || all[i - 1].block !== s.block);
  const pool = firstOfBlock.length >= 3 ? firstOfBlock : all;
  return { stages: spread(pool, MAX_STAGES), sequence: false };
}

function stageLabels(stages, keyphrases) {
  const used = new Set();
  return stages.map((s, i) => {
    const firstWords = `${s.text.split(/\s+/).slice(0, 6).join(' ').replace(/[.,;:!?…]+$/, '')}…`;
    const named = clozeOf(s.text, keyphrases);
    const options = s.text.length <= LIMITS.labelChars ? [s.text] :[definedTerm(s.text), named && named.from === 'keyphrase' ? named.term : null, firstWords];
    let text = options.filter(Boolean).map((o) => capitalise(label(o))).find((o) => !used.has(o.toLowerCase())) ?? capitalise(label(firstWords));
    if (used.has(text.toLowerCase())) text = label(`${i + 1}. ${text}`);
    used.add(text.toLowerCase());
    return text;
  });
}

/**
 * A multiple-choice question that leaves one term out of a sentence of the document. A sentence
 * that was cut short is never asked about: its gap could not be "the document's sentence".
 * Wrong options are phrases of the unit that could fill the gap: of the same length in words
 * where there are such, never link debris, never words the sentence already shows, and all in
 * the case of the right one.
 */
function clozeAsk(kind, statement, ctx, promptKey) {
  if (statement.clipped) return null;
  const cloze = clozeOf(statement.text, ctx.keyphrases, ctx.title, ctx.counts);
  if (!cloze) return null;
  const right = cloze.term.toLowerCase();
  const inSentence = statement.text.toLowerCase();
  // of the answer's script, and of its length where the unit has such phrases
  const shuffled = ctx.rnd.fork(`ask/${statement.order}`).shuffle(ctx.pool).filter((c) => plausibleOption(c, statement.text, cloze.term));
  const ranked = [...shuffled.filter((c) => optionSize(c) === optionSize(cloze.term)), ...shuffled.filter((c) => optionSize(c) !== optionSize(cloze.term))];
  const seen = new Set([right]);
  const wrong = [];
  for (const candidate of ranked) {
    const low = candidate.toLowerCase();
    if (seen.has(low) || inSentence.includes(low) || right.includes(low) || low.includes(right)) continue;
    seen.add(low);
    wrong.push(candidate);
    if (wrong.length === 2) break;
  }
  if (wrong.length === 0) return null;
  const options = ctx.rnd.fork(`order/${statement.order}`).shuffle([cloze.term, ...sameCase(cloze.term, wrong)]);
  return {
    kind, prompt: ctx.t(promptKey, { cloze: cloze.cloze }),
    options: options.map((text) => ({ text, why: text === cloze.term ? ctx.t('right') : ctx.t('wrong', { term: cloze.term }) })),
    answer: options.indexOf(cloze.term), ...(kind === 'predict' ? { confidence: true } : {}),
  };
}

function wrongOptionPool(text, stages, place, counts) {
  const terms = stages.map((s) => clozeOf(s.text, place.unit.keyphrases ?? [], place.unit.title, counts)?.term).filter(Boolean);
  // a neighbour that is a reference list or a title page lends no terms: its keyphrases are names and link debris
  const near = [place.before, place.after].filter((u) => u && !isApparatus(u)).flatMap((u) => u.keyphrases ?? []);
  const common = contentWords(text);
  const written = (x) => scriptOf(x) === 'cjk';
  const long = (x) => typeof x === 'string' && x.trim().length >= (written(x) ? 2 : 3);
  return [...new Set([...terms, ...(place.unit.keyphrases ?? []), ...near, ...common.filter((x) => !written(x)).slice(0, POOL_WORDS), ...common.filter(written).slice(0, POOL_WORDS)].filter(long))];
}

function processPlate(ctx, stages, labels, sequence, total) {
  const { t } = ctx;
  const loop = sequence && stages.length >= 3 && namesCycle(`${ctx.title} ${stages.map((s) => s.text).join(' ')}`) && closesCycle(stages[stages.length - 1].text);
  const nodes = stages.map((s, i) => ({ id: `n${i + 1}`, label: labels[i], claims: [`k${i + 1}`] }));
  const edges = stages.slice(1).map((_, i) => ({ id: `e${i + 1}`, from: `n${i + 1}`, to: `n${i + 2}`, label: sequence ? t('then') : t('next') }));
  if (loop) edges.push({ id: `e${stages.length}`, from: `n${stages.length}`, to: 'n1', label: t('again') });
  const simplifications = [sequence ? t('simplifySteps') : t('simplifyOrder')];
  if (total > stages.length) simplifications.push(t('simplifyCount', { shown: stages.length, total }));
  if (stages.some((s) => s.clipped)) simplifications.push(t('excerptNote'));
  return {
    id: 'plate', kind: 'process', title: label(t('plateTitle', { title: ctx.title })),
    epistemic: {
      represents: t('plateRepresents'), question: t('plateQuestion'), assumptions: [t('assumeQuote')], simplifications,
      behaviour: 'illustrative', establishes: [t('establishes')], cannot: [t('cannotExplain'), t('cannotJudge')], check: ctx.cardAsk,
    },
    nodes, edges, layout: loop ? 'ring' : sequence ? 'layered' : 'stack',
  };
}

/**
 * A sentence of the unit that itself likens one named thing to another, whole and without taking
 * the likeness back. The draft only quotes it. It draws no comparison plate: which relations
 * carry over and where the likeness breaks is exactly what a rule cannot read off one sentence,
 * and the plate it used to draw invented both sides' behaviour and reported it as carrying over.
 */
function comparison(all) {
  return all.find((s) => {
    if (s.clipped || !s.strong || hedged(s.text)) return false;
    const found = simile(s.text);
    return Boolean(found) && found.subject !== null;
  }) ?? null;
}

/** The one claim a draft makes of its own: that it is a draft. The steps that speak for the lesson cite it. */
const OWN_CLAIM = 'kd';
/** What a stage says and claims: the quote, marked as an excerpt when the sentence was cut. */
const spoken = (t, s) => (s.clipped ? t('excerpt', { text: s.text }) : s.text);

const viewOf = (i, extra = {}) => ({
  reveal: [...Array.from({ length: i + 1 }, (_, k) => `n${k + 1}`), ...Array.from({ length: i }, (_, k) => `e${k + 1}`)],
  focus: [`n${i + 1}`], frame: i === 0 ? 'overview' : 'component', ...(i > 0 ? { play: { path: [`e${i}`] } } : {}), ...extra,
});

/** The steps that walk the stages, with the prediction placed before stage `p` is shown. */
function stageSteps(ctx, stages, labels, p, predict) {
  const { t } = ctx;
  const steps = [];
  const show = (view) => ({ ref: 'plate', view });
  const hidden = { reveal: [...Array.from({ length: p }, (_, k) => `n${k + 1}`), ...Array.from({ length: Math.max(0, p - 1) }, (_, k) => `e${k + 1}`)], frame: 'overview' };
  if (p === 0) steps.push({ phase: 'orientation', title: t('introTitle'), say: t('intro'), show: show({ reveal: [], frame: 'overview' }), claims: [OWN_CLAIM] });
  stages.forEach((s, i) => {
    const base = { title: label(labels[i]), say: spoken(t, s), show: show(viewOf(i)), claims: [`k${i + 1}`] };
    if (i === p) {
      steps.push({ phase: 'prediction', title: t('predictTitle'), say: t('predictSay'), show: show(hidden), ask: predict, claims: [OWN_CLAIM] });
      steps.push({ phase: 'explanation', ...base, reveal: 'rule' });
      return;
    }
    const ask = i > p && (i - p) % 2 === 0 ? clozeAsk('check', s, ctx, 'checkPrompt') : null;
    steps.push({ phase: i < p ? 'orientation' : 'inspection', ...base, ...(ask ? { ask } : {}) });
  });
  return steps;
}

function closingSteps(ctx, term) {
  const { t } = ctx;
  const all = { ref: 'plate', view: { reveal: 'all', frame: 'overview' } };
  return [
    { phase: 'reflection', title: t('reflectTitle'), say: t('reflect'), show: all, claims: [OWN_CLAIM] },
    { phase: 'transfer', title: t('transferTitle'), say: t('transfer', { term }), show: all, reveal: 'transfer', claims: [OWN_CLAIM] },
  ];
}

/**
 * Choose the stage to predict: the second when it can be asked about, else the first that can.
 * A stage whose gap is a term the unit defines or keeps as a keyphrase is preferred to one whose
 * gap is just a frequent word.
 */
function choosePrediction(ctx, stages) {
  const byPlace = [1, 0, ...stages.map((_, i) => i).filter((i) => i > 1)].filter((i) => i < stages.length);
  const named = (i) => { const c = clozeOf(stages[i].text, ctx.keyphrases, ctx.title, ctx.counts); return Boolean(c) && c.from !== 'word'; };
  const order = [...byPlace.filter(named), ...byPlace.filter((i) => !named(i))];
  for (const i of order) {
    const ask = clozeAsk('predict', stages[i], ctx, 'predictPrompt');
    if (ask) return { p: i, predict: ask };
  }
  throw new DraftError('no-question', `Unit "${ctx.unitId}" has too few distinct terms to ask a question about its own sentences`);
}

function intentsOf(keyphrases) {
  const k = (keyphrases ?? []).filter((x) => typeof x === 'string' && /\p{L}{3}/u.test(x) && !/[/:]/.test(x));
  if (k.length === 0) return [];
  return [{ kind: 'encyclopedia', query: k[0] }, ...(k.length > 1 ? [{ kind: 'journal', query: `${k[0]} ${k[1]}` }] : [])];
}

/**
 * Refuse a unit that is not something to teach: front or back matter (by the segmenter's role
 * or by its title), or a unit most of whose entries are citations. No lesson is authored for
 * these, by rule or by a model.
 * @param {{ id: string, title?: string, role?: string }} unit
 * @param {object[]} blocks the unit's blocks
 * @throws {DraftError} code "not-a-lesson"
 */
export function refuseApparatus(unit, blocks) {
  if (isApparatus(unit)) throw new DraftError('not-a-lesson', `Unit "${unit.id}" (${unit.title || 'untitled'}) is front or back matter of the document, such as a title page or a reference list; there is nothing in it to teach`);
  const cited = citationShare(blocks);
  if (cited.cited >= MIN_CITED && cited.cited / cited.total >= CITED_SHARE) throw new DraftError('not-a-lesson', `Unit "${unit.id}" (${unit.title || 'untitled'}) is mostly a list of references (${cited.cited} of its ${cited.total} entries); there is nothing in it to teach`);
}

/**
 * Build a lesson for one unit without any model.
 * @param {{ source: object, outline: object, unitId: string, props?: string[] | Record<string, object> }} input props: the scene
 *   props that are built; the lesson's scene (draft-scene.js) uses no other. Without it every prop of the registry may be used
 * @returns {{ lesson: object, ok: boolean, faults: import('../ir/shape.js').Fault[] }} ok is the
 *   verdict of validateLesson on the returned lesson (after its deterministic fixes). The lesson
 *   carries a scene when at least two things its sentences name have a prop; otherwise none
 * @throws {DraftError} the unit is front or back matter ("not-a-lesson"), has no quotable sentence, or too few terms for a question
 * @throws {RangeError} the outline has no such unit
 */
export function draftLesson({ source, outline, unitId, props }) {
  const place = locateUnit(outline, unitId);
  const blocks = unitBlocks(source, place.unit);
  refuseApparatus(place.unit, blocks);
  const deck = source.unit === 'slide' || source.meta?.deck === true;
  const all = statements(deck ? withoutListings(blocks) : blocks);
  if (all.length === 0) throw new DraftError('unit-empty', `Unit "${unitId}" has no sentence long enough to quote`);
  const lessonId = `l-${unitId}`;
  const { stages, sequence } = pickStages(all);
  const keyphrases = place.unit.keyphrases ?? [];
  const text = all.map((s) => s.text).join(' ');
  const counts = wordCounts(text);
  const ctx = { unitId, title: label(place.unit.title || unitId, 90), keyphrases, counts, t: speaker(source.lang), rnd: stream(`${lessonId}/draft`), pool: wrongOptionPool(text, stages, place, counts), cardAsk: null };
  const { p, predict } = choosePrediction(ctx, stages);
  const { confidence: _unused, ...asCheck } = predict;
  ctx.cardAsk = clozeAsk('check', stages[p === 0 && stages.length > 1 ? 1 : 0], ctx, 'checkPrompt') ?? { ...asCheck, kind: 'check' };

  const labels = stageLabels(stages, keyphrases);
  const quoted = (id, s) => ({ id, text: spoken(ctx.t, s), basis: 'document', anchor: { block: s.block, loc: s.loc, quote: s.text } });
  const claims = stages.map((s, i) => quoted(`k${i + 1}`, s));
  const instruments = [processPlate(ctx, stages, labels, sequence, all.length)];
  const steps = stageSteps(ctx, stages, labels, p, predict);

  // a comparison the document draws is quoted as it stands, on the same plate, and only when it is not already a stage
  const likeness = comparison(all);
  if (likeness && !stages.includes(likeness)) {
    const claimId = `k${claims.length + 1}`;
    claims.push(quoted(claimId, likeness));
    steps.push({ phase: 'inspection', title: ctx.t('simileTitle'), say: likeness.text, show: { ref: 'plate', view: { reveal: 'all', frame: 'overview' } }, claims: [claimId] });
  }
  claims.push({ id: OWN_CLAIM, text: ctx.t('draftClaim'), basis: 'author' });
  steps.push(...closingSteps(ctx, ctx.title));
  const numbered = steps.slice(0, LIMITS.steps[1]).map((step, i) => ({ id: `s${i + 1}`, ...step }));
  const intents = intentsOf(keyphrases);
  const lesson = {
    format: LESSON_FORMAT, id: lessonId, unit: unitId, title: ctx.title, grammar: 'inquiry',
    question: ctx.t('question', { title: ctx.title }),
    hook: { kind: 'gap', text: ctx.t('hook'), resolvedIn: numbered.find((s) => s.reveal === 'rule').id },
    instruments, steps: numbered, claims, ...(intents.length ? { intents } : {}),
  };
  const fixed = fixLesson(lesson, { source, outline });
  if (!fixed.ok) return { lesson: fixed.lesson, ok: false, faults: fixed.faults };
  return { lesson: withScene(fixed.lesson, { props, loose: true }).lesson, ok: true, faults: [] };
}
