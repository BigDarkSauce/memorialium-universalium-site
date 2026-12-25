/**
 * Figure type chart (plan 3.13): a statechart drawn as a textbook plate, from a stored layout
 * (js/figure/chart/layout.js, written by tools/chart-layout.mjs). Pure: it turns data into a mu-fig/1
 * description that js/figure/stage.js draws, so marks keep their ids from step to step. Read FORM.md.
 *
 *   pictureOf(data)          -> { fig }      the plate at rest
 *   figOf(prevData, data)    -> fig          one beat from the old picture to the new one
 *   viewsFor(wide, compact, stage) -> [{ layout, regions, scale }]   what fits with text at 12 px or more
 *   markOf.state(id) .edge(key) .region(id) .init(region)              mark ids
 *
 *   data = { chart, layout, lang, active: Set, visited: Set, taken: [key], diff: [entry], regions?: [id], summary?: string }
 *   visited holds state ids and transition keys; what is not in it is drawn in pencil.
 */
import { wrap } from './words.js';
import { become, indicate, lag } from '../../core/fig/index.js';

export const ID = 'chart';
export const FONT = 13;
export const FONT_MIN = 12;
const SCALE_MAX = 1.3;
const PAD = 14; const REGION_HEAD = 30; const LINE = 16; const FOOT = 26;
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const safe = (s) => String(s).replaceAll('.', '-');

export const markOf = Object.freeze({
  state: (id) => `state-${safe(id)}`, edge: (key) => `tr-${safe(key)}`, region: (id) => `region-${safe(id)}`, init: (id) => `init-${safe(id)}`,
});

const rounded = (b, r = 10) => `M ${r1(b.x + r)} ${r1(b.y)} H ${r1(b.x + b.w - r)} Q ${r1(b.x + b.w)} ${r1(b.y)} ${r1(b.x + b.w)} ${r1(b.y + r)} V ${r1(b.y + b.h - r)} Q ${r1(b.x + b.w)} ${r1(b.y + b.h)} ${r1(b.x + b.w - r)} ${r1(b.y + b.h)} H ${r1(b.x + r)} Q ${r1(b.x)} ${r1(b.y + b.h)} ${r1(b.x)} ${r1(b.y + b.h - r)} V ${r1(b.y + r)} Q ${r1(b.x)} ${r1(b.y)} ${r1(b.x + r)} ${r1(b.y)} Z`;
const polyline = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${r1(x)} ${r1(y)}`).join(' ');

function head(pts) {
  const [x1, y1] = pts[pts.length - 2]; const [x2, y2] = pts[pts.length - 1];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1; const dx = (x2 - x1) / len; const dy = (y2 - y1) / len;
  const a = [x2 - 9 * dx + 5 * dy, y2 - 9 * dy - 5 * dx]; const b = [x2 - 9 * dx - 5 * dy, y2 - 9 * dy + 5 * dx];
  return polyline([a, [x2, y2], b]);
}

const text = (id, x, y, s, o = {}) => ({ id, kind: 'text', x: r1(x), y: r1(y), text: s, size: o.size ?? FONT, weight: o.weight ?? 400, anchor: o.anchor ?? 'start', ink: o.ink ?? 'ink', shown: true });

/**
 * The chosen regions closed up side by side, or stacked one under another (`stack`, a phone: fix round 2),
 * and where each lands: { picked, off: { [id]: { dx, dy, top, h } }, root, size }. `top` is the region's
 * head line, `h` its band's height, `dx`/`dy` the shift of everything the stored layout put in it.
 */
function frameOf(L, chosen, footer, titleMarks = 0, stack = false) {
  const picked = L.regions.filter((r) => chosen.includes(r.id));
  const innerOf = (r) => r.inner ?? r.h - REGION_HEAD;
  const width = stack ? Math.max(...picked.map((r) => r.w)) : picked.reduce((s, r) => s + r.w, 0);
  // The title (15 units) wraps short of the numbered marks that stand at the right end of its first row.
  const perChar = (L.lang === 'ru' ? 7.8 : 7.1) * (15 / 13);
  const titleLines = wrap(L.root.lines.join(' '), Math.max(12, Math.floor((width - 24 - titleMarks * 26 - 8) / perChar)));
  const rootHead = 22 + titleLines.length * 17;
  const top = PAD + rootHead;
  const off = {}; let x = PAD; let y = top;
  const inner = Math.max(...picked.map(innerOf));
  for (const r of picked) {
    const h = r1(REGION_HEAD + (stack ? innerOf(r) : inner));
    off[r.id] = { dx: r1(x - r.x), dy: r1(y - r.y), top: r1(y), h };
    if (stack) y += h; else x += r.w;
  }
  const regionsH = stack ? y - top : REGION_HEAD + inner;
  // The checker's summary wraps to the plate's width (a narrow phone plate cut a Russian line at its edge), and
  // the foot grows a line for each extra line of it.
  const perSmall = L.lang === 'ru' ? 7.8 : 7.1;
  const footLines = typeof footer === 'string' && footer ? wrap(footer, Math.max(12, Math.floor((width - 24) / perSmall))) : footer ? [''] : [];
  const footH = footLines.length ? FOOT + (footLines.length - 1) * LINE : 0;
  const root = { x: PAD, y: PAD, w: r1(width), h: r1(rootHead + regionsH + footH), lines: titleLines, foot: footLines };
  return { picked, off, stack, root, size: { w: r1(width + 2 * PAD), h: r1(root.h + 2 * PAD) } };
}

// Region identity hues, in region order over the whole plate so a region keeps its hue in every part.
// The S1 lesson stores no colour per entity, so the order is the plate's own: ochre, madder, verdigris, indigo, sap.
const HUES = Object.freeze(['c', 'a', 'b', 'd', 'e']);
const TINT = 0.4;
const hueOf = (L, id) => HUES[Math.max(0, L.regions.findIndex((r) => r.id === id)) % HUES.length];

const GAUGE = Object.freeze({ w: 64, h: 12, right: 14, top: 10 });

/**
 * A region whose every state carries a computed range (a store's levels) gets a gauge in its head, filled to
 * the active level's middle as a share of the highest level's top (fix round 2: the store's level seen
 * inside the plate). Its marks stand for the region, so a press says the region.
 */
function gaugeObjects(data, r, x, top, hue) {
  const region = data.chart.machine.states?.[r.id];
  const kids = Object.entries(region?.states ?? {});
  if (kids.length < 2 || !kids.every(([, s]) => Array.isArray(s.meta?.range))) return [];
  const max = Math.max(...kids.map(([, s]) => s.meta.range[1]));
  const lit = kids.find(([id]) => data.active.has(id));
  const share = lit ? (lit[1].meta.range[0] + lit[1].meta.range[1]) / 2 / max : 0;
  const box = { x: x + r.w - GAUGE.right - GAUGE.w, y: top + GAUGE.top, w: GAUGE.w, h: GAUGE.h };
  const m = `${markOf.region(r.id)}.gauge`;
  const bar = (w) => `M ${r1(box.x)} ${r1(box.y)} H ${r1(box.x + w)} V ${r1(box.y + box.h)} H ${r1(box.x)} Z`;
  // The frame first, the level on top of it as a thick stroke in the region's ink (a fill takes washes only).
  const y = r1(box.y + box.h / 2);
  return [
    { id: m, kind: 'path', d: bar(box.w), ink: `${hue}-ink`, fill: 'paper-lit', dash: '', width: 1.2, stands: [r.id], shown: true },
    { id: `${m}.fill`, kind: 'line', x: r1(box.x + 1), y, x2: r1(box.x + Math.max(2, box.w * share - 1)), y2: y, ink: hue, dash: '', width: box.h - 3, stands: [r.id], shown: true },
  ];
}

const at = (b, dx, dy) => ({ ...b, x: r1(b.x + dx), y: r1(b.y + dy) });
const shiftPts = (pts, dx, dy) => pts.map(([x, y]) => [r1(x + dx), r1(y + dy)]);

function stateObjects(data, id, b) {
  const lit = data.active.has(id); const seen = data.visited.has(id);
  const m = markOf.state(id);
  const out = [{ id: m, kind: 'path', d: rounded(b), ink: seen ? 'ink' : 'ink-4', dash: seen ? '' : '4 4', fill: lit ? 'a-wash' : 'paper-lit', width: lit ? 2.4 : 1.4, stands: [id], shown: true }];
  const lines = b.caption ? [...b.lines, b.caption] : b.lines;
  const y0 = b.y + b.h / 2 - (lines.length * LINE) / 2 + 12;
  b.lines.forEach((l, i) => out.push(text(`${m}.t${i}`, b.x + b.w / 2, y0 + i * LINE, l, { anchor: 'middle', weight: lit ? 600 : 400, ink: seen ? 'ink' : 'ink-2' })));
  if (b.caption) out.push(text(`${m}.cap`, b.x + b.w / 2, y0 + b.lines.length * LINE, b.caption, { anchor: 'middle', size: FONT, ink: 'ink-2' }));
  return out;
}

function edgeObjects(data, key, e, dx, dy) {
  const pts = shiftPts(e.points, dx, dy); const seen = data.visited.has(key); const taken = data.taken.includes(key);
  const m = markOf.edge(key); const ink = taken ? 'accent' : seen ? 'ink-2' : 'ink-4';
  const stroke = { ink, dash: seen || taken ? '' : '4 4', width: taken ? 2.4 : 1.4, stands: [key], shown: true };
  const out = [{ id: m, kind: 'path', d: polyline(pts), ...stroke }, { id: `${m}.head`, kind: 'path', d: head(pts), ...stroke }];
  const l = at(e.label, dx, dy);
  l.lines.forEach((s, i) => out.push(text(`${m}.t${i}`, l.x + 4, l.y + 14 + i * LINE, s, { size: FONT, ink: seen || taken ? 'ink' : 'ink-2' })));
  return out;
}

function diffObjects(data, F) {
  const out = []; let onTitle = 0;
  (data.diff ?? []).forEach((d, i) => {
    const n = i + 1; const region = F.picked.find((r) => r.id === d.at || Object.hasOwn(data.layout.states, d.at) && data.chart && regionOfState(data, d.at) === r.id);
    let x; let y;
    if (region) { const o = F.off[region.id]; x = region.x + o.dx + region.w - 18; y = region.y + o.dy + 15; }
    else if (!stateKnown(data, d.at)) { onTitle += 1; x = F.root.x + F.root.w - 16 - (onTitle - 1) * 26; y = F.root.y + 20; }
    else return;
    // A dot is filled with its ink: the number stands in paper on the dark accent, as on the primary button.
    out.push({ id: `diff.${n}`, kind: 'dot', x: r1(x), y: r1(y), r: 10, ink: 'accent-ink', shown: true, stands: [`diff:${n}`] });
    out.push(text(`diff.${n}.n`, x, y + 4.5, String(n), { anchor: 'middle', size: FONT, weight: 600, ink: 'paper-lit' }));
  });
  return out;
}
const stateKnown = (data, id) => id === data.chart.machine.id || data.layout.regions.some((r) => r.id === id) || Object.hasOwn(data.layout.states, id);
function regionOfState(data, id) {
  const s = data.layout.states[id];
  return data.layout.regions.find((r) => s && s.x >= r.x && s.x < r.x + r.w)?.id;
}

/** A region's frame marks: its tint, the divider before it, its name and its gauge. */
function regionObjects(data, r, i, F) {
  const o = F.off[r.id]; const x = r.x + o.dx; const hue = hueOf(data.layout, r.id);
  const w = F.stack ? F.root.w : r.w;
  const out = [
    // A quiet identity tint per region (fix round 2), under everything the region draws.
    { id: `${markOf.region(r.id)}.tint`, kind: 'path', d: rounded({ x: x + 5, y: o.top + 4, w: w - 10, h: o.h - 8 }, 8), ink: `${hue}-wash`, fill: `${hue}-wash`, dash: '', width: 0, opacity: TINT, shown: true },
  ];
  if (i > 0 && F.stack) out.push({ id: `divider-${safe(r.id)}`, kind: 'line', x: r1(x), y: r1(o.top), x2: r1(x + w), y2: r1(o.top), ink: 'ink-3', dash: '6 5', width: 1.2, shown: true });
  else if (i > 0) out.push({ id: `divider-${safe(r.id)}`, kind: 'line', x: r1(x), y: r1(o.top), x2: r1(x), y2: r1(o.top + o.h), ink: 'ink-3', dash: '6 5', width: 1.2, shown: true });
  out.push(text(`${markOf.region(r.id)}.t0`, x + 10, o.top + 20, r.lines[0], { weight: 600, ink: `${hue}-ink` }));
  out.push(...gaugeObjects(data, { ...r, w }, x, o.top, hue));
  return out;
}

export function pictureOf(data) {
  const L = data.layout;
  const chosen = data.regions ?? L.regions.map((r) => r.id);
  const F = frameOf(L, chosen, data.summary ? String(data.summary) : false, (data.diff ?? []).filter((d) => !stateKnown(data, d.at)).length, Boolean(data.stack));
  const objects = [{ id: 'root', kind: 'path', d: rounded(F.root, 14), ink: 'ink', dash: '', width: 1.8, fill: 'paper-lit', shown: true }];
  F.root.lines.forEach((l, i) => objects.push(text(`root.t${i}`, F.root.x + 12, F.root.y + 24 + i * 17, l, { size: 15, weight: 600 })));
  F.picked.forEach((r, i) => objects.push(...regionObjects(data, r, i, F)));
  for (const r of F.picked) {
    const { dx, dy } = F.off[r.id];
    const ini = L.initials[r.id];
    const ip = shiftPts(ini.points, dx, dy);
    objects.push({ id: markOf.init(r.id), kind: 'dot', x: r1(ini.x + dx), y: r1(ini.y + dy), r: 5, ink: 'ink', shown: true });
    objects.push({ id: `${markOf.init(r.id)}.edge`, kind: 'path', d: polyline(ip), ink: 'ink-2', dash: '', width: 1.4, shown: true });
    objects.push({ id: `${markOf.init(r.id)}.head`, kind: 'path', d: head(ip), ink: 'ink-2', dash: '', width: 1.4, shown: true });
  }
  for (const [id, b] of Object.entries(L.states)) {
    const region = F.picked.find((r) => r.id === regionOfState(data, id));
    if (region) objects.push(...stateObjects(data, id, at(b, F.off[region.id].dx, F.off[region.id].dy)));
  }
  for (const [key, e] of Object.entries(L.edges)) {
    const region = F.picked.find((r) => r.id === regionOfState(data, key.split('.')[0]));
    if (region) objects.push(...edgeObjects(data, key, e, F.off[region.id].dx, F.off[region.id].dy));
  }
  objects.push(...diffObjects(data, F));
  const foot = F.root.foot ?? [];
  foot.forEach((l, i) => objects.push(text(i ? `root.check${i}` : 'root.check', F.root.x + 12, F.root.y + F.root.h - 9 - (foot.length - 1 - i) * LINE, l, { size: FONT, ink: 'ink-2' })));
  const fig = { format: 'mu-fig/1', id: 'chart-plate', size: F.size, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'rest', anims: [], hold: 0 }] };
  return { fig };
}

const LOOK = Object.freeze(['ink', 'fill', 'dash', 'width']);

/** One beat from `prev`'s picture to `next`'s: what changed eases over, the move just taken is indicated. */
export function figOf(prev, next) {
  const after = pictureOf(next).fig;
  if (!prev || JSON.stringify(prev.regions ?? null) !== JSON.stringify(next.regions ?? null) || prev.layout !== next.layout) return after;
  const before = new Map(pictureOf(prev).fig.objects.map((o) => [o.id, o]));
  const anims = []; const objects = [];
  for (const o of after.objects) {
    const was = before.get(o.id);
    const props = was ? Object.fromEntries(LOOK.filter((k) => was[k] !== o[k] && o[k] !== undefined).map((k) => [k, o[k]])) : {};
    if (!Object.keys(props).length) { objects.push(o); continue; }
    objects.push({ ...o, ...Object.fromEntries(Object.keys(props).map((k) => [k, was[k]])) });
    anims.push(become(o.id, props, { dur: 0.45 }));
  }
  const pulses = next.taken.flatMap((k) => [indicate(markOf.edge(k), { dur: 0.7 })]).filter((a) => objects.some((o) => o.id === a.id));
  const beat = { id: 'step', anims: [...(anims.length ? [lag(0.05, ...anims)] : []), ...pulses], hold: 0 };
  return { ...after, objects, beats: [beat] };
}

function fit(L, regions, stage, stack = false) {
  const F = frameOf(L, regions, false, 0, stack);
  // A stage that scrolls up and down (a phone) is fitted by its width only.
  // A part that scrolls is not enlarged past its own size, so as much of it as can be shows at once.
  return Math.min(stage.scrolls ? 1 : SCALE_MAX, stage.w / F.size.w, stage.scrolls ? Infinity : stage.h / F.size.h);
}

/** The largest groups of regions that keep text at FONT_MIN: the whole wide plate, the whole compact one, pairs, then one. */
/** Where a part that must scroll opens: its lit state's middle in the middle of the view, within the part. */
export function scrollToCentre({ view, content, scale, box }) {
  const mid = (box.y + box.h / 2) * scale;
  return Math.round(Math.max(0, Math.min(content - view, mid - view / 2)));
}

export function viewsFor(wide, compact, stage) {
  const ok = (s) => s * FONT >= FONT_MIN - 1e-9;
  const ids = wide.regions.map((r) => r.id);
  const view = (name, L, regions, st) => ({ layout: name, regions, scale: fit(L, regions, st), scrolls: Boolean(st.scrolls), size: frameOf(L, regions, false).size });
  // Every part is first fitted whole, to both sides, even where the page lets the stage scroll (a phone):
  // the whole plate, the whole compact one, pairs, then one region at a time.
  const whole = { ...stage, scrolls: false };
  for (const [name, L] of [['wide', wide], ['compact', compact]]) {
    const v = view(name, L, ids, whole);
    if (ok(v.scale)) return [v];
  }
  for (const size of [2, 1]) {
    const groups = [];
    for (let i = 0; i < ids.length; i += size) groups.push(ids.slice(i, i + size));
    const views = groups.map((g) => view('compact', compact, g, whole));
    if (views.every((v) => ok(v.scale))) return views;
  }
  // Too low for any part at 12 px. A phone stacks the regions one under another and scrolls them as one
  // (fix round 2); a wide but low stage lets each part scroll, fitted by width.
  if (stage.scrolls) {
    const st = { ...stage, scrolls: true };
    return [{ layout: 'compact', regions: ids, stack: true, scale: fit(compact, ids, st, true), scrolls: true, size: frameOf(compact, ids, false, 0, true).size }];
  }
  return ids.map((id) => view('compact', compact, [id], { ...stage, scrolls: true }));
}
