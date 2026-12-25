// OOXML package plumbing for the PPTX adapter: relationships, layouts, masters, inherited text style.
// Elements are matched by local name and relationship types by their last path segment, so
// transitional and strict OOXML read the same.
import { parseXml, el, els, walk } from '../util/xml.js';

const DEFAULT_SIZE = 1800;        // hundredths of a point
const TITLE_ROLES = new Set(['title', 'ctrTitle']);

/** Attribute that must carry a namespace prefix ("r:id", "r:embed"), by local name. */
export function prefixedAttr(node, local) {
  if (!node) return undefined;
  const suffix = ':' + local;
  for (const key in node.attrs) if (key.endsWith(suffix)) return node.attrs[key];
  return undefined;
}

/** Resolve a relationship target against the part that owns the relationship. */
export function resolveTarget(partPath, target) {
  if (target.startsWith('/')) return target.slice(1);
  const out = partPath.split('/').slice(0, -1);
  for (const seg of target.split('/')) {
    if (seg === '..') out.pop();
    else if (seg && seg !== '.') out.push(seg);
  }
  return out.join('/');
}

/**
 * Relationships of a part.
 * @param {{ has(name: string): boolean, text(name: string): Promise<string> }} zip
 * @param {string} partPath e.g. "ppt/slides/slide3.xml"
 * @returns {Promise<Map<string, { type: string, target: string }>>} by relationship id; `type` is the last segment of the type URI
 */
export async function readRels(zip, partPath) {
  const cut = partPath.lastIndexOf('/');
  const relsPath = `${partPath.slice(0, cut + 1)}_rels/${partPath.slice(cut + 1)}.rels`;
  const map = new Map();
  if (!zip.has(relsPath)) return map;
  for (const rel of els(parseXml(await zip.text(relsPath)), 'Relationship')) {
    if (rel.attrs.TargetMode === 'External' || !rel.attrs.Id || !rel.attrs.Target) continue;
    map.set(rel.attrs.Id, { type: String(rel.attrs.Type ?? '').split('/').pop(), target: resolveTarget(partPath, rel.attrs.Target) });
  }
  return map;
}

/** First relationship target of a given type, or undefined. */
export function relTarget(rels, type) {
  for (const rel of rels.values()) if (rel.type === type) return rel.target;
  return undefined;
}

/** Geometry of a shape in EMU from its own transform, or null. */
export function ownBox(shape) {
  const xfrm = el(shape, 'spPr', 'xfrm') ?? el(shape, 'xfrm') ?? el(shape, 'grpSpPr', 'xfrm');
  const off = el(xfrm, 'off'), ext = el(xfrm, 'ext');
  if (!off || !ext) return null;
  return { x: Number(off.attrs.x) || 0, y: Number(off.attrs.y) || 0, w: Number(ext.attrs.cx) || 0, h: Number(ext.attrs.cy) || 0 };
}

/** Placeholder facts of a shape: { type, idx } or null when the shape is not a placeholder. */
export function placeholderOf(shape) {
  for (const nv of ['nvSpPr', 'nvPicPr', 'nvGraphicFramePr']) {
    const ph = el(shape, nv, 'nvPr', 'ph');
    if (ph) return { type: ph.attrs.type, idx: ph.attrs.idx };
  }
  return null;
}

function placeholders(root) {
  const out = [];
  for (const node of walk(root)) {
    if (node.local !== 'sp' && node.local !== 'pic' && node.local !== 'graphicFrame') continue;
    const ph = placeholderOf(node);
    if (ph) out.push({ ...ph, box: ownBox(node), lstStyle: el(node, 'txBody', 'lstStyle') });
  }
  return out;
}

/**
 * Loader with a cache for slide layouts and slide masters.
 * @param {{ has(name: string): boolean, text(name: string): Promise<string> }} zip
 * @returns {{ layout(path: string): Promise<object|null> }}
 */
export function makeLayoutLoader(zip) {
  const cache = new Map();
  const loadMaster = async (path) => {
    if (!path || !zip.has(path)) return null;
    const root = parseXml(await zip.text(path));
    return { placeholders: placeholders(root), txStyles: el(root, 'txStyles') };
  };
  const loadLayout = async (path) => {
    if (!path || !zip.has(path)) return null;
    const root = parseXml(await zip.text(path));
    const masterPath = relTarget(await readRels(zip, path), 'slideMaster');
    if (masterPath && !cache.has(masterPath)) cache.set(masterPath, loadMaster(masterPath));
    return { type: root.attrs.type ?? '', placeholders: placeholders(root), master: masterPath ? await cache.get(masterPath) : null };
  };
  return {
    layout(path) {
      if (!cache.has(path)) cache.set(path, loadLayout(path));
      return cache.get(path);
    },
  };
}

/**
 * What a placeholder inherits: its role, its box, and the chain of list styles to consult.
 * A missing `type` means the type of the layout placeholder with the same idx, else "obj".
 * @param {{ type?: string, idx?: string }|null} ph
 * @param {object|null} layout from the layout loader
 * @param {object|undefined} ownLstStyle the shape's own a:lstStyle
 * @returns {{ role: string|null, box: object|null, chain: object[] }}
 */
export function inheritance(ph, layout, ownLstStyle) {
  const own = ownLstStyle ? [ownLstStyle] : [];
  const master = layout?.master ?? null;
  if (!ph) return { role: null, box: null, chain: [...own, el(master?.txStyles, 'otherStyle')].filter(Boolean) };
  const inLayout = layout?.placeholders.find((p) => ph.idx !== undefined && p.idx === ph.idx)
    ?? layout?.placeholders.find((p) => ph.type !== undefined && p.type === ph.type);
  const role = ph.type ?? inLayout?.type ?? 'obj';
  const masterType = TITLE_ROLES.has(role) ? 'title' : role === 'subTitle' || role === 'obj' ? 'body' : role;
  const inMaster = master?.placeholders.find((p) => p.type === masterType);
  const styleName = TITLE_ROLES.has(role) ? 'titleStyle' : ['body', 'obj', 'subTitle'].includes(role) ? 'bodyStyle' : 'otherStyle';
  const chain = [...own, inLayout?.lstStyle, inMaster?.lstStyle, el(master?.txStyles, styleName)].filter(Boolean);
  return { role, box: inLayout?.box ?? inMaster?.box ?? null, chain };
}

/**
 * Inherited paragraph properties at a bullet level: size (hundredths of a point), bold, bullet.
 * @param {object[]} chain list styles, nearest first
 * @param {number} level 0..8
 * @returns {{ sz: number, bold: boolean, bullet: boolean }}
 */
export function inherited(chain, level) {
  let sz, bold, bullet;
  for (const style of chain) {
    const pPr = el(style, `lvl${level + 1}pPr`);
    if (!pPr) continue;
    const def = el(pPr, 'defRPr');
    if (sz === undefined && def?.attrs.sz) sz = Number(def.attrs.sz);
    if (bold === undefined && def?.attrs.b !== undefined) bold = def.attrs.b === '1' || def.attrs.b === 'true';
    if (bullet === undefined) {
      if (el(pPr, 'buNone')) bullet = false;
      else if (el(pPr, 'buChar') || el(pPr, 'buAutoNum') || el(pPr, 'buBlip')) bullet = true;
    }
  }
  return { sz: sz || DEFAULT_SIZE, bold: bold ?? false, bullet: bullet ?? false };
}
