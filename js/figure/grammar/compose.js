/**
 * One scene of the grammar proof (assets/grammar-proof.html, docs/research/41) composed into a mu-fig/1 description,
 * the sentences a reader hears, the legend and the measured readability. Pure: no DOM, no clock.
 *
 *   compose(scene, lang) -> { fig, sentences, legend, nodeFamilies, metrics, alts, caption }
 *
 * scene: { id, size, nodes: [{ id, family, box, label, picture, mark, tier, name, plural }], edges: [{ id, type, from,
 *   to, points, sign, provenance, label, rate, maxRate, phrase, verdict }], extras?, runs?: [{ edge, at, laps }],
 *   runExtras?: anims, allowed?: { model, quote }, focusWhy?: { en, ru }, hidden?: number }
 * Every mark of a node stands for the node and every mark of an edge for the edge. The run beat (beat 1) exists only
 * when the scene lists runs (the model ran or the learner acted); every run leaves a trail shown.
 * Provenance is stated once in the caption (the edges' majority); an edge that differs draws it as an exception.
 * A mid symbol that is the same on every edge of its family in the figure is removed: it would say nothing.
 */
import { node, pictureGaps, altOf } from '../_core/node.js';
import { connector } from '../_core/connect.js';
import { runAnims } from '../_core/connect-motion.js';
import { crossings, bends, throughNodes, nodeGaps, cutLabels, struckLabels, wordsOnHeads, textOverlaps } from '../_core/route-metrics.js';
import { sameAsSiblings, unboundPictures } from '../_core/picture-checks.js';
import { styleOf, sentenceOf, familyFaults } from '../../core/know/relations.js';

const stand = (objs, id) => objs.map((o) => ({ ...o, shown: o.shown ?? true, stands: [id] }));
const P = (en, ru) => ({ en, ru });
const PROV = Object.freeze({
  stated: P('stated by the source', 'сказаны в источнике'),
  computed: P('computed by the model', 'вычислены моделью'),
  synthesis: P('the author’s synthesis', 'обобщение автора'),
});
const FAMILY_WORD = Object.freeze({
  influence: P('influences', 'влияния'), flow: P('flows', 'потоки'), transformation: P('transformations', 'превращения'), order: P('steps in order', 'порядок шагов'),
  derivation: P('derivation lines', 'строки вывода'), argument: P('arguments', 'доводы'), composition: P('part-whole relations', 'связи части и целого'), association: P('comparisons', 'сравнения'),
});
const PROV_WORD_RU = Object.freeze({ stated: 'сказано', computed: 'вычислено', synthesis: 'вывод автора' });

/** A point on a box's side: side top|right|bottom|left, t from the side's start (0..1). */
export function port({ x, y, w, h }, side, t = 0.5) {
  if (side === 'top') return [x + w * t, y];
  if (side === 'bottom') return [x + w * t, y + h];
  if (side === 'left') return [x, y + h * t];
  return [x + w, y + h * t];
}

function majority(values) {
  const count = new Map();
  for (const v of values) if (v) count.set(v, (count.get(v) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Families whose edges all carry one and the same mid symbol: the symbol is removed there. */
function quietFamilies(edges) {
  const mids = new Map();
  for (const e of edges) {
    const s = styleOf(e.type, { sign: e.sign });
    mids.set(s.family, [...(mids.get(s.family) ?? []), s.mid]);
  }
  return new Set([...mids].filter(([, m]) => m.length > 1 && new Set(m).size === 1).map(([f]) => f));
}

export function compose(scene, lang = 'en') {
  const L = lang === 'ru' ? 'ru' : 'en';
  const byId = new Map(scene.nodes.map((n) => [n.id, n]));
  // Provenance is stated per family in the caption (flows are computed, mechanisms stated, ...); an edge is marked
  // only where it differs from the rest of its family.
  const famOf = (e) => styleOf(e.type, { sign: e.sign }).family;
  const provOf = new Map([...new Set(scene.edges.map(famOf))].map((f) => [f, majority(scene.edges.filter((e) => famOf(e) === f).map((e) => e.provenance))]));
  const quiet = quietFamilies(scene.edges);
  const objects = [];
  // Nodes first: a connector's head lies on the node's edge and must not be hidden by the node's paper.
  for (const n of scene.nodes) objects.push(...stand(node(n), n.id));
  for (const e of scene.edges) {
    const fam = styleOf(e.type, { sign: e.sign }).family;
    const prov = provOf.get(fam);
    const showProv = Boolean(e.provenance && prov && e.provenance !== prov);
    objects.push(...stand(connector({ ...e, showProv, quietMid: quiet.has(fam), provWord: L === 'ru' ? PROV_WORD_RU[e.provenance] : undefined }), e.id));
  }
  if (scene.extras) objects.push(...scene.extras.map((o) => ({ ...o, shown: o.shown ?? true })));
  const runs = (scene.runs ?? scene.pulses ?? []).map((r) => {
    const e = scene.edges.find((x) => x.id === (r.edge));
    return e ? runAnims(e, { dur: r.dur ?? 0.8, at: r.at ?? 0, laps: r.laps ?? 1 }) : null;
  }).filter(Boolean);
  const beats = [{ id: 'rest', anims: [] }];
  if (runs.length || scene.runExtras?.length) beats.push({ id: 'run', anims: [...runs, ...(scene.runExtras ?? [])] });
  const fig = { format: 'mu-fig/1', id: scene.id, size: scene.size, objects, beats };

  const name = (id) => byId.get(id)?.name ?? byId.get(id)?.label ?? id;
  const sentences = scene.edges.map((e) => ({
    id: e.id,
    family: styleOf(e.type, { sign: e.sign }).family,
    text: sentenceOf(e.type, name(e.from), name(e.to), { lang, sign: e.sign, provenance: e.provenance, phrase: e.phrase, rate: e.rate, unit: e.unit, plural: Boolean(byId.get(e.from)?.plural), tail: e.tail }),
  }));
  const families = [...new Set(sentences.map((s) => s.family))];
  const boxes = new Map(scene.nodes.map((n) => [n.id, n.box]));
  const texts = objects.filter((o) => o.kind === 'text' && o.shown !== false);
  const metrics = {
    families: families.length,
    familyFaults: familyFaults(scene.edges.map((e) => e.type)),
    crossings: crossings(scene.edges.map((e) => e.points)),
    bends: scene.edges.reduce((s, e) => s + bends(e.points), 0),
    gaps: pictureGaps(scene.nodes, L),
    throughNodes: throughNodes(scene.edges, boxes),
    nodeGaps: nodeGaps(boxes, 12),
    cutLabels: cutLabels(objects),
    struckLabels: struckLabels(texts, scene.edges),
    wordsOnHeads: wordsOnHeads(texts.filter((t) => !/\.(tabno|mark)$/.test(t.id)), scene.edges),
    textOverlaps: textOverlaps(texts),
    samePictures: sameAsSiblings(scene.nodes),
    unbound: scene.allowed ? unboundPictures(scene.nodes, scene.allowed) : [],
    nodes: scene.nodes.length,
    edges: scene.edges.length,
    hidden: scene.hidden ?? 0,
  };
  const alts = scene.nodes.map((n) => ({ id: n.id, text: altOf(n, lang) }));
  const nodeFamilies = [...new Set(scene.nodes.map((n) => n.family))];
  const mixed = scene.edges.some((e) => e.provenance && e.provenance !== provOf.get(famOf(e)));
  const byProv = new Map();
  for (const [f, p] of provOf) if (p) byProv.set(p, [...(byProv.get(p) ?? []), f]);
  const one = byProv.size === 1;
  const said = [...byProv].map(([p, fs]) => (one ? PROV[p][L] : `${fs.map((f) => FAMILY_WORD[f]?.[L] ?? f).join(L === 'ru' ? ' и ' : ' and ')}${L === 'ru' ? ' — ' : ' are '}${PROV[p][L]}`));
  const caption = {
    provenance: said.length ? (L === 'ru' ? `${one ? 'Связи ' : ''}${said.join('; ')}${mixed ? ', кроме отмеченных' : ''}.` : `${one ? 'Relations ' : ''}${said.join('; ')}${mixed ? ' unless marked' : ''}.`).replace(/^./, (c) => c.toUpperCase()) : '',
    focus: scene.focusWhy?.[L] ?? '',
    timing: runs.length ? (L === 'ru' ? 'Время движения схематично: оно показывает порядок, а не длительность или скорость.' : 'Timing is schematic: it shows order, not duration or speed.') : '',
    hidden: scene.hidden ? (L === 'ru' ? `Ещё ${scene.hidden} связей этой линзы здесь не показаны.` : `${scene.hidden} more relations under this lens are not drawn here.`) : '',
  };
  return { fig, sentences, legend: families, nodeFamilies, metrics, alts, caption };
}
