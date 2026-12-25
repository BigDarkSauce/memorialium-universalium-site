/**
 * A node whose outline says what it is and whose picture carries information (docs/research/39; proof in 41).
 * Thirteen families on seven silhouettes; a trim and a corner mark tell apart families that share one, so the
 * family reads in greyscale and at 16 px. Pure: returns mu-fig/1 objects, no DOM.
 *
 *   node({ id, family, box, label, picture, mark, size }) -> objects (`${id}.outline`, `.l0..`, `.mark`, `.pic.*`, trims)
 *   pictureGaps(nodes)  -> [{ id, reason }] for every node without an honest picture (reported, never decorated)
 *   altOf(node, lang)   -> what a screen reader says: family, label, what the picture shows
 *
 * Picture sources, best first: 'model' (data the lesson computes or states), 'still' (the node's own figure),
 * 'parametric' (a drawing from cited numbers), 'pictogram' (vetted, with provenance and licence). Nothing else.
 */
const r2 = (v) => Math.round(v * 100) / 100;
const pt = ([x, y]) => `${r2(x)} ${r2(y)}`;
const P = (en, ru) => Object.freeze({ en, ru });
const F = (outline, trim, mark, name) => Object.freeze({ outline, trim, mark, name });

export const NODE_FAMILIES = Object.freeze({
  entity: F('rect', 'none', '', P('Thing', 'Объект')),
  quantity: F('rect', 'none', '#', P('Quantity', 'Величина')),
  state: F('rect', 'double', '', P('State', 'Состояние')),
  process: F('chevron', 'none', '', P('Process', 'Процесс')),
  event: F('pill', 'none', '•', P('Event', 'Событие')),
  step: F('rect', 'tab', '', P('Step', 'Шаг')),
  decision: F('diamond', 'none', '?', P('Decision', 'Решение')),
  claim: F('ribbon', 'none', '', P('Claim', 'Утверждение')),
  evidence: F('doc', 'fold', '❝', P('Evidence', 'Свидетельство')),
  inference: F('hex', 'none', '∴', P('Inference', 'Вывод')),
  concept: F('pill', 'none', '≡', P('Definition', 'Определение')),
  design: F('rect', 'bar', '▦', P('Design', 'Устройство')),
  derivation: F('rect', 'rule', '⊢', P('Derivation step', 'Шаг вывода')),
});

const poly = (pts) => `M ${pts.map(pt).join(' L ')} Z`;

function outlineD(kind, { x, y, w, h }) {
  const m = y + h / 2; const n = Math.min(14, w * 0.12, h * 0.4);
  if (kind === 'diamond') return poly([[x + w / 2, y], [x + w, m], [x + w / 2, y + h], [x, m]]);
  if (kind === 'chevron') return poly([[x, y], [x + w - n, y], [x + w, m], [x + w - n, y + h], [x, y + h], [x + n, m]]);
  if (kind === 'ribbon') return poly([[x + n, y], [x + w, y], [x + w - n, m], [x + w, y + h], [x + n, y + h], [x, m]]);
  if (kind === 'hex') return poly([[x + n, y], [x + w - n, y], [x + w, m], [x + w - n, y + h], [x + n, y + h], [x, m]]);
  if (kind === 'doc') { const f = Math.min(12, h * 0.3); return poly([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]]); }
  if (kind === 'pill') {
    const r = h / 2; const k = r * 0.5523;
    return `M ${pt([x + r, y])} L ${pt([x + w - r, y])} C ${pt([x + w - r + k, y])} ${pt([x + w, m - k])} ${pt([x + w, m])} C ${pt([x + w, m + k])} ${pt([x + w - r + k, y + h])} ${pt([x + w - r, y + h])} L ${pt([x + r, y + h])} C ${pt([x + r - k, y + h])} ${pt([x, m + k])} ${pt([x, m])} C ${pt([x, m - k])} ${pt([x + r - k, y])} ${pt([x + r, y])} Z`;
  }
  const r = Math.min(6, h / 4);
  return `M ${pt([x + r, y])} L ${pt([x + w - r, y])} Q ${pt([x + w, y])} ${pt([x + w, y + r])} L ${pt([x + w, y + h - r])} Q ${pt([x + w, y + h])} ${pt([x + w - r, y + h])} L ${pt([x + r, y + h])} Q ${pt([x, y + h])} ${pt([x, y + h - r])} L ${pt([x, y + r])} Q ${pt([x, y])} ${pt([x + r, y])} Z`;
}

/** A family's outline alone, as a path d in a box (R2's request, note 43). */
export function outlineOf(family, box) {
  if (!Object.hasOwn(NODE_FAMILIES, family)) throw new RangeError(`outlineOf: unknown family "${family}"`);
  return outlineD(NODE_FAMILIES[family].outline, box);
}

/** The share of the box a label may use: slanted and pointed outlines give up their ends. */
const INSET = Object.freeze({ rect: 0, doc: 0, pill: 0.5, chevron: 1, ribbon: 1, hex: 1, diamond: 0.25 });

function trims(id, fam, box, mark) {
  const { x, y, w, h } = box; const out = [];
  if (fam.trim === 'double') out.push({ id: `${id}.outline2`, kind: 'path', d: outlineD('rect', { x: x + 3, y: y + 3, w: w - 6, h: h - 6 }), ink: 'ink-3', width: 0.8 });
  if (fam.trim === 'fold') { const f = Math.min(12, h * 0.3); out.push({ id: `${id}.fold`, kind: 'path', d: `M ${pt([x + w - f, y])} L ${pt([x + w - f, y + f])} L ${pt([x + w, y + f])}`, ink: 'ink-3', width: 1 }); }
  if (fam.trim === 'bar') out.push({ id: `${id}.bar`, kind: 'path', d: poly([[x + 1, y + 1], [x + w - 1, y + 1], [x + w - 1, y + 5], [x + 1, y + 5]]), ink: 'ink-2', fill: 'ink-2', width: 0.5 });
  if (fam.trim === 'rule') out.push({ id: `${id}.rule`, kind: 'path', d: `M ${pt([x + 8, y + h - 5])} L ${pt([x + w - 8, y + h - 5])}`, ink: 'ink', width: 1.6 });
  if (fam.trim === 'tab') {
    out.push({ id: `${id}.tab`, kind: 'path', d: poly([[x, y], [x + 22, y], [x + 22, y + 18], [x, y + 18]]), ink: 'ink-2', fill: 'ink-2', width: 0.5 });
    if (mark) out.push({ id: `${id}.tabno`, kind: 'text', x: x + 11, y: y + 13.5, text: String(mark), size: 12, anchor: 'middle', ink: 'paper-lit', weight: 600, role: 'note' });
  }
  return out;
}

/** Break a label into lines that fit `chars`. Words are never split; a word longer than a line marks the result `long`. */
export function wrapLabel(label, chars) {
  const lines = []; let cur = ''; let long = false;
  for (const wd of String(label).split(/\s+/).filter(Boolean)) {
    if (wd.length > chars) long = true;
    if (!cur) cur = wd; else if (cur.length + 1 + wd.length <= chars) cur += ` ${wd}`; else { lines.push(cur); cur = wd; }
  }
  if (cur) lines.push(cur);
  return Object.assign(lines, { long });
}

const MOVABLE = /^[MLQCZ\d\s.,-]*$/;
/** A picture scaled into a slot { x, y, w, h }, its ids `${id}.pic.<part>` (used by node() and by pattern figures). */
export function placePicture(id, pic, slot) {
  // Words in a picture keep their size (the stage sizes text by role), so such a picture is never enlarged.
  const s = Math.min(slot.w / pic.w, slot.h / pic.h, pic.objects.some((o) => o.kind === 'text') ? 1 : 2.6);
  const ox = slot.x + (slot.w - pic.w * s) / 2; const oy = slot.y + (slot.h - pic.h * s) / 2;
  // A raster still (the node's own figure, photographed) is laid over this frame by the host page.
  if (pic.raster) return [{ id: `${id}.pic.frame`, kind: 'path', d: poly([[ox, oy], [ox + pic.w * s, oy], [ox + pic.w * s, oy + pic.h * s], [ox, oy + pic.h * s]]), ink: 'rule', fill: 'paper-2', width: 0.8 }];
  return pic.objects.map((o) => {
    const c = { ...o, id: `${id}.pic.${o.id}` };
    if (o.kind === 'path') {
      if (!MOVABLE.test(o.d)) throw new RangeError(`node: picture path ${o.id} must use absolute M/L/Q/C/Z`);
      let i = 0;
      c.d = o.d.replace(/-?\d+(\.\d+)?/g, (v) => String(r2((i++ % 2 === 0 ? ox : oy) + Number(v) * s)));
      if (o.width) c.width = r2(o.width * Math.max(1, s * 0.8));
    } else {
      c.x = r2(ox + o.x * s); c.y = r2(oy + o.y * s);
      if (o.kind === 'dot') c.r = r2(o.r * Math.max(1, s * 0.8));
      if (o.kind === 'text') c.size = r2(Math.max(12, o.size));
    }
    return c;
  });
}

/**
 * @param {{ id: string, family: keyof NODE_FAMILIES, box: { x: number, y: number, w: number, h: number },
 *   label: string, picture?: object|null, mark?: string, size?: number }} o
 */
export function node({ id, family, box, label, picture = null, mark, size = 13, tier = 'main' }) {
  const fam = Object.hasOwn(NODE_FAMILIES, family) ? NODE_FAMILIES[family] : null;
  if (!fam) throw new RangeError(`node: unknown family "${family}"`);
  const { x, y, w, h } = box;
  // Tier: the focal node (from the lesson's question) is drawn heavier, context nodes lighter; size is the scene's.
  const edge = { focal: ['ink', 2.6], main: ['ink-2', 1.3], context: ['ink-3', 1] }[tier] ?? ['ink-2', 1.3];
  const out = [{ id: `${id}.outline`, kind: 'path', d: outlineD(fam.outline, box), ink: edge[0], fill: 'paper-lit', width: edge[1] }];
  out.push(...trims(id, fam, box, mark));
  // A diamond holds words only in its middle: the inscribed rectangle is half its width and half its height.
  const diamond = fam.outline === 'diamond';
  const inset = diamond ? w * 0.25 : (INSET[fam.outline] ?? 0) * Math.min(14, w * 0.12, h * 0.4) + 8 + (fam.trim === 'tab' ? 16 : 0);
  const textW = w - 2 * inset;
  // Words keep 9 units off the top and bottom edges, where connector heads, struts and clamps arrive.
  const roomH = diamond ? h * 0.56 : h - 18;
  // The label is set at the largest size from `size` down to 12 that holds it whole; only if none does is it cut at a
  // word with an ellipsis (the whole of it stays in altOf and the sentences). The proof's metrics fail on any cut.
  const picMin = picture ? (diamond ? 16 : Math.min(48, Math.max(18, roomH * 0.42))) : 0;
  let s = size; let chars; let lineH; let all; let fit;
  for (; s >= 12; s -= 1) {
    chars = Math.max(4, Math.floor(textW / (s * 0.56))); lineH = s * 1.2;
    fit = Math.max(1, Math.floor((roomH - picMin) / lineH));
    all = wrapLabel(label, chars);
    if (all.length <= fit && !all.long) break;
  }
  s = Math.max(12, s);
  const lines = all.length <= fit ? [...all] : [...all.slice(0, fit - 1), `${all[fit - 1].slice(0, chars - 1).replace(/[\s,;:]+$/, '')}…`];
  const picH = picture ? Math.max(14, Math.min(h * 0.62, roomH - lines.length * lineH - 6)) : 0;
  const block = picH + (picture ? 4 : 0) + lines.length * lineH;
  let top = y + Math.max(9, (h - block) / 2);
  if (picture) {
    out.push(...placePicture(id, picture, { x: x + inset, y: top, w: Math.max(10, textW), h: picH }));
    top += picH + 4;
  }
  lines.forEach((t, i) => out.push({ id: `${id}.l${i}`, kind: 'text', x: r2(x + w / 2), y: r2(top + (i + 0.8) * lineH), text: t, size: s, anchor: 'middle', ink: tier === 'context' ? 'ink-2' : 'ink', role: 'label', ...(tier === 'focal' ? { weight: 600 } : {}) }));
  const cornerMark = fam.trim === 'tab' ? '' : fam.mark;
  if (cornerMark) out.push({ id: `${id}.mark`, kind: 'text', x: r2(x + w - (fam.outline === 'rect' || fam.outline === 'doc' ? 14 : w * 0.22)), y: r2(y + 14), text: cornerMark, size: 12, anchor: 'middle', ink: 'ink-3', role: 'note' });
  return out;
}

const SOURCES = new Set(['model', 'still', 'parametric', 'pictogram']);

const GAP_RU = Object.freeze({
  none: 'нет честной картинки: только контур, знак и подпись', source: 'источник картинки не разрешён',
  provenance: 'у картинки нет происхождения', licence: 'у пиктограммы нет лицензии', cites: 'параметрический рисунок должен ссылаться на свои числа',
});
/** @param {Array<{ id: string, family: string, picture?: object|null }>} nodes */
export function pictureGaps(nodes, lang = 'en') {
  const ru = lang === 'ru';
  const gaps = [];
  for (const n of nodes) {
    const p = n.picture;
    let reason = '';
    if (!p) reason = ru ? GAP_RU.none : 'no honest picture: outline, mark and label only';
    else if (!SOURCES.has(p.source)) reason = ru ? GAP_RU.source : `picture source "${p.source}" is not allowed`;
    else if (!p.provenance) reason = ru ? GAP_RU.provenance : 'picture has no provenance';
    else if (p.source === 'pictogram' && !p.licence) reason = ru ? GAP_RU.licence : 'pictogram has no licence';
    else if (p.source === 'parametric' && !(Array.isArray(p.cites) && p.cites.length)) reason = ru ? GAP_RU.cites : 'a parametric drawing must cite the numbers it is drawn from';
    if (reason) gaps.push({ id: n.id, reason });
  }
  return gaps;
}

export function altOf({ family, label, picture }, lang = 'en') {
  const L = lang === 'ru' ? 'ru' : 'en';
  const fam = NODE_FAMILIES[family];
  const says = picture?.says?.[L];
  return `${fam ? fam.name[L] : family}: ${label}${says ? `; ${says}` : ''}`;
}
