/**
 * mu-atlas/1: one map of a course at four zooms, with the lessons' own ids (plan 3.4, note 31 B3). Pure.
 *
 * A node of the map is a thing a lesson already names: a knowledge node (course), a unit or a question
 * (chapter), a reasoning node (lesson), a part of the model (part). Its atlas id is `<lesson>/<id>`, and
 * `ref` is the id as the lesson, the ledger and the review card write it. An edge is a proposition.
 * Positions are stored and never recomputed for a node that already has one.
 */

export const FORMAT = 'mu-atlas/1';
export const ZOOMS = Object.freeze(['course', 'chapter', 'lesson', 'part']);
export const LANGS = Object.freeze(['en', 'ru']);
export const MAX_PHRASE_WORDS = 4;
/** An edge that no claim of the source states is the authors' own, and is labelled so. */
export const SYNTHESIS = 'SYNTHESIS';

export class AtlasError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AtlasError';
    this.code = code;
  }
}

/** Card sizes in map units, per zoom and kind. */
export const SIZES = Object.freeze({
  course: Object.freeze({ w: 264, h: 96 }),
  chapter: Object.freeze({ w: 220, h: 84 }),
  lesson: Object.freeze({ w: 176, h: 72 }),
  part: Object.freeze({ w: 156, h: 60 }),
});
export const GAP = Object.freeze({ x: 72, y: 28, group: 160 });

/** What a relation type says when the lesson gives no phrase of four words or fewer. */
export const TYPE_PHRASE = Object.freeze({
  // Said between two quoted titles («A» precedes «B»), so the Russian verbs take no case from the title
  // and agree with any title as subject (present or future tense, no past-tense gender).
  prerequisite: { en: 'is needed for', ru: 'предшествует' },
  causes: { en: 'causes', ru: 'вызывает' },
  'mechanism-step': { en: 'leads to', ru: 'ведёт к' },
  implies: { en: 'implies', ru: 'влечёт за собой' },
  'math-depends': { en: 'depends on', ru: 'зависит от' },
  supports: { en: 'supports', ru: 'подтверждает' },
  analogy: { en: 'is like', ru: 'похоже на' },
  contrast: { en: 'differs from', ru: 'отличается от' },
  contradicts: { en: 'contradicts', ru: 'противоречит' },
  before: { en: 'happens before', ru: 'предшествует' },
  'located-in': { en: 'is in', ru: 'находится в' },
  'part-of': { en: 'is part of', ru: 'входит в' },
  'applies-to': { en: 'applies to', ru: 'применяется к' },
  counterfactual: { en: 'would change', ru: 'изменит' },
  generalises: { en: 'generalises to', ru: 'обобщается на' },
  regulates: { en: 'regulates', ru: 'регулирует' },
  'functions-as': { en: 'works as', ru: 'работает как' },
});

export const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const list = (v) => (Array.isArray(v) ? v : []);
export const own = (map, key) => (isObj(map) && Object.hasOwn(map, key) ? map[key] : undefined);
export const wordsIn = (text) => String(text ?? '').trim().split(/\s+/u).filter(Boolean).length;
export const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const ID = /^[A-Za-z0-9_.-]+$/u;
export const isLocalId = (id) => typeof id === 'string' && ID.test(id) && !['__proto__', 'constructor', 'prototype'].includes(id);

/** Nodes and edges by id, and the edges at a node. */
export function indexAtlas(atlas) {
  const nodes = new Map(list(atlas?.nodes).map((n) => [n.id, n]));
  const edges = new Map(list(atlas?.edges).map((e) => [e.id, e]));
  return Object.freeze({
    node: (id) => nodes.get(id),
    edge: (id) => edges.get(id),
    at: (zoom) => [...nodes.values()].filter((n) => n.zoom === zoom),
    edgesAt: (zoom) => [...edges.values()].filter((e) => e.zoom === zoom),
    out: (id) => [...edges.values()].filter((e) => e.from === id),
    into: (id) => [...edges.values()].filter((e) => e.to === id),
    children: (id) => [...nodes.values()].filter((n) => n.parent === id),
  });
}
