// The plate frame: the sheet every 2D instrument is printed on. Paper with grain and one key light,
// a ruled border, the title in the serif, the plate number, registration marks, a legend built from
// the instrument's groups, the imprint (provenance) bottom left and the epistemic stamp bottom right.
//
// Layers, bottom to top (research note 09, A5 and A10):
//   sheet    <svg> static furniture. Filters live here and in fig-static only; both are promoted
//            to their own compositor layer (will-change: transform) and never repaint during motion.
//   fig      a clipped window onto the figure, holding three <svg> with one shared camera:
//              static  washes, hachure, finished ink
//              live    whatever is being drawn or moved right now; no filters
//              labels  text, leaders, hit targets
//   over     <svg> readouts and controls in sheet coordinates; no filters

import * as rough from './rough.js';
import { roundRectPoly } from './geom.js';
import { wrap, measure, fitItems, TYPE } from './labels.js';
import { layoutLegend, layoutStamp } from './stamp.js';
import { svg, clear } from './svg.js';
import { hash } from '../core/util/rng.js';

export const SHEET = Object.freeze({ w: 1000, h: 740 });
export const FRAME = Object.freeze({ x: 28, y: 52, w: 944, h: 620 });
export const FIG = Object.freeze({ x: 36, y: 60, w: 928, h: 506 });
export const FOOT = Object.freeze({ x: 36, y: 570, w: 928, h: 102 });
/** Footer cells: legend, register (values and controls), stamp. */
export const CELLS = Object.freeze({ legend: { x: 36, w: 262 }, register: { x: 306, w: 238 }, stamp: { x: 552, w: 412 } });

let serial = 0;
const SIGN_OF = Object.freeze({ holds: 'tick', violated: 'cross', bounded: 'half', vacuous: 'ring' });

function defs(uid, seed) {
  const noise = (hash(seed) % 89) + 3;
  return svg('defs', {}, [
    svg('filter', { id: `${uid}-grain`, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' }, [
      svg('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.74 0.6', numOctaves: 3, seed: noise }),
      svg('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0.24  0 0 0 0 0.19  0 0 0 0 0.16  0.9 0.9 0.9 0 -1.38' }),
    ]),
    // one key light from the upper left, falling off towards the far corner
    svg('radialGradient', { id: `${uid}-key`, cx: '22%', cy: '12%', r: '95%' }, [svg('stop', { offset: 0, class: 'mu-pl-key' }), svg('stop', { offset: 0.55, class: 'mu-pl-key', 'stop-opacity': 0.35 }), svg('stop', { offset: 1, class: 'mu-pl-key', 'stop-opacity': 0 })]),
    svg('radialGradient', { id: `${uid}-vig`, cx: '38%', cy: '34%', r: '88%' }, [svg('stop', { offset: 0.55, class: 'mu-pl-vig', 'stop-opacity': 0 }), svg('stop', { offset: 1, class: 'mu-pl-vig' })]),
  ]);
}

/** The filter that lets a wash wander off its outline and granulate. Used only in fig-static. */
function washFilter(uid, seed) {
  const noise = (hash(`${seed}/wash`) % 71) + 5;
  return svg('defs', {}, [svg('filter', { id: `${uid}-wash`, x: '-3%', y: '-3%', width: '106%', height: '106%', 'color-interpolation-filters': 'sRGB' }, [
    svg('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.03, numOctaves: 2, seed: noise, result: 'drift' }),
    svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'drift', scale: 5, xChannelSelector: 'R', yChannelSelector: 'G', result: 'edge' }),
    svg('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.7, numOctaves: 2, seed: noise + 1, result: 'tooth' }),
    svg('feColorMatrix', { in: 'tooth', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.75 1.2', result: 'grain' }),
    svg('feComposite', { in: 'edge', in2: 'grain', operator: 'in' }),
  ])]);
}

function regMark(id, x, y, where) {
  return svg('path', { class: 'mu-pl-ink hair', 'data-reg': where, d: `${rough.sign(`${id}/ring`, 'ring', x, y, 4.5)}M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}` });
}

function swatch(id, entry, x, y, angles) {
  const box = { x: x + 9, y, w: 18, h: 10 };
  const ink = (d, cls = 'hair', more = {}) => svg('path', { class: `mu-pl-ink ${cls}`, d, ...more });
  const row = (a, b, opts) => rough.line(id, [x + a, y], [x + b, y], { passes: 1, rough: 0.4, over: 0, ...opts })[0];
  switch (entry.swatch) {
    case 'group': {
      const poly = roundRectPoly(box, 2, 1);
      return [svg('path', { class: 'mu-pl-wash w0', 'data-tone': entry.tone, d: rough.wash(id, poly, { spread: 1 })[0] }), svg('path', { class: 'mu-pl-hatch', 'data-tone': entry.tone, d: rough.hachure(id, poly, { angle: angles[entry.tone], gap: 3.2, rough: 0.2 }) })];
    }
    case 'curve': return [ink(row(0, 18), 'bold', { 'data-tone': entry.tone })];
    case 'initial': return [svg('path', { class: 'mu-pl-fill', 'data-tone': 'ink', d: rough.disc(x + 3, y, 2.8) }), ink(row(6, 17) + rough.arrow(id, [x + 17, y], 0, 5))];
    case 'terminal': return [ink(rough.loop(id, roundRectPoly(box, 5, 2), { passes: 1, rough: 0.4 })[0] + rough.loop(`${id}/i`, roundRectPoly({ ...box, w: 12, h: 5 }, 2.5, 2), { passes: 1, rough: 0.3 })[0])];
    case 'in': case 'out': case 'undecided': return [ink(rough.sign(id, 'ring', x + 9, y, 5.5) + rough.sign(id, { in: 'tick', out: 'cross', undecided: 'half' }[entry.swatch], x + 9, y, 2.8), entry.swatch === 'in' ? '' : 'hair')];
    case 'parallel': return [ink(rough.line(id, [x, y - 2], [x + 18, y - 2], { passes: 1, rough: 0.4 })[0] + rough.line(`${id}/2`, [x, y + 2], [x + 18, y + 2], { passes: 1, rough: 0.4 })[0], '', { 'data-tone': 'b' })];
    case 'break': return [ink(`${row(0, 7)}${row(11, 18)}M${x + 6} ${y + 4}L${x + 8.5} ${y - 4}M${x + 9.5} ${y + 4}L${x + 12} ${y - 4}`, '', { 'data-tone': 'a' })];
    case 'plus': case 'minus': return [ink(rough.sign(id, 'ring', x + 9, y, 5.5) + rough.sign(id, 'bar', x + 9, y, 3) + (entry.swatch === 'plus' ? `M${x + 9} ${y - 3}V${y + 3}` : ''), '', { 'data-tone': entry.swatch === 'minus' ? 'a' : null })];
    case 'given': return [svg('path', { class: 'mu-pl-hatch', 'data-tone': 'c', d: rough.hachure(id, roundRectPoly({ x: x + 3, y, w: 6, h: 10 }, 0), { angle: angles.c, gap: 2.6, rough: 0.2 }) }), ink(rough.rect(id, x, y - 5, 18, 10, { passes: 1, rough: 0.4 })[0])];
    case 'derived': return [ink(rough.rect(id, x, y - 5, 18, 10, { passes: 1, rough: 0.4 })[0])];
    case 'ghost': return [ink(rough.loop(id, roundRectPoly(box, 5, 2), { passes: 1, rough: 0.3 })[0], 'ghost', { 'stroke-dasharray': '3 2.5' })];
    case 'dead': return [ink(row(0, 18), 'ghost', { 'stroke-dasharray': '4 3' })];
    default: return [];
  }
}

/** Text rows of the footer: first baseline under the footer rule, the pitch of the lines, how many fit. */
export const ROWS = Object.freeze({ top: 17, pitch: 14.6, lines: 6 });
/** Baseline of the i-th of n parameter sliders in the register cell; `tall` rows have a line of their own for a long unit. */
export const sliderRow = (i, n, tall = false) => FOOT.y + 24 + i * (tall ? 41 : Math.min(27, (FOOT.h - 14) / Math.max(1, n)));
const SWATCH_W = 26;
const LEGEND_PITCH = 128;
/** Widths of a legend title in one column and in each of two, and of a stamp row and its head line. */
export const FOOT_TEXT = Object.freeze({
  legend: { w: CELLS.legend.w - 6 - SWATCH_W - 8, half: LEGEND_PITCH - SWATCH_W - 6, lines: ROWS.lines },
  stamp: { w: CELLS.stamp.w - 34, headW: CELLS.stamp.w - 40, lines: ROWS.lines - 1 },
});

/** One line of text, or several as tspans a pitch apart. */
function linesNode(cls, x, y, lines, more = {}) {
  const attrs = { class: `mu-pl-t ${cls}`, x, y: rough.r1(y), 'font-size': TYPE, ...more };
  return svg('text', attrs, lines.length === 1 ? [lines[0]] : lines.map((line, i) => svg('tspan', { x, dy: i === 0 ? 0 : ROWS.pitch }, [line])));
}

/** The key: an entry for every group and curve that is on stage, then the signs of this kind of plate. */
function legendNodes(spec, shown) {
  const on = spec.legend.map((entry, i) => ({ ...entry, i })).filter((entry) => entry.id === undefined || shown === null || shown.has(entry.id));
  return layoutLegend(on, FOOT_TEXT.legend).flatMap(({ entry, col, row, lines }) => {
    const x = CELLS.legend.x + 6 + col * LEGEND_PITCH;
    const y = FOOT.y + ROWS.top + row * ROWS.pitch;
    return [...swatch(`${spec.seed}/legend/${entry.i}`, entry, x, y - 4.2, spec.angles), linesNode('legend', x + SWATCH_W, y, lines)];
  });
}

/** The stamp: what the checker did, then its findings, each wrapped whole. */
function stampNodes(spec, stamp) {
  const set = layoutStamp(stamp, FOOT_TEXT.stamp, spec.words);
  const x = CELLS.stamp.x + 10;
  const top = FOOT.y + ROWS.top;
  const out = [
    svg('text', { class: 'mu-pl-t stamp-head', x, y: top, 'font-size': TYPE }, [set.head, svg('tspan', { class: 'stamp-sub', dx: 8 }, [set.sub])]),
    svg('path', { class: `mu-pl-ink seal${stamp.ok ? '' : ' bad'}`, d: rough.loop(`${spec.seed}/seal`, roundRectPoly({ x: CELLS.stamp.x + CELLS.stamp.w - 15, y: top - 4, w: 17, h: 17 }, 8.5, 3), { rough: 0.5 }).join('') + rough.sign(`${spec.seed}/seal`, stamp.ok ? 'tick' : 'cross', CELLS.stamp.x + CELLS.stamp.w - 15, top - 4, 4) }),
  ];
  const marks = [];
  let line = 1;
  set.rows.forEach((row, i) => {
    const y = top + 1 + line * ROWS.pitch;
    marks.push({ verdict: row.verdict, d: rough.sign(`${spec.seed}/stamp/${i}`, SIGN_OF[row.verdict] ?? 'ring', x + 4, y - 4, 3.6) });
    out.push(linesNode(`stamp-row${row.verdict === 'holds' ? '' : ' flag'}${row.now ? ' now' : ''}`, x + 14, y, row.lines));
    line += row.lines.length;
  });
  for (const verdict of new Set(marks.map((m) => m.verdict))) out.push(svg('path', { class: `mu-pl-ink stamp-mark ${verdict}`, d: marks.filter((m) => m.verdict === verdict).map((m) => m.d).join('') }));
  if (set.waiting) out.push(linesNode('stamp-wait', x + 14, top + 1 + line * ROWS.pitch, [set.waiting]));
  if (set.tail) out.push(linesNode('stamp-more', CELLS.stamp.x + CELLS.stamp.w - 30, top, [set.tail], { 'text-anchor': 'end' }));
  return out;
}

function sheetNodes(spec, uid) {
  const id = `${spec.seed}/sheet`;
  const f = FRAME;
  const footRule = rough.line(`${id}/foot`, [f.x + 4, FOOT.y], [f.x + f.w - 4, FOOT.y], { passes: 1, rough: 0.7, over: 0 })[0];
  const dividers = [CELLS.register.x - 4, CELLS.stamp.x - 4].map((x, i) => rough.line(`${id}/div${i}`, [x, FOOT.y + 6], [x, FOOT.y + FOOT.h - 6], { passes: 1, rough: 0.5, over: 0 })[0]).join('');
  return [
    defs(uid, spec.seed),
    svg('rect', { class: 'mu-pl-paper', width: SHEET.w, height: SHEET.h }),
    svg('rect', { width: SHEET.w, height: SHEET.h, fill: `url(#${uid}-key)` }),
    svg('rect', { class: 'mu-pl-grain', width: SHEET.w, height: SHEET.h, filter: `url(#${uid}-grain)` }),
    svg('rect', { width: SHEET.w, height: SHEET.h, fill: `url(#${uid}-vig)` }),
    svg('path', { class: 'mu-pl-ink bold', d: rough.rect(`${id}/frame`, f.x, f.y, f.w, f.h, { rough: 0.9, over: 2.4 }).join('') }),
    svg('path', { class: 'mu-pl-ink hair', d: rough.rect(`${id}/inner`, f.x + 4, f.y + 4, f.w - 8, f.h - 8, { passes: 1, rough: 0.6, over: 0 })[0] + footRule + dividers }),
    regMark(`${id}/tl`, 13, 26, 'tl'), regMark(`${id}/tr`, SHEET.w - 13, 26, 'tr'), regMark(`${id}/bl`, 13, SHEET.h - 22, 'bl'), regMark(`${id}/br`, SHEET.w - 13, SHEET.h - 22, 'br'),
    svg('text', { class: 'mu-pl-t title', x: f.x + 2, y: 37, 'font-size': 25 }, [wrap(spec.title, 740, 25, 'serif', 1)[0]]),
    svg('text', { class: 'mu-pl-t plate-no', x: f.x + f.w - 2, y: 37, 'font-size': TYPE, 'text-anchor': 'end' }, [spec.number]),
    // the imprint gives way to the scale note a whole clause at a time, never a letter at a time
    svg('text', { class: 'mu-pl-t imprint', x: f.x + 2, y: f.y + f.h + 17, 'font-size': TYPE }, [fitItems(spec.imprint, '; ', f.w - measure(spec.scale, TYPE, 'sans') - 28, TYPE, 'serif')]),
    svg('text', { class: 'mu-pl-t scale-note', x: f.x + f.w - 2, y: f.y + f.h + 17, 'font-size': TYPE, 'text-anchor': 'end' }, [spec.scale]),
    captionNode(spec, f.y + f.h + 37),
  ];
}

/** The caption under the frame: the figure number, then what the plate represents, on up to two centred lines. */
function captionNode(spec, y) {
  const size = 13.5;
  const lines = wrap(`${spec.figure} ${spec.caption}`, 820, size, 'serif', 2);
  const first = lines[0]?.slice(spec.figure.length) ?? '';
  return svg('text', { class: 'mu-pl-t caption', x: SHEET.w / 2, y, 'font-size': size, 'text-anchor': 'middle' }, [
    svg('tspan', { class: 'fig' }, [spec.figure]), first,
    ...lines.slice(1).map((line) => svg('tspan', { x: SHEET.w / 2, dy: size * 1.2 }, [line])),
  ]);
}

/**
 * @typedef {object} PlateSpec
 * @property {string} seed identity, "lessonId/instrumentId"
 * @property {string} kind instrument kind
 * @property {string} title
 * @property {string} number e.g. "Plate III"
 * @property {string} figure e.g. "Fig. 3."
 * @property {string} caption
 * @property {string} imprint provenance line
 * @property {string} scale "Schematic, not to scale" or "Axes to scale"
 * @property {{ swatch: string, tone?: string, title: string }[]} legend
 * @property {{ head: string, sub: string, rows: { verdict: string, text: string }[], more: number, ok: boolean }} stamp from stampOf()
 * @property {Record<string, number>} angles hatch angle per tone
 * @property {{ w: number, h: number }} area figure coordinate space
 */

/**
 * Build the plate frame inside `host` and return its layers.
 * @param {HTMLElement} host emptied and filled
 * @param {PlateSpec} spec
 * @returns {{ root: HTMLElement, uid: string, fig: HTMLElement, svgs: { sheet: SVGSVGElement, still: SVGSVGElement, live: SVGSVGElement, labels: SVGSVGElement, over: SVGSVGElement },
 *   layers: Record<'regions'|'bodies'|'inks'|'veil'|'liveRegions'|'liveBodies'|'liveInks'|'fx'|'labels'|'hits'|'over', SVGElement> }}
 */
export function createPlate(host, spec) {
  if (!host || typeof host.append !== 'function') throw new TypeError('createPlate: host must be a DOM element');
  serial += 1;
  const uid = `mu-pl${serial}`;
  const box = `0 0 ${spec.area.w} ${spec.area.h}`;
  const g = (cls, more = {}) => svg('g', { class: cls, ...more });
  const layers = {
    regions: g('mu-pl-regions', { filter: `url(#${uid}-wash)` }), bodies: g('mu-pl-bodies'), inks: g('mu-pl-inks'),
    // the veil reaches a figure's width beyond the figure, wherever a centred camera may look
    veil: svg('rect', { class: 'mu-pl-veil', x: -spec.area.w, y: -spec.area.h, width: spec.area.w * 3, height: spec.area.h * 3, opacity: 0 }),
    liveRegions: g('mu-pl-regions'), liveBodies: g('mu-pl-bodies'), liveInks: g('mu-pl-inks'), fx: g('mu-pl-fx'),
    labels: g('mu-pl-labels'), hits: g('mu-pl-hits'), over: g('mu-pl-overg'),
  };
  const svgs = {
    sheet: svg('svg', { class: 'mu-plate-sheet', viewBox: `0 0 ${SHEET.w} ${SHEET.h}`, 'aria-hidden': 'true', focusable: 'false' }, sheetNodes(spec, uid)),
    still: svg('svg', { class: 'mu-plate-still', viewBox: box, 'aria-hidden': 'true' }, [washFilter(uid, spec.seed), layers.regions, layers.bodies, layers.inks]),
    live: svg('svg', { class: 'mu-plate-live', viewBox: box, 'aria-hidden': 'true' }, [layers.veil, layers.liveRegions, layers.liveBodies, layers.liveInks, layers.fx]),
    labels: svg('svg', { class: 'mu-plate-labels', viewBox: box }, [layers.labels, layers.hits]),
    over: svg('svg', { class: 'mu-plate-over', viewBox: `0 0 ${SHEET.w} ${SHEET.h}` }, [layers.over]),
  };
  // The key and the stamp follow the stage (what is drawn, what the lesson has reached), so they
  // sit with the readouts in the unfiltered layer and are set again only when their content changes.
  const [legendRoot, stampRoot] = [g('mu-pl-legend'), g('mu-pl-stamp')];
  svgs.over.prepend(legendRoot, stampRoot);
  const setOnce = (root, make) => {
    let last = null;
    return (key, ...args) => { if (key === last) return; last = key; clear(root); root.append(...make(...args)); };
  };
  const legend = setOnce(legendRoot, (shown) => legendNodes(spec, shown));
  const stamp = setOnce(stampRoot, (next) => stampNodes(spec, next));
  const setLegend = (shown) => legend(shown ? spec.legend.map((entry) => (entry.id === undefined || shown.has(entry.id) ? '1' : '0')).join('') : 'all', shown ?? null);
  const setStamp = (next) => stamp(JSON.stringify(next), next);
  setLegend(null);
  setStamp(spec.stamp);
  const fig = document.createElement('div');
  fig.className = 'mu-plate-fig';
  const pc = (n, of) => `${Math.round((n / of) * 100000) / 1000}%`;
  Object.assign(fig.style, { left: pc(FIG.x, SHEET.w), top: pc(FIG.y, SHEET.h), width: pc(FIG.w, SHEET.w), height: pc(FIG.h, SHEET.h) });
  fig.append(svgs.still, svgs.live, svgs.labels);
  const root = document.createElement('div');
  root.className = 'mu-plate-view';
  root.dataset.kind = spec.kind;
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', `${spec.number}: ${spec.title}`);
  root.append(svgs.sheet, fig, svgs.over);
  host.replaceChildren(root);
  return { root, uid, fig, svgs, layers, area: spec.area, setLegend, setStamp };
}

/**
 * Point the three figure layers at a camera box. While a move is in flight (`u` below 1) the
 * layers are scaled by a CSS transform, which the compositor does without repainting the
 * filtered layer; at rest the view box itself is set, which rasterises once and stays sharp.
 * @param {ReturnType<typeof createPlate>} plate
 * @param {{ x: number, y: number, w: number, h: number }} from the box the layers currently rest on
 * @param {{ x: number, y: number, w: number, h: number }} to
 * @param {number} u 0..1
 */
export function setCamera(plate, from, to, u) {
  const layers = [plate.svgs.still, plate.svgs.live, plate.svgs.labels];
  const rest = u >= 1 ? to : from;
  const view = `${rough.r1(rest.x)} ${rough.r1(rest.y)} ${rough.r1(rest.w)} ${rough.r1(rest.h)}`;
  let transform = '';
  if (u > 0 && u < 1) {
    const now = { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, w: from.w + (to.w - from.w) * u };
    const k = from.w / now.w;
    transform = `scale(${Math.round(k * 10000) / 10000}) translate(${Math.round(((from.x - now.x) / from.w) * 100000) / 1000}%, ${Math.round(((from.y - now.y) / from.h) * 100000) / 1000}%)`;
  }
  for (const layer of layers) {
    if (layer.getAttribute('viewBox') !== view) layer.setAttribute('viewBox', view);
    if (layer.style.transform !== transform) layer.style.transform = transform;
  }
}
