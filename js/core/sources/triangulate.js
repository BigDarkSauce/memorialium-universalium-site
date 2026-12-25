// Retrieval-first grounding (research note 07, A.5).
//   plan    intents (kind + query) and the identifiers the document itself prints become a short
//           list of adapter calls: DOI lookups before searches, at most 6 requests over 4 hosts
//   ground  runs the plan, hosts in parallel and calls to one host in turn; a failing adapter is
//           an empty lane and the lesson is unaffected
//   triangulate  a claim is "corroborated" only when two records from different index families,
//           at tiers 1 to 3, agree on a deterministic key (same DOI, same Wikidata id, same
//           normalised title). Crossref, OpenAlex and Europe PMC are one family. Discussion,
//           video, code and web records never count as support; they get their own lane.
// No model is involved anywhere here, and no model output other than the intent's two short
// strings reaches a request.

import { ADAPTERS, runAdapter, createBudget } from './adapters.js';
import { cleanDoi, titleKey, NEVER_SUPPORT } from './records.js';

/** Which adapter operations serve an intent kind, best first. */
const ROUTES = Object.freeze({
  journal: [['crossref', 'search'], ['europepmc', 'search']],
  preprint: [['europepmc', 'preprints'], ['datacite', 'search']],
  encyclopedia: [['wikipedia', 'search']],
  archive: [['archive', 'search']],
  discussion: [['hn', 'search'], ['bluesky', 'search']],
  code: [['github', 'search'], ['stackexchange', 'search']],
  video: [], // nothing keyless can search video; a learner-supplied URL is validated instead
});
const DEFAULT_ROUTE = [['wikipedia', 'search'], ['crossref', 'search']];
const MAX_INTENTS = 3;
const MAX_DOIS = 2;
const BANNED_QUERY = /https?:\/\/|www\.|doi\.org|\b10\.\d{4,9}\//i;

const DOI_IN_TEXT = /\b10\.\d{4,9}\/[^\s"<>]+/gi;
const ARXIV_IN_TEXT = /\barxiv:\s*(\d{4}\.\d{4,5})(?:v\d+)?/gi;

/**
 * Identifiers the document itself prints (its reference list, its footnotes). These are the only
 * DOIs ever looked up: a model never supplies one.
 * @param {object[]} blocks
 * @returns {{ dois: string[], arxiv: string[] }}
 */
export function documentIdentifiers(blocks) {
  const text = (Array.isArray(blocks) ? blocks : []).map((b) => (typeof b?.text === 'string' ? b.text : '')).join('\n');
  const dois = [...new Set((text.match(DOI_IN_TEXT) ?? []).map(cleanDoi).filter(Boolean))];
  const arxiv = [...new Set([...text.matchAll(ARXIV_IN_TEXT)].map((m) => m[1]))];
  return { dois, arxiv };
}

/** Intents as the lesson may state them: a known shape, a short query, nothing link-like. */
function cleanIntents(intents) {
  const out = [];
  for (const intent of Array.isArray(intents) ? intents : []) {
    const kind = typeof intent?.kind === 'string' ? intent.kind.trim().toLowerCase() : '';
    const query = typeof intent?.query === 'string' ? intent.query.replace(/\s+/g, ' ').trim() : '';
    if (!kind || query.length < 3 || query.length > 160 || BANNED_QUERY.test(query)) continue;
    out.push({ kind, query });
    if (out.length === MAX_INTENTS) break;
  }
  return out;
}

/**
 * @typedef {{ adapter: string, op: string, arg: string, host: string, intent: number | null, why: 'document-doi'|'document-arxiv'|'intent'|'video-url' }} Task
 */

/**
 * Decide which calls to make within the budget. Order: identifiers printed in the document, the
 * learner's video URLs, then each intent's best adapter, then second adapters while budget lasts.
 * @param {{ intents?: object[], dois?: string[], arxiv?: string[], videoUrls?: string[], requests?: number, hosts?: number }} input
 * @returns {{ tasks: Task[], skipped: { intent: number | null, why: string }[] }}
 */
export function plan({ intents = [], dois = [], arxiv = [], videoUrls = [], requests = 6, hosts = 4 }) {
  const tasks = [];
  const skipped = [];
  const usedHosts = new Set();
  const seen = new Set();
  const add = (adapter, op, arg, intent, why) => {
    const host = ADAPTERS[adapter].host;
    const key = `${adapter}/${op}/${arg.toLowerCase()}`;
    if (seen.has(key)) return false;
    if (tasks.length >= requests) { skipped.push({ intent, why: 'request budget spent' }); return false; }
    if (!usedHosts.has(host) && usedHosts.size >= hosts) { skipped.push({ intent, why: `host budget spent before ${host}` }); return false; }
    seen.add(key);
    usedHosts.add(host);
    tasks.push({ adapter, op, arg, host, intent, why });
    return true;
  };
  for (const doi of dois.map(cleanDoi).filter(Boolean).slice(0, MAX_DOIS)) add(doi.startsWith('10.48550/') ? 'datacite' : 'crossref', 'doi', doi, null, 'document-doi');
  for (const id of arxiv.slice(0, 1)) add('datacite', 'arxiv', id, null, 'document-arxiv');
  for (const url of videoUrls.slice(0, 1)) add('youtube', 'validate', url, null, 'video-url');
  const wanted = cleanIntents(intents);
  const routes = wanted.map((i) => (Object.hasOwn(ROUTES, i.kind) ? ROUTES[i.kind] : DEFAULT_ROUTE));
  wanted.forEach((i, n) => { if (routes[n].length === 0) skipped.push({ intent: n, why: `no keyless source can search for ${i.kind}` }); });
  for (let round = 0; round < 2; round += 1) {
    wanted.forEach((intent, n) => { const route = routes[n][round]; if (route) add(route[0], route[1], intent.query, n, 'intent'); });
  }
  return { tasks, skipped };
}

/**
 * Run the grounding for one unit.
 * @param {object} input
 * @param {{ kind: string, query: string }[]} [input.intents] from the lesson
 * @param {object[]} [input.blocks] the unit's blocks, searched for DOIs and arXiv ids the document prints
 * @param {string[]} [input.videoUrls] URLs the learner supplied
 * @param {string} input.retrievedAt ISO time stamped on every record (core never reads the clock)
 * @param {typeof fetch} [input.fetch]
 * @param {string} [input.lang] Wikipedia language edition
 * @param {{ requests?: number, hosts?: number }} [input.budget]
 * @param {AbortSignal} [input.signal]
 * @returns {Promise<{ records: object[], sightings: { id: string, source: string }[], lanes: Record<string, { ok: boolean, count: number, error: string | null }>,
 *   used: { requests: number, hosts: string[] }, skipped: { intent: number | null, why: string }[], tasks: Task[] }>}
 *   records are unique by id; sightings keep every (record, adapter) pair for triangulation
 */
export async function ground({ intents = [], blocks = [], videoUrls = [], retrievedAt, fetch, lang, budget = {}, signal }) {
  if (typeof retrievedAt !== 'string' || retrievedAt === '') throw new TypeError('ground: retrievedAt (an ISO time) must be passed in');
  const ids = documentIdentifiers(blocks);
  const limits = { requests: budget.requests ?? 6, hosts: budget.hosts ?? 4 };
  const { tasks, skipped } = plan({ intents, ...ids, videoUrls, ...limits });
  const shared = createBudget(limits);
  const ctx = { fetch, retrievedAt, lang, signal, budget: shared };
  const byHost = new Map();
  for (const task of tasks) byHost.set(task.host, [...(byHost.get(task.host) ?? []), task]);
  const results = await Promise.all([...byHost.values()].map(async (queue) => {
    const out = [];
    for (const task of queue) out.push({ task, lane: await runAdapter(task.adapter, task.op, task.arg, ctx) }); // serial within a host
    return out;
  }));
  const records = new Map();
  const sightings = [];
  const lanes = {};
  for (const { task, lane } of results.flat().sort((a, b) => tasks.indexOf(a.task) - tasks.indexOf(b.task))) {
    const prior = lanes[task.adapter] ?? { ok: false, count: 0, error: null };
    lanes[task.adapter] = { ok: prior.ok || !lane.error, count: prior.count + lane.records.length, error: lane.error ?? prior.error };
    for (const record of lane.records) {
      sightings.push({ id: record.id, source: record.source, record });
      if (!records.has(record.id)) records.set(record.id, record);
    }
  }
  return { records: [...records.values()], sightings, lanes, used: shared.used, skipped, tasks };
}

const familyOf = (source) => (Object.hasOwn(ADAPTERS, source) ? ADAPTERS[source].family : source);
const countsAsSupport = (r) => r.tier >= 1 && r.tier <= 3 && !NEVER_SUPPORT.includes(r.kind) && r.checks?.retracted !== true;
const TIER_WORD = { 1: 'T1 journal', 2: 'T2 preprint', 3: 'T3 reference' };

/** The deterministic keys two records can agree on. */
function keysOf(record) {
  const keys = [];
  if (record.doi) keys.push(`doi:${record.doi}`);
  if (record.qid) keys.push(`qid:${record.qid}`);
  const title = titleKey(record.title);
  if (title.split(' ').length >= 3) keys.push(`title:${title}`);
  return keys;
}

/**
 * Group records that agree on a deterministic key and decide what each group may claim.
 * @param {{ id: string, source: string, record?: object }[] | object[]} sightings what ground() returned as
 *   `sightings`, or a plain list of records
 * @returns {{ status: 'corroborated'|'single'|'none', line: string,
 *   groups: { key: string, ids: string[], families: string[], status: 'corroborated'|'single' }[],
 *   support: object[], talk: object[], retracted: object[] }}
 *   support: records that may back a claim; talk: the "how people talk about it" lane, never support
 */
export function triangulate(sightings) {
  const seen = (Array.isArray(sightings) ? sightings : []).map((s) => (s && s.record ? s : { id: s?.id, source: s?.source, record: s })).filter((s) => s.record && typeof s.id === 'string');
  const unique = new Map(seen.map((s) => [s.id, s.record]));
  const all = [...unique.values()];
  const support = all.filter(countsAsSupport);
  const byKey = new Map();
  for (const s of seen.filter((x) => countsAsSupport(x.record))) {
    for (const key of keysOf(s.record)) {
      const group = byKey.get(key) ?? { ids: new Set(), families: new Set() };
      group.ids.add(s.id);
      group.families.add(familyOf(s.source));
      byKey.set(key, group);
    }
  }
  const groups = [...byKey.entries()].map(([key, g]) => ({ key, ids: [...g.ids], families: [...g.families].sort(), status: g.families.size >= 2 ? 'corroborated' : 'single' }))
    .sort((a, b) => b.families.length - a.families.length || (a.key < b.key ? -1 : 1));
  const best = groups.find((g) => g.status === 'corroborated');
  const top = support.slice().sort((a, b) => a.tier - b.tier)[0];
  const status = best ? 'corroborated' : top ? 'single' : 'none';
  const line = best ? `corroborated (${best.families.length} families)` : top ? `single source (${TIER_WORD[top.tier]})` : 'none found';
  return { status, line, groups, support, talk: all.filter((r) => NEVER_SUPPORT.includes(r.kind)), retracted: all.filter((r) => r.checks?.retracted === true) };
}
