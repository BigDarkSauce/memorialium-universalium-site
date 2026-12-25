/**
 * What the atlas card says about an opened node or edge, as plain data, and two small decisions of the
 * screen: the address of a node's step in its lesson, and where the focus goes when a task starts. Pure;
 * js/atlas/card.js turns the models into the card.
 */
import { indexAtlas } from '../core/atlas/index.js';
import { entryOf } from './model.js';
import { stillUrl } from './glyphs.js';
import { claimsOf, shortSentence } from './sentence.js';

const sentence = (text) => { const s = String(text ?? '').trim(); return s ? `${s.charAt(0).toUpperCase()}${s.slice(1)}${/[.!?…]$/u.test(s) ? '' : '.'}` : ''; };

/**
 * The address of a node's own step in its lesson (js/room/entry.js reads ?q= and ?node=), or null when the
 * node leads into no lesson page.
 * @param {{ href: string|null, at: { question: string|null, node: string|null } }|null} entry js/atlas/model.js `entryOf`
 * @param {{ lang?: string, keepLang?: boolean }} [opts] `keepLang`: the page was asked for in a language by its address
 */
export function lessonHref(entry, { lang = 'en', keepLang = false } = {}) {
  if (!entry?.href) return null;
  const q = new URLSearchParams();
  if (entry.at?.question) q.set('q', entry.at.question);
  if (entry.at?.question && entry.at?.node) q.set('node', entry.at.node);
  if (keepLang) q.set('lang', lang === 'ru' ? 'ru' : 'en');
  const text = q.toString();
  return text ? `${entry.href}?${text}` : entry.href;
}

/** Each lesson's capstone on s4.html: its statechart, or the derivation tree where it has none (S4). */
const CAPSTONES = Object.freeze({ 's1-thylakoid': 'chart', 's2-sampling': 'tree' });

/** The capstone page of a lesson's whole (a chapter or course node), or null for a step or a part. */
export function capstoneHref(node, { lang = 'en', keepLang = false } = {}) {
  if (!node || !['chapter', 'course'].includes(node.zoom) || !Object.hasOwn(CAPSTONES, node.lesson)) return null;
  const q = new URLSearchParams({ lesson: CAPSTONES[node.lesson] });
  if (keepLang) q.set('lang', lang === 'ru' ? 'ru' : 'en');
  return `./s4.html?${q}`;
}

/**
 * The node that takes the focus when a task is shown: the one that has it, if it is of the task's group and
 * still on the map; else the first of the group that is on the map; else the first of the level that is.
 * @param {{ ids: string[]|null, group: string[], all: string[], hidden: Set<string>, current: string|null }} cx
 * @returns {string|null}
 */
export function focusFor({ ids, group, all, hidden, current }) {
  const on = (id) => !hidden.has(id);
  if (current && group.includes(current) && on(current)) return current;
  return [...(ids ?? []), ...group, ...all].find(on) ?? null;
}

/**
 * @param {object} atlas @param {string} id @param {{ nodes: Map, edges: Map }} fog
 * @param {{ lang: string, theme: string, keepLang?: boolean }} opts
 * @returns {{ id: string, title: string, claim: string, state: string, lapsed: boolean, picture: string|null, live: boolean,
 *   lesson: string, ref: string|null, deeper: object|null, href: string|null, edges: { id: string, text: string }[], details: string[] }|null}
 */
export function cardModel(atlas, id, fog, { lang, theme, keepLang = false }) {
  const ix = indexAtlas(atlas);
  const n = ix.node(id);
  if (!n) return null;
  const said = (obj) => obj?.[lang] ?? obj?.en ?? '';
  const known = fog.nodes.get(id) ?? { state: 'unknown', lapsed: false };
  const entry = entryOf(atlas, id);
  const picture = known.state === 'unknown' ? null : stillUrl(n.still, theme);
  const claim = said(n.claim);
  return {
    id, title: said(n.title), claim: claim && claim !== said(n.title) ? sentence(claim) : '', state: known.state, lapsed: known.lapsed === true,
    picture,
    // A figure lesson's still is drawn by the figure engine: its card can play the figure itself.
    live: picture !== null && typeof n.still === 'string' && n.still.endsWith('.svg') && Boolean(n.opens?.node),
    lesson: n.lesson, ref: n.opens?.node ?? null, deeper: entry?.deeper ?? null, href: lessonHref(entry, { lang, keepLang }),
    capstone: capstoneHref(n, { lang, keepLang }),
    edges: [...ix.out(id), ...ix.into(id)].map((e) => ({ id: e.id, text: shortSentence(atlas, e.id, lang) })),
    // While this node is open the map draws every other relation of its level quietly (js/atlas/grammar.js contextOf).
    quiet: ix.edgesAt(n.zoom).filter((e) => e.from !== id && e.to !== id).length,
    details: (n.details ?? []).map((d) => said(d.title)),
  };
}

/**
 * @returns {{ id: string, phrase: string, sentence: string, claims: string[], produced: boolean, quote: string|null, own: boolean,
 *   ends: { id: string, zoom: string, title: string }[] }|null}
 */
export function edgeCardModel(atlas, id, fog, { lang }) {
  const ix = indexAtlas(atlas);
  const e = ix.edge(id);
  if (!e) return null;
  const said = (obj) => obj?.[lang] ?? obj?.en ?? '';
  const claims = claimsOf(atlas, id, lang);
  return {
    id, phrase: said(e.phrase), sentence: shortSentence(atlas, id, lang), claims: [claims.from, claims.to],
    produced: (fog.edges.get(id) ?? {}).produced === true, quote: e.quote ?? null, own: e.provenance === 'SYNTHESIS',
    ends: [e.from, e.to].map((end) => ({ id: end, zoom: e.zoom, title: said(ix.node(end)?.title) })),
  };
}
