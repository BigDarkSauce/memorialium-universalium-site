// The cast: every object of the lesson's scene has a picture on the plate. An actor that no node of
// the instrument stands for (a chart's plate has no nodes at all; a bench has only its parts) is
// drawn in a strip of pictures along the foot of the figure, inside the frame and above the footer,
// so that when the scene is raised it rises from its own picture and not from a row parked over the
// caption. The strip is part of the figure: js/plate/pictures.js hands its pictures to the lift like
// any node's, as { nodeId: 'cast:<actorId>', actorId, ... }.
//
//   castOf(scene, inst, nodes) -> actor[]       the actors no node gives a picture to, in scene order
//   castBand(scene, inst, nodes, width) -> { cast, rows, h }   the strip's rows and height (0: no strip)
//   castElements(cast, band, area, seed, angles) -> scene elements (type 'derived', furniture, cast)
//   mountCast(host, scene, opts) -> { root, destroy }   a strip of its own, for a page with no plate
//                                                (the bench); nodePictures(host) then reads it
//
// Pure apart from mountCast. A picture is the actor's own prop sketch (picture.js), so the strokes
// on the page are the strokes that lift off it.

import { linkActors, actorOfNode } from '../stage/scene-link.js';
import { inkPicture, pictureOf, linkedActor } from './picture.js';
import { wrapAll, measure, textBox, TYPE, LINE } from './labels.js';
import { unionBox } from './geom.js';

/** Plate units: picture side, gap between picture and name, side margin, height of a row, and the most lines a name takes. */
export const CAST = Object.freeze({ side: 44, gap: 6, pad: 12, row: 52, lines: 3, top: 6, most: 12 });
const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);

const actorsOf = (scene) => (Array.isArray(scene?.actors) ? scene.actors.filter((a) => a && typeof a.id === 'string' && typeof a.prop === 'string') : []);

/**
 * The plate's node pictures as linkActors reads them: id, name, prop and the actor the node is tied to.
 * @param {object} inst @param {object|null} scene
 * @returns {{ id: string, label: string, prop: string|null, variant: string|null, actor: string|null }[]}
 */
export function nodeLinks(inst, scene) {
  if (inst?.kind === 'plot') return seriesLinks(inst, scene);
  return (Array.isArray(inst?.nodes) ? inst.nodes : []).map((n) => {
    const pic = pictureOf(n, inst, scene);
    return { id: n.id, label: n.label ?? n.id, prop: pic.as === 'prop' ? pic.prop : null, variant: pic.as === 'prop' ? pic.variant ?? null : null, actor: linkedActor(scene, inst?.id, n.id)?.id ?? null };
  });
}

/** Words that tie nothing to anything: a curve "of the five" is not the fifth commuter. */
const STOP = new Set(['the', 'and', 'for', 'per', 'with', 'from', 'who', 'are', 'all', 'its', 'into', 'about', 'что', 'это', 'для']);
const plain = (text) => String(text ?? '').split(/\s+/).filter((w) => !STOP.has(w.toLowerCase().replace(/[^\p{L}]/gu, ''))).join(' ');

/**
 * The curves of a plot as the lift reads their pictures (round 6): a curve is the plot's node. A curve
 * the scene ties to an actor (scene.links), or whose name shares its words with one actor's (the same
 * pairing the lift makes, js/stage/scene-link.js linkActors), is drawn at its end as that actor's object
 * and the object rises from there; that actor then has no picture in the strip. The pairing is stamped
 * on the picture (data-actor), so the lift ties the same pairs.
 * @param {object} inst a plot @param {object|null} scene
 * @returns {{ id: string, label: string, prop: string|null, variant: string|null, actor: string|null }[]}
 */
export function seriesLinks(inst, scene) {
  const fns = inst?.kind === 'plot' && Array.isArray(inst.fns) ? inst.fns.filter((f) => f && typeof f.id === 'string') : [];
  const nodes = fns.map((f) => ({ id: f.id, label: plain(f.label ?? f.id), prop: null, variant: null, actor: actorOfNode(scene, inst.id, f.id) }));
  if (nodes.length === 0 || actorsOf(scene).length === 0) return nodes;
  const tie = Object.entries(linkActors(scene, inst.id, nodes));
  return nodes.map((n) => {
    const id = tie.find(([, node]) => node === n.id)?.[0] ?? null;
    const a = actorsOf(scene).find((x) => x.id === id);
    return { ...n, actor: a ? a.id : null, prop: a?.prop ?? null, variant: typeof a?.p?.variant === 'string' ? a.p.variant : null };
  });
}

/**
 * The actors of the scene that no node of this instrument gives a picture to, in scene order: the
 * same pairing the lift makes (js/stage/scene-link.js linkActors), so that each actor has exactly
 * one picture to rise from.
 * @param {object|null} scene mu-scene/1 @param {object} inst @param {object[]} [nodes] from nodeLinks
 * @returns {object[]}
 */
export function castOf(scene, inst, nodes = nodeLinks(inst, scene)) {
  const actors = actorsOf(scene);
  if (actors.length === 0) return [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // a node the author tied to one actor is that actor's picture: an actor that would only borrow it by a
  // shared word ("healthy", "cold") gets a picture of its own, which the lift then takes first
  const tied = new Set(Object.entries(linkActors(scene, inst?.id, nodes)).filter(([actor, node]) => { const own = byId.get(node)?.actor ?? null; return own === null || own === actor; }).map(([actor]) => actor));
  return actors.filter((a) => !tied.has(a.id)).slice(0, CAST.most);
}

const nameOf = (a) => String(a.name ?? a.id);

/**
 * How the strip is set: one row when every name fits beside its picture in three lines, else as
 * many rows as that needs. Returns the height the figure gives up at its foot.
 * @param {object[]} cast @param {number} width the figure's width
 * @returns {{ rows: object[][], perRow: number, w: number, h: number }}
 */
export function castLayout(cast, width) {
  if (cast.length === 0) return { rows: [], perRow: 0, w: 0, h: 0 };
  const room = width - 2 * CAST.pad;
  for (let perRow = cast.length; perRow >= 1; perRow -= 1) {
    const w = Math.min(230, room / perRow);
    const text = w - CAST.side - CAST.gap - 8;
    if (text < 40) continue;
    const fits = cast.every((a) => wrapAll(nameOf(a), text, TYPE, 'sans').length <= CAST.lines && measure(longest(nameOf(a)), TYPE, 'sans') <= text);
    if (!fits && perRow > 1) continue;
    const rows = [];
    for (let i = 0; i < cast.length; i += perRow) rows.push(cast.slice(i, i + perRow));
    return { rows, perRow, w, h: rows.length * CAST.row + CAST.top };
  }
  return { rows: [cast], perRow: cast.length, w: room / cast.length, h: CAST.row + CAST.top };
}
const longest = (text) => text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');

/**
 * The strip of a plate.
 * @param {object|null} scene @param {object} inst @param {number} width
 * @returns {{ cast: object[], rows: object[][], perRow: number, w: number, h: number }}
 */
export function castBand(scene, inst, width) {
  const cast = castOf(scene, inst);
  return { cast, ...castLayout(cast, width) };
}

/**
 * Scene elements of the strip, laid along the foot of a figure: each a picture of the actor's own
 * object with its name beside it.
 * @param {{ rows: object[][], w: number, h: number }} band from castBand
 * @param {{ w: number, h: number }} area the whole figure
 * @param {string} seed "lessonId/instrumentId"
 * @param {Record<string, number>} angles hatch angle per tone
 * @returns {object[]} elements: { id: 'cast:<actorId>', type: 'derived', furniture: true, cast: true, picture, extent, ... }
 */
export function castElements(band, area, seed, angles) {
  const out = [];
  const top = area.h - band.h + CAST.top;
  band.rows.forEach((row, r) => {
    const span = row.length * band.w;
    const x0 = (area.w - span) / 2;
    row.forEach((a, i) => {
      const cy = top + r * CAST.row + CAST.row / 2 - 2;
      const at = { x: x0 + i * band.w + 4 + CAST.side / 2, y: cy, w: CAST.side, h: CAST.side };
      const tone = TONES.includes(a.p?.tone) ? a.p.tone : TONES[out.length % TONES.length];
      const pic = inkPicture(`${seed}/cast/${a.id}`, pictureOf({ id: a.id, label: nameOf(a), prop: a.prop, variant: a.p?.variant }, { kind: 'cast' }, null), at, angles, tone);
      const textW = band.w - CAST.side - CAST.gap - 8;
      const lines = wrapAll(nameOf(a), textW, TYPE, 'sans').slice(0, CAST.lines);
      const lh = TYPE * LINE;
      const text = { x: at.x + CAST.side / 2 + CAST.gap, y: cy - ((lines.length - 1) * lh) / 2 + TYPE * 0.34, lines, cls: 'cast', size: TYPE, anchor: 'start', lh };
      const box = { x: x0 + i * band.w + band.w / 2, y: cy, w: band.w - 4, h: CAST.row - 4 };
      const el = {
        id: `cast:${a.id}`, type: 'derived', furniture: true, cast: true, actor: a.id, title: nameOf(a), note: '', box,
        wash: pic.wash.map((f) => ({ ...f, pic: true })), hatch: pic.hatch, fill: pic.fill.map((f) => ({ ...f, pic: true })),
        ink: pic.ink.map((s) => ({ ...s, pic: true })), text: [text], hit: null, tone,
        picture: { ...pic.drawn, box: at, tone, actor: a.id },
      };
      el.extent = unionBox([at, textBox(text)]);
      out.push(el);
    });
  });
  return out;
}

/**
 * A strip of its own, for a page that shows the lesson without a plate (the bench): an SVG in the
 * host whose pictures js/plate/pictures.js reads like a plate's. Nothing is drawn when every actor
 * has a picture elsewhere (`nodes`).
 * @param {HTMLElement} host the strip is appended to it
 * @param {object} scene mu-scene/1
 * @param {{ instrument?: object, nodes?: object[], seed?: string, width?: number, angles?: Record<string, number> }} [opts]
 *   nodes: pictures the page already shows ({ id, prop, actor }); width: in strip units (default: what keeps names at 11 px in the host, at most 928); label: its accessible name
 * @returns {Promise<{ root: HTMLElement|null, elements: object[], destroy: () => void }>} root: a .mu-plate-view--cast holding the strip's SVG
 */
export async function mountCast(host, scene, opts = {}) {
  const { svg, renderElement } = await import('./svg.js');
  const inst = opts.instrument ?? { id: 'bench', kind: 'bench', nodes: [] };
  const cast = castOf(scene, inst, opts.nodes ?? []);
  // as many strip units as keep the names at 11 CSS px or more in the host's width: a narrow host gets more rows
  const px = host.clientWidth > 0 ? host.clientWidth : 928;
  const width = opts.width ?? Math.round(Math.max(320, Math.min(928, (px * TYPE) / 11)));
  const band = castLayout(cast, width);
  if (band.h === 0) return { root: null, elements: [], destroy: () => {} };
  const angles = opts.angles ?? { a: 45, b: 135, c: 0, d: 90, e: 68, accent: 22, ink: 112 };
  const elements = castElements(band, { w: width, h: band.h }, opts.seed ?? `cast/${scene.id ?? 'scene'}`, angles);
  const sheet = svg('svg', { class: 'mu-plate-cast', viewBox: `0 0 ${width} ${band.h}`, role: 'list', 'aria-label': opts.label ?? 'What the scene is made of' });
  // the plate's own tones and strokes apply inside a .mu-plate-view (css/plate.css)
  const root = document.createElement('div');
  root.className = 'mu-plate-view mu-plate-view--cast';
  root.append(sheet);
  for (const el of elements) {
    const part = renderElement(el);
    const g = svg('g', { role: 'listitem', 'aria-label': el.title }, [part.body, part.ink, part.label]);
    sheet.append(g);
  }
  host.append(root);
  return { root, elements, destroy: () => root.remove() };
}
