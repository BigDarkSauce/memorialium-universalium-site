// Source adapters: deterministic lookups against public, keyless APIs that answer a plain
// fetch() from a static page (research note 07, part A; each call below was observed working).
// A lesson carries only intents (kind plus query); these adapters run them and return normalised
// records. Rules that hold for every adapter:
//   - fetch is injected; nothing personal is sent: no keys, no e-mail, no referrer details
//   - a failure of any kind (network, CORS, non-2xx, odd JSON) degrades to an empty lane
//   - error bodies are never parsed, and nothing a response says is treated as an instruction
//     (keyless OpenAlex responses carry a notice addressed to AI agents; it is ignored)
//   - the caller's budget is charged before a request leaves (6 requests over 4 hosts per unit)

import { makeRecord, cleanDoi, plain } from './records.js';

const TIMEOUT_MS = 12_000;
const ROWS = 3;
/** Static, names the app only: allowed by Wikipedia's CORS preflight (note 07, A.3). */
const API_USER_AGENT = 'MemorialiumUniversalium/0.1 (static study app; no contact data sent)';

const q = (text) => encodeURIComponent(String(text).replace(/\s+/g, ' ').trim().slice(0, 200));
const list = (v) => (Array.isArray(v) ? v : []);
const names = (items, pick) => list(items).map(pick).filter((x) => typeof x === 'string' && x.trim() !== '');

/**
 * A request budget shared by the adapters of one unit.
 * @param {{ requests?: number, hosts?: number }} [limits]
 * @returns {{ take(host: string): boolean, used: { requests: number, hosts: string[] }, limits: { requests: number, hosts: number } }}
 */
export function createBudget(limits = {}) {
  const max = { requests: limits.requests ?? 6, hosts: limits.hosts ?? 4 };
  const hosts = new Set();
  let requests = 0;
  return {
    limits: max,
    get used() { return { requests, hosts: [...hosts] }; },
    take(host) {
      if (requests >= max.requests || (!hosts.has(host) && hosts.size >= max.hosts)) return false;
      requests += 1;
      hosts.add(host);
      return true;
    },
  };
}

/** GET JSON, charged to the budget. Never throws: { data } or { error }. */
async function getJson(url, ctx, headers = {}) {
  const host = new URL(url).host;
  if (ctx.budget && !ctx.budget.take(host)) return { error: 'budget' };
  const doFetch = ctx.fetch ?? globalThis.fetch;
  if (typeof doFetch !== 'function') return { error: 'no-fetch' };
  try {
    const signal = ctx.signal ? AbortSignal.any([ctx.signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS);
    const res = await doFetch(url, { method: 'GET', headers: { accept: 'application/json', ...headers }, signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return { error: `http-${res.status}` };
    return { data: await res.json() };
  } catch (err) {
    return { error: err?.name === 'TimeoutError' ? 'timeout' : err?.name === 'AbortError' ? 'cancelled' : 'unreachable' };
  }
}

const made = (items, ctx) => items.map((fields) => makeRecord({ ...fields, matchAgainst: ctx.expectTitle }, ctx.retrievedAt)).filter(Boolean);

// ---------------------------------------------------------------- scholarly

function crossrefItem(w, resolved) {
  const doi = cleanDoi(w?.DOI ?? '');
  if (!doi) return null;
  const preprint = w.type === 'posted-content';
  return {
    kind: preprint ? 'preprint' : 'journal', source: 'crossref', title: list(w.title)[0], url: `https://doi.org/${doi}`, doi,
    authors: names(w.author, (a) => [a?.given, a?.family].filter(Boolean).join(' ') || a?.name), year: w.issued?.['date-parts'],
    excerpt: w.abstract ?? list(w['container-title'])[0] ?? '', resolved,
    retracted: list(w['updated-by']).some((u) => /retraction|withdrawal/i.test(String(u?.type ?? ''))),
  };
}

const CROSSREF_SELECT = 'DOI,title,author,issued,container-title,type,is-referenced-by-count,updated-by';

function openalexAbstract(index) {
  if (!index || typeof index !== 'object') return '';
  const words = [];
  for (const [word, places] of Object.entries(index)) for (const at of list(places)) if (Number.isInteger(at) && at >= 0 && at < 400) words[at] = word;
  return words.filter(Boolean).join(' ');
}

function openalexItem(w, resolved) {
  const doi = cleanDoi(w?.doi ?? '');
  const url = doi ? `https://doi.org/${doi}` : typeof w?.id === 'string' ? w.id : null;
  return {
    kind: w?.type === 'preprint' ? 'preprint' : 'journal', source: 'openalex', title: w?.title, url, doi,
    authors: names(w?.authorships, (a) => a?.author?.display_name), year: w?.publication_year,
    excerpt: openalexAbstract(w?.abstract_inverted_index) || w?.primary_location?.source?.display_name || '', resolved, retracted: w?.is_retracted === true,
  };
}

const OPENALEX_SELECT = 'id,doi,title,publication_year,type,is_retracted,primary_location,authorships,abstract_inverted_index';

function europepmcItem(r, resolved) {
  const preprint = r?.source === 'PPR' || /preprint/i.test(String(r?.pubType ?? ''));
  const doi = cleanDoi(r?.doi ?? '');
  return {
    kind: preprint ? 'preprint' : 'journal', source: 'europepmc', title: r?.title, doi,
    url: r?.source && r?.id ? `https://europepmc.org/article/${encodeURIComponent(r.source)}/${encodeURIComponent(r.id)}` : doi ? `https://doi.org/${doi}` : null,
    authors: String(r?.authorString ?? '').split(/,\s*/).map((a) => a.replace(/\.$/, '')).filter(Boolean), year: r?.pubYear,
    excerpt: r?.journalTitle ?? '', resolved, identity: doi ?? undefined,
  };
}

function dataciteItem(d) {
  const a = d?.attributes ?? {};
  const doi = cleanDoi(a.doi ?? d?.id ?? '');
  if (!doi) return null;
  return {
    kind: /arxiv/.test(doi) || a.types?.resourceTypeGeneral === 'Preprint' ? 'preprint' : 'archive', source: 'datacite', title: list(a.titles)[0]?.title, url: `https://doi.org/${doi}`, doi,
    authors: names(a.creators, (c) => c?.name), year: a.publicationYear, excerpt: list(a.descriptions)[0]?.description ?? '', resolved: true,
  };
}

// ---------------------------------------------------------------- reference, discussion, code, video

function wikipediaItems(data, lang) {
  return Object.values(data?.query?.pages ?? {}).filter((p) => p && p.missing === undefined && p.pageprops?.disambiguation === undefined && Number.isInteger(p.lastrevid)).sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).map((p) => ({
    kind: 'encyclopedia', source: 'wikipedia', title: p.title, excerpt: p.extract ?? '', year: null,
    // the permalink of the revision that was read, so the page cannot drift under the card
    url: `https://${lang}.wikipedia.org/w/index.php?title=${encodeURIComponent(String(p.title).replace(/ /g, '_'))}&oldid=${p.lastrevid}`,
    identity: p.pageprops?.wikibase_item ?? `wikipedia:${lang}:${p.pageid}`, qid: p.pageprops?.wikibase_item, revision: p.lastrevid, resolved: true,
  }));
}

const YOUTUBE = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=|youtu\.be\/)([\w-]{11})(?:[?&#][^\s]*)?$/;

/**
 * The adapters. Each has a host, a family (index families count once in triangulation), the
 * intent kinds it serves, and one or more operations taking (argument, ctx) and resolving with
 * { records, error? }.
 */
export const ADAPTERS = Object.freeze({
  crossref: {
    host: 'api.crossref.org', family: 'scholarly-index', serves: ['journal'],
    search: async (query, ctx) => wrap(await getJson(`https://api.crossref.org/works?query.bibliographic=${q(query)}&rows=${ROWS}&select=${CROSSREF_SELECT}`, ctx), (d) => made(list(d?.message?.items).map((w) => crossrefItem(w, true)).filter(Boolean), ctx)),
    doi: async (doi, ctx) => wrap(await getJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, ctx), (d) => made([crossrefItem(d?.message, true)].filter(Boolean), ctx)),
  },
  openalex: {
    host: 'api.openalex.org', family: 'scholarly-index', serves: ['journal'],
    // keyless search spends a small shared daily budget per IP; DOI lookups are free (note 07): prefer doi
    search: async (query, ctx) => wrap(await getJson(`https://api.openalex.org/works?search=${q(query)}&per-page=${ROWS}&select=${OPENALEX_SELECT}`, ctx), (d) => made(list(d?.results).map((w) => openalexItem(w, true)), ctx)),
    doi: async (doi, ctx) => wrap(await getJson(`https://api.openalex.org/works/doi:${encodeURIComponent(doi)}?select=${OPENALEX_SELECT}`, ctx), (d) => made([openalexItem(d, true)], ctx)),
  },
  europepmc: {
    host: 'www.ebi.ac.uk', family: 'scholarly-index', serves: ['journal', 'preprint'],
    search: async (query, ctx) => wrap(await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q(`(${query}) NOT SRC:PPR`)}&format=json&pageSize=${ROWS}&resultType=lite`, ctx), (d) => made(list(d?.resultList?.result).map((r) => europepmcItem(r, true)), ctx)),
    preprints: async (query, ctx) => wrap(await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q(`SRC:PPR AND (${query})`)}&format=json&pageSize=${ROWS}&resultType=lite`, ctx), (d) => made(list(d?.resultList?.result).map((r) => europepmcItem(r, true)), ctx)),
    doi: async (doi, ctx) => wrap(await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q(`DOI:"${doi}"`)}&format=json&pageSize=1&resultType=lite`, ctx), (d) => made(list(d?.resultList?.result).map((r) => europepmcItem(r, true)), ctx)),
  },
  datacite: {
    host: 'api.datacite.org', family: 'datacite', serves: ['preprint'],
    // arXiv papers carry DataCite DOIs; the arXiv API itself sends no CORS headers
    search: async (query, ctx) => wrap(await getJson(`https://api.datacite.org/dois?query=${q(query)}&client-id=arxiv.content&page%5Bsize%5D=${ROWS}`, ctx), (d) => made(list(d?.data).map(dataciteItem).filter(Boolean), ctx)),
    arxiv: async (id, ctx) => (/^(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?\/\d{7})(v\d+)?$/.test(id) ? wrap(await getJson(`https://api.datacite.org/dois/${encodeURIComponent(`10.48550/arxiv.${id.replace(/v\d+$/, '')}`)}`, ctx), (d) => made([dataciteItem(d?.data)].filter(Boolean), ctx)) : { records: [], error: 'not-an-arxiv-id' }),
    doi: async (doi, ctx) => wrap(await getJson(`https://api.datacite.org/dois/${encodeURIComponent(doi)}`, ctx), (d) => made([dataciteItem(d?.data)].filter(Boolean), ctx)),
  },
  wikipedia: {
    host: 'wikipedia.org', family: 'wikimedia', serves: ['encyclopedia'],
    search: async (query, ctx) => {
      const lang = /^[a-z]{2,3}$/.test(ctx.lang ?? '') ? ctx.lang : 'en';
      const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${q(query)}&gsrlimit=2&prop=extracts%7Cinfo%7Cpageprops&exintro=1&explaintext=1&exlimit=2&format=json&origin=*&redirects=1`;
      return wrap(await getJson(url, ctx, { 'Api-User-Agent': API_USER_AGENT }), (d) => made(wikipediaItems(d, lang), ctx));
    },
  },
  archive: {
    host: 'archive.org', family: 'internet-archive', serves: ['archive'],
    search: async (query, ctx) => wrap(await getJson(`https://archive.org/advancedsearch.php?q=${q(`title:(${String(query).replace(/[()":]/g, ' ')}) AND mediatype:texts`)}&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=year&fl%5B%5D=creator&fl%5B%5D=description&rows=${ROWS}&output=json`, ctx), (d) => made(list(d?.response?.docs).filter((x) => typeof x?.identifier === 'string').map((x) => ({
      kind: 'archive', source: 'archive', title: x.title, url: `https://archive.org/details/${encodeURIComponent(x.identifier)}`, authors: list(typeof x.creator === 'string' ? [x.creator] : x.creator), year: x.year,
      excerpt: Array.isArray(x.description) ? x.description[0] : x.description ?? '', resolved: true,
    })), ctx)),
  },
  hn: {
    host: 'hn.algolia.com', family: 'discussion', serves: ['discussion'],
    search: async (query, ctx) => wrap(await getJson(`https://hn.algolia.com/api/v1/search?query=${q(query)}&tags=story&hitsPerPage=${ROWS}`, ctx), (d) => made(list(d?.hits).filter((h) => h?.objectID && h?.title).map((h) => ({
      kind: 'discussion', source: 'hn', title: h.title, url: `https://news.ycombinator.com/item?id=${encodeURIComponent(h.objectID)}`, authors: [h.author], year: h.created_at, excerpt: h.story_text ?? '', resolved: true,
    })), ctx)),
  },
  stackexchange: {
    host: 'api.stackexchange.com', family: 'discussion', serves: ['discussion', 'code'],
    search: async (query, ctx) => wrap(await getJson(`https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=votes&q=${q(query)}&site=${/^[a-z.]{2,40}$/.test(ctx.site ?? '') ? ctx.site : 'stackoverflow'}&pagesize=${ROWS}`, ctx), (d) => made(list(d?.items).map((x) => ({
      kind: 'discussion', source: 'stackexchange', title: x?.title, url: x?.link, authors: [x?.owner?.display_name], year: Number.isFinite(x?.creation_date) ? new Date(x.creation_date * 1000).toISOString() : null,
      excerpt: list(x?.tags).join(', '), resolved: true,
    })), ctx)),
  },
  github: {
    host: 'api.github.com', family: 'code', serves: ['code'],
    search: async (query, ctx) => wrap(await getJson(`https://api.github.com/search/repositories?q=${q(query)}&per_page=${ROWS}`, ctx, { accept: 'application/vnd.github+json' }), (d) => made(list(d?.items).map((r) => ({
      kind: 'code', source: 'github', title: r?.full_name, url: r?.html_url, authors: [r?.owner?.login], year: r?.pushed_at, excerpt: r?.description ?? '', resolved: true,
    })), ctx)),
  },
  bluesky: {
    host: 'api.bsky.app', family: 'discussion', serves: ['discussion'],
    // api.bsky.app answers; public.api.bsky.app is behind a WAF for this call (note 07)
    search: async (query, ctx) => wrap(await getJson(`https://api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=${q(query)}&limit=${ROWS}`, ctx), (d) => made(list(d?.posts).map((p) => {
      const rkey = String(p?.uri ?? '').split('/').pop();
      const handle = p?.author?.handle;
      const text = p?.record?.text ?? '';
      return { kind: 'discussion', source: 'bluesky', title: plain(text, 90), url: handle && rkey ? `https://bsky.app/profile/${encodeURIComponent(handle)}/post/${encodeURIComponent(rkey)}` : null, authors: [p?.author?.displayName || handle], year: p?.record?.createdAt, excerpt: text, resolved: true };
    }), ctx)),
  },
  youtube: {
    host: 'www.youtube.com', family: 'video', serves: ['video'],
    // oEmbed cannot search; it only confirms that a URL the learner supplied is a live video
    validate: async (url, ctx) => {
      const m = YOUTUBE.exec(String(url).trim());
      if (!m) return { records: [], error: 'not-a-youtube-url' };
      const watch = `https://www.youtube.com/watch?v=${m[1]}`;
      return wrap(await getJson(`https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}&format=json`, ctx), (d) => made([{ kind: 'video', source: 'youtube', title: d?.title, url: watch, authors: [d?.author_name], excerpt: '', resolved: true }], ctx));
    },
  },
});

/** Turn a getJson result into a lane; a parser that trips on odd JSON also yields an empty lane. */
function wrap(result, parse) {
  if (result.error) return { records: [], error: result.error };
  try { return { records: parse(result.data) }; } catch { return { records: [], error: 'unreadable' }; }
}

/**
 * Run one adapter operation. Never throws: any failure is an empty lane with a reason.
 * @param {keyof typeof ADAPTERS} name
 * @param {string} op an operation of that adapter: search, doi, preprints, arxiv, validate
 * @param {string} arg the query, DOI, arXiv id or URL
 * @param {{ fetch?: typeof fetch, retrievedAt: string, budget?: ReturnType<typeof createBudget>, lang?: string, site?: string, expectTitle?: string, signal?: AbortSignal }} ctx
 * @returns {Promise<{ records: object[], error?: string }>}
 */
export async function runAdapter(name, op, arg, ctx) {
  const adapter = Object.hasOwn(ADAPTERS, name) ? ADAPTERS[name] : null;
  if (!adapter || typeof adapter[op] !== 'function') return { records: [], error: 'no-such-adapter' };
  if (typeof arg !== 'string' || arg.trim() === '') return { records: [], error: 'empty-query' };
  if (typeof ctx?.retrievedAt !== 'string') return { records: [], error: 'no-retrieved-at' };
  try { return await adapter[op](arg.trim(), ctx); } catch { return { records: [], error: 'failed' }; }
}
