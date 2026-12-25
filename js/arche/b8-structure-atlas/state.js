/**
 * Pattern B8: what one node puts on the sheet. Pure. A node shows one level of the ladder (membrane, complex or
 * reaction centre) as a side view of the measured structure; the membrane slab is drawn at every level (the
 * landmark), the parts keep one identity ink at every level, and the ladder column says where the view stands.
 * What an act asks is held back until it is answered: the lit place's name, the measured span, the ladder's order.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { sizeOf, rounded, ladderOf, sideOf, PLAIN_INK } from './model.js';
import { formOf } from './acts.js';
import { stageSpecOf, stageFacts } from './stage.js';

export const ID = 'B8';
export const TITLE = 'structure atlas';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(v, k) ? v[k] : all));
/** A measured size as the language writes it: one decimal, half up, with its decimal mark. */
export const shown = (v, lang) => rounded(v, 1).toFixed(1).replace('.', lang === 'ru' ? ',' : '.');

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!lesson.model?.geometry) throw new PatternError('pattern-model', 'the lesson has no measured mu-atlas3/1 geometry');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  // On the room's 3D stage: the compiled photosystem II seated in its membrane (stage.js).
  const stageSpec = stageSpecOf(lesson);
  return Object.freeze({ id: ID, title: TITLE, view: 'stage', ancestors, stageSpec, lifts: stageSpec.lifts, ...stageFacts() });
}

/** Which parts each view draws: the membrane view only the whole outline; the centre view its core. */
const PARTS_AT = Object.freeze({ membrane: [], complex: null, centre: ['d1', 'd2'] });

function sizeText(lesson, level, lang, hidden) {
  if (!level?.size || hidden) return null;
  const u = lesson.model.units?.[lang] ?? 'nm';
  const v = shown(sizeOf(lesson.model, level.size), lang);
  return fill(say(lesson, lang, `mark.size.${level.size}`), { v, u, w: shown(sizeOf(lesson.model, 'width'), lang) });
}

/** The ladder column: every level, the current one marked; held back (pencil) while the order is asked. */
function rungsOf(lesson, level, lang, { asking, solved, held }) {
  const ladder = ladderOf(lesson.model) ?? [];
  const u = lesson.model.units?.[lang] ?? 'nm';
  return ladder.map((id) => {
    const l = list(lesson.model.levels).find((x) => x.id === id);
    // A size the open act asks for is held back on the ladder too.
    const size = l.size && l.size !== held ? `${shown(sizeOf(lesson.model, l.size), lang)} ${u}` : '';
    return { id, label: asking ? null : labelOf(l, lang), size: asking ? '' : size, here: id === level.id, lit: solved || id === level.id };
  });
}

export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const m = lesson.model;
  const level = list(m.levels).find((l) => l.id === node.level);
  if (!level?.view) throw new PatternError('pattern-node', `node "${nodeId}" shows no drawn level`);
  const form = formOf(node.act);
  const view = level.view;
  const want = PARTS_AT[view];
  const parts = list(m.parts).filter((p) => view !== 'membrane' && (want === null || want.includes(p.id)))
    .map((p) => ({ id: p.id, group: p.group, ...(Array.isArray(p.groups) ? { groups: p.groups } : {}), ink: p.ink, plain: p.ink === PLAIN_INK, label: labelOf(p, lang) }));
  const lit = form === 'part' ? node.act.site : null;
  const focus = new Set([...list(node.focus), ...(form === 'side' ? [node.act.site] : [])]);
  const siteIds = view === 'centre' ? list(m.sites).map((s) => s.id) : [...focus];
  const sites = siteIds.map((id) => {
    const s = list(m.sites).find((x) => x.id === id);
    const named = !(id === lit && !solved) && !(form === 'side' && id === node.act.site && !solved && view !== 'centre');
    return { id, label: named ? labelOf(s, lang) : '?', lit: id === lit || focus.has(id), side: sideOf(m, id) };
  });
  return {
    node: nodeId, lang, view, level: level.id, act: form, solved,
    parts, sites,
    span: form === 'distance' && solved ? ['p680', 'oec'] : null,
    brackets: form === 'ratio' && solved,
    // A side answered: the membrane face the site stands beyond is marked under it.
    face: form === 'side' && solved ? { site: node.act.site, side: sideOf(m, node.act.site) } : null,
    size: sizeText(lesson, level, lang, form === 'distance' && !solved),
    rungs: rungsOf(lesson, level, lang, { asking: form === 'order' && !solved, solved: form === 'order' && solved || node.kind === 'recap', held: form === 'distance' && !solved ? node.act.of : null }),
    words: { lumen: say(lesson, lang, 'mark.lumen'), stroma: say(lesson, lang, 'mark.stroma'), slab: say(lesson, lang, 'mark.slab'), method: say(lesson, lang, 'mark.method'), ladder: say(lesson, lang, 'mark.ladder'), unit: m.units?.[lang] ?? 'nm' },
    geometry: m.geometry,
  };
}
