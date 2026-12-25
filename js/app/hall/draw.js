/**
 * What stands in the hall's bookcases and on its map: bookcases built as shallow boxes (a front
 * frame, a back, cheeks and boards, so the eye sees into them), scrolls lying in their cradles or
 * hanging on chains, and the plan seen from above. All of it is elements built from data
 * (model/hall.js gives the metres, `metrics` the pixels); the room itself is hall/world.js.
 * Positions are set through the CSSOM, never a style attribute.
 */
import { h, s } from '../dom.js';
import { caseSpec, findSpot } from '../model/slots.js';
import { dressPlan, dressEls } from './dress.js';
import { CASE, slotRect, tagTitle, monogram, mapPlan } from '../model/hall.js';
import { ROOM } from '../model/room.js';
import { stateWords } from '../model/library.js';

export const SCALE = 200;       // world pixels to the metre: the size the room's type and line work are drawn at
const LENS = 0.9;               // the perspective distance, in window heights (a field of view of about 58 degrees upright)
const HORIZON = 0.47;           // where the eye line crosses the window, from its top
const HORIZON_ARRANGING = 0.57; // lower while the arranging tools lie over the top of the window, so the cornices stay in sight
const WORDS_MIN = 84;           // a name tag narrower than this many pixels carries a monogram, not words
const TAG_CHAR = 7.4;           // mean width of a tag letter at the tag's size, in pixels
const px = (v) => `${Math.round(v * 10) / 10}px`;

/**
 * Pixels for the hall in a window.
 * @param {{ arranging?: boolean }} [o]
 * @returns {{ S: number, P: number, cx: number, cy: number, vw: number, vh: number }} S = world pixels per metre, P = perspective distance, (cx, cy) = the vanishing point
 */
export function metrics(vw, vh, o = {}) {
  return { S: SCALE, P: Math.round(vh * LENS), cx: Math.round(vw / 2), cy: Math.round(vh * (o.arranging ? HORIZON_ARRANGING : HORIZON)), vw, vh };
}

/** The lying roll: a cylinder seen from the side, tied with two ribbons in the subject's colour and sealed. */
export function rollSvg() {
  return s('svg', { viewBox: '0 0 120 30', preserveAspectRatio: 'none', class: 'mu-scroll__roll', 'aria-hidden': 'true' },
    s('path', { d: 'M1 15 H119', class: 'mu-ink-line' }),
    s('circle', { cx: 2.5, cy: 15, r: 2.5, class: 'mu-ink-solid' }), s('circle', { cx: 117.5, cy: 15, r: 2.5, class: 'mu-ink-solid' }),
    s('rect', { x: 9, y: 4, width: 102, height: 22, rx: 4, class: 'mu-ink-body' }),
    s('path', { d: 'M12 21 H108 M12 23.5 H108', class: 'mu-scroll__shade' }),
    s('path', { d: 'M12 7 H108', class: 'mu-scroll__light' }),
    s('rect', { x: 30, y: 4, width: 7, height: 22, class: 'mu-scroll__band' }),
    s('rect', { x: 83, y: 4, width: 7, height: 22, class: 'mu-scroll__band' }),
    s('path', { d: 'M14 10 H26 M42 10 H78 M94 10 H104 M14 17 H26 M42 17 H78 M94 17 H104', class: 'mu-ink-hair' }),
    s('circle', { cx: 60, cy: 15, r: 5, class: 'mu-scroll__seal' }),
    s('ellipse', { cx: 111, cy: 15, rx: 4, ry: 11, class: 'mu-ink-body' }),
    s('path', { d: 'M111 8 C107.5 10 107.5 20 111 22 M111 11 C109.5 13 109.5 17 111 19', class: 'mu-ink-hair' }));
}

/** The roll end on, for a pigeonhole of a vertical bookcase. */
function rollEndSvg() {
  return s('svg', { viewBox: '0 0 40 40', class: 'mu-scroll__roll', 'aria-hidden': 'true' },
    s('circle', { cx: 20, cy: 20, r: 15, class: 'mu-ink-body' }),
    s('circle', { cx: 20, cy: 20, r: 15, class: 'mu-scroll__ring' }),
    s('path', { d: 'M20 20 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a9 9 0 1 1 -9 -9 a11 11 0 0 1 11 -5', class: 'mu-ink-hair' }),
    s('circle', { cx: 20, cy: 20, r: 1.6, class: 'mu-ink-solid' }));
}

/**
 * One scroll in its place.
 * @param {object} v the volume ({ id, title, facts, important, visibility })
 * @param {object} c its bookcase (from layoutCases)
 * @param {{ tier: number, slot: number, hang: object|null }} at its place
 * @param {ReturnType<typeof metrics>} m
 * @param {string} href the address of its room
 * @param {object|null} [hw] the hall's words (hall/words.js): its accessible name in the hall's language
 * @returns {HTMLAnchorElement}
 */
export function scrollEl(v, c, at, m, href, hw = null) {
  const r = slotRect(c.kind, at);
  const wide = r.w * m.S;
  const words = wide >= WORDS_MIN;
  const title = v.title || (hw?.untitled ?? 'Untitled');
  const label = words ? tagTitle(title, Math.max(8, 2 * Math.floor((wide - 14) / TAG_CHAR) - 2)) : monogram(title).slice(0, wide < 60 || v.important ? 2 : 3);
  const f = v.facts;
  const node = h('a.mu-scroll', {
    href, draggable: 'false',
    dataset: { course: v.id, state: f.state, lie: c.kind === 'vertical' ? 'end' : 'side', hang: at.hang ? at.hang.metal : undefined, important: v.important ? '1' : undefined, tag: words ? 'words' : 'mono', visible: v.visibility === 'visible' ? '1' : undefined },
    'aria-label': hw ? hw.scrollLabel({ title, state: hw.states[f.state] ?? hw.states.untouched, revealed: f.revealed, units: f.units, important: v.important, hang: Boolean(at.hang) })
      : `${title}. ${stateWords(f.state)}; ${f.revealed} of ${f.units} units revealed.${v.important ? ' Tagged as important.' : ''}${at.hang ? ' Hangs on chains.' : ''}`,
    title,
  },
  at.hang ? h('span.mu-scroll__chains', { 'aria-hidden': 'true' }) : null,
  h('span.mu-scroll__tag', null, v.important ? h('span.mu-scroll__star', { 'aria-hidden': 'true' }, '★') : null, h('span.mu-scroll__name', null, label),
    h('span.mu-scroll__meter', { 'aria-hidden': 'true', style: { '--mu-progress': f.share } })),
  c.kind === 'vertical' ? rollEndSvg() : rollSvg());
  node.style.left = px(r.x * m.S);
  node.style.top = px(r.y * m.S);
  node.style.width = px(wide);
  node.style.height = px(r.h * m.S);
  return node;
}

/** The dashed outline where a scroll would come to rest. */
export function ghostEl(c, at, m) {
  const r = slotRect(c.kind, at);
  const node = h('div.mu-ghost', { 'aria-hidden': 'true', dataset: { hang: at.hang ? '1' : undefined } });
  node.style.left = px(r.x * m.S);
  node.style.top = px(r.y * m.S);
  node.style.width = px(r.w * m.S);
  node.style.height = px(r.h * m.S);
  return node;
}

/**
 * One bookcase with its rows and scrolls: a box 0.42 m deep. Its front (cornice, stiles, board
 * edges, plinth, the scrolls at the front of their boards) is the element itself; the back, the
 * cheeks and the boards are planes set behind it, so the eye sees into the case and its depth
 * changes with where one stands. world.js stands the element proud of its wall.
 * @param {object} c from layoutCases
 * @param {object[]} volumes the volumes standing on it
 * @param {Map<string, object>} places from repairSlots
 * @param {string[]} floor ids that found no cradle
 * @param {{ medallion?: boolean, words?: object }} [o] the hall's words (hall/words.js); a medallion with the subject's sign on the wall above, where the wall is high enough
 */
export function caseEl(c, volumes, places, floor, m, hrefOf, o = {}) {
  const spec = caseSpec(c.kind);
  const S = m.S;
  const D = ROOM.caseDepth * S;
  const lying = volumes.filter((v) => places.has(v.id));
  const left = volumes.filter((v) => floor.includes(v.id));
  const inner = (c.width - 2 * CASE.side) * S;
  const open = (c.height - CASE.cornice - CASE.plinth) * S;
  const tierH = open / spec.tiers;
  const box = (node, x, y, w, hgt) => { node.style.left = px(x); node.style.top = px(y); node.style.width = px(w); node.style.height = px(hgt); return node; };
  const rows = box(h('div.mu-case__rows', { style: { '--mu-tiers': spec.tiers, '--mu-slots': spec.slots } }, Array.from({ length: spec.tiers }, () => h('div.mu-case__tier'))), CASE.side * S, CASE.cornice * S, inner, open);
  const back = box(h('div.mu-case__back', { 'aria-hidden': 'true', style: { '--mu-tiers': spec.tiers } }), CASE.side * S, CASE.cornice * S, inner, open);
  back.style.transform = `translateZ(${px(-D)})`;
  const boards = Array.from({ length: spec.tiers }, (_, t) => box(h('div.mu-case__board', { 'aria-hidden': 'true' }), CASE.side * S, CASE.cornice * S + (t + 1) * tierH - 2, inner, D));
  const cheek = (x, y, hgt, side) => box(h('div.mu-case__cheek', { 'aria-hidden': 'true', dataset: { side } }), x, y, D, hgt);
  const cheeks = [cheek(0, 0, c.height * S, 'out'), cheek(c.width * S, 0, c.height * S, 'out'), cheek(CASE.side * S, CASE.cornice * S, open, 'in'), cheek((c.width - CASE.side) * S, CASE.cornice * S, open, 'in')];
  const stiles = [box(h('div.mu-case__stile', { 'aria-hidden': 'true' }), 0, CASE.cornice * S, CASE.side * S, open), box(h('div.mu-case__stile', { 'aria-hidden': 'true' }), (c.width - CASE.side) * S, CASE.cornice * S, CASE.side * S, open)];
  // free cradles are furnished; on the table case the first free place is kept as the way to add a document
  const taken = lying.map((v) => places.get(v.id));
  const keys = new Set(taken.filter((p) => !p.hang).flatMap((p) => Array.from({ length: spec.need }, (_, i) => `${p.tier}:${p.slot + i}`)));
  const keep = c.id === '' && c.kind !== 'vertical' ? findSpot(c.kind, keys, false) : null;
  const dress = c.kind === 'vertical' ? [] : dressEls(dressPlan(c, spec, taken, { keep }), tierH / S, S);
  let addHere = null;
  if (keep) {
    const r = slotRect(c.kind, { ...keep, hang: null });
    addHere = box(h('button.mu-case__addhere', { type: 'button', dataset: { act: 'add-here' }, title: o.words?.addHere ?? 'Add a document: it lands here' }, h('span', { 'aria-hidden': 'true' }, '+'), ` ${o.words?.add ?? 'Add a document'}`), r.x * S, r.y * S, r.w * S, r.h * S);
  }
  const medallion = o.medallion ? h('div.mu-case__medallion', { 'aria-hidden': 'true' }, h('span', null, c.icon || monogram(c.name).slice(0, 2))) : null;
  if (medallion) medallion.style.transform = `translate3d(-50%, 0px, ${px(-D)})`;
  const w = o.words;
  const node = h('section.mu-case', { dataset: { case: c.id || 'table', kind: c.kind, tone: c.tone, lit: lying.length ? '1' : undefined },
    'aria-label': w?.caseLabel ? w.caseLabel(c.name, volumes.length, w.walls[c.wall] ?? c.wall) : `${c.name}: ${volumes.length} scroll${volumes.length === 1 ? '' : 's'}, ${c.wall} wall` },
    back, cheeks, boards, stiles,
    h('header.mu-case__cornice', null,
      h('button.mu-case__plate', { type: 'button', dataset: { act: 'case' }, title: `${c.name} · ${w?.scrolls ? w.scrolls(volumes.length) : `${volumes.length} scroll${volumes.length === 1 ? '' : 's'}`}` },
        c.icon ? h('span.mu-case__icon', { 'aria-hidden': 'true' }, c.icon) : null,
        h('span.mu-case__name', null, tagTitle(c.name, Math.max(6, Math.floor((c.width * S - 80) / 11)))))),
    rows,
    dress, addHere,
    lying.map((v) => scrollEl(v, c, places.get(v.id), m, hrefOf(v), w ?? null)),
    medallion,
    left.length ? h('button.mu-case__floor', { type: 'button', dataset: { act: 'floor' }, title: w?.floorTitle ?? 'This bookcase is full. These scrolls wait on the floor; the list view shows them.' }, w?.floor ? w.floor(left.length) : `+${left.length} on the floor`) : null,
    h('div.mu-case__plinth', { 'aria-hidden': 'true', dataset: { act: 'case' } }));
  node.querySelector('.mu-case__cornice').style.height = px(CASE.cornice * S);
  node.querySelector('.mu-case__plinth').style.height = px(CASE.plinth * S);
  node.style.transform = `translateZ(${px(D)})`;
  return node;
}

/**
 * The hall from above. `eye` is moved by `setEye`.
 * @param {object[]} cases from layoutCases
 * @param {{ labels?: boolean, pieces?: object[], words?: object }} [o] labels with leaders for the full map; the furniture (model/room.js); the hall's words
 * @returns {{ svg: SVGElement, setEye: (pose: { x: number, y: number, yaw: number }) => void }}
 */
export function planSvg(cases, dims, o = {}) {
  const plan = mapPlan(cases, dims);
  const pad = o.labels ? 7.4 : 0.8;
  const eye = s('g', { class: 'mu-plan__eye' }, s('path', { d: 'M0 0 L-1.5 -3.4 A3.7 3.7 0 0 1 1.5 -3.4 Z', class: 'mu-plan__wedge' }), s('path', { d: 'M0 -0.9 L0.55 0.5 L0 0.2 L-0.55 0.5 Z', class: 'mu-plan__arrow' }));
  const blocks = plan.cases.map((b) => {
    const c = cases.find((x) => x.id === b.id);
    const g = s('g', { class: 'mu-plan__case', dataset: { case: b.id || 'table', tone: c.tone }, tabindex: o.labels ? 0 : undefined, role: o.labels ? 'button' : undefined, 'aria-label': o.labels ? (o.words?.plan.fly(c.name) ?? `${c.name}: fly there`) : undefined },
      s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'mu-plan__block' }));
    if (o.labels) {
      const out = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] }[b.wall];
      // neighbours on one wall would write over each other: every other label stands a line further out
      const rank = plan.cases.filter((x) => x.wall === b.wall).sort((p, q) => (p.cx - q.cx) || (p.cy - q.cy)).indexOf(b) % 2;
      const far = 1 + rank * (out[1] ? 1.3 : 0);
      const lx = b.cx + out[0] * 1.9;
      const ly = b.cy + out[1] * 1.5 * far + (out[0] ? 0 : 0);
      const anchor = b.wall === 'east' ? 'start' : b.wall === 'west' ? 'end' : 'middle';
      g.append(s('path', { d: `M${b.cx} ${b.cy} L${b.cx + out[0] * 1.5} ${b.cy + out[1] * (1.5 * far - 0.45)}`, class: 'mu-ink-hair' }),
        s('circle', { cx: b.cx, cy: b.cy, r: 0.62, class: 'mu-plan__badge' }),
        s('text', { x: b.cx, y: b.cy + 0.28, class: 'mu-plan__glyph', 'text-anchor': 'middle' }, c.icon || monogram(c.name).slice(0, 1)),
        s('text', { x: lx, y: ly + (out[1] > 0 ? 0.5 : 0), class: 'mu-plan__label', 'text-anchor': anchor }, tagTitle(c.name, 20)),
        s('text', { x: lx, y: ly + (out[1] > 0 ? 0.5 : 0) + 0.86, class: 'mu-plan__count', 'text-anchor': anchor }, o.words?.scrolls(c.count) ?? `${c.count} scroll${c.count === 1 ? '' : 's'}`));
    }
    return g;
  });
  const svg = s('svg', { viewBox: `${-pad} ${-pad * 0.62} ${plan.w + 2 * pad} ${plan.d + 2 * pad * 0.62}`, class: o.labels ? 'mu-plan mu-plan--full' : 'mu-plan', role: 'img', 'aria-label': o.words?.plan.label ?? 'The hall from above' },
    s('rect', { x: 0, y: 0, width: plan.w, height: plan.d, class: 'mu-plan__room' }),
    s('path', { d: `M${plan.door.x - 0.8} ${plan.door.y} H${plan.door.x + 0.8}`, class: 'mu-plan__door' }),
    o.labels ? s('text', { x: plan.door.x, y: plan.door.y - 0.4, class: 'mu-plan__count', 'text-anchor': 'middle' }, o.words?.plan.door ?? 'DOOR') : null,
    (o.pieces ?? []).filter((p) => p.solid).map((p) => s('rect', { x: p.x - p.w / 2, y: p.y - p.d / 2, width: p.w, height: p.d, class: 'mu-plan__piece' })),
    eye, blocks);   // the eye lies under the bookcases and their labels, so its wedge never hides a name
  const setEye = (pose) => { eye.setAttribute('transform', `translate(${pose.x.toFixed(2)} ${pose.y.toFixed(2)}) rotate(${pose.yaw.toFixed(1)})`); };
  return { svg, setEye };
}
