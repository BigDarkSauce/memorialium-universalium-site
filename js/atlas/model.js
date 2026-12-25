/**
 * What the atlas draws at one zoom, as plain data: nodes with their state and wrapped titles, edges as
 * lines with a sentence, an island for each unit or question. Pure; js/atlas/view.js turns it into SVG.
 */
import { indexAtlas } from '../core/atlas/index.js';
import { routeOf } from './route.js';
import { partsOf, saidSentence } from './sentence.js';
import { nodeFamily, contentInset } from './grammar.js';

/** Under this scale a title would be smaller than 12 px on screen: titles are put away and stills remain. */
export const READABLE_SCALE = 0.93;
export const MAX_DRAWN = 200;

/** The lesson pages this build has. A link is made from this list and from nothing in the data. */
const PAGES = Object.freeze({ 's1-thylakoid': './s1.html', 's2-sampling': './s2.html' });

/** Per zoom: title size in map units, the still's box, and how many lines a card holds. */
export const CARD = Object.freeze({
  course: Object.freeze({ font: 15, lead: 18, lines: 5, still: Object.freeze({ w: 96, h: 72 }) }),
  chapter: Object.freeze({ font: 16, lead: 19, lines: 4, still: Object.freeze({ w: 72, h: 54 }) }),
  lesson: Object.freeze({ font: 15, lead: 16, lines: 4, still: Object.freeze({ w: 60, h: 45 }) }),
  part: Object.freeze({ font: 13, lead: 15, lines: 3, still: Object.freeze({ w: 48, h: 36 }) }),
});
const PAD = 8;
/** Mean advance of a letter of the interface face, in ems; Cyrillic runs wider. */
const ADVANCE = Object.freeze({ en: 0.56, ru: 0.66 });

/**
 * Break a text into lines of at most `chars` letters at its spaces. Nothing is cut and nothing is dropped:
 * `fits` is false when a word is longer than a line or the lines are more than `lines`.
 */
export function wrap(text, chars, lines) {
  const out = [];
  for (const word of String(text).trim().split(/\s+/u).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= chars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return { lines: out, fits: out.length <= lines && out.every((l) => l.length <= chars) };
}

const centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Where the line from `c` towards `towards` leaves the rectangle `r`. */
function exit(r, c, towards) {
  const dx = towards.x - c.x;
  const dy = towards.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const t = Math.min(dx === 0 ? Infinity : (r.w / 2) / Math.abs(dx), dy === 0 ? Infinity : (r.h / 2) / Math.abs(dy));
  return { x: c.x + dx * t, y: c.y + dy * t };
}

/** A straight edge from the border of one box to the border of the other, with its middle. */
export function edgeLine(from, to) {
  const a = centre(from);
  const b = centre(to);
  const p = exit(from, a, b);
  const q = exit(to, b, a);
  return { x1: p.x, y1: p.y, x2: q.x, y2: q.y, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 };
}

const KNOB_PAD = 16;
/** Where an edge's sign stands: the middle of the line, or the nearest point of it that lies on no card. */
export function knobAt(line, boxes) {
  const at = (k) => ({ x: line.x1 + (line.x2 - line.x1) * k, y: line.y1 + (line.y2 - line.y1) * k });
  const clear = (p) => !boxes.some((b) => p.x > b.x - KNOB_PAD && p.x < b.x + b.w + KNOB_PAD && p.y > b.y - KNOB_PAD && p.y < b.y + b.h + KNOB_PAD);
  for (let d = 0; d <= 0.4001; d += 0.05) for (const k of d === 0 ? [0.5] : [0.5 - d, 0.5 + d]) { const p = at(k); if (clear(p)) return p; }
  return at(0.5);
}

/** The smallest title, in map units: 12 px on the screen at the readable scale. */
const MIN_FONT = Math.ceil((12 / READABLE_SCALE) * 10) / 10;
const STILL_SIZES = Object.freeze([1, 0.8, 0.64]);
const GAP = 4;
const SIGN = 28;

/**
 * The title of a node laid into its card. A card with a still keeps it: the title is set beside the still
 * at the level's size, then smaller (never under 12 px on the screen at the readable scale), then beside a
 * smaller still. Only a card with no still gives the title its whole width.
 */
function laidIn(n, lang) {
  const card = CARD[n.zoom];
  const label = n.title?.[lang] ?? n.title?.en ?? n.id;
  const advance = ADVANCE[lang === 'ru' ? 'ru' : 'en'];
  const fonts = [...new Set([card.font, card.font - 1, MIN_FONT].filter((f) => f >= MIN_FONT))];
  const lay = (font, textW) => {
    const lead = font + (card.lead - card.font);
    return { font, lead, ...wrap(label, Math.max(1, Math.floor(textW / (font * advance))), Math.max(1, Math.floor((n.h - 2 * GAP) / lead))) };
  };
  const middle = (tried) => (n.h - tried.lines.length * tried.lead) / 2 + tried.font * 0.82;
  if (n.still) {
    for (const k of STILL_SIZES) {
      const still = { w: Math.round(card.still.w * k), h: Math.round(card.still.h * k) };
      for (const font of fonts) {
        const tried = lay(font, n.w - still.w - 3 * PAD);
        if (tried.fits) return { label, ...tried, textX: PAD + still.w + PAD, textW: n.w - still.w - 3 * PAD, textTop: middle(tried), showStill: true, still, pic: { x: PAD, y: (n.h - still.h) / 2, w: still.w, h: still.h } };
      }
    }
    // No room beside the picture (a long word): the title goes across the head of the card, the picture under it.
    const small = { w: Math.round(card.still.w * STILL_SIZES.at(-1)), h: Math.round(card.still.h * STILL_SIZES.at(-1)) };
    for (const font of fonts) {
      const tried = lay(font, n.w - 2 * PAD);
      if (tried.fits && tried.lines.length * tried.lead + small.h + 2 * GAP <= n.h) return { label, ...tried, textX: PAD, textW: n.w - 2 * PAD, textTop: GAP + font * 0.82, showStill: true, still: small, pic: { x: PAD, y: n.h - small.h - GAP, w: small.w, h: small.h } };
    }
  }
  // A step with no picture of its own carries the sign of its kind where the picture would stand, if the title leaves room.
  if (!n.still && n.zoom === 'lesson') {
    for (const font of fonts) { const tried = lay(font, n.w - SIGN - 3 * PAD); if (tried.fits) return { label, ...tried, textX: PAD + SIGN + PAD, textW: n.w - SIGN - 3 * PAD, textTop: middle(tried), showStill: false, sign: { x: PAD, y: (n.h - SIGN) / 2, w: SIGN, h: SIGN } }; }
  }
  for (const font of fonts) { const tried = lay(font, n.w - 2 * PAD); if (tried.fits) return { label, ...tried, textX: PAD, textW: n.w - 2 * PAD, textTop: middle(tried), showStill: false }; }
  const last = lay(MIN_FONT, n.w - 2 * PAD);
  return { label, ...last, textX: PAD, textW: n.w - 2 * PAD, textTop: middle(last), showStill: false };
}

/** The title and picture laid inside the node's outline: a pointed or rounded family keeps its content in from its ends. */
function titled(n, lang) {
  const ins = contentInset(nodeFamily(n.kind), n.w, n.h);
  const laid = laidIn({ ...n, w: n.w - ins.l - ins.r, h: n.h - ins.t - ins.b }, lang);
  const at = (r) => (r ? { ...r, x: r.x + ins.l, y: r.y + ins.t } : r);
  return { ...laid, textX: laid.textX + ins.l, textTop: laid.textTop + ins.t, pic: at(laid.pic), sign: at(laid.sign) };
}

const boxOf = (rects) => {
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return { x, y, w: Math.max(...rects.map((r) => r.x + r.w)) - x, h: Math.max(...rects.map((r) => r.y + r.h)) - y };
};

/** One island for each group of a zoom: a unit's concepts or parts, a question's reasoning, a unit's route. */
function islandsOf(ix, nodes, zoom, lang) {
  const groups = new Map();
  for (const n of nodes) {
    const key = zoom === 'lesson' ? n.parent : n.lesson;
    (groups.get(key) ?? groups.set(key, []).get(key)).push(n);
  }
  return [...groups].map(([key, members]) => {
    const named = ix.node(key);
    // On the route a unit is itself a node, so its island is a plain band without a name.
    return { id: key, lesson: members[0].lesson, title: named?.title?.[lang] ?? named?.title?.en ?? key, box: boxOf(members), plain: zoom === 'chapter' };
  });
}

/**
 * @param {object} atlas mu-atlas/1
 * @param {'course'|'chapter'|'lesson'|'part'} zoom
 * @param {{ lang: string, fog: { nodes: Map, edges: Map } }} opts
 * @returns {{ zoom: string, nodes: object[], edges: object[], islands: object[], box: object }}
 */
export function sceneOf(atlas, zoom, { lang, fog }) {
  const ix = indexAtlas(atlas);
  const mine = ix.at(zoom);
  if (mine.length > MAX_DRAWN) throw new RangeError(`the ${zoom} zoom holds ${mine.length} nodes; at most ${MAX_DRAWN} are drawn`);
  const nodes = mine.map((n) => {
    const known = fog.nodes.get(n.id) ?? { state: 'unknown', lapsed: false };
    return {
      id: n.id, ref: n.ref, kind: n.kind, zoom, lesson: n.lesson, x: n.x, y: n.y, w: n.w, h: n.h, stillRef: n.still ?? null,
      state: known.state, lapsed: known.lapsed, ...CARD[zoom], ...titled(n, lang),
    };
  });
  const edges = ix.edgesAt(zoom).map((e) => {
    const known = fog.edges.get(e.id) ?? { state: 'unknown', produced: false };
    const route = routeOf(ix.node(e.from), ix.node(e.to), mine.filter((m) => m.id !== e.from && m.id !== e.to));
    return {
      id: e.id, from: e.from, to: e.to, type: e.type, phrase: partsOf(atlas, e.id, lang).phrase,
      sentence: saidSentence(atlas, e.id, lang), produced: known.produced === true, state: known.state,
      own: e.provenance === 'SYNTHESIS', path: route.path, knob: route.knob, bent: route.bent, through: route.through,
      line: { x1: route.x1, y1: route.y1, x2: route.x2, y2: route.y2 }, pts: route.pts,
    };
  });
  return { zoom, nodes, edges, islands: islandsOf(ix, mine, zoom, lang), box: boxOf(mine) };
}

/**
 * Where a node leads: one step deeper on the map, and the page of its lesson.
 * @returns {{ deeper: { zoom: string, id: string }|null, href: string|null, at: { question: string|null, node: string|null } }|null}
 */
export function entryOf(atlas, id) {
  const ix = indexAtlas(atlas);
  const n = ix.node(id);
  if (!n) return null;
  const to = (zoom, target) => (target && ix.node(target)?.zoom === zoom ? { zoom, id: target } : null);
  let deeper = null;
  if (n.kind === 'unit') deeper = to('course', ix.at('course').find((c) => c.lesson === n.lesson)?.id);
  else if (n.kind === 'question') deeper = to('lesson', ix.children(n.id)[0]?.id);
  else if (n.zoom === 'course') deeper = to('lesson', `${n.opens.lesson}/${n.opens.node}`);
  else if (n.zoom === 'lesson') deeper = to('part', ix.at('part').find((p) => p.lesson === n.lesson && p.opens?.node === n.ref)?.id);
  const href = Object.hasOwn(PAGES, n.opens?.lesson) ? PAGES[n.opens.lesson] : null;
  return { deeper, href, at: { question: n.opens?.question ?? null, node: n.opens?.node ?? null } };
}
