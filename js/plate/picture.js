// What a node looks like. No node of a plate is a name in a frame: each carries a picture of the
// thing it names, chosen here and inked beside the name (graphplate.js).
//
//   pictureOf(node, inst) -> Picture   which picture: pure, from the node alone
//   inkPicture(id, picture, box, angles, tone) -> { wash, hatch, fill, ink, drawn }   scene parts
//
// A Picture is one of
//   { as: 'glyph', glyph }             the author's own drawing (node.glyph, SPEC section 6)
//   { as: 'prop', prop, variant?, pose?, mark?, badge? }  a modelled object of the scene library: the very
//                                      strokes that lie on the page before the 3D model lifts off it
//                                      (js/scene/props, read only; js/scene/kit/sketch.js projects them)
//   { as: 'symbol', symbol }           a symbol or a small graph of js/plate/symbols.js
//                                      pose: { channel: share of its range }, the state the object is
//                                      drawn in (a piston run out or pushed home, a thermometer high or low),
//                                      so that two nodes showing one object in two states do not look alike;
//                                      badge: the symbol of an argument's role (question, objection) on its corner
// in that order of preference (round 6): the prop of the scene actor that this node is tied to, alone
// or with other nodes (scene.links: the node is that object, and its picture is what rises when the
// scene is raised; its name may set the object's pose or lay an accent or a badge over it, never
// change the object); the author's drawing; a prop the node asks for by name (node.prop); a prop or
// symbol its own name calls for (js/plate/lexicon.js, first entry that holds wins); and only
// last the symbol of its role in its kind of figure. Every node therefore has a picture, and the same name always
// gets the same one, on every plate.
//
// The prop library needs three.js. Where that cannot be loaded (a page without the import map)
// or a prop cannot be built, the node falls back to its role's symbol, and still has a picture.

import * as rough from './rough.js';
import { ellipsePoly } from './geom.js';
import { inkGlyph } from './glyph.js';
import { SYMBOLS, symbolIn } from './symbols.js';
import { LEXICON, prop, sym } from './lexicon.js';

export { LEXICON };

const library = await import('../scene/props/index.js').then(async (props) => ({ props, materials: await import('../scene/materials.js') })).catch(() => null);

/** The symbol a node takes from its role when its name calls for nothing in particular. */
const ROLE = Object.freeze({
  argument: { question: 'question', position: 'speech', claim: 'speech', evidence: 'magnifier', objection: 'objection' },
  proof: { definition: 'book', assumption: 'given', lemma: 'steps', step: 'steps', theorem: 'therefore' },
});
const KIND = Object.freeze({ statechart: 'station', process: 'cycle', causal: 'bars', argument: 'speech', analogy: 'thing', proof: 'steps', timeline: 'calendar' });

const hasProp = (name) => library !== null && name !== 'relief' && library.props.hasProp(name);
const isGlyph = (g) => g !== null && typeof g === 'object' && Array.isArray(g.shapes) && g.shapes.length > 0;

/** Whether the scene's prop library could be loaded here (false: every prop falls back to a symbol). */
export const hasLibrary = () => library !== null;

/**
 * The actor of the lesson's scene a node is tied to (scene.links, SPEC "Scenes"), or null.
 * @param {object|null|undefined} scene mu-scene/1
 * @param {string|undefined} instrumentId
 * @param {string} nodeId
 * @returns {{ id: string, prop: string, variant?: string, tone?: string }|null}
 */
export function linkedActor(scene, instrumentId, nodeId) {
  const links = Array.isArray(scene?.links) ? scene.links : [];
  const hit = links.find((l) => l?.node === `${instrumentId}/${nodeId}` || l?.node === nodeId);
  const actor = hit ? (Array.isArray(scene.actors) ? scene.actors : []).find((a) => a?.id === hit.actor) : null;
  if (!actor || typeof actor.prop !== 'string') return null;
  return { id: actor.id, prop: actor.prop, ...(typeof actor.p?.variant === 'string' ? { variant: actor.p.variant } : {}), ...(typeof actor.p?.tone === 'string' ? { tone: actor.p.tone } : {}) };
}

/** How many nodes of an instrument the scene ties to one actor. */
function linksTo(scene, instrumentId, actorId) {
  const links = Array.isArray(scene?.links) ? scene.links : [];
  return links.filter((l) => l?.actor === actorId && typeof l.node === 'string' && (l.node.startsWith(`${instrumentId}/`) || !l.node.includes('/'))).length;
}

/**
 * The picture of a node: its own drawing; the prop it asks for; the object of the lesson's scene it
 * alone stands for; what its name calls for; an object it shares with other nodes; and only then
 * the mark of its role.
 * @param {{ id: string, label?: string, kind?: string, glyph?: object, prop?: string, variant?: string }} n
 * @param {{ id?: string, kind: string, title?: string }} inst the instrument the node belongs to
 * @param {object|null} [scene] the lesson's scene (mu-scene/1), for the node's linked actor
 * @returns {{ as: 'glyph', glyph: object } | { as: 'prop', prop: string, variant?: string, pose?: object, mark?: string } | { as: 'symbol', symbol: string }}
 */
export function pictureOf(n, inst, scene = null) {
  const role = sym(ROLE[inst?.kind]?.[n?.kind] ?? KIND[inst?.kind] ?? 'thing');
  // an objection is an objection whatever it is about: its cross is what the reader must see
  const argued = inst?.kind === 'argument' && (n?.kind === 'objection' || n?.kind === 'question');
  const actor = linkedActor(scene, inst?.id, n?.id);
  const name = String(n?.label ?? n?.id ?? '').toLowerCase();
  const about = String(inst?.title ?? '').toLowerCase();
  const called = LEXICON.find(([pattern, picture, context]) => pattern.test(name) && (!context || context.test(about)) && (picture.as === 'symbol' || hasProp(picture.prop)))?.[1] ?? null;
  // A node tied to an object of the lesson's scene (scene.links), alone or with other nodes, is drawn
  // as that object before anything else, the author's own drawing included: these are the strokes
  // that leave the page when the scene is raised (js/stage/popout.js), so the eye follows one drawing
  // from the page into the model. What the name adds is a state of the same object (its pose, when
  // the name calls for the same prop) or a small accent over it; an objection or a question keeps
  // its cross or its question mark as a badge on the object's corner.
  if (actor && hasProp(actor.prop) && linksTo(scene, inst?.id, actor.id) >= 1) {
    const same = called?.as === 'prop' && called.prop === actor.prop;
    const drawn = prop(actor.prop, actor.variant, same ? called.pose : undefined, (same ? called.mark : undefined) ?? markOf(name));
    return argued ? Object.freeze({ ...drawn, badge: role.symbol }) : drawn;
  }
  if (isGlyph(n?.glyph)) return { as: 'glyph', glyph: n.glyph };
  if (typeof n?.prop === 'string' && hasProp(n.prop)) return prop(n.prop, typeof n.variant === 'string' ? n.variant : undefined);
  if (argued) return role;
  return called ?? role;
}

/**
 * The picture of a plotted curve (plot.js): the object of the scene it is tied to (cast.js seriesLinks);
 * else a small graph its name calls for (lexicon.js, graphs only); else the curve's own shape in small,
 * on a pair of axes. A curve that stands for no object of the scene is not dressed as one.
 * @param {{ prop: string, p?: { variant?: string } }|null} actor
 * @param {number[][]} shape the curve sampled at the step's setting, in a 100 by 100 box (y down)
 * @param {string} tone the curve's hue
 * @param {string} [label] the curve's name @param {string} [title] the plot's title
 * @returns {{ as: 'prop', prop: string, variant?: string } | { as: 'symbol', symbol: string } | { as: 'glyph', glyph: object }}
 */
export function seriesPicture(actor, shape, tone, label = '', title = '') {
  if (actor && typeof actor.prop === 'string' && hasProp(actor.prop)) return prop(actor.prop, typeof actor.p?.variant === 'string' ? actor.p.variant : undefined);
  // a small graph its name calls for (a mean is a balanced beam, a median the middle of the values in order)
  const [name, about] = [String(label).toLowerCase(), String(title).toLowerCase()];
  const called = LEXICON.find(([pattern, picture, context]) => picture.as === 'symbol' && pattern.test(name) && (!context || context.test(about)))?.[1];
  if (called && ['mean', 'median', 'bell', 'pie', 'sum', 'trend', 'bars', 'alarm', 'crowd', 'sample', 'dice'].includes(called.symbol)) return called;
  const pts = (Array.isArray(shape) ? shape : []).filter((p) => Array.isArray(p) && p.every(Number.isFinite));
  return { as: 'glyph', glyph: { shapes: [
    { t: 'line', pts: [[12, 86], [90, 86]], tone: 'ink' }, { t: 'line', pts: [[12, 86], [12, 12]], tone: 'ink' },
    ...(pts.length >= 2 ? [{ t: 'path', pts, tone }] : []),
  ] } };
}

/** The accent a name lays over a modelled object it is tied to: a positive or a negative result. */
function markOf(name) {
  if (/\bnegative\b/.test(name)) return 'minus';
  if (/\bpositive\b/.test(name)) return 'plus';
  return undefined;
}

// ------------------------------------------------------------------ prop sketches

const sketches = new Map();
let paint = null;

/**
 * The flat sketch of a prop, built once: its visible feature strokes and outline in the fixed
 * oblique view, as polylines in a unit square (x right, y down, the drawing centred and filling
 * the square's longer side). null when the prop cannot be built here.
 * @param {string} name @param {string} [variant] @param {Record<string, number>} [pose] channel -> share of its range
 * @returns {{ lines: number[][][], aspect: number }|null}
 */
export function propSketch(name, variant, pose) {
  const key = `${name}/${variant ?? ''}${pose ? `/${JSON.stringify(pose)}` : ''}`;
  if (sketches.has(key)) return sketches.get(key);
  let made = null;
  if (hasProp(name)) {
    try {
      // the sketch has no colour; any token set lets the library assemble the model
      paint ??= library.materials.painter({ hex: new Proxy({}, { get: () => '#808080' }), hatch: {}, gap: 5 });
      const model = library.props.makeProp(name, variant ? { variant } : {}, { paint, seed: `${name}/${variant ?? ''}` });
      const at = (channel, share) => { const [lo, hi] = model.ranges[channel] ?? [0, 1]; model.set(channel, lo + (hi - lo) * share); };
      // an object drawn in a state is framed by the whole of its travel, so that the state is seen
      // as a difference in the drawing and not scaled away
      let frame = null;
      for (const channel of Object.keys(pose ?? {})) for (const end of [0, 1]) {
        at(channel, end);
        const b = model.sketch().box;
        frame = frame === null ? [...b] : [Math.min(frame[0], b[0]), Math.min(frame[1], b[1]), Math.max(frame[2], b[2]), Math.max(frame[3], b[3])];
      }
      for (const [channel, share] of Object.entries(pose ?? {})) at(channel, Math.max(0, Math.min(1, Number(share) || 0)));
      const { lines, box: own } = model.sketch();
      const box = frame ?? own;
      const [w, h] = [box[2] - box[0], box[3] - box[1]];
      const k = 1 / Math.max(w, h, 1e-6);
      made = { aspect: w / Math.max(h, 1e-6), lines: lines.map((l) => l.pts.map((p) => [0.5 + (p[0] - (box[0] + box[2]) / 2) * k, 0.5 - (p[1] - (box[1] + box[3]) / 2) * k])) };
      if (made.lines.length === 0) made = null;
    } catch { made = null; }
  }
  sketches.set(key, made);
  return made;
}

const joined = new WeakMap();
const at = (p) => `${Math.round(p[0] * 4096)},${Math.round(p[1] * 4096)}`;

/**
 * A model hands its outline over in short pieces (a person's silhouette is some two hundred of them,
 * each a few hundredths of the drawing long). Pieces that meet end to start are one pen stroke: they
 * are joined here, both ways, so that a small picture keeps its outline and loses only the details
 * that really are too small to be seen. Built once per sketch.
 * @param {{ lines: number[][][] }} sketch
 * @returns {{ pts: number[][], len: number }[]}
 */
export function strokesOf(sketch) {
  if (joined.has(sketch)) return joined.get(sketch);
  const lines = sketch.lines.filter((l) => l.length >= 2);
  const starts = new Map();
  const ends = new Map();
  lines.forEach((l, i) => { (starts.get(at(l[0])) ?? starts.set(at(l[0]), []).get(at(l[0]))).push(i); (ends.get(at(l[l.length - 1])) ?? ends.set(at(l[l.length - 1]), []).get(at(l[l.length - 1]))).push(i); });
  const used = new Uint8Array(lines.length);
  const free = (list) => (list ?? []).find((j) => !used[j]);
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (used[i]) continue;
    used[i] = 1;
    let pts = lines[i];
    for (let next = free(starts.get(at(pts[pts.length - 1]))); next !== undefined; next = free(starts.get(at(pts[pts.length - 1])))) { used[next] = 1; pts = pts.concat(lines[next].slice(1)); }
    for (let prev = free(ends.get(at(pts[0]))); prev !== undefined; prev = free(ends.get(at(pts[0])))) { used[prev] = 1; pts = lines[prev].slice(0, -1).concat(pts); }
    let len = 0;
    for (let k = 1; k < pts.length; k += 1) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    out.push({ pts, len });
  }
  joined.set(sketch, out);
  return out;
}

/** One path for a whole sketch at a size: strokes too short to be seen at that size are left out. */
function sketchPath(sketch, box) {
  const side = Math.min(box.w, box.h);
  const [x0, y0] = [box.x - side / 2, box.y - side / 2];
  const least = side < 44 ? 2.4 : 1.2;
  let d = '';
  for (const { pts, len } of strokesOf(sketch)) {
    if (len * side < least) continue;
    d += `M${pts.map((p) => `${rough.r1(x0 + p[0] * side)} ${rough.r1(y0 + p[1] * side)}`).join('L')}`;
  }
  return d;
}

/**
 * The badge of an argument's role on the corner of an object drawn for it: a disc of paper over the
 * object's strokes, and on it the question mark or the cross of an objection.
 * @param {string} id @param {string} symbol @param {{ x: number, y: number, w: number, h: number }} box the picture's square
 * @param {Record<string, number>} angles
 * @returns {object[]} ink strokes
 */
function badgeInk(id, symbol, box, angles) {
  const r = box.w * 0.21;
  const [cx, cy] = [box.x + box.w / 2 - r * 0.9, box.y - box.h / 2 + r * 0.9];
  const g = inkGlyph(`${id}/badge`, symbolIn(symbol, 'accent'), { x: cx, y: cy, w: r * 1.7, h: r * 1.7 }, angles);
  const tone = symbol === 'objection' ? 'a' : 'ink';
  return [
    { d: rough.loop(`${id}/badge/o`, ellipsePoly(cx, cy, r, r, 10), { passes: 1, rough: 0.4 })[0], cls: 'sign', tone, dash: null },
    ...g.ink.map((s) => ({ ...s, cls: 'hair', tone })),
    // a solid dot of the symbol (the point of a question mark) would lie under the disc: it is inked as a ring instead
    ...g.fill.filter((f) => f.tone === 'accent').map((f) => ({ d: f.d, cls: 'mark', tone: 'accent', dash: null })),
  ];
}

/**
 * Ink a picture into a square.
 * @param {string} id seed identity
 * @param {ReturnType<typeof pictureOf>} picture
 * @param {{ x: number, y: number, w: number, h: number }} box centre-based square
 * @param {Record<string, number>} angles hatch angle per tone
 * @param {string} tone the hue of what the node belongs to: one entity keeps one hue
 * @returns {{ wash: object[], hatch: object[], fill: object[], ink: object[], drawn: { as: string, name: string } }}
 */
export function inkPicture(id, picture, box, angles, tone = 'ink') {
  if (picture.as === 'glyph') return { ...inkGlyph(`${id}/g`, picture.glyph, box, angles), drawn: { as: 'glyph', name: 'own' } };
  if (picture.as === 'prop') {
    const sketch = propSketch(picture.prop, picture.variant, picture.pose);
    const d = sketch ? sketchPath(sketch, { ...box, w: box.w * 0.86, h: box.h * 0.86 }) : '';
    if (d) {
      // the object stands on a ground of its group's hue; the strokes are the model's own
      const pad = ellipsePoly(box.x, box.y, box.w / 2, box.h / 2, 12);
      // a state the strokes cannot show (a bulb that is lit) is a small accent laid over the object
      const over = picture.mark && SYMBOLS[picture.mark] ? inkGlyph(`${id}/m`, symbolIn(picture.mark, 'accent'), box, angles) : { fill: [], ink: [] };
      const badge = picture.badge && SYMBOLS[picture.badge] ? badgeInk(id, picture.badge, box, angles) : [];
      return {
        wash: [{ d: rough.wash(`${id}/pad`, pad, { spread: 1.4, shift: 0.8 })[0], tone, layer: 0 }], hatch: [], fill: over.fill,
        ink: [{ d, cls: 'hair pic', dash: null }, ...over.ink.map((s) => ({ ...s, tone: 'accent' })), ...badge],
        drawn: { as: 'prop', name: `${picture.variant ? `${picture.prop}/${picture.variant}` : picture.prop}${picture.mark ? `+${picture.mark}` : ''}${badge.length > 0 ? `#${picture.badge}` : ''}`, prop: picture.prop, variant: picture.variant ?? null, pose: picture.pose ?? null },
      };
    }
  }
  const name = picture.as === 'symbol' && SYMBOLS[picture.symbol] ? picture.symbol : 'thing';
  return { ...inkGlyph(`${id}/s`, symbolIn(name, tone === 'ink' ? 'c' : tone), box, angles), drawn: { as: 'symbol', name } };
}
