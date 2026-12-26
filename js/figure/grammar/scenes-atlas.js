/**
 * Grammar proof scene for the atlas concept map of the two showcase chapters (docs/research/41).
 * Focus and context: one moment and its relations under a lens, laid out by elk at authoring time
 * (tools/grammar-atlas-layout.mjs -> atlas-layout.js), never in the page; the rest is counted. A lens shows at most
 * four connector families at a time: "how it works" or "why believe it" (relations.js MAX_FAMILIES_PER_FIGURE).
 */
import { styleOf, motionOf } from '../../core/know/relations.js';

const L = (o, lang) => o?.[lang] ?? o?.en ?? '';
const P = (en, ru) => ({ en, ru });
const r2 = (v) => Math.round(v * 100) / 100;
import { ATLAS_VIEWS } from './atlas-layout.js';
import { sequence } from '../_core/instruments.js';
import { phraseWidth } from '../_core/connect.js';

export const LENSES = Object.freeze({
  how: Object.freeze(['causes', 'counterfactual', 'mechanism-step', 'before', 'prerequisite', 'located-in', 'part-of', 'generalises']),
  why: Object.freeze(['supports', 'contradicts', 'implies', 'math-depends', 'contrast', 'applies-to']),
});
const PROV = Object.freeze({ SOURCE: 'stated', INFERENCE: 'synthesis', SYNTHESIS: 'synthesis', HYPOTHETICAL: 'synthesis' });
/** A moment's purpose, from the kind of lesson node it opens, picks its outline. */
const FAMILY_OF_KIND = Object.freeze({
  whole: 'entity', part: 'entity', layer: 'entity', compartment: 'entity', barrier: 'entity', entity: 'entity', zoom: 'entity',
  run: 'process', transform: 'process', vary: 'process', repeat: 'process',
  derive: 'derivation', formula: 'derivation',
  predict: 'decision', pose: 'decision', question: 'decision',
  reveal: 'evidence', break: 'evidence', contrast: 'evidence',
  recap: 'concept', rebuild: 'concept', transfer: 'concept', name: 'concept',
});
const SIZE = Object.freeze({ w: 840, h: 600 });
/**
 * Where a link's pill stands, as a fraction of its route: the middle of its longest level run. A pill is level, so on
 * an upright run it straddled the next link's upright beside it; the run into or out of a column is long and its own.
 * On the last run the pill (`w` wide) keeps 13 clear of the arrowhead, as the layout's gaps do.
 */
export function pillAt(points, w = 0) {
  const runs = points.slice(1).map((q, i) => ({ a: points[i], b: q, len: Math.hypot(q[0] - points[i][0], q[1] - points[i][1]) }));
  const total = runs.reduce((t, r) => t + r.len, 0);
  const level = runs.filter((r) => Math.abs(r.b[1] - r.a[1]) < 0.5);
  if (!total || !level.length) return 0.5;
  const best = level.reduce((m, r) => (r.len > m.len ? r : m));
  const before = runs.slice(0, runs.indexOf(best)).reduce((t, r) => t + r.len, 0);
  const into = best === runs.at(-1) ? Math.max(best.len / 4, Math.min(best.len / 2, best.len - 13 - w / 2)) : best.len / 2;
  return r2((before + into) / total);
}

/** A course moment's outline family (the layout tool sizes its box by it): from the kind of lesson node it opens. */
export function familyOf(n, data) {
  if (n.kind === 'misconception') return 'claim';
  const opened = n.opens ? data.nodes.find((m) => m.zoom === 'lesson' && m.id === `${n.lesson}/${n.opens.node}`) : null;
  return FAMILY_OF_KIND[opened?.kind] ?? 'claim';
}
/**
 * A link's phrase wraps on its words at this many characters, inside its pill; the layout
 * (tools/grammar-atlas-layout.mjs) opens the gap between columns to the widest pill so wrapped, so no pill covers its
 * own arrowhead.
 */
export const PHRASE_WRAP = 14;
const Q = (t, lang) => (lang === 'ru' ? `«${t}»` : `“${t}”`);

/** The moment a view opens on before the reader picks one: the one with the most relations under the lens. */
function defaultFocus(chapter, lens) {
  const count = new Map();
  for (const key of Object.keys(ATLAS_VIEWS)) {
    const [ch, ln, id] = key.split('|');
    if (ch === chapter && ln === lens) count.set(id, Object.keys(ATLAS_VIEWS[key].edges).length);
  }
  return [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? null;
}

export const atlas = {
  id: 'atlas', file: 's3-atlas.json',
  title: P('Atlas · Two chapters', 'Атлас · Две главы'),
  before: { src: '../docs/rebuild/slices/S3/atlas/1024-en-light-course.png', caption: P('Today: every relation in one ink; the map tangles as it grows.', 'Сейчас: все связи одним цветом; карта путается по мере роста.') },
  initial: () => ({ chapter: 's1-thylakoid', lens: 'how', from: null, ran: false }),
  controls: (s) => [
    { id: 's1-thylakoid', label: P('Light reactions', 'Световые реакции'), pressed: s.chapter === 's1-thylakoid' },
    { id: 's2-sampling', label: P('Sampling error', 'Стандартная ошибка'), pressed: s.chapter === 's2-sampling' },
    { id: 'how', label: P('Lens: how it works', 'Линза: как устроено'), pressed: s.lens === 'how' },
    { id: 'why', label: P('Lens: why believe it', 'Линза: почему верить'), pressed: s.lens === 'why' },
  ],
  act: (s, c) => (c === 'how' || c === 'why' ? { ...s, lens: c, from: null, ran: true } : { ...s, chapter: c, from: null, ran: true }),
  pick: (s, id) => ({ ...s, from: id, ran: true }),
  hint: P('Press a moment to put it in the middle: what leads to it stands on its left, what it leads to on its right. Change runs on only along what the source states.', 'Нажмите на момент, чтобы поставить его в середину: что к нему ведёт — слева, к чему ведёт он — справа. Изменение идёт только по тому, что сказано в источнике.'),
  build(data, s, lang) {
    const focus = s.from && ATLAS_VIEWS[`${s.chapter}|${s.lens}|${s.from}`] ? s.from : defaultFocus(s.chapter, s.lens);
    const view = ATLAS_VIEWS[`${s.chapter}|${s.lens}|${focus}`];
    const byId = new Map(data.nodes.map((n) => [n.id, n]));
    const lessonNodes = data.nodes.filter((n) => n.zoom === 'lesson');
    const chapterNodes = data.nodes.filter((n) => n.zoom === 'course' && n.lesson === s.chapter);
    const mis = chapterNodes.filter((n) => n.kind === 'misconception').map((n) => n.id);
    const momentsOf = lessonNodes.filter((n) => n.id.startsWith(`${s.chapter}/`)).length;
    const nodes = Object.entries(view.nodes).map(([id, [x, y, w, h]]) => {
      const n = byId.get(id);
      const family = familyOf(n, data);
      let picture;
      if (n.still) picture = { source: 'still', instrument: `still:${n.still}`, raster: true, src: `../assets/atlas/${n.still}`, w: 64, h: 48, objects: [], provenance: 'the lesson’s own figure at this moment', says: P('a still of the lesson’s figure', 'кадр из рисунка урока') };
      else if (n.kind === 'misconception') picture = sequence({ at: mis.indexOf(id), of: mis.length, name: 'misconceptions' });
      else picture = sequence({ at: Math.max(0, Number(String(n.opens?.node ?? 'n1').slice(1)) - 1), of: Math.max(1, momentsOf), name: 'moments' });
      const tier = id === focus ? 'focal' : 'main';
      return { id, family, box: { x, y, w, h }, label: L(n.title, lang), name: Q(L(n.title, lang), lang), picture, tier, size: tier === 'focal' ? 16 : 13 };
    });
    const types = new Set(LENSES[s.lens]);
    const lensEdges = data.edges.filter((e) => e.zoom === 'course' && types.has(e.type) && chapterNodes.some((n) => n.id === e.from) && chapterNodes.some((n) => n.id === e.to));
    const edges = lensEdges.filter((e) => view.edges[e.id]).map((e) => {
      const st = styleOf(e.type);
      return { id: e.id, type: e.type, from: e.from, to: e.to, provenance: PROV[e.provenance] ?? 'synthesis', phrase: L(e.phrase, lang) || undefined, phraseWrap: PHRASE_WRAP, midAt: pillAt(view.edges[e.id], phraseWidth(L(e.phrase, lang), 13, PHRASE_WRAP)), label: st.family === 'association' ? L(e.phrase, lang) : undefined, points: view.edges[e.id] };
    });
    // Motion only where it is earned: a stated causal relation, an order, a transformation, leaving the moment.
    const runs = s.ran ? edges.filter((e) => motionOf(e.type, { provenance: e.provenance, perturbed: true }) !== 'none').map((e, i) => ({ edge: e.id, at: r2((e.from === focus ? 0.6 : 0) + i * 0.15) })) : [];
    const hidden = lensEdges.length - edges.length;
    return {
      id: 'gp-atlas', size: SIZE, nodes, edges, runs, hidden,
      allowed: { model: new Set(['moments', 'misconceptions']), quote: new Set() },
      focusWhy: s.from ? P('The moment you pressed is in the middle, drawn largest, with its relations under this lens.', 'Выбранный момент в середине и крупнее всего, вместе с его связями в этой линзе.')
        : P('The view opens on the moment with the most relations under this lens.', 'Вид открывается на моменте с наибольшим числом связей в этой линзе.'),
    };
  },
};
