/**
 * Draws one scene of the atlas (js/atlas/model.js) as SVG and moves the camera over it. It draws and
 * nothing else: what a press means is js/atlas/main.js's business. Styles are classes of css/atlas.css;
 * the only attributes set here are geometry.
 */
import { READABLE_SCALE } from './model.js';
import { overviewOf } from './overview.js';
import { viewBoxOf } from './camera.js';
import { TYPE_GLYPH, signPath, stillUrl } from './glyphs.js';
import { spokenLines } from '../core/util/text.js';
import { nodeFamily, outlinePath, edgeLook, contextOf, taperPath, varyingMids } from './grammar.js';
import { HEADS, headMarkers } from './heads.js';

const NS = 'http://www.w3.org/2000/svg';
const ISLAND_PAD = 28;

/** @param {Document} doc */
const maker = (doc) => (name, attrs = {}, kids = []) => {
  const node = doc.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  for (const kid of kids) if (kid) node.append(kid);
  return node;
};

/**
 * @param {{ svg: SVGSVGElement, doc: Document, t: (key: string) => string, theme: () => 'day'|'night' }} cx
 */
export { spokenLines };

export function createMapView({ svg, doc, t, theme }) {
  const h = maker(doc);
  const layers = { isles: h('g', { class: 'amap__isles' }), edges: h('g', { class: 'amap__edges' }), nodes: h('g', { class: 'amap__nodes' }), over: h('g', { class: 'amap__over' }) };
  svg.replaceChildren(
    h('defs', {}, [
      ...headMarkers(h),
      h('pattern', { id: 'amap-lapse', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, [h('line', { class: 'amap__hatch', x1: 0, y1: 0, x2: 0, y2: 6 })]),
    ]),
    layers.isles, layers.edges, layers.nodes, layers.over,
  );
  let scene = null;
  let view = null;
  let port = { w: 1, h: 1 };

  const badge = (n) => {
    // The state is in the node's spoken label; the drawn seal (and its "?") is not said twice.
    const g = h('g', { class: 'anode__badge', 'aria-hidden': 'true', transform: `translate(${n.w - 13} -7)` }, [h('circle', { class: 'anode__seal', cx: 6, cy: 6, r: n.state === 'secure' ? 15 : 11 })]);
    if (n.state === 'unknown') g.append(h('text', { class: 'anode__q', x: 6, y: 11 }, [doc.createTextNode('?')]));
    else if (n.state === 'sighted') g.append(h('circle', { class: 'anode__dot anode__dot--open', cx: 6, cy: 6, r: 4.5 }));
    else if (n.state === 'met') g.append(h('circle', { class: 'anode__dot', cx: 6, cy: 6, r: 5 }));
    else {
      g.append(h('path', { class: 'anode__tick', d: n.state === 'secure' ? 'M4 6 L8 10 L15 1' : 'M0.5 6 L4.5 10 L11.5 1' }));
      if (n.state === 'secure') g.append(h('path', { class: 'anode__tick', d: 'M-6 6 L-2 10 L5 1' }));
    }
    return g;
  };

  function titleOf(n, unnamed) {
    if (unnamed) return null;
    return h('text', { class: 'anode__title', 'font-size': n.font, x: n.textX, y: n.textTop },
      spokenLines(n.lines).map((line, i) => h('tspan', { x: n.textX, dy: i === 0 ? 0 : n.lead }, [doc.createTextNode(line)])));
  }

  function picture(n) {
    if (n.sign) return h('g', { class: 'anode__sign', transform: `translate(${n.sign.x + 2} ${n.sign.y + 2})` }, [h('path', { d: signPath(n.kind) })]);
    if (!n.showStill) return null;
    const box = { x: n.pic.x, y: n.pic.y, width: n.pic.w, height: n.pic.h };
    if (n.state === 'unknown') {
      return h('g', { class: 'anode__pic' }, [h('rect', { class: 'anode__plate', ...box, rx: 4 }),
        h('text', { class: 'anode__bigq', x: box.x + box.width / 2, y: box.y + box.height / 2 + 9 }, [doc.createTextNode('?')])]);
    }
    const url = stillUrl(n.stillRef, theme());
    return h('g', { class: 'anode__pic' }, [h('rect', { class: 'anode__plate', ...box, rx: 4 }),
      url ? h('image', { class: 'anode__still', ...box, href: url, preserveAspectRatio: 'xMidYMid meet' }) : null]);
  }

  function nodeOf(n, overlay) {
    const unnamed = overlay.unnamed?.has(n.id) === true;
    const said = unnamed ? t('task.find.unnamed') : `${n.label}. ${t(`state.${n.state}`)}${n.lapsed ? `, ${t('state.lapsed')}` : ''}`;
    const mark = overlay.marks?.get(n.id);
    const family = nodeFamily(n.kind);
    const quiet = overlay.context?.nodes && !overlay.context.nodes.has(n.id) ? ' is-quiet' : '';
    return h('g', {
      class: `anode${mark ? ` is-${mark}` : ''}${quiet}`, 'data-id': n.id, 'data-state': n.state, 'data-lapsed': n.lapsed ? 'true' : undefined, 'data-kind': n.kind, 'data-family': family,
      transform: `translate(${n.x} ${n.y})`, role: 'button', tabindex: -1, 'aria-label': said,
    }, [
      n.state === 'secure' ? h('path', { class: 'anode__halo', d: outlinePath(family, n.w + 8, n.h + 8), transform: 'translate(-4 -4)' }) : null,
      h('path', { class: 'anode__box', 'data-boundary': '', d: outlinePath(family, n.w, n.h) }),
      n.lapsed ? h('rect', { class: 'anode__lapse', x: 1, y: n.h - 9, width: n.w - 2, height: 8 }) : null,
      picture(n), titleOf(n, unnamed), badge(n),
    ]);
  }

  /**
   * One relation in its family's body (docs/research/38): an influence is a taper wide at the cause, the others a
   * line whose head and tail say the type. The mid symbol is drawn only where it varies within the scene.
   */
  function edgeOf(e, overlay, mids) {
    const k = e.knob;
    const look = edgeLook(e);
    const quiet = overlay.context?.nodes && !overlay.context.edges.has(e.id) ? ' is-quiet' : '';
    const ends = look.symmetric ? {} : { 'marker-end': HEADS.has(look.head) ? `url(#amap-head-${look.head})` : undefined, 'marker-start': HEADS.has(`tail-${look.tail}`) ? `url(#amap-head-tail-${look.tail})` : undefined };
    const body = look.body === 'taper' && e.pts?.length > 1
      ? h('path', { class: 'aedge__line aedge__taper', d: taperPath(e.pts, 9, 2) })
      : h('path', { class: 'aedge__line', d: e.path, ...ends });
    // The knob names the type; where a family's mid symbol varies within this scene, that symbol speaks instead.
    const mid = mids.has(look.family) && look.mid ? look.mid : (TYPE_GLYPH[e.type] ?? '');
    return h('g', {
      class: `aedge aedge--${look.family}${overlay.near?.has(e.id) ? ' is-near' : ''}${quiet}`, 'data-id': e.id, 'data-from': e.from, 'data-to': e.to, 'data-family': look.family, 'data-produced': e.produced ? 'true' : 'false', 'data-own': e.own ? 'true' : undefined,
      role: 'button', tabindex: -1, 'aria-label': e.sentence,
    }, [
      h('path', { class: 'aedge__hit', d: e.path }),
      body,
      h('circle', { class: 'aedge__knob', 'data-boundary': '', cx: k.x, cy: k.y, r: 13 }),
      mid ? h('text', { class: 'aedge__glyph', x: k.x, y: k.y + 5 }, [doc.createTextNode(mid)]) : null,
    ]);
  }

  /** The phrase of one edge, on a plate above everything else: shown for the edge in focus, under the pointer, or open. */
  function labelOf(e) {
    const width = Math.max(40, e.phrase.length * 7.6 + 18);
    return h('g', { class: 'aedge__label', transform: `translate(${e.knob.x - width / 2} ${e.knob.y + 17})` }, [
      h('rect', { class: 'aedge__plate', width, height: 22, rx: 4 }),
      h('text', { class: 'aedge__phrase', x: width / 2, y: 15.5 }, [doc.createTextNode(e.phrase)]),
    ]);
  }
  const label = h('g', { class: 'amap__label' });

  function isleOf(isle) {
    const pad = isle.plain ? 10 : ISLAND_PAD;
    return h('g', { class: 'aisle', 'data-isle': isle.id }, [
      h('rect', { class: 'aisle__box', x: isle.box.x - pad, y: isle.box.y - pad, width: isle.box.w + 2 * pad, height: isle.box.h + 2 * pad, rx: 18 }),
      isle.plain ? null : h('text', { class: 'aisle__title', x: isle.box.x - pad + 4, y: isle.box.y - pad, 'data-top': isle.box.y - pad }, [doc.createTextNode(isle.title)]),
    ]);
  }

  const slotOf = (s) => h('g', { class: `aslot${s.chosen ? ' is-chosen' : ''}`, 'data-slot': s.id, role: 'button', tabindex: -1, 'aria-label': s.label, transform: `translate(${s.x} ${s.y})` }, [
    h('rect', { class: 'aslot__box', 'data-boundary': '', width: s.w, height: s.h, rx: 8 }),
    h('text', { class: 'aslot__n', x: s.w / 2, y: s.h / 2 + 8 }, [doc.createTextNode(s.mark)]),
  ]);

  /** Far away: a key node, large enough to read, standing on its own place. */
  function keyOf(k, n, overlay) {
    const mark = overlay.marks?.get(n.id);
    return h('g', {
      class: `anode anode--key${mark ? ` is-${mark}` : ''}`, 'data-id': n.id, 'data-state': n.state, 'data-lapsed': n.lapsed ? 'true' : undefined, 'data-kind': n.kind,
      transform: `translate(${k.x} ${k.y})`, role: 'button', tabindex: -1, 'aria-label': `${n.label}. ${t(`state.${n.state}`)}${n.lapsed ? `, ${t('state.lapsed')}` : ''}`,
    }, [
      h('path', { class: 'anode__box', 'data-boundary': '', d: outlinePath(nodeFamily(n.kind), k.w, k.h) }),
      n.lapsed ? h('rect', { class: 'anode__lapse', x: 0, y: k.h - k.pad * 0.8, width: k.w, height: k.pad * 0.8 }) : null,
      h('text', { class: 'anode__title', 'font-size': k.font, x: k.pad, y: k.pad + k.font * 0.82 + (k.h - 2 * k.pad - k.lines.length * k.lead) / 2 },
        spokenLines(k.lines).map((line, i) => h('tspan', { x: k.pad, dy: i === 0 ? 0 : k.lead }, [doc.createTextNode(line)]))),
    ]);
  }
  /** Far away: every other node, a small mark on its own place; its state is its outline. */
  const plateOf = (n, m) => h('g', { class: 'anode anode--plate', 'data-id': n.id, 'data-state': n.state, 'data-kind': n.kind, transform: `translate(${m.x} ${m.y})`, role: 'button', tabindex: -1, 'aria-label': `${n.label}. ${t(`state.${n.state}`)}` },
    [h('rect', { class: 'anode__box', 'data-boundary': '', width: m.w, height: m.h, rx: m.w / 4 })]);

  /** Each island's frame: round its nodes near by, round its nodes and its keys far away. */
  function placeFrames(frames) {
    for (const g of layers.isles.querySelectorAll('.aisle')) {
      const isle = scene.islands.find((i) => i.id === g.dataset.isle);
      const pad = isle.plain ? 10 : ISLAND_PAD;
      const f = frames?.get(isle.id) ?? { x: isle.box.x - pad, y: isle.box.y - pad, w: isle.box.w + 2 * pad, h: isle.box.h + 2 * pad };
      const rect = g.querySelector('.aisle__box');
      for (const [k, v] of Object.entries({ x: f.x, y: f.y, width: f.w, height: f.h })) rect.setAttribute(k, v);
      const title = g.querySelector('.aisle__title');
      if (title) { title.setAttribute('x', f.x + 4); title.dataset.top = String(f.y); }
    }
  }

  let last = { overlay: {}, scale: 0, far: false };
  const isTask = (overlay) => Boolean(overlay.hiddenNodes || overlay.unnamed || overlay.slots?.length);
  /** The nodes of the scene: near, each card whole; far, a few keys and plates (never while a task hides things). */
  function drawNodes(overlay) {
    const far = Boolean(view) && view.scale < READABLE_SCALE && !isTask(overlay);
    last = { overlay, scale: view?.scale ?? 0, far };
    svg.dataset.overview = String(far);
    const shownNodes = scene.nodes.filter((n) => !overlay.hiddenNodes?.has(n.id));
    if (!far) { placeFrames(null); layers.nodes.replaceChildren(...shownNodes.map((n) => nodeOf(n, overlay))); return; }
    const must = [overlay.focus, overlay.open, ...(overlay.marks?.keys() ?? [])].filter(Boolean);
    // Keys are kept inside what is in view when that holds the whole level (a whole view); else they stand on their nodes.
    const vb = viewBoxOf(view, port);
    const m = 6 / view.scale;
    const holds = scene.box.x >= vb.x && scene.box.y >= vb.y && scene.box.x + scene.box.w <= vb.x + vb.w && scene.box.y + scene.box.h <= vb.y + vb.h;
    const o = overviewOf(scene, view.scale, { must, lang: overlay.lang, keyW: Math.round(port.w * 0.36), bounds: holds ? { x: vb.x + m, y: vb.y + m, w: vb.w - 2 * m, h: vb.h - 2 * m } : null });
    const byId = new Map(scene.nodes.map((n) => [n.id, n]));
    placeFrames(o.frames);
    layers.nodes.replaceChildren(...o.marks.map((m) => plateOf(byId.get(m.id), m)), ...o.keys.map((k) => keyOf(k, byId.get(k.id), overlay)));
  }

  function applyView() {
    if (!view) return;
    const vb = viewBoxOf(view, port);
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    svg.dataset.lod = view.scale < READABLE_SCALE ? 'far' : 'near';
    // Far away the keys are sized by the scale: they are drawn again when it has changed enough to show.
    if (scene && (last.far !== (view.scale < READABLE_SCALE && !isTask(last.overlay)) || (last.far && Math.abs(view.scale / last.scale - 1) > 0.04))) { const had = svg.querySelector('[tabindex="0"]')?.dataset?.id; drawNodes(last.overlay); if (had) svg.querySelector(`.anode[data-id="${CSS.escape(had)}"]`)?.setAttribute('tabindex', 0); }
    // Island names keep one size on the screen whatever the scale.
    const size = Math.max(15, 15 / view.scale);
    for (const title of layers.isles.querySelectorAll('.aisle__title')) { title.setAttribute('font-size', size); title.setAttribute('y', Number(title.dataset.top) - size * 0.45); }
  }

  return Object.freeze({
    /**
     * @param {object} next a scene of js/atlas/model.js
     * @param {{ hiddenNodes?: Set<string>, hiddenEdges?: Set<string>, unnamed?: Set<string>, marks?: Map<string, string>, near?: Set<string>, slots?: object[], open?: string|null }} [overlay]
     */
    draw(next, base = {}) {
      scene = next;
      svg.dataset.zoom = next.zoom;
      layers.isles.replaceChildren(...next.islands.map(isleOf));
      const shown = next.edges.filter((e) => !base.hiddenEdges?.has(e.id) && !base.hiddenNodes?.has(e.from) && !base.hiddenNodes?.has(e.to));
      // Focus and context: the node opened on the map and its relations at full strength, the rest quiet and counted.
      // Never while a task asks: a task's own marks decide what stands out then.
      const selected = !base.slots?.length && !base.hiddenNodes && [...(base.marks ?? [])].find(([, m]) => m === 'open')?.[0];
      const context = selected ? { ...contextOf(shown, selected), selected } : null;
      const overlay = { ...base, context };
      const mids = varyingMids(shown.map((e) => edgeLook(e)));
      layers.edges.replaceChildren(...shown.map((e) => edgeOf(e, overlay, mids)));
      drawNodes(overlay);
      label.replaceChildren();
      layers.over.replaceChildren(...(overlay.slots ?? []).map(slotOf), label);
      applyView();
    },
    /** Say one edge's phrase on the map, or none. */
    showLabel(id) { const e = id ? scene?.edges.find((x) => x.id === id) : null; label.replaceChildren(...(e && svg.querySelector(`.aedge[data-id="${CSS.escape(id)}"]`) ? [labelOf(e)] : [])); },
    setPort(size) { port = size; applyView(); },
    setView(next) { view = next; applyView(); },
    view: () => view,
    port: () => port,
    scene: () => scene,
    /** Give one thing the map's single tab stop, and the keyboard focus when asked. */
    focus(selector, take = true) {
      for (const old of svg.querySelectorAll('[tabindex="0"]')) old.setAttribute('tabindex', -1);
      const target = selector ? svg.querySelector(selector) : null;
      // The map has one tab stop: the node or edge in focus, and the map itself only when it holds none.
      svg.setAttribute('tabindex', target ? -1 : 0);
      target?.setAttribute('tabindex', 0);
      if (take && target) target.focus({ preventScroll: true });
      return target;
    },
  });
}
