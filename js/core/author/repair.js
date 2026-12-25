// One repair call that carries only the faults and the failing fragments (SPEC section 9).
// The model does not see the catalogue or the unit again: it gets each fault as "path [code]
// message", the smallest enclosing piece of its own lesson for each, the cited block for a quote
// that did not match, and the shape of an instrument kind only when that instrument is at fault.
// It answers with a patch: [{ path, value } | { path, remove: true }]. The patch is applied to a
// copy, deterministic fixes run again, and the validator decides.

import { catalogue, LIMITS, KINDS } from '../ir/schema.js';
import { BUDGET, estimateTokens } from './prompt.js';

const MAX_FAULTS = 24;
const BLOCK_CHARS = 900;
const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
const QUOTE_CODES = new Set(['quote-mismatch', 'anchor-block', 'quote-short', 'anchor-missing']);

const REPAIR_SYSTEM = [
  'You repair one lesson (mu-lesson/1) for Memorialium Universalium that failed validation. You are shown only the faults and the failing fragments of the lesson. Change as little as possible.',
  'Answer with one JSON object and nothing else: { "patch": [ { "path": "<path>", "value": <new value> } ] }',
  'Rules',
  '- path is written like the fault paths: steps[2].say, instruments[0].edges[3].guard, claims[1].anchor.',
  '- value replaces whatever is at the path (any JSON value). { "path": ..., "remove": true } deletes it. To append to a list use the index one past its end.',
  '- Replace the smallest thing that fixes the fault; replace a whole fragment only when several of its fields change.',
  '- A quote is copied character for character from the block shown. If the document does not say it, set the claim\'s basis to "author" and remove its anchor.',
  `- say is at most ${LIMITS.sayWords} words. One step asks kind "predict" with confidence true and no reveal; a later step has reveal.`,
  '- Never write a URL, DOI, coordinate, colour or code. Ids you add are short ASCII and unused.',
  '- The engine computes reachability, breaks, acceptance and order: when a fault says your expectation disagrees with the computation, change the model or the expectation so they agree with the document.',
].join('\n');

const clone = (value) => JSON.parse(JSON.stringify(value));
const isObject = (v) => v !== null && typeof v === 'object';

/**
 * Turn a path such as "instruments[0].vars.C1.orient.min" into segments, resolved against the
 * document so that keys containing dots are found. The last segment may name something that does
 * not exist yet.
 * @param {unknown} root
 * @param {string} text
 * @returns {(string | number)[] | null} null when the path cannot be followed or names an unsafe key
 */
export function resolvePath(root, text) {
  if (typeof text !== 'string') return null;
  const segments = [];
  let cur = root;
  let rest = text.trim();
  while (rest !== '') {
    const index = /^\[(\d+)\]\.?/.exec(rest);
    if (index) {
      segments.push(Number(index[1]));
      cur = Array.isArray(cur) ? cur[Number(index[1])] : undefined;
      rest = rest.slice(index[0].length);
      continue;
    }
    const plain = /^[^.[\]]+/.exec(rest);
    if (!plain) return null;
    // prefer the longest existing key that the rest starts with ("C1.orient" before "C1")
    const keys = isObject(cur) && !Array.isArray(cur) ? Object.keys(cur).filter((k) => rest === k || rest.startsWith(`${k}.`) || rest.startsWith(`${k}[`)).sort((a, b) => b.length - a.length) : [];
    const key = keys[0] ?? plain[0];
    if (UNSAFE.has(key)) return null;
    segments.push(key);
    cur = isObject(cur) && Object.hasOwn(cur, key) ? cur[key] : undefined;
    rest = rest.slice(key.length).replace(/^\./, '');
  }
  return segments.length > 0 ? segments : null;
}

const valueAt = (root, segments) => segments.reduce((cur, seg) => (isObject(cur) && Object.hasOwn(cur, seg) ? cur[seg] : undefined), root);
const pathText = (segments) => segments.reduce((acc, seg) => (typeof seg === 'number' ? `${acc}[${seg}]` : acc === '' ? seg : `${acc}.${seg}`), '');

/** The smallest self-contained piece of the lesson around a fault. */
function fragmentPath(segments) {
  const [head, second] = segments;
  if (head === 'instruments' && typeof second === 'number') {
    if (segments.length >= 4 && typeof segments[3] === 'number') return segments.slice(0, 4);
    if (segments[2] === 'epistemic') return segments.slice(0, 3);
    return segments.slice(0, 2);
  }
  if (typeof second === 'number') return segments.slice(0, 2);
  return segments.slice(0, 1);
}

/** The step list is too large to resend; a fault about it as a whole gets its skeleton. */
function skeleton(lesson) {
  return (lesson.steps ?? []).map((s) => `${s?.id}: phase ${s?.phase}${s?.ask ? `, asks ${s.ask.kind}` : ''}${s?.reveal ? `, reveal ${s.reveal}` : ''}, shows ${s?.show?.ref}`).join('\n');
}

/**
 * The fragments a repair needs, deduplicated and held to a token budget.
 * @param {object} lesson
 * @param {{ path: string }[]} faults
 * @param {number} [budget]
 * @returns {{ fragments: { path: string, text: string }[], dropped: number }}
 */
export function fragmentsFor(lesson, faults, budget = BUDGET.repairTokens) {
  const wanted = new Map();
  for (const f of faults) {
    const segments = resolvePath(lesson, f.path);
    if (!segments) continue;
    const at = fragmentPath(segments);
    wanted.set(pathText(at), at);
  }
  const paths = [...wanted.keys()].sort((a, b) => a.length - b.length);
  const kept = paths.filter((p) => !paths.some((q) => q !== p && (p.startsWith(`${q}.`) || p.startsWith(`${q}[`))));
  const fragments = [];
  let used = 0;
  let dropped = 0;
  for (const path of kept) {
    const value = valueAt(lesson, wanted.get(path));
    const text = path === 'steps' ? skeleton(lesson) : value === undefined ? '(missing)' : JSON.stringify(value);
    const cost = estimateTokens(text);
    if (used + cost > budget && fragments.length > 0) { dropped += 1; continue; }
    used += cost;
    fragments.push({ path, text });
  }
  return { fragments, dropped };
}

function citedBlocks(lesson, faults, source) {
  const lines = [];
  const seen = new Set();
  for (const f of faults) {
    if (!QUOTE_CODES.has(f.code)) continue;
    const segments = resolvePath(lesson, f.path);
    const claim = segments && segments[0] === 'claims' ? lesson.claims?.[segments[1]] : null;
    const index = claim?.anchor?.block;
    const block = (source?.blocks ?? []).find((b) => b?.i === index);
    if (!block || seen.has(index)) continue;
    seen.add(index);
    const text = String(block.text).replace(/\s+/g, ' ').trim();
    lines.push(`[${block.i} | ${source.unit === 'slide' ? 'slide' : 'page'} ${block.loc} | ${block.kind}] ${text.length > BLOCK_CHARS ? `${text.slice(0, BLOCK_CHARS)} [cut]` : text}`);
  }
  return lines;
}

function faultyKinds(lesson, faults) {
  const kinds = new Set();
  for (const f of faults) {
    const segments = resolvePath(lesson, f.path);
    if (segments?.[0] !== 'instruments' || typeof segments[1] !== 'number' || segments[2] === 'epistemic') continue;
    const kind = lesson.instruments?.[segments[1]]?.kind;
    if (KINDS.includes(kind)) kinds.add(kind);
  }
  return KINDS.filter((k) => kinds.has(k));
}

/**
 * Build the repair request.
 * @param {{ lesson: object, faults: { path: string, code: string, message: string }[], source?: object }} input
 * @returns {{ system: string, user: string, schema: null, maxTokens: number, meta: { faults: number, fragments: number, tokens: { system: number, user: number } } }}
 */
export function buildRepairPrompt({ lesson, faults, source }) {
  if (!isObject(lesson) || !Array.isArray(faults) || faults.length === 0) throw new TypeError('buildRepairPrompt: a lesson and at least one fault are needed');
  const shown = faults.slice(0, MAX_FAULTS);
  const kinds = faultyKinds(lesson, shown);
  const system = kinds.length > 0 ? `${REPAIR_SYSTEM}\n\nShape of the instrument kinds at fault:\n${catalogue(kinds, { shared: false })}` : REPAIR_SYSTEM;
  const { fragments, dropped } = fragmentsFor(lesson, shown);
  const blocks = citedBlocks(lesson, shown, source);
  const ids = (list) => (Array.isArray(list) ? list.map((x) => x?.id).filter((x) => typeof x === 'string').join(', ') : '');
  const user = [
    `LESSON ${lesson.id ?? '(no id)'}, grammar ${lesson.grammar ?? '(none)'}. Step ids: ${ids(lesson.steps) || 'none'}. Claim ids: ${ids(lesson.claims) || 'none'}. Instruments: ${(lesson.instruments ?? []).map((i, k) => `[${k}] ${i?.id} (${i?.kind})`).join(', ') || 'none'}.`,
    '',
    `FAULTS${faults.length > shown.length ? ` (the first ${shown.length} of ${faults.length})` : ''}`,
    ...shown.map((f, i) => `${i + 1}. ${f.path || '(lesson)'} [${f.code}] ${String(f.message).replace(/\s+/g, ' ')}`),
    '',
    `FRAGMENTS${dropped > 0 ? ` (${dropped} more did not fit; fix what is shown)` : ''}`,
    ...fragments.map((fr) => `${fr.path} = ${fr.text}`),
    // a cut-off answer has no failing fragment: show what survived, in outline
    ...(shown.some((f) => f.code === 'truncated') && !fragments.some((fr) => fr.path === 'steps') ? [`steps (outline) = ${skeleton(lesson)}`] : []),
    ...(blocks.length > 0 ? ['', 'BLOCKS cited by the claims at fault', ...blocks] : []),
  ].join('\n');
  return { system, user, schema: null, maxTokens: BUDGET.outputTokens, meta: { faults: shown.length, fragments: fragments.length, tokens: { system: estimateTokens(system), user: estimateTokens(user) } } };
}

function parentOf(root, segments) {
  let cur = root;
  for (let i = 0; i < segments.length - 1; i += 1) {
    if (!isObject(cur) || !Object.hasOwn(cur, segments[i])) return null;
    cur = cur[segments[i]];
  }
  return isObject(cur) ? cur : null;
}

/** Deletions run last and from the back, so removing one list item never shifts another. */
const laterFirst = (a, b) => {
  for (let i = 0; i < Math.min(a.at.length, b.at.length); i += 1) {
    if (a.at[i] === b.at[i]) continue;
    return typeof a.at[i] === 'number' && typeof b.at[i] === 'number' ? b.at[i] - a.at[i] : 0;
  }
  return b.at.length - a.at.length;
};

/**
 * Apply a model's repair answer to a copy of the lesson.
 * @param {object} lesson
 * @param {unknown} answer { patch: [...] }, a bare list of edits, or a whole replacement lesson
 * @returns {{ lesson: object, applied: string[], rejected: { path: string, why: string }[] }}
 */
export function applyPatch(lesson, answer) {
  if (isObject(answer) && !Array.isArray(answer) && typeof answer.format === 'string' && Array.isArray(answer.steps)) return { lesson: clone(answer), applied: ['(whole lesson)'], rejected: [] };
  const edits = Array.isArray(answer) ? answer : isObject(answer) && Array.isArray(answer.patch) ? answer.patch : null;
  if (!edits) return { lesson: clone(lesson), applied: [], rejected: [{ path: '', why: 'the answer has no patch list' }] };
  const next = clone(lesson);
  const applied = [];
  const rejected = [];
  const ready = [];
  for (const edit of edits) {
    const path = isObject(edit) ? edit.path : undefined;
    const at = resolvePath(next, path);
    if (!at) { rejected.push({ path: String(path), why: 'the path cannot be followed' }); continue; }
    if (edit.remove !== true && edit.value === undefined) { rejected.push({ path, why: 'neither value nor remove was given' }); continue; }
    ready.push({ path, at, remove: edit.remove === true, value: edit.value });
  }
  for (const edit of [...ready.filter((e) => !e.remove), ...ready.filter((e) => e.remove).sort(laterFirst)]) {
    const parent = parentOf(next, edit.at);
    const last = edit.at[edit.at.length - 1];
    if (!parent) { rejected.push({ path: edit.path, why: 'nothing exists above this path' }); continue; }
    if (Array.isArray(parent) && (typeof last !== 'number' || last > parent.length)) { rejected.push({ path: edit.path, why: 'not an index of this list' }); continue; }
    if (!edit.remove) parent[last] = clone(edit.value);
    else if (Array.isArray(parent)) parent.splice(last, 1);
    else delete parent[last];
    applied.push(edit.path);
  }
  return { lesson: next, applied, rejected };
}
