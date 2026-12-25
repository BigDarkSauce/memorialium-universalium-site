/**
 * Pattern B8: the structure atlas model, mu-atlas3/1. Pure.
 *
 * A ladder of levels from the largest to the smallest, each held inside the one above it (`inside`), each a
 * pose of one compiled structure part (js/parts) seen from the side. The model never asserts a size: a level's
 * size names a measurement in `geometry.measured` (written by tools/b8-geometry.mjs from the part's own
 * vertices) or is null when neither the document nor the structure gives one. Parts carry one identity ink each,
 * the same at every level; sites are the part's named places (P680, the water-splitting cluster, ...).
 *
 *   ladderOf(model)            -> level ids from the root down (each inside the one before), or null
 *   sizeOf(model, key)         -> a measured size in nm, or NaN
 *   sideOf(model, siteId)      -> 'lumen' | 'stroma' | 'middle': where a site stands against the membrane slab
 *   rounded(v, digits)         -> half up, safe against binary fractions (14.35 -> 14.4)
 *   checkAtlas(model, { claims }) -> faults
 */
export const FORMAT = 'mu-atlas3/1';
export const VIEWS = Object.freeze(['membrane', 'complex', 'centre']);
export const IDENTITY_INKS = Object.freeze(['a', 'b', 'c', 'd', 'e']);
export const PLAIN_INK = 'ink-4';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });

export const rounded = (v, digits) => Math.round(v * 10 ** digits + 1e-9) / 10 ** digits;
export const sizeOf = (model, key) => (isNum(model?.geometry?.measured?.[key]) ? model.geometry.measured[key] : NaN);

/** The levels from the one inside nothing down, each inside the one before; null when that is not one chain. */
export function ladderOf(model) {
  const levels = list(model?.levels);
  const roots = levels.filter((l) => l.inside === null);
  if (roots.length !== 1) return null;
  const out = [roots[0].id];
  while (out.length < levels.length) {
    const next = levels.filter((l) => l.inside === out.at(-1));
    if (next.length !== 1) return null;
    out.push(next[0].id);
  }
  return out;
}

/** Where a site stands against the slab: above its lumen face, below its stromal face, or within it. */
export function sideOf(model, siteId) {
  const s = model?.geometry?.sites?.[siteId];
  const slab = model?.geometry?.slab;
  if (!Array.isArray(s) || !isObj(slab)) return null;
  const half = slab.thickness / 2;
  if (s[1] > slab.mid + half) return 'lumen';
  if (s[1] < slab.mid - half) return 'stroma';
  return 'middle';
}

function geometryFaults(model) {
  const g = model.geometry;
  if (!isObj(g) || !Array.isArray(g.groups) || !Array.isArray(g.outline) || !isObj(g.measured)) return [fault('b8-geometry', '', 'the model carries no measured geometry: run node tools/b8-geometry.mjs on the lesson')];
  const out = [];
  if (g.part !== model.part) out.push(fault('b8-geometry', '', `the geometry was measured on "${g.part}", the model names part "${model.part}"`));
  for (const [k, v] of Object.entries(g.measured)) if (v !== null && !isNum(v)) out.push(fault('b8-geometry', k, `the measurement "${k}" is not a number`));
  if (!isObj(g.slab)) out.push(fault('b8-geometry', '', 'the geometry has no membrane slab: no level could keep the membrane in view'));
  return out;
}

function levelFaults(model, claims) {
  const out = [];
  const levels = list(model.levels);
  const ids = new Set(levels.map((l) => l.id));
  for (const l of levels) {
    if (!claims.has(l.claim)) out.push(fault('b8-level', l.id, `level "${l.id}" cites "${String(l.claim)}", which is not a claim of the lesson`));
    if (l.inside !== null && !ids.has(l.inside)) out.push(fault('b8-level', l.id, `level "${l.id}" sits inside "${String(l.inside)}", which is not a level`));
    if (l.view !== null && !VIEWS.includes(l.view)) out.push(fault('b8-level', l.id, `level "${l.id}" has view "${String(l.view)}"; a drawn level is one of ${VIEWS.join(', ')}`));
    if (l.size !== null && !isNum(sizeOf(model, l.size))) out.push(fault('b8-size', l.id, `level "${l.id}" shows the size "${String(l.size)}", which is neither measured from the structure nor stated`));
  }
  if (!ladderOf(model)) out.push(fault('b8-ladder', '', 'the levels are not one chain, each inside the one before'));
  return out;
}

function partFaults(model, claims) {
  const out = [];
  const groups = new Set(list(model.geometry?.groups).map((g) => g.id));
  const inks = new Map();
  for (const p of list(model.parts)) {
    // A part is one compiled group, or several (the lumen-side cap is three proteins drawn as one part).
    const named = Array.isArray(p.groups) && p.groups.length ? p.groups : [p.group];
    for (const g of named) if (!groups.has(g)) out.push(fault('b8-part', p.id, `part "${p.id}" names group "${String(g)}", which the structure does not have`));
    if (p.ink !== PLAIN_INK && !IDENTITY_INKS.includes(p.ink)) out.push(fault('b8-identity', p.id, `part "${p.id}" has ink "${String(p.ink)}"; a part is one identity ink (${IDENTITY_INKS.join(', ')}) or ${PLAIN_INK}`));
    if (p.ink !== PLAIN_INK && inks.has(p.ink)) out.push(fault('b8-identity', p.id, `parts "${inks.get(p.ink)}" and "${p.id}" share ink "${p.ink}": a colour names one part at every level`));
    if (p.ink !== PLAIN_INK) inks.set(p.ink, p.id);
    if (!claims.has(p.claim)) out.push(fault('b8-part', p.id, `part "${p.id}" cites "${String(p.claim)}", which is not a claim of the lesson`));
  }
  for (const s of list(model.sites)) {
    if (!Array.isArray(model.geometry?.sites?.[s.id])) out.push(fault('b8-site', s.id, `site "${s.id}" is not a named place of the structure`));
    if (!claims.has(s.claim)) out.push(fault('b8-site', s.id, `site "${s.id}" cites "${String(s.claim)}", which is not a claim of the lesson`));
  }
  return out;
}

/** The model's own check: geometry measured, the ladder one chain, every size measured, one ink per part. */
export function checkAtlas(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || typeof model.part !== 'string') return [fault('b8-format', '', `not a ${FORMAT} model naming its structure part`)];
  const g = geometryFaults(model);
  if (g.length) return g;
  return [...levelFaults(model, claims), ...partFaults(model, claims)];
}
