// What the session page says, as plain data: a question's short heading and its body, which picture a
// question shows, the replay of a rebuilt chain, and the short names and links of the end screen. Pure;
// main.js gathers these and view.js draws them.
import { shortSentence, partsOf } from '../atlas/sentence.js';
import { LIVE_LESSONS, previousOf } from '../atlas/live-plan.js';

const STILL = /^[a-z0-9-]{1,40}\/[A-Za-z0-9_.-]{1,60}\.(svg|png)$/u;
const list = (v) => (Array.isArray(v) ? v : []);

/** The address of a still for a theme, or null when the map names none (or names something that is no still). */
export function stillUrl(ref, theme) {
  if (typeof ref !== 'string' || !STILL.test(ref) || ref.includes('..')) return null;
  if (ref.endsWith('.png')) return `./assets/atlas/${ref}`;
  const dot = ref.lastIndexOf('.');
  return `./assets/atlas/${ref.slice(0, dot)}.${theme === 'night' ? 'night' : 'day'}${ref.slice(dot)}`;
}

/**
 * The heading of a question: the item's own short prompt (at most five words), the lesson's words as the
 * body, and one line saying how to answer.
 * @param {{ kind: 'choice'|'number'|'order'|'edge', prompt: string, rebuild: boolean }} v logic.js `viewOf`
 * @param {(key: string) => string} t
 * @returns {{ title: string, body: string, ask: string }}
 */
export function headingOf(v, t) {
  if (v.rebuild) return { title: t('head.rebuild'), body: t('ask.rebuild'), ask: '' };
  if (v.kind === 'choice') return { title: t('head.choice'), body: v.prompt, ask: t('ask.choice') };
  if (v.kind === 'order') return { title: t('head.order'), body: v.prompt, ask: t('ask.order') };
  if (v.kind === 'edge') return { title: t('head.edge'), body: t('ask.edge'), ask: '' };
  return { title: t('head.number'), body: t('ask.number'), ask: '' };
}

/**
 * The picture beside a question: the lesson's own figure at that step where the lesson is drawn as a figure
 * (with the step's still under it until the figure is ready), else the still. None for a prediction (the
 * picture shows the outcome) and none for a rebuild (it is done from memory).
 * @param {{ lesson: string, itemType: string, entry: { opens: { node: string }, mode?: string } }} o
 * @param {Map<string, string>} stills "<lesson>/<node>" -> the atlas's still ref
 * @returns {{ live: { lesson: string, node: string }|null, still: string|null }|null}
 */
export function pictureFor(o, stills, theme, { lessons = {} } = {}) {
  if (o.entry.mode === 'rebuild') return null;
  // A prediction is asked beside the step before it: what the learner had seen, never what the model did next.
  const before = o.itemType === 'predict';
  const node = before ? previousOf(lessons[o.lesson], o.entry.opens.node) : o.entry.opens.node;
  if (!node) return null;
  const still = stillUrl(stills.get(`${o.lesson}/${node}`), theme);
  return { live: Object.hasOwn(LIVE_LESSONS, o.lesson) ? { lesson: o.lesson, node } : null, still, before };
}

const MAX_ROW_WORDS = 12;
const wordCount = (s) => String(s).trim().split(/\s+/u).filter((w) => !/^[—–-]$/u.test(w)).length;

/** The short name of a target on the map: a node's short title, or an edge's short sentence; null when the map has neither. */
function shortNameOf(atlas, m, lang) {
  const l = lang === 'ru' ? 'ru' : 'en';
  const nodes = list(atlas?.nodes).filter((n) => sameTarget(n, m.lesson, m.target));
  const node = nodes.find((n) => n.zoom === 'lesson') ?? nodes.find((n) => n.zoom === 'course') ?? nodes[0];
  if (node) return { name: node.short?.[l] ?? node.title?.[l] ?? node.title?.en ?? node.id, at: { at: node.id } };
  const edges = list(atlas?.edges).filter((e) => sameTarget(e, m.lesson, m.target));
  const edge = edges.find((e) => e.zoom === 'course') ?? edges[0];
  if (!edge) return null;
  const sentence = shortSentence(atlas, edge.id, lang);
  // A sentence too long for a row is said by the end it leads to and its phrase.
  const p = partsOf(atlas, edge.id, lang);
  return { name: wordCount(sentence) <= MAX_ROW_WORDS ? sentence : `${p.phrase} ${p.to}`, at: { edge: edge.id } };
}

/** The change of state in the learner's words: "now answered once", "now secure", "slipping". */
const changeOf = (m, t) => (m.lapsed && !m.wasLapsed ? t('end.now.lapsed') : t(`end.now.${m.to}`));

/**
 * The end screen's "what changed": one group per lesson, each row a short name (at most twelve words), the
 * change in words, and the way to that node or edge on the atlas.
 * @param {{ lesson: string, target: object, from: string, to: string, lapsed?: boolean, wasLapsed?: boolean }[]} moved
 * @param {{ lang: string, t: (key: string) => string, titles: Record<string, string>, keepLang?: boolean }} opts
 * @returns {{ lesson: string, title: string, rows: { name: string, change: string, href: string }[] }[]}
 */
export function endGroupsOf(atlas, moved, { lang, t, titles, keepLang = false }) {
  const groups = new Map();
  for (const m of list(moved)) {
    const known = shortNameOf(atlas, m, lang);
    const name = known?.name ?? m.target.id;
    const q = new URLSearchParams(known?.at ?? {});
    if (keepLang) q.set('lang', lang === 'ru' ? 'ru' : 'en');
    const row = { name, change: changeOf(m, t), href: `./s3.html?${q}` };
    if (!groups.has(m.lesson)) groups.set(m.lesson, { lesson: m.lesson, title: titles[m.lesson] ?? m.lesson, rows: [] });
    groups.get(m.lesson).rows.push(row);
  }
  return [...groups.values()];
}

/**
 * The replay of a rebuilt chain, in the order the learner gave: each step with its name and whether it is in
 * place; played as the figure itself where the lesson has one, else shown as the steps' stills.
 * @param {{ lesson: string, given: string[], key: string[], labels: Record<string, string> }} r
 */
export function replayOf(r, stills, theme) {
  return {
    live: Object.hasOwn(LIVE_LESSONS, r.lesson) ? { lesson: r.lesson, nodes: [...r.given] } : null,
    frames: r.given.map((id, i) => ({ id, label: r.labels[id] ?? id, picture: stillUrl(stills.get(`${r.lesson}/${id}`), theme), right: r.key[i] === id })),
  };
}

const sameTarget = (x, lesson, target) => x.lesson === lesson && x.target?.kind === target.kind && x.target?.id === target.id;

/** The short sentence of a relation ("A → phrase → B") from the atlas, or null when the map holds no such edge. */
export function relationName(atlas, entry, lang) {
  if (!atlas || entry?.target?.kind !== 'relation') return null;
  const edges = list(atlas.edges).filter((e) => sameTarget(e, entry.lesson, entry.target));
  const edge = edges.find((e) => e.zoom === 'course') ?? edges[0];
  return edge ? shortSentence(atlas, edge.id, lang) : null;
}

/**
 * Links back to the atlas, one for each thing that changed state and stands on the map.
 * @param {{ lesson: string, target: { kind: string, id: string } }[]} moved
 * @returns {{ title: string, href: string }[]}
 */
export function atlasLinks(atlas, moved, lang, { keepLang = false } = {}) {
  if (!atlas) return [];
  const out = new Map();
  for (const m of list(moved)) {
    const nodes = list(atlas.nodes).filter((n) => sameTarget(n, m.lesson, m.target));
    const node = nodes.find((n) => n.zoom === 'lesson') ?? nodes.find((n) => n.zoom === 'course') ?? nodes[0];
    const edge = node ? null : list(atlas.edges).find((e) => sameTarget(e, m.lesson, m.target));
    if (!node && !edge) continue;
    const q = new URLSearchParams(node ? { at: node.id } : { edge: edge.id });
    if (keepLang) q.set('lang', lang === 'ru' ? 'ru' : 'en');
    const title = node ? node.title?.[lang] ?? node.title?.en ?? node.id : shortSentence(atlas, edge.id, lang);
    out.set(node?.id ?? edge.id, { title, href: `./s3.html?${q}` });
  }
  return [...out.values()];
}
