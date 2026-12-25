// authorLesson and authorCapstone: the whole authoring loop for one lesson.
//   prompt -> complete -> parse -> deterministic fixes -> validate
//   on faults: one repair call carrying only the faults and the failing fragments
//   still faulty and an escalation route is configured: one fresh call to the stronger model
//   otherwise: the deterministic draft, with the unmet request kept so it can be retried
// A lesson that passed is stored under a content hash (cache.js) so the same unit with the same
// settings is never paid for twice. Usage is returned so the app can show what a lesson cost.

import { LESSON_FORMAT } from '../ir/schema.js';
import { fixLesson } from '../ir/fix.js';
import { buildPrompt, buildCapstonePrompt, locateUnit, unitBlocks, PREFIX_VERSION } from './prompt.js';
import { complete, ProviderError, DEFAULT_MODELS, PRESETS } from './providers.js';
import { buildRepairPrompt, applyPatch } from './repair.js';
import { draftLesson, refuseApparatus } from './draft.js';
import { draftCapstone, checkCapstoneLesson } from './draft-capstone.js';
import { withScene } from './draft-scene.js';
import { cacheKey, cacheRead, cacheWrite, unitHash, sha256, canonical } from './cache.js';

export { buildPrompt, buildCapstonePrompt, choose, estimateTokens, systemPrompt, PREFIX_VERSION, BUDGET } from './prompt.js';
export { complete, completeAny, pastePrompt, ProviderError, PRESETS, DEFAULT_MODELS, PRICES, costOf, rateLimits, THINKING_HEADROOM, outputCap, worstCase } from './providers.js';
export { buildRepairPrompt, applyPatch } from './repair.js';
export { draftLesson, DraftError } from './draft.js';
export { draftCapstone, checkCapstoneLesson } from './draft-capstone.js';
export { draftScene, withScene, propFor } from './draft-scene.js';
export { sceneCatalogue, kernelSignature, rankKernels } from './scene-catalogue.js';
export { extractJson } from './json.js';
export { cacheKey, sha256 } from './cache.js';

/** Failures that must reach the caller instead of becoming a draft: the learner has to act. */
const SURFACE = new Set(['cancelled', 'paste-needed']);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The model a route will use, for the cache key. */
function modelOf(settings) {
  if (settings.model) return settings.model;
  if (settings.provider === 'anthropic' || settings.provider === 'byok') return DEFAULT_MODELS.anthropic;
  if (settings.provider === 'gemini') return DEFAULT_MODELS.gemini;
  if (settings.provider === 'paste') return 'paste';
  const preset = settings.provider === 'bridge' ? PRESETS.bridge : PRESETS[settings.preset];
  // A preset for models run on the reader's own computer (Ollama, LM Studio) has no default: which
  // models exist there is the reader's choice. Saying so beats failing later on an empty cache key.
  if (preset && !preset.model) throw new ProviderError('config', `Name the model to use. "${preset.name}" has no default, because it runs the models installed on your computer: enter the name of one of them (for Ollama, a name that "ollama list" prints)`);
  return preset?.model ?? 'unknown';
}

function tally() {
  const calls = [];
  return {
    calls,
    add(purpose, done) { calls.push({ purpose, provider: done.provider, model: done.model, usage: done.usage, cost: done.cost, truncated: done.truncated, cap: done.cap ?? null, requests: done.requests ?? 1 }); },
    total() {
      const sum = (pick) => calls.reduce((n, c) => n + (pick(c) ?? 0), 0);
      // calls: answers received; requests: what actually went over the wire (an endpoint that refuses response_format takes two for one answer)
      return { in: sum((c) => c.usage.in), out: sum((c) => c.usage.out), cached: sum((c) => c.usage.cached), calls: calls.length, requests: sum((c) => c.requests), cost: calls.some((c) => c.cost === null) ? null : sum((c) => c.cost) };
    },
  };
}

/** One model call, turned into a candidate lesson and its verdict. Provider failures are data here. */
async function attempt(request, settings, purpose, ctx) {
  let done;
  try {
    done = await complete(request, settings);
  } catch (err) {
    if (!(err instanceof ProviderError) || SURFACE.has(err.code)) throw err;
    return { lesson: null, ok: false, faults: [{ path: '', code: `provider-${err.code}`, message: err.message, fixable: false }], failed: true };
  }
  ctx.tally.add(purpose, done);
  return { ...ctx.judge(done.json, done.truncated), failed: false };
}

/** The loop shared by unit lessons and the capstone. */
async function run({ request, settings, judge, repairSource, draft }) {
  const ctx = { tally: tally(), judge };
  const finish = (lesson, origin, extra = {}) => ({ lesson, origin, usage: ctx.tally.total(), calls: ctx.tally.calls, faults: [], unmet: null, ...extra });
  let last = await attempt(request, settings, 'author', ctx);
  if (last.ok) return finish(last.lesson, 'model');
  if (last.lesson && !last.failed) {
    const repair = buildRepairPrompt({ lesson: last.lesson, faults: last.faults, source: repairSource });
    const before = last.lesson;
    const fixed = await attempt(repair, settings, 'repair', { tally: ctx.tally, judge: (json, truncated) => judge(applyPatch(before, json).lesson, truncated) });
    if (fixed.ok) return finish(fixed.lesson, 'repaired');
    if (fixed.lesson) last = fixed;
  }
  if (isObject(settings.escalate)) {
    const stronger = { ...settings, ...settings.escalate, escalate: undefined };
    const again = await attempt(request, stronger, 'escalate', ctx);
    if (again.ok) return finish(again.lesson, 'escalated');
    if (again.lesson || !last.lesson) last = again;
  }
  const fallback = draft();
  return finish(fallback.lesson, 'draft', { faults: fallback.faults, unmet: { request: { system: request.system, user: request.user, meta: request.meta }, faults: last.faults, lesson: last.lesson } });
}

/** A model's answer as a lesson: identity fields are ours to set, the rest is judged as written. */
function asLesson(json, meta) {
  const candidate = isObject(json) && isObject(json.lesson) && !Array.isArray(json.steps) ? json.lesson : json;
  if (!isObject(candidate)) return null;
  return { ...candidate, format: LESSON_FORMAT, id: meta.lessonId, unit: meta.unit };
}

const notALesson = { lesson: null, ok: false, faults: [{ path: '', code: 'type', message: 'The answer is not a lesson object', fixable: false }] };

/**
 * A cut-off answer is not accepted when the cut cost it anything a step, a view or a variable
 * points at (see cutInTail): whatever came after the cut (usually the claims) would be lost
 * without a trace.
 */
function truncatedFault(lesson) {
  const count = (list) => (Array.isArray(list) ? list.length : 0);
  return { path: '', code: 'truncated', fixable: false, message: `The answer was cut off by the output limit. It now has ${count(lesson.instruments)} instruments, ${count(lesson.steps)} steps and ${count(lesson.claims)} claims; supply what is missing (claims with anchors for the steps that state something) and keep the whole within the limit` };
}

/**
 * Did the cut fall after everything the lesson needs? True only when what survived validates
 * and no fix had to drop a reference or fill a missing field: then every step, instrument and
 * cited claim arrived whole, and only a trailing optional piece (a search intent, an uncited
 * claim) was lost. Refusing such an answer would pay for a second call to get nothing back.
 * @param {ReturnType<typeof fixLesson>} fixed
 * @returns {boolean}
 */
function cutInTail(fixed) {
  return fixed.ok && !fixed.applied.some((a) => a.code === 'ref-missing' || a.code === 'required');
}

/**
 * Author the lesson of one unit.
 * @param {object} input
 * @param {object} input.source SourceDoc
 * @param {object} input.outline mu-outline/1
 * @param {string} input.unitId
 * @param {import('./providers.js').Settings | null} [input.settings] null or provider "none": go straight to the draft
 * @param {{ cacheGet: Function, cachePut: Function } | null} [input.db] the store handle; without it nothing is cached
 * @param {string} [input.grammar] override the chooser
 * @param {string[]} [input.kinds] override the chooser
 * @param {boolean} [input.fresh] skip the cache read (a forced re-author); a good answer is still stored
 * @param {string[] | Record<string, object>} [input.props] the scene props that are built. A model's scene that is faulty, or uses a
 *   prop that is not built, never costs a repair call: the rule-drafted scene takes its place (draft-scene.js), or the lesson goes without
 * @returns {Promise<{ lesson: object, origin: 'cache'|'model'|'repaired'|'escalated'|'draft',
 *   usage: { in: number, out: number, cached: number, calls: number, cost: number | null },
 *   calls: object[], faults: object[], unmet: { request: object, faults: object[], lesson: object | null } | null, key: string | null }>}
 *   faults: what is still wrong with the returned lesson (empty unless even the draft is faulty);
 *   unmet: when the result is a draft, the request that was not met and why
 * @throws {ProviderError} only "cancelled", "paste-needed", and "config" when the chosen service has no default model and none was named
 * @throws {import('./draft.js').DraftError} the unit is front or back matter ("not-a-lesson"), or a draft was needed and the unit has too little text for one
 * @throws {RangeError} the outline has no such unit, the unit has no readable text, or an override names an unknown grammar or kind
 */
export async function authorLesson({ source, outline, unitId, settings = null, db = null, grammar, kinds, fresh = false, props }) {
  const draft = () => draftLesson({ source, outline, unitId, props });
  const zero = { in: 0, out: 0, cached: 0, calls: 0, requests: 0, cost: 0 };
  if (!settings || settings.provider === 'none') {
    const d = draft();
    return { lesson: d.lesson, origin: 'draft', usage: zero, calls: [], faults: d.faults, unmet: null, key: null };
  }
  const place = locateUnit(outline, unitId);
  refuseApparatus(place.unit, unitBlocks(source, place.unit)); // no call is paid for a reference list or a title page
  const request = buildPrompt({ source, outline, unitId, grammar, kinds });
  const key = await cacheKey({
    prefixVersion: PREFIX_VERSION, schemaVersion: LESSON_FORMAT, model: modelOf(settings),
    unitHash: await unitHash(unitBlocks(source, place.unit), place.unit),
    options: { grammar: request.meta.grammar, kinds: request.meta.kinds, source: source.hash ?? '' },
  });
  const judge = (json, truncated) => {
    const answered = asLesson(json, request.meta);
    if (!answered) return notALesson;
    const { lesson } = withScene(answered, { props });
    const fixed = fixLesson(lesson, { source, outline, ...(props ? { props } : {}) });
    if (truncated && !cutInTail(fixed)) return { lesson: fixed.lesson, ok: false, faults: [truncatedFault(fixed.lesson), ...fixed.faults] };
    return { lesson: fixed.lesson, ok: fixed.ok, faults: fixed.faults };
  };
  if (!fresh) {
    const hit = await cacheRead(db, key);
    if (isObject(hit) && judge(hit, false).ok) return { lesson: hit, origin: 'cache', usage: zero, calls: [], faults: [], unmet: null, key };
  }
  const result = await run({ request, settings, judge, repairSource: source, draft });
  if (result.origin !== 'draft') await cacheWrite(db, key, result.lesson);
  return { ...result, key };
}

/**
 * Author the capstone: one call for the final statechart lesson covering every unit, from unit
 * titles, keyphrases and each lesson's instruments.
 * @param {object} input
 * @param {object} input.source SourceDoc
 * @param {object} input.outline mu-outline/1
 * @param {Record<string, object>} [input.lessons] authored lessons by unit id
 * @param {import('./providers.js').Settings | null} [input.settings]
 * @param {{ cacheGet: Function, cachePut: Function } | null} [input.db]
 * @param {boolean} [input.fresh]
 * @returns {ReturnType<typeof authorLesson>}
 */
export async function authorCapstone({ source, outline, lessons = {}, settings = null, db = null, fresh = false, props }) {
  const draft = () => draftCapstone({ source, outline });
  const zero = { in: 0, out: 0, cached: 0, calls: 0, requests: 0, cost: 0 };
  if (!settings || settings.provider === 'none') {
    const d = draft();
    return { lesson: d.lesson, origin: 'draft', usage: zero, calls: [], faults: d.faults, unmet: null, key: null };
  }
  const request = buildCapstonePrompt({ source, outline, lessons });
  const key = await cacheKey({ prefixVersion: PREFIX_VERSION, schemaVersion: LESSON_FORMAT, model: modelOf(settings), unitHash: await sha256(canonical(request.user)), options: { capstone: true, source: source.hash ?? '' } });
  const judge = (json, truncated) => {
    const answered = asLesson(json, request.meta);
    if (!answered) return notALesson;
    const { lesson } = withScene(answered, { props });
    const checked = checkCapstoneLesson(lesson, { source, outline });
    return truncated ? { ...checked, ok: false, faults: [truncatedFault(checked.lesson), ...checked.faults] } : checked;
  };
  if (!fresh) {
    const hit = await cacheRead(db, key);
    if (isObject(hit) && judge(hit, false).ok) return { lesson: hit, origin: 'cache', usage: zero, calls: [], faults: [], unmet: null, key };
  }
  const result = await run({ request, settings, judge, repairSource: source, draft });
  if (result.origin !== 'draft') await cacheWrite(db, key, result.lesson);
  return { ...result, key };
}
