// Shapes of one slide -> ordered records with text, role, geometry and style.
import { el, els, walk, textOf } from '../util/xml.js';
import { ownBox, placeholderOf, inheritance, inherited } from './pptx-parts.js';

const DROPPED_ROLES = new Set(['dt', 'ftr', 'sldNum', 'hdr', 'sldImg']);
const DROPPED_FIELDS = /^(slidenum|datetime)/i;
const DECORATIVE_URI = '{C183D7F6-B498-43B3-948B-1728B52AA6E4}';
const MAX_GROUP_DEPTH = 16;

function runText(run) {
  if (typeof run === 'string') return '';
  if (run.local === 'r') return textOf(el(run, 't'));
  if (run.local === 'br') return ' ';
  if (run.local === 'fld') return DROPPED_FIELDS.test(run.attrs.type ?? '') ? '' : textOf(el(run, 't'));
  return '';
}

/**
 * Paragraphs of a text body with level, effective size in points, boldness and bullet state.
 * @param {object} txBody a p:txBody or a:txBody node
 * @param {object[]} chain inherited list styles, nearest first
 * @returns {Array<{ text: string, level: number, pt: number, bold: boolean, bullet: boolean }>}
 */
export function paragraphs(txBody, chain) {
  const scale = Number(el(txBody, 'bodyPr', 'normAutofit')?.attrs.fontScale) / 100000 || 1;
  const out = [];
  for (const p of els(txBody, 'p')) {
    const pPr = el(p, 'pPr');
    const level = Math.max(0, Math.min(8, Number(pPr?.attrs.lvl) || 0));
    const base = inherited(chain, level);
    let text = '', chars = 0, boldChars = 0;
    const sizes = new Map();
    for (const run of p.kids) {
      const t = runText(run);
      if (!t) continue;
      text += t;
      const rPr = el(run, 'rPr');
      const sz = Number(rPr?.attrs.sz) || base.sz;
      const bold = rPr?.attrs.b !== undefined ? rPr.attrs.b === '1' || rPr.attrs.b === 'true' : base.bold;
      sizes.set(sz, (sizes.get(sz) ?? 0) + t.length);
      chars += t.length;
      if (bold) boldChars += t.length;
    }
    text = text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const sz = [...sizes].sort((a, b) => b[1] - a[1])[0][0];
    const explicit = el(pPr, 'buNone') ? false : el(pPr, 'buChar') || el(pPr, 'buAutoNum') || el(pPr, 'buBlip') ? true : undefined;
    out.push({ text, level, pt: Math.round((sz / 100) * scale * 10) / 10, bold: boldChars * 2 > chars, bullet: explicit ?? base.bullet });
  }
  return out;
}

function tableRows(tbl) {
  const rows = [];
  for (const tr of els(tbl, 'tr')) {
    const cells = [];
    for (const tc of els(tr, 'tc')) {
      if (tc.attrs.hMerge === '1' || tc.attrs.vMerge === '1') continue;
      cells.push(els(el(tc, 'txBody'), 'p').map((p) => textOf(p)).join(' ').replace(/\s+/g, ' ').trim());
    }
    if (cells.some(Boolean)) rows.push(cells.join(' | '));
  }
  return rows;
}

function isDecorative(pic) {
  for (const node of walk(pic)) {
    if (node.local !== 'ext' || node.attrs.uri !== DECORATIVE_URI) continue;
    const val = el(node, 'decorative')?.attrs.val;
    if (val === '1' || val === 'true') return true;
  }
  return false;
}

/** Map a child box from a group's child space into the parent's space. */
function throughGroup(box, group) {
  if (!box || !group) return box;
  const sx = group.chW ? group.w / group.chW : 1, sy = group.chH ? group.h / group.chH : 1;
  return { x: group.x + (box.x - group.chX) * sx, y: group.y + (box.y - group.chY) * sy, w: box.w * sx, h: box.h * sy };
}

function groupFrame(grp) {
  const xfrm = el(grp, 'grpSpPr', 'xfrm');
  const off = el(xfrm, 'off'), ext = el(xfrm, 'ext'), chOff = el(xfrm, 'chOff'), chExt = el(xfrm, 'chExt');
  if (!off || !ext) return null;
  const num = (node, key) => Number(node?.attrs[key]) || 0;
  return { x: num(off, 'x'), y: num(off, 'y'), w: num(ext, 'cx'), h: num(ext, 'cy'), chX: num(chOff, 'x'), chY: num(chOff, 'y'), chW: num(chExt, 'cx') || num(ext, 'cx'), chH: num(chExt, 'cy') || num(ext, 'cy') };
}

/**
 * Collect the shapes of a shape tree in z-order. Groups are flattened with their transform applied;
 * of an mc:AlternateContent only one branch is read (the first Choice, else the Fallback).
 * @param {object} tree p:spTree
 * @param {object|null} layout from the layout loader
 * @returns {Array<{ kind: "text"|"table"|"picture"|"frame", role: string|null, box: object|null, z: number, paras?: object[], rows?: string[], alt?: string, node?: object }>}
 */
export function collectShapes(tree, layout) {
  const out = [];
  const visit = (parent, frames) => {
    if (frames.length > MAX_GROUP_DEPTH) return;
    for (const node of els(parent)) {
      const place = (box) => frames.reduceRight((b, f) => throughGroup(b, f), box);
      if (node.local === 'AlternateContent') {
        const branch = els(node, 'Choice')[0] ?? els(node, 'Fallback')[0];
        if (branch) visit(branch, frames);
      } else if (node.local === 'grpSp') {
        const frame = groupFrame(node);
        visit(node, frame ? [...frames, frame] : frames);
      } else if (node.local === 'sp') {
        const ph = placeholderOf(node);
        const body = el(node, 'txBody');
        const inh = inheritance(ph, layout, el(body, 'lstStyle'));
        if (inh.role && DROPPED_ROLES.has(inh.role)) continue;
        const paras = body ? paragraphs(body, inh.chain) : [];
        if (paras.length) out.push({ kind: 'text', role: inh.role, box: place(ownBox(node)) ?? inh.box, z: out.length, paras });
      } else if (node.local === 'pic') {
        const alt = String(el(node, 'nvPicPr', 'cNvPr')?.attrs.descr ?? '').replace(/\s+/g, ' ').trim();
        out.push({ kind: 'picture', role: null, box: place(ownBox(node)), z: out.length, alt: isDecorative(node) ? '' : alt });
      } else if (node.local === 'graphicFrame') {
        const data = el(node, 'graphic', 'graphicData');
        const tbl = el(data, 'tbl');
        if (tbl) out.push({ kind: 'table', role: null, box: place(ownBox(node)), z: out.length, rows: tableRows(tbl) });
        else if (data) out.push({ kind: 'frame', role: null, box: place(ownBox(node)), z: out.length, node: data });
      }
    }
  };
  visit(tree, []);
  return out;
}

/**
 * Reading order: shapes are sorted into horizontal bands (two shapes share a band when they
 * overlap vertically by more than half the shorter one), bands top to bottom, left to right
 * inside a band, z-order as the tie-break. Shapes without geometry keep z-order at the end.
 * @param {Array<{ box: object|null, z: number }>} shapes
 * @returns {typeof shapes} new array
 */
export function readingOrder(shapes) {
  const placed = shapes.filter((s) => s.box).sort((a, b) => a.box.y - b.box.y || a.z - b.z);
  const bands = [];
  for (const s of placed) {
    const band = bands[bands.length - 1];
    const overlaps = band && band.some((o) => {
      const overlap = Math.min(o.box.y + o.box.h, s.box.y + s.box.h) - Math.max(o.box.y, s.box.y);
      return overlap > 0.5 * Math.min(o.box.h, s.box.h);
    });
    if (overlaps) band.push(s);
    else bands.push([s]);
  }
  const ordered = bands.flatMap((band) => band.sort((a, b) => a.box.x - b.box.x || a.z - b.z));
  return [...ordered, ...shapes.filter((s) => !s.box).sort((a, b) => a.z - b.z)];
}
